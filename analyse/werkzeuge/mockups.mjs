import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {launch,out,root,report,watch} from './browser.mjs';
const dir=join(out,'mockups');
const catalog=[
  {id:'UX-01',title:'Wagenwarnung und Bossleiste',scenes:['warnung'],mobile:true,
   before:{warnung:'warnung-667x375.png'},rec:'A',
   A:['Warnleiste mit zwei Spuren','Wagenmeldungen haben einen festen Platz unter dem HUD. Für Bosskämpfe nutzt die Lebensanzeige diese Zeile.'],
   B:['Hinweise direkt an der Spur','Die Pfeile zeigen die Höhe der Gefahr. Der seitliche Freiraum muss mit jeder Einstellung der Tasten geprüft werden.']},
  {id:'UX-02',title:'Absichtlich nach oben schlagen',scenes:['hochschlag','ducken'],mobile:true,
   before:{hochschlag:'kompakt-quer/steuerung.png',ducken:'desktop/steuerung.png'},rec:'A',
   A:['Zielsektor am Stick','Die vertikale Bewegung muss überwiegen. Ein sichtbarer Pfeil zeigt die Zielrichtung, während U am Rechner im Stand zielt.'],
   B:['Eigene Taste für den Hochschlag','Eine direkte Aktion ist leichter zu erklären. Auf kleinen Handys kostet sie Platz neben zwei vorhandenen Aktionen.']},
  {id:'UX-03',title:'Menüführung und Tastaturfokus',scenes:['titel','pause'],mobile:true,
   before:{titel:'kompakt-quer/titel.png',pause:'kompakt-quer/pause-erste.png'},rec:'A',
   A:['Ein Fokus und getrennte Einstellungen','Start und Weiter sind zuerst erreichbar. Drei Untermenüs lassen Platz für Regler und Touch-Einstellungen.'],
   B:['Kompaktes Pausenmenü','Die Hauptaktion steht allein. Die Einstellungen bleiben schneller erreichbar, brauchen aber eine klare Fokusreihenfolge.']},
  {id:'BAL-01',title:'Bossangriffe lesen und beantworten',scenes:['kassier','oberfan'],mobile:true,
   before:{kassier:'kassier-hud-667x375.png',oberfan:'desktop/02-oberfan.png'},rec:'A',
   A:['Wurfzeichen am Boss','Die feste Wurfgeste und die Richtung reflektierter Projektile sind direkt bei der Gefahr sichtbar. Segmente zeigen die Trefferzahl.'],
   B:['Wurfmarken und Phasentitel','Drei Marken zählen sichtbar herunter. Der Phasentitel passt zum Ort und benötigt eine zweite HUD-Zeile.']},
  {id:'LD-01',title:'Rhythmus und Switch-Wege',scenes:['route','sportplatz','regalgang'],
   before:{route:'desktop/01-halle-mitte.png',sportplatz:'desktop/02-sportplatz-spaet.png',regalgang:'desktop/03-markt-regalgang.png'},rec:'A',
   A:['Klarer Bodenweg und höherer Abzweig','Ein kurzer, optionaler Umweg gibt dem Switch mehr Gewicht. Das sichtbare Patchfeld lädt zum nächsten Abschnitt ein.'],
   B:['Abwechslung auf der Pflichtstrecke','Die Bank verändert den Sprung über die Grube. Dieser Aufbau hilft beim Üben, verlangt den Sprung aber von allen.']},
  {id:'ART-01',title:'Vordergrund vom Dekor trennen',scenes:['markt'],
   before:{markt:'desktop/03-markt-speisekarte.png'},rec:'A',
   A:['Ruhige Laufzone und eigene Silhouette','Drei flache Regalwerte lassen Figuren hervorstechen. Kappe, Liste und Kantenmarken tragen die Information.'],
   B:['Helle Kontur und Rollensymbol','Das Dekor kann dichter bleiben. Die Kontur betont aber viele Figuren gleichzeitig.']},
  {id:'TXT-01',title:'Beschwerden und Fundstücke',scenes:['blase','schild'],
   before:{blase:'desktop/03-kassier.png',schild:'desktop/02-sportplatz-kalte-naechte.png'},rec:'A',
   A:['Ein Spruch je Gast und Holzschild','Eine räumlich gebundene Beschwerde vermeidet Wiederholungen beim Stehen. Zwei Pfosten und drei Zeilen machen das Fundstück zum Holzschild.'],
   B:['Spruch beim Annähern und helle Einlage','Der Text erscheint früh. Die Einlage erhöht den Kontrast, wirkt aber moderner als ein direkt beschriftetes Schild.']},
  {id:'A11Y-01',title:'Ruhige und kontrastreiche Anzeige',scenes:['bewegung','treffer'],mobile:true,
   before:{bewegung:'kompakt-quer/pause-erste.png',treffer:'kontrast-treffer-farbe.png'},rec:'B',
   A:['Einzelne Optionen','Wackeln, Blinken und Hintergrundbewegung lassen sich unabhängig einstellen. Das braucht drei Zeilen.'],
   B:['Profil Ruhige Anzeige','Ein Schalter ersetzt Wackeln und Blinken durch ein ruhiges Signal. Die Beschreibung nennt die sichtbaren Änderungen.']},
  {id:'AUD-01',title:'Lautstärke und hörbare Warnung',scenes:['ton'],mobile:true,
   before:{ton:'desktop/pause-erste.png'},rec:'A',
   A:['Regler mit Test der Warnung','Die vorhandene Mischung bleibt nachvollziehbar und das Wagensignal kann am eigenen Gerät erprobt werden.'],
   B:['Zwei Lautstärkeprofile','Ein schneller Wechsel hilft in lauter Umgebung. Die Auswahl beansprucht Platz für einen separaten Warntest.']},
  {id:'UI-04',title:'Abschluss und lokaler Wiederspielwert',scenes:['levelende','spiel-vorbei','finale'],mobile:true,
   before:{levelende:'desktop/02-level-geschafft.png','spiel-vorbei':'desktop/spiel-vorbei.png',finale:'desktop/feierabend.png'},rec:'A',
   A:['Persönliche Rundenübersicht','Levelpunkte, aktive Zeit und Neustarts sind getrennt. Der nächste Schauplatz bleibt die Hauptaktion.'],
   B:['Patchsatz als Sammelmotiv','Die sechs Gegenstände stehen im Mittelpunkt. Tempo und Fehler werden weniger genau ausgewiesen.']},
];
const sceneNames={warnung:'Wagenwarnung',hochschlag:'Hochschlag',ducken:'Ducken und Mappen',sportplatz:'Sportplatz',regalgang:'Regalgang',titel:'Titel',pause:'Pause',kassier:'Kassier',oberfan:'Oberfan',route:'Strecke',markt:'Großmarkt',blase:'Sprechblase',schild:'Holzschild',bewegung:'Ruhige Anzeige',treffer:'Treffer und Schutz','spiel-vorbei':'Spiel vorbei',ton:'Toneinstellungen',levelende:'Level geschafft',finale:'Feierabend'};
const read=relative=>readFile(join(root,relative),'utf8');
const [palette,sprites,scenes]=await Promise.all([read('js/palette.js'),read('js/sprites.js'),read('analyse/werkzeuge/mockup-szenen.js')]);
const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const color=/#[0-9a-f]{6}/gi;
const colors=new Set(palette.match(color));
const style=`:root{color-scheme:light;background:#b3ada1;color:#2b2420;font-family:monospace}
*{box-sizing:border-box}body{margin:0}main{min-width:480px;min-height:100vh;display:grid;place-items:center}canvas{display:block;width:480px;height:270px;image-rendering:pixelated}
@media (min-width:960px) and (min-height:540px){canvas{width:960px;height:540px}}
nav{position:fixed;bottom:0;left:0;right:0;text-align:center;background:#f6efdf;border-top:2px solid #8a5a38;padding:8px;font-size:13px}
nav a{color:#2b2420;margin:0 6px}nav a:focus-visible{outline:3px solid #f8ab2d}html.capture nav{display:none}`;
await mkdir(join(dir,'png'),{recursive:true});
for(const m of catalog)for(const variant of ['A','B']){
  const name=m.id+'-'+variant;
  const links=m.scenes.map(s=>`<a href="?szene=${s}">${sceneNames[s]}</a>`).join(' ');
  await writeFile(join(dir,name+'.html'),`<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(name+' · '+m.title)}</title><style>${style}</style>
<script>if(new URLSearchParams(location.search).has('aufnahme'))document.documentElement.classList.add('capture');</script></head>
<body><main><canvas width="480" height="270" role="img" aria-label="${escape(m.title+' · '+m[variant][0])}"></canvas></main>
<nav aria-label="Mockup">${links} <a href="index.html#${m.id}">Übersicht</a></nav>
<script>
const MOCK=${JSON.stringify({id:m.id,variant,scenes:m.scenes})};
${palette}
${sprites}
${scenes}
</script></body></html>
`);
}
const heading=(m,s)=>`<h3>${sceneNames[s]}</h3>`;
const png=(m,v,s,format='960x540')=>`png/${m.id}-${v}-${s}-${format}.png`;
const variant=(m,v,s)=>`<figure><a href="${m.id}-${v}.html?szene=${s}"><img loading="lazy" src="${png(m,v,s,m.mobile?'667x375':'960x540')}" alt="${escape(m[v][0])}"></a><figcaption><strong>Variante ${v} · ${escape(m[v][0])}${m.rec===v?' · Empfehlung':''}</strong><p>${escape(m[v][1])}</p><a href="${m.id}-${v}.html?szene=${s}">Eigenständiges HTML</a> · <a href="${png(m,v,s)}">PNG</a>${m.mobile?` · <a href="${png(m,v,s,'667x375')}">667×375</a> · <a href="${png(m,v,s,'932x430')}">932×430</a>`:''}</figcaption></figure>`;
const entries=catalog.map(m=>`<section id="${m.id}"><h2>${m.id} · ${escape(m.title)}</h2>${m.scenes.map(s=>`${heading(m,s)}<div class="grid">${variant(m,'A',s)}${variant(m,'B',s)}<figure><a href="../screenshots/${m.before[s]}"><img loading="lazy" src="../screenshots/${m.before[s]}" alt="Vorher im Spiel"></a><figcaption><strong>Vorher</strong><p>Aufnahme des aktuellen Spiels in Chromium.</p></figcaption></figure></div>`).join('')}</section>`).join('\n');
await writeFile(join(dir,'index.html'),`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Hans-networX · Mockups</title><style>
:root{background:#f6efdf;color:#2b2420;font-family:system-ui,sans-serif}body{max-width:1420px;margin:auto;padding:20px}
h1,h2,h3{font-family:monospace}h1{font-size:clamp(25px,4vw,42px)}h2{border-bottom:4px solid #f8ab2d;padding-bottom:8px;margin-top:36px}
a{color:#8a5a38}a:focus-visible{outline:3px solid #b8731a}nav{display:flex;flex-wrap:wrap;gap:7px 13px}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}figure{margin:0;border:2px solid #8a5a38;background:#f6efdf}figure img{width:100%;aspect-ratio:16/9;object-fit:contain;display:block;image-rendering:pixelated;background:#b3ada1}figcaption{padding:12px}figcaption p{margin:6px 0 11px}
@media(max-width:760px){body{padding:12px}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.grid figure:last-child{grid-column:1/-1;max-width:440px}}
</style></head><body><header><h1>Hans-networX · Mockups</h1><p>Je Entscheidung zwei Varianten mit Empfehlung und einer Aufnahme des aktuellen Spiels. Die Varianten nutzen die Spielpalette, die Bitmap-Schrift und ausgewählte Originalsprites.</p><p>480×270 Bildpunkte, 2× in der Desktop-Aufnahme und 1× in den Handy-Aufnahmen. Die einzelnen HTML-Dateien öffnen auch offline.</p><nav aria-label="Entscheidungen">${catalog.map(m=>`<a href="#${m.id}">${m.id}</a>`).join(' ')} <a href="../BERICHT.md">Bericht</a></nav></header><main>${entries}</main></body></html>`);
const browser=await launch(),log=[],renders=[];
try{
  const page=await browser.newPage({offline:true});watch(page,log,'Mockups');
  for(const m of catalog)for(const v of ['A','B'])for(const scene of m.scenes){
    const html=pathToFileURL(join(dir,m.id+'-'+v+'.html'));
    html.searchParams.set('szene',scene);html.searchParams.set('aufnahme','1');
    const viewports=[[960,540],...(m.mobile?[[667,375],[932,430]]:[])];
    for(const [width,height] of viewports){
      await page.setViewportSize({width,height});
      await page.goto(html.href);
      await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
      const verification=await page.evaluate(()=>{
        const c=document.querySelector('canvas'),r=c.getBoundingClientRect(),pix=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        const palette=new Set(Object.values(HN.P).map(v=>parseInt(v.slice(1),16))),off=new Set();
        for(let i=0;i<pix.length;i+=4){const rgb=pix[i]*65536+pix[i+1]*256+pix[i+2];if(!palette.has(rgb))off.add(rgb);}
        return {logical:[c.width,c.height],rendered:[r.width,r.height],outsidePalette:[...off]};
      });
      if(verification.outsidePalette.length||verification.rendered[0]%480||verification.rendered[1]%270)throw Error('Ungültige Pixel oder Skalierung in '+m.id+' '+v+' '+scene);
      const file=png(m,v,scene,width+'x'+height);
      await page.screenshot({path:join(dir,file)});
      renders.push({id:m.id,variant:v,scene,file,width,height,...verification});
    }
  }
  await report('mockups',{browser:browser.version(),renders,log,paletteColors:colors.size});
  console.log(catalog.length+' Entscheidungen, '+renders.length+' PNGs, '+log.length+' Warnungen/Fehler');
}finally{await browser.close();}
