// Exercise guide edits on a private example profile without touching a real practice history.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {join}=require('node:path');
const key='compasso:local:practice.v2';
const sample={
  lesson:2,notes:Array.from({length:18},(_,i)=>'Correction '+i),
  checks:Array.from({length:18},(_,i)=>i===1),
  tiers:Array.from({length:18},(_,i)=>i%3),skills:Array.from({length:54},(_,i)=>i%2===0),
  rounds:[{id:1700000000000,n:10,part:1,Note:'Continue into the exit.',Pulse:'steady'}]
};
(async()=>{
 const {preview}=await import('../tools/preview.mjs');
 const server=process.env.COMPASSO_URL?null:preview();
 if(server)await new Promise(r=>server.once('listening',r));
 const origin=process.env.COMPASSO_URL||'http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({args:['--mute-audio']});
 try{
  const p=await browser.newPage({viewport:{width:1090,height:815}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(16000);
  const shot=async name=>{
   if(!process.env.COMPASSO_SHOTS)return;
   await p.evaluate(()=>document.fonts.ready);
   await p.screenshot({path:join(process.env.COMPASSO_SHOTS,'guide-'+name+'.png')});
  };
  const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  await p.goto(origin+'/guide.html');
  await shot('dark');
  await p.evaluate(([k,old])=>{
    localStorage.setItem(k,JSON.stringify(old));
    localStorage.setItem('compasso:local:compasso-scheme','light');
  },[key,sample]);
  await p.setViewportSize({width:390,height:844});
  await p.reload();
  await shot('light');
  assert.equal(await p.locator('html').getAttribute('data-theme'),'light');
  const boxes=p.locator('#list input');
  assert(await boxes.nth(3).isChecked());
  await boxes.nth(1).check();
  const updated=await read();
  for(const field of ['notes','tiers','skills','rounds'])assert.deepEqual(updated[field].slice(0,sample[field].length),sample[field]);
  assert.deepEqual(updated.checks,[true,true,...Array(18).fill(false)]);
  await p.setViewportSize({width:1090,height:815});
  await p.click('.back');
  await p.waitForSelector('#studyGuide:visible');
  await shot('nav');
  await p.click('[data-section="music"]');
  await p.click('#mixMoves');
  assert(await p.isChecked('#repertoire input[value="1"]'));
  assert(await p.isChecked('#repertoire input[value="2"]'));
  await p.uncheck('#repertoire input[value="1"]');
  await p.goto(origin+'/guide.html');
  assert.equal(await boxes.nth(1).isChecked(),false);
  assert.equal(await boxes.nth(3).isChecked(),true);
  // A malformed log should never be overwritten with an empty one.
  await p.evaluate(k=>localStorage.setItem(k,'{broken'),key);
  await p.reload();
  assert(await boxes.first().isDisabled());
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),'{broken');
  assert.deepEqual(errors,[]);
  console.log(origin+' · legacy notes, skills, tiers and rounds preserved, Dance Mix both directions, return navigation, light theme and invalid-log protection OK');
 }finally{await browser.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
