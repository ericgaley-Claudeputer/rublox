// Surprise 7: Snowy Pairs standalone memory matching game (flip cards, find the matching winter buddies; stars for fewer tries).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(ROOT, 'snowy-pairs/index.html'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const OG = require(path.join(ROOT, 'dev/othergames/othergames.js'));

function loadSP() {
  const a = page.indexOf('// ----- BEGIN SNOWY_PAIRS -----');
  const b = page.indexOf('// ----- END SNOWY_PAIRS -----');
  assert.ok(a >= 0 && b > a, 'SNOWY_PAIRS helpers are marked for tests');
  const keys = ['SP_STORAGE_KEY', 'SP_FACES', 'SP_LEVELS', 'SP_DECKS', 'spDeckFaces', 'spDeckFits', 'spDeckFor', 'spLevel', 'spNewGame', 'spFlip', 'spResolve', 'spStars', 'spEmptyStore', 'spParseStore', 'spRecord', 'spTotalStars'];
  const ctx = { Math, Array, JSON, Number, Object, String };
  vm.runInNewContext(page.slice(a, b) + '\n' + keys.map(k => 'this.' + k + '=' + k + ';').join(''), ctx);
  return ctx;
}
const J = x => JSON.parse(JSON.stringify(x));
function groups(g) { const by = {}; g.cards.forEach((c, i) => { (by[c.face] = by[c.face] || []).push(i); }); return Object.values(by); }

test('Snowy Pairs is self-contained and wired for touch, mouse, keyboard, and Xbox', () => {
  assert.match(page, /<title>Snowy Pairs<\/title>/);
  assert.match(page, /viewport-fit=cover/);
  assert.match(page, /100dvh/);
  assert.match(page, /<link rel="icon" href="data:image\/svg\+xml/);
  assert.match(page, /🏠 Tessa's Home/);
  assert.match(page, /href="\.\.\/"/);
  assert.match(page, /pointerdown/);
  assert.match(page, /touch-action:\s*none/);
  assert.match(page, /getGamepads/);
  assert.match(page, /edge\(0\)\) \{ cursorOn = true; flip\(cursor\); \}/);
  assert.match(page, /edge\(1\)\) toMenu/);
  assert.match(page, /ArrowLeft/);
  ['helpBtn', 'newBtn', 'muteBtn', 'toast', 'movesTxt', 'pairsTxt'].forEach(id => assert.match(page, new RegExp('id="' + id + '"')));
  assert.match(page, /AudioContext|webkitAudioContext/);
  assert.match(page, /snowyPairsV1/);
  assert.match(page, /window\.SPApp/);
  assert.doesNotMatch(page, /src="[^"]+\.(png|jpg|js|css|mp3)"/);
  assert.doesNotMatch(page, /setCoins/, 'gives no coins');
  ['Pip', 'Nib', 'Coco', 'Bruno', 'Mimi', 'Hop', 'Waddles', 'Maple', 'Flurry', 'Cocoa Mug', 'Mitts', 'Present', 'Willow', 'Dash', 'Prickle', 'Shelly', 'Biscuit', 'Sunny', 'Beanie', 'Twirl'].forEach(w => assert.ok(page.includes(w), w));
});

test('boards deal exactly two of each face, are seeded, and every face has art', () => {
  const S = loadSP();
  assert.equal(S.SP_FACES.length, 20);
  assert.equal(new Set(S.SP_FACES.map(f => f.id)).size, 20);
  assert.equal(new Set(S.SP_FACES.map(f => f.name)).size, 20);
  assert.deepEqual([...S.SP_LEVELS.map(l => l.pairs)], [6, 8, 12, 16, 20]);
  S.SP_FACES.forEach(f => assert.ok(page.includes("kind: '" + f.kind + "'") && (page.includes(f.kind + ': {') || page.includes("'" + f.kind + "'")), f.kind));
  for (const lv of S.SP_LEVELS) for (let seed = 1; seed <= 20; seed++) {
    const g = S.spNewGame(lv.id, seed);
    assert.equal(g.cards.length, lv.pairs * 2);
    groups(g).forEach(ix => assert.equal(ix.length, 2));
    assert.equal(groups(g).length, lv.pairs);
    assert.ok(g.cards.every(c => !c.up && !c.matched));
  }
  assert.deepEqual(J(S.spNewGame('big', 7)), J(S.spNewGame('big', 7)));
  assert.notDeepEqual(J(S.spNewGame('big', 7).cards), J(S.spNewGame('big', 8).cards));
  assert.equal(S.spNewGame('nope', 1).level, 'small');
});

test('flipping: matches stay, misses lock then flip back, invalid flips are ignored', () => {
  const S = loadSP();
  const g = S.spNewGame('small', 3), gs = groups(g);
  const [a, b] = gs[0];
  assert.equal(S.spFlip(g, a), 'first');
  assert.equal(S.spFlip(g, a), 'ignored', 'same card twice');
  assert.equal(S.spFlip(g, -1), 'ignored');
  assert.equal(S.spFlip(g, 99), 'ignored');
  assert.equal(S.spFlip(g, b), 'match');
  assert.equal(g.matched, 1); assert.equal(g.moves, 1);
  assert.equal(S.spFlip(g, a), 'ignored', 'matched card');
  const x = gs[1][0], y = gs[2][0];
  assert.equal(S.spFlip(g, x), 'first');
  assert.equal(S.spFlip(g, y), 'miss');
  assert.equal(g.lock, true);
  assert.equal(S.spFlip(g, gs[3][0]), 'ignored', 'locked while showing a miss');
  S.spResolve(g);
  assert.equal(g.lock, false);
  assert.equal(g.cards[x].up, false); assert.equal(g.cards[y].up, false);
  assert.equal(g.cards[a].up, true, 'matched cards stay up');
  assert.equal(g.moves, 2);
});

test('a board always ends, stars reward fewer tries, and every board is finishable', () => {
  const S = loadSP();
  for (const lv of S.SP_LEVELS) {
    const g = S.spNewGame(lv.id, 11);
    groups(g).forEach(([a, b]) => { S.spFlip(g, a); S.spFlip(g, b); });
    assert.equal(g.done, true);
    assert.equal(g.moves, lv.pairs);
    assert.equal(S.spFlip(g, 0), 'ignored', 'finished board ignores flips');
  }
  assert.equal(S.spStars('small', 6), 3); assert.equal(S.spStars('small', 9), 3); assert.equal(S.spStars('small', 10), 2);
  assert.equal(S.spStars('small', 15), 2); assert.equal(S.spStars('small', 16), 1); assert.equal(S.spStars('big', 40), 1);
});

test('snowyPairsV1 is optional; only the best per board is kept (no farming)', () => {
  const S = loadSP();
  assert.equal(S.SP_STORAGE_KEY, 'snowyPairsV1');
  assert.deepEqual(J(S.spParseStore(null)), J(S.spEmptyStore()));
  assert.deepEqual(J(S.spParseStore('junk')), J(S.spEmptyStore()));
  assert.deepEqual(J(S.spParseStore({ v: 3 })), J(S.spEmptyStore()));
  const bad = S.spParseStore({ v: 1, best: { small: { stars: 9, moves: -4 }, big: 'x', moon: { stars: 3 } }, last: 'mars', muted: 1, plays: 'q' });
  assert.deepEqual(J(bad.best), { small: { stars: 3, moves: 0 } });
  assert.equal(bad.last, 'small'); assert.equal(bad.muted, true); assert.equal(bad.plays, 0);
  let r = S.spRecord(S.spEmptyStore(), 'medium', 8);
  assert.equal(r.stars, 3); assert.equal(r.improved, true);
  r = S.spRecord(r.store, 'medium', 30);
  assert.equal(r.improved, false); assert.deepEqual(J(r.store.best.medium), { stars: 3, moves: 8 });
  for (let i = 0; i < 25; i++) r = S.spRecord(r.store, 'medium', 8);
  assert.equal(S.spTotalStars(r.store), 3, 'replaying one board never adds stars');
  const all = S.spEmptyStore(); S.SP_LEVELS.forEach(l => { all.best[l.id] = { stars: 3, moves: 1 }; });
  assert.equal(S.spTotalStars(all), 15);
});

test("Snowy Pairs is on Tessa's Creations with a star badge", () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'snowy-pairs');
  assert.ok(g);
  assert.equal(g.name, 'Snowy Pairs');
  assert.equal(OG.otherGameHref(g), 'snowy-pairs/');
  assert.equal(OG.tessaPairsStars({}), 0);
  const rec = { v: 1, best: { small: { stars: 3 }, big: { stars: 2 }, moon: { stars: 3 } } };
  assert.equal(OG.tessaPairsStars({ snowyPairsV1: rec }), 5);
  assert.equal(OG.tessaPairsStars({ snowyPairsV1: 'junk' }), 0);
  assert.equal(OG.tessaCountsFromStore({ snowyPairsV1: rec }).pairsStars, 5);
  assert.match(OG.tessaBadgeHtml({ id: 'snowy-pairs' }, {}), /Find the pairs!/);
  assert.match(OG.tessaBadgeHtml({ id: 'snowy-pairs' }, { pairsStars: 1 }), /1 pair star</);
  assert.match(OG.tessaBadgeHtml({ id: 'snowy-pairs' }, { pairsStars: 5 }), /5 pair stars/);
  assert.match(html, /id: 'snowy-pairs'/);
  assert.match(html, /function drawPairsThumb/);
  const calls = [];
  const ctx = new Proxy({ createLinearGradient() { return { addColorStop() {} }; }, fillRect(...a) { calls.push(a); } },
    { get(t, k) { return k in t ? t[k] : () => {}; }, set() { return true; } });
  OG.drawPairsThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({ id: 'snowy-pairs' }, ctx, 320, 200);
  assert.ok(calls.length >= 2);
});

test('card packs: deck picker uses only its buddies, falls back to all when a board needs more, and deck is an optional save key', () => {
  const S = loadSP();
  assert.deepEqual([...S.SP_DECKS.map(d => d.id)], ['mix', 'classic', 'new', 'animals']);
  assert.deepEqual([...S.SP_DECKS.map(d => S.spDeckFaces(d.id).length)], [20, 12, 8, 14]);
  const ids = d => new Set(S.spDeckFaces(d));
  for (const d of S.SP_DECKS) for (const lv of S.SP_LEVELS) for (let seed = 1; seed <= 8; seed++) {
    const g = S.spNewGame(lv.id, seed, d.id);
    assert.equal(g.cards.length, lv.pairs * 2);
    groups(g).forEach(ix => assert.equal(ix.length, 2));
    const fits = S.spDeckFaces(d.id).length >= lv.pairs;
    assert.equal(g.deck, fits ? d.id : 'mix');
    if (fits) g.cards.forEach(c => assert.ok(ids(d.id).has(c.face), d.id + ' ' + c.face));
  }
  // new pals only ever appear from the All buddies / New pals / Animal pals packs as designed
  const np = S.spNewGame('medium', 2, 'new');
  np.cards.forEach(c => assert.ok(ids('new').has(c.face)));
  assert.equal(S.spNewGame('big', 2).deck, 'mix');
  assert.deepEqual(J(S.spNewGame('big', 7)), J(S.spNewGame('big', 7, 'mix')), 'default deal unchanged for All buddies');
  assert.equal(S.spParseStore({ v: 1 }).deck, 'mix', 'old saves default to All buddies');
  assert.equal(S.spParseStore({ v: 1, deck: 'new' }).deck, 'new');
  assert.equal(S.spParseStore({ v: 1, deck: 'zzz' }).deck, 'mix');
  const r = S.spRecord({ v: 1, deck: 'animals', best: { small: { stars: 2, moves: 9 } } }, 'huge', 16);
  assert.equal(r.store.deck, 'animals', 'recording keeps the chosen pack');
  assert.equal(r.store.best.small.stars, 2); assert.equal(r.store.best.huge.stars, 3);
});
