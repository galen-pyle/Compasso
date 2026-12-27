// Runs on a local preview or an explicitly chosen standalone release.
// No camera, recordings, account, or external references are required.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {join}=require('node:path');
async function check(p,width,full){
 const shot=async label=>{
  if(process.env.COMPASSO_SHOTS)await p.screenshot({path:join(process.env.COMPASSO_SHOTS,'study-'+width+'-'+label+'.png')});
 };
 const read=()=>p.locator('#geometryStudy').innerText();
 const activate=async n=>{
  await p.click('#chooseStudy');
  await p.click('[data-example="'+n+'"]');
  assert.equal(await p.inputValue('#songlesson'),String(n));
  assert(await p.isVisible('#demoSeek'));
 };
 const metrics=async()=>{
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const [aligned,finite,fit]=await p.evaluate(()=>{
    const rect=id=>document.getElementById(id).getBoundingClientRect();
    const a=rect('dance3d'),b=rect('studyOverlay'),study=document.getElementById('geometryStudy');
    return [['x','y','width','height'].every(k=>Math.abs(a[k]-b[k])<1),
      !/NaN|undefined|Infinity/.test(study.innerText),
      document.documentElement.scrollWidth<=innerWidth+1&&study.scrollWidth<=study.clientWidth+1]
  });
  assert(aligned,'overlay drift at '+width);
  assert(finite&&fit,'invalid reading or overflow at '+width);
 };
 await p.waitForSelector('#dance3d[data-ready=true]');
 if(full)await p.click('#quickGeometry');else await p.selectOption('#viewAngle','geometry');
 assert.equal(await p.inputValue('#viewAngle'),'geometry');
 await p.click('#chooseStudy');await shot('list');
 await p.keyboard.press('Escape');assert(!(await p.isVisible('#studyList')));
 await activate(1);
 assert.match(await read(),/Push · Slow/);
 assert.match(await read(),/L \d+%/);
 await p.waitForSelector('#studyCursor');
 await metrics();await shot('weight');
 await p.click('#continuous');
 await p.waitForFunction(()=>document.querySelector('#studyPhase').textContent.includes('Redirect'));
 await p.waitForFunction(()=>document.querySelector('#studyPhase').textContent.includes('Settle'));
 await p.click('#demoMove');
 for(const n of [2,3,9,16,18,10]){
   await activate(n);
   await metrics();await shot(n);
   if(n===3)assert.match(await read(),/Chest vs. hips/);
   if(n===18)assert.match(await read(),/foot → shoulders/);
   if(n===10)assert.match(await read(),/foot → lead L wrist/);
   if(n===10||n===18)assert.match(await read(),/3D [\d.]+° · \d+ cm offset/);
 }
 const before=await read();assert.match(before,/\d+ cm/);assert.match(before,/\d+°/);
 await p.locator('#dance3d').press('ArrowRight');
 assert.equal(await read(),before,'orbit changed world measurements');
 await p.click('#stageExpand');
 assert.equal(await p.inputValue('#viewAngle'),'geometry');
 await metrics();await p.click('#stageExpand');
 await p.locator('#mpulse button').first().click();
 assert.match(await read(),/—/,'inactive axis should have no value');
 await p.click('[data-measure=rotation]');await metrics();
 if(full){
   await p.selectOption('#viewAngle','pair');
   assert(!(await p.isVisible('#geometryStudy')));
   await p.selectOption('#viewAngle','geometry');
   for(let lesson=1;lesson<=20;lesson++){
    await p.selectOption('#songlesson',String(lesson));
    await p.locator('#mpulse button').nth(1).click();
    await metrics()
   }
   await p.click('#castOpen');await p.click('#castDialog [data-practice-role=follow]');await p.click('#castDone');
   await activate(3);assert.equal(await p.getAttribute('#dance3d','data-role'),'follow');
   await p.click('#castOpen');await p.click('#castDialog [data-practice-role=both]');await p.click('#castDone');
   await activate(1);assert.equal(await p.getAttribute('#dance3d','data-role'),'both');
   await p.click('#mxPlay');await p.waitForSelector('#mxPlay[data-state=run]');
   await p.waitForFunction(()=>Number(document.querySelector('#songSeek').value)>0);
   await metrics();await p.click('#mxPlay');
 }
 await p.locator('#dance3d').press('Home');
 assert.equal(await p.inputValue('#viewAngle'),'pair');
 assert(!await p.isVisible('#studyOverlay'));
 console.log(width+'px · seven studies, phase changes, orbit, immersion, seek, camera reset OK');
}
(async()=>{
 const {preview}=await import('../tools/preview.mjs');
 const server=process.env.COMPASSO_URL?null:preview();
 if(server)await new Promise(ok=>server.once('listening',ok));
 const origin=process.env.COMPASSO_URL||'http://127.0.0.1:'+server.address().port;
 let browser;const errors=[];
 try{
  browser=await chromium.launch({args:['--mute-audio']});
  for(const width of [1366,390,320,1920]){
    const p=await browser.newPage({viewport:{width,height:width===1920?1080:860},hasTouch:width<600,isMobile:width<600});
    p.setDefaultTimeout(12500);
    p.on('pageerror',e=>errors.push(e.stack||e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
    await p.route('**/*',r=>{
     if(r.request().url().startsWith(origin+'/')||/^(blob|data):/.test(r.request().url()))return r.continue();
     errors.push(r.request().url());return r.abort();
    });
    const res=await p.goto(origin+'/');assert.equal(res.status(),200);
    if(width===390||width===1920)await p.click('#scheme');
    try{await check(p,width,width===1366)}catch(e){console.error(width,errors.slice(0,2),await p.locator('#geometryStudy').innerText());throw e}
    await p.close()
  }
  assert.deepEqual(errors,[]);
  console.log('Geometry passed at '+origin);
 }finally{await browser?.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
