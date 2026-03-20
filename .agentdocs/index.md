# Agent Docs 索引

## 当前变更文档
`workflow/20260320151241-support-markdown-edit-import-export.md` - 落地 D2：Deck JSON 中台 + Markdown 编辑/导入/导出能力
`workflow/20260313171210-refine-slide3-title.md` - 用发散收敛方式重写第 03 页标题并完成内容概括
`workflow/20260313154834-align-content-with-user-copy.md` - 将 8 页文案按用户原始口吻与叙事顺序重新对齐
`workflow/20260313152742-rewrite-prompt-sharing-content.md` - 按“提示词/skills/自动化”思路重写整套 PPT 标题与内容
`workflow/20260313141906-init-ai-share-ppt.md` - 搭建 AI 分享前端 PPT 初始版本（零依赖）
`workflow/20260313143542-add-poem-title-animation.md` - 接入 poem-text-animator，为每页标题增加逐字动画

## 读取场景
- 需要在当前版本中直接编辑 Markdown，并实时重建 PPT 页面时。
- 需要进行 Markdown 文件导入/导出，并与演讲备注、目录联动验证时。
- 需要理解 Deck JSON 作为渲染真源的模块边界（`deck-model` 与 `markdown-adapter`）时。
- 需要快速迭代某一页标题文案，并在多个候选表达中收敛到最优版本时。
- 需要将“被改写过于抽象的 PPT 文案”重新拉回用户原话风格时。
- 需要快速查看“同一套布局下如何替换成个人分享叙事”的内容改写示例时。
- 需要快速了解本项目第一版的技术选型、页面结构与交互能力时。
- 需要追溯首版代码落盘明细与可验证测试步骤时。
- 需要在后续版本中回滚到初始版本基线时。
- 需要了解标题动画如何接入、如何调整节奏与预设样式时。

## 关键记忆
- 项目已从“静态 DOM 直读”升级为“Deck JSON 模型驱动渲染”，主入口仍是 `src/main.js`。
- Markdown 工作流已内置：支持编辑器弹层、文件导入、文件导出、`M` 快捷键打开编辑器。
- Markdown 语法约定：`---` 分页、`##` 页面标题、`> tag:`/`> note:` 元信息，复杂结构可用 HTML 代码块保底。
- 本地恢复策略：Deck 模型会持久化到 `localStorage(ai-ppt.deck-model.v1)`。
- 标题文案优化可采用“先发散多个候选，再收敛落地最佳标题”的策略，避免一次性定稿偏题。
- 文案方向有冲突时，优先贴近用户原始表达与叙事意图，再做版式适配压缩。
- 页面布局与样式保持稳定时，可通过替换 `index.html` 文案快速切换分享主题。
- 当前项目为零依赖静态前端方案，核心入口文件是 `index.html`。
- 幻灯片交互由 `src/main.js` 管理，样式系统在 `src/styles.css`。
- 已具备翻页、目录、进度、自动播放、全屏、备注、移动端手势等基础能力。
- 标题动画已引用 `poem-text-animator` 能力，资源位于 `src/libs/poem-text-animator`。
