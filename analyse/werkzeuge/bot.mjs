import {launch,url,report,watch} from './browser.mjs';
import {join} from 'node:path';
import {out} from './browser.mjs';
const browser=await launch(),log=[];
try{
  const page=await browser.newPage({viewport:{width:1280,height:800},serviceWorkers:'block'});
  watch(page,log,'Bot');
  await page.addInitScript(()=>{
    // Keep the original game loop and DOM listeners, drive its requestAnimationFrame clock explicitly.
    const queue=[];
    window.requestAnimationFrame=fn=>queue.push(fn);
    let t;
    // This accelerated run measures simulation only. The real audio path is exercised separately.
    window.AudioContext=window.webkitAudioContext=undefined;
    window.auditStep=()=>{
      t=(t??performance.now())+1000/60+1e-7;
      for(const fn of queue.splice(0))fn(t);
    };
    let seed=39173;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  });
  const runs=[];
  for(const mode of ['Direkt','Lernlauf']){
    await page.goto(url);
    const run=await page.evaluate(mode=>{
      const {Game:g,Hans,Enemy,Boss,Cashier,Cart,Physics}=HN;
      const damage=[],events=[],levels=[],held=new Set();
      const input=(code,down)=>{
        if(held.has(code)===down)return;
        if(down)held.add(code);else held.delete(code);
        window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
      };
      const press=(code)=>{input(code,false);input(code,true);};
      const clear=()=>{for(const code of [...held])input(code,false);};
      const state=()=>({t:+g.elapsed.toFixed(3),x:+g.hans.x.toFixed(1),y:+g.hans.y.toFixed(1),hp:g.hans.hearts,checkpoint:g.checkpointId});
      const source={name:'unbekannt'};
      function classify(Type,name){
        const original=Type.prototype.update;
        Type.prototype.update=function(...args){
          const old=source.name;source.name=name(this);
          try{return original.apply(this,args);}finally{source.name=old;}
        };
      }
      classify(Enemy,e=>e.kind==='jumper'?'Springer':'Läufer');
      classify(Cart,c=>'Wagen '+c.lane);
      classify(Boss,()=> 'Oberfan');
      classify(Cashier,()=> 'Kassier');
      const original=Hans.prototype.hurt;
      Hans.prototype.hurt=function(game,fall){
        const before=state();
        const cause=fall?'Sturz':(['Oberfan','Kassier'].includes(source.name)?source.name+(Physics.overlap(this,g.boss)?' Körper':source.name==='Kassier'?' Mappe':' Ball'):source.name);
        original.call(this,game,fall);
        if(this.hearts<before.hp)damage.push({level:g.levelIndex+1,...before,after:this.hearts,cause});
      };
      // Interpret arena entities as an ideal observer; the bot only changes keyboard input.
      press('Enter');auditStep();input('Enter',false);
      const cautious=mode==='Lernlauf';
      for(let index=0;index<3&&g.state==='playing';index++){
        const pits=g.platforms.filter(p=>p.type==='ground').slice(0,-1).map(p=>p.x+p.w);
        const startScore=g.score, firstDamage=damage.length;
        let minHP=5,retries=0,jumpHold=0,jumpPurpose='',attackLock=0,lastHP=g.boss?.hp,lastCP=null;
        let sample=0,warning='';
        const traces=[], collection={}, visited=new Set();
        for(let f=0;f<60*290;f++){
          if(g.state==='gameOver'){
            retries++;events.push({level:index+1,kind:'Nochmal',...state()});
            clear();press('Enter');auditStep();input('Enter',false);jumpHold=0;continue;
          }
          if(g.state!=='playing')break;
          const h=g.hans,b=g.boss,arena=b?.active&&!b.cry;
          const airborne=h.y+h.h<238&&!h.grounded;
          const frontEnemy=g.enemies.find(e=>!e.cry&&!e.gone&&e.x>=h.x+5&&e.x<h.x+59&&e.y>=h.y-14&&e.y<h.y+18);
          const pit=pits.find(x=>x>=h.x+3&&x<h.x+27);
          const cart=g.carts.carts.find(c=>c.x-h.x>0&&c.x-h.x<(cautious?64:53)&&Math.abs(c.y-h.y)<30);
          let direction=1,attack=Boolean(frontEnemy && frontEnemy.x-h.x<(cautious?44:34)),jump=false,reason='';
          if(!arena){
            if(h.grounded&&(pit!==undefined&&h.y>200||cart)){jump=true;reason=cart?'Wagen':'Grube';}
            if(cautious&&frontEnemy&&frontEnemy.x-h.x<19&&h.cooldown>.12&&h.grounded){jump=true;reason='Gegner';}
            if(cautious&&h.grounded&&h.y>192&&!jump){
              const item=g.items.find(i=>!i.collected&&i.kind==='switch'&&i.x>h.x+14&&i.x<h.x+64&&i.y<h.y-12);
              if(item){jump=true;reason='Switch';}
            }
            if(jumpPurpose==='Switch'&&airborne&&h.jumps===1&&h.vy<25&&h.vy>-25){jump=true;reason='Switch 2';}
          } else {
            const dx=b.x+b.w/2-h.x-h.w/2;
            const sameHeight=Math.abs(b.y+18-h.y-12)<25;
            const facing=Math.sign(dx);
            const near=Math.abs(dx);
            const incoming=(b.balls||b.folders||[]).find(p=>!p.reflected&&Math.abs(p.x-h.x)<(cautious?43:31)&&p.y>h.y-10&&p.y<h.y+18);
            // Aim for a reachable overlap while leaving room to decelerate.
            const approach=cautious?38:31, retreat=cautious?25:20;
            direction=near>approach?facing:near<retreat?-facing:0;
            if(!sameHeight&&near<43)direction=-facing;
            const canHit=sameHeight&&near<(cautious?40:39)&&near>10&&b.invulnerable<=.035;
            attack=Boolean((canHit||incoming)&&h.facing===facing);
            if((canHit||incoming)&&h.facing!==facing&&h.cooldown<=0)direction=facing;
            if(h.grounded&&incoming&&h.cooldown>.10&&!canHit&&cautious){jump=true;reason='Projektil';}
            if(cautious&&h.grounded&&b.vy>110&&near<31&&h.cooldown>.05){jump=true;reason='Körper';}
          }
          input('KeyD',direction===1);input('KeyA',direction===-1);
          if(jump&&jumpHold===0){press('Space');jumpHold=reason==='Gegner'?13:36;jumpPurpose=reason;}
          else if(jump&&airborne&&jumpPurpose==='Switch'&&jumpHold<=20){press('Space');jumpHold=36;jumpPurpose='Switch 2';}
          if(jumpHold>0)jumpHold--;else{input('Space',false);jumpPurpose='';}
          if(attack&&h.cooldown<=0&&f>=attackLock){press('KeyX');attackLock=f+2;}else input('KeyX',false);
          auditStep();minHP=Math.min(minHP,g.hans.hearts);
          if(g.checkpointId!==lastCP){lastCP=g.checkpointId;events.push({level:index+1,kind:'Patchfeld',...state()});}
          if(b&&b.hp!==lastHP){lastHP=b.hp;events.push({level:index+1,kind:'Boss-LP',bossHP:b.hp,...state()});}
          for(const i of g.items)if(i.collected&&!visited.has(i.id)){visited.add(i.id);collection[i.kind]=(collection[i.kind]||0)+1;}
          const nextWarn=g.carts.warnings.map(w=>w.id).join(',');
          if(nextWarn&&nextWarn!==warning)events.push({level:index+1,kind:'Wagenwarnung',id:nextWarn,...state()});
          warning=nextWarn;
          if(g.elapsed>=sample){traces.push(state());sample+=5;}
        }
        levels.push({name:g.level.name,seconds:+g.elapsed.toFixed(3),state:g.state,scoreDelta:g.score-startScore,collection,switches:g.switches,hearts:g.hans.hearts,minHP,retries,damage:damage.length-firstDamage,traces,...(g.boss?{remainingBossHP:g.boss.hp}:{})});
        clear();
        if(g.state!=='levelEnd')break;
        press('Enter');auditStep();input('Enter',false);
      }
      return {mode,levels,damage,events,final:g.state};
    },mode);
    runs.push(run);
    if(run.final==='end')await page.screenshot({path:join(out,'screenshots','bot-'+(mode==='Direkt'?'direkt':'lernlauf')+'-finale.png')});
    console.log(mode,run.final,run.levels.map(({traces,...x})=>x),run.damage.length+' Schadensereignisse');
    await report('bot',{browser:browser.version(),runs,log});
  }
}finally{await browser.close();}
