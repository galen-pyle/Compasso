// Positions use the same centimetres and clockwise angles as mapSteps.
// Keep one shared floor. Never translate a planted dancer to a new mark.
const DanceFlow=(()=>{
 const center=pair=>lerp2(middle(pair[0]),middle(pair[1]),.5);
 const distance=(a,b)=>mag(vsub(a,b));
 function placement(from,first,turn,anchor){
   const origin=center(first);
   const rotate=p=>vadd(anchor,rot(vsub(p,origin),turn));
   // Keep the original turn direction *inside* each move. Only unwrap
   // equivalent headings at the seam (e.g. 360 and 0 degrees).
   const turns=from.map((p,i)=>turn+360*Math.round((p.angle-first[i].angle-turn)/360));
   return pair=>pair.map((p,i)=>({...p,feet:p.feet.map(rotate),
     angle:p.angle+turns[i],chest:p.chest+turns[i]}))
 }
 function placed(next,transform){
   return {...next,scene:{offset:next.scene.offset,frames:next.scene.frames.map(transform)}}
 }

 // If two compatible phrases already share a supporting side and frame,
 // keep the actual stance. The original drawing resumes on transfer two.
 function direct(from,next){
   const first=next.scene.frames[0],turn=from[0].angle-first[0].angle;
   const anchor=center(from);
   const transform=placement(from,first,turn,anchor);
   const entry=transform(first);
   for(let i=0;i<2;i++){
     const p=from[i],q=entry[i];
     if(p.support!==q.support||Math.abs(p.angle-q.angle)>6||Math.abs(p.chest-q.chest)>16||
       distance(p.feet[p.support],q.feet[q.support])>19)return null
   }
   const move=placed(next,transform),frames=move.scene.frames;
   if(mag(center(frames.at(-1)))>52)return null;
   frames[0]=from;
   for(let i=0;i<2;i++){
     const p=from[i],q=frames[1][i],old=p.support;
     q.pre+=entry[i].angle-p.angle;
     if(!q.pivot)q.feet[old]=p.feet[old];
     const strike=rot(vsub(q.feet[1-old],p.feet[old]),-p.angle-q.pre);
     if((old?-1:1)*strike[0]<8||mag(strike)>57||
        distance(p.feet[1-old],q.feet[1-old])>65)return null
   }
   return {move,link:null}
 }

 // Correct a free shoe in the dancer's local frame. A previous landing
 // is already carrying weight and must never move to make room.
 function clearLane(point,base,angle,side){
   const width=side*rot(vsub(point,base),-angle)[0];
   return width>=11?point:vadd(point,rot([side*(11-width),0],angle))
 }

 // Three transfers change the free side. Six preserve it. Walk through
 // the space one foot at a time, collecting the second shoe on the last &.
 function bridge(from,to,count){
   const frames=[from];
   let cost=0;
   for(let j=1;j<=count;j++){
     const before=frames.at(-1);
     const t=j/count,travel=Math.min(1,j/(count-1));
     const row=before.map((p,i)=>{
       const a=from[i],b=to[i],foot=1-p.support;
       const angle=blend(a.angle,b.angle,t);
       const chest=blend(a.chest,b.chest,i?t*t*(2-t):t*(2-t));
       const feet=p.feet.slice();
       feet[foot]=lerp2(a.feet[foot],b.feet[foot],travel);
       if(j<count-1){
         // A compact out-and-back rock makes a near-stationary change
         // of direction readable. Taper it as the amount of travel grows.
         const rock=Math.max(0,1-distance(middle(a),middle(b))/40);
         const back=rock*Math.sin(travel*Math.PI)*(count===3?7:15);
         const side=foot?1:-1;
         feet[foot]=clearLane(vadd(feet[foot],rot([0,back],angle)),feet[p.support],angle,side);
         // The last two contacts must match the next opening exactly.
         // Leave space for the first of them before the stance is fixed.
         if(j===count-2){
           const heading=blend(a.angle,b.angle,(j+1)/count);
           feet[foot]=clearLane(feet[foot],b.feet[p.support],heading,side)
         }
       }
       const span=rot(vsub(feet[1],feet[0]),-angle);
       const stride=distance(feet[foot],p.feet[foot]);
       // Prefer at least 11 cm across the feet, compact stances, and short strides.
       cost+=.015*stride*stride+30*Math.max(0,11-span[0])**2+
         2*Math.max(0,mag(span)-47)**2+3*Math.max(0,stride-64)**2;
       return {feet,support:foot,angle,chest,pre:angle-p.angle,pivot:0,delay:0,open:chest-angle}
     });
     cost+=4*Math.max(0,64-distance(middle(row[0]),middle(row[1])))**2;
     frames.push(row)
   }
   return {frames,cost}
 }

 // Carry the last travelling step through the change. The final two
 // footprints must stay exactly where the next figure expects them.
 // Approach those footprints *along* its first stride instead of
 // finishing an unrelated rock and then reversing on the downbeat.
 function approach(frames,outgoing,entry){
   const count=frames.length-1;
   const start=frames[0],end=frames[count];
   // Each adjustable landing continues some outgoing travel and then
   // draws back from the opening marks to set up the next stride.
   const curve=count===3?[[.12,.16]]:[[.6,0],[.4,.12],[.12,.4],[0,.4]];
   const cap=(v,len)=>mul(v,Math.min(1,len/Math.max(.01,mag(v))));
   const course=start.map((p,i)=>{
     const q=end[i],foot=1-q.support;
     const arrival=cap(vsub(entry[i].feet[foot],q.feet[foot]),48);
     const leave=cap(vsub(middle(p),middle(outgoing[i])),21);
     return {arrival,leave}
   });
   // Reduce the bend for a tight crossing or a long recovery. Reuse the
   // same amount for the pair so neither partner independently teleports.
   for(const strength of [1,.65,.35]){
     const result=[start];
     for(let j=1;j<=count;j++){
       const row=frames[j].map((target,i)=>{
         const old=result[j-1][i],foot=target.support,feet=old.feet.slice();
         feet[foot]=target.feet[foot];
         if(j<count-1){
           const {arrival,leave}=course[i];
           const [carry,reach]=curve[j-1];
           const offset=vsub(mul(leave,carry),mul(arrival,reach));
           feet[foot]=clearLane(vadd(feet[foot],mul(offset,strength)),feet[1-foot],target.angle,foot?1:-1);
           if(j===count-2)
             feet[foot]=clearLane(feet[foot],end[i].feet[1-foot],frames[j+1][i].angle,foot?1:-1)
         }
         return {...target,feet}
       });
       const gap=distance(middle(row[0]),middle(row[1]));
       const clear=row.every((p,i)=>{
         const span=rot(vsub(p.feet[1],p.feet[0]),-p.angle);
         return span[0]>9&&mag(span)<51&&distance(p.feet[p.support],result[j-1][i].feet[p.support])<65
       });
       if(gap<60||gap>120||!clear)break;
       result.push(row)
     }
     if(result.length===frames.length)return result
   }
   return frames
 }
 // Choose a shared rotation and translation, never an independent path
 // for each partner. Prefer short steps, open lanes, and room to travel.
 function connect(from,next,count,outgoing){
   const first=next.scene.frames[0],last=next.scene.frames.at(-1);
   const origin=center(from),delta=vsub(center(last),center(first));
   // A three-step bridge has just one adjustable landing. Search finer
   // distances there so a traveling turn can recover more floor safely.
   const amounts=count===3?[1,.9,.8,.75,.7,.6,.45,0]:[1,.85,.7,.45,0];
   let best;
   for(let yaw=-75;yaw<=75;yaw+=15){
     const turn=from[0].angle-first[0].angle+yaw;
     const follow=nearest(first[1].angle+turn-from[1].angle);
     if(Math.abs(follow)>90)continue;
     // Bias the pair toward the center before a traveling figure.
     // Evaluate partial corrections too, to avoid crossing or overreaching.
     const path=rot(delta,turn);
     const aim=vadd(origin,mul(path,.58));
     const correction=mul(aim,Math.min(1,(count===3?63:74)/Math.max(1,mag(aim))));
     for(const k of amounts){
       const target=vsub(origin,mul(correction,k));
       const transform=placement(from,first,turn,target);
       const {frames,cost}=bridge(from,transform(first),count);
       const end=vadd(target,path);
       const score=cost+.016*(yaw*yaw+follow*follow)+.06*mag(target)**2+.18*mag(end)**2;
       if(!best||score<best.score)best={transform,frames,score}
     }
   }
   best.frames=approach(best.frames,outgoing,best.transform(next.scene.frames[1]));
   return best
 }
 function instruction(before,row,i){
   const a=before[i],b=row[i],foot=b.support;
   const [x,y]=rot(vsub(b.feet[foot],a.feet[foot]),-a.angle);
   const side=foot?'Right':'Left';
   const where=Math.hypot(x,y)<6?'in place':Math.abs(y)>Math.abs(x)?
     (y>0?'back':'forward'):(x>0)===(foot===1)?'out to the side':'draws in';
   return side+' '+where
 }
 function stepsFor(frames){
   return frames.slice(1).map((row,i)=>{
     const before=frames[i],last=i===frames.length-2;
     const turn=row[0].chest-before[0].chest;
     const lead=instruction(before,row,0),follow=instruction(before,row,1);
     const offer=last?'Keep the free foot light for the next step.':
       i%3===1?'Transfer fully and keep the frame soft.':
       i%3===2?'Keep the new direction as the feet collect.':
       Math.abs(turn)>2?'Open your chest slightly '+(turn>0?'right':'left')+'. Let the hands follow.':
       'Lead with your center and leave a clear lane.';
     const response=last?'Keep the free foot light for the next step.':
       i%3===1?'Finish the weight change over your own foot.':
       i%3===2?'Stay balanced and wait for the next invitation.':
       'Follow the direction of the chest on your own axis.';
     return [i?'Transfer':'!Open the path',lead,follow,lead+'. '+offer,follow+'. '+response]
   })
 }
 function join(prev,next){
   const from=prev.scene.frames.at(-1),first=next.scene.frames[0];
   const count=from[0].support===first[0].support?6:3;
   const match=count===6&&direct(from,next);
   if(match)return match;
   const {frames,transform}=connect(from,next,count,prev.scene.frames.at(-3));
   const move=placed(next,transform);
   move.scene.frames[0]=frames.at(-1);
   return {move,link:{
     block:{key:'link',steps:stepsFor(frames)},
     scene:{frames,offset:prev.scene.offset}
   }}
 }

 // A repeat must return to the actual opening marks, unlike a mix where
 // the next figure can be placed anywhere. Walk short distances directly.
 // After a change of sides, orbit the shared center to keep separate lanes.
 function repeat(scene){
   const first=scene.frames[0],last=scene.frames.at(-1),frames=[last];
   const start=center(last),end=center(first);
   const a=vsub(middle(last[0]),start),b=vsub(middle(first[0]),end);
   const bearing=v=>Math.atan2(v[1],v[0])/rad;
   let arc=nearest(bearing(b)-bearing(a));
   // A half orbit finishes with staggered feet. Use the direction of
   // travel to resolve the ambiguous half turn instead of unwinding it.
   const direction=last[0].angle-scene.frames.at(-2)[0].angle;
   if(Math.abs(arc)>160&&arc*direction<0)arc+=Math.sign(direction)*360;
   const around=Math.abs(arc)>55;
   const turns=last.map((p,i)=>{
     const turn=nearest(first[i].angle-p.angle);
     return turn===-180&&arc>0?180:turn
   });
   const reach=Math.max(...last.map((p,i)=>distance(middle(p),middle(first[i]))));
   const short=reach<32&&turns.every(t=>Math.abs(t)<36);
   const count=short?2:reach>72||around?6:4;
   // Keep the free shoe on its side of the supporting ball when
   // approaching a pivot. All coordinates here are in centimetres.
   function beside(target,base,angle,side){
     const width=side*rot(vsub(target,base),-angle)[0];
     return vadd(target,rot([side*Math.max(0,12-width),0],angle))
   }
   for(let j=1;j<=count;j++){
     const u=j/count,t=around?u:Math.min(1,j/(count-1));
     const c=lerp2(start,end,t);
     const axis=around?rot([33,0],bearing(a)+arc*t):lerp2(a,b,t);
     const row=frames.at(-1).map((p,i)=>{
       const from=last[i],to=first[i],foot=1-p.support,side=foot?1:-1;
       const angle=from.angle+turns[i]*u;
       const open=blend(from.chest-from.angle,to.chest-to.angle,u);
       const pivot=around?turns[i]/count/2:0;
       const feet=p.feet.slice();
       if(j===count||!pivot&&j===count-1){
         feet[foot]=to.feet[foot]
       }else{
         const lane=vadd(c,mul(axis,i?-1:1));
         feet[foot]=beside(vadd(lane,rot([side*15,0],angle)),feet[p.support],angle-pivot,side);
         // Leave room for the final step onto the exact opening support.
         if(pivot&&j===count-1){
           feet[foot]=beside(feet[foot],to.feet[p.support],to.angle-pivot,side)
         }
       }
       // As in landing(), release the old support only after touchdown.
       if(pivot)feet[p.support]=j===count?to.feet[p.support]:vadd(feet[foot],rot([-side*24,0],angle));
       return {feet,angle,chest:angle+open,support:foot,pre:angle-p.angle-pivot,pivot,delay:0,open}
     });
     frames.push(row)
   }
   return {frames,offset:scene.offset,scope:scene.scope||scene.frames}
 }
 // Mark time and walk back on the same clock as the lesson. The camera
 // bounds are those of the original phrase, including its alternate exit.
 function recovery(scene){
   const home=repeat(scene);
   const n=home.frames.length-1;
   const end=scene.frames.at(-1);
   const closed=end.every((p,i)=>{
     const q=scene.frames[0][i];
     return p.support===q.support&&Math.abs(nearest(p.chest-q.chest))<.01&&
       Math.abs(nearest(p.angle-q.angle))<.01&&p.feet.every((x,j)=>distance(x,q.feet[j])<.01)
   });
   const block={key:'mark',steps:home.frames.slice(1).map(()=>['Walk back'])};
   return {scene:home,block,closed,beats:n===2?2:4}
 }

 // The first eight beats mark time. At subsequent set boundaries the
 // preceding figure can finish during that same count-in. Build the first
 // set and a repeating set, with a future landing for the final pickup.
 function schedule(spec,sequence,pace){
   const notes=[];
   const main={scene:spec.scene,block:spec.block};
   const mark={scene:spec.markScene,block:spec.markBlock};
   const home=spec.home;
   function add(score,start,stepTime){
     score.block.steps.forEach((_,j)=>notes.push({score,idx:j+1,at:start+stepTime(j)}))
   }
   function wait(start,end){
     for(let t=start;t<end;t+=4)add(mark,t,timeAt)
   }
   wait(0,8);
   // Start from the exact stationary stance shown before playback.
   notes[0].at=.5;
   for(let base=0;base<=96;base+=96){
     for(const {start,until} of sequence){
       add(main,base+start,j=>timeAt(j)*pace);
       let t=base+start+timeAt(main.block.steps.length)*pace;
       const next=base+(until===96?104:until);
       if(!home.closed){
         // All gaps contain a whole number of bars. Use one bar for
         // travel, keeping the two short returns on beats one and three.
         add(home,t,j=>home.block.steps.length===6?timeAt(j):j*4/home.block.steps.length);
         t+=4
       }
       wait(t,next)
     }
   }
   return notes
 }
 // One swing runs from the instant the opposite foot lands until this
 // foot lands. The in-between diagram is a guide to the turn, not an
 // extra contact. Work in the frame rotating about the planted ball.
 const swings=new WeakMap();
 function atContact(before,after){
   const delay=(after.delay||0)+(after.pivot?.13:0);
   return blend(before,after.chest,ease((.5-delay)/(1-delay)))
 }
 // Index by the supporting contact, including both halves of lesson
 // ten. At other figure boundaries the destination still comes from
 // the new score. Never transfer a source clip's absolute floor origin.
 function sourceStep(key,index,role,binding){
   // Reuse the shoe study at its original phase even when only part of
   // it appears in a combination (e.g. Viradinha into Lateral).
   if(binding){
     const [id,j]=binding;
     if(id==='basic'||id==='lat')return measuredSteps[id][j];
     if(id==='vir')return (role?measuredSteps.response:measuredSteps.vir)[j];
     if(id==='turn')return (role?measuredSteps.turn:measuredSteps.opening)[j];
     return null
   }
   if(key==='basic'||(index>=6&&(key==='choice'||key==='move')))
     return measuredSteps.basic[index%6];
   if(key==='lat')return measuredSteps.lat[index];
   if(key==='vir')return (role?measuredSteps.response:measuredSteps.vir)[index];
   const turn=key==='travel'?index:index-3;
   if(['open','choice','move','travel'].includes(key)&&turn>=0&&turn<3)
     return (role?measuredSteps.turn:measuredSteps.opening)[turn];
   return null
 }
 // Smooth the observed residuals with a Bernstein polynomial. Duplicate
 // both endpoints so velocities vanish at contact. A monotone path stays
 // monotone, even if the recording holds the shoe for several samples.
 function channel(samples,u,end=0){
   if(!samples)return 0;
   const v=1-u,a=u*u,b=v*v;
   return .01*(a*b*(45*samples[0]*b**3+120*samples[1]*u*v*b*b+
     210*samples[2]*a*b*b+252*samples[3]*(u*v)**3+210*samples[4]*a*a*b+
     120*samples[5]*a*a*u*v+45*samples[6]*a**3)+end*a**4*(10*u*v+a))
 }
 // Reconstruct the reliable camera axis in the *placed* lesson.
 // The two far contacts encode both scale and orientation even after
 // a mixed move has rotated the entire phrase. A partial take or the
 // turning Lateral partner only uses local body-frame measurements.
 function travelAxis(frames,steps,index,role){
   const binding=steps?.[index];
   if(!binding)return null;
   const [id,j]=binding,first=index-j;
   const lateral=id==='lat',vir=id==='vir';
   if(!(lateral?!role:vir||id==='basic')||
     steps[first]?.[0]!==id||steps[first+5]?.[0]!==id)return null;
   const contact=i=>{
     const p=frames[first+i][role];
     return p.feet[p.support]
   };
   const a=contact(lateral?4:2),b=contact(lateral?1:5);
   // Isolate travel from the changing width of the standing legs.
   const axis=rot(lateral?[1,0]:[0,1],frames[first+1][0].angle);
   const span=rot(vsub(a,b),-frames[first+1][0].angle)[lateral?0:1];
   if(span<24)return null;
   return {axis,center:lerp2(a,b,.5),radius:span*(lateral?.485:vir?.44:.414),lateral,vir}
 }
 // Keep both tracks on the same clock. A solo study mirrors the
 // asymmetric channels to the other role. Paired takes use each
 // dancer's own motion. Ease out at an edit, never at every count.
 function recording(steps,index,role,frames){
   if(!steps?.[index])return null;
   const [id,j,weight]=steps[index];
   const data=globalThis.CompassoLibrary.data[id];
   const clip=(data.study||data[role?'follow':'lead'])[j];
   const root=travelAxis(frames,steps,index,role);
   // Anatomical left and right are opposite in partner practice.
   const loads=globalThis.CompassoLibrary.data.spot?.[role?'follow':'lead'];
   const side=frames[index+1][role].support;
   const load=loads?.[(index-index%2+side)%loads.length]?.values.load;
   // Denoise inside a transfer without shifting its peak or smearing a
   // landing. The endpoint slopes match the shared double-support pace.
   const curve=load?.map((v,i)=>i===0||i===8?0:.01*(.68*v+.16*(load[i-1]+load[i+1])));
   const slope=curve?.map((v,i)=>{
     if(i===0||i===8)return (i?-1:1)*Math.PI/8;
     const a=v-curve[i-1],b=curve[i+1]-v;
     return a*b>0?2*a*b/(a+b):0
   });
   const mirror=data.study&&role?-1:1;
   const strength=weight*(id==='leader'&&role?.15:1);
   const connects=d=>steps[index+d]?.[0]===id&&steps[index+d][1]===j+d;
   const start=!connects(-1),end=!connects(1);
   function sample(u){
     const phase=8*clamp(u),k=Math.min(7,Math.floor(phase));
     const fade=(start?ease(u/.33):1)*(end?ease((1-u)/.33):1);
     const scale=.01*strength*fade;
     const read=key=>{
       const v=clip.values[key];
       return v?scale*blend(v[k],v[k+1],phase-k):0
     };
     // Loading is independent of the edit fade. In a transition it
     // still starts and ends at the two shared-weight contacts.
     const t=phase-k,v=1-t;
     const pressure=curve?clamp(blend(curve[k],curve[k+1],ease(t))+
       t*v*(v*slope[k]-t*slope[k+1])):undefined;
     return {id,sourceIndex:j,mirror,strength:strength*fade,load:pressure,drive:read('drive'),
       root:clip.values.travel?root:null,travel:read('travel'),
       sway:mirror*read('sway'),settle:read('settle'),
       lean:read('lean'),side:mirror*read('side'),twist:mirror*read('twist'),
       tilt:mirror*read('tilt'),roll:mirror*read('roll'),bend:read('bend'),
       heel:read('heel'),hand:read('hand'),gap:read('gap'),
       lift:strength*channel(clip.lift,u)}
   }
   return {sample,path:clip.path,curve:clip.curve,strength}
 }
 function planSwing(p,a,b,take,steps,index,role,frames){
   const source=recording(steps,index,role,frames);
   const foot=b.support,base=a.feet[a.support];
   const start=a.angle-a.pivot,turn=a.pivot+b.pre;
   const from=rot(vsub(p.feet[foot],base),-start);
   const to=rot(vsub(b.feet[foot],base),-start-turn);
   const side=foot?1:-1,arc=clamp(Math.abs(turn)/105);
   const travel=clamp(distance(p.feet[foot],b.feet[foot])/42);
   // Unwrap the entrance to the next figure. Its own signed turn may
   // exceed 180 degrees, so never fold that into a shorter spin.
   const wrap=360*Math.round((a.angle+b.pre+b.pivot-b.angle)/360);
   const chest0=atContact(p.chest,a),chest1=atContact(a.chest-wrap,b)+wrap;
   const image=take?.[0],world=source?.path;
   // A profile or rear view has a reliable screen-space travel axis.
   // Fuse it with the relative ankle projection when both were visible.
   const path=image&&world?image.map((x,i)=>(x+world[i])/2):image??world;
   // Use the contact-to-contact timing from the clear camera axis. A
   // large single-frame displacement means an occluded shoe or a turn.
   // Reduce its influence to avoid snapping into the last few samples.
   let fidelity=0;
   if(path){
     let peak=100-path[6];
     for(let k=0;k<7;k++)peak=Math.max(peak,path[k]-(path[k-1]||0));
     fidelity=(source?.strength??1)*(.97-.70*arc)*(1-.30*ease((peak-31)/37))
   }
   function sweep(u){
     const planned=ease(u)+1.4*arc*(u*(1-u))**2*(1-2*u);
     return path?blend(planned,channel(path,u,100),fidelity):planned
   }
   // The ankle curves out of the straight line between contacts. Work
   // perpendicular to that line in the rotating support frame, limiting
   // depth inferred from a single camera and retiring it during pivots.
   const delta=vsub(to,from),span=mag(delta);
   const across=span>0?[-delta[1]/span,delta[0]/span]:[0,0];
   const bend=source?.curve?fidelity*(1-arc):0;
   const width=Math.min(11,side*from[0],side*to[0]);
   const gather=travel*(.10+.23*across[0]**2)*(1-.87*bend);
   function location(u,x){
     const reach=lerp2(from,to,x),pass=4*x*(1-x);
     const tuck=pass*(gather+.52*arc);
     // Ease the gathering foot through the last 6 cm of clearance,
     // avoiding an abrupt change of speed as the ankles pass.
     const room=Math.max(0,side*reach[0]-10);
     reach[0]-=side*(room<6?room*room/12:room-3)*tuck;
     reach[1]*=1-arc*.53*pass;
     if(bend){
       const lateral=6*bend*Math.tanh(channel(source.curve,u)*span/6);
       // Near the planted shoe, reserve one clear lane. Taper an inward
       // curve smoothly rather than clipping the ankle at the boundary.
       const space=Math.max(0,side*reach[0]-width),dx=side*across[0]*lateral;
       reach[0]+=side*(dx<0?-space*Math.tanh(-dx/Math.max(.001,space)):dx);
       reach[1]+=across[1]*lateral
     }
     return vadd(base,rot(reach,start+turn*x))
   }
   // Only build the trail if the top-down view actually requests one.
   let paths;
   function trail(){
     if(!paths){
       paths=[[],[]];
       for(let k=0;k<=24;k++){
         paths[foot].push(location(k/24,sweep(k/24)));
         paths[a.support].push(base)
       }
     }
     return paths
   }
   function sample(u){
     const x=sweep(u),feet=[],bearings=[];
     feet[a.support]=base;
     feet[foot]=location(u,x);
     bearings[a.support]=start+a.pivot*x;
     bearings[foot]=p.angle+(a.pre+turn)*x;
     // Lift as the shoe actually passes the other leg. Keep part of
     // the timed release for the heel even on a delayed push-off.
     const y=ease(u),air=4*blend(y*(1-y),x*(1-x),.38);
     return {feet,support:a.support,angle:start+turn*x,
       chest:blend(chest0,chest1,x),bearings,swing:{u,travel,pivot:a.pivot,trail,
         air,capture:source?.sample(u),
         knee:channel(take?.[1],u),heel:channel(take?.[2],u),carry:channel(take?.[3],u)}}
   }
   return {p,b,take,steps,index,sample}
 }
 function stride(score,idx,next,u){
   const {frames}=score.scene,entry=frames[idx-1],strike=frames[idx];
   return strike.map((a,i)=>{
     const p=entry[i],b=next[i];
     let plan=swings.get(a);
     const steps=globalThis.CompassoLibrary?.lessons[score.block.key]?.steps;
     const take=sourceStep(score.block.key,idx-1,i,steps?.[idx-1]);
     if(!plan||plan.p!==p||plan.b!==b||plan.take!==take||plan.steps!==steps||plan.index!==idx-1){
       plan=planSwing(p,a,b,take,steps,idx-1,i,frames);
       swings.set(a,plan)
     }
     const body=plan.sample(u);
     // The free shoe can be approaching the next figure. Its supporting
     // leg still owns the current weight transfer until the next landing.
     body.swing.figure=score.block.key;
     body.swing.step=idx-1;
     return body
   })
 }
 function songPose(notes,beat,reduce){
   const at=beat<96?beat:96+mod(beat,96);
   let i=0,hi=notes.length;
   while(i+1<hi){
     const mid=(i+hi)>>1;
     if(notes[mid].at<=at)i=mid;
     else hi=mid
   }
   const a=notes[i],b=notes[i+1];
   if(at<notes[0].at)return {...a,idx:reduce?0:1,f:reduce?1:.5*glide(at/a.at,a.at,.34)};
   if(reduce)return {...a,f:1};
   const duration=b.at-a.at;
   const u=clamp((at-a.at)/duration);
   const f=dancePhase(a.score.scene.frames[a.idx],u,duration);
   return {...(f<.5?b:a),f,stride:stride(a.score,a.idx,b.score.scene.frames[b.idx],u)}
 }

 // Evaluate the same choreography on either side of the current instant.
 // These pure probes also work when paused, seeking or looping a phrase.
 function previewPose(spec,beat,loop,fresh=false){
   const end=timeAt(spec.block.steps.length);
   const period=end+(spec.home.closed?0:spec.home.beats);
   // A pickup occurs only when leaving rest. Once underway, treat
   // the return walk and the next repetition as consecutive landings.
   const pickup=.25;
   if((!loop||fresh)&&beat<pickup)return {score:spec,idx:1,f:.5*glide(beat/pickup,pickup,.34)};
   const at=loop?mod(beat-pickup,period):Math.min(end,beat)-pickup;
   const back=loop&&at>=end;
   const score=back?spec.home:spec,down=back?at-end:at;
   const n=score.block.steps.length,walk=back&&n!==6;
   let j=0;
   while(j+1<n&&(walk?j+1:timeAt(j+1))<=down)j++;
   const since=down-(walk?j:timeAt(j));
   const width=walk?1:lengthAt(j);
   const last=j===n-1;
   if(last&&!loop)return {score,idx:n,f:.5+.5*glide(since/(width-pickup),width-pickup,.34)};
   const next=last?(back||spec.home.closed?spec:spec.home):score;
   const idx=last?1:j+2,u=since/width;
   const f=dancePhase(score.scene.frames[j+1],u,width);
   return {score:f<.5?next:score,idx:f<.5?idx:j+1,f,
     stride:stride(score,j+1,next.scene.frames[idx],u)}
 }
 // The study slider is linear within one transfer. On resuming, find
 // that same foot position on the musical timeline, including the pickup.
 function previewBeat(spec,j,f){
   let lo=0,hi=timeAt(spec.block.steps.length);
   for(let k=0;k<32;k++){
     const mid=(lo+hi)/2;
     const pose=previewPose(spec,mid,false);
     if(pose.idx-1+pose.f<j+f)lo=mid;else hi=mid
   }
   return hi
 }
 function probe(score,idx,f,flow){
   const {frames}=score.scene;
   const to=frames[idx],from=frames[Math.max(0,idx-1)];
   const pair=flow?.stride??(idx?to.map((p,j)=>between(from[j],p,f,true,true)):to);
   return {...flow,key:score.block.key,pair,from,to,index:idx,t:idx?f:0,musical:true}
 }
 function track(spec,at){
   const key=spec.block.key;
   return seconds=>{
     const {score,idx,f,stride}=at(seconds);
     return probe(score,idx,f,score.block.key==='mark'?{linkFrom:key,linkTo:key,stride}:{stride})
   }
 }
 return {join,repeat,recovery,stride,schedule,songPose,previewPose,previewBeat,probe,track}
})();
