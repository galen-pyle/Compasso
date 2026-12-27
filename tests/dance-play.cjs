// Keep the application's clock, observer, scoring, controls and cleanup real.
// Substitute only a video stream and pose worker. This test never requests
// access to a physical camera or sends frames to an external service.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {join}=require('node:path');

function installFixture(){
 const probe=window.testDance={allow:false,requests:[],tracks:[],frames:0,workers:0,sources:[],speech:0};
 const proto=AudioBufferSourceNode.prototype,start=proto.start;
 proto.start=function(){
   probe.sources.push(this.buffer?.duration||0);
   return start.apply(this,arguments)
 };
 if(window.speechSynthesis){
   const speak=speechSynthesis.speak;
   speechSynthesis.speak=function(){probe.speech++;return speak.apply(this,arguments)}
 }
 Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async constraints=>{
   probe.requests.push(constraints);
   if(!probe.allow)throw new DOMException('Camera denied by test','NotAllowedError');
   const canvas=document.createElement('canvas');
   canvas.width=640;canvas.height=480;
   const ctx=canvas.getContext('2d'),stream=canvas.captureStream(30);
   const [track]=stream.getVideoTracks();
   probe.tracks.push(track);
   const timer=setInterval(()=>{
     if(track.readyState==='ended'){clearInterval(timer);return}
     ctx.fillStyle='rgb(12 35 '+(50+Math.floor(performance.now()/40)%80)+')';
     ctx.fillRect(0,0,640,480)
   },33);
   return stream
 }});
 // Side, close, mark in each direction. Each leg moves before its own
 // landing. The pre-roll is motionless so it cannot earn any points.
 function landmarks(beat){
   const x=[0,0],up=[0,0],w=.15,h=.62;
   for(let bar=8;bar<=beat+1;bar+=4){
     for(const [i,offset] of [0,1,1.5,2,3,3.5].entries()){
       const f=Math.min(1,Math.max(0,1+(beat-bar-offset)/.32));
       const foot=i%2,dir=[-1,-1,0,1,1,0][i];
       x[foot]+=dir*.53*f*f*(3-2*f);
       up[foot]+=(dir?.043:.063)*Math.sin(Math.PI*f)**2
     }
   }
   const point=(x,y)=>({x,y,z:0,visibility:.96,presence:.99});
   const p=Array.from({length:33},()=>point(.5,.5));
   const center=.5-(x[0]+x[1])*.5*w,top=.85-h;
   for(const i of [0,1]){
     const sign=i?-1:1,fx=.5+(.28*sign-x[i])*w,fy=.85-up[i]*h;
     p[11+i]=point(center+.5*sign*w,top);
     p[23+i]=point(center+.35*sign*w,top+.42*h);
     p[27+i]=point(fx,fy);
     p[29+i]=point(fx,fy+.024*h);
     p[31+i]=point(fx+.04*sign*w,fy+.046*h)
   }
   if(!probe.both)return [p];
   const shifted=d=>p.map(a=>({...a,x:a.x+d}));
   const dancers=[shifted(.21),shifted(-.21)];
   return probe.frames%2?dancers:dancers.reverse()
 }
 const WorkerImpl=window.Worker;
 window.Worker=class {
   constructor(url,opts){
     if(probe.real||!probe.tracks.length||!String(url).startsWith('blob:'))return new WorkerImpl(url,opts);
     probe.workers++
   }
   postMessage(message){
     const beat=Number(document.querySelector('#matchHUD')?.dataset.beat)||0;
     const data=this.ready?{landmarks:landmarks(probe.still?0:beat),worldLandmarks:[]}:true;
     if(this.ready)probe.frames++;
     this.ready=true;message.close?.();
     queueMicrotask(()=>{if(this.ready)this.onmessage({data})})
   }
   terminate(){if(this.ready)probe.workers--;this.ready=false}
 }
}

async function run(p,origin,mode){
 const click=id=>p.click('#'+id);
 const shot=async name=>{
   if(process.env.COMPASSO_SHOTS)await p.screenshot({path:join(process.env.COMPASSO_SHOTS,'dance-'+mode+'-'+name+'.png')})
 };
 const duo=mode==='duo',both=mode==='pair'||duo,free=mode==='freestyle'||mode==='pair'||mode==='blank';
 const response=await p.goto(origin+(mode==='guided'?'/':'/?play='+(free?'freestyle':'mix')));
 assert.equal(response.status(),200);
 if(mode==='guided'){
   await p.waitForSelector('#dance3d[data-ready=true]');
   await click('playJam');await click('openCalled');
   await click('openSteps');await click('quitJam');
   await click('mixMoves');await click('selectAllMoves');await click('scoreMix');
   assert.equal(await p.locator('#playMoves :checked').count(),12);
   const repertoire=await p.locator('#playMoves label').allTextContents();
   assert.equal(repertoire[0],'Básico no lugar');
   assert.ok(repertoire.includes('Giro simples'));
   await p.check('#matchBasic');
   await p.evaluate(()=>document.querySelector('#matchRepertoire').open=false)
 }
 await p.waitForSelector('#matchRole');
 await p.selectOption('#matchRole',both?'both':'lead');
 await p.selectOption('#matchSong','0');
 await p.selectOption('#matchPace','1');
 assert.equal(await p.evaluate(()=>testDance.requests.length),0,'opening the link should not start capture');
 await shot('setup');
 if(mode==='blank'){
   await p.evaluate(()=>{testDance.allow=testDance.real=true});
   await click('matchCamera');
   await p.waitForFunction(()=>/shoulders/.test(document.querySelector('#matchTracking').textContent),undefined,{timeout:40000});
   assert.ok(!await p.isEnabled('#matchStart'));
   await click('matchBack');
   assert.ok(await p.evaluate(()=>testDance.tracks.every(t=>t.readyState==='ended')));
   console.log('Real pose model on blank canvas refused to score and released camera');
   return
 }
 if(free||duo){
   await p.evaluate(b=>testDance.both=b,both);
   await click('matchCamera');
   await p.waitForFunction(()=>/camera|access|permission/i.test(document.querySelector('#matchError').textContent));
   assert.ok(!await p.isEnabled('#matchStart'));
   assert.ok(!await p.isVisible('#matchTap'),'human-led play requires measured movement');
   await p.evaluate(()=>testDance.allow=true);
   await click('matchCamera');
   await p.waitForSelector('#matchStart:enabled');
   assert.ok(await p.evaluate(()=>testDance.frames>0));
   await click('matchStart')
 }else await click('matchTap');
 await p.waitForSelector('#music[data-match="play"]');
 const waitBeat=b=>p.waitForFunction(target=>Number(document.querySelector('#matchHUD').dataset.beat)>=target,b);
 await waitBeat(.4);
 assert.equal(await p.locator('#matchPulse span').count(),6);
 assert.equal(await p.locator('#matchPulse .now').count(),0);
 const [slow,quick]=await p.locator('#matchPulse span').evaluateAll(cells=>cells.map(c=>c.offsetWidth));
 assert.ok(Math.abs(slow-2*quick)<3);
 await shot('live');
 assert.equal(await p.evaluate(()=>Number(document.querySelector('#matchScore').textContent.replace(/\D/g,''))),0);
 if(mode==='guided'){
   await p.selectOption('#viewAngle','geometry');
   await p.waitForSelector('#studyOverlay');
   await p.click('#studyModes [data-measure=rotation]');
   await waitBeat(4.6);
   assert.match(await p.innerText('#matchNext'),/básico/i);
   await shot('ready');
   await waitBeat(8.1);
   assert.equal(await p.locator('#matchPulse .now').count(),1);
   // Force three actual input errors on the outgoing basic. The coach
   // can return after its opening words fade, without restarting the song.
   await p.evaluate(()=>{
     let i=0;
     const times=[12,13,13.5,14,15,15.5];
     function miss(){
       const b=Number(document.querySelector('#matchHUD').dataset.beat);
       if(b>=times[i]){
         i++;document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyT',bubbles:true}))
       }
       if(i<times.length)requestAnimationFrame(miss)
     }
     miss()
   });
   await waitBeat(12.7);await shot('geometry');
   await p.waitForFunction(()=>/Next slow|Rhythm cues queued/.test(document.querySelector('#matchPhase').innerText));
   await p.waitForFunction(()=>/Up next/.test(document.querySelector('#matchCount').innerText));
   const upcoming=await p.innerText('#matchNext');
   assert.doesNotMatch(upcoming,/básico$/i);
   await shot('change');
   await p.waitForFunction(n=>document.querySelector('#matchCurrent').innerText.includes(n),upcoming);
   assert.equal(await p.evaluate(()=>testDance.sources.filter(d=>d>30).length),1);
   assert.ok(await p.evaluate(()=>testDance.sources.filter(d=>d>0&&d<3).length>10));
   console.log('Geometry, advance call, adaptive rhythm recovery and uninterrupted transition passed')
 }else if(duo){
   await p.selectOption('#viewAngle','geometry');
   await waitBeat(8.2);await shot('live-steps');
   assert.ok(await p.isVisible('#matchVideo')&&await p.isVisible('#studyOverlay'));
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
   await waitBeat(11);
   await click('matchCue');
   await p.waitForFunction(()=>/Next slow|Rhythm cues queued/.test(document.querySelector('#matchPhase').innerText));
   assert.equal(await p.evaluate(()=>testDance.sources.filter(d=>d>30).length),1);
   console.log('Two camera lanes, mobile geometry view and on-demand recall passed')
 }else if(!free){
   await click('matchPause');
   const paused=await p.getAttribute('#matchHUD','data-beat');
   await p.waitForTimeout(350);
   assert.equal(await p.getAttribute('#matchHUD','data-beat'),paused,'pause advanced the score');
   await click('matchPause');
   await waitBeat(Number(paused)+.3);
   await waitBeat(7.95);
   await p.click('#matchPads [data-dir="back"]');
   await waitBeat(8.7);
   assert.equal(await p.evaluate(()=>testDance.requests.length),0);
   assert.ok(await p.evaluate(()=>testDance.sources.some(d=>d>30)),'missing guided song')
 }else{
   await waitBeat(both?21:12.5);
   assert.ok(await p.evaluate(()=>Number(document.querySelector('#matchScore').textContent.replace(/\D/g,''))>0),
     'no score from measured alternating foot contacts');
   const log=await p.evaluate(()=>({speech:testDance.speech,sources:testDance.sources,requests:testDance.requests}));
   assert.equal(log.speech,0);
   assert.ok(log.sources.some(d=>d>30),'missing freestyle song');
   assert.deepEqual(log.sources.filter(d=>d>.01&&d<30),[],'freestyle scheduled spoken cues');
   assert.ok(log.requests.length===2&&log.requests.every(r=>r.audio===false),'camera must stay video-only')
 }
 await click('matchFinish');
 await p.waitForSelector('#matchResults');
 await p.waitForFunction(()=>document.querySelector('#matchReport').innerText.trim().length>0);
 assert.ok((await p.innerText('#matchReport')).trim().length>0);
 if(free){
   await p.waitForFunction(()=>testDance.tracks.length&&testDance.tracks.every(t=>t.readyState==='ended')&&!testDance.workers);
   assert.match(await p.innerText('#matchResults'),/\d+\s*ms/i)
   if(both){
     const report=await p.innerText('#matchReport');
     for(const pattern of [/Lead\s*·\s*[1-9]/,/Follow\s*·\s*[1-9]/,/Lateral/,/Try next/])assert.match(report,pattern);
     console.log('Separate lead and follow scores, likely moves and missing-pattern coaching passed')
   }
 }
 await shot('report');
 if(mode==='pair'){
   await p.click('#matchPractice');
   await p.waitForSelector('#songlesson');
   assert.equal(await p.inputValue('#songlesson'),'19');
   assert.match(await p.locator('#songlesson option:checked').textContent(),/Básico no lugar/i)
 }else await click('matchExit');
 await p.waitForSelector('#matchResults',{state:'hidden'});
 assert.ok(await p.evaluate(()=>testDance.tracks.every(t=>t.readyState==='ended')));
 console.log(mode+' · '+(free?'permission denial, recovery, measured foot contacts, silent coach, cleanup':'tap controls, pause, resume, song')+' and report passed')
}

module.exports={installFixture};
if(require.main===module)(async()=>{
 const {preview}=await import('../tools/preview.mjs');
 const server=process.env.COMPASSO_URL?null:preview();
 if(server)await new Promise(ok=>server.once('listening',ok));
 const origin=(process.env.COMPASSO_URL||'http://127.0.0.1:'+server.address().port).replace(/\/$/,'');
 let browser;
 try{
   browser=await chromium.launch({args:['--mute-audio']});
   for(const mode of (process.env.PLAY_MODES||'mix,freestyle,pair,guided,duo,blank').split(',')){
     const mobile=mode==='mix'||mode==='duo';
     const p=await browser.newPage({viewport:{width:mobile?390:1366,height:860},hasTouch:mobile,isMobile:mobile});
     p.setDefaultTimeout(35000);
     const errors=[];
     p.on('pageerror',e=>errors.push(e.stack||e.message));
     p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
     await p.route('**/*',r=>{
       if(r.request().url().startsWith(origin+'/')||/^(blob|data):/.test(r.request().url()))return r.continue();
       errors.push(r.request().url());return r.abort()
     });
     await p.addInitScript(installFixture);
     try{await run(p,origin,mode);assert.deepEqual(errors,[])}
     catch(e){
       console.error(mode,errors.slice(0,3),await p.evaluate(()=>({
         controls:document.querySelector('#music')?.innerText.slice(0,820),
         beat:document.querySelector('#matchHUD')?.dataset.beat,frames:testDance.frames
       })));
       throw e
     }
     await p.close()
   }
   console.log('Dance play passed at '+origin)
 }finally{await browser?.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
