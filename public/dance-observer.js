// Observations only. No lesson, repertoire, expected landing or next call
// enters this tracker. Keep contact features, never a history of images.
const DanceObserver=(()=>{
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const rad=Math.PI/180;
 const wrap=a=>((a+180)%360+360)%360-180;
 const median=(a,b,c)=>a+b+c-Math.min(a,b,c)-Math.max(a,b,c);
 const visible=(p,q=.5)=>Number.isFinite(p?.x)&&Number.isFinite(p.y)&&
   p.x>.008&&p.x<.992&&p.y>.008&&p.y<.992&&(p.visibility??1)>=q&&(p.presence??1)>=.45;
 const midpoint=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
 function read(p,w,index){
   if(![11,12,23,24].every(i=>visible(p?.[i])))return null;
   const center=midpoint(p[23],p[24]),shoulder=midpoint(p[11],p[12]);
   const torso=center.y-shoulder.y;
   if(torso<.075)return null;
   const world=[11,12,27,28,29,30,31,32].every(i=>Number.isFinite(w?.[i]?.z)&&Number.isFinite(w[i].x));
   const l=world?w:p;
   const x=l[11].x-l[12].x,z=(l[12].z??0)-(l[11].z??0);
   const yaw=Math.hypot(x,z)>(world?.13:.025)?Math.atan2(z,x)/rad:null;
   const info={index,center,torso,yaw,world};
   // During a pass the far edge of a shoe can disappear behind the
   // partner. Keep the ankle and one clear shoe endpoint, or require
   // both endpoints if confidence in the ankle dips slightly.
   const usable=[0,1].every(j=>{
     const a=p[27+j],h=p[29+j],b=p[31+j];
     return visible(a)&&(visible(h,.4)||visible(b,.4))||
       visible(a,.42)&&visible(h)&&visible(b)
   });
   if(!usable)
     return {...info,issue:'Step back so both shoes are visible.'};
   const height=(p[27].y+p[28].y)/2-shoulder.y;
   if(height<.23)return {...info,issue:'Come closer with both shoes in view.'};
   // Separate image scales accommodate landscape and portrait cameras.
   const width=clamp(Math.hypot(p[11].x-p[12].x,(p[12].z??0)-(p[11].z??0)),.14*height,.72*height);
   const feet=[0,1].map(j=>[27,29,31].map(i=>({
     x:p[i+j]?.x,y:p[i+j]?.y,z:Number.isFinite(l[i+j]?.z)?l[i+j].z:null,
     seen:visible(p[i+j],.4)
   })));
   // A partially visible sole can support timing but not a confident
   // direction. Keep those contacts below the direction-scoring cutoff.
   const partial=feet.some(shoe=>shoe.some(point=>!point.seen));
   const quality=Math.min(partial ? .25 : 1,...[11,12,23,24,27,28,29,30,31,32].map(i=>p[i]?.visibility??1));
   return {...info,height,width,feet,quality}
 }

 // In the mirrored preview left corresponds to HIGH raw x. After
 // initialization use predicted body positions, never detector order.
 function cost(track,p,t){
   const a=track.body,dt=clamp(t-a.t,0,.35);
   const dx=p.center.x-a.center.x-track.vx*dt,dy=p.center.y-a.center.y-track.vy*dt;
   return Math.hypot(dx,dy)/a.torso+.46*Math.abs(Math.log(p.torso/a.torso))+
     (a.yaw!=null&&p.yaw!=null?.12*Math.abs(wrap(p.yaw-a.yaw))/180:0)
 }
 function assign(tracks,poses,t,leadRight){
   if(tracks.length===1)return poses.length===1?poses:[null];
   if(!tracks[0].body){
     if(poses.length!==2||Math.abs(poses[0].center.x-poses[1].center.x)<.09)return [];
     return poses.sort((a,b)=>(leadRight?-1:1)*(b.center.x-a.center.x))
   }
   if(!poses.length)return [];
   const [a,b]=tracks,[p,q]=poses;
   const ap=cost(a,p,t),bp=cost(b,p,t);
   if(!q){
     if(Math.abs(ap-bp)<.18||Math.min(ap,bp)>1.05)return [];
     return ap<bp?[p,null]:[null,p]
   }
   const aq=cost(a,q,t),bq=cost(b,q,t);
   if(Math.abs(ap+bq-aq-bp)<.15)return [];
   const chosen=ap+bq<aq+bp?[p,q]:[q,p];
   return chosen.map((v,i)=>cost(tracks[i],v,t)<1.15?v:null)
 }
 function identify(track,p,t){
   const old=track.body,dt=old?t-old.t:0;
   if(dt>0&&dt<.45){
     track.vx=clamp(.45*track.vx+.55*(p.center.x-old.center.x)/dt,-1.2,1.2);
     track.vy=clamp(.45*track.vy+.55*(p.center.y-old.center.y)/dt,-1.2,1.2)
   }else track.vx=track.vy=0;
   track.body={center:p.center,torso:p.torso,yaw:p.yaw,t}
 }

 // Ankles, heels and toes vote independently. Depth is relative to
 // the supporting shoe because the model's world origin is the hips.
 function displacement(a,b,foot){
   const travel=(axis,j=foot)=>{
     const values=[];
     for(let i=0;i<3;i++){
       const p=a.feet[j][i],q=b.feet[j][i];
       if(p.seen&&q.seen&&p[axis]!=null&&q[axis]!=null)values.push(q[axis]-p[axis])
     }
     // Compare only like landmarks visible on both frames. With just
     // two anchors take the smaller agreeing motion. One never votes.
     return values.length===3?median(...values):median(values[0]||0,values[1]||0,0)
   };
   const x=travel('x')/a.width,y=travel('y')/a.height;
   const z=(travel('z')-travel('z',1-foot))/(a.world?.4:a.width);
   const depth=Math.abs(z)>.13&&Math.abs(y)>.012&&y*z<0;
   // Relative z changes with both feet. Limit its vote by the motion
   // of this shoe so it cannot by itself pick the stationary partner leg.
   const approach=depth?Math.min(Math.abs(z)/.3,Math.abs(y)/.02):0;
   return {x,y,z,depth,size:Math.max(Math.abs(x)/.16,Math.abs(y)/.031,approach)}
 }
 function orient(x,z,angle){
   const c=Math.cos(angle*rad),s=Math.sin(angle*rad);
   return {side:-x*c+z*s,forward:-x*s-z*c}
 }
 function landing(track,now,s,q,beat){
   const turn=now.heading-s.heading,foot=s.foot;
   const depth=q.depth?clamp(q.z,-2,2):0;
   const {side,forward}=orient(q.x,depth,s.heading);
   const lateral=Math.abs(q.x)>.14;
   const mark=!lateral&&!q.depth&&Math.abs(q.y)<.025&&s.lift>.03&&s.lift+q.y>.023;
   const pivot=Math.abs(turn)>50;
   if(!lateral&&!mark&&!q.depth)return null;
   const dir=pivot?'turn':mark?'place':now.yaw==null?'unknown':
     Math.abs(side)>Math.abs(forward)?side>0?'right':'left':forward>0?'forward':'back';
   const confidence=clamp(.53+.38*now.quality-(dir==='unknown'?.3:0));
   return {t:now.t,beat:beat(now.t),role:track.role,foot,dir,confidence,
     turn,heading:now.heading,from:s.heading,x:q.x,z:depth}
 }
 function observe(track,frame,beat){
   const prev=track.prev;
   track.prev=frame;
   if(!prev||frame.t-prev.t>(track.seen ? .27 : .2)||frame.world!==prev.world||
      Math.abs(frame.height/prev.height-1)>.21){
     track.anchor=frame;track.swing=null;track.pending=[];
     frame.heading=frame.yaw??0;
     return
   }
   const dt=frame.t-prev.t;
   frame.heading=prev.heading+(frame.yaw==null?0:wrap(frame.yaw-prev.heading));
   const anchor=track.anchor,d=[0,1].map(i=>displacement(anchor,frame,i));
   if(!track.swing){
     const foot=d[0].size>=d[1].size?0:1;
     if(d[foot].size<1){
       if(frame.t-anchor.t>.65)track.anchor=prev;
       return
     }
     // Reject a camera bump, a simultaneous jump or a pose swap.
     if(d[1-foot].size>.82*d[foot].size||d[foot].size>9){
       track.anchor=frame;return
     }
     track.swing={foot,start:prev.t,lift:0,heading:anchor.heading}
   }
   const s=track.swing,{foot}=s,p=d[foot],v=displacement(prev,frame,foot);
   if(frame.t-s.start>1.18||Math.abs(p.x)>4.5||Math.abs(p.y)>.34){
     track.swing=null;track.anchor=frame;return
   }
   // The vertical image trace pauses at the top of a backward step.
   // If depth is still changing this is a lift, not yet a landing.
   const qx=clamp(dt*.73,.022,.08),qy=clamp(dt*.20,.007,.019);
   const toe=frame.feet[foot][2],before=prev.feet[foot][2];
   // During a pivot the heel and ankle move around a planted forefoot.
   const pivot=toe.seen&&before.seen&&Math.abs(frame.heading-s.heading)>24&&Math.abs(toe.x-before.x)<qx*prev.width&&
     Math.abs(toe.y-before.y)<qy*prev.height;
   // In profile, shoulders foreshorten and relative z can keep moving
   // after the advancing foot stops. For a clear sweep past the other
   // shoe, judge that stop on the image plane using body height.
   const sweep=Math.abs(p.x)*anchor.width>.10*anchor.height&&Math.abs(d[1-foot].x)<.75*Math.abs(p.x);
   const speed=Math.abs(v.x)*prev.width/(prev.height*dt);
   s.peak=Math.max(s.peak||0,speed);
   const quiet=sweep?speed<Math.min(.32,s.peak*.43)&&Math.abs(v.y)<Math.min(.029,.46*dt):
     pivot||Math.abs(v.x)<qx&&Math.abs(v.y)<qy&&(!p.depth||Math.abs(v.z)<clamp(dt*1.25,.035,.105));
   // One missed detection can continue a visible swing, but never
   // award a landing in the gap. Require two fresh observations.
   if(!track.seen){s.still=null;return}
   if(!quiet)s.still=null;
   if(quiet&&prev.t-s.start>=.06){
     s.still??=prev;
     if(frame.t-s.still.t>=.045){
       const hit=s.still,q=displacement(anchor,hit,foot);
       const event=landing(track,hit,s,q,beat),last=track.steps.at(-1);
       if(event&&(!last||hit.t-last.t>(last.foot===foot?.31:.12))){
         track.anchor=hit;track.swing=null;
         return event
       }
       if((!event&&q.size<.7)||frame.t-hit.t>.16){
         track.swing=null;track.anchor=frame;return
       }
     }
   }
   s.lift=Math.max(s.lift,-p.y)
 }

 // The last quick in each half may be a weight transfer without visible
 // shoe travel. Four distinct travelling contacts can support a tentative
 // pattern; the two unseen transfers are never added to the step score.
 function recognize(steps,pace){
   const compact=steps.length===4;
   if(!compact&&steps.length!==6)return null;
   const order=compact?[0,1,1,0]:[0,1,0,1,0,1];
   if(steps.some((e,i)=>e.confidence<.65||e.foot!==(order[i]^steps[0].foot)))return null;
   const widths=compact?[1,1,1]:[1,.5,.5,1,.5];
   const errors=widths.map((w,i)=>Math.abs((steps[i+1].beat-steps[i].beat)/pace-w));
   const error=errors.reduce((a,b)=>a+b,0)/widths.length;
   if(error>(compact?.2:.24)||Math.max(...errors)>(compact?.34:.46))return null;
   const first=steps[0],last=steps.at(-1);
   const headings=steps.map(e=>e.heading-first.from);
   const arc=Math.max(...headings,0)-Math.min(...headings,0);
   const net=Math.abs(headings.at(-1));
   const moving=steps.filter((_,i)=>compact||i%3!==2);
   // A lead in Lateral keeps the chest available to the partner at
   // both ends. Its mean heading better describes the travelling lane.
   const heading=first.from+headings.reduce((sum,d)=>sum+d,0)/headings.length;
   const points=moving.map(e=>orient(e.x,e.z,heading));
   const pattern=axis=>{
     const d=points.map(p=>p[axis]),s=Math.sign(d[0]);
     return s*d[0]>.21&&s*d[1]>.14&&s*d[2]<-.21&&s*d[3]<-.14&&
       (compact||[2,5].every(i=>Math.abs(orient(steps[i].x,steps[i].z,heading)[axis])<.3))
   };
   const side=pattern('side'),depth=pattern('forward');
   const opens=arc<68&&depth&&[0,2].every(i=>Math.abs(orient(moving[i].x,moving[i].z,first.from).side)>.19);
   const across=points.reduce((sum,p)=>sum+Math.abs(p.side)-Math.abs(p.forward),0);
   let key='unknown';
   if(!compact&&arc<42&&steps.every(e=>e.dir==='place'))key='spot';
   else if(!compact&&net>235&&arc-net<65)key='turn';
   else if(arc<48&&depth&&!side&&!opens&&across<-.35)key='basic';
   else if(first.role==='lead'&&arc<80&&side&&!depth&&across>.35)key='lat';
   if(compact&&key==='unknown'&&!opens)return null;
   const confidence=key==='unknown'?0:compact?.72:clamp(.9-.63*error-.22*(1-Math.min(...steps.map(e=>e.confidence))));
   return {key,role:first.role,start:first.t,end:last.t,confidence,
     pivotPair:arc>112&&arc<240&&net<65&&Math.abs(headings[2])>95,opens,compact}
 }
 function record(track,event,pace){
   track.steps.push(event);
   track.pending.push(event);
   if(track.pending.length<4)return;
   const move=recognize(track.pending,pace)||
     (track.pending.length>4?recognize(track.pending.slice(-4),pace):null);
   if(!move){if(track.pending.length>=6)track.pending.shift();return}
   track.pending=[];track.moves.push(move);
   return move
 }
 function pairMoves(tracks){
   const lead=tracks[0].moves.at(-1),follow=tracks[1].moves.at(-1);
   if(!lead||!follow||Math.abs(lead.start-follow.start)>.38||!follow.pivotPair)return;
   const end=lead.compact?lead.end+(lead.end-lead.start)/6:lead.end;
   if(Math.abs(end-follow.end)>.38)return;
   const key=lead.opens?'vir':lead.key==='lat'?'lat':null;
   if(!key)return;
   for(const m of [lead,follow]){m.key=key;m.confidence=.76}
   return [lead,follow]
 }
 function create({role='lead',partner=false,pace=1,beat=t=>t,leadRight=false}={}){
   const names=partner?['lead','follow']:[role==='follow'?'follow':'lead'];
   let tracks,previous,elapsed,valid,visiblePair;
   function gap(){
     previous=null;visiblePair=false;
     for(const track of tracks){
       track.anchor=track.prev=track.swing=null;track.pending=[];
       track.vx=track.vy=0;track.seen=false
     }
   }
   function reset(){
     tracks=names.map(role=>({role,body:null,steps:[],moves:[],time:0}));
     elapsed=valid=0;gap()
   }
   reset();
   function update(t,result){
     const steps=[],moves=[],dancers=[];
     if(!Number.isFinite(t)||previous!==null&&t<=previous)
       return {ok:false,message:'Waiting for the next frame.',steps,moves,dancers};
     const dt=previous===null?0:t-previous;
     previous=t;elapsed+=dt;
     const poses=(result?.landmarks??[]).map((p,i)=>read(p,result.worldLandmarks?.[i],i)).filter(Boolean);
     const slow=dt>.27,chosen=assign(tracks,poses,t,leadRight);
     let message='';
     for(const [i,track] of tracks.entries()){
       const p=chosen[i],ok=!!p&&!p.issue&&!slow;
       if(p)identify(track,p,t);
       dancers.push({role:track.role,index:p?.index??-1,ok});
       if(!ok){
         message=slow?'Tracking paused. Check the light and keep the camera steady.':
           p?.issue||(partner?'Keep both dancers visible. Start with the lead on the '+(leadRight?'right.':'left.'):
           poses.length>1?'One dancer at a time.':'Keep shoulders, hips and shoes in view.');
         if(!track.swing||!track.seen||t-track.prev.t>.10){
           track.prev=track.swing=null;track.pending=[]
         }
         track.seen=false;
         continue
       }
       if(track.seen)track.time+=dt;
       const event=observe(track,{...p,t},beat);
       track.seen=true;
       if(event){
         steps.push(event);
         const move=record(track,event,pace);
         if(move)moves.push(move)
       }
     }
     if(partner&&moves.length){
       const resolved=pairMoves(tracks);
       if(resolved)moves.splice(0,moves.length,...resolved)
     }
     const ok=dancers.every(p=>p.ok);
     if(ok&&visiblePair)valid+=dt;
     visiblePair=ok;
     return {ok,message:message||(partner?'Both dancers in view.':'Both shoes in view.'),steps,moves,dancers}
   }
   function summary(){
     const roles={};
     for(const a of tracks)roles[a.role]={steps:a.steps.slice(),moves:a.moves.slice(),coverage:elapsed?a.time/elapsed:0};
     const all=Object.values(roles);
     return {roles,steps:all.flatMap(a=>a.steps).sort((a,b)=>a.t-b.t),
       moves:all.flatMap(a=>a.moves).sort((a,b)=>a.start-b.start),coverage:elapsed?valid/elapsed:0}
   }
   return {update,summary,gap,reset}
 }
 return {create}
})();
