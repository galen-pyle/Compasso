import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {compileViews} from '../tools/mocap/view-study.mjs';
import {readCatalog,assets} from '../tools/mocap/multiview-paths.mjs';

const read=()=>JSON.parse(readFileSync(new URL('../tools/mocap/warsaw-observations.json',import.meta.url)));
test('The two professional views reproduce the published timing controls',()=>{
  const db=readCatalog(),view=compileViews();
  assert.deepEqual(view,db.views);
  assert.equal(view.pairs,9);
  assert.equal(new Set(Object.values(db.lessons).map(l=>l.number)).size,18);
  assert.equal(Object.keys(db.lessons).length,20);
  for(const l of Object.values(db.lessons)){
    assert(!l.multiview,'Uncalibrated observations cannot confer a review');
    for(const [id,index] of l.steps){
      assert.ok(Object.values(db.data[id]).some(role=>role[index]?.observation),id+' '+index);
    }
  }
});
test('A duplicated view, hidden ankle, missing wrist or mistimed passage is rejected',()=>{
  for(const edit of [
    ([a,b])=>{a.video=b.video},
    ([a])=>{a.frames[1][7][2]=.1},
    ([a])=>{a.wrist[0][1][3][2]=.1},
    ([a])=>{a.wrist[0][0]-=.2},
    ([a])=>{for(const r of a.frames)r[0]+=.25}
  ]){
    const raw=read();
    edit(raw);assert.throws(()=>compileViews(raw));
  }
});

// Evaluate the exact release footwork plan in two independent contexts.
// The comparison retains the original instructor tracks in both players.
function play(useViews,useObservations=true){
  const db=readCatalog();
  if(!useViews)delete db.views;
  if(!useObservations)for(const tracks of Object.values(db.data)){
    for(const intervals of Object.values(tracks))for(const interval of intervals)delete interval.observation;
  }
  const read=name=>readFileSync(new URL(name,assets),'utf8'),studio=read('studio.js');
  const section=(a,b)=>{const i=studio.indexOf(a),j=studio.indexOf(b,i+1);assert(i>=0&&j>i);return studio.slice(i,j)};
  return runInNewContext([
    section('const mod=', '\n'),
    'const '+section('noteStarts=', ', counts=')+';',
    section('const timeAt=', 'const decoded='),
    section('const rad=Math.PI/180;', 'const floorTheme='),
    read('flow.js'),
    '(key=>{const scene=mapSteps(key),steps=scene.frames.slice(1);const spec={scene,block:{key,steps},home:DanceFlow.recovery(scene)};return (i,u)=>DanceFlow.stride(spec,i+1,steps[(i+1)%steps.length],u)})'
  ].join('\n'),{CompassoLibrary:db});
}
test('Lateral timing changes between strikes while both supports and landings stay fixed',()=>{
  const compare=play(true)('lat'),base=play(false)('lat');
  const changed=new Set();
  for(let i=0;i<6;i++)for(const u of [0,.25,.5,.75,1]){
    const x=compare(i,u),y=base(i,u);
    for(const role of [0,1]){
      const a=x[role],b=y[role];
      assert.equal(a.support,b.support);
      const free=1-a.support;
      const gap=k=>Math.hypot(...a.feet[k].map((v,j)=>v-b.feet[k][j]));
      assert(gap(a.support)<1e-7);
      if(u===0||u===1)assert(gap(free)<1e-7);
      else if(gap(free)>.01)changed.add(role);
    }
  }
  assert.equal(changed.size,2);
});

test('Each release route uses observed adjustments on both dancers',()=>{
  const current=play(true),baseline=play(false,false);
  const absent=[];
  for(const [key,{steps}] of Object.entries(readCatalog().lessons)){
    const a=current(key),b=baseline(key);
    const changed=new Set();
    for(let i=0;i<steps.length;i++)for(const u of [.25,.5,.75]){
      const x=a(i,u),y=b(i,u);
      for(const role of [0,1]){
        const controls=sample=>{
          const {feet,swing:{capture:c}}=sample;
          return [...feet.flat(),c.shift,c.level,...c.arms.flatMap(arm=>[arm.height,arm.open])];
        };
        const original=controls(y[role]);
        if(controls(x[role]).some((v,j)=>Math.abs(v-original[j])>1e-6))changed.add(role);
      }
    }
    if(changed.size!==2)absent.push(key);
  }
  assert.deepEqual(absent,[]);
});
