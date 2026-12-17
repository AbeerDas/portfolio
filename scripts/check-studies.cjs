// Check every standalone entry point, including the files used by the Gaze cover.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {window: {editions, portfolioData}} = require('./study-data.cjs');
const dir = path.resolve(__dirname, '../public/studies');
const out = path.resolve(__dirname, '../build/portfolio');
const read = (base, name) => fs.readFileSync(path.join(base, name), 'utf8');
const packet = read(out, 'portfolio.html');
const scripts = Array.from(packet.matchAll(/<script>([\s\S]*?)<\/script>/g), match => match[1]);
assert.equal(scripts.length, editions.length + 6);
for (const script of scripts) new vm.Script(script);
assert.doesNotMatch(packet, /<script\s+src=|<link\s+rel="stylesheet"/i);
const fonts = [...packet.matchAll(/url\(data:font\/woff2;base64,([^)]+)\)/g)];
assert.equal(fonts.length, 4);
for (const font of fonts) {
  assert.equal(Buffer.from(font[1], 'base64').toString('ascii', 0, 4), 'wOF2');
}
const marker = 'window.bundledMedia=';
const assets = JSON.parse(scripts[0].split(marker)[1].slice(0,-1));
const gallery = fs.readdirSync(path.resolve(dir, '../images/gallery')).filter(f => /\.(jpe?g|webp|png)$/i.test(f));
assert.deepEqual(Array.from(portfolioData.photos, p => path.basename(p.src)).sort(), gallery.sort());
for (const name of ['media/engraving.png', ...portfolioData.photos.map(p=>p.src), ...portfolioData.chapters.map(c=>c.image)]) {
  assert.ok(assets[name], 'Missing asset ' + name);
}
for (const [name, uri] of Object.entries(assets)) {
  assert.ok(uri.startsWith('data:image/'), name);
  assert.ok(Buffer.from(uri.split(',')[1], 'base64').equals(fs.readFileSync(path.resolve(dir, name))), name);
}
const concepts = read(dir, 'concepts.html');
assert.ok(concepts.includes('data-review') && concepts.includes('src="compare.js"'));
assert.ok(read(out, 'concepts.html') === read(out, editions[0].url), 'Concept viewer must open on the first design');
for (const entry of editions) {
  const {id, title, url} = entry;
  assert.ok(concepts.includes('src="scenes/' + id + '.js"'), 'Missing concept ' + id);
  const source = read(dir, url);
  assert.ok(source.includes('src="scenes/' + id + '.js"'));
  for (const [, local] of source.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (!local.startsWith('https:')) assert.ok(fs.existsSync(path.resolve(dir, local)), local);
  }
  const expected = packet.replace('data-study="designs"', 'data-study="' + id + '"')
    .replace('<title>Abeer Das · Motion studies</title>', '<title>Abeer Das · ' + title + '</title>');
  assert.ok(read(out, url) === expected, 'Unexpected content in ' + url);
  assert.ok(packet.includes('window.studyArt.' + id + ' ='), 'Missing scene ' + id);
}
console.log('Checked the chooser and %d portfolios with %d embedded images, including the engraving and %d gallery photos.',
  editions.length, Object.keys(assets).length, gallery.length);
