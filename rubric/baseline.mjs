import {launch,boards,root,options} from './bench.mjs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {mkdir,writeFile} from 'node:fs/promises';
const dest=process.argv[2]||resolve(root,'reference/.review/boards');
await mkdir(dest,{recursive:true});
const browser=await launch();
try{
  for(const [key,width,height] of boards){
    const page=await browser.newPage({...options,viewport:{width,height}});
    await page.goto(pathToFileURL(resolve(root,'inputs/design',key+'.svg')).href);
    await page.evaluate(async()=>{await document.fonts.ready});
    if(!await page.evaluate(()=>Array.from(document.fonts).every(f=>f.status==='loaded')))throw Error('Font load failed');
    await page.screenshot({path:resolve(dest,key+'.png')});
    console.log(key,width,height,browser.version());
    await page.close();
  }
}finally{await browser.close()}
