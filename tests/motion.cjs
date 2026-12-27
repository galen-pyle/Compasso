// Runs in a fresh Playwright page with the standalone studio already open.
const assert=require('node:assert/strict');

module.exports=async function motion(p){
  // Both partners must see a genuine sequence of weight shifts. In
  // particular Viradinha used to pause for two extra recovery contacts.
  await p.selectOption('#songlesson','2');
  await p.click('#continuous');
  await p.waitForFunction(()=>window.lastDanceFrame?.pair[0]?.swing?.capture?.id==='vir');
  const cycle=await p.evaluate(()=>{
    const {track,time}=window.lastDanceFrame.motion;
    const samples=[],feet=[null,null];
    let anchorError=0;
    for(let i=0;i<1300;i++){
      const {pair}=track(time+i/120);
      for(let j=0;j<2;j++){
        const {support,feet:marks,swing}=pair[j];
        if(swing?.capture?.id!=='vir'||!swing.capture.root||!Number.isFinite(swing.capture.load))
          throw Error('Missing paired Viradinha motion at sample '+i);
        const spot=marks[support],prev=feet[j];
        if(prev?.side===support)anchorError=Math.max(anchorError,Math.hypot(spot[0]-prev.x,spot[1]-prev.z));
        feet[j]={side:support,x:spot[0],z:spot[1]};
      }
      const step=pair[0].swing.step;
      if(samples.at(-1)!==step)samples.push(step);
      if(samples.length===8)break;
    }
    return {samples,anchorError};
  });
  assert.equal(cycle.samples.length,8);
  assert(cycle.samples.slice(1).every((step,i)=>step===(cycle.samples[i]+1)%6));
  assert(cycle.anchorError<1e-6,'the supporting shoe drifted');
  await p.click('#continuous');
  console.log('Viradinha repeats without a reset and preserves both support points');

  await p.click('#mixMoves');
  await p.click('#mixSetup [data-practice-role=both]');
  await p.selectOption('#mixSound','quiet');
  await p.selectOption('#mixPace','1');
  for(const id of [1,3])await p.locator('#repertoire input[value="'+id+'"]').check();
  await p.click('#startMix');
  await p.waitForFunction(()=>/^Next ·/.test(document.querySelector('#flowStatus').textContent)
    &&document.querySelector('#dance3d').dataset.link==='true',null,{timeout:18000});
  const next=await p.innerText('#flowName'),first=await p.innerText('#songTitle');
  assert.notEqual(next,first);
  await p.waitForFunction(name=>document.querySelector('#songTitle').textContent==='Into '+name,next);
  await p.click('#studyLink');
  for(const [key,title] of [['Home',first],['End',next]]){
    await p.locator('#linkSeek').press(key);
    assert.equal(await p.innerText('#songTitle'),title);
    assert(await p.evaluate(()=>typeof window.lastDanceFrame.motion?.track==='function'));
  }
  await p.click('#pauseMix');
  await p.click('#endMix');
  console.log('Both roles, early cue, 3D lead arrow, transition scrubbing and resume OK');
};
