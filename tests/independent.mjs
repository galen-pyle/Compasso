// Replay only non-image landmarks. Nothing is sent to a server or used to
// fit a template. Example invocation and schema in docs/recognition-audit.md.
import {strict as assert} from 'node:assert';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {runInNewContext} from 'node:vm';

const root=fileURLToPath(new URL('../',import.meta.url));
const assets=['motion-catalog','freestyle-references','dance-observer','dance-score','dance-phrases','dance-recognition'];
export function openEngine(revision){
  if(revision)assert.match(revision,/^[a-f0-9]{40}$/);
  const code=assets.map(name=>{
    const path='public/'+name+'.js';
    return revision?execFileSync('git',['show',revision+':'+path],{cwd:root,encoding:'utf8',maxBuffer:5000000}):
      readFileSync(resolve(root,path),'utf8')
  }).join('\n');
  return runInNewContext(code+'\n({DanceObserver,DanceScore,DanceRecognition,CompassoLibrary})')
}
const joints=[11,12,13,14,15,16,23,24,25,26,27,28,29,30,31,32];
function decode(points){
  assert.equal(points.length,joints.length);
  const p=[],w=[];
  points.forEach((row,n)=>{
    assert.ok(row.length===6&&row.every(Number.isFinite));
    const [x,y,visibility,u,v,z]=row,j=joints[n];
    p[j]={x,y,visibility};w[j]={x:u,y:v,z}
  });
  return {p,w}
}
const roles=['lead','follow'];
export function replay(engine,{t:duration,frames},beats,lead){
  assert.ok(duration>0&&Number.isFinite(duration)&&frames.length>0);
  assert.ok(Number.isInteger(beats)&&beats>0&&beats<=64&&beats%2===0);
  assert.ok(['left','right','unknown'].includes(lead));
  const at=b=>duration*b/beats,beat=t=>t*beats/duration,role='both';
  // Raw video coordinates. The frozen observer starts on high x. Map the
  // *initial* side once, keeping all later decisions with the real tracker.
  const tracker=engine.DanceObserver.create({partner:true,role,beat});
  const rec=engine.DanceRecognition.create({role,at,from:0});
  const game=engine.DanceScore.create({role,at,from:0,to:beats,mode:'freestyle'});
  let paired=0,previous=-1;
  for(const {t,pts} of frames){
    assert.ok(t>=0&&t>previous&&t<=duration&&pts.length<=2);
    previous=t;
    const people=pts.map(decode);
    const raw={landmarks:people.map(p=>p.p),worldLandmarks:people.map(p=>p.w)};
    const obs=tracker.update(t,raw);
    if(obs.ok)paired++;
    if(lead==='left'){
      for(const key of ['dancers','steps','moves'])obs[key]=obs[key].map(a=>({
        ...a,role:a.role==='lead'?'follow':'lead'
      }))
    }
    obs.moves.push(...rec.update(t,raw,obs.dancers));
    game.update(t,obs)
  }
  game.update(duration,{moves:rec.finish(duration)});
  const s=game.finish(duration);
  return {frames:frames.length,paired,contacts:s.players.map(p=>p.contacts),points:s.points,
    rated:s.players.map(p=>p.total),blind:s.players.map(p=>p.blind+(p.unrated||0)),
    predictions:roles.map(role=>[...new Set(s.moves.filter(m=>m.role===role).map(m=>m.lesson??m.key))])}
}
export function evaluate(engine,clips,read){
  const catalog=engine.CompassoLibrary;
  const used=new Set(catalog.takes.map(t=>new URL(t.url).searchParams.get('v')));
  // Exclude the moving cameras and supplementary torso studies, even
  // when another part of the same source recording has a different label.
  for(const camera of catalog.views?.cameras??[])used.add(camera.video);
  for(const id of ['V15sPwJbNOU','dUU53J3KgQc','XkEBBvEtzdA'])used.add(id);
  for(const lesson of Object.values(catalog.lessons)){
    const digest=lesson.multiview?.report?.takeSha256;
    if(digest)used.add('local-'+digest)
  }
  // Stable IDs preserve the comparison with older, shorter courses.
  const rows=Array.from(engine.DanceRecognition.keys,(_,i)=>({lesson:i+1,lead:null,follow:null}));
  const seen=new Set();
  const runs=clips.map(({video,file,beats,lead,lesson,challenge})=>{
    assert.match(video,/^(?:[\w-]{11}|local-[a-f0-9]{64})$/);
    assert.ok(!used.has(video),'Video already in the reference bank: '+video);
    assert.ok(!seen.has(file),'Duplicate clip');seen.add(file);
    const row=rows[lesson-1];
    assert.ok((Number.isInteger(lesson)&&row&&lead!=='unknown')||challenge);
    const run=replay(engine,read(file),beats,lead);
    if(!challenge)roles.forEach((role,i)=>{
      const p=run.predictions[i];
      const cell=row[role]??={attempts:0,correct:0,wrong:0,abstain:0};
      cell.attempts++;
      if(!p.length)cell.abstain++;
      else if(p.length===1&&p[0]===lesson)cell.correct++;
      else cell.wrong++
    });
    return {video,file,lesson,challenge,...run}
  });
  return {runs,rows}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [manifest,revision]=process.argv.slice(2);
  const read=path=>JSON.parse(readFileSync(path,'utf8'));
  const result=evaluate(openEngine(revision),read(manifest),f=>read(resolve(dirname(manifest),f)));
  console.log(JSON.stringify(result,null,2))
}
