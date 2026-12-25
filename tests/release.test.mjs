import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,mkdirSync,writeFileSync,rmSync,copyFileSync} from 'node:fs';
import {verify} from '../tools/verify.mjs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {preview} from '../tools/preview.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),site=join(root,'public');
const {files,sourceCommit}=JSON.parse(readFileSync(join(root,'release.json')));
const page=readFileSync(join(site,'index.html'),'utf8');
const js=readFileSync(join(site,'studio.js'),'utf8');
test('Release contains only the audited files from a pinned source',()=>{
  assert.deepEqual(verify(),{sourceCommit,count:Object.keys(files).length});
});
test('Studio has independent storage, complete assets and no dependency on its host',()=>{
  assert.match(js,/compasso:local:/);
  assert.doesNotMatch(page+js,/code-fitness|Code Fitness|\/api\/auth|window\.frameElement|player-bridge\.js|music\/[1234]\.mp3/i);
  for(const [,file] of page.matchAll(/(?:src|href)="((?:[\w-]+\/)*[\w.-]+\.(?:js|m4a|css|svg|webmanifest))"/g))assert(files[file],file);
  for(const [,file] of js.matchAll(/['"]((?:cues|model|music)\/[\w.-]+)['"]/g))assert(files[file],file);
});
test('App root permits local analysis and blocks other sites, framing, microphones and private files',async t=>{
  const server=preview();t.after(()=>server.close());
  await new Promise(resolve=>server.once('listening',resolve));
  const url='http://127.0.0.1:'+server.address().port;
  const res=await fetch(url);
  assert.equal(res.status,200);
  assert.match(res.headers.get('permissions-policy'),/camera=\(self\), microphone=\(\)/);
  const csp=res.headers.get('content-security-policy');
  for(const policy of ["frame-ancestors 'none'","frame-src 'none'","connect-src 'self' blob:","'wasm-unsafe-eval'"])assert(csp.includes(policy));
  assert.equal(await res.text(),page);
  for(const path of ['/dance','/api/auth/session','/studio.html','/release.json','/.env','/video.html','/tools/fork.mjs','/music/1.mp3']){
    assert.equal((await fetch(url+path,{method:'HEAD'})).status,404,path);
  }
});
test('A build with missing, modified or stray files fails before release',t=>{
 const dir=mkdtempSync(join(tmpdir(),'compasso-check-'));
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 for(const name of ['vercel.json','release.json'])copyFileSync(join(root,name),join(dir,name));
 const out=join(dir,'public');
 mkdirSync(out);
 assert.throws(()=>verify(dir),/Release contents differ/);
 writeFileSync(join(out,'index.html'),'changed');
 assert.throws(()=>verify(dir),/Edited public file/);
 writeFileSync(join(out,'index.html'),page);
 writeFileSync(join(out,'extra.html'),'extra');
 assert.throws(()=>verify(dir),/Unexpected public file/);
});
