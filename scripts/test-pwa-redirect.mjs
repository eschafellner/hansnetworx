/* Optional Playwright check: the installed PWA must start on servers that redirect
 * index.html to ./ or the reverse ("Response served by service worker has redirections").
 * SERVICE_WORKER may point to another worker file to compare versions. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const localModule='/home/edgar/.local/lib/node_modules/little-coder/node_modules/playwright/index.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||(fs.existsSync(localModule)?pathToFileURL(localModule).href:'playwright'));
const localChrome='/home/edgar/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const worker=fs.readFileSync(process.env.SERVICE_WORKER||path.join(root,'service-worker.js'),'utf8');
// The former install step: addAll() stores redirected responses unchanged.
const legacy=`const NAME='hans-networx-features-v4';
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(['./','./index.html'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.mode==='navigate')e.respondWith(caches.open(NAME).then(c=>c.match(e.request,{ignoreSearch:true})));});`;
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png'};
const redirects={'index.html -> ./':['/spiel/index.html','/spiel/'],'./ -> index.html':['/spiel/','/spiel/index.html']};
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||(fs.existsSync(localChrome)?localChrome:undefined),args:['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server']});
let failed=0;
async function scenario(label,[from,to],first,run) {
  const state={worker:first,served:null};
  const server=http.createServer((req,res)=>{
    const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(name===from){res.writeHead(301,{Location:to,'Cache-Control':'no-cache'});res.end();return;}
    const relative=name==='/spiel/'?'index.html':name.replace(/^\/spiel\//,''),file=path.resolve(root,relative);
    if(!name.startsWith('/spiel/')||!file.startsWith(root+path.sep)){res.writeHead(404);res.end();return;}
    const send=data=>{res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(data);};
    if(relative==='service-worker.js'){send(state.worker);state.served?.();return;}
    fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);res.end();}else send(data);});
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const context=await browser.newContext(),page=await context.newPage(),base='http://127.0.0.1:'+server.address().port;
  const open=async name=>{await page.goto(base+name,{waitUntil:'load'});await page.waitForFunction(()=>window.HN?.Game?.state==='title',null,{timeout:10000});};
  try{
    await open('/spiel/');await page.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:10000});
    await run({context,page,open,state,from});console.log('OK    '+label);
  }catch(error){failed++;console.log('FEHLER '+label+': '+error.message.split('\n')[0]);}
  finally{await context.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
}
try{
  const jobs=[];
  for(const [name,rule] of Object.entries(redirects)){
    jobs.push(scenario(name+': starts online and offline from both addresses',rule,worker,async({context,page,open})=>{
      for(const offline of [false,true]){await context.setOffline(offline);await open('/spiel/index.html');await open('/spiel/');await open('/spiel/?start=1');}
      const bad=await page.evaluate(async()=>{const out=[];for(const key of await caches.keys()){const c=await caches.open(key);for(const r of await c.keys())if((await c.match(r)).redirected)out.push(r.url);}return out;});
      assert.deepEqual(bad,[],'no redirected response in the cache');
    }));
    jobs.push(scenario(name+': an already broken installation recovers',rule,legacy,async({open,state,from})=>{
      await assert.rejects(open(from),/ERR_FAILED/,'the former worker reproduces the failure');
      // One more failing start must be enough to make the browser look for the update.
      // Browsers delay that lookup, so wait for the request instead of restarting quickly.
      let timer;
      const fetched=new Promise((resolve,reject)=>{state.served=resolve;timer=setTimeout(()=>reject(new Error('browser never requested the updated worker')),30000);});
      state.worker=worker;
      await Promise.all([fetched,assert.rejects(open(from),/ERR_FAILED/)]).finally(()=>clearTimeout(timer));
      const end=Date.now()+15000;
      for(;;){try{await open(from);break;}catch(error){if(Date.now()>end)throw new Error('still broken after the update: '+error.message);await new Promise(r=>setTimeout(r,250));}}
    }));
  }
  await Promise.all(jobs);
}finally{await browser.close();}
console.log(failed?failed+' redirect check(s) failed.':'4/4 PWA redirect checks passed.');
process.exitCode=failed?1:0;
