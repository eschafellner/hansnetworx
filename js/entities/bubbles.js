(function () {
  'use strict';
  const H=window.HN;
  H.Bubbles=class {
    constructor() {this.delay=1.8;this.current=null;this.duration=0;this.index=0;this.text='';this.lines=[];this.textWidth=0;}
    update(dt,g) {
      this.delay-=dt;this.duration-=dt;
      if(this.current&&(this.current.cry||this.current.gone||Math.abs(this.current.x-g.hans.x)>(this.current===g.boss?210:150))) this.duration=0;
      if(this.duration<=0) this.current=null;
      if(this.delay<=0&&!this.current) {
        const camera=g.logicCamera??g.camera,nearby=g.enemies.filter(e=>!e.cry&&!e.gone&&e.x>camera+30&&e.x<camera+435&&Math.abs(e.x-g.hans.x)<128);
        if(g.boss&&!g.boss.cry&&g.boss.active&&Math.abs(g.boss.x-g.hans.x)<210) nearby.unshift(g.boss);
        if(nearby.length) {this.current=nearby[0].forcedComplaint?nearby[0]:nearby[this.index%nearby.length];this.current.complaint=this.current.forcedComplaint||g.level.complaints[this.index%g.level.complaints.length];this.index++;this.duration=2.5;this.delay=this.current.forcedComplaint?2.9:3.8;}
        else this.delay=.5;
      }
    }
    draw(ctx,g) {
      if(!this.current||this.duration<=0) return;
      const e=this.current,txt=e.complaint,S=H.Sprites,P=H.P;
      if(this.text!==txt){this.text=txt;this.lines=[''];for(const w of txt.split(' ')){const last=this.lines.length-1;if((this.lines[last]+' '+w).trim().length>24&&this.lines[last])this.lines.push(w);else this.lines[last]+=(this.lines[last]?' ':'')+w;}this.textWidth=Math.max(...this.lines.map(l=>S.width(l)));}
      const mobile=H.Mobile&&H.Mobile.isMobile(),scale=mobile?Math.max(1,Math.ceil(12/(7*g.displayScale))):1,lines=this.lines;
      const width=this.textWidth*scale+12,height=lines.length*9*scale+9;
      const x=Math.max(g.camera+5,Math.min(g.camera+(g.viewWidth||480)-5-width,e.x+8-width/2)),y=Math.max(mobile?Math.ceil(65/g.displayScale):39,e.y-height-10);
      ctx.fillStyle=P.ink;ctx.fillRect(Math.round(x)-1,Math.round(y)-1,width+2,height+2);ctx.fillStyle=P.cream;ctx.fillRect(Math.round(x),Math.round(y),width,height);ctx.fillRect(Math.round(e.x+6),Math.round(y+height),4,4);
      lines.forEach((line,i)=>S.text(ctx,line,Math.round(x)+6,Math.round(y)+5+i*9*scale,{scale,color:P.ink}));
    }
  };
}());
