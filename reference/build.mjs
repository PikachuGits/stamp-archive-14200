import {cp,mkdir,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join,resolve} from 'node:path';
export const dir=fileURLToPath(new URL('.',import.meta.url));
export const assets=['case.json','catalog.json','art','fonts'];
export const page=['index.html','style.css','app.js'];
export async function build(dest=join(dir,'dist'),input=join(dir,'../inputs')) {
  await rm(dest,{recursive:true,force:true});
  await mkdir(dest,{recursive:true});
  for(const name of page) await cp(join(dir,'src',name),join(dest,name));
  for(const name of assets) await cp(join(input,name),join(dest,name),{recursive:true});
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  await build();
  console.log('Built dist/ from src/ and local assets');
}
