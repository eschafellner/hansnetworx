import {launch,url,origin,root,out,report,watch,sleep} from './browser.mjs';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
const browser=await launch(), log=[], checks={};
async function press(page,key,ms=60){
  await page.keyboard.down(key);await sleep(ms);await page.keyboard.up(key);
}
async function titleStart(page,mobile){if(mobile)await page.getByRole('button',{name:'Zum Starten tippen'}).tap();else await press(page,'Enter');await page.waitForFunction(()=>HN.Game.state==='playing');}
async function measureJump(page,key,ms,second=false){
  await page.waitForFunction(()=>HN.Game.hans.grounded);
  const before=await page.evaluate(()=>HN.Game.hans.y);
  const sample=page.evaluate(()=>new Promise(resolve=>{
    const t=performance.now();let min=Infinity,jumps=0,first=null,keyAt=null;
    window.addEventListener('keydown',()=>{keyAt=performance.now();},{capture:true,once:true});
    function frame(now){const h=HN.Game.hans;min=Math.min(min,h.y);jumps=Math.max(jumps,h.jumps);if(first===null&&keyAt!==null&&h.y<216)first=performance.now()-keyAt;
      if(now-t>1100)resolve({min,jumps,keyToSampleMs:first});else requestAnimationFrame(frame);
    }requestAnimationFrame(frame);
  }));
  await sleep(35);await press(page,key,ms);if(second){await sleep(75);await press(page,key,320);}
  const info=await sample;
  return {...info,height:before-info.min};
}
const palette=page=>page.evaluate(()=>{
  const source=document.querySelector('canvas'),canvas=document.createElement('canvas');canvas.width=source.width;canvas.height=source.height;
  const ctx=canvas.getContext('2d');ctx.drawImage(source,0,0);
  const p=ctx.getImageData(0,0,canvas.width,canvas.height).data,expected=new Set(Object.values(HN.P));
  const colors=new Map();for(let i=0;i<p.length;i+=4){const h='#'+((p[i]<<16)|(p[i+1]<<8)|p[i+2]).toString(16).padStart(6,'0');colors.set(h,(colors.get(h)||0)+1);}
  return {unique:colors.size,outside:[...colors].filter(([h])=>!expected.has(h)).sort((a,b)=>b[1]-a[1]).slice(0,10),outsidePixels:[...colors].filter(([h])=>!expected.has(h)).reduce((sum,[,n])=>sum+n,0)};
});
try{
  let context=await browser.newContext({viewport:{width:1280,height:800}});
  let page=await context.newPage();watch(page,log,'Desktop HTTP');
  const external=[];
  page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))external.push(r.url());});
  await page.goto(url);await sleep(150);
  checks.desktopTitlePalette=await palette(page);
  await page.keyboard.press('Tab');
  checks.desktopFirstTab=await page.evaluate(()=>document.activeElement.id);
  await titleStart(page,false);
  const x0=await page.evaluate(()=>HN.Game.hans.x);
  await press(page,'KeyD',280);
  checks.walkDelta=(await page.evaluate(()=>HN.Game.hans.x))-x0;
  await page.keyboard.down('KeyS');await page.waitForFunction(()=>HN.Game.hans.crouch);
  checks.crouch=await page.evaluate(()=>({crouch:HN.Game.hans.crouch,physicsHeight:HN.Game.hans.h}));await page.keyboard.up('KeyS');
  checks.jump={short:await measureJump(page,'Space',55),long:await measureJump(page,'Space',320),double:await measureJump(page,'Space',230,true)};
  // Keyboard up is also jump. Use live contacts and sample the immediate state.
  await page.keyboard.down('ArrowUp');await page.waitForFunction(()=>HN.Game.hans.jumps===1);
  await page.keyboard.down('KeyX');await page.waitForFunction(()=>HN.Game.hans.attackTime>0);
  checks.keyboardUpStrike=await page.evaluate(()=>({upAttack:HN.Game.hans.upAttack,airborne:!HN.Game.hans.grounded,attackTime:HN.Game.hans.attackTime}));
  await page.keyboard.up('KeyX');await page.keyboard.up('ArrowUp');
  await sleep(650);checks.desktopGameplayPalette=await palette(page);
  await press(page,'KeyP');await page.waitForFunction(()=>HN.Game.state==='pause');
  await sleep(200);checks.desktopPausePalette=await palette(page);
  checks.pauseFirst=await page.evaluate(()=>HN.Game.pauseTitle);
  await press(page,'Escape');await page.waitForFunction(()=>HN.Game.state==='playing');
  await press(page,'KeyP');await page.waitForFunction(()=>HN.Game.state==='pause');
  checks.pauseSecond=await page.evaluate(()=>HN.Game.pauseTitle);
  await page.waitForFunction(()=>navigator.serviceWorker.controller);
  checks.offlineHttp={controller:await page.evaluate(()=>navigator.serviceWorker.controller.scriptURL),caches:await page.evaluate(()=>caches.keys()),external};
  await context.setOffline(true);
  await page.reload();await titleStart(page,false);await press(page,'KeyD',180);
  checks.offlineHttp.plays=await page.evaluate(()=>HN.Game.state==='playing'&&HN.Game.hans.x>55);
  await context.close();
  context=await browser.newContext({offline:true});
  page=await context.newPage();watch(page,log,'Desktop Datei');
  await page.goto(pathToFileURL(join(root,'index.html')).href);
  await titleStart(page,false);await press(page,'KeyD',180);
  checks.offlineFile=await page.evaluate(()=>({plays:HN.Game.state==='playing'&&HN.Game.hans.x>55,manifest:!!document.querySelector('[rel=manifest]')}));
  await context.close();
  for(const [width,height] of [[667,375],[932,430],[568,320],[640,280]]){
    const label=width+'×'+height;
    context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:3});
    page=await context.newPage();watch(page,log,label);
    await page.addInitScript(()=>{
      window.auditHaptics=[];navigator.vibrate=t=>{auditHaptics.push(t);return true;};
      const Native=window.AudioContext;
      if(Native)window.AudioContext=class extends Native{constructor(...a){super(...a);window.auditAudio=this;}};
    });
    await page.goto(url);
    const values=checks[label]={};
    values.audioBefore=await page.evaluate(()=>!!window.auditAudio);
    await titleStart(page,true);
    values.audioAfter=await page.evaluate(()=>({state:window.auditAudio?.state,volumes:HN.Audio.getVolumes()}));
    const cdp=await context.newCDPSession(page);
    const contact=async(type,points=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(p=>({...p,radiusX:5,radiusY:5,force:1}))});
    const center=async(selector,id)=>{const b=await page.locator(selector).boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2,id};};
    const stick={x:Math.round(width*.16),y:Math.round(height*.73),id:1};
    const jump=await center('[data-action=jump]',2), attack=await center('[data-action=attack]',3);
    const movement=await page.evaluate(()=>HN.Game.hans.x);
    await contact('touchStart',[stick]);
    const moved={...stick,x:stick.x+45};await contact('touchMove',[moved]);
    await contact('touchStart',[moved,jump,attack]);await sleep(95);
    values.multi=await page.evaluate(x=>({
      right:HN.Input.held('right'),jump:HN.Input.held('jump'),attack:HN.Input.held('attack'),
      deltaX:HN.Game.hans.x-x,airborne:!HN.Game.hans.grounded,swings:HN.Game.hans.attackTime>0
    }),movement);
    await contact('touchEnd');await sleep(40);
    values.released=await page.evaluate(()=>!['right','jump','attack'].some(HN.Input.held));
    await contact('touchStart',[jump]);await sleep(65);
    values.doubleJump=await page.evaluate(()=>HN.Game.hans.jumps===2);await contact('touchEnd');await sleep(640);
    await contact('touchStart',[stick]);await contact('touchMove',[{...stick,x:stick.x+45,y:stick.y+15}]);await sleep(145);
    values.diagonal=await page.evaluate(()=>({right:HN.Input.held('right'),down:HN.Input.held('down'),crouch:HN.Game.hans.crouch,vx:HN.Game.hans.vx}));await contact('touchEnd');
    await contact('touchStart',[stick]);const up={...stick,y:stick.y-40};
    await contact('touchMove',[up]);await contact('touchStart',[up,attack]);await sleep(80);
    values.touchUpStrike=await page.evaluate(()=>({up:HN.Game.hans.upAttack,jumps:HN.Game.hans.jumps,attacking:HN.Game.hans.attackTime>0}));await contact('touchCancel');
    values.cancelClears=await page.evaluate(()=>!['up','attack'].some(HN.Input.held));
    const pause=await center('#mobile-pause',4);
    await contact('touchStart',[pause]);await contact('touchMove',[{...pause,x:width/2,y:height/2}]);await contact('touchEnd');await sleep(80);
    values.dragPauseCancels=await page.evaluate(()=>HN.Game.state==='playing');
    await page.setViewportSize({width:height,height:width});
    await page.waitForFunction(()=>HN.Game.rotationBlocked);
    const time=await page.evaluate(()=>HN.Game.elapsed);await sleep(170);
    values.rotate=await page.evaluate(time=>({frozen:HN.Game.elapsed===time,notice:!document.querySelector('#rotate-notice').hidden}),time);
    await page.setViewportSize({width,height});await page.waitForFunction(()=>!HN.Game.rotationBlocked);
    await page.locator('#mobile-pause').tap();await page.waitForFunction(()=>HN.Game.state==='pause');
    const sizes=await page.evaluate(()=>{
      const nodes=[...document.querySelectorAll('#mobile-menu button,#mobile-menu select,#mobile-menu input')];
      const panel=document.querySelector('#mobile-menu .mobile-panel').getBoundingClientRect();
      return {panel:{y:panel.y,bottom:panel.bottom},controls:nodes.map(e=>{
        const {x,y,width,height}=e.getBoundingClientRect();
        return {name:e.getAttribute('aria-label')||e.id||e.textContent,w:width,h:height,outside:x<0||y<0||x+width>innerWidth+.1||y+height>innerHeight+.1,outsidePanel:y<panel.y||y+height>panel.bottom};
      })};
    });
    values.pauseBounds=sizes;values.haptics=await page.evaluate(()=>auditHaptics);
    await page.screenshot({path:join(out,'screenshots','pause-'+width+'x'+height+'.png'),scale:'css'});
    if(width===667){
      await page.getByRole('button',{name:'Zum Titel',exact:true}).tap();
      const help=page.getByRole('button',{name:'Steuerung',exact:true});await help.focus();
      values.keyboardFocusBefore=await help.evaluate(e=>({focused:document.activeElement===e,selected:e.classList.contains('selected')}));
      await page.keyboard.press('Enter');await sleep(140);
      values.keyboardFocusAfter=await page.evaluate(()=>HN.Game.state);
    }
    await context.close();
  }
  await report('eingabe-offline',{browser:browser.version(),checks,log});
  console.log(Object.keys(checks),log);
}finally{await browser.close();}
