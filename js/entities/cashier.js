/* The last boss: readable throws, a faster second phase, and harmless retreat.
 * Folders are physical projectiles, not a second enemy or a source of points. */
(function () {
  'use strict';
  const H=window.HN;
  H.Cashier=class {
    constructor(data) {
      Object.assign(this,{x:11500,y:200,w:32,h:40,vx:0,vy:0,facing:-1,
        grounded:false,hp:10,maxHp:10,name:'Der Kassier',forcedComplaint:'Zu teuer!',
        complaint:'Zu teuer!',active:false,cry:false,gone:false,invulnerable:0,
        lastAttack:-1,timer:1.7,jumpTimer:3.1,folders:[],throwCue:false},data);
      this.maxHp=data.maxHp??this.hp;
    }
    get phase() {return this.hp<=this.maxHp/2?2:1;}
    update(dt,g) {
      if(this.gone)return;
      this.invulnerable=Math.max(0,this.invulnerable-dt);
      if(this.cry) {
        this.vx=145;H.Physics.move(this,dt,g.platforms);
        if(this.x>g.level.width+25||this.y>300)this.gone=true;
        return;
      }
      if(!this.active&&g.hans.x>this.left-180) {
        this.active=true;H.Audio.setTrack('cashier');
        g.toast('Der Kassier: Zu teuer! Mappen zurückschlagen.',3);
      }
      if(!this.active)return;
      this.timer-=dt;this.jumpTimer-=dt;
      const fast=this.phase===2;
      if(this.x<=this.left&&this.facing<0)this.facing=1;
      if(this.x>=this.right&&this.facing>0)this.facing=-1;
      this.vx=this.facing*(fast?44:28);
      if(this.jumpTimer<=0&&this.grounded) {
        this.vy=fast?-190:-165;this.jumpTimer=fast?2.4:3.2;
      }
      H.Physics.move(this,dt,g.platforms);
      // The held-up folder and exclamation mark announce every volley.
      this.throwCue=this.timer<=.55;
      if(this.timer<=0) {this.throwFolders(g);this.timer=fast?1.45:2.1;this.throwCue=false;}
      const box=g.hans.attackBox();
      if(box&&this.lastAttack!==g.hans.attackId&&H.Physics.overlap(box,this)) {
        this.lastAttack=g.hans.attackId;this.hit(g);
      }
      if(this.cry)return;
      if(H.Physics.overlap(this,g.hans))g.hans.hurt(g,false,this);
      const body=g.hans.hurtBox?g.hans.hurtBox():g.hans;
      for(const folder of this.folders) {
        folder.age+=dt;folder.vy+=360*dt;
        folder.x+=folder.vx*dt;folder.y+=folder.vy*dt;
        if(box&&!folder.reflected&&H.Physics.overlap(box,folder)) {
          folder.reflected=true;folder.vx=(g.hans.attackFacing??g.hans.facing)*250;
          folder.vy=-60;H.Audio.sfx('hit');g.shake=.06;
        }
        if(folder.reflected&&H.Physics.overlap(folder,this)) {
          folder.dead=true;this.hit(g);if(this.cry)return;
        }
        if(!folder.reflected&&H.Physics.overlap(folder,body)) {
          const hearts=g.hans.hearts;g.hans.hurt(g,false,folder);folder.dead=true;
          if(g.hans.hearts<hearts)H.Audio.sfx('folderHit');
        }
        // Paper settles on the floor instead of bouncing forever like a ball.
        if(folder.y+folder.h>=240&&folder.vy>0)folder.dead=true;
      }
      this.folders=this.folders.filter(f=>!f.dead&&f.age<6&&f.x>this.left-700&&f.x<g.level.width+60&&f.y<270);
    }
    throwFolders(g) {
      const direction=g.hans.x+8<this.x+16?-1:1;
      const fast=this.phase===2;
      const add=(speed,vy,offset)=>this.folders.push({
        x:this.x+10,y:this.y+8-offset,w:12,h:10,
        vx:direction*speed,vy,age:0,reflected:false,dead:false
      });
      add(fast?155:130,fast?-175:-150,0);
      // Two simultaneous but separated arcs leave a readable gap between landings.
      if(fast)add(130,-215,5);
      H.Audio.sfx('folderThrow');
    }
    hit(g) {
      if(this.invulnerable>0||this.cry)return;
      this.hp--;this.invulnerable=.65;g.shake=.2;if(g.hitStop!==undefined)g.hitStop=Math.max(g.hitStop,.08);
      H.Audio.sfx('bossHit');g.dust(this.x+16,this.y+15,8,H.P.orange);
      if(this.hp===Math.floor(this.maxHp/2)){g.toast('Zu teuer! Jetzt wird doppelt gebucht.',2.5);if(g.flash!==undefined)g.flash=.3;g.dust(this.x+16,this.y,14,H.P.red);}
      if(this.hp<=0) {
        this.cry=true;this.facing=1;this.throwCue=false;this.folders=[];
        g.bubbles.current=null;H.Audio.sfx('cry');H.Audio.setTrack('market');
        g.toast('Rechnungsabschluss genehmigt! Zum Ausgang rechts.',4);
      }
    }
    draw(ctx,time) {
      if(!this.gone&&!(this.invulnerable>0&&Math.floor(time*15)%2===0)) {
        H.Sprites.draw(ctx,'cashier',Math.round(this.x),Math.round(this.y),{
          frame:Math.floor(time*(this.cry?12:6))%4,facing:this.facing,cry:this.cry
        });
      }
      // The volley cue is drawn outside the blink so immunity never hides it.
      // Phase two shows two folders: two arcs follow.
      if(!this.gone&&this.throwCue&&!this.cry) {
        const fx=Math.round(this.x+(this.facing>0?26:-7)),fy=Math.round(this.y+2);
        H.Sprites.draw(ctx,'folder',fx,fy);
        if(this.phase===2)H.Sprites.draw(ctx,'folder',fx+(this.facing>0?4:-4),fy-7);
        H.Sprites.text(ctx,this.phase===2?'!!':'!',Math.round(this.x+16),Math.round(this.y-11),{color:H.P.orange,align:'center'});
      }
      if(!this.gone&&!this.cry&&this.active&&this.phase===2&&Math.floor(time*6)%2===0){ctx.fillStyle=H.P.red;ctx.fillRect(Math.round(this.x)+6,Math.round(this.y)-4,3,3);ctx.fillRect(Math.round(this.x)+23,Math.round(this.y)-6,3,3);}
      for(const folder of this.folders){H.Sprites.draw(ctx,'folder',Math.round(folder.x),Math.round(folder.y),{
        frame:Math.floor(folder.age*10)%4,facing:folder.vx<0?-1:1
      });
        if(folder.reflected){const x=Math.round(folder.x),y=Math.round(folder.y),d=folder.vx<0?-1:1;ctx.fillStyle=H.P.cream;ctx.fillRect(d>0?x+14:x-9,y+4,7,1);ctx.fillRect(d>0?x+19:x-9,y+3,1,3);}}
    }
  };
}());
