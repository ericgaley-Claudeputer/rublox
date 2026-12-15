// Surprise 6: Cozy Sweater Studio standalone creation (knit holiday sweaters + hats for critter pals; closet of up to 12).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(ROOT, 'sweater-studio/index.html'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const OG = require(path.join(ROOT, 'dev/othergames/othergames.js'));

function loadSS() {
  const a = page.indexOf('// ----- BEGIN SWEATER -----');
  const b = page.indexOf('// ----- END SWEATER -----');
  assert.ok(a >= 0 && b > a, 'SWEATER helpers are marked for tests');
  const keys = ['SS_STORAGE_KEY', 'SS_MAX', 'SS_PALS', 'SS_COLORS', 'SS_PATTERNS', 'SS_HATS', 'SS_TABS', 'ssNewDesign', 'ssClean', 'ssSame', 'ssRandom', 'ssStep',
    'ssEmptyStore', 'ssParseStore', 'ssSave', 'ssDelete', 'ssCount'];
  const ctx = { Math, Array, JSON, Number, Object, String };
  vm.runInNewContext(page.slice(a, b) + '\n' + keys.map(k => 'this.' + k + '=' + k + ';').join(''), ctx);
  return ctx;
}
const J = x => JSON.parse(JSON.stringify(x));

test('Cozy Sweater Studio is self-contained and wired for touch, mouse, keyboard, and Xbox', () => {
  assert.match(page, /<title>Cozy Sweater Studio<\/title>/);
  assert.match(page, /viewport-fit=cover/);
  assert.match(page, /100dvh/);
  assert.match(page, /<link rel="icon" href="data:image\/svg\+xml/);
  assert.match(page, /🏠 Tessa's Home/);
  assert.match(page, /href="\.\.\/"/);
  assert.match(page, /pointerdown/);
  assert.match(page, /touch-action:\s*none/);
  assert.match(page, /getGamepads/);
  assert.match(page, /edge\(0\)\) showOff/);
  assert.match(page, /edge\(2\)\) save/);
  assert.match(page, /edge\(3\)\) surprise/);
  assert.match(page, /edge\(1\)\) goBack/);
  assert.match(page, /ArrowLeft/);
  ['helpBtn', 'saveBtn', 'closetBtn', 'randBtn', 'muteBtn', 'toast'].forEach(id => assert.match(page, new RegExp('id="' + id + '"')));
  assert.match(page, /AudioContext|webkitAudioContext/);
  assert.match(page, /cozySweaterV1/);
  assert.match(page, /window\.SSApp/);
  assert.doesNotMatch(page, /src="[^"]+\.(png|jpg|js|css|mp3)"/);
  assert.doesNotMatch(page, /setCoins|rublox(Coins|Save)/, 'gives no coins and touches no other save');
  ['Pip', 'Nib', 'Coco', 'Bruno', 'Mimi', 'Hop', 'Waddles', 'Maple'].forEach(w => assert.ok(page.includes(w), w));
});

test('every option has art: pals, patterns and hats are all drawn', () => {
  const S = loadSS();
  assert.equal(S.SS_PALS.length, 12);
  assert.equal(S.SS_TABS.length, 5);
  S.SS_PALS.forEach(p => assert.match(page, new RegExp('\\b' + p.id + ': \\{ col:'), p.id));
  S.SS_PATTERNS.filter(p => p.id !== 'plain').forEach(p => assert.ok(page.includes("P === '" + p.id + "'"), p.id));
  S.SS_HATS.filter(h => h.id !== 'none').forEach(h => assert.ok(page.includes("H2 === '" + h.id + "'"), h.id));
  S.SS_COLORS.forEach(c => assert.match(c.hex, /^#[0-9a-f]{6}$/));
});

test('designs are sanitized, stepping wraps, and surprises are valid and seeded', () => {
  const S = loadSS();
  assert.deepEqual(J(S.ssClean(null)), J(S.ssNewDesign()));
  assert.deepEqual(J(S.ssClean({ pal: 'dragon', color: 'sky', hat: 5, pattern: 'stars', extra: 1 })), { pal: 'bunny', color: 'sky', accent: 'snow', pattern: 'stars', hat: 'beanie' });
  let d = S.ssNewDesign();
  for (let i = 0; i < S.SS_PALS.length; i++) d = S.ssStep(d, 'pal', 1);
  assert.equal(d.pal, 'bunny', 'stepping all the way round returns to the start');
  assert.equal(S.ssStep({ pal: 'chick' }, 'pal', -1).pal, 'lamb', 'left from the first wraps to the last');
  assert.equal(S.ssStep(S.ssNewDesign(), 'nope', 1).pal, 'kitty', 'unknown tab falls back to pals');
  assert.deepEqual(J(S.ssRandom(42)), J(S.ssRandom(42)));
  for (let seed = 1; seed < 200; seed++) {
    const r = S.ssRandom(seed);
    assert.deepEqual(J(S.ssClean(r)), J(r));
    assert.notEqual(r.color, r.accent, 'surprise never uses the same yarn twice');
  }
});

test('cozySweaterV1 is optional; closet keeps at most 12 different sweaters (nothing farmable)', () => {
  const S = loadSS();
  assert.equal(S.SS_STORAGE_KEY, 'cozySweaterV1');
  assert.equal(S.SS_MAX, 12);
  assert.deepEqual(J(S.ssParseStore(null)), J(S.ssEmptyStore()));
  assert.deepEqual(J(S.ssParseStore('{oops')), J(S.ssEmptyStore()));
  assert.deepEqual(J(S.ssParseStore({ v: 2, saved: [{}] })), J(S.ssEmptyStore()));
  const big = S.ssParseStore({ v: 1, saved: Array.from({ length: 40 }, () => ({ pal: 'fox' })).concat([null, 3]), current: { pal: 'frog' }, muted: 'yes' });
  assert.equal(big.saved.length, 12); assert.equal(big.current.pal, 'frog'); assert.equal(big.muted, true);
  let st = S.ssEmptyStore();
  let r = S.ssSave(st, { pal: 'fox' }); assert.equal(r.result, 'saved'); st = r.store;
  r = S.ssSave(st, { pal: 'fox' }); assert.equal(r.result, 'dupe'); assert.equal(S.ssCount(r.store), 1);
  for (const pal of ['chick', 'bunny', 'kitty', 'bear', 'mouse', 'frog', 'penguin']) for (const color of ['sky', 'plum']) { r = S.ssSave(st, { pal, color }); st = r.store; }
  assert.equal(S.ssCount(st), 12);
  assert.equal(r.result, 'full');
  st = S.ssDelete(st, 0); assert.equal(S.ssCount(st), 11);
  assert.equal(S.ssCount(S.ssDelete(st, 99)), 11, 'bad index is ignored');
  assert.equal(S.ssSave(st, { pal: 'fox', hat: 'antlers' }).result, 'saved');
});

test("Cozy Sweater Studio is on Tessa's Creations with a sweater badge", () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'sweater-studio');
  assert.ok(g);
  assert.equal(g.name, 'Cozy Sweater Studio');
  assert.equal(OG.otherGameHref(g), 'sweater-studio/');
  assert.equal(OG.tessaSweaterCount({}), 0);
  assert.equal(OG.tessaSweaterCount({ cozySweaterV1: { v: 1, saved: [{}, {}, {}] } }), 3);
  assert.equal(OG.tessaSweaterCount({ cozySweaterV1: { v: 1, saved: new Array(50).fill({}) } }), 12);
  assert.equal(OG.tessaSweaterCount({ cozySweaterV1: 'junk' }), 0);
  assert.equal(OG.tessaCountsFromStore({ cozySweaterV1: { v: 1, saved: [{}] } }).sweaters, 1);
  assert.match(OG.tessaBadgeHtml({ id: 'sweater-studio' }, {}), /Knit one!/);
  assert.match(OG.tessaBadgeHtml({ id: 'sweater-studio' }, { sweaters: 1 }), /1 sweater</);
  assert.match(OG.tessaBadgeHtml({ id: 'sweater-studio' }, { sweaters: 4 }), /4 sweaters/);
  assert.match(html, /id: 'sweater-studio'/);
  assert.match(html, /function drawSweaterThumb/);
  const calls = [];
  const ctx = new Proxy({ createLinearGradient() { return { addColorStop() {} }; }, fillRect(...a) { calls.push(a); } },
    { get(t, k) { return k in t ? t[k] : () => {}; }, set() { return true; } });
  OG.drawSweaterThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({ id: 'sweater-studio' }, ctx, 320, 200);
  assert.ok(calls.length >= 2);
});

test('Sweater Studio 2 adds pals, patterns, yarn and hats, and old cozySweaterV1 saves still load unchanged', () => {
  const S = loadSS();
  ['owl', 'hedgehog', 'seal', 'lamb'].forEach(id => assert.ok(S.SS_PALS.some(p => p.id === id), id));
  ['zigzag', 'diamonds', 'moons', 'flowers', 'checks'].forEach(id => assert.ok(S.SS_PATTERNS.some(p => p.id === id), id));
  ['mint', 'coral', 'midnight', 'lavender'].forEach(id => assert.ok(S.SS_COLORS.some(p => p.id === id), id));
  ['nightcap', 'flowercrown', 'tophat'].forEach(id => assert.ok(S.SS_HATS.some(p => p.id === id), id));
  // the original eight pals, eight colors, seven patterns and seven hats keep their ids and order
  assert.deepEqual(J(S.SS_PALS.slice(0, 8).map(p => p.id)), ['chick', 'bunny', 'kitty', 'bear', 'mouse', 'frog', 'penguin', 'fox']);
  assert.deepEqual(J(S.SS_COLORS.slice(0, 8).map(p => p.id)), ['berry', 'pine', 'sky', 'plum', 'peach', 'bubblegum', 'snow', 'honey']);
  assert.equal(S.SS_PATTERNS.length, 12); assert.equal(S.SS_HATS.length, 10); assert.equal(S.SS_COLORS.length, 12);
  const old = { v: 1, saved: [{ pal: 'fox', color: 'pine', accent: 'snow', pattern: 'trees', hat: 'festive' }, { pal: 'penguin', color: 'berry', accent: 'honey', pattern: 'hearts', hat: 'bow' }], current: { pal: 'frog', color: 'sky', accent: 'snow', pattern: 'dots', hat: 'scarf' }, muted: true };
  const st = S.ssParseStore(JSON.stringify(old));
  assert.deepEqual(J(st.saved), old.saved); assert.deepEqual(J(st.current), old.current); assert.equal(st.muted, true);
  const neu = { pal: 'lamb', color: 'midnight', accent: 'lavender', pattern: 'moons', hat: 'nightcap' };
  assert.deepEqual(J(S.ssClean(neu)), neu);
  const r = S.ssSave(st, neu); assert.equal(r.result, 'saved'); assert.equal(r.store.saved.length, 3);
});
