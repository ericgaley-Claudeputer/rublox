// GB-11: Swirl Paint slideshow music + transitions, stickers, and frames.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const paint = fs.readFileSync(path.join(ROOT, 'swirl-paint/index.html'), 'utf8');

function loadShow() {
  const a = paint.indexOf('// ----- BEGIN SWIRL_SHOW -----');
  const b = paint.indexOf('// ----- END SWIRL_SHOW -----');
  assert.ok(a >= 0 && b > a, 'SWIRL_SHOW helpers are marked for tests');
  const ctx = { Math };
  vm.runInNewContext(
    paint.slice(a, b + '// ----- END SWIRL_SHOW -----'.length)
      + '\nthis.SWIRL_TRACKS=SWIRL_TRACKS; this.SWIRL_TRANS=SWIRL_TRANS; this.SWIRL_STICKERS=SWIRL_STICKERS; this.SWIRL_FRAMES=SWIRL_FRAMES; this.swirlPickTransition=swirlPickTransition; this.swirlMidiHz=swirlMidiHz; this.swirlMusicPattern=swirlMusicPattern; this.swirlFrameInset=swirlFrameInset; this.drawSwirlSticker=drawSwirlSticker; this.drawSwirlFrame=drawSwirlFrame;',
    ctx
  );
  return ctx;
}

test('Swirl Paint stays self-contained and the new UI is wired in', () => {
  assert.match(paint, /<title>Swirl Paint<\/title>/);
  assert.equal((paint.match(/Back to Rublox/g) || []).length, 2);
  assert.match(paint, /href="\.\.\/"/);
  assert.doesNotMatch(paint, /src="[^"]+\.(png|jpg|js|css|mp3|wav|ogg)"/);
  for (const id of ['stickerBtn', 'stickerPop', 'stickerGrid', 'stickerSize', 'frameBtn', 'framePop', 'frPreview', 'frGrid', 'frApply', 'ssMusicBtn', 'ssMuteBtn', 'ssTransBtn', 'ssMusicTray', 'ssTransTray']) {
    assert.match(paint, new RegExp('id="' + id + '"'));
  }
  assert.match(paint, /function startSlideshowMusic/);
  assert.match(paint, /function ensureAudio/);
  assert.match(paint, /if \(AC\.state === 'suspended'\) AC\.resume\(\)/);
  assert.doesNotMatch(paint, /disney|pokemon|barbie|mario|nintendo|fortnite|tetris/i);
});

test('music, transition and mute keys are optional so old swirlPrefs still work', () => {
  const defaults = paint.match(/Object\.assign\(\{([^}]+)\}, JSON\.parse\(localStorage\.getItem\('swirlPrefs'\)/);
  assert.ok(defaults);
  assert.doesNotMatch(defaults[1], /ssMusic|ssMuted|ssTrans|ssFilter|ssMode/);
  assert.match(paint, /prefs\.ssMusic/);
  assert.match(paint, /prefs\.ssMuted/);
  assert.match(paint, /prefs\.ssTrans/);
});

test('new words exist in English, Spanish, French and German', () => {
  const keys = ['stickers', 'stkTip', 'stkStar', 'stkUnicorn', 'stkCupcake', 'frames', 'frGold', 'frPolaroid', 'frFloral', 'ssMusic', 'ssMusBossa', 'ssMusLullaby', 'ssMusArcade', 'ssMusPiano', 'ssTrSpin', 'ssTrMix', 'ssMute'];
  assert.match(paint, /const MORE4 = \{/);
  const more4 = paint.split('const MORE4 = {')[1].split('const prefs')[0];
  for (const lang of ['en', 'es', 'fr', 'de']) {
    const block = more4.split(lang + ': {')[1].slice(0, 3500);
    for (const k of keys) assert.match(block, new RegExp(k + ":'"), lang + ' missing ' + k);
  }
});

test('music tracks are original synth patterns with Off plus four songs', () => {
  const { SWIRL_TRACKS, swirlMusicPattern, swirlMidiHz } = loadShow();
  assert.deepEqual([...SWIRL_TRACKS].map(t => t.id), ['off', 'bossa', 'lullaby', 'arcade', 'piano']);
  assert.equal(swirlMusicPattern('off').parts.length, 0);
  assert.ok(Math.abs(swirlMidiHz(69) - 440) < 0.01);
  const names = ['bossa', 'lullaby', 'arcade', 'piano'].map(id => JSON.stringify(swirlMusicPattern(id).parts));
  assert.equal(new Set(names).size, 4, 'each song should be different');
  for (const id of ['bossa', 'lullaby', 'arcade', 'piano']) {
    const p = swirlMusicPattern(id);
    assert.ok(p.tempo >= 60 && p.tempo <= 180);
    assert.ok(p.parts.length >= 1);
    p.parts.forEach(part => {
      assert.ok(['sine', 'triangle', 'square', 'sawtooth'].includes(part.wave));
      part.notes.forEach(n => {
        assert.ok(n[1] >= 36 && n[1] <= 96, id + ' midi');
        assert.ok(n[0] >= 0 && n[0] < p.loop);
        assert.ok(n[2] > 0);
      });
    });
  }
});

test('transition picker includes fade, slide, zoom, spin, wipe and random mix', () => {
  const { SWIRL_TRANS, swirlPickTransition } = loadShow();
  assert.deepEqual([...SWIRL_TRANS].map(t => t.id), ['fade', 'slide', 'zoom', 'spin', 'wipe', 'mix']);
  assert.equal(swirlPickTransition('slide'), 'slide');
  assert.equal(swirlPickTransition('nope'), 'fade');
  assert.equal(swirlPickTransition(null), 'fade');
  const mixed = new Set();
  for (let i = 0; i < 10; i++) mixed.add(swirlPickTransition('mix', i / 10));
  assert.ok(mixed.has('fade') && mixed.has('wipe'));
  assert.ok(![...mixed].includes('mix'));
  assert.match(paint, /classList\.add\('show', 'ss-' \+ trans\)/);
  assert.match(paint, /@keyframes ssSpin/);
  assert.match(paint, /@keyframes ssWipe/);
});

test('original stickers and frames draw without throwing and frames report insets', () => {
  const { SWIRL_STICKERS, SWIRL_FRAMES, drawSwirlSticker, drawSwirlFrame, swirlFrameInset } = loadShow();
  assert.equal(SWIRL_STICKERS.length, 13);
  assert.ok(SWIRL_STICKERS.every(s => ['star','heart','rainbow','unicorn','crown','cat','paw','butterfly','cupcake','flower','sparkle','sun','moon'].includes(s.id)));
  assert.deepEqual([...SWIRL_FRAMES].map(f => f.id), ['none','rainbow','polka','gold','polaroid','stars','scallop','neon','floral']);
  const fake = () => {
    const c = {
      save() {}, restore() {}, beginPath() {}, closePath() {}, moveTo() {}, lineTo() {},
      bezierCurveTo() {}, quadraticCurveTo() {}, arc() {}, ellipse() {}, fill() {}, stroke() {},
      fillRect() {}, clearRect() {}, strokeRect() {}, translate() {},
      set lineWidth(v) {}, set strokeStyle(v) {}, set fillStyle(v) {}, set lineJoin(v) {}, set lineCap(v) {},
      set shadowColor(v) {}, set shadowBlur(v) {}, set globalCompositeOperation(v) {}
    };
    return c;
  };
  SWIRL_STICKERS.forEach(s => drawSwirlSticker(fake(), s.id, 48));
  SWIRL_FRAMES.forEach(s => drawSwirlFrame(fake(), s.id, 200, 140));
  assert.equal(swirlFrameInset('none', 200, 140), 0);
  assert.ok(swirlFrameInset('gold', 200, 140) > 8);
  const pol = swirlFrameInset('polaroid', 200, 140);
  assert.ok(pol.b > pol.t);
  assert.match(paint, /saveUndo\(\[0, 1\]\)/);
  assert.match(paint, /drawSwirlFrame\(layers\[1\]\.g, frPick/);
  assert.match(paint, /floating = \{ x: p\.x, y: p\.y, fs: Math\.round\(16 \+ size \* 1\.1\), ch: stamp, art: stickerArt \}/);
  assert.match(paint, /placeStamp\(T\(k, f\), k, Math\.round\(f\.fs\), f\.ch, f\.art\)/);
});
