const axios = require("axios");

// 1. Read the Figma token from environment variables
const FIGMA_TOKEN = process.env.FIGMA_TOKEN;

// 2. If the token is missing, stop the program and show an error
if (!FIGMA_TOKEN) {
  console.error("Error: FIGMA_TOKEN environment variable is not set.");
  console.error("Please set FIGMA_TOKEN before running this script.");
  process.exit(1); // Exit the program with error code 1
}

/**
 * 3. Fetch a specific node from a Figma file using the REST API
 * @param {string} fileKey - The Figma file key (from the URL)
 * @param {string} nodeId - The node ID to fetch (e.g. '0:1')
 * @returns {Promise<object>} - The node wrapper object from Figma
 */
async function getFigmaNode(fileKey, nodeId) {
  // 4. Build the Figma API URL using the fileKey and nodeId
  const url = `https://api.figma.com/v1/files/${fileKey}/nodes?ids=${encodeURIComponent(
    nodeId
  )}`;

  // 5. Send an HTTP GET request to the Figma API with our token
  const response = await axios.get(url, {
    headers: {
      "X-Figma-Token": FIGMA_TOKEN, // Authentication header
    },
  });

  // 6. The API returns an object with a 'nodes' map. We return just the one we asked for.
  return response.data.nodes[nodeId];
}

/**
 * 7. Small helper to run this file directly from the command line:
 *    node src/api/figmaClient.js <FILE_KEY> "0:1"
 */
async function main() {
  // 8. Read arguments from the command line
  const fileKey = process.argv[2]; // First argument after the script name
  const nodeId = process.argv[3];  // Second argument

  // 9. If arguments are missing, show usage instructions
  if (!fileKey || !nodeId) {
    console.error("Usage: node src/api/figmaClient.js <FILE_KEY> <NODE_ID>");
    process.exit(1);
  }

  try {
    // 10. Call our function to get the node
    const node = await getFigmaNode(fileKey, nodeId);

    // 11. Print the result as nicely formatted JSON
    console.log(JSON.stringify(node, null, 2));
  } catch (err) {
    // 12. If Figma returns an error, show it clearly
    if (err.response && err.response.data) {
      console.error("Error from Figma API:", JSON.stringify(err.response.data, null, 2));
    } else {
      console.error("Request failed:", err.message);
    }
  }
}

// 13. This checks if this file is run directly via `node figmaClient.js`
if (require.main === module) {
  // 14. If yes, run the main() function
  main();
}

// 15. Export the function so other files (like cli.js) can use it later
module.exports = { getFigmaNode };
