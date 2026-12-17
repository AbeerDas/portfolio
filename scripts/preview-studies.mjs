/** Local, dependency-free preview of the static portfolio studies. */
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const port = Number(process.env.PORT || 3197);
const mime = {'.css':'text/css', '.js':'text/javascript', '.html':'text/html', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.svg':'image/svg+xml', '.woff2':'font/woff2', '.ttf':'font/ttf', '.webp':'image/webp'};
const server=createServer(async(req,res)=>{
  try {
    const {pathname}=new URL(req.url,'http://127.0.0.1');
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405).end();return}
    if(['/', '/studies', '/studies/'].includes(pathname)){res.writeHead(302,{Location:'/studies/concepts.html'}).end();return}
    const name=resolve(root,'.'+decodeURIComponent(pathname));
    const type=mime[extname(name)];
    if(!name.startsWith(root)||!type||name.split(sep).some(part=>part.startsWith('.'))||!(await stat(name)).isFile()) throw Error('missing');
    res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    if(req.method==='HEAD'){res.end();return}
    createReadStream(name).on('error',()=>res.destroy()).pipe(res);
  } catch {res.writeHead(404).end('Page not found')}
});
server.on('error',e=>{console.error(e.message);process.exitCode=1});
server.listen(port,'127.0.0.1',()=>console.log('Portfolio previews at http://127.0.0.1:'+port+'/studies/concepts.html'));
