---
title: 清单 plugin.json
---

**每个插件目录的根部都有一份 `plugin.json`。** Inkeys 在执行任何插件代码之前只读这份清单，就能决定：是否在插件页展示、是否兼容、是否加载。

- 编码 UTF-8（可以带 BOM），内容是一个 JSON 对象，文件不超过 1 MiB。
- Inkeys 不认识的字段一律忽略。
- 在顶部加一行 `$schema`，指向 SDK 的 `schema\plugin.schema.json`（相对路径即可），编辑器就能给出补全与校验。

## 完整示例

```json
{
  "$schema": "../SDK/schema/plugin.schema.json",
  "manifestVersion": 1,
  "id": "example.rollcall",
  "name": "点名器",
  "description": "在主栏上放一个点名按钮。",
  "version": "1.2.0",
  "authors": [
    { "name": "某某", "email": "someone@example.com" },
    { "name": "另一位作者" }
  ],
  "url": "https://example.com/rollcall",
  "icon": "icon.png",
  "settings": "settings.json",
  "sdk": "0.2.0",
  "minHostVersion": "3.1.0",
  "entry": {
    "type": "native",
    "win32": "bin/x86/RollCall.dll",
    "x64": "bin/x64/RollCall.dll",
    "arm64": "bin/arm64/RollCall.dll"
  },
  "dependencies": [
    { "id": "example.lessons", "version": ">=1.0.0", "required": true }
  ],
  "capabilities": [],
  "contributes": {},
  "locales": {
    "en-US": { "name": "Roll Call", "description": "Adds a roll call button to the main bar." },
    "zh-TW": { "name": "點名器" }
  }
}
```

## 字段

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `manifestVersion` | 整数 | 是 | 清单格式的版本，当前只有 `1`。高于 Inkeys 认识的版本时不加载。 |
| `id` | 字符串 | 是 | 插件 ID，见[插件 ID](#插件-id)。 |
| `name` | 字符串 | 是 | 显示名称，不能为空。 |
| `description` | 字符串 | 否 | 简介，显示在插件详情页的介绍卡片里。 |
| `version` | 字符串 | 是 | 插件自身的版本，`x.y.z`。 |
| `authors` | 数组 | 否 | 作者，1–8 项，见[作者](#作者-authors)。 |
| `url` | 字符串 | 否 | 插件主页或源码仓库地址。只有 `http://`、`https://` 开头的地址才能在详情页里点开。 |
| `icon` | 字符串 | 否 | 插件图标文件，相对插件目录的路径，`.svg` 或 `.png`。Inkeys 插件页在插件那一行的左侧显示，见下文“插件图标”。 |
| `settings` | 字符串 | 否 | 设置项声明文件，相对插件目录的路径，见[设置项](/plugin/settings)。 |
| `sdk` | 字符串 | 是 | 构建所用的 SDK（接口）版本，`x.y.z`，当前为 `0.2.0`。见[版本与兼容](/plugin/versioning)。 |
| `minHostVersion` | 字符串 | 否 | 要求的最低 Inkeys 版本，`x.y.z`。不写表示不限。 |
| `entry` | 对象 | 是 | 入口，见[入口](#入口-entry)。 |
| `dependencies` | 数组 | 否 | 依赖的其他插件，见[依赖](#依赖-dependencies)。 |
| `capabilities` | 字符串数组 | 否 | 申请的能力名称。当前版本只在详情页列出，不解释内容。 |
| `contributes` | 对象 | 否 | 声明式贡献，为以后的版本保留。当前只要求它是对象。 |
| `locales` | 对象 | 否 | 按语言给出的名称与简介，见[多语言](#多语言-locales)。 |

清单里的文字（名称、简介、作者、网址、能力）对 Inkeys 来说是不可信输入：过长的部分在显示前截断。

## 插件 ID

- 点分、至少两段，例如 `example.rollcall`；总长不超过 128 个字符。
- 每段只含字母、数字、`-`、`_`。
- 不得以 `Inkeys.` 开头（不区分大小写），这个前缀留给 Inkeys 自己。
- 第一段不得是 `Component`（不区分大小写）：Inkeys 内置主栏组件的 ID 以 `Component.` 开头，插件组件的完整 ID 是“插件 ID.本地 ID”，两者不能相撞。
- 第一段不得是 Windows 保留的设备名：`CON`、`PRN`、`AUX`、`NUL`、`COM1`–`COM9`、`LPT1`–`LPT9`（不区分大小写）。
- **插件目录名必须等于插件 ID**（按不区分大小写比较）。目录名不是合法 ID 的子目录在扫描时被跳过。
- 建议用“作者或组织名.插件名”的形式，避免与别人的插件重名。
- 工程文件里的 `InkeysPluginId` 必须与它完全相同（区分大小写），生成时会检查。生成时的检查只覆盖前三条规则，其余几条由 Inkeys 加载时检查。

### 与内置插件同名

`Inkeys\Plugin\` 下与内置插件同 ID（不区分大小写）的目录**不会加载**，插件页显示“与内置插件同名”；以开发方式加载同样会被拒绝。这类目录里 `Data\settings.json` 的设置取值会被内置插件沿用。

当前没有内置插件。IslandCaller（`hickorytrail.islandcaller`）与 SecRandom 闪抽（`sectl.secrandom`）是内置第三方插件：Inkeys 只带它们的安装版，装好后按第三方插件运行，不受这一条限制。

## 作者 `authors`

数组，1–8 项。每一项：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `name` | 是 | 作者名，不能为空。 |
| `email` | 否 | 邮箱，不超过 254 个字符。 |

- 插件页与详情页显示各位作者的名字，多位作者之间用英文逗号加空格隔开（例如 `AlanCRL, HickoryTrail`）。
- 邮箱不在任何界面显示，用于把作者与其 GitHub 等账号对应起来；不想公开就不写。
- 写了 `authors` 就至少要有一项；不写这个字段也可以。单个字符串的 `author` 不是清单字段，会被当作不认识的字段忽略。

## 入口 `entry`

| 字段 | 说明 |
| --- | --- |
| `type` | `native`：原生 DLL（C++）。`dotnet`：.NET 10 托管程序集（C#）。`none`：没有代码、只有声明式内容，保留给以后的版本。 |
| `win32` | `native`：32 位 x86 的 DLL 路径。 |
| `x64` | `native`：x64 的 DLL 路径。 |
| `arm64` | `native`：ARM64 的 DLL 路径。 |
| `assembly` | `dotnet`：托管程序集的路径，必填。 |

### 原生入口

```json
"entry": {
  "type": "native",
  "win32": "bin/x86/RollCall.dll",
  "x64": "bin/x64/RollCall.dll",
  "arm64": "bin/arm64/RollCall.dll"
}
```

- 三个架构至少给出一个。
- 当前 Inkeys 的架构在清单里没有对应项时，插件显示“架构不支持”，不加载。
- 加载之前 Inkeys 会检查 DLL 文件头里的机器类型，与所在的架构项不符同样不加载。
- 用 SDK 的共享生成配置时，三个架构的产物分别在 `bin/x86/`、`bin/x64/`、`bin/arm64/`，文件名等于工程名。

### 托管入口

```json
"entry": {
  "type": "dotnet",
  "assembly": "bin/dotnet/RollCall.dll"
}
```

- 一个 AnyCPU 程序集供三种架构的 Inkeys 共用，不检查机器类型。
- 用 C# SDK 时，程序集与依赖固定摆在 `bin/dotnet/` 下，`assembly` 必须写成 `bin/dotnet/<程序集文件名>`，生成前会检查。
- 入口类不写进清单：C# SDK 按工程属性 `InkeysPluginClass` 生成固定的入口，见[快速开始（C#）](/plugin/quick-start-csharp#_3-工程与清单)。
- 系统低于 Windows 10 时不加载，插件页显示“此插件需要 Windows 10 或更高版本”。
- .NET 10 运行时是否装好，要到加载时才知道：没有与 Inkeys 架构相同的 .NET 10 运行时，插件页显示“此插件需要 .NET 10 运行时”并给出下载按钮。

### 插件图标

`icon` 指向的文件显示在设置“插件”页里插件那一行的左侧（24 DIP 见方），不写或读不出时显示默认的插件图标。

- 格式与大小上限与主栏组件的图标相同：`.svg`（UTF-8 文本，不超过 256 KB）或 `.png`（不超过 1 MB，宽、高各不超过 1024 像素）。
- 按原色显示，不随深浅色主题着色；非正方形的图标按比例缩放后居中。PNG 建议用 256×256 的正方形图片。
- 文件同样必须在插件目录之内，路径上不能有符号链接或目录联接。读不出时 Inkeys 的日志里有一条警告，写明原因。

### 相对路径的规则

`entry` 里的路径，以及 `icon`、`settings`，都是相对插件目录的路径，规则相同：

- 建议用 `/` 分隔（`\` 也可以）。
- 不得是绝对路径、不得以分隔符开头，不得含 `.`、`..` 段或连续的分隔符，不得跳出插件目录。
- 不得含控制字符与 `<` `>` `:` `"` `|` `?` `*`；每一段不得以空格或 `.` 结尾。
- 按 UTF-8 计不超过 240 字节。

## 依赖 `dependencies`

每一项：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `id` | 是 | 被依赖插件的 ID。不能是自己，同一个依赖不能写两遍。 |
| `version` | 否 | 最低版本要求，写作 `>=x.y.z` 或 `x.y.z`（两种写法含义相同）。不写表示任意版本。 |
| `required` | 否 | 是否必选，默认 `true`。 |

- 必选依赖缺失、未启用、自身不可加载或版本低于要求时，本插件不加载，插件页会说明是哪个依赖出了问题。
- Inkeys 按依赖顺序加载，被依赖者在前。可选依赖只影响顺序。
- 依赖成环时，环上的插件都不加载。

## 能力 `capabilities` 与贡献 `contributes`

这两个字段是为以后的版本预留的位置。

- 能力名、功能点名、动作名共用一套点分命名：以 `inkeys.` 开头的由 Inkeys 定义，插件自定义的以插件 ID 开头。
- 当前版本只校验它们的类型，并在详情页原样列出 `capabilities`。

## 多语言 `locales`

键是语言标记（如 `en-US`、`zh-TW`），值是一个对象，可以给出该语言下的 `name` 与 `description`。

`name` 与 `description` **逐项**按下面的顺序取文字，取到非空的就停：

1. 与界面语言完全相同的语言标记（不区分大小写）。
2. 同主语言的任一项，例如界面是 `zh-HK` 时用 `zh-TW` 或 `zh-CN`（有多项时按语言标记的字典序取第一个）。
3. 清单顶层的 `name`、`description`。

所以某种语言只翻译了名称时，简介继续往下找。顶层的文字建议写成你最希望没有对应语言的用户看到的那一种。

## 插件目录

清单所在的目录就是插件目录：

```text
<插件ID>\
    plugin.json
    settings.json         设置项声明（清单 settings 字段指向的文件，可选）
    bin\<架构>\*.dll      程序文件
    Data\                 插件的数据目录；Inkeys 更新与清理插件时不会动它
    .staged\              新版本文件的暂存处；下次启动、加载之前由 Inkeys 移入并删除
```

- 插件自己的数据（缓存、自己的文件）只写进 `Data\`，运行时用 `DataDirectory()` 取它的路径。设置项的取值由 Inkeys 保存在 `Data\settings.json`，插件不要直接改这个文件。
- `.staged\`：已加载的 DLL 被系统锁住，插件无法在运行中覆盖自己。要自更新，就把新版本的文件按插件目录的结构放进 `.staged\`（其中必须有一份 ID 相同的合法清单）；下次启动时，Inkeys 在加载这个插件之前把其中的内容整体覆盖到插件目录（`Data\` 除外）。替换失败则保留旧版本并在插件页说明，`.staged\` 里出现符号链接或目录联接时整体拒绝。

## Inkeys 不加载插件的几种情况

出现下列任一情况，Inkeys 不加载该插件，并在插件页显示原因：

- 清单不是合法的 UTF-8 JSON、缺必填字段、字段类型不对、ID 或版本号不合法、路径不合规。
- 目录名与清单里的 ID 不一致，或与内置插件同名。
- `manifestVersion` 高于 Inkeys 认识的版本。
- `minHostVersion` 高于当前 Inkeys 的版本。
- `sdk` 与 Inkeys 的接口版本不兼容。
- 原生插件：当前架构没有对应的入口，或 DLL 的机器类型不符。
- 托管插件：系统低于 Windows 10；没有装与 Inkeys 架构相同的 .NET 10 运行时，或运行时启动失败。
- 入口文件（DLL 或程序集）不存在。
- 必选依赖有问题。
- DLL 或程序集加载失败，或它报告的接口版本与 Inkeys 不兼容。
- 第三方插件总开关没打开（内置第三方插件除外，它们不受总开关影响），或这个插件没有启用（开发加载除外）。
