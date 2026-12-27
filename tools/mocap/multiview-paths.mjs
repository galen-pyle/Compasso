import {readFileSync,existsSync} from 'node:fs';

// In Compasso the tools live under tools/mocap. The shared source project
// places them in scripts/dance/mocap, one level farther down the tree.
export const assets=existsSync(new URL('../../public/motion-catalog.js',import.meta.url))
  ?new URL('../../public/',import.meta.url):new URL('../../../public/dance/',import.meta.url);
export const catalogFile=new URL('motion-catalog.js',assets);
export function readCatalog(path=catalogFile){
  const source=readFileSync(path,'utf8');
  const body=source.match(/^(?:\/\/[^\n]*\n)*globalThis\.CompassoLibrary=(\{[\s\S]*\});\s*$/);
  if(!body)throw Error('Expected generated Compasso motion catalog');
  return JSON.parse(body[1]);
}
