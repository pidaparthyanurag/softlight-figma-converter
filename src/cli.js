// src/cli.js

const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

const { getFigmaNode } = require("./api/figmaClient");
const {
  convertFigmaNodeWrapperToUINode,
} = require("./converter/nodeToModel");
const { generateHtmlAndCss } = require("./converter/modelToHtmlCss");

function openInBrowser(filePath) {
  if (process.env.NO_OPEN) return;
  const cmd =
    process.platform === "win32"
      ? `start "" "${filePath}"`
      : process.platform === "darwin"
      ? `open "${filePath}"`
      : `xdg-open "${filePath}"`;
  exec(cmd, (err) => {
    if (err) console.log("Open it manually:", filePath);
  });
}

async function main() {
  const fileKey = process.argv[2];
  const nodeId = process.argv[3];

  if (!fileKey || !nodeId) {
    console.error("Usage: node src/cli.js <FILE_KEY> <NODE_ID>");
    process.exit(1);
  }

  console.log("Using Figma fileKey:", fileKey);
  console.log("Using Figma nodeId:", nodeId);

  try {
    console.log("Fetching node from Figma...");
    const nodeWrapper = await getFigmaNode(fileKey, nodeId);

    console.log("Converting Figma node to internal UI model...");
    const rootUINode = convertFigmaNodeWrapperToUINode(nodeWrapper);

    console.log("Generating HTML and CSS from UI model...");
    const { html, css } = generateHtmlAndCss(rootUINode);

    const outputDir = path.join(__dirname, "..", "output");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const htmlPath = path.join(outputDir, "index.html");
    const cssPath = path.join(outputDir, "styles.css");

    fs.writeFileSync(htmlPath, html, "utf8");
    fs.writeFileSync(cssPath, css, "utf8");

    console.log("\n✅ Generation complete!");
    console.log("HTML:", htmlPath);
    console.log("CSS:", cssPath);

    console.log("\n📂 Opening HTML output in browser...");
    openInBrowser(htmlPath);
  } catch (err) {
    console.error("❌ Error during generation pipeline.");
    if (err.response && err.response.data) {
      console.error("Figma API error:", JSON.stringify(err.response.data, null, 2));
    } else {
      console.error(err);
    }
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}