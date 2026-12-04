# 翻译链接、社区、知识库与 PPT演示助手 3 页面

## Goal

把剩余需要翻译的 8 个简体页面译为繁体中文（zh-TW）与英文（en-US），让这两种语言的访客在这些页面不再看到“尚未翻译”的镜像页。

## Background

- 翻译范围（用户 2026-12-04 决定）：碎碎念（`jabber.md`）与更新日志（`version/changelog/*`）不翻译，保留镜像页。
- 机制：翻译 = 在 `docs/zh-tw/`、`docs/en-us/` 同路径新建 `.md`，frontmatter 一致；有译文后 `i18n/mirror.ts` 不再为该页生成镜像，语言自动匹配也会把对应语言的访客带到译文。顶栏与侧栏三语条目已就绪（`navbar.ts`、`sidebar.ts`），无需改配置。
- `link.md`、`community.md` 于 2026-12-04 重排（commit `c3f68e3`）：md 只有标题与段落，面板文字在 `docs/.vuepress/theme/components/Community/copy.ts`，目前只有 zh-CN；数据在 `data.ts`，三语共用，不复制。
- 开发服务器 `pnpm start` 正在终端标签 c1 运行（http://localhost:8080/）；新增译文页后需重启它，镜像与跳转路径表才会更新。

## Requirements

- **R1 页面**（8 页 × 2 语言 = 16 个新文件）：
  - `link.md`、`community.md`
  - `tutorial/tutorial.md`、`tutorial/ppt-com.md`、`tutorial/ppt-admin.md`、`tutorial/ppt-flash.md`、`tutorial/pptx-video-processing.md`
  - `version/introduction/pptcom3.md`
- **R2 PPT演示助手 3 页**（用户选定“功能介绍 + 手记摘要”）：功能介绍（含视频、轮播图、升级清单）完整翻译；“技术交流”开发手记在繁中 / 英文版只写一两段摘要（开发约 60 小时、ROT 绑定与优先级、dynamic/RCW 等难点、Beta 中 WPS 各版本的兼容问题），并链接到简体原文 `/version/introduction/pptcom3#技术交流`；“相关代码”链接保留。
- **R3 截图**（用户选定沿用中文截图）：图片与视频不改、不新增，资源路径保持根路径。正文提到截图里的按钮或菜单时写成“译名（中文原名）”，便于对照中文截图。
- **R4 组件文字**：在 `Community/copy.ts` 补上 zh-TW 与 en-US 两份完整字典（行标题与说明、角色名、作者说明、替代文字、新标签页提示）。
- **R5 术语与品牌**：
  - zh-TW 用台湾用语；产品术语依软件语言包与 `.trellis/tasks/archive/2026-11/11-25-site-i18n/research/app-glossary.tsv`。
  - “PPT演示助手 3”译为 “PPT簡報小幫手 3” / “PPT Presentation Helper 3”（与语言包和侧栏一致）。`ppt-com.md` 中写作“PPT 联动助手 3”的地方，译文也统一用这个名字。
  - 品牌：繁中与英文写 “Inkeys”。人名、昵称、号码、金额、域名保持原样。
- **R6 链接**：译文中的站内链接一律指向同语言路径（如 `/en-us/download`、`/zh-tw/version/introduction/pptcom3`）；相对链接（`ppt-admin`、`ppt-com.md`）保持相对写法；外链不变。
- **R7 文风**：面向普通用户，自然流畅，不逐字直译；教程步骤保持原有编号与结构；提示框（tip / note）类型不变，标题翻译。

## Acceptance Criteria

- [ ] AC1 16 个译文文件存在，frontmatter 与简体版一致（title 已翻译）；构建日志中两种语言的镜像页均从 24 降到 16（剩下碎碎念 + 15 条更新日志）。
- [ ] AC2 `/zh-tw/…` 与 `/en-us/…` 的这 8 页顶部不再出现“尚未翻译”提示；页内与侧栏链接都留在同一语言（无头检查：点击后路径仍带语言前缀）。
- [ ] AC3 链接页与社区页的面板文字在繁中 / 英文下显示对应语言，无简体残留（人名、昵称、“智教联盟”等专名除外）。
- [ ] AC4 PPT演示助手 3 页的译文包含完整功能介绍、手记摘要，以及指向简体原文手记的链接。
- [ ] AC5 品牌名与术语符合 R5（繁中 / 英文正文中没有“智绘教”）。
- [ ] AC6 生产构建成功；1440px 与 390px 下抽查译文页无溢出、无报错。

## Out of Scope

- 碎碎念、更新日志。
- 重拍繁中 / 英文界面的教程截图。
- 修改简体原文（包括 `ppt-com.md` 中“PPT 联动助手 3”的旧名，如需统一另行处理）。
