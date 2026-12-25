// One absolute beat grid for the whole song. A phrase contains six transfers
// (two slows, each followed by two quicks). Only the voice tapers off.
const RhythmDrill=(()=>{
 const rhythm=[0,1,1.5,2,3,3.5];
 const phaseLabels={full:'Slow · quick · quick',light:'Slows only',music:'Music only'};
 const phaseAt=(elapsed,bar)=>elapsed<2*bar?'full':elapsed<4*bar?'light':'music';
 function plan({scene,pace=1,role='lead',voice='en',start=0,countIn=8,until=96,recall=[]}){
   const bar=4*pace,first=start+countIn,language=voice==='br'?1:0;
   const events=[],phrases=[],recalls=[];
   const word=n=>'call-'+language+'-'+n;
   const free=step=>scene.frames[step][role==='follow'?1:0].support?'left':'right';
   const intro={entry:first,step:0,foot:free(0)};
   const result={events,phrases,recalls,intro,bar,first,until,language,role,voice};
   if(!Number.isFinite(until)||until<=start||![1,2].includes(pace))return result;
   const add=e=>{if(voice!=='none'&&e.at<until)events.push(e)};
   const direction=(at,{step,foot})=>add({at,id:word(foot==='left'?4:5),kind:'foot',step,foot});
   // Eight real song beats leave room for the foot prompt before 1, 2, 3, 4.
   // With only four, the prompt replaces the spoken one. The count stays put.
   direction(countIn===4?start:first-6,intro);
   for(let n=countIn===4?1:0;n<4;n++)add({at:first-4+n,id:word(n),kind:'count'});

   // Reserve one beat for the actual free foot, plus a quarter beat to queue
   // the recording. A second tap while waiting for that slow is redundant.
   for(const requested of [...recall].sort((a,b)=>a-b)){
     if(!Number.isFinite(requested)||requested<(recalls.at(-1)?.entry??first))continue;
     const slow=Math.ceil((requested+1.25-first)/(2*pace));
     const entry=first+slow*2*pace,step=slow%2*3;
     if(entry+2*pace>until+1e-6)continue;
     recalls.push({requested,entry,at:entry-1,step,foot:free(step)})
   }
   let origin=first,pending=0;
   for(let from=first;from<until;from+=bar){
     phrases.push({start:from,until:Math.min(from+bar,until)});
     for(let step=0;step<6;step++){
       const at=from+rhythm[step]*pace,restart=recalls[pending];
       if(restart&&at>=restart.at){
         if(at===restart.at)direction(at,restart);
         if(at<restart.entry)continue;
         origin=restart.entry;pending++
       }
       const phase=phaseAt(at-origin,bar),kind=step%3?'quick':'slow';
       if(phase==='full'||phase==='light'&&kind==='slow')
         add({at,id:kind,kind,step,foot:free(step)})
     }
   }
   return result
 }
 function status({first,intro,bar,recalls,role,voice},beat){
   const active=recalls.findLast(r=>r.requested<=beat)??intro;
   const {foot,entry:next}=active;
   const label=(role==='both'?'Lead · ':'')+(foot==='left'?'Left':'Right')+' foot free';
   if(beat<first)return {phase:'intro',label,foot,next:first};
   if(beat<next)return {phase:'recall',label,foot,next};
   const phase=voice==='none'?'music':phaseAt(beat-next,bar);
   return {phase,label:phaseLabels[phase],foot,next}
 }

 // Trim encoder padding so the consonant lands on the beat. Preserve a short
 // margin around the audible content, including the final /k/ in "quick".
 function trim(buf){
   const data=buf.getChannelData(0);
   let peak=0;
   for(const sample of data)peak=Math.max(peak,Math.abs(sample));
   const edge=peak*.025;
   let a=0,b=data.length;
   while(a<b&&Math.abs(data[a])<edge)a++;
   while(b>a&&Math.abs(data[b-1])<edge)b--;
   const offset=Math.max(0,a/buf.sampleRate-.004);
   return {buf,offset,duration:Math.min(buf.duration,b/buf.sampleRate+.008)-offset}
 }
 const banks=new WeakMap();
 async function prepare({events,language,voice},decode){
   if(voice==='none'||!events.length)return [];
   // Prime both feet, even for a lead-only drill. Recall may enter halfway
   // through a phrase on the opposite free foot.
   if(!banks.has(decode))banks.set(decode,new Map());
   const bank=banks.get(decode);
   const ids=new Set(['call-'+language+'-4','call-'+language+'-5','slow','quick',...events.map(e=>e.id)]);
   for(const id of ids)if(!bank.has(id)){
     bank.set(id,Promise.resolve().then(()=>decode(id)).then(trim).catch(error=>{
       bank.delete(id);throw error
     }))
   }
   await Promise.all(Array.from(ids,id=>bank.get(id)));
   return Promise.all(events.map(async e=>({...e,...await bank.get(e.id)})))
 }
 // The AudioBufferSourceNode duration is in source seconds. Fit each word
 // against the actual adjacent beat times (including fractional beats).
 function fit(event,nextBeat,atBeat,full=Infinity,speed=1){
   const {offset,duration,at}=event;
   const deadline=Math.min(full,Number.isFinite(nextBeat)?atBeat(nextBeat):Infinity);
   const room=(deadline-atBeat(at))/speed-.012;
   if(!(room>0)||!(duration>0))return null;
   const rate=Math.max(1,duration/room);
   if(rate>2.2)return null;
   return {offset,duration,rate}
 }
 return {plan,status,prepare,fit}
})();
