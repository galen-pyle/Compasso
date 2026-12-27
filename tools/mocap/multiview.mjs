// Offline only. Triangulate actual image coordinates, never the independent
// hip-relative "world" guesses supplied by a monocular pose estimator.
import assert from 'node:assert/strict';
import {createReadStream,readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {readCatalog} from './multiview-paths.mjs';
import {compilePair} from './multiview-curves.mjs';
export {blendTake} from './multiview-curves.mjs';

const roles=['lead','follow'];
const figures=readCatalog().lessons;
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
  assert.equal(independent.size,check.length,'Duplicate check point');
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
  let best=null;
  for(let i=1;i<observations.length;i++)for(let j=0;j<i;j++){
    const pair=[observations[i],observations[j]],x=estimate(pair);
    if(!x)continue;
    const [a,b]=pair.map(p=>unit(sub(x,p.camera.center)));
    if(!(Math.abs(dot(a,b))<Math.cos(Math.PI/15)))continue; // 12° minimum parallax
    const inliers=observations.filter(p=>error(p.camera.P,x,p.xy)<=p.camera.tolerance);
    if(inliers.length<=observations.length/2||!pair.every(o=>inliers.includes(o)))continue;
    const point=estimate(inliers);
    if(!point)continue;
    const residuals=inliers.map(o=>error(o.camera.P,point,o.xy)/o.camera.tolerance);
    if(residuals.some(e=>!(e<=1)))continue;
    const score=inliers.length-.5*Math.max(...residuals);
    if(!best||score>best.score)best={point,score,inliers};
    if(inliers.length===observations.length)break;
  }
  if(!best)return null;
  for(const {camera,xy} of best.inliers)camera.residuals.push(error(camera.P,best.point,xy));
  return [...best.point,Math.min(...best.inliers.map(o=>o.confidence))];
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
// An affine clock per pair of common time markers handles ordinary clock
// drift without treating two separately performed demonstrations as a take.
function observationReader(view,phase){
  const {sync,rows,size}=view;
  assert(Array.isArray(sync)&&sync.length>=2&&sync.every(p=>tuple(p,2)),'Need two or more sync events');
  assert(sync[0][0]<=phase[0]&&sync.at(-1)[0]>=phase.at(-1),'Sync events must bracket the phrase');
  for(let i=1;i<sync.length;i++){
    const dt=sync[i][0]-sync[i-1][0],scale=(sync[i][1]-sync[i-1][1])/dt;
    assert(dt>0&&Math.abs(scale-1)<=.015,'Bad sync or retimed video');
  }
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
      const xy=size.map((s,i)=>s*(a[i]+u*(b[i]-a[i])));
      return xy.every((v,i)=>v>=0&&v<size[i])?{xy,confidence:Math.min(a[2],b[2])}:null;
    };
  };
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

export function triangulateTake(manifest){
  const {id,figure,teacher,phase,fps,views}=manifest;
  assert(typeof figure==='string'&&Object.hasOwn(figures,figure)&&typeof id==='string'&&/^[\w-]{1,64}$/.test(id)&&typeof teacher==='string'&&teacher.trim(),'Missing take ID, teacher or unknown lesson figure');
  const steps=figures[figure].steps.length;
  assert(tuple(phase,steps+1)&&phase.every((t,i)=>!i||t-phase[i-1]>=.12&&t-phase[i-1]<=5),'Mark every lesson transfer in chronological order');
  assert(Number.isInteger(fps)&&fps>=12&&fps<=60,'Sampling rate must be 12–60 Hz');
  assert(Array.isArray(views)&&views.length>=2&&views.length<=8,'Need two to eight views');
  assert(new Set(views.map(v=>v.id)).size===views.length&&views.every(v=>typeof v.id==='string'&&v.id.trim()),'Each camera needs a unique ID');
  const cameras=views.map(v=>({...calibrate(v),residuals:[]}));
  for(let i=1;i<cameras.length;i++)for(let j=0;j<i;j++)
    assert(distance(cameras[i].center,cameras[j].center)>.25,'Duplicate or nearly coincident camera');
  const readers=views.map(v=>observationReader(v,phase));
  const frames=[],previous={},first=phase[0],last=phase.at(-1);
  const times=Math.ceil((last-first)*fps);
  for(let i=0;i<=times;i++){
    const t=first+(last-first)*i/times;
    const observations=readers.map(read=>read(t));
    const frame={t};
    for(const role of roles){
      const points=missing().map((_,k)=>{
        const seen=[];
        observations.forEach((read,i)=>{
          const point=read?.(role,k);
          if(point)seen.push({...point,camera:cameras[i]});
        });
        return triangulate(seen);
      });
      frame[role]=plausible(points,previous[role],t);
    }
    // Never give both roles the same detection, even with plausible depths.
    if(frame.lead[6]&&frame.follow[6]&&[6,7].every(j=>distance(frame.lead[j],frame.follow[j])<.09))
      frame.lead=frame.follow=missing();
    for(const role of roles)if(frame[role][6])previous[role]={p:frame[role],t};
    frames.push(frame);
  }
  const paired=frames.filter(f=>f.lead[6]&&f.follow[6]).length;
  assert(paired>=Math.max(9,frames.length*.55),'Insufficient paired pelvis observations. Check parallax, identities and synchronization');
  const coverage={};
  for(const role of roles){
    const counts=indices=>frames.filter(f=>indices.every(i=>f[role][i])).length;
    coverage[role]={pelvis:counts([6,7]),ankles:counts([10,11]),wrists:counts([4,5])};
  }
  const wristPairs={};
  for(const i of [0,1])for(const j of [0,1]){
    const distances=frames.filter(f=>f.lead[4+i]&&f.follow[4+j]).map(f=>distance(f.lead[4+i],f.follow[4+j]));
    wristPairs['LR'[i]+'LR'[j]]={frames:distances.length,medianMeters:median(distances)};
  }
  const report={status:'triangulated, pending review',paired,coverage,wristPairs,total:frames.length,
    cameras:views.map((v,i)=>({id:v.id,maxCheckPx:cameras[i].maxCheckPx,sync:v.sync,
      inliers:cameras[i].residuals.length,p95ReprojectionPx:p95(cameras[i].residuals)}))};
  return {id,figure,teacher,phase,fps,report,frames,curves:compilePair(frames,phase)};
}

async function main(){
  const [input,output]=process.argv.slice(2);
  assert(input&&output,'Usage: node scripts/dance/mocap/multiview.mjs session.json take.json');
  const data=JSON.parse(readFileSync(input,'utf8'));
  const local=file=>resolve(dirname(input),file),used=new Set(),inputs=[];
  for(const view of data.views){
    assert([view.rows,view.video,view.landmarks].filter(Boolean).length===1,'Provide one input per camera');
    const path=view.rows?null:local(view.video||view.landmarks);
    const hash=createHash('sha256');
    if(path)for await(const chunk of createReadStream(path))hash.update(chunk);
    else hash.update(JSON.stringify(view.rows));
    const sha256=hash.digest('hex');
    assert(!used.has(sha256),'A single file cannot supply two camera views');
    used.add(sha256);
    inputs.push({camera:view.id,sha256});
    if(!path)continue;
    if(view.video){
      const {extract}=await import('./multiview-video.mjs');
      view.rows=await extract(path,view,data.phase,data.fps);
    }else view.rows=JSON.parse(readFileSync(path,'utf8'));
  }
  const take=triangulateTake(data);
  take.synthetic=data.synthetic===true;
  take.inputs=inputs;
  writeFileSync(output,JSON.stringify(take)+'\n',{flag:'wx'});
  console.log(JSON.stringify(take.report,null,2));
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))
  main().catch(e=>{console.error(e.message);process.exitCode=1});
