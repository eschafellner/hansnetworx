#!/usr/bin/env node
/* Focused regressions against the real game modules; no browser or packages.
 * Run with node scripts/test-mechanics.js. Browser input/rendering is checked
 * separately because synthetic DOM stubs cannot establish those behaviours. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const root = path.join(__dirname, '..');
const held = new Set(), pressed = new Set(), sounds = [];
const context = { window: { HN: {
  Input: { held: action => held.has(action), pressed: action => pressed.has(action) },
  Audio: { sfx: sound => sounds.push(sound), setTrack() {} },
  P: { blue: 'blue', orange: 'orange' }, Sprites: { draw() {} }
} } };
vm.createContext(context);
for (const file of ['physics.js', 'entities/hans.js', 'entities/enemies.js', 'entities/items.js', 'entities/boss.js', 'levels/level1.js', 'levels/level2.js', 'levels/level3.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, 'js', file), 'utf8'), context, { filename: file });
}
const H = context.window.HN;
const DT = 1 / 60;
const tests = [];
function test(name, body) { tests.push({ name, body }); }
function input(actions, taps = []) {
  held.clear(); pressed.clear();
  actions.forEach(action => held.add(action)); taps.forEach(action => pressed.add(action));
}
function game() {
  input([]); sounds.length = 0;
  return {
    level: { width: 12000 }, platforms: [{ x: 0, y: 240, w: 12000, h: 30 }],
    hans: new H.Hans(48, 216), checkpoint: { x: 48, y: 216 },
    camera: 0, time: 0, score: 0, switches: 0, totalSwitches: 6, bonus: 0,
    over: false, bubbles: { current: null },
    dust() {}, particle() {}, toast() {}, saveHighscore() {},
    gameOver() { this.over = true; }
  };
}
function step(g, count = 1, entity = g.hans) {
  for (let i = 0; i < count; i++) {
    g.time += DT; entity.update(DT, g); pressed.clear();
  }
}
function jumpHeight(releaseEarly) {
  const g = game(); step(g);
  input(['jump'], ['jump']); step(g);
  let top = g.hans.y;
  for (let i = 0; i < 100; i++) {
    if (releaseEarly) input([]);
    step(g); top = Math.min(top, g.hans.y);
  }
  return 216 - top;
}

test('Short keypress makes a smaller jump; a held jump clears a two-tile step', () => {
  const full = jumpHeight(false), short = jumpHeight(true);
  assert(full > 38 && full < 47, 'full jump apex ' + full);
  assert(short > 5 && short < full * 0.7, 'short jump apex ' + short);
});

test('Double jump gains height, blocks a third jump and recharges on landing', () => {
  const g = game(); step(g);
  input(['jump'], ['jump']); step(g);
  while (g.hans.vy < 0) step(g);
  const firstApex = g.hans.y;
  input(['jump'], ['jump']); step(g);
  assert.equal(g.hans.jumps, 2);
  while (g.hans.vy < -40) step(g);
  const before = g.hans.vy;
  input(['jump'], ['jump']); step(g);
  assert(g.hans.vy > before, 'third keypress restarted an airborne jump');
  let top = g.hans.y;
  for (let i = 0; i < 100; i++) { step(g); top = Math.min(top, g.hans.y); }
  assert(top < firstApex - 35 && 216 - top > 75);
  assert(g.hans.grounded);
  input(['jump'], ['jump']); step(g);
  assert.equal(g.hans.jumps, 1); assert(g.hans.vy < -200);
});

test('Coyote time permits a jump after walking off and preserves the second jump', () => {
  const g = game(); g.platforms[0].w = 100; g.hans.x = 92; step(g);
  input(['right']);
  for (let i = 0; i < 30 && g.hans.grounded; i++) step(g);
  assert(!g.hans.grounded && g.hans.coyote > 0);
  step(g, 3);
  input(['right', 'jump'], ['jump']); step(g);
  assert(g.hans.vy < -200); assert.equal(g.hans.jumps, 1);
  input(['jump'], ['jump']); step(g);
  assert.equal(g.hans.jumps, 2);
});

test('A jump pressed just before landing is buffered until the landing', () => {
  const g = game(); g.hans.y = 209; g.hans.vy = 100; g.hans.jumps = 2;
  input(['jump'], ['jump']); step(g);
  assert(g.hans.vy > 0, 'spent double jump was reset in midair');
  let launched = false;
  for (let i = 0; i < 7; i++) { step(g); if (g.hans.vy < -200) launched = true; }
  assert(launched, 'buffered jump was lost before landing');
});

test('The actual 60 Hz movement clears every designed pit with a double jump', () => {
  for (const level of H.Levels) {
    const floors = level.platforms.filter(p => p.type === 'ground').sort((a, b) => a.x - b.x);
    for (let i = 1; i < floors.length; i++) {
      const g = game(), edge = floors[i - 1].x + floors[i - 1].w;
      g.level = level; g.platforms = floors;
      g.hans.x = edge - 28; g.hans.vx = H.Physics.SPEED;
      step(g);
      for (let frame = 0; frame < 80; frame++) {
        input(['right', 'jump'], frame === 0 || frame === 18 ? ['jump'] : []);
        step(g);
      }
      assert.equal(g.hans.hearts, 5, level.name + ': damage crossing pit at ' + edge);
      assert(g.hans.x > floors[i].x && g.hans.grounded, level.name + ': failed pit at ' + edge);
    }
  }
});

test('Damage costs one heart, respects invulnerability, and pits return to a checkpoint', () => {
  const g = game(); g.hans.hurt(g); g.hans.hurt(g);
  assert.equal(g.hans.hearts, 4);
  assert(g.hans.invulnerable > 1.4);
  g.hans.x = 900; g.hans.y = 330; g.hans.hurt(g, true);
  assert.equal(g.hans.hearts, 3); assert.equal(g.hans.x, 48); assert.equal(g.hans.y, 216);
  g.hans.hearts = 1; g.hans.invulnerable = 0; g.hans.hurt(g);
  assert.equal(g.hans.hearts, 0); assert(g.over);
});

test('The cable calms an enemy without points; a crying guest cannot hurt Hans', () => {
  const g = game(); g.hans.attackTime = .2; g.hans.attackId = 1;
  const enemy = new H.Enemy({ x: 68, y: 216, kind: 'walker' }, 1);
  step(g, 1, enemy);
  assert(enemy.cry); assert.equal(g.score, 0); assert.equal(g.hans.hearts, 5);
  enemy.x = g.hans.x; enemy.y = g.hans.y;
  step(g, 1, enemy);
  assert.equal(g.hans.hearts, 5);
  assert(sounds.includes('cry'));
  enemy.x = 550; step(g, 1, enemy); assert(enemy.gone);
});

test('Cable windup and recovery do not hit, and an active swing keeps its direction', () => {
  const g = game(); step(g);
  input(['attack'], ['attack']); step(g);
  assert.equal(g.hans.attackTime, H.Hans.ATTACK_DURATION);
  assert.equal(g.hans.attackBox(), null, 'cable hits before the windup has finished');
  input(['left']); step(g, 3);
  assert.equal(g.hans.facing, -1, 'Hans did not turn while moving');
  const box = g.hans.attackBox();
  assert(box && box.x > g.hans.x, 'turning teleported the current cable strike behind Hans');
  step(g, 11);
  assert(g.hans.attackTime > 0, 'recovery animation ended too soon');
  assert.equal(g.hans.attackBox(), null, 'recovery animation still damages enemies');
});

test('Patrols turn inward at a boundary and keep moving away on later frames', () => {
  const g = game();
  const enemy = new H.Enemy({ x: 200, y: 216, kind: 'walker', left: 120, right: 200 }, 1);
  enemy.grounded = true; const start = enemy.x;
  step(g, 12, enemy);
  assert(enemy.x < start - 4, 'patrol is stuck flipping direction at the right boundary');
  const edge = new H.Enemy({ x: 292, y: 216, kind: 'walker', left: 200, right: 400 }, 1);
  g.platforms = [{ x: 0, y: 240, w: 310, h: 30 }]; edge.grounded = true;
  step(g, 12, edge);
  assert(edge.x < 290 && edge.y <= 216, 'patrol walked off an edge');
});

test('Hit jumping guests keep gravity on the rise and fall, then land harmlessly', () => {
  for (const velocity of [-120, 90]) {
    const g = game(); g.hans.y = 172; g.hans.attackTime = .2; g.hans.attackId = 1;
    const enemy = new H.Enemy({ x: 68, y: 172, kind: 'jumper', vy: velocity }, 1);
    step(g, 1, enemy);
    assert(enemy.cry, 'airborne cable did not calm the guest');
    const oldY = enemy.y, oldVelocity = enemy.vy;
    step(g, 1, enemy);
    assert(enemy.vy > oldVelocity, 'fleeing guest stopped accelerating under gravity');
    assert(velocity < 0 ? enemy.y < oldY : enemy.y > oldY, 'jump trajectory was lost');
    step(g, 45, enemy);
    assert(enemy.grounded && enemy.y === 216, 'fleeing guest did not land on the floor');
    assert.equal(g.score, 0); assert.equal(g.hans.hearts, 5);
  }
});

test('Crying guests land on one-way tables, fall from their edges and leave pits', () => {
  const g = game();
  g.platforms.push({ x: 0, y: 176, w: 170, h: 10, oneWay: true });
  const enemy = new H.Enemy({ x: 65, y: 120, kind: 'jumper', cry: true, vy: 80 }, 1);
  step(g, 15, enemy);
  assert(enemy.grounded && enemy.y === 152, 'fleeing guest fell through a table');
  step(g, 65, enemy);
  assert(enemy.grounded && enemy.y === 216, 'guest hovered after leaving a table');
  assert.equal(g.hans.hearts, 5);
  const pitGuest = new H.Enemy({ x: 120, y: 216, kind: 'walker', cry: true }, 1);
  g.platforms = [{ x: 0, y: 240, w: 140, h: 30 }];
  step(g, 50, pitGuest);
  assert(pitGuest.y > 300 && pitGuest.gone, 'fleeing guest did not fall out of a pit');
});

test('Pizza heals or rewards full health; beer and switches score once with one completion bonus', () => {
  const g = game();
  let pickupId = 0;
  const pickup = kind => new H.Item({ id: kind + (++pickupId), kind, x: g.hans.x, y: g.hans.y });
  g.hans.hearts = 4; pickup('pizza').update(g);
  assert.equal(g.hans.hearts, 5); assert.equal(g.score, 0);
  pickup('pizza').update(g); pickup('beer').update(g);
  assert.equal(g.score, 300);
  for (let i = 0; i < 6; i++) { const item = pickup('switch'); item.update(g); item.update(g); }
  assert.equal(g.switches, 6); assert.equal(g.bonus, 1000); assert.equal(g.score, 2800);
});

test('Oberfan needs eight distinct hits and ignores hits during immunity', () => {
  const g = game(), boss = new H.Boss({ x: 500, y: 200, left: 400, right: 700, hp: 8 });
  boss.hit(g); boss.hit(g); assert.equal(boss.hp, 7);
  for (let i = 0; i < 7; i++) { boss.invulnerable = 0; boss.hit(g); }
  assert.equal(boss.hp, 0); assert(boss.cry); assert.equal(boss.balls.length, 0);
  boss.hit(g); assert.equal(boss.hp, 0);
});

test('A cable swing reflects a ball, which becomes harmless and can hit the boss', () => {
  const g = game(), boss = new H.Boss({ x: 250, y: 200, left: 100, right: 400, hp: 8 });
  g.hans.x = 200; g.hans.y = 216; g.hans.attackTime = .2; g.hans.attackId = 1;
  boss.active = true; boss.balls = [{ x: 222, y: 220, w: 9, h: 9, vx: -115, vy: 0, reflected: false }];
  step(g, 1, boss);
  assert(boss.balls[0].reflected); assert(boss.balls[0].vx > 0);
  assert.equal(g.hans.hearts, 5);
  // Follow the reflected ball until contact, without granting a new whip hit.
  g.hans.attackTime = 0;
  for (let i = 0; i < 30 && boss.hp === 8; i++) step(g, 1, boss);
  assert.equal(boss.hp, 7, 'reflected ball did not damage the boss');
});

test('The defeated airborne Oberfan keeps falling and is harmless on the final hit', () => {
  const g = game(), boss = new H.Boss({ x: 60, y: 172, vy: -100, left: 0, right: 500, hp: 1 });
  g.hans.y = 172; g.hans.attackTime = .2; g.hans.attackId = 1;
  boss.active = true;
  step(g, 1, boss);
  assert(boss.cry); assert.equal(boss.facing, 1); assert.equal(g.hans.hearts, 5);
  const oldVelocity = boss.vy;
  step(g, 1, boss);
  assert(boss.vy > oldVelocity, 'defeated boss ignored gravity');
  step(g, 50, boss);
  assert(boss.grounded && boss.y === 200, 'defeated boss did not land');
  assert.equal(g.hans.hearts, 5);
});

test('Every level run creates all six switches, and collecting them gives 6/6 plus one bonus', () => {
  for (const level of H.Levels) {
    // Two fresh runs (start and retry) must both contain the same six switches.
    for (let run = 0; run < 2; run++) {
      const g = game();
      g.items = level.items.map(d => new H.Item(d));
      const switches = g.items.filter(i => i.kind === 'switch');
      assert.equal(switches.length, 6, level.name + ': run ' + run + ' has ' + switches.length + ' switches');
      g.totalSwitches = switches.length;
      for (const s of switches) { g.hans.x = s.x; g.hans.y = s.y - 6; s.update(g); }
      assert.equal(g.switches, 6, level.name + ': not every switch could be collected');
      assert.equal(g.bonus, 1000, level.name + ': completion bonus missing');
      for (const s of switches) { s.update(g); }
      assert.equal(g.switches, 6, level.name + ': a switch counted twice');
    }
  }
});

let failures = 0;
for (const { name, body } of tests) {
  try { body(); console.log('OK  ' + name); }
  catch (error) { failures++; console.error('FAIL ' + name + '\n     ' + error.message); }
}
console.log((tests.length - failures) + '/' + tests.length + ' mechanics regressions passed.');
if (failures) process.exitCode = 1;
