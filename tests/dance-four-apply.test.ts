import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {triangulateTake} from '../tools/mocap/multiview.mjs';
import {candidate} from '../tools/mocap/multiview-apply.mjs';
import {readCatalog} from '../tools/mocap/multiview-paths.mjs';
import {fourCameraFixture} from '../tools/mocap/multiview-fixture.mjs';

function testData(){
  const take=triangulateTake(fourCameraFixture());
  return {...take,synthetic:true,inputs:[0,1,2,3].map(i=>({sha256:i.toString().repeat(64)}))};
}

test('Candidate metadata reports four simultaneous views, without exposing camera names or clocks',()=>{
  const data=testData(),catalog=readCatalog();
  const preview=()=>candidate(catalog,Buffer.from(JSON.stringify(data)),null).lessons.basic.multiview.report;
  const report=preview();
  assert.equal(report.fourView.pelvis.fixedChecked,61);
  assert.deepEqual(report.timing,{status:'consistent',checked:4,total:4});
  assert.ok(!report.cameras.some((c:object)=>'sync' in c||'id' in c));
  data.report.fourView.pelvis.fixedChecked=62;
  assert.throws(preview,/four-view counts/);
  data.report.fourView.pelvis.fixedChecked=61;
  data.report.timing!.checked=3;
  assert.throws(preview,/timing summary/);
});

test('An inconclusive fourth camera allows a local study and prevents promotion',()=>{
  const data=testData(),catalog=readCatalog();
  const timing=data.report.timing!;
  timing.views[0].status=timing.status='inconclusive';
  timing.checked=3;
  const trial=candidate(catalog,Buffer.from(JSON.stringify(data)),null);
  assert.equal(trial.lessons.basic.multiview.report.timing.status,'inconclusive');
  // Exercise the review gate for an input with an unverified fourth clock.
  const raw=Buffer.from(JSON.stringify({...data,synthetic:false}));
  const review={takeSha256:createHash('sha256').update(raw).digest('hex'),reviewer:'Test',
    samePerformance:true,roles:true,transfers:true,visualComparison:true};
  assert.throws(()=>candidate(catalog,raw,review),/Confirm timing/);
});
