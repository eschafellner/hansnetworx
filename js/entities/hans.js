(function () {
  'use strict';
  const H=window.HN;
  const SWING_DURATION=.28;
  // Hand, two control points, connector: a flexible cable curls behind the
  // shoulder, straightens for the crack, then settles back into a loose loop.
  const FORWARD=[
    [0,3,12,-7,3,-13,-14,-3,-19],
    [.15,0,8,-13,-1,-14,-22,4,-23],
    [.34,5,9,13,-9,27,-13,30,-2],
    [.51,7,12,17,8,27,10,31,12],
    [.68,6,14,21,12,32,21,25,25],
    [.85,5,14,17,21,3,29,-1,23],
    [1,5,15,13,15,13,23,5,21]
  ];
  const UPWARD=[
    [0,3,12,-8,3,-17,-8,-12,-12],
    [.15,0,9,-14,1,-16,-20,-2,-24],
    [.34,3,6,2,-6,12,-23,7,-28],
    [.51,2,4,0,-7,-1,-21,0,-28],
    [.68,4,7,13,-10,19,-5,15,0],
    [.85,5,12,17,4,20,14,10,18],
    [1,5,15,13,15,13,23,5,21]
  ];
  function poseAt(frames,phase) {
    phase=Math.max(0,Math.min(1,phase));
    let i=1;while(i<frames.length-1&&phase>frames[i][0])i++;
    const a=frames[i-1],b=frames[i],u=(phase-a[0])/(b[0]-a[0]),ease=u*u*(3-2*u);
    return a.slice(1).map((v,n)=>v+(b[n+1]-v)*ease);
  }
  function pixelLine(ctx,x1,y1,x2,y2,color,size=2) {
    x1=Math.round(x1);y1=Math.round(y1);x2=Math.round(x2);y2=Math.round(y2);
    const dx=Math.abs(x2-x1),sx=x1<x2?1:-1,dy=-Math.abs(y2-y1),sy=y1<y2?1:-1;
    let err=dx+dy;ctx.fillStyle=color;
    for(;;){ctx.fillRect(x1,y1,size,size);if(x1===x2&&y1===y2)break;const e=2*err;if(e>=dy){err+=dy;x1+=sx;}if(e<=dx){err+=dx;y1+=sy;}}
  }
  function curvePoints(hans,phase) {
    const pose=poseAt(hans.upAttack?UPWARD:FORWARD,phase),facing=hans.attackFacing??hans.facing;
    const points=[],dy=hans.crouch?6:0;
    for(let j=0;j<4;j++)points.push({x:hans.x+8+facing*pose[j*2],y:hans.y+dy+pose[j*2+1]});
    const path=[];
    for(let n=0;n<=24;n++){
      const t=n/24,s=1-t;
      path.push({x:s*s*s*points[0].x+3*s*s*t*points[1].x+3*s*t*t*points[2].x+t*t*t*points[3].x,
        y:s*s*s*points[0].y+3*s*s*t*points[1].y+3*s*t*t*points[2].y+t*t*t*points[3].y});
    }
    return path;
  }
  function drawSwing(ctx,hans) {
    const P=H.P,phase=1-hans.attackTime/SWING_DURATION,path=curvePoints(hans,phase),facing=hans.attackFacing??hans.facing;
    // Only a short trace of the moving tip; these are flat palette pixels.
    if(phase>.25&&phase<.72)for(const delay of [.07,.035]){
      const trail=curvePoints(hans,phase-delay);
      for(let n=18;n<trail.length;n++)pixelLine(ctx,trail[n-1].x,trail[n-1].y,trail[n].x,trail[n].y,P.blueLight,1);
    }
    const hand=path[0],shoulderY=hans.y+12+(hans.crouch?6:0);
    pixelLine(ctx,hans.x+8+facing*4,shoulderY,hand.x,hand.y,P.ink,3);
    pixelLine(ctx,hans.x+8+facing*4,shoulderY,hand.x,hand.y,P.orangeLight,2);
    for(let n=1;n<path.length;n++)pixelLine(ctx,path[n-1].x,path[n-1].y,path[n].x,path[n].y,P.blue);
    ctx.fillStyle=P.orangeLight;ctx.fillRect(Math.round(hand.x)-1,Math.round(hand.y)-1,3,3);
    // RJ45 plug follows the cable tangent and turns with the swing.
    const tip=path[path.length-1],prev=path[path.length-3],vertical=Math.abs(tip.y-prev.y)>Math.abs(tip.x-prev.x);
    const tx=Math.round(tip.x),ty=Math.round(tip.y);
    ctx.fillStyle=P.ink;ctx.fillRect(tx-2,ty-2,vertical?4:6,vertical?6:4);
    ctx.fillStyle=P.orange;ctx.fillRect(tx-1,ty-1,vertical?2:4,vertical?4:2);
    ctx.fillStyle=P.cream;
    if(vertical)ctx.fillRect(tx-1,ty+(tip.y<prev.y?-2:2),2,1);
    else ctx.fillRect(tx+(tip.x<prev.x?-2:2),ty-1,1,2);
  }
  H.Hans=class {
    constructor(x,y) { Object.assign(this,{x,y,w:16,h:24,vx:0,vy:0,facing:1,grounded:false,hearts:5,jumps:0,coyote:0,buffer:0,invulnerable:0,attackTime:0,cooldown:0,attackId:0,attackFacing:null,upAttack:false,crouch:false,squash:0}); }
    update(dt,game) {
      const I=H.Input,P=H.Physics;
      this.invulnerable=Math.max(0,this.invulnerable-dt);this.cooldown=Math.max(0,this.cooldown-dt);this.attackTime=Math.max(0,this.attackTime-dt);this.squash=Math.max(0,this.squash-dt);
      this.coyote=this.grounded?.10:Math.max(0,this.coyote-dt);
      if(this.grounded) this.jumps=0;
      this.buffer=I.pressed('jump')?.1:Math.max(0,this.buffer-dt);
      this.crouch=I.held('down')&&this.grounded;
      const dir=(I.held('right')?1:0)-(I.held('left')?1:0);
      const desired=dir*P.SPEED*(this.crouch?.4:1);
      this.vx+=(desired-this.vx)*Math.min(1,dt*18);
      if(dir) this.facing=dir;
      if(this.buffer>0&&(this.coyote>0||this.jumps<2)) {
        const second=this.coyote<=0&&this.jumps>0;
        if(!this.grounded&&this.coyote<=0&&this.jumps===0) this.jumps=1;
        if(this.jumps<2) {this.vy=-P.JUMP;this.jumps++;this.coyote=0;this.grounded=false;this.buffer=0;this.squash=.09;H.Audio.sfx(second?'doubleJump':'jump');if(H.Mobile)H.Mobile.haptic('jump');game.dust(this.x+8,this.y+24,4);}
      }
      if(!I.held('jump')&&!I.held('up')&&this.vy< -115) this.vy+=1600*dt;
      if(I.pressed('attack')&&this.cooldown<=0) {
        this.attackTime=SWING_DURATION;this.cooldown=.35;this.attackId++;this.attackFacing=this.facing;this.upAttack=I.held('up');H.Audio.sfx('whip');if(H.Mobile)H.Mobile.haptic('attack');
      }
      const landed=this.grounded;
      P.move(this,dt,game.platforms);
      this.x=Math.max(0,Math.min(game.level.width-this.w,this.x));
      if(!landed&&this.grounded) {this.squash=.10;game.dust(this.x+8,this.y+24,5);H.Audio.sfx('land');}
      if(this.y>310) this.hurt(game,true);
    }
    attackBox() {
      if(this.attackTime<.05||this.attackTime>.24) return null;
      const facing=this.attackFacing??this.facing;
      return this.upAttack?{x:this.x-5,y:this.y-26,w:26,h:34}:{x:this.x+(facing>0?10:-23),y:this.y+3,w:29,h:19};
    }
    hurt(game,fall=false) {
      if(this.invulnerable>0&&!fall) return;
      this.hearts--;this.invulnerable=1.5;this.vx=-this.facing*150;this.vy=-140;game.shake=.16;H.Audio.sfx('hurt');if(H.Mobile)H.Mobile.haptic('damage');
      if(fall) {this.x=game.checkpoint.x;this.y=game.checkpoint.y;this.vx=0;this.vy=0;}
      if(this.hearts<=0) game.gameOver();
    }
    draw(ctx,time) {
      if(this.invulnerable>0&&Math.floor(time*15)%2===0) return;
      const idle=this.grounded&&Math.abs(this.vx)<15&&!this.crouch?Math.floor(time*2)%2:0;
      const facing=this.attackTime>0?(this.attackFacing??this.facing):this.facing;
      H.Sprites.draw(ctx,'hans',Math.round(this.x),Math.round(this.y)+idle,{frame:Math.abs(this.vx)>15?Math.floor(time*10)%4:0,facing,crouch:this.crouch,squash:this.squash,stretch:this.vy< -160?.05:0,attacking:this.attackTime>0});
      if(this.attackTime>0) drawSwing(ctx,this);
    }
  };
  H.Hans.ATTACK_DURATION=SWING_DURATION;
}());
