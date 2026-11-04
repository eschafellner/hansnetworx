/* Optional Playwright regression suite; no packages are required by the game.
 * PLAYWRIGHT_MODULE and CHROMIUM_PATH can select existing local installations. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const localModule='/home/edgar/.local/lib/node_modules/little-coder/node_modules/playwright/index.mjs';
const moduleName=process.env.PLAYWRIGHT_MODULE||(fs.existsSync(localModule)?pathToFileURL(localModule).href:'playwright');
const {chromium}=await import(moduleName);
const localChrome='/home/edgar/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const executablePath=process.env.CHROMIUM_PATH||(fs.existsSync(localChrome)?localChrome:undefined);
const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server']});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  const file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);res.end('Not found');return;}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(data);});
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const checks=[],errors=[],devices=[],screenshots=[],refreshRates=[];
const output=path.join(root,'tests/screenshots-mobile');fs.mkdirSync(output,{recursive:true});
const check=(condition,label)=>{assert.ok(condition,label);checks.push(label);console.log('OK '+label);};
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function watch(page,name){page.on('pageerror',e=>errors.push(name+': '+e.message));page.on('console',m=>{if(m.type()==='error')errors.push(name+': '+m.text());});}
async function shot(page,name){await delay(180);await page.screenshot({path:path.join(output,name+'.png'),scale:'css'});screenshots.push(name+'.png');}
async function bounds(page,label){
  const value=await page.evaluate(()=>({
    width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,
    bodyWidth:document.body.scrollWidth,bodyHeight:document.body.scrollHeight,x:scrollX,y:scrollY,
    buttons:[...document.querySelectorAll('button,input,select')].filter(b=>b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden').map(b=>{const r=b.getBoundingClientRect();return{label:b.ariaLabel||b.textContent.trim(),x:r.x,y:r.y,w:r.width,h:r.height};})
  }));
  check(value.scrollWidth<=value.width&&value.scrollHeight<=value.height&&value.bodyWidth<=value.width&&value.bodyHeight<=value.height&&value.x===0&&value.y===0,label+': no page overflow or scrolling');
  const bad=value.buttons.filter(b=>b.w<47.9||b.h<47.9||b.x<-.1||b.y<-.1||b.x+b.w>value.width+.1||b.y+b.h>value.height+.1);
  check(!bad.length,label+': every visible control is at least 48×48 CSS px and inside viewport '+JSON.stringify(bad));
  return value;
}
async function center(page,selector){return page.locator(selector).evaluate(e=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};});}
async function touch(cdp,type,points){await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(p=>({...p,radiusX:5,radiusY:5,force:1}))});}
async function release(cdp){await touch(cdp,'touchEnd',[]);await delay(50);}
async function start(page){await page.getByRole('button',{name:/^Zum Starten tippen$/i}).tap();await page.waitForFunction(()=>HN.Game.state==='playing');await delay(120);}
const matrix=[
  {name:'iphone-se',width:667,height:375,portrait:{width:375,height:667}},
  {name:'iphone-pro-max',width:932,height:430,portrait:{width:430,height:932}},
  {name:'pixel-7',width:915,height:412,portrait:{width:412,height:915}},
  {name:'tablet',width:1024,height:768,portrait:{width:768,height:1024}}
];
try{
  for(const device of matrix){
    const context=await browser.newContext({viewport:{width:device.width,height:device.height},deviceScaleFactor:3,isMobile:true,hasTouch:true});
    await context.addInitScript(()=>{
      window.__vibrations=[];navigator.vibrate=value=>{window.__vibrations.push(value);return true;};
      const Native=window.AudioContext||window.webkitAudioContext;window.__audioContexts=[];
      if(Native)window.AudioContext=class extends Native{constructor(...args){super(...args);window.__audioContexts.push(this);}};
    });
    const page=await context.newPage();watch(page,device.name);
    await page.goto(origin,{waitUntil:'load'});await page.waitForFunction(()=>window.HN?.Mobile&&HN.Game?.state==='title');await delay(160);
    await bounds(page,device.name+' title');await shot(page,device.name+'-title');
    check(await page.getByText('Zum Starten tippen',{exact:false}).count()>0,device.name+': title has touch instruction');
    check(await page.evaluate(()=>window.__audioContexts.length===0),device.name+': audio context is not created before a title gesture');
    await start(page);
    check(await page.evaluate(()=>window.__audioContexts.length===1&&HN.Audio.getVolumes().music===.22),device.name+': first title tap unlocks audio at lower mobile music volume');
    const cdp=await context.newCDPSession(page);
    check(await page.evaluate(()=>document.querySelector('#game').width<=576&&document.querySelector('#game').height===270),device.name+': bounded logical canvas resolution');
    await page.evaluate(()=>{HN.Game.hans.invulnerable=0;HN.Game.toastTime=0;});
    await bounds(page,device.name+' playing');await shot(page,device.name+'-level');
    await page.evaluate(()=>{HN.Game.hans.invulnerable=30;});
    const canvas=await page.locator('#game').boundingBox();
    const dimensions=await page.evaluate(()=>({width:HN.Game.viewWidth,scale:HN.Game.displayScale}));
    devices.push({name:device.name,width:device.width,height:device.height,logicalWidth:dimensions.width,displayScale:dimensions.scale,canvas});
    // Actual CDP touch contacts exercise independent pointer IDs rather than synthetic clicks.
    const stick={x:Math.round(device.width*.18),y:Math.round(device.height*.72),id:1};
    const jump={...await center(page,'[data-action="jump"]'),id:2};
    const whip={...await center(page,'[data-action="attack"]'),id:3};
    const x0=await page.evaluate(()=>HN.Game.hans.x);
    await touch(cdp,'touchStart',[stick]);
    const moved={...stick,x:stick.x+45};
    await touch(cdp,'touchMove',[moved]);
    await touch(cdp,'touchStart',[moved,jump,whip]);await delay(100);
    check(await page.evaluate(x=>HN.Input.held('right')&&HN.Input.held('jump')&&HN.Input.held('attack')&&HN.Game.hans.x>x+2&&HN.Game.hans.y<216&&HN.Game.hans.attackTime>0,x0),device.name+': floating stick + jump + whip work simultaneously');
    await release(cdp);
    check(await page.evaluate(()=>!HN.Input.held('right')&&!HN.Input.held('jump')&&!HN.Input.held('attack')),device.name+': pointer release clears held input');
    check(await page.evaluate(()=>window.__vibrations.length>=2&&window.__vibrations.every(v=>v===12)),device.name+': jump and whip request short haptics (API stub)');
    // Second independent press, while airborne, must consume the second jump.
    await touch(cdp,'touchStart',[jump]);await delay(65);await release(cdp);
    check(await page.evaluate(()=>HN.Game.hans.jumps===2),device.name+': double tap gives double jump');
    await delay(650);
    // Start from a deterministic grounded safe location so crouch/upward are isolated.
    await page.evaluate(()=>{const h=HN.Game.hans;h.x=200;h.y=216;h.vx=0;h.vy=0;h.grounded=true;h.jumps=0;h.cooldown=0;});
    await touch(cdp,'touchStart',[stick]);await touch(cdp,'touchMove',[{...stick,y:stick.y+40}]);await delay(65);
    check(await page.evaluate(()=>HN.Game.hans.crouch&&HN.Input.held('down')),device.name+': downward stick crouches');await release(cdp);
    await touch(cdp,'touchStart',[stick]);const up={...stick,y:stick.y-40};await touch(cdp,'touchMove',[up]);await touch(cdp,'touchStart',[up,whip]);await delay(65);
    check(await page.evaluate(()=>HN.Game.hans.upAttack&&HN.Game.hans.attackTime>0&&HN.Game.hans.jumps===0),device.name+': upward stick + whip strikes up without jumping');await release(cdp);
    if(device.name==='iphone-se'){
      await page.evaluate(()=>{HN.Game.hans.invulnerable=0;});
      await touch(cdp,'touchStart',[stick]);await touch(cdp,'touchMove',[{...stick,x:stick.x+40}]);
      await shot(page,'iphone-se-active-stick');await release(cdp);await page.evaluate(()=>{HN.Game.hans.invulnerable=30;});
    }
    await page.evaluate(()=>{HN.Game.hans.invulnerable=0;HN.Game.hans.hurt(HN.Game);});
    check(await page.evaluate(()=>window.__vibrations.includes(35)),device.name+': damage requests haptic feedback (API stub)');
    // Rotate mid-game: no simulation is allowed while the rotate notice is visible.
    await page.setViewportSize(device.portrait);await page.waitForFunction(()=>HN.Game.rotationBlocked);await delay(60);
    const before=await page.evaluate(()=>({x:HN.Game.hans.x,elapsed:HN.Game.elapsed}));await delay(160);
    check(await page.evaluate(b=>HN.Game.hans.x===b.x&&HN.Game.elapsed===b.elapsed,before),device.name+': portrait freezes simulation');
    check(await page.getByRole('heading',{name:'Bitte Gerät drehen',exact:true}).isVisible(),device.name+': portrait rotate notice visible');
    await bounds(page,device.name+' portrait');await shot(page,device.name+'-portrait');
    await page.setViewportSize({width:device.width,height:device.height});await page.waitForFunction(()=>!HN.Game.rotationBlocked&&HN.Game.state==='playing');
    check(true,device.name+': landscape resumes orientation pause');
    const pause=page.getByRole('button',{name:/^Pause$/i});await pause.tap();await page.waitForFunction(()=>HN.Game.state==='pause');
    check(await page.getByRole('heading',{name:'Auch der Obmann braucht mal Pause',exact:true}).isVisible(),device.name+': first-pause title preserved');
    await bounds(page,device.name+' pause');await shot(page,device.name+'-pause');
    // A menu remains usable in portrait, separate from the rotation notice.
    await page.setViewportSize(device.portrait);await delay(100);await bounds(page,device.name+' portrait pause');
    check(await page.getByRole('button',{name:/^Weiter$/i}).isVisible(),device.name+': portrait pause menu remains readable');
    await page.setViewportSize({width:device.width,height:device.height});await delay(100);
    await page.getByRole('button',{name:/^Weiter$/i}).tap();await page.waitForFunction(()=>HN.Game.state==='playing');
    // Trigger the actual visibilitychange handler; OS calls are outside emulator scope.
    await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;});
    await page.waitForFunction(()=>HN.Game.state==='pause');
    const frozen=await page.evaluate(()=>HN.Game.elapsed);await delay(140);
    check(await page.evaluate(t=>HN.Game.elapsed===t,frozen),device.name+': background visibility event pauses and stays paused on return');
    check(await page.evaluate(()=>window.__audioContexts[0].state==='suspended'),device.name+': background event suspends audio context');
    await context.close();
  }
  // Dedicated integration checks on a single, comfortably sized handset.
  const context=await browser.newContext({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
  const page=await context.newPage();watch(page,'integration');await page.goto(origin);await page.waitForFunction(()=>window.HN?.Mobile);
  await page.getByRole('button',{name:'Steuerung',exact:true}).tap();await page.waitForFunction(()=>HN.Game.state==='controls');
  check(await page.locator('.controls-sketch').isVisible(),'touch controls menu contains the movement/action graphic');await bounds(page,'controls menu');
  await page.getByRole('button',{name:'Zurück',exact:true}).tap();await page.waitForFunction(()=>HN.Game.state==='title');await start(page);
  const protectedCdp=await context.newCDPSession(page),pauseContact={...await center(page,'#mobile-pause'),id:99};
  await touch(protectedCdp,'touchStart',[pauseContact]);await touch(protectedCdp,'touchMove',[{...pauseContact,x:300,y:150}]);await release(protectedCdp);
  check(await page.evaluate(()=>HN.Game.state==='playing'),'pause is not triggered by a cancelled/dragged contact');
  await page.getByRole('button',{name:/^Pause$/i}).tap();await page.waitForFunction(()=>HN.Game.state==='pause');
  await page.locator('#touch-handedness').selectOption('left');await page.locator('#touch-movement').selectOption('dpad');
  for(const [id,value] of [['touch-size','1.2'],['touch-opacity','0.5']])await page.locator('#'+id).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},value);
  await page.locator('#touch-vibration').uncheck();
  await page.getByRole('button',{name:/^Weiter$/i}).tap();await page.waitForFunction(()=>HN.Game.state==='playing');
  await bounds(page,'mirrored large D-pad');
  const mirror=await page.evaluate(()=>({settings:HN.Mobile.settings,jump:document.querySelector('[data-action="jump"]').getBoundingClientRect().x,dpad:document.querySelector('.touch-dpad').getBoundingClientRect().x}));
  check(mirror.settings.handedness==='left'&&mirror.settings.movement==='dpad'&&mirror.settings.size===1.2&&mirror.settings.opacity===.5&&mirror.settings.vibration===false&&mirror.jump<466&&mirror.dpad>466,'pause settings apply: handedness, D-pad, size, opacity, vibration');
  await page.reload({waitUntil:'load'});await page.waitForFunction(()=>window.HN?.Mobile);
  check(await page.evaluate(()=>{const s=HN.Mobile.settings;return s.handedness==='left'&&s.movement==='dpad'&&s.size===1.2&&s.opacity===.5&&!s.vibration;}),'all touch preferences persist after reload');
  await start(page);
  const inputCdp=await context.newCDPSession(page);
  for(let level=0;level<3;level++){
    await page.evaluate(i=>{HN.Game.startLevel(i);HN.Game.hans.invulnerable=30;},level);await delay(80);
    const right={...await center(page,'[data-action="right"]'),id:11},jump={...await center(page,'[data-action="jump"]'),id:12},attack={...await center(page,'[data-action="attack"]'),id:13};
    const before=await page.evaluate(()=>HN.Game.hans.x);await touch(inputCdp,'touchStart',[right,jump,attack]);await delay(100);
    check(await page.evaluate(x=>HN.Game.hans.x>x+2&&HN.Game.hans.y<216&&HN.Game.hans.attackTime>0,before),'level '+(level+1)+': mirrored D-pad multitouch remains playable');await release(inputCdp);
  }
  await page.evaluate(()=>HN.Game.gameOver());await page.getByRole('button',{name:'Nochmal',exact:true}).tap();await page.waitForFunction(()=>HN.Game.state==='playing');
  check(true,'Game Over retry is touch operable');
  await page.evaluate(()=>{HN.Game.startLevel(0);HN.Game.finishLevel();});await page.getByRole('button',{name:'Zum Sportplatz',exact:true}).tap();await page.waitForFunction(()=>HN.Game.levelIndex===1&&HN.Game.state==='playing');
  await page.evaluate(()=>HN.Game.finishLevel());await page.getByRole('button',{name:'Zum Großmarkt',exact:true}).tap();await page.waitForFunction(()=>HN.Game.levelIndex===2&&HN.Game.state==='playing');
  await page.evaluate(()=>HN.Game.finishLevel());await page.getByRole('button',{name:'Neue Runde',exact:true}).tap();await page.waitForFunction(()=>HN.Game.levelIndex===0&&HN.Game.state==='playing');
  check(true,'both level summaries and the final new-round menu are touch operable');
  // Keyboard input on a hybrid hides touch controls, first real touch restores them.
  await page.keyboard.press('a');
  check(await page.evaluate(()=>!HN.Input.touch()&&document.querySelector('#touch-controls').hidden),'hybrid: keyboard hides touch controls');
  await page.touchscreen.tap(430,260);await delay(60);
  check(await page.evaluate(()=>HN.Input.touch()&&!document.querySelector('#touch-controls').hidden),'hybrid: next touch restores controls');
  await page.evaluate(()=>{const g=HN.Game;g.startLevel(2);g.hans.x=g.boss.x-190;g.hans.y=216;g.hans.invulnerable=0;g.toastTime=0;g.bubbles.delay=0;});
  await page.waitForFunction(()=>HN.Game.bubbles.current===HN.Game.boss);await shot(page,'mobile-cashier-bubble');
  check(await page.evaluate(()=>HN.Game.bubbles.current.complaint==='Zu teuer!'),'mobile boss complaint is available during the unchanged cashier encounter');
  // Service worker is tested on localhost; file:// must remain an independent path.
  await page.waitForFunction(()=>navigator.serviceWorker.controller,{timeout:10000});
  const cacheKeys=await page.evaluate(()=>caches.keys());check(cacheKeys.some(k=>k.includes('hans')),'versioned PWA cache installed');
  await context.setOffline(true);await page.reload({waitUntil:'load'});await page.waitForFunction(()=>HN.Game.state==='title');
  check(await page.evaluate(()=>Boolean(HN.Game&&HN.Sprites&&HN.Levels.length===3)),'PWA starts with all three levels after offline reload');
  await context.setOffline(false);await context.close();
  const fileContext=await browser.newContext({viewport:{width:1280,height:800}});const filePage=await fileContext.newPage();watch(filePage,'file');
  await fileContext.setOffline(true);await filePage.goto(pathToFileURL(path.join(root,'index.html')).href,{waitUntil:'load'});await filePage.waitForFunction(()=>window.HN?.Game);
  check(await filePage.evaluate(()=>HN.Game.state==='title'&&document.querySelector('#game').width===480),'offline file:// startup and desktop logical resolution preserved');await fileContext.close();
  const deniedContext=await browser.newContext({viewport:{width:932,height:430},isMobile:true,hasTouch:true});
  await deniedContext.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Gesperrt','SecurityError');}}));
  const deniedPage=await deniedContext.newPage();watch(deniedPage,'storage-denied');await deniedPage.goto(origin);await deniedPage.waitForFunction(()=>window.HN?.Mobile);await start(deniedPage);
  check(await deniedPage.evaluate(()=>{HN.Game.score=9876;HN.Game.saveHighscore();return HN.Game.highscore===9876;}),'storage-denied browser remains playable');await deniedContext.close();
  // Feed the real frame callback controlled timestamps; count the unchanged fixed ticks.
  for(const hz of [30,60,90,120]){
    const timingContext=await browser.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true});
    await timingContext.addInitScript(()=>{window.__nextFrame=null;window.requestAnimationFrame=callback=>{window.__nextFrame=callback;return 1;};});
    const timingPage=await timingContext.newPage();watch(timingPage,'refresh-'+hz);await timingPage.goto(origin);await timingPage.waitForFunction(()=>window.HN?.Game&&window.__nextFrame);
    const result=await timingPage.evaluate(hz=>{
      const g=HN.Game;g.start();g.hans.invulnerable=100;
      let steps=0;const original=g.update;g.update=function(dt){steps++;original.call(this,dt);};
      document.dispatchEvent(new Event('visibilitychange'));const now=performance.now();
      for(let frame=0;frame<=hz*10;frame++)window.__nextFrame(now+frame*1000/hz);
      return{hz,steps,elapsed:g.elapsed,lowQuality:g.lowQuality};
    },hz);
    refreshRates.push(result);check(Math.abs(result.steps-600)<=1&&Math.abs(result.elapsed-10)<=1/60,'fixed 60 Hz logic remains independent of '+hz+' Hz rendering ('+result.steps+' ticks in 10s)');
    if(hz===30)check(result.lowQuality,'sustained sub-50 FPS rendering automatically lowers visual quality');
    await timingContext.close();
  }
  // Real requestAnimationFrame timing, in addition to a work-cost microbenchmark.
  const perfContext=await browser.newContext({viewport:{width:915,height:412},isMobile:true,hasTouch:true});
  const perfPage=await perfContext.newPage();watch(perfPage,'performance');await perfPage.goto(origin);await perfPage.waitForFunction(()=>window.HN?.Mobile);await start(perfPage);
  await perfPage.evaluate(()=>{const g=HN.Game;g.startLevel(2);g.hans.x=6050;g.hans.invulnerable=100;g.toastTime=0;});
  const cdp=await perfContext.newCDPSession(perfPage);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  const performanceResult=await perfPage.evaluate(()=>new Promise(resolve=>{
    const samples=[];let previous=performance.now();const start=previous;
    function measure(now){samples.push(now-previous);previous=now;if(now-start<5000){requestAnimationFrame(measure);return;}const duration=now-start,sorted=samples.slice().sort((a,b)=>a-b);resolve({durationMs:duration,frames:samples.length,fps:samples.length*1000/duration,p95FrameMs:sorted[Math.floor(sorted.length*.95)],lowQuality:HN.Game.lowQuality??null});}
    requestAnimationFrame(measure);
  }));
  const workMs=await perfPage.evaluate(()=>{const begin=performance.now();for(let i=0;i<180;i++){HN.Game.update(1/60);HN.Input.endStep();HN.Game.render();}return(performance.now()-begin)/180;});
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});await perfContext.close();
  check(workMs<16.67,'4× CPU throttle simulation + render work averages below 16.67 ms ('+workMs.toFixed(2)+' ms)');
  check(performanceResult.fps>=50,'4× CPU throttle real rAF stays above 50 FPS ('+performanceResult.fps.toFixed(1)+' FPS)');
  check(errors.length===0,'no browser console errors or uncaught exceptions: '+errors.join('; '));
  const report={date:new Date().toISOString(),runner:'Playwright / Chromium',scope:'Chromium device emulation only; no physical iOS/Android devices. Visibility event is dispatched by the test; no real phone-call interruption. Haptic calls are checked with a navigator.vibrate stub, not physical vibration. Audio-context lifecycle is checked, not speaker output.',checks,devices,screenshots,refreshRates,performance:{cpuSlowdown:4,scene:'Level 3, x=6050, 915×412 CSS px',...performanceResult,averageSimulationAndRenderMs:workMs},errors};
  fs.writeFileSync(path.join(root,'tests/mobile-results.json'),JSON.stringify(report,null,2)+'\n');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
