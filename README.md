# 🎨 Softlight Figma → HTML/CSS Converter

> Point it at a Figma frame and get a static HTML page plus stylesheet that look like the design.

![Node.js](https://img.shields.io/badge/Node.js_18+-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Figma API](https://img.shields.io/badge/Figma_REST_API-F24E1E?style=flat-square&logo=figma&logoColor=white)
![Tests](https://img.shields.io/badge/tests-node%3Atest-informational?style=flat-square)

A small CLI that calls the **Figma REST API** for one node, maps it onto a framework-agnostic **UI model**, and generates **HTML + CSS** from that model. It pulls across positions and sizes, solid fills and gradients, strokes, corner radii, drop shadows and text styles (font, size, weight, line height, letter spacing, alignment).

## How it works

```mermaid
flowchart LR
    A[Figma file + node id] -->|GET /v1/files/:key/nodes| B[figmaClient]
    B --> C[nodeToModel<br/>Figma node → UINode tree]
    C --> D[modelToHtmlCss<br/>UINode tree → HTML + CSS]
    D --> E[output/index.html<br/>output/styles.css]
```

Keeping a separate **UI model** between the two halves means the Figma parsing and the code generation are independent: the same model could drive a React or SwiftUI generator without touching the Figma side.

| Layer | File | Responsibility |
|---|---|---|
| API client | `src/api/figmaClient.js` | Authenticated call to the Figma REST API |
| Model | `src/model/uiModel.js` | `UINode` / style shape, node types (container, text, shape, image) |
| Parser | `src/converter/nodeToModel.js` | Figma colors, fills, strokes, effects and text → model |
| Generator | `src/converter/modelToHtmlCss.js` | Model → semantic class names, escaped HTML, CSS rules |
| CLI | `src/cli.js` | Runs the pipeline, writes `output/`, opens the result |

## Usage

```bash
npm install
export FIGMA_TOKEN=your_personal_access_token   # Figma → Settings → Personal access tokens

# FILE_KEY comes from the file URL: figma.com/design/<FILE_KEY>/...
# NODE_ID is the frame id, e.g. "1:2" (right-click a frame → Copy link)
npm run convert -- <FILE_KEY> <NODE_ID>
```

The CLI writes `output/index.html` and `output/styles.css`, then opens the page (set `NO_OPEN=1` to skip that). The `output/` folder in this repo is a real example: a mobile **Sign in** screen converted from Figma.

## Tests

```bash
npm test
```

They check color conversion and the full pipeline (Figma frame → HTML + CSS, text escaping, class naming) using Node's built-in test runner, with no Figma token needed.

## Roadmap

- Flexbox output from Figma auto-layout instead of absolute positioning
- Export image fills as assets
- React component output from the same UI model

---

Built by **[Puneet Anurag Pidaparthy](https://www.linkedin.com/in/puneetanurag/)**
