---
title: C# SDK
---

**C# SDK 是 NuGet 包 `Inkeys.Plugin`：`abi.h` 的托管声明、与 C++ `plugin.hpp` 对等的封装，以及生成入口、摆放插件目录的生成目标。** 托管插件在 Inkeys 眼里与原生插件相同：入口交出一个 `IInkeysPlugin`，之后全部经 `abi.h` 的接口往来，工作线程、宿主服务、出错隔离、退出时限都一样。所以[生命周期与线程](/plugin/lifecycle)、[主栏组件](/plugin/bar)、[设置项](/plugin/settings)、[策略开关](/plugin/policy)各页的规则对 C# 插件同样成立；本页只讲 C# 特有的部分。

建工程见[快速开始（C#）](/plugin/quick-start-csharp)。

## 与 C++ 封装的对照

命名空间 `Inkeys.Plugin`。插件类派生自 `PluginBase`，下面这些成员都是 `protected`：

| C++（`plugin.hpp`） | C#（`Inkeys.Plugin`） | 说明 |
| --- | --- | --- |
| `OnStartup()`、`OnReady()` | `OnStartup()`、`OnReady()` | 同名 |
| `OnShutdown(const ShutdownContext&)` | `OnShutdown(ShutdownContext context)` | `context.DeadlineMs` |
| `OnSettingChanged`、`OnSettingButton` | `OnSettingChanged(string)`、`OnSettingButton(string)` | 同名 |
| `Log().Info(...)` | `Log.Info(...)` | `Log` 是属性；另有 `Debug`、`Warn`、`Error` 与 `Write(LogLevel, string)` |
| `PluginId()`、`PluginDirectory()`、`DataDirectory()`、`Language()` | `PluginId`、`PluginDirectory`、`DataDirectory`、`Language` | 属性 |
| `GetHostVersion()` | `HostVersion` | 属性，`record struct`，`ToString()` 得到 `x.y.z` |
| `Post`、`SetTimer`、`CancelTimer` | `Post`、`SetTimer`、`CancelTimer` | 同名；`SetTimer` 另有接受 `TimeSpan` 的重载 |
| `RegisterBarComponent(..., HRESULT* error)` | `RegisterBarComponent(...)`、`RegisterBarComponent(..., out int error)` | 失败返回 `null` |
| `GetSetting*`、`SetSetting*`、`SetSettingEnabled`、`SetSettingDescription`、`ResetSettingDescription` | 同名 | 整数为 `long` |
| `DenyFeature`、`DenyBarButton` | 同名，带 `out int error` 的重载 | 失败返回 `null` |
| `INKEYS_FEATURE_ANNOTATION_ENTER` | `Features.AnnotationEnter` | `Features.BarButton(id)` 拼出 `bar.button:<id>` |
| `QueryService<T>(name, version)` | `QueryService<T>(name, version)` | `T` 取 `Inkeys.Plugin.Abi` 里的接口；取不到返回 `null` |
| `INKEYS_PLUGIN_ENTRY(类名)` | 工程属性 `InkeysPluginClass` | 生成目标据此生成入口类 |

宿主没有某项服务时，封装与 C++ 一样安静地降级：注册与禁用返回 `null`，读设置返回调用方给的默认值，写设置返回 `false`，不抛异常。

插件类的构造函数里不要做耗时工作，也不要调用宿主服务；真正的初始化放到 `OnStartup`。

## 线程模型

- 全部回调——三个阶段回调、`Post` 的任务、定时器回调、主栏点击、设置项事件——都在本插件专属的**工作线程**上依次执行，不会并发，与 C++ 相同。只在工作线程上读写的字段不需要加锁。
- 宿主服务可以从任意线程调用，包括线程池。
- **`await` 不会自动回到工作线程。** SDK 没有在工作线程上安装 `SynchronizationContext`。在回调里 `await` 一个任务之后，后续代码在线程池上继续运行，已经不在工作线程上了。所以：
  - 耗时工作用 `Task.Run` 或自己的线程放到后台；
  - 做完之后用 `Post` 把结果送回工作线程，再去改按钮、读写只在工作线程上访问的字段。
- 不要把回调本身写成 `async void`：回调在第一个 `await` 处就返回了，后面的代码跑在线程池上，异常也成了未处理异常（见下文）。

下面是按 SecRandom 闪抽插件简化的示意：点击时把请求交给线程池，结果用 `Post` 送回工作线程。实际插件还给每次请求编一个代次，结果送回时代次已过期（期间又发起了新的请求或探测）就丢弃，避免旧结果覆盖新状态：

```cs
private void OnClick(BarClick click)
{
	if (Interlocked.CompareExchange(ref drawBusy, 1, 0) != 0)
	{
		Log.Info("上一次闪抽请求尚未结束，本次点击已忽略");
		return;
	}
	try
	{
		drawTask = Task.Run(DrawAsync);
	}
	catch (Exception)
	{
		Volatile.Write(ref drawBusy, 0);
		Log.Warn("创建闪抽任务失败");
	}
}

// 在线程池上执行一次快速抽取。日志服务与 Post 可以从任意线程调用。
private async Task DrawAsync()
{
	Outcome outcome = Outcome.Failed;
	try
	{
		// …… await 网络或管道请求，按结果设置 outcome；每一种异常都在这里接住 ……
	}
	catch (Exception)
	{
		// 最外层保险：任何异常都不能逃出后台任务。
	}
	finally
	{
		Volatile.Write(ref drawBusy, 0);
	}
	try
	{
		Outcome result = outcome;
		_ = Post(() => OnDrawDone(result));   // 回到工作线程再改按钮
	}
	catch (Exception)
	{
	}
}
```

### 退出时停下后台工作

`OnShutdown` 必须在 `context.DeadlineMs` 内返回（目前是 2500 毫秒）。后台任务要能被取消，退出时取消并有上限地等待（示意；实际插件从调用 `Cancel()` 之前开始计时，取消加等待合计不超过 1 秒）：

```cs
// 退出时取消全部后台请求。不 Dispose：退出等待超时后任务可能仍在引用它。
private readonly CancellationTokenSource shutdown = new();

protected override void OnShutdown(ShutdownContext context)
{
	CancelTimer(probeTimerId);
	probeTimerId = 0;
	// 取消进行中的抽取与确认，最多等 1 秒让它们结束（远小于宿主留给退出回调的时间）。
	shutdown.Cancel();
	var pending = new List<Task>(2);
	if (drawTask is not null)
		pending.Add(drawTask);
	if (pingTask is not null)
		pending.Add(pingTask);
	try
	{
		if (pending.Count != 0 && !Task.WaitAll(pending.ToArray(), ShutdownWaitMs))
			Log.Warn("退出时仍有 SecRandom 请求没有结束，不再等待");
	}
	catch (Exception)
	{
		// 任务内部已接住全部异常，这里只是保险。
	}
}
```

这里的等待之所以安全，是因为这些任务自己不需要工作线程就能结束（它们只在最后 `Post` 一次结果）。**不要在回调里用 `.Result`、`.Wait()`、`Task.WaitAll` 等待需要工作线程才能完成的任务**，例如等一个靠 `Post` 投递的回调来完成的 `TaskCompletionSource`：工作线程正被你阻塞，那个回调永远轮不到执行。

## 组件与凭据的生命周期

与 C++ 不同，C# 没有“析构即注销”：

- `RegisterBarComponent` 返回的 `BarComponent`、`DenyFeature` / `DenyBarButton` 返回的 `PolicyToken`，由 `PluginBase` 一直持有，**直到你调用 `Remove()` / `Revoke()` 或 `Dispose()`**。不保存返回值、或者变量被垃圾回收，组件不会因此消失，禁用也不会因此解除。
- 所以不再需要时要显式调用 `Remove()` / `Revoke()`（两者都实现了 `IDisposable`，`Dispose()` 等同于它们）；重复调用无害。
- 想再次修改组件的状态，就要把返回值保存为字段。`IsRegistered`、`IsActive` 说明句柄是否仍然有效。
- 插件停止（正常退出、出错被隔离）时，Inkeys 照常自动撤下它的全部组件、收回全部禁用。

```cs
counter = RegisterBarComponent("counter", "Hello 计数", "Hello",
	"每点一次切换选中状态，并在按钮下方显示点击次数。", "icons/counter.svg", OnCounterClick, out int error);
if (counter is null)
	Log.Warn("注册主栏组件 counter 失败，HRESULT = " + Hex(error));

annotationDeny = DenyFeature(Features.AnnotationEnter, "Hello 示例：deny-annotation.flag 存在", out int denyError);
// ……
annotationDeny?.Revoke();   // 不再需要时显式解除
annotationDeny = null;
```

## 异常

| 发生在哪里 | 结果 |
| --- | --- |
| 回调里（阶段回调、`Post` 的任务、定时器、点击、设置事件） | 封装接住，转成失败的 `HRESULT` 并写一条日志。`OnStartup`、`OnReady` 抛异常视为插件初始化失败，插件被标为出错、不再收到回调；其余回调只记日志 |
| 插件自建线程、线程池工作项（`ThreadPool.QueueUserWorkItem`、`System.Threading.Timer` 回调等）、`async void` 方法里**未处理**的异常 | Inkeys 按异常所在的程序集认出是哪个插件，**当场隔离它并自动禁用**，Inkeys 继续运行。认不出属于哪个插件时，进程按 .NET 的默认行为结束 |
| 托管调用链上的**原生访问冲突**（例如 P/Invoke 给原生函数传了坏指针） | .NET 运行时把它当作致命错误，**直接结束 Inkeys 进程**，宿主来不及处理。下次启动时，崩溃时正在执行回调的插件被自动禁用 |
| `Environment.FailFast` | 进程直接结束；下次启动时插件被自动禁用 |

- 托管代码里的空引用只会得到可以捕获的 `NullReferenceException`，不是访问冲突。真正危险的是 `unsafe` 代码、P/Invoke 与原生依赖。
- 自建线程与后台任务的最外层必须 `catch (Exception)`。`Task` 里没接住的异常保存在任务对象里，不会结束进程、也不会触发隔离，但没人观察就会悄悄丢失，所以同样要在任务内部接住并记日志。
- 不要调用 `Environment.Exit`、`Environment.FailFast`，不要设置全进程的异常处理（`AppDomain.UnhandledException` 之类的订阅只能观察，不能阻止宿主的处理；`ExceptionHandling.SetUnhandledExceptionHandler` 已由 Inkeys 设置，全进程只能设一次）。

更多见[安全与故障处理 · 托管插件](/plugin/safety#托管插件)。

## 依赖与布局

- **每个插件自带一份 `Inkeys.Plugin.dll`。** 它随插件的 NuGet 依赖一起复制到 `bin\dotnet\`；Inkeys 只认 `abi.h`，不提供共享的 SDK 程序集。不同插件可以用不同版本的 C# SDK（只要接口版本兼容）。
- **每个插件在自己的加载上下文里。** Inkeys 把每个插件程序集放进一个独立的、不可卸载的程序集加载上下文，按插件的 `.deps.json` 解析依赖。两个插件可以依赖同一个库的不同版本，互不影响。
- **全进程只有一份 .NET 10 运行时**，由 Inkeys 在第一次加载 C# 插件时启动，所有 C# 插件共用。插件自带的 `.runtimeconfig.json` 不起作用；运行时只包含基础的 `Microsoft.NETCore.App`，插件不能依赖 WPF、WinForms 等桌面运行时，也不能改用其他 .NET 版本。
- 没有启用任何 C# 插件时，Inkeys 不启动 .NET 运行时。
- 生成输出目录的全部内容都会进入布局目录的 `bin\dotnet\`。不想带进插件目录的文件有两种去法：
  - 依赖包的 `contentFiles` 会被复制进生成输出目录。在包引用上排除它：

    ```xml
    <PackageReference Include="SecRandom.Integration.Client" Version="1.2.0" ExcludeAssets="contentFiles" />
    ```

  - 其余不想要的输出文件写进属性 `InkeysPluginLayoutExclude`：相对生成输出目录，可用通配符，多个用分号隔开、不加空格：

    ```xml
    <InkeysPluginLayoutExclude>*.official-proof.json;*.xml</InkeysPluginLayoutExclude>
    ```

## 生成目标的属性

| 属性 | 说明 |
| --- | --- |
| `InkeysPluginId` | 必填。插件 ID，必须与 `plugin.json` 的 `id` 完全一致 |
| `InkeysPluginClass` | 必填。插件类的完整类名（含命名空间，不带 `global::`） |
| `InkeysDebugExe` | 调试用的 Inkeys.exe；不写时取环境变量 `INKEYS_DEBUG_EXE`。建议写在工程旁的 `Inkeys.Plugin.user.props` 里 |
| `InkeysPluginLayoutDir` | 布局目录，默认 `<out>\<配置>\<插件ID>` |
| `InkeysPluginLayoutExclude` | 不复制进 `bin\dotnet\` 的输出文件 |
| `InkeysPluginSdkVersion` | 只读，当前 SDK 版本 `0.2.0`，对应清单的 `sdk` |
| 元数据 `InkeysPluginContent` | 加在 `None` 或 `Content` 项上：按相对路径复制进插件目录 |

`settings.json` 与 `icon.png` 放在工程目录下就会自动复制，不需要标记。工程目录下的 `out\` 是布局输出，不会被当作源文件。
