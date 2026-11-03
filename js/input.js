(function () {
  'use strict';
  const H = window.HN = window.HN || {};
  const keys = {ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',Space:'jump',ArrowDown:'down',KeyS:'down',KeyX:'attack',KeyJ:'attack',Enter:'confirm',KeyP:'pause',Escape:'pause',KeyM:'mute'};
  const sources = new Map(), pressed = new Set();
  let usedTouch = false;
  const input = H.Input = {
    held: a => [...sources.values()].includes(a),
    pressed: a => pressed.has(a),
    endStep: () => pressed.clear(),
    clear: () => { sources.clear(); pressed.clear(); document.querySelectorAll('.pressed').forEach(b => b.classList.remove('pressed')); },
    touch: () => usedTouch,
    onGesture: null,
    onPointer: null
  };
  function down(source, action) {
    if (!input.held(action)) pressed.add(action);
    sources.set(source, action);
    if (action === 'up') pressed.add('jump');
    if (action === 'confirm') pressed.add('attack');
  }
  addEventListener('keydown', e => {
    const action = keys[e.code];
    if (e.target.tagName === 'INPUT'&&action!=='pause'&&action!=='mute') return;
    if (!action) return;
    e.preventDefault();
    if (input.onGesture) input.onGesture();
    if (!e.repeat) down(e.code, action);
  });
  addEventListener('keyup', e => { if (keys[e.code]) { e.preventDefault(); sources.delete(e.code); } });
  addEventListener('blur', () => { input.clear(); if (H.Game) H.Game.autoPause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { input.clear(); if (H.Game) H.Game.autoPause(); } });
  function showTouch() {
    if (usedTouch) return;
    usedTouch = true;
    document.getElementById('touch-controls').hidden = false;
  }
  addEventListener('touchstart', showTouch, {passive:true});
  document.querySelectorAll('[data-action]').forEach(button => {
    button.addEventListener('pointerdown', e => {
      e.preventDefault(); showTouch();
      if (input.onGesture) input.onGesture();
      button.setPointerCapture(e.pointerId);
      down('pointer'+e.pointerId,button.dataset.action);
      button.classList.add('pressed');
    });
    function release(e) { e.preventDefault(); sources.delete('pointer'+e.pointerId); button.classList.remove('pressed'); }
    button.addEventListener('pointerup',release);
    button.addEventListener('pointercancel',release);
    button.addEventListener('lostpointercapture',release);
  });
  const canvas = document.getElementById('game');
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (e.pointerType === 'touch') showTouch();
    if (input.onGesture) input.onGesture();
    const r=canvas.getBoundingClientRect();
    if (input.onPointer) input.onPointer((e.clientX-r.left)*480/r.width,(e.clientY-r.top)*270/r.height);
    canvas.focus({preventScroll:true});
  });
  document.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
}());
