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
 function clearLane(point,base,angle,side,minimum=11){
   const width=side*rot(vsub(point,base),-angle)[0];
   return width>=minimum?point:vadd(point,rot([side*(minimum-width),0],angle))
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

 // Rank whole paths, including the step on each side of the bridge.
 // A direction change is less jarring inside the bridge than on entry.
 // Below 5 cm, prefer a readable transfer over fitting a noisy angle.
 function motionCost(rows,outgoing,entry){
   let cost=0;
   for(let i=0;i<2;i++){
     const first=rows[0][i],foot=first.support;
     let last=vsub(first.feet[foot],outgoing[i].feet[foot]);
     for(let j=1;j<=rows.length;j++){
       const p=(rows[j]||entry)[i],k=p.support;
       const step=vsub(p.feet[k],rows[j-1][i].feet[k]);
       const size=mag(step),next=j===rows.length;
       const alignment=(step[0]*last[0]+step[1]*last[1])/Math.max(25,mag(last)*size);
       if(!next)cost+=1.5*Math.max(0,11-size)**2+.09*Math.max(0,size-45)**2;
       cost+=(next?88:j===1?37:24)*(1-alignment);
       last=step
     }
   }
   return cost
 }
 // Carry the last travelling step through the change. The final two
 // footprints must stay exactly where the next figure expects them.
 // Approach those footprints *along* its first stride instead of
 // finishing an unrelated rock and then reversing on the downbeat.
 function approach(frames,outgoing,entry,returning=false){
   const count=frames.length-1;
   const start=frames[0],end=frames[count];
   // Outgoing momentum, setup for the next stride, shared rock in cm.
   const curve=count===3?[[.12,.4,9]]:[[.6,0,10],[.4,.12,17],[.12,.4,14],[0,.4,7]];
   const cap=(v,len)=>mul(v,Math.min(1,len/Math.max(.01,mag(v))));
   const course=start.map((p,i)=>{
     const q=end[i],foot=1-q.support;
     const arrival=cap(vsub(entry[i].feet[foot],q.feet[foot]),48);
     const leave=cap(vsub(middle(p),middle(outgoing[i])),21);
     return {arrival,leave}
   });
   const maxGap=Math.max(120,...[start,end].map(row=>distance(middle(row[0]),middle(row[1]))));
   const rock=Math.max(0,1-distance(center(start),center(end))/65);
   // Compare the original opening rock with both partners travelling
   // together forward, back or sideways. Plan once, outside rendering.
   const directions=rock?[null,0,180,90,-90]:[null,0];
   let best=frames,bestCost=Infinity;
   for(const way of directions)for(const strength of [1,.65,.5,.35]){
     const result=[start];
     for(let j=1;j<=count;j++){
       const row=frames[j].map((target,i)=>{
         const old=result[j-1][i],foot=target.support,feet=old.feet.slice();
         feet[foot]=target.feet[foot];
         if(j<count-1){
           const {arrival,leave}=course[i];
           const [carry,reach,amount]=curve[j-1];
           const offset=vsub(mul(leave,carry),mul(arrival,reach));
           if(way!==null){
             // Cover a long return early so the last quick is already
             // travelling into the next slow step.
             const progress=count===6&&!rock?[.34,.54,.78,1][j-1]:j/(count-1);
             const path=lerp2(start[i].feet[foot],end[i].feet[foot],progress);
             const bend=rot([0,amount*rock],frames[j][0].angle+way);
             feet[foot]=vadd(path,bend);
             if(j===count-2&&mag(arrival)>6)feet[foot]=lerp2(feet[foot],end[i].feet[foot],strength*.84)
           }
           // On a return the old heel is still at its previous angle.
           // Allow for the sideways projection of the 19 cm ball-to-heel
           // segment. This leaves straight walks and mixed joins alone.
           const lane=returning?11+19*Math.abs(Math.sin((target.angle-old.angle)*rad)):11;
           feet[foot]=clearLane(vadd(feet[foot],mul(offset,strength)),feet[1-foot],target.angle,foot?1:-1,lane);
           if(j===count-2)
             feet[foot]=clearLane(feet[foot],end[i].feet[1-foot],frames[j+1][i].angle,foot?1:-1,lane)
         }
         return {...target,feet}
       });
       const gap=distance(middle(row[0]),middle(row[1]));
       const clear=row.every((p,i)=>{
         const span=rot(vsub(p.feet[1],p.feet[0]),-p.angle);
         return span[0]>9&&mag(span)<51&&distance(p.feet[p.support],result[j-1][i].feet[p.support])<65
       });
       if(gap<60||gap>maxGap||!clear)break;
       result.push(row)
     }
     if(result.length!==frames.length)continue;
     const cost=motionCost(result,outgoing,entry);
     if(cost<bestCost){bestCost=cost;best=result}
   }
   return best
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
 // Compare the two entries to the same closed phrase. Count 1 stays
 // count 1; the alternate entry starts just after the third landing.
 // Read the original six contacts for the measured travel axis and
 // hand timing. Reflecting positions would reverse the taught pivots.
 function startSide(score,right){
   const base=score.scene.practiceSource||score;
   const {scene,block}=base;
   if(!right||!['basic','vir','lat'].includes(block.key)||block.steps.length!==6)return base;
   const {frames}=scene;
   const entry=frames[3].map(p=>({...p,practiceStart:block.key}));
   return {...base,
     scene:{...scene,practiceSource:{scene,block},offset:0,frames:[entry,...frames.slice(4),...frames.slice(1,4)]},
     block:{...block,steps:[...block.steps.slice(3),...block.steps.slice(0,3)]}}
 }
 function rigIndex(scene,idx){
   return scene.practiceSource?(idx?1+(idx+2)%6:4):idx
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

 // A Bônus study needs a travelling B → A, not the generic recovery
 // orbit. These are authored practice marks, in cm from each dancer's
 // last stance. The follow retraces the lane as the lead arcs around it.
 // Mirror the steps and chest openings, then rotate the pair together
 // so a placed Bônus in a mix has exactly the same geometry.
 function bonusReturn(scene){
   const last=scene.frames.at(-1),frames=[last];
   const side=last[0].support?1:-1,yaw=last[0].angle-side*180;
   const origins=last.map(middle);
   // x, z, change of heading, chest opening for lead and follow.
   const marks=[
     [[  6,11,-24,-5],[ 15, -36,-15, -8]],
     [[-27,46,-30,-8],[-19, -55,-25,-10]],
     [[-10,32,-33,-6],[-11, -87,-70,-10]],
     [[ 22,71,-51,-4],[ 13, -88,-35,  4]],
     [[  2,78,-28, 2],[-21,-126,-25, 12]],
     [[ 26,78,-14, 9],[  3,-126,-10, 18]]
   ];
   for(const pair of marks){
     const row=pair.map(([x,z,turn,open],i)=>{
       const target=vadd(origins[i],rot([side*x,z],yaw));
       return landing(frames.at(-1)[i],[...target,side*turn,0,side*open])
     });
     frames.push(row)
   }
   const steps=stepsFor(frames);
   steps[0][0]='!Return to A';
   steps[0][3]=steps[0][1]+'. Open the lane with your legs and let the hands follow.';
   steps[0][4]=steps[0][2]+'. Travel back along the same line.';
   return {block:{key:'bonusreturn',steps},scene:{frames,offset:scene.offset,scope:scene.scope||scene.frames},
     closed:false,beats:4}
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
   // Keep the same six transfers per bar even for a very short return.
   // Preserve the turn count, including a full revolution, on the way in.
   const count=6;
   if(!around){
     const home=first.map((p,i)=>{
       const angle=last[i].angle+turns[i];
       return {...p,angle,chest:angle+(p.chest-p.angle)}
     });
     const path=bridge(last,home,count);
     return {frames:approach(path.frames,scene.frames.at(-3),scene.frames[1],!!scene.clearReturn),
       offset:scene.offset,scope:scene.scope||scene.frames}
   }
   // Keep the free shoe on its side of the supporting ball when
   // approaching a pivot. All coordinates here are in centimetres.
   function beside(target,base,angle,side){
     const width=side*rot(vsub(target,base),-angle)[0];
     const lane=12+(scene.clearReturn?19*Math.abs(Math.sin(arc*rad/(2*count))):0);
     return vadd(target,rot([side*Math.max(0,lane-width),0],angle))
   }
   for(let j=1;j<=count;j++){
     const u=j/count;
     const c=lerp2(start,end,u);
     const axis=rot([scene.embrace==='orbit'?19:33,0],bearing(a)+arc*u);
     const row=frames.at(-1).map((p,i)=>{
       const from=last[i],to=first[i],foot=1-p.support,side=foot?1:-1;
       const angle=from.angle+turns[i]*u;
       const open=blend(from.chest-from.angle,to.chest-to.angle,u);
       const pivot=turns[i]/count/2;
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
   const end=scene.frames.at(-1);
   const closed=end.every((p,i)=>{
     const q=scene.frames[0][i];
     return p.support===q.support&&Math.abs(nearest(p.chest-q.chest))<.01&&
       Math.abs(nearest(p.angle-q.angle))<.01&&p.feet.every((x,j)=>distance(x,q.feet[j])<.01)
   });
   const block={key:'mark',steps:home.frames.slice(1).map(()=>['Walk back'])};
   return {scene:home,block,closed,beats:4}
 }

 // Mark a compact basic on the count-in. Both dancers move along one
 // axis, including when they start at a right angle. Aim the last quick
 // into the next lead step and finish exactly on the opening support.
 function markTime(scene){
   const first=scene.frames[0],frames=[first];
   const [lead,follow]=first;
   const angle=lead.angle+nearest(follow.angle-180-lead.angle)/2;
   const foot=1-lead.support;
   const entry=vsub(scene.frames[1][0].feet[foot],lead.feet[foot]);
   const direction=rot(entry,-angle)[1]<0?-1:1;
   for(const cm of [12,16,6,-8,0,0]){
     const shift=rot([0,direction*cm],angle);
     frames.push(frames.at(-1).map((p,i)=>{
       const support=1-p.support,feet=p.feet.slice();
       feet[support]=vadd(first[i].feet[support],shift);
       return {...p,feet,support,pre:0,pivot:0,delay:0}
     }))
   }
   return {scene:{frames,scope:scene.scope||scene.frames,offset:scene.offset},
     block:{key:'mark',steps:stepsFor(frames)}}
 }
 // The first eight beats mark time. At subsequent set boundaries the
 // preceding figure can finish during that same count-in. Build the first
 // set and a repeating set, with a future landing for the final pickup.
 function schedule(spec,sequence,pace){
   const notes=[];
   const main={scene:spec.scene,block:spec.block};
   const mark=markTime(spec.scene);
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
         add(home,t,timeAt);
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
   if(['simple','open','choice','move','travel'].includes(key)&&turn>=0&&turn<3)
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
 // Each studio cue has its own source coverage. Never restart at a
 // contact. Taper once as we enter and leave the observed passage.
 function studioCue(signal,step,u){
   if(!signal)return 0;
   const {first,values}=signal;
   const end=values.length-1,x=8*(step-first+u);
   if(x<=0||x>=end)return 0;
   const i=Math.floor(x),f=x-i,g=1-f;
   const ramp=Math.min(1,x/6,(end-x)/6);
   const fade=ramp**3*(10-15*ramp+6*ramp*ramp);
   return .001*fade*(g**3*values[Math.max(0,i-1)]+(4-6*f*f+3*f**3)*values[i]+
     (4-6*g*g+3*g**3)*values[i+1]+f**3*values[Math.min(end,i+2)])/6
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
 function recording(steps,index,role,frames,linked){
   if(!steps?.[index])return null;
   const [id,j,weight]=steps[index];
   const data=globalThis.CompassoLibrary.data[id];
   const person=role?'follow':'lead';
   const base=(data.study||data[person])[j],extra=steps[index][3]?.[person];
   // A reviewed take is scoped to this figure and interval. An absent
   // marker keeps the original track, never the other dancer's override.
   const clip=extra?{...base,...extra,values:{...base.values,...extra.values}}:base;
   const measured=base.observation;
   const views=globalThis.CompassoLibrary.views;
   const root=travelAxis(frames,steps,index,role);
   // Require the entire source phrase. A three-step excerpt borrowed
   // by a different lesson has its own exit and hand change.
   const studio=!extra&&steps[index-j]?.[0]===id&&steps[index-j+5]?.[0]===id
     ?globalThis.CompassoLibrary.studio?.[id]:null;
   // Anatomical left and right are opposite in partner practice.
   const loads=globalThis.CompassoLibrary.data.spot?.[role?'follow':'lead'];
   const side=frames[index+1][role].support;
   const transfer=loads?.[(index-index%2+side)%loads.length]?.values;
   const load=transfer?.load;
   // Denoise inside a transfer without shifting its peak or smearing a
   // landing. The endpoint slopes match the shared double-support pace.
   const curve=load?.map((v,i)=>i===0||i===8?0:.01*(.68*v+.16*(load[i-1]+load[i+1])));
   const slope=curve?.map((v,i)=>{
     if(i===0||i===8)return (i?-1:1)*Math.PI/8;
     const a=v-curve[i-1],b=curve[i+1]-v;
     return a*b>0?2*a*b/(a+b):0
   });
   const mirror=data.study&&role?-1:1;
   const freeShoe=(mirror<0?1-side:side)?'L':'R';
   const shoeYaw=clip.values['yaw'+freeShoe]?.slice(1,8);
   const shoeRoll=clip.values['roll'+freeShoe]?.slice(1,8);
   const strength=weight*(id==='leader'&&role?.15:1);
   const connects=d=>steps[index+d]?.[0]===id&&steps[index+d][1]===j+d;
   const start=!connects(-1),end=!connects(1);
   const hands=mirror<0?['R','L']:['L','R'];
   const local={};
   for(const name of ['over','level','palmL','palmR','flexL','flexR']){
     if(measured?.[name])local[name]=measured[name].slice(1,8)
   }
   // The elbow and wrist observations are much noisier than a footfall.
   // Reconstruct a continuous arm curve in contact time, including the
   // actual start and end values. Cache its controls once per support.
   const controls=Object.create(null);
   for(const side of hands)for(const name of ['height','reach','elbow','open']){
     const key=name+side,values=clip.values[key];
     if(values)controls[key]=values.slice(1,8)
   }
   function sample(u,continuation){
     const phase=8*clamp(u),k=Math.min(7,Math.floor(phase));
     const fade=continuation*(start?ease(u/.33):1)*(end?ease((1-u)/.33):1);
     const scale=.01*strength*fade;
     const read=key=>{
       const v=clip.values[key];
       if(controls?.[key]){
         const x=1-u,initial=v[0]*x**8*(10*u*x+x*x);
         return scale*(initial+100*channel(controls[key],u,v[8]))
       }
       return v?scale*blend(v[k],v[k+1],phase-k):0
     };
     // Loading is independent of the edit fade. In a transition it
     // still starts and ends at the two shared-weight contacts.
     const t=phase-k,v=1-t;
     const pressure=curve?clamp(blend(curve[k],curve[k+1],ease(t))+
       t*v*(v*slope[k]-t*slope[k+1])):undefined;
     // Retain the differences between the four actual transfers of
     // each dancer. Remove the slope between double-support endpoints.
     const residual=key=>{
       const m=transfer?.[key];
       return m?.length===9 ? .01*(blend(m[k],m[k+1],t)-blend(m[0],m[8],u)):0
     };
     const accent=key=>strength*fade*channel(local[key],u);
     const arms=hands.map(side=>({
       height:read('height'+side)+(extra?.values?.['height'+side]?0:.22*accent('palm'+side)),
       reach:read('reach'+side),open:read('open'+side),elbow:read('elbow'+side)}));
     // Preserve a reviewed transfer exactly. In the teaching tracks
     // the stance and free legs bend at different times during a pass.
     const compression=extra?0:accent('flex'+(freeShoe==='L'?'R':'L'));
     const release=extra?0:accent('flex'+freeShoe);
     return {id,sourceIndex:j,mirror,strength:strength*fade,load:pressure,drive:read('drive'),arms,
       compression,release,reviewed:!!extra,
       profile:!role&&studio?.trunk?strength*fade*studioCue(studio.trunk,j,u):0,
       shoulder:!role&&studio?.shoulder?strength*fade*studioCue(studio.shoulder,j,u):0,
       distance:studioCue(studio?.distance,j,u),clasp:studioCue(studio?.clasp,j,u),
       shift:extra?.values?.sway?0:mirror*accent('over'),level:extra?.values?.settle||id==='basic'?0:accent('level'),
       twoView:views&&!extra?views:undefined,
       inclination:residual('roll'),sink:residual('settle'),coil:residual('twist'),
       root:clip.values.travel?root:null,travel:read('travel'),
       sway:mirror*read('sway'),settle:read('settle'),
       lean:read('lean'),side:mirror*read('side'),twist:mirror*read('twist'),
       tilt:mirror*read('tilt'),roll:mirror*read('roll'),bend:read('bend'),
       heel:read('heel'),hand:read('hand'),gap:read('gap'),
       shoeRoll:shoeRoll?strength*channel(shoeRoll,u):undefined,
       shoeYaw:shoeYaw?mirror*strength*channel(shoeYaw,u):undefined,
       lift:strength*channel(clip.lift,u)}
   }
   // The measured bend is signed along the free ankle's travel, so
   // rotating or reversing a step needs no special case. Reflect it
   // exactly once when the planned support is the opposite shoe.
   const ankleCurve=extra?.curve&&extra.support!==side?extra.curve.map(v=>-v):extra?.curve;
   return {sample,path:clip.path,curve:extra?.path?ankleCurve:clip.curve,strength,
     projection:extra?.path?null:measured?.step,views:extra?null:views,calibrated:!!extra?.path}
 }
 function planSwing(p,a,b,take,steps,index,role,frames,key,linked){
   const source=recording(steps,index,role,frames,linked);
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
   const prior=source?.calibrated?world:image&&world?image.map((x,i)=>blend(x,world[i],.75)):image??world;
   const screen=source?.projection;
   const path=prior&&screen?prior.map((x,i)=>blend(x,screen[i],.32*(1-arc))):prior??screen;
   // The Warsaw step opens sideways then collects. Transfer only its
   // timing, weighted by how lateral this actual step is. The teaching
   // map, rotation, opposite role and support contacts remain authoritative.
   const change=Math.abs(to[0])-Math.abs(from[0]);
   const sideTravel=key==='wave'||!source?.views?0:travel*(1-.82*arc)*clamp(Math.abs(change)/28);
   const study=source?.views;
   const timedSide=sideTravel?(change>0?study.opening:study.collection):null;
   const hipCurve=sideTravel?study.hips.slice(1,8):null;
   const armCurve=sideTravel?study.wrists.slice(1,8):null;
   // Use the contact-to-contact timing from the clear camera axis. A
   // large single-frame displacement means an occluded shoe or a turn.
   // Reduce its influence to avoid snapping into the last few samples.
   let fidelity=0;
   if(path){
     let peak=100-path[6];
     for(let k=0;k<7;k++)peak=Math.max(peak,path[k]-(path[k-1]||0));
     // A heel hidden behind the other dancer can reappear almost at
     // contact. Ease that jump over the swing, keeping the landing time.
     const occluded=linked&&(key==='vir'||key==='lat');
     const penalty=occluded?.67*ease((peak-25)/35):.30*ease((peak-31)/37);
     fidelity=(source?.strength??1)*(.97-.70*arc)*(1-penalty)
   }
   // Retain quick collections between two holds. A monotone cubic
   // passes through the denoised observations without overshoot. Mix
   // with the broader curve to soften acceleration in turns.
   const timed=!linked&&path&&[0,...path,100].map((v,i,row)=>
     .01*(i>0&&i<8?.60*v+.20*(row[i-1]+row[i+1]):v));
   const slopes=timed&&timed.map((v,i)=>{
     if(!i||i===8)return 0;
     const a=v-timed[i-1],b=timed[i+1]-v;
     return a*b>0?2*a*b/(a+b):0
   });
   // Preserve the observed early/late collection, but never let a
   // hidden shoe's last observation force a rush into the landing.
   // The observed component uses a degree-ten Bézier with matching
   // endpoint controls, so it adds no velocity or acceleration on contact.
   const smoothPath=linked&&path&&path.map((x,i)=>i===0?0:i===6?100:x);
   const minimumJerk=t=>t*t*t*(10+t*(6*t-15));
   function originalSweep(u){
     if(linked){
       // A pivot sweeps a longer arc. Carry speed through its middle
       // rather than asking the ankle to catch up in a single frame.
       const base=blend(ease(u),minimumJerk(u),.45-.22*arc);
       return smoothPath?blend(base,channel(smoothPath,u,100),.52*fidelity):base
     }
     const planned=ease(u)+1.4*arc*(u*(1-u))**2*(1-2*u);
     if(!path)return planned;
     const i=Math.min(7,Math.floor(8*u)),t=8*u-i,v=1-t;
     const observed=blend(timed[i],timed[i+1],ease(t))+t*v*(v*slopes[i]-t*slopes[i+1]);
     return blend(planned,blend(channel(path,u,100),observed,.4*(1-arc)),fidelity)
   }
   function sweep(u){
     const x=originalSweep(u);
     if(!timedSide)return x;
     // Bézier controls with duplicated endpoints. A detected crossing
     // cannot reverse travel, or change the velocity at either contact.
     const v=1-u;
     const y=u*u*(15*v**4*timedSide[1]+20*u*v**3*timedSide[2]+
       15*u*u*v*v*timedSide[3]+100*u**3*(6*v+u))*.01;
     return blend(x,y,.34*sideTravel*study.agreement.span)
   }
   // The ankle curves out of the straight line between contacts. Work
   // perpendicular to that line in the rotating support frame, limiting
   // depth inferred from a single camera and retiring it during pivots.
   const delta=vsub(to,from),span=mag(delta);
   const across=span>0?[-delta[1]/span,delta[0]/span]:[0,0];
   // Keep the photographed curve out of the turn itself. The support
   // frame already describes that arc. For calibrated footage, replace
   // the generic inward pass rather than adding it to the observed bend.
   const bend=source?.curve?fidelity*(1-arc):0;
   const collection=source?.calibrated&&source.curve?1-bend:1-.55*bend;
   const width=Math.min(11,side*from[0],side*to[0]);
   // Pass closer when travelling along the lane. Keep the full
   // sideways stride for Lateral and space for the heel on a pivot.
   const gather=travel*(.065+.50*across[0]**2)*collection*(1-.72*arc);
   // In Bônus the follow turns through the lane. Collect the outside of
   // the long pivot in lane coordinates, not screen x, then let the heel
   // clear the other shoe on release. Both corrections vanish at contact.
   const bonusFollow=role===1&&(key==='bonus'||key==='bonusleft');
   const outside=bonusFollow&&index===1?rot([side,0],frames[0][0].angle):null;
   function location(u,x){
     const reach=lerp2(from,to,x),pass=4*x*(1-x);
     const tuck=pass*(gather+.52*arc);
     // Ease the gathering foot through the last 6 cm of clearance,
     // avoiding an abrupt change of speed as the ankles pass.
     const room=Math.max(0,side*reach[0]-10);
     reach[0]-=side*(room<6?room*room/12:room-3)*tuck;
     reach[1]*=1-arc*.53*pass;
     if(bend){
       const lateral=7*bend*Math.tanh(channel(source.curve,u)*span/7);
       // Near the planted shoe, reserve one clear lane. Taper an inward
       // curve smoothly rather than clipping the ankle at the boundary.
       const space=Math.max(0,side*reach[0]-width),dx=side*across[0]*lateral;
       reach[0]+=side*(dx<0?-space*Math.tanh(-dx/Math.max(.001,space)):dx);
       reach[1]+=across[1]*lateral
     }
     if(bonusFollow&&index===2)reach[0]+=side*4*pass;
     const relative=rot(reach,start+turn*x);
     if(outside){
       const spanAcross=relative[0]*outside[0]+relative[1]*outside[1];
       const collect=.2*pass*spanAcross*ease(spanAcross/16);
       return vadd(base,vsub(relative,mul(outside,collect)))
     }
     return vadd(base,relative)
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
   // Hip travel is measured along the line between the two ankle
   // midpoints. Express this in floor coordinates, preserving sign
   // when the lead retreats or the follow reverses.
   const responseVector=source?mul(vsub(b.feet[foot],p.feet[foot]),.5):null;
   const passage=linked?responseVector:null;
   function sample(u,continuation){
     const x=sweep(u),feet=[],bearings=[],capture=source?.sample(u,continuation);
     if(capture&&sideTravel){
       const w=sideTravel*capture.strength;
       // The filmed lead travels toward his right. Reflect the hip
       // delay when the dancer is traveling the other way.
       capture.shift-=Math.sign(to[0]-from[0])*w*study.agreement.center*channel(hipCurve,u);
       const carriage=.36*w*study.agreement.spread*channel(armCurve,u);
       for(const arm of capture.arms)arm.open+=carriage;
     }
     feet[a.support]=base;
     feet[foot]=location(u,x);
     bearings[a.support]=start+a.pivot*x;
     // The toe can open and collect independently of the torso. Keep
     // the observed residual in the free shoe only, easing to the
     // taught bearing at both contacts even in a mixed figure.
     const opening=capture?.shoeYaw;
     const point=opening==null?4*x*(1-x)*travel*(side*4+3*delta[0]/Math.max(42,span))
       :14*Math.tanh(.65*opening/(14*rad));
     bearings[foot]=p.angle+(a.pre+turn)*x+point*(1-.65*arc);
     // Lift as the shoe actually passes the other leg. Keep part of
     // the timed release for the heel even on a delayed push-off.
     const y=ease(u),air=4*blend(y*(1-y),x*(1-x),.38);
     return {feet,support:a.support,angle:start+turn*x,
       chest:blend(chest0,chest1,x),bearings,swing:{u,travel,pivot:a.pivot,trail,
         air,capture,continuation,passage,responseVector,
         knee:channel(take?.[1],u),heel:channel(take?.[2],u),carry:channel(take?.[3],u)}}
   }
   return {p,b,take,steps,index,key,sample}
 }
 function stride(score,idx,next,u,continuation=1){
   const {frames}=score.scene,entry=frames[idx-1],strike=frames[idx];
   const sourceFrames=score.scene.practiceSource?.scene.frames||frames;
   const index=rigIndex(score.scene,idx)-1;
   return strike.map((a,i)=>{
     const p=entry[i],b=next[i];
     let plan=swings.get(a);
     const steps=globalThis.CompassoLibrary?.lessons[score.block.key]?.steps;
     const take=sourceStep(score.block.key,index,i,steps?.[index]);
     if(!plan||plan.p!==p||plan.b!==b||plan.take!==take||plan.steps!==steps||plan.index!==index||plan.key!==score.block.key){
       plan=planSwing(p,a,b,take,steps,index,i,sourceFrames,score.block.key,score.scene.foundation);
       swings.set(a,plan)
     }
     const body=plan.sample(u,continuation);
     // The free shoe can be approaching the next figure. Its supporting
     // leg still owns the current weight transfer until the next landing.
     body.swing.figure=score.block.key;
     body.swing.step=index;
     if(score.scene.practiceSource)body.swing.practiceStep=idx-1;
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
   // An alternate start cuts into the middle of a measured take. Ease
   // its offsets in and out when entering or leaving the marking steps.
   const continuation=!a.score.scene.practiceSource?1:
     a.idx===1&&notes[i-1]?.score.block.key==='mark'?ease(u/.33):
     b.score.block.key==='mark'?ease((1-u)/.33):1;
   return {...(f<.5?b:a),f,stride:stride(a.score,a.idx,b.score.scene.frames[b.idx],u,continuation)}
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
   const n=score.block.steps.length;
   let j=0;
   while(j+1<n&&timeAt(j+1)<=down)j++;
   const since=down-timeAt(j);
   const width=lengthAt(j);
   const last=j===n-1;
   if(last&&!loop)return {score,idx:n,f:.5+.5*glide(since/(width-pickup),width-pickup,.34)};
   const next=last?(back||spec.home.closed?spec:spec.home):score;
   const idx=last?1:j+2,u=since/width;
   const f=dancePhase(score.scene.frames[j+1],u,width);
   // One-shot playback finishes with both shoes on the last marks.
   // Ease the recorded body offsets into the final two-foot hold. A
   // loop, mix or song always has another stride and keeps its motion.
   const pickupFromRest=spec.scene.practiceSource&&(!loop||fresh)&&!j&&beat<pickup+width;
   const continuation=pickupFromRest?ease(u/.33):!loop&&j===n-2?ease((1-u)/.67):1;
   return {score:f<.5?next:score,idx:f<.5?idx:j+1,f,
     stride:stride(score,j+1,next.scene.frames[idx],u,continuation)}
 }
 // The study slider is linear within one transfer. On resuming, find
 // that same foot position on the musical timeline, including the pickup.
 function previewBeat(spec,j,f,back=false){
   const end=timeAt(spec.block.steps.length);
   let lo=back?end:0,hi=back?end+spec.home.beats:end;
   for(let k=0;k<32;k++){
     const mid=(lo+hi)/2;
     const pose=previewPose(spec,mid,back);
     // Just before a loop boundary the free foot can already belong to
     // the next pass. Keep the search monotonic across that pickup.
     const progress=back&&pose.score===spec?(mid<end+spec.home.beats/2?0:spec.home.block.steps.length):pose.idx-1+pose.f;
     if(progress<j+f)lo=mid;else hi=mid
   }
   return hi
 }
 function probe(score,idx,f,flow){
   const {frames}=score.scene;
   const to=frames[idx],from=frames[Math.max(0,idx-1)];
   const pair=flow?.stride??(idx?to.map((p,j)=>between(from[j],p,f,true,true)):to);
   return {...flow,key:score.block.key,pair,from,to,index:rigIndex(score.scene,idx),t:idx?f:0,musical:true}
 }
 function track(spec,at){
   const key=spec.block.key;
   return seconds=>{
     const {score,idx,f,stride}=at(seconds);
     return probe(score,idx,f,score.block.key==='mark'?{linkFrom:key,linkTo:key,stride}:{stride})
   }
 }
 return {join,startSide,rigIndex,bonusReturn,repeat,recovery,stride,schedule,songPose,previewPose,previewBeat,probe,track}
})();
