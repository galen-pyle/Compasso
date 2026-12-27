// Exercise the public import UI. No original performer frames or camera required.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {join}=require('node:path');
(async()=>{
 const {fixture,threeCameraFixture,fourCameraFixture}=await import('../tools/mocap/multiview-fixture.mjs');
 const {readCatalog}=await import('../tools/mocap/multiview-paths.mjs');
 const {preview}=await import('../tools/preview.mjs');
 const server=process.env.COMPASSO_URL?null:preview();
 if(server)await new Promise(r=>server.once('listening',r));
 const base=process.env.COMPASSO_URL||'http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({args:['--mute-audio']});
 try{
   const p=await browser.newPage({viewport:{width:390,height:844}});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('request',r=>{
     if(!r.url().startsWith('http'))return;
     if(new URL(r.url()).origin!==base||!['GET','HEAD'].includes(r.method()))errors.push(r.url())
   });
   const load=async()=>{
     await p.goto(base+'/?library=lat');
     await p.waitForSelector('#dance3d[data-ready=true]');
     await p.click('#captureStudy > summary');
   };
   await load();
   const download=p.waitForEvent('download');
   await p.click('#captureTemplate');
   const template=JSON.parse(require('node:fs').readFileSync(await (await download).path(),'utf8'));
   assert.equal(template.figure,'lat');
   assert.equal(template.phase.length,7);
   assert.equal(template.views.length,2);
   assert.ok(template.phase.every(x=>x===null));
   await p.selectOption('#viewAngle','quad');
   assert.equal(await p.inputValue('#captureAngles'),'4');
   await p.selectOption('#viewAngle','hips');
   assert.equal(await p.inputValue('#captureAngles'),'4');
   await p.selectOption('#viewAngle','trio');
   assert.equal(await p.inputValue('#captureAngles'),'3');
   const third=p.waitForEvent('download');
   await p.click('#captureTemplate');
   const triple=JSON.parse(require('node:fs').readFileSync(await (await third).path(),'utf8'));
   assert.deepEqual(triple.views.map(view=>view.id),['front','side','diagonal']);
   assert(triple.views.every(view=>view.fixedChecks.length===3));
   await p.selectOption('#viewAngle','quad');
   const fourth=p.waitForEvent('download');
   await p.click('#captureTemplate');
   const quad=JSON.parse(require('node:fs').readFileSync(await (await fourth).path(),'utf8'));
   assert.deepEqual(quad.views.map(view=>view.id),['front','back','left','right']);
   assert(quad.views.every(view=>view.fixedChecks.length===3&&view.sync.length===2));
   assert.match(await p.innerText('#captureMessage'),/same performance/);
   await p.selectOption('#captureAngles','2');
   await p.selectOption('#viewAngle','trio');
   await p.selectOption('#viewAngle','quad');
   assert.equal(await p.inputValue('#captureAngles'),'2','Respect the measured setup');
   const catalog=readCatalog(),list=Object.entries(catalog.lessons);
   const json=(object,name)=>({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(object))});
   const importFiles=async items=>{
     await p.setInputFiles('#captureFiles',items);
     await p.waitForFunction(()=>document.getElementById('chooseCapture').textContent==='Open recordings');
     return p.innerText('#captureMessage');
   };
   const count=()=>p.evaluate(()=>Object.values(window.CompassoLibrary.lessons).filter(l=>l.multiview).length);
   const raw=list.map(([key,l])=>fixture(key,l.steps.length));
   const calibrated=await importFiles(raw.map(s=>json(s,s.figure+'.json')));
   assert.match(calibrated,/Synthetic preview/);
   assert.equal(await count(),22);
   for(const [key,l] of list){
     await p.selectOption('#sourceLesson',key);
     assert.match(await p.innerText('#motionCoverage'),/Synthetic preview/);
     assert.match(await p.innerText('#captureStatus'),/Synthetic preview/);
     await p.click('[data-study-view="hips"]');
     await p.waitForFunction(key=>window.lastDanceFrame.key===key,key);
     const sample=await p.evaluate(key=>({
       roles:window.CompassoLibrary.lessons[key].steps.every(row=>row[3]?.lead&&row[3]?.follow),
       tracked:window.lastDanceFrame.pair.map(a=>[a.swing?.capture?.twoView===undefined,
         a.feet.flat().every(Number.isFinite),Number.isFinite(a.swing?.capture?.sway)])
     }),key);
     assert.ok(sample.roles,key);
     assert.deepEqual(sample.tracked,[[true,true,true],[true,true,true]],key+' '+l.name);
   }
   const three=list.map(([key,l])=>threeCameraFixture(key,l.steps.length));
   assert.match(await importFiles(three.map(s=>json(s,s.figure+'.json'))),/Synthetic preview/);
   assert.equal(await count(),22);
   for(const [key] of list){
     await p.selectOption('#sourceLesson',key);
     await p.waitForSelector('#viewEvidence:visible');
     assert.match(await p.innerText('#viewEvidence'),/ankles [1-9]/);
     const summary=await p.evaluate(k=>window.CompassoLibrary.lessons[k].multiview.report,key);
     assert.equal(summary.cameras.length,3);
     for(const group of Object.values(summary.threeView))assert.equal(group.fixedChecked,summary.total);
   }
   const four=list.map(([key,l])=>fourCameraFixture(key,l.steps.length));
   assert.match(await importFiles(four.map(s=>json(s,s.figure+'.json'))),/Synthetic preview/);
   assert.equal(await count(),22);
   for(const [key] of list){
     await p.selectOption('#sourceLesson',key);
     const text=await p.innerText('#viewEvidence');
     assert.match(text,/Timing agrees across 4 cameras/);
     assert.match(text,/Front, back, left and right/);
     assert.doesNotMatch(text,/diagonal/);
     const summary=await p.evaluate(k=>window.CompassoLibrary.lessons[k].multiview.report,key);
     assert.equal(summary.timing.checked,4);
     for(const group of Object.values(summary.fourView))assert.equal(group.fixedChecked,summary.total);
   }
   const mistimed=fourCameraFixture('vir');
   for(const point of mistimed.views[3].sync)point[1]+=.4;
   assert.match(await importFiles([json(mistimed,'late.json')]),/timing mismatch.*Current motion kept/);
   assert.equal(await p.evaluate(()=>window.CompassoLibrary.lessons.vir.multiview.report.timing.checked),4);
   const ambiguous=fourCameraFixture('vir');
   for(const point of ambiguous.views[3].sync)point[1]+=.05;
   assert.match(await importFiles([json(ambiguous,'short.json')]),/Timing inconclusive/);
   assert.match(await p.innerText('#viewEvidence'),/Timing inconclusive/);
   const drift=threeCameraFixture('basic');
   drift.views[2].fixedChecks[1][1][0][0]+=25;
   assert.match(await importFiles([json(drift,'drift.json')]),/Camera moved/);
   assert.equal(await count(),22);
   const broken=fixture();
   broken.views[1].check[0][3]+=80;
   assert.match(await importFiles([json(broken,'broken.json')]),/independent reprojection check/);
   assert.equal(await count(),22);
   const copied=fixture();
   copied.views[1].rows=copied.views[0].rows;
   assert.match(await importFiles([json(copied,'copied.json')]),/duplicated view/);
   const out=fixture();
   out.views[0].sync[1][1]+=.5;
   assert.match(await importFiles([json(out,'sync.json')]),/Bad sync/);
   assert.equal(await count(),22);
   // Exercise the actual video route with no dancer, no camera and no audio.
   // The projection above is tested separately against exact joint positions.
   const bytes=await p.evaluate(async()=>{
     const canvas=document.createElement('canvas');
     canvas.width=1280;canvas.height=720;
     const ctx=canvas.getContext('2d');
     const feed=canvas.captureStream(24);
     const movie=new MediaRecorder(feed,{mimeType:'video/webm;codecs=vp8'});
     const ready=new Promise(resolve=>{movie.ondataavailable=e=>resolve(e.data)});
     movie.start();
     for(let i=0;i<31;i++){
       ctx.fillStyle='rgb('+i+',5,5)';ctx.fillRect(0,0,1280,720);
       await new Promise(resolve=>setTimeout(resolve,42));
     }
     movie.stop();const result=await ready;
     feed.getTracks().forEach(t=>t.stop());
     return [...new Uint8Array(await result.arrayBuffer())];
   });
   const blank=fixture();blank.phase=blank.phase.map(t=>.1+t*.3);
   for(const [i,v] of blank.views.entries()){
      delete v.rows;v.video='blank-'+i+'.webm';
      v.sync=[[0,0],[1.1,1.1]];
      v.labels=[[0,[.2,.5],[.8,.5]],[1.1,[.2,.5],[.8,.5]]];
   }
   const message=await importFiles([json(blank,'blank.json'),...blank.views.map(v=>({
     name:v.video,mimeType:'video/webm',buffer:Buffer.from(bytes)
   }))]);
   assert.match(message,/duplicated view|Insufficient paired/);
   assert.equal(await count(),22);
   await p.click('#clearCapture');
   assert.ok(await p.isHidden('#captureStatus'));
   assert.equal(await count(),0);
   const split=fixture('simple');
   const rows=split.views.map((v,i)=>{
     v.landmarks='camera-'+i+'.json';
     const file=json(v.rows,v.landmarks);
     delete v.rows;
     return file;
   });
   assert.match(await importFiles([json(split,'test.json'),...rows]),/Synthetic preview/);
   assert.equal(await count(),1);
   assert.equal(await p.inputValue('#sourceLesson'),'simple');
   await p.locator('#captureStudy').evaluate(el=>el.scrollIntoView({block:'center'}));
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(process.env.COMPASSO_SHOTS)await p.screenshot({path:join(process.env.COMPASSO_SHOTS,'capture-preview.png')});
   await p.reload();await p.waitForSelector('#dance3d[data-ready=true]');
   assert.equal(await count(),0);
   assert.deepEqual(errors,[]);
   console.log(base+' · 22 synthetic reconstructions each for two, three and four views, both roles, calibration and clock failures, local reset and privacy OK');
 }finally{await browser.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
