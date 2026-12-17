// A portable snapshot of exactly the same component and interaction code that Next serves.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { strict as assert } from "node:assert";
import { join, extname } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const require = createRequire(import.meta.url);
const out = "build/portfolio";
mkdirSync(out, { recursive: true });
writeFileSync(
  "build/gaze-render/package.json",
  JSON.stringify({ type: "commonjs" }),
);
const {
  default: Portfolio,
} = require("../build/gaze-render/src/gaze/Portfolio.js");
const { activateGaze } = require("../build/gaze-render/src/gaze/activate.js");
const { photos } = require("../build/gaze-render/src/gaze/photos.js");
const {
  projects,
  jobs,
  bio,
} = require("../build/gaze-render/src/gaze/content.js");
const types = {
  ".woff2": "font/woff2",
  ".jpg": "image/jpeg",
  ".png": "image/png",
};
function embed(path) {
  const type = types[extname(path)];
  assert(type, path);
  return (
    "data:" +
    type +
    ";base64," +
    readFileSync(join("public", path)).toString("base64")
  );
}
const markup = renderToStaticMarkup(createElement(Portfolio));
for (const item of [...projects, ...jobs]) {
  assert(markup.includes('href="#' + item.id + '"'));
  assert(markup.includes('data-entry="' + item.id + '"'));
}
for (const photo of photos) assert(markup.includes('src="' + photo.src + '"'));
const targets = new Set(
  [...markup.matchAll(/ (?:id|data-entry)="([^"]+)"/g)].map(
    (match) => match[1],
  ),
);
photos.forEach((_, index) => targets.add("photo-" + (index + 1)));
for (const [, target] of markup.matchAll(/ href="#([^"]+)"/g)) {
  assert(targets.has(target), "Unreachable portfolio link #" + target);
}
for (const [, target] of markup.matchAll(/ aria-controls="([^"]+)"/g)) {
  assert(targets.has(target), "Missing preview " + target);
}
const html = markup.replace(
  /src="(\/[^"]+)"/g,
  (_, file) => 'src="' + embed(file) + '"',
);
const css = readFileSync("src/gaze/gaze.css", "utf8").replace(
  /url\(["']?(\/[^"')]+)["']?\)/g,
  (_, file) => 'url("' + embed(file) + '")',
);
assert(!html.includes('src="/'));
assert(!css.includes('url("/'));
assert(html.includes('alt="A softly drawn eye'));
const snapshot = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Abeer Das · AI &amp; product engineering</title>
<meta name="description" content="${bio}">
<meta name="theme-color" content="#fdfcf9">
<!-- ${readFileSync("public/gaze/OFL.txt", "utf8")} -->
<style>${css}</style>
</head>
<body>${html}
<script>(${activateGaze.toString()})(document.getElementById("gaze"))</script>
</body>
</html>`;
writeFileSync(join(out, "gaze.html"), snapshot);
console.log(
  "Gaze · " +
    projects.length +
    " projects · " +
    jobs.length +
    " roles · " +
    photos.length +
    " photos · " +
    (Buffer.byteLength(snapshot) / 1024 ** 2).toFixed(2) +
    " MiB",
);
