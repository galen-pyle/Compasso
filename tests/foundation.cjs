// A real AudioContext with its output muted. Observe scheduling without
// replacing the song clock, the voice buffers, or the renderer.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {join}=require('node:path');
async function check(p,width){
 const click=id=>p.click('#'+id);
 const shot=async name=>{
   if(process.env.COMPASSO_SHOTS)await p.screenshot({path:join(process.env.COMPASSO_SHOTS,'foundation-'+width+'-'+name+'.png')})
 };
 const fit=async()=>{
   const bad=await p.evaluate(()=>['html','#mpulse','#drillBar','.stepPlayback','.countStrip'].filter(s=>{
     const e=document.querySelector(s);
     return e.clientWidth&&e.scrollWidth>e.clientWidth+1
   }));
   assert.deepEqual(bad,[],'overflow at '+width+' on '+bad);
 };
 const seek=async beat=>{
   await p.locator('#songSeek').evaluate((e,b)=>{
     e.value=Math.round(b/96*10000);
     e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))
   },beat);
 };
 const play=async()=>{await click('drillPlay');await p.waitForSelector('#mxPlay[data-state=run]')};
 const pause=async()=>{await click('drillPlay');await p.waitForSelector('#mxPlay[data-state=idle]')};
 await p.waitForSelector('#dance3d[data-ready=true]');
 await p.selectOption('#songlesson','1');await shot('practice');
 await click('drillOpen');await fit();await shot('start');
 await click('startHelp');assert(await p.isVisible('#startGuide'));
 assert(await p.evaluate(()=>document.querySelector('#startGuide').scrollWidth<=document.querySelector('#startGuide').clientWidth+1));
 await p.keyboard.press('Escape');
 assert.equal(await p.locator('#mpulse button canvas').count(),6);
 await p.evaluate(()=>{
   window.audioLog=[];
   const proto=AudioBufferSourceNode.prototype,play=proto.start,stop=proto.stop;
   proto.start=function(when,offset,duration){
     audioLog.push({node:this,when,offset,duration});return play.apply(this,arguments)
   };
   proto.stop=function(){
     const e=audioLog.find(e=>e.node===this);if(e)e.stopped=true;
     return stop.apply(this,arguments)
   }
 });
 const verifySchedule=async(foot,pace,lang=0)=>{
   const first=await p.evaluate(()=>audioLog.length);
   await play();
   const report=await p.evaluate(async ({foot,lang,first})=>{
     const log=audioLog.slice(first).filter(e=>!e.stopped),song=log.find(e=>e.node.buffer.duration>30);
     const bpm=parseFloat(document.querySelector('#songTempo').textContent);
     if(!song)throw Error('No active song');
     const at=e=>(e.when-song.when+song.offset)*bpm/60;
     const word=log.find(e=>Math.abs(at(e)-2)<.001);
     const rhythm=log.filter(e=>at(e)>7.99).map(e=>[+at(e).toFixed(5),e.node.buffer===voices.slow?'slow':e.node.buffer===voices.quick?'quick':'other']);
     return {foot:!!word&&word.node.buffer===await decoded['call-'+lang+'-'+(foot===0?4:5)],rhythm}
   },{foot,lang,first});
   assert(report.foot,'wrong spoken starting foot');
   const expected=[];
   for(let i=0;i<4;i++)for(const t of [0,1,1.5,2,3,3.5]){
     if(i<2||!(t%2))expected.push([8+(i*4+t)*pace,t%2?'quick':'slow'])
   }
   assert.deepEqual(report.rhythm,expected);
   await pause()
 };
 await verifySchedule(0,2);
 await p.click('[data-start-foot=R]');await click('fastMx');
 await verifySchedule(1,1);
 if(width===1366){
   await click('castOpen');await p.click('#castDialog [data-practice-role=follow]');await click('castDone');
   await seek(0);await verifySchedule(0,1);
   await click('castOpen');await p.click('#castDialog [data-practice-role=both]');await click('castDone');
   await seek(0);await verifySchedule(1,1)
   await click('forwardSong');
   assert.match(await p.innerText('#songTempo'),/78 BPM/);
   await click('soundToggle');await p.selectOption('#mxVoice','br');
   await verifySchedule(1,1,1);
   await click('forwardSong');
   assert.match(await p.innerText('#songTempo'),/88 BPM/);
   await verifySchedule(1,1,1);
   await p.selectOption('#mxVoice','none');await seek(0);await play();
   assert.equal(await p.evaluate(()=>audioLog.filter(e=>!e.stopped&&e.node.buffer.duration<10&&e.when>e.node.context.currentTime).length),0);
   await pause();await p.selectOption('#mxVoice','en');await click('soundToggle')
 }
 for(const n of ['1','2','3']){
   if(n!=='1')await p.selectOption('#songlesson',n);
   for(const side of ['R','L']){
     await p.click('[data-start-foot='+side+']');
     const result=await p.evaluate(()=>{
       const buttons=[...document.querySelectorAll('#mpulse button')];
       return buttons.map(btn=>{
         btn.click();
         const {pair}=window.lastDanceFrame;
         const [a,b]=pair;
         const echo=q=>btn.querySelector(q).innerText;
         const ink=btn.querySelector('canvas').getContext('2d').getImageData(0,0,216,192).data.some(x=>x);
         return [btn.matches('.lit'),a.support,b.support,echo('.me'),echo('.them'),ink,a.swing?.u<.0001]
       })
     });
     for(let k=0;k<6;k++){
       const lead=(k+Number(side==='R'))%2;
       assert.deepEqual(result[k],[true,lead,1-lead,'LR'[lead],'RL'[lead],true,true],'Contact '+n+' '+side+' '+k)
     }
     await fit();
     if(side==='R')await shot(n);
   }
 }
 await seek(0);await seek(17);assert.equal(await p.getAttribute('#drillBar','data-phase'),'light');
 await seek(35);assert.equal(await p.getAttribute('#drillBar','data-phase'),'music');
 await play();
 const before=await p.evaluate(()=>audioLog.filter(e=>e.node.buffer.duration>30).length);
 await click('drillRecall');
 await p.waitForSelector('#drillBar[data-phase=recall]');
 await p.waitForSelector('#drillBar[data-phase=full]');
 assert.equal(await p.evaluate(()=>audioLog.filter(e=>e.node.buffer.duration>30).length),before);
 const sync=await p.evaluate(()=>{
   const f=window.lastDanceFrame,step=f.pair[0].swing;
   const bpm=parseFloat(document.querySelector('#songTempo').textContent);
   const beat=f.motion.time*bpm/60,within=(beat-8)%4;
   const active=[0,1,1.5,2,3,3.5].findLastIndex(t=>within>=t);
   return [active,step.practiceStep??step.step,Number(document.querySelector('#mpulse button.lit').dataset.contact)-1]
 });
 assert(sync.every(i=>i===sync[0]),'count diverged from the rig and song after seek '+sync);
 await pause();await fit();await shot('recall');
 assert(await p.evaluate(()=>audioLog.every(e=>e.stopped||e.when<=e.node.context.currentTime)));
 await click('drillExit');
 assert.equal(await p.locator('#mpulse canvas').count(),0);
 assert(await p.isVisible('#continuous'));
 await p.selectOption('#songlesson','4');assert(!await p.isVisible('#drillOpen'));
 const n=width===1366?'1':width===390?'2':'3';
 await p.goto(new URL('/?rhythm='+n,p.url()).href);
 await p.waitForSelector('#dance3d[data-ready=true]');
 assert.equal(await p.inputValue('#songlesson'),n);
 assert.equal(await p.innerText('#drillPlay'),'Play drill');
 assert.equal(await p.locator('#mpulse button canvas').count(),6);
 await fit();await shot('shared');
 console.log(width+'px · paired foot contacts, both starts, free-foot audio, slow and full, fade, seek and live recall OK');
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
  console.log('Foundations passed at '+origin);
 }finally{await browser?.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
