// Exercise the linked library exactly as shared, without requesting a camera.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {join}=require('node:path');
(async()=>{
 const {preview}=await import('../tools/preview.mjs');
 const server=process.env.COMPASSO_URL?null:preview();
 if(server)await new Promise(ok=>server.once('listening',ok));
 const origin=process.env.COMPASSO_URL||'http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({args:['--mute-audio']});
 try{
   const p=await browser.newPage({viewport:{width:1366,height:880}});
   p.setDefaultTimeout(11000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('response',res=>{if(res.status()>=400)errors.push(res.url())});
   p.on('request',req=>{if(req.url().startsWith('http')&&new URL(req.url()).origin!==origin)errors.push(req.url())});
   const shot=async name=>{if(process.env.COMPASSO_SHOTS)await p.screenshot({path:join(process.env.COMPASSO_SHOTS,'library-'+name+'.png')})};
   const enter=async key=>{
     await p.goto(origin+'/?library='+key);
     await p.waitForSelector('#dance3d[data-ready=true]');
     await p.waitForSelector('#motionLibrary[open] #angleLinks a');
     assert.equal(await p.inputValue('#sourceLesson'),key)
   };
   const choose=async key=>{
     await p.selectOption('#sourceLesson',key);
     assert.equal(await p.inputValue('#sourceLesson'),key);
     assert.equal(await p.getAttribute('#shareStudy','href'),origin+'/?library='+key);
   };
   await enter('viralat');
   const list=await p.locator('#sourceLesson option').evaluateAll(options=>options.map(el=>el.value));
   assert.equal(list.length,22);
   const refs=await p.locator('#angleLinks a').evaluateAll(a=>a.map(el=>el.href));
   assert.equal(refs.length,4);
   assert.equal(new Set(refs.map(link=>new URL(link).searchParams.get('v'))).size,2);
   const lessons=new Set();
   const jump=async view=>{
     await p.click('[data-study-view="'+view+'"]');
     assert.equal(await p.inputValue('#viewAngle'),view);
     await p.waitForSelector('#demoSeek');
     const key=await p.evaluate(()=>window.lastDanceFrame.key);
     assert.equal(key,await p.inputValue('#sourceLesson'));
     return p.inputValue('#demoSeek')
   };
   for(const key of list){
     await choose(key);
     const n=await p.inputValue('#songlesson');lessons.add(n);
     assert(await p.locator('#motionSources a').count()>0,key);
     assert(await p.locator('#motionBasis').innerText());
     const index=await jump('side');
     assert.equal(await jump('hips'),index);
     assert.equal(await jump('trio'),index);
     await p.waitForSelector('#dance3d[data-view="trio"]');
     assert.equal(await p.locator('#trioLabels span:visible').count(),3);
     if(['basic','vir','lat'].includes(key))assert.equal(await p.locator('#studioSource:visible').count(),1);
     if(key==='vir')await shot('three-views');
     assert.equal(await jump('hands'),index);
     assert.equal(await p.isVisible('#trioLabels'),false);
     if(key==='viralat'){
       assert.equal(index,'68');
       assert.ok(Number(await p.getAttribute('#dance3d','data-connection'))&4);
       await shot('blade')
     }
   }
   assert.equal(lessons.size,20);
   await enter('move');
   await choose('viralat');
   for(const width of [1366,390,320,1920]){
     await p.setViewportSize({width,height:width>1366?1080:852});
     if(width===390||width===1920)await p.click('#scheme');
     await p.locator('#motionLibrary').evaluate(el=>el.scrollIntoView({block:'start'}));
     await shot(width);
     const over=await p.evaluate(()=>['html','#angleStudy','#motionLibrary','#sourceLesson','#angleLinks']
       .filter(s=>{const el=document.querySelector(s);return el.scrollWidth>el.clientWidth+1}));
     assert.deepEqual(over,[],'overflow on '+width+' '+over.join(','))
   }
   assert.deepEqual(errors,[]);
   console.log(origin+' · 20 lessons, 22 routes × 4 views, hand transfer, links, both themes, 4 sizes OK')
 }finally{await browser.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
