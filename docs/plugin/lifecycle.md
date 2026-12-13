---
title: 生命周期与线程
---

**插件的全部回调都在它专属的工作线程上依次执行；回调要尽快返回，退出回调有时限。**

## 一张图

```text
Inkeys 启动
  │  读清单、检查兼容、加载 DLL、核对接口版本
  │  InkeysPluginCreate  →  创建插件对象（插件类的构造函数，不要在这里做事）
  ▼
启动阶段  OnStartup      日志、配置、多语言已就绪；窗口与画布尚未创建
  ▼
就绪阶段  OnReady        Inkeys 启动完成
  ▼
运行期    Post 的任务、定时器回调、主栏点击、设置项事件
  ▼
退出      OnShutdown     有时限；之后进程结束
```

## 加载

Inkeys 按依赖顺序处理每个要加载的插件，任何一步不通过都不再往下走，也不会调用插件的业务代码：

1. 读 `plugin.json`，检查清单、最低宿主版本、SDK 版本、依赖。
2. 检查 DLL 文件头里的机器类型是否与 Inkeys 的架构一致。
3. 在插件的工作线程上加载 DLL。DLL 依赖的其他 DLL 从插件自己的目录解析。
4. 调用导出函数 `InkeysPluginGetAbiVersion`，核对接口版本。
5. 调用导出函数 `InkeysPluginCreate`，创建插件对象。

C# 插件没有机器类型可查：Inkeys 在它的工作线程上按需启动 .NET 10 运行时（全进程只启动一次），再加载程序集、取 SDK 生成的入口，之后第 4、5 步相同。见 [C# SDK](/plugin/csharp)。

`InkeysPluginCreate` 对应到封装里就是**插件类的构造函数**（C++ 与 C# 都是）。这里不要做耗时工作、不要创建线程、不要访问文件；真正的初始化放到 `OnStartup`。

插件 DLL 一旦加载就不会被卸载，直到进程结束。

## 三个阶段

### 启动 `OnStartup`

- 时机：Inkeys 的日志、配置、多语言已经就绪；窗口与画布还没有创建。
- 适合做：读自己的设置、注册主栏组件、准备数据、创建自己的线程。
- Inkeys 对加载与启动回调合计最多等 5 秒；超时只记一条日志，Inkeys 继续自己的启动，插件稍后完成时照常进入后续阶段。所以这里同样不要做耗时工作。
- 在这里抛出 C++ 异常（会被封装接住，变成失败的返回值）视为插件初始化失败：Inkeys 把插件标为出错，不再向它派发任何回调。`OnReady` 里抛出异常的后果相同。这种失败不会自动禁用插件。

### 就绪 `OnReady`

- 时机：Inkeys 启动完成。
- 适合做：开定时器、开始与外部通信等运行期工作。
- Inkeys 投递这个回调之后不等待它。

### 退出 `OnShutdown`

- 时机：Inkeys 即将退出。
- 参数 `context.deadlineMs` 是留给本次回调的时间（毫秒）。**必须在这段时间内返回。** Inkeys 等待全部插件退出总共 3 秒，目前传给插件的 `deadlineMs` 是 2500。
- 适合做：停掉自己的线程、保存少量数据。
- 超时后 Inkeys 不再等待，进程随即结束。此时没写完的文件会留下半截数据，所以重要数据不要等到退出才保存。
- 插件在这里卡住不会拖住 Inkeys 退出。

### 不认识的阶段

接口为以后预留了更多阶段编号（例如编号 0 的早期阶段，当前版本不会发出）。直接实现 `IInkeysPlugin` 时，遇到不认识的阶段必须返回 `S_OK`；`PluginBase` 已经这样处理。

## 工作线程

Inkeys 给每个已加载的插件准备一条专属的工作线程，里面有一个任务队列和一组定时器。

- 插件的全部回调——三个阶段回调、`Post` 投递的任务、定时器回调、主栏组件的点击、设置项的改动与按钮事件——都在这条线程上**依次**执行，不会并发。回调之间共享的数据不需要加锁。
- 一个回调没返回，后面的回调（包括定时器和退出回调）就都排着。所以**回调要尽快返回**。
- Inkeys 从不在自己的线程上同步等待插件，唯一的例外是启动与退出的限时等待。插件卡住只会卡住它自己：例如点击回调里睡 5 秒，主栏照常可用，只是这个插件的后续回调要排队。
- 宿主服务（日志、路径、任务、宿主信息、主栏组件、设置项、策略开关）可以从插件的**任意线程**调用，包括插件自己创建的线程。
- 事件是排队送达的：收到时 Inkeys 一侧的状态可能已经又变了，需要当前值时重新读取。

### 耗时工作怎么做

放到插件自己的线程里，做完用 `Post` 回到工作线程：

```cpp
void OnReady() override
{
	worker_ = std::jthread([this](std::stop_token stop)
	{
		try
		{
			auto result = DoSlowWork(stop);              // 在自己的线程上慢慢做，定期检查 stop
			Post([this, result] { Apply(result); });     // 回到工作线程处理结果
		}
		catch (...) {}                                   // 自己的线程里必须接住全部异常
	});
}

void OnShutdown(const ShutdownContext&) override
{
	worker_.request_stop();                              // 通知线程停止
	if (worker_.joinable()) worker_.join();              // 等它结束，整个过程不超过 deadlineMs
}
```

自己创建的线程有两条硬性要求（原因见[安全与故障处理](/plugin/safety)）：

- 线程函数最外层接住所有 C++ 异常。
- 在 `OnShutdown` 里通知它停止并等它结束，且整个过程不超过 `deadlineMs`。阻塞的 I/O 要能被取消，内置插件 IslandCaller 的做法见[示例](/plugin/samples#islandcaller)。

## 任务与定时器

对应宿主服务 `inkeys.tasks`，封装在 `PluginBase` 的三个方法里：

| 方法 | 作用 |
| --- | --- |
| `Post(function)` | 尽快在工作线程上执行一次 `function`。可从任意线程调用。失败返回 `false`。 |
| `SetTimer(intervalMs, repeat, function)` | 创建定时器，返回定时器编号；失败返回 0。`intervalMs` 至少为 10。`repeat` 为真时按间隔重复触发，否则只触发一次。 |
| `CancelTimer(timerId)` | 取消定时器。取消之后不会再有新的触发；正在执行的那一次会执行完。 |

- 定时器回调在工作线程上执行，与其他回调排队，所以实际触发时刻可能晚于设定的间隔。
- 可以在定时器自己的回调里取消自己。
- 传入的函数里抛出的 C++ 异常会被封装接住。
- 回调函数常常捕获 `this`。插件对象由 Inkeys 持有到进程结束，所以在回调里使用 `this` 是安全的。

Hello 示例里的写法：

```cpp
void OnReady() override
{
	// 重复定时器：回调在本插件的工作线程上执行，与其他回调不会并发。
	timerId_ = SetTimer(kTimerIntervalMs, true, [this] { OnTimer(); });
	if (timerId_ == 0)
		Log().Warn(L"创建定时器失败");

	// 投递一次任务：本回调返回之后，在工作线程上执行。
	if (!Post([this] { Log().Info(L"Post 投递的任务已执行"); }))
		Log().Warn(L"投递任务失败");
}
```

## 宿主服务一览

| 服务名 | 版本 | 接口 | 封装 |
| --- | --- | --- | --- |
| `inkeys.log` | 1 | `IInkeysLog` | `Log().Debug / Info / Warn / Error` |
| `inkeys.paths` | 1 | `IInkeysPaths` | `PluginDirectory()`、`DataDirectory()` |
| `inkeys.tasks` | 1 | `IInkeysTasks` | `Post`、`SetTimer`、`CancelTimer` |
| `inkeys.hostinfo` | 1 | `IInkeysHostInfo` | `GetHostVersion()`、`Language()`；其余方法用 `QueryService<IInkeysHostInfo>` 取接口后直接调用 |
| `inkeys.bar` | 1 | `IInkeysBar` | `RegisterBarComponent`，见[主栏组件](/plugin/bar) |
| `inkeys.settings` | 1 | `IInkeysSettings` | `GetSetting*`、`SetSetting*` 等，见[设置项](/plugin/settings) |
| `inkeys.policy` | 1 | `IInkeysPolicy` | `DenyFeature`、`DenyBarButton`，见[策略开关](/plugin/policy) |

- 日志写进 Inkeys 的日志文件，Inkeys 自动附上插件 ID。一次写一行，不必带换行。
- 路径服务返回的目录都是绝对路径，末尾带反斜杠，可以直接拼文件名。数据目录由 Inkeys 保证存在。
- `IInkeysHost::GetPluginId`（封装为 `PluginId()`）返回本插件的 ID。
- `IInkeysHostInfo` 还提供完整的版本串（可能带后缀，如 `3.0.0-20261109a`）、进程架构与系统版本；`Language()` 返回界面语言的标记，例如 `zh-CN`、`en-US`。
- 服务按“名称 + 版本”查询；Inkeys 没有某项服务时，封装里对应的方法返回空值、`false` 或什么都不做，不会崩溃。

## 出故障时

- 回调里发生、出错点在插件自身代码里的崩溃（例如访问空指针），Inkeys 会接住：Inkeys 继续运行，写一条日志，并立即禁用该插件——工作线程不再执行它的任何回调，定时器与排队的任务全部作废，它注册的主栏组件与禁用的功能点被收回。
- 被自动禁用的插件保持关闭，直到用户在插件页手动再次开启；原因显示在插件页。
- Inkeys 接不住的情况，以及对插件作者的要求，见[安全与故障处理](/plugin/safety)。
