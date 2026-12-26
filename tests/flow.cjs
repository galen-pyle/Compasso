// Exercise a real WebGL player at both speeds, including a complete loop.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {join}=require('node:path');
(async()=>{
 const {preview}=await import('../tools/preview.mjs');
 const server=process.env.COMPASSO_URL?null:preview();
 if(server)await new Promise(resolve=>server.once('listening',resolve));
 const origin=process.env.COMPASSO_URL||'http://127.0.0.1:'+server.address().port;
 const errors=[];
 let browser;
 try{
   browser=await chromium.launch({args:['--mute-audio']});
   for(const width of [1366,390]){
     const p=await browser.newPage({viewport:{width,height:860},hasTouch:width<600,isMobile:width<600});
     p.setDefaultTimeout(15000);
     p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
     p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
     const click=id=>p.click('#'+id);
     const shot=async name=>{
       if(process.env.COMPASSO_SHOTS)await p.screenshot({path:join(process.env.COMPASSO_SHOTS,'flow-'+width+'-'+name+'.png')})
     };
     const title=async text=>p.waitForFunction(t=>document.getElementById('songTitle').textContent.toLowerCase().includes(t),text);
     const fit=async()=>assert.deepEqual(await p.evaluate(()=>['html','#flowCue','#flow123','#mixBar','#mixSetup'].filter(s=>{
       const e=document.querySelector(s);return e.clientWidth&&e.scrollWidth>e.clientWidth+1
     })),[]);
     const res=await p.goto(origin+'/?flow=123'+(width===1366?'&pace=1':''),{waitUntil:'domcontentloaded'});
     assert.equal(res.status(),200);
     await p.waitForSelector('#dance3d[data-ready=true]');
     await p.waitForSelector('#pauseMix');
     if(width===1366){
       for(let loop=0;loop<2;loop++){
         for(const name of ['viradinha','lateral','básico']){
            await title(name);
            if(!loop)await shot(name)
         }
       }
     }
     await click('pauseMix');
     assert.equal(await p.innerText('#pauseMix'),'Resume');
     assert.equal(await p.inputValue('#viewAngle'),'pair');
     await fit();await shot('pause');
     for(let n=0;n<3;n++){
       const prev=await p.innerText('#mixProgress');
       await click('nextCall');
       assert.notEqual(await p.innerText('#mixProgress'),prev);
       assert.equal(await p.isVisible('#basicInstead'),false);
     }
     await click('studyLink');
     await p.locator('#linkSeek').press('Home');
     const a=await p.innerText('#songTitle');
     await p.locator('#linkSeek').press('End');
     assert.notEqual(await p.innerText('#songTitle'),a);
     await fit();await shot('study');
     await click('studyLink');await click('endMix');await click('mixMoves');
     await click('partnerMix');await click('selectAllMoves');await click('clearAllMoves');
     await p.selectOption('#mixPace','2');
     await p.selectOption('#mixSound',width===1366?'voice':'quiet');
     await fit();await shot('setup');
     assert(await p.locator('#flow123').evaluate(node=>node.scrollHeight<=node.clientHeight+1),'button text overflow');
     await click('flow123');await p.waitForSelector('#pauseMix');
     await title('básico');await click('pauseMix');await click('nextCall');
     await title('viradinha');await click('endMix');
     await click('mixMoves');assert.equal(await p.locator('#repertoire input:checked').count(),0);
     await p.close();console.log(width+'px · foundation flow, advance, scrub, exit, empty repertoire passed')
   }
   assert.deepEqual(errors,[]);
   console.log('Foundation flow passed at '+origin)
 }finally{await browser?.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
