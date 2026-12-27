// Offline only. Triangulate actual image coordinates, never the independent
// hip-relative "world" guesses supplied by a monocular pose estimator.
import assert from 'node:assert/strict';
import {createReadStream,readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {readCatalog} from './multiview-paths.mjs';
import {reconstruct} from './multiview-core.mjs';
export {calibrate,blendTake} from './multiview-core.mjs';
const figures=readCatalog().lessons;
export function triangulateTake(manifest){return reconstruct(manifest,figures)}

async function main(){
  const [input,output]=process.argv.slice(2);
  assert(input&&output,'Usage: node scripts/dance/mocap/multiview.mjs session.json take.json');
  const data=JSON.parse(readFileSync(input,'utf8'));
  const local=file=>resolve(dirname(input),file),used=new Set(),inputs=[];
  for(const view of data.views){
    assert([view.rows,view.video,view.landmarks].filter(Boolean).length===1,'Provide one input per camera');
    const path=view.rows?null:local(view.video||view.landmarks);
    const hash=createHash('sha256');
    if(path)for await(const chunk of createReadStream(path))hash.update(chunk);
    else hash.update(JSON.stringify(view.rows));
    const sha256=hash.digest('hex');
    assert(!used.has(sha256),'A single file cannot supply two camera views');
    used.add(sha256);
    inputs.push({camera:view.id,sha256});
    if(!path)continue;
    if(view.video){
      const {extract}=await import('./multiview-video.mjs');
      view.rows=await extract(path,view,data.phase,data.fps);
    }else view.rows=JSON.parse(readFileSync(path,'utf8'));
  }
  const take=triangulateTake(data);
  take.synthetic=data.synthetic===true;
  take.inputs=inputs;
  writeFileSync(output,JSON.stringify(take)+'\n',{flag:'wx'});
  console.log(JSON.stringify(take.report,null,2));
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))
  main().catch(e=>{console.error(e.message);process.exitCode=1});
