// Freestyle has no access to the selected lesson, set list or expected feet.
// Only normalized measurements are retained, and only for the current phrase.
const DanceRecognition=(()=>{
 const keys=['basic','vir','lat','alt','wave','orbit','travel','yo','bonus','choice',
   'elastic','balanco','viralat','leaderturn','pairturn','bonusleft','piao','transition',
   'spotbasic','simple'];
 const number=key=>key==='move'?10:key==='open'?3:keys.indexOf(key)+1;
 const rad=Math.PI/180,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const avg=(a,b)=>(a+b)/2;
 const median=a=>a.slice().sort((a,b)=>a-b)[Math.floor(a.length/2)];
 const span=a=>Math.max(...a)-Math.min(...a);
 const visible=p=>p&&Number.isFinite(p.x+p.y)&&(p.visibility??1)>=.4&&(p.presence??1)>=.45;
 const center=(a,b)=>({x:avg(a.x,b.x),y:avg(a.y,b.y),z:avg(a.z,b.z)});
 // Anatomical axes make the pose descriptor independent of lens yaw.
 // Image coordinates enter only for relative travel on the floor.
 function measure(t,p,w){
   const joints=[11,12,23,24,27,28];
   if(!joints.every(i=>w?.[i]&&Number.isFinite(w[i].x+w[i].y+w[i].z)&&
     (visible(p?.[i])||i>=27&&visible(p?.[i+2])&&visible(p?.[i+4]))))return null;
   const a=w[11],b=w[12],l=w[23],r=w[24],ankles=[w[27],w[28]];
   const h=center(l,r),neck=center(a,b),size=h.y-neck.y;
   const width=Math.hypot(a.x-b.x,a.z-b.z);
   if(width<.13||size<.19||size>.85)return null;
   const yaw=Math.atan2(a.z-b.z,a.x-b.x),c=Math.cos(yaw),s=Math.sin(yaw);
   const side=(a,b)=>((a.x-b.x)*c+(a.z-b.z)*s)/size;
   const fore=(a,b)=>((a.x-b.x)*s-(a.z-b.z)*c)/size;
   const hands=[15,16].map(i=>visible(p[i])&&w[i]&&Number.isFinite(w[i].x+w[i].y+w[i].z)?w[i]:null);
   const hip=center(p[23],p[24]),height=hip.y-avg(p[11].y,p[12].y);
   if(height<.065)return null;
   return {t,yaw,x:hip.x,h:height,values:[
     side(...ankles),fore(...ankles),(ankles[0].y-ankles[1].y)/size,
     side(neck,h),fore(neck,h),Math.sin(Math.atan2(l.z-r.z,l.x-r.x)-yaw),
     (l.y-r.y)/size,...hands.map(j=>j?(neck.y-j.y)/size:null),
     ...hands.map(j=>j?side(j,neck):null),...hands.map(j=>j?fore(j,neck):null)
   ]}
 }
 // Sample equal time cells. Reject partial windows rather than stretching
 // the last visible dancer across an occlusion. The first two channels
 // retain direction and winding through a full rotation.
 function signature(rows,start,end){
   const length=end-start,a=rows.filter(v=>v&&v.t>=start-1e-5&&v.t<=end+1e-5);
   if(length<=0||a.length<8||a[0].t-start>length*.15||end-a.at(-1).t>length*.15)return null;
   const heights=median(a.map(v=>v.h)),n=12;
   const frames=[];
   let angle=0;
   for(const [i,row] of a.entries()){
     const prev=a[i-1];
     if(prev){
       if(row.t-prev.t>Math.min(.44,length*.21))return null;
       angle+=wrap(row.yaw-prev.yaw)
     }
     frames.push({u:(row.t-start)/length,values:[angle,(row.x-a[0].x)/heights,...row.values]})
   }
   const trace=Array.from({length:n},(_,i)=>{
     const sum=Array(15).fill(0),weights=sum.slice();
     const u=(i+.5)/n;
     for(const frame of frames){
       const scale=1-Math.abs(frame.u-u)*7;
       if(scale<=0)continue;
       frame.values.forEach((v,j)=>{
         if(Number.isFinite(v)){sum[j]+=v*scale;weights[j]+=scale}
       })
     }
     return sum.map((v,j)=>weights[j]?v/weights[j]:null)
   });
   if(trace.some(f=>f.slice(0,9).some(v=>!Number.isFinite(v))))return null;
   const origin=trace[0].slice(0,2);
   for(const f of trace){
     f[0]-=origin[0];f[1]-=origin[1];
     f.forEach((v,i)=>{if(v!=null)f[i]=Math.round(v*100)/100})
   }
   return trace
 }
 // Channel widths reflect natural variation across people. Down-weight
 // foreshortened screen travel and never treat a hidden hand as a zero.
 const widths=[.82,.78,.4,.52,.19,.19,.23,.39,.14,.58,.58,.59,.59,.5,.5];
 const weights=[3,.7,1,1.4,.7,.65,1,.65,.45,.7,.7,.45,.45,.55,.55];
 function cost(a,b){
   let error=0,weight=0;
   for(let j=0;j<widths.length;j++){
     if(a[j]==null||b[j]==null)continue;
     const diff=Math.abs(a[j]-b[j])/widths[j];
     error+=weights[j]*Math.min(3,diff);weight+=weights[j]
   }
   return weight?error/weight:Infinity
 }
 // Constrained temporal alignment tolerates a late pivot without turning
 // one isolated pose into an entire phrase.
 function distance(a,b){
   let prev=[0,...Array(12).fill(Infinity)];
   for(let i=1;i<=12;i++){
     const line=Array(13).fill(Infinity);
     for(let j=Math.max(1,i-2);j<=Math.min(12,i+2);j++){
       line[j]=cost(a[i-1],b[j-1])+Math.min(prev[j-1],prev[j]+.045,line[j-1]+.045)
     }
     prev=line
   }
   return prev[12]/12
 }
 function stats(trace){
   const col=i=>trace.map(f=>f[i]).filter(Number.isFinite);
   const yaw=col(0),turn=yaw.at(-1)/rad;
   return {turn,arc:span(yaw)/rad,travel:span(col(1)),side:span(col(2)),forward:span(col(3)),
     rise:span(col(4)),lean:span(col(6)),hands:col(9).length+col(10).length,
     swing:Math.max(span(col(9)),span(col(10)))}
 }
 function rank(trace,refs,role,beats){
   const best=new Map();
   for(const ref of refs){
     if(ref.beats!==beats||ref.role!=='study'&&role!==ref.role)continue;
     // An eight-beat figure needs evidence on both sides of the join.
     // Preserve the individual first and second halves so a well-danced
     // opening alone can never imply an improvised ending.
     const first=distance(trace,ref.trace);
     const d=beats===8?Math.max(first,distance(trace.slice(12),ref.trace.slice(12))):first;
     if(d<(best.get(ref.key)?.d??Infinity))best.set(ref.key,{d,key:ref.key,source:ref.source,role:ref.role})
   }
   return [...best.values()].sort((a,b)=>a.d-b.d)
 }
 function reversals(trace,column){
   // Relative ankle and hip heights cancel camera bounce. Ignore small
   // reversals around the same point. No contact points are awarded here.
   let edge=trace[0][column],direction=0,changes=0;
   for(const row of trace){
     const delta=row[column]-edge;
     if(Math.abs(delta)<.018&&delta*direction<=0)continue;
     if(delta*direction<0)changes++;
     direction=Math.sign(delta);edge=row[column]
   }
   return changes
 }
 function identify(trace,refs,role,beats){
   if(!trace)return null;
   const f=stats(trace);
   const bodyWave=f.lean>=.07&&f.swing>=.32&&f.hands>=12;
   // Short weight shifts in place can leave very little horizontal travel.
   // Stillness, hand gestures or a single lean cannot supply this evidence.
   const shifts=beats===4&&f.rise>=.055&&f.travel>=.05&&f.travel<.52&&
     f.arc<35&&f.forward<.45&&f.side<.4;
   const quiet=!bodyWave&&f.arc<15&&f.side<.18&&f.forward<.23&&f.rise<.1&&f.lean<.16;
   if(quiet&&!shifts)return null;
   const [first,second]=rank(trace,refs,role,beats);
   if(!first)return null;
   const {key,d}=first;
   const margin=(second?.d??1)-d;
   // A three-transfer fragment is much less distinctive than a full
   // figure. A loose match here could mislabel half a basic as travel.
   if(d>(beats===2?.24:.39)||margin<Math.max(.04,.17*d)||key==='leaderturn'&&role!=='lead')return null;
   if(quiet&&key!=='spotbasic')return null;
   if(key==='spotbasic'){
     // Pelvic tilt can reveal the return when a shoe barely leaves the floor.
     const ankles=reversals(trace,4);
     if(!shifts||f.lean>.42||!ankles||ankles<2&&reversals(trace,8)<2)return null;
   }
   if(key==='simple'){
     // The filmed three-step turn is a fragment. A complete simple turn
     // needs the preparation and the return in the same four-beat window.
     const hand=trace.map(frame=>frame[role==='lead'?9:10]).filter(Number.isFinite);
     const top=Math.max(...hand);
     if(beats!==4||hand.length<7||top<.08||top-hand[0]<.4||top-hand.at(-1)<.22)return null;
     if(role==='follow'?(Math.abs(f.turn)<235||f.arc-Math.abs(f.turn)>80):f.arc>55)return null;
   }
   if(key==='wave'&&!bodyWave&&f.lean<.13)return null;
   if(['alt','yo','bonus','bonusleft','leaderturn','open'].includes(key)&&f.hands<8)return null;
   // No match probability is inferred from this score. It is a gate for
   // repeatability and separation from competing studies.
   const confidence=.96-.45*d-Math.max(0,.11-margin);
   if(confidence<.75)return null;
   return {key,confidence,lesson:number(key),role,source:first.source}
 }
 // A matching shared rotation needs motion from each dancer. A camera pan
 // translates both hips the same way and cannot satisfy the travel test.
 function rotation(a,b){
   const one=stats(a),two=stats(b);
   const dx=t=>t.at(-1)[1]-t[0][1];
   const turn=f=>Math.abs(f.turn);
   if(one.turn*two.turn<=0||Math.abs(one.turn-two.turn)>45||dx(a)*dx(b)>-.015||
     Math.min(turn(one),turn(two))<53||Math.max(one.arc-turn(one),two.arc-turn(two))>35)return null;
   const arc=avg(turn(one),turn(two));
   return arc<112?'orbit':arc>=115&&arc<=222?'piao':null
 }
 function circular(a,b){
   const parts=trace=>[0,6,12,18].map(i=>(trace[i+5][0]-trace[i][0])/rad);
   const l=parts(a),r=parts(b);
   const linked=i=>l[i]*r[i]>0&&Math.min(Math.abs(l[i]),Math.abs(r[i]))>12&&
     Math.max(Math.abs(l[i]),Math.abs(r[i]))<90;
   return Math.abs(l[0])>195&&Math.abs(r[0])<85&&Math.abs(r[2])>195&&Math.abs(l[2])<85&&
     linked(1)&&linked(3)&&l[1]*l[3]>0
 }
 function create({at,pace=1,role,from=8,refs=FreestyleReferences}){
   const roles=role==='both'?['lead','follow']:[role];
   if(![1,2].includes(pace)||!Number.isFinite(at(from)))throw Error('Invalid song clock');
   const streams=roles.map(role=>({role,rows:[],history:[]}));
   let next=from+2*pace;
   function gap(){
     for(const s of streams){s.rows=[];s.history=[]}
   }
   function collect(t,raw,dancers){
     for(const s of streams){
       const dancer=dancers.find(d=>d.role===s.role);
       if(!dancer?.ok)continue;
       const i=dancer.index,row=measure(t,raw.landmarks?.[i],raw.worldLandmarks?.[i]);
       if(row)s.rows.push(row)
     }
   }
   function scan(t){
     const found=[];
     if(!Number.isFinite(t))return found;
     while(at(next)<=t+.00001){
       const end=at(next),mid=at(next-4*pace);
       if(!(at(next+2*pace)>end))throw Error('Non-increasing song clock');
       for(const beats of [2,4,8]){
         if(next<from+beats*pace)continue;
         const start=at(next-beats*pace);
         const traces=streams.map(s=>{
           if(beats!==8)return signature(s.rows,start,end);
           const a=signature(s.rows,start,mid),b=signature(s.rows,mid,end);
           return a&&b?a.concat(b):null
         });
         const pair=traces.length===2&&traces.every(Boolean);
         const joint=pair&&(beats===4?rotation(...traces):beats===8&&circular(...traces)?'pairturn':null);
         const matches=traces.map((trace,i)=>identify(trace,refs,streams[i].role,beats));
         // A lead can raise a hand without inviting a turn. With both
         // partners visible, reject a conflicting stationary follow.
         if(pair&&beats===4&&matches[0]?.key==='simple'&&Math.abs(stats(traces[1]).turn)<235)
           matches[0]=null;
         if(pair&&beats===4&&matches[0]?.key==='leaderturn'&&(!matches[1]||matches[1].key==='spotbasic')){
           const follow=stats(traces[1]);
           // Marking in place by itself is never evidence of the lead's turn.
           if(follow.arc<42&&follow.travel<.52&&follow.forward+follow.rise>.16)
             matches[1]={key:'leaderturn',role:'follow',lesson:14,confidence:.79}
         }
         for(const [i,trace] of traces.entries()){
           if(!trace)continue;
           const s=streams[i],role=s.role;
           let match=matches[i];
           if(joint&&(!match||match.confidence<.87))match={key:joint,role,lesson:number(joint),confidence:.81};
           if(beats===4){
             // A visible change of heading followed by a straight, out-and-back
             // diagonal, after a rotation. A plain basic alone is ambiguous.
             const before=s.history.find(e=>e.key==='piao'&&e.end===start);
             const f=stats(trace),turn=Math.abs(f.turn);
             if(before&&turn>=7&&turn<38&&f.arc<48&&f.travel>.23&&f.forward>.48&&
                Math.abs(trace.at(-1)[1])<f.travel*.56&&(!match||match.key==='basic')){
               s.history.push({role,key:'exit',confidence:.78,start,end})
             }
           }
           if(!match)continue;
           const marker={...match,start,end};
           if(beats===2&&['open','turn','travel','virFirst','latSecond'].includes(match.key)||
              beats===4&&['basic','piao'].includes(match.key))s.history.push(marker);
           if(!['virFirst','latSecond'].includes(match.key)&&(beats!==2||match.key!=='open'))found.push(marker)
         }
       }
       for(const s of streams){
         // Consider complete phase spans only. A possible half-phrase
         // inside the second bar should not override the whole bar.
         const window=s.history.filter(e=>e.start>=at(next-8*pace)-.001);
         for(const pattern of [['open','turn','travel','basic'],['virFirst','latSecond'],['piao','exit']]){
           const phases=window.filter(e=>pattern.includes(e.key));
           for(const event of DancePhrases.compose(phases))if(event.end===end)found.push(event)
         }
         s.rows=s.rows.filter(r=>r.t>=at(next-6*pace)-.001);s.history=window
       }
       next+=2*pace
     }
     return found
   }
   function update(t,raw,dancers){
     if(t<at(from))return [];
     collect(t,raw,dancers);return scan(t)
   }
   return {update,finish:scan,gap}
 }
 return {keys,number,measure,signature,stats,rank,distance,identify,rotation,circular,create}
})();
