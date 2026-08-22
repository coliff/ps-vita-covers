const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const coversDir = path.join(root, "covers");
const outFile = path.join(root, "index.html");

const IMAGE_EXT = new Set([".webp", ".png", ".jpg", ".jpeg", ".gif"]);

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function listImages() {
  return fs
    .readdirSync(coversDir)
    .filter((name) => IMAGE_EXT.has(path.extname(name).toLowerCase()))
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
}

function buildHtml(images) {
  const items = images
    .map((filename) => {
      const id = path.basename(filename, path.extname(filename));
      const src = `covers/${filename}`;
      const label = escapeHtml(id);
      return `      <figure>
        <img src="${src}" alt="${label}" loading="lazy" fetchpriority="low" width="143" height="182">
        <figcaption>${label}</figcaption>
      </figure>`;
    })
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="PS Vita box art covers used by Vita Forever, an unofficial PS Vita games database for iPhone and iPad.">
  <meta name="apple-itunes-app" content="app-id=6770002395">
  <meta name="color-scheme" content="dark">
  <link rel="canonical" href="https://coliff.github.io/ps-vita-covers/">
  <title>PS Vita Covers</title>
  <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2280%22>⚡</text></svg>">
  <meta name="format-detection" content="telephone=no" />
  <meta name="last-modified" content="2026-08-08" />
  <style>
    * { box-sizing: border-box; }
    body {
      color-scheme: dark;
      margin: 0;
      font-family: system-ui, sans-serif;
      background: #111;
      color: #eee;
    }
    header {
      padding: 1rem 1.5rem;
      border-bottom: 1px solid #333;
    }
    h1 { margin: 0 0 0.25rem; font-size: 1.25rem; }
    p { margin: 0; color: #aaa; font-size: 0.9rem; }
    .gallery {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      gap: 1rem;
      padding: 1rem;
    }
    figure {
      margin: 0;
      text-align: center;
    }
    img {
      display: block;
      width: 100%;
      height: auto;
      border-radius: 4px;
      background: #222;
    }
    figcaption {
      margin-top: 0.35rem;
      font-size: 0.75rem;
      color: #aaa;
      text-transform: uppercase;
      word-break: break-all;
    }
    footer {
      padding: 1rem 1.5rem;
      border-top: 1px solid #333;
      text-align: center;
      opacity: 0.8;
    }
  </style>
</head>
<body>
  <header>
    <h1>PS Vita Covers</h1>
    <p>${images.length} cover${images.length === 1 ? "" : "s"}</p>
  </header>
  <main class="gallery">
${items}
  </main>
  <footer>
    <small>
      <a href="https://github.com/coliff/ps-vita-covers" target="_blank" rel="noopener">View on GitHub</a> |
      <a href="https://apps.apple.com/us/app/vita-forever/id6770002395" target="_blank" rel="noopener">Vita Forever iOS App</a>
    </small>
  </footer>
</body>
</html>
`;
}

const images = listImages();
fs.writeFileSync(outFile, buildHtml(images), "utf8");
console.log(`Wrote ${outFile} (${images.length} images)`);
