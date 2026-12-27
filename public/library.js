'use strict';
(()=>{
 const catalog=window.CompassoLibrary;
 if(!catalog?.takes?.length)return;
 const byId=new Map(catalog.takes.map(take=>[take.id,take]));
 const node=id=>document.getElementById(id);
 const library=node('motionLibrary');
 const coverage={measured:'Single-camera study',partial:'Partial movement study',shared:'Combined movement study'};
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
 let current,figure;
 const selector=node('sourceLesson');
 window.orderMotionLibrary=order=>{
   selector.replaceChildren();
   order.forEach((id,i)=>{
     for(const [key,lesson] of Object.entries(catalog.lessons)){
       if(lesson.number===id)selector.add(new Option((i+1)+' · '+lesson.name,key))
     }
   });
 };
 // Keep the selected comparison layout when inspecting a single detail.
 const splitButton=library.querySelector('[data-study-view="trio"]');
 const picker=node('viewAngle');
 function useLayout(view){
   if(view!=='trio'&&view!=='quad')return;
   splitButton.dataset.studyView=view;
   splitButton.textContent=view==='quad'?'Four views':'Three views';
   if(figure)node('shareStudy').href=urlFor(figure)
 }
 useLayout(new URLSearchParams(location.search).get('view'));
 picker.addEventListener('change',()=>useLayout(picker.value));
 function urlFor(key){
   const url=new URL(location.pathname,location.origin);
   url.searchParams.set('library',key);
   if(splitButton.dataset.studyView==='quad')url.searchParams.set('view','quad');
   return url.href
 }
 selector.onchange=()=>{
   const key=selector.value;
   window.chooseMovement(key);
   selector.value=figure;
   if(new URLSearchParams(location.search).has('library')&&key===figure)
     history.replaceState(null,'',urlFor(key))
 };
 // Zero-based transfer and percent through the interval. Start close to
 // a visible lead, then keep the same instant when switching cameras.
 const moments={spotbasic:[0,82],simple:[3,47],basic:[1,73],vir:[2,60],lat:[0,80],open:[3,66],alt:[1,60],
   wave:[2,35],orbit:[1,60],travel:[1,46],yo:[2,85],bonus:[1,38],choice:[3,80],
   move:[4,62],elastic:[2,83],balanco:[0,68],viralat:[2,68],leaderturn:[2,45],
   pairturn:[4,68],bonusleft:[1,38],piao:[3,55],transition:[6,63]};
 for(const button of library.querySelectorAll('[data-study-view]')){
   button.onclick=()=>window.inspectMovement(button.dataset.studyView,...(moments[figure]||[0,50]))
 }
 const pairStudy=catalog.views;
 if(pairStudy){
   node('angleStudy').hidden=false;
   node('angleCredit').textContent=pairStudy.title+' · '+pairStudy.event;
   node('angleDescription').textContent='Compare how the lead opens and collects the feet, then watch the inside hands rise before a turn. The cameras moved. We matched the timing by eye and checked the video landmarks. Depth and grip are modeled.';
   for(const [kind,label] of [['travel','Traveling step'],['turn','Hand lift']]){
     const row=document.createElement('div'),name=document.createElement('strong');
     name.textContent=label;row.append(name);
     pairStudy.cameras.forEach((camera,i)=>{
       const a=document.createElement('a'),start=camera[kind][0];
       a.href='https://www.youtube.com/watch?v='+camera.video+'&t='+Math.max(0,Math.floor(start)-1)+'s';
       a.textContent=(i?'B':'A')+' · '+timestamp(start)+' ↗';
       a.title=camera.credit+' · '+label;
       a.setAttribute('aria-label',a.title+' at '+timestamp(start));
       a.target='_blank';a.rel='noopener noreferrer';row.append(a)
     });
     node('angleLinks').append(row)
   }
 }
 function show(key){
   const lesson=catalog.lessons[key];
   if(!lesson||current===lesson)return;
   current=lesson;figure=key;
   const status=node('captureStatus');
   status.hidden=!lesson.multiview;
   status.textContent=lesson.multiview?.report.status||'';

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
   ['Watch the direction of the last pivot, then trace the first diagonal step.'],
   ['See the weight arrive over the standing shoe. Then follow the same change through the opposite hip.', 'Arthur & Layssa · Weight in place','80WfM_puzJg',118],
   ['Follow the single joined hand. Look for room above the follow and a quiet hand as the turn finishes.', 'Helen Avelar · Simple turn','TQiK0sWkErk',0]
 ];
 const references={
   basic:['wzmGQByK74M',4,'Dance Council · Partner spacing'],
   vir:['5w-7yQX5P1c',4,'Dance Council · Joined hands'],
   lat:['9IlAwJ0Wn58',609,'Salka & Charlie · Crossing the lane']
 };
 // The instructor films show separate repetitions. They are watch links
 // only and must never be treated as calibrated sources for a lesson.
 const glossary={
   basic:['9pXfvmGySn8',0,'Passo básico into Viradinha'],
   vir:['9pXfvmGySn8',4,'Opening into Viradinha'],
   lat:['vlCjE6rvCP4',0,'Lateral into Soltinho'],
   alt:['vlCjE6rvCP4',3,'Soltinho and the return to Lateral']
 };
 function cameraEvidence(report){
   const lines=[];
   if(report.timing){
     const {status,checked,total}=report.timing;
     lines.push(status==='consistent'?'Timing agrees across '+total+' cameras.':
       'Timing inconclusive. Movement confirms '+checked+' of '+total+' camera clocks.')
   }
   for(const [label,stats] of [['Front, back, left and right',report.fourView],['Front, side and diagonal',report.threeView]]){
     if(!stats||!Object.values(stats).some(v=>v.matched))continue;
     lines.push(label+' · '+Object.entries(stats).map(([part,v])=>part+' '+v.fixedChecked+'/'+v.matched).join(' · ')+'.')
   }
   lines.push(lines.length>(report.timing?1:0)?
     'Counts show frames with stability checks / matching frames for both dancers.':
     'No joint group was visible on both dancers across a complete set of directions.');
   return lines.join(' ')
 }
 function render(){
   node('partnerStudy').hidden=current.number!==2;
   const [prompt,label,id,start]=study[current.number-1]||[];
   node('motionExercise').textContent=prompt||'Compare the supporting leg and the direction of the chest.';
   const reference=node('motionReference');
   reference.hidden=!id;
   if(id){
     reference.href='https://www.youtube.com/watch?v='+id+'&t='+start+'s';
     reference.textContent='Compare with '+label+' ↗'
   }else reference.removeAttribute('href');
   selector.value=figure;
   node('shareStudy').href=urlFor(figure);
   node('motionCoverage').textContent=current.multiview?.report?.status||coverage[current.type];
   const preview=current.multiview;
   const referenceClip=references[figure],source=node('studioSource');
   source.hidden=!referenceClip||!!preview;
   if(!source.hidden){
     const [video,start,title]=referenceClip;
     source.href='https://www.youtube.com/watch?v='+video+'&t='+start+'s';
     source.textContent=title+' ↗'
   }else source.removeAttribute('href');
   const referencePanel=node('fourViews'),example=glossary[figure];
   referencePanel.href=example?'https://www.youtube.com/watch?v='+example[0]+'&t='+example[1]+'s':
     'https://www.embracezoukonline.com/courses/glossary-fundamentals';
   referencePanel.textContent=example?'Gui Prada · '+example[2]+' ↗':'Embrace Zouk · Glossary of 13 fundamentals ↗';
   node('glossaryNote').hidden=!example;
   const evidence=node('viewEvidence');
   evidence.hidden=!preview||preview.report.cameras.length<3;
   evidence.textContent=evidence.hidden?'':cameraEvidence(preview.report);
   node('motionNote').textContent=preview?
     preview.teacher+' · '+preview.report.cameras.length+' views · '+preview.report.paired+' of '+preview.report.total+' frames with both partners.':current.note;
   const records=current.takes.map(id=>byId.get(id)).filter(Boolean);
   const paired=current.steps.filter(([id])=>byId.get(id)?.roles.includes('follow')).length;
   const adapted=current.type==='shared'?'Some steps use a related move. ':'';
   const count=paired?paired+' of '+current.steps.length+' intervals use separate lead and follow tracks. ':'One dancer’s timing guides both roles. ';
   const grip=['wave','alt','leaderturn','pairturn'].includes(figure)?'This drill keeps the hands free.':'The 3D hold illustrates one way to connect.';
   node('motionBasis').textContent=preview?.report.estimate?
     'Relative 3D preview. The lesson supplies foot contacts, the hold and any missing joint paths. '+
     'The estimated camera angle is '+Math.round(preview.report.estimate.angleDeg)+'°.':preview?
     'Local preview. The lesson keeps its foot contacts and fills any missing joint paths. '+grip:adapted+count+grip;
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
