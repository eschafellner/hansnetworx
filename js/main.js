(function () {
  'use strict';
  const H=window.HN, P=H.P, S=H.Sprites, I=H.Input, A=H.Audio;
  const canvas=document.getElementById('game'),ctx=canvas.getContext('2d',{alpha:false});
  ctx.imageSmoothingEnabled=false;
  const settings=document.getElementById('audio-settings'),particlePool=[];
  let highscore=0;
  try {highscore=Math.max(0,Number(localStorage.getItem('hans-networx-highscore'))||0);} catch (_) { /* Private/file mode can deny storage. */ }
  const game=H.Game={
    state:'title',level:H.Levels[0],levelIndex:0,camera:0,time:0,score:0,highscore,
    switches:0,totalSwitches:6,bonus:0,shake:0,particles:[],buttons:[],selected:0,
    pauseCount:0,pauseTitle:'Pause',transition:0,toastText:'',toastTime:0,elapsed:0,
    viewWidth:480,displayScale:1,logicCamera:0,rotationBlocked:false,lowQuality:false,
    announce(text) {document.getElementById('announcer').textContent=text;},
    setState(state) {this.state=state;this.selected=0;this.transition=.14;settings.hidden=state!=='pause';document.getElementById('touch-controls').hidden=!I.touch()||state!=='playing';resize();this.announce({title:'Hans-networX. Drei Levels. Spiel starten oder Steuerung.',playing:this.level.name,pause:this.pauseTitle,gameOver:'Game Over. Nochmal ab dem Checkpoint?',levelEnd:'Level geschafft!',end:'Der Rechnungsabschluss ist durch. Hans darf endlich duschen.',controls:'Steuerung'}[state]||state);},
    updateCamera() {
      // The original 480px reference controls simulation and encounters on every
      // display. Wider phones reveal extra scenery BEHIND Hans, never spawn foes.
      this.logicCamera=Math.max(0,Math.min(this.level.width-480,this.hans.x-170));
      this.camera=Math.max(0,this.logicCamera-(this.viewWidth-480));
    },
    levelTrack() {return this.level.music||(this.levelIndex===0?'hall':this.levelIndex===1?'field':'market');},
    createBoss() {return this.level.boss?new (this.level.boss.kind==='cashier'?H.Cashier:H.Boss)(this.level.boss):null;},
    start() {this.score=0;this.startLevel(0);},
    startLevel(index) {
      this.levelIndex=index;this.level=H.Levels[index];this.platforms=this.level.platforms;
      // Keep instructional signs readable in front of the warehouse furniture.
      const sign=d=>['sign','schild','banner','woodsign','marketSign','priceSign','menuBoard'].includes(d.type||d.typ);
      this.sceneDecorations=this.level.decorations.filter(d=>!sign(d)).concat(this.level.decorations.filter(sign),this.level.easterEggs);
      this.hans=new H.Hans(this.level.spawn.x,this.level.spawn.y);
      this.enemies=this.level.enemies.map((d,i)=>new H.Enemy(d,i));
      this.items=this.level.items.map(d=>new H.Item(d));this.boss=this.createBoss();this.carts=new H.CartSpawner(this.level);
      this.checkpoint={...this.level.spawn};this.checkpointId=null;this.visitedCheckpoints=new Set();this.checkpointSnapshot=null;
      this.switches=0;this.totalSwitches=this.items.filter(i=>i.kind==='switch').length;this.bonus=0;this.pauseCount=0;
      this.particles=[];this.bubbles=new H.Bubbles();this.camera=0;this.elapsed=0;this.goalWait=0;
      this.setState('playing');A.pause(this.rotationBlocked);A.setTrack(this.levelTrack());
      this.toast(this.level.intro||(index===0?'Obmann im Dienst. Auf geht\'s!':'Frische Luft. Neue Beschwerden.'),3);
    },
    toast(text,duration=2.2) {this.toastText=text;this.toastTime=duration;},
    particle(x,y,color,count=1) {count=this.lowQuality?Math.ceil(count/3):count;for(let i=0;i<count&&this.particles.length<(this.lowQuality?40:120);i++) {const p=particlePool.pop()||{};p.x=x;p.y=y;p.vx=(Math.random()-.5)*60;p.vy=-20-Math.random()*55;p.life=.3+Math.random()*.3;p.color=color;this.particles.push(p);}},
    dust(x,y,count,color=P.concreteLight) {this.particle(x,y,color,count);},
    saveHighscore() {if(this.score<=this.highscore)return;this.highscore=this.score;try{localStorage.setItem('hans-networx-highscore',String(this.highscore));}catch(_){ /* Saving is optional when storage is disabled. */ }},
    pause() {if(this.state!=='playing')return;this.pauseTitle=this.pauseCount++===0?'Auch der Obmann braucht mal Pause':'Pause';A.pause(true);I.clear();this.setState('pause');syncVolumes();},
    autoPause() {if(this.state==='playing')this.pause();A.pause(true);A.suspend();updateWakeLock();},
    resume() {A.unlock();A.pause(false);I.clear();this.setState('playing');if(this.rotationBlocked)A.pause(true);},
    title() {this.saveHighscore();A.setTrack(null);A.pause(false);I.clear();this.camera=0;this.level=H.Levels[0];this.setState('title');},
    gameOver() {this.saveHighscore();A.setTrack(null);A.sfx('gameOver');this.setState('gameOver');},
    retry() {
      this.hans=new H.Hans(this.checkpoint.x,this.checkpoint.y);this.hans.invulnerable=1.5;
      // Keep collected objects and score: retries never duplicate a pickup reward.
      this.enemies=this.level.enemies.map((d,i)=>new H.Enemy(d,i));
      this.bubbles=new H.Bubbles();this.particles=[];
      if(this.boss&&!this.boss.cry)this.boss=this.createBoss();
      this.carts=new H.CartSpawner(this.level,this.checkpoint.x);
      this.updateCamera();
      this.setState('playing');A.pause(this.rotationBlocked);A.setTrack(this.levelTrack());
    },
    finishLevel() {const final=this.levelIndex===H.Levels.length-1;this.saveHighscore();A.setTrack(null);A.sfx(final?'victory':'levelEnd');this.setState(final?'end':'levelEnd');},
    update(dt) {
      if(this.rotationBlocked||document.hidden)return;
      this.time+=dt;this.transition=Math.max(0,this.transition-dt);
      if(I.pressed('mute')) {A.toggleMute();if(H.Mobile)H.Mobile.syncState();}
      if(this.state==='playing') {
        if(I.pressed('pause')){this.pause();return;}
        this.elapsed+=dt;this.toastTime=Math.max(0,this.toastTime-dt);this.shake=Math.max(0,this.shake-dt);
        this.hans.update(dt,this);
        if(this.state!=='playing')return;
        this.updateCamera();
        for(const enemy of this.enemies) if(!enemy.gone&&enemy.x>this.logicCamera-100&&enemy.x<this.logicCamera+580) enemy.update(dt,this);
        for(const item of this.items) item.update(this);
        for(const c of this.level.checkpoints) {
          if(Math.abs(this.hans.x-c.x)<22&&Math.abs(this.hans.y-c.y)<38&&!this.visitedCheckpoints.has(c.id)) {
            this.visitedCheckpoints.add(c.id);this.checkpointId=c.id;this.checkpoint={x:c.x,y:216};A.sfx('checkpoint');this.toast('Patchfeld aktiv. Durchatmen!');this.dust(c.x+8,c.y+10,12,P.orange);
          }
        }
        if(this.boss) this.boss.update(dt,this);
        if(this.state!=='playing')return;
        this.carts.update(dt,this);
        this.bubbles.update(dt,this);
        let live=0;
        for(const p of this.particles){p.life-=dt;if(p.life<=0){particlePool.push(p);continue;}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=130*dt;this.particles[live++]=p;}
        this.particles.length=live;
        if(this.hans.x>=this.level.goal.x-10&&(!this.boss||this.boss.cry)) {this.goalWait+=dt;if(this.goalWait>.25)this.finishLevel();}
        return;
      }
      if(this.state==='pause'&&I.pressed('pause')) {this.resume();return;}
      if(this.state==='controls'&&I.pressed('pause')) {this.backFromControls();return;}
      const count=this.menuActions().length;
      if(I.pressed('down')||I.pressed('right'))this.selected=(this.selected+1)%count;
      if(I.pressed('up')||I.pressed('left'))this.selected=(this.selected+count-1)%count;
      if(H.Mobile&&(I.pressed('down')||I.pressed('right')||I.pressed('up')||I.pressed('left')))H.Mobile.syncSelection();
      if(I.pressed('confirm')||(I.pressed('jump')&&!I.pressed('up'))||I.pressed('attack')) {const fn=this.menuActions()[this.selected];if(fn)fn();}
    },
    menuActions() {
      if(this.state==='title')return [()=>this.start(),()=>this.showControls()];
      if(this.state==='pause')return [()=>this.resume(),()=>this.showControls(),()=>this.title()];
      if(this.state==='controls')return [()=>this.backFromControls()];
      if(this.state==='gameOver')return [()=>this.retry(),()=>this.title()];
      if(this.state==='levelEnd')return [()=>this.startLevel(this.levelIndex+1),()=>this.title()];
      if(this.state==='end')return [()=>this.start(),()=>this.title()];
      return [];
    },
    showControls() {this.controlsReturn=this.state;this.setState('controls');},
    backFromControls() {this.setState(this.controlsReturn||'title');},
    pointer(x,y) {
      if(this.state==='playing') {if(!I.touch()){if(x>=444&&y<32)this.pause();else if(x>=416&&y<32)A.toggleMute();}return;}
      const button=this.buttons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
      if(button) {this.selected=button.index;const fn=this.menuActions()[button.index];if(fn)fn();}
    },
    panel(x,y,w,h) {ctx.fillStyle=P.ink;ctx.fillRect(x-3,y-3,w+6,h+6);ctx.fillStyle=P.cream;ctx.fillRect(x,y,w,h);ctx.fillStyle=P.wood;ctx.fillRect(x+4,y+4,w-8,1);ctx.fillRect(x+4,y+h-5,w-8,1);},
    button(label,x,y,w,index) {
      const active=index===this.selected;
      ctx.fillStyle=P.ink;ctx.fillRect(x,y,w,22);ctx.fillStyle=active?P.orange:P.concreteLight;ctx.fillRect(x+1,y+1,w-2,18);ctx.fillStyle=active?P.orangeDark:P.concrete;ctx.fillRect(x+1,y+19,w-2,2);
      S.text(ctx,(active?'> ':'')+label,x+w/2,y+7,{color:P.ink,align:'center'});this.buttons.push({x,y,w,h:22,index});
    },
    drawTitle() {
      this.level=H.Levels[0];S.background(ctx,this.level,0,this.time);
      // A little stage: the same sprites and desks that appear in the game.
      ctx.fillStyle=P.wood;ctx.fillRect(0,243,480,27);ctx.fillStyle=P.woodLight;ctx.fillRect(0,240,480,4);
      for(let x=0;x<480;x+=16)S.tile(ctx,'ground',x,254,x/16);
      S.decoration(ctx,{type:'rack',x:23,y:157,w:26,h:83},this.time);
      S.decoration(ctx,{type:'crate',x:403,y:220,w:30,h:20},this.time);
      ctx.save();ctx.translate(58,169);ctx.scale(3,3);S.draw(ctx,'hans',0,0,{frame:Math.floor(this.time*2)%2,facing:1});ctx.restore();
      ctx.save();ctx.translate(363,190);ctx.scale(2,2);S.draw(ctx,'walker',0,0,{facing:-1,cry:false});ctx.restore();
      if(H.Mobile&&H.Mobile.isMobile())return;
      this.panel(109,37,262,190);
      S.text(ctx,'VEREINSABEND · DAS SPIEL',240,51,{color:P.wood,align:'center'});
      // Outline built with integer pixels, never a blur or glow.
      for(const [ox,oy] of [[-2,0],[2,0],[0,-2],[0,2]])S.text(ctx,'Hans-networX',240+ox,72+oy,{scale:3,color:P.ink,align:'center'});
      S.text(ctx,'Hans-networX',240,72,{scale:3,color:P.orange,align:'center'});
      S.text(ctx,'Der Obmann kämpft sich',240,106,{color:P.ink,align:'center'});
      S.text(ctx,'durch Halle, Platz und Großmarkt',240,117,{color:P.ink,align:'center'});
      S.text(ctx,'Drei Levels. Ein Kabel. Viele Nörgler.',240,137,{color:P.wood,align:'center'});
      this.button('Spiel starten',154,155,172,0);this.button('Steuerung',154,182,172,1);
      S.text(ctx,'Highscore '+String(this.highscore).padStart(6,'0'),240,212,{color:P.wood,align:'center'});
      S.text(ctx,'Eine fiktive Fan-Hommage',240,250,{color:P.cream,align:'center'});
      S.text(ctx,'Enter / Tippen',469,258,{color:P.cream,align:'right'});
    },
    drawWorld() {
      S.background(ctx,this.level,this.camera,this.lowQuality?0:this.time);
      ctx.save();ctx.translate(-Math.floor(this.camera),0);
      if(this.shake>0)ctx.translate((Math.floor(this.time*90)%3)-1,(Math.floor(this.time*70)%3)-1);
      for(const d of this.sceneDecorations) if(d.x+(d.w||100)>this.camera-20&&d.x<this.camera+this.viewWidth+20)S.decoration(ctx,this.boss&&this.boss.cry&&d.text==='BELEGT'?{...d,text:'FREI'}:d,this.lowQuality?0:this.time);
      for(const p of this.platforms) {
        if(p.x+p.w<this.camera||p.x>this.camera+this.viewWidth)continue;
        const begin=Math.max(p.x,Math.floor((this.camera-p.x)/16)*16+p.x);
        if(p.type==='ground') {for(let x=begin;x<p.x+p.w&&x<this.camera+this.viewWidth+16;x+=16)for(let y=p.y;y<270;y+=16)S.tile(ctx,this.levelIndex===1?'grass':'ground',x,y,Math.floor(x/16));}
        else {
          ctx.fillStyle=P.ink;ctx.fillRect(p.x,p.y,p.w,p.h);ctx.fillStyle=P.woodLight;ctx.fillRect(p.x,p.y,p.w,3);ctx.fillStyle=P.wood;ctx.fillRect(p.x+2,p.y+3,p.w-4,p.h-4);
          ctx.fillStyle=P.wood;ctx.fillRect(p.x+5,p.y+p.h,4,Math.min(240-p.y-p.h,30));ctx.fillRect(p.x+p.w-9,p.y+p.h,4,Math.min(240-p.y-p.h,30));
          if(this.levelIndex===0) for(let x=p.x+16;x<p.x+p.w-12;x+=39) {ctx.fillStyle=P.ink;ctx.fillRect(x,p.y-21,23,16);ctx.fillRect(x+10,p.y-5,3,5);ctx.fillStyle=P.concreteLight;ctx.fillRect(x+2,p.y-19,19,12);ctx.fillStyle=P.blue;ctx.fillRect(x+4,p.y-17,14,8);ctx.fillStyle=P.cream;ctx.fillRect(x+5,p.y-16,8,1);ctx.fillRect(x+5,p.y-13,5,1);}
          if(this.level.theme==='market') {ctx.fillStyle=P.concrete;ctx.fillRect(p.x+3,p.y+3,p.w-6,3);ctx.fillStyle=P.orange;ctx.fillRect(p.x+9,p.y+1,13,2);}
        }
      }
      for(const c of this.level.checkpoints) {
        if(c.x<this.camera-20||c.x>this.camera+this.viewWidth+10)continue;
        S.draw(ctx,'checkpoint',c.x,c.y,{frame:this.visitedCheckpoints.has(c.id)?1:0});
        S.text(ctx,this.visitedCheckpoints.has(c.id)?'Aktiv':'Patchfeld',c.x+8,c.y-11,{color:this.visitedCheckpoints.has(c.id)?P.orangeDark:P.ink,align:'center'});
      }
      // Door is a goal, not an extra collidable obstacle.
      const gx=this.level.goal.x;
      ctx.fillStyle=P.ink;ctx.fillRect(gx-4,186,32,54);
      const open=this.boss&&this.boss.cry;
      ctx.fillStyle=this.boss&&!this.boss.cry?P.wood:P.orangeDark;ctx.fillRect(gx,190,open?5:24,50);ctx.fillStyle=P.cream;ctx.fillRect(gx+(open?2:18),215,3,3);
      if(this.levelIndex===1)S.text(ctx,this.boss&&!this.boss.cry?'BELEGT':'FREI',gx+12,175,{color:P.ink,align:'center'});
      else S.text(ctx,'Ausgang',gx+12,175,{color:P.ink,align:'center'});
      if(this.level.theme==='market'&&this.boss&&this.boss.cry){
        // This victory note is the cashier's receipt, distinct from the menu Easter egg.
        const checkout=this.level.decorations.find(d=>d.type==='checkout');
        if(checkout){const px=checkout.x+Math.round((checkout.w||96)*.37),py=checkout.y+1;ctx.fillStyle=P.cream;ctx.fillRect(px,py,18,8);ctx.fillStyle=P.wood;ctx.fillRect(px+3,py+2,11,1);ctx.fillRect(px+3,py+5,8,1);}
        const nx=this.level.goal.x-252,ny=139;ctx.fillStyle=P.ink;ctx.fillRect(nx-2,ny-2,258,30);ctx.fillStyle=P.cream;ctx.fillRect(nx,ny,254,26);
        S.text(ctx,'Rechnungsabschluss:',nx+127,ny+5,{color:P.ink,align:'center'});S.text(ctx,'geprüft und genehmigt',nx+127,ny+15,{color:P.wood,align:'center'});
      }
      for(const item of this.items)if(item.x>this.camera-20&&item.x<this.camera+this.viewWidth+20)item.draw(ctx,this.time);
      for(const enemy of this.enemies)if(!enemy.gone&&enemy.x>this.camera-30&&enemy.x<this.camera+this.viewWidth+30)enemy.draw(ctx,this.time,this.level);
      this.carts.draw(ctx,this);
      if(this.boss)this.boss.draw(ctx,this.time);
      this.hans.draw(ctx,this.time);
      for(const p of this.particles){ctx.fillStyle=p.color;ctx.fillRect(Math.round(p.x),Math.round(p.y),2,2);}
      this.bubbles.draw(ctx,this);ctx.restore();this.drawHUD();
      this.carts.drawWarnings(ctx,this);
      if(this.toastTime>0) {
        if(H.Mobile&&H.Mobile.isMobile()){
          const scale=Math.max(1,Math.ceil(12/(7*this.displayScale))),maxWidth=Math.floor((this.viewWidth-24)/scale),y=Math.ceil(66/this.displayScale);
          if(this.cachedToast!==this.toastText||this.cachedToastWidth!==maxWidth){this.cachedToast=this.toastText;this.cachedToastWidth=maxWidth;this.toastLines=S.linesFor(this.toastText,maxWidth);}
          ctx.fillStyle=P.ink;ctx.fillRect(6,y,this.viewWidth-12,this.toastLines.length*9*scale+8);
          this.toastLines.forEach((line,i)=>S.text(ctx,line,this.viewWidth/2,y+4+i*9*scale,{scale,color:P.cream,align:'center'}));
        }else{const w=S.width(this.toastText)+18;ctx.fillStyle=P.ink;ctx.fillRect(Math.round((480-w)/2),window.innerWidth<480?51:46,w,17);S.text(ctx,this.toastText,240,window.innerWidth<480?56:51,{color:P.cream,align:'center'});}
      }
      if(this.elapsed<8&&this.levelIndex===0&&!(H.Mobile&&H.Mobile.isMobile())) {ctx.fillStyle=P.cream;ctx.fillRect(96,252,288,14);S.text(ctx,I.touch()?'Zweimal Springen = Doppelsprung':'A/D Laufen  ·  Leertaste Springen  ·  X Kabel',240,256,{color:P.ink,align:'center'});}
    },
    drawHUD() {
      if(H.Mobile&&H.Mobile.isMobile()){H.Mobile.updateHUD();this.drawBossHUD();return;}
      if(window.innerWidth<480) {this.drawPortraitHUD();return;}
      ctx.fillStyle=P.ink;ctx.fillRect(0,0,480,35);ctx.fillStyle=P.wood;ctx.fillRect(0,34,480,1);
      for(let i=0;i<5;i++) {if(i<this.hans.hearts)S.draw(ctx,'heart',10+i*13,10);else{ctx.fillStyle=P.concrete;ctx.fillRect(10+i*13,11,8,6);ctx.fillStyle=P.ink;ctx.fillRect(11+i*13,12,6,4);}}
      S.text(ctx,String(this.score).padStart(6,'0'),90,7,{color:P.orange});S.text(ctx,'Punkte',90,20,{color:P.cream});
      S.text(ctx,'Switches '+this.switches+'/'+this.totalSwitches,154,13,{color:P.orange});
      S.text(ctx,this.level.shortName||this.level.name,271,7,{color:P.cream});S.text(ctx,'Level '+(this.levelIndex+1)+' / '+H.Levels.length,271,20,{color:P.concreteLight});
      S.text(ctx,A.isMuted()?'X':'♪',424,13,{color:P.orange});ctx.fillStyle=P.cream;ctx.fillRect(453,11,3,12);ctx.fillRect(460,11,3,12);
      const progress=Math.max(0,Math.min(1,this.hans.x/(this.level.width-100)));ctx.fillStyle=P.orange;ctx.fillRect(0,33,Math.round(480*progress),1);
      this.drawBossHUD();
    },
    drawBossHUD() {
      if(!this.boss||!this.boss.active||this.boss.cry)return;
      ctx.fillStyle=P.ink;ctx.fillRect(this.viewWidth/2-112,69,224,19);S.text(ctx,this.boss.name||'Oberfan',this.viewWidth/2-106,74,{color:P.cream});ctx.fillStyle=P.wood;ctx.fillRect(this.viewWidth/2-30,74,136,7);ctx.fillStyle=P.red;ctx.fillRect(this.viewWidth/2-30,74,Math.round(136*this.boss.hp/this.boss.maxHp),7);
    },
    drawPortraitHUD() {
      // Two rows and larger glyphs retain legibility in narrow portrait viewports.
      ctx.fillStyle=P.ink;ctx.fillRect(0,0,480,49);
      for(let i=0;i<5;i++){ctx.save();ctx.translate(10+i*20,7);ctx.scale(2,2);if(i<this.hans.hearts)S.draw(ctx,'heart',0,0);else{ctx.fillStyle=P.concrete;ctx.fillRect(0,1,8,6);ctx.fillStyle=P.ink;ctx.fillRect(1,2,6,4);}ctx.restore();}
      S.text(ctx,String(this.score).padStart(6,'0'),124,7,{color:P.orange,scale:2});
      S.text(ctx,'Punkte',206,12,{color:P.cream});
      S.text(ctx,this.level.shortName||this.level.name,10,30,{color:P.cream,scale:2});
      S.text(ctx,'Switches',267,7,{color:P.orange});S.text(ctx,this.switches+'/'+this.totalSwitches,267,24,{color:P.orange,scale:2});
      S.text(ctx,A.isMuted()?'X':'♪',424,14,{color:P.orange,scale:2});ctx.fillStyle=P.cream;ctx.fillRect(453,11,3,16);ctx.fillRect(460,11,3,16);
      ctx.fillStyle=P.orange;ctx.fillRect(0,48,Math.round(480*Math.min(1,this.hans.x/(this.level.width-100))),1);
      S.text(ctx,(this.levelIndex+1)+'/'+H.Levels.length,380,32,{color:P.concreteLight});this.drawBossHUD();
    },
    drawControls() {
      this.panel(32,23,416,226);S.text(ctx,'Steuerung',240,37,{color:P.ink,scale:2,align:'center'});
      const rows=[['Laufen','Pfeile links/rechts oder A / D'],['Springen','Leertaste, Pfeil hoch oder W'],['Doppelsprung','In der Luft erneut springen'],['Ducken','Pfeil runter oder S'],['Kabel schwingen','X, J oder Enter'],['Nach oben schlagen','Oben halten + Kabel'],['Pause / Ton','P oder Esc / M']];
      rows.forEach((r,i)=>{S.text(ctx,r[0],47,66+i*17,{color:P.wood});S.text(ctx,r[1],178,66+i*17,{color:P.ink});});
      S.text(ctx,'Touch: Pfeile links, Springen + Peitsche rechts.',240,193,{color:P.ink,align:'center'});
      S.text(ctx,'Großmarkt: Wagen überspringen, Mappen wegschlagen.',240,204,{color:P.wood,align:'center'});this.button('Zurück',179,220,122,0);
    },
    drawPause() {
      this.panel(63,49,354,183);
      S.text(ctx,this.pauseTitle,240,64,{color:P.ink,scale:this.pauseTitle==='Pause'?2:1,align:'center'});
      S.text(ctx,'Kabel ablegen. Schultern lockern.',240,89,{color:P.wood,align:'center'});
      this.button('Weiter',164,108,152,0);
      this.button('Steuerung',164,179,152,1);this.button('Zum Titel',164,205,152,2);
      S.text(ctx,'M = '+(A.isMuted()?'Ton einschalten':'Stumm schalten'),240,239,{color:P.cream,align:'center'});
    },
    drawResult() {
      const over=this.state==='gameOver',end=this.state==='end';
      this.panel(76,49,328,183);
      S.text(ctx,over?'Game Over':end?'Feierabend!':'Level geschafft!',240,67,{color:over?P.red:P.orangeDark,scale:2,align:'center'});
      S.text(ctx,over?'Zu viele Beschwerden auf einmal.':end?'Der Rechnungsabschluss ist durch.':this.levelIndex===0?'Die Halle läuft. Hans läuft weiter.':'Kabine frei. Fast Feierabend!',240,95,{color:P.ink,align:'center'});
      S.text(ctx,over?'Am Patchfeld geht es weiter.':end?'Hans darf endlich duschen.':this.levelIndex===0?'Nächster Halt: der Sportplatz.':'Vorher noch Einkauf und Abrechnung.',240,107,{color:P.wood,align:'center'});
      S.text(ctx,'Punkte '+this.score+'    Highscore '+this.highscore,240,128,{color:P.ink,align:'center'});
      if(!over)S.text(ctx,'Switches '+this.switches+'/'+this.totalSwitches+'    Bonus '+this.bonus,240,143,{color:P.wood,align:'center'});
      this.button(over?'Nochmal':end?'Neue Runde':this.levelIndex===0?'Zum Sportplatz':'Zum Großmarkt',150,165,180,0);this.button('Zum Titel',150,194,180,1);
    },
    render() {
      ctx.imageSmoothingEnabled=false;this.buttons.length=0;
      if(this.state==='title')this.drawTitle();
      else {
        if(this.hans&&!(this.state==='controls'&&this.controlsReturn==='title'))this.drawWorld();else S.background(ctx,H.Levels[0],0,this.time);
        if(this.state!=='playing') {ctx.fillStyle=P.ink;ctx.globalAlpha=.36;ctx.fillRect(0,0,this.viewWidth,270);ctx.globalAlpha=1;
          if(!(H.Mobile&&H.Mobile.isMobile())){if(this.state==='controls')this.drawControls();else if(this.state==='pause')this.drawPause();else this.drawResult();}}
      }
      if(this.transition>0){ctx.fillStyle=P.cream;ctx.globalAlpha=this.transition/.14*.25;ctx.fillRect(0,0,this.viewWidth,270);ctx.globalAlpha=1;}
    }
  };
  function syncVolumes() {const v=A.getVolumes();document.getElementById('music-volume').value=v.music;document.getElementById('effects-volume').value=v.effects;}
  for(const id of ['music-volume','effects-volume'])document.getElementById(id).addEventListener('input',()=>A.setVolumes(Number(document.getElementById('music-volume').value),Number(document.getElementById('effects-volume').value)));
  let wakeLock=null,wakePending=false;
  function wantsWakeLock() {return H.Mobile&&H.Mobile.isMobile()&&game.state==='playing'&&!game.rotationBlocked&&!document.hidden;}
  async function updateWakeLock() {
    if(!wantsWakeLock()) {if(wakeLock){const lock=wakeLock;wakeLock=null;try{await lock.release();}catch(_){}}return;}
    if(wakeLock||wakePending||!navigator.wakeLock)return;
    wakePending=true;
    try {const lock=await navigator.wakeLock.request('screen');if(!wantsWakeLock()){await lock.release();}else{wakeLock=lock;lock.addEventListener('release',()=>{if(wakeLock===lock)wakeLock=null;});}}catch(_){ /* Unsupported, battery saver or insecure origin: gameplay continues. */ }
    finally{wakePending=false;}
  }
  function resize() {
    const stage=document.getElementById('stage');
    const mobile=H.Mobile&&H.Mobile.isMobile(),style=getComputedStyle(stage);
    const width=stage.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight),height=stage.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
    const portrait=mobile&&H.Mobile.portrait(),wasBlocked=game.rotationBlocked;
    game.rotationBlocked=Boolean(portrait&&game.state==='playing');
    if(game.rotationBlocked&&!wasBlocked){I.clear();A.pause(true);game.announce('Bitte Gerät drehen');}
    if(!game.rotationBlocked&&wasBlocked&&game.state==='playing'&&!document.hidden){A.unlock();A.pause(false);}
    const world=game.hans&&game.state!=='title'&&!(game.state==='controls'&&game.controlsReturn==='title');
    game.viewWidth=mobile&&!portrait&&world?Math.max(480,Math.min(576,Math.floor(width/height*270))):480;
    if(canvas.width!==game.viewWidth)canvas.width=game.viewWidth;
    // Native pixel buffer is at most 576×270, independent of devicePixelRatio.
    // Mobile fits fractionally; desktop retains its original integer scaling.
    const fit=Math.min(width/game.viewWidth,height/270),scale=mobile?fit:width<480?width/480:Math.max(1,Math.floor(fit));
    game.displayScale=scale;canvas.style.width=game.viewWidth*scale+'px';canvas.style.height=270*scale+'px';
    if(game.hans)game.updateCamera();
    // Native range controls stay inside the pixel menu at every integer scale.
    const r=canvas.getBoundingClientRect(),sr=stage.getBoundingClientRect();
    settings.style.setProperty('--ui-scale',r.width/480);
    settings.style.width=String(r.width*220/480)+'px';settings.style.left=String(r.left-sr.left+r.width/2)+'px';settings.style.top=String(r.top-sr.top+r.height*133/270)+'px';settings.style.fontSize=Math.max(10,r.width*7/480)+'px';
    settings.querySelectorAll('input').forEach(el=>{el.style.width=String(r.width*150/480)+'px';el.style.height=String(r.width*13/480)+'px';});
    settings.querySelectorAll('label').forEach(el=>{el.style.margin=String(r.width*2/480)+'px 0';el.style.height=String(r.width*16/480)+'px';});
    if(H.Mobile)H.Mobile.syncState();updateWakeLock();
  }
  I.onGesture=()=>{if(H.Mobile&&H.Mobile.isMobile())A.useMobileDefaults();A.unlock();updateWakeLock();};I.onPointer=(x,y)=>game.pointer(x,y);
  addEventListener('resize',resize);addEventListener('orientationchange',resize);addEventListener('hans-input-mode',resize);if(window.visualViewport)visualViewport.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{previous=performance.now();accumulator=0;updateWakeLock();});
  addEventListener('pagehide',()=>{I.clear();game.autoPause();});
  resize();syncVolumes();game.announce('Hans-networX. Drei Levels. Enter oder Spiel starten drücken.');
  // Fixed 60 Hz simulation. Catch-up is bounded after backgrounding a browser tab.
  let previous=performance.now(),accumulator=0,qualityTime=0,qualityFrames=0,slowWindows=0;
  game.performance={fps:60,lowQuality:false};
  function frame(now) {
    const delta=Math.max(0,(now-previous)/1000);previous=now;
    if(!document.hidden){
      if(game.state==='playing'&&!game.rotationBlocked){
        qualityTime+=delta;qualityFrames++;
        if(qualityTime>=2){game.performance.fps=qualityFrames/qualityTime;slowWindows=game.performance.fps<50?slowWindows+1:0;if(slowWindows>=2){game.lowQuality=true;game.performance.lowQuality=true;}qualityTime=0;qualityFrames=0;}
      }else{qualityTime=0;qualityFrames=0;slowWindows=0;}
      accumulator+=Math.min(.1,delta);while(accumulator>=1/60){game.update(1/60);I.endStep();accumulator-=1/60;}game.render();
    }else accumulator=0;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}());
