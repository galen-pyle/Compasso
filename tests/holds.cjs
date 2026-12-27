// Browser smoke test for actual contact labels, both menus and the 3D reference.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {join}=require('node:path');
(async()=>{
  const {preview}=await import('../tools/preview.mjs');
  const server=process.env.COMPASSO_URL?null:preview();
  if(server)await new Promise(ok=>server.once('listening',ok));
  const origin=process.env.COMPASSO_URL||'http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({args:['--mute-audio']});
  const errors=[];
  try{
    const p=await browser.newPage({viewport:{width:1366,height:864}});
    p.setDefaultTimeout(13000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])});
    const shot=async name=>{if(process.env.COMPASSO_SHOTS)await p.screenshot({path:join(process.env.COMPASSO_SHOTS,'hold-'+name+'.png')})};
    const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
    await p.goto(origin+'/');
    await p.waitForSelector('#dance3d[data-ready=true]');
    for(const id of ['lessonPick','songlesson']){
      const list=await p.locator('#'+id+' option').evaluateAll(o=>o.map(a=>+a.value));
      assert.deepEqual(list,[19,1,12,2,3,20,6,5,13,11,14,4,7,8,9,16,10,15,17,18])
    }
    const mask=async()=>Number(await p.getAttribute('#dance3d','data-connection'));
    const select=async n=>p.selectOption('#songlesson',String(n));
    const mode=async v=>p.selectOption('#holdChoice',v);
    const seek=async(i,f)=>{
      await p.locator('#mpulse button').nth(i).click();
      await p.locator('#demoSeek').evaluate((node,f)=>{node.value=f;node.dispatchEvent(new Event('input',{bubbles:true}))},f)
    };
    const key=()=>p.evaluate(()=>window.lastDanceFrame.key);
    const feet=()=>p.evaluate(()=>window.lastDanceFrame.pair.map(p=>p.feet));
    for(const n of [1,6,12]){
      await select(n);
      assert.equal(await p.inputValue('#holdChoice'),'embrace');
      assert.equal(await mask(),5,'open embrace '+n);
      const initial=await feet();
      if(n===1){
        await shot('default');
        assert.ok(await p.locator('#mxPlay').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight),'Music play button cropped');
      }
      await mode('hands');assert.equal(await mask(),3);
      assert.notDeepEqual(await feet(),initial);
      await mode('single');assert.equal(await mask(),1);
      await mode('free');assert.equal(await mask(),0);
      await mode('embrace');assert.deepEqual(await feet(),initial)
    }
    await p.selectOption('#viewAngle','hands');
    await select(8);await seek(2,85);
    assert.equal(await key(),'yo');assert.equal(await mask(),2);
    assert.match(await p.getAttribute('#holdGuide','href'),/hold=right/);
    await shot('yo');const y=await feet();
    await mode('free');assert.equal(await mask(),0);
    await mode('auto');assert.equal(await mask(),2);assert.deepEqual(await feet(),y);
    assert.equal(await p.inputValue('#demoSeek'),'85');
    for(const n of [9,16]){
      await select(n);
      const side=n===9?1:2;
      assert.match(await p.innerText('#songSection'),/Drill 1 of 3/);
      assert.equal(await mask(),side);
      await seek(2,50);assert.equal(await mask(),0);
      assert.match(await p.innerText('#holdCue'),/Release/);
      assert.match(await p.getAttribute('#holdGuide','href'),/hold=wifi/);
      await seek(5,90);assert.equal(await mask(),side);
      await mode('free');assert.equal(await mask(),0)
    }
    await select(13);assert.equal(await mask(),3,'start with both hands');
    await seek(2,68);
    assert.ok((await mask())&4,'missing upper back contact');
    await shot('13');
    await seek(5,90);assert.ok((await mask())&3,'missing hand return');
    await select(3);
    await p.click('[data-section="studio"]');
    await p.selectOption('#lessonPick','3');
    await p.click('#nextUnit');assert.equal(await p.inputValue('#lessonPick'),'20');
    await p.click('#prevUnit');assert.equal(await p.inputValue('#lessonPick'),'3');
    console.log('Holds, hand transfers, mirrored release, scrub, learning order and next/back passed');
    await p.click('[data-section="music"]');
    for(const width of [390,320]){
      await p.setViewportSize({width,height:844});
      await select(9);
      await fit();await shot('phone-'+width)
    }
    await p.goto(origin+'/holds.html?hold=right');
    await p.waitForSelector('canvas[data-hold=right]');
    for(const width of [320,390,1366]){
      await p.setViewportSize({width,height:844});
      for(const kind of ['embrace','hands','single','right','crossed','close','shadow','wifi']){
        if(['embrace','hands'].includes(kind))await p.click('[data-hold='+kind+']');
        else await p.selectOption('#others',kind);
        assert.equal(await p.getAttribute('#scene','data-hold'),kind);
        assert.equal(await p.locator('.pin:visible').count(),kind==='wifi'?0:['single','right'].includes(kind)?1:2);
        if(kind==='embrace')await shot('guide-'+width);
        if(kind==='hands')await shot('compare-'+width);
        for(const m of ['over','detail','pair'])await p.click('[data-view='+m+']');
        await fit()
      }
      await p.locator('#scene').press('ArrowRight');await p.locator('#scene').press('Home')
    }
    assert.deepEqual(errors,[]);
    console.log('All 8 hold studies, 3 views, keyboard orbit and responsive checks passed at '+origin)
  }catch(e){console.error(errors.slice(0,3));throw e}
  finally{await browser.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
