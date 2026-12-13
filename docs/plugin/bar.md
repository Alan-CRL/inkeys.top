---
title: 主栏组件
---

**插件可以在 Inkeys 的主栏上放自己的按钮。** 对应宿主服务 `inkeys.bar`（版本 1）。插件注册组件之后，它出现在设置的组件库里，由用户决定是否加入主栏、放在哪里。

## 注册

在 `OnStartup` 或之后调用 `RegisterBarComponent`，保存返回的 `BarComponent`：

```cpp
// 注册主栏组件。注册之后按钮出现在设置的组件库里，由用户决定是否加入主栏。
// 图标路径相对插件目录；图标文件随插件一起分发（见工程文件里的 InkeysPluginContent）。
void RegisterBarComponents()
{
	HRESULT error = S_OK;

	// SVG 图标：图里的主题占位色由宿主替换，随深浅色与选中状态变色。
	counter_ = RegisterBarComponent(L"counter", L"Hello 计数", L"Hello",
		L"每点一次切换选中状态，并在按钮下方显示点击次数。", L"icons/counter.svg",
		[this](const inkeys::plugin::BarClick& click) { OnCounterClick(click); }, &error);
	if (!counter_)
		Log().Warn(L"注册主栏组件 counter 失败，HRESULT = " + Hex(error));

	// PNG 图标：按原样绘制，透明区域透出主栏底色。
	pause_ = RegisterBarComponent(L"pause", L"Hello 暂停", L"暂停",
		L"被点击后禁用 5 秒，再自动恢复。", L"icons/pause.png",
		[this](const inkeys::plugin::BarClick& click) { OnPauseClick(click); }, &error);
	if (!pause_)
		Log().Warn(L"注册主栏组件 pause 失败，HRESULT = " + Hex(error));
}

inkeys::plugin::BarComponent counter_;
inkeys::plugin::BarComponent pause_;
```

参数（括号里是长度上限，按 UTF-16 码元计，超出部分截掉）：

| 参数 | 说明 |
| --- | --- |
| `localId` | 本地 ID：1–64 个字符，只含字母、数字、`-`、`_`。见[完整 ID](#完整-id) |
| `title` | 设置里组件库显示的名称，必填（64） |
| `label` | 主栏按钮下方的短文字，可为空（32） |
| `description` | 组件库里的说明，可为空（256） |
| `iconPath` | 图标文件，相对插件目录，扩展名 `.svg` 或 `.png`，必填。见[图标](#图标) |
| `onClick` | 点击处理，在插件工作线程上执行 |
| `error` | 可选，失败时取得原因 |

- 每个插件最多 16 个组件。
- 图标在注册时读入并校验，之后 Inkeys 不再读这个文件。
- 失败时返回空的 `BarComponent`（`if (!component)` 为真）。常见原因：

| 失败码 | 原因 |
| --- | --- |
| `E_NOINTERFACE` | Inkeys 没有这项服务 |
| `E_INVALIDARG` | 本地 ID 或名称不合法、图标路径不合规、扩展名不对、图标过大或内容不合要求 |
| `HRESULT_FROM_WIN32(ERROR_FILE_NOT_FOUND)` | 图标文件不存在 |
| `E_FAIL` | 图标文件读取失败 |
| `HRESULT_FROM_WIN32(ERROR_ALREADY_EXISTS)` | 同一个本地 ID 已经注册过 |
| `HRESULT_FROM_WIN32(ERROR_NOT_ENOUGH_QUOTA)` | 超过 16 个 |
| `HRESULT_FROM_WIN32(ERROR_INVALID_STATE)` | 插件已停止 |

## 状态

`BarComponent` 的方法可以在任意线程调用，改动在主栏的下一帧生效。句柄为空或插件已停止时返回 `false`。

| 方法 | 作用 |
| --- | --- |
| `SetEnabled(bool)` | 是否可点。禁用时按钮灰显且不产生点击。默认可点。 |
| `SetSelected(bool)` | 是否显示为选中。默认不选中。禁用优先于选中：禁用期间显示为禁用。 |
| `SetLabel(text)` | 改主栏按钮下方的短文字。 |
| `ResetLabel()` | 恢复注册时的短文字。 |
| `Remove()` | 注销：按钮从主栏与组件库消失；用户布局里的位置保留，同一 ID 再次注册时回到原位。 |

- `BarComponent` 可移动、不可复制，析构时自动注销。所以要把它保存为插件类的成员，而不是局部变量。
- 插件停止（正常退出、出错被隔离）时，Inkeys 自动撤下它的全部组件。
- 别的插件可以通过[策略开关](/plugin/policy)禁用你的按钮，这时按钮同样显示为禁用。

## 点击

```cpp
// 点击回调在本插件的工作线程上执行，与其他回调不会并发，也不会卡住主栏。
void OnCounterClick(const inkeys::plugin::BarClick& click)
{
	++clickCount_;
	Log().Info(std::wstring(L"counter 被点击（") + EnvironmentName(click) + L"），第 " +
		std::to_wstring(clickCount_) + L" 次");

	selected_ = !selected_;
	counter_.SetSelected(selected_);
	counter_.SetLabel(std::to_wstring(clickCount_));
}
```

- 点击排队送达插件的工作线程，在那里执行，不会阻塞主栏。回调里做耗时工作只会推迟这个插件自己的后续回调；即便如此，耗时工作仍应放到自己的线程里。
- `BarClick::environment` 说明按钮在哪里被点：`INKEYS_BAR_ENVIRONMENT_DESKTOP`（桌面主栏，含放映时）或 `INKEYS_BAR_ENVIRONMENT_WHITEBOARD`（白板主栏）；`click.InWhiteboard()` 是它的简写。
- 设置里组件页的预览不会产生点击。
- 需要“按下后暂时不可再点”时，在点击里 `SetEnabled(false)`，用一次性定时器恢复：

```cpp
void OnPauseClick(const inkeys::plugin::BarClick& click)
{
	// 禁用期间按钮灰显，不会再收到点击。用一次性定时器恢复。
	pause_.SetEnabled(false);
	const uint64_t timerId = SetTimer(kPauseMs, false, [this]
	{
		pause_.SetEnabled(true);
		Log().Info(L"pause 已恢复可用");
	});
	if (timerId == 0)
		pause_.SetEnabled(true); // 定时器没建成就不禁用了，免得再也恢复不了
}
```

## 图标

按扩展名分两种。

### SVG

- UTF-8 文本（可以带 BOM），不超过 256 KiB，根元素为 `svg`，并写明 `width` 与 `height`。
- 图里的**主题占位色** `rgba(10,0,7,0)` 由 Inkeys 替换成当前的图标颜色，随深浅色与选中状态变色。用别的颜色画的部分按原色绘制，不随主题变化。
- 建议与 Inkeys 自己的主栏图标保持一致：`width="24" height="24" viewBox="0 0 24 24"`，图形占满 0.5–23.5 的范围；单色实心剪影，只用一个 `fill="rgba(10,0,7,0)"` 的 `path`，内部细节用镂空（`fill-rule="evenodd"`）；不写死颜色，不用描边、透明度、渐变、变换与文字。

Hello 示例的 `counter.svg`：

```xml
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"><path fill-rule="evenodd" fill="rgba(10,0,7,0)" d="M12 0.5A11.5 11.5 0 1 0 12 23.5A11.5 11.5 0 1 0 12 0.5ZM10.75 6H13.25V10.75H18V13.25H13.25V18H10.75V13.25H6V10.75H10.75Z"/></svg>
```

### PNG

- 不超过 1 MiB，宽、高各不超过 1024 像素。
- 按原样绘制、保留透明通道，**不随主题着色**：要同时适合深色与浅色主栏。
- 建议用正方形、留出透明边距，尺寸 64×64 起（Hello 示例的 `pause.png` 是 64×64）；要在高分辨率的大屏上清晰，可以用 128×128。
- 注册时只校验文件头与尺寸，像素在显示时解码；解码失败时按钮照常登记、不画图标，并写一条警告日志。

能用 SVG 时优先用 SVG：它在任何缩放下都清晰，并且跟随主题。

## 完整 ID

组件的完整 ID 是“插件 ID.本地 ID”，例如 Hello 示例的 `example.hello.counter`。Inkeys 用它在用户的主栏布局里记录这个按钮，[策略开关](/plugin/policy)的 `bar.button:<组件ID>` 也用它。

- 本地 ID 不含点，所以从最后一个点切开只有一种切法，不同插件拼不出同一个完整 ID。
- Inkeys 自己的按钮用 `Inkeys.` 与 `Component.` 两个前缀，插件 ID 不得以它们开头，所以不会与内置按钮相撞。

### 升级后还是同一个按钮

完整 ID 只由插件 ID 与你自己起的本地 ID 决定，与版本号、文件路径、注册顺序、名称、图标都无关；用户布局里只存 ID、尺寸与显隐。

**本地 ID 是兼容性承诺，升级时不要改。** 只要插件 ID 与本地 ID 不变，升级后按钮留在用户放的位置，行为与外观可以随意变化。改了本地 ID 就等于换了一个新按钮：新按钮要用户重新加入主栏，旧条目变成下面说的未知按钮。

## 组件页里的未知按钮

插件被停用、卸载，或者某次运行没有注册某个组件时，用户布局里的条目保留，不会丢：

- 主栏上不显示这个按钮。
- 设置的组件页里，它显示为一个占位的“未知按钮”，可以移动、可以删除。
- 插件下次注册了同一个完整 ID，按钮回到原来的位置。
