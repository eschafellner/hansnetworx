/* Mobile DOM presentation; the 60 Hz game and all level rules stay in main.js. */
(function () {
  'use strict';
  const H=window.HN,I=H.Input,coarse=matchMedia('(pointer: coarse)'),root=document.documentElement;
  const defaults={handedness:'right',movement:'stick',size:1,opacity:.7,vibration:true},settings={...defaults};
  try {
    const saved=JSON.parse(localStorage.getItem('hans-networx-touch')||'null');
    if(saved){
      if(saved.handedness==='left'||saved.handedness==='right')settings.handedness=saved.handedness;
      if(saved.movement==='stick'||saved.movement==='dpad')settings.movement=saved.movement;
      if(Number.isFinite(saved.size))settings.size=Math.max(.85,Math.min(1.3,saved.size));
      if(Number.isFinite(saved.opacity))settings.opacity=Math.max(.35,Math.min(1,saved.opacity));
      if(typeof saved.vibration==='boolean')settings.vibration=saved.vibration;
    }
  }catch(_){/* Optional preferences must never prevent file/private-mode play. */}
  const controls=document.getElementById('touch-controls'),toolbar=document.getElementById('mobile-toolbar'),menu=document.getElementById('mobile-menu'),hud=document.getElementById('mobile-hud'),audio=document.getElementById('audio-settings'),stage=document.getElementById('stage');
  const byId=id=>document.getElementById(id);
  let menuKey='',hintTimeout=null,lastHearts=-1,lastScore=-1,lastSwitches='',lastLevel='';
  const M=H.Mobile={
    settings,
    isMobile:()=>coarse.matches||I.touch(),
    portrait:()=>M.isMobile()&&innerHeight>innerWidth,
    haptic(kind) {if(!I.touch()||!settings.vibration||!navigator.vibrate)return;try{navigator.vibrate(kind==='damage'?35:12);}catch(_){}},
    hint(text) {const el=byId('mobile-hint');el.textContent=text;el.hidden=false;clearTimeout(hintTimeout);hintTimeout=setTimeout(()=>{el.hidden=true;},6500);},
    async fullscreen() {
      try {
        if(document.fullscreenElement){await document.exitFullscreen();return;}
        if(stage.requestFullscreen){await stage.requestFullscreen();return;}
      }catch(_){/* Some mobile browsers expose but deny fullscreen. */}
      M.hint('Vollbild: Im Browser-Menü „Teilen“ → „Zum Home-Bildschirm“ wählen und das Spiel dort öffnen.');
    },
    syncState() {
      const mobile=M.isMobile(),g=H.Game;
      root.classList.toggle('mobile-view',mobile);
      root.classList.toggle('left-handed',settings.handedness==='left');
      root.style.setProperty('--touch-size',settings.size);root.style.setProperty('--touch-opacity',settings.opacity);
      if(!g)return;
      const playing=g.state==='playing',blocked=!!g.rotationBlocked;
      controls.hidden=!I.touch()||!playing||blocked;toolbar.hidden=!I.touch()||!playing||blocked;
      hud.hidden=!mobile||!g.hans||!playing||blocked;
      byId('stick-zone').hidden=settings.movement!=='stick';controls.querySelector('.touch-dpad').hidden=settings.movement!=='dpad';
      if(controls.hidden)byId('virtual-stick').hidden=true;
      byId('rotate-notice').hidden=!blocked;
      const showMenu=mobile&&!playing;
      menu.hidden=!showMenu;root.classList.toggle('mobile-menu-open',showMenu);
      if(showMenu&&g.state==='pause')byId('mobile-audio-slot').appendChild(audio);
      else if(audio.parentElement!==stage)stage.appendChild(audio);
      audio.hidden=g.state!=='pause';
      if(showMenu){
        const key=g.state+'|'+g.pauseTitle+'|'+g.levelIndex+'|'+g.menuVersion+'|'+(g.result?g.result.time:0);
        if(menuKey!==key){menuKey=key;buildMenu(g);}
      }else menuKey='';
      byId('mobile-mute').textContent=H.Audio.isMuted()?'×':'♪';byId('mobile-mute').setAttribute('aria-label',H.Audio.isMuted()?'Ton einschalten':'Ton ausschalten');
      M.syncSelection();M.updateHUD();
    },
    syncSelection() {
      const g=H.Game;if(!g||menu.hidden)return;
      byId('mobile-menu-buttons').querySelectorAll('button').forEach(button=>{
        const active=Number(button.dataset.menuIndex)===g.selected;
        button.classList.toggle('selected',active);button.setAttribute('aria-current',active?'true':'false');
        // Keyboard/gamepad navigation moves the real focus along, so Enter acts on what is shown.
        if(active&&!I.touch()&&menu.contains(document.activeElement)&&document.activeElement!==button)button.focus({preventScroll:true});
      });
    },
    updateHUD() {
      const g=H.Game;if(!g||!g.hans||hud.hidden)return;
      const maxH=g.hans.maxHearts||5;
      if(lastHearts!==g.hans.hearts+'/'+maxH){lastHearts=g.hans.hearts+'/'+maxH;const n=Math.max(0,g.hans.hearts);byId('mobile-hearts').textContent='♥'.repeat(n)+'♡'.repeat(Math.max(0,maxH-n));byId('mobile-hearts').setAttribute('aria-label',n+' von '+maxH+' Herzen');}
      if(lastScore!==g.score){lastScore=g.score;byId('mobile-score').textContent=String(g.score).padStart(6,'0')+' Punkte';}
      const switches=g.switches+'/'+g.totalSwitches;
      if(lastSwitches!==switches){lastSwitches=switches;byId('mobile-switches').textContent='Switches '+switches;}
      const level='Level '+(g.levelIndex+1)+'/'+H.Levels.length+' · '+(g.level.shortName||g.level.name);
      if(lastLevel!==level){lastLevel=level;byId('mobile-level').textContent=level;}
    }
  };
  function buildMenu(g) {
    const state=g.state,over=state==='gameOver',end=state==='end',pause=state==='pause',title=state==='title',help=state==='controls',opts=state==='options',select=state==='levelSelect',salz=state==='x9',r=g.result;
    byId('mobile-kicker').textContent=title?'VEREINSABEND · DAS SPIEL':pause?'KABEL ABLEGEN. SCHULTERN LOCKERN.':'';
    byId('mobile-title').textContent=title?'Hans-networX':pause?g.pauseTitle:help?'Touch-Steuerung':salz?H.u('==AdtFmesF2U'):opts?'Optionen':select?'Level wählen':over?'Game Over':end?'Feierabend!':'Level geschafft!';
    byId('mobile-description').textContent=title?'Drei Levels. Ein Kabel. Viele Nörgler.':pause||opts?'':salz?g.x9Text:select?'Sterne: alle Switches · ohne Schaden · schnell':help?'Links bewegen. Rechts springen und schwingen.':over?'Am letzten Patchfeld geht es weiter.':end?'Der Rechnungsabschluss ist durch. Hans darf endlich duschen.':g.levelIndex===0?'Die Halle läuft. Nächster Halt: Sportplatz.':'Kabine frei. Weiter zum Großmarkt.';
    byId('mobile-result').textContent=title?'Highscore '+String(g.highscore).padStart(6,'0'):salz?H.Progress.token()+' · '+g.x9Note:pause||help||opts||select?'':'Punkte '+g.score+' · Highscore '+g.highscore+' · Switches '+g.switches+'/'+g.totalSwitches+
      (r&&!over?' · Sterne '+'★'.repeat(r.stars)+'☆'.repeat(3-r.stars)+' · Zeit '+H.formatTime(r.time)+(r.newTime?' (Bestzeit!)':'')+(r.bonuses.length?' · '+r.bonuses.map(b=>b[0]+' +'+b[1]).join(', '):''):'');
    byId('mobile-pause-settings').hidden=!pause;byId('mobile-controls-help').hidden=!help;
    menu.classList.toggle('pause-menu',pause);menu.classList.toggle('help-menu',help);menu.classList.toggle('title-menu',title);
    const labels=g.menuLabels().map((l,i)=>title&&i===0?'Zum Starten tippen':l);
    const buttons=byId('mobile-menu-buttons');buttons.replaceChildren();
    labels.forEach((text,index)=>{const button=document.createElement('button');button.type='button';button.textContent=text;button.dataset.menuIndex=index;button.addEventListener('click',()=>{if(I.onGesture)I.onGesture();I.clear();const action=g.menuActions()[index];if(action)action();M.syncState();});button.addEventListener('focus',()=>{if(g.selected!==index){g.selected=index;M.syncSelection();}});buttons.appendChild(button);});
    // Entering a menu by keyboard puts the focus on the first action.
    if(!I.touch()){const first=buttons.querySelector('button[data-menu-index="'+g.selected+'"]');if(first)first.focus({preventScroll:true});}
  }
  const bindings=[['touch-handedness','handedness'],['touch-movement','movement'],['touch-size','size'],['touch-opacity','opacity'],['touch-vibration','vibration']];
  bindings.forEach(([id,key])=>{
    const el=byId(id);if(el.type==='checkbox')el.checked=settings[key];else el.value=settings[key];
    el.addEventListener('input',()=>{
      settings[key]=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value;
      try{localStorage.setItem('hans-networx-touch',JSON.stringify(settings));}catch(_){}
      I.clear();M.syncState();
    });
  });
  // Native click fires only after a completed release in the button, away from play controls.
  byId('mobile-pause').addEventListener('click',()=>{if(H.Game)H.Game.pause();});
  byId('mobile-mute').addEventListener('click',()=>{if(I.onGesture)I.onGesture();H.Audio.toggleMute();M.syncState();});
  byId('mobile-fullscreen').addEventListener('click',()=>{if(I.onGesture)I.onGesture();M.fullscreen();});
  addEventListener('resize',()=>M.syncState());
  if(coarse.addEventListener)coarse.addEventListener('change',()=>{M.syncState();dispatchEvent(new Event('hans-input-mode'));});
  M.syncState();
}());
