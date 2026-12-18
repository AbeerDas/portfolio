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
const {
  mountGaze,
  helpers,
} = require("../build/gaze-render/src/gaze/activate.js");

// A trackpad flick can generate dozens of wheel events. Its tail must not
// advance a second page, even if it outlasts the page animation.
const wheel = helpers.createWheelStep();
const flick = [3, 8, 18, 50, 80, 54, 36, 31, 23, 16, 9, 5, 3, 2, 1];
assert.deepEqual(
  flick.map((delta, i) => wheel(delta, i * 32)).filter(Boolean),
  [1],
);
assert.equal(wheel(40, 470), 1, "A fresh flick interrupts the previous tail");
assert.equal(wheel(-55, 520), -1, "Reversing direction responds immediately");
assert.equal(wheel(-500, 820), -1, "A large wheel step turns just one page");

const { photos } = require("../build/gaze-render/src/gaze/photos.js");
const {
  projects,
  jobs,
  earlyRoles,
  featuredRoles,
  links,
  bio,
  theoryCase,
} = require("../build/gaze-render/src/gaze/content.js");
const types = {
  ".woff2": "font/woff2",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".png": "image/png",
  ".svg": "image/svg+xml",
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
assert(markup.includes('href="#technical-writings"'));
assert(!markup.includes('href="#projects"'));
assert(markup.includes('href="#photos">Travels</a>'));
const [email, mailto] = links[0];
assert.equal(mailto, "mailto:" + email);
for (const section of ["quick-contact", "contact"]) {
  const contact = markup.split('id="' + section + '"')[1]?.split("</div>")[0];
  assert(contact?.includes('href="' + mailto + '"'));
  assert(contact?.includes(">" + email + "<"));
}
const replay = markup
  .split('data-view="sibyl-demo"')[1]
  ?.split("</article>")[0];
assert(replay && markup.includes('href="#sibyl-demo"'));
for (const control of [
  'data-replay-step="-1"',
  "data-play=",
  'data-replay-step="1"',
  "data-position=",
]) {
  assert(replay.includes(control), "Missing playback control " + control);
}
const claims = replay.match(/data-claim="/g) ?? [];
const runs = replay.split('data-run="').slice(1);
assert.equal(runs.length, claims.length);
assert(runs.length > 1);
for (const run of runs) {
  const participants = [...run.matchAll(/data-agents="([^"]+)"/g)].map(
    ([, names]) => names,
  );
  assert.equal(participants.at(-1), "Judy", "Each claim must reach the judge");
  for (const agent of participants.flatMap((pair) => pair.split(" "))) {
    assert(
      replay.includes('data-agent="' + agent + '"'),
      "Missing agent " + agent,
    );
  }
}
for (const item of [...projects, ...jobs]) {
  assert(markup.includes('href="#' + item.id + '"'));
}
for (const item of [...projects, ...featuredRoles]) {
  assert(markup.includes('data-view="' + item.id + '"'));
}
const paired = markup
  .split('data-view="early-roles"')[1]
  ?.split("</section>")[0];
for (const role of earlyRoles) {
  assert(
    paired?.includes('id="' + role.id + '"'),
    "Missing shared role " + role.id,
  );
}
assert.equal(
  (markup.match(/data-sequence="[^"]*" data-group="experience"/g) ?? []).length,
  featuredRoles.length + 1,
);
// Each full case needs every chapter illustrated, with no figure used twice.
function checkFigures(id) {
  const reader = "read-" + id;
  assert(
    markup.includes('data-view="' + reader + '"'),
    "Missing full case " + id,
  );
  const study = markup
    .split('data-view="' + reader + '"')[1]
    .split("</article>")[0];
  const chapters = (study.match(/data-chapter="/g) ?? []).length;
  const plates = [...study.matchAll(/src="(\/gaze\/figures\/[^"]+)"/g)].map(
    ([, file]) => file,
  );
  assert(chapters >= 5, reader + " is missing chapters");
  assert.equal(
    plates.length,
    chapters,
    reader + " needs a figure for each chapter",
  );
  assert.equal(new Set(plates).size, chapters, reader + " repeats a figure");
  return { study, chapters };
}
const theoryRole = markup
  .split('data-view="' + theoryCase.id + '"')[1]
  ?.split("</article>")[0];
assert(
  theoryRole?.includes('href="#read-' + theoryCase.id + '"'),
  "The Theory Ventures role should link to its case",
);
assert(
  !checkFigures(theoryCase.id).study.includes('class="g-print"'),
  "Overprinted case " + theoryCase.id,
);
for (const project of projects) {
  assert(
    markup.includes(
      renderToStaticMarkup(createElement("em", null, project.headline)),
    ),
  );
  const reader = "read-" + project.id;
  const { study, chapters } = checkFigures(project.id);
  assert(
    markup.split('href="#' + reader + '"').length >= 3,
    "Both the index and summary should link to " + reader,
  );
  const summary = markup
    .split('data-view="' + project.id + '"')[1]
    .split("</article>")[0];
  assert(
    ![summary, study].some((page) => page.includes('class="g-print"')),
    "Overprinted case " + project.id,
  );
  if (project.id === "spellbook") {
    assert.equal((study.match(/class="g-closeup"/g) ?? []).length, chapters);
    assert(markup.includes("data-frame="));
  }
}
for (const [i, photo] of photos.entries()) {
  assert(markup.includes('src="' + photo.src + '"'));
  assert(markup.includes('href="#photo-' + (i + 1) + '"'));
}
assert.equal(
  (markup.match(/<img [^>]*src="/g) ?? []).length,
  photos.length + 1 + (markup.match(/data-figure="/g) ?? []).length,
  "Every photo and case figure must be embedded",
);
const targets = new Set(
  [...markup.matchAll(/ (?:id|data-view)="([^"]+)"/g)].map((match) => match[1]),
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
assert(html.includes('alt="A finely engraved eye'));
const features = Object.entries(helpers)
  .map(([name, fn]) => name + ":" + fn.toString())
  .join(",");
const snapshot = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Abeer Das · AI engineering and product</title>
<meta name="description" content="${bio}">
<meta name="theme-color" content="#ffffff">
<!-- ${readFileSync("public/gaze/OFL.txt", "utf8")} -->
<style>${css}</style>
</head>
<body>${html}
<script>(${mountGaze.toString()})(document.getElementById("gaze"),{${features}})</script>
</body>
</html>`;
writeFileSync(join(out, "gaze.html"), snapshot);
console.log(
  "Gaze · " +
    projects.length +
    " technical writings · " +
    jobs.length +
    " roles · " +
    photos.length +
    " photos · " +
    (Buffer.byteLength(snapshot) / 1024 ** 2).toFixed(2) +
    " MiB",
);
