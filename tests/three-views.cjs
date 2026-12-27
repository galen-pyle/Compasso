// Exercise the two shareable entry points without requesting access to a camera.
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
     const check=async()=>{
       await p.waitForSelector('#dance3d[data-ready=true][data-view=trio]');
       assert.equal(await p.inputValue('#viewAngle'),'trio');
       assert.equal(await p.locator('#trioLabels span:visible').count(),3);
       const box=await p.locator('#dance3d').boundingBox();
       assert.ok(box.width>260&&box.height>160,JSON.stringify(box));
       assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
     };
     await p.goto(origin+'/?flow=123&view=trio'+(width===1366?'&pace=1':''));
     await p.waitForSelector('#pauseMix');
     await check();
     await p.click('#pauseMix');
     if(process.env.COMPASSO_SHOTS)await p.screenshot({path:join(process.env.COMPASSO_SHOTS,'trio-'+width+'.png')});
     for(let n=0;n<3;n++){
       const prev=await p.innerText('#mixProgress');
       await p.click('#nextCall');
       assert.notEqual(await p.innerText('#mixProgress'),prev);
       await check();
     }
     await p.goto(origin+'/?library=vir&view=trio');
     await check();
     assert.equal(await p.inputValue('#sourceLesson'),'vir');
     assert.equal(await p.inputValue('#captureAngles'),'3');
     assert.equal(await p.getAttribute('#studioSource','href'),'https://www.youtube.com/watch?v=5w-7yQX5P1c&t=4s');
     await p.click('[data-study-view="trio"]');
     const seek=await p.inputValue('#demoSeek');
     for(const angle of ['side','trio']){
       await p.click('[data-study-view="'+angle+'"]');
       assert.equal(await p.inputValue('#demoSeek'),seek);
     }
     await check();
     assert.deepEqual(errors,[]);
     await p.close();
     console.log(origin,width,'Three views, full flow and paused study OK');
   }
 }finally{await browser?.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
