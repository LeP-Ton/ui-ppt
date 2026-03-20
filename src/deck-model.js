const DEFAULT_DECK_TITLE = "提示词、Skills 与 AI Workflow：我的实践分享";
const DEFAULT_DECK_KICKER = "Prompt Sharing Draft";

function normalizeText(text, fallback = "") {
  const value = typeof text === "string" ? text.trim() : "";
  return value || fallback;
}

function normalizeClassName(className) {
  return typeof className === "string" ? className.trim() : "";
}

function toArray(input) {
  return Array.isArray(input) ? input : [];
}

function normalizeBlock(block) {
  if (!block || typeof block !== "object") {
    return {
      type: "paragraph",
      text: "",
      className: "lead reveal",
    };
  }

  const type = normalizeText(block.type, "paragraph");

  if (type === "paragraph") {
    return {
      type,
      text: normalizeText(block.text),
      className: normalizeClassName(block.className) || "lead reveal",
    };
  }

  if (type === "heading") {
    return {
      type,
      text: normalizeText(block.text),
      className: normalizeClassName(block.className) || "reveal",
    };
  }

  if (type === "list") {
    const items = toArray(block.items)
      .map((item) => normalizeText(item))
      .filter(Boolean);

    return {
      type,
      ordered: Boolean(block.ordered),
      items,
      className: normalizeClassName(block.className) || "reveal",
    };
  }

  if (type === "html") {
    return {
      type,
      html: typeof block.html === "string" ? block.html.trim() : "",
    };
  }

  return {
    type: "paragraph",
    text: normalizeText(block.text),
    className: "lead reveal",
  };
}

function normalizeSlide(rawSlide, index) {
  const title = normalizeText(rawSlide?.title, `第 ${index + 1} 页`);
  const note = normalizeText(rawSlide?.note);
  const tag = normalizeText(rawSlide?.tag, `${String(index + 1).padStart(2, "0")} 页面`);
  const id = normalizeText(rawSlide?.id, `slide-${index + 1}`);

  const blocks = toArray(rawSlide?.blocks).map(normalizeBlock).filter((block) => {
    if (block.type === "paragraph" || block.type === "heading") {
      return Boolean(block.text);
    }

    if (block.type === "list") {
      return block.items.length > 0;
    }

    if (block.type === "html") {
      return Boolean(block.html);
    }

    return false;
  });

  return {
    id,
    title,
    note,
    tag,
    blocks: blocks.length
      ? blocks
      : [
          {
            type: "paragraph",
            text: "",
            className: "lead reveal",
          },
        ],
  };
}

export function normalizeDeckModel(deckModel) {
  const meta = {
    title: normalizeText(deckModel?.meta?.title, DEFAULT_DECK_TITLE),
    kicker: normalizeText(deckModel?.meta?.kicker, DEFAULT_DECK_KICKER),
  };

  const slides = toArray(deckModel?.slides).map(normalizeSlide).filter(Boolean);

  return {
    meta,
    slides,
  };
}

function elementToBlock(element) {
  const tagName = element.tagName.toLowerCase();

  if (tagName === "p") {
    return {
      type: "paragraph",
      text: normalizeText(element.textContent),
      className: normalizeClassName(element.className) || "lead reveal",
    };
  }

  if (tagName === "h3" || tagName === "h4") {
    return {
      type: "heading",
      text: normalizeText(element.textContent),
      className: normalizeClassName(element.className) || "reveal",
    };
  }

  if (tagName === "ul" || tagName === "ol") {
    const items = Array.from(element.querySelectorAll(":scope > li"))
      .map((item) => normalizeText(item.textContent))
      .filter(Boolean);

    return {
      type: "list",
      ordered: tagName === "ol",
      items,
      className: normalizeClassName(element.className) || "reveal",
    };
  }

  return {
    type: "html",
    html: element.outerHTML.trim(),
  };
}

function slideNodeToModel(slideNode, index) {
  const clone = slideNode.cloneNode(true);
  const tagNode = clone.querySelector(".slide-tag");
  const titleNode = clone.querySelector(".slide-title");

  const tag = normalizeText(tagNode?.textContent, `${String(index + 1).padStart(2, "0")} 页面`);
  const title = normalizeText(titleNode?.textContent, `第 ${index + 1} 页`);
  const note = normalizeText(clone.dataset.note);

  tagNode?.remove();
  titleNode?.remove();

  const blocks = [];
  Array.from(clone.childNodes).forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = normalizeText(node.textContent);
      if (text) {
        blocks.push({
          type: "paragraph",
          text,
          className: "lead reveal",
        });
      }
      return;
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      const block = elementToBlock(node);
      if (block) {
        blocks.push(block);
      }
    }
  });

  return normalizeSlide(
    {
      id: slideNode.id || `slide-${index + 1}`,
      title,
      note,
      tag,
      blocks,
    },
    index,
  );
}

export function extractDeckModelFromDom(rootDocument = document) {
  const stage = rootDocument.querySelector("#slidesStage");
  if (!stage) {
    throw new Error("未找到 #slidesStage，无法初始化 Deck 数据。");
  }

  const slides = Array.from(stage.querySelectorAll(".slide")).map((slideNode, index) => slideNodeToModel(slideNode, index));

  const meta = {
    title: normalizeText(rootDocument.querySelector(".deck-meta h1")?.textContent, DEFAULT_DECK_TITLE),
    kicker: normalizeText(rootDocument.querySelector(".deck-kicker")?.textContent, DEFAULT_DECK_KICKER),
  };

  return normalizeDeckModel({ meta, slides });
}

function createElementFromHtml(html) {
  const template = document.createElement("template");
  template.innerHTML = html;

  const nodes = Array.from(template.content.childNodes).filter((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      return Boolean(node.textContent?.trim());
    }
    return true;
  });

  return nodes.map((node) => node.cloneNode(true));
}

function createBlockNodes(block) {
  if (block.type === "paragraph") {
    const paragraph = document.createElement("p");
    paragraph.className = block.className || "lead reveal";
    paragraph.textContent = block.text;
    return [paragraph];
  }

  if (block.type === "heading") {
    const heading = document.createElement("h3");
    heading.className = block.className || "reveal";
    heading.textContent = block.text;
    return [heading];
  }

  if (block.type === "list") {
    const list = document.createElement(block.ordered ? "ol" : "ul");
    list.className = block.className || (block.ordered ? "action-list reveal" : "reveal");

    block.items.forEach((item) => {
      const listItem = document.createElement("li");
      listItem.textContent = item;
      list.append(listItem);
    });

    return [list];
  }

  if (block.type === "html") {
    return createElementFromHtml(block.html);
  }

  return [];
}

function createSlideElement(slide, index) {
  const article = document.createElement("article");
  article.className = "slide";
  article.dataset.title = slide.title;
  article.dataset.note = slide.note;
  article.dataset.slideId = slide.id || `slide-${index + 1}`;

  const tag = document.createElement("p");
  tag.className = "slide-tag reveal";
  tag.textContent = slide.tag;

  const title = document.createElement("h2");
  title.className = "slide-title";
  title.textContent = slide.title;

  article.append(tag, title);

  slide.blocks.forEach((block) => {
    const nodes = createBlockNodes(block);
    nodes.forEach((node) => article.append(node));
  });

  return article;
}

export function renderDeckModel(deckModel, options) {
  const normalizedDeck = normalizeDeckModel(deckModel);
  const { stageElement, deckKickerElement, deckTitleElement } = options;

  if (!stageElement) {
    throw new Error("缺少 stageElement，无法渲染 Deck。");
  }

  if (deckKickerElement) {
    deckKickerElement.textContent = normalizedDeck.meta.kicker;
  }

  if (deckTitleElement) {
    deckTitleElement.textContent = normalizedDeck.meta.title;
  }

  const fragment = document.createDocumentFragment();
  normalizedDeck.slides.forEach((slide, index) => {
    fragment.append(createSlideElement(slide, index));
  });

  stageElement.innerHTML = "";
  stageElement.append(fragment);

  return normalizedDeck;
}
