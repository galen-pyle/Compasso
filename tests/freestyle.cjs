const assert=require('node:assert/strict');
const {existsSync}=require('node:fs');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {installFixture}=require('./dance-play.cjs');

// Use the bundled detectors with an existing reference take. This checks
// the browser pipeline on known data, not recognition on unseen dancers.
function replay(take){
 const [a,b]=take;
 const from=a.phase[0],duration=a.phase.at(-1)-from;
 const at=beat=>from+beat*duration/4,beat=t=>4*(t-from)/duration;
 const observer=DanceObserver.create({role:'both',partner:true,pace:1,beat});
 const game=DanceScore.create({mode:'freestyle',role:'both',from:0,to:4,at});
 const ai=DanceRecognition.create({role:'both',from:0,at});
 for(const [i,p] of a.frames.entries()){
   const q=b.frames[i];if(!q)break;
   const input={landmarks:[p.p,q.p],worldLandmarks:[p.w,q.w]};
   const r=observer.update(p.t,input);
   r.moves.push(...ai.update(p.t,input,r.dancers));
   game.update(p.t,r)
 }
 game.update(at(4),{moves:ai.finish(at(4))});
 const result=game.finish(at(4));
 return {keys:result.moves.map(m=>[m.key,m.role]),contacts:result.contacts,coverage:result.coverage}
}

async function camera(p,still){
 await p.selectOption('#matchSong','0');
 await p.selectOption('#matchPace','1');
 await p.selectOption('#matchRole','both');
 await p.evaluate(still=>{Object.assign(testDance,{allow:true,both:true,still})},still);
 await p.click('#matchCamera');
 await p.waitForSelector('#matchStart:enabled');
 if(still){
   await p.click('#matchSwap');
   assert.match(await p.innerText('#matchPosition'),/right/);
   await p.waitForSelector('#matchStart:enabled');
   await p.click('#matchSwap');
   assert.match(await p.innerText('#matchPosition'),/left/);
   await p.waitForSelector('#matchStart:enabled')
 }
 await p.click('#matchStart');
 await p.waitForSelector('#music[data-match="play"]');
 await p.waitForFunction(b=>Number(document.querySelector('#matchHUD').dataset.beat)>=b,still?9.5:21);
 assert.equal(await p.locator('#matchPulse span').count(),6);
 assert.equal(await p.locator('#matchPulse .now').count(),1);
 assert.equal(await p.locator('#matchPulse i').count(),12);
 if(still)assert.equal(await p.locator('#matchPulse [data-result=hit]').count(),0);
 await p.click('#matchFinish');
 await p.waitForSelector('#matchResults');
 assert.ok(await p.evaluate(()=>testDance.tracks.every(t=>t.readyState==='ended')&&!testDance.workers));
 const cards=p.locator('#matchReport .roleReview');
 assert.equal(await cards.count(),2);
 assert.match(await p.innerText('.syncReview'),still?/Waiting for paired steps/:/in sync.*team points/);
 for(const role of ['lead','follow']){
   const card=p.locator('.roleReview[data-dancer="'+role+'"]');
   const text=await card.innerText();
   if(still){
     assert.match(text,/0 pts/);
     assert.match(text,/no complete pattern/i)
   }else{
     assert.match(text,/[1-9]\d* pts/);
     assert.equal(await card.locator('.rhythmReview span').count(),3);
     assert.match(text,/\d+ ms median error/i);
     assert.match(await card.locator('p').innerText(),/steady|varies|early|late/i)
   }
 }
 if(still){
   assert.equal(await p.locator('.reviewMoves, #matchPractice').count(),0);
   await p.click('#matchAgain');
   await p.waitForSelector('#matchSetup')
 }else{
   const match=p.locator('[data-dancer="lead"] .reviewMoves button').filter({hasText:/Lateral/}).first();
   assert.match(await match.getAttribute('aria-label'),/Practice lesson 5$/);
   assert.match(await p.innerText('#matchPractice'),/básico/i);
   await match.click();
   await p.waitForSelector('#matchResults',{state:'hidden'});
   assert.equal(await p.inputValue('#songlesson'),'3');
   assert.match(await p.locator('#songlesson option:checked').textContent(),/5 · Lateral/)
 }
}

async function verifyTake(p){
 const dir=resolve(__dirname,'../../work/compasso-motion/scripts/dance/mocap');
 if(!['freestyle.mjs','zouk.sqlite'].every(f=>existsSync(resolve(dir,f)))){
   console.log('SKIP paired landmark replay · local reference database unavailable');return
 }
 const {load}=await import(pathToFileURL(resolve(dir,'freestyle.mjs')).href);
 const data=load();
 const take=['lead','follow'].map(role=>data.find(d=>d.take==='vir'&&d.track===role));
 if(!take.every(Boolean)){console.log('SKIP paired landmark replay · Viradinha unavailable');return}
 // Disconnect the isolated context before passing any landmarks to the
 // browser. Nothing from the local database is sent in a page request.
 await p.context().setOffline(true);
 const result=await p.evaluate(replay,take);
 assert.deepEqual(result.keys,[['vir','lead'],['vir','follow']]);
 assert.ok(result.contacts>0&&result.coverage>=75);
 console.log('Offline Viradinha replay · both roles identified · '+result.contacts+' measured contacts')
}

(async()=>{
 const {preview}=await import('../tools/preview.mjs');
 const server=process.env.COMPASSO_URL?null:preview();
 if(server)await new Promise(ok=>server.once('listening',ok));
 const origin=new URL(process.env.COMPASSO_URL||'http://127.0.0.1:'+server.address().port).origin;
 let browser;
 try{
   browser=await chromium.launch({args:['--mute-audio']});
   const p=await browser.newPage({viewport:{width:1366,height:860},serviceWorkers:'block'});
   const errors=[];
   p.setDefaultTimeout(35000);
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/*',route=>{
     const req=route.request(),url=new URL(req.url());
     if(req.method()==='GET'&&url.origin===origin&&(!url.search||url.search==='?play=freestyle'))return route.continue();
     errors.push('Unexpected network request');return route.abort()
   });
   await p.addInitScript(installFixture);
   const res=await p.goto(origin+'/?play=freestyle');
   assert.equal(res.status(),200);
   await p.waitForSelector('#matchRole');
   assert.equal(await p.locator('#songlesson option').count(),20);
   const bank=await p.evaluate(()=>['spotbasic','simple'].map(key=>[
     key,DanceRecognition.number(key),lessonNumber(DanceRecognition.number(key)),
     FreestyleReferences.filter(r=>r.source==='model'&&r.key===key).map(r=>r.role)
   ]));
   assert.deepEqual(bank,[['spotbasic',19,1,['lead','follow']],['simple',20,6,['lead','follow']]]);
   assert.equal((await p.textContent('#pickMix')).trim(),'Dance Mix');
   assert.equal((await p.textContent('#openCalled')).trim(),'Dance Mix');
   await camera(p,true);
   await camera(p,false);
   await verifyTake(p);
   assert.deepEqual(errors,[]);
   console.log('Freestyle · stillness, partner reports and practice links passed at '+origin)
 }finally{await browser?.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
