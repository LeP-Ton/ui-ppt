import { ANIMATION_PRESETS, splitTextToSpans } from "./libs/poem-text-animator/index.js";
import { extractDeckModelFromDom, renderDeckModel } from "./deck-model.js";
import { deckToMarkdown, markdownToDeck } from "./markdown-adapter.js";

const outlineList = document.querySelector("#outlineList");
const statusText = document.querySelector("#statusText");
const progressBar = document.querySelector("#progressBar");
const notePanel = document.querySelector("#notePanel");
const noteContent = document.querySelector("#noteContent");
const slidesStage = document.querySelector("#slidesStage");
const deckKicker = document.querySelector(".deck-kicker");
const deckTitle = document.querySelector(".deck-meta h1");

const autoplayBtn = document.querySelector("#autoplayBtn");
const prevBtn = document.querySelector("#prevBtn");
const nextBtn = document.querySelector("#nextBtn");
const fullscreenBtn = document.querySelector("#fullscreenBtn");
const editorBtn = document.querySelector("#editorBtn");
const importBtn = document.querySelector("#importBtn");
const exportBtn = document.querySelector("#exportBtn");

const importInput = document.querySelector("#importInput");
const mdBackdrop = document.querySelector("#mdBackdrop");
const mdPanel = document.querySelector("#mdPanel");
const mdTextarea = document.querySelector("#mdTextarea");
const mdApplyBtn = document.querySelector("#mdApplyBtn");
const mdCloseBtn = document.querySelector("#mdCloseBtn");
const mdHint = document.querySelector("#mdHint");

const LOCAL_DECK_STORAGE_KEY = "ai-ppt.deck-model.v1";
const TITLE_CHAR_DELAY = 0.03;

let slideNodes = [];

const state = {
  currentIndex: 0,
  autoplay: false,
  autoplayMs: 8000,
  autoplayTimer: null,
  noteVisible: false,
  touchStartX: 0,
  deckModel: null,
  isEditorOpen: false,
};

function syncSlideNodes() {
  slideNodes = Array.from(slidesStage.querySelectorAll(".slide"));

  if (!slideNodes.length) {
    throw new Error("未找到任何幻灯片节点，请检查导入内容是否正确。");
  }
}

/**
 * 初始化标题动画所需的原始文本，避免重复拆字后文本丢失。
 */
function prepareSlideTitles() {
  slideNodes.forEach((slide) => {
    const titleNode = slide.querySelector(".slide-title");
    if (!titleNode) {
      return;
    }

    titleNode.dataset.rawText = titleNode.textContent?.trim() || "";
  });
}

function resolveTitlePreset(slideIndex) {
  return ANIMATION_PRESETS[slideIndex % ANIMATION_PRESETS.length] || "one";
}

/**
 * 每次切页时，重建当前页标题字符节点并重新触发动画。
 */
function runTitleAnimation(slide, slideIndex) {
  const titleNode = slide.querySelector(".slide-title");
  if (!titleNode) {
    return;
  }

  const rawText = titleNode.dataset.rawText || titleNode.textContent?.trim() || "";
  const preset = resolveTitlePreset(slideIndex);

  ANIMATION_PRESETS.forEach((presetClass) => {
    titleNode.classList.remove(presetClass);
  });

  titleNode.classList.add("animate", preset);
  splitTextToSpans(titleNode, rawText, TITLE_CHAR_DELAY);
}

/**
 * 给当前页的关键内容添加分段浮现动画，让节奏更清晰。
 */
function runRevealAnimation(slide) {
  const revealNodes = Array.from(slide.querySelectorAll(".reveal"));

  revealNodes.forEach((node) => {
    node.classList.remove("is-visible");
  });

  revealNodes.forEach((node, idx) => {
    window.setTimeout(() => {
      node.classList.add("is-visible");
    }, 70 * idx);
  });
}

/**
 * 根据 slide 元数据生成目录按钮，便于演讲时快速跳转。
 */
function buildOutline() {
  const fragment = document.createDocumentFragment();

  slideNodes.forEach((slide, index) => {
    const item = document.createElement("li");
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = slide.dataset.title || `第 ${index + 1} 页`;
    button.addEventListener("click", () => goTo(index));

    item.append(button);
    fragment.append(item);
  });

  outlineList.innerHTML = "";
  outlineList.append(fragment);
}

function updateOutlineCurrent() {
  const buttons = Array.from(outlineList.querySelectorAll("button"));

  buttons.forEach((button, index) => {
    button.classList.toggle("is-current", index === state.currentIndex);
  });
}

function updateStatus() {
  statusText.textContent = `${state.currentIndex + 1} / ${slideNodes.length}`;
  progressBar.style.width = `${((state.currentIndex + 1) / slideNodes.length) * 100}%`;
}

function updateNote() {
  const currentSlide = slideNodes[state.currentIndex];
  noteContent.textContent = currentSlide.dataset.note || "当前页面没有备注。";
}

function renderSlides() {
  slideNodes.forEach((slide, index) => {
    const isCurrent = index === state.currentIndex;

    slide.classList.toggle("is-active", isCurrent);
    slide.setAttribute("aria-hidden", isCurrent ? "false" : "true");
  });

  runTitleAnimation(slideNodes[state.currentIndex], state.currentIndex);
  runRevealAnimation(slideNodes[state.currentIndex]);
  updateOutlineCurrent();
  updateStatus();
  updateNote();
}

function goTo(nextIndex) {
  const clampedIndex = Math.max(0, Math.min(nextIndex, slideNodes.length - 1));

  if (clampedIndex === state.currentIndex) {
    return;
  }

  state.currentIndex = clampedIndex;
  renderSlides();
}

function next() {
  if (state.currentIndex >= slideNodes.length - 1) {
    goTo(0);
    return;
  }

  goTo(state.currentIndex + 1);
}

function prev() {
  if (state.currentIndex <= 0) {
    goTo(slideNodes.length - 1);
    return;
  }

  goTo(state.currentIndex - 1);
}

function stopAutoplay() {
  if (state.autoplayTimer) {
    window.clearInterval(state.autoplayTimer);
    state.autoplayTimer = null;
  }

  state.autoplay = false;
  autoplayBtn.textContent = "自动播放：关";
}

function startAutoplay() {
  if (state.autoplayTimer) {
    window.clearInterval(state.autoplayTimer);
  }

  state.autoplay = true;
  autoplayBtn.textContent = "自动播放：开";

  state.autoplayTimer = window.setInterval(() => {
    next();
  }, state.autoplayMs);
}

function toggleAutoplay() {
  if (state.autoplay) {
    stopAutoplay();
    return;
  }

  startAutoplay();
}

function toggleNotePanel() {
  state.noteVisible = !state.noteVisible;
  notePanel.classList.toggle("is-visible", state.noteVisible);
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
    return;
  }

  document.exitFullscreen?.();
}

function saveDeckToLocalStorage() {
  if (!state.deckModel) {
    return;
  }

  try {
    localStorage.setItem(LOCAL_DECK_STORAGE_KEY, JSON.stringify(state.deckModel));
  } catch (error) {
    console.warn("Deck 本地保存失败：", error);
  }
}

function loadDeckFromLocalStorage() {
  try {
    const raw = localStorage.getItem(LOCAL_DECK_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.slides) || !parsed.slides.length) {
      return null;
    }

    return parsed;
  } catch (error) {
    console.warn("Deck 本地读取失败，使用默认内容：", error);
    return null;
  }
}

function applyDeckModel(nextDeckModel, options = {}) {
  const { resetIndex = false } = options;

  // 所有渲染统一走 Deck JSON，避免视图状态与数据源分离。
  state.deckModel = renderDeckModel(nextDeckModel, {
    stageElement: slidesStage,
    deckKickerElement: deckKicker,
    deckTitleElement: deckTitle,
  });

  syncSlideNodes();
  prepareSlideTitles();
  buildOutline();

  if (resetIndex) {
    state.currentIndex = 0;
  } else {
    state.currentIndex = Math.min(state.currentIndex, slideNodes.length - 1);
  }

  renderSlides();
  saveDeckToLocalStorage();
}

function setMarkdownHint(message, type = "info") {
  mdHint.textContent = message;
  if (type === "info") {
    delete mdHint.dataset.type;
    return;
  }

  mdHint.dataset.type = type;
}

function openMarkdownEditor() {
  if (!state.deckModel) {
    return;
  }

  mdTextarea.value = deckToMarkdown(state.deckModel);
  setMarkdownHint("语法提示：用 --- 分隔页面，用 ## 定义页面标题。", "info");

  mdBackdrop.classList.add("is-visible");
  mdPanel.classList.add("is-visible");
  mdPanel.setAttribute("aria-hidden", "false");
  state.isEditorOpen = true;

  window.setTimeout(() => {
    mdTextarea.focus();
  }, 30);
}

function closeMarkdownEditor() {
  mdBackdrop.classList.remove("is-visible");
  mdPanel.classList.remove("is-visible");
  mdPanel.setAttribute("aria-hidden", "true");
  state.isEditorOpen = false;
}

function applyMarkdownContent(markdownText, sourceLabel = "编辑器") {
  const parsedDeck = markdownToDeck(markdownText, state.deckModel?.meta);
  applyDeckModel(parsedDeck, { resetIndex: true });
  setMarkdownHint(`已应用 ${sourceLabel} 内容，共 ${parsedDeck.slides.length} 页。`, "success");
}

function onApplyMarkdown() {
  try {
    applyMarkdownContent(mdTextarea.value, "编辑器");
    closeMarkdownEditor();
  } catch (error) {
    setMarkdownHint(`解析失败：${error.message}`, "error");
  }
}

async function onImportMarkdownFile(event) {
  const file = event.target.files?.[0];
  if (!file) {
    return;
  }

  try {
    const markdownText = await file.text();
    applyMarkdownContent(markdownText, `文件 ${file.name}`);
    closeMarkdownEditor();
  } catch (error) {
    openMarkdownEditor();
    setMarkdownHint(`导入失败：${error.message}`, "error");
  } finally {
    importInput.value = "";
  }
}

function onExportMarkdown() {
  if (!state.deckModel) {
    return;
  }

  const markdown = deckToMarkdown(state.deckModel);
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const now = new Date();
  const ts = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `ai-ppt-${ts}.md`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(url);
}

function bindEvents() {
  prevBtn.addEventListener("click", prev);
  nextBtn.addEventListener("click", next);
  autoplayBtn.addEventListener("click", toggleAutoplay);
  fullscreenBtn.addEventListener("click", toggleFullscreen);

  editorBtn.addEventListener("click", openMarkdownEditor);
  importBtn.addEventListener("click", () => {
    importInput.click();
  });
  exportBtn.addEventListener("click", onExportMarkdown);
  importInput.addEventListener("change", onImportMarkdownFile);

  mdApplyBtn.addEventListener("click", onApplyMarkdown);
  mdCloseBtn.addEventListener("click", closeMarkdownEditor);
  mdBackdrop.addEventListener("click", closeMarkdownEditor);

  document.addEventListener("keydown", (event) => {
    if (state.isEditorOpen && event.key === "Escape") {
      event.preventDefault();
      closeMarkdownEditor();
      return;
    }

    if (state.isEditorOpen) {
      return;
    }

    if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
      event.preventDefault();
      next();
      return;
    }

    if (event.key === "ArrowLeft" || event.key === "PageUp") {
      event.preventDefault();
      prev();
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      goTo(slideNodes.length - 1);
      return;
    }

    if (event.key.toLowerCase() === "p") {
      event.preventDefault();
      toggleAutoplay();
      return;
    }

    if (event.key.toLowerCase() === "n") {
      event.preventDefault();
      toggleNotePanel();
      return;
    }

    if (event.key.toLowerCase() === "m") {
      event.preventDefault();
      openMarkdownEditor();
      return;
    }

    if (event.key.toLowerCase() === "f") {
      event.preventDefault();
      toggleFullscreen();
    }
  });

  slidesStage.addEventListener("touchstart", (event) => {
    state.touchStartX = event.changedTouches[0]?.clientX ?? 0;
  });

  slidesStage.addEventListener("touchend", (event) => {
    const touchEndX = event.changedTouches[0]?.clientX ?? 0;
    const diff = touchEndX - state.touchStartX;

    if (Math.abs(diff) < 45) {
      return;
    }

    if (diff < 0) {
      next();
      return;
    }

    prev();
  });

  // 页面失焦后暂停自动播放，避免后台长时间空转。
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state.autoplay) {
      stopAutoplay();
    }
  });
}

function init() {
  const initialDeck = extractDeckModelFromDom(document);
  const storedDeck = loadDeckFromLocalStorage();

  applyDeckModel(storedDeck || initialDeck, { resetIndex: true });
  bindEvents();
}

init();
