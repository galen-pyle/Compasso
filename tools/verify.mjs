// Runs locally and during a standalone Vercel build. No upstream repo needed.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync,lstatSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=fileURLToPath(new URL('../',import.meta.url));
export const hash=data=>createHash('sha256').update(data).digest('hex');
export function verify(root=here){
 const config=JSON.parse(readFileSync(join(root,'vercel.json')));
 assert.equal(config.outputDirectory,'public');
 const site=join(root,config.outputDirectory);
 const {sourceCommit,files}=JSON.parse(readFileSync(join(root,'release.json')));
 assert.match(sourceCommit,/^[a-f0-9]{40}$/);
 assert(lstatSync(site).isDirectory());
 const paths=[];
 for(const name of readdirSync(site,{recursive:true})){
   const info=lstatSync(join(site,name));
   if(info.isDirectory())continue;
   assert(info.isFile()&&Object.hasOwn(files,name),'Unexpected public file: '+name);
   assert(!/(^|\/)\.|\.sqlite|\.json$|^api\/|^covers\/|^video\.|\.map$|\.(webm|mov|mp4)$/i.test(name),name);
   assert.equal(hash(readFileSync(join(site,name))),files[name],'Edited public file: '+name);
   paths.push(name);
 }
 assert.deepEqual(paths.sort(),Object.keys(files).sort(),'Release contents differ from the manifest');
 assert.deepEqual(paths.filter(x=>x.startsWith('music/')),['5.mp3','6.mp3','7.mp3','basic.m4a','pulse.m4a'].map(f=>'music/'+f));
 for(const path of ['index.html','studio.js','stage.js','compasso.svg','manifest.webmanifest'])assert(files[path],path);
 if(readFileSync(join(site,'index.html'),'utf8').includes('id="studyGuide"'))
   for(const path of ['guide.html','guide.js','guide.css'])assert(files[path],path);
 return {sourceCommit,count:paths.length};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const {sourceCommit,count}=verify();
 console.log('Verified '+count+' Compasso files from '+sourceCommit);
}
