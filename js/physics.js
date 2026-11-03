(function () {
  'use strict';
  const H=window.HN=window.HN||{};
  H.Physics={
    GRAVITY:900, SPEED:120, JUMP:285,
    overlap:(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y,
    move(a,dt,platforms) {
      const prevY=a.y;
      a.x+=a.vx*dt;
      for(const p of platforms) {
        if(p.oneWay||!this.overlap(a,p)) continue;
        if(a.vx>0) a.x=p.x-a.w; else if(a.vx<0) a.x=p.x+p.w;
        a.vx=0;
      }
      a.vy=Math.min(470,a.vy+this.GRAVITY*dt);
      a.y+=a.vy*dt;
      a.grounded=false;
      for(const p of platforms) {
        if(!this.overlap(a,p)) continue;
        if(a.vy>=0&&prevY+a.h<=p.y+2) { a.y=p.y-a.h;a.vy=0;a.grounded=true; }
        else if(!p.oneWay&&a.vy<0&&prevY>=p.y+p.h-2) {a.y=p.y+p.h;a.vy=0;}
      }
    },
    groundAt(platforms,x,y) { return platforms.some(p=>x>=p.x&&x<p.x+p.w&&Math.abs(p.y-y)<6); }
  };
}());
