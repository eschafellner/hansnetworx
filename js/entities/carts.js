/* Reusable, deterministic hazard waves. Each cart gets its own audible and
 * visual warning; the whip never participates in cart collision handling. */
(function () {
  'use strict';
  const H=window.HN;
  H.Cart=class {
    constructor(data,x) {Object.assign(this,{x,y:data.y,w:24,h:16,vx:-Math.abs(data.speed),vy:0,speed:Math.abs(data.speed),grounded:false,gone:false,lane:data.lane||'Boden',endX:data.endX??-100});}
    update(dt,g) {
      if(this.gone)return;
      this.vx=-this.speed;H.Physics.move(this,dt,g.platforms);
      if(this.x+this.w<(g.logicCamera??g.camera)-40||this.y>300||this.x+this.w<this.endX-100){this.gone=true;return;}
      if(H.Physics.overlap(this,g.hans)&&g.hans.invulnerable<=0){g.hans.hurt(g,false,this);H.Audio.sfx('cartImpact');}
    }
    draw(ctx,g) {H.Sprites.draw(ctx,'cart',Math.round(this.x),Math.round(this.y),{frame:Math.floor(g.time*12)%4,facing:-1});}
  };
  H.CartSpawner=class {
    constructor(level,checkpointX=0) {
      this.level=level;this.elapsed=0;this.timeOffset=checkpointX/H.Physics.SPEED;this.carts=[];this.warnings=[];
      this.entries=(level.cartSpawns||[]).map(data=>({...data,count:data.count||1,interval:data.interval||1.8,warning:Math.max(1,data.warning??1.2),triggered:false,scheduled:0,nextAt:0,done:checkpointX>0&&(data.triggerX??data.atTime*H.Physics.SPEED)<=checkpointX+140}));
    }
    update(dt,g) {
      if(g.state&&g.state!=='playing')return;
      if(g.boss&&(g.boss.active||g.boss.cry)) {this.carts=[];this.warnings=[];this.entries.forEach(e=>e.done=true);return;}
      this.elapsed+=dt;
      for(const entry of this.entries){
        if(entry.done)continue;
        if(!entry.triggered&&((entry.triggerX!==undefined&&g.hans.x>=entry.triggerX)||(entry.atTime!==undefined&&this.elapsed+this.timeOffset>=entry.atTime))){entry.triggered=true;entry.nextAt=this.elapsed;}
        if(!entry.triggered)continue;
        while(entry.scheduled<entry.count&&this.elapsed>=entry.nextAt){
          this.warnings.push({id:entry.id+'-'+entry.scheduled,event:entry,y:entry.y,lane:entry.lane||'Boden',remaining:entry.warning});
          H.Audio.sfx('cartRattle');entry.scheduled++;entry.nextAt+=entry.interval;
        }
        if(entry.scheduled===entry.count)entry.done=true;
      }
      for(const warning of this.warnings){
        warning.remaining-=dt;
        if(warning.remaining>0)continue;
        // Never materialize near a player who advanced during a long warning.
        // Raised lanes retain their fixed x only while it remains safely ahead.
        const event=warning.event,reference=g.logicCamera??g.camera,requested=event.spawnX??reference+492;
        const x=Math.max(requested,reference+492,g.hans.x+220);
        // A player may outrun a short raised aisle while a row is announced.
        // Cancel that cart instead of dropping it from an unsupported spawn
        // onto the lower lane under a warning for the wrong height.
        const supported=g.platforms.some(p=>Math.abs(p.y-(event.y+16))<1&&x>=p.x&&x+24<=p.x+p.w);
        if(supported)this.carts.push(new H.Cart(event,x));
      }
      this.warnings=this.warnings.filter(w=>w.remaining>0);
      for(const cart of this.carts)cart.update(dt,g);
      this.carts=this.carts.filter(c=>!c.gone);
    }
    draw(ctx,g) {for(const cart of this.carts)if(cart.x>g.camera-30&&cart.x<g.camera+(g.viewWidth||480)+30)cart.draw(ctx,g);}
    drawWarnings(ctx,g) {
      if((g.state&&g.state!=='playing')||(g.boss&&(g.boss.active||g.boss.cry)))return;
      const P=H.P,S=H.Sprites;
      const lanes=new Map(),mobile=H.Mobile&&H.Mobile.isMobile();let slot=0;
      for(const item of this.warnings.concat(this.carts.filter(c=>c.x>=g.hans.x&&c.x>g.camera+400)))lanes.set(item.lane+'|'+Math.round(item.y),{name:item.lane,y:item.y});
      for(const lane of lanes.values()){
        const warnings=this.warnings.filter(w=>w.lane===lane.name&&Math.abs(w.y-lane.y)<1);
        const approaching=this.carts.filter(c=>c.lane===lane.name&&Math.abs(c.y-lane.y)<1&&c.x>=g.hans.x&&c.x>g.camera+400);
        if(!warnings.length&&!approaching.length)continue;
        const blink=Math.floor(g.time*5)%2===0;
        if(mobile){
          // Mobile: a fixed message band below the HUD, one box per lane, away
          // from the thumb buttons. A small marker at the lane height remains.
          const w=110,edge=g.viewWidth||480,x=Math.round(edge/2-(w+4)+slot*(w+8)),y=g.messageBandY||40;slot++;
          ctx.fillStyle=P.ink;ctx.fillRect(x,y,w,18);ctx.fillStyle=blink?P.orange:P.orangeLight;ctx.fillRect(x+1,y+1,w-2,16);
          S.text(ctx,'Wagen < '+lane.name,x+w/2,y+6,{color:P.ink,align:'center'});
          const ly=Math.max(54,Math.min(224,Math.round(lane.y)-4));ctx.fillStyle=P.ink;ctx.fillRect(edge-14,ly,14,12);ctx.fillStyle=blink?P.orange:P.orangeLight;ctx.fillRect(edge-13,ly+1,12,10);S.text(ctx,'<',edge-7,ly+3,{color:P.ink,align:'center'});
          continue;
        }
        const y=Math.max(54,Math.min(224,Math.round(lane.y)-25));
        const edge=g.viewWidth||480;ctx.fillStyle=P.ink;ctx.fillRect(edge-84,y,84,24);ctx.fillStyle=blink?P.orange:P.orangeLight;ctx.fillRect(edge-82,y+2,80,20);
        S.text(ctx,'Wagen! <',edge-42,y+5,{color:P.ink,align:'center'});
        S.text(ctx,lane.name,edge-42,y+14,{color:P.ink,align:'center'});
      }
    }
  };
}());
