import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {launch,url,root,out,report,watch,sleep} from './browser.mjs';
const browser=await launch(),log=[],checks={};
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{
  const match=new URL(req.url,'http://localhost').pathname.match(/^\/verein\/([ab])\/(.*)$/);
  if(!match||match[2].includes('..'))return res.writeHead(404).end();
  const [,slot,relative]=match;
  const name=relative||'index.html';
  if(name==='kontakt.html')return res.writeHead(200,{'Content-Type':'text/html'}).end('<title>Vereinskontakt</title>Kontakt');
  try{
    let bytes=await readFile(join(root,name));
    // Model two deployments of the same package at different versions.
    if(slot==='b'&&name==='service-worker.js')bytes=String(bytes).replace("const CACHE_VERSION = 'mobile-v1'","const CACHE_VERSION = 'audit-v2'");
    res.writeHead(200,{'Content-Type':mime[extname(name)]||'application/octet-stream'}).end(bytes);
  }catch{res.writeHead(404).end();}
});
try{
  const overlap=(a,b)=>({w:Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left)),h:Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top))});
  for(const [width,height] of [[667,375],[932,430]]){
    const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true});
    const page=await context.newPage();watch(page,log,width+'×'+height);
    await page.goto(url);await page.getByRole('button',{name:'Zum Starten tippen'}).tap();
    await page.waitForFunction(()=>HN.Game.state==='playing');
    await page.evaluate(()=>{const g=HN.Game;g.startLevel(2);g.hans.x=914;g.transition=0;g.toastTime=0;g.updateCamera();});
    await page.waitForFunction(()=>HN.Game.carts.warnings.some(w=>w.lane==='Boden'));
    const bounds=await page.evaluate(()=>{
      const g=HN.Game,r=document.querySelector('#game').getBoundingClientRect(),b=document.querySelector('[data-action=jump]').getBoundingClientRect();
      const rect=(x,y,w,h)=>({left:r.x+x*g.displayScale,top:r.y+y*g.displayScale,right:r.x+(x+w)*g.displayScale,bottom:r.y+(y+h)*g.displayScale});
      return {warning:rect(g.viewWidth-84,199,84,24),jump:b.toJSON(),bossHUD:rect(g.viewWidth/2-112,69,224,19),toastScale:Math.max(1,Math.ceil(12/(7*g.displayScale))),toastY:Math.ceil(66/g.displayScale)};
    });
    await page.screenshot({path:join(out,'screenshots','warnung-'+width+'x'+height+'.png'),scale:'css'});
    const boss=await page.evaluate(()=>{
      const g=HN.Game;
      g.hans.x=11370;g.bubbles.delay=0;g.updateCamera();
      return new Promise(resolve=>{
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          const s=Math.max(1,Math.ceil(12/(7*g.displayScale))),y=Math.ceil(66/g.displayScale);
          resolve({text:g.toastText,lines:g.toastLines,toastY:y,toastBottom:y+(g.toastLines?.length||0)*9*s+8,bossHP:g.boss.hp});
        }));
      });
    });
    await page.screenshot({path:join(out,'screenshots','kassier-hud-'+width+'x'+height+'.png'),scale:'css'});
    checks[width+'×'+height]={...bounds,boss,warningJumpOverlap:overlap(bounds.warning,bounds.jump)};
    await context.close();
  }
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const local='http://127.0.0.1:'+server.address().port+'/verein/';
  const context=await browser.newContext();
  const page=await context.newPage();watch(page,log,'Vereinspfad A');
  await page.goto(local+'a/');
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  checks.hosting={titleA:await page.title(),scopeA:await page.evaluate(async()=> (await navigator.serviceWorker.ready).scope)};
  await context.setOffline(true);await page.reload();
  checks.hosting.offlineA=await page.evaluate(()=>HN.Game.state==='title');
  await context.setOffline(false);
  await page.goto(local+'a/kontakt.html');
  checks.hosting.contactTitleWithWorker=await page.title();
  checks.hosting.contactTitleViaFetch=await page.evaluate(async()=>await (await fetch('kontakt.html')).text());
  const b=await context.newPage();watch(b,log,'Vereinspfad B');
  await b.goto(local+'b/');await b.waitForFunction(()=>!!navigator.serviceWorker.controller);
  checks.hosting.cachesAfterB=await b.evaluate(()=>caches.keys());
  await context.setOffline(true);
  try{await page.goto(local+'a/');checks.hosting.aAfterBOffline=await page.title();}
  catch(e){checks.hosting.aAfterBOffline=e.message.replaceAll(local,'<LOKAL>/');}
  await context.close();
  await report('randfaelle',{browser:browser.version(),checks,log});
  console.log(JSON.stringify(checks,null,2));
}finally{await browser.close();if(server.listening)await new Promise(resolve=>server.close(resolve));}
