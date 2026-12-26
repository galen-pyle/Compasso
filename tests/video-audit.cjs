// For permissioned files only. The input page has no remote routes.
// Generate the aggregate report in memory. Never write frames or pose data.
const {chromium}=require('playwright');
const {readFileSync,createReadStream}=require('node:fs');
const {resolve,dirname}=require('node:path');
const {createHash}=require('node:crypto');
const assert=require('node:assert/strict');

async function measure({start,end,fps}){
 const file=document.querySelector('input').files[0];
 const video=document.createElement('video'),canvas=document.createElement('canvas');
 const url=URL.createObjectURL(file);
 const wait=event=>new Promise((ok,fail)=>{
   const id=setTimeout(()=>fail(Error('Timed out decoding local video')),10000);
   video.onerror=()=>{clearTimeout(id);fail(Error('Video unavailable or unsupported codec'))};
   video['on'+event]=()=>{clearTimeout(id);ok()}
 });
 try{
   video.muted=true;video.playsInline=true;
   const ready=wait('loadeddata');video.src=url;await ready;
   if(!Number.isFinite(video.duration)||end>video.duration+.001)throw Error('Check clip boundaries');
   canvas.width=video.videoWidth;canvas.height=video.videoHeight;
   const g=canvas.getContext('2d'),frames=[];
   for(let i=0;i/fps<end-start-1e-6;i++){
     const t=i/fps,seek=wait('seeked');
     video.currentTime=start+t;await seek;
     g.drawImage(video,0,0);
     const result=model.detect(canvas);
     const pts=result.landmarks.map((p,k)=>[11,12,13,14,15,16,23,24,25,26,27,28,29,30,31,32].map(j=>{
       const w=result.worldLandmarks[k][j];
       return [p[j].x,p[j].y,p[j].visibility,w.x,w.y,w.z]
     }));
     frames.push({t,pts})
   }
   return {t:end-start,frames}
 }finally{video.removeAttribute('src');video.load();URL.revokeObjectURL(url)}
}
async function audit(manifest){
 const {evaluate,openEngine}=await import('./independent.mjs');
 const root=resolve(__dirname,'../public');
 const browser=await chromium.launch({args:['--mute-audio']});
 try{
   const page=await browser.newPage({serviceWorkers:'block'});
   await page.route('**/*',r=>{
     const u=new URL(r.request().url());
     if(u.origin!=='https://audit.localhost')return r.abort();
     if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:'<input type="file">'});
     if(/^\/model\/[\w.-]+$/.test(u.pathname))return r.fulfill({path:root+u.pathname});
     return r.abort()
   });
   await page.goto('https://audit.localhost/');
   const studio=readFileSync(root+'/studio.js','utf8');
   await page.addScriptTag({content:studio.slice(studio.indexOf('const compassoPose='),studio.indexOf('function trackPulse('))});
   await page.evaluate(async()=>{window.model=await compassoPose()});
   await page.context().setOffline(true);
   const samples=new Map(),clips=[],engine=openEngine(),used=new Set();
   for(const [index,spec] of JSON.parse(readFileSync(manifest,'utf8')).entries()){
     const {start,end,fps=18,lesson,lead,beats,challenge}=spec;
     assert([start,end,fps].every(Number.isFinite)&&start>=0&&end>start&&end-start<=45&&fps>=10&&fps<=30);
     const path=resolve(dirname(manifest),spec.file);
     const hash=createHash('sha256');
     for await(const chunk of createReadStream(path))hash.update(chunk);
     const id=hash.digest('hex')+'-'+start+'-'+end;
     assert.ok(!used.has(id),'Repeated recording and range');used.add(id);
     const video=spec.sourceId??'local-'+id.slice(0,64),file='take-'+(index+1);
     assert.ok(!engine.CompassoLibrary.takes.some(t=>new URL(t.url).searchParams.get('v')===video),'Reference footage');
     await page.setInputFiles('input',path);
     samples.set(file,await page.evaluate(measure,{start,end,fps}));
     clips.push({file,video,lesson,lead,beats,challenge})
   }
   return evaluate(engine,clips,k=>samples.get(k))
 }finally{await browser.close()}
}
if(require.main===module)audit(process.argv[2]).then(r=>console.log(JSON.stringify(r,null,2))).catch(e=>{console.error(e);process.exitCode=1});
