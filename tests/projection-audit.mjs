// Independent camera settings on authored motion. This measures robustness
// to projection and frame rate and is never part of the human-video metric.
import {strict as assert} from 'node:assert';
import {openEngine,replay,evaluate} from './independent.mjs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const source=process.env.COMPASSO_SOURCE?pathToFileURL(resolve(process.env.COMPASSO_SOURCE,'scripts/dance/mocap/lesson-models.mjs')):
  new URL('../../work/compasso-motion/scripts/dance/mocap/lesson-models.mjs',import.meta.url);
const {lessonModels}=await import(source);

const engine=openEngine();
const cases=[[-42,18],[-22,15],[0,12],[22,15],[42,18]];
const keys=engine.DanceRecognition.keys;
assert.equal(keys.length,20);
assert.equal(evaluate(engine,[]).rows.length,keys.length);
for(const camera of engine.CompassoLibrary.views.cameras){
  assert.throws(()=>evaluate(engine,[{video:camera.video}]),/already in the reference bank/);
}
const routes=Object.keys(engine.CompassoLibrary.lessons);
assert.equal(routes.length,22);
const rows=routes.map(key=>{
  const lesson=engine.DanceRecognition.number(key);
  assert.equal(lesson,engine.CompassoLibrary.lessons[key].number);
  return {lesson,key,correct:[0,0],wrong:[0,0],abstain:[0,0]}
});
for(const [angle,fps] of cases){
  const samples=new Map();
  lessonModels(engine.DanceRecognition,{angle,fps,onFrame(key,t,people,beats){
    assert.ok(routes.includes(key));
    if(!samples.has(key))samples.set(key,{t:beats/1.5,beats,frames:[]});
    const row=samples.get(key);
    const pts=people.map(({p,w})=>[11,12,13,14,15,16,23,24,25,26,27,28,29,30,31,32].map(i=>
      [p[i].x,p[i].y,p[i].visibility,w[i].x,w[i].y,w[i].z]));
    if(row.frames.length%2)pts.reverse();
    row.frames.push({t,pts})
  }});
  assert.equal(samples.size,routes.length);
  for(const row of rows){
    const sample=samples.get(row.key);
    const run=replay(engine,sample,sample.beats,'right');
    run.predictions.forEach((p,i)=>{
      if(!p.length)row.abstain[i]++;
      else if(p.length===1&&p[0]===row.lesson)row.correct[i]++;
      else row.wrong[i]++
    })
  }
}
const result=rows.filter(r=>keys.includes(r.key));
const alternates=rows.filter(r=>!keys.includes(r.key));
assert.equal(result.length,keys.length);
console.log(JSON.stringify({cases,result,alternates},null,2))
