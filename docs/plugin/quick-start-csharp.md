---
title: 快速开始（C#）
---

本页用 SDK 的 C# 模板建一个 .NET 10 插件，生成成标准的插件目录，在 Inkeys 里调试，最后部署给用户。C# 插件与 C++ 插件用同一套清单、同一套宿主服务；两者的差别见 [C# SDK](/plugin/csharp)。

## 环境要求

运行（用户的电脑）：

- **Windows 10 或更高版本。** 在 Windows 7、8、8.1（以及 Windows Server 2012 / 2012 R2）上，Inkeys 不加载 C# 插件，插件页显示“此插件需要 Windows 10 或更高版本”。需要支持这些系统的插件请用 [C++](/plugin/quick-start)。
- **.NET 10 运行时**，架构与 Inkeys 相同（例如 ARM64 电脑上运行 x64 版 Inkeys 时，需要 x64 的 .NET 10 运行时）。只需要基础的 .NET 运行时，不需要 ASP.NET Core 或桌面运行时。没有装时插件页显示“此插件需要 .NET 10 运行时”，旁边有“下载 .NET 10”按钮，打开 `https://dotnet.microsoft.com/download/dotnet/10.0`。
- Inkeys 只使用系统里已经装好的 .NET 10，按 10.0.x 里最新的补丁版本启动，不会改用 .NET 11 或更高版本。

开发：

- **.NET SDK 10 或更高版本**（`dotnet --version` 能看到 10.0 或更高），`dotnet` 在 PATH 上。插件的目标框架必须是 `net10.0`。
- 编辑器任选：支持 .NET SDK 10 的 Visual Studio、Visual Studio Code、Rider，或只用命令行。
- Inkeys 插件 SDK，以及一份带插件框架、接口版本为 0.2.0、支持 C# 插件的 Inkeys，用于调试。

## 1. 本机打包 SDK

C# SDK 是一个 NuGet 包 `Inkeys.Plugin`（运行时库与生成目标），外加一个模板包。它们只在本机生成，不发布到 nuget.org。在 SDK 的 `dotnet\` 目录下执行：

```text
dotnet pack src\Inkeys.Plugin -c Release
dotnet pack templates\Inkeys.Plugin.Templates -c Release
```

两个包都输出到 `dotnet\artifacts\packages\`：`Inkeys.Plugin.0.2.0.nupkg` 与 `Inkeys.Plugin.Templates.0.2.0.nupkg`。

## 2. 安装模板并建工程

```text
dotnet new install <SDK 目录>\dotnet\artifacts\packages\Inkeys.Plugin.Templates.0.2.0.nupkg
dotnet new inkeys-plugin -n MyPlugin --id example.myplugin --sdk ..\SDK
```

| 参数 | 含义 | 默认 |
| --- | --- | --- |
| `-n` | 工程名，也是程序集名与根命名空间；新工程放在同名目录里 | 当前目录名 |
| `--id` | 插件 ID，写进 `plugin.json` 的 `id` 与工程的 `InkeysPluginId` | `example.myplugin` |
| `--sdk` | SDK 仓库的位置，相对新工程目录或绝对路径。用于 `plugin.json` 的 `$schema`，以及 `nuget.config` 里的本机包源 `<SDK>/dotnet/artifacts/packages` | `../SDK` |

插件 ID 的规则见[清单 · 插件 ID](/plugin/manifest#插件-id)。生成的工程：

```text
MyPlugin\
    MyPlugin.csproj                工程：引用 Inkeys.Plugin，定义 InkeysPluginId 与 InkeysPluginClass
    Plugin.cs                      插件类
    plugin.json                    清单，entry 已填成 dotnet 入口
    nuget.config                   本机包源
    Properties\launchSettings.json 调试启动配置
    AGENTS.md                      给 AI 编程助手的说明（指向本站）
```

## 3. 工程与清单

工程文件里有两个必填属性：

```xml
<PropertyGroup>
  <TargetFramework>net10.0</TargetFramework>
  <Nullable>enable</Nullable>
  <ImplicitUsings>enable</ImplicitUsings>

  <!-- 插件 ID，必须与 plugin.json 里的 id 完全一致。 -->
  <InkeysPluginId>example.myplugin</InkeysPluginId>
  <!-- 插件类的完整类名（含命名空间）：SDK 据此生成入口。 -->
  <InkeysPluginClass>MyPlugin.TemplatePlugin</InkeysPluginClass>
</PropertyGroup>

<ItemGroup>
  <PackageReference Include="Inkeys.Plugin" Version="0.2.0" />
</ItemGroup>
```

- `InkeysPluginId` 必须与 `plugin.json` 的 `id` 完全相同（区分大小写）。
- `InkeysPluginClass` 是插件类的完整类名，不带 `global::`。这个类派生自 `Inkeys.Plugin.PluginBase`，并有公开的无参构造函数。SDK 据此生成固定的入口类，作用等同 C++ 的 `INKEYS_PLUGIN_ENTRY`，不需要自己写导出函数。

`plugin.json` 的入口写成 `dotnet` 类型，程序集固定放在插件目录的 `bin/dotnet/` 下，文件名等于程序集名：

```json
"entry": {
  "type": "dotnet",
  "assembly": "bin/dotnet/MyPlugin.dll"
}
```

一个 AnyCPU 程序集供三种架构的 Inkeys 共用，不需要分架构生成。清单的其余字段与 C++ 插件相同，见[清单](/plugin/manifest)。

生成前会检查：`InkeysPluginId` 与 `InkeysPluginClass` 是否定义、ID 是否合法、目标框架是否为 `net10.0`、`plugin.json` 是否存在，以及其中的 `id`、`"type": "dotnet"`、`"assembly": "bin/dotnet/<程序集文件名>"` 是否对得上。不通过就报错。

## 4. 写代码

模板的 `Plugin.cs`：

```cs
using Inkeys.Plugin;

namespace MyPlugin;

public sealed class TemplatePlugin : PluginBase
{
	// 启动：宿主的日志、配置、多语言已就绪；窗口与画布尚未创建。在这里做初始化。
	protected override void OnStartup()
	{
		Log.Info("模板插件已启动");
	}

	// 还可以按需重写：
	//   protected override void OnReady();                                  // 宿主启动完成
	//   protected override void OnShutdown(ShutdownContext context);        // 宿主即将退出，须在 context.DeadlineMs 毫秒内返回
	//   protected override void OnSettingChanged(string itemId);            // 用户在设置页改了某一项
	//   protected override void OnSettingButton(string itemId);             // 用户点了设置页上的按钮项
}
```

改了类名或命名空间，要同步修改工程里的 `InkeysPluginClass`。封装的完整用法、线程模型与 C++ 的差别见 [C# SDK](/plugin/csharp)，完整示例见 [C# Hello](/plugin/samples#c-版-hello)。

## 5. 生成

```text
dotnet build
```

或在 Visual Studio 里生成。生成之后，SDK 的生成目标把产物摆成一个标准插件目录（布局目录）：

```text
<解决方案目录或工程目录>\out\<配置>\<插件ID>\
    plugin.json
    settings.json         工程目录下有才复制（不需要标记）
    icon.png              工程目录下有才复制
    <资源文件>            工程里标了 InkeysPluginContent 的文件，按原来的相对路径
    bin\dotnet\           生成输出目录的全部内容：程序集、.deps.json、.pdb、依赖（含 Inkeys.Plugin.dll）
    Data\                 插件的数据目录
```

- 经解决方案生成时，`out\` 在解决方案目录下；直接生成工程时在工程目录下。
- 主栏组件的图标等随插件分发的文件，给它加上 `InkeysPluginContent`（SDK 风格的工程里非代码文件默认就是 `None` 项）：

```xml
<ItemGroup>
  <None Update="icons\counter.svg" InkeysPluginContent="true" />
</ItemGroup>
```

- 不想带进插件目录的依赖文件，见 [C# SDK · 依赖与布局](/plugin/csharp#依赖与布局)。

## 6. 打开第三方插件总开关

与 C++ 插件相同：在 Inkeys 设置的“插件”页，找到“第三方插件”一节，阅读风险说明后确认开启。只需要做一次。没打开时 Inkeys 不响应下面的开发加载参数。

## 7. 调试

模板的 `Properties\launchSettings.json` 里有一个启动配置 `Inkeys`：

```json
{
  "profiles": {
    "Inkeys": {
      "commandName": "Executable",
      "executablePath": "$(InkeysDebugExe)",
      "commandLineArgs": "--plugin-dev-dir \"$(InkeysPluginLayoutDir)\""
    }
  }
}
```

它启动 Inkeys，并让 Inkeys 从布局目录加载本插件，等价于：

```text
Inkeys.exe --plugin-dev-dir "<布局目录>"
```

告诉它 Inkeys.exe 在哪，两种方式任选其一：

- 设置环境变量 `INKEYS_DEBUG_EXE` 为 Inkeys.exe 的完整路径，然后重新打开编辑器或终端。
- 在工程旁新建 `Inkeys.Plugin.user.props`，设置 `InkeysDebugExe`（优先于环境变量；里面是本机路径，不要提交进版本库）：

```xml
<Project>
  <PropertyGroup>
    <InkeysDebugExe>D:\Path\To\Inkeys.exe</InkeysDebugExe>
  </PropertyGroup>
</Project>
```

然后在 Visual Studio 里选启动配置 `Inkeys` 按 F5，或在命令行执行：

```text
dotnet run --launch-profile Inkeys
```

- 程序集是 AnyCPU，任何架构的 Inkeys 都能加载；只要这台电脑装有与 Inkeys 架构相同的 .NET 10 运行时。
- Inkeys 进程里还有 PowerPoint 联动用的 .NET Framework 组件；一次调试只能调试其中一种 .NET，调试插件时选 .NET（Core）托管代码。
- 以开发方式加载的插件不要求在启用列表里、出故障时不会被自动禁用；附加调试器时 Inkeys 不对启动与退出回调计时。
- 按 F5 之前先退出已经在运行的 Inkeys；Inkeys 运行期间插件程序集被锁住，重新生成会在复制到布局目录这一步失败。
- 其余注意事项与 C++ 相同，见[快速开始（C++）· 按 F5 调试](/plugin/quick-start#_7-按-f5-调试)。

## 8. 部署

与 C++ 插件相同：用 Release 配置生成（`dotnet build -c Release`），把布局目录**整个**复制到 Inkeys 程序目录的 `Inkeys\Plugin\` 下，目录名保持等于插件 ID；在插件详情页的“插件属性”页签里启用它，重启 Inkeys 后生效。

发给别人时请说明：需要 Windows 10 或更高版本，以及与 Inkeys 架构相同的 .NET 10 运行时。

## 更新 SDK 之后

同一个版本号的 `Inkeys.Plugin` 重新打包之后，NuGet 仍可能用全局缓存里的旧包。遇到这种情况，删掉全局包目录里的 `inkeys.plugin\0.2.0`（默认在 `%USERPROFILE%\.nuget\packages\` 下）再还原；如果生成时还在用旧的生成目标，先执行一次 `dotnet build-server shutdown`。
