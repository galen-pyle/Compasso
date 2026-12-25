// Recognize combinations only from observed phases. Times include the whole
// interval after the final contact, so adjacent phases meet at one boundary.
const DancePhrases=(()=>{
 // Durations are in half-bars (three transfers). These are the bindings in
 // scripts/dance/mocap/studies.mjs, with explicit evidence for partial takes.
 const lengths={open:1,turn:1,travel:1,basic:2,virFirst:1,latSecond:1,piao:2,exit:2};
 const phrases=[
   ['choice',10,['open','turn','basic']],
   ['move',10,['open','travel','basic']],
   ['viralat',13,['virFirst','latSecond']],
   // "exit" includes the observed change to straight diagonal travel.
   // A basic after a spin alone does not establish the new line.
   ['transition',18,['piao','exit']]
 ];
 const duration=e=>e.end-e.start;
 const valid=e=>e&&Object.hasOwn(lengths,e.key)&&
   Number.isFinite(e.start)&&e.start>=0&&Number.isFinite(e.end)&&e.end>e.start&&
   Number.isFinite(e.confidence)&&e.confidence>=.75&&e.confidence<=1;

 function phases(events,role){
   const rows=[];
   for(const e of events.filter(e=>valid(e)&&e.role===role).sort((a,b)=>a.start-b.start||b.confidence-a.confidence)){
     const last=rows.at(-1);
     // Overlapping windows of the same phase count once. If they disagree
     // about the pattern (notably a turn vs a travelling turn), abstain.
     if(last&&Math.min(last.end,e.end)-e.start>=.7*Math.max(duration(last),duration(e))){
       if(last.key!==e.key)rows[rows.length-1]={...last,key:null};
       else if(e.confidence>last.confidence)rows[rows.length-1]=e
     }else rows.push(e)
   }
   return rows
 }
 function continuous(parts){
   const halves=parts.map(e=>duration(e)/lengths[e.key]);
   const shortest=Math.min(...halves),longest=Math.max(...halves);
   // Allow ordinary variation around 36–160 BPM at full or half speed.
   if(shortest<.6||longest>8||longest>1.4*shortest)return false;
   return parts.every((e,i)=>!i||Math.abs(e.start-parts[i-1].end)<=Math.min(.35,.2*shortest))
 }
 function compose(events){
   if(!Array.isArray(events))return [];
   const found=[];
   for(const role of ['lead','follow']){
     const rows=phases(events,role);
     for(let i=0;i<rows.length;i++)for(const [key,lesson,components] of phrases){
       if(!components.every((k,j)=>rows[i+j]?.key===k))continue;
       const parts=rows.slice(i,i+components.length);
       if(!continuous(parts))continue;
       found.push({key,lesson,role,start:parts[0].start,end:parts.at(-1).end,
         confidence:Math.min(...parts.map(e=>e.confidence)),components:components.slice()})
     }
   }
   return found.sort((a,b)=>a.end-b.end||a.start-b.start)
 }
 return {compose}
})();
