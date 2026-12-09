// Surprise 5: Peekaboo Pals standalone hidden-object game (find the hiding critter pals; stars for fewer hints; no timer, no losing).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(ROOT, 'peekaboo-pals/index.html'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const OG = require(path.join(ROOT, 'dev/othergames/othergames.js'));

function loadPP() {
  const a = page.indexOf('// ----- BEGIN PEEKABOO -----');
  const b = page.indexOf('// ----- END PEEKABOO -----');
  assert.ok(a >= 0 && b > a, 'PEEKABOO helpers are marked for tests');
  const keys = ['PP_STORAGE_KEY', 'PP_W', 'PP_H', 'PP_PALS_PER_SCENE', 'PP_KINDS', 'PP_SCENES', 'ppScene', 'ppRng', 'ppPalSpot', 'ppNewGame',
    'ppHeadCenter', 'ppTap', 'ppLeft', 'ppHint', 'ppStars', 'ppEmptyStore', 'ppParseStore', 'ppRecord', 'ppTotalStars'];
  const ctx = { Math, Array, JSON, Date, Set, Number, Object, String };
  vm.runInNewContext(page.slice(a, b) + '\n' + keys.map(k => 'this.' + k + '=' + k + ';').join(''), ctx);
  return ctx;
}
const J = x => JSON.parse(JSON.stringify(x));

test('Peekaboo Pals is self-contained and wired for touch, mouse, keyboard, and Xbox', () => {
  assert.match(page, /<title>Peekaboo Pals<\/title>/);
  assert.match(page, /viewport-fit=cover/);
  assert.match(page, /100dvh/);
  assert.match(page, /<link rel="icon" href="data:image\/svg\+xml/);
  assert.match(page, /🏠 Tessa's Home/);
  assert.match(page, /href="\.\.\/"/);
  assert.match(page, /pointerdown/);
  assert.match(page, /pointerup/);
  assert.match(page, /touch-action:\s*none/);
  assert.match(page, /getGamepads/);
  assert.match(page, /edge\(0\)\) tapScreen/);
  assert.match(page, /edge\(3\)\) hint/);
  assert.match(page, /edge\(2\)\)/);
  assert.match(page, /edge\(1\)\) goBack/);
  assert.match(page, /id="helpBtn"/);
  assert.match(page, /id="hintBtn"/);
  assert.match(page, /id="zoomBtn"/);
  assert.match(page, /id="muteBtn"/);
  assert.match(page, /AudioContext|webkitAudioContext/);
  assert.match(page, /peekabooPalsV1/);
  assert.match(page, /window\.PPApp/);
  assert.match(page, /id="toast"/);
  assert.doesNotMatch(page, /src="[^"]+\.(png|jpg|js|css|mp3)"/);
  ['Sunny Garden', 'Cozy Bakery', 'Moonlit Pond', 'Pip', 'Nib', 'Luma', 'Coco', 'Hop', 'Mimi', 'Bruno', 'Dot'].forEach(w => assert.ok(page.includes(w), w));
});

test('scenes have 8 hiding places inside the picture and every cover has art', () => {
  const P = loadPP();
  assert.equal(P.PP_SCENES.length, 3);
  assert.equal(P.PP_KINDS.length, 8);
  const coverKinds = new Set(['bush', 'rock', 'log', 'basket', 'crate', 'barrel', 'jar', 'sack', 'reeds', 'flowers', 'mushroom', 'grass', 'pot']);
  for (const sc of P.PP_SCENES) {
    assert.equal(sc.covers.length, 8, sc.id);
    sc.covers.forEach(c => {
      assert.ok(coverKinds.has(c.kind), c.kind);
      assert.ok(c.cx - c.rx >= 0 && c.cx + c.rx <= P.PP_W && c.cy - c.ry >= 0 && c.cy + c.ry <= P.PP_H, sc.id + ' cover inside picture');
      assert.ok(page.includes(c.kind + '(c, v)'), c.kind + ' has a drawing routine');
    });
    assert.ok(page.includes('SCENE_BG') && page.includes(sc.id + '(c, t)'), sc.id + ' background');
  }
});

test('hiding is seeded, varied, and always fair: 6 distinct pals behind 6 distinct covers, mostly hidden', () => {
  const P = loadPP();
  const a = J(P.ppNewGame('garden', 5)), b = J(P.ppNewGame('garden', 5)), c = J(P.ppNewGame('garden', 6));
  assert.deepEqual(a, b, 'same seed, same hiding');
  assert.notDeepEqual(a.pals.map(p => p.cover + p.kind), c.pals.map(p => p.cover + p.kind), 'new seed hides differently');
  for (const sc of P.PP_SCENES) for (let seed = 1; seed <= 40; seed++) {
    const g = P.ppNewGame(sc.id, seed);
    assert.equal(g.pals.length, 6);
    assert.equal(new Set(g.pals.map(p => p.kind)).size, 6);
    assert.equal(new Set(g.pals.map(p => p.cover)).size, 6);
    g.pals.forEach(p => {
      const cv = sc.covers[p.cover];
      assert.ok(Math.abs(p.x - cv.cx) <= cv.rx * 0.66, 'pal stays behind its cover');
      const top = p.y - 1.1 * p.s;
      assert.ok(top < cv.cy - cv.ry, 'part of the pal peeks above the cover');
      assert.ok(p.y > cv.cy - cv.ry, 'feet are hidden behind the cover');
      assert.ok(p.y - top - (cv.cy - cv.ry - top) > 0);
      assert.ok(top >= 0, 'pal is inside the picture');
    });
  }
});

test('tapping: finds the nearest hiding pal, misses are harmless, finishing flags done', () => {
  const P = loadPP();
  const g = P.ppNewGame('bakery', 9);
  assert.equal(P.ppLeft(g), 6);
  assert.equal(P.ppTap(g, 5, 5, 20), -1, 'empty corner is a miss');
  assert.equal(g.misses, 1); assert.equal(P.ppLeft(g), 6);
  const h = P.ppHeadCenter(g.pals[2]);
  assert.equal(P.ppTap(g, h.x, h.y, 20), 2);
  assert.equal(g.pals[2].found, true);
  assert.equal(P.ppTap(g, h.x, h.y, 20), -1, 'a found pal is not found twice');
  // tapping the hiding place (not just the head) also works
  const cv = P.ppScene('bakery').covers[g.pals[3].cover];
  assert.equal(P.ppTap(g, cv.cx, cv.cy, 20), 3);
  g.pals.forEach((p, i) => { if (!p.found) { const hh = P.ppHeadCenter(p); P.ppTap(g, hh.x, hh.y, 20); } });
  assert.equal(g.done, true);
  assert.equal(P.ppLeft(g), 0);
  assert.equal(P.ppTap(g, 1, 1, 20), -1, 'finished game ignores taps');
  // every pal can be found by tapping its own head at every seed
  for (const sc of P.PP_SCENES) for (let seed = 1; seed <= 25; seed++) {
    const gg = P.ppNewGame(sc.id, seed);
    gg.pals.forEach((p, i) => { const hh = P.ppHeadCenter(p); const f = P.ppTap(gg, hh.x, hh.y, 0); assert.equal(gg.pals[f].found, true); });
    assert.equal(gg.done, true, sc.id + ' seed ' + seed);
  }
});

test('hints point near a hidden pal, never at it exactly, and cost stars; stars reward fewer hints', () => {
  const P = loadPP();
  const g = P.ppNewGame('pond', 4);
  assert.equal(P.ppStars(g), 0, 'no stars until finished');
  const h = P.ppHint(g);
  assert.equal(g.hints, 1);
  assert.ok(h.r >= 100 && h.r <= 160);
  const near = g.pals.some(p => { const c = P.ppHeadCenter(p); return Math.hypot(c.x - h.x, c.y - h.y) < h.r * 0.5; });
  assert.ok(near, 'the hint circle covers a hidden pal');
  assert.ok(g.pals.every(p => { const c = P.ppHeadCenter(p); return Math.hypot(c.x - h.x, c.y - h.y) > 20; }), 'not pixel-perfect');
  const stars = n => { const x = P.ppNewGame('pond', 4); for (let i = 0; i < n; i++) P.ppHint(x); x.pals.forEach(p => { const c = P.ppHeadCenter(p); P.ppTap(x, c.x, c.y, 0); }); return P.ppStars(x); };
  assert.equal(stars(0), 3); assert.equal(stars(1), 2); assert.equal(stars(2), 1); assert.equal(stars(9), 1);
  const done = P.ppNewGame('pond', 4); done.pals.forEach(p => { const c = P.ppHeadCenter(p); P.ppTap(done, c.x, c.y, 0); });
  assert.equal(P.ppHint(done), null, 'no hint after finishing');
});

test('peekabooPalsV1 is optional; saves only the best stars per scene (no farming)', () => {
  const P = loadPP();
  assert.equal(P.PP_STORAGE_KEY, 'peekabooPalsV1');
  assert.deepEqual(J(P.ppParseStore(null)), J(P.ppEmptyStore()));
  assert.deepEqual(J(P.ppParseStore('nope')), J(P.ppEmptyStore()));
  assert.deepEqual(J(P.ppParseStore('{"v":9}')), J(P.ppEmptyStore()));
  const bad = P.ppParseStore(JSON.stringify({ v: 1, best: { garden: 99, bakery: -2, pond: 'x', moon: 3 }, last: 'mars', muted: 1, plays: 'a' }));
  assert.deepEqual(J(bad.best), { garden: 3 });
  assert.equal(bad.last, 'garden'); assert.equal(bad.muted, true); assert.equal(bad.plays, 0);
  let r = P.ppRecord(P.ppEmptyStore(), 'bakery', 2);
  assert.equal(r.improved, true); assert.equal(r.store.best.bakery, 2); assert.equal(r.store.last, 'bakery');
  r = P.ppRecord(r.store, 'bakery', 1);
  assert.equal(r.improved, false); assert.equal(r.store.best.bakery, 2, 'worse run keeps the best');
  for (let i = 0; i < 30; i++) r = P.ppRecord(r.store, 'bakery', 3);
  assert.equal(P.ppTotalStars(r.store), 3, 'replaying one scene can never go past 3 stars');
  const all = P.ppEmptyStore(); P.PP_SCENES.forEach(s => { all.best[s.id] = 3; });
  assert.equal(P.ppTotalStars(all), 9);
});

test("Peekaboo Pals is on Tessa's Creations with a star badge", () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'peekaboo-pals');
  assert.ok(g);
  assert.equal(g.name, 'Peekaboo Pals');
  assert.equal(OG.otherGameHref(g), 'peekaboo-pals/');
  assert.equal(OG.tessaPeekabooStars({}), 0);
  const rec = { v: 1, best: { garden: 3, bakery: 1, pond: 9, moon: 3 } };
  assert.equal(OG.tessaPeekabooStars({ peekabooPalsV1: rec }), 3 + 1 + 3);
  assert.equal(OG.tessaPeekabooStars({ peekabooPalsV1: 'junk' }), 0);
  assert.equal(OG.tessaCountsFromStore({ peekabooPalsV1: rec }).peekStars, 7);
  assert.match(OG.tessaBadgeHtml({ id: 'peekaboo-pals' }, {}), /Find them!/);
  assert.match(OG.tessaBadgeHtml({ id: 'peekaboo-pals' }, { peekStars: 1 }), /1 pal star</);
  assert.match(OG.tessaBadgeHtml({ id: 'peekaboo-pals' }, { peekStars: 7 }), /7 pal stars/);
  assert.match(html, /id: 'peekaboo-pals'/);
  assert.match(html, /function drawPeekabooThumb/);
  const calls = [];
  const ctx = new Proxy({ createLinearGradient() { return { addColorStop() {} }; }, fillRect(...a) { calls.push(a); } },
    { get(t, k) { return k in t ? t[k] : () => {}; }, set() { return true; } });
  OG.drawPeekabooThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({ id: 'peekaboo-pals' }, ctx, 320, 200);
  assert.ok(calls.length >= 2);
});
