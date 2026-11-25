/* Level 3: a fictional catering wholesaler. Shelves, encounters and cart waves
 * are data. Carts are introduced on an empty, continuous floor before rows and
 * the optional raised shelf lane appear. Last 1,000px contain no cart spawns. */
(function () {
  'use strict';
  const H=window.HN=window.HN||{};
  H.Levels=H.Levels||[];
  const width=12000,gaps=[[3456,3520],[6784,6848],[10112,10176]],platforms=[];
  let cursor=0;
  for(const gap of gaps.concat([[width,width]])) {platforms.push({x:cursor,y:240,w:gap[0]-cursor,h:30,type:'ground'});cursor=gap[1];}
  const clusters=[400,1760,2880,3680,5200,6240,8240,10320];
  clusters.forEach((x,i)=>{
    platforms.push({x,y:208,w:112,h:10,type:'shelf',oneWay:true});
    platforms.push({x:x+128,y:176,w:112,h:10,type:'shelf',oneWay:true});
    if(i%2===0)platforms.push({x:x+256,y:144,w:96,h:10,type:'shelf',oneWay:true});
    platforms.push({x:x+368,y:208,w:96,h:10,type:'shelf',oneWay:true});
  });
  // Wide optional aisles: 80px above the floor, leaving full single jumps below safe.
  platforms.push({x:7104,y:208,w:112,h:10,type:'shelf',oneWay:true});
  platforms.push({x:7232,y:160,w:768,h:10,type:'shelf',oneWay:true});
  platforms.push({x:8848,y:208,w:112,h:10,type:'shelf',oneWay:true});
  platforms.push({x:8976,y:160,w:1280,h:10,type:'shelf',oneWay:true});
  const enemies=[];
  [440,650,1740,1900,3000,3190,3630,3780,5050,5260,5450,5700,5910,6230,6460,6960,8150,8360,8550,8750,10010,10300,10520,10720,10910].forEach((x,i)=>{
    enemies.push({x,y:216,kind:i>2&&i%3===1?'jumper':'walker',left:x-48,right:x+64});
  });
  [2,4,6].forEach((index,i)=>{const x=clusters[index]+148;enemies.push({x,y:152,kind:i%2?'jumper':'walker',left:x-8,right:x+56});});
  const items=[
    {id:'market-switch-1',kind:'switch',x:676,y:126},
    {id:'market-switch-2',kind:'switch',x:3040,y:158},
    {id:'market-switch-3',kind:'switch',x:5480,y:126},
    {id:'market-switch-4',kind:'switch',x:7656,y:142},
    {id:'market-switch-5',kind:'switch',x:8592,y:126},
    {id:'market-switch-6',kind:'switch',x:9656,y:142},
    {id:'market-secret',kind:'secret',x:7966,y:134}
  ];
  [3200,6500].forEach(x=>enemies.push({x,y:216,kind:'thrower',left:x,right:x}));
  [310,760,1650,1900,2850,3120,3650,3900,5120,5550,5840,6330,7000,7460,7840,8270,8700,9180,9700,10340,10840].forEach((x,i)=>items.push({id:'market-beer-'+i,kind:'beer',x,y:222}));
  [1620,3160,3960,5600,7040,8120,10000,11040].forEach((x,i)=>items.push({id:'market-pizza-'+i,kind:'pizza',x,y:222}));
  const decorations=[
    {id:'market-name',type:'marketSign',x:38,y:76,w:310,h:48,text:'Lindorfy Gastro Großmarkt'},
    {id:'cart-intro',type:'priceSign',x:790,y:122,w:204,h:42,text:'Achtung, Einkaufswagen!\nRattern? Dann springen.'},
    {id:'cart-row-hint',type:'priceSign',x:4010,y:112,w:204,h:42,text:'Wagen kommen in Reihen.\nLanden, dann neu springen.'},
    {id:'cart-lanes-hint',type:'priceSign',x:6990,y:104,w:210,h:42,text:'Boden und Regalgang!\nAuf die Warnhöhe achten.'},
    {id:'market-stage-2',type:'priceSign',x:5300,y:96,w:170,h:34,text:'Etappe 2\nWagenreihen'},
    {id:'market-stage-3',type:'priceSign',x:8160,y:96,w:170,h:34,text:'Etappe 3\nBoden oder Regalgang?'},
    {id:'market-checkout-hint',type:'marketSign',x:10950,y:88,w:210,h:42,text:'Zur Kasse\nRechnungsabschluss bereit?'},
    {id:'market-checkout',type:'checkout',x:11670,y:208,w:216,h:32},
    {id:'market-exit',type:'marketSign',x:11710,y:80,w:208,h:38,text:'Lindorfy Gastro Großmarkt\nDanke für den Einkauf!'}
  ];
  for(let x=240,n=0;x<10900;x+=688,n++){
    decorations.push({id:'market-rack-'+n,type:'palletRack',x,y:124,w:112,h:108});
    decorations.push({id:'market-pallet-'+n,type:'pallet',x:x+142,y:226,w:48,h:14});
    decorations.push({id:'market-produce-'+n,type:'produce',x:x+236,y:218,w:34,h:22});
    if(n%3===0)decorations.push({id:'market-cold-'+n,type:'coldShelf',x:x+352,y:164,w:76,h:70});
    if(n%4===1)decorations.push({id:'market-forklift-'+n,type:'forklift',x:x+450,y:194,w:64,h:46});
    if(n%3===1)decorations.push({id:'market-price-'+n,type:'priceSign',x:x+28,y:97,w:86,h:20,text:'Aktion: 2€'});
  }
  H.Levels[2]={
    id:3,theme:'market',name:'Lindorfy Gastro Großmarkt',shortName:'Gastro Großmarkt',music:'market',
    intro:'Noch kurz den Rechnungsabschluss holen.',width,height:270,
    spawn:{x:48,y:216},goal:{x:11880,y:216},platforms,enemies,items,decorations,
    checkpoints:[{id:'market-patch-1',x:4000,y:212},{id:'market-patch-mid',x:8100,y:212},{id:'market-patch-2',x:10500,y:212}],
    hazards:[{x:5000,y:234,w:48,h:6},{x:10600,y:234,w:56,h:6}],
    easterEggs:[{id:'speisekarte',type:'menuBoard',x:6000,y:104,w:180,h:62,text:'Käsekrainer 2€\nKäsekrainer 1€\nKäsekrainer -ausverkauft-'}],
    complaints:['Die Preise!','Schon wieder ausverkauft!','Wo sind die Paletten?','Kein Wagen frei!','Wer hat das bestellt?','Nur noch Großpackungen!','Meine Kühlkette!'],
    cartSpawns:[
      {id:'cart-first',triggerX:900,speed:62,y:224,warning:1.3,count:1,interval:1.8,spawnX:1410,endX:620,lane:'Boden'},
      {id:'cart-second',triggerX:2200,speed:88,y:224,warning:1.2,count:1,interval:1.8,spawnX:2720,endX:1940,lane:'Boden'},
      {id:'cart-row-1',triggerX:4200,speed:102,y:224,warning:1.2,count:2,interval:1.8,spawnX:4750,endX:3950,lane:'Boden'},
      {id:'cart-floor-lanes',triggerX:7350,speed:112,y:224,warning:1.2,count:2,interval:1.8,spawnX:7870,endX:7050,lane:'Boden'},
      {id:'cart-shelf-lanes',triggerX:7440,speed:96,y:144,warning:1.4,count:1,interval:1.8,spawnX:7860,endX:7000,lane:'Regalgang'},
      {id:'cart-row-2',triggerX:9050,speed:124,y:224,warning:1.2,count:3,interval:1.8,spawnX:9720,endX:8780,lane:'Boden'},
      {id:'cart-shelf-row',triggerX:9150,speed:108,y:144,warning:1.4,count:2,interval:1.8,spawnX:9670,endX:8700,lane:'Regalgang'}
    ],
    boss:{kind:'cashier',name:'Der Kassier',x:11500,y:200,left:11220,right:11770,hp:10,maxHp:10}
  };
}());
