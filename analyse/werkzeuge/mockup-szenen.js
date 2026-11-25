const P=HN.P,S=HN.Sprites;
const c=document.querySelector('canvas'),ctx=c.getContext('2d',{alpha:false});
ctx.imageSmoothingEnabled=false;
const rect=(x,y,w,h,color)=>{ctx.fillStyle=P[color]||color;ctx.fillRect(x,y,w,h);};
const txt=(s,x,y,o={})=>S.text(ctx,s,x,y,{...o,color:P[o.color||'ink']||o.color});
const mid=(s,x,y,o={})=>txt(s,x,y,{...o,align:'center'});
const sprite=(name,x,y,scale=1,options={})=>{
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);S.draw(ctx,name,0,0,{frame:0,facing:1,...options});ctx.restore();
};
const panel=(x,y,w,h,accent='wood')=>{
  rect(x,y,w,h,'ink');rect(x+2,y+2,w-4,h-4,'cream');
  rect(x+5,y+5,w-10,2,accent);rect(x+5,y+h-7,w-10,2,accent);
};
const label=(s,x,y,w,h,fill='cream',scale=1)=>{
  rect(x,y,w,h,'ink');rect(x+2,y+2,w-4,h-4,fill);
  mid(s,x+Math.floor(w/2),y+Math.floor((h-7*scale)/2),{scale});
};
const button=(s,x,y,w,active=false,h=23)=>{
  label(s,x,y,w,h,active?'orange':'concreteLight');
  if(active){rect(x-5,y+3,3,h-6,'orange');txt('>',x+6,y+Math.floor((h-7)/2));}
};
const woodSign=(s,x,y,w,h,posts=false)=>{
  rect(x,y,w,h,'ink');rect(x+1,y+1,w-2,h-2,'woodLight');
  rect(x+3,y+3,2,2,'ink');rect(x+w-5,y+3,2,2,'ink');
  rect(x+2,y+h-4,w-4,2,'wood');
  if(posts){rect(x+9,y+h,4,16,'wood');rect(x+w-13,y+h,4,16,'wood');}
  const lines=s.split('\n');
  lines.forEach((line,i)=>mid(line,x+w/2,y+Math.floor((h-(lines.length*10-3))/2)+i*10));
};
function stage(theme='hall',camera=105,{quiet=false,pit=false,table=true}={}){
  S.background(ctx,{id:theme==='field'?2:theme==='market'?3:1,theme},camera,7);
  if(quiet){
    if(theme==='market'){
      rect(0,104,480,117,'concreteLight');
      for(let x=-25;x<480;x+=143){
        rect(x+7,118,116,86,'concrete');rect(x+10,121,110,78,'concreteLight');
        for(const y of [142,169,195]){rect(x+7,y,116,3,'woodLight');rect(x+22,y-13,25,13,'concrete');rect(x+64,y-11,37,11,'cream');}
      }
      rect(0,214,480,26,'concreteLight');
    }else if(theme==='field'){
      rect(0,198,480,42,'grass');rect(0,213,480,2,'grassLight');
    }else{
      rect(0,117,480,112,'cream');rect(0,205,480,5,'woodLight');rect(0,220,480,20,'concreteLight');
      for(let x=10;x<480;x+=132){rect(x,155,86,25,'concreteLight');rect(x+4,154,35,13,'concrete');rect(x+51,154,30,13,'concrete');}
    }
  }
  for(let x=0;x<480;x+=16)if(!pit||x<224||x>=288){
    S.tile(ctx,theme==='field'?'grass':'ground',x,240,x/16);S.tile(ctx,theme==='field'?'grass':'ground',x,256,x/16);
  }
  if(pit){
    rect(224,240,64,30,'ink');rect(224,244,64,2,'wood');
  }
  if(table)platform(239,170,117,theme);
}
function platform(x,y,w,theme='hall'){
  rect(x,y,w,9,'ink');rect(x,y,w,3,'woodLight');
  rect(x+3,y+3,w-6,4,'wood');rect(x+8,y+9,4,Math.min(25,231-y),'wood');
  rect(x+w-12,y+9,4,Math.min(25,231-y),'wood');
  if(theme==='market')rect(x+10,y+1,12,2,'orange');
}
function hud(theme='Halle',hp=4){
  rect(0,0,480,29,'ink');rect(0,28,480,1,'orange');
  for(let i=0;i<5;i++){
    if(i<hp)sprite('heart',8+i*12,9);
    else{rect(8+i*12,10,8,6,'concreteLight');rect(9+i*12,11,6,4,'ink');}
  }
  txt('006100 Punkte',82,11,{color:'cream'});txt('Switches 2/6',177,11,{color:'cream'});
  txt(theme,268,11,{color:'orange'});rect(415,10,2,9,'cream');rect(419,10,2,9,'cream');
  txt('♪',438,11,{color:'cream'});rect(461,10,10,8,'cream');rect(463,12,6,4,'ink');
}
function pad({extra=false,aim=false,inGutter=false}={}){
  const y=inGutter?220:213;
  const btn=(s,x,y,w,h,fill='cream')=>label(s,x,y,w,h,fill);
  btn('< >',8,y-9,56,48,aim?'orange':'concreteLight');
  btn('Kabel',extra?294:347,y+4,54,48);
  if(extra)btn('Kabel ↑',353,y-12,60,48,aim?'orange':'cream');
  btn('Sprung',419,y-5,55,50,'orange');
}
function bossbar(name,hp,max,y=35,phase=1){
  rect(99,y,282,25,'ink');txt(name,109,y+9,{color:'cream'});
  for(let i=0;i<max;i++){
    rect(211+i*11,y+7,9,10,i<hp?'orange':'concreteLight');
    if(i>=hp)rect(212+i*11,y+8,7,8,'ink');
  }
  txt('P'+phase,354,y+9,{color:'cream'});
}
function bubble(s,x,y,w,tail,{big=false,kind='cream'}={}){
  const sc=big?2:1,h=big?29:21;
  rect(x,y,w,h,'ink');rect(x+2,y+2,w-4,h-4,kind);
  rect(tail-3,y+h-1,7,5,'ink');rect(tail-2,y+h-2,4,4,kind);
  mid(s,x+w/2,y+(big?7:7),{scale:sc});
}
function edge(){
  for(const x of [210,286]){
    rect(x,236,9,4,'ink');rect(x+1,234,7,3,'orange');
    rect(x+2,234,2,3,'ink');
  }
}
function route(x,y,w,steps,cur=1){
  rect(x,y+3,w,2,'wood');
  steps.forEach((s,i)=>{const px=x+Math.round(i*w/(steps.length-1));rect(px-3,y,7,7,i===cur?'orange':'ink');mid(s,px,y+13,{color:'ink'});});
}
function note(s){rect(0,251,480,19,'cream');mid(s,240,257);}
function menuTitle(main,sub){
  mid(main,240,53,{scale:2});
  if(sub)mid(sub,240,77,{color:'wood'});
}
function slider(x,y,amount,w=120){
  rect(x,y+5,w,4,'ink');rect(x+1,y+6,w-2,2,'concreteLight');
  rect(x+Math.round(amount*(w-11)),y,11,14,'ink');rect(x+2+Math.round(amount*(w-11)),y+2,7,10,'orange');
}
function hudWarning(A){
  stage('market',64,{quiet:true,table:false});platform(203,160,185,'market');
  hud('Großmarkt');
  sprite('hans',145,216);sprite('cart',341,224);sprite('cart',323,144);
  pad();
  if(A){
    rect(0,29,480,25,'cream');rect(0,52,480,2,'ink');
    sprite('cart',16,33,1,{facing:-1});txt('← Boden',47,34,{scale:2});
    rect(229,31,2,19,'wood');sprite('cart',248,33,1,{facing:-1});txt('← Regalgang',279,34,{scale:2});
    rect(291,237,49,2,'orange');rect(291,157,81,2,'orange');
  }else{
    label('← Boden',326,189,75,19,'orange');
    label('← Regalgang',306,115,95,19,'orangeLight');
    rect(399,199,9,2,'ink');rect(405,196,3,8,'ink');
    rect(399,125,9,2,'ink');rect(405,122,3,8,'ink');
  }
}
function aim(A,scene){
  if(scene==='ducken'){
    stage('market',205,{quiet:true,table:false});hud('Großmarkt');
    if(A){
      label('Stehend',46,93,153,24);label('Geduckt',270,93,153,24,'orangeLight');
      rect(238,84,2,157,'wood');
      sprite('hans',112,216,1,{crouch:false});sprite('folder',106,216);
      sprite('hans',335,216,1,{crouch:true});sprite('folder',333,213);
      label('Treffer',76,173,87,22,'orange');label('Mappe passiert',286,173,123,22);
    }else{
      sprite('hans',192,216,1,{crouch:true});sprite('folder',168,211);
      rect(201,224,16,2,'cream');rect(201,239,16,2,'cream');
      label('↓ Ducken',153,172,96,24,'orange');
      label('Flugbahn über dem Kopf',251,184,204,20);
    }
    return;
  }
  stage('hall',250,{quiet:true,table:false});platform(214,158,105);hud('LAN-Halle');
  sprite('hans',175,216,1,{attacking:true});sprite('jumper',208,134);
  rect(184,181,2,38,'blue');rect(181,178,6,4,'orange');
  pad({extra:!A,aim:true});
  if(A){
    label('↑ Zielen',69,193,86,24,'orangeLight');
    rect(22,171,32,32,'ink');rect(24,173,28,28,'cream');mid('↑',38,180,{scale:2});
    label('Tastatur: U + X',12,41,130,20);
    label('Ziehen, dann Kabel',273,41,193,20);
  }else{
    label('Tastatur: C',12,41,114,20);
    label('Kabel ↑: direkt',293,41,173,20);
  }
}
function menus(A,scene){
  if(scene==='titel'){
    stage('hall',31,{quiet:true,table:false});sprite('hans',29,167,3);sprite('walker',403,191,2,{facing:-1});
    panel(101,34,278,197,'orange');
    mid('VEREINSABEND',240,52,{color:'wood'});rect(125,65,230,30,'ink');mid('Hans-networX',240,70,{scale:3,color:'orange'});
    mid('Drei Levels. Ein Kabel. Viele Nörgler.',240,108);
    button('Spiel starten',152,134,176,A);
    button('Steuerung',152,163,176,!A);
    mid('Punkterekord 016300',240,202,{color:'wood'});
    if(!A)label('Tastatur / Touch',168,233,144,20,'orangeLight');
  }else{
    stage('hall',50,{quiet:true});hud('LAN-Halle');sprite('hans',34,216);
    panel(46,37,388,201,'orange');
    menuTitle('Auch der Obmann','braucht mal Pause');
    if(A){
      button('Weiter',66,100,140,true,29);button('Steuerung',66,135,140,false,29);button('Zum Titel',66,170,140,false,29);
      txt('Einstellungen',236,104,{color:'wood'});
      button('Ton',235,121,169);button('Bedienung',235,148,169);button('Bewegung',235,175,169);
    }else{
      button('Weiter',144,96,192,true,30);
      button('Ton / Anzeige',68,139,165);button('Bedienung',248,139,164);
      button('Steuerung',68,170,165);button('Zum Titel',248,170,164);
      mid('Tabs wechseln mit Tab oder Pfeiltasten',240,213,{color:'wood'});
    }
  }
}
function bosses(A,scene){
  const kassier=scene!=='oberfan',name=kassier?'Kassier':'Oberfan';
  stage(kassier?'market':'field',136,{quiet:true,table:false});
  hud(kassier?'Großmarkt':'Sportplatz');
  sprite('hans',151,216);
  sprite(kassier?'cashier':'boss',301,200,1,{facing:-1});
  if(kassier){S.decoration(ctx,{type:'checkout',x:394,y:207,w:100,h:33},0);sprite('folder',290,202);}
  else{sprite('ball',284,199);S.decoration(ctx,{type:'building',x:387,y:138,w:112,h:102},0);}
  if(A){
    bossbar(name,kassier?5:4,kassier?10:8,35,2);
    label(kassier?'! Doppelwurf':'! Ballwurf',261,168,114,22,'orange');
    sprite(kassier?'folder':'ball',230,191,1,{facing:1});
    label('→ Zurück',181,166,73,19);
  }else{
    label(kassier?'Kassier · 5/10':'Oberfan · 4/8',157,35,166,24);
    label(kassier?'Zweite Prüfung':'Zweite Halbzeit',151,63,178,22,'orangeLight');
    for(let i=0;i<3;i++)rect(303+i*10,185,5,8,'orange');
    sprite(kassier?'folder':'ball',231,186,1,{facing:1});rect(226,190,4,2,'cream');
    label('Sichere Distanz',140,244,180,19);
  }
}
function level(A,scene){
  if(scene==='regalgang'){
    stage('market',150,{quiet:true,table:false});hud('Großmarkt',5);
    platform(141,190,70,'market');platform(205,157,230,'market');
    sprite('hans',107,216);sprite('cart',380,141,1,{facing:-1});sprite('switch',293,141);
    if(A){
      woodSign('Vorplatz\nAuf Warnung achten',39,118,140,38,true);
      label('↓ Abgang',413,169,63,22,'orangeLight');
      sprite('beer',321,222);
    }else{
      platform(73,190,70,'market');
      woodSign('Regalrunde optional',33,111,153,26,true);
      label('→ Oben weiter',214,102,139,24,'orangeLight');
      label('→ Bodenweg',215,208,133,23);
    }
    return;
  }
  if(scene==='sportplatz'){
    stage('field',150,{quiet:true,table:false,pit:true});hud('Sportplatz',5);edge();
    sprite('hans',116,216);sprite('checkpoint',361,212,1,{frame:1});
    if(A){
      platform(149,205,63,'field');platform(284,206,55,'field');
      woodSign('Von der Bank springen',73,132,154,25,true);
      sprite('ball',322,201);
    }else{
      platform(181,204,140,'field');platform(323,175,74,'field');
      woodSign('Oben zum Patchfeld →',77,130,159,25,true);
      sprite('switch',358,157);
    }
    return;
  }
  stage(A?'hall':'field',90,{quiet:true,table:false,pit:true});
  edge();hud(A?'LAN-Halle':'Sportplatz',5);
  sprite('hans',124,216);sprite('checkpoint',312,212,1,{frame:1});
  if(A){
    platform(139,195,50);platform(196,167,61);platform(267,143,74);
    sprite('switch',299,125);sprite('beer',188,221);sprite('pizza',338,221);
    woodSign('Kurz am Boden\nOder oben zum Switch',28,106,166,40,true);
  }else{
    platform(175,200,123,'field');platform(296,175,66,'field');
    sprite('switch',259,181);sprite('walker',340,151,1,{facing:-1});
    woodSign('Zum Patchfeld →',89,133,127,26,true);
  }
  panel(29,38,422,55);
  mid(A?'Route mit Abzweig':'Abwechslungsreiche Pflichtstrecke',240,48);
  route(77,62,326,A?['Start','Übung','Abzweig','Tor']:['Start','Übung','Mitte','Tor'],2);
}
function art(A){
  stage('market',78,{quiet:A,table:false,pit:true});platform(257,170,145,'market');
  hud('Großmarkt',5);
  edge();
  const actor=(name,x,y)=>{
    if(!A){rect(x-2,y-2,20,28,'cream');rect(x+2,y-4,12,32,'cream');}
    sprite(name,x,y);
  };
  actor('hans',149,216);actor('customer',200,216);actor('jumper',298,145);
  if(A){
    // The visible held list is retained on walkers. A patch and longer cap mark jumpers.
    rect(299,146,15,3,'ink');rect(300,148,12,4,'cream');rect(303,149,7,1,'ink');
  }else label('↑',297,130,17,14,'cream');
  sprite('cart',365,224);
  label(A?'Ruhige Laufzone':'Heller Figurenrand',18,39,158,22);
}
function words(A,scene){
  const sign=scene==='schild';
  stage(sign?'field':'market',54,{quiet:true,table:false});hud(sign?'Sportplatz':'Großmarkt');
  sprite('hans',145,216);sprite(sign?'fan':'customer',296,216,1,{facing:-1});
  if(sign){
    const lines=A?'Das Internet ist Nachts\nwegen der kalten Temperaturen\nnicht verfügbar':'Das Internet ist Nachts wegen\nder kalten Temperaturen\nnicht verfügbar';
    if(A)woodSign(lines,125,110,224,63,true);
    else{woodSign('',115,110,250,63,true);rect(123,117,234,46,'cream');lines.split('\n').forEach((s,i)=>mid(s,240,124+11*i));}
    label('Ein Schild im Mittelabschnitt',103,37,274,20);
  }else if(A){
    bubble('Wer hat das bestellt?',223,173,154,304,{});
    label('Blickkontakt',34,41,124,20);
    label('Eine Zeile je Kunde',171,41,177,20,'orangeLight');
  }else{
    bubble('Meine Kühlkette!',230,167,139,304,{});
    label('Beschwerde 1 beim Annähern',34,41,233,20);
    label('Flucht bleibt still',282,41,167,20,'orangeLight');
  }
}
function access(A,scene){
  if(scene==='treffer'){
    stage('hall',90,{quiet:true,table:false});hud('LAN-Halle',4);
    sprite('hans',192,216);sprite('walker',223,216,1,{facing:-1});
    if(A){label('Schutz',176,189,50,16,'orangeLight');rect(190,240,21,2,'orange');}
    else{rect(190,215,2,24,'cream');rect(208,215,2,24,'cream');label('Treffer · Kurz geschützt',100,29,280,25,'orangeLight');}
    return;
  }
  stage('hall',134,{quiet:true,table:false});hud('LAN-Halle');
  panel(47,36,386,200,'orange');menuTitle('Anzeige und Bewegung',A?'Drei getrennte Schalter':'Ein direkt erreichbares Profil');
  if(A){
    button('Kamerawackeln',68,98,201);label('Aus',288,98,111,23,'orange');
    button('Trefferblinken',68,131,201);label('Aus',288,131,111,23,'orange');
    button('Hintergrundbewegung',68,164,201);label('Wenig',288,164,111,23,'orangeLight');
  }else{
    button('Ruhige Anzeige an',82,106,316,true,34);
    mid('Kein Wackeln. Ruhiger Hintergrund.',240,158);
    mid('Treffer: Randmarke statt Blinken.',240,175);
  }
  button('Zurück',165,200,150);
}
function audio(A){
  stage('hall',135,{quiet:true});hud('LAN-Halle');
  panel(43,35,394,204,'orange');menuTitle('Ton',A?'Zwei Regler und ein Warnsignal':'Schnellwahl mit zwei Reglern');
  txt('Musik',70,105);slider(181,100,A?.22:.32,190);txt(A?'22%':'32%',383,105);
  txt('Effekte',70,130);slider(181,125,.62,190);txt('62%',383,130);
  if(A)button('Wagenwarnung testen',77,153,326,true,29);
  else{button('Vereinsabend',77,153,156,true,29);button('Leise Musik',247,153,156,false,29);}
  button('Zurück',159,199,162);
}
function result(A,scene){
  const final=scene==='finale',over=scene==='spiel-vorbei';
  stage(final?'market':over?'hall':'field',80,{quiet:true,table:false});
  sprite('hans',43,192,2);sprite(final?'folder':'ball',423,218);
  panel(66,34,348,204,'orange');
  menuTitle(final?'Feierabend!':over?'Spiel vorbei':'Level geschafft!',final?'Der Rechnungsabschluss ist durch.':over?'Zu viele Beschwerden auf einmal.':'Kabine frei. Als Nächstes der Großmarkt.');
  if(over){
    sprite('checkpoint',232,103,1,{frame:1});
    mid(A?'Ab dem letzten Patchfeld':'Punkte dieser Runde 011100',240,147,{color:'wood'});
    button('Noch einmal',96,176,288,true);button('Zum Titel',96,204,288);
    return;
  }
  if(A&&final){
    txt('LAN-Halle',89,104);txt('005600',324,104);
    txt('Sportplatz',89,119);txt('005500',324,119);
    txt('Großmarkt',89,134);txt('005200',324,134);
    txt('Punkterekord',89,149,{color:'wood'});txt('016300',324,149,{color:'wood'});
  }else if(A){
    txt('Levelpunkte',89,104);txt('005500',324,104);
    txt('Switches',89,119);txt('6/6  +1000',318,119);
    txt('Aktive Spielzeit',89,134);txt('01:46',342,134);
    txt('Neustarts',89,149);txt('0',366,149);
  }else{
    for(let i=0;i<6;i++)sprite('switch',112+i*46,102,2);
    mid('Vollständiger Patchsatz',240,139,{color:'wood'});
    mid(final?'Gesamt 016300 · 3 Levels':'005500 Punkte · 01:46',240,153);
  }
  button(final?'Neue Runde':'Zum Großmarkt',96,176,288,true);
  button(final?'Zum Titel':'Level üben',96,204,288);
}
const map={'UX-01':hudWarning,'UX-02':aim,'UX-03':menus,'BAL-01':bosses,'LD-01':level,'ART-01':art,'TXT-01':words,'A11Y-01':access,'AUD-01':audio,'UI-04':result};
map[MOCK.id](MOCK.variant==='A',new URLSearchParams(location.search).get('szene')||MOCK.scenes[0]);
document.documentElement.dataset.ready='true';
