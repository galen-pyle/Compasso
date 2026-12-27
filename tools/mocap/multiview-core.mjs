// Pure camera geometry shared by the local browser decoder and offline compiler.
function assert(ok,message){if(!ok)throw Error(message)}
import {compilePair} from './multiview-curves.mjs';
export {blendTake} from './multiview-curves.mjs';

const roles=['lead','follow'];

const dot=(a,b)=>a.reduce((s,v,j)=>s+v*b[j],0);
const sub=(a,b)=>a.slice(0,3).map((v,i)=>v-b[i]);
const norm=v=>Math.hypot(...v);
const distance=(a,b)=>norm(sub(a,b));
const unit=v=>v.map(x=>x/norm(v));
const tuple=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)]??null;
const p95=a=>a.slice().sort((x,y)=>x-y)[Math.ceil(.95*a.length)-1]??null;

// Small dense least squares via Householder QR. Refuse coplanar calibration
// layouts and degenerate viewing rays rather than amplifying round-off.
function fit(rows){
  const n=rows[0].length-1,a=rows.map(r=>r.slice());
  for(let j=0;j<n;j++){
    const v=a.slice(j).map(r=>r[j]);
    if(norm(v)<1e-8)return null;
    v[0]+=norm(v)*(v[0]<0?-1:1);
    const u=unit(v);
    for(let i=j;i<=n;i++){
      const amount=2*u.reduce((s,w,k)=>s+w*a[j+k][i],0);
      u.forEach((w,k)=>a[j+k][i]-=w*amount);
    }
  }
  const result=Array(n).fill(0);
  for(let i=n-1;i>=0;i--)result[i]=(a[i][n]-dot(a[i].slice(0,n),result))/a[i][i];
  return result.every(Number.isFinite)?result:null;
}
function project(P,p){
  const q=P.map(r=>dot(r,[...p,1]));
  return q[2]>1e-8?[q[0]/q[2],q[1]/q[2]]:null;
}
function error(P,point,pixel){
  const uv=project(P,point);
  return uv?Math.hypot(uv[0]-pixel[0],uv[1]-pixel[1]):Infinity;
}
export function calibrate(view){
  const {size,projection,calibration,check}=view;
  assert(tuple(size,2)&&size.every(x=>Number.isInteger(x)&&x>=240),'Invalid camera dimensions');
  const [w,h]=size,scale=norm(size);
  const target=t=>tuple(t,5)&&t[3]>=0&&t[3]<w&&t[4]>=0&&t[4]<h;
  assert(Array.isArray(check)&&check.length>=3&&check.every(target),'Need separate calibration check targets');
  const independent=new Set(check.map(p=>p.slice(0,3).join(',')));
  assert(independent.size===check.length,'Duplicate check point');
  assert(check.some(p=>distance(check[0],p)>.25),'Spread camera check targets over the capture volume');
  let P=projection;
  if(!P){
    assert(Array.isArray(calibration)&&calibration.length>=8&&calibration.every(target),'Need 8 or more noncoplanar calibration targets');
    const rows=[];
    for(const [x,y,z,u,v] of calibration){
      assert(!independent.has([x,y,z].join(',')),'Check points must not be used to fit projection');
      rows.push([x,y,z,1,0,0,0,0,-u*x,-u*y,-u*z,u],[0,0,0,0,x,y,z,1,-v*x,-v*y,-v*z,v]);
    }
    const p=fit(rows);
    assert(p,'Degenerate calibration. Include elevated targets');
    P=[p.slice(0,4),p.slice(4,8),[...p.slice(8),1]];
  }
  assert(Array.isArray(P)&&P.length===3&&P.every(r=>tuple(r,4)),'Invalid projection');
  const center=fit(P.map(r=>[...r.slice(0,3),-r[3]]));
  assert(center,'Singular camera');
  const maxCheckPx=Math.max(...check.map(p=>error(P,p.slice(0,3),p.slice(3))));
  assert(maxCheckPx<=Math.max(2,scale*.0025),'Camera failed independent reprojection check');
  return {P,center,maxCheckPx,size,tolerance:Math.max(3,scale*.005)};
}
// A good calibration at one instant cannot tell us if the operator panned
// mid-take. Optionally remeasure the independent scene markers in the
// original check order at several session times. No moving body landmarks
// or camera filenames count as evidence of a stationary camera.
function checkStationary({fixedChecks,check,size},camera,phase){
  if(fixedChecks===undefined)return null;
  assert(Array.isArray(fixedChecks)&&fixedChecks.length>=3,'Need start, interior and end fixed checks');
  let last=-Infinity,interior=false,worst=0;
  for(const [time,pixels] of fixedChecks){
    assert(Number.isFinite(time)&&time>last,'Unordered fixed check time');
    last=time;
    if(time>phase[0]&&time<phase.at(-1))interior=true;
    assert(Array.isArray(pixels)&&pixels.length===check.length,'Missing fixed check marker');
    pixels.forEach((xy,k)=>{
      assert(tuple(xy,2)&&xy.every((x,i)=>x>=0&&x<size[i]),'Invalid fixed check pixel');
      worst=Math.max(worst,error(camera.P,check[k].slice(0,3),xy));
    });
  }
  assert(fixedChecks[0][0]<=phase[0]&&last>=phase.at(-1)&&interior,'Fixed checks must span the phrase');
  assert(worst<=Math.max(2,norm(size)*.0025),'Camera moved or failed fixed check reprojection');
  return {samples:fixedChecks.length,maxErrorPx:worst};
}

// Geometry follows the calibrated floor frame (+Z faces the front camera).
// A camera only counts if it supports both joints for both people in the
// same frame. Geometry and clock evidence are separate.
const groups={pelvis:6,shoulders:0,ankles:10,wrists:4};
const counts=()=>Object.fromEntries(Object.keys(groups).map(key=>[key,{matched:0,fixedChecked:0}]));
function countAngles(three,four,frame,support,cameras){
  const front=1,right=2,back=4,left=8,diagonal=16;
  const cardinal=front|right|back|left;
  const hips=roles.flatMap(role=>frame[role].slice(6,8));
  const [x,z]=[0,2].map(k=>hips.reduce((sum,p)=>sum+p[k],0)/4);
  const views=cameras.map(({center:[cx,,cz]})=>{
    const angle=Math.atan2(cx-x,cz-z)*180/Math.PI;
    // Non-overlapping front, +X, back, -X and diagonal sectors.
    return Math.abs(angle)<=18?front:Math.abs(angle-90)<=18?right:Math.abs(angle)>=162?back:
      Math.abs(angle+90)<=18?left:Math.abs(Math.abs(angle)-45)<=18?diagonal:0;
  });
  const trio=mask=>(mask&front)&&(mask&diagonal)&&(mask&(right|left));
  for(const [name,j] of Object.entries(groups)){
    let angles=0,checked=0;
    for(const [i,camera] of cameras.entries()){
      const both=roles.every(role=>[j,j+1].every(k=>
        frame[role][k]&&support[role][k].some(o=>o.camera===camera)));
      if(!both)continue;
      angles|=views[i];
      if(camera.fixed)checked|=views[i];
    }
    if(trio(angles))three[name].matched++;
    if(trio(checked))three[name].fixedChecked++;
    if((angles&cardinal)===cardinal)four[name].matched++;
    if((checked&cardinal)===cardinal)four[name].fixedChecked++;
  }
}

// Opposing lenses can agree on a spurious depth when a time error moves
// the joint off the camera axis. Such a pair can support an independent
// solution but cannot seed one. Parallel stereo still uses ray parallax.
const minParallax=Math.cos(Math.PI/15);
function weakBaseline(a,b){
  const axes=dot(a.axis,b.axis);
  if(axes < -minParallax)return true;
  if(axes < minParallax)return false;
  // A second camera immediately behind the first supplies little depth.
  const line=unit(sub(a.center,b.center));
  return [a,b].every(c=>Math.abs(dot(c.axis,line))>=minParallax);
}
function triangulate(observations){
  if(observations.length<2)return null;
  function estimate(group){
    const eq=[];
    for(const {camera:{P},xy,confidence} of group)for(let j=0;j<2;j++){
      const a=P[j].map((v,k)=>v-xy[j]*P[2][k]);
      const n=norm(a.slice(0,3));
      if(n<1e-8)return null;
      a[3]*=-1;
      eq.push(a.map(x=>x*confidence/n));
    }
    return fit(eq);
  }
  // With >2 cameras, choose a supported pair before refitting. A single
  // bad wrist in one view must not displace the entire arm.
  const candidates=[];
  for(let i=1;i<observations.length;i++)for(let j=0;j<i;j++){
    if(weakBaseline(observations[i].camera,observations[j].camera))continue;
    const pair=[observations[i],observations[j]],x=estimate(pair);
    if(!x)continue;
    const [a,b]=pair.map(p=>unit(sub(x,p.camera.center)));
    if(!(Math.abs(dot(a,b))<minParallax))continue; // 12° minimum parallax
    const inliers=observations.filter(p=>error(p.camera.P,x,p.xy)<=p.camera.tolerance);
    if(inliers.length<=observations.length/2||!pair.every(o=>inliers.includes(o)))continue;
    const point=estimate(inliers);
    if(!point)continue;
    const residuals=inliers.map(o=>error(o.camera.P,point,o.xy)/o.camera.tolerance);
    if(residuals.some(e=>!(e<=1)))continue;
    const score=inliers.length-.5*Math.max(...residuals);
    candidates.push({point,score,inliers});
    if(inliers.length===observations.length)break;
  }
  if(!candidates.length)return null;
  const [best,...others]=candidates.sort((a,b)=>b.score-a.score);
  // A bad horizontal detection can lie on an epipolar line. If equally
  // plausible pairs disagree by over 5 cm, abstain rather than let camera
  // order decide where a wrist or ankle went.
  if(others.some(c=>best.score-c.score<.03&&distance(c.point,best.point)>.05))return null;
  return {point:[...best.point,Math.min(...best.inliers.map(o=>o.confidence))],inliers:best.inliers};
}

function validateRows(rows){
  assert(Array.isArray(rows)&&rows.length>1,'Missing observations');
  for(const [i,row] of rows.entries()){
    assert(Number.isFinite(row.t)&&(!i||row.t>rows[i-1].t),'Duplicate or reversed video timestamps');
    for(const role of roles){
      const data=row[role];
      if(data==null)continue;
      assert(Array.isArray(data)&&data.length===16&&data.every(p=>p===null||tuple(p,3)&&p[2]>=0&&p[2]<=1),'Malformed '+role+' landmarks');
    }
  }
}
// The clock map checks supplied markers, not whether two performances match.
export function checkSync(sync,phase){
  assert(Array.isArray(sync)&&sync.length>=2&&sync.every(p=>tuple(p,2)),'Need two or more sync events');
  assert(sync[0][0]<=phase[0]&&sync.at(-1)[0]>=phase.at(-1),'Sync events must bracket the phrase');
  for(let i=1;i<sync.length;i++){
    const dt=sync[i][0]-sync[i-1][0],scale=(sync[i][1]-sync[i-1][1])/dt;
    assert(dt>0&&Math.abs(scale-1)<=.015,'Bad sync or retimed video');
  }
}
export function observationReader(view,phase){
  const {sync,rows,size}=view;
  checkSync(sync,phase);
  validateRows(rows);
  let at=0,segment=1;
  return t=>{
    while(segment<sync.length-1&&t>sync[segment][0])segment++;
    const [a,b]=sync[segment-1],[c,d]=sync[segment];
    const stamp=b+(t-a)*(d-b)/(c-a);
    while(at<rows.length-1&&rows[at].t<stamp-1e-7)at++;
    const hi=rows[at],lo=Math.abs(hi.t-stamp)<1e-7?hi:rows[at-1];
    if(!lo||stamp>hi.t+1e-7||hi.t-lo.t>.076)return null;
    const u=hi===lo?0:(stamp-lo.t)/(hi.t-lo.t);
    return (role,k)=>{
      const a=lo[role]?.[k],b=hi[role]?.[k];
      if(!a||!b||Math.min(a[2],b[2])<.63)return null;
      // Interpolation between detections outside the crop can invent a
      // visible joint between two frames in which it was never visible.
      if([a,b].some(v=>v[0]<0||v[0]>=1||v[1]<0||v[1]>=1))return null;
      const xy=size.map((s,i)=>s*(a[i]+u*(b[i]-a[i])));
      return xy.every((v,i)=>v>=0&&v<size[i])?{xy,confidence:Math.min(a[2],b[2])}:null;
    };
  };
}
// Compare the held-out camera to projections measured using three OTHER
// cameras. Inlier-only errors from the final solve would hide a mistimed
// view. Never auto-shift timestamps or certify that a take is authentic.
function auditTiming(cameras,views,phase,times){
  const start=phase[0],dt=(phase.at(-1)-start)/times;
  const stride=Math.max(1,Math.ceil(times/84));
  const tracks=views.map(()=>({observed:[],predicted:[]}));
  const readers=views.map(v=>observationReader(v,phase));
  for(let i=0;i<=times;i++){
    const obs=readers.map(read=>read(start+i*dt));
    for(const track of tracks){
      track.observed[i]=[];
      if(i%stride===0)track.predicted[i]=[];
    }
    for(const role of roles)for(const k of [4,5,6,7,10,11]){
      const key=(role==='lead'?0:16)+k,seen=[];
      for(const [j,read] of obs.entries()){
        const p=read?.(role,k);
        if(!p)continue;
        tracks[j].observed[i][key]=p.xy;
        seen.push({...p,camera:cameras[j]});
      }
      if(i%stride||seen.length<4)continue;
      for(const {camera} of seen){
        const fit=triangulate(seen.filter(o=>o.camera!==camera));
        if(!fit||fit.inliers.length<3)continue;
        const xy=project(camera.P,fit.point.slice(0,3));
        if(xy)tracks[cameras.indexOf(camera)].predicted[i][key]=xy;
      }
    }
  }
  const results=tracks.map(({observed,predicted},j)=>{
    const {tolerance}=cameras[j],id=views[j].id;
    const delta=stride*Math.max(1,Math.round(.18/(dt*stride)));
    const moving=[[],[]];
    predicted.forEach((row,i)=>row.forEach((p,key)=>{
      // A stationary joint can give a perfect fit at any lag.
      if([i-delta,i+delta].some(n=>predicted[n]?.[key]&&distance(p,predicted[n][key])>tolerance))
        moving[key<16?0:1].push({i,key,p});
    }));
    const samples=moving[0].length+moving[1].length;
    const unclear=reason=>({id,status:'inconclusive',reason,samples,offsetMs:null});
    if(moving.some(points=>new Set(points.map(p=>p.i)).size<9||points.at(-1).i-points[0].i<times/2))
      return unclear('Insufficient shared motion on both dancers');
    // Each comparison uses the same visible points at both offsets.
    // Cap isolated errors and require agreement from both dancers.
    const radius=Math.min(Math.floor((1+1e-8)/dt),Math.floor(times/3)),scores=[];
    for(let shift=-radius;shift<=radius;shift++){
      const scoresByRole=[];
      for(const points of moving){
        let count=0,base=0,trial=0;
        for(const {i,key,p} of points){
          const xy=observed[i+shift]?.[key];
          if(!xy)continue;
          base+=Math.min(4,distance(p,observed[i][key])/tolerance);
          trial+=Math.min(4,distance(p,xy)/tolerance);
          count++;
        }
        if(count>=points.length*.55)scoresByRole.push({base:base/count,trial:trial/count});
      }
      if(scoresByRole.length===2)scores.push({shift,scoresByRole});
    }
    const separated=scores.filter(s=>Math.abs(s.shift)*dt>=.08);
    const wrong=separated.some(s=>s.scoresByRole.every(({trial,base})=>
      trial<.8&&base>trial*2&&base-trial>.55));
    // Two opposite cameras can expose the same disagreement. Without a
    // trusted reference there is no basis for blaming one particular clock.
    assert(!wrong,'Camera timing mismatch. Check sync markers and confirm the same performance.');
    if(scores.find(s=>s.shift===0).scoresByRole.some(s=>s.base>.8))
      return unclear('Held-out projections disagree');
    if(!separated.length||separated.some(s=>s.scoresByRole.some(({trial,base})=>trial-base<.15))||
      scores.some(s=>s.scoresByRole.some(({trial,base})=>base-trial>.15)))
      return unclear('No distinct timing minimum');
    return {id,status:'consistent',reason:'Motion agrees at supplied times',samples,offsetMs:0};
  });
  const checked=results.filter(r=>r.status==='consistent').length;
  return {status:checked===views.length?'consistent':'inconclusive',checked,total:views.length,views:results};
}

const missing=()=>Array(16).fill(null);
function plausible(p,last,t){
  if(!p[6]||!p[7])return missing();
  const hipWidth=distance(p[6],p[7]);
  if(hipWidth<.09||hipWidth>.48)return missing();
  if(last&&t-last.t<.25&&[6,7].some(i=>distance(p[i],last.p[i])>.09+3.6*(t-last.t)))return missing();
  for(const i of [0,1]){
    if(p[i]&&(distance(p[i],p[i+6])<.22||distance(p[i],p[i+6])>.83))p[i]=null;
    for(const [from,to,len] of [[0,2,.5],[2,4,.46],[6,8,.68],[8,10,.69],[10,12,.26],[10,14,.37]]){
      if(p[i+from]&&p[i+to]&&distance(p[i+from],p[i+to])>len)p[i+to]=null;
    }
  }
  return p;
}

export function validateInput(manifest,figures){
  const {id,figure,teacher,phase,fps,views}=manifest;
  assert(typeof figure==='string'&&Object.hasOwn(figures,figure)&&typeof id==='string'&&/^[\w-]{1,64}$/.test(id)&&typeof teacher==='string'&&teacher.trim(),'Missing take ID, teacher or unknown lesson figure');
  const steps=figures[figure].steps.length;
  assert(tuple(phase,steps+1)&&phase.every((t,i)=>!i||t-phase[i-1]>=.12&&t-phase[i-1]<=5),'Mark every lesson transfer in chronological order');
  assert(Number.isInteger(fps)&&fps>=12&&fps<=60,'Sampling rate must be 12–60 Hz');
  assert(Array.isArray(views)&&views.length>=2&&views.length<=8,'Need two to eight views');
  assert(new Set(views.map(v=>v.id)).size===views.length&&views.every(v=>typeof v.id==='string'&&v.id.trim()),'Each camera needs a unique ID');
  views.forEach(v=>checkSync(v.sync,phase));
  for(const {size} of views)assert(tuple(size,2)&&size.every(n=>Number.isInteger(n)&&n>=240),'Invalid camera dimensions');
}
export function validateManifest(manifest,figures){
  validateInput(manifest,figures);
  const {views,phase}=manifest;
  const cameras=views.map(v=>{
    const camera=calibrate(v);
    return {...camera,axis:unit(camera.P[2].slice(0,3)),residuals:[],fixed:checkStationary(v,camera,phase),observations:0};
  });
  let baseline=false;
  for(let i=1;i<cameras.length;i++)for(let j=0;j<i;j++){
    assert(distance(cameras[i].center,cameras[j].center)>.25,'Duplicate or nearly coincident camera');
    if(!weakBaseline(cameras[i],cameras[j]))baseline=true;
  }
  assert(baseline,'Collinear or opposing cameras alone give unreliable parallax. Include a side or diagonal view');
  return cameras;
}
export function reconstruct(manifest,figures){
  const cameras=validateManifest(manifest,figures);
  return solveCameras(manifest,cameras);
}
// Both import paths share exactly the same ray tests, role checks and
// interpolation. Only the measured route may proceed to a metric review.
export function solveCameras(manifest,cameras){
  const {id,figure,teacher,phase,fps,views}=manifest;
  const readers=views.map(v=>observationReader(v,phase));
  const frames=[],previous={},first=phase[0],last=phase.at(-1);
  const threeView=counts(),fourView=counts();
  const times=Math.ceil((last-first)*fps);
  const timing=cameras.length>=4?auditTiming(cameras,views,phase,times):undefined;
  for(let i=0;i<=times;i++){
    const t=first+(last-first)*i/times;
    const observations=readers.map(read=>read(t));
    /** @type {{t:number,lead:(number[]|null)[],follow:(number[]|null)[]}} */
    const frame={t},support={};
    for(const role of roles){
      support[role]=missing();
      const points=missing().map((_,k)=>{
        const seen=[];
        observations.forEach((read,i)=>{
          const point=read?.(role,k);
          if(point){
            cameras[i].observations++;
            seen.push({...point,camera:cameras[i]});
          }
        });
        const match=triangulate(seen);
        if(!match)return null;
        support[role][k]=match.inliers;
        return match.point;
      });
      frame[role]=plausible(points,previous[role],t);
    }
    // Never give both roles the same detection, even with plausible depths.
    if(frame.lead[6]&&frame.follow[6]&&[6,7].every(j=>distance(frame.lead[j],frame.follow[j])<.09))
      frame.lead=frame.follow=missing();
    for(const role of roles)if(frame[role][6]){
      previous[role]={p:frame[role],t};
      frame[role].forEach((point,k)=>{
        if(!point)return;
        const xyz=point.slice(0,3);
        for(const {camera,xy} of support[role][k])camera.residuals.push(error(camera.P,xyz,xy));
      });
    }
    if(cameras.length>=3&&frame.lead[6]&&frame.follow[6])countAngles(threeView,fourView,frame,support,cameras);
    frames.push(frame);
  }
  const paired=frames.filter(f=>f.lead[6]&&f.follow[6]).length;
  assert(paired>=Math.max(9,frames.length*.55),'Insufficient paired pelvis observations. Check parallax, identities and synchronization');
  /** @type {Record<string,{pelvis:number,ankles:number,wrists:number}>} */
  const coverage={};
  for(const role of roles){
    const counts=indices=>frames.filter(f=>indices.every(i=>f[role][i])).length;
    coverage[role]={pelvis:counts([6,7]),ankles:counts([10,11]),wrists:counts([4,5])};
  }
  /** @type {Record<string,{frames:number,medianMeters:number|null}>} */
  const wristPairs={};
  for(const i of [0,1])for(const j of [0,1]){
    const distances=frames.filter(f=>f.lead[4+i]&&f.follow[4+j]).map(f=>distance(f.lead[4+i],f.follow[4+j]));
    wristPairs['LR'[i]+'LR'[j]]={frames:distances.length,medianMeters:median(distances)};
  }
  const report={status:'triangulated, pending review',paired,coverage,wristPairs,threeView,fourView,timing,total:frames.length,
    cameras:views.map((v,i)=>({id:v.id,maxCheckPx:cameras[i].maxCheckPx,sync:v.sync,
      fixedCheck:cameras[i].fixed,observations:cameras[i].observations,
      inliers:cameras[i].residuals.length,p95ReprojectionPx:p95(cameras[i].residuals)}))};
  return {id,figure,teacher,phase,fps,report,frames,curves:compilePair(frames,phase)};
}

const hip=p=>[(p[6][0]+p[7][0])/2,(p[6][1]+p[7][1])/2];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function identify(rows,labels){
  // No assignment based solely on screen order, clothing or apparent sex.
  // The user marks hip midpoints in each view at keyframes bracketing
  // overlaps. Where labels cannot disambiguate roles we emit no points.
  assert(Array.isArray(labels)&&labels.length>=2&&labels.every(([t,a,b],i)=>
    Number.isFinite(t)&&(!i||t>labels[i-1][0])&&[a,b].every(p=>Array.isArray(p)&&p.length===2&&
      p.every(v=>Number.isFinite(v)&&v>=0&&v<=1))),'Check hip labels [videoSeconds, leadXY, followXY]');
  return rows.map(({t,pts})=>{
    const gap={t,lead:null,follow:null};
    const index=labels.findIndex(x=>x[0]>=t);
    if(index<0||t<labels[0][0])return gap;
    const a=labels[Math.max(0,index-1)],b=labels[index];
    const u=a===b?0:(t-a[0])/(b[0]-a[0]);
    const [left,right]=[1,2].map(i=>a[i].map((v,j)=>v+u*(b[i][j]-v)));
    if(dist(left,right)<.045)return gap;
    const choices={lead:[],follow:[]};
    for(const points of pts){
      if(points[6][2]<.63||points[7][2]<.63)continue;
      const pos=hip(points),l=dist(pos,left),r=dist(pos,right);
      if(Math.min(l,r)>.12||Math.abs(l-r)<.035)continue;
      choices[l<r?'lead':'follow'].push(points);
    }
    for(const name of ['lead','follow'])if(choices[name].length===1)gap[name]=choices[name][0];
    return gap;
  });
}
