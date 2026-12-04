# 设计：链接页与社区页重排

## 边界

- Markdown（`docs/link.md`、`docs/community.md`）保留：frontmatter、`##` 小节标题、段落文字（感谢语、赞助说明、本站构建说明）。翻译时复制 md 即可，Plume 照常从 `##` 生成页内目录。
- 组件只负责“面板”：列表行、人物卡与网格、赞助者网格、收款码面板。
- 数据只存一份：联系方式 / 频道链接、作者与贡献者、赞助者都放在共享数据模块里；以后增加赞助者只改这一处，三种语言自动同步。

## 文件

```
docs/.vuepress/theme/components/Community/
  data.ts            # 链接、作者、贡献者（GitHub 账号 + 角色键）、赞助者（名字 + 金额），与语言无关
  copy.ts            # Record<Locale, …>：行标题 / 说明、角色名、作者说明、特别感谢文案、头像替代文字；先填 zh-CN，其余回退
  icons.ts           # 内联单色 SVG（qq、mail、form、github、gitcode、bilibili、stcn 论坛），沿用 plume.config.ts 里 gitcode / stcn 的路径
  LinkRows.vue       # <LinkRows group="contact" | "channels" | "thanks" />：分组列表面板
  ContributorGrid.vue# 作者大卡 + 8 人网格
  SponsorGrid.vue    # 赞助者网格
  SponsorPanel.vue   # 收款码面板；说明文字由默认插槽传入（来自 md，便于翻译）
  community.css      # 共用面板样式（圆角、分隔线、行高、断点）
```

在 `client.ts` 注册 `LinkRows`、`ContributorGrid`、`SponsorGrid`、`SponsorPanel`（md 页面需要）。

## 数据形状

```ts
interface LinkItem { key: string, icon: IconName, href: string, value?: string } // value：号码或域名，原样显示，不翻译
interface Person { login: string, name: string, roles: RoleKey[] }               // name 原样显示（含“2,2,3-三甲基戊烷”）
interface Sponsor { name: string, amount: string }                                // amount 如 'CNY 151.2'，原样显示
type RoleKey = 'code' | 'ideas' | 'example' | 'blog' | 'doc' | 'translation' | 'design'
```

- 行标题与说明由 `copy[locale].links[key]` 提供；“特别感谢”组的行（Jursin、2,2,3-三甲基戊烷、智教联盟）也走 `LinkRows`，名字不翻译，说明来自字典。
- 文字读取：`const t = computed(() => copy[locale.value] ?? copy['zh-CN'])`，`useLocale()` 来自 `i18n/useLocale.ts`，SSR 与客户端一致。

## 视觉

- 令牌：面板底色 `--vp-c-bg-soft`，分隔线 `--vp-c-divider`，正文 `--vp-c-text-1`，次要 `--vp-c-text-2/3`；圆角沿用 `--nh3-r-control`（12px）或 Plume 卡片圆角，与站内一致。深色模式自动跟随这些变量。
- 列表行：高度约 56px，左图标 20px（`currentColor`），标题 + 次行说明；右侧值用等宽数字、灰色，外链箭头。悬停整行背景变为 `--nh3-surface-hover` 一类的浅灰（过渡 ≤ 200ms，无位移动画）。窄屏（< 640px）值移到说明下方，邮箱可断行，避免溢出。
- 作者大卡：头像 72px，名字 1.25em 加粗，说明灰色；整卡链接到 GitHub。
- 贡献者网格：`grid-template-columns: repeat(4, 1fr)`，< 768px 两列；条目为头像 40px + 名字 + 角色（小字灰色，`·` 分隔，可换行）。
- 赞助者网格：3 列 / < 640px 两列；名字常规，金额灰色小字右对齐或换行。
- 收款码面板：flex 两栏，图片 `max-width: 50%`；< 640px 纵向，图片 `max-width: 100%`。
- 头像：`<img loading="lazy" decoding="async" referrerpolicy="no-referrer">`，`@error` 时切换为首字圆形占位（灰底、`--vp-c-text-2`）。
- 不使用滚动驱动或入场动画。

## 兼容性

- 网址、顶栏、侧栏不变；`/zh-tw/link` 等镜像页仍由 `mirror.ts` 生成，组件在镜像页中按路由语言取字典，未填的语言回退 zh-CN。
- `mirror.ts` 的 `localizeLinks` 只改写 md 中的站内绝对链接；本次两页的链接都是外链，不受影响。
- `/SettingSponsor.png` 不动，无需重新上传 123pan。

## 取舍

- 选“组件 + 共享数据”而不是纯 Markdown：多几个文件，但翻译后不会出现三份赞助者 / 贡献者名单各自维护的问题。代价是以后增删赞助者要改 `data.ts` 而不是 md。
- 不再显示 RepoCard 的 Star 数：它依赖 GitHub API 实时请求，国内经常失败（这也是原来要放“备链”的原因）。

## 回滚

改动集中在两份 md、新目录 `Community/` 与 `client.ts` 的注册几行；`git checkout` 这几个文件并删除新目录即可恢复。
