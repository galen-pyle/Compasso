// Offline, local files only. The browser decodes frames and runs the same
// bundled CPU pose model as Coach. Audio is never played or extracted.
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createRequire} from 'node:module';
import {assets as root} from './multiview-paths.mjs';

import {identify} from './multiview-core.mjs';
export {identify};
export async function extract(path,view,phase,fps){
  const {chromium}=createRequire(import.meta.url)('playwright');
  const assets={};
  for(const name of ['vision','loader','wasm','pose']){
    const file=new URL('model/'+name+'.bin',root);
    assets[name]=gunzipSync(readFileSync(file)).toString('base64');
  }
  const browser=await chromium.launch({args:['--mute-audio']});
  try{
    const page=await browser.newPage({offline:true});
    await page.setContent('<input type="file"><video muted playsinline></video>');
    await page.setInputFiles('input',path);
    // A seek can land on an earlier frame. Use the decoded presentation
    // timestamp rather than the requested time. Ignore duplicate frames.
    const {size,sync}=view;
    const data=await page.evaluate(async({assets,size,sync,phase,fps})=>{
      const bytes=name=>Uint8Array.fromBase64(assets[name]);
      const blob=(name,type)=>URL.createObjectURL(new Blob([bytes(name)],{type}));
      const sdk=await import(blob('vision','text/javascript'));
      const detector=await sdk.PoseLandmarker.createFromOptions({
        wasmLoaderPath:blob('loader','text/javascript'),
        wasmBinaryPath:blob('wasm','application/wasm')
      },{baseOptions:{modelAssetBuffer:bytes('pose'),delegate:'CPU'},runningMode:'IMAGE',numPoses:2,
         minPoseDetectionConfidence:.5,minPosePresenceConfidence:.5,outputSegmentationMasks:false});
      const video=document.querySelector('video');
      const loaded=new Promise((resolve,reject)=>{
        video.onloadedmetadata=resolve;
        video.onerror=()=>reject(Error('Use a browser-decodable local recording'));
      });
      video.src=URL.createObjectURL(document.querySelector('input').files[0]);
      await loaded;
      if(video.videoWidth!==size[0]||video.videoHeight!==size[1])throw Error('Video dimensions differ from camera calibration');
      const map=t=>{
        const i=sync.findIndex(p=>p[0]>=t);
        if(i<0||t<sync[0][0])throw Error('Clip does not cover required sync events');
        if(!i)return sync[0][1];
        const [a,b]=sync[i-1],[c,d]=sync[i];
        return b+(t-a)*(d-b)/(c-a);
      };
      const start=map(phase[0]),end=map(phase.at(-1));
      if(!(start>=0&&end<=video.duration&&end>start&&end-start<65&&fps>=12&&fps<=60))throw Error('Invalid clip range or sample rate');
      const rows=[];
      for(let seek=Math.max(0,start-.08);seek<Math.min(video.duration,end+.1);seek+=1/Math.max(24,fps)){
        const t=await new Promise((resolve,reject)=>{
          const timer=setTimeout(()=>reject(Error('Missing decoded frame timestamp')),8000);
          video.requestVideoFrameCallback((_,m)=>{clearTimeout(timer);resolve(m.mediaTime)});
          video.currentTime=seek;
        });
        if(rows.length&&t<=rows.at(-1).t+1e-6)continue;
        const raw=detector.detect(video);
        const pts=raw.landmarks.map(p=>[11,12,13,14,15,16,23,24,25,26,27,28,29,30,31,32].map(i=>
          [p[i].x,p[i].y,Math.min(1,Math.max(0,p[i].visibility??0))]));
        rows.push({t,pts});
      }
      detector.close();
      return rows;
    },{assets,size,sync,phase,fps});
    return identify(data,view.labels);
  }finally{await browser.close()}
}
