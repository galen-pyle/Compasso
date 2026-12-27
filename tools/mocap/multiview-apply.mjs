// Build a separate candidate catalog. Existing release assets are never edited.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {blendTake,compilePair} from './multiview-curves.mjs';
import {readCatalog} from './multiview-paths.mjs';

export function candidate(catalog,raw,review){
  const take=JSON.parse(raw),digest=createHash('sha256').update(raw).digest('hex');
  assert(!take.report?.estimate,'Estimated cameras are restricted to local previews');
  assert(Object.hasOwn(catalog.lessons,take.figure)&&take.report?.cameras?.length>=2,'Missing source views or figure');
  assert(take.frames.length===take.report.total&&take.report.paired>=take.frames.length*.55,'Incomplete paired take');
  assert(take.inputs?.length===take.report.cameras.length&&new Set(take.inputs.map(i=>i.sha256)).size===take.inputs.length,'Missing source fingerprints');
  // Recompute the curves from metric observations. Never trust a changed
  // channel or treat an unsigned trial as instructor-reviewed material.
  assert.deepEqual(compilePair(take.frames,take.phase),take.curves,'Motion curves have drifted from source joints');
  if(review){
    assert(!take.synthetic,'A numerical fixture cannot be promoted');
    assert(review.takeSha256===digest,'Review must match the exact take');
    assert(typeof review.reviewer==='string'&&review.reviewer.trim()&&
      ['samePerformance','roles','transfers','visualComparison'].every(k=>review[k]===true),'Incomplete evidence review');
  }
  const status=review?'reviewed synchronized take':take.synthetic?'synthetic test only':'preview, pending review';
  // Keep older two-camera takes readable. A third input alone does not
  // imply that all three angles contributed to a single paired landmark.
  const {report}=take;
  function counts(data,n,label){
    if(!data)return;
    return Object.fromEntries(['pelvis','shoulders','ankles','wrists'].map(key=>{
      const {matched,fixedChecked}=data[key]||{};
      assert(Number.isInteger(matched)&&Number.isInteger(fixedChecked)&&fixedChecked>=0&&
        fixedChecked<=matched&&matched<=report.paired,'Invalid '+label+' counts');
      assert(!matched||report.cameras.filter(c=>c.inliers>0).length>=n,'Missing '+label+' observations');
      assert(!fixedChecked||report.cameras.filter(c=>c.inliers>0&&c.fixedCheck?.samples>=3).length>=n,'Missing fixed checks');
      return [key,{matched,fixedChecked}];
    }));
  }
  const threeView=counts(report.threeView,3,'three-view'),fourView=counts(report.fourView,4,'four-view');
  let timing;
  if(report.timing){
    const {status,checked,total,views}=report.timing;
    assert(total>=4&&total===report.cameras.length&&views?.length===total,'Invalid camera timing total');
    assert(views.every((v,i)=>v.id===report.cameras[i].id&&['consistent','inconclusive'].includes(v.status)),
      'Invalid camera timing evidence');
    assert(views.filter(v=>v.status==='consistent').length===checked&&
      status===(checked===total?'consistent':'inconclusive'),'Invalid camera timing summary');
    timing={status,checked,total};
  }
  if(review&&report.cameras.length>=4)
    assert(timing?.status==='consistent','Confirm timing across all cameras before release');
  // Only retain summary measurements and the take fingerprint. Names of
  // reviewers, local paths, source hashes, camera clocks and joints stay private.
  take.report={status,takeSha256:digest,total:take.report.total,paired:take.report.paired,
    coverage:take.report.coverage,wristPairs:take.report.wristPairs,threeView,fourView,timing,
    cameras:take.report.cameras.map(({maxCheckPx,inliers,p95ReprojectionPx})=>({maxCheckPx,inliers,p95ReprojectionPx}))};
  return blendTake(catalog,take);
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [input,review,output,base]=process.argv.slice(2);
  assert(input&&review&&output,'Usage: multiview-apply.mjs take.json review.json|--preview candidate.js [base.js]');
  const raw=readFileSync(input),audit=review==='--preview'?null:JSON.parse(readFileSync(review,'utf8'));
  const result=candidate(readCatalog(base),raw,audit);
  const metadata=result.lessons[JSON.parse(raw).figure].multiview;
  const code='// Compasso movement catalog. '+metadata.report.status+'\n'+
    'globalThis.CompassoLibrary='+JSON.stringify(result)+';\n';
  writeFileSync(output,code,{flag:'wx'});
  console.log(metadata.report.status,metadata.report.takeSha256);
}
