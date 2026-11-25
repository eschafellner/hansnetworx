(function () {
  'use strict';
  const H = window.HN = window.HN || {};
  const DEFAULT_KEYS = {ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',KeyU:'aim',Space:'jump',ArrowDown:'down',KeyS:'down',KeyX:'attack',KeyJ:'attack',Enter:'confirm',KeyP:'pause',Escape:'pause',KeyM:'mute'};
  // Remappable actions. 'aim' is a pure upward aim that never starts a jump.
  const REMAPPABLE = ['left','right','jump','down','attack','aim'];
  let custom = {};
  try {const saved=JSON.parse(localStorage.getItem('hans-networx-keys')||'null');if(saved&&typeof saved==='object')for(const a of REMAPPABLE)if(typeof saved[a]==='string')custom[a]=saved[a];}catch(_){ /* optional */ }
  let keys = {};
  function rebuildKeys() {
    keys={...DEFAULT_KEYS};
    // A custom key takes over its code; arrows, Enter, P/Esc and M always keep working.
    for(const a of REMAPPABLE)if(custom[a])keys[custom[a]]=a;
  }
  rebuildKeys();
  const sources = new Map(), pressed = new Set();
  let captureFn = null;
  const canvas=document.getElementById('game'), stickZone=document.getElementById('stick-zone'), stickVisual=document.getElementById('virtual-stick'), thumb=document.getElementById('stick-thumb');
  let usedTouch=false, stickPointer=null, stickX=0, stickY=0, stickVertical=false;
  const input=H.Input={
    held(action) {for(const value of sources.values())if(value===action)return true;return false;},
    pressed:action=>pressed.has(action),
    endStep:()=>pressed.clear(),
    clear() {sources.clear();pressed.clear();stickPointer=null;stickVisual.hidden=true;document.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'));},
    touch:()=>usedTouch,
    onGesture:null,onPointer:null,
    REMAPPABLE,
    keyFor(action) {if(custom[action])return custom[action];const code=Object.keys(DEFAULT_KEYS).find(c=>DEFAULT_KEYS[c]===action&&!c.startsWith('Arrow'));return code||'';},
    keyName(code) {return !code?'–':code.replace(/^Key/,'').replace(/^Digit/,'').replace('Arrow','Pfeil ').replace('Space','Leertaste');},
    // The next key press is handed to fn instead of the game (used by the key setup menu).
    capture(fn) {captureFn=fn;},
    bind(action,code) {
      if(!REMAPPABLE.includes(action)||['Escape','KeyP','KeyM','Enter'].includes(code))return false;
      for(const a of REMAPPABLE)if(custom[a]===code)delete custom[a];
      custom[action]=code;rebuildKeys();try{localStorage.setItem('hans-networx-keys',JSON.stringify(custom));}catch(_){}
      return true;
    },
    resetBindings() {custom={};rebuildKeys();try{localStorage.removeItem('hans-networx-keys');}catch(_){}},
    pollGamepads,
    gamepadActive:()=>padActive
  };
  let padActive=false;
  const PAD_BUTTONS={0:'jump',1:'attack',2:'attack',3:'jump',9:'pause',8:'mute',12:'up',13:'down',14:'left',15:'right'};
  // Polled once per animation frame. Each pad button is its own input source.
  function pollGamepads() {
    if(!navigator.getGamepads)return;
    let pads;try{pads=navigator.getGamepads();}catch(_){return;}
    for(const pad of pads||[]){
      if(!pad||!pad.connected)continue;
      const id='pad'+pad.index+'-';
      const want={};
      pad.buttons.forEach((b,i)=>{if(PAD_BUTTONS[i]&&(b.pressed||b.value>.5))want[i]=PAD_BUTTONS[i];});
      const ax=pad.axes[0]||0,ay=pad.axes[1]||0;
      if(Math.abs(ax)>.45&&Math.abs(ax)>=Math.abs(ay)*.6)want.ax=ax<0?'left':'right';
      if(Math.abs(ay)>.55&&Math.abs(ay)>Math.abs(ax))want.ay=ay<0?'up':'down';
      const any=Object.keys(want).length>0;
      if(any&&!padActive){padActive=true;}
      if(any&&usedTouch)mode(false);
      for(const key of Object.keys(PAD_BUTTONS).concat(['ax','ay'])){
        const src=id+key;
        if(want[key]){if(sources.get(src)!==want[key]){sources.delete(src);down(src,want[key]);if(want[key]!=='mute'&&want[key]!=='pause')gesture();}}
        else sources.delete(src);
      }
    }
  }
  function down(source,action,keyboard=false) {
    if(action==='aim')action='up';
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
    if(captureFn){e.preventDefault();const fn=captureFn;captureFn=null;fn(e.code);return;}
    mode(false);
    const action=keys[e.code],tag=e.target.tagName;
    // A focused HTML button (mobile/hybrid menus) handles Enter and Space natively,
    // so the visible focus and the triggered action are always the same.
    if(tag==='BUTTON'&&(e.code==='Enter'||e.code==='Space'||e.code==='NumpadEnter'))return;
    if((tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA')&&action!=='pause'&&action!=='mute')return;
    if(!action)return;
    e.preventDefault();gesture();if(!e.repeat)down(e.code,action,action==='up');
  });
  addEventListener('gamepadconnected',()=>{padActive=true;mode(false);});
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
    const ax=Math.abs(dx),ay=Math.abs(dy),xAction=ax>dead?(dx<0?'left':'right'):null;
    // Vertical sector (crouch / aim up) only when the pull is mainly vertical.
    // Hysteresis: once active, it stays until the pull is clearly horizontal.
    if(stickVertical)stickVertical=ay>dead*.8&&ay*1.35>ax;else stickVertical=ay>dead&&ay>ax;
    const yAction=stickVertical?(dy<0?'up':'down'):null;
    stickVisual.dataset.sector=yAction||xAction||'';
    if(xAction)down('stick-x',xAction);else sources.delete('stick-x');
    if(yAction)down('stick-y',yAction);else sources.delete('stick-y');
  });
  function endStick(e) {if(e.pointerId!==stickPointer)return;sources.delete('stick-x');sources.delete('stick-y');stickPointer=null;stickVertical=false;stickVisual.hidden=true;}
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
