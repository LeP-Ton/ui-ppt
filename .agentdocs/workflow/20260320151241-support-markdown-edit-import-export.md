# ai-ppt 支持 Markdown 编辑、导入、导出（D2）

## 背景与目标
- 用户确认采用 D2 方案：以 `Deck JSON` 作为运行时真源，并通过适配器实现 Markdown 导入导出。
- 在保留现有演示能力（翻页、目录、备注、动画、自动播放、移动端手势）的基础上，新增可编辑工作流。

## 约束与原则
- 保持现有视觉风格与演示交互不回退。
- 仅使用原生 HTML/CSS/JavaScript，不引入新依赖。
- Markdown 能力以“可落地第一版”为目标：支持常用结构，复杂内容通过 HTML 代码块保底。

## 实施方案
- 新增 `Deck JSON` 数据中台模块：统一抽取、规范化、渲染。
- 新增 `Markdown Adapter` 模块：负责 `Markdown <-> Deck JSON` 双向转换。
- 改造主交互入口：页面渲染从 DOM 直读切换为模型驱动，并接入编辑器、导入、导出、localStorage 恢复。
- 增加 UI：顶部增加“编辑/导入/导出 Markdown”按钮，增加编辑弹层与提示。

## 代码变更（完整 diff）
### README.md
```diff
diff --git a/README.md b/README.md
index ab60694..33ff762 100644
--- a/README.md
+++ b/README.md
@@ -6,9 +6,10 @@
 
 - 零依赖：直接通过静态服务器即可运行
 - 演示体验：键盘翻页、目录跳转、进度条、全屏、自动播放
+- 内容工作流：内置 Markdown 编辑器，支持导入 `.md` 与导出 `.md`
 - 标题动效：每页标题接入 `poem-text-animator` 逐字动画预设
 - 分享辅助：支持演讲备注（Speaker Notes，演讲者备注）
-- 可扩展：每页为独立 `article.slide`，方便快速增删内容
+- 数据中台：统一以 `Deck JSON` 为渲染真源，Markdown 仅作为导入导出适配层
 - 移动端友好：支持触控左右滑动切页
 
 ## 快速开始
@@ -32,6 +33,7 @@ http://localhost:8080
 - `Home` / `End`：跳转到第一页 / 最后一页
 - `P`：切换自动播放
 - `N`：切换演讲备注面板
+- `M`：打开 Markdown 编辑器
 - `F`：切换全屏演示
 
 ## 目录结构
@@ -40,7 +42,9 @@ http://localhost:8080
 .
 ├── index.html        # PPT 主页面与内容
 ├── src
-│   ├── main.js       # 翻页逻辑、快捷键、自动播放、备注、标题动画触发
+│   ├── main.js       # 交互入口（翻页、编辑器、导入导出、快捷键）
+│   ├── deck-model.js # Deck JSON 提取/规范化/渲染
+│   ├── markdown-adapter.js # Markdown <-> Deck JSON 适配
 │   ├── styles.css    # 视觉主题、布局、响应式样式
 │   └── libs
 │       └── poem-text-animator
@@ -59,10 +63,10 @@ http://localhost:8080
 
 ## 如何改成你的分享内容
 
-1. 编辑 `index.html` 中每个 `article.slide` 的标题和正文。
-2. 修改 `data-title` 可更新左侧目录标题。
-3. 修改 `data-note` 可更新演讲备注内容。
-4. 如需增加页面，复制一个 `article.slide` 并修改内容即可。
+1. 点击“编辑 Markdown”或按 `M`，在弹窗中直接修改内容后“应用并渲染”。
+2. 点击“导入 Markdown”可直接导入 `.md` 文件。
+3. 点击“导出 Markdown”可将当前 Deck 导出为可版本管理的 `.md` 文件。
+4. Markdown 约定：使用 `---` 分页，使用 `##` 表示页标题，支持 `> note:` 与 `> tag:` 元信息。
 
 ## 下一步建议
 
```

### index.html
```diff
diff --git a/index.html b/index.html
index fb71a10..34ae84e 100644
--- a/index.html
+++ b/index.html
@@ -29,6 +29,9 @@
         <button id="prevBtn" class="btn">上一页</button>
         <button id="nextBtn" class="btn btn-primary">下一页</button>
         <button id="autoplayBtn" class="btn">自动播放：关</button>
+        <button id="editorBtn" class="btn">编辑 Markdown</button>
+        <button id="importBtn" class="btn">导入 Markdown</button>
+        <button id="exportBtn" class="btn">导出 Markdown</button>
       </div>
     </header>
 
@@ -216,6 +219,24 @@
       <p id="noteContent">按 N 键可切换显示。</p>
     </section>
 
+    <input id="importInput" type="file" accept=".md,text/markdown" hidden />
+
+    <div id="mdBackdrop" class="md-backdrop" aria-hidden="true"></div>
+    <section id="mdPanel" class="md-panel" aria-label="Markdown 编辑器" aria-hidden="true">
+      <div class="md-panel-header">
+        <div>
+          <h3>Markdown 编辑器</h3>
+          <p>支持编辑、导入、导出；应用后会实时重建当前幻灯片。</p>
+        </div>
+        <div class="md-panel-actions">
+          <button id="mdCloseBtn" class="btn btn-ghost">关闭</button>
+          <button id="mdApplyBtn" class="btn btn-primary">应用并渲染</button>
+        </div>
+      </div>
+      <p id="mdHint" class="md-hint">语法提示：用 `---` 分隔页面，用 `##` 表示页面标题。</p>
+      <textarea id="mdTextarea" spellcheck="false" aria-label="Markdown 文本"></textarea>
+    </section>
+
     <script type="module" src="./src/main.js"></script>
   </body>
 </html>
```

### src/styles.css
```diff
diff --git a/src/styles.css b/src/styles.css
index 4acaba4..2b77a0d 100644
--- a/src/styles.css
+++ b/src/styles.css
@@ -465,6 +465,107 @@ h3,
   line-height: 1.6;
 }
 
+.md-backdrop {
+  position: fixed;
+  inset: 0;
+  z-index: 6;
+  background: rgba(8, 25, 44, 0.42);
+  opacity: 0;
+  pointer-events: none;
+  transition: opacity var(--transition-fast);
+}
+
+.md-backdrop.is-visible {
+  opacity: 1;
+  pointer-events: auto;
+}
+
+.md-panel {
+  position: fixed;
+  top: 50%;
+  left: 50%;
+  z-index: 7;
+  width: min(980px, calc(100vw - 28px));
+  height: min(78vh, 760px);
+  transform: translate(-50%, -46%);
+  opacity: 0;
+  pointer-events: none;
+  border: 1px solid var(--panel-border);
+  border-radius: var(--radius-lg);
+  background: rgba(255, 255, 255, 0.98);
+  box-shadow: var(--shadow-soft);
+  backdrop-filter: blur(10px);
+  padding: 16px;
+  display: flex;
+  flex-direction: column;
+  gap: 12px;
+  transition: transform var(--transition-fast), opacity var(--transition-fast);
+}
+
+.md-panel.is-visible {
+  transform: translate(-50%, -50%);
+  opacity: 1;
+  pointer-events: auto;
+}
+
+.md-panel-header {
+  display: flex;
+  align-items: flex-start;
+  justify-content: space-between;
+  gap: 12px;
+}
+
+.md-panel-header h3 {
+  margin: 0 0 6px;
+  font-size: 1.1rem;
+}
+
+.md-panel-header p {
+  margin: 0;
+  color: var(--text-sub);
+  font-size: 0.86rem;
+}
+
+.md-panel-actions {
+  display: flex;
+  flex-wrap: wrap;
+  justify-content: flex-end;
+  gap: 8px;
+}
+
+.md-hint {
+  margin: 0;
+  font-size: 0.82rem;
+  color: var(--text-sub);
+}
+
+.md-hint[data-type="error"] {
+  color: #b92d2d;
+}
+
+.md-hint[data-type="success"] {
+  color: #0a6d3f;
+}
+
+#mdTextarea {
+  flex: 1;
+  width: 100%;
+  border: 1px solid var(--panel-border);
+  border-radius: 12px;
+  padding: 14px;
+  resize: none;
+  font-family: "Space Grotesk", "Noto Sans SC", monospace;
+  font-size: 0.9rem;
+  line-height: 1.65;
+  color: var(--text-main);
+  background: rgba(247, 251, 255, 0.94);
+}
+
+#mdTextarea:focus {
+  outline: 2px solid rgba(0, 118, 255, 0.34);
+  outline-offset: 0;
+}
+
 .reveal {
   opacity: 0;
   transform: translateY(12px);
@@ -545,6 +646,18 @@ h3,
     grid-template-columns: 1fr;
     gap: 10px;
   }
+
+  .md-panel {
+    height: min(80vh, 700px);
+  }
+
+  .md-panel-header {
+    flex-direction: column;
+  }
+
+  .md-panel-actions {
+    justify-content: flex-start;
+  }
 }
 
 @media (prefers-reduced-motion: reduce) {
```

### src/main.js
```diff
diff --git a/src/main.js b/src/main.js
index da84937..bbc2019 100644
--- a/src/main.js
+++ b/src/main.js
@@ -1,15 +1,36 @@
 import { ANIMATION_PRESETS, splitTextToSpans } from "./libs/poem-text-animator/index.js";
+import { extractDeckModelFromDom, renderDeckModel } from "./deck-model.js";
+import { deckToMarkdown, markdownToDeck } from "./markdown-adapter.js";
 
-const slideNodes = Array.from(document.querySelectorAll(".slide"));
 const outlineList = document.querySelector("#outlineList");
 const statusText = document.querySelector("#statusText");
 const progressBar = document.querySelector("#progressBar");
 const notePanel = document.querySelector("#notePanel");
 const noteContent = document.querySelector("#noteContent");
+const slidesStage = document.querySelector("#slidesStage");
+const deckKicker = document.querySelector(".deck-kicker");
+const deckTitle = document.querySelector(".deck-meta h1");
+
 const autoplayBtn = document.querySelector("#autoplayBtn");
 const prevBtn = document.querySelector("#prevBtn");
 const nextBtn = document.querySelector("#nextBtn");
 const fullscreenBtn = document.querySelector("#fullscreenBtn");
+const editorBtn = document.querySelector("#editorBtn");
+const importBtn = document.querySelector("#importBtn");
+const exportBtn = document.querySelector("#exportBtn");
+
+const importInput = document.querySelector("#importInput");
+const mdBackdrop = document.querySelector("#mdBackdrop");
+const mdPanel = document.querySelector("#mdPanel");
+const mdTextarea = document.querySelector("#mdTextarea");
+const mdApplyBtn = document.querySelector("#mdApplyBtn");
+const mdCloseBtn = document.querySelector("#mdCloseBtn");
+const mdHint = document.querySelector("#mdHint");
+
+const LOCAL_DECK_STORAGE_KEY = "ai-ppt.deck-model.v1";
+const TITLE_CHAR_DELAY = 0.03;
+
+let slideNodes = [];
 
 const state = {
   currentIndex: 0,
@@ -18,50 +39,16 @@ const state = {
   autoplayTimer: null,
   noteVisible: false,
   touchStartX: 0,
+  deckModel: null,
+  isEditorOpen: false,
 };
 
-const TITLE_CHAR_DELAY = 0.03;
-
-if (!slideNodes.length) {
-  throw new Error("未找到任何幻灯片节点，请检查 .slide 元素是否存在。");
-}
+function syncSlideNodes() {
+  slideNodes = Array.from(slidesStage.querySelectorAll(".slide"));
 
-/**
- * 根据 slide 元数据生成目录按钮，便于演讲时快速跳转。
- */
-function buildOutline() {
-  const fragment = document.createDocumentFragment();
-
-  slideNodes.forEach((slide, index) => {
-    const item = document.createElement("li");
-    const button = document.createElement("button");
-
-    button.type = "button";
-    button.textContent = slide.dataset.title || `第 ${index + 1} 页`;
-    button.addEventListener("click", () => goTo(index));
-
-    item.append(button);
-    fragment.append(item);
-  });
-
-  outlineList.append(fragment);
-}
-
-/**
- * 给当前页的关键内容添加分段浮现动画，让节奏更清晰。
- */
-function runRevealAnimation(slide) {
-  const revealNodes = Array.from(slide.querySelectorAll(".reveal"));
-
-  revealNodes.forEach((node) => {
-    node.classList.remove("is-visible");
-  });
-
-  revealNodes.forEach((node, idx) => {
-    window.setTimeout(() => {
-      node.classList.add("is-visible");
-    }, 70 * idx);
-  });
+  if (!slideNodes.length) {
+    throw new Error("未找到任何幻灯片节点，请检查导入内容是否正确。");
+  }
 }
 
 /**
@@ -102,6 +89,45 @@ function runTitleAnimation(slide, slideIndex) {
   splitTextToSpans(titleNode, rawText, TITLE_CHAR_DELAY);
 }
 
+/**
+ * 给当前页的关键内容添加分段浮现动画，让节奏更清晰。
+ */
+function runRevealAnimation(slide) {
+  const revealNodes = Array.from(slide.querySelectorAll(".reveal"));
+
+  revealNodes.forEach((node) => {
+    node.classList.remove("is-visible");
+  });
+
+  revealNodes.forEach((node, idx) => {
+    window.setTimeout(() => {
+      node.classList.add("is-visible");
+    }, 70 * idx);
+  });
+}
+
+/**
+ * 根据 slide 元数据生成目录按钮，便于演讲时快速跳转。
+ */
+function buildOutline() {
+  const fragment = document.createDocumentFragment();
+
+  slideNodes.forEach((slide, index) => {
+    const item = document.createElement("li");
+    const button = document.createElement("button");
+
+    button.type = "button";
+    button.textContent = slide.dataset.title || `第 ${index + 1} 页`;
+    button.addEventListener("click", () => goTo(index));
+
+    item.append(button);
+    fragment.append(item);
+  });
+
+  outlineList.innerHTML = "";
+  outlineList.append(fragment);
+}
+
 function updateOutlineCurrent() {
   const buttons = Array.from(outlineList.querySelectorAll("button"));
 
@@ -175,6 +201,10 @@ function stopAutoplay() {
 }
 
 function startAutoplay() {
+  if (state.autoplayTimer) {
+    window.clearInterval(state.autoplayTimer);
+  }
+
   state.autoplay = true;
   autoplayBtn.textContent = "自动播放：开";
 
@@ -206,13 +236,179 @@ function toggleFullscreen() {
   document.exitFullscreen?.();
 }
 
+function saveDeckToLocalStorage() {
+  if (!state.deckModel) {
+    return;
+  }
+
+  try {
+    localStorage.setItem(LOCAL_DECK_STORAGE_KEY, JSON.stringify(state.deckModel));
+  } catch (error) {
+    console.warn("Deck 本地保存失败：", error);
+  }
+}
+
+function loadDeckFromLocalStorage() {
+  try {
+    const raw = localStorage.getItem(LOCAL_DECK_STORAGE_KEY);
+    if (!raw) {
+      return null;
+    }
+
+    const parsed = JSON.parse(raw);
+    if (!parsed || !Array.isArray(parsed.slides) || !parsed.slides.length) {
+      return null;
+    }
+
+    return parsed;
+  } catch (error) {
+    console.warn("Deck 本地读取失败，使用默认内容：", error);
+    return null;
+  }
+}
+
+function applyDeckModel(nextDeckModel, options = {}) {
+  const { resetIndex = false } = options;
+
+  // 所有渲染统一走 Deck JSON，避免视图状态与数据源分离。
+  state.deckModel = renderDeckModel(nextDeckModel, {
+    stageElement: slidesStage,
+    deckKickerElement: deckKicker,
+    deckTitleElement: deckTitle,
+  });
+
+  syncSlideNodes();
+  prepareSlideTitles();
+  buildOutline();
+
+  if (resetIndex) {
+    state.currentIndex = 0;
+  } else {
+    state.currentIndex = Math.min(state.currentIndex, slideNodes.length - 1);
+  }
+
+  renderSlides();
+  saveDeckToLocalStorage();
+}
+
+function setMarkdownHint(message, type = "info") {
+  mdHint.textContent = message;
+  if (type === "info") {
+    delete mdHint.dataset.type;
+    return;
+  }
+
+  mdHint.dataset.type = type;
+}
+
+function openMarkdownEditor() {
+  if (!state.deckModel) {
+    return;
+  }
+
+  mdTextarea.value = deckToMarkdown(state.deckModel);
+  setMarkdownHint("语法提示：用 --- 分隔页面，用 ## 定义页面标题。", "info");
+
+  mdBackdrop.classList.add("is-visible");
+  mdPanel.classList.add("is-visible");
+  mdPanel.setAttribute("aria-hidden", "false");
+  state.isEditorOpen = true;
+
+  window.setTimeout(() => {
+    mdTextarea.focus();
+  }, 30);
+}
+
+function closeMarkdownEditor() {
+  mdBackdrop.classList.remove("is-visible");
+  mdPanel.classList.remove("is-visible");
+  mdPanel.setAttribute("aria-hidden", "true");
+  state.isEditorOpen = false;
+}
+
+function applyMarkdownContent(markdownText, sourceLabel = "编辑器") {
+  const parsedDeck = markdownToDeck(markdownText, state.deckModel?.meta);
+  applyDeckModel(parsedDeck, { resetIndex: true });
+  setMarkdownHint(`已应用 ${sourceLabel} 内容，共 ${parsedDeck.slides.length} 页。`, "success");
+}
+
+function onApplyMarkdown() {
+  try {
+    applyMarkdownContent(mdTextarea.value, "编辑器");
+    closeMarkdownEditor();
+  } catch (error) {
+    setMarkdownHint(`解析失败：${error.message}`, "error");
+  }
+}
+
+async function onImportMarkdownFile(event) {
+  const file = event.target.files?.[0];
+  if (!file) {
+    return;
+  }
+
+  try {
+    const markdownText = await file.text();
+    applyMarkdownContent(markdownText, `文件 ${file.name}`);
+    closeMarkdownEditor();
+  } catch (error) {
+    openMarkdownEditor();
+    setMarkdownHint(`导入失败：${error.message}`, "error");
+  } finally {
+    importInput.value = "";
+  }
+}
+
+function onExportMarkdown() {
+  if (!state.deckModel) {
+    return;
+  }
+
+  const markdown = deckToMarkdown(state.deckModel);
+  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
+  const url = URL.createObjectURL(blob);
+
+  const now = new Date();
+  const ts = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
+
+  const anchor = document.createElement("a");
+  anchor.href = url;
+  anchor.download = `ai-ppt-${ts}.md`;
+  document.body.append(anchor);
+  anchor.click();
+  anchor.remove();
+
+  URL.revokeObjectURL(url);
+}
+
 function bindEvents() {
   prevBtn.addEventListener("click", prev);
   nextBtn.addEventListener("click", next);
   autoplayBtn.addEventListener("click", toggleAutoplay);
   fullscreenBtn.addEventListener("click", toggleFullscreen);
 
+  editorBtn.addEventListener("click", openMarkdownEditor);
+  importBtn.addEventListener("click", () => {
+    importInput.click();
+  });
+  exportBtn.addEventListener("click", onExportMarkdown);
+  importInput.addEventListener("change", onImportMarkdownFile);
+
+  mdApplyBtn.addEventListener("click", onApplyMarkdown);
+  mdCloseBtn.addEventListener("click", closeMarkdownEditor);
+  mdBackdrop.addEventListener("click", closeMarkdownEditor);
+
   document.addEventListener("keydown", (event) => {
+    if (state.isEditorOpen && event.key === "Escape") {
+      event.preventDefault();
+      closeMarkdownEditor();
+      return;
+    }
+
+    if (state.isEditorOpen) {
+      return;
+    }
+
     if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
       event.preventDefault();
       next();
@@ -249,19 +445,23 @@ function bindEvents() {
       return;
     }
 
+    if (event.key.toLowerCase() === "m") {
+      event.preventDefault();
+      openMarkdownEditor();
+      return;
+    }
+
     if (event.key.toLowerCase() === "f") {
       event.preventDefault();
       toggleFullscreen();
     }
   });
 
-  const stage = document.querySelector("#slidesStage");
-
-  stage.addEventListener("touchstart", (event) => {
+  slidesStage.addEventListener("touchstart", (event) => {
     state.touchStartX = event.changedTouches[0]?.clientX ?? 0;
   });
 
-  stage.addEventListener("touchend", (event) => {
+  slidesStage.addEventListener("touchend", (event) => {
     const touchEndX = event.changedTouches[0]?.clientX ?? 0;
     const diff = touchEndX - state.touchStartX;
 
@@ -286,10 +486,11 @@ function bindEvents() {
 }
 
 function init() {
-  prepareSlideTitles();
-  buildOutline();
+  const initialDeck = extractDeckModelFromDom(document);
+  const storedDeck = loadDeckFromLocalStorage();
+
+  applyDeckModel(storedDeck || initialDeck, { resetIndex: true });
   bindEvents();
-  renderSlides();
 }
 
 init();
```

### src/deck-model.js
```diff
diff --git a/src/deck-model.js b/src/deck-model.js
new file mode 100644
index 0000000..fd17af3
--- /dev/null
+++ b/src/deck-model.js
@@ -0,0 +1,323 @@
+const DEFAULT_DECK_TITLE = "提示词、Skills 与 AI Workflow：我的实践分享";
+const DEFAULT_DECK_KICKER = "Prompt Sharing Draft";
+
+function normalizeText(text, fallback = "") {
+  const value = typeof text === "string" ? text.trim() : "";
+  return value || fallback;
+}
+
+function normalizeClassName(className) {
+  return typeof className === "string" ? className.trim() : "";
+}
+
+function toArray(input) {
+  return Array.isArray(input) ? input : [];
+}
+
+function normalizeBlock(block) {
+  if (!block || typeof block !== "object") {
+    return {
+      type: "paragraph",
+      text: "",
+      className: "lead reveal",
+    };
+  }
+
+  const type = normalizeText(block.type, "paragraph");
+
+  if (type === "paragraph") {
+    return {
+      type,
+      text: normalizeText(block.text),
+      className: normalizeClassName(block.className) || "lead reveal",
+    };
+  }
+
+  if (type === "heading") {
+    return {
+      type,
+      text: normalizeText(block.text),
+      className: normalizeClassName(block.className) || "reveal",
+    };
+  }
+
+  if (type === "list") {
+    const items = toArray(block.items)
+      .map((item) => normalizeText(item))
+      .filter(Boolean);
+
+    return {
+      type,
+      ordered: Boolean(block.ordered),
+      items,
+      className: normalizeClassName(block.className) || "reveal",
+    };
+  }
+
+  if (type === "html") {
+    return {
+      type,
+      html: typeof block.html === "string" ? block.html.trim() : "",
+    };
+  }
+
+  return {
+    type: "paragraph",
+    text: normalizeText(block.text),
+    className: "lead reveal",
+  };
+}
+
+function normalizeSlide(rawSlide, index) {
+  const title = normalizeText(rawSlide?.title, `第 ${index + 1} 页`);
+  const note = normalizeText(rawSlide?.note);
+  const tag = normalizeText(rawSlide?.tag, `${String(index + 1).padStart(2, "0")} 页面`);
+  const id = normalizeText(rawSlide?.id, `slide-${index + 1}`);
+
+  const blocks = toArray(rawSlide?.blocks).map(normalizeBlock).filter((block) => {
+    if (block.type === "paragraph" || block.type === "heading") {
+      return Boolean(block.text);
+    }
+
+    if (block.type === "list") {
+      return block.items.length > 0;
+    }
+
+    if (block.type === "html") {
+      return Boolean(block.html);
+    }
+
+    return false;
+  });
+
+  return {
+    id,
+    title,
+    note,
+    tag,
+    blocks: blocks.length
+      ? blocks
+      : [
+          {
+            type: "paragraph",
+            text: "",
+            className: "lead reveal",
+          },
+        ],
+  };
+}
+
+export function normalizeDeckModel(deckModel) {
+  const meta = {
+    title: normalizeText(deckModel?.meta?.title, DEFAULT_DECK_TITLE),
+    kicker: normalizeText(deckModel?.meta?.kicker, DEFAULT_DECK_KICKER),
+  };
+
+  const slides = toArray(deckModel?.slides).map(normalizeSlide).filter(Boolean);
+
+  return {
+    meta,
+    slides,
+  };
+}
+
+function elementToBlock(element) {
+  const tagName = element.tagName.toLowerCase();
+
+  if (tagName === "p") {
+    return {
+      type: "paragraph",
+      text: normalizeText(element.textContent),
+      className: normalizeClassName(element.className) || "lead reveal",
+    };
+  }
+
+  if (tagName === "h3" || tagName === "h4") {
+    return {
+      type: "heading",
+      text: normalizeText(element.textContent),
+      className: normalizeClassName(element.className) || "reveal",
+    };
+  }
+
+  if (tagName === "ul" || tagName === "ol") {
+    const items = Array.from(element.querySelectorAll(":scope > li"))
+      .map((item) => normalizeText(item.textContent))
+      .filter(Boolean);
+
+    return {
+      type: "list",
+      ordered: tagName === "ol",
+      items,
+      className: normalizeClassName(element.className) || "reveal",
+    };
+  }
+
+  return {
+    type: "html",
+    html: element.outerHTML.trim(),
+  };
+}
+
+function slideNodeToModel(slideNode, index) {
+  const clone = slideNode.cloneNode(true);
+  const tagNode = clone.querySelector(".slide-tag");
+  const titleNode = clone.querySelector(".slide-title");
+
+  const tag = normalizeText(tagNode?.textContent, `${String(index + 1).padStart(2, "0")} 页面`);
+  const title = normalizeText(titleNode?.textContent, `第 ${index + 1} 页`);
+  const note = normalizeText(clone.dataset.note);
+
+  tagNode?.remove();
+  titleNode?.remove();
+
+  const blocks = [];
+  Array.from(clone.childNodes).forEach((node) => {
+    if (node.nodeType === Node.TEXT_NODE) {
+      const text = normalizeText(node.textContent);
+      if (text) {
+        blocks.push({
+          type: "paragraph",
+          text,
+          className: "lead reveal",
+        });
+      }
+      return;
+    }
+
+    if (node.nodeType === Node.ELEMENT_NODE) {
+      const block = elementToBlock(node);
+      if (block) {
+        blocks.push(block);
+      }
+    }
+  });
+
+  return normalizeSlide(
+    {
+      id: slideNode.id || `slide-${index + 1}`,
+      title,
+      note,
+      tag,
+      blocks,
+    },
+    index,
+  );
+}
+
+export function extractDeckModelFromDom(rootDocument = document) {
+  const stage = rootDocument.querySelector("#slidesStage");
+  if (!stage) {
+    throw new Error("未找到 #slidesStage，无法初始化 Deck 数据。");
+  }
+
+  const slides = Array.from(stage.querySelectorAll(".slide")).map((slideNode, index) => slideNodeToModel(slideNode, index));
+
+  const meta = {
+    title: normalizeText(rootDocument.querySelector(".deck-meta h1")?.textContent, DEFAULT_DECK_TITLE),
+    kicker: normalizeText(rootDocument.querySelector(".deck-kicker")?.textContent, DEFAULT_DECK_KICKER),
+  };
+
+  return normalizeDeckModel({ meta, slides });
+}
+
+function createElementFromHtml(html) {
+  const template = document.createElement("template");
+  template.innerHTML = html;
+
+  const nodes = Array.from(template.content.childNodes).filter((node) => {
+    if (node.nodeType === Node.TEXT_NODE) {
+      return Boolean(node.textContent?.trim());
+    }
+    return true;
+  });
+
+  return nodes.map((node) => node.cloneNode(true));
+}
+
+function createBlockNodes(block) {
+  if (block.type === "paragraph") {
+    const paragraph = document.createElement("p");
+    paragraph.className = block.className || "lead reveal";
+    paragraph.textContent = block.text;
+    return [paragraph];
+  }
+
+  if (block.type === "heading") {
+    const heading = document.createElement("h3");
+    heading.className = block.className || "reveal";
+    heading.textContent = block.text;
+    return [heading];
+  }
+
+  if (block.type === "list") {
+    const list = document.createElement(block.ordered ? "ol" : "ul");
+    list.className = block.className || (block.ordered ? "action-list reveal" : "reveal");
+
+    block.items.forEach((item) => {
+      const listItem = document.createElement("li");
+      listItem.textContent = item;
+      list.append(listItem);
+    });
+
+    return [list];
+  }
+
+  if (block.type === "html") {
+    return createElementFromHtml(block.html);
+  }
+
+  return [];
+}
+
+function createSlideElement(slide, index) {
+  const article = document.createElement("article");
+  article.className = "slide";
+  article.dataset.title = slide.title;
+  article.dataset.note = slide.note;
+  article.dataset.slideId = slide.id || `slide-${index + 1}`;
+
+  const tag = document.createElement("p");
+  tag.className = "slide-tag reveal";
+  tag.textContent = slide.tag;
+
+  const title = document.createElement("h2");
+  title.className = "slide-title";
+  title.textContent = slide.title;
+
+  article.append(tag, title);
+
+  slide.blocks.forEach((block) => {
+    const nodes = createBlockNodes(block);
+    nodes.forEach((node) => article.append(node));
+  });
+
+  return article;
+}
+
+export function renderDeckModel(deckModel, options) {
+  const normalizedDeck = normalizeDeckModel(deckModel);
+  const { stageElement, deckKickerElement, deckTitleElement } = options;
+
+  if (!stageElement) {
+    throw new Error("缺少 stageElement，无法渲染 Deck。");
+  }
+
+  if (deckKickerElement) {
+    deckKickerElement.textContent = normalizedDeck.meta.kicker;
+  }
+
+  if (deckTitleElement) {
+    deckTitleElement.textContent = normalizedDeck.meta.title;
+  }
+
+  const fragment = document.createDocumentFragment();
+  normalizedDeck.slides.forEach((slide, index) => {
+    fragment.append(createSlideElement(slide, index));
+  });
+
+  stageElement.innerHTML = "";
+  stageElement.append(fragment);
+
+  return normalizedDeck;
+}
```

### src/markdown-adapter.js
```diff
diff --git a/src/markdown-adapter.js b/src/markdown-adapter.js
new file mode 100644
index 0000000..89a432e
--- /dev/null
+++ b/src/markdown-adapter.js
@@ -0,0 +1,321 @@
+import { normalizeDeckModel } from "./deck-model.js";
+
+function normalizeMarkdown(markdownText) {
+  return String(markdownText || "").replace(/\r\n?/g, "\n");
+}
+
+function splitSections(markdownText) {
+  const lines = normalizeMarkdown(markdownText).split("\n");
+  const sections = [[]];
+
+  lines.forEach((line) => {
+    if (/^\s*---\s*$/.test(line)) {
+      sections.push([]);
+      return;
+    }
+
+    sections[sections.length - 1].push(line);
+  });
+
+  return sections.map((group) => group.join("\n").trim());
+}
+
+function parseDeckHeader(sectionText, fallbackMeta = {}) {
+  const lines = sectionText.split("\n").map((line) => line.trim());
+  const titleLine = lines.find((line) => /^#\s+/.test(line));
+  const kickerLine = lines.find((line) => /^>\s*kicker\s*:/i.test(line));
+
+  const title = titleLine ? titleLine.replace(/^#\s+/, "").trim() : fallbackMeta.title;
+  const kicker = kickerLine ? kickerLine.replace(/^>\s*kicker\s*:/i, "").trim() : fallbackMeta.kicker;
+
+  return {
+    title: title || "提示词、Skills 与 AI Workflow：我的实践分享",
+    kicker: kicker || "Prompt Sharing Draft",
+  };
+}
+
+function parseListBlock(lines, startIndex) {
+  const firstLine = lines[startIndex];
+  const isOrdered = /^\s*\d+\.\s+/.test(firstLine);
+  const matcher = isOrdered ? /^\s*\d+\.\s+(.*)$/ : /^\s*[-*]\s+(.*)$/;
+  const items = [];
+
+  let index = startIndex;
+  while (index < lines.length) {
+    const current = lines[index];
+    const matched = current.match(matcher);
+
+    if (!matched) {
+      break;
+    }
+
+    items.push(matched[1].trim());
+    index += 1;
+  }
+
+  return {
+    nextIndex: index,
+    block: {
+      type: "list",
+      ordered: isOrdered,
+      items,
+      className: isOrdered ? "action-list reveal" : "reveal",
+    },
+  };
+}
+
+function parseParagraphBlock(lines, startIndex) {
+  const paragraphs = [];
+  let index = startIndex;
+
+  while (index < lines.length) {
+    const current = lines[index];
+    const trimmed = current.trim();
+
+    if (!trimmed) {
+      break;
+    }
+
+    if (/^```html\s*$/i.test(trimmed) || /^###\s+/.test(trimmed) || /^\s*[-*]\s+/.test(current) || /^\s*\d+\.\s+/.test(current)) {
+      break;
+    }
+
+    paragraphs.push(trimmed);
+    index += 1;
+  }
+
+  return {
+    nextIndex: index,
+    block: {
+      type: "paragraph",
+      text: paragraphs.join(" "),
+      className: "lead reveal",
+    },
+  };
+}
+
+function parseHtmlBlock(lines, startIndex) {
+  let index = startIndex + 1;
+  const htmlLines = [];
+
+  while (index < lines.length) {
+    const current = lines[index];
+    if (/^```\s*$/.test(current.trim())) {
+      return {
+        nextIndex: index + 1,
+        block: {
+          type: "html",
+          html: htmlLines.join("\n").trim(),
+        },
+      };
+    }
+
+    htmlLines.push(current);
+    index += 1;
+  }
+
+  throw new Error("HTML 代码块缺少结束标记 ```。");
+}
+
+function parseSlideBlocks(bodyText) {
+  const lines = bodyText.split("\n");
+  const blocks = [];
+
+  let index = 0;
+  while (index < lines.length) {
+    const current = lines[index];
+    const trimmed = current.trim();
+
+    if (!trimmed) {
+      index += 1;
+      continue;
+    }
+
+    if (/^```html\s*$/i.test(trimmed)) {
+      const { nextIndex, block } = parseHtmlBlock(lines, index);
+      if (block.html) {
+        blocks.push(block);
+      }
+      index = nextIndex;
+      continue;
+    }
+
+    if (/^###\s+/.test(trimmed)) {
+      blocks.push({
+        type: "heading",
+        text: trimmed.replace(/^###\s+/, "").trim(),
+        className: "reveal",
+      });
+      index += 1;
+      continue;
+    }
+
+    if (/^\s*[-*]\s+/.test(current) || /^\s*\d+\.\s+/.test(current)) {
+      const { nextIndex, block } = parseListBlock(lines, index);
+      if (block.items.length) {
+        blocks.push(block);
+      }
+      index = nextIndex;
+      continue;
+    }
+
+    const { nextIndex, block } = parseParagraphBlock(lines, index);
+    if (block.text) {
+      blocks.push(block);
+    }
+    index = nextIndex;
+  }
+
+  return blocks;
+}
+
+function parseSlideSection(sectionText, index) {
+  const lines = sectionText.split("\n");
+  let title = `第 ${index + 1} 页`;
+  let tag = `${String(index + 1).padStart(2, "0")} 页面`;
+  let note = "";
+  let cursor = 0;
+
+  while (cursor < lines.length && !lines[cursor].trim()) {
+    cursor += 1;
+  }
+
+  if (cursor < lines.length && /^##\s+/.test(lines[cursor].trim())) {
+    title = lines[cursor].trim().replace(/^##\s+/, "").trim() || title;
+    cursor += 1;
+  }
+
+  while (cursor < lines.length) {
+    const line = lines[cursor].trim();
+    if (!line) {
+      cursor += 1;
+      continue;
+    }
+
+    if (/^>\s*tag\s*:/i.test(line)) {
+      tag = line.replace(/^>\s*tag\s*:/i, "").trim() || tag;
+      cursor += 1;
+      continue;
+    }
+
+    if (/^>\s*note\s*:/i.test(line)) {
+      note = line.replace(/^>\s*note\s*:/i, "").trim();
+      cursor += 1;
+      continue;
+    }
+
+    break;
+  }
+
+  const bodyText = lines.slice(cursor).join("\n");
+  const blocks = parseSlideBlocks(bodyText);
+
+  return {
+    id: `slide-${index + 1}`,
+    title,
+    tag,
+    note,
+    blocks,
+  };
+}
+
+function blockToMarkdown(block) {
+  if (block.type === "heading") {
+    return `### ${block.text}`;
+  }
+
+  if (block.type === "list") {
+    if (block.ordered) {
+      return block.items.map((item, index) => `${index + 1}. ${item}`).join("\n");
+    }
+
+    return block.items.map((item) => `- ${item}`).join("\n");
+  }
+
+  if (block.type === "html") {
+    return ["```html", block.html, "```"].join("\n");
+  }
+
+  return block.text;
+}
+
+function slideToMarkdown(slide) {
+  const lines = [`## ${slide.title}`];
+
+  if (slide.tag) {
+    lines.push(`> tag: ${slide.tag}`);
+  }
+
+  if (slide.note) {
+    lines.push(`> note: ${slide.note}`);
+  }
+
+  lines.push("");
+
+  const blocks = Array.isArray(slide.blocks) ? slide.blocks : [];
+  if (!blocks.length) {
+    lines.push("（空白页）");
+    return lines.join("\n");
+  }
+
+  blocks.forEach((block, index) => {
+    const markdown = blockToMarkdown(block);
+    if (markdown) {
+      lines.push(markdown);
+    }
+
+    if (index < blocks.length - 1) {
+      lines.push("");
+    }
+  });
+
+  return lines.join("\n");
+}
+
+export function deckToMarkdown(deckModel) {
+  const normalized = normalizeDeckModel(deckModel);
+  const sections = [];
+
+  sections.push([`# ${normalized.meta.title}`, `> kicker: ${normalized.meta.kicker}`].join("\n"));
+
+  normalized.slides.forEach((slide) => {
+    sections.push(slideToMarkdown(slide));
+  });
+
+  return `${sections.join("\n\n---\n\n")}\n`;
+}
+
+export function markdownToDeck(markdownText, fallbackMeta = {}) {
+  const sections = splitSections(markdownText);
+
+  if (!sections.length) {
+    throw new Error("Markdown 内容为空，无法导入。");
+  }
+
+  const [headerSection, ...slideSections] = sections;
+  let parsedHeaderSection = headerSection;
+  let cleanedSlides = slideSections.filter((section) => section.trim());
+
+  if (!cleanedSlides.length) {
+    const firstSlideIndex = headerSection.search(/^##\s+/m);
+    if (firstSlideIndex < 0) {
+      throw new Error("未找到任何页面，请使用 --- 分隔每一页，或至少包含一个 ## 页面标题。");
+    }
+
+    parsedHeaderSection = headerSection.slice(0, firstSlideIndex).trim();
+    const firstSlideSection = headerSection.slice(firstSlideIndex).trim();
+    cleanedSlides = firstSlideSection ? [firstSlideSection] : [];
+  }
+
+  if (!cleanedSlides.length) {
+    throw new Error("未找到任何可解析页面，请检查 Markdown 结构。");
+  }
+
+  const meta = parseDeckHeader(parsedHeaderSection, fallbackMeta);
+  const slides = cleanedSlides.map((section, index) => parseSlideSection(section, index));
+
+  return normalizeDeckModel({
+    meta,
+    slides,
+  });
+}
```

### .agentdocs/index.md
```diff
diff --git a/.agentdocs/index.md b/.agentdocs/index.md
index aa84c32..0cd3451 100644
--- a/.agentdocs/index.md
+++ b/.agentdocs/index.md
@@ -1,6 +1,7 @@
 # Agent Docs 索引
 
 ## 当前变更文档
+`workflow/20260320151241-support-markdown-edit-import-export.md` - 落地 D2：Deck JSON 中台 + Markdown 编辑/导入/导出能力
 `workflow/20260313171210-refine-slide3-title.md` - 用发散收敛方式重写第 03 页标题并完成内容概括
 `workflow/20260313154834-align-content-with-user-copy.md` - 将 8 页文案按用户原始口吻与叙事顺序重新对齐
 `workflow/20260313152742-rewrite-prompt-sharing-content.md` - 按“提示词/skills/自动化”思路重写整套 PPT 标题与内容
@@ -8,6 +9,9 @@
 `workflow/20260313143542-add-poem-title-animation.md` - 接入 poem-text-animator，为每页标题增加逐字动画
 
 ## 读取场景
+- 需要在当前版本中直接编辑 Markdown，并实时重建 PPT 页面时。
+- 需要进行 Markdown 文件导入/导出，并与演讲备注、目录联动验证时。
+- 需要理解 Deck JSON 作为渲染真源的模块边界（`deck-model` 与 `markdown-adapter`）时。
 - 需要快速迭代某一页标题文案，并在多个候选表达中收敛到最优版本时。
 - 需要将“被改写过于抽象的 PPT 文案”重新拉回用户原话风格时。
 - 需要快速查看“同一套布局下如何替换成个人分享叙事”的内容改写示例时。
@@ -17,6 +21,10 @@
 - 需要了解标题动画如何接入、如何调整节奏与预设样式时。
 
 ## 关键记忆
+- 项目已从“静态 DOM 直读”升级为“Deck JSON 模型驱动渲染”，主入口仍是 `src/main.js`。
+- Markdown 工作流已内置：支持编辑器弹层、文件导入、文件导出、`M` 快捷键打开编辑器。
+- Markdown 语法约定：`---` 分页、`##` 页面标题、`> tag:`/`> note:` 元信息，复杂结构可用 HTML 代码块保底。
+- 本地恢复策略：Deck 模型会持久化到 `localStorage(ai-ppt.deck-model.v1)`。
 - 标题文案优化可采用“先发散多个候选，再收敛落地最佳标题”的策略，避免一次性定稿偏题。
 - 文案方向有冲突时，优先贴近用户原始表达与叙事意图，再做版式适配压缩。
 - 页面布局与样式保持稳定时，可通过替换 `index.html` 文案快速切换分享主题。
```

### AGENTS.md
```diff
diff --git a/AGENTS.md b/AGENTS.md
index 5e2987e..1c9e5df 100644
--- a/AGENTS.md
+++ b/AGENTS.md
@@ -31,3 +31,10 @@
 ### 2026-03-13 17:12 标题文案收敛认知
 - 对单页标题优化时，优先体现“结构关系”（先拆解、再协同）而非泛泛描述。
 - 第 03 页标题已调整为更能概括本页四类思维模式与 Prompt 池组织方式的表达。
+
+### 2026-03-20 15:12 Markdown 编辑与适配层认知
+- 已引入 `Deck JSON` 作为运行时真源：页面渲染不再直接依赖静态 `article.slide`，统一由数据模型重建 DOM。
+- 已新增 `src/deck-model.js`：负责从初始 DOM 提取数据、规范化结构、基于模型重渲染页面。
+- 已新增 `src/markdown-adapter.js`：负责 Markdown 与 Deck JSON 的双向转换，支持 `---` 分页、`##` 页面标题、`> tag:` 与 `> note:` 元信息。
+- 已新增编辑工作流：顶部按钮支持“编辑 Markdown / 导入 Markdown / 导出 Markdown”，并提供 `M` 快捷键打开编辑器。
+- 本地状态策略调整：Deck 模型会写入 `localStorage(ai-ppt.deck-model.v1)`，刷新后可恢复最近一次编辑内容。
```

## 测试用例
### TC-001 编辑器应用 Markdown
- 类型：功能测试
- 优先级：高
- 关联模块：`src/main.js`、`src/markdown-adapter.js`
- 前置条件：启动静态服务并打开页面
- 操作步骤：
1. 点击“编辑 Markdown”或按 `M`
2. 在内容中新增一页（使用 `---` + `##`）
3. 点击“应用并渲染”
- 预期结果：
- 页面数量增加，目录和进度条同步更新
- 新增页可正常翻页与动画显示
- 演讲备注可按 `> note:` 正常显示
- 是否通过：待验证

### TC-002 导入 Markdown 文件
- 类型：功能测试
- 优先级：高
- 关联模块：`src/main.js`
- 前置条件：本地准备一个 `.md` 文件
- 操作步骤：
1. 点击“导入 Markdown”
2. 选择本地 `.md` 文件
- 预期结果：
- 幻灯片被导入内容重建
- 目录、状态栏、备注正常工作
- 导入失败时显示错误提示，不导致页面崩溃
- 是否通过：待验证

### TC-003 导出 Markdown 文件
- 类型：功能测试
- 优先级：中
- 关联模块：`src/main.js`、`src/markdown-adapter.js`
- 前置条件：页面已存在多页内容
- 操作步骤：
1. 点击“导出 Markdown”
2. 打开下载文件并检查结构
- 预期结果：
- 生成文件名 `ai-ppt-时间戳.md`
- 内容包含 deck 标题、`---` 分页、`##` 页面标题、`> tag:`/`> note:` 元信息
- 是否通过：待验证

### TC-004 刷新恢复最近编辑
- 类型：功能测试
- 优先级：中
- 关联模块：`src/main.js`
- 前置条件：已通过编辑器或导入修改内容
- 操作步骤：
1. 刷新浏览器页面
- 预期结果：
- 自动恢复最近一次 Deck（`localStorage`）
- 翻页、备注、目录仍可使用
- 是否通过：待验证

## 验证记录
- 已执行语法校验：
  - `node --input-type=module --check < src/main.js`
  - `node --input-type=module --check < src/deck-model.js`
  - `node --input-type=module --check < src/markdown-adapter.js`
- 结果：全部通过。
- 说明：未在本次会话内启动浏览器进行端到端手工点击验证，以上功能用例状态标记为“待验证”。
