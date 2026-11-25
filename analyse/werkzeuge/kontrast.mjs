import {launch,url,out,report,watch} from './browser.mjs';
import {join} from 'node:path';
const browser=await launch(),log=[];
try{
  const page=await browser.newPage({viewport:{width:960,height:540}});watch(page,log,'Kontrast');
  await page.goto(url);
  const contrast=await page.evaluate(()=>{
    const P=HN.P;
    const lum=hex=>hex.slice(1).match(/../g).map(s=>parseInt(s,16)/255)
      .map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
      .reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
    const pairs=[['ink','cream'],['ink','orange'],['orangeDark','cream'],['ink','woodLight'],['red','wood'],['red','grass'],['red','ink']];
    return pairs.map(([a,b])=>{const x=lum(P[a]),y=lum(P[b]);return {a,b,hexA:P[a],hexB:P[b],ratio:(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};});
  });
  await page.evaluate(()=>{
    const g=HN.Game;g.startLevel(1);g.hans.x=11375;g.updateCamera();
    g.hans.hearts=4;g.hans.invulnerable=15;g.boss.hp=4;g.transition=0;
  });
  await page.waitForFunction(()=>HN.Game.boss.active);
  await page.evaluate(()=>{
    const g=HN.Game;g.toastTime=0;g.pause();g.transition=0;
    // Capture one stable gameplay frame with an active hurt state.
    g.state='playing';document.querySelector('#audio-settings').hidden=true;
    g.time=1.03;
    g.render();
    g.update=()=>{};
  });
  await page.screenshot({path:join(out,'screenshots','kontrast-treffer-farbe.png')});
  await page.addStyleTag({content:'#game {filter:grayscale(1)}'});
  await page.screenshot({path:join(out,'screenshots','kontrast-treffer-graustufen.png')});
  await report('kontrast',{contrast,method:'Relative sRGB-Leuchtdichte und visuelle Graustufenprobe in Chromium. Graustufen prüfen Farbabhaengigkeit.',log});
}finally{await browser.close();}
