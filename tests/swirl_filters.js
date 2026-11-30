// GB-10: Swirl Paint slideshow order + art filters.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const paint = fs.readFileSync(path.join(ROOT, 'swirl-paint/index.html'), 'utf8');

function loadFx() {
  const a = paint.indexOf('// ----- BEGIN SWIRL_FX -----');
  const b = paint.indexOf('// ----- END SWIRL_FX -----');
  assert.ok(a >= 0 && b > a, 'SWIRL_FX helpers are marked for tests');
  const ctx = { Math, Uint8ClampedArray, Set, Map };
  vm.runInNewContext(
    paint.slice(a, b + '// ----- END SWIRL_FX -----'.length)
      + '\nthis.SWIRL_FILTERS = SWIRL_FILTERS; this.swirlSortDrawings = swirlSortDrawings; this.swirlApplyFilter = swirlApplyFilter; this.swirlClamp = swirlClamp; this.swirlHslToRgb = swirlHslToRgb;',
    ctx
  );
  return ctx;
}

test('Swirl Paint stays self-contained with Back to Rublox and the new order + filter UI', () => {
  assert.match(paint, /<title>Swirl Paint<\/title>/);
  assert.equal((paint.match(/Back to Rublox/g) || []).length, 2);
  assert.match(paint, /href="\.\.\/"/);
  assert.doesNotMatch(paint, /src="[^"]+\.(png|jpg|js|css)"/);
  assert.doesNotMatch(paint, /Obby\.|GAMES|setCoins|buildGames/);
  for (const id of ['filterBtn', 'filterPop', 'fxPreview', 'fxGrid', 'fxApply', 'ssOrderBtn', 'ssOrderPop', 'ssOrderList', 'ssOrderReset', 'ssSelectAll', 'ssClearAll', 'ssPickCount', 'ssModeRow', 'ssFxBar', 'ssA', 'ssB']) {
    assert.match(paint, new RegExp('id="' + id + '"'));
  }
  assert.match(paint, /data-ssmode="newest"/);
  assert.match(paint, /data-ssmode="oldest"/);
  assert.match(paint, /data-ssmode="custom"/);
  // toolbar still scrolls on small screens so the extra Filters button cannot overlap
  assert.match(paint, /header \{ flex-wrap:nowrap; overflow-x:auto/);
  // no IP
  assert.doesNotMatch(paint, /disney|pokemon|barbie|mario|nintendo|fortnite/i);
});

test('new slideshow keys are optional and old swirlPrefs still work', () => {
  assert.match(paint, /Object\.assign\(\{ lang:'en', bright:100, spiral:5, theme:'light', paper:'plain', sound:true \}, JSON\.parse\(localStorage\.getItem\('swirlPrefs'\)/);
  // the new keys exist as optional reads, not required defaults
  assert.match(paint, /prefs\.ssMode/);
  assert.match(paint, /prefs\.ssOrder/);
  assert.match(paint, /prefs\.ssSkip/);
  assert.match(paint, /prefs\.ssFilter/);
  const defaults = paint.match(/Object\.assign\(\{([^}]+)\}, JSON\.parse\(localStorage\.getItem\('swirlPrefs'\)/);
  assert.ok(defaults);
  assert.doesNotMatch(defaults[1], /ssMode|ssOrder|ssSkip|ssFilter/);
  assert.match(paint, /New swirlPrefs keys \(ssMode, ssOrder, ssSkip, ssFilter\) are optional/);
});

test('filter and order words exist in English, Spanish, French and German', () => {
  const keys = ['filters', 'fxTip', 'fxApply', 'fxNone', 'fxRainbow', 'fxPastel', 'fxVintage', 'fxNeon', 'fxComic', 'fxSunset', 'fxOcean', 'fxBw', 'fxPixel', 'fxSparkle', 'fxInvert', 'ssOrder', 'ssOrderTip', 'ssNewest', 'ssOldest', 'ssCustom', 'ssReset', 'ssEarlier', 'ssLater', 'ssIn', 'ssOut', 'ssSelectAll', 'ssClearAll', 'ssPickCount', 'ssDrag', 'ssNone'];
  assert.match(paint, /const MORE3 = \{/);
  const more3 = paint.split('const MORE3 = {')[1].split('const prefs')[0];
  for (const lang of ['en', 'es', 'fr', 'de']) {
    const block = more3.split(lang + ': {')[1].slice(0, 2500);
    for (const k of keys) assert.match(block, new RegExp(k + ":'"), lang + ' missing ' + k);
  }
});

test('swirlSortDrawings honors newest, oldest, custom order, leftovers and skips', () => {
  const { swirlSortDrawings } = loadFx();
  const drawings = [{id:'a', when:3}, {id:'b', when:2}, {id:'c', when:1}];
  assert.deepEqual(swirlSortDrawings(drawings, {}).show.map(d => d.id), ['a', 'b', 'c']);
  assert.deepEqual(swirlSortDrawings(drawings, {ssMode:'oldest'}).show.map(d => d.id), ['c', 'b', 'a']);
  assert.deepEqual(swirlSortDrawings(drawings, {ssMode:'custom', ssOrder:['b', 'c', 'a']}).show.map(d => d.id), ['b', 'c', 'a']);
  const mixed = swirlSortDrawings(drawings, {ssMode:'custom', ssOrder:['c'], ssSkip:['a']});
  assert.deepEqual(mixed.all.map(d => d.id), ['c', 'a', 'b']);
  assert.deepEqual(mixed.show.map(d => d.id), ['c', 'b']);
  // stale ids and missing prefs do not drop real paintings
  assert.deepEqual(swirlSortDrawings(drawings, {ssMode:'custom', ssOrder:['z', 'b']}).show.map(d => d.id), ['b', 'a', 'c']);
  assert.deepEqual(swirlSortDrawings(drawings, null).show.map(d => d.id), ['a', 'b', 'c']);
  assert.deepEqual(swirlSortDrawings([], {ssMode:'custom', ssOrder:['a']}).show, []);
});

test('swirlApplyFilter is a no-op for none and changes pixels for every real filter', () => {
  const { swirlApplyFilter, SWIRL_FILTERS } = loadFx();
  assert.ok(SWIRL_FILTERS.map(f => f.id).includes('rainbow'));
  assert.equal(SWIRL_FILTERS.length, 12);
  const w = 16, h = 8;
  const src = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    src[i * 4] = 200; src[i * 4 + 1] = 40; src[i * 4 + 2] = 80; src[i * 4 + 3] = i === 0 ? 0 : 255;
  }
  const clone = () => ({ data: new Uint8ClampedArray(src), width: w, height: h });
  const none = swirlApplyFilter(clone(), 'none', w, h);
  assert.deepEqual([...none.data], [...src]);

  const bw = swirlApplyFilter(clone(), 'bw', w, h);
  assert.equal(bw.data[0], 200); // transparent pixel left alone
  assert.equal(bw.data[3], 0);
  assert.equal(bw.data[4], bw.data[5]);
  assert.equal(bw.data[5], bw.data[6]);

  const inv = swirlApplyFilter(clone(), 'invert', w, h);
  assert.equal(inv.data[4], 55);
  assert.equal(inv.data[5], 215);
  assert.equal(inv.data[6], 175);

  const gray = clone();
  for (let i = 0; i < w * h; i++) { gray.data[i * 4] = 120; gray.data[i * 4 + 1] = 120; gray.data[i * 4 + 2] = 120; gray.data[i * 4 + 3] = 255; }
  const rb = swirlApplyFilter(gray, 'rainbow', w, h);
  assert.notEqual(rb.data[0] + ',' + rb.data[1] + ',' + rb.data[2], rb.data[(w - 1) * 4] + ',' + rb.data[(w - 1) * 4 + 1] + ',' + rb.data[(w - 1) * 4 + 2]);

  const sun = swirlApplyFilter(clone(), 'sunset', w, h);
  assert.ok(sun.data[4] - sun.data[6] > src[4] - src[6], 'sunset is warmer');
  const ocean = swirlApplyFilter(clone(), 'ocean', w, h);
  assert.ok(ocean.data[6] > src[6] && ocean.data[4] < src[4], 'ocean is cooler');

  const grad = clone();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    grad.data[i] = x * 14; grad.data[i + 1] = y * 28; grad.data[i + 2] = 90; grad.data[i + 3] = 255;
  }
  const ids = SWIRL_FILTERS.map(f => f.id).filter(id => id !== 'none');
  for (const id of ids) {
    const out = swirlApplyFilter({ data: new Uint8ClampedArray(grad.data), width: w, height: h }, id, w, h, () => 0.25);
    assert.ok([...out.data].some((v, i) => v !== grad.data[i]), id + ' should change the picture');
  }
});

test('applying a filter in the editor pushes an undo step covering both layers', () => {
  assert.match(paint, /saveUndo\(\[0, 1\]\)/);
  assert.match(paint, /for \(const L of \[0, 1\]\)/);
  assert.match(paint, /swirlApplyFilter\(im, fxPick/);
  assert.match(paint, /ssDraw\(front, d\.full \|\| d\.thumb, ssFilterId\(\)/);
  assert.match(paint, /prefs\.ssMode = 'custom'/);
  assert.match(paint, /bindOrderDrag/);
});

test('slideshow only plays checked drawings and has Select all / Clear controls', () => {
  assert.match(paint, /id="ssSelectAll"/);
  assert.match(paint, /id="ssClearAll"/);
  assert.match(paint, /className = 'tool ssPick/);
  assert.match(paint, /function selectAllDrawings/);
  assert.match(paint, /function clearAllDrawings/);
  assert.match(paint, /prefs\.ssSkip = \[\]/);
  assert.match(paint, /prefs\.ssSkip = \(libCache \|\| \[\]\)\.map\(d => d\.id\)/);
  assert.match(paint, /if \(!show\.length\) \{ toast\(t\('ssNone'\)\); return; \}/);
  const { swirlSortDrawings } = loadFx();
  const drawings = [{id:'a', when:3}, {id:'b', when:2}, {id:'c', when:1}];
  assert.deepEqual(swirlSortDrawings(drawings, {ssSkip:['a','b','c']}).show.map(d => d.id), []);
  assert.deepEqual(swirlSortDrawings(drawings, {ssSkip:[]}).show.map(d => d.id), ['a','b','c']);
  assert.deepEqual(swirlSortDrawings(drawings, {ssMode:'custom', ssOrder:['c','a','b'], ssSkip:['a']}).show.map(d => d.id), ['c','b']);
});
