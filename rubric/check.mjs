import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {cp,readFile,writeFile,mkdir,rm,mkdtemp,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual as same} from 'node:util';
import {root,launch,options,PNG} from './bench.mjs';
import {anchors,compare,oracle,readJSON,strips} from './visual.mjs';
import {build} from '../reference/build.mjs';
import {serve} from '../reference/server.mjs';
import {licenses,verifyArchive} from './licenses.mjs';

const mode=process.argv[2]||'--all';
if(!['--all','--replay','--fault','--stale-control','--fault-gap'].includes(mode))throw Error('Unknown test mode');
const out=resolve(root,'reference/.review',mode.slice(2));
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
const report={mode,environment:{node:process.version,...options},checks:[]};
const log=[],drawn=new Map(),netErrors=[];
const save=(name,data)=>writeFile(join(out,name),data);
const json=(name,value)=>save(name,JSON.stringify(value,null,2)+'\n');
const say=line=>{console.log(line);log.push(line)};
function check(id,action,expected,actual,shot,ok=same(expected,actual)){
  report.checks.push({id,action,expected,actual,result:ok?'是':'否',screenshot:shot,log:'run.log'});
  say(`${ok?'PASS':'FAIL'} ${id} ${action} [${shot}]`);
  if(!ok)throw Error(`first difference ${id} expected=${JSON.stringify(expected)} actual=${JSON.stringify(actual)}`);
}
async function storeScreen(name,buffer) {
  const hash=createHash('sha256').update(buffer).digest('hex');
  if(drawn.has(hash))return drawn.get(hash);
  const file=name+'.png';
  await save(file,buffer);
  drawn.set(hash,file);
  return file;
}
async function shot(page,name,opts={},detail=null){
  await page.mouse.move(1,1);
  await page.evaluate(async()=>{
    await document.fonts.ready;
    await Promise.all([...document.images].map(i=>i.decode()));
  });
  const png=await page.screenshot({animations:'disabled',...opts});
  return {png,file:await storeScreen(name,detail?await page.screenshot({animations:'disabled',...detail}):png)};
}
const snap=async(p,n,opts)=>(await shot(p,n,opts)).file;
const crop=(x,y,width,height)=>({clip:{x,y,width,height}});
const browser=await launch();
report.environment.chromium=browser.version();
const deadline=setTimeout(()=>{console.error('TIMEOUT 150s');process.exit(124)},150000);
async function pageFor(url,mobile=false){
  const page=await browser.newPage({...options,viewport:mobile?{width:390,height:844}:{width:1280,height:900}});
  page.setDefaultTimeout(7500);
  page.on('pageerror',err=>netErrors.push(err.message));
  page.on('response',r=>{if(!r.ok())netErrors.push(new URL(r.url()).pathname+' '+r.status())});
  await page.route('**/*',route=>{
    if(!route.request().url().startsWith(url)){netErrors.push('External request');return route.abort()}
    return route.continue();
  });
  await page.goto(url);
  await page.waitForSelector('[data-ready="true"]');
  await page.evaluate(()=>document.fonts.ready);
  return page;
}
async function inspect(page){
  return page.evaluate(()=>{
    const q=s=>document.querySelector(s),box=e=>e.getBoundingClientRect();
    const all=[...document.querySelectorAll('.card')],r=all.map(box),first=r.filter(b=>b.top===r[0].top);
    return {
      raw: Number(q('#reading').dataset.raw),text:q('#reading').value,input:q('#width').value,
      gallery:box(q('#gallery')).width,rail:box(q('#categories')).width,
      widths:first.map(b=>b.width),gaps:first.slice(1).map((b,i)=>b.left-first[i].right),
      ids:all.map(e=>e.dataset.id),selected:q('.tag')?.textContent||null,active:q('#categories [aria-pressed=true]').dataset.index,
      sort:q('select').value,error:q('#error').innerText,invalid:q('#width').getAttribute('aria-invalid'),
      compact:q('#compact').textContent,highlight:q('.open[aria-pressed=true]')?.closest('article').dataset.id||null
    };
  });
}
function verifyStep(id,entry,obs,screen,mobile=false) {
  const {x,raw}=entry;
  check(id+' raw','先读 #reading[data-raw]',raw,obs.raw,screen.file,Number.isFinite(obs.raw)&&Math.abs(obs.raw-raw)<oracle.limits.rawExclusive);
  check(id+' #width','核对输入框的当前值',String(x),obs.input,screen.file);
  check(id+' #reading','核对显示值',entry.text??String(raw),obs.text,screen.file);
  const expected=mobile?[358,358,[173,173],[12]]:[x,184,Array(4).fill(raw),[16,16,16]];
  const actual=[obs.gallery,obs.rail,obs.widths,obs.gaps];
  const near=(e,a)=>Array.isArray(e)?Array.isArray(a)&&e.length===a.length&&e.every((v,i)=>near(v,a[i])):Math.abs(e-a)<=1/32;
  check(id+' layout','实测净宽、分类区、各列和间距',expected,actual,screen.file,near(expected,actual));
  const px=strips(screen.png,mobile);
  const widths=mobile?[173,173]:entry.columns||Array(4).fill(raw),gap=mobile?12:16;
  const left=mobile?16:(1280-x+224)/2;
  const goal=widths.map((w,i)=>({left:left+i*(w+gap),width:w}));
  check(id+' scan','扫描截图首行卡片左右边缘',goal,px,screen.file,
    px.length===goal.length&&px.every((p,i)=>Math.abs(p.left-goal[i].left)<=1&&Math.abs(p.width-widths[i])<=1));
}
async function visual(page,name,screen){
  const geometry=await anchors(page,name);
  check('V1 '+name,'逐个锚点与控件防重叠检查',{spec:'inputs/design/measurements.json#'+name,max:1,overflow:[],collisions:[]},geometry,screen.file,geometry.pass);
  const {metrics,heat}=await compare(browser,name,screen.png);
  await save(name+'-heat.png',heat);
  check('V2 '+name,'逐像素比较并单列字形边缘',oracle.limits,{...metrics,heat:name+'-heat.png'},screen.file,metrics.pass);
  say(`${name} anchors=${Object.keys(geometry.rects).length} max=${geometry.max} solid=${metrics.solid.failed}/${metrics.solid.size} MAE=${metrics.mae.toFixed(6)} AA=${metrics.textEdges.count}`);
}

async function replay(){
  const config=await readJSON('inputs/case.json');
  const copies=[...oracle.replay,{action:'删除 x'},{action:'非法 x 类型',x:'880'}];
  for(const [i,entry] of copies.entries()){
    const step=i+1,id='step='+step;
    const temp=await mkdtemp(join(tmpdir(),'posta-'));
    let host,p;
    try {
      const input=join(temp,'inputs'),site=join(temp,'site');
      await mkdir(input);
      for(const k of ['art','fonts','catalog.json'])await cp(resolve(root,'inputs',k),join(input,k),{recursive:true});
      const data={...config,x:entry.x};
      const copy='case-'+step+'.json';
      await json(copy,data);
      await cp(join(out,copy),join(input,'case.json'));
      await build(site,input);
      host=await serve(site);
      p=await pageFor(host.url);
      if(step===2){
        // Only the external verifier mutates the live controls in a negative run.
        if(mode==='--fault')await p.locator('#reading').evaluate(e=>{e.dataset.raw='208';e.value='208'});
        if(mode==='--stale-control')await p.locator('#width').evaluate(e=>{e.value='880'});
        if(mode==='--fault-gap')await p.addStyleTag({content:'#gallery{column-gap:20px}'});
      }
      const obs=await inspect(p),screen=await shot(p,step===1?'desk':'replay-'+step,i>=3?crop(75,422,205,297):{},step===2&&mode!=='--fault-gap'?crop(26,420,458,259):null);
      say(`${id} ${copy} ${entry.action} x=${String(entry.x)} raw=${obs.raw} columns=${obs.widths.join(',')} gaps=${obs.gaps.join(',')}`);
      if(i<3)verifyStep(id,entry,obs,screen);
      else check('F5 '+id,'损坏输入副本使用安全初值并告警',[880,208,'true',true],
        [obs.gallery,obs.raw,obs.invalid,/字段 x/.test(obs.error)],screen.file);
    }finally{await p?.close();await host?.close();await rm(temp,{recursive:true,force:true})}
  }
}
const apply=async(p,value,enter=false)=>{
  await p.fill('#width',String(value));
  if(enter)await p.press('#width','Enter');
  else await p.click('#apply');
};
async function flow(url,mobile){
  const key=mobile?'pocket':'desk',p=await pageFor(url,mobile);
  try{
    const initial=await shot(p,key),first=await inspect(p);
    verifyStep(key+' open',oracle.replay[0],first,initial,mobile);
    await visual(p,key,initial);
    if(mobile)check('V3','核对手机实际卡宽文字','宽屏预设 · 当前双列，每卡 173 px',first.compact,initial.file);
    const images=await p.locator('.mat .print').evaluateAll(els=>els.map(el=>[el.getAttribute('src'),el.naturalWidth,el.naturalHeight]));
    check('F1 '+key,'12 枚图稿均来自单独矢量文件',oracle.themes[0].map(id=>['art/'+id+'.svg',160,200]),images,initial.file);
    await apply(p,976);
    const wide=await shot(p,mobile?'pocket-wide':'wide');
    verifyStep(key+' apply',oracle.replay[1],await inspect(p),wide,mobile);
    if(!mobile)await visual(p,'wide',wide);
    await p.locator('.open').nth(1).click();
    const dialog=await snap(p,key+'-detail');
    const title=()=>p.innerText('#detail-name');
    check('F2 '+key,'点击列车票查看年、面值和档号',['穿越雪岭','No. 002','1958','35 P','交通探索'],[await title(),...await p.locator('dd').allTextContents()],dialog);
    await p.keyboard.press('ArrowRight');
    const next=await title();
    await p.click('#previous');
    check('F2 '+key,'键盘向右翻页并点击上一枚',['南国香橙','穿越雪岭'],[next,await title()],dialog);
    await p.keyboard.press('Escape');
    await p.waitForSelector('.tag');
    const selected=await inspect(p);
    check('F2 '+key,'关闭弹窗后检查选中提示',['002','已选中'],[selected.highlight,selected.selected],await snap(p,key+'-selected',mobile?crop(198,290,179,263):crop(506,167,244,310)));
    for(let i=1;i<=2;i++){
      await p.click('#reset');
      const screen=await shot(p,key+'-reset-'+i,{},i===2?(mobile?crop(0,65,390,237):crop(70,135,225,541)):null),obs=await inspect(p);
      verifyStep(key+' reset '+i,oracle.replay[2],obs,screen,mobile);
      check('F3 '+key+' '+i,'连续重置，控件和画面均回到首次打开',first,obs,screen.file);
      const before=PNG.sync.read(initial.png).data,after=PNG.sync.read(screen.png).data;
      let over=0;
      for(let j=0;j<after.length;j+=4){
        if([0,1,2].some(c=>Math.abs(before[j+c]-after[j+c])>2))over++;
      }
      const ratio=over/(before.length/4);
      check('F3 '+key+' pixels '+i,'重置与首屏逐像素比较，含圆角边缘',{ratioBelow:0.001},{over,ratio},screen.file,ratio<0.001);
    }
    await apply(p,976,true);
    const badValues=mobile?['','abc','977']:oracle.invalid;
    for(const bad of badValues){
      await apply(p,bad);
      const obs=await inspect(p);
      const clip=mobile?crop(0,172,390,164):crop(30,420,204,325);
      const evidence=await snap(p,key+'-error-'+badValues.indexOf(bad),clip);
      check('F4 '+key+' '+JSON.stringify(bad),'报错指向 x，保留上次有效视图和错误输入',
        [bad,'true',true,232,'232',mobile?358:976,mobile?[173,173]:[232,232,232,232]],
        [obs.input,obs.invalid,/字段 x/.test(obs.error)&&await p.isVisible('#error'),obs.raw,obs.text,obs.gallery,obs.widths],evidence);
    }
    await p.click('#reset');
    for(const index of [1,2,3,4,0]){
      await p.click('[data-index="'+index+'"]');
      const obs=await inspect(p),goal=oracle.themes[index];
      check('F6 '+key+' '+index,'逐个点击主题，核对入选档号和计数',[String(index),goal,'共 '+goal.length+' 枚'],
        [obs.active,obs.ids,await p.innerText('#total')],await snap(p,key+'-theme-'+index,mobile?crop(0,66,390,358):crop(85,95,1107,174)));
    }
    for(const [sort,ids] of [['asc',oracle.years],['desc',[...oracle.years].reverse()]]){
      await p.selectOption('select',sort);
      const obs=await inspect(p);
      check('F7 '+key+' '+sort,'按年份重新排序',[sort,ids],[obs.sort,obs.ids],await snap(p,key+'-'+sort,mobile?crop(16,65,358,112):crop(310,96,884,105)));
    }
    await p.click('#reset');
    await p.locator('.love').first().click();
    await p.click('#favorites');
    const fav=await inspect(p);
    check('F8 '+key,'收藏后筛出唯一档号',['1',['001'],'true'],[await p.innerText('#favorites b'),fav.ids,await p.getAttribute('.love','aria-pressed')],await snap(p,key+'-saved'));
    await p.click('.open');await p.click('#save');
    await p.waitForSelector('.empty');
    check('F8 '+key,'详情取消收藏后空态',['0',0,'暂无收藏'],[await p.innerText('#favorites b'),await p.locator('.card').count(),await p.innerText('.empty h2')],await snap(p,key+'-empty'));
    await p.click('.empty button');
    await p.click('#help');
    check('F9 '+key,'空态返回主墙并打开指南',[12,true],[await p.locator('.card').count(),await p.isVisible('#guide')],await snap(p,key+'-guide',mobile?crop(14,121,362,604):crop(401,175,478,550)));
    await p.click('#guide .close');
    await p.click('[data-index="1"]');
    await p.selectOption('select','desc');
    await p.locator('.open').first().click();
    await p.click('#viewer .close');
    await p.waitForSelector('.tag');
    await apply(p,976);
    const filtered=await inspect(p);
    const area=mobile?crop(0,65,390,336):crop(28,105,1170,117);
    check('F11 '+key,'筛选后改宽，保留年份顺序与选中档号',
      [['010','006','001'],'010',232],[filtered.ids,filtered.highlight,filtered.raw],await snap(p,key+'-keep',area));
    await p.click('#reset');
    check('F11 '+key+' reset','清空筛选、排序、临时选中并还原输入',first,await inspect(p),await snap(p,key+'-restored',area));
    if(!mobile){
      for(const entry of oracle.extra){
        await apply(p,entry.x,true);
        const screen=await shot(p,'decimal-'+entry.x,crop(0,0,1280,193));
        const control=await snap(p,'control-'+entry.x,crop(24,436,360,220));
        check('Q2 control '+entry.x,'确认输入后错误提示清除',false,await p.isVisible('#error'),control);
        verifyStep('Q2 '+entry.x,entry,await inspect(p),screen);
      }
      await p.evaluate(()=>{
        const input=document.querySelector('#width'),form=document.querySelector('form');
        for(const v of [756,880,976,739.75]){input.value=v;form.requestSubmit()}
        document.querySelector('#reset').click();
      });
      await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
      check('F10','连续提交后立即重置，两帧后无过期结果',first,await inspect(p),await snap(p,'burst',crop(0,0,1280,193)));
    }else{
      await apply(p,912.345);
      for(const viewport of [320,360,390,600,760,768,1024,1280]){
        await p.setViewportSize({width:viewport,height:844});
        const obs=await inspect(p);
        const fit=await p.evaluate(()=>{
          const rect=s=>document.querySelector(s).getBoundingClientRect();
          return document.documentElement.scrollWidth<=innerWidth&&rect('h1').right<=rect('#total').left&&
            rect('#total').right<=rect('#sort').left&&(rect('#reading').right<=rect('#reset').left||rect('#reading').bottom<=rect('#reset').top);
        });
        const count=viewport<=760?2:viewport<=1040?3:4;
        check('V4 '+viewport,'改宽后跨断点，读数、实际列数和控件位置',[216.08625,count,true],[obs.raw,obs.widths.length,fit],
          await snap(p,'size-'+viewport,crop(0,0,viewport,viewport<=760?296:164)));
      }
    }
  }finally{await p.close()}
}

async function negatives(){
  for(const [flag,field] of [['fault','raw'],['stale-control','#width'],['fault-gap','layout']]){
    const child=spawnSync(process.execPath,[fileURLToPath(import.meta.url),'--'+flag],{timeout:35000,encoding:'utf8'});
    const source=resolve(out,'..',flag);
    const report=JSON.parse(await readFile(join(source,'result.json'),'utf8'));
    const last=report.checks.at(-1);
    const screen=await storeScreen('negative-'+flag,await readFile(join(source,last.screenshot)));
    await save(flag+'.log',child.stdout+child.stderr);
    const goal=['step=2 '+field,1,'否'];
    const actual=[last.id,child.status,last.result];
    if(flag==='fault'){goal.push(232,208);actual.push(last.expected,last.actual)}
    check('Q3 '+flag,'子进程首差、退出码及注错证据',goal,actual,screen);
    say(flag+' exit='+child.status+' '+report.failure);
  }
}

try{
  if(browser.version()!=='160.0.8195.19')throw Error('Use Playwright 1.66.0 Chromium headless shell');
  say('Chromium '+browser.version()+' Node '+process.version+' DPR 1');
  await replay();
  if(mode==='--all'){
    const host=await serve();
    try{await flow(host.url,false);await flow(host.url,true)}finally{await host.close()}
    await negatives();
    const license=await licenses();
    await json('licenses.json',license);
    say('licenses '+license.packages.map(k=>k.name+'@'+k.version).join(' '));
    await verifyArchive();
  }
  if(netErrors.length)throw Error('Runtime or network errors '+netErrors.join(','));
  for(const check of report.checks){
    if(!check.screenshot || !(await stat(join(out,check.screenshot))).size)throw Error('Missing evidence '+check.id);
    if(check.actual?.heat)await stat(join(out,check.actual.heat));
  }
  if(!report.checks.length||report.checks.some(c=>c.result!=='是'))throw Error('Failed or missing checks');
  say('PASS total='+report.checks.length+' images='+drawn.size+' runtimeErrors=0');
}catch(err){
  report.failure=err.message.replaceAll(root,'./');
  say('FAIL '+report.failure);
  process.exitCode=1;
}finally{
  clearTimeout(deadline);
  await browser.close();
  await json('result.json',report);
  await save('run.log',log.join('\n')+'\n');
}
