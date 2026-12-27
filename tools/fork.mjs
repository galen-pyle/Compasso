// Take a single immutable snapshot of the tracked studio, never the parent
// checkout. No release or git push is performed by this script.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {verify,hash} from './verify.mjs';
import {mkdirSync,readFileSync,writeFileSync,existsSync,renameSync,mkdtempSync,rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join,resolve} from 'node:path';
import {Script} from 'node:vm';
import {page,studio} from './edition.mjs';

const here = fileURLToPath(new URL('../',import.meta.url));
const [source,sha,mode]=process.argv.slice(2);
assert(source&&/^[0-9a-f]{40}$/.test(sha)&&(!mode||mode==='--check'),
 'Usage: node tools/fork.mjs /path/to/Code-Fitness-App <full-commit> [--check]');
const repo=resolve(source);
const git=(args,input)=>execFileSync('git',['-C',repo,...args],{input,maxBuffer:80*1024*1024});
assert.equal(git(['rev-parse','--verify',sha+'^{commit}']).toString().trim(),sha);
const files=new Map();
for(const row of git(['ls-tree','-rz',sha+':public/dance']).toString().split('\0')){
 const match=/^100(?:644|755) blob ([0-9a-f]{40})\t([A-Za-z0-9._/-]+)$/.exec(row);
 if(match&&!match[2].includes('..'))files.set(match[2],match[1]);
}
const entry=git(['show',sha+':public/dance/studio.js']).toString();
const cues=[...files.keys()].filter(name=>/^cues\/[\w-]+\.(wav|mp3)$/.test(name)&&entry.includes(name));
assert(cues.length>=600,'Review cue packaging');
const allowed=[
 'holds.html','holds.js',
 'dance-recognition.js','freestyle-references.js','dance-phrases.js',
 'dance-play.css','dance-calls.js','dance-score.js','dance-observer.js','dance-play.js',
 'studio.js','studio.html','studio.css','fitness.css','flow.js','mix.js','session.js','cast.js',
 'stage.js','THREE-LICENSE.txt','rhythm-drill.js','foundation.js','jam.css','jam.js','jam-camera.js','jam-tracker.js','jam-game.js',
 'jam-feedback.js','jam-study.js','motion-catalog.js',...(files.has('capture.js')?['capture.js']:[]),'library.js','library.css',
 ...['adam','bella','g','kyra'].map(id=>'dancers/'+id+'.webp'),
 ...['vision','pose','loader','wasm'].map(id=>'model/'+id+'.bin'),
 ...Array.from({length:8},(_,i)=>'fonts/'+(i+1)+'.ttf'),
 ...['basic.m4a','pulse.m4a','5.mp3','6.mp3','7.mp3'].map(id=>'music/'+id),...cues
];
const objects=allowed.map(name=>{assert(files.has(name),'Missing '+name);return files.get(name)});
const blobs=git(['cat-file','--batch'],objects.join('\n')+'\n');
let pos=0;
const output=new Map();
for(const [i,name] of allowed.entries()){
 const line=blobs.indexOf(10,pos);
 const [object,type,len]=blobs.toString('ascii',pos,line).split(' ');
 assert.equal(object,objects[i]);assert.equal(type,'blob');assert(+len>0);
 const data=blobs.subarray(line+1,line+1+Number(len));
 pos=line+2+Number(len);
 if(name==='studio.html')output.set('index.html',Buffer.from(page(data.toString())));
 else if(name==='studio.js')output.set(name,Buffer.from(studio(data.toString())));
 else if(name==='studio.css')output.set(name,Buffer.from(data.toString().replace('.v5{','.v1{').replace('.v6{','.v2{')));
 else output.set(name,data);
}
assert.equal(pos,blobs.length);
for(const name of ['compasso.svg','manifest.webmanifest','robots.txt'])output.set(name,readFileSync(join(here,'branding',name)));
for(const name of ['guide.html','guide.js','guide.css'])output.set(name,readFileSync(join(here,'guide',name)));
output.set('fitness.css',Buffer.concat([output.get('fitness.css'),readFileSync(join(here,'guide','navigation.css'))]));
const site=join(here,'public'),meta=join(here,'release.json');
const manifest={sourceCommit:sha,files:{}};
for(const [name,b] of output){
 if(name.endsWith('.js'))new Script(b.toString(),{filename:name});
 manifest.files[name]=hash(b);
}
const metadata=JSON.stringify(manifest,null,2)+'\n';
if(existsSync(site))verify();
const matches=existsSync(site)&&readFileSync(meta,'utf8')===metadata;
if(mode==='--check'){
 assert(matches,'Release drift, rebuild the snapshot');
}else if(!matches){
 const temp=mkdtempSync(join(here,'.work-'));
 const next=join(temp,'public');
 for(const [name,data] of output){
   const dest=join(next,name);
   mkdirSync(dirname(dest),{recursive:true});
   writeFileSync(dest,data);
 }
 writeFileSync(join(temp,'release.json'),metadata);
 if(existsSync(site))renameSync(site,join(temp,'previous'));
 renameSync(next,site);renameSync(join(temp,'release.json'),meta);
 verify();
 // Only discard the temporary copy created after verifying the previous release.
 rmSync(temp,{recursive:true});
}
console.log(sha+' → '+output.size+' files, '+cues.length+' local cues');
