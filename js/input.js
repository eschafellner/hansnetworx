(function () {
  'use strict';
  const H = window.HN = window.HN || {};
  const keys = {ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',Space:'jump',ArrowDown:'down',KeyS:'down',KeyX:'attack',KeyJ:'attack',Enter:'confirm',KeyP:'pause',Escape:'pause',KeyM:'mute'};
  const sources = new Map(), pressed = new Set();
  const canvas=document.getElementById('game'), stickZone=document.getElementById('stick-zone'), stickVisual=document.getElementById('virtual-stick'), thumb=document.getElementById('stick-thumb');
  let usedTouch=false, stickPointer=null, stickX=0, stickY=0;
  const input=H.Input={
    held(action) {for(const value of sources.values())if(value===action)return true;return false;},
    pressed:action=>pressed.has(action),
    endStep:()=>pressed.clear(),
    clear() {sources.clear();pressed.clear();stickPointer=null;stickVisual.hidden=true;document.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'));},
    touch:()=>usedTouch,
    onGesture:null,onPointer:null
  };
  function down(source,action,keyboard=false) {
    if(sources.get(source)===action)return;
    if(!input.held(action))pressed.add(action);
    sources.set(source,action);
    // Touch up is an aim direction; only keyboard up also starts a jump.
    if(keyboard&&action==='up')pressed.add('jump');
    if(action==='confirm')pressed.add('attack');
  }
  function mode(touch) {
    if(usedTouch===touch)return;
    usedTouch=touch;input.clear();
    document.documentElement.classList.toggle('touch-active',touch);
    dispatchEvent(new Event('hans-input-mode'));
    if(H.Mobile)H.Mobile.syncState();
  }
  function gesture() {if(input.onGesture)input.onGesture();}
  function showTouch() {mode(true);}
  addEventListener('keydown',e=>{
    mode(false);
    const action=keys[e.code],tag=e.target.tagName;
    if((tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA')&&action!=='pause'&&action!=='mute')return;
    if(!action)return;
    e.preventDefault();gesture();if(!e.repeat)down(e.code,action,true);
  });
  addEventListener('keyup',e=>{if(keys[e.code]){e.preventDefault();sources.delete(e.code);}});
  addEventListener('blur',()=>{input.clear();if(H.Game)H.Game.autoPause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){input.clear();if(H.Game)H.Game.autoPause();}});
  addEventListener('pagehide',()=>{input.clear();if(H.Game)H.Game.autoPause();});
  document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen')showTouch();},{capture:true});
  addEventListener('touchstart',showTouch,{passive:true});
  document.querySelectorAll('[data-action]').forEach(button=>{
    button.addEventListener('pointerdown',e=>{
      e.preventDefault();showTouch();gesture();
      button.setPointerCapture(e.pointerId);down('pointer'+e.pointerId,button.dataset.action);button.classList.add('pressed');
    });
    function release(e) {sources.delete('pointer'+e.pointerId);if(!input.held(button.dataset.action))button.classList.remove('pressed');}
    button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',release);
  });
  function startStick(e) {
    if(stickPointer!==null||!H.Game||H.Game.state!=='playing'||H.Game.rotationBlocked||H.Mobile.settings.movement!=='stick')return false;
    const mirrored=H.Mobile.settings.handedness==='left';
    if((!mirrored&&e.clientX>innerWidth/2)||(mirrored&&e.clientX<innerWidth/2)||e.clientY<80)return false;
    e.preventDefault();showTouch();gesture();stickPointer=e.pointerId;stickX=e.clientX;stickY=e.clientY;
    const stage=document.getElementById('stage').getBoundingClientRect();
    stickVisual.style.left=(stickX-stage.left)+'px';stickVisual.style.top=(stickY-stage.top)+'px';thumb.style.transform='translate(0,0)';stickVisual.hidden=false;
    e.currentTarget.setPointerCapture(e.pointerId);return true;
  }
  stickZone.addEventListener('pointerdown',startStick);
  addEventListener('pointermove',e=>{
    if(e.pointerId!==stickPointer)return;
    const radius=42*H.Mobile.settings.size,dead=11*H.Mobile.settings.size;
    const dx=e.clientX-stickX,dy=e.clientY-stickY,length=Math.hypot(dx,dy),factor=length>radius?radius/length:1;
    thumb.style.transform='translate('+Math.round(dx*factor)+'px,'+Math.round(dy*factor)+'px)';
    const xAction=Math.abs(dx)>dead?(dx<0?'left':'right'):null,yAction=Math.abs(dy)>dead?(dy<0?'up':'down'):null;
    if(xAction)down('stick-x',xAction);else sources.delete('stick-x');
    if(yAction)down('stick-y',yAction);else sources.delete('stick-y');
  });
  function endStick(e) {if(e.pointerId!==stickPointer)return;sources.delete('stick-x');sources.delete('stick-y');stickPointer=null;stickVisual.hidden=true;}
  addEventListener('pointerup',endStick);addEventListener('pointercancel',endStick);addEventListener('lostpointercapture',endStick);
  canvas.addEventListener('pointerdown',e=>{
    e.preventDefault();if(e.pointerType==='touch'||e.pointerType==='pen'){showTouch();if(startStick(e))return;}
    gesture();const r=canvas.getBoundingClientRect();
    if(input.onPointer)input.onPointer((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height);
    canvas.focus({preventScroll:true});
  });
  document.addEventListener('contextmenu',e=>e.preventDefault());
  for(const name of ['gesturestart','gesturechange','gestureend'])document.addEventListener(name,e=>e.preventDefault(),{passive:false});
  document.addEventListener('touchmove',e=>{if(e.target.tagName!=='INPUT')e.preventDefault();},{passive:false});
}());
