// Works with a fresh local or live standalone session. No camera or microphone.
const assert=require('node:assert/strict');
module.exports=async function hands(p,shot){
  await p.selectOption('#songlesson','1');
  await p.selectOption('#viewAngle','hands');
  const canvas=p.locator('#dance3d');
  await p.waitForSelector('#dance3d[data-hands="2"]');
  if(shot)await shot('basic',canvas);
  await p.click('#stageExpand');
  assert.equal(await p.inputValue('#viewAngle'),'hands');
  await p.click('#stageExpand');
  for(const [lesson,count,seek,name] of [[2,2,60,'inside'],[3,0,80,'lateral'],[10,3,80,'arch'],[11,4,70,'elastic']]){
    await p.selectOption('#songlesson',String(lesson));
    await p.locator('#mpulse button').nth(count).click();
    await p.locator('#demoSeek').evaluate((slider,n)=>{
      slider.value=n;slider.dispatchEvent(new Event('input',{bubbles:true}));
    },String(seek));
    await p.waitForFunction(()=>typeof window.lastDanceFrame.motion?.track==='function');
    assert.equal(await p.inputValue('#viewAngle'),'hands');
    const n=Number(await canvas.getAttribute('data-hands'));
    if(name==='arch')assert.equal(n,1,'one overhead grip');
    if(name==='elastic')assert.equal(n,2,'both elastic grips');
    if(shot)await shot(name,canvas);
  }
  await p.selectOption('#viewAngle','hips');
  assert.equal(await canvas.getAttribute('data-hands'),null);
  await p.selectOption('#viewAngle','pair');
  await p.selectOption('#songlesson','9');
  const lib=p.locator('#motionLibrary');
  await lib.locator(':scope > summary').click();
  await p.waitForFunction(()=>document.querySelector('#motionReference').textContent.includes('Kadu'));
  assert.match(await p.innerText('#motionReference'),/Kadu & Larissa/);
  const paired=lib.locator('#partnerStudy');
  assert.equal(await paired.isVisible(),false);
  await p.selectOption('#songlesson','2');
  await paired.waitFor({state:'visible'});
  assert.deepEqual(await paired.locator('a').evaluateAll(links=>links.map(l=>l.href)),[
    'https://www.youtube.com/watch?v=75p-VtkLgyg&t=92s',
    'https://www.youtube.com/watch?v=rATfcVprcQs&t=89s'
  ]);
  await p.selectOption('#songlesson','9');
  await paired.waitFor({state:'hidden'});
  await p.click('#theoryShelf summary');
  assert.equal(await p.locator('#theoryShelf a').count(),8);
  // UFPA serves the PDF from a repository endpoint ending in /content.
  assert.equal(await p.locator('#theoryShelf a[href*=".pdf"],#theoryShelf a[href*="bdm.ufpa.br"][href*="/content"]').count(),5);
  for(const site of ['www.peb.ufrj.br','bathzouk.co.uk','bdm.ufpa.br'])
    assert.equal(await p.locator('#theoryShelf a[href*="'+site+'"]').count(),1);
  assert(await lib.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'overflow in motion library');
  if(shot)await shot('library',lib);
  await lib.locator(':scope > summary').click();
  console.log('Hand view, immersion, grip changes, scrub, lesson references and reading list OK');
};
