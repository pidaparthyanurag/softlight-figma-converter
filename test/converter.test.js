const test = require("node:test");
const assert = require("node:assert");

const { convertFigmaNodeWrapperToUINode, figmaColorToRgba } = require("../src/converter/nodeToModel");
const { generateHtmlAndCss } = require("../src/converter/modelToHtmlCss");

const frame = {
  id: "1:2",
  name: "Sign In Screen",
  type: "FRAME",
  absoluteBoundingBox: { x: 0, y: 0, width: 393, height: 852 },
  fills: [{ type: "SOLID", color: { r: 1, g: 1, b: 1, a: 1 } }],
  children: [
    {
      id: "1:3",
      name: "Headline",
      type: "TEXT",
      characters: "Sign <in>",
      absoluteBoundingBox: { x: 24, y: 120, width: 200, height: 32 },
      style: { fontSize: 28, fontWeight: 700, fontFamily: "Inter" },
      fills: [{ type: "SOLID", color: { r: 0, g: 0, b: 0, a: 1 } }],
    },
  ],
};

// Shape returned by GET /v1/files/:key/nodes for one node id
const wrapper = { document: { id: "0:1", name: "Page 1", type: "CANVAS", children: [frame] } };

test("figmaColorToRgba converts 0-1 floats to rgba()", () => {
  assert.strictEqual(figmaColorToRgba({ r: 1, g: 0, b: 0, a: 1 }), "rgba(255, 0, 0, 1)");
});

test("converts a Figma frame into HTML and CSS", () => {
  const root = convertFigmaNodeWrapperToUINode(wrapper);
  const { html, css } = generateHtmlAndCss(root);

  assert.match(html, /<!DOCTYPE html>/);
  assert.match(html, /class="sign-in-screen-1"/);
  assert.match(html, /class="headline-2">Sign &lt;in&gt;</, "text is escaped");
  assert.match(css, /\.headline-2 \{/);
  assert.match(css, /font-size: 28px/);
});
