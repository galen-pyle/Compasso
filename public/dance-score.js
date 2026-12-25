// The score clock is in seconds. A chart describes opportunities, never
// evidence of dancing. Only contacts from the camera or tap pad earn points.
const DanceScore=(()=>{
 const counts=['1','2','&','3','4','&'];
 const offset=i=>2*Math.floor(i/3)+[0,1,1.5][i%3];
 const directions=['left','right','forward','back','place','turn'];
 const patterns=['basic','lat','vir','turn','spot'];
 const percent=(n,total)=>total?Math.round(100*n/total):null;

 // The two people face different directions, and a join can rotate both
 // dancers. Measure each shoe from its own previous plant in its local axes.
 function contact(part,i,role){
   const {frames}=part.score.scene,j=role==='follow'?1:0;
   const before=frames[i][j],after=frames[i+1][j],foot=after.support;
   const dx=after.feet[foot][0]-before.feet[foot][0];
   const dy=after.feet[foot][1]-before.feet[foot][1];
   const a=before.angle*Math.PI/180;
   const x=dx*Math.cos(a)+dy*Math.sin(a),y=dy*Math.cos(a)-dx*Math.sin(a);
   const turn=Math.max(Math.abs(after.pivot||0),Math.abs(after.angle-before.angle))>50;
   const side=x<0?'left':'right',travel=y<0?'forward':'back';
   const dir=turn?'turn':Math.hypot(x,y)<7?'place':Math.abs(x)>Math.abs(y)?side:travel;
   // A diagonal can legitimately register on either axis of a webcam.
   const diagonal=Math.min(Math.abs(x),Math.abs(y))>.65*Math.max(Math.abs(x),Math.abs(y));
   const alternate=diagonal&&!turn&&dir!=='place'?(dir===side?travel:side):null;
   return {foot,dir,alternate,key:part.score.block.key,link:part.isLink};
 }
 function chart(rounds,{mode,from=8,to,pace=1,at},roles){
   const free=mode==='freestyle',notes=[];
   const parts=free?[{from,to}]:DanceMix.segments(rounds);
   for(const part of parts){
     const speed=free?pace:rounds[part.index].pace;
     const size=free?Infinity:part.score.block.steps.length;
     if(!(speed>0&&Number.isFinite(part.to)&&part.to>part.from))throw Error('Invalid dance interval.');
     for(let i=0;i<size;i++){
       const beat=part.from+offset(i)*speed;
       if(beat>=part.to)break;
       const t=at(beat),label=counts[(i+(free?0:part.score.scene.offset||0))%6];
       if(!Number.isFinite(t)||t<=(notes.at(-1)?.t??-Infinity))throw Error('Invalid song grid.');
       const row={beat,t,label};
       for(const role of roles)row[role]={role,t,beat,label,...(free?
         {foot:null,dir:null,key:null,link:false}:contact(part,i,role))};
       notes.push(row)
     }
   }
   notes.forEach((n,i)=>{
     const prev=n.t-(notes[i-1]?.t??-Infinity),next=(notes[i+1]?.t??Infinity)-n.t;
     const gap=Math.min(prev,next);
     n.window=Math.min(.205,.44*gap);
     n.perfect=Math.min(.10,.25*gap);
     n.early=Math.min(.32,.49*prev);
     n.late=Math.min(.32,.49*next);
     n.lock=Math.min(.32,.68*prev)
   });
   return notes
 }
 function player(role){
   return {role,points:0,hits:0,total:0,streak:0,best:0,perfect:0,bonus:0,blind:0,
     contacts:0,errors:[],recent:[],taps:-Infinity,seen:new Set(),pending:new Map(),patterns:new Map()}
 }
 function median(values){
   if(!values.length)return null;
   const a=values.slice().sort((x,y)=>x-y),i=Math.floor(a.length/2);
   return Math.round((a[i]+a[(a.length-1)-i])/2)
 }
 function create(options){
   const {mode,role='lead',tap=false,moves}=options,free=mode==='freestyle';
   const pad=tap&&!free,roles=role==='both'?['lead','follow']:[role];
   const players=roles.map(player),byRole=new Map(players.map(p=>[p.role,p]));
   const chosen=(moves??['basic','lat']).map(m=>typeof m==='string'?m:
     m.block?.key??m.key??({1:'basic',3:'lat'})[m.n]);
   let notes=chart(options.rounds,options,roles),i=0,last=null,streak=0,best=0,done=false,cached;
   // The display, delayed detections and taps all search the same clock.
   function first(t){
     let lo=i,hi=notes.length;
     while(lo<hi){
       const mid=(lo+hi)>>1;
       if(notes[mid].t<t)lo=mid+1;else hi=mid
     }
     return lo
   }
   function slot(t){
     const k=first(t);
     if(k<notes.length&&notes[k].t-t<=notes[k].early)return k;
     if(k>i&&t-notes[k-1].t<=notes[k-1].late)return k-1;
     return -1
   }
   function observe(t,data){
     for(const person of data.dancers||[]){
       const p=byRole.get(person.role),k=slot(t);
       if(p&&person.ok&&k>=0&&Math.abs(t-notes[k].t)<=notes[k].window)p.seen.add(k)
     }
     for(const step of data.steps||[]){
       const p=byRole.get(step.role);
       if(!p||!Number.isFinite(step.t)||step.t>t+.001||![0,1].includes(step.foot)||
         !Number.isFinite(step.confidence)||step.confidence<.5||step.confidence>1||
         !(directions.includes(step.dir)||step.dir==='unknown'))continue;
       const k=slot(step.t);
       if(k>=0&&!p.pending.has(k))p.pending.set(k,step)
     }
     for(const move of data.moves||[]){
       const p=byRole.get(move.role),{key,start,end,confidence}=move;
       if(!p||!patterns.includes(key)||!Number.isFinite(confidence)||confidence<.7||confidence>1||
         !(start>=notes[0]?.t-.32&&end>start&&end<=t+.001))continue;
       // The second partner may finish a fraction later, resolving an
       // ambiguous first reading. Replace that phrase, never count both.
       if(start<(p.end??-Infinity)-.1&&!p.patterns.has(start))continue;
       p.patterns.set(start,key);
       p.end=Math.max(end,p.end??-Infinity);
       cached=null
     }
   }
   function judge(p,n,t){
     const target=n[p.role],step=p.pending.get(i);
     p.pending.delete(i);
     const visible=p.seen.delete(i);
     if(!pad&&!step&&!visible){p.blind++;return null}
     p.total++;
     const delta=step?step.t-n.t:null;
     const ms=step?Math.round(1000*delta):null;
     const check=!free&&(pad||step?.confidence>=.65);
     let text,points=0,bonus=0;
     if(!step)text=pad?'Try the next beat':'Keep stepping';
     else if(step.burst)text='One tap per step';
     else if(Math.abs(delta)>n.window)text=delta<0?'Early':'Late';
     else if(check&&!pad&&step.foot!==target.foot)text=target.foot?'Right foot':'Left foot';
     else if(check&&directions.includes(step.dir)&&step.dir!==target.dir&&step.dir!==target.alternate)
       text='Aim '+target.dir;
     else{
       const perfect=Math.abs(delta)<=n.perfect;
       points=perfect?100:65;
       text=perfect?'On beat':delta<0?'Just early':'Just late';
       if(perfect)p.perfect++;
       p.hits++;p.streak++;p.best=Math.max(p.best,p.streak);
       if(p.streak%6===0){bonus=50;p.bonus+=bonus}
     }
     if(!points)p.streak=0;
     if(step&&!step.burst){
       p.contacts++;p.errors.push(Math.abs(ms));
       p.recent.push({t:n.t,miss:!points});
       if(p.recent.length>5)p.recent.shift()
     }
     p.points+=points+bonus;
     return {role:p.role,text,points:points+bonus,ms,t,bonus}
   }
   function advance(t,flush=false){
     while(i<notes.length&&notes[i].t<=t){
       const n=notes[i];
       // Camera contacts may arrive a few frames after impact. A tap is
       // settled at window close so rapid repeats cannot earn a streak.
       if(!flush&&t<n.t+n.late+(pad?0:.35)&&(pad||!players.every(p=>p.pending.has(i))))break;
       const results=players.map(p=>judge(p,n,t)).filter(Boolean);
       if(results.some(r=>!r.points))streak=0;
       else if(results.length===players.length){streak++;best=Math.max(best,streak)}
       if(results.length===2&&results.every(r=>r.points)){
         const [a,b]=results;
         last={role:'both',text:'Together!',points:a.points+b.points,ms:null,t,bonus:a.bonus+b.bonus}
       }else if(results.length)last=results.find(r=>r.points)||results[0];
       i++;cached=null
     }
     return summary()
   }
   function summary(){
     if(cached)return cached;
     const sum=k=>players.reduce((v,p)=>v+p[k],0);
     const view=p=>({role:p.role,points:p.points,streak:p.streak,best:p.best,bonus:p.bonus,
       hits:p.hits,total:p.total,perfect:p.perfect,contacts:p.contacts,blind:p.blind,
       accuracy:percent(p.hits,p.total),coverage:pad?null:percent(p.total,p.total+p.blind),ms:median(p.errors)});
     const observed=players.flatMap(p=>{
       const counts=new Map();
       for(const key of p.patterns.values())counts.set(key,(counts.get(key)||0)+1);
       return Array.from(counts,([key,count])=>({key,role:p.role,count}))
     });
     const suggest=[];
     if(free&&observed.length&&players.every(p=>p.contacts>=12&&p.total>=.75*i)){
       for(const key of ['basic','lat','vir','spot']){
         if(key==='lat'&&!byRole.has('lead'))continue;
         if(key==='vir'&&role!=='both')continue;
         if(chosen.includes(key)&&!observed.some(m=>m.key===key))suggest.push(key)
       }
     }
     cached={...view({role,streak,best,points:sum('points'),hits:sum('hits'),total:sum('total'),
       bonus:sum('bonus'),perfect:sum('perfect'),contacts:sum('contacts'),blind:sum('blind'),
       errors:players.flatMap(p=>p.errors)}),players:players.map(view),moves:observed,suggest,last};
     return cached
   }
   function update(t,observation){
     if(done||!Number.isFinite(t))return summary();
     if(observation&&!pad)observe(t,observation);
     return advance(t)
   }
   function input(t,who=roles[0],dir){
     const p=byRole.get(who);
     if(done||!pad||!p||!Number.isFinite(t)||t<=p.taps||dir!=null&&!directions.includes(dir))return summary();
     const k=slot(t);
     if(k>=0){
       const prev=p.pending.get(k);
       if(prev)prev.burst=true;
       else p.pending.set(k,{t,dir,burst:t-p.taps<notes[k].lock})
     }
     p.taps=t;
     return advance(t)
   }
   function upcoming(t,who=roles[0],count=4){
     if(done||!byRole.has(who))return [];
     const start=first(t-.075);
     return notes.slice(start,start+count).map(n=>n[who])
   }
   function finish(t=Infinity){
     if(done)return summary();
     done=true;return advance(t,true)
   }
   function replan(rounds){
     if(done||free)return false;
     const next=chart(rounds,options,roles);
     if(next.length<i||next.slice(0,i).some((n,j)=>n.t!==notes[j].t))return false;
     notes=next;return true
   }
   const needsCue=t=>!done&&players.some(p=>p.recent.filter(r=>r.miss&&r.t<=t&&t-r.t<=6).length>=3);
   return {update,tap:input,upcoming,finish,summary,replan,needsCue}
 }
 return {create}
})();
