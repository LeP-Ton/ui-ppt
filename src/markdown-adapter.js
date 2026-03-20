import { normalizeDeckModel } from "./deck-model.js";

function normalizeMarkdown(markdownText) {
  return String(markdownText || "").replace(/\r\n?/g, "\n");
}

function splitSections(markdownText) {
  const lines = normalizeMarkdown(markdownText).split("\n");
  const sections = [[]];

  lines.forEach((line) => {
    if (/^\s*---\s*$/.test(line)) {
      sections.push([]);
      return;
    }

    sections[sections.length - 1].push(line);
  });

  return sections.map((group) => group.join("\n").trim());
}

function parseDeckHeader(sectionText, fallbackMeta = {}) {
  const lines = sectionText.split("\n").map((line) => line.trim());
  const titleLine = lines.find((line) => /^#\s+/.test(line));
  const kickerLine = lines.find((line) => /^>\s*kicker\s*:/i.test(line));

  const title = titleLine ? titleLine.replace(/^#\s+/, "").trim() : fallbackMeta.title;
  const kicker = kickerLine ? kickerLine.replace(/^>\s*kicker\s*:/i, "").trim() : fallbackMeta.kicker;

  return {
    title: title || "提示词、Skills 与 AI Workflow：我的实践分享",
    kicker: kicker || "Prompt Sharing Draft",
  };
}

function parseListBlock(lines, startIndex) {
  const firstLine = lines[startIndex];
  const isOrdered = /^\s*\d+\.\s+/.test(firstLine);
  const matcher = isOrdered ? /^\s*\d+\.\s+(.*)$/ : /^\s*[-*]\s+(.*)$/;
  const items = [];

  let index = startIndex;
  while (index < lines.length) {
    const current = lines[index];
    const matched = current.match(matcher);

    if (!matched) {
      break;
    }

    items.push(matched[1].trim());
    index += 1;
  }

  return {
    nextIndex: index,
    block: {
      type: "list",
      ordered: isOrdered,
      items,
      className: isOrdered ? "action-list reveal" : "reveal",
    },
  };
}

function parseParagraphBlock(lines, startIndex) {
  const paragraphs = [];
  let index = startIndex;

  while (index < lines.length) {
    const current = lines[index];
    const trimmed = current.trim();

    if (!trimmed) {
      break;
    }

    if (/^```html\s*$/i.test(trimmed) || /^###\s+/.test(trimmed) || /^\s*[-*]\s+/.test(current) || /^\s*\d+\.\s+/.test(current)) {
      break;
    }

    paragraphs.push(trimmed);
    index += 1;
  }

  return {
    nextIndex: index,
    block: {
      type: "paragraph",
      text: paragraphs.join(" "),
      className: "lead reveal",
    },
  };
}

function parseHtmlBlock(lines, startIndex) {
  let index = startIndex + 1;
  const htmlLines = [];

  while (index < lines.length) {
    const current = lines[index];
    if (/^```\s*$/.test(current.trim())) {
      return {
        nextIndex: index + 1,
        block: {
          type: "html",
          html: htmlLines.join("\n").trim(),
        },
      };
    }

    htmlLines.push(current);
    index += 1;
  }

  throw new Error("HTML 代码块缺少结束标记 ```。");
}

function parseSlideBlocks(bodyText) {
  const lines = bodyText.split("\n");
  const blocks = [];

  let index = 0;
  while (index < lines.length) {
    const current = lines[index];
    const trimmed = current.trim();

    if (!trimmed) {
      index += 1;
      continue;
    }

    if (/^```html\s*$/i.test(trimmed)) {
      const { nextIndex, block } = parseHtmlBlock(lines, index);
      if (block.html) {
        blocks.push(block);
      }
      index = nextIndex;
      continue;
    }

    if (/^###\s+/.test(trimmed)) {
      blocks.push({
        type: "heading",
        text: trimmed.replace(/^###\s+/, "").trim(),
        className: "reveal",
      });
      index += 1;
      continue;
    }

    if (/^\s*[-*]\s+/.test(current) || /^\s*\d+\.\s+/.test(current)) {
      const { nextIndex, block } = parseListBlock(lines, index);
      if (block.items.length) {
        blocks.push(block);
      }
      index = nextIndex;
      continue;
    }

    const { nextIndex, block } = parseParagraphBlock(lines, index);
    if (block.text) {
      blocks.push(block);
    }
    index = nextIndex;
  }

  return blocks;
}

function parseSlideSection(sectionText, index) {
  const lines = sectionText.split("\n");
  let title = `第 ${index + 1} 页`;
  let tag = `${String(index + 1).padStart(2, "0")} 页面`;
  let note = "";
  let cursor = 0;

  while (cursor < lines.length && !lines[cursor].trim()) {
    cursor += 1;
  }

  if (cursor < lines.length && /^##\s+/.test(lines[cursor].trim())) {
    title = lines[cursor].trim().replace(/^##\s+/, "").trim() || title;
    cursor += 1;
  }

  while (cursor < lines.length) {
    const line = lines[cursor].trim();
    if (!line) {
      cursor += 1;
      continue;
    }

    if (/^>\s*tag\s*:/i.test(line)) {
      tag = line.replace(/^>\s*tag\s*:/i, "").trim() || tag;
      cursor += 1;
      continue;
    }

    if (/^>\s*note\s*:/i.test(line)) {
      note = line.replace(/^>\s*note\s*:/i, "").trim();
      cursor += 1;
      continue;
    }

    break;
  }

  const bodyText = lines.slice(cursor).join("\n");
  const blocks = parseSlideBlocks(bodyText);

  return {
    id: `slide-${index + 1}`,
    title,
    tag,
    note,
    blocks,
  };
}

function blockToMarkdown(block) {
  if (block.type === "heading") {
    return `### ${block.text}`;
  }

  if (block.type === "list") {
    if (block.ordered) {
      return block.items.map((item, index) => `${index + 1}. ${item}`).join("\n");
    }

    return block.items.map((item) => `- ${item}`).join("\n");
  }

  if (block.type === "html") {
    return ["```html", block.html, "```"].join("\n");
  }

  return block.text;
}

function slideToMarkdown(slide) {
  const lines = [`## ${slide.title}`];

  if (slide.tag) {
    lines.push(`> tag: ${slide.tag}`);
  }

  if (slide.note) {
    lines.push(`> note: ${slide.note}`);
  }

  lines.push("");

  const blocks = Array.isArray(slide.blocks) ? slide.blocks : [];
  if (!blocks.length) {
    lines.push("（空白页）");
    return lines.join("\n");
  }

  blocks.forEach((block, index) => {
    const markdown = blockToMarkdown(block);
    if (markdown) {
      lines.push(markdown);
    }

    if (index < blocks.length - 1) {
      lines.push("");
    }
  });

  return lines.join("\n");
}

export function deckToMarkdown(deckModel) {
  const normalized = normalizeDeckModel(deckModel);
  const sections = [];

  sections.push([`# ${normalized.meta.title}`, `> kicker: ${normalized.meta.kicker}`].join("\n"));

  normalized.slides.forEach((slide) => {
    sections.push(slideToMarkdown(slide));
  });

  return `${sections.join("\n\n---\n\n")}\n`;
}

export function markdownToDeck(markdownText, fallbackMeta = {}) {
  const sections = splitSections(markdownText);

  if (!sections.length) {
    throw new Error("Markdown 内容为空，无法导入。");
  }

  const [headerSection, ...slideSections] = sections;
  let parsedHeaderSection = headerSection;
  let cleanedSlides = slideSections.filter((section) => section.trim());

  if (!cleanedSlides.length) {
    const firstSlideIndex = headerSection.search(/^##\s+/m);
    if (firstSlideIndex < 0) {
      throw new Error("未找到任何页面，请使用 --- 分隔每一页，或至少包含一个 ## 页面标题。");
    }

    parsedHeaderSection = headerSection.slice(0, firstSlideIndex).trim();
    const firstSlideSection = headerSection.slice(firstSlideIndex).trim();
    cleanedSlides = firstSlideSection ? [firstSlideSection] : [];
  }

  if (!cleanedSlides.length) {
    throw new Error("未找到任何可解析页面，请检查 Markdown 结构。");
  }

  const meta = parseDeckHeader(parsedHeaderSection, fallbackMeta);
  const slides = cleanedSlides.map((section, index) => parseSlideSection(section, index));

  return normalizeDeckModel({
    meta,
    slides,
  });
}
