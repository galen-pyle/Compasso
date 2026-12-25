// Exercise the actual WebGL lesson, pause controls and transition clock, on
// the packaged site or the production alias. No camera or partner required.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {join}=require('node:path');

async function check(p,width){
 const click=id=>p.click('#'+id);
 const frame=()=>p.evaluate(()=>{
   const f=window.lastDanceFrame;
   return [f.key,f.lane?.number,!!f.handsFree,!!f.pathStudy]
 });
 const fit=async()=>{
   const bad=await p.evaluate(()=>['html','#geometryStudy','#bonusStudy','#flowCue','#linkStudy','#handStudy'].filter(s=>{
     const e=document.querySelector(s);
     return e.clientWidth&&e.scrollWidth>e.clientWidth+1
   }));
   assert.deepEqual(bad,[],'overflow at '+width+' on '+bad);
 };
 const shot=async name=>{
   if(process.env.COMPASSO_SHOTS)await p.screenshot({path:join(process.env.COMPASSO_SHOTS,'paths-'+width+'-'+name+'.png')})
 };
 const open=async n=>{
   await click('chooseStudy');
   await p.click('[data-example="'+n+'"]');
   assert.equal(await p.inputValue('#songlesson'),String(n));
   assert(await p.isVisible('#bonusStudy'));
 };
 const mix=async(partner,sound)=>{
   await click('mixMoves');await click(partner?'partnerMix':'soloMix');
   await click('selectAllMoves');await click('clearAllMoves');
   for(const n of [1,4])await p.check('#repertoire input[value="'+n+'"]');
   await p.check('#basicFirst');
   await p.selectOption('#mixPace','1');
   await p.selectOption('#mixSound',sound);
   await click('startMix');await p.waitForSelector('#pauseMix');
   await click('pauseMix');
   assert.match(await p.innerText('#songTitle'),/básico/i)
 };
 await p.waitForSelector('#dance3d[data-ready=true]');
 await p.selectOption('#viewAngle','geometry');
 await open(9);await fit();await shot('right');
 assert.deepEqual(await frame(),['bonus',4,true,false]);
 await click('flagLane');
 assert.equal(await p.getAttribute('#flagLane','aria-pressed'),'true');
 await click('switchLane');
 assert.deepEqual(await frame(),['bonusleft',4,true,false]);
 assert.equal(await p.getAttribute('#flagLane','aria-pressed'),'false');
 await click('switchLane');
 assert.equal(await p.getAttribute('#flagLane','aria-pressed'),'true');
 await click('flagLane');
 if(width===1366){
   await click('fastMx');
   await click('continuous');
   await p.waitForFunction(()=>window.lastDanceFrame?.lane?.back&&window.lastDanceFrame.lane.number===2);
   await click('demoMove');
   await p.locator('#mpulse button').nth(3).click();
   await p.locator('#demoSeek').press('End');
   await p.locator('#demoSeek').press('ArrowLeft');
   assert.deepEqual(await frame(),['bonusreturn',4,true,false]);
   await click('switchLane');
   assert.equal(await p.inputValue('#songlesson'),'16');
   assert.deepEqual(await frame(),['bonusreturn',4,true,false]);
   await click('demoMove');
   await p.waitForFunction(()=>window.lastDanceFrame?.lane?.back===false);
   await click('demoMove');
 }
 for(const n of [16,9]){
   await open(n);
   const maxError=await p.evaluate(()=>{
     let d=0;
     const contacts=new Set();
     for(const btn of document.querySelectorAll('#mpulse button')){
       btn.click();
       const slider=document.querySelector('#demoSeek');
       slider.value='88';slider.dispatchEvent(new Event('input'));
       const f=window.lastDanceFrame;
       const reading=window.showDancers(f);
       contacts.add(reading.lane.number);
       f.pair.forEach(({feet,support},i)=>{
         const [x,y]=reading.bodies[i].ball;
         d=Math.max(d,Math.hypot(x-feet[support][0],y-feet[support][1]))
       })
     }
     return [d,contacts.size]
   });
   assert(maxError[0]<1e-5&&maxError[1]===6,'floor to rig '+maxError);
   if(n===16)await shot('left');
   for(const exit of (width===1366?[1,3]:[3])){
     await p.click('[data-exit="'+exit+'"]');await click('pauseMix');
     assert(await p.isVisible('#songFloor'));
     assert.equal(await p.inputValue('#viewAngle'),'geometry');
     assert(!(await p.isVisible('#basicInstead')));
     assert((await frame())[3]);
     await click('nextCall');
     assert.deepEqual(await frame(),['bonusreturn',1,true,true]);
     await fit();await shot('return');
     await click('nextCall');
     // A handedness change can require a walking link before the actual exit.
     await click('studyLink');await p.locator('#linkSeek').press('End');
     assert.equal((await frame())[0],exit===1?'basic':'lat');
     assert.equal(await p.innerText('#handState'),'Solo');
     assert(!(await p.isVisible('#handJump')));
     await click('endMix');
     assert.equal(await p.inputValue('#songlesson'),String(n));
     assert.equal(await p.inputValue('#viewAngle'),'geometry');
   }
 }
 await p.selectOption('#songlesson','1');assert(!await p.isVisible('#bonusStudy'));
 await p.selectOption('#viewAngle','pair');
 await mix(true,'quiet');
 await click('studyLink');await fit();
 await p.locator('#linkSeek').press('Home');
 await click('handJump');
 assert.match(await p.innerText('#handState'),/Release/);
 assert.equal(await p.inputValue('#viewAngle'),'hands');
 assert.equal(await p.getAttribute('#dance3d','data-hands'),'2');
 await fit();await shot('release');
 await click('handJump');assert.match(await p.innerText('#handState'),/Hands free/);
 await p.locator('#linkSeek').press('End');await click('studyLink');
 assert.equal(await p.inputValue('#viewAngle'),'followLead');
 await click('studyLink');await p.locator('#linkSeek').press('Home');
 await click('handJump');assert.match(await p.innerText('#handState'),/Rejoin/);
 await shot('rejoin');await click('endMix');
 await mix(false,width===1366?'song':'quiet');
 await click('basicInstead');
 assert.match(await p.innerText('#basicStatus'),/básico/i);
 await fit();await click('studyLink');
 assert.match(await p.innerText('#linkTo'),/básico/i);
 assert.equal(await p.innerText('#handState'),'Solo');
 await p.selectOption('#viewAngle','hands');
 assert.equal(await p.getAttribute('#dance3d','data-hands'),'0');
 await click('endMix');
 console.log(width+'px · 12 paired contacts, mirror, flags, exit paths, release/rejoin, Basic instead, solo holds passed');
}
(async()=>{
 const {preview}=await import('../tools/preview.mjs');
 const server=process.env.COMPASSO_URL?null:preview();
 if(server)await new Promise(ok=>server.once('listening',ok));
 const origin=process.env.COMPASSO_URL||'http://127.0.0.1:'+server.address().port;
 let browser;const errors=[];
 try{
  browser=await chromium.launch({args:['--mute-audio']});
  for(const width of [1366,390,320]){
    const p=await browser.newPage({viewport:{width,height:860},hasTouch:width<600,isMobile:width<600});
    p.setDefaultTimeout(12500);
    p.on('pageerror',e=>errors.push(e.stack||e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
    await p.route('**/*',r=>{
     if(r.request().url().startsWith(origin+'/')||/^(blob|data):/.test(r.request().url()))return r.continue();
     errors.push(r.request().url());return r.abort();
    });
    const res=await p.goto(origin+'/');assert.equal(res.status(),200);
    if(width===390)await p.click('#scheme');
    try{await check(p,width)}catch(e){console.error(width,errors.slice(0,2),await p.locator("#studioUnit").innerText().then(s=>s.slice(0,680)));throw e}
    await p.close()
  }
  assert.deepEqual(errors,[]);
  console.log('Partner pathways passed at '+origin);
 }finally{await browser?.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
