// Horizontal movement is in the dancer's coordinates. On the camera mirror
// and behind the 3D guide, the dancer's left is always screen left.
const JamGame=(()=>{
 const phases=['Side, close, mark','Open and return','Mark the rhythm','Side, close, mark'];
 const actions=['Side','Close','Mark','Side','Close','Mark'];
 const open=['Out','Out','In','In','Mark','Mark'];
 function chart(index,at){
   const signs=[-1,-1,0,1,1,0,-1,1,1,-1,0,0,0,0,0,0,0,0,-1,-1,0,1,1,0];
   const feet=[stand(-60,0,0,1),stand(60,0,0,0)];
   const frames=[feet],notes=[];
   signs.forEach((sign,i)=>{
     const phrase=Math.floor(i/6),k=i%6;
     const beat=8+8*phrase+[0,2,3,4,6,7][k];
     const action=phrase===2?'Mark':(phrase===1?open:actions)[k];
     const pair=frames[i].map((p,role)=>{
       const foot=1-p.support,dir=role?-sign:sign;
       const dx=dir*(phrase===1?16:28);
       return landing(p,[p.feet[foot][0]+dx,0,0,0,dir*5])
     });
     frames.push(pair);
     const foot=pair[index].support;
     const dir=sign?(index?-sign:sign):0;
     notes.push({i,beat,at:at(beat),phrase:phases[phrase],label:['1','2','&','3','4','&'][k],
       foot,dir,target:pair[index].feet[foot],action})
   });
   const end=Math.max(at(40),notes.at(-1).at+.75);
   if(!Number.isFinite(end)||end>90||notes.some((n,i)=>!Number.isFinite(n.at)||n.at<1||i&&n.at-notes[i-1].at<.3))
     throw Error('This tempo is outside the game range. Turn off the song to play at practice speed.');
   for(const [i,n] of notes.entries()){
     const gap=Math.min(n.at-(notes[i-1]?.at??0),(notes[i+1]?.at??end)-n.at);
     n.window=Math.min(.29,gap*.46);
     n.perfect=Math.min(.125,n.window*.54)
   }
   return {frames,notes,index,end}
 }
 // Split the time BETWEEN actual contacts into settling onto support and
 // releasing the other shoe. The whole interval carries the body. There
 // is no frame hold between actions, even on a long slow count.
 function pose(chart,t,reduce=false,live=true){
   const {frames,notes}=chart;
   const last=notes.findLastIndex(n=>n.at<=t);
   const next=notes[last+1],loop=!!chart.leadIn;
   let i=last+1,f=1;
   if(!reduce){
     if(last<0){
       // A loop begins exactly on the same loaded stance that ends it.
       const pickup=loop?next.at:Math.min(.61,next.at);
       if(t>=next.at-pickup){
         i=1;f=.5*glide(1-(next.at-t)/pickup,pickup,.41)
       }
     }else if(next){
       const gap=next.at-notes[last].at;
       const release=next.at-Math.min(.61,gap*.63);
       if(t>=release){
         i++;f=.5*glide((t-release)/(next.at-release),next.at-release,.41)
       }else f=.5+.5*glide((t-notes[last].at)/(release-notes[last].at),release-notes[last].at,.41)
     }else {
       const tail=chart.end-notes[last].at;
       const settle=loop?tail:Math.min(.48,tail);
       f=.5+.5*glide((t-notes[last].at)/settle,settle,.41)
     }
   }
   const from=frames[Math.max(0,i-1)],to=frames[i];
   const pair=i?to.map((b,j)=>between(from[j],b,f,true)):from;
   const frame={key:'jam',index:i,pair,from,to,t:f,musical:true,center:[0,0],extent:2.1};
   if(!loop&&!i&&!reduce){
     const beat=8*t/notes[0].at;
     frame.prepare=ease((t-.28)/.36)*ease((notes[0].at-.61-t)/.48)*Math.sin(beat*Math.PI*.5)**2
   }
   if(live&&!reduce&&notes.length>1){
     // A recorded drill wraps inside its own six notes, never into the
     // preceding or following figure. The game clock itself never wraps.
     frame.motion={time:t,track:at=>pose(chart,loop?mod(at,chart.end):at,false,false)}
   }
   return frame
 }
 function target(chart,t){
   const a=chart.notes;
   const current=a.find(n=>t<=n.at+Math.min(n.window,.19))||a.at(-1);
   const prior=a[current.i-1]?.at??current.at-(chart.leadIn??1.55);
   return {note:current,progress:clamp((t-prior)/(current.at-prior))}
 }
 function score(chart,camera){
   const {notes}=chart;
   const results=[],pending=new Map(),seen=new Set();
   let points=0,streak=0,best=0,hits=0,bonus=0,perfect=0,blind=0;
   function observe(time){
     for(const n of notes)if(Math.abs(time-n.at)<=n.window)seen.add(n.i)
   }
   function step({t,dir,foot}){
     if(!Number.isFinite(t)||![-1,0,1].includes(dir)||camera&&foot!==0&&foot!==1)return;
     const n=notes.find(a=>Math.abs(t-a.at)<=a.window);
     if(!n||n.i<results.length||pending.has(n.i))return;
     pending.set(n.i,{t,dir,foot})
   }
   function advance(now){
     while(results.length<notes.length){
       const n=notes[results.length],input=pending.get(n.i);
       if(input?now<input.t:now<n.at+n.window+(camera?.37:0))break;
       let grade='',base=0,extra=0;
       const delta=input?input.t-n.at:null;
       if(input){
         if(camera&&n.foot!==input.foot)grade='Other foot';
         else if(input.dir!==n.dir)grade=n.dir===0?'Mark in place':n.dir<0?'Move left':'Move right';
         else if(Math.abs(delta)<=n.perfect){grade='On beat';base=100;perfect++}
         else {grade=delta<0?'Early':'Late';base=60}
       }else if(camera&&!seen.has(n.i)){grade='Not visible';blind++}
       else grade='Missed';
       if(base){
         hits++;streak++;best=Math.max(best,streak);
         if(streak%6===0){extra=50;bonus+=extra}
       }else if(grade!=='Not visible')streak=0;
       points+=base+extra;
       results.push({i:n.i,time:now,delta,grade,base,extra,points,streak});
     }
   }
   return {step,advance,observe,results,summary:()=>({points,streak,best,hits,bonus,perfect,blind})}
 }
 return {chart,pose,target,score}
})();
