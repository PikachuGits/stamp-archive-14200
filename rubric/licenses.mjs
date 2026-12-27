import {readFile,readdir,stat} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const base=fileURLToPath(new URL('../',import.meta.url));
const read=path=>readFile(resolve(base,path));
const json=async file=>JSON.parse(await read(file));
const hash=async path=>createHash('sha256').update(await read(path)).digest('hex');
export async function licenses(){
  const lock=await json('reference/package-lock.json');
  const direct=(await json('reference/package.json')).devDependencies;
  assert.deepEqual(lock.packages[''].devDependencies,direct);
  const packages=[];
  for(const [key,entry] of Object.entries(lock.packages)){
    if(!key)continue;
    const name=key.split('/').at(-1),folder='reference/'+key;
    const item=await json(folder+'/package.json');
    assert.equal(item.version,entry.version);
    assert.equal(item.license,entry.license);
    if(name in direct)assert.equal(direct[name],item.version);
    assert.ok(entry.resolved.startsWith('https://registry.npmjs.org/')&&entry.integrity.startsWith('sha512-'));
    for(const child of Object.keys(item.dependencies||{}))assert.ok(lock.packages['node_modules/'+child]);
    const files=(await readdir(resolve(base,folder),{recursive:true})).filter(n=>/^(LICENSE|NOTICE|ThirdPartyNotices\.txt)$|\.LICENSE$/.test(n)).sort();
    assert.ok(files.includes('LICENSE'));
    for(const f of files)assert.deepEqual(await read('rubric/licenses/'+name+'/'+f),await read(folder+'/'+f));
    packages.push({name,version:item.version,license:item.license,direct:name in direct,files,source:entry.resolved});
  }
  assert.equal(packages.length,3);
  const fonts={};
  for(const name of ['DM-OFL.txt','Noto-OFL.txt']){
    const text=(await read('inputs/fonts/'+name)).toString();
    assert.ok(/SIL OPEN FONT LICENSE Version 1.1/i.test(text)&&/DISCLAIMER/.test(text));
    fonts[name]=await hash('inputs/fonts/'+name);
  }
  for(const name of ['dm-serif-display-latin-400-normal.woff2','posta-sans.woff2']){
    assert.equal((await read('inputs/fonts/'+name)).toString('ascii',0,4),'wOF2');
    fonts[name]=await hash('inputs/fonts/'+name);
  }
  return {packages,fonts};
}
export async function verifyArchive(){
  const manifest=await json('rubric/archive.json');
  const dir='rubric/evidence/';
  const result=await json(dir+'result.json');
  assert.ok(result.checks.length>0&&!result.failure);
  for(const c of result.checks){
    assert.equal(c.result,'是');assert.ok(manifest[c.screenshot]&&manifest[c.log]);
    if(c.actual?.heat)assert.ok(manifest[c.actual.heat]);
  }
  for(const name of ['result.json','licenses.json','fault.log','stale-control.log','fault-gap.log','case-1.json','case-2.json','case-3.json'])assert.ok(manifest[name]);
  for(const [name,digest] of Object.entries(manifest)){
    assert.ok((await stat(resolve(base,dir,name))).size>0);
    assert.equal(await hash(dir+name),digest,'Failed archived evidence '+name);
  }
  return Object.keys(manifest).length;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  console.log(JSON.stringify(await licenses(),null,2));
  console.log('Archive OK, files='+await verifyArchive());
}
