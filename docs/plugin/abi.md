---
title: 二进制接口规则
---

**`abi.h` 是 Inkeys 与插件之间唯一的二进制约定。** Inkeys 与 SDK 引用同一份文件。它只依赖 Windows SDK 的 `<unknwn.h>`，不出现任何 C++ 标准库类型。

为什么要这么严格：Inkeys 静态链接运行库，插件用什么编译器版本、什么运行库由插件作者自己决定。两边不共享 C++ 运行库、STL 实现和异常机制，只共享地址空间。原生二进制不兼容不会变成一条可以捕获的错误，而是直接写坏内存。

用 `plugin.hpp` 的封装时，下面多数规则已经替你做到；直接使用或实现 `IInkeys*` 接口时，每一条都要自己遵守。

## 规则

### 1. 接口形式

接口都派生自 `IUnknown`，方法为 `__stdcall`，以 `HRESULT` 表示成败。

- 对象的生命周期靠引用计数：拿到接口指针的一方负责 `Release`；要长期保存别人传进来的指针，先 `AddRef`。
- 不经注册表，不使用 `CoCreateInstance`；这里只借用 COM 的二进制布局。
- 封装里的 `Ref<T>` 负责 `AddRef` / `Release`，`Implements<T>` 提供引用计数与 `QueryInterface` 的通用实现。
- 头文件用 `__declspec(uuid)` 与 `__uuidof`，要求 MSVC 或兼容它的编译器（如 clang-cl）。

### 2. 字符串

一律 UTF-16、以 0 结尾。

- **传入的字符串只在本次调用期间有效**，要留用必须自己复制。
- 需要返回字符串时用 `IInkeysString` 承载：`Data()` 返回的指针在对象存活期间有效，`Length()` 不含结尾的 0。拿到的一方负责 `Release`。
- 封装里的 `TakeString` 把 `IInkeysString` 转成 `std::wstring` 并释放它。
- 传给 Inkeys 的字符串必须以 0 结尾；`std::wstring_view` 不保证这一点，先转成 `std::wstring`（封装已处理）。

### 3. 带 `size` 字段的结构体

调用方先把 `size` 填成 `sizeof`，被调用方只读写 `size` 覆盖到的部分。这样以后可以在结构体末尾追加字段，新旧两边仍能互通。

### 4. 异常不得越过边界

插件回调里抛出的 C++ 异常必须在插件内部接住。

- 封装已经在三个阶段回调、`Post` 与 `SetTimer` 传入的函数、主栏点击与设置项事件外面加了屏障，把异常转成失败的 `HRESULT` 并写一条日志。
- 你自己实现的接口方法（例如自己写的 `IInkeysCallback`）要用 `inkeys::plugin::Guard` 或等价的 `try` / `catch (...)` 包起来。
- 反方向同理：宿主服务不会向插件抛异常，失败一律通过 `HRESULT` 返回。

### 5. 线程

插件的全部回调（`IInkeysPlugin`、`IInkeysCallback`，以及插件交给 Inkeys 的事件接收对象 `IInkeysBarComponentSink`、`IInkeysSettingsSink`）都在该插件专属的工作线程上依次执行，不会并发。宿主服务可以从插件的任意线程调用。详见[生命周期与线程](/plugin/lifecycle)。

### 6. 回调尽快返回

耗时工作放到插件自己的线程里做，做完再用 `IInkeysTasks::Post` 回到工作线程。

### 7. 只增不改

已发布的接口永不修改：不改方法的顺序、参数、含义，不在中间插入方法。新能力以**新的服务名**或**新的服务版本**出现。

插件通过 `IInkeysHost::QueryService` 按“名称 + 版本”取服务：

```cpp
auto info = QueryService<IInkeysHostInfo>(INKEYS_SERVICE_HOST_INFO, INKEYS_SERVICE_HOST_INFO_VERSION);
if (!info)
{
	// Inkeys 没有这项服务或这个版本：降级，而不是失败。
}
```

- 取不到（`E_NOINTERFACE`，封装里表现为空指针）只说明当前 Inkeys 没有这项能力。插件应当降级——少一个功能，或换一种做法——而不是拒绝工作。
- 服务名用点分小写。以 `inkeys.` 开头的由 Inkeys 定义。
- 同一个服务的新版本以新的接口出现，旧版本的接口保持不变。

### 8. 不卸载

插件 DLL 一旦加载就不会被卸载，直到进程结束。插件也不得自己卸载自己。所以静态对象的析构、`DllMain` 的卸载通知都不应当承担收尾工作，收尾放在 `OnShutdown`。

### 9. 交给 Inkeys 的回调对象

`IInkeysCallback`（以及事件接收对象）：Inkeys 在受理时 `AddRef`（发生在调用方线程上，受理失败会当场 `Release`），用完后在插件工作线程上 `Release`。

- 退出回调（或返回失败的阶段回调）返回之后，Inkeys 停止受理新的工作，并在同一工作线程上释放此前交还给它待释放的对象（取消的定时器、注销的组件、被替换的接收对象），以及尚未执行的回调与定时器的回调对象（只 `Release`，不调用）。这是 Inkeys 最后一次调用插件的代码。
- 插件因出错被停用之后、退出回调超时被放弃之后，Inkeys 不再调用插件的任何代码，包括尚未释放的对象的 `Release`——这些对象随进程结束而消失。

### 10. 阶段回调的返回值

`OnStage` 返回失败的 `HRESULT` 表示插件无法继续工作：Inkeys 把它标为出错，不再向它派发任何回调。遇到不认识的阶段编号必须返回 `S_OK`。

### 11. 句柄对象

Inkeys 交给插件的句柄对象（`IInkeysBarComponent`、`IInkeysPolicyToken`）：最后一次 `Release` 等同于调用它的 `Remove` / `Revoke`。插件停止后这些对象的方法返回失败，Inkeys 会自动撤掉它们代表的东西。封装里的 `BarComponent`、`PolicyToken` 析构时即撤掉。

## 所有权速查

| 情形 | 谁负责释放 |
| --- | --- |
| Inkeys 传给插件的 `const wchar_t*` | Inkeys；插件只能在本次调用内使用 |
| Inkeys 通过输出参数返回的接口指针（`IInkeysString**`、`QueryService` 的 `void**`、组件与凭据句柄） | 插件，用完 `Release` |
| 插件传给 Inkeys 的回调与事件接收对象 | Inkeys 需要留用时自己 `AddRef`；插件保留自己的那一份引用，用完 `Release` |
| `InkeysPluginCreate` 收到的 `IInkeysHost*` | 在插件对象存活期间有效；插件要留用须自行 `AddRef`（`PluginBase` 已处理） |
| `InkeysPluginCreate` 返回的 `IInkeysPlugin*` | Inkeys |
| 任何一方用 `new` / `malloc` 分配的内存 | 分配的那一方。**不得交给另一方释放** |

## 常用失败码

宿主服务除了插件自定义的错误，常用下面这些标准 `HRESULT`：

| 失败码 | 含义 |
| --- | --- |
| `E_INVALIDARG` | 参数不合法（越界、格式不对、超出声明的范围；图标路径不合规、扩展名不对、过大或不是合法的 SVG / PNG） |
| `E_POINTER` | 必需的指针参数为空 |
| `E_NOINTERFACE` | Inkeys 没有这项服务或这个版本 |
| `HRESULT_FROM_WIN32(ERROR_NOT_FOUND)` | 找不到指定的条目或功能点 |
| `HRESULT_FROM_WIN32(ERROR_DATATYPE_MISMATCH)` | 条目的类型与所调用的方法不符 |
| `HRESULT_FROM_WIN32(ERROR_ALREADY_EXISTS)` | 同名的东西已经存在 |
| `HRESULT_FROM_WIN32(ERROR_INVALID_STATE)` | 插件已停止，句柄已失效 |
| `HRESULT_FROM_WIN32(ERROR_NOT_ENOUGH_QUOTA)` | 超过数量上限（例如每个插件的组件数、凭据数） |
| `HRESULT_FROM_WIN32(ERROR_FILE_NOT_FOUND)` | 找不到指定的文件（例如图标） |
| `E_FAIL` | 文件存在但读不了 |
| `E_ABORT` | Inkeys 已结束退出等待，不再受理 |

## 两个导出函数

每个插件 DLL 导出两个名称固定的函数，调用约定为 `__cdecl`（这样三种架构下导出名都不带修饰）：

| 导出名 | 作用 |
| --- | --- |
| `InkeysPluginGetAbiVersion` | 返回插件构建时所用的接口版本。Inkeys 在创建插件对象之前先调用它，不兼容则不再继续。 |
| `InkeysPluginCreate` | 创建插件对象。不要在这里做耗时工作，也不要创建线程。 |

`INKEYS_PLUGIN_ENTRY(类名)` 宏会生成它们，每个 DLL 写一次，不需要手写。

## 接口的演进

- 接口版本的兼容规则见[版本与兼容](/plugin/versioning)。
- 当前接口版本为 0.x，尚未冻结；冻结之前接口可能调整，届时需要用新的 SDK 重新构建插件。
- 冻结之后，“只增不改”是硬性承诺：旧插件不需要重新构建就能在新的 Inkeys 上运行。
