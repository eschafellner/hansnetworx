#!/usr/bin/env node
/* No dependencies: node scripts/check-levels.js
 * A conservative platform graph checks the designed route and every pickup.
 * This is a geometry check, not a replacement for playing the encounters. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const root = path.join(__dirname, '..');
const context = { window: { HN: {} } };
vm.createContext(context);
for (const name of ['level1', 'level2', 'level3']) {
  vm.runInContext(fs.readFileSync(path.join(root, 'js', 'levels', name + '.js'), 'utf8'), context);
}
vm.runInContext(fs.readFileSync(path.join(root, 'js', 'physics.js'), 'utf8'), context);

// Read the shipped constants so this check cannot silently drift from the game.
const { SPEED, JUMP, GRAVITY } = context.window.HN.Physics;
const HALF_BODY = 8, BODY_HEIGHT = 24, SAFETY = 0.85;
const singleHeight = JUMP * JUMP / (2 * GRAVITY);
const doubleHeight = singleHeight * 2;
const singleRange = SPEED * 2 * JUMP / GRAVITY;

function standingInterval(platform) {
  return [platform.x + HALF_BODY, platform.x + platform.w - HALF_BODY];
}

function gapBetween(a, b) {
  return Math.max(0, a[0] - b[1], b[0] - a[1]);
}

// The second jump occurs at the first apex. Reserve 15% for human timing.
function doubleRangeFor(dy) {
  if (-dy > doubleHeight * SAFETY) return -1;
  const discriminant = JUMP * JUMP + 2 * GRAVITY * (dy + singleHeight);
  if (discriminant < 0) return -1;
  const duration = JUMP / GRAVITY + (JUMP + Math.sqrt(discriminant)) / GRAVITY;
  return SPEED * duration * SAFETY;
}

function canReach(a, b) {
  return gapBetween(standingInterval(a), standingInterval(b)) <= doubleRangeFor(b.y - a.y);
}

function reachablePlatforms(level) {
  const floor = level.platforms.findIndex(p => p.x <= level.spawn.x && p.x + p.w >= level.spawn.x + 16 && p.y >= level.spawn.y + BODY_HEIGHT - 1);
  assert(floor >= 0, level.name + ': spawn has no supporting platform');
  const seen = new Set([floor]);
  const queue = [floor];
  while (queue.length) {
    const from = level.platforms[queue.shift()];
    level.platforms.forEach((to, index) => {
      if (!seen.has(index) && canReach(from, to)) {
        seen.add(index);
        queue.push(index);
      }
    });
  }
  return seen;
}

const levels = context.window.HN.Levels;
assert.equal(levels.length, 3, 'Exactly three levels are required');
const expectedEggs = [
  ['wlan', 'WLAN-Passwort: haag2016', 0],
  ['montag', 'Turniere starten am Montag', 0],
  ['kalte-naechte', 'Das Internet ist Nachts wegen der kalten Temperaturen nicht verfügbar', 1],
  ['speisekarte', 'Käsekrainer 2€\nKäsekrainer 1€\nKäsekrainer -ausverkauft-', 2]
];
for (const [id, text, levelIndex] of expectedEggs) {
  const matches = levels.flatMap((level, index) => level.easterEggs.filter(egg => egg.id === id || egg.text === text).map(egg => ({ egg, index })));
  assert.equal(matches.length, 1, id + ': Easter egg must appear exactly once');
  assert.equal(matches[0].index, levelIndex, id + ': wrong level');
  assert.equal(matches[0].egg.text, text, id + ': exact wording changed');
}
assert.equal(levels[0].easterEggs.length, 2);
assert.equal(levels[1].easterEggs.length, 1);
assert.equal(levels[2].easterEggs.length, 1);
assert(levels[0].easterEggs[0].x < levels[0].width / 3, 'WLAN sign must be in the first third');
assert(levels[0].easterEggs[1].x > levels[0].width * 2 / 3, 'Tournament banner must be in the last third');
assert(Math.abs(levels[1].easterEggs[0].x - levels[1].width / 2) < 200, 'Cold-night sign must be near the middle');

for (const level of levels) {
  const ids = new Set();
  for (const obj of [...level.items, ...level.checkpoints, ...level.decorations, ...level.easterEggs]) {
    assert(obj.id && !ids.has(obj.id), level.name + ': missing or duplicate object id ' + obj.id);
    ids.add(obj.id);
    assert(obj.x >= 0 && obj.x < level.width, level.name + ': object outside horizontal bounds ' + obj.id);
    assert(obj.y >= 0 && obj.y < level.height, level.name + ': object outside vertical bounds ' + obj.id);
  }
  assert(level.checkpoints.length >= 2 && level.checkpoints.length <= 3, level.name + ': needs two or three checkpoints');
  for (let i = 1; i < level.checkpoints.length; i++) assert(level.checkpoints[i].x > level.checkpoints[i - 1].x, level.name + ': checkpoints out of order');
  for (const item of level.items.filter(i => i.kind === 'secret')) assert(level.platforms.some(p => p.y < 240 && item.x >= p.x - 4 && item.x + 12 <= p.x + p.w + 4 && p.y - item.y > 0 && p.y - item.y < 40), level.name + ': secret must rest above a platform');
  assert.equal(level.items.filter(item => item.kind === 'switch').length, 6, level.name + ': needs six switches');
  // Every switch must be a separate, uncovered pickup: unique id, not inside a
  // platform, not stacked on another item, and spread along the level.
  const switches = level.items.filter(item => item.kind === 'switch');
  assert.equal(new Set(switches.map(s => s.id)).size, 6, level.name + ': duplicate switch ids');
  const box = o => ({ x: o.x, y: o.y, w: o.w || 12, h: o.h || 12 });
  const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  for (const s of switches) {
    assert(!level.platforms.some(p => hit(box(s), p)), level.name + ': ' + s.id + ' is inside a platform');
    assert(!level.items.some(o => o !== s && hit(box(s), box(o))), level.name + ': ' + s.id + ' overlaps another item');
  }
  const xs = switches.map(s => s.x).sort((a, b) => a - b);
  assert(xs.slice(1).every((x, i) => x - xs[i] > 400), level.name + ': switches too close together');
  assert(level.width >= 10000 && level.width <= 12000, level.name + ': width outside requested range');
  assert(level.complaints.every(line => line.length <= 28), level.name + ': complaint longer than 28 characters');
  const floors = level.platforms.filter(platform => platform.type === 'ground').sort((a, b) => a.x - b.x);
  const gaps = floors.slice(1).map((floor, i) => floor.x - floors[i].x - floors[i].w);
  const maxGap = Math.max(...gaps);
  assert(maxGap + HALF_BODY * 2 < doubleRangeFor(0), level.name + ': an unavoidable floor gap is too wide');
  const seen = reachablePlatforms(level);
  assert.equal(seen.size, level.platforms.length, level.name + ': some platforms cannot be reached');

  for (const item of level.items) {
    // Collectibles are 12x12; Hans can collect them with any part of his body.
    const pickupTarget = { x: item.x - HALF_BODY, y: item.y + 12 + BODY_HEIGHT - 2, w: 28, h: 1 };
    assert([...seen].some(index => canReach(level.platforms[index], pickupTarget)), level.name + ': unreachable pickup ' + item.id);
  }
  const goalPlatform = floors.find(floor => floor.x <= level.goal.x && floor.x + floor.w >= level.goal.x + 16);
  assert(goalPlatform && seen.has(level.platforms.indexOf(goalPlatform)), level.name + ': exit is unreachable');
  assert(level.checkpoints.every(checkpoint => floors.some(floor => floor.x <= checkpoint.x && floor.x + floor.w >= checkpoint.x + 16)), level.name + ': checkpoint over a pit');
  if (level.boss) {
    assert.equal(level.boss.hp, level.boss.kind === 'cashier' ? 10 : 8, 'Boss has wrong hit points');
    assert(floors.some(floor => floor.x <= level.boss.left && floor.x + floor.w >= level.boss.right + 32), 'Boss arena must have continuous ground');
  }
  const cartWidth = 24, cartHeight = 16, jumpFlight = 2 * JUMP / GRAVITY;
  for (const event of level.cartSpawns || []) {
    assert(event.id && !ids.has(event.id), 'Cart event needs a unique id: ' + event.id); ids.add(event.id);
    assert(Number.isFinite(event.triggerX) || Number.isFinite(event.atTime), event.id + ': missing position or time trigger');
    assert(event.warning >= 1.1, event.id + ': cart warning is too short');
    assert(event.speed >= 40 && event.speed <= 150, event.id + ': speed outside fair range');
    assert(event.y >= 0 && event.y + cartHeight <= 240, event.id + ': cart height outside the scene');
    assert(singleHeight * SAFETY > cartHeight + 4, event.id + ': cart cannot be cleared by a single jump');
    const timeAboveCart = 2 * Math.sqrt(JUMP * JUMP - 2 * GRAVITY * (cartHeight + 4)) / GRAVITY;
    const crossingTime = (cartWidth + HALF_BODY * 2 + 8) / (event.speed + SPEED);
    assert(crossingTime < timeAboveCart * SAFETY, event.id + ': collision width exceeds the safe jump window');
    if ((event.count || 1) > 1) {
      // Head-on arrivals are closer together than their spawn times while Hans
      // runs forward. Reserve a full landing plus 120ms for the next jump.
      const headway = event.interval * event.speed / (event.speed + SPEED);
      assert(headway >= jumpFlight + .12, event.id + ': row leaves too little time to land and jump again');
    }
    const triggerX = event.triggerX ?? event.atTime * SPEED;
    assert(triggerX > 600 && triggerX < 9900, event.id + ': cart wave too near the start or boss');
    const nominalSpawnX = event.spawnX ?? triggerX + event.warning * SPEED + 322;
    assert(Number.isFinite(nominalSpawnX) && nominalSpawnX > triggerX + event.warning * SPEED + 220, event.id + ': cart starts too close after warning');
    const track = level.platforms.find(p => Math.abs(p.y - (event.y + cartHeight)) < 1 && p.x <= nominalSpawnX && p.x + p.w >= nominalSpawnX + cartWidth);
    assert(track, event.id + ': cart has no supporting spawn track');
    if (event.y < 224) {
      const laneSeparation = 240 - track.y;
      assert(laneSeparation > BODY_HEIGHT + singleHeight + 4, event.id + ': upper cart overlaps a normal jump on the floor');
    } else {
      assert(track.x <= triggerX - 100, event.id + ': tutorial/approach starts too close to a gap');
      const guests = level.enemies.filter(e => e.y >= 200 && e.x > triggerX - 80 && e.x < nominalSpawnX + 80);
      assert.equal(guests.length, 0, event.id + ': ground carts share their learning corridor with guests');
    }
    // Check every row member with Hans continuously running at full speed.
    // The runtime also refuses unsupported spawns if a player outruns a lane.
    for (let i = 0; i < (event.count || 1); i++) {
      const hansX = triggerX + SPEED * (event.warning + i * (event.interval || 1.8));
      const spawnX = Math.max(event.spawnX || 0, hansX + 322);
      assert(level.platforms.some(p => Math.abs(p.y - (event.y + cartHeight)) < 1 && p.x <= spawnX && p.x + p.w >= spawnX + cartWidth), event.id + ': a moving-player row would spawn beyond its supporting lane');
    }
  }
  const directSeconds = (level.goal.x - level.spawn.x) / SPEED;
  console.log(level.name + ': OK | ' + seen.size + ' reachable platforms | largest gap ' + maxGap + 'px | 6 reachable switches | ' + level.checkpoints.length + ' checkpoints | direct run ' + directSeconds.toFixed(1) + 's (~115–135s with pickup routes)');
}
console.log('Jump check: single ' + singleHeight.toFixed(1) + 'px high / ' + singleRange.toFixed(1) + 'px far; double ' + doubleHeight.toFixed(1) + 'px high; 15% timing margin.');
console.log('Exact Easter eggs: OK (2 in the hall, 1 on the sports field, 1 menu board in the market).');
console.log('Market carts: OK | individual warnings | single-jump clearance | row landing margin | separated, supported upper lanes.');
