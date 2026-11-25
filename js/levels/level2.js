/* Level 2: sunlit sports field. All encounter and decoration positions are data.
 * The final 700 pixels form a flat boss arena, with healing before its entrance. */
(function () {
  'use strict';
  var HN = window.HN = window.HN || {};
  HN.Levels = HN.Levels || [];
  var width = 12000;
  var gaps = [[1856, 1920], [3632, 3696], [5744, 5808], [7952, 8016], [10048, 10112]];
  var platforms = [], cursor = 0;
  gaps.concat([[width, width]]).forEach(function (gap) {
    platforms.push({ x: cursor, y: 240, w: gap[0] - cursor, h: 30, type: 'ground' });
    cursor = gap[1];
  });
  var clusters = [448, 1120, 2144, 2784, 3904, 4544, 5184, 6144, 6784, 7424, 8288, 8928, 9568, 10336];
  clusters.forEach(function (x, i) {
    platforms.push({ x: x, y: 208, w: 112, h: 10, type: 'bench', oneWay: true });
    platforms.push({ x: x + 128, y: 176, w: 112, h: 10, type: 'bench', oneWay: true });
    if (i % 2 === 0) platforms.push({ x: x + 256, y: 144, w: 96, h: 10, type: 'bench', oneWay: true });
    platforms.push({ x: x + 368, y: 208, w: 96, h: 10, type: 'bench', oneWay: true });
  });
  var enemies = [];
  [650, 1030, 1450, 2240, 2570, 2910, 3250, 3920, 4280, 4670, 5020, 5380, 5550, 6200, 6530, 6930, 7240, 7610, 7820, 8350, 8700, 9060, 9400, 9760, 10280, 10600, 10930].forEach(function (x, i) {
    enemies.push({ x: x, y: 216, kind: i > 1 && i % 3 !== 0 ? 'jumper' : 'walker', left: x - 64, right: x + 80 });
  });
  [2, 6, 10].forEach(function (index) {
    var x = clusters[index] + 142;
    enemies.push({ x: x, y: 152, kind: 'walker', left: x - 10, right: x + 68 });
  });
  var items = [
    { id: 'field-switch-1', kind: 'switch', x: 724, y: 126 },
    { id: 'field-switch-2', kind: 'switch', x: 2424, y: 126 },
    { id: 'field-switch-3', kind: 'switch', x: 4188, y: 126 },
    { id: 'field-switch-4', kind: 'switch', x: 6460, y: 126 },
    { id: 'field-switch-5', kind: 'switch', x: 8560, y: 126 },
    { id: 'field-switch-6', kind: 'switch', x: 9852, y: 126 },
    { id: 'field-secret', kind: 'secret', x: 7090, y: 116 }
  ];
  [3400, 8500].forEach(function (x) { enemies.push({ x: x, y: 216, kind: 'thrower', left: x, right: x }); });
  [320, 900, 1350, 2040, 2690, 3350, 3800, 4430, 5000, 5470, 5940, 6610, 7130, 7730, 8170, 8800, 9300, 9860, 10220, 10820].forEach(function (x, i) {
    items.push({ id: 'field-beer-' + i, kind: 'beer', x: x, y: 222 });
  });
  [1630, 3070, 4340, 5630, 7040, 9220, 10560, 11120].forEach(function (x, i) {
    items.push({ id: 'field-pizza-' + i, kind: 'pizza', x: x, y: 222 });
  });
  var decorations = [
    { id: 'field-welcome', type: 'sign', x: 30, y: 120, w: 186, h: 42, text: 'Frische Luft!\nDie Kabinen sind da hinten.' },
    { id: 'field-stage-2', type: 'sign', x: 4090, y: 96, w: 168, h: 34, text: 'Etappe 2\nBänke und Fans' },
    { id: 'field-stage-3', type: 'sign', x: 7480, y: 96, w: 168, h: 34, text: 'Etappe 3\nAb zu den Kabinen' },
    { id: 'boss-warning', type: 'sign', x: 10800, y: 128, w: 186, h: 42, text: 'Oberfan voraus!\nBälle wegpeitschen.' },
    { id: 'changing-room', type: 'building', x: 11670, y: 132, w: 224, h: 108, text: 'BELEGT' },
    { id: 'occupied', type: 'sign', x: 11740, y: 150, w: 82, h: 22, text: 'BELEGT' }
  ];
  for (var x = 300, n = 0; x < 11000; x += 760, n++) {
    decorations.push({ id: 'field-flag-' + n, type: 'flag', x: x, y: 186, w: 20, h: 54 });
    decorations.push({ id: 'field-crate-' + n, type: 'crate', x: x + 310, y: 222, w: 26, h: 18 });
    if (n % 3 === 0) decorations.push({ id: 'field-goal-' + n, type: 'goal', x: x + 470, y: 184, w: 72, h: 56 });
  }
  HN.Levels[1] = {
    id: 2, theme: 'field', name: 'Sportplatz', width: width, height: 270,
    spawn: { x: 48, y: 216 }, goal: { x: 11880, y: 216 },
    platforms: platforms, enemies: enemies, items: items,
    checkpoints: [{ id: 'field-patch-1', x: 4000, y: 212 }, { id: 'field-patch-mid', x: 7400, y: 212 }, { id: 'field-patch-2', x: 10500, y: 212 }],
    hazards: [{ x: 2010, y: 234, w: 48, h: 6 }, { x: 6000, y: 234, w: 56, h: 6 }, { x: 9000, y: 234, w: 48, h: 6 }],
    decorations: decorations,
    easterEggs: [
      { id: 'kalte-naechte', type: 'sign', x: 5952, y: 106, w: 292, h: 58, text: 'Das Internet ist Nachts wegen der kalten Temperaturen nicht verfügbar' }
    ],
    complaints: ['Die Kabinen sind belegt!', 'Ich will duschen!', 'Wir waren zuerst da!', 'Wer parkt da so?!', 'Abseits!', 'Der Ball war drin!', 'Wo ist mein Handtuch?'],
    boss: { x: 11500, y: 200, left: 11220, right: 11770, hp: 8 }
  };
}());
