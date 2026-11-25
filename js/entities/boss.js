(function () {
  'use strict';
  const H=window.HN;
  H.Boss=class {
    constructor(d) {Object.assign(this,{w:32,h:40,vx:0,vy:0,facing:-1,grounded:false,invulnerable:0,lastAttack:-1,timer:1.5,jumpTimer:2.4,hp:8,maxHp:8,cry:false,gone:false,active:false,balls:[]},d);}
    update(dt,g) {
      if(this.gone) return;
      this.invulnerable=Math.max(0,this.invulnerable-dt);
      if(this.cry) {
        // The defeated Oberfan also finishes his jump before fleeing right.
        this.vx=145;H.Physics.move(this,dt,g.platforms);
        if(this.x>g.level.width+25||this.y>300) this.gone=true;
        return;
      }
      if(!this.active&&g.hans.x>this.left-180) {this.active=true;H.Audio.setTrack('boss');g.toast('Oberfan: Die Kabine ist BELEGT!',3);}
      if(!this.active) return;
      this.timer-=dt;this.jumpTimer-=dt;
      const angry=this.hp<=4;
      this.vx=this.facing*(angry?62:42);
      if(this.x<this.left) this.facing=1;if(this.x>this.right) this.facing=-1;
      if(this.jumpTimer<=0&&this.grounded) {this.vy=angry?-235:-205;this.jumpTimer=angry?2:2.8;}
      H.Physics.move(this,dt,g.platforms);
      this.throwCue=this.timer<=.55;
      if(this.timer<=0) {this.throwCue=false;const dir=g.hans.x<this.x?-1:1;this.balls.push({x:this.x+12,y:this.y+10,w:9,h:9,vx:dir*(angry?145:115),vy:-100,reflected:false});this.timer=angry?1.35:1.9;}
      const box=g.hans.attackBox();
      if(box&&this.lastAttack!==g.hans.attackId&&H.Physics.overlap(box,this)) {this.lastAttack=g.hans.attackId;this.hit(g);}
      if(this.cry) return;
      if(H.Physics.overlap(this,g.hans)) g.hans.hurt(g,false,this);
      const body=g.hans.hurtBox?g.hans.hurtBox():g.hans;
      for(const b of this.balls) {
        b.vy+=340*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
        if(b.y>230) {b.y=230;b.vy=-Math.abs(b.vy)*.6;}
        if(box&&!b.reflected&&H.Physics.overlap(box,b)) {b.reflected=true;b.vx=(g.hans.attackFacing??g.hans.facing)*235;b.vy=-65;H.Audio.sfx('hit');g.shake=.06;}
        if(b.reflected&&H.Physics.overlap(b,this)) {b.dead=true;this.hit(g);if(this.cry)return;}
        if(!b.reflected&&H.Physics.overlap(b,body)) {b.dead=true;g.hans.hurt(g,false,b);}
      }
      this.balls=this.balls.filter(b=>!b.dead&&b.x>this.left-500&&b.x<g.level.width+40);
    }
    hit(g) {
      if(this.invulnerable>0||this.cry) return;
      this.hp--;this.invulnerable=.65;g.shake=.2;if(g.hitStop!==undefined)g.hitStop=Math.max(g.hitStop,.08);H.Audio.sfx('bossHit');g.dust(this.x+16,this.y+15,8,H.P.orange);
      if(this.hp===4){g.toast('Oberfan wird wütend! Jetzt schneller.',2.5);if(g.flash!==undefined)g.flash=.3;g.dust(this.x+16,this.y,14,H.P.red);}
      if(this.hp<=0) {this.cry=true;this.facing=1;this.balls=[];g.bubbles.current=null;H.Audio.sfx('cry');H.Audio.setTrack('field');g.toast('Kabine frei! Zum Eingang rechts.',4);}
    }
    draw(ctx,time) {
      const P=H.P;
      if(!this.gone&&!(this.invulnerable>0&&Math.floor(time*15)%2===0)) H.Sprites.draw(ctx,'boss',Math.round(this.x),Math.round(this.y),{frame:Math.floor(time*7)%4,facing:this.facing,cry:this.cry});
      if(!this.gone&&!this.cry&&this.active){
        // Phase two shows steam; the cue stays fully visible even while blinking.
        if(this.hp<=4&&Math.floor(time*6)%2===0){ctx.fillStyle=P.red;ctx.fillRect(Math.round(this.x)+6,Math.round(this.y)-4,3,3);ctx.fillRect(Math.round(this.x)+23,Math.round(this.y)-6,3,3);}
        if(this.throwCue){const bx=Math.round(this.x+(this.facing>0?28:-6)),by=Math.round(this.y-4);ctx.fillStyle=P.ink;ctx.fillRect(bx,by,9,9);ctx.fillStyle=P.cream;ctx.fillRect(bx+1,by+1,7,7);H.Sprites.text(ctx,'!',Math.round(this.x+16),Math.round(this.y-16),{color:P.orange,align:'center'});}
      }
      for(const b of this.balls) {const x=Math.round(b.x),y=Math.round(b.y);ctx.fillStyle=P.ink;ctx.fillRect(x,y,9,9);ctx.fillStyle=b.reflected?P.orangeLight:P.cream;ctx.fillRect(x+1,y+1,7,7);ctx.fillStyle=P.ink;ctx.fillRect(x+3,y+3,3,3);
        if(b.reflected){const d=b.vx<0?-1:1;ctx.fillStyle=P.cream;ctx.fillRect(d>0?x+11:x-8,y+4,6,1);ctx.fillRect(d>0?x+15:x-8,y+3,1,3);}}
    }
  };
}());
