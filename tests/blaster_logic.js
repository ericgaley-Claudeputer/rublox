const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const B = require('../dev/blaster/blaster_logic.js');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const runtime = fs.readFileSync(path.join(__dirname, '..', 'dev/blaster/runtime.js'), 'utf8');

test('Blockshot Arena: 6 original maps, each with cover, spawns and its own colors', () => {
  assert.ok(B.BL_MAPS.length >= 5);
  const ids = new Set(), skies = new Set();
  B.BL_MAPS.forEach(m => { ids.add(m.id); skies.add(m.sky); assert.ok(m.cover.length >= 8, m.id); assert.ok(m.cols.length >= 4); assert.ok(m.name && m.emoji && m.blurb); });
  assert.equal(ids.size, B.BL_MAPS.length); assert.equal(skies.size, B.BL_MAPS.length);
  assert.ok(B.BL_SPAWNS.length >= 8);
  // spawns are not inside cover on any map
  B.BL_MAPS.forEach(m => B.BL_SPAWNS.forEach(([x, z]) => m.cover.forEach(([cx, cz, w, d]) => assert.ok(!(Math.abs(x - cx) < w / 2 + .5 && Math.abs(z - cz) < d / 2 + .5), m.id + ' spawn ' + x + ',' + z))));
});

test('at least 8 blocky gun types with generic names, unlocked one per level, each playing differently', () => {
  const G = B.BL_BLASTERS;
  assert.ok(G.length >= 8);
  const names = G.map(g => g.name);
  ['Handgun', 'Revolver', 'SMG', 'Assault Rifle', 'Shotgun', 'Sniper Rifle', 'LMG', 'Burst Rifle'].forEach(n => assert.ok(names.includes(n), n));
  const sig = new Set(G.map(g => [g.kind, g.dmg, g.rate, g.mag, g.pellets || 1].join('/')));
  assert.equal(sig.size, G.length, 'every gun has its own stats');
  assert.ok(new Set(G.map(g => g.kind)).size >= 7, 'many fire styles');
  G.forEach((g, i) => { assert.equal(g.unlock, i + 1); assert.ok(g.look && g.kick > 0 && g.mag > 0 && g.reload > 0); });
  assert.equal(B.blUnlocksAt(5).blasters[0], 'burst');
});

test('levels: XP curve, unlocks and the level-up list', () => {
  assert.equal(B.blLevelInfo(0).level, 1);
  assert.equal(B.blLevelInfo(100).level, 2);
  assert.equal(B.blLevelInfo(250).level, 3);
  assert.equal(B.blLevelInfo(1e9).level, B.BL_MAX_LEVEL);
  assert.deepEqual(B.blUnlockedBlasters(1), ['handgun']);
  assert.equal(B.blUnlockedBlasters(10).length, 10);
  const r = B.blMatchReward(B.blFresh(), {tags: 15, place: 1, players: 5, finished: true}, Date.UTC(2026, 11, 7, 18));
  assert.ok(r.after > r.before && r.unlocks.length === r.after - r.before);
});

test('skins: 5 per gun, level / coin / free, buying spends coins and saves', () => {
  B.BL_BLASTERS.forEach(g => { const s = B.blSkinsFor(g.id); assert.ok(s.length >= 3 && s.length <= 6); assert.ok(s.some(k => k.free) && s.some(k => k.level) && s.some(k => k.price)); });
  let s = B.blFresh();
  assert.equal(B.blSkinState(s, 'handgun', 'classic').state, 'owned');
  assert.equal(B.blSkinState(s, 'handgun', 'candy').state, 'level');
  assert.equal(B.blSkinState(s, 'sniper', 'classic').state, 'locked');
  const poor = B.blBuySkin(s, 10, 'handgun', 'camo'); assert.equal(poor.ok, false); assert.equal(poor.why, 'coins');
  const r = B.blBuySkin(s, 100, 'handgun', 'camo'); assert.ok(r.ok); assert.equal(r.coins, 40);
  assert.equal(B.blSkinOf(r.state, 'handgun'), 'camo');
  assert.equal(B.blBuySkin(r.state, 100, 'handgun', 'camo').ok, false, 'cannot buy twice');
  assert.equal(B.blBuySkin(s, 999, 'sniper', 'camo').ok, false, 'locked gun skins cannot be bought');
});

test('coins are capped per match and per day (no infinite farming)', () => {
  let s = B.blFresh(); const day = Date.UTC(2026, 11, 7, 18); let total = 0;
  for (let i = 0; i < 40; i++){ const r = B.blMatchReward(s, {tags: 99, place: 1, players: 6}, day); assert.ok(r.coins <= B.BL_COIN_MATCH_CAP); total += r.coins; s = r.state; }
  assert.equal(total, B.BL_COIN_DAY_CAP);
  const next = B.blMatchReward(s, {tags: 5, place: 2, players: 6}, day + 864e5);
  assert.ok(next.coins > 0, 'new day pays again');
  const solo = B.blMatchReward(B.blFresh(), {tags: 0, place: 1, players: 1}, day);
  assert.equal(solo.won, false, 'a match with nobody else is not a win');
});

test('damaged or odd saves load safely', () => {
  ['{bad', 'null', '[]', '42', JSON.stringify({xp: -5, cur: 'nope', equip: {handgun: 'galaxy', zzz: 'x'}, bought: ['handgun:candy', 'x:y', 5], map: 'moon', diff: 'insane', coinsDay: 9e9})].forEach(raw => {
    const s = B.blLoad(raw);
    assert.equal(s.xp >= 0, true); assert.equal(s.cur, 'handgun'); assert.equal(s.map, 'toybox'); assert.equal(s.diff, 'normal');
    assert.ok(s.coinsDay <= B.BL_COIN_DAY_CAP);
    assert.equal(B.blSkinOf(s, 'handgun'), 'classic');
    assert.deepEqual(s.bought, []);
  });
  assert.equal(B.BL_KEY, 'rubloxBlasterV1');
});

test('bots only when alone; multiplayer is real players only', () => {
  assert.equal(B.blBotCount('easy', false), 3);
  assert.equal(B.blBotCount('normal', false), 4);
  assert.equal(B.blBotCount('hard', false), 5);
  ['easy', 'normal', 'hard'].forEach(d => assert.equal(B.blBotCount(d, true), 0));
  assert.ok(B.BL_DIFFS.easy.aim > B.BL_DIFFS.normal.aim && B.BL_DIFFS.normal.aim > B.BL_DIFFS.hard.aim, 'harder bots aim better');
  assert.match(runtime, /BLR\.blBotCount\(bl\.diff, mp\.on\)/);
});

test('combat helpers: segment hits, burst, reload, splash, match end', () => {
  const h = B.blSegBox([0, 1, -5], [0, 1, 5], {x: 0, y: 1, z: 0, hw: 1, hh: 1, hd: 1});
  assert.ok(h && Math.abs(h.t - .4) < 1e-9 && h.n[2] === -1);
  assert.equal(B.blSegBox([5, 1, -5], [5, 1, 5], {x: 0, y: 1, z: 0, hw: 1, hh: 1, hd: 1}), null);
  assert.ok(B.blSegBody([0, 1.5, -5], [0, 1.5, 5], 0, 0, 0) != null);
  const g = B.blBlaster('handgun'), w = B.blNewWeapon(g);
  assert.ok(B.blCanFire(w, 0, g)); w.ammo = 0; assert.equal(B.blCanFire(w, 0, g), false);
  assert.ok(B.blStartReload(w, 0, g)); assert.equal(B.blTickReload(w, .5, g), false); assert.ok(B.blTickReload(w, 2, g)); assert.equal(w.ammo, g.mag);
  const nade = B.blBlaster('launcher'); assert.ok(B.blSplashDmg(nade, 0) > B.blSplashDmg(nade, 3)); assert.equal(B.blSplashDmg(nade, 9), 0);
  assert.equal(B.blMatchOver([{tags: 15}], 10), 'target'); assert.equal(B.blMatchOver([{tags: 3}], 180), 'time'); assert.equal(B.blMatchOver([{tags: 3}], 10), '');
  const d = B.blSpreadDir([0, 0, -1], .1, () => .7); assert.ok(Math.abs(Math.hypot(...d) - 1) < 1e-9);
});

test('wired into index.html: hub, reset, controls, save key, first person, net, gore and effects', () => {
  assert.match(html, /\{id:'blaster', name:'Blockshot Arena', emoji:'🎯', tag:'[^']*', draw: drawBlaster, playable: true, isNew: true\}/);
  assert.match(html, /\{id:'blaster', name:'Blockshot Arena', emoji:'🎯', keys:\['rubloxBlasterV1'\]\}/);
  assert.match(html, /\n  blaster: \{kb: \[/);
  assert.match(html, /mode === 'blaster'\) buildBlaster\(\);/);
  assert.match(html, /typeof blUpdate === 'function' && mode === 'blaster'\) blUpdate\(dt\)/);
  assert.match(html, /mode === 'blaster' && typeof blPad === 'function' && blPad\(s, jp\)/);
  assert.match(html, /else if \(d\.t === 'bla'\)/); assert.match(html, /case 'bla':/);
  assert.match(html, /\|\| mode === 'blaster'\)\)\); \}/);
  assert.ok(html.includes(fs.readFileSync(path.join(__dirname, '..', 'dev/blaster/blaster_logic.js'), 'utf8').trimEnd()), 'logic verbatim');
  assert.ok(html.includes(runtime.trimEnd()), 'runtime verbatim');
  // effects the brief asked for
  ['blMuzzleFx', 'blCasing', 'blGunSound', 'userData.flash', 'cam.pitch = Math.max(-1.3, cam.pitch - '].forEach(k => assert.ok(runtime.includes(k), k));
  // no blood: splats only when the Gore setting is above Off
  assert.match(runtime, /if \(blGoreRank\(\) > 0\) blSplat\(x, z\);/);
  // generic names only
  assert.doesNotMatch(runtime + JSON.stringify(B.BL_BLASTERS), /\b(Glock|AK-?47|M4|M16|Uzi|Desert Eagle|AWP|Barrett|Remington|Beretta|Colt)\b/i);
});
