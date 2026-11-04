/* Focused browser checks for display-independent encounters and Wake Lock lifecycle.
 * Uses an existing Playwright installation; it is never loaded by the game. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const localModule='/home/edgar/.local/lib/node_modules/little-coder/node_modules/playwright/index.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||(fs.existsSync(localModule)?pathToFileURL(localModule).href:'playwright'));
const localChrome='/home/edgar/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||(fs.existsSync(localChrome)?localChrome:undefined),args:['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server']});
const checks=[],errors=[];
const check=(condition,label)=>{assert.ok(condition,label);checks.push(label);console.log('OK '+label);};
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
try{
  const context=await browser.newContext({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
  await context.addInitScript(()=>{
    // Hold rendering while stepping the real simulation deterministically.
    window.requestAnimationFrame=()=>1;
    window.__wake={requests:0,releases:0,active:0};
    Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async type=>{
      if(type!=='screen')throw new Error('Unexpected wake lock type');
      window.__wake.requests++;window.__wake.active++;
      const lock=new EventTarget();lock.released=false;
      lock.release=async()=>{if(lock.released)return;lock.released=true;window.__wake.releases++;window.__wake.active--;lock.dispatchEvent(new Event('release'));};
      return lock;
    }}});
  });
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(pathToFileURL(path.join(root,'index.html')).href);
  await page.waitForFunction(()=>window.HN?.Game,null,{polling:50});
  const enemies=await page.evaluate(()=>{
    function run(width){
      const g=HN.Game;HN.Input.clear();g.startLevel(0);g.viewWidth=width;
      Object.assign(g.hans,{x:2500,y:216,vx:0,vy:0,grounded:true,invulnerable:99});g.updateCamera();
      g.platforms=[{x:0,y:240,w:g.level.width,h:30,type:'ground'}];g.items=[];g.boss=null;
      const reference=g.logicCamera,positions=[reference-99,reference-101,reference+579,reference+581];
      g.enemies=positions.map((x,i)=>new HN.Enemy({x,y:216,kind:'walker',left:x,right:x},i));
      for(let i=0;i<60;i++)g.update(1/60);
      return{camera:g.camera,logicCamera:g.logicCamera,score:g.score,hearts:g.hans.hearts,enemies:g.enemies.map(e=>({x:e.x,y:e.y,timer:e.timer,gone:e.gone,cry:e.cry}))};
    }
    return[run(480),run(576)];
  });
  check(enemies[0].camera-enemies[1].camera===96,'wider camera reveals 96 additional world pixels behind Hans');
  const withoutCamera=({camera,...snapshot})=>snapshot;
  check(JSON.stringify(withoutCamera(enemies[0]))===JSON.stringify(withoutCamera(enemies[1])),'480/576 width: real enemy motion, activation, health and score are identical at the same world position');
  check(enemies[0].enemies[1].timer===1.35&&enemies[0].enemies[3].timer===2.05&&enemies[0].enemies[2].timer<.71,'enemy activation boundary remains the original world-position window');
  const carts=await page.evaluate(()=>{
    function run(width){
      const g=HN.Game;HN.Input.clear();g.startLevel(2);g.viewWidth=width;g.boss=null;g.enemies=[];g.items=[];
      Object.assign(g.hans,{x:900,y:216,vx:0,vy:0,grounded:true,invulnerable:99});g.updateCamera();
      // Exercise the automatic world-position spawn, without the optional fixed x.
      const first={...g.level.cartSpawns[0],spawnX:undefined};
      g.carts=new HN.CartSpawner({...g.level,cartSpawns:[first]});
      let spawnedAt=null;
      for(let i=0;i<120;i++){g.carts.update(1/60,g);if(spawnedAt===null&&g.carts.carts.length)spawnedAt={tick:i,x:g.carts.carts[0].x};}
      return{logicCamera:g.logicCamera,spawnedAt,warnings:g.carts.warnings.map(w=>w.remaining),carts:g.carts.carts.map(c=>({x:c.x,y:c.y,vx:c.vx,vy:c.vy,gone:c.gone})),scheduled:g.carts.entries[0].scheduled};
    }
    return[run(480),run(576)];
  });
  check(carts[0].spawnedAt!==null&&carts[0].scheduled===1,'automatic cart event warns and spawns through the real spawner');
  check(JSON.stringify(carts[0])===JSON.stringify(carts[1]),'480/576 width: cart warning timing, spawn position and motion are identical');
  check(Math.abs(carts[0].spawnedAt.x-(carts[0].logicCamera+492-62/60))<.001,'cart automatic spawn uses the original world-position reference');

  // Settle any previous asynchronous requests, then record the lifecycle baseline.
  await page.evaluate(()=>HN.Game.pause());await delay(50);
  const base=await page.evaluate(()=>({...window.__wake}));
  check(base.active===0,'pause releases any screen wake lock');
  await page.evaluate(()=>HN.Game.resume());await delay(50);
  let wake=await page.evaluate(()=>({...window.__wake}));
  check(wake.active===1&&wake.requests===base.requests+1,'active mobile play acquires one screen wake lock (API stub)');
  await page.evaluate(()=>HN.Game.pause());await delay(50);
  wake=await page.evaluate(()=>({...window.__wake}));
  check(wake.active===0&&wake.releases===base.releases+1,'manual pause releases the screen wake lock');
  await page.evaluate(()=>HN.Game.resume());await delay(50);
  await page.setViewportSize({width:430,height:932});
  await page.waitForFunction(()=>HN.Game.rotationBlocked,null,{polling:50});await delay(50);
  check(await page.evaluate(()=>window.__wake.active===0),'portrait rotation releases the screen wake lock');
  await page.setViewportSize({width:932,height:430});
  await page.waitForFunction(()=>!HN.Game.rotationBlocked,null,{polling:50});await delay(50);
  check(await page.evaluate(()=>window.__wake.active===1),'returning to landscape reacquires the screen wake lock');
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});await delay(50);
  check(await page.evaluate(()=>HN.Game.state==='pause'&&window.__wake.active===0),'background visibility event pauses gameplay and releases the screen wake lock');
  await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});await delay(50);
  check(await page.evaluate(()=>HN.Game.state==='pause'&&window.__wake.active===0),'returning from background retains pause and does not acquire a screen wake lock');
  await page.evaluate(()=>HN.Game.resume());await delay(50);
  check(await page.evaluate(()=>window.__wake.active===1),'explicit resume after background reacquires the screen wake lock');
  await page.evaluate(()=>{HN.Game.title();});await delay(50);
  check(await page.evaluate(()=>window.__wake.active===0),'returning to the title releases the screen wake lock');
  await page.evaluate(()=>{delete navigator.wakeLock;HN.Game.startLevel(0);HN.Game.pause();});await delay(50);
  check(await page.evaluate(()=>HN.Game.state==='pause'),'unsupported Wake Lock API leaves play and pause usable');
  const fullscreen=await page.evaluate(async()=>{
    const stage=document.getElementById('stage');
    stage.requestFullscreen=undefined;
    await HN.Mobile.fullscreen();
    const fallback=!document.getElementById('mobile-hint').hidden&&document.getElementById('mobile-hint').textContent.includes('Home-Bildschirm');
    let entries=0,exits=0;
    stage.requestFullscreen=async()=>{entries++;Object.defineProperty(document,'fullscreenElement',{configurable:true,value:stage});};
    document.exitFullscreen=async()=>{exits++;Object.defineProperty(document,'fullscreenElement',{configurable:true,value:null});};
    await HN.Mobile.fullscreen();await HN.Mobile.fullscreen();
    delete stage.requestFullscreen;delete document.exitFullscreen;delete document.fullscreenElement;
    return{fallback,entries,exits};
  });
  check(fullscreen.fallback,'unsupported Fullscreen API shows Home Screen installation hint');
  check(fullscreen.entries===1&&fullscreen.exits===1,'fullscreen button routes entry and exit through Fullscreen API (stub)');
  check(errors.length===0,'no browser console errors in focused runtime checks');
  const report={date:new Date().toISOString(),checks,enemies,carts,wakeLockApi:'stubbed; no physical device assertion',fullscreen,errors};
  fs.writeFileSync(path.join(root,'tests/mobile-runtime-results.json'),JSON.stringify(report,null,2)+'\n');
  await context.close();
}finally{await browser.close();}
