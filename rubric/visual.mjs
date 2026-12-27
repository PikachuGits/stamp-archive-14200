import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {PNG,options,root} from './bench.mjs';

export const readJSON = async path => JSON.parse(await readFile(resolve(root,path),'utf8'));
export const spec = await readJSON('inputs/design/measurements.json');
export const oracle = await readJSON('rubric/expected.json');
const {limits} = oracle;
const colors = hex => hex.substring(1).match(/../g).map(c=>parseInt(c,16));
const diff = (a,b) => Math.max(...a.map((v,i)=>Math.abs(v-b[i])));
const mean = (sum,n) => Number((sum/n).toFixed(6));
const pixel = (data,i) => [data[i],data[i+1],data[i+2]];

// Render just the SVG text to transparent black. Partial alpha marks glyph edges.
async function glyphEdges(browser,key,width,height) {
  const page=await browser.newPage({...options,viewport:{width,height}});
  try{
    await page.goto(pathToFileURL(resolve(root,'inputs/design',key+'.svg')).href);
    await page.evaluate(async()=>{
      await document.fonts.ready;
      document.querySelectorAll('image,rect,path').forEach(el=>el.remove());
      document.querySelectorAll('text').forEach(el=>el.setAttribute('fill','black'));
    });
    return PNG.sync.read(await page.screenshot({omitBackground:true})).data;
  }finally{await page.close()}
}

export async function anchors(page,key) {
  const expected=spec[key].anchors;
  const {rects,overflow,collisions}=await page.evaluate(keys=>{
    const box=s=>{
      const el=document.querySelector(s);
      if(!el)throw Error('Missing '+s);
      const {x,y,width,height}=el.getBoundingClientRect();
      return [x,y,width,height];
    };
    const collisions=[];
    for(const [a,b] of [['h1','#total'],['#total','#sort'],['.measure label','#reading'],['#reading','#reset'],['.field','#apply']]){
      const [x,y,w,h]=box(a),[u,v,p,q]=box(b);
      if(x+w>u && u+p>x && y+h>v && v+q>y)collisions.push([a,b]);
    }
    const overflow=['html','form','#summary','#categories','#gallery','#sort span'].filter(s=>{
      const e=document.querySelector(s);
      return e.scrollWidth>e.clientWidth+1 || (s!=='html' && e.scrollHeight>e.clientHeight+1) ||
        e.getBoundingClientRect().right>innerWidth+1;
    });
    return {rects:Object.fromEntries(keys.map(k=>[k,box(k)])),overflow,collisions};
  },Object.keys(expected));
  const deviations=Object.entries(expected).map(([k,rect])=>[k,diff(rects[k],rect)]);
  const max=Math.max(...deviations.map(v=>v[1]));
  return {max,overflow,collisions,rects,pass:max<=limits.anchorInclusive && !overflow.length && !collisions.length};
}

export async function compare(browser,key,actual) {
  const expected=PNG.sync.read(await readFile(resolve(root,'inputs/design',key+'.png')));
  const page=PNG.sync.read(actual);
  const [width,height]=spec[key].size;
  for(const pic of [expected,page])if(pic.width!==width||pic.height!==height)throw Error('Wrong image dimensions');
  const heat=new PNG({width,height}),edge=await glyphEdges(browser,key,width,height);
  const a=expected.data,b=page.data;
  const regions=spec[key].solid.map(([name,x,y,w,h,hex])=>{
    let failed=0,max=0;
    const color=colors(hex);
    for(let v=y;v<y+h;v++)for(let u=x;u<x+w;u++){
      const i=(v*width+u)*4;
      if(diff(pixel(a,i),color)>0)throw Error('Non-solid source '+key+' '+name+' at '+u+','+v);
      const d=diff(pixel(b,i),color);max=Math.max(max,d);
      if(d>limits.solidChannelInclusive)failed++;
    }
    return {name,pixels:w*h,failed,max};
  });
  const size=regions.reduce((s,r)=>s+r.pixels,0), failed=regions.reduce((s,r)=>s+r.failed,0);
  let sum=0,high=0,countAA=0,sumAA=0,badAA=0,changed=0;
  for(let i=0;i<a.length;i+=4){
    const dr=Math.abs(a[i]-b[i]),dg=Math.abs(a[i+1]-b[i+1]),db=Math.abs(a[i+2]-b[i+2]);
    const d=Math.max(dr,dg,db),total=dr+dg+db;
    const aa=edge[i+3]>0&&edge[i+3]<255;
    if(aa){countAA++;sumAA+=total;if(d>2)badAA++}
    sum+=total;if(d>32)high++;if(d>0)changed++;
    heat.data[i]=aa?8:Math.min(255,8+d*4);
    heat.data[i+1]=Math.min(255,20+d*(aa?3:.6));
    heat.data[i+2]=aa?Math.min(255,35+d*4):35;
    heat.data[i+3]=255;
  }
  // Independently bound the reproduction error over each fully visible stamp.
  const stampMae=[];
  for(const [selector,[x,y,w]] of Object.entries(spec[key].anchors)){
    if(!selector.startsWith('.card'))continue;
    const h=width===390?188:224;
    if(y+h>height)continue;
    let subtotal=0;
    for(let v=y;v<y+h;v++)for(let u=x;u<x+w;u++){
      const i=(v*width+u)*4;
      subtotal+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
    }
    stampMae.push(subtotal/(3*w*h));
  }
  const ratio=failed/size,mae=sum/(width*height*3),bad32=high/(width*height);
  const pass=ratio<limits.solidRatioExclusive && regions.every(r=>r.failed/r.pixels<limits.solidRatioExclusive) &&
    countAA>0 && mae<=limits.maeInclusive && bad32<=limits.bad32Inclusive && stampMae.every(n=>n<=limits.stampMaeInclusive);
  return {metrics:{pass,regions,solid:{size,failed,ratio},mae,bad32,changed,stampMae,
    textEdges:{count:countAA,over2:badAA,mae:mean(sumAA,countAA*3)}},heat:PNG.sync.write(heat,{colorType:2})};
}

// Scan rendered pixels at a known blank strip on the mount, independently of CSS and DOM.
export function strips(png,mobile=false){
  const pic=PNG.sync.read(png),y=mobile?305:181;
  const color=colors('#eeece6'),runs=[];
  let from=-1;
  for(let x=0;x<=pic.width;x++){
    const match=x<pic.width && diff(pixel(pic.data,(pic.width*y+x)*4),color)<=2;
    if(match&&from<0)from=x;
    if(!match&&from>=0){
      if(x-from>60)runs.push({left:from-1,width:x-from+2});
      from=-1;
    }
  }
  return runs;
}
