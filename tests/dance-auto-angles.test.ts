import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pose,view,fixture} from '../tools/mocap/multiview-fixture.mjs';
import {bodyShape,reconstructRelative} from '../tools/mocap/auto-angles.mjs';
import {readCatalog} from '../tools/mocap/multiview-paths.mjs';
import {blendTake} from '../tools/mocap/multiview-core.mjs';
import {candidate} from '../tools/mocap/multiview-apply.mjs';

const db=readCatalog();
const delta=(a:number[],b:number[])=>a.slice(0,3).map((x,i)=>x-b[i]);
const length=(v:number[])=>Math.hypot(...v);

// There is no camera matrix, baseline, room measurement or lens in this input.
// Give the pose network surrogate a systematic ±2% error in segment ratios.
function trial(angle=55,n=6,figure='basic'){
  const s=fixture(figure,n);
  const views=[s.views[0],view(angle/90,n)].map(({id,sync,size,rows})=>({
    id,sync,size,rows:rows.map((r,i)=>({...r,
      shape:bodyShape([pose(i/20,1)]).map((x:number,k:number)=>x*(1+.02*Math.cos(k+1)))
    }))
  }));
  return {...s,mode:'pose-pair',views};
}

test('Estimated cameras reproduce relative movement for both roles on every lesson route',()=>{
  const covered=new Set();
  let count=0;
  for(const figure of Object.keys(db.lessons)){
    const {number,steps}=db.lessons[figure];
    const angle=[30,45,55,72,90,-65,110,127][count++%8];
    const s=trial(angle,steps.length,figure);
    const take=reconstructRelative(s,db.lessons);
    const {estimate:m}=take.report;
    assert.equal(m.calibrated,false);
    assert.equal(m.scale,'torso-relative');
    assert.equal(take.report.wristPairs,undefined);
    assert.ok(Math.abs(m.angleDeg-Math.abs(angle))<2.5);
    assert.ok(m.heldOutFrames>=19&&m.heldOutP90Percent<.01);
    assert.equal(take.report.paired,take.frames.length);
    const preview=blendTake(db,take).lessons[figure];
    for(const role of ['lead','follow']){
      assert.ok(preview.steps.every(row=>row[3][role].path&&row[3][role].values.roll&&row[3][role].values.heightL));
      const initial=take.frames[0][role],sign=role==='lead'?1:-1;
      // One common scale only. Check dynamic displacements, not just fit error.
      const scale=.26/length(delta(take.frames[0].lead[6],take.frames[0].lead[7]));
      for(const frame of take.frames)for(const k of [0,1,4,5,6,7,10,11]){
        const actual=delta(frame[role][k],initial[k]).map(x=>x*scale);
        const expected=delta(pose(frame.t,sign)[k],pose(0,sign)[k]);
        assert.ok(length(delta(actual,expected))/.53<.06);
      }
    }
    covered.add(number);
  }
  assert.equal(covered.size,20);
  assert.equal(count,22);
});
test('Held-out time windows cannot steer the lens fit or hide a late role swap',()=>{
  const s=trial();
  const ref=reconstructRelative(s,db.lessons).report.estimate;
  const withheld=s.views[1].rows.slice(6,10);
  for(const r of withheld)r.shape.fill(1.61);
  assert.deepEqual(reconstructRelative(s,db.lessons).report.estimate,ref);
  for(const r of withheld)[r.lead,r.follow]=[r.follow,r.lead];
  assert.throws(()=>reconstructRelative(s,db.lessons),/aligned|disagree/);
});
test('Reject duplicate clips, poor separation, freezes, occluded hands, retiming and missing shape priors',()=>{
  const identical=trial();
  identical.views[1]={...identical.views[0],id:'copy'};
  assert.throws(()=>reconstructRelative(identical,db.lessons));
  assert.throws(()=>reconstructRelative(trial(10),db.lessons),/separation|parallax/);
  const frozen=trial(),hidden=trial(),incomplete=trial(),wrong=trial(),delayed=trial();
  for(const v of frozen.views)v.rows=v.rows.map(({t})=>({...v.rows[0],t}));
  for(const v of incomplete.views)for(const r of v.rows)r.shape=[];
  for(const r of hidden.views[1].rows)r.follow[4][2]=0;
  for(const r of wrong.views[1].rows)[r.lead,r.follow]=[r.follow,r.lead];
  const b=delayed.views[1];
  b.rows=b.rows.map(({t},i)=>({...b.rows[Math.min(i+4,b.rows.length-1)],t}));
  assert.throws(()=>reconstructRelative(frozen,db.lessons),/movement/);
  assert.throws(()=>reconstructRelative(incomplete,db.lessons),/proportions/);
  assert.throws(()=>reconstructRelative(hidden,db.lessons),/wrists/);
  assert.throws(()=>reconstructRelative(wrong,db.lessons));
  assert.throws(()=>reconstructRelative(delayed,db.lessons),/disagree|aligned/);
});
test('A local estimate cannot be promoted through the measured camera review path',()=>{
  const take=reconstructRelative(trial(),db.lessons);
  assert.throws(()=>candidate(db,JSON.stringify(take),null),/Estimated cameras/);
});
test('Subpixel drift and a hidden landmark preserve the solve without inventing the wrist',()=>{
  const s=trial();
  const rows=s.views[1].rows;
  for(const [i,row] of rows.entries())for(const pt of [...row.lead,...row.follow]){
    pt[0]+=.0007*Math.sin(i+pt[0]*52);
    pt[1]+=.001*Math.cos(i+pt[1]*28);
  }
  rows[23].lead[4][2]=.1;
  const take=reconstructRelative(s,db.lessons);
  assert.ok(Math.abs(take.report.estimate.angleDeg-55)<2);
  assert.equal(take.frames[23].lead[4],null);
  assert.ok(take.frames[23].follow[4]);
});
test('Unequal lenses, image sizes, sensor roll and pitch still recover the angle between optical axes',()=>{
  const s=trial(55);
  const b=s.views[1],pitch=.067,roll=-.043;
  const c=Math.cos(pitch),q=Math.sin(pitch),r=Math.cos(roll),z=Math.sin(roll);
  b.size=[1920,1080];
  for(const row of b.rows)for(const pt of [...row.lead,...row.follow]){
    const x=(pt[0]-.5)*1280/860,y=(.5-pt[1])*720/860;
    const u=x/(c+y*q),v=(c*y-q)/(c+y*q);
    pt[0]=.5+1410*(r*u+z*v)/1920;
    pt[1]=.5-1410*(r*v-z*u)/1080;
  }
  const {angleDeg,focalPx}=reconstructRelative(s,db.lessons).report.estimate;
  const expected=Math.acos(c*Math.cos(55*Math.PI/180))*180/Math.PI;
  assert.ok(Math.abs(angleDeg-expected)<1);
  assert.ok(Math.abs(focalPx[0]-860)<25&&Math.abs(focalPx[1]-1410)<35);
});
