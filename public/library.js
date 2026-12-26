'use strict';
(()=>{
 const catalog=window.CompassoLibrary;
 if(!catalog?.takes?.length)return;
 const byId=new Map(catalog.takes.map(take=>[take.id,take]));
 const node=id=>document.getElementById(id);
 const library=node('motionLibrary');
 const coverage={measured:'Measured movement',partial:'Partial capture',shared:'Shared movement'};
 const roles={lead:'Lead',follow:'Follow',both:'Lead and follow',study:'Single track'};
 function timestamp(time){
   const ticks=Math.round(time*100);
   const seconds=String(Math.floor(ticks/100)%60).padStart(2,'0');
   const fraction=String(ticks%100).padStart(2,'0').replace(/0+$/,'');
   return Math.floor(ticks/6000)+':'+seconds+(fraction?'.'+fraction:'')
 }
 function recording(take){
   const row=document.createElement('li'),link=document.createElement('a');
   const title=document.createElement('strong'),artist=document.createElement('span');
   const times=document.createElement('span'),meta=document.createElement('small');
   row.dataset.take=take.id;
   title.textContent=take.title;
   artist.textContent=take.artist;
   times.textContent=timestamp(take.start)+' – '+timestamp(take.end)+' ↗';
   const contacts=Array.isArray(take.contacts)?take.contacts.length:take.contacts;
   meta.textContent=[
     (take.roles||[]).map(role=>roles[role]||role).join(' + '),
     take.range||(contacts?contacts+'\u00a0contacts':''),
     take.frames+'\u00a0frames',take.fps+'\u00a0Hz'
   ].filter(Boolean).join(' · ');
   const url=new URL(take.url,document.baseURI);
   // Keep the catalog local. Only an explicit click opens a reference.
   if(/(^|\.)(youtube\.com|youtu\.be)$/.test(url.hostname))
     url.searchParams.set('t',Math.floor(take.start)+'s');
   if(url.protocol==='https:'){
     link.href=url.href;
     link.target='_blank';
     link.rel='noopener noreferrer';
     link.title='Open the original video in a new tab'
   }
   link.append(title,times,artist,meta);
   row.append(link);
   return row
 }
 node('motionCount').textContent=catalog.takes.length;

 // Practice and Mix draw every frame. Only redraw the sources on an
 // actual figure change, keeping the same lesson through recovery steps.
 let current;
 function show(key){
   const lesson=catalog.lessons[key];
   if(!lesson||current===lesson)return;
   current=lesson;
   library.hidden=false;
   node('motionName').textContent=lesson.name;
   if(library.open)render()
 }
 // Extra viewing prompts are separate from the measured takes above.
 // These are optional comparisons, never playback dependencies.
 const study=[
   ['Let the standing leg move you. In Side view, check that the second foot passes the first before the short return.', 'Arthur & Layssa · Hip movement','seA5Dy7ep94',49],
   ['Open the chest before the pivot. In Hand view, follow the lead’s right palm around the shoulder blade. The left hand gives space.', 'Helen Avelar · Viradinha','UnFbzEYUylc',12],
   ['Compare the long side step with the two compact transfers. The follow turns on the lane while the chest stays available.', 'Arthur & Layssa · Lateral with music','DrorGvnwKVA',691],
   ['Spot the hand that releases before the turn. The joined hand rises into an arc above the follow. Try the foot pattern on your own first.', 'Helen Avelar · Giro simples','TQiK0sWkErk',0],
   ['Watch the change pass from the chest through the ribs and finish at the pelvis. Keep both feet grounded.', 'Arthur & Layssa · Lateral into body movement','70nTV2aVUOU',406],
   ['Follow the path of the feet around the shared center. Watch the inside step shorten.'],
   ['Watch the lead clear the lane before the turn. Compare the moving hand with the turning axis.'],
   ['Trace the half-turn in each direction. In Practice, compare the low hand connection with the footwork alone.'],
   ['Check the lane before the rotation begins. Watch when the offered hand releases and returns.', 'Kadu & Larissa · Bônus','0_y-Q_fz-xI',0],
   ['Compare both exits. Watch when the offered hand comes down and which foot receives the first basic.'],
   ['Watch the elbows open as the feet travel apart. Look for the return through the body before the hands come back.', 'Helen Avelar · Elástico','ILfFdUqVnJY',0],
   ['Track the waist over each shoe. Let the opposite heel get light.'],
   ['Find the final weighted foot before Lateral. Keep the flow of the chest through the change.', 'Salka & Charlie · Changing to Lateral','9IlAwJ0Wn58',415],
   ['Watch the leader collect the free foot close to the standing foot during the turn.'],
   ['Follow one dancer first. Notice who is marking time while the other turns.'],
   ['Watch how the first step opens a lane in the other direction. Compare the timing with the right Bônus.'],
   ['Compare how far each partner travels around the shared center.'],
   ['Watch the direction of the last pivot, then trace the first diagonal step.']
 ];
 function render(){
   const [prompt,label,id,start]=study[current.number-1]||[];
   node('motionExercise').textContent=prompt||'Compare the supporting leg and the direction of the chest.';
   const reference=node('motionReference');
   reference.hidden=!id;
   if(id){
     reference.href='https://www.youtube.com/watch?v='+id+'&t='+start+'s';
     reference.textContent='Compare with '+label+' ↗'
   }else reference.removeAttribute('href');
   node('motionCoverage').textContent=coverage[current.type];
   node('motionNote').textContent=current.note;
   const records=current.takes.map(id=>byId.get(id)).filter(Boolean);
   node('motionSources').replaceChildren(...records.map(recording))
 }
 library.addEventListener('toggle',()=>{
   if(!library.open||!current)return;
   render();
   const all=node('motionRecordings');
   if(!all.childElementCount)all.replaceChildren(...catalog.takes.map(recording))
 });
 window.showMotionSources=show;
})();
