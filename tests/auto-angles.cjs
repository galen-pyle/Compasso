// Real Chromium WebM capture, preview, seeking, stereo fit and playback.
// Only detector.detect is substituted. No camera, performer footage or audio.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function makeClips({poses,views}){
  const detector=await compassoPose();
  const original=detector.detect;
  window.restoreDetector=()=>{detector.detect=original};
  const labels=[11,12,13,14,15,16,23,24,25,26,27,28,29,30,31,32];
  const cameras=views.map(({width,angle,start})=>{
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=width*9/16;
    const ctx=canvas.getContext('2d');
    const stream=canvas.captureStream();
    const movie=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8'});
    const bytes=new Promise((resolve,reject)=>{
      movie.ondataavailable=async e=>resolve([...new Uint8Array(await e.data.arrayBuffer())]);
      movie.onerror=e=>reject(e.error);
    });
    const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
    const frames=poses.map(pair=>pair.map(person=>person.map(([x,y,z])=>{
      const f=860/(4-s*x-c*z);
      return {x:.5+f*(c*x-s*z)/1280,y:.5-f*(y-1)/720,visibility:.99};
    })));
    return {canvas,ctx,stream,movie,bytes,frames,start};
  });
  // Write a seven-bit frame index into each image. Seeking to a requested
  // time can return a different decoded frame, especially on a busy CPU.
  const code=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  window.samples=[0,0];
  detector.detect=video=>{
    const v=cameras.findIndex(({canvas})=>canvas.width===video.videoWidth&&canvas.height===video.videoHeight);
    if(v<0||!video.muted||!video.src.startsWith('blob:'))throw Error('Expected a local, muted video');
    code.drawImage(video,0,0,56,8,0,0,56,8);
    const scan=code.getImageData(0,4,56,1).data;
    let index=0;
    for(let i=0;i<7;i++)if(scan[4*(i*8+4)]>127)index|=1<<i;
    const expand=points=>{
      const result=Array(33).fill({x:0,y:0,z:0,visibility:0});
      points.forEach((p,i)=>result[labels[i]]=p);
      return result;
    };
    const landmarks=cameras[v].frames[index].map(expand);
    const worldLandmarks=poses[index].map(person=>expand(person.map(([x,y,z])=>({x,y,z,visibility:.99}))));
    if(++window.samples[v]%2){landmarks.reverse();worldLandmarks.reverse()}
    return {landmarks,worldLandmarks};
  };
  cameras.forEach(({movie})=>movie.start());
  const begin=performance.now();
  for(let t=0;t<3.7;t=(performance.now()-begin)/1000){
    for(const {canvas,ctx,frames,start} of cameras){
      const n=Math.round((t-start+1)*frames.length)%frames.length;
      ctx.fillStyle='#151824';ctx.fillRect(0,0,canvas.width,canvas.height);
      for(let i=0;i<7;i++){
        ctx.fillStyle=n&(1<<i)?'white':'black';
        ctx.fillRect(i*8,0,8,8);
      }
      frames[n].forEach((person,i)=>{
        ctx.fillStyle=i?'orange':'cyan';
        for(const p of person)ctx.fillRect(p.x*canvas.width,p.y*canvas.height,5,5);
      });
    }
    await new Promise(requestAnimationFrame);
  }
  for(const {movie,stream} of cameras){
    movie.stop();stream.getTracks().forEach(t=>t.stop());
  }
  return Promise.all(cameras.map(c=>c.bytes));
}

(async()=>{
  const {pose}=await import('../tools/mocap/multiview-fixture.mjs');
  const {preview}=await import('../tools/preview.mjs');
  const server=process.env.COMPASSO_URL?null:preview();
  if(server)await new Promise(r=>server.once('listening',r));
  const base=process.env.COMPASSO_URL||'http://127.0.0.1:'+server.address().port;
  let browser;
  try{
    browser=await chromium.launch({args:['--mute-audio']});
    const p=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('download',d=>errors.push('Download '+d.suggestedFilename()));
    p.on('websocket',s=>errors.push('WebSocket '+s.url()));
    p.on('request',r=>{
      if(!r.url().startsWith('http'))return;
      if(new URL(r.url()).origin!==new URL(base).origin||!['GET','HEAD'].includes(r.method())||r.postData())
        errors.push(r.method()+' '+r.url());
    });
    await p.goto(base+'/?library=basic&fit=1');
    await p.waitForSelector('#dance3d[data-ready=true]');
    await p.waitForSelector('#angleFit:visible');
    if(process.env.COMPASSO_SHOTS)await p.locator('#angleFit').screenshot({path:process.env.COMPASSO_SHOTS+'/estimate.png'});
    assert.equal(await p.inputValue('#sourceLesson'),'basic');
    const snapshot=()=>p.evaluate(()=>JSON.stringify(window.CompassoLibrary.lessons.basic));
    const before=await snapshot();
    const views=[{width:640,angle:0,start:.20},{width:800,angle:55,start:.35}];
    const poses=Array.from({length:120},(_,n)=>[pose(n/120,1),pose(n/120,-1)]);
    const clips=await p.evaluate(makeClips,{poses,views});
    assert.notDeepEqual(clips[0],clips[1]);
    for(const [i,id] of ['A','B'].entries()){
      await p.setInputFiles('#fitFiles'+id,{name:id+'.webm',mimeType:'video/webm',buffer:Buffer.from(clips[i])});
      await p.waitForSelector('#fitSeek'+id+':visible');
      assert(await p.isDisabled('#fitRun'));
      const mark=async(kind,t)=>{
        await p.fill('#fitSeek'+id,String(t));
        await p.click('#fit'+kind+id);
      };
      await mark('Start',views[i].start);
      await mark('End',views[i].start);
      assert.match(await p.innerText('#fitMessage'),/start before the end/i);
      assert(await p.isDisabled('#fitRun'));
      await mark('End',views[i].start+3);
      await p.selectOption('#fitLead'+id,'right');
    }
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await p.click('#fitRun');
    await p.waitForFunction(()=>window.samples[0]>1);
    assert(await p.isDisabled('#fitClear'));
    await p.click('#fitRun');
    await p.waitForSelector('#angleFit[aria-busy="false"]');
    assert.match(await p.innerText('#fitMessage'),/cancel/i);
    assert.equal(await snapshot(),before);
    await p.click('#fitRun');
    await p.waitForSelector('#angleFit[aria-busy="false"]',{timeout:60000});
    const message=await p.innerText('#captureMessage');
    assert.match(message,/Estimated angles · relative 3D.*°/,message+' '+await p.innerText('#fitMessage'));
    const report=await p.evaluate(()=>window.CompassoLibrary.lessons.basic.multiview.report);
    assert.equal(report.estimate.calibrated,false);
    assert.equal(report.estimate.scale,'torso-relative');
    assert.equal(report.wristPairs,undefined);
    assert(Math.abs(report.estimate.angleDeg-55)<2,JSON.stringify(report.estimate));
    assert(report.estimate.heldOutFrames>=6);
    for(const role of ['lead','follow']){
      assert(report.coverage[role].ankles>=report.total*.4);
      assert(report.coverage[role].wrists>=report.total*.25);
    }
    for(const view of ['side','hips','hands']){
      await p.click('[data-study-view="'+view+'"]');
      await p.waitForFunction(()=>window.lastDanceFrame?.key==='basic'&&
        window.lastDanceFrame.pair.every(a=>a.feet.flat().every(Number.isFinite)&&Number.isFinite(a.swing?.capture?.sway)));
    }
    // A failed replacement must leave the running preview intact.
    const previewMotion=await snapshot();
    assert.notEqual(previewMotion,before);
    await p.fill('#fitSeekB','2.8');
    await p.click('#fitEndB');
    await p.click('#fitRun');
    await p.waitForSelector('#angleFit[aria-busy="false"]');
    assert.match(await p.innerText('#fitMessage'),/durations differ/i);
    assert.equal(await snapshot(),previewMotion);
    // These videos contain dots only. The real local model must leave the
    // previous preview intact when no human is visible.
    await p.evaluate(()=>window.restoreDetector());
    await p.fill('#fitSeekB',String(views[1].start+3));
    await p.click('#fitEndB');
    await p.click('#fitRun');
    await p.waitForSelector('#angleFit[aria-busy="false"]',{timeout:60000});
    assert.match(await p.innerText('#fitMessage'),/clear frames|visible/i);
    assert.equal(await snapshot(),previewMotion);
    await p.click('#fitClear');
    assert(await p.isHidden('#fitActions'));
    assert(await p.evaluate(()=>['A','B'].every(id=>!document.getElementById('fitVideo'+id).src&&
      !document.getElementById('fitFiles'+id).files.length)));
    assert.equal(await snapshot(),previewMotion);
    await p.click('#clearCapture');
    assert.equal(await snapshot(),before);
    assert(await p.isHidden('#captureStatus'));
    assert.deepEqual(errors,[]);
    console.log(base+' · two synthetic WebMs, local trims and cancel, '+report.estimate.angleDeg+'° of 55°, both roles, inspect, restore and privacy OK');
  }finally{await browser?.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
