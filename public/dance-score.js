// The score clock is in seconds. A chart describes opportunities, never
// evidence of dancing. Only contacts from the camera or tap pad earn points.
const DanceScore=(()=>{
 const counts=['1','2','&','3','4','&'];
 const offset=i=>2*Math.floor(i/3)+[0,1,1.5][i%3];
 const directions=['left','right','forward','back','place','turn'];
 const lessons=[null,'basic','vir','lat','alt','wave','orbit','travel','yo','bonus',
   'choice','elastic','balanco','viralat','leaderturn','pairturn','bonusleft','piao','transition',
   'spotbasic','simple'];
 const lesson=key=>key==='open'?3:key==='move'?10:Math.max(0,lessons.indexOf(key))||null;
 const normalize=key=>key==='mark'||key==='spot'?'spotbasic':key;
 const composites=['choice','move','viralat','transition'];
 const advanced=['travel','yo','bonus','choice','move','pairturn','bonusleft','piao','transition'];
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
     contacts:0,errors:[],signed:[],recent:[],taps:-Infinity,seen:new Map(),pending:new Map(),
     unrated:0,lastHit:null,rhythm:Array.from({length:3},()=>({hits:0,total:0})),
     patterns:new Map(),recognized:[]}
 }
 function median(values){
   if(!values.length)return null;
   const a=values.slice().sort((x,y)=>x-y),i=Math.floor(a.length/2);
   return Math.round((a[i]+a[(a.length-1)-i])/2)
 }

 // Directional feedback uses the dancer's own reliable contacts. A
 // median resists isolated bad estimates. A wide or alternating spread
 // should never turn into a confident instruction to hurry or slow down.
 function timing(p){
   const samples=p.signed.length;
   if(samples<6||samples<p.total*.5||p.total<.7*(p.total+p.blind))
     return {samples,timing:'unknown',biasMs:null,spreadMs:null};
   const biasMs=median(p.signed);
   const spreadMs=median(p.signed.map(d=>Math.abs(d-biasMs)));
   const consistent=p.signed.filter(d=>Math.sign(biasMs)*d>=25).length>=samples*2/3;
   let timing='mixed';
   if(Math.abs(biasMs)<=45&&spreadMs<=40)timing='steady';
   else if(Math.abs(biasMs)>45&&spreadMs<=60&&consistent)timing=biasMs<0?'early':'late';
   return {samples,timing,biasMs,spreadMs}
 }

 // A late composite can cover two earlier detections. Resolve each
 // dancer's windows by specificity, then confidence, regardless of arrival
 // order. Touching windows can follow one another without sharing a span.
 const priority=(a,b)=>b.rank-a.rank||b.confidence-a.confidence||
   (b.end-b.start)-(a.end-a.start)||a.start-b.start||b.components.length-a.components.length||
   a.key.localeCompare(b.key);
 function recognize(p,move){
   const {start,end,confidence}=move,key=normalize(move.key),number=lesson(key);
   if(!number&&key!=='turn')return false;
   if(move.lesson!=null&&move.lesson!==(number??0))return false;
   const components=Array.isArray(move.components)?
     move.components.filter(k=>typeof k==='string').map(normalize):[];
   const rank=!number?0:composites.includes(key)||components.length>1?3:
     key==='basic'||key==='lat'||key==='spotbasic'?1:2;
   const token=start+'/'+end;
   const prior=p.patterns.get(token);
   const marker={key,lesson:number,start,end,confidence,rank,components};
   if(prior&&priority(prior,marker)<=0)return false;
   p.patterns.set(token,marker);
   p.recognized=null;
   return true
 }
 function patterns(p){
   if(p.recognized)return p.recognized;
   const candidates=Array.from(p.patterns.values()).sort(priority);
   const kept=[];
   for(const m of candidates){
     if(!kept.some(other=>m.start<other.end&&m.end>other.start))kept.push(m)
   }
   const counts=new Map();
   for(const m of kept.sort((a,b)=>a.start-b.start)){
     const {key,lesson,components,confidence}=m,prev=counts.get(key);
     if(!prev)counts.set(key,{key,role:p.role,count:1,lesson,confidence,components});
     else{
       prev.count++;
       prev.confidence=Math.min(confidence,prev.confidence);
       prev.components=Array.from(new Set([...prev.components,...components]))
     }
   }
   p.recognized=Array.from(counts.values());
   return p.recognized
 }

 function suggestions(chosen,players,observed){
   if(!observed.length||players.some(p=>p.signed.length<Math.max(12,p.total*.5)||
     p.total<.75*(p.total+p.blind)))return [];
   const seen=new Set(),named=new Set();
   for(const m of observed){
     if(m.lesson)named.add(m.lesson);
     for(const key of [m.key,...m.components]){
       const normalized=key==='latSecond'?'lat':key==='virFirst'?'vir':key;
       seen.add(lesson(normalized)??normalized)
     }
   }
   const suggestions=[];
   // Selection is a ceiling, not a proficiency rating. A first session
   // with every lesson checked should still receive a foundations prompt.
   const depth=Math.min(...players.map(p=>p.signed.length));
   const varied=depth>=24&&named.size>=2;
   const experienced=depth>=36&&named.size>=3&&observed.some(m=>advanced.includes(m.key));
   for(const key of ['spotbasic','basic','lat','vir',...chosen]){
     const n=lesson(key);
     if(!chosen.includes(key)||!n||seen.has(n))continue;
     if((key==='lat'||key==='open')&&players[0].role==='follow')continue;
     if((key==='vir'||key==='viralat')&&players.length<2)continue;
     if(n>3&&key!=='spotbasic'&&!varied||advanced.includes(key)&&!experienced)continue;
     suggestions.push(key);seen.add(n??key)
   }
   return suggestions
 }
 function create(options){
   const {mode,role='lead',tap=false,moves}=options,free=mode==='freestyle';
   const pad=tap&&!free,roles=role==='both'?['lead','follow']:[role];
   const players=roles.map(player),byRole=new Map(players.map(p=>[p.role,p]));
   const sync=free&&players.length===2?{hits:0,bonus:0,gaps:[]}:null;
   const chosen=(moves??['basic','lat']).map(m=>normalize(typeof m==='string'?m:
     m.block?.key??m.key??lessons[m.n]));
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
   // An isolated glimpse cannot establish a miss. In Freestyle require
   // a view spanning the landing, including a clear central interval.
   function clearView(p,k){
     const v=p.seen.get(k);
     return v&&v.near&&!v.lost&&v.first<=notes[k].t&&v.last>=notes[k].t&&v.last-v.first>=.04
   }
   const onTime=(step,n)=>step&&!step.burst&&Math.abs(step.t-n.t)<=n.window;
   function observe(t,data){
     // A single detection cannot supply both halves of a team hit.
     if(sync&&data.dancers?.length===2){
       const [a,b]=data.dancers;
       if(a.ok&&b.ok&&Number.isInteger(a.index)&&a.index===b.index)return
     }
     for(const person of data.dancers||[]){
       const p=byRole.get(person.role),k=slot(t);
       if(!p||k<0||Math.abs(t-notes[k].t)>notes[k].window)continue;
       if(!free){
         if(person.ok)p.seen.set(k,true);
         continue
       }
       const v=p.seen.get(k)||{first:Infinity,last:-Infinity,lost:false,near:false};
       const near=Math.abs(t-notes[k].t)<=notes[k].perfect;
       if(person.ok){
         v.first=Math.min(t,v.first);v.last=Math.max(t,v.last);
         if(near)v.near=true
       }else if(near)v.lost=true;
       p.seen.set(k,v)
     }
     for(const step of data.steps||[]){
       const p=byRole.get(step.role);
       if(!p||!Number.isFinite(step.t)||step.t>t+.001||![0,1].includes(step.foot)||
         data.dancers?.some(d=>d.role===p.role&&!d.ok)||
         free&&(step.visible===false||data.dancers&&!data.dancers.some(d=>d.role===p.role&&d.ok))||
         !Number.isFinite(step.confidence)||step.confidence<.5||step.confidence>1||
         !(directions.includes(step.dir)||step.dir==='unknown'))continue;
       const k=slot(step.t);
       if(k<0)continue;
       const old=p.pending.get(k);
       // A tentative out-of-window contact must not lock out a real
       // landing that arrives a frame later. Never replace a scored hit.
       if(!old||free&&!onTime(old,notes[k])&&onTime(step,notes[k]))p.pending.set(k,free?{...step}:step)
     }
     for(const move of data.moves||[]){
       const p=byRole.get(move.role),{start,end,confidence,coverage}=move;
       if(!p||!Number.isFinite(confidence)||confidence<.7||confidence>1||move.visible===false||
         coverage!=null&&!(coverage>=.7&&coverage<=1)||
         !Number.isFinite(start)||!Number.isFinite(end)||
         !(start>=notes[0]?.t-.32&&end>start&&end<=t+.001))continue;
       if(recognize(p,move))cached=null
     }
   }
   // A soft in-place transfer on & may be invisible. Two observed
   // landings of the same shoe can bracket it. Do not invent a hit or
   // break the streak when there is no measurement of the other foot.
   function quick(p,n){
     return free&&n.label==='&'&&p.lastHit?.index===i-1&&!p.pending.has(i)&&clearView(p,i)
   }
   function judge(p,n,t){
     const target=n[p.role],step=p.pending.get(i);
     const next=p.pending.get(i+1);
     const skip=quick(p,n)&&next?.confidence>=.7&&next.foot===p.lastHit.foot&&onTime(next,notes[i+1]);
     const visible=free?clearView(p,i):p.seen.has(i);
     p.pending.delete(i);
     p.seen.delete(i);
     if(!pad&&!step&&!visible){p.blind++;return null}
     if(skip){p.unrated++;return null}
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
       if(free&&step.confidence>=.7)p.lastHit={index:i,foot:step.foot};
       if(p.streak%6===0){bonus=50;p.bonus+=bonus}
     }
     if(!points)p.streak=0;
     if(step&&!step.burst){
       p.contacts++;p.errors.push(Math.abs(ms));
       if(!pad&&step.confidence>=.7)p.signed.push(ms);
       p.recent.push({t:n.t,miss:!points});
       if(p.recent.length>5)p.recent.shift()
     }
     const phase=p.rhythm[counts.indexOf(n.label)%3];
     phase.total++;if(points)phase.hits++;
     p.points+=points+bonus;
     return {role:p.role,text,points:points+bonus,ms,t,bonus}
   }
   function advance(t,flush=false){
     while(i<notes.length&&notes[i].t<=t){
       const n=notes[i];
       // Camera contacts may arrive a few frames after impact. A tap is
       // settled at window close so rapid repeats cannot earn a streak.
       if(!flush){
         const ready=!pad&&players.every(p=>free?onTime(p.pending.get(i),n):p.pending.has(i));
         if(!ready&&t<n.t+n.late+(pad?0:.35))break;
         const next=notes[i+1];
         if(free&&next&&t<next.t+next.late+.35&&
           players.some(p=>quick(p,n)&&!onTime(p.pending.get(i+1),next)))break
       }
       // Synchrony uses paired camera timestamps, never detection
       // arrival time or a recognized move. Use the same reliability
       // threshold as the timing coach and the song's perfect window.
       let gapMs=null,syncBonus=0;
       if(sync&&players.every(p=>p.pending.get(i)?.confidence>=.7)){
         const [a,b]=players.map(p=>p.pending.get(i).t);
         const gap=Math.abs(a-b);
         gapMs=Math.round(gap*1000);sync.gaps.push(gapMs);
         if(gap<=n.perfect+1e-9&&players.every(p=>onTime(p.pending.get(i),n))){
           sync.hits++;syncBonus=10;sync.bonus+=syncBonus
         }
       }
       const judged=players.map(p=>judge(p,n,t));
       // Keep the actual verdicts on the song grid. Neither pose matches
       // nor the playhead alone should ever light a successful landing.
       n.verdict=judged.map(r=>!r?'unseen':r.points?'hit':'miss');
       const results=judged.filter(Boolean);
       if(results.some(r=>!r.points))streak=0;
       else if(results.length===players.length){streak++;best=Math.max(best,streak)}
       if(results.length===2&&results.every(r=>r.points)){
         const [a,b]=results;
         const text=sync?(syncBonus?'In sync!':'Both hit!'):'Together!';
         last={role:'both',text,points:a.points+b.points+syncBonus,ms:null,t,bonus:a.bonus+b.bonus}
       }else if(results.length)last=results.find(r=>r.points)||results[0];
       if(results.length&&sync)last={...last,syncBonus,gapMs};
       i++;cached=null
     }
     return summary()
   }
   function summary(){
     if(cached)return cached;
     const sum=k=>players.reduce((v,p)=>v+p[k],0);
     const view=p=>({role:p.role,points:p.points,streak:p.streak,best:p.best,bonus:p.bonus,
       hits:p.hits,total:p.total,perfect:p.perfect,contacts:p.contacts,blind:p.blind,
       unrated:p.unrated,accuracy:percent(p.hits,p.total),
       coverage:pad?null:percent(p.total+p.unrated,p.total+p.unrated+p.blind),ms:median(p.errors)});
     const observed=players.flatMap(patterns);
     const suggest=free?suggestions(chosen,players,observed):[];
     cached={...view({role,streak,best,points:sum('points')+(sync?.bonus||0),hits:sum('hits'),total:sum('total'),
       unrated:sum('unrated'),
       bonus:sum('bonus'),perfect:sum('perfect'),contacts:sum('contacts'),blind:sum('blind'),
       errors:players.flatMap(p=>p.errors)}),players:players.map(p=>({...view(p),...timing(p),
         rhythm:p.rhythm.map(v=>({...v}))})),moves:observed,suggest,last,
       sync:sync?{hits:sync.hits,total:sync.gaps.length,accuracy:percent(sync.hits,sync.gaps.length),
         bonus:sync.bonus,ms:median(sync.gaps)}:null};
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
   function pulse(t){
     // Grading can trail the audio by several frames. Find the playing
     // count independently and keep the previous verdict until its slot
     // comes around again, including the last quick at a phrase boundary.
     let k=Math.min(i,notes.length)-1;
     while(k>=0&&notes[k].t>t)k--;
     while(k+1<notes.length&&notes[k+1].t<=t)k++;
     const active=k%6;
     return {active,marks:counts.map((_,j)=>{
       if(k<0)return null;
       const index=k-active+j-(j>active?6:0);
       return notes[index]?.verdict||null
     })}
   }
   function finish(t=Infinity){
     if(done)return summary();
     done=true;return advance(t,true)
   }
   function replan(rounds){
     if(done||free)return false;
     const next=chart(rounds,options,roles);
     if(next.length<i||next.slice(0,i).some((n,j)=>n.t!==notes[j].t))return false;
     for(let j=0;j<i;j++)next[j].verdict=notes[j].verdict;
     notes=next;return true
   }
   const needsCue=t=>!done&&players.some(p=>p.recent.filter(r=>r.miss&&r.t<=t&&t-r.t<=6).length>=3);
   return {update,tap:input,upcoming,pulse,finish,summary,replan,needsCue}
 }
 return {create}
})();
