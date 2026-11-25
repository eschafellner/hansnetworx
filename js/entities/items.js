(function () {
  'use strict';
  const H=window.HN;
  const SW_H=12;
  H.Item=class {
    constructor(d) {Object.assign(this,{w:12,h:12,collected:false},d);}
    update(g) {
      if(this.collected||!H.Physics.overlap(this,g.hans)) return;
      this.collected=true;
      if(this.kind==='pizza') {if(g.hans.hearts<(g.hans.maxHearts||5)) {g.hans.hearts++;g.toast('Ein Stück Lebensfreude!');} else g.score+=200;}
      if(this.kind==='beer') g.score+=100;
      if(this.kind==='switch') {g.score+=250;g.switches++;g.toast('Switch '+g.switches+'/'+g.totalSwitches+' gefunden');if(g.switches===g.totalSwitches) {g.score+=1000;g.bonus=1000;g.toast('Alle Switches! +1000 Punkte',3);}}
      if(this.kind==='secret') {g.score+=500;if(g.secretsFound)g.secretsFound.push(this.id);g.toast('Goldener Stecker gefunden! +500',3);}
      H.Audio.sfx(this.kind==='secret'?'switch':this.kind);
      // Pickup sparkles: foam for beer, crumbs for pizza, gold for switches and secrets.
      const colors={beer:[H.P.cream,H.P.orangeLight],pizza:[H.P.red,H.P.orange],switch:[H.P.blueLight,H.P.orange],secret:[H.P.orange,H.P.orangeLight,H.P.cream]}[this.kind]||[H.P.orange];
      colors.forEach(c=>g.dust(this.x+6,this.y+6,Math.ceil(12/colors.length)+2,c));g.saveHighscore();
    }
    draw(ctx,time) {
      if(this.collected)return;
      const x=Math.round(this.x),y=Math.round(this.y+Math.sin(time*3+this.x)*2);
      if(this.kind==='switch'){
        // Switches pulse with an orange frame and blinking LEDs so they stand
        // out against monitors, shelves and signs.
        const P=H.P,on=Math.floor(time*4+this.x)%2===0,w=12,h=SW_H;
        ctx.fillStyle=P.ink;ctx.fillRect(x-3,y-3,w+6,h+6);ctx.fillStyle=on?P.orange:P.orangeLight;ctx.fillRect(x-2,y-2,w+4,h+4);
        H.Sprites.draw(ctx,'switch',x,y);
        ctx.fillStyle=on?P.cream:P.orange;ctx.fillRect(x+w/2-1,y-7,2,3);
        if(on){ctx.fillStyle=P.orangeLight;ctx.fillRect(x-5,y+h/2-1,1,2);ctx.fillRect(x+w+4,y+h/2-1,1,2);}
        return;
      }
      if(this.kind!=='secret'){H.Sprites.draw(ctx,this.kind,x,y);return;}
      // Golden RJ45 plug with a small glint.
      const P=H.P;ctx.fillStyle=P.ink;ctx.fillRect(x+2,y,8,12);ctx.fillStyle=P.orange;ctx.fillRect(x+3,y+1,6,7);ctx.fillStyle=P.orangeDark;ctx.fillRect(x+3,y+8,6,3);
      ctx.fillStyle=P.ink;ctx.fillRect(x+4,y+2,1,3);ctx.fillRect(x+6,y+2,1,3);
      if(Math.floor(time*3)%3===0){ctx.fillStyle=P.cream;ctx.fillRect(x+9,y-2,1,3);ctx.fillRect(x+8,y-1,3,1);}
    }
  };
}());
