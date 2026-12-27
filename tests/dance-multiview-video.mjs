// Optional smoke test: exercise real offline video decoding and Compasso's
// bundled pose model. Synthetic blank frames must never create a dancer.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {extract} from '../tools/mocap/multiview-video.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({args:['--mute-audio']});
let bytes;
try{
  const page=await browser.newPage({offline:true});
  bytes=await page.evaluate(async()=>{
    const c=document.createElement('canvas');
    c.width=480;c.height=320;
    const ctx=c.getContext('2d');
    const recorder=new MediaRecorder(c.captureStream(25),{mimeType:'video/webm;codecs=vp8'});
    const done=new Promise(resolve=>{recorder.ondataavailable=e=>resolve(e.data)});
    recorder.start();
    for(let i=0;i<22;i++){
      ctx.fillStyle='rgb('+i+',0,0)';ctx.fillRect(0,0,c.width,c.height);
      await new Promise(resolve=>setTimeout(resolve,40));
    }
    recorder.stop();
    return [...new Uint8Array(await (await done).arrayBuffer())];
  });
}finally{await browser.close()}
const rows=await extract({name:'dark.webm',mimeType:'video/webm',buffer:Buffer.from(bytes)},{
  size:[480,320],sync:[[0,0],[.8,.8]],labels:[[0,[.3,.5],[.7,.5]],[.8,[.3,.5],[.7,.5]]]
},[.1,.3,.5],20);
assert(rows.length>=6&&rows.every((r,i)=>(!i||r.t>rows[i-1].t)&&!r.lead&&!r.follow));
console.log(rows.length,'offline timestamped pose frames, zero false partners');
