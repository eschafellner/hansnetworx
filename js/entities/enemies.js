(function () {
  'use strict';
  const H=window.HN;
  H.Enemy=class {
    constructor(data,index) {Object.assign(this,{w:16,h:24,vx:0,vy:0,facing:index%2?1:-1,grounded:false,cry:false,gone:false,timer:1+(index%4)*.35,lastAttack:-1,bubble:0},data);this.home=this.x;this.left=data.left??this.x-70;this.right=data.right??this.x+70;}
    update(dt,g) {
      this.timer-=dt;this.bubble=Math.max(0,this.bubble-dt);
      if(this.cry) {
        // Losing their temper does not switch off gravity: finish the current
        // jump, land on platforms and keep running harmlessly off their edges.
        if(this.cans&&this.cans.length){for(const c of this.cans){c.vy+=450*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;}this.cans=this.cans.filter(c=>c.y<236);}
        this.vx=this.facing*155;H.Physics.move(this,dt,g.platforms);
        if(Math.floor(g.time*16)%3===0) g.particle(this.x+8,this.y+8,H.P.blue,1);
        if(this.x<(g.logicCamera??g.camera)-60||this.x>(g.logicCamera??g.camera)+540||this.y>300) this.gone=true;
        return;
      }
      if(this.kind==='thrower'){this.updateThrower(dt,g);}
      const speed=this.kind==='jumper'?30:this.kind==='thrower'?0:32;
      if(this.grounded&&speed) {
        if((this.x<=this.left&&this.facing<0)||(this.x>=this.right&&this.facing>0)||!H.Physics.groundAt(g.platforms,this.x+(this.facing>0?20:-4),this.y+24)) this.facing*=-1;
        if(this.kind==='jumper'&&this.timer<=0) {this.vy=-205;this.facing=g.hans.x>this.x?1:-1;this.timer=1.8;}
      }
      this.vx=this.facing*speed;
      H.Physics.move(this,dt,g.platforms);
      if(this.y>300) this.gone=true;
      const attack=g.hans.attackBox();
      if(attack&&this.lastAttack!==g.hans.attackId&&H.Physics.overlap(attack,this)) {this.lastAttack=g.hans.attackId;this.cry=true;this.bubble=0;this.cue=0;this.facing=g.hans.attackFacing??g.hans.facing;g.shake=.075;if(g.stats)g.stats.guestsHit++;if(g.hitStop!==undefined)g.hitStop=Math.max(g.hitStop,.05);H.Audio.sfx('hit');H.Audio.sfx('cry');g.dust(this.x+8,this.y+8,6);return;}
      const hurtbox=g.hans.hurtBox?g.hans.hurtBox():g.hans;
      if(H.Physics.overlap(this,hurtbox)) g.hans.hurt(g,false,this);
    }
    // Beer thrower: stands still, announces each throw and lobs a can at Hans.
    // Cans can be whipped back; then they are harmless and fly off.
    updateThrower(dt,g) {
      this.cans=this.cans||[];this.cue=Math.max(0,(this.cue||0)-dt);
      const dx=g.hans.x-this.x;
      if(this.grounded)this.facing=dx<0?-1:1;
      if(!this.cue&&this.timer<=0&&Math.abs(dx)<230&&Math.abs(dx)>24){this.cue=.55;this.timer=2.6;this.throwPending=true;}
      if(this.throwPending&&this.cue<=0){
        this.throwPending=false;const t=.95;
        this.cans.push({x:this.x+4,y:this.y+2,w:7,h:8,vx:Math.max(-170,Math.min(170,dx/t)),vy:-230,reflected:false,dead:false,spin:0});
        H.Audio.sfx('whip');
      }
      const box=g.hans.attackBox(),body=g.hans.hurtBox?g.hans.hurtBox():g.hans;
      for(const c of this.cans){
        c.vy+=450*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.spin+=dt;
        if(box&&!c.reflected&&H.Physics.overlap(box,c)){c.reflected=true;c.vx=(g.hans.attackFacing??g.hans.facing)*220;c.vy=-120;H.Audio.sfx('hit');g.shake=.05;}
        if(!c.reflected&&H.Physics.overlap(c,body)){c.dead=true;g.hans.hurt(g,false,c);}
        if(c.y>=232&&c.vy>0){c.dead=true;g.dust(c.x+3,236,3,H.P.orangeLight);}
      }
      this.cans=this.cans.filter(c=>!c.dead&&c.y<280);
    }
    drawCans(ctx,P) {
      if(!this.cans)return;
      for(const c of this.cans){const x=Math.round(c.x),y=Math.round(c.y);ctx.fillStyle=P.ink;ctx.fillRect(x,y,7,8);ctx.fillStyle=c.reflected?P.cream:P.orange;ctx.fillRect(x+1,y+1,5,6);ctx.fillStyle=P.concreteLight;ctx.fillRect(x+1,y+1,5,1);
        if(c.reflected){ctx.fillStyle=P.cream;const d=c.vx<0?-1:1;ctx.fillRect(x+(d>0?9:-6),y+3,4,1);ctx.fillRect(x+(d>0?11:-6),y+2,1,3);}}
    }
    draw(ctx,time,level) {
      const P=H.P,thrower=this.kind==='thrower';
      H.Sprites.draw(ctx,level.theme==='market'?'customer':level.id===2?'fan':thrower?'walker':this.kind,Math.round(this.x),Math.round(this.y),{frame:thrower&&!this.cry?0:Math.floor(time*(this.cry?14:6))%4,facing:this.facing,cry:this.cry});
      if(thrower&&!this.cry){
        // Raised can and "!" announce the throw; the orange cap marks the role.
        const x=Math.round(this.x),y=Math.round(this.y);ctx.fillStyle=P.ink;ctx.fillRect(x+2,y-3,12,3);ctx.fillStyle=P.orange;ctx.fillRect(x+3,y-2,10,1);
        if(this.cue>0){ctx.fillStyle=P.ink;ctx.fillRect(x+(this.facing>0?12:-3),y-10,7,8);ctx.fillStyle=P.orange;ctx.fillRect(x+(this.facing>0?13:-2),y-9,5,6);H.Sprites.text(ctx,'!',x+8,y-20,{color:P.orange,align:'center'});}
      }
      this.drawCans(ctx,P);
    }
  };
}());
