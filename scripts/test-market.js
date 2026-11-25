#!/usr/bin/env node
/* Level-three regressions against the shipped modules. No browser/packages.
 * Runtime input, scenes, music and graphics also have browser smoke coverage. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..'),held=new Set(),pressed=new Set(),sounds=[],tracks=[];
const context={window:{HN:{
  Input:{held:a=>held.has(a),pressed:a=>pressed.has(a)},
  Audio:{sfx:s=>sounds.push(s),setTrack:t=>tracks.push(t)},
  P:{blue:'blue',orange:'orange',ink:'ink',cream:'cream',red:'red',wood:'wood'},
  Sprites:{draw(){},text(){},width:s=>s.length*6}
}}};
vm.createContext(context);
for(const file of ['physics.js','entities/hans.js','entities/cashier.js','entities/carts.js','entities/bubbles.js','levels/level3.js']) {
  vm.runInContext(fs.readFileSync(path.join(root,'js',file),'utf8'),context,{filename:file});
}
const H=context.window.HN,DT=1/60,tests=[];
function test(name,body){tests.push({name,body});}
function game(){
  held.clear();pressed.clear();sounds.length=0;tracks.length=0;
  return {state:'playing',time:0,elapsed:0,camera:0,
    level:{width:12000,cartSpawns:[]},platforms:[{x:0,y:240,w:12000,h:30}],
    hans:new H.Hans(200,216),boss:null,checkpoint:{x:48,y:216},bubbles:{current:null},
    score:0,shake:0,over:false,toasts:[],
    dust(){},particle(){},toast(text){this.toasts.push(text);},gameOver(){this.over=true;}
  };
}
function step(g,entity,count=1){for(let i=0;i<count;i++){g.time+=DT;g.elapsed+=DT;entity.update(DT,g);pressed.clear();}}
function cashier(data={}){return new H.Cashier({x:500,y:200,left:400,right:700,hp:10,...data});}
function folder(x,y,vx=0,vy=0){return{x,y,vx,vy,w:12,h:10,age:0,reflected:false,dead:false};}

test('Kassier needs ten distinct hits, respects immunity and keeps a fixed ten-hit bar',()=>{
  const g=game(),b=cashier();assert.equal(b.maxHp,10);
  b.hit(g);b.hit(g);assert.equal(b.hp,9);
  for(let i=0;i<8;i++){b.invulnerable=0;b.hit(g);}
  assert.equal(b.hp,1);assert.equal(b.cry,false);
  b.invulnerable=0;b.hit(g);assert.equal(b.hp,0);assert(b.cry);
  b.hit(g);assert.equal(b.hp,0);assert.equal(g.score,0);
  assert(tracks.includes('market'));assert(g.toasts.some(t=>t.includes('genehmigt')));
});

test('The first volley is announced, and phase two throws two distinct simultaneous arcs more often',()=>{
  const g=game(),b=cashier();g.hans.x=300;
  step(g,b);assert(b.active);assert(tracks.includes('cashier'));
  b.timer=.3;step(g,b);assert(b.throwCue);assert.equal(b.folders.length,0);
  step(g,b,19);assert.equal(b.folders.length,1);assert.equal(b.phase,1);
  const firstInterval=b.timer,firstSpeed=Math.abs(b.vx);
  b.hp=5;b.timer=0;b.folders=[];step(g,b);
  assert.equal(b.phase,2);assert.equal(b.folders.length,2);
  assert.notEqual(b.folders[0].vy,b.folders[1].vy);
  assert(b.timer<firstInterval);assert(Math.abs(b.vx)>firstSpeed);
  assert(sounds.includes('folderThrow'));assert.equal(b.forcedComplaint,'Zu teuer!');
});

test('A reflected folder immediately loses danger and can damage the Kassier',()=>{
  const g=game(),b=cashier({x:260,left:100,right:400});b.active=true;b.timer=10;
  g.hans.attackTime=.2;g.hans.attackId=1;g.hans.attackFacing=1;g.hans.facing=-1;
  b.folders=[folder(222,220,-100,0)];step(g,b);
  assert(b.folders[0].reflected);assert(b.folders[0].vx>0,'reflection ignored the locked swing direction');
  assert.equal(g.hans.hearts,5);g.hans.attackTime=0;
  for(let i=0;i<30&&b.hp===10;i++)step(g,b);
  assert.equal(b.hp,9);assert.equal(g.hans.hearts,5);
});

test('A folder costs one heart, respects immunity and disappears on the floor',()=>{
  const g=game(),b=cashier({x:700,left:650,right:800});b.active=true;b.timer=10;
  b.folders=[folder(g.hans.x,216)];step(g,b);assert.equal(g.hans.hearts,4);
  b.folders=[folder(g.hans.x,216)];step(g,b);assert.equal(g.hans.hearts,4);
  b.folders=[folder(500,231,0,100)];step(g,b);assert.equal(b.folders.length,0);
  assert.equal(sounds.filter(s=>s==='folderHit').length,1);
});

test('A Kassier defeated in the air becomes harmless immediately, clears folders, lands and flees',()=>{
  const g=game(),b=cashier({x:215,y:150,vy:-100,left:100,right:500,hp:1,maxHp:10});
  b.active=true;b.folders=[folder(500,210)];g.hans.y=158;g.hans.attackTime=.2;g.hans.attackId=1;
  step(g,b);assert(b.cry);assert.equal(b.folders.length,0);assert.equal(g.hans.hearts,5);
  const before=b.vy;step(g,b);assert(b.vy>before);assert(b.y<150);
  step(g,b,65);assert(b.grounded&&b.y===200);assert(b.x>300);assert.equal(g.hans.hearts,5);
});

// Each event is small enough to exercise the real spawner without a full level.
function spawner(g,events,checkpointX=0){g.level.cartSpawns=events;return new H.CartSpawner(g.level,checkpointX);}
const event=(data={})=>({id:'test-cart',triggerX:100,speed:80,y:224,warning:1.1,count:1,interval:1.6,...data});

test('Position-triggered carts give a full visible and audible warning before appearing',()=>{
  const g=game(),s=spawner(g,[event()]);step(g,s);
  assert.equal(s.carts.length,0);assert.equal(s.warnings.length,1);assert(sounds.includes('cartRattle'));
  step(g,s,60);assert.equal(s.carts.length,0,'cart appeared before its warning elapsed');
  step(g,s,8);assert.equal(s.carts.length,1);assert.equal(s.warnings.length,0);
  assert(s.carts[0].x>g.hans.x+200,'cart spawned too close to Hans');
});

test('Time triggers and spaced rows warn separately and fire each cart exactly once',()=>{
  const g=game(),s=spawner(g,[event({triggerX:undefined,atTime:.5,count:3,interval:1.6})]);
  step(g,s,20);assert.equal(s.warnings.length,0);
  step(g,s,12);assert.equal(s.warnings.length,1);
  step(g,s,280);assert.equal(sounds.filter(n=>n==='cartRattle').length,3);
  assert(s.entries.every(e=>e.done));
  const count=s.carts.length;step(g,s,60);assert(s.carts.length<=count,'finished row spawned again');
});

test('Carts cannot be whipped away; contact costs one heart and respects immunity',()=>{
  const g=game(),s=spawner(g,[event({spawnX:230})]);step(g,s,70);
  const c=s.carts[0];assert(c,'cart never appeared');
  g.hans.attackTime=.2;g.hans.attackFacing=1;g.hans.attackId=1;
  c.x=222;c.y=224;step(g,s);assert(s.carts.includes(c),'whip removed an indestructible cart');
  c.x=g.hans.x;c.y=224;step(g,s);assert.equal(g.hans.hearts,4);
  c.x=g.hans.x;step(g,s);assert.equal(g.hans.hearts,4);
  assert.equal(sounds.filter(n=>n==='cartImpact').length,1);assert.equal(g.score,0);
});

test('Carts follow shelf gravity, and old checkpoint events cannot ambush a retry',()=>{
  const g=game();g.platforms.push({x:0,y:176,w:300,h:10,oneWay:true});
  const s=spawner(g,[event({id:'old',triggerX:300}),event({id:'later',triggerX:2500})],2000);
  g.hans.x=2000;g.camera=1830;step(g,s,120);
  assert.equal(s.carts.length,0);assert.equal(s.warnings.length,0);
  assert(s.entries.find(e=>e.id==='old').done);assert(!s.entries.find(e=>e.id==='later').done);
  g.hans.x=48;g.camera=0;g.platforms[1].w=700;
  const shelf=spawner(g,[event({triggerX:0,spawnX:492,y:160,speed:80})]);
  step(g,shelf,70);const c=shelf.carts[0];assert(c);assert(c.y<=160.01);
  // Moving left off the shelf must fall instead of floating at shelf height.
  c.x=-20;c.y=160;c.vy=0;step(g,shelf,25);assert(c.y>160);
});

test('The boss arena cancels pending carts and warnings, and pause freezes scheduling',()=>{
  const g=game(),s=spawner(g,[event()]);step(g,s);assert.equal(s.warnings.length,1);
  const remaining=s.warnings[0].remaining;g.state='pause';step(g,s,90);
  assert.equal(s.warnings[0].remaining,remaining);g.state='playing';g.boss={active:true,cry:false};step(g,s);
  assert.equal(s.carts.length,0);assert.equal(s.warnings.length,0);assert(s.entries.every(e=>e.done));
});

test('An upper cart is canceled when no matching shelf supports its spawn',()=>{
  const g=game(),s=spawner(g,[event({y:144,lane:'Regalgang'})]);
  step(g,s,90);assert.equal(s.warnings.length,0);assert.equal(s.carts.length,0,'unsupported upper cart materialized above the floor');
  assert(s.entries[0].done);assert.equal(g.hans.hearts,5);
});

test('A full ground jump stays safely below the market upper cart lane',()=>{
  const g=game(),level=H.Levels[2],lane=level.cartSpawns.find(e=>e.y<224);
  g.platforms=level.platforms;g.hans.x=7500;g.hans.update(DT,g);
  // A stationary cart directly overhead is stricter than the normal passing cart.
  const cart=new H.Cart({...lane,speed:0},g.hans.x);held.add('jump');pressed.add('jump');
  let top=g.hans.y;
  for(let i=0;i<60;i++){g.hans.update(DT,g);pressed.clear();cart.update(DT,g);top=Math.min(top,g.hans.y);}
  assert(top<180,'test did not perform a full jump');assert.equal(g.hans.hearts,5,'upper cart clipped a normal jump underneath');
});

test('Level three supplies one menu, three checkpoints, six switches and an intact Kassier arena',()=>{
  const level=H.Levels[2];assert(level);assert.equal(level.name,'Lindorfy Gastro Großmarkt');
  assert.equal(level.checkpoints.length,3);assert.equal(level.items.filter(i=>i.kind==='switch').length,6);
  assert.equal(level.easterEggs.length,1);assert.equal(level.easterEggs[0].text,'Käsekrainer 2€\nKäsekrainer 1€\nKäsekrainer -ausverkauft-');
  assert.equal(level.boss.kind,'cashier');assert.equal(level.boss.hp,10);
});

test('The Kassier complaint stays readable throughout its approach range',()=>{
  const g=game();g.hans.x=310;g.boss=cashier({x:500});g.boss.active=true;g.enemies=[];g.level.complaints=['Die Preise!'];
  const bubbles=new H.Bubbles();bubbles.delay=0;bubbles.update(DT,g);
  assert.equal(bubbles.current,g.boss);assert.equal(bubbles.current.complaint,'Zu teuer!');
  bubbles.update(DT,g);assert.equal(bubbles.current,g.boss,'boss bubble flashed for only one frame at 190px');assert(bubbles.duration>2.4);
  g.hans.x=270;bubbles.update(DT,g);assert.equal(bubbles.current,null,'distant complaint did not disappear');
});

let failures=0;
for(const{name,body}of tests){try{body();console.log('OK  '+name);}catch(error){failures++;console.error('FAIL '+name+'\n     '+error.message);}}
console.log((tests.length-failures)+'/'+tests.length+' market regressions passed.');
if(failures)process.exitCode=1;
