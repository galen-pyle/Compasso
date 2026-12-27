// Same per-channel units as compile.mjs. Wrist trajectories are expressive
// inputs to the arm solver, never a grip command. Ground contacts and turn
// permissions continue to come from the selected practice variation.
function assert(ok,message){if(!ok)throw Error(message)}
const roles=['lead','follow'];
const diff=(a,b)=>a.slice(0,3).map((v,k)=>v-b[k]);
const mean=(a,b)=>a.slice(0,3).map((v,k)=>(v+b[k])/2);
const dot=(a,b)=>a.reduce((s,x,j)=>s+x*b[j],0);
const unit=v=>v.map(n=>n/Math.hypot(...v));
const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
// Normalize negative zero before the exact JSON round-trip check.
const percent=n=>0+Math.round(100*Math.max(-1,Math.min(1,n)));
function measure(p){
  if(!p[6]||!p[7])return {};
  const hip=mean(p[6],p[7]),axis=diff(p[7],p[6]);
  if(Math.hypot(axis[0],axis[2])<.09)return {};
  const right=unit([axis[0],0,axis[2]]),forward=[right[2],0,-right[0]];
  const result={roll:axis[1]/.063};
  if(p[10]&&p[11]){
    const off=diff(hip,mean(p[10],p[11]));
    result.sway=dot(off,right)/.15;
    result.drive=dot(off,forward)/.19;
    result.settle=(Math.min(p[10][1],p[11][1])-hip[1])/.065;
    // Keep both measured ankles for the support check. Only normalised
    // shape and a support index are published, never floor coordinates.
    result.feet=[...p[10].slice(0,3),...p[11].slice(0,3)];
  }
  if(!p[0]||!p[1])return result;
  const shoulders=diff(p[1],p[0]);
  if(Math.hypot(shoulders[0],shoulders[2])<.16)return result;
  const across=unit([shoulders[0],0,shoulders[2]]),along=[across[2],0,-across[0]];
  const twist=Math.atan2(dot(across,forward),dot(across,right));
  if(Math.abs(twist)<1.4)result.twist=twist/.43;
  for(const i of [0,1]){
    const suffix='LR'[i],w=p[4+i],e=p[2+i],sign=i?1:-1;
    if(w&&Math.hypot(...diff(w,p[i]))<.83){
      result['height'+suffix]=(w[1]-hip[1]-.265)/.32;
      result['reach'+suffix]=(dot(diff(w,p[i]),along)-.34)/.32;
      result['open'+suffix]=sign*dot(diff(w,p[i]),across)/.34;
    }
    if(e)result['elbow'+suffix]=(sign*dot(diff(e,p[i]),across)-.065)/.18;
  }
  return result;
}
function shoes(ankles){
  const rows=ankles.map(p=>diff(p.slice(3),p));
  const start=rows[0],end=rows.at(-1),[x,,z]=diff(end,start);
  const d=x*x+z*z;
  if(d<.135**2||d>1.08**2)return {};
  const path=[],lift=[],curve=[];
  for(let i=1;i<8;i++){
    const p=rows[i],u=i/8;
    const progress=((p[0]-start[0])*x+(p[2]-start[2])*z)/d;
    if(progress<(path.at(-1)??0)*.01-.12||progress>1.15)return {};
    path.push(Math.max(path.at(-1)??0,percent(progress)));
    // World +Z is towards the front camera, just like the floor plan.
    // Both vectors negate on a left swing, preserving this determinant.
    // Dividing by stride squared removes scale and arbitrary room yaw.
    curve.push((x*(p[2]-start[2])-z*(p[0]-start[0]))/d);
    lift.push(percent((Math.abs(p[1])-(1-u)*Math.abs(start[1])-u*Math.abs(end[1]))/.09));
  }
  // Don't infer a bend when both ankles travel substantially, or when
  // a switch of identity could look like a sweeping step. Allow a small
  // ankle excursion as the heel rolls over the planted ball.
  const out={path,lift};
  const excursion=[0,3].map(k=>Math.max(...ankles.map(p=>
    Math.hypot(p[k]-ankles[0][k],p[k+2]-ankles[0][k+2]))));
  const support=excursion[0]<excursion[1]?0:1;
  if(excursion[support]<=Math.min(.075,.25*Math.sqrt(d))&&
     path[0]<33&&path[6]>67&&curve.every(n=>Math.abs(n)<=.34)){
    out.curve=curve.map(percent);
    out.support=support;
  }
  return out;
}
export function compilePair(frames,phase){
  /** @type {Record<string,{values:Record<string,number[]>,path?:number[],lift?:number[],curve?:number[],support?:0|1}[]>} */
  const pair={};
  for(const role of roles){
    const rows=frames.map(f=>({t:f.t,...measure(f[role])}));
    const keys=[...new Set(rows.flatMap(r=>Object.keys(r)))].filter(k=>k!=='t');
    const offset={};
    for(const key of ['roll','sway','drive','settle','twist'])
      offset[key]=median(rows.map(r=>r[key]).filter(Number.isFinite));
    // Filter small pose jitter locally. If any requested knot lacks
    // neighboring observations, omit that entire channel for the transfer.
    pair[role]=phase.slice(1).map((end,i)=>{
      const samples=Array.from({length:9},(_,j)=>{
        const t=phase[i]+(end-phase[i])*j/8;
        const nearby=rows.filter(r=>Math.abs(r.t-t)<.06);
        const sample={};
        for(const k of keys){
          if(!nearby.length||nearby.some(r=>!(k in r)))continue;
          const avg=pick=>{
            let sum=0,w=0;
            for(const row of nearby){
              const weight=Math.exp(-(((row.t-t)/.041)**2));
              sum+=pick(row)*weight;w+=weight;
            }
            return sum/w;
          };
          sample[k]=k==='feet'?nearby[0].feet.map((_,a)=>avg(r=>r.feet[a])):avg(r=>r[k]);
        }
        return sample;
      });
      const out={values:{}};
      for(const key of keys){
        const values=samples.map(s=>s[key]);
        if(values.includes(undefined))continue;
        if(key==='feet')Object.assign(out,shoes(values));
        else out.values[key]=values.map(v=>percent(v-(offset[key]??0)));
      }
      return out;
    });
  }
  return pair;
}

// Keep the underlying bindings unchanged, even if a second lesson shares
// the exact same take. Flow applies its normal follow mirroring *after*
// reading a channel, so undo that transform for measured follow data.
function overlay(interval,mirror){
  const result={values:{}};
  const valid=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(v=>Number.isInteger(v)&&Math.abs(v)<=100);
  for(const [name,values] of Object.entries(interval.values)){
    assert(/^(roll|sway|drive|settle|twist|(height|reach|open|elbow)[LR])$/.test(name)&&valid(values,9),'Invalid motion channel');
    const key=mirror?name.replace(/[LR]$/,letter=>letter==='L'?'R':'L'):name;
    const sign=mirror&&['drive','sway','roll','twist'].includes(name)?-1:1;
    result.values[key]=values.map(v=>sign*v);
  }
  if(interval.path){
    assert(valid(interval.path,7)&&valid(interval.lift,7)&&interval.path.every((x,i,a)=>x>=(a[i-1]??0)),'Invalid foot curve');
    result.path=interval.path.slice();
    result.lift=interval.lift.slice();
  }
  if(interval.curve!==undefined){
    assert(result.path&&valid(interval.curve,7)&&interval.curve.every(n=>Math.abs(n)<=34)&&
      (interval.support===0||interval.support===1),'Invalid ankle bend');
    // This trace belongs to the measured role. Playback compares its
    // support with the actual lesson stance, independently of the torso
    // mirroring convention inherited from the underlying solo study.
    result.curve=interval.curve.slice();
    result.support=interval.support;
  }
  return result;
}
export function blendTake(catalog,take){
  const {figure,curves,id,teacher,phase,fps,report}=take;
  const current=catalog.lessons[figure];
  assert(current&&roles.every(role=>curves[role].length===current.steps.length),'Incompatible lesson');
  const steps=current.steps.map(([source,index,strength],i)=>{
    const overrides={};
    for(const role of roles){
      const interval=curves[role][i];
      if(interval.path||Object.keys(interval.values).length)
        overrides[role]=overlay(interval,role==='follow'&&!!catalog.data[source].study);
    }
    const refs=[source,index,strength];
    if(Object.keys(overrides).length)refs.push(overrides);
    return refs;
  });
  assert(steps.some(row=>row[3]),'No reliable paired curves');
  const multiview={id,teacher,phase,fps,report};
  return {...catalog,lessons:{...catalog.lessons,[figure]:{...current,steps,multiview}}};
}
