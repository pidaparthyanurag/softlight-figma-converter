// src/converter/nodeToModel.js

const { UI_TYPE, createUIStyle, createUINode } = require("../model/uiModel");

/**
 * Convert Figma 0–1 color to CSS rgba()
 */
function figmaColorToRgba(color, opacityOverride) {
  if (!color) return undefined;

  const r = Math.round((color.r || 0) * 255);
  const g = Math.round((color.g || 0) * 255);
  const b = Math.round((color.b || 0) * 255);

  const a =
    opacityOverride !== undefined
      ? opacityOverride
      : color.a != null
      ? color.a
      : 1;

  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

/**
 * Map Figma fills to backgroundColor / backgroundGradient
 * (NON-TEXT nodes only)
 */
function applyFillsToStyle(style, fills) {
  if (!fills || fills.length === 0) return;

  const fill = fills[0];
  if (fill.visible === false) return;

  if (fill.type === "SOLID" && fill.color) {
    style.backgroundColor = figmaColorToRgba(
      fill.color,
      fill.opacity ?? fill.color.a
    );
  } else if (fill.type === "GRADIENT_LINEAR" && fill.gradientStops) {
    const stops = fill.gradientStops
      .map((stop) => {
        const color = figmaColorToRgba(stop.color, stop.color.a);
        const pos = Math.round((stop.position || 0) * 100);
        return `${color} ${pos}%`;
      })
      .join(", ");

    style.backgroundGradient = `linear-gradient(90deg, ${stops})`;
  }
}

/**
 * Map strokes to border styles
 */
function applyStrokesToStyle(style, strokes, strokeWeight) {
  if (!strokes || strokes.length === 0 || !strokeWeight) return;

  const stroke = strokes[0];
  if (stroke.type === "SOLID" && stroke.color) {
    style.borderColor = figmaColorToRgba(
      stroke.color,
      stroke.opacity ?? stroke.color.a
    );
    style.borderWidth = strokeWeight;
  }
}

/**
 * Map DROP_SHADOW to boxShadow
 */
function applyEffectsToStyle(style, effects) {
  if (!effects || effects.length === 0) return;

  const shadow = effects.find((e) => e.type === "DROP_SHADOW");
  if (!shadow) return;

  const offset = shadow.offset || { x: 0, y: 0 };
  const radius = shadow.radius || 0;
  const spread = shadow.spread || 0;
  const color = figmaColorToRgba(
    shadow.color,
    shadow.color ? shadow.color.a : 1
  );

  style.boxShadow = `${offset.x}px ${offset.y}px ${radius}px ${spread}px ${color}`;
}

/**
 * Map Figma text style + fills to CSS text styles
 */
function applyTextStyle(style, figmaTextStyle, fills) {
  if (!figmaTextStyle) return;

  if (figmaTextStyle.fontSize) style.fontSize = figmaTextStyle.fontSize;
  if (figmaTextStyle.fontWeight) style.fontWeight = figmaTextStyle.fontWeight;
  if (figmaTextStyle.lineHeightPx)
    style.lineHeight = figmaTextStyle.lineHeightPx;
  if (figmaTextStyle.letterSpacing)
    style.letterSpacing = figmaTextStyle.letterSpacing;
  if (figmaTextStyle.textAlignHorizontal) {
    style.textAlign = figmaTextStyle.textAlignHorizontal.toLowerCase();
  }
  if (figmaTextStyle.fontFamily) {
    style.fontFamily = figmaTextStyle.fontFamily;
  }

  if (fills && fills[0] && fills[0].color) {
    style.color = figmaColorToRgba(
      fills[0].color,
      fills[0].opacity ?? fills[0].color.a
    );
  }
}

/**
 * Decide internal node type
 */
function decideNodeType(figmaNode) {
  if (figmaNode.type === "TEXT") return UI_TYPE.TEXT;
  if (figmaNode.type === "RECTANGLE" || figmaNode.type === "ELLIPSE") {
    return UI_TYPE.SHAPE;
  }
  if (
    figmaNode.type === "FRAME" ||
    figmaNode.type === "GROUP" ||
    figmaNode.type === "COMPONENT" ||
    figmaNode.type === "COMPONENT_SET" ||
    figmaNode.type === "INSTANCE"
  ) {
    return UI_TYPE.CONTAINER;
  }
  return UI_TYPE.CONTAINER;
}

/**
 * Recursive: Figma node -> UINode
 */
function figmaNodeToUINode(figmaNode, rootBox) {
  const styles = createUIStyle();

  // Position & size relative to root frame
  const box = figmaNode.absoluteBoundingBox;
  if (box && rootBox) {
    styles.position = "absolute";
    styles.left = box.x - rootBox.x;
    styles.top = box.y - rootBox.y;
    styles.width = box.width;
    styles.height = box.height;
  }

  const nodeType = decideNodeType(figmaNode);
  let textContent = null;

  if (nodeType === UI_TYPE.TEXT) {
    // TEXT: use fills as text color only, no background rect
    textContent = figmaNode.characters || "";
    applyTextStyle(styles, figmaNode.style, figmaNode.fills);
  } else {
    // NON-TEXT: fills become background
    applyFillsToStyle(styles, figmaNode.fills);
  }

  applyStrokesToStyle(styles, figmaNode.strokes, figmaNode.strokeWeight);

  if (figmaNode.cornerRadius != null) {
    styles.borderRadius = figmaNode.cornerRadius;
  }

  applyEffectsToStyle(styles, figmaNode.effects);

  const children = (figmaNode.children || []).map((child) =>
    figmaNodeToUINode(child, rootBox)
  );

  return createUINode({
    id: figmaNode.id,
    name: figmaNode.name || "",
    type: nodeType,
    styles,
    children,
    textContent,
  });
}

/**
 * Entry: wrapper JSON -> root UINode
 *  - Use child frame (phone) as root if there is exactly one
 *  - Copy page background color for outer body
 */
function convertFigmaNodeWrapperToUINode(nodeWrapper) {
  const doc = nodeWrapper.document;
  let root = doc;

  if (doc.children && doc.children.length === 1 && doc.children[0].absoluteBoundingBox) {
    root = doc.children[0]; // the phone frame
  }

  const rootBox =
    root && root.absoluteBoundingBox
      ? root.absoluteBoundingBox
      : { x: 0, y: 0, width: 393, height: 852 };

  const uiRoot = figmaNodeToUINode(root, rootBox);

  // Ensure root wrapper is relative, not offset
  uiRoot.styles.position = "relative";
  uiRoot.styles.left = 0;
  uiRoot.styles.top = 0;

  if (doc.backgroundColor) {
    uiRoot.styles.pageBackgroundColor = figmaColorToRgba(doc.backgroundColor);
  }

  return uiRoot;
}

module.exports = {
  figmaNodeToUINode,
  convertFigmaNodeWrapperToUINode,
  figmaColorToRgba, // exported in case you want it later
};
