/* Persistent options and progress. Every storage access is optional: a denied
 * localStorage keeps the values for the running session only. */
(function () {
  'use strict';
  const H=window.HN=window.HN||{};
  function load(key,fallback) {try{const v=JSON.parse(localStorage.getItem(key)||'null');return v&&typeof v==='object'?v:fallback;}catch(_){return fallback;}}
  function save(key,value) {try{localStorage.setItem(key,JSON.stringify(value));}catch(_){ /* optional */ }}
  const DIFFICULTIES={
    leicht:{label:'Leicht',hearts:7,checkpoints:true},
    normal:{label:'Normal',hearts:5,checkpoints:true},
    profi:{label:'Profi',hearts:3,checkpoints:false}
  };
  const optionDefaults={difficulty:'normal',reducedEffects:false,highContrast:false,showTimer:false};
  const storedOptions=load('hans-networx-options',{});
  const options={...optionDefaults};
  if(DIFFICULTIES[storedOptions.difficulty])options.difficulty=storedOptions.difficulty;
  for(const k of ['reducedEffects','highContrast','showTimer'])if(typeof storedOptions[k]==='boolean')options[k]=storedOptions[k];
  if(matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches&&storedOptions.reducedEffects===undefined)options.reducedEffects=true;
  const storedProgress=load('hans-networx-progress',{});
  const progress={unlocked:0,stars:[],bestTimes:[],secrets:[]};
  if(Number.isInteger(storedProgress.unlocked))progress.unlocked=Math.max(0,Math.min(9,storedProgress.unlocked));
  for(const k of ['stars','bestTimes'])if(Array.isArray(storedProgress[k]))progress[k]=storedProgress[k].map(v=>Number(v)||0);
  if(Array.isArray(storedProgress.secrets))progress.secrets=storedProgress.secrets.filter(s=>typeof s==='string');
  // Packed strings (reversed base64) keep a few texts out of plain view.
  const unpack=s=>decodeURIComponent(atob(s.split('').reverse().join('')));
  H.u=unpack;
  const ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',SALT=unpack('l5mclR3ctkjRyUCdtFmesF2cGJTJ4J3b3RXZu1yZhFGa');
  function checksum(body) {
    let h=0x811c9dc5;
    for(const ch of body+'|'+SALT){h^=ch.charCodeAt(0);h=Math.imul(h,0x01000193)>>>0;}
    let out='';for(let i=0;i<4;i++){out+=ALPHABET[h%32];h=Math.floor(h/32);}return out;
  }
  function newCode() {
    const bytes=new Uint8Array(12);
    if(window.crypto&&crypto.getRandomValues)crypto.getRandomValues(bytes);else for(let i=0;i<12;i++)bytes[i]=Math.floor(Math.random()*256);
    const body=Array.from(bytes,b=>ALPHABET[b%32]).join('');
    return 'HNX-'+body.slice(0,4)+'-'+body.slice(4,8)+'-'+body.slice(8,12)+'-'+checksum(body);
  }
  // The token is stored packed; an older plain entry is migrated once.
  const plainKey=unpack('==AdtFmesF2c'),valid=c=>typeof c==='string'&&/^HNX-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(c);
  let token=null;
  try{if(typeof storedProgress.t==='string'&&valid(unpack(storedProgress.t)))token=unpack(storedProgress.t);}catch(_){}
  if(!token&&valid(storedProgress[plainKey]))token=storedProgress[plainKey];
  if(token)progress.t=btoa(encodeURIComponent(token)).split('').reverse().join('');
  H.Options={
    values:options,DIFFICULTIES,
    difficulty:()=>DIFFICULTIES[options.difficulty],
    set(key,value) {options[key]=value;save('hans-networx-options',options);},
    cycleDifficulty() {const keys=Object.keys(DIFFICULTIES);this.set('difficulty',keys[(keys.indexOf(options.difficulty)+1)%keys.length]);}
  };
  H.Progress={
    values:progress,
    // Records the finished level and returns which personal records were improved.
    record(index,stars,time,secretIds) {
      const result={newStars:stars>(progress.stars[index]||0),newTime:!progress.bestTimes[index]||time<progress.bestTimes[index]};
      if(result.newStars)progress.stars[index]=stars;
      if(result.newTime)progress.bestTimes[index]=Math.round(time*100)/100;
      for(const id of secretIds)if(!progress.secrets.includes(id))progress.secrets.push(id);
      progress.unlocked=Math.max(progress.unlocked,index+1);
      save('hans-networx-progress',progress);return result;
    },
    totalStars:()=>progress.stars.reduce((a,b)=>a+(b||0),0),
    allStars() {return this.totalStars()>=9;},
    token() {if(!progress.t){progress.t=btoa(encodeURIComponent(newCode())).split('').reverse().join('');save('hans-networx-progress',progress);}return unpack(progress.t);},
    checksum
  };
  H.formatTime=s=>{s=Math.max(0,s||0);const m=Math.floor(s/60),r=s-m*60;return m+':'+(r<10?'0':'')+r.toFixed(1);};
}());
