// GB-13: Swirl Paint symmetry / mirror brush.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const paint = fs.readFileSync(path.join(ROOT, 'swirl-paint/index.html'), 'utf8');

function loadSym() {
  const a = paint.indexOf('// ----- BEGIN SWIRL_SYM -----');
  const b = paint.indexOf('// ----- END SWIRL_SYM -----');
  assert.ok(a >= 0 && b > a, 'SWIRL_SYM helpers are marked for tests');
  const ctx = { Math };
  vm.runInNewContext(
    paint.slice(a, b + '// ----- END SWIRL_SYM -----'.length)
      + '\nthis.SWIRL_SYM_MODES=SWIRL_SYM_MODES; this.swirlSymNormalize=swirlSymNormalize; this.swirlSymMats=swirlSymMats; this.swirlSymPoint=swirlSymPoint; this.swirlSymPoints=swirlSymPoints; this.swirlSymGuides=swirlSymGuides;',
    ctx
  );
  return ctx;
}

function almost(a, b, eps) {
  assert.ok(Math.abs(a - b) <= (eps || 1e-6), a + ' !~ ' + b);
}

test('Swirl Paint stays self-contained and the symmetry picker is wired in', () => {
  assert.match(paint, /<title>Swirl Paint<\/title>/);
  assert.equal((paint.match(/Back to Rublox/g) || []).length, 2);
  assert.match(paint, /href="\.\.\/"/);
  assert.doesNotMatch(paint, /src="[^"]+\.(png|jpg|js|css|mp3|wav|ogg)"/);
  assert.match(paint, /id="mirrorPanel"/);
  assert.match(paint, /id="mirrorBtn"/);
  for (const mode of ['off', 'lr', 'ud', '4', '6', '8']) {
    assert.match(paint, new RegExp('data-sym="' + mode + '"'));
  }
  assert.match(paint, /function setMirror/);
  assert.match(paint, /prefs\.symMode/);
  assert.match(paint, /swirlSymGuides/);
  assert.match(paint, /function composite\(/);
  assert.match(paint, /g\.drawImage\(L\.cv/);
  assert.match(paint, /g\.drawImage\(paper/);
  assert.match(paint, /g\.drawImage\(lines/);
  assert.doesNotMatch(paint.split('function composite')[1].split('}')[0], /guide/);
  const panelCss = paint.match(/\.panel \{[^}]+\}/)[0];
  const headerZ = +paint.match(/header \{[^}]*z-index:(\d+)/)[1];
  const panelZ = +panelCss.match(/z-index:(\d+)/)[1];
  assert.ok(panelZ > headerZ, 'panel z-index ' + panelZ + ' should beat header ' + headerZ);
});

test('symMode is an optional swirlPrefs key and defaults stay off', () => {
  const defaults = paint.match(/Object\.assign\(\{([^}]+)\}, JSON\.parse\(localStorage\.getItem\('swirlPrefs'\)/);
  assert.ok(defaults);
  assert.doesNotMatch(defaults[1], /symMode/);
  assert.match(paint, /prefs\.symMode = mode/);
  assert.match(paint, /setMirror\(prefs\.symMode \|\| 'off'/);
});

test('symmetry words exist in English, Spanish, French and German', () => {
  const keys = ['symLR', 'symUD', 'sym4', 'sym6', 'sym8', 'mirrorAsk', 'symTip'];
  assert.match(paint, /const MORE5 = \{/);
  const more5 = paint.split('const MORE5 = {')[1].split('for (const k in MORE4)')[0];
  for (const lang of ['en', 'es', 'fr', 'de']) {
    const block = more5.split(lang + ': {')[1].slice(0, 2000);
    for (const k of keys) assert.match(block, new RegExp(k + ":'"), lang + ' missing ' + k);
  }
});

test('one undo step is taken at the start of a mirrored stroke', () => {
  const down = paint.split("cvBack.addEventListener('pointerdown'")[1].split("cvBack.addEventListener('pointermove'")[0];
  assert.match(down, /saveUndo\(\)/);
  assert.equal((down.match(/saveUndo\(/g) || []).length, 1);
  assert.match(down, /for \(const k of sides\(\)\)/);
});

test('normalize maps aliases and unknown values to known modes', () => {
  const { swirlSymNormalize, SWIRL_SYM_MODES } = loadSym();
  assert.deepEqual([...SWIRL_SYM_MODES].map(m => m.id), ['off', 'lr', 'ud', '4', '6', '8']);
  assert.equal(swirlSymNormalize(undefined), 'off');
  assert.equal(swirlSymNormalize(0), 'off');
  assert.equal(swirlSymNormalize('0'), 'off');
  assert.equal(swirlSymNormalize(2), 'lr');
  assert.equal(swirlSymNormalize('halves'), 'lr');
  assert.equal(swirlSymNormalize('ud'), 'ud');
  assert.equal(swirlSymNormalize(4), '4');
  assert.equal(swirlSymNormalize('quarters'), '4');
  assert.equal(swirlSymNormalize(6), '6');
  assert.equal(swirlSymNormalize(8), '8');
  assert.equal(swirlSymNormalize('eighths'), '8');
  assert.equal(swirlSymNormalize('nope'), 'off');
});

test('left-right, up-down and 4-way points land on the mirrored axes', () => {
  const { swirlSymPoints, swirlSymMats } = loadSym();
  const w = 400, h = 200, p = { x: 100, y: 80 };
  const lr = [...swirlSymPoints(p, w, h, 'lr')].map(q => [q.x, q.y]);
  assert.equal(swirlSymMats('lr').length, 2);
  assert.equal(lr.length, 2);
  assert.deepEqual(lr[0], [100, 80]);
  assert.deepEqual(lr[1], [300, 80]);

  const ud = [...swirlSymPoints(p, w, h, 'ud')].map(q => [q.x, q.y]);
  assert.equal(ud.length, 2);
  assert.deepEqual(ud[0], [100, 80]);
  assert.deepEqual(ud[1], [100, 120]);

  const quad = [...swirlSymPoints(p, w, h, '4')].map(q => [q.x, q.y]);
  assert.equal(quad.length, 4);
  const got = quad.map(q => q.join(',')).sort().join('|');
  assert.equal(got, '100,120|100,80|300,120|300,80');

  assert.equal(swirlSymPoints(p, w, h, 'off').length, 1);
  assert.deepEqual([...swirlSymPoints(p, w, h, 'off')].map(q => [q.x, q.y])[0], [100, 80]);
});

test('mandala 6 and kaleido 8 keep radius and even spacing around the center', () => {
  const { swirlSymPoints, swirlSymMats } = loadSym();
  const w = 400, h = 400, p = { x: 260, y: 180 }, cx = 200, cy = 200;
  const r = Math.hypot(p.x - cx, p.y - cy);

  const six = [...swirlSymPoints(p, w, h, '6')];
  assert.equal(swirlSymMats('6').length, 6);
  assert.equal(six.length, 6);
  const angs6 = six.map(q => {
    almost(Math.hypot(q.x - cx, q.y - cy), r, 1e-6);
    let a = Math.atan2(q.y - cy, q.x - cx);
    if (a < 0) a += Math.PI * 2;
    return a;
  }).sort((a, b) => a - b);
  for (let i = 1; i < 6; i++) almost(angs6[i] - angs6[i - 1], Math.PI / 3, 1e-6);

  const eight = [...swirlSymPoints(p, w, h, '8')];
  assert.equal(swirlSymMats('8').length, 8);
  assert.equal(eight.length, 8);
  const keys = new Set(eight.map(q => q.x.toFixed(4) + ',' + q.y.toFixed(4)));
  assert.equal(keys.size, 8);
  eight.forEach(q => almost(Math.hypot(q.x - cx, q.y - cy), r, 1e-6));
});

test('overlay guides match each mode and stay off when symmetry is off', () => {
  const { swirlSymGuides } = loadSym();
  const w = 400, h = 200;
  assert.equal(swirlSymGuides('off', w, h).length, 0);
  const lr = [...swirlSymGuides('lr', w, h)];
  assert.equal(lr.length, 1);
  assert.equal(lr[0].x1, 200); assert.equal(lr[0].x2, 200);
  const ud = [...swirlSymGuides('ud', w, h)];
  assert.equal(ud.length, 1);
  assert.equal(ud[0].y1, 100); assert.equal(ud[0].y2, 100);
  assert.equal(swirlSymGuides('4', w, h).length, 2);
  assert.equal(swirlSymGuides('6', w, h).length, 3);
  assert.equal(swirlSymGuides('8', w, h).length, 4);
});
