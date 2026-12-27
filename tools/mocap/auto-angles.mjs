// Markerless preview. Inputs are synchronized AI keypoints in two views.
// Centered square pixels, fixed focal length per camera, upright sensors.
// The baseline is initially one arbitrary unit. Nothing here measures metres.
import {observationReader,solveCameras,validateInput} from './multiview-core.mjs';
const sin=Math.sin,cos=Math.cos,rad=Math.PI/180;
const check=(ok,reason)=>{if(!ok)throw Error(reason)};
const clip=(n,a,b)=>Math.max(a,Math.min(n,b));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
const minus=(a,b)=>a.map((v,i)=>v-b[i]);
const scaled=(a,k)=>a.map(v=>v*k);
const unit=a=>scaled(a,1/Math.hypot(...a));
const quantile=(a,f=.5)=>a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)*f)];
const medVec=points=>[0,1,2].map(i=>quantile(points.map(p=>p[i])));
const deg=x=>Math.acos(clip(x,-1,1))/rad;
const rnd=n=>Math.round(n*1000)/1000;
const sample=(a,n)=>a.length<=n?a:Array.from({length:n},(_,i)=>a[Math.floor(i*a.length/n)]);
const front=[[1,0,0],[0,1,0],[0,0,-1]];
function pose(p){
  const [a,b,z,d,e]=p,c=cos(a),s=sin(a),u=cos(b),v=sin(b),i=cos(z),j=sin(z);
  const right=[c*i+s*v*j,u*j,-s*i+c*v*j],up=[-c*j+s*v*i,u*i,s*j+c*v*i],look=[-s*u,v,-c*u];
  return {axes:[right,up,look],C:[cos(d)*cos(e),sin(e),-sin(d)*cos(e)],fa:Math.exp(p[5]),fb:Math.exp(p[6])};
}
function ray(axes,u,v,f){
  return [0,1,2].map(i=>axes[0][i]*u+axes[1][i]*v+axes[2][i]*f);
}
// Signed Sampson residual of the calibrated rays. Coordinates are in
// multiples of each frame's long edge so resolution alone earns no weight.
function errors(p,points,prior=[]){
  const model=pose(p);
  const {axes:[r,h,f],C:[x,y,z],fa,fb}=model;
  const result=new Float64Array(points.length+prior.length*bones.length);
  for(let i=0;i<points.length;i++){
    const {a,b,c,d}=points[i];
    const u=c*r[0]+d*h[0]+fb*f[0],v=c*r[1]+d*h[1]+fb*f[1],w=c*r[2]+d*h[2]+fb*f[2];
    const m=-y*fa-z*b,n=z*a+x*fa,o=x*b-y*a;
    const ax=v*z-w*y,ay=w*x-u*z;
    const bx=m*r[0]+n*r[1]+o*r[2],by=m*h[0]+n*h[1]+o*h[2];
    result[i]=(u*m+v*n+w*o)/Math.sqrt(ax*ax+ay*ay+bx*bx+by*by+1e-14);
  }
  let index=points.length;
  for(const {body,shape} of prior){
    const lengths=ratios(body.map(row=>row&&intersect(model,row)?.point));
    for(let j=0;j<bones.length;j++){
      const diff=lengths?.[j]-shape[j];
      result[index++]=.032*(Number.isFinite(diff)?clip(diff,-.5,.5):.5);
    }
  }
  return result;
}
// With two cameras at equal height many different focal lengths can give
// zero epipolar error. Constrain that ambiguity with dimensionless segment
// ratios from the pose network. Never use its absolute depths as observations.
const bones=[[0,1],[6,7],[0,2],[1,3],[2,4],[3,5],[6,8],[7,9],[8,10],[9,11]];
function ratios(p){
  const len=(a,b)=>p[a]&&p[b]?Math.hypot(...minus(p[a],p[b])):NaN;
  const torso=(len(0,6)+len(1,7))*.5;
  if(torso>1e-5)return bones.map(([a,b])=>len(a,b)/torso);
}
export function bodyShape(poses){
  const sorted=poses.map(ratios).filter(x=>x&&x.every(n=>n>.08&&n<1.8));
  return sorted.length?bones.map((_,i)=>sorted.reduce((sum,a)=>sum+a[i],0)/sorted.length):null;
}
function shapeSamples(fit,views){
  const groups=new Map();
  const readShape=views.map(({sync,rows})=>{
    let ix=0;
    return t=>{
      const j=Math.max(1,sync.findIndex(pair=>pair[0]>=t-1e-7));
      const [a,b]=sync[j-1],[c,d]=sync[j],stamp=b+(t-a)*(d-b)/(c-a);
      while(ix+1<rows.length&&Math.abs(rows[ix+1].t-stamp)<Math.abs(rows[ix].t-stamp))ix++;
      const {t:at,shape}=rows[ix];
      return Math.abs(at-stamp)<.04&&Array.isArray(shape)&&shape.length===bones.length&&
        shape.every(n=>Number.isFinite(n)&&n>.08&&n<1.8)?shape:null;
    };
  });
  for(const row of fit){
    const key=row.i+'-'+row.role;
    if(!groups.has(key)){
      const priors=readShape.map(read=>read(row.time)).filter(Boolean);
      if(!priors.length)continue;
      const shape=bones.map((_,i)=>priors.reduce((sum,a)=>sum+a[i],0)/priors.length);
      groups.set(key,{body:[],shape});
    }
    groups.get(key).body[row.j]=row;
  }
  const valid=[...groups.values()].filter(({body})=>[0,1,6,7].every(j=>body[j])&&body.filter(Boolean).length>=9);
  check(valid.length>=10,'Too few AI body proportions to distinguish lens length from viewing angle.');
  return sample(valid,16);
}
// Damped normal equations for the seven pose and focal parameters.
function solve(A,b){
  const n=b.length;
  for(let i=0;i<n;i++){
    let pivot=i;
    for(let k=i+1;k<n;k++)if(Math.abs(A[k][i])>Math.abs(A[pivot][i]))pivot=k;
    [b[i],b[pivot]]=[b[pivot],b[i]];
    [A[i],A[pivot]]=[A[pivot],A[i]];
    for(let k=i+1;k<n;k++){
      const w=A[k][i]/A[i][i];
      for(let j=i;j<n;j++)A[k][j]-=w*A[i][j];
      b[k]-=w*b[i];
    }
  }
  for(let i=n-1;i>=0;i--){
    for(let k=i+1;k<n;k++)b[i]-=A[i][k]*b[k];
    b[i]/=A[i][i];
  }
  return b;
}
function improve(seed,points,iterations,scale,prior){
  let p=seed,lambda=.001;
  const cost=r=>r.reduce((s,v)=>s+Math.log1p((v/scale)**2),0);
  let r=errors(p,points,prior),best=cost(r);
  for(let iter=0;iter<iterations;iter++){
    const J=p.map((_,k)=>{
      const q=p.slice();q[k]+=1e-5;
      const e=errors(q,points,prior);
      for(let t=0;t<r.length;t++)e[t]=(e[t]-r[t])*1e5;
      return e;
    });
    const A=p.map(()=>Array(7).fill(0)),B=Array(7).fill(0);
    for(let t=0;t<r.length;t++){
      const w=1/(1+(r[t]/scale)**2);
      for(let i=0;i<7;i++){
        const v=w*J[i][t];
        B[i]-=v*r[t];
        for(let j=0;j<=i;j++)A[i][j]+=v*J[j][t];
      }
    }
    for(let i=0;i<7;i++){
      for(let j=0;j<i;j++)A[j][i]=A[i][j];
      A[i][i]+=lambda*(A[i][i]+.001);
    }
    const dp=solve(A,B);
    if(Math.hypot(...dp)<1e-8)break;
    const next=p.map((x,k)=>x+clip(dp[k],-.26,.26));
    for(const k of [1,2,4])next[k]=clip(next[k],-.55,.55);
    for(const k of [5,6])next[k]=clip(next[k],Math.log(.37),Math.log(2.3));
    const e=errors(next,points,prior),loss=cost(e);
    if(loss<best){
      r=e;p=next;best=loss;lambda=Math.max(1e-8,lambda*.32);
    }else lambda*=8;
  }
  return {p,loss:best};
}
function intersect(cam,{a,b,c,d}){
  const A=unit([a,b,-cam.fa]),B=unit(ray(cam.axes,c,d,cam.fb));
  const h=dot(A,B),u=dot(cam.C,A),v=dot(cam.C,B);
  const denom=1-h*h;
  if(denom<.001)return null;
  const s=(u-h*v)/denom,t=(h*u-v)/denom;
  if(Math.min(s,t)<=0)return null;
  return {point:A.map((x,i)=>(x*s+cam.C[i]+t*B[i])*.5),angle:deg(Math.abs(h))};
}
function readPairs(views,phase){
  const [start,end]=[phase[0],phase.at(-1)];
  const readers=views.map(v=>observationReader(v,phase));
  const normalize=([w,h])=>({xy,confidence})=>[(xy[0]-w*.5)/Math.max(w,h),(h*.5-xy[1])/Math.max(w,h),confidence];
  const transforms=views.map(v=>normalize(v.size));
  const samples=Math.min(121,1+Math.floor((end-start)*20));
  const fit=[],test=[];
  for(let i=0;i<samples;i++){
    const time=start+(end-start)*i/(samples-1);
    const [A,B]=readers.map(read=>read(time));
    if(!A||!B)continue;
    // Reserve entire intervals of the dance, not independent joints of
    // bodies already used for fitting.
    const group=Math.floor(12*i/samples),dest=group%3===1?test:fit;
    for(const role of ['lead','follow'])for(let j=0;j<12;j++){
      const left=A(role,j),right=B(role,j);
      if(!left||!right||Math.min(left.confidence,right.confidence)<.72)continue;
      const [a,b]=transforms[0](left),[c,d]=transforms[1](right);
      dest.push({a,b,c,d,i,j,role,group,time});
    }
  }
  for(const set of [fit,test]){
    check(new Set(set.map(row=>row.i)).size>=6,'More clear frames of the same phrase are needed.');
    for(const role of ['lead','follow']){
      const own=set.filter(x=>x.role===role);
      check(own.length>=45&&own.filter(x=>x.j>=8).length>=8,'Keep both dancers and their feet visible in each view.');
    }
  }
  for(const role of ['lead','follow']){
    const own=fit.filter(row=>row.role===role);
    for(const axes of [['a','b'],['c','d']]){
      const moving=Array.from({length:12},(_,j)=>own.filter(row=>row.j===j))
        .filter(rows=>rows.length>=6&&axes.some(k=>{
          const values=rows.map(row=>row[k]);
          return quantile(values,.9)-quantile(values,.1)>.006;
        }));
      check(moving.length>=2,'Not enough movement. Include a full step from both dancers in both views.');
    }
  }
  return {fit,test};
}
function search(train,prior){
  const coarse=sample(train,160),fine=sample(train,660);
  const pool=[];
  for(const y of [34,76,117,149])for(const sign of [-1,1])for(const f of [.66,1.25]){
    const angle=y*sign*rad;
    const seed=[angle,0,0,angle/2+(sign<0?Math.PI:0),0,Math.log(f),Math.log(f)];
    const {p}=improve(seed,coarse,16,.012);
    const model=pose(p),visible=coarse.filter(row=>intersect(model,row)).length;
    if(visible<coarse.length*.87)continue;
    const angleFit=deg(dot(front[2],model.axes[2]));
    if(angleFit<12||angleFit>166)continue;
    pool.push({p,loss:errors(p,fine).reduce((s,x)=>s+Math.log1p((x/.004)**2),0)});
  }
  check(pool.length,'No consistent camera pair. Try views 45–100° apart with the lead identified in both.');
  const fits=pool.sort((a,b)=>a.loss-b.loss).slice(0,5).map(c=>improve(c.p,fine,38,.003,prior));
  const best=fits.sort((a,b)=>a.loss-b.loss)[0];
  const angle=fit=>deg(dot(front[2],pose(fit.p).axes[2]));
  check(fits.every(f=>f.loss>best.loss*1.05+.25||Math.abs(angle(f)-angle(best))<8),
    'Ambiguous viewing angles. Try a clearer diagonal view.');
  return best.p;
}
function frameBasis(model,fit){
  const sets=new Map();
  for(const row of fit){
    const key=row.i+'-'+row.role;
    if(!sets.has(key))sets.set(key,[]);
    sets.get(key)[row.j]=intersect(model,row)?.point;
  }
  const vectors=[],all=[],heights=[];
  for(const body of sets.values())for(const j of [0,1]){
    const shoulder=body[j],hip=body[j+6],ankle=body[j+10];
    if(!shoulder||!hip)continue;
    const upper=minus(shoulder,hip);
    vectors.push(unit(upper));all.push(Math.hypot(...upper));
    if(ankle)heights.push(unit(minus(shoulder,ankle)));
  }
  check(all.length>=20&&heights.length>=10,'Too few clear shoulders, hips and feet to establish upright.');
  const up=unit(medVec(heights)),right=unit(cross(up,[0,0,1])),back=cross(right,up);
  check(dot(up,[0,1,0])>.8&&dot(up,medVec(vectors))>.8,'Keep both cameras upright and include the feet.');
  const len=quantile(all);
  check(len>.018&&len<1&&quantile(all,.9)/quantile(all,.1)<1.49,'Inconsistent body scale. Check for a cut or a moving camera.');
  // The player uses a half-unit torso convention, just like its single-
  // view studies. An assumed body size is never a physical distance.
  const toStage=v=>[right,up,back].map(axis=>dot(axis,v));
  return {toStage,scale:.5/len};
}
function camera(size,axes,center,focal,basis){
  const [w,h]=size,f=focal*Math.max(w,h);
  const C=scaled(basis.toStage(center),basis.scale);
  const [x,y,z]=axes.map(basis.toStage);
  const P=[z.map((a,i)=>w*.5*a+f*x[i]),z.map((a,i)=>h*.5*a-f*y[i]),z].map(row=>[...row,-dot(row,C)]);
  return {P,center:C,axis:unit(z),residuals:[],size,observations:0,fixed:null,maxCheckPx:null,tolerance:Math.max(w,h)*.006};
}
export function estimateAngles(views,phase){
  check(views.length===2,'Choose two views of one performance.');
  const {fit,test}=readPairs(views,phase);
  const prior=shapeSamples(fit,views);
  const p=search(fit,prior),model=pose(p);
  const angle=deg(dot(front[2],model.axes[2]));
  check(angle>18&&angle<155,'The views need a wider separation without facing one another.');
  const disparity=test.map(row=>intersect(model,row)).filter(Boolean);
  check(disparity.length>=test.length*.95&&quantile(disparity.map(d=>d.angle),.1)>15,'Not enough parallax to estimate depth.');
  const residual=Array.from(errors(p,test),Math.abs);
  const err=quantile(residual,.9);
  check(err<.005&&quantile(residual)<.002,'The two recordings disagree. Check timing, camera motion and lead selection.');
  for(const role of ['lead','follow'])for(const group of [1,4,7,10]){
    const slice=residual.filter((_,i)=>test[i].group===group&&test[i].role===role);
    check(slice.length>=8&&quantile(slice,.75)<.005,'Both dancers must remain aligned from start to finish.');
  }
  check([model.fa,model.fb].every(f=>f>.375&&f<2.28),'Lens estimate is uncertain. Avoid zoom or very wide lenses.');
  const mismatch=quantile(Array.from(errors(p,[],prior),x=>Math.abs(x)/.032));
  check(mismatch<.105,'Body proportions disagree between the cameras. Check role selection and timing.');
  const basis=frameBasis(model,fit);
  const cameras=[camera(views[0].size,front,[0,0,0],model.fa,basis),
    camera(views[1].size,model.axes,model.C,model.fb,basis)];
  return {cameras,report:{method:'pose-pair',scale:'torso-relative',calibrated:false,
    angleDeg:rnd(angle),parallaxDeg:rnd(quantile(disparity.map(p=>p.angle))),
    focalPx:views.map(({size},i)=>rnd(Math.max(...size)*[model.fa,model.fb][i])),
    medianProportionError:rnd(mismatch),heldOutFrames:new Set(test.map(x=>x.i)).size,heldOutPoints:test.length,
    heldOutP90Percent:rnd(err*100)}};
}
export function reconstructRelative(session,figures){
  validateInput(session,figures);
  const {cameras,report}=estimateAngles(session.views,session.phase);
  const result=solveCameras(session,cameras);
  for(const role of ['lead','follow']){
    const coverage=result.report.coverage[role];
    check(coverage.ankles>=result.report.total*.4&&coverage.wrists>=result.report.total*.25,
      'Too many feet or wrists are hidden to preview this phrase.');
  }
  result.report.estimate=report;
  result.report.status=session.synthetic?'Synthetic preview · test only':'Estimated angles · relative 3D';
  // The fully calibrated pipeline alone may report distances in metres.
  delete result.report.wristPairs;
  return result;
}
