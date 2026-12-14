---
title: 插件开发
---

**Inkeys 插件是加载进 Inkeys 进程的一个 DLL，加上一份描述它的清单。** 插件可以在主栏上放自己的按钮、在 Inkeys 设置里拥有自己的设置页、在需要时禁用 Inkeys 的某些功能，并通过宿主提供的日志、路径、任务与定时器等服务完成自己的工作。

::: warning 当前接口版本 0.2.0，尚未冻结
主版本为 0 期间接口可能调整，插件必须用与 Inkeys 完全相同的次版本构建。详见[版本与兼容](/plugin/versioning)。
:::

## 插件是什么

- 一个插件就是一个目录：清单 `plugin.json`，各架构的 DLL，以及可选的设置声明 `settings.json` 与图标文件。目录名等于插件 ID，放在 Inkeys 程序目录的 `Inkeys\Plugin\` 下。
- 插件 DLL 加载进 Inkeys 进程，在宿主为它单独准备的**工作线程**上运行。插件的全部回调都在这条线程上依次执行。
- 插件通过 COM 风格的二进制接口向宿主“按名称加版本”取服务。宿主与插件之间唯一的约定是 SDK 里的 `abi.h`。插件可以用 C++ 写（SDK 提供纯头文件的封装 `plugin.hpp`），也可以用 C# 写（SDK 提供 NuGet 包 `Inkeys.Plugin`），见下文 [C++ 与 C#](#c-与-c)。

## 能做什么

接口 0.2.0 提供七项宿主服务：

| 服务 | 作用 | 详见 |
| --- | --- | --- |
| `inkeys.log` | 写入 Inkeys 的日志文件 | [生命周期与线程](/plugin/lifecycle#宿主服务一览) |
| `inkeys.paths` | 插件目录与数据目录的路径 | 同上 |
| `inkeys.tasks` | 把任务投递到工作线程、定时器 | [生命周期与线程](/plugin/lifecycle#任务与定时器) |
| `inkeys.hostinfo` | Inkeys 版本、架构、系统版本、界面语言 | [生命周期与线程](/plugin/lifecycle#宿主服务一览) |
| `inkeys.bar` | 在主栏上放自己的按钮 | [主栏组件](/plugin/bar) |
| `inkeys.settings` | 由 Inkeys 绘制并保存的设置项 | [设置项](/plugin/settings) |
| `inkeys.policy` | 暂时禁用 Inkeys 的某个功能点 | [策略开关](/plugin/policy) |

## 风险与信任

插件运行在 Inkeys 进程**之内**，这决定了它的能力，也决定了它的风险：

- **没有沙箱。** 插件拥有与 Inkeys 相同的全部权限；Inkeys 开着超级置顶时，插件也一并获得相应的权限。
- **插件出错可能让 Inkeys 崩溃。** 宿主会尽量接住插件回调里的崩溃并禁用出错的插件，但写坏内存、快速失败之类的错误宿主拦不住。见[安全与故障处理](/plugin/safety)。
- 所以第三方插件**默认不加载**：用户要先在 Inkeys 设置的“插件”页阅读风险说明、打开第三方插件的总开关，再在某个插件的详情页里单独启用它。新放进插件目录的插件一律默认关闭。
- 用户是基于对插件作者的信任做出这个决定的。请只安装来源可信的插件；作为作者，请让插件只做用户预期之内的事。

Inkeys 还自带一些插件的安装版（内置第三方插件，目前是 IslandCaller 与 SecRandom 闪抽）：启动时不会自动安装或运行，用户在插件页点“安装”后，它就按第三方插件运行；它们列在插件页的“内置插件”块里，不受第三方插件总开关影响，只看自己的启用开关。

## C++ 与 C#

SDK 提供两种语言，能力完全相同：同一套清单、同一套宿主服务、同一套工作线程与故障处理。

| | C++ | C# |
| --- | --- | --- |
| SDK | 二进制接口头文件 `abi.h`、纯头文件封装 `plugin.hpp`、Visual Studio 共享生成配置 | NuGet 包 `Inkeys.Plugin`（托管接口声明、封装、生成目标）、`dotnet new` 模板 |
| 产物 | 每种架构一个原生 DLL（`bin/x86/`、`bin/x64/`、`bin/arm64/`） | 一个 AnyCPU 程序集供三种架构共用（`bin/dotnet/`） |
| 清单入口 | `"type": "native"` | `"type": "dotnet"` |
| 系统要求 | 与 Inkeys 相同，可以支持 Windows 7 | Windows 10 或更高版本，以及与 Inkeys 架构相同的 .NET 10 运行时 |
| 开始 | [快速开始（C++）](/plugin/quick-start) | [快速开始（C#）](/plugin/quick-start-csharp)、[C# SDK](/plugin/csharp) |

- `abi.h` 使用 `__declspec(uuid)` 与 `__uuidof`，要求 MSVC 或兼容它的编译器（如 clang-cl）。
- C# 插件由 Inkeys 在进程内按需启动的 .NET 10 运行时加载：没有启用任何 C# 插件时不启动运行时；所有 C# 插件共用一份运行时，各自在独立的加载上下文里。
- 需要在 Windows 7、8、8.1 上运行的插件请用 C++。

## 系统要求

开发：

- Inkeys 插件 SDK（C++ 部分在 `include`、`build`、`schema`、`samples`、`templates` 下，C# 部分在 `dotnet` 下）。
- 一份带插件框架、接口版本为 0.2.0 的 Inkeys，用于调试。
- C++：Visual Studio 2022 或更新版本，装有“使用 C++ 的桌面开发”与 v143 工具集；要生成哪种架构，就要装对应架构的生成工具（x86/x64、ARM64）。
- C#：.NET SDK 10 或更高版本。

运行：

- C++ 插件在 Inkeys 的进程里运行，系统要求与 Inkeys 相同。插件要支持哪种架构的 Inkeys（x86、x64、ARM64），就要提供哪种架构的 DLL。要支持 Windows 7 时，自己确认所用的工具集与运行库仍然支持它，并在 Windows 7 上实际测试。
- C# 插件需要 Windows 10 或更高版本，以及与 Inkeys 架构相同的 [.NET 10 运行时](https://dotnet.microsoft.com/download/dotnet/10.0)（基础运行时即可）。Inkeys 只使用系统里已经装好的 .NET 10，按 10.0.x 里最新的补丁版本启动；系统不满足时，插件页显示原因，缺运行时时给出下载按钮。

## 从哪里开始

<CardGrid>
<LinkCard title="快速开始（C++）" href="/plugin/quick-start" description="用模板建一个 C++ 插件，生成、调试、部署。" />
<LinkCard title="快速开始（C#）" href="/plugin/quick-start-csharp" description="用 dotnet new 模板建一个 .NET 10 插件。" />
<LinkCard title="示例" href="/plugin/samples" description="C++ 与 C# 的 Hello 示例，IslandCaller 与 SecRandom 闪抽的源码导读。" />
<LinkCard title="清单 plugin.json" href="/plugin/manifest" description="每个字段的含义与校验规则。" />
<LinkCard title="给 AI 编程助手" href="/plugin/ai" description="把这一页交给 AI，让它按规则写插件。" />
</CardGrid>

发布插件之前，请务必读完[安全与故障处理](/plugin/safety)。
