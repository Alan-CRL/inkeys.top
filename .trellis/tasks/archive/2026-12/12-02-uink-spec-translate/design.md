# Design：规范页翻译

## 文件与 frontmatter

- 路径一一对应：`docs/standard/blocks/ink.md` → `docs/en-us/standard/blocks/ink.md`、`docs/zh-tw/standard/blocks/ink.md`。
- frontmatter 键与简体相同；`title` 取 `docs/.vuepress/sidebar.ts` 中 `enUSStandardSidebar` / `zhTWStandardSidebar` 对应条目文字（简体 title 与侧栏文字不同时，按同样的对应关系处理，例如简体 `intro.md` title 是“UInk 规范”，译文为 “UInk Specification” / “UInk 規範”）。
- 有了真实译文，`i18n/mirror.ts` 自动不再为这些路径生成镜像，无需改配置。

## 结构

逐段对应：标题层级、段落顺序、表格行列、规则行、列表、提示容器（`::: tip 标题`，标题也翻译）、示例代码块、组件标签、`<!-- visual -->` 注释（原样）。

- 示例代码块：键名、数值、类型不变；代码注释与字符串里的说明性中文翻译（如 `// 第 2 页`），保持对齐。
- `<Badge text="核心" />` 等徽章文本按术语表翻译，`type` 不变。
- 表格单元格中的 `|` 写 `\|`；正文中出现 `<ASCII…>` 尖括号写成 `&lt;…&gt;`（Vue 编译会把它当标签）。

## 链接

- 相对链接（`levels`、`../common/nib`、`blocks/ink#…`）照抄路径，会解析到同语言页面。
- 以 `/standard/` 开头的站内绝对链接加前缀：`/en-us/standard/…`、`/zh-tw/standard/…`；其他站内页面同理（`/download` → `/en-us/download`）。
- 资源保持根路径：`/dist-standard/**`、`/standard/llms.txt`。单文件规范 `/dist-standard/uink-v11/spec.md` 是简体，链接文字后注明 “(in Chinese)” / “（簡體中文）”。

## 锚点

VuePress 按标题文本生成 id（Plume slugify：小写、空格变 `-`、去掉大部分标点，数字开头加 `_` 前缀，如 “2. Check the Header” → `_2-check-the-header`；中文字符保留）。

- 标题翻译后 id 会变。指向本语言其他页面的 `#锚点` 必须改为目标译文页对应标题的 id。
- 译者先按自己对目标标题的译法填写；跨分组（A/B 两组分属不同 Agent）的锚点在整合阶段由脚本对照构建产物统一校验、补修。
- 不使用 `{#custom-id}` 保留中文 id。

## 分组

| 组 | 文件 |
| --- | --- |
| A | README（更新）、intro、quick-start、levels、compatibility、file/main、incremental、file/extra、type、conformance、version、glossary |
| B | blocks/header、blocks/headerextension、blocks/device、blocks/canvas、blocks/ink、blocks/shape、blocks/media、blocks/clear、common/color、common/nib、appendix/shape-presets |

en-A、en-B、zh-TW-A、zh-TW-B 四个 Agent 并行，文件互不重叠。为了跨组锚点一致，各组的标题译法以术语表为准，常见标题（字段 / 规则 / 示例 / 回退 / 相关）统一为：

| zh-CN | zh-TW | en-US |
| --- | --- | --- |
| 字段 | 欄位 | Fields |
| 规则 | 規則 | Rules |
| 示例 | 範例 | Example |
| 回退 | 回退 | Fallback |
| 相关 | 相關 | Related |
| 什么时候用 | 何時使用 | When to use |
