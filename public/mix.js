// One score in absolute beats. The only stationary count-in opens the set.
// Each subsequent figure starts on the other side of a moving join.
const DanceMix=(()=>{
 const soloStudies=new Set([5,9,11,14,15,16,17,18]);
 const eligible=(n,partner)=>!partner||!soloStudies.has(n);
 const duration=(move,pace)=>move.block.steps.length/3*2*pace;
 function plan({moves,partner,pace,limit=Infinity,random=Math.random,notice=()=>2}){
   const pool=moves.filter(m=>eligible(m.n,partner));
   if(pool.length<2)return [];
   const result=[];
   let bag=[],beat=0;
   while(Number.isFinite(limit)||result.length<Math.max(8,pool.length)){
     const previous=result.at(-1);
     if(!bag.length){
       bag=pool.slice();
       for(let i=bag.length-1;i>0;i--){
         const j=Math.floor(random()*(i+1));
         [bag[i],bag[j]]=[bag[j],bag[i]]
       }
       if(bag.at(-1).n===previous?.move.n){
         [bag[0],bag[bag.length-1]]=[bag.at(-1),bag[0]]
       }
     }
     const raw=bag.pop();
     const {move,link}=previous?DanceFlow.join(previous.move,raw):{move:raw,link:null};
     const start=previous?beat+(link?duration(link,pace):0):8;
     const end=start+duration(move,pace);
     if(end>limit+.0001)break;
     // Announce the change during the outgoing figure. Leave additional space
     // for long Portuguese names and fast, uneven beat maps.
     const call=previous?Math.max(previous.start,beat-Math.max(2*pace,notice(move,beat))):0;
     result.push({move,link,beat,start,end,call,pace});
     beat=end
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
         stride=DanceFlow.stride(score,idx,target,age);
         f=dancePhase(score.scene.frames[idx],age,lengthAt(j));
         if(f<.5){
           if(idx===size){pose=parts[i+1].score;idx=1}else idx++
         }
       }
     }
   }
   const frame={...camera(parts,i,beat),link:!!incoming,stride};
   if(first&&!idx&&!reduce)frame.prepare=ease((beat-.6)/.5)*ease((from-.5*pace-beat)/.75)*Math.sin(beat*Math.PI*.5)**2;
   const boundary=isLink?index:next&&beat>=to-.5*pace?index+1:
     index>0&&beat<from+pace?index:0;
   if(boundary){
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
 return {eligible,plan,calls,segments,position,track}
})();
