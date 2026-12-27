// Two independently filmed perspectives of the same performance. No intrinsics,
// depth reconstruction, pressure, or metric scale. See the review in docs.
// Each image row is [presentation time, left/right shoulders, wrists, hips,
// ankles]. Each point is normalized image x,y and detector visibility.
// For the arm event each row is [time, lead, follow], with ankles omitted.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const avg=(a,b)=>(a+b)/2;
const unit=(a)=>{const mean=a.reduce((x,y)=>x+y)/a.length, d=a.map(x=>x-mean);
  const size=Math.hypot(...d);assert(size>1e-6);return d.map(x=>x/size)};
const round=v=>Math.round(v*1000)/1000;
const paired=(a,b,fn)=>a.map((x,i)=>fn(x,b[i]));
const torso=([a,b,,,l,r])=>avg(l[1],r[1])-avg(a[1],b[1]);
function feature([t,...j]){
  const [a,b,c,d,l,r,f,g]=j,h=torso(j);
  assert(h>.12 && Math.min(...[a,b,l,r,f,g].map(p=>p[2]))>.64,'Obscured leg or torso');
  // Never rely on left/right detection through a shoe crossing.
  return {t,span:Math.abs(f[0]-g[0])/h,center:(l[0]+r[0]-f[0]-g[0])*.5/h,
    spread:Math.abs(c[0]-d[0])/h,arm:Math.min(c[2],d[2])}
}
function event([time,lead,follow]){
  const h=p=>avg(p[4][1],p[5][1]);
  const a=lead[3],b=follow[2];
  assert(Math.min(a[2],b[2])>.54 && a[0]>0 && Math.abs(a[0]-b[0])<.055,'Uncertain wrist observation');
  return {time,rise:avg((h(lead)-a[1])/torso(lead),(h(follow)-b[1])/torso(follow))};
}
export function compileViews(raw=JSON.parse(readFileSync(new URL('warsaw-observations.json',import.meta.url)))){
  assert.equal(raw.length,2);
  assert.notEqual(raw[0].video,raw[1].video);
  const tracks=raw.map(c=>c.frames.map(feature));
  const events=raw.map(c=>c.wrist.map(event));
  for(const track of tracks){
    assert.equal(track.length,9);
    for(let i=1;i<9;i++)assert(track[i].t>track[i-1].t&&track[i].t-track[i-1].t<.1);
  }
  const delays=paired(...tracks,(a,b)=>a.t-b.t);
  const offset=delays.reduce((s,d)=>s+d,0)/delays.length;
  assert(Math.max(...delays.map(d=>Math.abs(d-offset)))<.04,'Travel windows differ');
  for(let k=0;k<2;k++)assert(Math.abs(events[0][k].time-events[1][k].time-offset)<.1,'Wrist event mismatch');
  const agreement={},signals={};
  for(const name of ['span','center','spread']){
    const [a,b]=tracks.map(track=>track.map(row=>row[name]));
    const usable=a.map((_,i)=>name!=='spread'||tracks.every(track=>track[i].arm>=.6));
    const reliable=values=>values.filter((_,i)=>usable[i]);
    assert(reliable(a).length>=7,'Occluded travel reference');
    // Same phase, each camera on its own presentation clock. These short
    // correlations measure repeatability within this passage only.
    agreement[name]=round(paired(unit(reliable(a)),unit(reliable(b)),(v,w)=>v*w).reduce((s,x)=>s+x));
    assert(agreement[name]>.78,'Conflicting '+name);
    const mean=paired(a,b,(v,w)=>avg(v,w)).map((v,i)=>usable[i]?v:a[i]);
    const low=Math.min(...mean),range=Math.max(...mean)-low;
    signals[name]=mean.map(x=>(x-low)/range);
  }
  const rise=events.map(([a,b])=>b.rise-a.rise);
  assert(rise.every(n=>n>.38),'Wrist direction differs');
  const times=events.map(([a,b])=>b.time-a.time);
  assert(times.every(n=>n>.1&&n<.35));
  // Remove the line joining the endpoints. A soft envelope in the
  // player prevents us from changing the contact pose or its velocity.
  const residual=a=>a.map((x,i)=>Math.round(100*(x-a[0]-(a.at(-1)-a[0])*i/(a.length-1))));
  const close=signals.span.slice(4).map(x=>1-x);
  const opening=signals.span.slice(0,5);
  const phase=xs=>xs.map((x,i)=>Math.round(100*Math.max(0,Math.min(1,
    (Math.max(...xs.slice(0,i+1))-xs[0])/(Math.max(...xs)-xs[0])))));
  return {
    title:'William Teixeira & Paloma Alves',event:'Warsaw Zouk Festival 2022',kind:'paired-views',
    cameras:raw.map(({credit,video,frames,wrist})=>({credit,video,
      travel:[frames[0][0],frames.at(-1)[0]],turn:[wrist[0][0],wrist[1][0]]})),
    agreement,offset:round(offset),pairs:tracks[0].length,
    // Periods between the annotated low and high frame, not reaction times.
    riseSeconds:round(avg(...times)),riseRange:round(Math.min(...rise)),
    opening:phase(opening),collection:phase(close),
    hips:residual(signals.center),wrists:residual(signals.spread)
  }
}
