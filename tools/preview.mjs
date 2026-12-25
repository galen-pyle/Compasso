// Loopback preview with the same static policy and asset map as the release.
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {extname,resolve} from 'node:path';
const here=fileURLToPath(new URL('../',import.meta.url));
const config=JSON.parse(readFileSync(resolve(here,'vercel.json')));
const {files}=JSON.parse(readFileSync(resolve(here,'release.json')));
const types={'.css':'text/css','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.ttf':'font/ttf','.bin':'application/octet-stream','.webp':'image/webp','.mp3':'audio/mpeg',
 '.m4a':'audio/mp4','.wav':'audio/wav','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.txt':'text/plain'};
export function preview(port=0){
 const app=createServer((req,res)=>{
   for(const {key,value} of config.headers[0].headers)res.setHeader(key,value);
   const path=req.url.split('?')[0];
   const name=path==='/'?'index.html':path.slice(1);
   if(!['HEAD','GET'].includes(req.method)||!Object.hasOwn(files,name)){
     res.writeHead(404);res.end();return;
   }
   const file=readFileSync(resolve(here,config.outputDirectory,name));
   res.setHeader('Content-Type',types[extname(name)]||'application/octet-stream');
   res.setHeader('Cache-Control','no-store');
   res.setHeader('Accept-Ranges','bytes');
   const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
   const start=range?Number(range[1]):0;
   const end=Math.min(range?.[2]?Number(range[2]):file.length-1,file.length-1);
   if(start>end){
     res.writeHead(416,{'Content-Range':'bytes */'+file.length});res.end();return;
   }
   if(range)res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+file.length);
   res.setHeader('Content-Length',end-start+1);
   res.writeHead(range?206:200);res.end(req.method==='HEAD'?undefined:file.subarray(start,end+1));
 });
 return app.listen(port,'127.0.0.1');
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const app=preview(Number(process.argv[2]||4173));
 app.once('listening',()=>console.log('Compasso is open at http://127.0.0.1:'+app.address().port));
}
