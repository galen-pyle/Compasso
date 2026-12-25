// Optional browser smoke test. No real camera, account or network service.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {join}=require('node:path');
const shots=process.env.COMPASSO_SHOTS;
(async()=>{
 const {preview}=await import('../tools/preview.mjs');
 const server=preview();
 await new Promise(resolve=>server.once('listening',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 const errors=[];
 let browser;
 try{
   browser=await chromium.launch({args:['--mute-audio']});
   async function open(){
     const p=await browser.newPage({viewport:{width:1366,height:860}});
     p.setDefaultTimeout(9000);
     p.on('pageerror',e=>errors.push(e.stack||e.message));
     p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
     p.on('console',c=>{if(c.type()==='error'&&/policy|Refused|blocked by/i.test(c.text()))errors.push(c.text().slice(0,300))});
     await p.route('**/*',r=>{
       const u=new URL(r.request().url());
       if((u.origin===base&&!u.pathname.startsWith('/api/'))||/^(data|blob):/.test(u.protocol))return r.continue();
       errors.push('Unexpected request to '+u.origin+u.pathname);return r.abort();
     });
     await p.goto(base+'/');
     await p.waitForSelector('#dance3d[data-ready="true"]');
     assert.equal(await p.locator('#siteNav,#online,#ytArea,iframe').count(),0);
     return p;
   }
   const closeup=await open();
   await require('./hands.cjs')(closeup);
   await closeup.close();
   const rehearsal=await open();
   await require('./motion.cjs')(rehearsal);
   await rehearsal.close();
   const p=await open();
   const go=async(page,key)=>page.click('[data-section="'+key+'"]');
   const log=async page=>{await go(page,'plan');await page.click('[data-nav="log"]')};
   for(const [id,n] of [['songlesson',18],['coMusic',3],['joinSong',3]]){
     assert.equal(await p.locator('#'+id+' option').count(),n,id);
   }
   await p.selectOption('#songlesson','11');
   await p.click('#continuous');
   await p.waitForFunction(()=>window.lastDanceFrame?.pair?.[0]?.swing?.capture?.id==='elastic');
   if(shots)await p.screenshot({path:join(shots,'Compasso.png')});
   await p.click('#continuous');
   console.log('Standalone root, 3D motion and 18 lessons OK');
   await p.click('#openLibrary');
   assert.equal(await p.locator('#albumrow .songtile').count(),3);
   await p.click('#myfiles');
   await p.waitForSelector('label[for="tuneFile"]');
   await p.click('#offline');
   await p.locator('#albumrow .songtile').nth(1).click();
   assert.match(await p.innerText('#trackName'),/Janela de Sol/i);
   await p.click('#mxPlay');
   await p.waitForSelector('#mxPlay[data-state="run"]');
   await p.waitForFunction(()=>Number(document.querySelector('#songSeek').value)>0);
   await p.click('#mxPlay');
   await p.locator('#songSeek').press('ArrowRight');
   assert.equal(await p.getAttribute('#mxPlay','aria-label'),'Resume');
   await p.click('#mixMoves');
   await p.click('#selectAllMoves');
   assert.match(await p.innerText('#mixCount'),/18/);
   await p.click('#partnerMix');
   assert.match(await p.innerText('#mixCount'),/10/);
   await p.click('#closeMix');
   await p.click('#playJam');
   await p.waitForSelector('#jamSetup');
   await p.click('#quitJam');
   console.log('Local library, mixes and rhythm game setup OK');
   await p.check('#saveMove');
   await log(p);
   await p.fill('#note11','Breathe on the way back.');
   const download=p.waitForEvent('download');
   await p.click('#export');
   const copy=await (await download).path();
   const guest=await open();
   await log(guest);
   assert.equal(await guest.inputValue('#note11'),'');
   await guest.fill('#note1','Keep this note.');
   await guest.setInputFiles('#inputNotes',copy);
   await guest.waitForFunction(()=>document.querySelector('#note11').value.includes('Breathe'));
   await guest.reload();
   await log(guest);
   assert.equal(await guest.inputValue('#note1'),'Keep this note.');
   assert.equal(await guest.inputValue('#note11'),'Breathe on the way back.');
   assert(await guest.locator('#ledger .logRow').nth(10).locator('input').isChecked());
   await guest.setInputFiles('#inputNotes',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('bad')});
   await guest.waitForFunction(()=>document.querySelector('#saveText').textContent.includes('unchanged'));
   assert.equal(await guest.inputValue('#note11'),'Breathe on the way back.');
   const legacy={notes:Array(10).fill(''),checks:Array(10).fill(false)};
   legacy.notes[2]='Older practice note';legacy.checks[2]=true;
   async function upload(log){
     await guest.setInputFiles('#inputNotes',{name:'Zouk-practice-log.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(log))});
     await guest.waitForFunction(()=>!document.querySelector('#inputNotes').files.length);
   }
   await upload(legacy);await upload(legacy);
   assert.equal(await guest.inputValue('#note3'),legacy.notes[2]);
   legacy.notes[2]='x'.repeat(6000);
   await upload(legacy);
   assert.equal(await guest.inputValue('#note3'),'Older practice note');
   assert.match(await guest.innerText('#saveText'),/6,000/);
   await guest.close();
   console.log('Two isolated profiles and practice log transfer OK');
   await go(p,'studio');await go(p,'coachRoom');
   assert(await p.evaluate(async()=>{
     const x={n:2,r:0,stretch:2,song:0,size:452,origin:.2};
     const name=takeName(x);
     const read=name=>takeConfig({name,size:x.size},course,3);
     const model=await compassoPose();
     const blank=document.createElement('canvas');
     const count=model.detect(blank).landmarks.length;model.close();
     return count===0&&name.includes('-S5-')&&read(name)?.song===0&&read(name.replace('-S5-','-S1-'))===null;
   }));
   console.log('Coach recording IDs and on-device detection on a blank canvas OK');
   await go(p,'music');await p.click('#scheme');
   await p.reload();await p.waitForSelector('#dance3d[data-ready="true"]');
   assert.equal(await p.getAttribute('html','data-theme'),'light');
   for(const width of [1280,768,390,320]){
     await p.setViewportSize({width,height:844});
     await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Page overflow at '+width);
     assert(await p.isVisible('#dance3d'));
   }
   console.log('Persisted theme and 320–1280px layouts OK');
   assert.deepEqual(errors,[]);
 }catch(error){if(errors.length)console.error(errors.slice(0,5));throw error}
 finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
