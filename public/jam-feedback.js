// The camera and 3D scene share a lateral axis. Vertical image motion
// measures lift, never floor depth. No measurement survives a player change.
const JamFeedback=(()=>{
 function project(chart,note,profile,feet){
   if(!profile||!feet||!(profile.stride>0))return null;
   const {foot}=note,start=chart.frames[0][chart.index].feet[foot][0];
   const home=profile.home[foot],seen=feet[foot];
   if(!seen||!Number.isFinite(seen.x)||!Number.isFinite(seen.y))return null;
   // 28 is the guide's nominal travel for one calibrated side step.
   const dx=(home.x-seen.x)*28/profile.stride;
   const goal=home.x-(note.target[0]-start)*profile.stride/28;
   if(!Number.isFinite(dx)||Math.abs(start+dx-(chart.index?60:-60))>60||goal<.015||goal>.985)return null;
   return {actual:[start+dx,note.target[1]],goal:[goal,home.y]}
 }
 function sampleAt(samples,time){
   const i=samples.findLastIndex(s=>s.t<=time);
   if(i<0)return null;
   const a=samples[i],b=samples[i+1];
   if(time-a.t>.24)return null;
   if(!a.feet||!b?.feet||b.t-a.t>.24||b.t<=a.t)return a;
   const f=clamp((time-a.t)/(b.t-a.t));
   return {t:time,feet:a.feet.map(({x,y},i)=>({x:blend(x,b.feet[i].x,f),y:blend(y,b.feet[i].y,f)})),warning:''}
 }
 function measure(){
   let total=0,lost=0,ms=[],periods=[],previous=-1;
   function add(t,clear,age){
     total++;if(!clear)lost++;
     if(Number.isFinite(age)&&age>=0)ms.push(age);
     if(previous>=0&&t>previous&&t-previous<.5)periods.push(t-previous);
     previous=t
   }
   const median=a=>a.length?a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)]:null;
   function summary(){
     const period=median(periods);
     return {total,lost,rejected:total?Math.round(100*lost/total):0,
       hz:period?Math.round(1/period):null,delay:ms.length?Math.round(median(ms)):null}
   }
   return {add,summary}
 }
 const warmDuration=.86;
 function warmup(chart,phase,sec,reduced){
   const step=chart.notes[0];
   // Isolate the first transfer, with touchdown at the halfway point.
   // Reversing the same path brings the same shoe home, without beginning
   // the opposite shoe's approach in the full dance.
   const f=reduced?1:clamp(sec/warmDuration);
   const travel=phase===1?f:phase===2?1-f:0;
   const motion={index:chart.index,frames:chart.frames.slice(0,2),
     notes:[{...step,at:.5}],leadIn:1,end:1};
   const pose=JamGame.pose(motion,travel,false);
   const home=chart.frames[0][chart.index].feet[step.foot];
   const dir=phase===1?step.dir:phase===2?-step.dir:0;
   return {pose,note:{...step,dir,target:phase===1?step.target:home},progress:f}
 }
 // One row per target, never raw frames, video, device details or identifiers.
 function report(chart,results,m,calibrated){
   const rows=[['step','count','foot','direction','target_ms','observed_ms','offset_ms','grade','base_points','bonus','cumulative_points','calibrated','sample_count','rejected_samples','capture_delay_ms']];
   chart.notes.forEach((note,i)=>{
     const r=results[i],landed=Number.isFinite(r?.delta);
     rows.push([i+1,note.label,note.foot?'right':'left',note.dir<0?'left':note.dir?'right':'mark',
       Math.round(note.at*1000),landed?Math.round((note.at+r.delta)*1000):'',
       landed?Math.round(r.delta*1000):'',r?.grade??'Unscored',r?.base??0,r?.extra??0,r?.points??0,
       calibrated?'yes':'no',m.total,m.lost,m.delay??''])
   });
   return rows.map(values=>values.join(',')).join('\r\n')+'\r\n'
 }
 return {project,sampleAt,measure,warmup,warmDuration,report}
})();
