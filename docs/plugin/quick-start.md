---
title: 快速开始（C++）
---

本页用 SDK 里的空白模板建一个 C++ 插件，把它生成成标准的插件目录，按 F5 在 Inkeys 里调试，最后部署给用户。准备工作见[概览 · 系统要求](/plugin/#系统要求)。

## 1. 复制模板

把 SDK 的 `templates\cpp\PluginTemplate` 整个目录复制到你想放的位置。目录里有：

```text
PluginTemplate.sln       解决方案
PluginTemplate.vcxproj   工程：已导入 SDK 的共享生成配置
Plugin.cpp               插件代码
plugin.json              清单
AGENTS.md                给 AI 编程助手的说明（指向本站）
```

## 2. 指向 SDK

工程靠 `InkeysPluginSdkPath` 属性找到 SDK 根目录（带结尾反斜杠）。模板里写的是相对路径 `..\..\..\`，只在模板还待在 SDK 仓库里时成立。复制出去之后任选一种写法：

**相对路径**：直接改成从工程目录到 SDK 根目录的相对路径，例如 SDK 与你的工程并排放在同一目录下时：

```xml
<InkeysPluginSdkPath>..\SDK\</InkeysPluginSdkPath>
```

**环境变量**：设置环境变量 `INKEYS_PLUGIN_SDK` 为 SDK 根目录，然后把 `.vcxproj` 里 `InkeysPluginSdkPath` 那一行换成下面两行（没设环境变量时退回相对路径）。改了环境变量要重新打开 Visual Studio。

```xml
<InkeysPluginSdkPath Condition="'$(InkeysPluginSdkPath)'=='' and '$(INKEYS_PLUGIN_SDK)'!=''">$([MSBuild]::EnsureTrailingSlash('$(INKEYS_PLUGIN_SDK)'))</InkeysPluginSdkPath>
<InkeysPluginSdkPath Condition="'$(InkeysPluginSdkPath)'==''">..\SDK\</InkeysPluginSdkPath>
```

同时把 `plugin.json` 顶部 `$schema` 的路径改成指向 SDK 的 `schema\plugin.schema.json`（相对路径即可），编辑器才能给出补全与校验。

## 3. 改标识

- `plugin.json`：改 `id`、`name`、`description`、`version`、`authors`。字段说明见[清单](/plugin/manifest)。
- `PluginTemplate.vcxproj`：把 `InkeysPluginId` 改成与 `plugin.json` 的 `id` **完全相同**（区分大小写），生成前会检查这两处是否一致。

插件 ID 的规则：点分、至少两段，每段只含字母、数字、`-`、`_`，例如 `example.rollcall`；不得以 `Inkeys.` 开头，第一段不得是 `Component`。建议用“作者或组织名.插件名”的形式。完整规则见[清单 · 插件 ID](/plugin/manifest#插件-id)。

给工程改了名字时，DLL 的文件名会跟着工程名变：同步修改 `plugin.json` 里 `entry` 的三个路径，以及 `.sln` 里对工程文件的引用。

## 4. 写代码

模板的 `Plugin.cpp` 已经是一个能加载的插件：

```cpp
#include <inkeys/plugin/plugin.hpp>

class TemplatePlugin final : public inkeys::plugin::PluginBase
{
	// 启动：宿主的日志、配置、多语言已就绪；窗口与画布尚未创建。在这里做初始化。
	void OnStartup() override
	{
		Log().Info(L"模板插件已启动");
	}

	// 还可以按需重写：
	//   void OnReady() override;                                   // 宿主启动完成
	//   void OnShutdown(const ShutdownContext& context) override;  // 宿主即将退出，须在 context.deadlineMs 毫秒内返回
};

// 生成插件 DLL 的两个导出函数。每个插件 DLL 只写一次。
INKEYS_PLUGIN_ENTRY(TemplatePlugin)
```

- 从 `inkeys::plugin::PluginBase` 派生，按需重写 `OnStartup`、`OnReady`、`OnShutdown`。三个回调的时机见[生命周期与线程](/plugin/lifecycle)。
- 文件末尾写一次 `INKEYS_PLUGIN_ENTRY(类名)`，它生成插件 DLL 的两个导出函数。
- 想在主栏上放按钮、给插件加设置项，分别见[主栏组件](/plugin/bar)与[设置项](/plugin/settings)；完整的用法见 [Hello 示例](/plugin/samples#hello)。

## 5. 生成

打开 `.sln`，选好配置（Debug、Release）与平台（Win32、x64、ARM64），生成。也可以用命令行（`MSBuild.exe` 的路径以本机 Visual Studio 的实际安装为准）：

```text
MSBuild.exe PluginTemplate.sln /p:Configuration=Debug /p:Platform=x64
```

生成之后，SDK 的共享生成配置会把产物摆成一个标准插件目录（下称“布局目录”）：

```text
<解决方案目录>\out\<配置>\<插件ID>\
    plugin.json
    icon.png              工程目录下有才复制
    <资源文件>            工程里标了 InkeysPluginContent 的文件，按原来的相对路径
    bin\x86\*.dll         Win32 平台的产物（连同 pdb）
    bin\x64\*.dll         x64 平台的产物
    bin\arm64\*.dll       ARM64 平台的产物
    Data\                 插件的数据目录
```

- 三种平台共用同一个布局目录：三种都生成一遍，它就是一个完整的多架构插件目录。只生成一种也可以，只是插件在其他架构的 Inkeys 上会显示“架构不支持”。
- 生成前会检查：工程是否定义了 `InkeysPluginId`、它是否合法、`plugin.json` 是否存在、其中的 `id` 是否与 `InkeysPluginId` 一致。不通过就报错。
- 设置声明、图标这类随插件分发的文件，在工程里列为 `None` 项并加上 `InkeysPluginContent`，生成后会按原来的相对路径复制进布局目录：

```xml
<None Include="settings.json">
  <InkeysPluginContent>true</InkeysPluginContent>
</None>
<None Include="icons\counter.svg">
  <InkeysPluginContent>true</InkeysPluginContent>
</None>
```

## 6. 打开第三方插件总开关

在 Inkeys 设置的“插件”页，找到“第三方插件”一节，阅读风险说明后确认开启。只需要做一次。

总开关代表用户对风险的知情同意：没打开时，Inkeys 既不加载已安装的第三方插件，也不响应下面的开发加载参数（会写一条警告日志，并在调试器的输出窗口里提示原因）。

## 7. 按 F5 调试

共享生成配置已经把调试命令设成“启动 Inkeys，并让它从布局目录加载本插件”，等价于：

```text
Inkeys.exe --plugin-dev-dir "<布局目录>"
```

你只需要告诉它 Inkeys.exe 在哪，两种方式任选其一：

- 设置环境变量 `INKEYS_DEBUG_EXE` 为 Inkeys.exe 的完整路径，然后重新打开 Visual Studio。
- 在工程旁新建 `Inkeys.Plugin.user.props`，它优先于环境变量。里面是本机路径，不要提交进版本库（SDK 仓库的 `.gitignore` 已忽略它，你自己的仓库也照此处理）：

```xml
<Project xmlns="http://schemas.microsoft.com/developer/msbuild/2003">
  <PropertyGroup>
    <InkeysDebugExe>D:\Path\To\Inkeys.exe</InkeysDebugExe>
  </PropertyGroup>
</Project>
```

然后选一个与 Inkeys.exe **架构相同**的平台，按 F5：Inkeys 启动并加载你的插件，断点可用，插件写的日志同时出现在输出窗口。

以开发方式加载的插件有几点不同：

- 不要求它在已启用的插件列表里。
- 出故障时不会被自动禁用。
- 检测到调试器附加时，宿主不对启动与退出回调计时，可以在断点处随意停留。

注意事项：

- 按 F5 之前先退出已经在运行的 Inkeys：默认情况下 Inkeys 只允许一个实例，后启动的会直接退出。
- Inkeys 运行期间插件 DLL 被系统锁住，这时重新生成会在复制到布局目录这一步失败。先退出 Inkeys 再生成。
- 带 `--plugin-dev-dir` 启动时，Inkeys 本次不做超级置顶的重新拉起（否则调试器跟不到新进程），调试期间的置顶效果与平时不同，属于正常现象。
- 插件 ID 与内置插件相同时，开发加载同样会被拒绝。
- 想临时不加载任何第三方插件，可以带 `--plugin-safe-mode` 启动 Inkeys（内置插件照常运行）。

## 8. 部署

把布局目录**整个**复制到 Inkeys 程序目录的 `Inkeys\Plugin\` 下，目录名保持等于插件 ID：

```text
<Inkeys.exe 所在目录>\Inkeys\Plugin\<插件ID>\plugin.json
<Inkeys.exe 所在目录>\Inkeys\Plugin\<插件ID>\bin\...
```

然后在 Inkeys 设置的“插件”页打开第三方插件总开关，点进这个插件的详情页，在“插件属性”页签里启用它，重启 Inkeys 后生效。

- 发给别人用时请用 Release 配置，并把要支持的每种架构都生成、测试一遍。
- 运行库的选择与宿主无关，但要保证对方机器上能加载：模板默认静态链接运行库（`/MT`），不要求对方装有 VC 运行库；改成动态运行库（`/MD`）时，要自己保证对方装有对应的 VC 运行库。Debug 配置的动态运行库（`/MDd`）只在装有 Visual Studio 的机器上才有。
- 发布之前请对照[安全与故障处理 · 发布前自查](/plugin/safety#发布前自查)检查一遍。

## 许可

- SDK 以 MIT 许可证发布。只引用 SDK 的插件可以自行选择许可证，包括闭源发布。
- 我们推荐以 GPLv3 兼容的许可证发布插件，以鼓励开源。
- 引用了 Inkeys 主仓库代码的插件，必须按主仓库的许可证（GPL-3.0）开源。
