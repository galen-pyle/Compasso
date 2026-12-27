import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
// Numerical fixtures only. A quarter turn is one unit of camera azimuth.
// The clock drifts independently in each view.
function project([x,y,z],side){
  const angle=side*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);
  const u=c*x-s*z,depth=4-(s*x+c*z);
  return [640+860*u/depth,360-860*(y-1)/depth];
}
export function pose(t,sign){
  const swing=Math.cos(t*Math.PI*2),lift=.06*Math.sin(t*Math.PI*2)**2;
  const hip=.06*swing;
  return [[.2,1.5,0],[.31,1.27,.11],[.28,1.22+hip,.28],[.13,.97,0],
    [.13,.51,.1],[.12,.10,0],[.12,.055,-.1],[.12,.04,.11]].flatMap(([width,y,z],part)=>
    [-1,1].map(j=>[sign*.57+width*j+(part<5?hip:0),
     y+(part===3?hip*j*.55:0)+(part>=5&&j>0?lift:0),
     z+(part>=5&&j>0?.26*swing:0)]));
}
export function view(side,n,body=pose){
  const mark=(p)=>[...p,...project(p,side)];
  const calibration=[-.81,.81].flatMap(x=>[.1,1.68].flatMap(y=>[-.57,.57].map(z=>mark([x,y,z]))));
  const check=[[.1,1,.1],[-.5,1.5,.27],[.24,.23,.36]].map(mark);
  const clock=(t)=>t+side*.003*t+Math.abs(side)*1.3;
  const rows=Array.from({length:n*10+1},(_,i)=>{
    const t=i/20;
    const points=(s)=>body(t,s).map(p=>{
      const [x,y]=project(p,side);
      return [x/1280,y/720,.98];
    });
    return {t:clock(t),lead:points(1),follow:points(-1)};
  });
  return {id:'view'+side,size:[1280,720],calibration,check,sync:[[0,clock(0)],[n/2,clock(n/2)]],rows};
}
export function fixture(figure='basic',n=6){
  return {id:'synthetic',synthetic:true,figure,teacher:'Test fixture',fps:20,
    phase:Array.from({length:n+1},(_,i)=>i/2),views:[view(0,n),view(1,n)]};
}

export function threeCameraFixture(figure='basic',n=6){
  const session=fixture(figure,n);
  session.views.push(view(.5,n));
  return fixed(session);
}

// Distinguish matching steps one cycle apart using steady spatial travel.
// The original pose() is deliberately periodic for the ambiguity test.
export function travelingPose(t,sign){
  return pose(t,sign).map(([x,y,z])=>[x+.065*t,y,z+.06*t]);
}
export function fourCameraFixture(figure='basic',n=6){
  const session=fixture(figure,n);
  session.views=[0,1,2,-1].map(side=>view(side,n,travelingPose));
  return fixed(session);
}

/** @param {ReturnType<typeof fixture>} session */
function fixed(session){
  const n=session.phase.length-1;
  const views=session.views.map(camera=>({
    ...camera,
    fixedChecks:[0,n/4,n/2].map(t=>
      /** @type {[number,number[][]]} */ ([t,camera.check.map(row=>row.slice(3))]))
  }));
  return {...session,views};
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  if(!process.argv[2])throw Error('Supply a new session JSON path');
  writeFileSync(process.argv[2],JSON.stringify(fixture(),null,2)+'\n',{flag:'wx'});
  console.log('Synthetic fixture only. No performer or real motion.');
}
