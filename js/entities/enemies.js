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
        this.vx=this.facing*155;H.Physics.move(this,dt,g.platforms);
        if(Math.floor(g.time*16)%3===0) g.particle(this.x+8,this.y+8,H.P.blue,1);
        if(this.x<(g.logicCamera??g.camera)-60||this.x>(g.logicCamera??g.camera)+540||this.y>300) this.gone=true;
        return;
      }
      const speed=this.kind==='jumper'?30:32;
      if(this.grounded) {
        if((this.x<=this.left&&this.facing<0)||(this.x>=this.right&&this.facing>0)||!H.Physics.groundAt(g.platforms,this.x+(this.facing>0?20:-4),this.y+24)) this.facing*=-1;
        if(this.kind==='jumper'&&this.timer<=0) {this.vy=-205;this.facing=g.hans.x>this.x?1:-1;this.timer=1.8;}
      }
      this.vx=this.facing*speed;
      H.Physics.move(this,dt,g.platforms);
      if(this.y>300) this.gone=true;
      const attack=g.hans.attackBox();
      if(attack&&this.lastAttack!==g.hans.attackId&&H.Physics.overlap(attack,this)) {this.lastAttack=g.hans.attackId;this.cry=true;this.bubble=0;this.facing=g.hans.attackFacing??g.hans.facing;g.shake=.075;H.Audio.sfx('hit');H.Audio.sfx('cry');g.dust(this.x+8,this.y+8,6);return;}
      const hurtbox=g.hans.crouch?{x:g.hans.x,y:g.hans.y+10,w:16,h:14}:g.hans;
      if(H.Physics.overlap(this,hurtbox)) g.hans.hurt(g);
    }
    draw(ctx,time,level) { H.Sprites.draw(ctx,level.theme==='market'?'customer':level.id===2?'fan':this.kind,Math.round(this.x),Math.round(this.y),{frame:Math.floor(time*(this.cry?14:6))%4,facing:this.facing,cry:this.cry}); }
  };
}());
