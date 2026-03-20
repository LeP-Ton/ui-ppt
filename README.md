# AI 分享前端 PPT（初始版本）

一个零依赖、开箱即用的前端演示文稿项目，适合团队内部做 AI 主题分享。

## 项目特性

- 零依赖：直接通过静态服务器即可运行
- 演示体验：键盘翻页、目录跳转、进度条、全屏、自动播放
- 内容工作流：内置 Markdown 编辑器，支持导入 `.md` 与导出 `.md`
- 标题动效：每页标题接入 `poem-text-animator` 逐字动画预设
- 分享辅助：支持演讲备注（Speaker Notes，演讲者备注）
- 数据中台：统一以 `Deck JSON` 为渲染真源，Markdown 仅作为导入导出适配层
- 移动端友好：支持触控左右滑动切页

## 快速开始

1. 在项目根目录启动静态服务：

```bash
python3 -m http.server 8080
```

2. 浏览器访问：

```text
http://localhost:8080
```

## 快捷键

- `←` / `→`：上一页 / 下一页
- `PageUp` / `PageDown`：上一页 / 下一页
- `Home` / `End`：跳转到第一页 / 最后一页
- `P`：切换自动播放
- `N`：切换演讲备注面板
- `M`：打开 Markdown 编辑器
- `F`：切换全屏演示

## 目录结构

```text
.
├── index.html        # PPT 主页面与内容
├── src
│   ├── main.js       # 交互入口（翻页、编辑器、导入导出、快捷键）
│   ├── deck-model.js # Deck JSON 提取/规范化/渲染
│   ├── markdown-adapter.js # Markdown <-> Deck JSON 适配
│   ├── styles.css    # 视觉主题、布局、响应式样式
│   └── libs
│       └── poem-text-animator
│           ├── index.js        # 引入自 /Users/didi/Documents/program/poem 的核心逻辑
│           └── animations.css  # 预设动画（作用域限定为 .slide-title）
└── README.md
```

## 标题动画说明

- 当前实现优先引用你的本地库能力：`splitTextToSpans` + `ANIMATION_PRESETS`。
- 每次切页会重播当前页标题动画，并按页序循环使用 `one ~ seven` 预设。
- 调整节奏：修改 `src/main.js` 中 `TITLE_CHAR_DELAY`。
- 调整风格：编辑 `src/libs/poem-text-animator/animations.css`。
- 若后续切换到 npm 包 `poem-text-animator`，可在引入构建工具后替换本地 `libs` 目录为包依赖。

## 如何改成你的分享内容

1. 点击“编辑 Markdown”或按 `M`，在弹窗中直接修改内容后“应用并渲染”。
2. 点击“导入 Markdown”可直接导入 `.md` 文件。
3. 点击“导出 Markdown”可将当前 Deck 导出为可版本管理的 `.md` 文件。
4. Markdown 约定：使用 `---` 分页，使用 `##` 表示页标题，支持 `> note:` 与 `> tag:` 元信息。

## 下一步建议

- 接入 Markdown 内容源，实现“写文档即出 PPT”。
- 增加主题切换能力（业务风、科技风、极简风）。
- 增加导出 PDF 的打印样式。
