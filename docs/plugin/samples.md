---
title: 示例
---

**四个可以读源码的完整例子：SDK 里 C++ 与 C# 两个版本的 Hello 示例，覆盖全部回调与服务；Inkeys 自带安装版的 IslandCaller（C++）与 SecRandom 闪抽（C#），两个真实在用的插件。**

## Hello

C++ 版。位置：SDK 的 `samples\cpp\Hello\`。插件 ID `example.hello`。

| 文件 | 内容 |
| --- | --- |
| `Hello.cpp` | 插件代码 |
| `plugin.json` | 清单，带英文 `locales` 与 `settings` |
| `settings.json` | 设置项声明，九种条目各一例 |
| `icons\counter.svg`、`icons\pause.png` | 两个主栏组件的图标 |
| `Hello.vcxproj`、`Hello.sln` | 工程，演示 `InkeysPluginContent` 的写法 |

它演示了：

- 启动、就绪、退出三个回调；日志、路径、宿主信息服务；`Post` 投递任务；重复定时器，以及在定时器自己的回调里取消它。
- [主栏组件](/plugin/bar)：`counter`（SVG 图标，随主题着色，每点一次切换选中状态并把栏内文字改成点击次数）与 `pause`（PNG 图标，按原样绘制，被点后禁用 5 秒再恢复）。
- [设置项](/plugin/settings)：九种条目；启动时读取全部取值；一个开关控制另一项是否可编辑；按钮项写另一项的值并改写自己的说明文字。
- [策略开关](/plugin/policy)：按开关文件禁用“进入批注”或某个主栏按钮，并在文件删除后解除。

### 运行

Hello 就在 SDK 仓库里，工程里的 SDK 相对路径不用改。打开 `Hello.sln`，按[快速开始](/plugin/quick-start#_7-按-f5-调试)配置好 `INKEYS_DEBUG_EXE`，打开第三方插件总开关，选与 Inkeys 相同的架构按 F5 即可。启动后在 Inkeys 设置的组件库里能看到两个按钮，在插件详情页能看到设置项，Inkeys 的日志里有每一步的记录。

### 开关文件

Hello 同时是插件框架验收用的被测对象，所以带有几个“开关文件”：在它的数据目录（插件目录下的 `Data\`，开发加载时是布局目录下的 `Data\`）里放一个指定名字的文件，就会触发对应的行为。**它们是用来观察 Inkeys 怎样处理故障的，不是写法范例**；正常使用时不要放这些文件。

| 文件 | 行为 | 观察什么 |
| --- | --- | --- |
| `click-sleep.flag` | 点击回调里睡 5 秒 | 点击在插件自己的工作线程上执行，这期间主栏照常可用 |
| `fault-startup-throw.flag` | 启动回调里抛出 C++ 异常 | 封装接住并返回失败，插件被标为出错 |
| `fault-crash.flag` | 定时器回调里向空指针写入 | Inkeys 接住访问冲突、继续运行，并立即禁用插件（开发加载时不禁用） |
| `fault-failfast.flag` | 定时器回调里调用 `__fastfail` | Inkeys 拦不住、直接崩溃；下次启动时插件已被禁用 |
| `fault-shutdown-hang.flag` | 退出回调里睡 60 秒 | Inkeys 不等它，按时退出 |
| `deny-annotation.flag` | 禁用 `annotation.enter`，删除即解除 | 进入批注的规则；白板不受影响 |
| `deny-button.flag` | 禁用一个主栏按钮。文件内容写组件的完整 ID（UTF-8，首尾空白忽略），为空时禁用清空按钮 `Inkeys.Bar.Clean`；改内容即换一个按钮，删除即解除 | 按钮灰显、点击无效 |

`fault-crash.flag` 与 `fault-failfast.flag` 在定时器每次触发时检查（每 2 秒一次，共 5 次）；两个 `deny-` 文件在启动时检查一次，之后每 0.5 秒检查一次。

## IslandCaller

IslandCaller 在主栏上放一个点名按钮，通过 [IslandCaller](https://github.com/HickoryTrail/IslandCaller) 的 IpcLite 命名管道随机抽取学生。插件 ID `hickorytrail.islandcaller`。它是**内置第三方插件**：Inkeys 带着它编译好的安装版，用户在插件页点“安装”后释放到 `Inkeys\Plugin\hickorytrail.islandcaller\`，之后按第三方插件运行（启用开关、故障处理、更新），只是不受第三方插件总开关影响；详情页还提供卸载与升级/降级，运行的始终是本地版本。

源码在独立的插件仓库 [InkeysPlugin/InkeysPlugin-IslandCaller](https://github.com/InkeysPlugin/InkeysPlugin-IslandCaller)（`src\`），编译打包后的插件目录由 Inkeys 主仓库的 `Inkeys/src/plugin/builtin/hickorytrail.islandcaller/` 收录。使用前提：ClassIsland 与 2.1.0.4 或更高版本的 IslandCaller，并开启 IpcLite。

| 文件 | 内容 |
| --- | --- |
| `src\IslandCaller.cpp` | 插件代码，只用 SDK 的 `plugin.hpp` |
| `plugin.json` | 清单：顶层英文，`locales` 给出简体中文 |
| `settings.json` | 一个设置项：点名人数（整数，1–10） |
| `icons\call.svg` | 按钮图标，按主栏图标规范绘制 |
| `icon.png` | 插件图标（清单的 `icon`），插件页显示 |
| `src\NamedPipe.h` | 可取消的命名管道读写，归这个插件所有 |

值得一读的地方：

- **耗时请求放在自己的线程上。** 点名请求最多要等 5 秒，而 Inkeys 退出时只给插件 3 秒，所以点击回调只是启动一个 `std::jthread`，同一时间最多一个请求，在途时再点只记一条日志、不排队。
- **退出时能取消阻塞的 I/O。** `OnShutdown` 里 `request_stop()` 并 `join()`；管道读写接收 `stop_token`，收到停止请求后立即结束阻塞中的连接与读写，远在时限之内返回。`std::jthread` 成员放在类的最后，析构时最先停下后台线程。
- **自己线程里的异常全部接住。** 后台线程的函数体包在 `try` / `catch (...)` 里，失败只写日志。
- **只在需要时连接对方。** IslandCaller 的管道服务端很脆弱，所以插件不做任何周期探测，只在点名时连接；按钮始终可点，IslandCaller 没运行时点击只写一条警告。点名人数在每次点击时现读，不需要处理设置事件。
- **按界面语言给文字。** 组件的名称与栏内文字按 `Language()` 取：`zh` 开头用中文，否则用英文。

它就是一个普通的第三方插件：入口用 `INKEYS_PLUGIN_ENTRY`，按三种架构分别编译，清单的 `entry` 按架构写 DLL 路径；设置取值存在 `Inkeys\Plugin\hickorytrail.islandcaller\Data\settings.json`。

## C# 版 Hello

位置：SDK 仓库 `samples/csharp/Hello`，与 C++ 版的 `samples/cpp/Hello` 并列。插件 ID `example.hello.csharp`，与 C++ 版逐项对等：两个主栏组件、九种设置项、两个策略开关文件，以及同样的故障开关文件。

| 文件 | 内容 |
| --- | --- |
| `Hello.cs` | 插件代码 |
| `Hello.csproj` | 工程：`InkeysPluginId`、`InkeysPluginClass`，两个图标标了 `InkeysPluginContent` |
| `plugin.json` | 清单，`entry` 为 `dotnet` 入口 `bin/dotnet/Hello.dll` |
| `settings.json` | 与 C++ 版相同的设置项声明（放在工程目录下即自动复制） |
| `Properties\launchSettings.json` | 调试启动配置 `Inkeys` |

运行：先在 SDK 的 `dotnet\` 目录 `dotnet pack src\Inkeys.Plugin -c Release`，示例经 `samples\csharp\nuget.config` 的本机包源（指向 `dotnet\artifacts\packages`）取到它；然后在示例目录 `dotnet build`，按[快速开始（C#）](/plugin/quick-start-csharp#_7-调试)配置 `INKEYS_DEBUG_EXE` 后 `dotnet run --launch-profile Inkeys`。生成之后的插件目录在 `out\<配置>\example.hello.csharp\`。

开关文件与 C++ 版相同，下面几个的行为不同或是 C# 版独有：

| 文件 | C# 版的行为 |
| --- | --- |
| `fault-crash.flag` | 经 P/Invoke 让系统函数往无效地址写入（托管代码里的空引用只会得到可以捕获的 `NullReferenceException`）。调用链上有托管代码时，.NET 运行时把访问冲突当作致命错误，**直接结束 Inkeys**；下次启动时插件已被禁用。这一点与 C++ 版不同 |
| `fault-failfast.flag` | 调用 `Environment.FailFast`，进程直接结束 |
| `fault-thread-throw.flag` | C# 版独有：启动回调里新建一个线程，在其中抛出未处理的异常。Inkeys 继续运行，插件被隔离，下次启动时已被禁用 |

## SecRandom 闪抽

SecRandom 闪抽在主栏上放一个“闪抽”按钮，点击后通过 [SecRandom](https://github.com/SECTL/SecRandom) 的自动化 IPC 让它执行一次快速抽取。它是一个 C# 插件，插件 ID `sectl.secrandom`，许可证 GPL-3.0-only。与 IslandCaller 一样是**内置第三方插件**：Inkeys 带着它的安装版（托管程序集三种架构共用一份），用户在插件页点“安装”后释放到 `Inkeys\Plugin\sectl.secrandom\`，详情页同样提供卸载与升级/降级。

源码位置：[InkeysPlugin/InkeysPlugin-SecRandom](https://github.com/InkeysPlugin/InkeysPlugin-SecRandom)（与 SDK 仓库并排放在同一目录下时，本机包源 `..\SDK\dotnet\artifacts\packages` 直接可用）。作者 AlanCRL、黎泽懿_Aionflux。

| 文件 | 内容 |
| --- | --- |
| `src\SecRandomPlugin.cs` | 插件代码 |
| `SecRandom.csproj` | 工程：引用 `Inkeys.Plugin` 与 SecRandom 官方集成 SDK `SecRandom.Integration.Client`（`ExcludeAssets="contentFiles"`） |
| `plugin.json` | 清单：顶层英文，`locales` 给出简体中文；`entry` 为 `bin/dotnet/SecRandom.InkeysPlugin.dll` |
| `settings.json` | 一个设置项：“SecRandom 未运行时禁用按钮”（开关，默认开） |
| `icons\quick-draw.svg` | 按钮图标 |
| `icon.png` | 插件图标（清单的 `icon`），插件页显示 |
| `nuget.config` | 本机包源 |

使用前提：桌面版 SecRandom 3.2.0 或更高版本，开启了自动化 IPC，与 Inkeys 在同一台电脑、同一用户下运行；以及 C# 插件的系统要求（Windows 10 或更高版本、.NET 10 运行时）。

值得一读的地方：

- **探测不打扰对方。** 开关打开时每 3 秒用 `WaitNamedPipeW` 只查管道是否存在，不建立连接；管道从无到有时、以及之后每 60 秒，才用一次 2 秒超时的 `PingAsync` 确认自动化 IPC 已开启，据此 `SetEnabled`。只在状态变化时才通知 Inkeys。
- **请求放在线程池上，结果用 `Post` 送回。** 点击时 `Task.Run` 一个异步请求（最多等 5 秒），同一时间最多一个，在途时再点只记日志。`await` 之后代码在线程池上继续，所以按钮状态一律在 `Post` 回工作线程之后再改；“请求在途”的标志用 `Interlocked` 访问，其余状态只在工作线程上读写。
- **后台任务的异常全部接住。** 每个异步方法的最外层都有 `catch (Exception)`，失败一律写日志。`Task` 里没接住的异常虽然不会结束进程，却会悄悄丢失；换成自建线程或 `async void`，逃出的异常更会被 Inkeys 当作插件故障，隔离并禁用插件。
- **退出时取消并有上限地等待。** `OnShutdown` 取消探测定时器，`Cancel()` 一个贯穿所有请求的 `CancellationTokenSource`，再用 `Task.WaitAll` 最多等 1 秒。这些任务自己不需要工作线程就能结束，所以这里的等待不会死锁。
- **不带不需要的文件。** 集成 SDK 的包里有一个 `official-proof.json`（只有结果通知与浮窗联动需要），在包引用上加 `ExcludeAssets="contentFiles"`，它就不会进入插件目录。
- **请求失败不自动重试**（抽取可能已经执行），只在日志里写一条警告；SecRandom 不可用时按钮随即变灰。
