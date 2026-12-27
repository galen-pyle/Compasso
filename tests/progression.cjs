// The 20 teaching positions differ from the stable IDs used by saved dancers.
// An isolated browser context owns each test profile, even on the live site.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {join}=require('node:path');
const ids=[19,1,12,2,3,20,6,5,13,11,14,4,7,8,9,16,10,15,17,18];
const logKey='compasso:local:practice.v2';
const legacy={
  lesson:18,
  notes:Array.from({length:18},(_,i)=>'Saved correction for ID '+(i+1)),
  checks:Array.from({length:18},(_,i)=>i%3===2),
  tiers:Array.from({length:18},(_,i)=>i%3),
  skills:Array.from({length:54},(_,i)=>i%5===0),
  rounds:[{id:1700000000000,n:10,part:1,Note:'Keep the second exit clear.',Pulse:'steady'}]
};
const errors=[];
const read=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),logKey);
const go=(p,section)=>p.click('[data-section="'+section+'"]');
const shot=async(p,name)=>{
  if(process.env.COMPASSO_SHOTS)await p.screenshot({path:join(process.env.COMPASSO_SHOTS,'progression-'+name+'.png')});
};

function verifyMigration(book){
  for(const [field,count,value] of [['notes',2,''],['checks',2,false],['tiers',2,0],['skills',6,false]]){
    assert.deepEqual(book[field],legacy[field].concat(Array(count).fill(value)),field+' stayed attached to the same IDs');
  }
  assert.equal(book.rounds.length,1);
  for(const [k,v] of Object.entries(legacy.rounds[0]))assert.equal(book.rounds[0][k],v,'saved round '+k);
}
async function verifyLog(p){
  await go(p,'plan');
  assert.match(await p.innerText('#pathDone'),/6\s*\/\s*20 lessons.*11\s*\/\s*60 drills/);
  const positions=await p.locator('#pathLines button .num').allTextContents();
  assert.deepEqual(positions.map(Number),ids.map((_,i)=>i+1));
  await p.click('[data-nav="log"]');
  const rows=await p.locator('#ledger .logRow').evaluateAll(rows=>rows.map(r=>({
    id:r.querySelector('textarea').id, note:r.querySelector('textarea').value,
    checked:r.querySelector('input').checked, label:r.querySelector('button').textContent
  })));
  assert.deepEqual(rows.map(x=>x.id),ids.map(id=>'note'+id));
  for(const [i,id] of ids.entries()){
    assert.equal(rows[i].note,legacy.notes[id-1]||'');
    assert.equal(rows[i].checked,legacy.checks[id-1]||false);
    assert.equal(parseInt(rows[i].label,10),i+1);
  }
}
async function traverse(p){
  for(const menu of ['lessonPick','songlesson']){
    assert.deepEqual(await p.locator('#'+menu+' option').evaluateAll(o=>o.map(x=>+x.value)),ids,menu);
  }
  await go(p,'studio');
  const check=async position=>{
    const id=ids[position];
    if(id===1){
      await p.waitForSelector('#practice:not([hidden])');
      for(const name of ['advanceFromOne','backToSpot'])assert.ok(await p.isVisible('#'+name));
      return;
    }
    assert.ok(await p.isVisible('#studio'));
    assert.equal(await p.inputValue('#lessonPick'),String(id));
    assert.ok((await p.innerText('#level')).includes('Lesson '+(position+1)+' of 20'));
    assert.equal(await p.isDisabled('#prevUnit'),position===0);
    assert.equal(await p.isDisabled('#nextUnit'),position===ids.length-1);
    if(id===19||id===20){
      assert.equal(await p.innerText('#stName'),id===19?'Básico no lugar':'Giro simples');
      assert.equal(await p.locator('#studyLadder .segment button').count(),3);
      await p.click('#forwardOne');
      await p.click('#backOne');
      await p.click('#leadStudy summary');
      const stops=p.locator('#landmarks button');
      assert.ok(await stops.count()>=2);
      await stops.first().click();
      assert.equal(await stops.first().getAttribute('aria-pressed'),'true');
      assert.ok((await p.textContent('#leadTip')).trim().length>10);
    }
  };
  await check(0);
  for(let i=1;i<ids.length;i++){
    await p.click(ids[i-1]===1?'#advanceFromOne':'#nextUnit');
    await check(i);
  }
  for(let i=ids.length-2;i>=0;i--){
    await p.click(ids[i+1]===1?'#backToSpot':'#prevUnit');
    await check(i);
  }
}
async function study(p,key){
  const marking=key==='spotbasic',id=marking?'19':'20';
  await p.selectOption('#songlesson',id);
  await p.waitForFunction(key=>window.lastDanceFrame?.key===key,key);
  assert.equal(await p.inputValue('#holdChoice'),marking?'embrace':'auto');
  const connection=async()=>Number(await p.getAttribute('#dance3d','data-connection'));
  assert.ok(await connection());
  if(marking){
    await p.selectOption('#holdChoice','hands');
    assert.equal(await connection(),3);
    await p.selectOption('#holdChoice','embrace');
  }
  await p.selectOption('#holdChoice','free');
  assert.equal(await connection(),0);
  await p.selectOption('#holdChoice',marking?'embrace':'auto');
  if(!await p.isVisible('#sourceLesson'))await p.click('#motionLibrary > summary');
  assert.equal(await p.inputValue('#sourceLesson'),key);
  await p.waitForSelector('#motionSources a');
  assert.equal(await p.locator('#motionSources a').count(),marking?1:2);
  await p.click('[data-study-view="'+(marking?'hips':'hands')+'"]');
  await p.waitForSelector('#demoSeek');
  assert.equal(await p.inputValue('#viewAngle'),marking?'hips':'hands');
  assert.equal(await p.inputValue('#demoSeek'),marking?'82':'47');
  const frame=await p.evaluate(()=>({
    key:window.lastDanceFrame.key,
    feet:window.lastDanceFrame.pair.map(body=>body.feet.flat()),
    dims:[document.querySelector('#dance3d').width,document.querySelector('#dance3d').height]
  }));
  assert.equal(frame.key,key);
  assert.equal(frame.feet.length,2);
  assert.ok(frame.feet.every(v=>v.length===4&&v.every(Number.isFinite)));
  assert.ok(frame.dims.every(v=>v>0));
  assert.ok((await connection())&1,'missing joined hand in '+key);
  await shot(p,key);
}

(async()=>{
  const {preview}=await import('../tools/preview.mjs');
  const server=process.env.COMPASSO_URL?null:preview();
  if(server)await new Promise(resolve=>server.once('listening',resolve));
  const origin=process.env.COMPASSO_URL?new URL(process.env.COMPASSO_URL).origin:'http://127.0.0.1:'+server.address().port;
  let browser;
  try{
    browser=await chromium.launch({args:['--mute-audio']});
    const open=async saved=>{
      const storageState=saved?{cookies:[],origins:[{origin,localStorage:[{name:logKey,value:JSON.stringify(legacy)}]}]}:undefined;
      const p=await browser.newPage({viewport:{width:1366,height:860},storageState});
      p.setDefaultTimeout(18000);
      p.on('pageerror',e=>errors.push(e.message));
      p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
      await p.goto(origin+'/');
      await p.waitForSelector('#dance3d[data-ready=true]');
      return p;
    };
    const saved=await open(true);
    assert.equal(await saved.inputValue('#songlesson'),'18','a returning student resumes the original lesson');
    verifyMigration(await read(saved));
    await verifyLog(saved);
    await saved.fill('#note19','Stay on the same marks.');
    await saved.locator('#ledger .logRow').filter({has:saved.locator('#note20')}).locator('input').check();
    await saved.reload();
    await saved.waitForSelector('#dance3d[data-ready=true]');
    const book=await read(saved);
    assert.deepEqual(book.notes,legacy.notes.concat('Stay on the same marks.',''));
    assert.deepEqual(book.checks,legacy.checks.concat(false,true));
    await saved.close();
    const p=await open(false);
    assert.equal(await p.inputValue('#songlesson'),'19','new student starts with the in-place basic');
    await traverse(p);
    await go(p,'music');
    await study(p,'spotbasic');
    await study(p,'simple');
    await go(p,'plan');
    await p.click('[data-nav="log"]');
    await p.setInputFiles('#inputNotes',{name:'previous.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(legacy))});
    await p.waitForFunction(()=>!document.querySelector('#inputNotes').files.length);
    verifyMigration(await read(p));
    assert.deepEqual(errors,[]);
    console.log(origin+' · 18→20 saved and imported logs, all 20 lessons both directions, both new 3D studies and holds OK');
  }finally{await browser?.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
