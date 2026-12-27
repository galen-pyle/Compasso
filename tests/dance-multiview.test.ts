import assert from 'node:assert/strict';
import {test} from 'node:test';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {triangulateTake,calibrate,blendTake} from '../tools/mocap/multiview.mjs';
import {identify} from '../tools/mocap/multiview-video.mjs';
import {candidate} from '../tools/mocap/multiview-apply.mjs';
import {readCatalog} from '../tools/mocap/multiview-paths.mjs';

import {pose,view,fixture,threeCameraFixture} from '../tools/mocap/multiview-fixture.mjs';

test('Two clock offsets and drift recover the known metric joint paths for every lesson binding',()=>{
  const covered=new Set();
  const lessons=readCatalog().lessons;
  for(const figure of Object.keys(lessons)){
    const {number,steps:{length:steps}}=lessons[figure];
    const out=triangulateTake(fixture(figure,steps));
    assert.equal(out.report.paired,out.frames.length);
    assert.equal(out.curves.lead.length,steps);
    assert.equal(out.curves.follow.length,steps);
    assert(out.curves.lead[0].path&&out.curves.follow[0].lift);
    assert(out.curves.lead[0].values.roll.some(Boolean));
    assert(out.curves.follow[0].values.heightR.some(Boolean));
    const actual=out.frames[5].follow[11];
    const expected=pose(.25,-1)[11];
    assert.ok(actual);
    assert(expected.every((v,j)=>Math.abs(v-actual[j])<.00001));
    covered.add(number);
  }
  assert.equal(covered.size,20);
});
test('An obscured hand remains missing while the body and other hand still contribute',()=>{
  const data=fixture();
  for(const row of data.views[1].rows)row.lead[4][2]=.1;
  const out=triangulateTake(data);
  assert.equal(out.report.coverage.lead.wrists,0);
  assert.equal(out.report.wristPairs.LR.medianMeters,null);
  assert.equal(out.frames[1].lead[4],null);
  assert.equal(out.curves.lead[0].values.heightL,undefined);
  assert(out.curves.lead[0].values.heightR);
  assert(out.curves.follow[0].values.heightL);
});
test('A third view can recover an occlusion and reject an outlying measurement',()=>{
  const data=fixture();
  data.views.push(view(-1,6));
  data.views[1].rows[5].lead[4][1]+=.3;
  data.views[1].rows[6].lead[4][2]=0;
  const out=triangulateTake(data);
  for(const i of [5,6]){
    const wrist=out.frames[i].lead[4];
    assert.ok(wrist&&Math.abs(wrist[1]-pose(i/20,1)[4][1])<.00001);
  }
});
test('Front, side and diagonal coverage counts accepted observations on both partners in every lesson',()=>{
  for(const [figure,lesson] of Object.entries(readCatalog().lessons)){
    const steps=(lesson as {steps:unknown[]}).steps.length;
    const data=threeCameraFixture(figure,steps);
    const out=triangulateTake(data);
    const n=steps*10+1;
    for(const group of Object.values(out.report.threeView)){
      assert.deepEqual(group,{matched:n,fixedChecked:n},figure);
    }
    assert.ok(out.report.cameras.every((c:{inliers:number;fixedCheck?:{samples:number}})=>c.inliers===32*n&&c.fixedCheck?.samples===3));
    for(const [role,sign] of [['lead',1],['follow',-1]] as const){
      const point=out.frames[7][role][10];
      assert.ok(point);
      assert.ok(pose(.35,sign)[10].every((x,i)=>Math.abs(point[i]-x)<1e-6),figure);
    }
  }
});
test('Camera count, geometry and stability are distinct. A moving marker cannot pass as a fixed take',()=>{
  const opposed=fixture();
  opposed.views.push(view(-1,6));
  assert.equal(triangulateTake(opposed).report.threeView.pelvis.matched,0);
  const three=fixture();
  three.views.push(view(.5,6));
  const body=triangulateTake(three).report.threeView.pelvis;
  assert.deepEqual(body,{matched:61,fixedChecked:0});
  const shifted=threeCameraFixture();
  shifted.views[1].fixedChecks[1][1][0][0]+=15;
  assert.throws(()=>triangulateTake(shifted),/fixed check reprojection/);
  const outside=threeCameraFixture();
  outside.views[2].fixedChecks[0][0]=.1;
  assert.throws(()=>triangulateTake(outside),/span the phrase/);
});
test('A bad view drops its own credit while the reliable pair still recovers the wrist',()=>{
  const data=threeCameraFixture();
  data.views[2].rows[5].lead[4][1]+=.21;
  data.views[2].rows[10].lead[4][2]=.3;
  const out=triangulateTake(data);
  assert.equal(out.report.coverage.lead.wrists,61);
  assert.deepEqual(out.report.threeView.wrists,{matched:59,fixedChecked:59});
  assert.equal(out.report.threeView.ankles.fixedChecked,61);
  const diagonal=out.report.cameras[2];
  assert.equal(diagonal.observations-diagonal.inliers,1);
  const wrist=out.frames[5].lead[4];
  assert.ok(wrist&&pose(.25,1)[4].every((x,i)=>Math.abs(wrist[i]-x)<1e-6));
  const stamp={...out,synthetic:true,inputs:['a','b','c'].map(sha256=>({sha256}))};
  const preview=candidate(readCatalog(),Buffer.from(JSON.stringify(stamp)),null);
  const report=preview.lessons.basic.multiview.report;
  assert.deepEqual(report.threeView,out.report.threeView);
  assert.ok(!report.cameras[2].fixedCheck&&!report.cameras[2].sync);
  stamp.report.threeView.wrists.fixedChecked=60;
  assert.throws(()=>candidate(readCatalog(),Buffer.from(JSON.stringify(stamp)),null),/three-view counts/);
});
test('Interpolation across two offscreen detections cannot supply evidence for a hidden joint',()=>{
  const data=fixture();
  data.fps=40;
  // Even though the interpolated midpoint is exact, both endpoints
  // in both cameras are offscreen and cannot support a measurement.
  for(const v of data.views){
    const a=v.rows[5].lead[4],b=v.rows[6].lead[4];
    a[0]-=1;b[0]+=1;
  }
  const out=triangulateTake(data);
  assert.equal(out.frames[11].lead[4],null);
  assert.ok(out.frames[11].follow[4]);
});
test('Competing pairs on one epipolar line abstain independent of input order',()=>{
  const data=threeCameraFixture();
  // Each camera sees the same wrist at lens height. A horizontal error
  // allows three exact two-camera fits with inconsistent depths.
  for(const v of data.views)v.rows[5].lead[4][1]=.5;
  data.views[2].rows[5].lead[4][0]+=.035;
  for(let i=0;i<2;i++){
    const out=triangulateTake(data);
    assert.equal(out.frames[5].lead[4],null);
    assert.ok(out.frames[5].follow[4]);
    assert.equal(out.report.threeView.wrists.matched,60);
    data.views.reverse();
  }
});
test('Camera, clock, role and missing-data gates fail closed',()=>{
  const change=(f:(m:ReturnType<typeof fixture>)=>void)=>{
    const data=fixture();f(data);return ()=>triangulateTake(data);
  };
  assert.throws(change(m=>{m.views[1].calibration=m.views[0].calibration;m.views[1].check=m.views[0].check}),/coincident/);
  assert.throws(change(m=>{m.views[1].check[0][4]+=25}),/reprojection/);
  assert.throws(change(m=>{m.views[0].sync[1][1]=3.22}),/sync/);
  assert.throws(change(m=>{m.phase.splice(2,1)}),/transfer/);
  assert.throws(change(m=>{m.views[1].rows.splice(5,50)}),/Insufficient/);
  assert.throws(change(m=>{for(const v of m.views)for(const r of v.rows)r.follow=r.lead}),/Insufficient/);
  const v=view(1,6);
  for(const p of v.calibration)p[1]=0;
  assert.throws(()=>calibrate(v),/Degenerate/);
});
test('Explicit role annotations survive a screen-order reversal and abstain during the overlap',()=>{
  const person=(x:number)=>Array.from({length:16},()=>[x,.5,1]);
  const rows=[0,.5,1].map(t=>({t,pts:t===.5?[person(.5)]:[person(.2),person(.8)]}));
  const out=identify(rows,[[0,[.8,.5],[.2,.5]],[1,[.2,.5],[.8,.5]]]);
  assert.equal(out[0].lead[6][0],.8);
  assert.equal(out[1].lead,null);
  assert.equal(out[1].follow,null);
  assert.equal(out[2].lead[6][0],.2);
});
test('Calibrated curves are scoped to this figure, do not mutate shared tracks or include raw frames',()=>{
  const take=triangulateTake(fixture());
  const base={steps:Array.from({length:6},(_,i)=>['one',i,.8])};
  const catalog={data:{one:{study:[]}},lessons:{basic:base,other:base}};
  const out=blendTake(catalog,take);
  assert.equal(out.lessons.other.steps[0].length,3);
  assert.equal(catalog.lessons.basic.steps[0].length,3);
  const pair=out.lessons.basic.steps[0][3];
  assert.deepEqual(pair.follow.values.heightL,take.curves.follow[0].values.heightR);
  assert.equal(pair.follow.values.roll[3],-take.curves.follow[0].values.roll[3]);
  assert.equal(out.lessons.basic.multiview.frames,undefined);
  take.curves.lead[0].values.roll[2]=NaN;
  assert.throws(()=>blendTake(catalog,take),/Invalid/);
});
test('A trial catalog keeps private data local and refuses a mismatched review or synthetic promotion',()=>{
  const take={...triangulateTake(fixture()),synthetic:true,inputs:[{sha256:'a'},{sha256:'b'}]};
  const catalog=readCatalog(),raw=Buffer.from(JSON.stringify(take));
  const trial=candidate(catalog,raw,null);
  const proof=trial.lessons.basic.multiview;
  assert.match(proof.report.status,/synthetic/);
  assert(!proof.inputs&&!proof.frames&&!proof.report.cameras[0].sync);
  const review={reviewer:'Test',takeSha256:proof.report.takeSha256,samePerformance:true,roles:true,transfers:true,visualComparison:true};
  assert.throws(()=>candidate(catalog,raw,review),/fixture/);
  const other=Buffer.from(JSON.stringify({...take,synthetic:false}));
  assert.throws(()=>candidate(catalog,other,review),/exact take/);
});
test('The offline command sequence round trips a sample manifest without touching the source catalog',()=>{
  const dir=mkdtempSync(join(tmpdir(),'compasso-multiview-'));
  const command=(name:string,...args:string[])=>execFileSync(process.execPath,[
    fileURLToPath(new URL('../tools/mocap/'+name+'.mjs',import.meta.url)),...args
  ],{cwd:dir,stdio:'pipe'});
  try{
    command('multiview-fixture','session.json');
    command('multiview','session.json','take.json');
    command('multiview-apply','take.json','--preview','trial.js');
    const path=join(dir,'trial.js'),raw=readFileSync(path);
    assert(readCatalog(pathToFileURL(path)).lessons.basic.steps[0][3].lead);
    assert.match(raw.toString().split('\n')[0],/synthetic/);
    assert.throws(()=>command('multiview-apply','take.json','--preview','trial.js'),/EEXIST/);
    assert.deepEqual(readFileSync(path),raw);
  }finally{rmSync(dir,{recursive:true,force:true})}
});
