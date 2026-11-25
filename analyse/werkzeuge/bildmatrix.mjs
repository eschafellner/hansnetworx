import {launch,out,url,report,watch} from './browser.mjs';
import {join} from 'node:path';
import {mkdir} from 'node:fs/promises';
const browser=await launch(),log=[], captures=[];
const profiles=[
  ['desktop',1280,800,false,1],
  ['kompakt-quer',667,375,true,3],['kompakt-hoch',375,667,true,3],
  ['breit-quer',932,430,true,3],['breit-hoch',430,932,true,3]
];
const results=['gameOver','levelEnd','end'];
try{
  for(const [label,width,height,hasTouch,dpr] of profiles){
    const dir=join(out,'screenshots',label);
    await mkdir(dir,{recursive:true});
    const context=await browser.newContext({viewport:{width,height},isMobile:hasTouch,hasTouch,deviceScaleFactor:dpr});
    const page=await context.newPage();watch(page,log,label);
    await page.goto(url);
    const snap=async(name,kind)=>{
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      await page.screenshot({path:join(dir,name+'.png'),scale:'css'});
      const state=await page.evaluate(()=>{const g=HN.Game;return {state:g.state,level:g.levelIndex+1,x:g.hans?.x,rotationBlocked:g.rotationBlocked,buffer:g.viewWidth,scale:g.displayScale};});
      captures.push({path:label+'/'+name+'.png',kind,width,height,...state});
    };
    await snap('titel','Einstieg');
    if(hasTouch)await page.getByRole('button',{name:'Steuerung',exact:true}).tap();
    else{await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');}
    await page.waitForFunction(()=>HN.Game.state==='controls');
    await snap('steuerung','Bedienung');
    if(hasTouch)await page.getByRole('button',{name:'Zurück',exact:true}).tap();
    else await page.keyboard.press('Escape');
    await page.waitForFunction(()=>HN.Game.state==='title');
    if(hasTouch)await page.getByRole('button',{name:'Zum Starten tippen'}).tap();else await page.keyboard.press('Enter');
    await page.waitForFunction(()=>HN.Game.state==='playing');
    await snap('01-halle-start','Einstieg');
    async function stage(level,x,opts={}){
      await page.evaluate(({level,x,opts})=>{
        const g=HN.Game;
        g.startLevel(level);g.hans.x=x;g.hans.y=opts.y??216;g.hans.invulnerable=.0;
        g.toastTime=0;g.transition=0;g.elapsed=9;
        if(opts.hp&&g.boss){g.boss.hp=opts.hp;g.boss.timer=opts.volley ? .01 : .42;}
        if(opts.warning){g.carts.warnings.push({id:'fixture',event:{speed:62,y:224,spawnX:1410},lane:'Boden',y:224,remaining:1.05});}
        if(opts.bubble){g.bubbles.delay=0;}
        if(opts.receipt&&g.boss){g.boss.hp=1;g.boss.hit(g);g.toastTime=0;}
        if(opts.pause)g.pause();
        if(opts.result==='gameOver'){g.hans.hearts=1;g.hans.hurt(g);}
        if(opts.result==='levelEnd'||opts.result==='end'){if(g.boss&&!g.boss.cry){g.boss.hp=1;g.boss.hit(g);}g.finishLevel();}
        if(opts.result)g.transition=0;
        g.updateCamera();g.render();
      },{level,x,opts});
      if(opts.volley){
        const portrait=await page.evaluate(()=>HN.Game.rotationBlocked);
        if(!portrait){
          await page.waitForFunction(()=>{const g=HN.Game;return (g.boss.balls||g.boss.folders).length>0;});
          await page.evaluate(()=>{HN.Game.toastTime=0;});
          await page.waitForTimeout(215);
        }
      }
    }
    for(const [level,x,name,opts] of [
      [0,2800,'01-halle-wlan',{}],[0,5950,'01-halle-mitte',{}],[0,9240,'01-halle-banner',{}],
      [1,48,'02-sportplatz-start',{}],[1,6080,'02-sportplatz-kalte-naechte',{}],[1,8800,'02-sportplatz-spaet',{}],
      [1,11395,'02-oberfan',{}],[1,11420,'02-oberfan-phase-2',{hp:4}],
      [1,11372,'02-oberfan-ball-im-flug',{hp:4,volley:true}],
      [2,48,'03-markt-start',{}],[2,914,'03-markt-wagenwarnung',{warning:true}],
      [2,5850,'03-markt-speisekarte',{}],[2,9300,'03-markt-regalgang',{}],
      [2,11375,'03-kassier',{hp:10,bubble:true}],[2,11430,'03-kassier-phase-2',{hp:5,bubble:true}],
      [2,11372,'03-kassier-mappen-im-flug',{hp:5,volley:true}],
      [2,11745,'03-rechnungsabschluss',{receipt:true}],
    ]){
      await stage(level,x,opts);
      await snap(name,'Szenenaufbau');
    }
    await stage(0,4500,{pause:true});await snap('pause-erste','Szenenaufbau');
    await page.evaluate(()=>{const g=HN.Game;g.resume();g.pause();g.transition=0;});
    await snap('pause-zweite','Szenenaufbau');
    for(const [level,x,name,state] of [[0,4200,'spiel-vorbei',results[0]],[0,11872,'01-level-geschafft',results[1]],[1,11872,'02-level-geschafft',results[1]],[2,11872,'feierabend',results[2]]]){
      await stage(level,x,{result:state});
      await snap(name,'Szenenaufbau');
    }
    console.log(label,captures.filter(c=>c.path.startsWith(label+'/')).length);
    await context.close();
    await report('bildmatrix',{browser:browser.version(),captures,log});
  }
}finally{await browser.close();}
