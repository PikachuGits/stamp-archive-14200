import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {dir,page,assets} from './build.mjs';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain'};
export async function serve(base=join(dir,'dist'),port=0,dev=false) {
  const server=createServer(async(req,res)=>{
    try{
      const path=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html';
      const first=path.split('/')[0];
      if(!/^[a-zA-Z0-9._-]+(\/[a-zA-Z0-9._-]+)?$/.test(path)||![...page,...assets].includes(first)) throw Error();
      const folder=dev?join(dir,page.includes(first)?'src':'../inputs'):base;
      const data=await readFile(join(folder,path));
      res.writeHead(200,{'content-type':types[extname(path)],'cache-control':'no-store'});
      res.end(data);
    }catch{res.writeHead(404);res.end('Not found')}
  });
  await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok));
  return {url:'http://127.0.0.1:'+server.address().port+'/',close:()=>new Promise(done=>server.close(done))};
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const {url}=await serve(undefined,Number(process.env.PORT??4173),process.argv.includes('--dev'));
  console.log(url);
}
