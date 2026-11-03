(function () {
  'use strict';
  const H=window.HN;
  H.Item=class {
    constructor(d) {Object.assign(this,{w:12,h:12,collected:false},d);}
    update(g) {
      if(this.collected||!H.Physics.overlap(this,g.hans)) return;
      this.collected=true;
      if(this.kind==='pizza') {if(g.hans.hearts<5) {g.hans.hearts++;g.toast('Ein Stück Lebensfreude!');} else g.score+=200;}
      if(this.kind==='beer') g.score+=100;
      if(this.kind==='switch') {g.score+=250;g.switches++;g.toast('Switch '+g.switches+'/'+g.totalSwitches+' gefunden');if(g.switches===g.totalSwitches) {g.score+=1000;g.bonus=1000;g.toast('Alle Switches! +1000 Punkte',3);}}
      H.Audio.sfx(this.kind);g.dust(this.x+6,this.y+6,10,H.P.orange);g.saveHighscore();
    }
    draw(ctx,time) {if(!this.collected) H.Sprites.draw(ctx,this.kind,Math.round(this.x),Math.round(this.y+Math.sin(time*3+this.x)*2));}
  };
}());
