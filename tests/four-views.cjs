// Check live sharing, synchronized study, source attribution and phone sizing.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {join}=require('node:path');
(async()=>{
 const {preview}=await import('../tools/preview.mjs');
 const server=process.env.COMPASSO_URL?null:preview();
 if(server)await new Promise(ok=>server.once('listening',ok));
 const origin=process.env.COMPASSO_URL||'http://127.0.0.1:'+server.address().port;
 let browser;
 try{
   browser=await chromium.launch({args:['--mute-audio']});
   for(const width of [1366,390,320]){
     const p=await browser.newPage({viewport:{width,height:860},isMobile:width<600,hasTouch:width<600});
     p.setDefaultTimeout(15000);
     const errors=[];
     p.on('pageerror',e=>errors.push(e.message));
     p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
     p.on('request',r=>{if(r.url().startsWith('http')&&new URL(r.url()).origin!==origin)errors.push(r.url())});
     const check=async()=>{
       await p.waitForSelector('#dance3d[data-ready=true][data-view=quad]');
       assert.equal(await p.inputValue('#viewAngle'),'quad');
       assert.equal(await p.locator('#quadLabels span:visible').count(),4);
       assert.equal(await p.locator('#trioLabels span:visible').count(),0);
       const boxes=await p.locator('#quadLabels span').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().toJSON()));
       assert.ok(boxes.every(b=>b.width>=125&&b.height>=100),JSON.stringify(boxes));
       assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
     };
     const shot=async name=>{if(process.env.COMPASSO_SHOTS)
       await p.screenshot({path:join(process.env.COMPASSO_SHOTS,'quad-'+name+'-'+width+'.png')})};
     await p.goto(origin+'/?flow=123&view=quad'+(width===1366?'&pace=1':''));
     await p.waitForSelector('#pauseMix');
     await check();
     await p.click('#pauseMix');
     for(let n=0;n<3;n++){
       const prev=await p.innerText('#mixProgress');
       await p.click('#nextCall');
       assert.notEqual(await p.innerText('#mixProgress'),prev);
       await check();
       if(n===0)await shot('flow');
     }
     await p.goto(origin+'/?library=vir&view=quad');
     await check();
     assert.equal(await p.inputValue('#captureAngles'),'4');
     const list=await p.locator('#sourceLesson option').evaluateAll(els=>els.map(el=>el.value));
     assert.equal(list.length,22);
     for(const key of width===1366?list:['vir','lat','alt','basic']){
       await p.selectOption('#sourceLesson',key);
       assert.equal(await p.getAttribute('#shareStudy','href'),origin+'/?library='+key+'&view=quad');
       const isVir=key==='basic'||key==='vir',isLat=key==='lat'||key==='alt';
       const url=await p.getAttribute('#fourViews','href');
       assert(url.includes(isVir?'9pXfvmGySn8':isLat?'vlCjE6rvCP4':'glossary-fundamentals'));
       assert.equal(await p.isVisible('#glossaryNote'),isVir||isLat);
       await p.click('[data-study-view="hips"]');
       const seek=await p.inputValue('#demoSeek');
       await p.click('[data-study-view="quad"]');
       assert.equal(await p.inputValue('#demoSeek'),seek);
       await check();
       assert.equal(await p.evaluate(()=>window.lastDanceFrame.key),key);
       if(key==='vir')await shot('inspect');
     }
     await p.selectOption('#viewAngle','trio');
     await p.waitForSelector('#trioLabels span:visible');
     assert.equal(await p.inputValue('#captureAngles'),'3');
     assert.equal(await p.isVisible('#quadLabels'),false);
     await p.selectOption('#viewAngle','quad');await check();
     assert.equal(await p.inputValue('#captureAngles'),'4');
     assert.deepEqual(errors,[]);
     await p.close();
     console.log(origin,width,'Four views, flow, timed study and references OK');
   }
 }finally{await browser?.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
