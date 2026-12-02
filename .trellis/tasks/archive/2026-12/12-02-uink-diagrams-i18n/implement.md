# Implement：图示组件三语化

1. 改动前：构建一次 dist，用无头 Edge 截下简体各规范页图示（基线，存本任务 `shots/before/`，不提交大图可后删）。
2. 并行派出 2 个 `trellis-implement` Agent（组 1、组 2），只改自己组的组件文件。
3. 每个 Agent 自检：`grep -n "[一-龥]"` 结果只在字典的 zh-CN / zh-TW 分支与注释中；类型无误（字典三种语言键一致）。
4. 整合（主 Agent）：`pnpm docs:build`；无头截图 en-US / zh-TW 1440 与 390，以及简体 1440 与基线比对；修补溢出。
5. 回滚点：只涉及 `diagrams/*.vue`，`git checkout` 对应文件即可。
