// Build portable HTML pages for review. No HTTP requests and no local media paths at runtime.
const fs=require('node:fs');
const path=require('node:path');
const dir=path.resolve(__dirname,'../public/studies');
const out=path.resolve(__dirname,'../build/portfolio');
fs.mkdirSync(out,{recursive:true});
const read=name=>fs.readFileSync(path.resolve(dir,name),'utf8');
const uri=name=>{
  const mime={'.woff2':'font/woff2','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp'}[path.extname(name)];
  if(!mime)throw Error(name);
  return 'data:'+mime+';base64,'+fs.readFileSync(path.resolve(dir,name)).toString('base64');
};
const {window}=require("./study-data.cjs");
const {photos,chapters}=window.portfolioData;
const basic=[...new Set([...photos.map(a=>a.src),...chapters.map(a=>a.image),'media/workflow.png','media/wireframes.png','media/orchestration.jpg'])];
const embed=names=>Object.fromEntries(names.map(name=>[name,uri(name)]));
const images=embed(basic);
const eye=uri('media/engraving.png');
function css(file){return '<style>'+read(file).replace(/url\(([^)]+)\)/g,(_,src)=>'url('+uri(src)+')')+'</style>'}
const js=source=>'<script>'+source.replace(/<\/script/gi,'<\\/script')+'</script>';
const subset=process.argv.slice(2);
const data={...images,'media/engraving.png':eye};
const main=js('window.reviewMode=true;window.bundledMedia='+JSON.stringify(data)+';window.studyArt={};');
const cssFiles=['base.css','frame.css','compare.css'].map(css).join('\n');
const catalog=window.editions.map(({id})=> {
  const source=read('scenes/'+id+'.js');
  if(!/window\.drawStudy\s*=/.test(source))throw Error('No renderer '+id);
  return js(source.replace(/window\.drawStudy\s*=/,'window.studyArt.'+id+' ='));
}).join('\n');
const scripts=['editions.js','content.js','details.js','frame.js'].map(f=>js(read(f))).join('\n')+'\n'+catalog+'\n'+js(read('compare.js'));
for(const e of [...window.editions,{id:'designs',title:'Motion studies',url:'portfolio.html'}]){
  if(subset.length&&!subset.includes(e.id))continue;
  const source=`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#151514">
<!-- ${read("media/OFL.txt")} -->
<title>Abeer Das · ${e.title}</title>
${cssFiles}
</head>
<body data-study="${e.id}">
<noscript>Enable JavaScript to view Abeer Das’s motion portfolio.</noscript>
${main}
${scripts}
</body></html>`;
  fs.writeFileSync(path.join(out,e.url),source);
  console.log(e.url,(Buffer.byteLength(source)/1024**2).toFixed(2),'MiB');
}
