// Evaluate the shared browser data without requiring ESM from CommonJS on older Node versions.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = { window: {}, matchMedia: () => ({matches: true}) };
for (const name of ['editions.js', 'content.js']) {
  const filename = path.resolve(__dirname, '../public/studies', name);
  vm.runInNewContext(fs.readFileSync(filename, 'utf8'), context, {filename});
}
module.exports = {window: context.window};
