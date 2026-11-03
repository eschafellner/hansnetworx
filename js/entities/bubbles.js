(function () {
  'use strict';
  const H=window.HN;
  H.Bubbles=class {
    constructor() {this.delay=1.8;this.current=null;this.duration=0;this.index=0;}
    update(dt,g) {
      this.delay-=dt;this.duration-=dt;
      if(this.current&&(this.current.cry||this.current.gone||Math.abs(this.current.x-g.hans.x)>(this.current===g.boss?210:150))) this.duration=0;
      if(this.duration<=0) this.current=null;
      if(this.delay<=0&&!this.current) {
        const nearby=g.enemies.filter(e=>!e.cry&&!e.gone&&e.x>g.camera+30&&e.x<g.camera+435&&Math.abs(e.x-g.hans.x)<128);
        if(g.boss&&!g.boss.cry&&g.boss.active&&Math.abs(g.boss.x-g.hans.x)<210) nearby.unshift(g.boss);
        if(nearby.length) {this.current=nearby[0].forcedComplaint?nearby[0]:nearby[this.index%nearby.length];this.current.complaint=this.current.forcedComplaint||g.level.complaints[this.index%g.level.complaints.length];this.index++;this.duration=2.5;this.delay=this.current.forcedComplaint?2.9:3.8;}
        else this.delay=.5;
      }
    }
    draw(ctx,g) {
      if(!this.current||this.duration<=0) return;
      const e=this.current,txt=e.complaint,S=H.Sprites,P=H.P;
      const words=txt.split(' '),lines=[''];
      for(const w of words) {const last=lines.length-1;if((lines[last]+' '+w).trim().length>24&&lines[last])lines.push(w);else lines[last]+=(lines[last]?' ':'')+w;}
      const width=Math.max(...lines.map(l=>S.width(l)))+12,height=lines.length*9+9;
      const x=Math.max(g.camera+5,Math.min(g.camera+475-width,e.x+8-width/2)),y=Math.max(39,e.y-height-10);
      ctx.fillStyle=P.ink;ctx.fillRect(Math.round(x)-1,Math.round(y)-1,width+2,height+2);ctx.fillStyle=P.cream;ctx.fillRect(Math.round(x),Math.round(y),width,height);ctx.fillRect(Math.round(e.x+6),Math.round(y+height),4,4);
      lines.forEach((line,i)=>S.text(ctx,line,Math.round(x)+6,Math.round(y)+5+i*9,{color:P.ink}));
    }
  };
}());
