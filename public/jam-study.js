// A loop uses local seconds. A recorded take keeps its original clock
// for seeking, reading camera samples and looking up the absolute step.
const JamStudy=(()=>{
 const count=6;
 const bounded=(chart,i)=>Math.max(0,Math.min(chart.notes.length-1,Math.trunc(i)||0));
 function phrase(chart,index){
   const notes=chart.notes,start=Math.floor(bounded(chart,index)/count)*count;
   const first=notes[start].at,last=notes[start+count-1].at;
   const prev=notes[start-1]?.at??0,next=notes[start+count]?.at??chart.end;
   // Cut between scoring windows. A late final landing belongs to this
   // phrase, while an early first landing still gets a visible pickup.
   return {start,from:first-Math.min(.55,(first-prev)/2),to:last+Math.min(.55,(next-last)/2)}
 }
 function practice(chart,index,recorded=false){
   const clip=phrase(chart,index),{start,from,to}=clip;
   const source=chart.notes.slice(start,start+count),first=source[0],last=source.at(-1);
   // A silent loop uses the musical interval across the seam, without
   // the extra time the camera needs to confirm the round's last step.
   // A filmed loop instead preserves each landing's exact clip offset.
   const gap=chart.notes[start+count]?chart.notes[start+count].at-last.at:last.at-source.at(-2).at;
   const origin=recorded?from:first.at-gap/2;
   const end=recorded?to-from:last.at-first.at+gap;
   const notes=source.map((n,i)=>({...n,i,beat:n.beat-first.beat,at:n.at-origin}));
   const leadIn=notes[0].at+(end-notes.at(-1).at);
   return {...clip,index:chart.index,notes,frames:chart.frames.slice(start,start+count+1),leadIn,end}
 }
 function instruction(note,tap){
   const foot=note.foot?'right':'left',dir=note.dir<0?'left':'right';
   const beat=note.label==='&'?'the & after '+(note.i%count===2?'2':'4'):'count '+note.label;
   if(tap)return 'Tap the '+(note.dir?dir+' arrow':'circle')+' on '+beat+'.';
   const action=!note.dir?'Mark in place with your '+foot+' foot':
     note.action==='Close'?'Bring your '+foot+' foot alongside the other':
     note.action==='In'?'Bring your '+foot+' foot back in':
     'Step out with your '+foot+' foot';
   return action+' on '+beat+'.'
 }
 function cue(chart,results,index,mode='camera'){
   const i=bounded(chart,index),note=chart.notes[i];
   const row=results?.find(a=>a?.i===i);
   const tap=mode==='tap',step='Step '+(i+1)+' · ';
   if(!row||row.grade==='Not visible'){
     return {title:step+(row?'Not visible':'Unscored'),
       advice:row?'Keep both shoes in frame. This step could not be checked.':instruction(note,tap)}
   }
   let label=row.grade,advice=instruction(note,tap);
   if(row.grade==='Early'||row.grade==='Late'){
     if(Number.isFinite(row.delta))label=Math.round(Math.abs(row.delta)*1000)+' ms '+row.grade.toLowerCase();
     advice=(row.grade==='Early'?'Wait a little. ':tap?'Get ready earlier. ':'Start moving sooner. ')+advice
   }else if(row.grade==='Other foot')label='Switch feet';
   return {title:step+label,advice}
 }
 function review(chart,results,mode='camera'){
   // Give a concrete correction before a timing refinement. If too much
   // was hidden by the camera, improve the framing before judging movement.
   const rows=(results||[]).filter(a=>a&&chart.notes[a.i]);
   const hidden=rows.filter(a=>a.grade==='Not visible');
   const lateOrEarly=rows.filter(a=>a.grade==='Early'||a.grade==='Late')
     .sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta))[0];
   const choice=hidden.length>=chart.notes.length/3?hidden[0]:
     rows.find(a=>a.grade==='Other foot')||
     rows.find(a=>a.base===0&&a.delta!=null&&a.grade!=='Not visible')||
     rows.find(a=>a.grade==='Missed')||lateOrEarly||hidden[0]||rows[0];
   const index=choice?.i??0;
   return {index,...phrase(chart,index),...cue(chart,results,index,mode)}
 }
 return {review,phrase,cue,practice}
})();
