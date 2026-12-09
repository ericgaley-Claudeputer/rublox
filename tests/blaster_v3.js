// Blockshot Arena v3: Closet look toggle, ranked ladder + trophy shelf, coin caps, save compatibility, wiring.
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
const day = Date.UTC(2026, 11, 8, 15);

test('5 tiers with divisions and a progress bar', () => {
  assert.deepStrictEqual(B.BL_TIERS.map(t => t.name), ['Bronze', 'Silver', 'Gold', 'Diamond', 'Champion']);
  assert.strictEqual(B.blRankInfo(0).label, 'Bronze III');
  assert.strictEqual(B.blRankInfo(149).label, 'Bronze I');
  assert.strictEqual(B.blRankInfo(150).tier.id, 'silver');
  assert.strictEqual(B.blRankInfo(350).tier.id, 'gold');
  assert.strictEqual(B.blRankInfo(600).tier.id, 'diamond');
  const c = B.blRankInfo(900); assert.strictEqual(c.label, 'Champion'); assert.ok(c.max && c.pct === 100);
  const m = B.blRankInfo(75); assert.strictEqual(m.pct, 50); assert.strictEqual(m.toNext, 75);
  assert.strictEqual(B.blRankInfo(-5).rp, 0); assert.strictEqual(B.blRankInfo('x').rp, 0); assert.strictEqual(B.blRankInfo(1e9).rp, B.BL_RP_MAX);
});

test('points: win gains, losses cost a little, solo bots scale, no points alone', () => {
  assert.strictEqual(B.blRankDelta(1, 5, {mp: true}), 24);
  assert.strictEqual(B.blRankDelta(2, 5, {mp: true}), 12);
  assert.strictEqual(B.blRankDelta(3, 5, {mp: true}), 4);
  assert.strictEqual(B.blRankDelta(5, 5, {mp: true}), -10);
  assert.strictEqual(B.blRankDelta(2, 2, {mp: true}), -10, 'a 2-player loss');
  assert.strictEqual(B.blRankDelta(1, 1, {mp: true}), 0, 'nobody to beat');
  assert.ok(B.blRankDelta(1, 5, {diff: 'easy'}) < B.blRankDelta(1, 5, {diff: 'normal'}));
  assert.ok(B.blRankDelta(1, 5, {diff: 'hard'}) > B.blRankDelta(1, 5, {diff: 'normal'}));
  assert.ok(B.blRankDelta(5, 5, {diff: 'easy'}) > B.blRankDelta(5, 5, {diff: 'normal'}), 'easy bots cost less when you lose');
});

test('ladder rules: floor at 0, never out of your tier, bot cap, promotions', () => {
  assert.strictEqual(B.blRankApply(5, -10, {mp: true}).rp, 0);
  assert.strictEqual(B.blRankApply(155, -10, {mp: true}).rp, 150, 'stays Silver');
  assert.strictEqual(B.blRankApply(340, 24, {mp: true}).promoted, true);
  assert.strictEqual(B.blRankApply(340, 24, {mp: true}).tierUp.id, 'gold');
  // easy bots stop at the top of Silver, normal at the top of Gold, hard goes on; real players never capped
  assert.strictEqual(B.blRankApply(345, 24, {diff: 'easy'}).rp, 349);
  assert.strictEqual(B.blRankApply(349, 24, {diff: 'easy'}).capped, true);
  assert.strictEqual(B.blRankApply(590, 24, {diff: 'normal'}).rp, 599);
  assert.strictEqual(B.blRankApply(590, 24, {diff: 'hard'}).rp, 614);
  assert.strictEqual(B.blRankApply(590, 24, {mp: true}).rp, 614);
  // grinding easy bots forever tops out
  let s = B.blFresh();
  for (let i = 0; i < 200; i++) s = B.blMatchReward(s, {tags: 8, place: 1, players: 4, finished: true, diff: 'easy', mode: 'ffa'}, day).state;
  assert.ok(s.rp <= 349, 'easy bots cap: ' + s.rp);
  for (let i = 0; i < 200; i++) s = B.blMatchReward(s, {tags: 8, place: 1, players: 4, finished: true, diff: 'normal', mode: 'ffa'}, day).state;
  assert.ok(s.rp <= 599, 'normal bots cap: ' + s.rp);
  for (let i = 0; i < 200; i++) s = B.blMatchReward(s, {tags: 8, place: 1, players: 4, finished: true, mp: true, mode: 'ffa'}, day).state;
  assert.strictEqual(s.rp, B.BL_RP_MAX, 'friends can reach Champion and beyond');
});

test('coins: promotions and trophies stay inside the 25 per match / 120 per day caps', () => {
  assert.strictEqual(B.BL_PROMO_COINS, 5);
  let s = B.blFresh(); s.rp = 140;
  const r = B.blMatchReward(s, {tags: 0, place: 1, players: 3, finished: true, mp: true, mode: 'ffa'}, day);
  assert.ok(r.rank.promoted); assert.strictEqual(r.coins, 3 + 10 + 5);
  let total = 0, st = B.blFresh();
  for (let i = 0; i < 60; i++){ const m = B.blMatchReward(st, {tags: 60, place: 1, players: 8, finished: true, mp: true, mode: 'team'}, day); assert.ok(m.coins <= 25); st = m.state; total += m.coins; }
  assert.ok(total <= 120, 'daily cap holds: ' + total);
  // a lost / unfinished match never pays rank or streak
  const q = B.blMatchReward(B.blFresh(), {tags: 3, place: 1, players: 5, finished: false}, day);
  assert.strictEqual(q.rank.delta, 0); assert.strictEqual(q.state.streak, 0);
});

test('trophies: first win, 10 tag-outs, modes, streaks and ranks, earned once', () => {
  assert.ok(B.BL_TROPHIES.length >= 12);
  const ids = B.BL_TROPHIES.map(t => t.id); assert.strictEqual(new Set(ids).size, ids.length);
  assert.strictEqual(B.blTrophies(B.blFresh()).filter(t => t.have).length, 0);
  let r = B.blMatchReward(B.blFresh(), {tags: 10, place: 1, players: 5, finished: true, mode: 'koth', mp: true}, day);
  const got = r.newTrophies.map(t => t.id);
  for (const id of ['t-first-win', 't-tags-10', 't-koth']) assert.ok(got.includes(id), id);
  const again = B.blMatchReward(r.state, {tags: 0, place: 3, players: 5, finished: true, mode: 'ffa', mp: true}, day);
  assert.ok(!again.newTrophies.some(t => got.includes(t.id)), 'each trophy is announced once');
  let s = B.blFresh();
  for (let i = 0; i < 3; i++) s = B.blMatchReward(s, {tags: 1, place: 1, players: 3, finished: true, mp: true, mode: 'ffa'}, day).state;
  assert.ok(B.blTrophies(s).find(t => t.id === 't-streak-3').have);
  s = B.blMatchReward(s, {tags: 1, place: 3, players: 3, finished: true, mp: true, mode: 'ffa'}, day).state;
  assert.strictEqual(s.streak, 0); assert.strictEqual(s.bestStreak, 3);
  const prog = B.blTrophies(B.blLoad({tags: 4})).find(t => t.id === 't-tags-10'); assert.strictEqual(prog.value, 4); assert.strictEqual(prog.goal, 10);
  assert.ok(B.blTrophies({...B.blFresh(), peak: 620}).find(t => t.id === 't-diamond').have);
});

test('saves: new optional keys only; old and junk saves load safely', () => {
  const old = B.blLoad(JSON.stringify({v: 1, xp: 900, wins: 3, tags: 40, matches: 8}));
  assert.strictEqual(old.look, 'blockshot'); assert.strictEqual(old.rp, 0); assert.strictEqual(old.peak, 0);
  assert.deepStrictEqual(old.modeWins, {}); assert.deepStrictEqual(old.tl, []);
  assert.strictEqual(old.wins, 3);
  const junk = B.blLoad(JSON.stringify({look: 'zzz', rp: 'x', peak: -4, streak: 1e9, modeWins: {team: 'a', fake: 5, koth: 2}, tl: ['t-first-win', 't-first-win', 'nope', 7]}));
  assert.strictEqual(junk.look, 'blockshot'); assert.strictEqual(junk.rp, 0); assert.strictEqual(junk.streak, 999);
  assert.deepStrictEqual(junk.modeWins, {koth: 2}); assert.deepStrictEqual(junk.tl, ['t-first-win']);
  const ok = B.blLoad(JSON.stringify({look: 'closet', rp: 420, peak: 380}));
  assert.strictEqual(ok.look, 'closet'); assert.strictEqual(ok.peak, 420);
  assert.strictEqual(B.BL_KEY, 'rubloxBlasterV1');
});

test('wired: closet toggle reads Closet data generically, net sync, rank screen, pad + touch, toast fix', () => {
  assert.ok(html.includes(rt.trimEnd()) && html.includes(hud.trimEnd()) && html.includes(css.trim()));
  assert.ok(!/'(?:bow|beanie|tiara|sunhat|flowercrown|headband|buckethat)'/.test(rt), 'no hard-coded Closet item ids');
  assert.ok(rt.includes('ClosetRules.cleanOutfit') && rt.includes('ClosetRules.itemOf') && rt.includes('closetWorn(base)') && rt.includes('closetCode()'));
  assert.ok(rt.includes("d.k === 'look'") && rt.includes('blSendLook()') && rt.includes('blRestoreLooks()'), 'look syncs and is restored');
  assert.ok(rt.includes("ClosetRules.cleanCode(code)"), 'remote closet codes are checked');
  assert.ok(hud.includes('id="blRank"') && hud.includes('id="blRankClose"') && hud.includes('id="blEndRank"'));
  assert.ok(rt.includes('data-look="closet"') && rt.includes('data-look="blockshot"'));
  assert.ok(html.includes("(running && mode === 'fashion')) delete av.closet;"), 'Blockshot may dress a Closet outfit, the Fashion Show may not');
  assert.ok(/body\.blresults \.achtoast/.test(css) && rt.includes("classList.add('blresults')"));
  assert.ok(/\.opanel#blRank\.show/.test(css));
  assert.ok(!/blood|gore/i.test(JSON.stringify(B.BL_TROPHIES) + JSON.stringify(B.BL_TIERS)));
});

test('v4 closet hair: look message carries the optional hair code; checked, older pages fine, hats tucked', () => {
  assert.ok(rt.includes("if (bl.save.look === 'closet') m.h = blClosetHairCode() || '';"), 'hair code sent only with the Closet look');
  assert.ok(rt.includes('closetHairCode()'), 'reads the Closet hair code generically');
  assert.ok(rt.includes('ClosetRules.cleanHairCode'), 'remote hair codes are checked');
  assert.ok(rt.includes("const hasH = typeof d.h === 'string'"), 'missing h (older page) is told apart from an empty h');
  assert.ok(rt.includes('blTuckHair('), 'tall closet hair is tucked under covering hats');
  assert.ok(!/hair(long|braids|bun|curly|space)/.test(rt), 'no hard-coded hairstyle ids');
});
