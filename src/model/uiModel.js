// src/model/uiModel.js

const UI_TYPE = {
  CONTAINER: "container",
  TEXT: "text",
  SHAPE: "shape",
  IMAGE: "image",
};

function createUIStyle() {
  return {
    // layout / position
    position: undefined,
    left: undefined,
    top: undefined,
    width: undefined,
    height: undefined,

    // background
    backgroundColor: undefined,
    backgroundGradient: undefined,

    // border
    borderColor: undefined,
    borderWidth: undefined,
    borderRadius: undefined,

    // shadow
    boxShadow: undefined,

    // text styles
    color: undefined,
    fontSize: undefined,
    fontWeight: undefined,
    fontFamily: undefined,
    lineHeight: undefined,
    letterSpacing: undefined,
    textAlign: undefined,

    // page background (outer doc)
    pageBackgroundColor: undefined,
  };
}

function createUINode({ id, name, type, styles, children, textContent }) {
  return {
    id,
    name,
    type,
    styles,
    children: children || [],
    textContent: textContent || null,
  };
}

module.exports = {
  UI_TYPE,
  createUIStyle,
  createUINode,
};
