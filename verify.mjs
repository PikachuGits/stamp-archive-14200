// Whole-package check, runnable before npm install.
import {createHash} from 'node:crypto';
import {readFile,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('.',import.meta.url));
const text=p=>readFile(join(root,p),'utf8');
const manifest=JSON.parse(await text('FILES.json'));
const sources=await text('SOURCES.md');
for(const [path,hash] of Object.entries(manifest)){
  const data=await readFile(join(root,path));
  assert.ok(sources.includes('`'+path+'`'),'Missing source entry '+path);
  assert.equal(createHash('sha256').update(data).digest('hex'),hash,'Changed '+path);
}
const dirs=(await readdir(root,{withFileTypes:true})).filter(f=>f.isDirectory()).map(f=>f.name);
for(const folder of ['brief','inputs','reference','rubric'])assert.ok(dirs.includes(folder));
const data=JSON.parse(await text('inputs/catalog.json'));
assert.equal(new Set(data.map(r=>r.id)).size,12);
for(const r of data)assert.ok(manifest['inputs/art/'+r.id+'.svg']);
for(const key of ['desk','wide','pocket']){
  for(const ext of ['.svg','.png','-dimensions.svg'])assert.ok(manifest['inputs/design/'+key+ext]);
  const svg=await text('inputs/design/'+key+'.svg');
  for(const layer of ['letterhead','gallery-heading','categories','width-controls','card-001'])assert.ok(svg.includes('id="'+layer+'"'));
}
for(const file of ['index.html','style.css','app.js'])assert.doesNotMatch(await text('reference/src/'+file),/design\/|\.png|https?:\/\//);
const record=JSON.parse(await text('rubric/evidence/result.json'));
assert.ok(!record.failure&&record.checks.length>0&&record.checks.every(c=>c.result==='是'&&manifest['rubric/evidence/'+c.screenshot]));
console.log('Files OK '+Object.keys(manifest).length+' SHA-256 | 4 sections | 12 stamps | 3 boards | evidence '+record.checks.length);
if(!process.argv.includes('--files')){
  if(!process.versions.node.startsWith('22.'))throw Error('Use Node.js 22.x');
  const run=(cmd,args)=>{
    console.log('> '+cmd+' '+args.join(' '));
    const result=spawnSync(cmd,args,{cwd:join(root,'reference'),stdio:'inherit',shell:process.platform==='win32'});
    if(result.error)throw result.error;
    if(result.status!==0)process.exit(result.status||1);
  };
  run('npm',['ci','--no-audit','--no-fund']);
  run('npx',['playwright','install','chromium']);
  run('npm',['run','build']);
  run('npm',['test']);
  run('npm',['run','licenses']);
}
