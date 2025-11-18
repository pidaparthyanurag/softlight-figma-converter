// src/converter/modelToHtmlCss.js

const { UI_TYPE } = require("../model/uiModel");

/**
 * Turn a node name into a safe CSS class name
 */
function sanitizeClassName(name) {
  if (!name || typeof name !== "string") return "node";
  const cleaned = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return cleaned || "node";
}

/**
 * Escape HTML in text nodes
 */
function escapeHtml(text) {
  if (text == null) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Convert our style object into CSS declarations
 */
function styleToCssLines(style) {
  const lines = [];

  // layout
  if (style.position) lines.push(`  position: ${style.position};`);
  if (style.left != null) lines.push(`  left: ${style.left}px;`);
  if (style.top != null) lines.push(`  top: ${style.top}px;`);
  if (style.width != null) lines.push(`  width: ${style.width}px;`);
  if (style.height != null) lines.push(`  height: ${style.height}px;`);

  // background
  if (style.backgroundColor)
    lines.push(`  background-color: ${style.backgroundColor};`);
  if (style.backgroundGradient)
    lines.push(`  background-image: ${style.backgroundGradient};`);

  // border
  if (style.borderColor && style.borderWidth != null) {
    lines.push(
      `  border: ${style.borderWidth}px solid ${style.borderColor};`
    );
  }
  if (style.borderRadius != null)
    lines.push(`  border-radius: ${style.borderRadius}px;`);

  // shadow
  if (style.boxShadow) lines.push(`  box-shadow: ${style.boxShadow};`);

  // text
  if (style.color) lines.push(`  color: ${style.color};`);
  if (style.fontSize != null) lines.push(`  font-size: ${style.fontSize}px;`);
  if (style.fontWeight != null)
    lines.push(`  font-weight: ${style.fontWeight};`);
  if (style.fontFamily)
    lines.push(
      `  font-family: "${style.fontFamily}", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;`
    );
  if (style.lineHeight != null)
    lines.push(`  line-height: ${style.lineHeight}px;`);
  if (style.letterSpacing != null)
    lines.push(`  letter-spacing: ${style.letterSpacing}px;`);
  if (style.textAlign) lines.push(`  text-align: ${style.textAlign};`);

  return lines.join("\n");
}

/**
 * Recursive: build HTML for a UINode and collect its CSS rule
 */
function buildHtmlAndCollectCss(node, cssRules, counter) {
  const base = sanitizeClassName(node.name);
  counter.value += 1;
  const className = `${base}-${counter.value}`;

  const cssBody = styleToCssLines(node.styles || {});
  if (cssBody.trim().length > 0) {
    cssRules.push(`.${className} {\n${cssBody}\n}`);
  }

  const childrenHtml = (node.children || [])
    .map((child) => buildHtmlAndCollectCss(child, cssRules, counter))
    .join("\n");

  if (node.type === UI_TYPE.TEXT) {
    const text = escapeHtml(node.textContent || "");
    return `<div class="${className}">${text}</div>`;
  }

  return `<div class="${className}">
${childrenHtml}
</div>`;
}

/**
 * Main: root UINode -> full HTML + CSS
 */
function generateHtmlAndCss(rootNode) {
  const cssRules = [];
  const counter = { value: 0 };

  // Hard-code page look so it matches the Figma phone view:
  // dark background rails, centered phone.
  const pageBg =
    (rootNode.styles &&
      (rootNode.styles.pageBackgroundColor ||
        rootNode.styles.backgroundColor)) ||
    "rgba(30,30,30,1)";

  const frameWidth =
    (rootNode.styles && rootNode.styles.width) || 393; // iPhone width
  const frameHeight =
    (rootNode.styles && rootNode.styles.height) || 852; // iPhone height

  // Base styles
  cssRules.push(`* {
  box-sizing: border-box;
}

html, body {
  height: 100%;
}

body {
  margin: 0;
  padding: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: ${pageBg};
}`);

  // Phone frame container – rounded, light background
  cssRules.push(`.root-frame {
  position: relative;
  width: ${frameWidth}px;
  height: ${frameHeight}px;
  overflow: hidden;
  border-radius: 32px;
  background-color: #f8f8fa;
}`);

  // Inner content: everything from the root node
  const innerHtml = buildHtmlAndCollectCss(rootNode, cssRules, counter);

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Softlight Figma Output</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <div class="root-frame">
${innerHtml}
  </div>
</body>
</html>`;

  const css = cssRules.join("\n\n");

  return { html, css };
}

module.exports = {
  generateHtmlAndCss,
};
