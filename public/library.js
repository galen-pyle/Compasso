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
 function render(){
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
