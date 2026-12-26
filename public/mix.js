// One score in absolute beats. The only stationary count-in opens the set.
// Each subsequent figure starts on the other side of a moving join.
const DanceMix=(()=>{
 const soloStudies=new Set([5,9,11,14,15,16,17,18]);
 const eligible=(n,partner)=>!partner||!soloStudies.has(n);
 const duration=(move,pace)=>move.block.steps.length/3*2*pace;
 function append(result,raw,{pace,partner,path=false,limit=Infinity,notice=()=>2},placed=false){
   const previous=result.at(-1),beat=previous?.end??0;
   const {move,link}=previous&&!placed?DanceFlow.join(previous.move,raw):{move:raw,link:null};
   const start=previous?beat+(link?duration(link,pace):0):(path?0:8);
   const end=start+duration(move,pace);
   if(end>limit+.0001)return false;
   // Announce the change during the outgoing figure. Leave additional space
   // for long Portuguese names and fast, uneven beat maps.
   const call=previous?Math.max(previous.start,beat-Math.max(2*pace,notice(move,beat))):0;
   result.push({move,link,beat,start,end,call,pace,handsFree:partner===false,pathStudy:path});
   return true
 }
 // This is a single 18-contact phrase. Adapt the two exits on the
 // floor, before solving the legs. Every new support inherits the planted
 // shoe from the previous count in the same world frame.
 function foundationFlow(options){
   const [basic,vir,lat]=[1,2,3].map(n=>options.moves.find(m=>m.n===n));
   if(!basic||!vir||!lat)return [];
   const home=basic.scene.frames.at(-1);
   const land=(frames,lead,follow)=>frames.push(frames.at(-1).map((p,i)=>landing(p,i?follow:lead)));
   // Open the lead's right side on the retreat. During the second triple
   // the follow walks down the lane while the lead crosses to meet it.
   const turn=[home];
   land(turn,[-32,60,0,0,30],[-4,-4,0,0,18]);
   land(turn,[-15,65,0,0,36],[14,22,0,180,-32]);
   land(turn,[-36,54,0,0,30],[33,9,0,0,-40]);
   // A diagonal landing keeps the left shoe on its own side of the
   // standing leg. Finish the change of direction over the longer slow.
   land(turn,[26,43,0,0,6],[-5,-8,-35,-55,-30]);
   land(turn,[12,15,0,0,-25],[-43,-30,-90,-90,64]);
   land(turn,[32,38,0,0,-27],[-27,-54,0,0,58]);
   // Retain the original Lateral crossing. Shorten the return, replacing
   // its second pivot with a quarter turn to meet the basic face to face.
   const lane=[turn.at(-1),...lat.scene.frames.slice(1,4)];
   land(lane,[15,43,0,0,4],[13,-36,-14,0,-51]);
   land(lane,home[0].feet[0],[...home[1].feet[1],-76]);
   land(lane,home[0].feet[1],home[1].feet[0]);
   const place=(move,frames,finish)=>{
     const steps=move.block.steps.map((row,i)=>finish[i]? [row[0],...finish[i]]:row);
     return {...move,scene:{...move.scene,frames,foundation:true},block:{...move.block,steps}}
   };
   const phrase=[place(basic,basic.scene.frames,{}),place(vir,turn,[
     ['Left diagonally back','Right forward','Step off the line. Open your right side.','Step forward into the space on your right foot.'],
     ['Right back','Left, pivot right','Turn your chest toward your partner. Leave room for the pivot.','Land on your left, then turn right over it.'],
     ['Settle left','Settle right','Settle on the left as the turn finishes.','Collect onto the right before traveling.'],
     ['Right to the side','Left into the lane','Step right to clear the lane. Let your partner travel.','Step left along the open line.'],
     ['Left forward','Right, turn to face','Turn your chest left to follow the crossing.','Turn on the right and finish looking across the lane.'],
     ['Settle right','Left along the lane','Settle right. Leave the left foot free to travel.','Transfer onto the left. Keep the chest toward the lead.']
   ]),place(lat,lane,{
     3:['Right toward center','Left toward center','Make the return smaller. Bring your chest back to center.','Shorten the return on your left.'],
     4:['Left forward','Right back, face lead','Meet your partner squarely over your left.','Turn a quarter left and step back on the right.'],
     5:['Weight onto right','Weight onto left','Receive the weight on your right. Let the next left travel back.','Settle onto the left. Keep the right free to walk forward.']
   })];
   const result=[];
   if(!(options.pace>0))return [];
   const count=Number.isFinite(options.limit)?Math.floor(options.limit/(4*options.pace)):9;
   while(result.length<count&&append(result,phrase[result.length%3],options,true)){
     result.at(-1).foundation=true
   }
   return result
 }
 function plan(options){
   const {moves,partner,basic,startBasic,limit=Infinity,random=Math.random}=options;
   const pool=moves.filter(m=>eligible(m.n,partner));
   if(pool.length<2)return [];
   const result=[];
   let drawn=0;
   function add(raw){
     if(!append(result,raw,options))return false;
     drawn++;
     // In a guided set, a short phrase may need another pass to make room
     // for the next spoken call. Rejoin the actual contacts on each pass.
     const first=result.at(-1);
     while(options.repeatWhile?.(first,result.at(-1))){
       if(!append(result,raw,options))return false;
       result.at(-1).continuation=true
     }
     return true
   }
   // An optional opening basic uses its own slot only if it isn't in the bag.
   const extra=!!startBasic&&!pool.some(m=>m.n===1);
   if(extra&&!add(basic))return [];
   let bag=[];
   while(Number.isFinite(limit)||drawn<Math.max(8,pool.length+Number(extra))){
     const previous=result.at(-1);
     if(!bag.length){
       bag=pool.slice();
       for(let i=bag.length-1;i>0;i--){
         const j=Math.floor(random()*(i+1));
         [bag[i],bag[j]]=[bag[j],bag[i]]
       }
       if(!previous&&startBasic){
         const k=bag.findIndex(m=>m.n===1);
         [bag[k],bag[bag.length-1]]=[bag.at(-1),bag[k]]
       }else if(bag.at(-1).n===previous?.move.n){
         [bag[0],bag[bag.length-1]]=[bag.at(-1),bag[0]]
       }
     }
     if(!add(bag.pop()))break
   }
   return result
 }
 // The return already starts on the last two Bônus supports. Only the exit
 // lesson needs a new placement, or an additional walking transition.
 function bonusPath(outward,exit,pace){
   const result=[],options={pace,partner:false,path:true};
   append(result,outward,options);
   const back={...DanceFlow.bonusReturn(outward.scene),pt:'Retorno · B → A',en:'Return to A'};
   append(result,back,options,true);
   append(result,exit,options);
   return result
 }
 // Lock the exit before the final quick launches the next free foot. Rejoin
 // every later figure from the actual new stance, never a translated copy
 // of the old path. A finite song may lose a trailing, incomplete call.
 function canReplace(rounds,index,beat){
   const next=rounds[index];
   return !!next&&index>0&&next.move.n!==1&&beat<next.beat-.75*next.pace
 }
 function basicInstead(options,rounds,index,beat){
   if(!canReplace(rounds,index,beat))return null;
   const result=rounds.slice(0,index);
   if(!append(result,options.basic,options))return null;
   for(let i=index+1;i<rounds.length;i++){
     const n=rounds[i].move.n;
     const raw=n===1?options.basic:options.moves.find(m=>m.n===n);
     if(!append(result,raw,options))break
   }
   return result
 }
 function calls(rounds,language,countPace=0){
   const events=[];
   const count=(at,n,span)=>events.push({at,id:'call-'+language+'-'+(n%4),span});
   rounds.forEach(({move,link,call,beat,start,end},index)=>{
     events.push({at:call,id:move.nameClip,name:true,until:index?beat:start-4});
     const offset=move.scene.offset?2:0;
     if(!index)for(let i=0;i<4;i++)count(start-4+i,i+offset,1);
     if(countPace){
       if(link)for(let b=beat,i=0;b<start;b+=countPace,i++)count(b,i+(link.scene.offset?2:0),countPace);
       for(let b=start,i=0;b<end;b+=countPace,i++)count(b,i+offset,countPace)
     }
   });
   // Each name owns its window. Counts can never obscure the upcoming figure.
   const names=events.filter(e=>e.name);
   return events.filter(e=>e.name||!names.some(n=>e.at<n.until&&e.at+e.span>n.at))
     .sort((a,b)=>a.at-b.at)
 }

 // Fit the camera to a moving window. The same smooth center and scale are
 // used on either side of every boundary, including on seeks and replays.
 function bounds(score){
   const feet=score.scene.frames.flatMap(pair=>pair.flatMap(body=>body.feet));
   const x=feet.map(p=>p[0]),y=feet.map(p=>p[1]);
   const width=Math.max(...x)-Math.min(...x),height=Math.max(...y)-Math.min(...y);
   const center=[Math.min(...x)+width/2,Math.min(...y)+height/2];
   return {center,width,height,extent:Math.max(1.34,...feet.map(p=>.02*mag(vsub(p,center))))}
 }
 function segments(rounds){
   const result=[];
   function add(score,from,to,index,isLink){
     result.push({score,from,to,index,isLink,view:bounds(score)})
   }
   rounds.forEach(({move,link,beat,start,end},i)=>{
     if(link)add(link,beat,start,i,true);
     add(move,start,end,i,false)
   });
   if(rounds[0]?.foundation){
     const view=bounds({scene:{frames:rounds.slice(0,3).flatMap(r=>r.move.scene.frames)}});
     for(const part of result)part.view=view
   }
   return result
 }
 function camera(segments,i,beat){
   const {from,to,view}=segments[i];
   const mid=(from+to)/2;
   const other=segments[i+(beat<mid?-1:1)];
   if(!other)return view;
   const boundary=beat<mid?from:to;
   const span=Math.min(to-from,other.to-other.from)/2;
   const t=ease(.5-.5*clamp(Math.abs(beat-boundary)/span));
   return {center:lerp2(view.center,other.view.center,t),
     width:blend(view.width,other.view.width,t),height:blend(view.height,other.view.height,t),
     extent:blend(view.extent,other.view.extent,t)}
 }
 function position(rounds,parts,beat,reduce=false){
   const i=Math.max(0,parts.findLastIndex(p=>p.from<=beat));
   const part=parts[i],{score,from,to,index,isLink}=part,round=rounds[index];
   const pace=round.pace,down=(beat-from)/pace,size=score.block.steps.length;
   const next=rounds[index+1],first=beat<rounds[0].start,done=beat>=rounds.at(-1).end;
   const incoming=isLink?round:next&&beat>=next.call?next:null;
   let j=0,idx=0,f=1,pose=score,stride;
   if(first){
     if(!reduce&&down>=-.5){idx=1;f=.5*glide(1+2*down,.5,.34)}
   }else if(done){idx=size;j=size-1}
   else{
     while(j+1<size&&timeAt(j+1)<=down)j++;
     idx=j+1;
     if(!reduce){
       const age=clamp((down-timeAt(j))/lengthAt(j));
       if(idx===size&&!parts[i+1])f=.5+.5*glide(age,lengthAt(j),.34);
       else{
         const target=idx===size?parts[i+1].score.scene.frames[1]:score.scene.frames[idx+1];
         const stop=idx===size-1&&!parts[i+1];
         stride=DanceFlow.stride(score,idx,target,age,stop?ease((1-age)/.67):1);
         f=dancePhase(score.scene.frames[idx],age,lengthAt(j));
         if(f<.5){
           if(idx===size){pose=parts[i+1].score;idx=1}else idx++
         }
       }
     }
   }
   const frame={...camera(parts,i,beat),foundation:!!round.foundation,link:!!incoming,stride,handsFree:round.handsFree,pathStudy:round.pathStudy};
   if(first&&!idx&&!reduce)frame.prepare=ease((beat-.6)/.5)*ease((from-.5*pace-beat)/.75)*Math.sin(beat*Math.PI*.5)**2;
   const boundary=isLink?index:next&&beat>=to-.5*pace?index+1:
     index>0&&beat<from+pace?index:0;
   if(boundary&&(!rounds[boundary].continuation||rounds[boundary].link)){
     const r=rounds[boundary],prev=rounds[boundary-1];
     const a=r.beat-.5*pace,b=r.start+pace;
     frame.linkFrom=prev.move.block.key;frame.linkTo=r.move.block.key;
     frame.linkProgress=clamp((beat-a)/(b-a));
     frame.link=true
   }
   return {part,round,pose,j,idx,f,first,done,incoming,frame}
 }
 function track(rounds,parts,beatAt){
   return seconds=>{
     const {pose,idx,f,frame}=position(rounds,parts,beatAt(seconds));
     return DanceFlow.probe(pose,idx,f,frame)
   }
 }
 return {eligible,plan,foundationFlow,bonusPath,canReplace,basicInstead,calls,segments,position,track}
})();
