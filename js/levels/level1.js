/* Level 1: data only. Coordinates are world pixels; the floor starts at y=240.
 * One-way tables provide optional routes, while the main route stays forgiving. */
(function () {
  'use strict';
  var HN = window.HN = window.HN || {};
  HN.Levels = HN.Levels || [];
  var width = 12000;
  var gaps = [[1664, 1728], [3888, 3952], [6272, 6336], [8608, 8672], [10592, 10656]];
  var platforms = [], cursor = 0;
  gaps.concat([[width, width]]).forEach(function (gap) {
    platforms.push({ x: cursor, y: 240, w: gap[0] - cursor, h: 30, type: 'ground' });
    cursor = gap[1];
  });

  // Small clusters let the player learn a single jump before needing a double jump.
  var clusters = [480, 1120, 1952, 2592, 3232, 4224, 4864, 5504, 6624, 7264, 7904, 8960, 9600, 10880];
  clusters.forEach(function (x, i) {
    platforms.push({ x: x, y: 208, w: 112, h: 10, type: 'table', oneWay: true });
    platforms.push({ x: x + 128, y: 176, w: 96, h: 10, type: 'table', oneWay: true });
    if (i % 2 === 0) platforms.push({ x: x + 256, y: 144, w: 96, h: 10, type: 'table', oneWay: true });
    platforms.push({ x: x + 368, y: 208, w: 96, h: 10, type: 'table', oneWay: true });
  });

  var enemies = [];
  var patrols = [640, 1010, 1450, 2016, 2360, 2760, 3140, 3520, 4280, 4600, 5030, 5400, 5780, 6020, 6780, 7070, 7480, 7840, 8160, 8400, 9000, 9290, 9690, 10080, 10370, 10850, 11170, 11530];
  patrols.forEach(function (x, i) {
    enemies.push({ x: x, y: 216, kind: i > 2 && i % 3 === 1 ? 'jumper' : 'walker', left: x - 72, right: x + 80 });
  });
  // A few elevated guests demonstrate the upward cable swing in a safe place.
  [2, 6, 10].forEach(function (index) {
    var x = clusters[index] + 140;
    enemies.push({ x: x, y: 152, kind: 'walker', left: x - 8, right: x + 60 });
  });

  var items = [
    { id: 'hall-switch-1', kind: 'switch', x: 624, y: 158 },
    { id: 'hall-switch-2', kind: 'switch', x: 2228, y: 126 },
    { id: 'hall-switch-3', kind: 'switch', x: 3520, y: 126 },
    { id: 'hall-switch-4', kind: 'switch', x: 5160, y: 126 },
    { id: 'hall-switch-5', kind: 'switch', x: 8196, y: 126 },
    { id: 'hall-switch-6', kind: 'switch', x: 9900, y: 126 },
    // Hidden above the highest table of the ninth group, the only top table without a switch.
    { id: 'hall-secret', kind: 'secret', x: 6920, y: 116 }
  ];
  // Beer throwers stand still and lob cans; whip the can back or jump over it.
  [2700, 7700].forEach(function (x) { enemies.push({ x: x, y: 216, kind: 'thrower', left: x, right: x }); });
  [360, 900, 1380, 1840, 2470, 2920, 3400, 4080, 4740, 5300, 5910, 6480, 7000, 7580, 8300, 8840, 9440, 10020, 10770, 11450].forEach(function (x, i) {
    items.push({ id: 'hall-beer-' + i, kind: 'beer', x: x, y: 222 });
  });
  [1500, 3060, 4500, 6100, 7730, 9370, 11020].forEach(function (x, i) {
    items.push({ id: 'hall-pizza-' + i, kind: 'pizza', x: x, y: 222 });
  });

  var decorations = [
    { id: 'welcome', type: 'sign', x: 24, y: 116, w: 174, h: 42, text: 'Vereinsabend\nAlle Kabel führen zu Hans.' },
    { id: 'first-jump', type: 'sign', x: 1410, y: 160, w: 168, h: 34, text: 'Lücke voraus!\nZweimal springen hilft.' },
    { id: 'cable-hint', type: 'sign', x: 2260, y: 112, w: 180, h: 34, text: 'Oben + Peitsche:\nAuch Nörgler auf Tischen!' },
    { id: 'hall-stage-2', type: 'sign', x: 4090, y: 96, w: 168, h: 34, text: 'Etappe 2\nTische und Doppelsprünge' },
    { id: 'hall-stage-3', type: 'sign', x: 8090, y: 96, w: 168, h: 34, text: 'Etappe 3\nEndspurt zum Serverraum' },
    { id: 'hall-exit', type: 'sign', x: 11680, y: 120, w: 174, h: 34, text: 'Serverraum\nBitte Kabel mitnehmen.' }
  ];
  for (var x = 280, n = 0; x < width - 350; x += 720, n++) {
    decorations.push({ id: 'rack-' + n, type: 'rack', x: x, y: 174, w: 26, h: 66 });
    decorations.push({ id: 'crate-' + n, type: 'crate', x: x + 172, y: 222, w: 26, h: 18 });
    decorations.push({ id: 'cable-' + n, type: 'cable', x: x + 350, y: 235, w: 38, h: 5 });
    if (n % 2 === 0) decorations.push({ id: 'hall-plant-' + n, type: 'plant', x: x + 536, y: 211, w: 18, h: 29 });
  }

  HN.Levels[0] = {
    id: 1, theme: 'hall', name: 'LAN Party Halle', width: width, height: 270,
    spawn: { x: 48, y: 216 }, goal: { x: 11880, y: 216 },
    platforms: platforms, enemies: enemies, items: items,
    checkpoints: [{ id: 'hall-patch-1', x: 4000, y: 212 }, { id: 'hall-patch-2', x: 8000, y: 212 }],
    decorations: decorations,
    hazards: [{ x: 2480, y: 234, w: 48, h: 6 }, { x: 5700, y: 234, w: 56, h: 6 }, { x: 9180, y: 234, w: 48, h: 6 }],
    easterEggs: [
      { id: 'wlan', type: 'sign', x: 2880, y: 84, w: 194, h: 28, text: 'WLAN-Passwort: haag2016' },
      { id: 'montag', type: 'banner', x: 9220, y: 72, w: 226, h: 28, text: 'Turniere starten am Montag' }
    ],
    complaints: ['Das Netzwerk ist so langsam!', 'Mein Ping ist 999!', 'Wer hat das Kabel gezogen?', 'Lag!!!', 'Ich will mein Geld zurück!', 'Warum ruckelt das?!', 'Mein Stuhl quietscht!', 'Wo ist mein Adapter?']
  };
}());
