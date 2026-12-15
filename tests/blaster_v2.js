// Blockshot Arena v2: maps, modes (Team Battle, Gun Game, King of the Hill, Last One Standing),
// outfits, victory emotes, save compatibility and wiring.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const B = require('../dev/blaster/blaster_logic.js');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const rt = fs.readFileSync(path.join(ROOT, 'dev/blaster/runtime.js'), 'utf8');
const hud = fs.readFileSync(path.join(ROOT, 'dev/blaster/hud.html'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'dev/blaster/hud.css'), 'utf8');

test('4 new original maps (10 total, 13 with the GB-40 maps), each with a hill that is not buried in a tall block', () => {
  assert.strictEqual(B.BL_MAPS.length, 16);
  for (const id of ['pizza', 'dino', 'castle', 'arcade']) assert.ok(B.blMap(id), id);
  const ids = new Set();
  for (const m of B.BL_MAPS){
    assert.ok(!ids.has(m.id)); ids.add(m.id);
    assert.ok(m.name && m.emoji && m.blurb && m.cols.length >= 4 && m.S === 30, m.id);
    const h = m.hill || [0, 0];
    for (const [x, z, w, d, hh] of m.cover){
      const inside = Math.abs(h[0] - x) < w / 2 && Math.abs(h[1] - z) < d / 2;
      assert.ok(!(inside && hh > 2.5), `${m.id}: hill inside a tall block`);
      for (const s of B.BL_SPAWNS) assert.ok(!(Math.abs(s[0] - x) < w / 2 + .5 && Math.abs(s[1] - z) < d / 2 + .5), `${m.id}: spawn ${s} inside cover`);
      assert.ok(Math.abs(x) + w / 2 <= 30 && Math.abs(z) + d / 2 <= 30, `${m.id}: cover inside the walls`);
    }
  }
});

test('5 modes with targets; Gun Game ladder uses every gun once', () => {
  assert.deepStrictEqual(B.BL_MODES.map(m => m.id), ['ffa', 'team', 'gungame', 'koth', 'lms']);
  assert.strictEqual(B.blMode('nope').id, 'ffa');
  const guns = B.BL_BLASTERS.map(b => b.id).sort();
  assert.deepStrictEqual(B.BL_GG_LADDER.slice().sort(), guns);
  assert.strictEqual(B.blGgGun(0), B.BL_GG_LADDER[0]);
  assert.strictEqual(B.blGgGun(99), B.BL_GG_LADDER[9]);
  assert.strictEqual(B.blGgAdvance(9), 10);
  assert.strictEqual(B.blGgAdvance(10), 10);
});

test('teams: bots fill both teams alone; multiplayer is real players only and auto-balanced', () => {
  // you + bots = even split
  assert.strictEqual(B.blModeBots('team', 'easy', false), 3);
  assert.strictEqual(B.blModeBots('team', 'normal', false), 5);
  assert.strictEqual(B.blModeBots('team', 'hard', false), 7);
  assert.ok(B.BL_BOTS.length >= 7);
  for (const m of B.BL_MODES) for (const d of ['easy', 'normal', 'hard']) assert.strictEqual(B.blModeBots(m.id, d, true), 0, 'no bots online');
  assert.strictEqual(B.blModeBots('ffa', 'normal', false), 4);
  for (let n = 1; n <= 9; n++){
    const ids = Array.from({length: n}, (_, i) => 'p' + (n - i));
    const t = B.blTeamSplit(ids);
    assert.ok(B.blTeamBalanced(t), 'balanced for ' + n);
    assert.deepStrictEqual(B.blTeamSplit(ids.slice().reverse()), t, 'same split on every machine');
  }
  assert.strictEqual(B.blTeamWinner({red: 3, blue: 1}), 'red');
  assert.strictEqual(B.blTeamWinner({red: 2, blue: 2}), '');
});

test('King of the Hill scores only one player alone in the circle', () => {
  const h = [0, 0];
  assert.strictEqual(B.blHillScorer([{id: 'a', x: 1, z: 1}, {id: 'b', x: 20, z: 0}], h), 'a');
  assert.strictEqual(B.blHillScorer([{id: 'a', x: 1, z: 1}, {id: 'b', x: -2, z: 0}], h), '');
  assert.strictEqual(B.blHillScorer([{id: 'a', x: 9, z: 9}], h), '');
  assert.strictEqual(B.blHillScorer([{id: 'a', x: 1, z: 0, team: 'red'}, {id: 'b', x: 0, z: 1, team: 'red'}], h, 4.5, true), 'red');
});

test('match end + ranking for every mode', () => {
  const ids = ['me', 'bot0', 'bot1'];
  assert.strictEqual(B.blModeOver({mode: 'ffa', scores: {me: 15}}, 10), 'target');
  assert.strictEqual(B.blModeOver({mode: 'ffa', scores: {me: 14}}, 10), '');
  assert.strictEqual(B.blModeOver({mode: 'team', teamScores: {red: 25}}, 10), 'target');
  assert.strictEqual(B.blModeOver({mode: 'gungame', gg: {bot1: 10}}, 10), 'target');
  assert.strictEqual(B.blModeOver({mode: 'koth', hill: {me: 45}}, 10), 'target');
  assert.strictEqual(B.blModeOver({mode: 'lms', lives: {me: 0, bot0: 2, bot1: 0}}, 10), 'last');
  assert.strictEqual(B.blModeOver({mode: 'lms', lives: {me: 1, bot0: 2}}, 10), '');
  assert.strictEqual(B.blModeOver({mode: 'koth', hill: {}}, 180), 'time');
  let r = B.blRankMode({mode: 'gungame', scores: {me: 3}, gg: {me: 4, bot0: 7}}, ids);
  assert.strictEqual(r[0].id, 'bot0');
  r = B.blRankMode({mode: 'lms', scores: {}, lives: {me: 0, bot0: 2, bot1: 0}, outAt: {me: 50, bot1: 20}}, ids);
  assert.deepStrictEqual(r.map(x => x.id), ['bot0', 'me', 'bot1']);
  r = B.blRankMode({mode: 'team', scores: {me: 2, bot1: 5}, teams: {me: 'red', bot0: 'red', bot1: 'blue'}, teamScores: {red: 25, blue: 12}}, ids);
  assert.strictEqual(r.find(x => x.id === 'me').place, 1);
  assert.strictEqual(r.find(x => x.id === 'bot0').place, 1);
  assert.strictEqual(r.find(x => x.id === 'bot1').place, 2);
  r = B.blRankMode({mode: 'koth', scores: {}, hill: {bot1: 30, me: 12}}, ids);
  assert.strictEqual(r[0].id, 'bot1');
});

test('outfits (>= 8) and emotes (>= 6): level unlocks, coin buys, no free coins', () => {
  assert.ok(B.BL_OUTFITS.length >= 9 && B.BL_EMOTES.length >= 7);
  const lv = B.BL_OUTFITS.filter(o => o.level), paid = B.BL_OUTFITS.filter(o => o.price);
  assert.ok(lv.length >= 3 && paid.length >= 3);
  assert.ok(B.BL_EMOTES.some(e => e.level) && B.BL_EMOTES.some(e => e.price));
  const fresh = B.blFresh();
  assert.strictEqual(B.blCosState(fresh, 'outfit', 'ninja').state, 'level');
  assert.strictEqual(B.blCosState({...fresh, xp: 99999}, 'outfit', 'ninja').state, 'owned');
  assert.strictEqual(B.blCosState(fresh, 'outfit', 'chef').state, 'buy');
  let r = B.blBuyCos(fresh, 50, 'outfit', 'chef');
  assert.strictEqual(r.ok, false); assert.strictEqual(r.why, 'coins'); assert.strictEqual(r.need, 30);
  r = B.blBuyCos(fresh, 100, 'outfit', 'chef');
  assert.ok(r.ok); assert.strictEqual(r.coins, 20); assert.strictEqual(r.state.outfit, 'chef'); assert.deepStrictEqual(r.state.ownOut, ['chef']);
  const again = B.blBuyCos(r.state, 500, 'outfit', 'chef');
  assert.strictEqual(again.ok, false, 'cannot buy twice'); assert.strictEqual(again.coins, 500);
  const e = B.blBuyCos(fresh, 60, 'emote', 'confetti');
  assert.ok(e.ok && e.coins === 0 && e.state.emote === 'confetti');
  assert.strictEqual(B.blBuyCos(fresh, 9999, 'emote', 'flex').ok, false, 'level emotes are not for sale');
  assert.strictEqual(B.blWearCos(fresh, 'outfit', 'royal').ok, false);
  assert.ok(B.blWearCos(fresh, 'emote', 'wave').ok);
  // all prices are spending only, and the per-match / per-day coin caps are unchanged
  assert.strictEqual(B.BL_COIN_MATCH_CAP || 25, 25);
  const day = Date.UTC(2026, 11, 7, 15);
  let s = B.blFresh(), total = 0;
  for (let i = 0; i < 30; i++){ const m = B.blMatchReward(s, {tags: 30, place: 1, players: 8, finished: true}, day); s = m.state; total += m.coins; }
  assert.ok(total <= 120, 'daily cap still holds: ' + total);
  const at = B.blCosUnlocksAt(5);
  assert.ok(at.outfits.includes('ninja'));
});

test('saves: new optional fields, old saves still load, junk is cleaned', () => {
  const old = B.blLoad(JSON.stringify({v: 1, xp: 900, cur: 'smg', equip: {handgun: 'classic'}, bought: [], map: 'jungle', diff: 'hard', wins: 3}));
  assert.strictEqual(old.xp, 900); assert.strictEqual(old.map, 'jungle');
  assert.strictEqual(old.mode, 'ffa'); assert.strictEqual(old.outfit, 'me'); assert.strictEqual(old.emote, 'dance');
  assert.deepStrictEqual(old.ownOut, []); assert.deepStrictEqual(old.ownEmo, []);
  const junk = B.blLoad(JSON.stringify({mode: 'zzz', outfit: 'royal', emote: 'backflip', ownOut: ['chef', 'chef', 7, 'ninja', 'nope'], ownEmo: 'x'}));
  assert.strictEqual(junk.mode, 'ffa');
  assert.deepStrictEqual(junk.ownOut, ['chef'], 'only real paid outfits, no dupes');
  assert.strictEqual(junk.outfit, 'me', 'cannot wear a locked outfit');
  assert.strictEqual(junk.emote, 'dance', 'cannot use an unbought emote');
  const ok = B.blLoad(JSON.stringify({mode: 'koth', outfit: 'chef', ownOut: ['chef'], emote: 'backflip', ownEmo: ['backflip']}));
  assert.strictEqual(ok.mode, 'koth'); assert.strictEqual(ok.outfit, 'chef'); assert.strictEqual(ok.emote, 'backflip');
  assert.strictEqual(B.BL_KEY, 'rubloxBlasterV1');
});

test('wired: runtime/HUD/CSS in index.html, emote button + keys, brighter flash, no blood', () => {
  assert.ok(html.includes(rt.trimEnd()), 'runtime injected verbatim');
  assert.ok(html.includes(hud.trimEnd()), 'hud injected');
  assert.ok(html.includes(css.trim()), 'css injected');
  assert.ok(hud.includes('id="blEmo"') && hud.includes('id="blSkip"'));
  assert.ok(rt.includes("e.code === 'KeyG'") && rt.includes('if (jp[3]) blEmote();') && rt.includes("hold('#blEmo'"));
  assert.ok(/blaster: \{kb: \[[^\n]*G: victory emote/.test(html), 'controls list the emote key');
  assert.ok(!/AdditiveBlending/.test(rt), 'flash uses solid colours now');
  assert.ok(rt.includes("'#e04a00'") && rt.includes("'#fff36b'"));
  assert.ok(rt.includes("k: 'emo'") && rt.includes("d.k === 'emo'"), 'emotes are shown to friends online');
  assert.ok(rt.includes('blMates(forOwner'), 'no friendly fire');
  for (const word of ['blood', 'gore', 'kill']) assert.ok(!new RegExp(`'[^']*\\b${word}\\b[^']*'`, 'i').test(JSON.stringify(B.BL_MODES) + JSON.stringify(B.BL_OUTFITS) + JSON.stringify(B.BL_EMOTES)), word);
});
