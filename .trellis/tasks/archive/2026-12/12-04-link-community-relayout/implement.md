# 实施计划

## 步骤

1. 新建 `docs/.vuepress/theme/components/Community/`：`data.ts`、`copy.ts`、`icons.ts`、`community.css`。数据逐条从现有 `docs/link.md`、`docs/community.md` 搬运（链接、贡献者、赞助者与金额、顺序），不改内容。
2. 实现 `LinkRows.vue`、`ContributorGrid.vue`、`SponsorGrid.vue`、`SponsorPanel.vue`（`<script setup lang="ts">`，单引号、无分号、2 空格缩进；文字经 `useLocale()` 取字典）。
3. 在 `docs/.vuepress/client.ts` 注册上述四个组件。
4. 重写 `docs/link.md`：保留 frontmatter `title: 相关链接`；`## 联系与反馈` + `<LinkRows group="contact" />`；`## 项目与频道` + `<LinkRows group="channels" />`；页尾一行本站构建说明。
5. 重写 `docs/community.md`：`title: 社区`；感谢语段落；`## 贡献者` + `<ContributorGrid />`；`## 特别感谢` + `<LinkRows group="thanks" />` + 一句“还有许多朋友……”；`## 赞助者` + 说明句 + `<SponsorGrid />`；`## 赞助我们` + `<SponsorPanel>说明文字</SponsorPanel>`。删除 `<style scoped>` 与 `#rainbow-name`。
6. 检查 `git diff`：编码、换行符与原文件一致（先用 `file` / `.gitattributes` 确认 md 的 EOL），无无关改动。

## 验证

- 构建：`npx vuepress build docs`（不加 clean 参数，以免用户开着 `pnpm start` 时崩溃；若需隔离，按记忆中的 `--dest/--temp/--cache` 放到 `node_modules/.i18n-build/`）。检查退出码。
- 无头截图（Playwright + 无界面 Edge，`locale: 'zh-CN'`）：`/link`、`/community`、`/zh-tw/link`、`/en-us/community`，1440px 与 390px，浅色与深色。核对 AC1–AC9。
- 用 `page.route` 拦截 `github.com/*.png` 头像请求，验证首字占位（AC7）。
- 收集 `pageerror` 与控制台错误（AC10）；比对赞助者 12 条与改版前一致（AC4）。

## 风险点

- Plume 对 md 中自定义组件内的 `<a>` 可能加外链箭头图标：组件内链接加 `no-icon` 类或用自绘箭头，并确认无重复箭头。
- `.vp-doc` 的全局链接下划线样式会作用到组件内链接：在组件样式中覆盖（参照 `site.css` 中 `.vp-doc a.nh3-btn` 的做法）。
- 镜像页的虚拟路径：组件不依赖 md 文件路径，只依赖路由语言。

## 完成前

- 更新 `.trellis/spec/frontend/component-guidelines.md`（Community 组件与共享数据约定）与 `i18n-guidelines.md`（这两页翻译时只需复制 md 并填字典）。
- 未经用户授权不提交。
