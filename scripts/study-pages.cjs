const fs = require('fs');
const path = require('path');
const dir=path.resolve(__dirname,'../public/studies');
const {window}=require("./study-data.cjs");
const page = (title,id)=>`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="theme-color" content="#f6f5ef">
  <meta name="description" content="Abeer Das, product engineer. Selected work, design and photography between San Francisco and Toronto.">
  <title>Abeer Das · ${title}</title>
  <link rel="icon" href="../AbeerDas.png">
  <link rel="stylesheet" href="base.css">
  <link rel="stylesheet" href="${id?'frame':'index'}.css">
  <script defer src="editions.js"></script>
  ${id?`<script defer src="content.js"></script>
  <script defer src="details.js"></script>
  <script defer src="scenes/${id}.js"></script>
  <script defer src="frame.js"></script>`:'<script defer src="index.js"></script>'}
</head>
<body data-study="${id||'index'}">
  <noscript>Abeer Das · Product engineer. Enable JavaScript to play this portfolio or <a href="https://www.abeerkdas.com/">visit the current site</a>.</noscript>
</body>
</html>
`;
[...window.editions, {title:'Motion studies',url:'index.html'}].forEach(({url,title,id})=>fs.writeFileSync(path.join(dir,url),page(title,id)));
