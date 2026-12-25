// One local, video-only dance round. Opening the lens, starting a take and
// keeping the finished video are intentionally separate actions.
function createJamCamera({video,onFrame,onError}){
 const formats=['video/mp4;codecs=avc1.42001f','video/mp4','video/webm;codecs=vp8','video/webm'];
 const hasFrames=typeof video.requestVideoFrameCallback==='function';
 let active=null,finishing=null;

 function canRecord(){
   return typeof MediaRecorder==='function'&&
     (!MediaRecorder.isTypeSupported||formats.some(type=>MediaRecorder.isTypeSupported(type)))
 }
 function interrupt(s,message){
   if(active!==s)return;
   const opening=s.cancel;
   if(opening)opening(new Error(message));
   discard();
   if(!opening)onError(message)
 }

 // Runs in a classic Blob worker. The only input after setup is the
 // transferred video frame; only the landmarks needed for scoring return.
 function poseThread(load){
   let detector;
   self.onmessage=async({data})=>{
     try{
       if(!detector){
         detector=await load(data);
         self.postMessage(true)
       }else{
         const {landmarks,worldLandmarks}=detector.detect(data);
         self.postMessage({landmarks,worldLandmarks})
       }
     }catch{self.postMessage(null)}
     finally{data.close?.()}
   }
 }
 function backgroundDetector(){
   const code='('+poseThread.toString()+')('+compassoPose.load.toString()+')';
   const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
   let worker,waiting,timer;
   try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
   function close(){
     worker?.terminate();worker=null;clearTimeout(timer);
     waiting?.reject();waiting=null
   }
   worker.onerror=e=>{e.preventDefault();close()};
   worker.onmessageerror=close;
   worker.onmessage=({data})=>{
     if(!data){close();return}
     clearTimeout(timer);waiting?.resolve(data);waiting=null
   };
   function send(data,ms,transfer=[]){
     return new Promise((resolve,reject)=>{
       if(!worker){reject();return}
       waiting={resolve,reject};
       timer=setTimeout(close,ms);
       worker.postMessage(data,transfer)
     })
   }
   return {
     ready:()=>send(document.baseURI,12000),
     async detect(){
       if(!worker)throw Error('Worker unavailable');
       const image=await createImageBitmap(video);
       try{return await send(image,1800,[image])}
       finally{image.close()}
     },
     close
   }
 }

 async function localDetector(s){
   s.requestedModel=true;
   const model=await compassoPose();
   if(active!==s){
     // Coach and a new round can be waiting on the same pose loader.
     if(!active?.requestedModel&&(typeof page==='undefined'||page!=='coachRoom'))model.close();
     return
   }
   s.model=model
 }
 function scan(s){
   let lastTime=-1,lastStamp=-1,next=0;
   function request(){
     s.frame=hasFrames?video.requestVideoFrameCallback(read):requestAnimationFrame(read)
   }
   async function read(_,meta){
     if(active!==s)return;
     const time=meta?.mediaTime??video.currentTime;
     const now=performance.now();
     if(!s.paused&&video.readyState>=2&&video.videoWidth&&time!==lastTime&&now>=next){
       lastTime=time;
       let pose;
       const generation=s.generation;
       // Only request another frame after this one completes. A slow
       // detector drops frames instead of accumulating old movements.
       try{
         if(s.thread){
           try{pose=await s.thread.detect()}
           catch{
             if(active!==s)return;
             s.thread.close();s.thread=null;
             await localDetector(s);
             if(active===s)request();
             return
           }
           if(active!==s)return;
           if(generation!==s.generation){request();return}
         }else pose=s.model.detect(video)
       }catch{interrupt(s,'Tracking stopped. Try the camera again or play without it.');return}
       // Timestamp the input, not the end of a slow CPU inference. Give the
       // 3D scene room for at least one render between synchronous detections.
       next=s.thread?now+60:Math.max(now+60,performance.now()+18);
       const captured=meta?.captureTime;
       const measured=Number.isFinite(captured)&&captured<=now&&now-captured<350;
       const stamp=measured?captured:now;
       if(stamp>lastStamp){lastStamp=stamp;onFrame(stamp/1000,pose,measured?now-stamp:null)}
     }
     if(active===s)request()
   }
   request()
 }

 async function prepare(s){
   let stream;
   try{
     stream=await navigator.mediaDevices.getUserMedia({
       audio:false,
       video:{facingMode:'user',width:{ideal:848},height:{ideal:640},frameRate:{ideal:30}}
     })
   }catch(error){
     if(error.name==='NotAllowedError')throw new Error('Camera access is off. Allow it in your browser or play without a camera.');
     throw new Error('Camera unavailable. Close other camera apps and try again.')
   }
   // A browser permission sheet can outlive the game that opened it.
   if(active!==s){stream.getTracks().forEach(track=>track.stop());return}
   s.stream=stream;
   const track=stream.getVideoTracks()[0];
   if(!track||track.readyState==='ended')throw new Error('Camera disconnected. Try connecting it again.');
   track.onended=()=>interrupt(s,'Camera disconnected. Connect it again to restart.');
   video.muted=true;video.playsInline=true;video.srcObject=stream;
   try{await video.play()}
   catch{throw new Error('The camera preview could not start. Try opening it again.')}
   if(active!==s)return;
   if(compassoPose.load&&typeof Worker==='function'&&typeof OffscreenCanvas==='function'&&typeof createImageBitmap==='function'){
     try{s.thread=backgroundDetector();await s.thread.ready()}
     catch{s.thread?.close();s.thread=null}
     if(active!==s)return
   }
   if(!s.thread){
     try{await localDetector(s)}
     catch{throw new Error('Tracking could not start. Check your connection and try again, or play without a camera.')}
     if(active!==s)return
   }
   s.ready=true;
   scan(s)
 }

 async function open(){
   discard();
   if(!navigator.mediaDevices?.getUserMedia)throw new Error('Use a recent browser on HTTPS for camera tracking.');
   const s=active={generation:0};
   window.addEventListener('pagehide',discard);
   const cancelled=new Promise((_,reject)=>{s.cancel=reject});
   try{await Promise.race([prepare(s),cancelled])}
   catch(error){if(active===s)discard();throw error}
   finally{s.cancel=null}
 }

 function record(){
   const s=active;
   if(!s?.ready||s.paused||s.take||!canRecord())return false;
   // Prefer MP4 for reliable seek metadata in a short, locally recorded clip.
   for(const type of formats){
     if(MediaRecorder.isTypeSupported&&!MediaRecorder.isTypeSupported(type))continue;
     try{
       const recorder=new MediaRecorder(s.stream,{mimeType:type,videoBitsPerSecond:2200000});
       const chunks=[];
       let bytes=0;
       const take={recorder};
       take.result=new Promise(resolve=>{
         take.finish=blob=>{
           if(finishing===take)finishing=null;
           if(!active&&!finishing)window.removeEventListener('pagehide',discard);
           clearTimeout(take.timer);
           recorder.ondataavailable=recorder.onerror=recorder.onstop=null;
           chunks.length=0;resolve(blob)
         }
       });
       recorder.ondataavailable=event=>{
         if(!event.data?.size)return;
         bytes+=event.data.size;
         if(bytes>48*1024*1024){
           if(active===s)interrupt(s,'Recording limit reached. Start a new round.');
           else take.finish(null);
           return
         }
         chunks.push(event.data)
       };
       recorder.onerror=()=>{
         if(active===s)interrupt(s,'Recording stopped. Try playing with recording off.');
         else take.finish(null)
       };
       recorder.onstop=()=>{
         if(active===s){interrupt(s,'Recording ended early. Start a new round.');return}
         take.finish(chunks.length?new Blob(chunks,{type:recorder.mimeType||type}):null)
       };
       recorder.start(1000);s.take=take;
       return true
     }catch{/* Some browsers advertise codecs they cannot initialize. */}
   }
   return false
 }

 function setPaused(paused){
   const s=active;
   if(!s||!!s.paused===paused)return;
   s.paused=paused;s.generation++;
   const rec=s.take?.recorder;
   if(!rec)return;
   try{if(paused)rec.pause();else rec.resume()}
   catch{interrupt(s,'The recording could not pause or resume. Start a new round.')}
 }

 function release(save){
   const s=active;
   if(!s)return;
   active=null;
   s.cancel?.(new DOMException('Camera closed.','AbortError'));
   if(s.frame!=null){
     if(hasFrames)video.cancelVideoFrameCallback(s.frame);
     else cancelAnimationFrame(s.frame)
   }
   const take=s.take;
   if(take){
     if(save){
       finishing=take;
       take.timer=setTimeout(()=>take.finish(null),3500)
     }else take.finish(null);
     try{take.recorder.stop()}catch{take.finish(null)}
   }
   if(s.stream){
     for(const track of s.stream.getTracks()){track.onended=null;track.stop()}
     if(video.srcObject===s.stream){video.pause();video.srcObject=null}
   }
   if(!finishing)window.removeEventListener('pagehide',discard);
   s.thread?.close();s.model?.close();
   return take?.result
 }
 async function stop(){
   return release(true)??finishing?.result??null
 }
 function discard(){
   finishing?.finish(null);
   release(false);
   window.removeEventListener('pagehide',discard)
 }
 return {open,record,pause:()=>setPaused(true),resume:()=>setPaused(false),stop,discard,canRecord}
}
