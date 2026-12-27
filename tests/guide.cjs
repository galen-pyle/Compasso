// Exercise the public Lessons route and the guide in a fresh browser profile.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function check(browser,origin,width){
  const p=await browser.newPage({viewport:{width,height:850},isMobile:width<600,hasTouch:width<600});
  const errors=[];
  p.setDefaultTimeout(15000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
  p.on('popup',()=>errors.push('Unexpected new tab'));
  p.on('download',d=>errors.push('Unexpected download '+d.suggestedFilename()));
  await p.route('**/*',route=>{
    const req=route.request(),url=new URL(req.url());
    if(['data:','blob:'].includes(url.protocol)||
       (url.origin===origin&&['GET','HEAD'].includes(req.method())))return route.continue();
    errors.push(req.method()+' '+url.href);
    return route.abort();
  });
  // Exercise the request button without changing the system clipboard.
  await p.addInitScript(()=>{
    if(location.pathname==='/guide.html')
      navigator.clipboard.writeText=async text=>{window.copiedRequest=text};
  });
  await p.goto(origin+'/');
  await p.waitForSelector('#dance3d[data-ready=true]');
  const expected=await p.locator('#sourceLesson option').evaluateAll(options=>{
    const lessons=Array.from({length:20},()=>[]);
    for(const option of options)lessons[parseInt(option.textContent,10)-1].push(option.value);
    return lessons.map(ids=>ids.sort());
  });
  assert.equal(new Set(expected.flat()).size,22);
  await p.click('[data-section="studio"]');
  assert(await p.locator('#lessonNav').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Lessons navigation overflow');
  await p.click('#lessonNav #studyGuide');
  await p.waitForURL(origin+'/guide.html');
  const rows=p.locator('#list .item');
  await rows.first().waitFor();
  assert.equal(await rows.count(),20);
  const actual=await rows.evaluateAll(items=>items.map(item=>[...item.querySelectorAll('a')].map(a=>{
    const url=new URL(a.href);
    if(url.origin!==location.origin||url.pathname!=='/'||a.target&&a.target!=='_self')return a.href;
    return url.searchParams.get('library');
  }).sort()));
  assert.deepEqual(actual,expected,'Lesson links must follow the teaching order, including both variations');
  const boxes=rows.locator('input[type=checkbox]');
  assert.equal(await boxes.count(),20);
  const progress=async indices=>{
    const checked=await boxes.evaluateAll(inputs=>inputs.flatMap((box,i)=>box.checked?[i]:[]));
    assert.deepEqual(checked,indices);
    assert((await p.innerText('#count')).startsWith(indices.length+' of 20'));
  };
  await progress([]);
  await boxes.first().check();
  // The first visible lesson is spotbasic, stored in the 19th slot.
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('compasso:local:practice.v2')).checks);
  assert.equal(saved[18],true);
  assert.equal(saved.filter(Boolean).length,1);
  await boxes.last().check();
  await progress([0,19]);
  await p.reload();
  await rows.first().waitFor();
  await progress([0,19]);
  await boxes.last().uncheck();
  await progress([0]);
  await p.click('a[href="#record"]');
  await p.click('#copy');
  await p.waitForFunction(()=>window.copiedRequest&&document.querySelector('#msg').innerText.trim());
  assert.match(await p.evaluate(()=>window.copiedRequest),/zouk/i);
  const fit=async()=>{
    const over=await p.evaluate(async()=>{
      await document.fonts.ready;
      return [...document.querySelectorAll('html,body,#list,.item,#copy,#msg')].filter(el=>
        el.clientWidth&&el.scrollWidth>el.clientWidth+1).map(el=>el.id||el.textContent.slice(0,36));
    });
    assert.deepEqual(over,[],'Guide overflow at '+p.viewportSize().width+'px '+over.join(', '));
  };
  await fit();
  if(width===390){
    await p.setViewportSize({width:320,height:850});
    await fit();
    await p.setViewportSize({width,height:850});
  }
  // Open a second variation, not the default lesson, so a lost query fails.
  const key=width===390?'move':'open';
  await rows.locator('a[href*="library='+key+'"]').click();
  await p.waitForSelector('#dance3d[data-ready=true]');
  await p.waitForSelector('#motionLibrary[open]');
  assert.equal(await p.inputValue('#sourceLesson'),key);
  await p.click('[data-section="studio"]');
  await p.selectOption('#lessonPick','19');
  assert(await p.isChecked('#passbox'),'Guide progress did not reach Lessons');
  await p.uncheck('#passbox');
  await p.click('#lessonNav #studyGuide');
  await rows.first().waitFor();
  await progress([]);
  await p.click('a[href="./?library=basic&fit=1"]');
  await p.waitForSelector('#angleFit:visible');
  assert.equal(await p.inputValue('#sourceLesson'),'basic');
  assert.deepEqual(errors,[]);
  await p.close();
}

(async()=>{
  const {preview}=await import('../tools/preview.mjs');
  const server=process.env.COMPASSO_URL?null:preview();
  if(server)await new Promise(resolve=>server.once('listening',resolve));
  const origin=process.env.COMPASSO_URL?new URL(process.env.COMPASSO_URL).origin:'http://127.0.0.1:'+server.address().port;
  let browser;
  try{
    browser=await chromium.launch({args:['--mute-audio']});
    for(const width of [1366,390])await check(browser,origin,width);
    console.log(origin+' · guide, 20 lessons, 22 routes, local progress, copy request, estimator, 3 widths and privacy OK');
  }finally{await browser?.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
