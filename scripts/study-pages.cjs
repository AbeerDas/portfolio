const fs = require('fs');
const path = require('path');
const dir=path.resolve(__dirname,'../public/studies');
const {window}=require("./study-data.cjs");
function page(title, id, viewer=false) {
  const styles = ['base', id ? 'frame' : 'index'];
  const scripts = ['editions'];
  if (id) {
    const scenes = viewer ? window.editions : [{id}];
    scripts.push('content', 'details', ...scenes.map(e => 'scenes/' + e.id), 'frame');
  } else scripts.push('index');
  if (viewer) {
    styles.push('compare');
    scripts.push('compare');
  }
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="theme-color" content="#f6f5ef">
  <meta name="description" content="Abeer Das, product engineer. Selected work, design and photography between San Francisco and Toronto.">
  <title>Abeer Das · ${title}</title>
  <link rel="icon" href="../AbeerDas.png">
  ${styles.map(file => `<link rel="stylesheet" href="${file}.css">`).join('\n  ')}
  ${scripts.map(file => `<script defer src="${file}.js"></script>`).join('\n  ')}
</head>
<body data-study="${id||'index'}"${viewer?' data-review':''}>
  <noscript>Abeer Das · Product engineer. Enable JavaScript to play this portfolio or <a href="https://www.abeerkdas.com/">visit the current site</a>.</noscript>
</body>
</html>
`;
}
[...window.editions, {title:'Motion studies',url:'index.html'}].forEach(({url,title,id})=>fs.writeFileSync(path.join(dir,url),page(title,id)));
const first = window.editions[0];
fs.writeFileSync(path.join(dir, 'concepts.html'), page(first.title, first.id, true));
