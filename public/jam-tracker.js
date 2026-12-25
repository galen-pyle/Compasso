// A single front-facing dancer. Input and overlay points stay in the raw
// camera image. Facing the lens reverses the sign of a lateral step.
const JamTracker=(()=>{
 const visible=(p,min=.55)=>Number.isFinite(p?.x)&&Number.isFinite(p.y)&&p.x>.018&&p.x<.982&&p.y>.018&&p.y<.982&&
   (p.visibility??1)>=min&&(p.presence??1)>=.5;
 function read(result){
   const poses=result?.landmarks;
   if(!poses?.length)return 'Step into view with shoulders and shoes visible.';
   if(poses.length!==1)return 'One dancer at a time. Ask friends to step out of frame.';
   const p=poses[0];
   if(![11,12,23,24].every(i=>visible(p?.[i])))return 'Keep shoulders and hips in view.';
   if(![27,28,29,30,31,32].every(i=>visible(p[i],i<29 ? .55 : .46)))
     return 'Step back so both shoes are in view.';
   const width=p[11].x-p[12].x;
   const height=(p[27].y+p[28].y-p[11].y-p[12].y)/2;
   if(height<.29)return 'Come closer with both shoes in view.';
   if(width<.038||Math.abs((p[11].z||0)-(p[12].z||0))>width)
     return 'Face the camera squarely.';
   const feet=[0,1].map(i=>{
     // A fixed blend prevents a changing landmark confidence from moving
     // the target by the length of a shoe.
     const a=p[27+i],heel=p[29+i],toe=p[31+i];
     return {x:.46*a.x+.2*heel.x+.34*toe.x,y:.46*a.y+.2*heel.y+.34*toe.y}
   });
   if(feet[0].x-feet[1].x<.085*width)return 'Separate your feet a little.';
   const points=p.slice(27,33).map(({x,y})=>({x,y}));
   return {width,height,feet,points}
 }

 // Use separate horizontal and vertical scales so a portrait crop does
 // not change the motion thresholds. Positive y is down toward the floor.
 const median=(a,b,c)=>a+b+c-Math.min(a,b,c)-Math.max(a,b,c);
 function delta(a,b,i){
   // Require agreement from two of ankle, heel and toe. One stray
   // landmark or a toe curling off the ground is not a landing.
   const offset=(index,axis)=>b.points[index][axis]-a.points[index][axis];
   const travel=axis=>median(offset(i,axis),offset(i+2,axis),offset(i+4,axis));
   return {x:travel('x')/a.width,y:travel('y')/a.height}
 }
 const limit=(x,min,max)=>Math.max(min,Math.min(max,x));
 function mid(values){
   const a=values.sort((x,y)=>x-y),i=a.length>>1;
   return (a[i]+a[a.length-1-i])/2
 }

 // All reference points remain in the unmirrored image. The three brief
 // holds measure the two shoes at rest and one intentional sideways step.
 function calibrator(index){
   const foot=index===1?1:0,other=1-foot,sign=foot?-1:1;
   const side=foot?'right':'left',support=foot?'left':'right';
   let phase,profile,home,stride,hold,last,first,count;
   function reset(){
     phase=0;profile=home=null;stride=0;hold=[];last=first=null;count=0
   }
   reset();
   function restart(message){
     reset();
     return {ok:false,phase,profile,message}
   }
   const prompt=[
     'Stand still with both feet on the floor.',
     'Step out to your '+side+' with your '+side+' foot.',
     'Bring your '+side+' foot back to its starting spot.',
     'Ready. Keep both shoes in view.'
   ];
   function update(t,result){
     if(!Number.isFinite(t))return restart('Waiting for the camera.');
     const frame=read(result);
     if(typeof frame==='string')return restart(frame);
     if(last!==null&&(t<=last||t-last>.24))reset();
     const {feet,width,height,points}=frame;
     const p=result.landmarks[0],floor=Math.max(...points.map(a=>a.y));
     const shoulders=(p[11].x+p[12].x)/2;
     const room=Math.min(...points.map(a=>Math.min(a.x,1-a.x)))-.024;
     if(floor>.959||Math.min(p[11].y,p[12].y)<.075)
       return restart('Step back a little. Leave room below your shoes.');
     if(!phase&&room<width*.48)
       return restart('Move toward the center. Leave room on both sides.');
     if(home&&(Math.abs(width/home.width-1)>.27||Math.abs(height/home.height-1)>.19))
       return restart('Stand at the original distance and face the camera.');
     if(first===null)first=t;
     last=t;count++;
     const say=(message=prompt[phase])=>({ok:true,feet,message,phase,profile});
     if(phase===3)return say();
     let travel=0;
     if(home){
       const fixed=delta(home,frame,other),moving=delta(home,frame,foot);
       travel=sign*moving.x*home.width;
       let issue='';
       if(Math.abs(fixed.x)>.14||Math.abs(fixed.y)>.045)issue='Return your '+support+' foot to its spot and keep it there.';
       else if(phase===1&&travel<.29*home.width)issue=prompt[1];
       else if(phase===1&&travel>Math.min(1.12*home.width,home.room))issue='Take a smaller step so you have room on both sides.';
       else if(phase===2&&Math.abs(travel)>.11*home.width)issue=prompt[2];
       else if(Math.abs(moving.y)>.036)issue='Set your '+side+' foot down on the floor.';
       if(issue){hold=[];return say(issue)}
     }
     // Require consecutive stable observations, not elapsed time alone.
     const start=hold[0];
     if(start&&(Math.abs(shoulders-start.shoulders)>.12*width||
       Math.abs(start.width-width)>.12*width||
       feet.some((a,i)=>Math.abs(a.x-start.feet[i].x)>.066*width||
                         Math.abs(a.y-start.feet[i].y)>.024*height)))hold=[];
     hold.push({t,width,height,feet,points,room,shoulders,floor,travel});
     if(hold.length>64)hold.shift();
     if(hold.length<(phase?3:5)||t-hold[0].t<(phase?.23:.52))
       return say(phase?'Hold that step.':prompt[0]);
     const hz=(count-1)/(t-first);
     if(hz<7)return restart('Camera is running slowly. Try brighter light or skip setup.');
     const typical=f=>mid(hold.map(f));
     if(!phase){
       const base=feet.map((_,i)=>({x:typical(a=>a.feet[i].x),y:typical(a=>a.feet[i].y)}));
       const jitter=axis=>1.48*mid(hold.flatMap(a=>a.feet.map((v,i)=>Math.abs(v[axis]-base[i][axis]))));
       home={width:typical(a=>a.width),height:typical(a=>a.height),feet:base,
         room:typical(a=>a.room),floor:typical(a=>a.floor),
         points:points.map((_,i)=>({x:typical(a=>a.points[i].x),y:typical(a=>a.points[i].y)})),
         shoe:typical(a=>Math.abs(a.points[4].y+a.points[5].y-a.points[0].y-a.points[1].y)/2),
         noise:{x:jitter('x'),y:jitter('y')}};
     }else if(phase===1)stride=typical(a=>a.travel);
     else {
       const {width,height,feet:base,floor,shoe,noise}=home;
       profile={home:base,width,height,floor,shoe,noise,stride,hz:Math.round(hz*10)/10}
     }
     hold=[];phase++;
     return say()
   }
   return {update,reset}
 }

 function create(profile){
   // A compact warm-up lowers the minimum horizontal travel. Bound the
   // correction and keep it above measured stationary shoe jitter.
   const ref=profile?.width>0&&profile.height>0&&profile.stride>0&&profile.noise&&profile.home?.length===2?profile:null;
   const sideMin=ref?limit(Math.max(.31*ref.stride,5*ref.noise.x)/ref.width,.115,.235):.19;
   const liftMin=ref?limit(Math.max(.68*ref.shoe,4*ref.noise.y)/ref.height,.029,.046):.034;
   const moveX=ref?sideMin*.71:.135,moveY=ref?liftMin*.74:.025;
   const amount=p=>Math.max(Math.abs(p.x)/moveX,Math.abs(p.y)/moveY);
   let anchor,prev,swing,last;
   function reset(){
     anchor=prev=swing=last=null
   }
   function advance(now){
     const dt=now.t-prev.t;
     const d=[delta(anchor,now,0),delta(anchor,now,1)];
     const m=d.map(amount);
     if(!swing){
       const foot=m[0]>m[1]?0:1;
       if(m[foot]<1){
         // Slowly adapt the planted position to sub-threshold drift.
         const k=1-Math.exp(-dt/.24);
         for(let i=0;i<6;i++){
           const p=anchor.points[i],q=now.points[i];
           p.x+=k*(q.x-p.x);p.y+=k*(q.y-p.y)
         }
         return
       }
       // Two moving shoes can be a camera bump, a jump or a pose swap.
       if(m[1-foot]>.88||d[foot].y>moveY||last&&now.t-last.t<(last.foot===foot ? .28 : .095)){
         anchor=now;return
       }
       swing={foot,start:prev.t,lift:0,travel:0,raised:0};
     }
     const {foot,start}=swing;
     const p=d[foot],v=delta(prev,now,foot);
     if(now.t-start>.8||Math.abs(p.x)>1.6||Math.abs(p.y)>.31){
       swing=null;anchor=now;return
     }
     // A fixed pixels-per-frame cutoff would grade high frame rates early.
     const settle=Math.min(1,Math.max(.37,dt*11));
     const settled=Math.abs(v.x)<.048*settle&&Math.abs(v.y)<.014*settle;
     const q=delta(anchor,prev,foot);
     if(settled&&prev.t-start>=.065){
       const grounded=!ref||Math.abs(prev.feet[foot].y-ref.home[foot].y)<.08*ref.height;
       const landed=grounded&&q.y>-.024&&q.y<.035;
       const side=landed&&Math.abs(q.x)>=sideMin&&Math.abs(q.x)>=swing.travel*.76;
       const mark=landed&&Math.abs(q.x)<Math.min(.125,sideMin*.8)&&swing.travel<Math.min(.15,sideMin)&&
         swing.lift>=liftMin&&swing.lift+q.y>=.026&&prev.t-start>=.11&&
         (swing.raised>=2||dt>.078&&swing.lift<.095);
       if(side||mark){
         // Confirm one sample later, but score the first quiet frame.
         // The other shoe may already be leaving the floor by now.
         last={t:prev.t,foot,dir:side?-Math.sign(q.x):0};
         swing=null;anchor=prev;
         return last
       }
       if(landed&&amount(q)<.65){swing=null;anchor=now;return}
     }
     if(m[1-foot]>1.06){
       swing=null;anchor=now;return
     }
     if(p.y<-.018)swing.raised++;
     swing.lift=Math.max(swing.lift,-p.y);
     swing.travel=Math.max(swing.travel,Math.abs(p.x))
   }
   function update(t,result){
     const frame=read(result);
     if(!Number.isFinite(t)||typeof frame==='string'){
       reset();
       return {ok:false,message:typeof frame==='string'?frame:'Waiting for the camera.'}
     }
     const {feet,width,height,points}=frame;
     const now={t,width,height,points,feet};
     let step;
     if(!prev||t<=prev.t||t-prev.t>.24||Math.abs(width/anchor.width-1)>.32||Math.abs(height/anchor.height-1)>.22){
       reset();anchor=now
     }else{
       step=advance(now);
       // At a low frame rate this confirmation can also contain the
       // next shoe's lift. Reuse it against the newly planted position.
       if(step)advance(now)
     }
     prev=now;
     return {ok:true,message:'Both feet in view',feet,...(step?{step}:{})}
   }
   return {update,reset}
 }
 return {create,calibrator}
})();
