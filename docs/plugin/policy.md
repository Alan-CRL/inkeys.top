---
title: 策略开关
---

**插件可以暂时禁用 Inkeys 的某个功能点，由 Inkeys 统一执行。** 对应宿主服务 `inkeys.policy`（版本 1）。例如课堂管控类插件可以在某段时间里禁止开始批注，或者让某个主栏按钮不可用。

## 用法

```cpp
// 禁用“进入批注”。返回的凭据析构或 Revoke() 即解除。
annotationDeny_ = DenyFeature(INKEYS_FEATURE_ANNOTATION_ENTER, L"课堂管控：考试期间不能批注", &error);

// 禁用一个主栏按钮，参数是组件的完整 ID。
buttonDeny_ = DenyBarButton(L"Inkeys.Bar.Clean", L"课堂管控：不能清空", &error);

// 不再需要时解除。
annotationDeny_.Revoke();

inkeys::plugin::PolicyToken annotationDeny_;
inkeys::plugin::PolicyToken buttonDeny_;
```

- `DenyFeature(featureId, reason, error)`：禁用一个功能点，返回一张凭据 `PolicyToken`。`DenyBarButton(componentId, reason, error)` 是 `DenyFeature(L"bar.button:" + componentId, …)` 的简写。
- `reason` 是给用户看的一句原因，**必填**，只有空白也算空。超过 256 个字符的部分截掉，控制字符换成空格。目前原因只记进 Inkeys 的日志，界面上暂不显示，以后由消息提示显示。
- 失败时返回空凭据（`if (!token)` 为真），需要原因时传 `error`：

| 失败码 | 原因 |
| --- | --- |
| `E_NOINTERFACE` | Inkeys 没有这项服务 |
| `HRESULT_FROM_WIN32(ERROR_NOT_FOUND)` | 不认识的功能点，或组件 ID 格式不对 |
| `E_INVALIDARG` | 原因为空 |
| `HRESULT_FROM_WIN32(ERROR_NOT_ENOUGH_QUOTA)` | 本插件同时持有的凭据超过 64 张 |
| `HRESULT_FROM_WIN32(ERROR_INVALID_STATE)` | 插件已停止 |

## 凭据与自动收回

- 凭据可移动、不可复制。**析构或 `Revoke()` 即解除**这次禁用；重复解除无害。所以要把它保存为插件类的成员，而不是局部变量——局部变量一出作用域，禁用就解除了。
- 直接使用接口时，`IInkeysPolicyToken` 的最后一次 `Release` 等同于 `Revoke`。
- 多个插件可以同时禁用同一个功能点，**全部解除后才恢复**；一个插件也可以多次禁用同一个功能点，每张凭据各自解除。
- 插件停止（正常退出、出错被隔离、启动失败）时，Inkeys 自动收回它的全部凭据。插件不会因为忘了解除而让功能永远不可用。
- 每个插件同时最多持有 64 张凭据。
- 禁用与解除可以在任意线程调用，立即生效。

## 功能点命名

功能点名用小写、点分，写作 `域.动作[:对象]`：

- `域.动作` 说明是哪类功能的哪个动作，例如 `annotation.enter`（批注 · 进入）。
- `:对象` 可选，指明作用于哪一个具体对象，例如 `bar.button:Inkeys.Bar.Clean`（主栏 · 按钮 · 清空按钮）。
- 以后新增的功能点、动作名沿用同一规则。Inkeys 不认识的功能点，`Deny` 返回 `HRESULT_FROM_WIN32(ERROR_NOT_FOUND)`；所以插件可以先试着禁用，失败就降级。

当前的功能点：

| 功能点 | 常量 | 含义 |
| --- | --- | --- |
| `bar.button:<组件ID>` | `INKEYS_FEATURE_BAR_BUTTON_PREFIX` 后接组件 ID | 某个主栏按钮 |
| `annotation.enter` | `INKEYS_FEATURE_ANNOTATION_ENTER` | 进入批注 |

## 主栏按钮 `bar.button:<组件ID>`

禁用一个主栏按钮：按钮显示为禁用（灰显），点击无效。

- 组件 ID 是按钮的完整 ID。内置按钮、内置组件、插件组件都可以：

| 种类 | ID 形式 | 例子 |
| --- | --- | --- |
| 内置按钮 | `Inkeys.Bar.*` | `Inkeys.Bar.Select`（选择）、`Inkeys.Bar.Draw`（绘制）、`Inkeys.Bar.Eraser`（橡皮）、`Inkeys.Bar.Geometry`（几何）、`Inkeys.Bar.Clean`（清空）、`Inkeys.Bar.Recall`（撤回）、`Inkeys.Bar.Redo`（重做）、`Inkeys.Bar.Whiteboard`（白板）、`Inkeys.Bar.Freeze`（定格）、`Inkeys.Bar.EndShow`（结束放映）、`Inkeys.Bar.Setting`（设置） |
| 内置组件 | `Component.ShortcutButton.*` | `Component.ShortcutButton.SystemTools.Explorer` |
| 插件组件 | `插件ID.本地ID` | `example.hello.counter` |

- Inkeys 只检查组件 ID 的格式（字母、数字与 `.` `-` `_`，点分，不以点开头或结尾，没有连续的点），**不要求这个按钮已经注册**。所以可以先禁用一个插件组件，它之后注册时直接显示为禁用。
- 没有组件 ID 的按钮（主按钮、穿透、画布调试）不属于功能点，不能禁用。
- 禁用优先于选中：被禁用的按钮即使是当前工具（例如正在用的“绘制”），也显示为禁用而不是选中。
- 桌面主栏、放映时的主栏、白板主栏都受影响。

## 进入批注 `annotation.enter`

**一句话：禁用期间，当前工具只能保持不变，或退到选择、穿透，不能变成另一个批注工具。** 批注工具指绘制（各种笔，包括激光笔）、橡皮与几何。

| 当前状态 | 禁用期间 |
| --- | --- |
| 选择或穿透 | **不能开始批注**：点绘制、橡皮、几何按钮，用快捷键，从穿透或定格恢复上次的批注工具，放映时自动进入批注，都不会进入批注 |
| 正在用某个批注工具 | **可以继续用**，也可以改它的属性（笔型、颜色、粗细等）；**不能切到别的批注工具**（例如从绘制切到橡皮）；**可以退出**到选择或穿透，退出之后禁用期间不能再进 |

另外：

- **清空不受限制。** 要禁止清空，另外禁用 `bar.button:Inkeys.Bar.Clean`。
- **不强制退出。** 开始禁用时正在进行的批注不会被打断。
- **不作用于白板。** 白板里默认就是批注，这个功能点对白板不起作用。
- 主栏外观：绘制、橡皮、几何三个按钮中不是当前工具的显示为禁用；当前工具的按钮保持选中、可以点（用来打开属性面板）。
- 放映时 Inkeys 原本会让 PowerPoint 退出它自己的批注再接管；禁用期间这一步整段跳过，不会只关掉 PowerPoint 的批注。
- 从白板回到桌面、放映换场时恢复原先保存的工具，属于“保持不变”，不受限制。

## 示例

Hello 示例按数据目录里的两个开关文件禁用与解除，演示了凭据的完整用法：

- `deny-annotation.flag`：存在时禁用 `annotation.enter`，删除即解除。
- `deny-button.flag`：存在时禁用一个主栏按钮，文件内容写组件的完整 ID（为空时禁用清空按钮 `Inkeys.Bar.Clean`），改内容即换一个按钮，删除即解除。

```cpp
// 按开关文件禁用或解除。PolicyToken 析构或 Revoke() 即解除；插件停止时宿主也会自动收回。
// 禁用失败（宿主没有这项能力、功能点不认识等）只记一次日志，直到开关文件被删掉或内容改变才再试。
void UpdatePolicy()
{
	const bool denyAnnotation = HasFlag(L"deny-annotation.flag");
	if (denyAnnotation && !annotationHandled_)
	{
		annotationHandled_ = true;
		HRESULT error = S_OK;
		annotationDeny_ = DenyFeature(INKEYS_FEATURE_ANNOTATION_ENTER, L"Hello 示例：deny-annotation.flag 存在", &error);
		if (annotationDeny_)
			Log().Info(L"已禁用进入批注（deny-annotation.flag）");
		else
			Log().Warn(L"禁用进入批注失败，HRESULT = " + Hex(error));
	}
	else if (!denyAnnotation && annotationHandled_)
	{
		annotationHandled_ = false;
		if (annotationDeny_)
			Log().Info(L"已解除进入批注的禁用");
		annotationDeny_.Revoke();
	}

	std::wstring buttonId;
	const bool denyButton = HasFlag(L"deny-button.flag");
	if (denyButton)
	{
		buttonId = ReadTrimmedText(dataDirectory_ + L"deny-button.flag");
		if (buttonId.empty())
			buttonId = kDefaultDeniedButton;
	}
	if (buttonId == deniedButtonId_)
		return;
	// 开关文件被删掉，或换了一个按钮：先解除旧的。
	if (buttonDeny_)
		Log().Info(L"已解除主栏按钮 " + deniedButtonId_ + L" 的禁用");
	buttonDeny_.Revoke();
	deniedButtonId_ = buttonId;
	if (buttonId.empty())
		return;
	HRESULT error = S_OK;
	buttonDeny_ = DenyBarButton(buttonId, L"Hello 示例：deny-button.flag 存在", &error);
	if (buttonDeny_)
		Log().Info(L"已禁用主栏按钮 " + buttonId + L"（deny-button.flag）");
	else
		Log().Warn(L"禁用主栏按钮 " + buttonId + L" 失败，HRESULT = " + Hex(error));
}
```

`UpdatePolicy` 在启动时调用一次，之后由一个每 0.5 秒触发的定时器反复调用。
