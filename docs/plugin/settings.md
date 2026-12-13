---
title: 设置项
---

**插件用一份声明文件列出自己的设置项，Inkeys 负责绘制界面、保存取值。** 对应宿主服务 `inkeys.settings`（版本 1）。设置项显示在 Inkeys 设置里这个插件的详情页，“插件设置”页签下。

## 声明文件

在清单里用 `settings` 字段指向插件目录里的一份声明文件（通常就叫 `settings.json`）：

```json
"settings": "settings.json"
```

- 路径规则与 `entry` 相同，见[清单 · 相对路径的规则](/plugin/manifest#相对路径的规则)。
- UTF-8 JSON（可以带 BOM），不超过 256 KiB。顶部加一行 `$schema` 指向 SDK 的 `schema\settings.schema.json`，编辑器就能给出补全与校验。
- 根对象有两个字段：`version`（当前只能是 `1`）与 `items`（条目数组，按显示顺序，最多 200 项）。条目里不认识的字段忽略。
- 用 SDK 的共享生成配置时，在工程里把声明文件列为 `None` 项并加上 `InkeysPluginContent`，生成后它会被复制进插件目录，见[快速开始 · 生成](/plugin/quick-start#_5-生成)。

最小的例子：

```json
{
  "$schema": "../SDK/schema/settings.schema.json",
  "version": 1,
  "items": [
    { "type": "section", "title": "基本" },
    { "id": "enabled", "type": "toggle", "title": { "zh-CN": "启用", "en-US": "Enable" }, "default": true }
  ]
}
```

## 九种条目

| `type` | 界面 | 取值类型 | 读写方法 |
| --- | --- | --- | --- |
| `section` | 分节标题 | 无 | — |
| `note` | 说明文字 | 无 | — |
| `toggle` | 开关 | 布尔 | `GetSettingBool` / `SetSettingBool` |
| `select` | 下拉 | 字符串（选项的 `value`） | `GetSettingString` / `SetSettingString` |
| `slider` | 滑块 | 数 | `GetSettingNumber` / `SetSettingNumber` |
| `integer` | 整数输入 | 64 位整数 | `GetSettingInt` / `SetSettingInt` |
| `number` | 数字输入 | 数 | `GetSettingNumber` / `SetSettingNumber` |
| `text` | 文本输入 | 字符串 | `GetSettingString` / `SetSettingString` |
| `button` | 按钮 | 无 | 点击时收到 `OnSettingButton` |

### 公共字段

| 字段 | 适用 | 说明 |
| --- | --- | --- |
| `type` | 全部 | 上表九种之一，必填。 |
| `id` | 除 `section`、`note` 外 | 必填。1–64 个字符，只含字母、数字、`-`、`_`；同一份声明里不得重复。插件用它读写取值。 |
| `title` | 除 `note` 外 | 必填，标题（128）。 |
| `text` | `note` | 必填，正文（512），保留换行。 |
| `description` | 有 `id` 的条目 | 可选，标题下方的说明（512），保留换行。 |
| `default` | 有取值的条目 | 可选，默认值。类型必须与条目相符、在允许的范围之内。 |

括号里是文字的长度上限（UTF-16 码元），超出部分截掉；文字里的控制字符换成空格。

### 各类型的字段

| `type` | 字段 | 规则 | 没写 `default` 时 |
| --- | --- | --- | --- |
| `toggle` | — | `default` 为布尔 | `false` |
| `select` | `options` | 必填，1–64 项。每项 `value` 必填：非空字符串，不超过 128 字节，不含控制字符，不得重复；`label` 可选，是显示的文字（64），没写时显示 `value`。`default` 必须是某一项的 `value` | 第一项的 `value` |
| `slider` | `min`、`max`、`step` | `min`、`max` 必填，绝对值不超过 10¹⁵，且 `min` 小于 `max`；`step` 可选，大于 0 | `min` |
| `number` | `min`、`max`、`step` | 同 `slider`，但允许 `min` 等于 `max`；`step` 是加减按钮每次改变的量 | `min` |
| `integer` | `min`、`max` | 都可选，必须是整数，`min` 不大于 `max`；不写表示不限 | 0；0 不在范围内时取离它最近的一端 |
| `text` | `maxLength` | 可选，1–1024（UTF-16 码元），默认 256。`default` 不得超过它 | 空串 |
| `button` | `label` | 可选，按钮上的文字（64），没写时用标题 | 没有取值 |

界面上的保存时机：开关、下拉改了就保存；滑块松手时保存；文本输入在回车或离开输入框时保存。

### 声明作废

声明文件读不出、不是合法的 JSON，或有**任何一处**不合法（类型不认识、ID 重复、缺必填字段、默认值越界……）时，整份声明作废：

- 插件照常加载。
- 详情页显示一条警告，并指出出错的位置（形如 `items[3].default`），Inkeys 的日志里也有记录。
- `inkeys.settings` 的读写都返回“找不到”，封装里表现为读到调用方给的默认值、写入返回 `false`。

## 多语言

标题、正文、说明、选项文字、按钮文字都可以写成字符串，也可以写成“语言标记 → 字符串”的对象来提供多种语言（最多 64 种）：

```json
"title": { "zh-CN": "启用问候语", "zh-TW": "啟用問候語", "en-US": "Enable the greeting" }
```

写成对象时，每一种语言的标题都不能是空串。Inkeys 按下面的顺序取文字：

1. 与界面语言完全相同的语言标记（不区分大小写）。
2. 同主语言的任一项，例如界面是 `zh-HK` 时用 `zh-TW` 或 `zh-CN`。
3. `en-US`。
4. 第一项（按语言标记的字典序）。只写了一种语言、或写成字符串时，就是它。

## 取值的读写

```cpp
// 设置项：启动回调里就可以读。用户没改过时是声明里的默认值。
const bool enabled = GetSettingBool(L"greeting-enabled", true);
const int64_t count = GetSettingInt(L"count", 0);
const double speed = GetSettingNumber(L"speed", 0.0);
const std::wstring mode = GetSettingString(L"mode", L"");

// 写值：宿主负责保存，设置页随即显示新值。
if (!SetSettingString(L"last-test", now))
	Log().Warn(L"写入设置项 last-test 失败");
```

- **读**：`GetSetting*(id, fallback)` 返回当前值；用户没改过时是声明里的默认值。取不到（Inkeys 没有这项服务、没有这一项、方法与条目类型不符）时返回 `fallback`。启动回调里就可以读。
- **写**：`SetSetting*(id, value)` 成功返回 `true`。超出声明的范围、不是声明里的选项、超过文本长度上限、方法与条目类型不符时返回 `false`。插件自己写入不会触发 `OnSettingChanged`。
- 读写可以在任意线程调用。
- 直接使用接口时的失败码：找不到条目 `HRESULT_FROM_WIN32(ERROR_NOT_FOUND)`，类型不符 `HRESULT_FROM_WIN32(ERROR_DATATYPE_MISMATCH)`，越界 `E_INVALIDARG`。

### 存在哪里

- 取值由 Inkeys 保存在插件数据目录的 `Data\settings.json`，形如 `{ "version": 1, "values": { "count": 5 } }`，**只存与默认值不同的项**。写盘时先写临时文件再替换。
- 写入的值一经接受就立即生效，`SetSetting*` 返回成功；万一写盘失败，Inkeys 记一条警告，之后任何一次写入（包括写入同样的值）或用户在设置页的改动都会再试。
- 读入时，类型不符、越界、不是合法选项、声明里没有的项一律丢弃，这些条目取默认值。所以修改声明（删掉条目、收窄范围）不会让插件读到非法值。
- 插件没有加载时，用户同样可以在详情页查看和修改设置项；插件下次加载时读到新值。
- 插件不要直接读写这个文件，一律通过 `inkeys.settings`。

## 运行期可改的三样

声明文件在本次运行中固定不变，运行期能改的只有三样：

| 内容 | 方法 | 保存吗 |
| --- | --- | --- |
| 值 | `SetSetting*` | 保存 |
| 是否可用 | `SetSettingEnabled(id, bool)`：设为不可用时该行在设置页上灰显、不可操作，读写不受影响 | 本次运行有效，不保存 |
| 说明文字 | `SetSettingDescription(id, text)` 改写，`ResetSettingDescription(id)` 恢复声明里的说明 | 本次运行有效，不保存 |

“是否可用”与“说明文字”不保存，所以每次启动都要按当前状态重新设一遍：

```cpp
// “是否可用”只在本次运行里有效，不保存，所以每次启动都按开关的当前值设一遍。
SetSettingEnabled(L"greeting", GetSettingBool(L"greeting-enabled", true));
```

## 事件

重写 `PluginBase` 的两个虚函数。`PluginBase` 在 `OnStartup` 之前自动订阅，不需要自己调用。

```cpp
// 用户在设置页改了某一项。事件是排队送达的，需要当前值时重新读取。
// 插件自己调用 SetSetting* 不会触发这个回调。
void OnSettingChanged(const std::wstring& itemId) override
{
	Log().Info(L"设置项已改动：" + itemId + L" = " + SettingText(itemId));
	// 一个开关控制另一项在设置页上是否可编辑。
	if (itemId == L"greeting-enabled")
		SetSettingEnabled(L"greeting", GetSettingBool(L"greeting-enabled", true));
}

// 用户点了设置页上的按钮项。
void OnSettingButton(const std::wstring& itemId) override
{
	if (itemId != L"test")
		return;
	const std::wstring now = NowText();
	// 写另一项的值：宿主负责保存，设置页随即显示新值。
	if (!SetSettingString(L"last-test", now))
		Log().Warn(L"写入设置项 last-test 失败");
	// 改自己的说明文字（本次运行有效）。说明文字由插件给出，这里按界面语言选一种。
	const bool chinese = Language().rfind(L"zh", 0) == 0;
	SetSettingDescription(L"test", (chinese ? L"上次点击：" : L"Last clicked: ") + now);
}
```

- 两个事件都在插件工作线程上执行。
- 事件只带条目 ID，不带新值：收到时值可能已经又变了，需要当前值时重新读取。

## 完整示例

Hello 示例的 `settings.json`，九种条目各一例：

```json
{
  "$schema": "../../../schema/settings.schema.json",
  "version": 1,
  "items": [
    { "type": "section", "title": { "zh-CN": "问候", "en-US": "Greeting" } },
    {
      "type": "note",
      "text": {
        "zh-CN": "这些设置项只用来演示九种条目类型：界面由 Inkeys 按本文件绘制，取值保存在插件数据目录的 settings.json 里。每次改动都会写进 Inkeys 的日志。",
        "en-US": "These settings only demonstrate the nine item types: Inkeys draws them from this file and stores the values in settings.json in the plugin's data directory. Every change is written to the Inkeys log."
      }
    },
    {
      "id": "greeting-enabled",
      "type": "toggle",
      "title": { "zh-CN": "启用问候语", "en-US": "Enable the greeting" },
      "description": { "zh-CN": "关闭后，下面的“问候语”一项不可编辑。", "en-US": "When off, the Greeting item below cannot be edited." },
      "default": true
    },
    {
      "id": "greeting",
      "type": "text",
      "title": { "zh-CN": "问候语", "en-US": "Greeting" },
      "description": { "zh-CN": "回车或离开输入框时保存，最多 64 个字符。", "en-US": "Saved when you press Enter or leave the box; up to 64 characters." },
      "maxLength": 64,
      "default": "Hello"
    },
    {
      "id": "mode",
      "type": "select",
      "title": { "zh-CN": "模式", "en-US": "Mode" },
      "description": { "zh-CN": "下拉项保存的是选项的 value。", "en-US": "A select item stores the value of the chosen option." },
      "default": "normal",
      "options": [
        { "value": "normal", "label": { "zh-CN": "普通", "en-US": "Normal" } },
        { "value": "quiet", "label": { "zh-CN": "安静", "en-US": "Quiet" } },
        { "value": "verbose", "label": { "zh-CN": "详细", "en-US": "Verbose" } }
      ]
    },
    { "type": "section", "title": { "zh-CN": "数值", "en-US": "Numbers" } },
    {
      "id": "speed",
      "type": "slider",
      "title": { "zh-CN": "速度", "en-US": "Speed" },
      "description": { "zh-CN": "滑块：0 到 10，步长 0.5，松手时保存。", "en-US": "Slider: 0 to 10 in steps of 0.5, saved when released." },
      "min": 0,
      "max": 10,
      "step": 0.5,
      "default": 1
    },
    {
      "id": "count",
      "type": "integer",
      "title": { "zh-CN": "次数", "en-US": "Count" },
      "description": { "zh-CN": "整数：1 到 10。", "en-US": "Integer: 1 to 10." },
      "min": 1,
      "max": 10,
      "default": 3
    },
    {
      "id": "ratio",
      "type": "number",
      "title": { "zh-CN": "比例", "en-US": "Ratio" },
      "description": { "zh-CN": "数字：0 到 1，加减按钮每次 0.05。", "en-US": "Number: 0 to 1; the spin buttons step by 0.05." },
      "min": 0,
      "max": 1,
      "step": 0.05,
      "default": 0.5
    },
    { "type": "section", "title": { "zh-CN": "操作", "en-US": "Actions" } },
    {
      "id": "last-test",
      "type": "text",
      "title": { "zh-CN": "上次测试时间", "en-US": "Last test time" },
      "description": { "zh-CN": "由下面的按钮写入；也可以手动修改。", "en-US": "Written by the button below; you can also edit it." },
      "maxLength": 32,
      "default": ""
    },
    {
      "id": "test",
      "type": "button",
      "title": { "zh-CN": "写入当前时间", "en-US": "Write the current time" },
      "description": { "zh-CN": "点击后插件把当前时间写进上面一项，并改写这段说明。", "en-US": "The plugin writes the current time into the item above and rewrites this description." },
      "label": { "zh-CN": "测试", "en-US": "Test" }
    }
  ]
}
```
