---
title: 给 AI 编程助手
---

::: tip 怎样使用本页
把本页的链接（`https://www.inkeys.top/plugin/ai`）或本页的内容交给你的 AI 编程助手，让它在编写 Inkeys 插件之前先读完。本页的 Markdown 原文在 `https://www.inkeys.top/plugin/ai.md`，也可以用页面上的“复制页面”直接复制。SDK 模板里的 `AGENTS.md` 指向的就是本页。
:::

以下内容写给 AI 编程助手。

你在做的事通常是：基于 Inkeys 插件 SDK 的模板或示例，编写、修改一个 Inkeys 插件。C++ 插件从 `templates\cpp\PluginTemplate`（空白模板）或 `samples\cpp\Hello`（示例）开始；C# 插件从 `dotnet new inkeys-plugin` 生成的工程或 `dotnet\samples\Hello` 开始，另外遵守第 8 节。下面的规则都是**硬性要求**。违反它们的后果通常是 Inkeys 进程崩溃或内存被写坏，而不是一条可以捕获的错误。

背景：插件 DLL 加载在 Inkeys 进程内，与 Inkeys 共享地址空间和进程堆，但**不共享** C++ 运行库、STL 实现与异常机制。Inkeys 与插件之间唯一的约定是 SDK 的 `include\inkeys\plugin\abi.h`。当前接口版本 `0.2.0`。

需要细节时查阅这些页面：清单 `https://www.inkeys.top/plugin/manifest`，C# SDK `https://www.inkeys.top/plugin/csharp`，生命周期与线程 `https://www.inkeys.top/plugin/lifecycle`，二进制接口 `https://www.inkeys.top/plugin/abi`，安全 `https://www.inkeys.top/plugin/safety`，主栏组件 `https://www.inkeys.top/plugin/bar`，设置项 `https://www.inkeys.top/plugin/settings`，策略开关 `https://www.inkeys.top/plugin/policy`。

## 1. 接口纪律

- **不要修改 `abi.h` 与 `plugin.hpp`。** `abi.h` 是 Inkeys 与所有插件共用的二进制约定，改了就与 Inkeys 不兼容。需要新能力时向 Inkeys 提需求，不要自己加接口。
- **优先使用 `plugin.hpp` 的封装**：从 `inkeys::plugin::PluginBase` 派生，重写 `OnStartup` / `OnReady` / `OnShutdown`（需要时再重写 `OnSettingChanged` / `OnSettingButton`），文件末尾写一次 `INKEYS_PLUGIN_ENTRY(类名)`。不要手写两个导出函数。
- **异常不得越过边界。** `PluginBase` 的回调、`Post` / `SetTimer` 传入的函数、主栏组件的点击处理已经被封装接住；你自己实现的任何 `IInkeys*` 接口方法，必须在方法内部接住所有 C++ 异常并返回 `HRESULT`（可用 `inkeys::plugin::Guard`）。
- **字符串**：一律 UTF-16、以 0 结尾。
  - Inkeys 传进来的 `const wchar_t*` 只在本次调用期间有效，要留用必须自己复制。
  - Inkeys 返回的 `IInkeysString*` 归你所有，用完必须 `Release`（`TakeString` 会转成 `std::wstring` 并释放）。
  - 传给 Inkeys 的字符串必须以 0 结尾；`std::wstring_view` 不保证这一点，先转成 `std::wstring`。
- **谁分配谁释放。** 不要把 `new` / `malloc` 出来的内存交给 Inkeys 释放，也不要 `delete` / `free` Inkeys 给的指针。跨边界的对象一律走 `AddRef` / `Release`。
- **不要让 STL 类型出现在边界上**：`std::wstring`、`std::vector`、`std::function` 等只能在插件内部使用。
- **带 `size` 字段的结构体**：调用前把 `size` 填成 `sizeof`。
- **按“名称 + 版本”取服务**，取不到（`E_NOINTERFACE`，封装里表现为空指针、空句柄、`false` 或调用方给的默认值）就降级，不要当成致命错误，也不要假设服务一定存在。
- 遇到不认识的阶段编号直接返回成功（`PluginBase` 已处理）。

## 2. 线程规则

- 插件的全部回调（`OnStartup`、`OnReady`、`OnShutdown`、`Post` 的任务、定时器回调、主栏组件的点击、设置项的事件）都在**该插件专属的工作线程**上依次执行，不会并发。回调之间共享的成员变量不需要加锁。
- **不要阻塞工作线程。** 回调要尽快返回；不要在回调里做网络请求、长时间的文件读写、`Sleep`、等待其他进程。
- 耗时工作放到插件自己创建的线程里，做完用 `Post` 把结果送回工作线程再处理。
- 宿主服务（日志、路径、任务、宿主信息、主栏组件、设置项、策略开关）可以从插件的任意线程调用。
- 事件是排队送达的：收到时 Inkeys 一侧的状态可能已经变了，需要当前值时重新读取。
- 自己创建的线程：
  - 线程函数的最外层必须接住所有 C++ 异常；这里的崩溃 Inkeys 接不住，会让 Inkeys 崩溃。
  - 必须在 `OnShutdown` 里通知它停止并等它结束；阻塞的 I/O 必须能被取消。
  - 不要在 `InkeysPluginCreate`（即插件类的构造函数）里创建线程，放到 `OnStartup` 或之后。
- 插件类的构造函数里不要做耗时工作，真正的初始化放到 `OnStartup`。

## 3. 退出回调的时限

- `OnShutdown(const ShutdownContext& context)` 必须在 `context.deadlineMs` 毫秒内返回。Inkeys 等待全部插件总共 3 秒，目前传入的 `deadlineMs` 是 2500。
- 超时后 Inkeys 不再等待，进程随即结束；此时还没写完的文件会留下半截数据。
- 所以：要保存的数据尽量平时就保存好（先写临时文件再替换）；退出回调里只做收尾（停线程、写一次小文件）。

## 4. 清单与 ID

- 清单文件名固定为 `plugin.json`，放在工程目录下，UTF-8 编码。顶部用 `$schema` 引用 SDK 的 `schema\plugin.schema.json`。
- 必填：`manifestVersion`（当前只能是 `1`）、`id`、`name`、`version`、`sdk`、`entry`。
- 版本号一律 `x.y.z` 三段数字。`sdk` 填构建所用的 SDK 版本，当前为 `0.2.0`。
- 作者写成数组 `authors`，1–8 项，每项 `{ "name": 必填, "email": 选填 }`。不要写单个字符串的 `author`。
- 插件 ID：点分、至少两段，每段只含字母、数字、`-`、`_`，不超过 128 个字符；**不得以 `Inkeys.` 开头**，第一段不得是 `Component` 或 Windows 保留设备名（均不区分大小写）；不得与内置插件同名（当前为 `hickorytrail.islandcaller`）。
- `.vcxproj` 里的 `InkeysPluginId` 必须与 `plugin.json` 的 `id` 完全一致；插件目录名也必须等于 ID。
- `entry`、`icon`、`settings` 里的路径相对插件目录，不得跳出目录。架构子目录名固定：Win32 → `bin/x86/`，x64 → `bin/x64/`，ARM64 → `bin/arm64/`。DLL 文件名等于工程名，改了工程名要同步改这里。
- 插件自己的数据只写进数据目录（`DataDirectory()`，即插件目录下的 `Data\`），不要写到插件目录的其他位置，也不要写进 Inkeys 自己的目录。
- 设置项的取值由 Inkeys 保存在 `Data\settings.json`，**插件不得直接读写这个文件**，一律用 `GetSetting*` / `SetSetting*`。

## 5. 主栏组件、设置项、策略开关

- 主栏组件在 `OnStartup` 或之后用 `RegisterBarComponent` 注册。返回的 `BarComponent` 与禁用功能点返回的 `PolicyToken` **必须保存为插件类的成员**：它们析构时就会注销组件、解除禁用。
- 组件的本地 ID：1–64 个字符，只含字母、数字、`-`、`_`。**本地 ID 是兼容性承诺，发布之后不要改**，改了就等于换了一个新按钮，用户布局里的旧按钮变成未知按钮。每个插件最多 16 个组件。
- 组件图标随插件分发：在工程里把文件列为 `None` 项并加 `<InkeysPluginContent>true</InkeysPluginContent>`。SVG 用 UTF-8 文本、写明 `width` 与 `height`、颜色用主题占位色 `rgba(10,0,7,0)`，不超过 256 KiB；PNG 不超过 1 MiB、宽高各不超过 1024 像素，不随主题着色。
- 设置项写在声明文件（通常是 `settings.json`）里，清单用 `settings` 字段指向它，顶部用 `$schema` 引用 SDK 的 `schema\settings.schema.json`。声明里任何一处不合法都会让整份声明作废；改完声明要对照 Schema 检查。条目类型与读写方法要对应：`toggle` → Bool，`integer` → Int，`slider`、`number` → Number，`select`、`text` → String。
- 设置项的“是否可用”与“说明文字”只在本次运行有效，每次启动要重新设置。
- `DenyFeature` / `DenyBarButton` 的原因必填，不能是空串。功能点名用 `abi.h` 里的常量（`INKEYS_FEATURE_ANNOTATION_ENTER`、`INKEYS_FEATURE_BAR_BUTTON_PREFIX`），不要自己拼写不存在的功能点。禁用失败时降级，不要反复重试。

## 6. 生成与调试

- 工程必须导入 SDK 的 `build\Inkeys.Plugin.props`（在 `Microsoft.Cpp.props` 之后）与 `build\Inkeys.Plugin.targets`（在 `Microsoft.Cpp.targets` 之后）。不要自己另配包含路径或复制脚本。
- 工程用 `InkeysPluginSdkPath`（带结尾反斜杠）指向 SDK 根目录。
- 配置为 Debug、Release × Win32、x64、ARM64；工具集 v143，C++20，`/utf-8`。
- 命令行生成示例（MSBuild 的路径以本机 Visual Studio 的实际安装为准）：

  ```text
  MSBuild.exe samples\cpp\Hello\Hello.sln /p:Configuration=Debug /p:Platform=x64
  ```

- 生成后的标准插件目录在 `<解决方案目录>\out\<配置>\<插件ID>\`。三种平台共用同一个目录。
- 调试：Inkeys.exe 的路径来自环境变量 `INKEYS_DEBUG_EXE`，或工程旁的 `Inkeys.Plugin.user.props` 里的 `InkeysDebugExe`（后者优先，且不进版本库）。启动参数是 `--plugin-dev-dir "<布局目录>"`，路径不带结尾反斜杠。前提是用户已在 Inkeys 设置的“插件”页打开第三方插件总开关。
- 不要替用户启动 Inkeys 或修改用户的环境变量，除非用户明确要求。

## 7. 禁止事项

- 不调用 `abort`、`exit`、`_exit`、`quick_exit`、`std::terminate`、`ExitProcess`、`TerminateProcess`、`__fastfail`。插件无权结束 Inkeys 进程。（`samples\cpp\Hello` 里的 `__fastfail` 是验收用的故障开关，不是范例。）
- 不在 `DllMain` 里做任何事：不创建线程、不加载其他 DLL、不调用 Inkeys。最好不写 `DllMain`。
- 不卸载自己：不调用 `FreeLibrary` / `FreeLibraryAndExitThread` 卸载插件 DLL。插件 DLL 一旦加载就驻留到进程结束。
- 不依赖 Inkeys 的运行库：不假设 Inkeys 与插件的 `malloc` / `free`、`FILE*`、`errno`、locale、STL 对象可以互通。
- 不安装进程级的全局钩子或处理器来改变 Inkeys 的行为：`SetUnhandledExceptionFilter`、`_set_invalid_parameter_handler`、`signal`、`std::set_terminate`、`SetErrorMode` 等。
- 不修改 Inkeys 的窗口、窗口过程、线程优先级、进程优先级、当前目录、DLL 搜索路径。
- 不读写 Inkeys 的配置文件与其他插件的目录。
- 不把来自文件、网络、IPC 的数据当作可信数据：长度、范围、格式都要校验后再用。插件自己数据目录里的文件也算外部输入。
- 发布版本里不留 `assert` 等失败时直接结束进程的检查。

## 8. C# 插件

C# 插件同样遵守上面第 1–7 节里与语言无关的规则（线程、退出时限、清单、宿主服务、禁止事项）。另外：

- 目标框架必须是 `net10.0`，引用 NuGet 包 `Inkeys.Plugin`。工程里定义 `InkeysPluginId`（与 `plugin.json` 的 `id` 完全一致）与 `InkeysPluginClass`（插件类的完整类名，该类派生自 `Inkeys.Plugin.PluginBase`，有公开的无参构造函数）。不要自己写入口函数或 `[UnmanagedCallersOnly]` 导出。
- `plugin.json` 的入口写成 `{ "type": "dotnet", "assembly": "bin/dotnet/<程序集文件名>" }`。
- 不要依赖 WPF、WinForms 等桌面运行时，也不要假设插件自带的 `runtimeconfig.json` 会生效：Inkeys 只启动一份基础的 .NET 10 运行时，所有 C# 插件共用。
- **不要阻塞工作线程。** 回调里不做网络请求、长时间的文件读写、`Thread.Sleep`；耗时工作用 `Task.Run` 或自建线程放到后台。
- **`await` 之后不在工作线程上。** SDK 没有提供 `SynchronizationContext`，`await` 之后的代码在线程池上继续。要改按钮、读写只在工作线程上访问的字段，先用 `Post` 回到工作线程。工作线程与后台共用的字段用 `Interlocked`、`Volatile` 或锁。
- **不要在回调里用 `.Result`、`.Wait()`、`Task.WaitAll`、`GetAwaiter().GetResult()` 等待需要工作线程才能完成的任务**（例如等一个靠 `Post` 的回调来完成的任务）：工作线程正被你阻塞，会一直卡到退出时限。
- 不要把回调写成 `async void`，也不要在任何地方写 `async void` 方法（事件处理器之外）；其中的异常会成为未处理异常。
- **自建线程、线程池工作项、后台任务的最外层必须 `catch (Exception)`**，失败写日志。未处理的异常会让 Inkeys 隔离并禁用你的插件。
- **`OnShutdown` 里取消并等待后台任务**：用一个贯穿所有后台工作的 `CancellationTokenSource`，退出时 `Cancel()`，再有上限地等待（总时间不超过 `context.DeadlineMs`，留出余量）；被等待的任务必须不需要工作线程就能结束。
- 主栏组件与策略凭据由 `PluginBase` 一直持有，**不会因为垃圾回收而注销或解除**；不再需要时显式调用 `Remove()` / `Revoke()`（或 `Dispose()`）。要再次改它的状态，就把返回值保存为字段。
- P/Invoke 与 `unsafe` 代码里的访问冲突会让 .NET 运行时直接结束 Inkeys 进程；能用托管 API 就不用 P/Invoke，必须用时严格校验指针、长度与缓冲区。
- 不调用 `Environment.Exit`、`Environment.FailFast`；不调用 `ExceptionHandling.SetUnhandledExceptionHandler`（全进程只能设一次，已由 Inkeys 设置）。
- 依赖包的 `contentFiles` 会进入插件目录，不需要时在包引用上加 `ExcludeAssets="contentFiles"`；其余不想要的输出写进 `InkeysPluginLayoutExclude`。
- 生成用 `dotnet build`；调试用启动配置 `Inkeys`（`dotnet run --launch-profile Inkeys`），Inkeys.exe 的路径来自环境变量 `INKEYS_DEBUG_EXE` 或工程旁 `Inkeys.Plugin.user.props` 里的 `InkeysDebugExe`。
- C# 文件沿用用户项目已有的编码与换行；SDK 自身的 C# 文件用 UTF-8 带 BOM、CRLF。

## 9. 文件格式

- 所有文本文件用 CRLF 换行。
- `.h`、`.hpp`、`.cpp` 用 UTF-8 **带 BOM**。
- 其余文本文件（`.json`、`.md`、`.props`、`.targets`、`.vcxproj`、`.sln`）用 UTF-8 **不带 BOM**。
- 修改已有文件时保持它原来的编码与换行，不要造成整文件差异。
- SDK 自身的文档与注释用简体中文；你的插件沿用用户项目已有的语言习惯。

## 10. 修改 SDK 本身时

只有在用户明确要求修改 SDK 仓库时才适用：

- `abi.h` 已发布的接口只增不改：不改方法的顺序、参数、含义，不在中间插入方法，新能力以新的服务名或新的服务版本出现；主版本为 0 期间，改动 `abi.h` 的任何已有内容都要提升次版本。
- 改了 `build\` 下的共享属性或目标，要把模板与示例在 Win32、x64、ARM64 三种平台上各生成一遍确认。
- 新增清单或设置声明的字段时，`schema\` 下对应的 Schema 与本站的文档同步修改。

## 11. 版本控制

- 未经用户明确授权，不执行 `git commit`、`git push`。
