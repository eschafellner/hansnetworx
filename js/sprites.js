/* Pixelgrafik und eingebettete 5×7-Schrift: keine externen Bibliotheken. */
(function () {
  'use strict';
  const P = HN.P;
  const glyphs = {
    ' ': ['00000','00000','00000','00000','00000','00000','00000'],
    A:['01110','10001','10001','11111','10001','10001','10001'],
    B:['11110','10001','10001','11110','10001','10001','11110'],
    C:['01111','10000','10000','10000','10000','10000','01111'],
    D:['11110','10001','10001','10001','10001','10001','11110'],
    E:['11111','10000','10000','11110','10000','10000','11111'],
    F:['11111','10000','10000','11110','10000','10000','10000'],
    G:['01111','10000','10000','10111','10001','10001','01111'],
    H:['10001','10001','10001','11111','10001','10001','10001'],
    I:['01110','00100','00100','00100','00100','00100','01110'],
    J:['00001','00001','00001','00001','10001','10001','01110'],
    K:['10001','10010','10100','11000','10100','10010','10001'],
    L:['10000','10000','10000','10000','10000','10000','11111'],
    M:['10001','11011','10101','10101','10001','10001','10001'],
    N:['10001','11001','10101','10011','10001','10001','10001'],
    O:['01110','10001','10001','10001','10001','10001','01110'],
    P:['11110','10001','10001','11110','10000','10000','10000'],
    Q:['01110','10001','10001','10001','10101','10010','01101'],
    R:['11110','10001','10001','11110','10100','10010','10001'],
    S:['01111','10000','10000','01110','00001','00001','11110'],
    T:['11111','00100','00100','00100','00100','00100','00100'],
    U:['10001','10001','10001','10001','10001','10001','01110'],
    V:['10001','10001','10001','10001','10001','01010','00100'],
    W:['10001','10001','10001','10101','10101','10101','01010'],
    X:['10001','10001','01010','00100','01010','10001','10001'],
    Y:['10001','10001','01010','00100','00100','00100','00100'],
    Z:['11111','00001','00010','00100','01000','10000','11111'],
    a:['00000','00000','01110','00001','01111','10001','01111'],
    b:['10000','10000','10110','11001','10001','10001','11110'],
    c:['00000','00000','01111','10000','10000','10000','01111'],
    d:['00001','00001','01101','10011','10001','10001','01111'],
    e:['00000','00000','01110','10001','11111','10000','01111'],
    f:['00110','01001','01000','11100','01000','01000','01000'],
    g:['00000','01111','10001','10001','01111','00001','01110'],
    h:['10000','10000','10110','11001','10001','10001','10001'],
    i:['00100','00000','01100','00100','00100','00100','01110'],
    j:['00010','00000','00110','00010','00010','10010','01100'],
    k:['10000','10000','10010','10100','11000','10100','10010'],
    l:['01100','00100','00100','00100','00100','00100','01110'],
    m:['00000','00000','11010','10101','10101','10001','10001'],
    n:['00000','00000','10110','11001','10001','10001','10001'],
    o:['00000','00000','01110','10001','10001','10001','01110'],
    p:['00000','11110','10001','10001','11110','10000','10000'],
    q:['00000','01111','10001','10001','01111','00001','00001'],
    r:['00000','00000','10110','11001','10000','10000','10000'],
    s:['00000','00000','01111','10000','01110','00001','11110'],
    t:['01000','01000','11100','01000','01000','01001','00110'],
    u:['00000','00000','10001','10001','10001','10011','01101'],
    v:['00000','00000','10001','10001','10001','01010','00100'],
    w:['00000','00000','10001','10001','10101','10101','01010'],
    x:['00000','00000','10001','01010','00100','01010','10001'],
    y:['00000','00000','10001','10001','01111','00001','01110'],
    z:['00000','00000','11111','00010','00100','01000','11111'],
    'ä':['01010','00000','01110','00001','01111','10001','01111'],
    'ö':['01010','00000','01110','10001','10001','10001','01110'],
    'ü':['01010','00000','10001','10001','10001','10011','01101'],
    'Ä':['01010','01110','10001','11111','10001','10001','10001'],
    'Ö':['01010','01110','10001','10001','10001','10001','01110'],
    'Ü':['01010','10001','10001','10001','10001','10001','01110'],
    'ß':['01100','10010','10010','10100','10010','10001','10110'],
    '0':['01110','10001','10011','10101','11001','10001','01110'],
    '1':['00100','01100','00100','00100','00100','00100','01110'],
    '2':['01110','10001','00001','00010','00100','01000','11111'],
    '3':['11110','00001','00001','01110','00001','00001','11110'],
    '4':['00010','00110','01010','10010','11111','00010','00010'],
    '5':['11111','10000','10000','11110','00001','00001','11110'],
    '6':['01110','10000','10000','11110','10001','10001','01110'],
    '7':['11111','00001','00010','00100','01000','01000','01000'],
    '8':['01110','10001','10001','01110','10001','10001','01110'],
    '9':['01110','10001','10001','01111','00001','00001','01110'],
    '.':['00000','00000','00000','00000','00000','00110','00110'],
    ',':['00000','00000','00000','00000','00110','00100','01000'],
    ':':['00000','00110','00110','00000','00110','00110','00000'],
    ';':['00000','00110','00110','00000','00110','00100','01000'],
    '!':['00100','00100','00100','00100','00100','00000','00100'],
    '?':['01110','10001','00001','00010','00100','00000','00100'],
    '-':['00000','00000','00000','11111','00000','00000','00000'],
    '+':['00000','00100','00100','11111','00100','00100','00000'],
    '/':['00001','00001','00010','00100','01000','10000','10000'],
    '\\':['10000','10000','01000','00100','00010','00001','00001'],
    '(' :['00010','00100','01000','01000','01000','00100','00010'],
    ')' :['01000','00100','00010','00010','00010','00100','01000'],
    '[' :['01110','01000','01000','01000','01000','01000','01110'],
    ']' :['01110','00010','00010','00010','00010','00010','01110'],
    '=':['00000','00000','11111','00000','11111','00000','00000'],
    '%':['11001','11010','00100','01000','10110','00110','00000'],
    '"':['01010','01010','01010','00000','00000','00000','00000'],
    "'":['00100','00100','01000','00000','00000','00000','00000'],
    '>':['10000','01000','00100','00010','00100','01000','10000'],
    '<':['00001','00010','00100','01000','00100','00010','00001'],
    '→':['00000','00100','00010','11111','00010','00100','00000'],
    '←':['00000','00100','01000','11111','01000','00100','00000'],
    '↑':['00100','01110','10101','00100','00100','00100','00000'],
    '↓':['00100','00100','00100','10101','01110','00100','00000'],
    '×':['00000','10001','01010','00100','01010','10001','00000'],
    '…':['00000','00000','00000','00000','00000','00000','10101'],
    '–':['00000','00000','00000','11111','00000','00000','00000'],
    '·':['00000','00000','00000','00100','00000','00000','00000'],
    '♪':['00100','00110','00101','00100','00100','11100','11000'],
    '’':['00100','00100','01000','00000','00000','00000','00000'],
    '|':['00100','00100','00100','00100','00100','00100','00100'],
    '&':['01100','10010','10100','01000','10101','10010','01101'],
    '_':['00000','00000','00000','00000','00000','00000','11111'],
    '#':['01010','01010','11111','01010','11111','01010','01010'],
    '@':['01110','10001','10111','10101','10111','10000','01111'],
    '€':['00111','01000','11110','01000','11110','01000','00111']
  };
  function width(s, scale) { return Math.max.apply(null, String(s).split('\n').map(line => Math.max(0, line.length * 6 - 1))) * (scale || 1); }
  function linesFor(s, maxWidth, scale) {
    const lines = [];
    String(s).split('\n').forEach(paragraph => {
      let line = '';
      paragraph.split(' ').forEach(word => {
        if (line && maxWidth && width(line + ' ' + word, scale) > maxWidth) { lines.push(line); line = word; }
        else line += (line ? ' ' : '') + word;
      });
      lines.push(line);
    });
    return lines;
  }
  function text(ctx, s, x, y, options) {
    const o = options || {}, scale = o.scale || 1;
    const lines = linesFor(s, o.maxWidth, scale);
    ctx.fillStyle = o.color || P.cream;
    lines.forEach((line, lineNo) => {
      let start = Math.round(x);
      if (o.align === 'center') start -= Math.floor(width(line,scale) / 2);
      if (o.align === 'right') start -= width(line,scale);
      Array.from(line).forEach((char, i) => {
        const glyph = glyphs[char] || glyphs['?'];
        glyph.forEach((row, yy) => { for (let xx=0; xx<5; xx++) if(row[xx]==='1') ctx.fillRect(start+i*6*scale+xx*scale, Math.round(y)+(lineNo*10+yy)*scale, scale, scale); });
      });
    });
    return lines.length * 10 * scale;
  }
  const cache = {}, replacements = {};
  const dimensions = {hans:[16,24],walker:[16,24],jumper:[16,24],fan:[16,24],customer:[16,24],boss:[32,40],cashier:[32,40],pizza:[12,12],beer:[12,12],switch:[12,12],checkpoint:[16,28],heart:[9,8],ball:[10,10],cart:[24,16],folder:[12,10]};
  function rect(ctx,color,x,y,w,h) {ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
  function person(ctx,name,frame,cry,crouch,attacking) {
    const boss = name === 'boss', f = frame % 4, walk = f === 1 ? -2 : f === 3 ? 2 : 0;
    if(name==='cashier') {
      // Waistcoat, spectacles and a conspicuously fat account folder.
      rect(ctx,P.ink,8,0,17,13);rect(ctx,P.orangeLight,9,3,14,9);rect(ctx,P.wood,8,0,17,4);rect(ctx,P.concreteLight,9,1,5,2);
      rect(ctx,P.ink,9,5,6,4);rect(ctx,P.ink,18,5,6,4);rect(ctx,P.ink,15,6,3,1);rect(ctx,P.skyLight,10,6,3,1);rect(ctx,P.skyLight,19,6,3,1);
      rect(ctx,P.ink,13,10,7,1);if(cry){rect(ctx,P.sky,12,9,2,5);rect(ctx,P.sky,21,9,2,5);rect(ctx,P.blue,15,11,4,1);}
      rect(ctx,P.ink,4,12,24,20);rect(ctx,P.grassDark,6,14,20,16);rect(ctx,P.cream,14,13,5,17);rect(ctx,P.orangeDark,16,15,2,11);
      rect(ctx,P.ink,1,15,5,15);rect(ctx,P.orangeLight,2,17,3,11);rect(ctx,P.ink,27,15,5,15);rect(ctx,P.orangeLight,28,17,3,11);
      rect(ctx,P.ink,6,30,10,10+Math.min(0,walk));rect(ctx,P.ink,19,30,9,10-Math.max(0,walk));rect(ctx,P.wood,7,31,7,6);rect(ctx,P.wood,20,31,6,6);
      rect(ctx,P.ink,5,37+Math.min(0,walk),11,3);rect(ctx,P.ink,18,37-Math.max(0,walk),11,3);
      if(!cry){rect(ctx,P.ink,23,18,9,13);rect(ctx,P.woodLight,24,19,7,11);rect(ctx,P.cream,25,20,5,3);rect(ctx,P.orange,24,28,7,1);}
      return;
    }
    if (boss) {
      rect(ctx,P.ink,6,1,18,10);rect(ctx,P.woodLight,8,3,14,10);rect(ctx,P.ink,7,1,17,4);
      rect(ctx,P.ink,11,7,2,2);rect(ctx,P.ink,20,7,2,2);rect(ctx,cry?P.blue:P.red,14,10,6,1);
      rect(ctx,P.ink,4,12,24,19);rect(ctx,P.red,6,14,20,15);rect(ctx,P.cream,15,14,5,15);
      rect(ctx,P.ink,1,15,5,14);rect(ctx,P.woodLight,2,17,3,10);rect(ctx,P.ink,27,15,5,14);rect(ctx,P.woodLight,28,17,3,10);
      rect(ctx,P.ink,7,30,9,10+Math.min(0,walk));rect(ctx,P.ink,19,30,8,10-Math.max(0,walk));rect(ctx,P.blue,8,31,6,6);rect(ctx,P.blue,20,31,5,6);
      rect(ctx,P.cream,5,37+Math.min(0,walk),11,3);rect(ctx,P.cream,18,37-Math.max(0,walk),11,3);
      rect(ctx,P.orange,3,12,25,3);rect(ctx,P.orangeDark,4,15,3,10);
      if(cry){rect(ctx,P.sky,11,9,2,5);rect(ctx,P.sky,21,9,2,4);}
      return;
    }
    const isHans=name==='hans', shirt=isHans?P.orange:(name==='jumper'||name==='customer')?P.grass:name==='fan'?P.red:P.blue;
    const y=crouch?6:0;
    rect(ctx,P.ink,4,y+1,9,9);rect(ctx,P.orangeLight,5,y+3,7,7);
    rect(ctx,isHans?P.wood:P.ink,4,y,9,4);
    if(isHans){rect(ctx,P.wood,12,y+2,4,2);rect(ctx,P.ink,5,y+5,3,3);rect(ctx,P.ink,10,y+5,3,3);rect(ctx,P.ink,8,y+6,2,1);rect(ctx,P.skyLight,6,y+6,1,1);rect(ctx,P.skyLight,11,y+6,1,1);}
    else {rect(ctx,P.ink,6,y+5,1,2);rect(ctx,P.ink,10,y+5,1,2);rect(ctx,P.ink,5,y+4,3,1);rect(ctx,P.ink,10,y+4,3,1);}
    rect(ctx,cry?P.blue:P.wood,8,y+9,3,1);
    rect(ctx,P.ink,3,y+10,11,crouch?7:9);rect(ctx,shirt,4,y+11,9,crouch?5:7);
    rect(ctx,P.ink,1,y+11,3,7);rect(ctx,P.orangeLight,2,y+12,2,5);
    if(!isHans||!attacking){rect(ctx,P.ink,13,y+11,3,7);rect(ctx,P.orangeLight,13,y+12,2,5);}
    if(isHans){rect(ctx,P.ink,6,y+12,1,4);rect(ctx,P.ink,8,y+12,1,4);rect(ctx,P.ink,6,y+13,3,1);rect(ctx,P.cream,10,y+12,1,4);rect(ctx,P.cream,12,y+12,1,4);rect(ctx,P.cream,11,y+13,1,1);}
    if(name==='fan'){rect(ctx,P.cream,8,y+11,2,7);rect(ctx,P.orange,3,y+10,12,2);}
    if(name==='customer'){rect(ctx,P.cream,5,y+13,7,5);rect(ctx,P.wood,7,y+14,3,1);rect(ctx,P.cream,13,y+14,3,5);rect(ctx,P.inkLight,14,y+15,1,2);}
    const ly=crouch?21:19;
    rect(ctx,P.ink,4,ly,4,5+Math.min(0,walk));rect(ctx,P.ink,10,ly,4,5-Math.max(0,walk));
    rect(ctx,P.blue,5,ly,2,3+Math.min(0,walk));rect(ctx,P.blue,11,ly,2,3-Math.max(0,walk));
    rect(ctx,P.wood,3,23+Math.min(0,walk),5,1);rect(ctx,P.wood,10,23-Math.max(0,walk),5,1);
    if(cry){rect(ctx,P.sky,6,y+7,1,5);rect(ctx,P.sky,11,y+7,1,4);rect(ctx,P.blue,8,y+8,3,1);}
  }
  function create(name,frame,cry,crouch,attacking) {
    const canvas=document.createElement('canvas'), d=dimensions[name]||[16,16];canvas.width=d[0];canvas.height=d[1];
    const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
    if(['hans','walker','jumper','fan','customer','boss','cashier'].includes(name)) person(c,name,frame||0,cry,crouch,attacking);
    else if(name==='cart'){
      rect(c,P.ink,2,3,18,9);rect(c,P.concreteLight,3,4,16,6);rect(c,P.blue,2,3,18,1);rect(c,P.concrete,4,10,15,2);
      for(let x=5;x<19;x+=4)rect(c,P.blue,x,4,1,6);rect(c,P.blue,3,7,16,1);
      rect(c,P.ink,20,0,2,12);rect(c,P.orange,19,0,5,2);rect(c,P.ink,5,11,16,2);
      for(const x of [5,18]){rect(c,P.ink,x,12,4,4);rect(c,P.concrete,x+1,13,2,2);rect(c,P.cream,x+1+(frame%2),13,1,1);}
    } else if(name==='folder'){
      const tilt=(frame||0)%2;
      rect(c,P.ink,1+tilt,1,9,8);rect(c,P.woodLight,2+tilt,2,7,6);rect(c,P.wood,1+tilt,1,2,8);
      rect(c,P.cream,4+tilt,2,5,4);rect(c,P.inkLight,5+tilt,3,3,1);rect(c,P.orange,3,7,7,1);rect(c,P.ink,2+tilt,0,4,2);
    }
    else if(name==='heart'){
      const rows=['01100110','11111111','11111111','11111111','01111110','00111100','00011000'];
      rows.forEach((r,y)=>Array.from(r).forEach((p,x)=>{if(p==='1')rect(c,P.red,x,y,1,1);}));rect(c,P.redLight,2,1,2,1);
    } else if(name==='pizza'){
      rect(c,P.ink,1,1,10,2);rect(c,P.woodLight,2,1,8,2);rect(c,P.ink,2,3,8,2);rect(c,P.orangeLight,3,3,6,2);rect(c,P.ink,3,5,6,2);rect(c,P.orangeLight,4,5,4,2);rect(c,P.ink,4,7,4,2);rect(c,P.orangeLight,5,7,2,2);rect(c,P.ink,5,9,2,2);rect(c,P.red,4,3,2,2);rect(c,P.red,6,6,1,1);
    } else if(name==='beer'){
      rect(c,P.ink,2,1,7,11);rect(c,P.ink,9,4,3,6);rect(c,P.cream,9,5,2,3);rect(c,P.orange,3,4,5,7);rect(c,P.orangeLight,4,5,1,4);rect(c,P.cream,2,1,7,3);rect(c,P.cream,1,2,3,3);
    } else if(name==='switch'){
      rect(c,P.ink,0,3,12,7);rect(c,P.concreteLight,1,4,10,4);rect(c,P.concrete,1,8,10,1);rect(c,P.orange,1,4,2,2);
      for(let x=4;x<11;x+=2){rect(c,P.ink,x,5,1,2);rect(c,P.blue,x,5,1,1);}rect(c,P.wood,2,10,1,1);rect(c,P.wood,9,10,1,1);
    } else if(name==='checkpoint'){
      const active=frame%2===1;
      rect(c,P.ink,0,0,16,25);rect(c,active?P.orange:P.concrete,1,1,14,22);rect(c,P.ink,3,3,10,4);rect(c,active?P.cream:P.orangeDark,4,4,8,2);
      for(let y=10;y<20;y+=5)for(let x=3;x<13;x+=3){rect(c,P.ink,x,y,2,3);rect(c,active?P.orangeLight:P.blue,x,y,2,1);}rect(c,P.ink,2,25,3,3);rect(c,P.ink,11,25,3,3);
      if(active){rect(c,P.orangeLight,1,1,1,20);rect(c,P.orangeDark,14,2,1,21);}
    } else if(name==='ball'){
      rect(c,P.ink,2,0,6,10);rect(c,P.ink,0,2,10,6);rect(c,P.cream,2,1,6,8);rect(c,P.cream,1,3,8,4);rect(c,P.ink,4,3,3,3);rect(c,P.concrete,2,1,2,1);rect(c,P.concrete,7,6,1,2);
    }
    return canvas;
  }
  function get(name) {
    if(!cache[name])cache[name]=create(name,0,false,false);
    if(!replacements[name] && (HN.SpriteAssets || []).includes(name)) {
      const img=new Image();replacements[name]={image:img,ready:false};
      img.onload=()=>{replacements[name].ready=true;};img.onerror=()=>{replacements[name].failed=true;};img.src='assets/'+name+'.png';
    }
    return replacements[name] && replacements[name].ready ? replacements[name].image : cache[name];
  }
  function draw(ctx,name,x,y,options) {
    const o=options||{},base=get(name), external=replacements[name]&&replacements[name].ready;
    const key=name+':'+((o.frame||0)%4)+':'+!!o.cry+':'+!!o.crouch+':'+!!o.attacking;
    if(!external&&!cache[key])cache[key]=create(name,o.frame||0,o.cry,o.crouch,o.attacking);
    const sprite=external?base:cache[key];
    x=Math.round(x);y=Math.round(y);
    // Kleine ganzzahlige Verformung, mit unveränderter Fußposition. Dadurch
    // bleiben Sprünge lebendig, ohne unscharfe Teilpixel oder verrutschte Füße.
    const squeeze=name==='hans'&&o.squash?Math.round(Math.min(1,Number(o.squash)/.10)*2):0;
    const stretch=name==='hans'&&o.stretch?Math.round(Math.min(1,o.stretch===true?1:Number(o.stretch)/.10)*2):0;
    const dw=sprite.width+squeeze-stretch,dh=sprite.height-squeeze+stretch;
    x-=Math.floor((dw-sprite.width)/2);y+=sprite.height-dh;
    ctx.save();ctx.imageSmoothingEnabled=false;
    if(o.facing===-1){ctx.translate(x+dw,y);ctx.scale(-1,1);ctx.drawImage(sprite,0,0,dw,dh);}
    else ctx.drawImage(sprite,x,y,dw,dh);
    ctx.restore();
  }
  function tile(ctx,type,x,y,variant) {
    x=Math.round(x);y=Math.round(y);variant=variant||0;
    if(type==='grass'||type==='g'){
      rect(ctx,P.wood,x,y,16,16);rect(ctx,P.grassDark,x,y,16,5);rect(ctx,P.grass,x,y,16,3);rect(ctx,P.grassLight,x+2+(variant%3),y,5,1);rect(ctx,P.woodLight,x+3,y+8,3,2);rect(ctx,P.ink,x+10,y+13,2,1);
    }else if(type==='wood'||type==='table'||type==='platform'||type==='='){
      rect(ctx,P.ink,x,y,16,7);rect(ctx,P.woodLight,x,y+1,16,3);rect(ctx,P.wood,x,y+4,16,2);rect(ctx,P.orangeLight,x+1,y+1,5,1);rect(ctx,P.ink,x,y+6,16,1);
    } else {
      rect(ctx,P.concrete,x,y,16,16);rect(ctx,P.concreteLight,x,y,16,3);rect(ctx,P.inkLight,x,y+15,16,1);
      if(variant%5===0){rect(ctx,P.inkLight,x+5,y+8,4,1);rect(ctx,P.inkLight,x+8,y+9,1,3);}else if(variant%3===0)rect(ctx,P.concreteLight,x+11,y+9,2,1);
    }
  }
  const backdrops=new Map();
  function backdrop(ctx,kind,width) {
    const key=kind+width;
    let image=backdrops.get(key);
    if(!image){
      image=document.createElement('canvas');image.width=width;image.height=270;
      const c=image.getContext('2d',{alpha:false});
      if(kind==='field'){
        rect(c,P.sky,0,0,width,270);rect(c,P.skyLight,0,104,width,60);
      }else{
        rect(c,P.cream,0,0,width,270);rect(c,P.concreteLight,0,kind==='market'?185:172,width,98);
        if(kind==='market'){rect(c,P.concrete,0,29,width,6);rect(c,P.woodLight,0,30,width,2);rect(c,P.concreteLight,0,91,width,2);}
      }
      // Only the current display widths are retained after orientation changes.
      if(backdrops.size>=6)backdrops.clear();backdrops.set(key,image);
    }
    ctx.drawImage(image,0,0);
  }
  function background(ctx,level,camera,time) {
    const field=level&&(level.theme==='field'||level.kind==='field'||level.id===2||/Sportplatz/.test(level.name||''));
    const market=level&&(level.theme==='market'||level.id===3);
    const width=ctx.canvas.width;backdrop(ctx,market?'market':field?'field':'hall',width);
    camera=typeof camera==='number'?camera:(camera&&camera.x)||0;time=time||0;
    if(market){
      for(let n=-1;n<5;n++){
        const x=Math.round(n*160-camera*.12%160);
        rect(ctx,P.concrete,x+11,35,5,151);rect(ctx,P.woodLight,x+12,36,2,148);
        rect(ctx,P.wood,x+35,51,103,34);rect(ctx,P.skyLight,x+38,54,97,28);rect(ctx,P.sky,x+39,69,95,11);rect(ctx,P.concrete,x+84,53,3,30);
      }
      // Loaded pallet racks sit behind the traversable aisles, at a slower depth.
      for(let n=-1;n<5;n++){
        const x=Math.round(n*151-camera*.25%151);
        rect(ctx,P.wood,x+5,107,4,107);rect(ctx,P.wood,x+128,107,4,107);
        for(let row=0;row<3;row++){
          const yy=129+row*32;rect(ctx,P.woodLight,x+5,yy,127,4);
          for(let box=0;box<3;box++){
            const bx=x+15+box*35,bh=16+(box+row)%3*3;
            rect(ctx,(box+row)%2?P.concreteLight:P.woodLight,bx,yy-bh,29,bh);rect(ctx,P.cream,bx+8,yy-bh+5,13,6);rect(ctx,P.wood,bx+12,yy-bh+7,5,1);
          }
          if(row===1&&n%2===0)rect(ctx,P.orange,x+80,yy,15,4);
        }
      }
      // The few refrigerator doors stay pale and flat, with no luminous effects.
      for(let n=-1;n<3;n++){
        const x=Math.round(n*281-camera*.36%281)+174;
        decoration(ctx,{type:'coldShelf',x,y:133,w:56,h:79},time);
      }
      for(let n=-1;n<4;n++){
        const x=Math.round(n*184-camera*.31%184);
        rect(ctx,P.concrete,x+18,35,1,14);rect(ctx,P.concrete,x+90,35,1,14);rect(ctx,P.inkLight,x+13,49,83,4);rect(ctx,P.cream,x+16,53,77,3);
      }
      rect(ctx,P.concrete,0,219,width,51);rect(ctx,P.concreteLight,0,220,width,2);
      for(let n=0;n<11;n++){const x=Math.round((n*53-camera*.65)%500);rect(ctx,P.concreteLight,x,228+n%4*9,16,1);if(n%3===0)rect(ctx,P.inkLight,x+23,238,4,1);}
      // Broken loading-lane markings, deliberately quieter than the orange tags.
      for(let n=-1;n<9;n++){const x=Math.round(n*67-camera*.8%67);rect(ctx,P.cream,x,236,27,1);}
    }else if(field){
      for(let n=-1;n<6;n++){
        const cx=Math.round(n*122-(camera*.08+time*1.6)%122), cy=37+(n%3)*11;
        rect(ctx,P.skyLight,cx,cy+5,42,9);rect(ctx,P.skyLight,cx+8,cy,25,7);rect(ctx,P.skyLight,cx+32,cy+4,19,6);
      }
      for(let n=-1;n<9;n++){
        const x=Math.round(n*79-camera*.16%79),h=20+(n*7%15);
        rect(ctx,P.wood,x+18,156-h,4,h+11);rect(ctx,P.grass,x+4,146-h,33,25);rect(ctx,P.grassLight,x+10,139-h,23,17);
      }
      for(let n=-1;n<3;n++){
        const x=Math.round(n*268-camera*.27%268);
        rect(ctx,P.concrete,x+72,70,3,103);rect(ctx,P.concrete,x+52,66,43,6);rect(ctx,P.cream,x+54,67,8,3);rect(ctx,P.cream,x+65,67,8,3);rect(ctx,P.cream,x+76,67,8,3);rect(ctx,P.cream,x+87,67,6,3);
      }
      rect(ctx,P.grassDark,0,164,width,106);
      for(let n=-1;n<6;n++){
        const x=Math.round(n*112-camera*.42%112);
        rect(ctx,P.wood,x,158,90,8);rect(ctx,P.woodLight,x-6,171,101,5);rect(ctx,P.wood,x,182,90,4);rect(ctx,P.inkLight,x+7,166,3,31);rect(ctx,P.inkLight,x+78,166,3,31);
      }
      rect(ctx,P.grass,0,199,width,71);rect(ctx,P.cream,0,207,width,2);
      for(let n=0;n<22;n++){const x=Math.round((n*29-camera*.6)%500);rect(ctx,P.grassLight,x,217+(n*17)%43,3,1);}
      rect(ctx,P.grassLight,0,236,width,1);
    }else{
      for(let n=-1;n<6;n++){
        const x=Math.round(n*128-camera*.17%128);
        rect(ctx,P.wood,x+9,28,5,146);rect(ctx,P.woodLight,x+10,28,2,146);
        rect(ctx,P.wood,x+30,54,75,59);rect(ctx,P.sky,x+33,57,69,53);rect(ctx,P.skyLight,x+34,58,66,13);
        rect(ctx,P.cream,x+34,94,28,4);rect(ctx,P.cream,x+72,84,27,4);rect(ctx,P.wood,x+65,56,3,55);rect(ctx,P.wood,x+32,81,71,3);
        rect(ctx,P.concrete,x+28,113,79,3);rect(ctx,P.concrete,x+49,144,38,2);
        if(n%2===0){rect(ctx,P.woodLight,x+38,131,17,19);rect(ctx,P.cream,x+40,133,13,15);rect(ctx,P.blue,x+42,137,8,1);rect(ctx,P.wood,x+42,141,6,1);}
      }
      rect(ctx,P.wood,0,28,width,6);rect(ctx,P.woodLight,0,29,width,2);
      for(let n=-1;n<5;n++){
        const x=Math.round(n*147-camera*.28%147);
        rect(ctx,P.concrete,x+28,34,1,12);rect(ctx,P.concrete,x+97,34,1,12);rect(ctx,P.inkLight,x+23,46,81,4);rect(ctx,P.cream,x+26,50,74,3);
      }
      for(let n=-1;n<5;n++){
        const x=Math.round(n*137-camera*.35%137);
        rect(ctx,P.wood,x+5,183,114,5);rect(ctx,P.woodLight,x+5,181,114,3);rect(ctx,P.wood,x+14,188,4,27);rect(ctx,P.wood,x+108,188,4,27);
        for(let k=0;k<3;k++){const q=x+13+k*35;rect(ctx,P.concrete,q,159,25,19);rect(ctx,P.blueLight,q+2,161,21,13);rect(ctx,P.inkLight,q+10,178,3,3);rect(ctx,P.concreteLight,q-1,183,28,2);}
        rect(ctx,P.concreteLight,x+21,199,15,21);rect(ctx,P.inkLight,x+24,201,9,2);rect(ctx,P.orangeDark,x+25,217,2,1);
      }
      rect(ctx,P.concrete,0,219,width,51);rect(ctx,P.concreteLight,0,220,width,2);
      for(let n=0;n<10;n++){const x=Math.round((n*57-camera*.7)%500);rect(ctx,P.inkLight,x,237+n%3*11,6,1);rect(ctx,P.concreteLight,x+21,229+n%4*9,2,1);}
      // Kleine Wimpel, leicht versetzt statt einer sterilen symmetrischen Reihe.
      for(let n=-1;n<12;n++){
        const x=Math.round(n*49-camera*.22%49), yy=37+Math.round(Math.sin(n*.9+time*.8));
        rect(ctx,P.wood,x,yy,49,1);const col=n%3===0?P.orange:P.woodLight;
        for(let k=0;k<7;k++)rect(ctx,col,x+12+k,yy+1,13-k*2,1);
      }
    }
  }
  function decoration(ctx,obj,time) {
    const type=obj.type||obj.typ||'crate',x=Math.round(obj.x),y=Math.round(obj.y);time=time||0;
    if(type==='marketSign'){
      const w=obj.w||218,h=obj.h||35;rect(ctx,P.ink,x,y,w,h);rect(ctx,P.cream,x+2,y+2,w-4,h-4);rect(ctx,P.orange,x+2,y+h-6,w-4,4);
      text(ctx,obj.text||'Lindorfy Gastro Großmarkt',x+w/2,y+7,{color:P.ink,align:'center',maxWidth:w-12});
    }else if(type==='priceSign'){
      const w=obj.w||Math.max(38,width(obj.text||'Aktion')+10),h=obj.h||17;
      rect(ctx,P.ink,x,y,w,h);rect(ctx,P.orange,x+1,y+1,w-2,h-2);text(ctx,obj.text||'Aktion',x+w/2,y+5,{color:P.ink,align:'center',maxWidth:w-8});
    }else if(type==='menuBoard'){
      const w=obj.w||184,h=obj.h||64;
      rect(ctx,P.wood,x,y,w,h);rect(ctx,P.woodLight,x+1,y+1,w-2,h-2);rect(ctx,P.ink,x+4,y+4,w-8,h-8);
      text(ctx,'Speisekarte',x+10,y+9,{color:P.orange});
      text(ctx,obj.text||'',x+10,y+24,{color:P.cream,maxWidth:w-20});
      rect(ctx,P.wood,x+8,y+h,4,12);rect(ctx,P.wood,x+w-12,y+h,4,12);
    }else if(type==='palletRack'){
      const w=obj.w||112,h=obj.h||108;
      rect(ctx,P.inkLight,x,y,4,h);rect(ctx,P.inkLight,x+w-4,y,4,h);rect(ctx,P.concrete,x+1,y,1,h);rect(ctx,P.concrete,x+w-3,y,1,h);
      for(let row=0;row<3;row++){
        const yy=y+Math.round(h*(row+1)/3)-4;rect(ctx,P.wood,x,yy,w,4);rect(ctx,P.woodLight,x+1,yy,w-2,1);
        for(let bx=x+10,n=0;bx<x+w-20;bx+=31,n++){
          const bh=15+(n+row)%2*5;rect(ctx,P.ink,bx,yy-bh,25,bh);rect(ctx,P.woodLight,bx+1,yy-bh+1,23,bh-1);rect(ctx,P.wood,bx+11,yy-bh+1,2,bh-1);
          rect(ctx,P.cream,bx+3,yy-bh+5,7,4);rect(ctx,P.concrete,bx+2,yy-2,21,1);
        }
        rect(ctx,P.orange,x+7,yy+1,13,4);
      }
      if(obj.text)text(ctx,obj.text,x+8,y+7,{color:P.ink,maxWidth:w-16});
    }else if(type==='coldShelf'){
      const w=obj.w||76,h=obj.h||70;
      rect(ctx,P.inkLight,x,y,w,h);rect(ctx,P.concreteLight,x+2,y+2,w-4,h-4);rect(ctx,P.skyLight,x+5,y+9,w-10,h-15);rect(ctx,P.cream,x+5,y+3,w-10,4);
      for(let row=0;row<3;row++){
        const yy=y+20+row*Math.floor((h-20)/3);rect(ctx,P.concrete,x+5,yy,w-10,3);
        for(let n=0;n<Math.floor((w-15)/11);n++){rect(ctx,row===1?P.grass:P.woodLight,x+9+n*11,yy-8,7,8);rect(ctx,P.cream,x+10+n*11,yy-5,5,2);}
      }
      rect(ctx,P.concrete,x+Math.floor(w/2),y+9,2,h-15);rect(ctx,P.inkLight,x+Math.floor(w/2)+4,y+Math.floor(h/2),2,9);rect(ctx,P.orange,x+7,y+h-6,12,3);
    }else if(type==='produce'){
      const w=obj.w||34,h=obj.h||22;rect(ctx,P.ink,x,y+5,w,h-5);rect(ctx,P.wood,x+1,y+6,w-2,h-7);rect(ctx,P.woodLight,x+1,y+10,w-2,3);rect(ctx,P.woodLight,x+1,y+h-5,w-2,2);
      for(let n=0;n<Math.floor((w-4)/6);n++){const xx=x+3+n*6,col=n%3===0?P.red:n%3===1?P.grass:P.orangeDark;rect(ctx,col,xx,y+3-n%2,5,5);rect(ctx,P.grassDark,xx+2,y+1-n%2,1,2);}
      rect(ctx,P.cream,x+Math.floor(w/2)-5,y+h-8,10,5);
    }else if(type==='pallet'){
      const w=obj.w||48,h=obj.h||14;rect(ctx,P.wood,x,y,w,h);rect(ctx,P.woodLight,x,y,w,3);rect(ctx,P.woodLight,x,y+h-3,w,3);
      for(let n=0;n<3;n++){const xx=x+4+n*Math.floor((w-8)/3);rect(ctx,P.inkLight,xx,y+5,7,4);}
    }else if(type==='forklift'){
      const w=obj.w||64,h=obj.h||46,bottom=y+h;
      rect(ctx,P.ink,x+5,bottom-25,33,21);rect(ctx,P.orangeDark,x+6,bottom-24,31,18);rect(ctx,P.orange,x+7,bottom-23,14,7);rect(ctx,P.wood,x+19,bottom-31,5,10);
      rect(ctx,P.ink,x+4,y,32,4);rect(ctx,P.ink,x+6,y+4,3,h-27);rect(ctx,P.ink,x+31,y+4,3,h-23);rect(ctx,P.concreteLight,x+10,y+5,20,1);
      rect(ctx,P.ink,x+40,y+1,5,h-6);rect(ctx,P.concrete,x+41,y+2,2,h-9);rect(ctx,P.ink,x+43,bottom-9,w-43,3);rect(ctx,P.concreteLight,x+44,bottom-9,w-44,1);
      for(const xx of [x+6,x+28]){rect(ctx,P.ink,xx,bottom-10,12,10);rect(ctx,P.concrete,xx+3,bottom-7,6,5);rect(ctx,P.inkLight,xx+5,bottom-6,2,3);}
      rect(ctx,P.wood,x+25,bottom-28,5,11);rect(ctx,P.ink,x+23,bottom-17,11,3);rect(ctx,P.cream,x+9,bottom-19,5,3);
    }else if(type==='checkout'){
      const w=obj.w||96,h=obj.h||30;rect(ctx,P.ink,x,y,w,h);rect(ctx,P.concreteLight,x+2,y+2,w-4,h-4);rect(ctx,P.wood,x+3,y+4,w-6,7);
      for(let n=7;n<w-9;n+=10)rect(ctx,P.inkLight,x+n,y+5,2,5);
      rect(ctx,P.wood,x+7,y+h-9,5,9);rect(ctx,P.wood,x+w-12,y+h-9,5,9);rect(ctx,P.concrete,x+5,y+14,w-10,h-20);
      rect(ctx,P.ink,x+w-31,y-17,24,18);rect(ctx,P.concrete,x+w-30,y-16,22,15);rect(ctx,P.blue,x+w-27,y-14,16,7);rect(ctx,P.cream,x+w-25,y-12,10,1);rect(ctx,P.orange,x+w-27,y-4,5,3);
      if(obj.text)text(ctx,obj.text,x+7,y+16,{color:P.ink,maxWidth:w-14});
    }else if(type==='sign'||type==='schild'||type==='banner'||type==='woodsign'){
      const isBanner=type==='banner', w=obj.w||obj.width||Math.min(254,Math.max(124,width(obj.text||'',1)+12));
      const lines=linesFor(obj.text||'',w-12,1),h=obj.h||obj.height||lines.length*10+10;
      rect(ctx,P.ink,x,y,w,h);rect(ctx,isBanner?P.orange:P.woodLight,x+1,y+1,w-2,h-2);
      if(!isBanner){rect(ctx,P.wood,x+2,y+h-3,w-4,1);rect(ctx,P.ink,x+3,y+3,1,1);rect(ctx,P.ink,x+w-4,y+3,1,1);}
      text(ctx,obj.text||'',x+w/2,y+5,{color:P.ink,align:'center',maxWidth:w-12});
      if(type==='woodsign'){rect(ctx,P.wood,x+8,y+h,3,18);rect(ctx,P.wood,x+w-11,y+h,3,18);}
    }else if(type==='rack'){
      const h=obj.h||48;rect(ctx,P.ink,x,y,25,h);rect(ctx,P.concrete,x+2,y+2,21,h-4);
      for(let yy=4;yy<h-4;yy+=8){rect(ctx,P.inkLight,x+4,y+yy,17,6);rect(ctx,P.orange,x+5,y+yy+2,2,1);rect(ctx,P.blueLight,x+10,y+yy+2,8,1);}
    }else if(type==='crate'){
      rect(ctx,P.ink,x,y,23,17);rect(ctx,P.wood,x+1,y+1,21,15);rect(ctx,P.woodLight,x+1,y+4,21,3);rect(ctx,P.woodLight,x+1,y+11,21,2);
      for(let n=0;n<3;n++){rect(ctx,P.ink,x+4+n*6,y+1,3,3);rect(ctx,P.orangeDark,x+5+n*6,y+1,1,2);}
    }else if(type==='plant'){
      rect(ctx,P.wood,x+5,y+14,12,12);rect(ctx,P.woodLight,x+4,y+14,14,3);rect(ctx,P.grass,x+9,y,3,16);rect(ctx,P.grassLight,x+2,y+3,8,4);rect(ctx,P.grass,x+11,y+6,10,4);
    }else if(type==='cable'){
      rect(ctx,P.blue,x,y+5,28,2);rect(ctx,P.blue,x+1,y+2,15,2);rect(ctx,P.blue,x+1,y+3,2,4);rect(ctx,P.blue,x+15,y+3,2,6);rect(ctx,P.orange,x+28,y+4,4,4);
    }else if(type==='bench'){
      rect(ctx,P.wood,x,y,64,5);rect(ctx,P.woodLight,x,y,64,2);rect(ctx,P.wood,x+7,y+5,4,15);rect(ctx,P.wood,x+54,y+5,4,15);
    }else if(type==='goal'){
      const w=obj.w||72,h=obj.h||49;
      rect(ctx,P.concreteLight,x+3,y+4,w,h);rect(ctx,P.cream,x,y,w,3);rect(ctx,P.cream,x,y,3,h);rect(ctx,P.cream,x+w-3,y,3,h);
      // Dünne, versetzte Netzknoten bleiben Teil des Sportplatzes.
      for(let xx=8;xx<w-3;xx+=9)rect(ctx,P.skyLight,x+xx,y+4,1,h-4);
      for(let yy=10;yy<h;yy+=9)rect(ctx,P.skyLight,x+4,y+yy,w-8,1);
      rect(ctx,P.wood,x-3,y+h,9,2);rect(ctx,P.wood,x+w-6,y+h,9,2);
    }else if(type==='building'){
      const w=obj.w||150,h=obj.h||84;
      rect(ctx,P.wood,x-5,y-6,w+10,8);rect(ctx,P.woodLight,x,y,w,h);rect(ctx,P.cream,x+2,y+3,w-4,h-6);
      rect(ctx,P.concrete,x,y+h-11,w,11);rect(ctx,P.wood,x+7,y+14,35,26);rect(ctx,P.sky,x+10,y+17,29,20);rect(ctx,P.wood,x+23,y+16,2,22);
      rect(ctx,P.wood,x+w-43,y+14,35,26);rect(ctx,P.skyLight,x+w-40,y+17,29,20);rect(ctx,P.wood,x+w-26,y+16,2,22);
      rect(ctx,P.wood,x+w/2-18,y+24,36,h-24);rect(ctx,P.ink,x+w/2-15,y+27,30,h-27);
      rect(ctx,P.woodLight,x+w/2-14,y+28,28,h-28);rect(ctx,P.orange,x+w/2+7,y+h-22,3,2);
      rect(ctx,P.wood,x+w/2-28,y+8,56,12);text(ctx,'Kabinen',x+w/2,y+10,{color:P.cream,align:'center'});
    }else if(type==='flag'){
      const h=obj.h||42,w=obj.w||25;
      rect(ctx,P.wood,x,y,2,h);const wave=Math.round(Math.sin(time*2+x)*1);
      rect(ctx,P.orange,x+2,y+2,w,12);rect(ctx,P.orangeDark,x+w-3,y+3+wave,7,12);rect(ctx,P.cream,x+6,y+6,11,2);rect(ctx,P.wood,x-3,y+h,8,2);
    }else if(type==='monitor'){
      rect(ctx,P.ink,x,y,22,17);rect(ctx,P.blue,x+2,y+2,18,12);rect(ctx,P.skyLight,x+4,y+4,9,1);rect(ctx,P.concrete,x+9,y+17,4,4);rect(ctx,P.ink,x+5,y+21,12,2);
    }else if(type==='door'||type==='exit'){
      rect(ctx,P.wood,x,y,38,60);rect(ctx,P.ink,x+3,y+3,32,57);rect(ctx,P.woodLight,x+5,y+5,28,54);rect(ctx,P.orange,x+27,y+32,3,2);
      rect(ctx,P.ink,x-5,y-13,48,11);text(ctx,obj.text||'Ausgang',x+19,y-11,{align:'center',color:P.orange});
    }else if(type==='lamp'){
      rect(ctx,P.wood,x+12,y,2,28);rect(ctx,P.inkLight,x,y+26,29,4);rect(ctx,P.cream,x+2,y+30,25,3);
    }
  }
  HN.Sprites={get,draw,text,width,linesFor,background,decoration,tile,dimensions};
}());
