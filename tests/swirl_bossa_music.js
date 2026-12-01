// GB-25: play saved Bossa Beat Box loops in the Swirl Paint slideshow music tray.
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
      + '\nthis.SWIRL_TRACKS=SWIRL_TRACKS; this.BOSSA_TRACKS=BOSSA_TRACKS; this.BOSSA_STORAGE_KEY=BOSSA_STORAGE_KEY; this.BOSSA_STEPS=BOSSA_STEPS;'
      + ' this.swirlBossaNormalizeGrid=swirlBossaNormalizeGrid; this.swirlBossaClampTempo=swirlBossaClampTempo; this.swirlBossaStepDuration=swirlBossaStepDuration;'
      + ' this.swirlBossaParseOne=swirlBossaParseOne; this.swirlBossaListSaves=swirlBossaListSaves; this.swirlIsBossaMusicId=swirlIsBossaMusicId;'
      + ' this.swirlResolveSsMusic=swirlResolveSsMusic; this.swirlBossaLabel=swirlBossaLabel; this.swirlBossaFreqsFor=swirlBossaFreqsFor;'
      + ' this.swirlMusicPattern=swirlMusicPattern;',
    ctx
  );
  return ctx;
}

function sampleSave(extra) {
  const grid = Array.from({ length: 10 }, () => Array(8).fill(0));
  grid[0][0] = 1; grid[1][2] = 1; grid[2][0] = 1; grid[7][4] = 1;
  return Object.assign({ v: 1, name: 'My Beat', bpm: 112, grid }, extra || {});
}

test('Swirl Paint stays self-contained and still has Tessa Home links', () => {
  assert.match(paint, /<title>Swirl Paint<\/title>/);
  assert.equal((paint.match(/Tessa's Home/g) || []).length, 2);
  assert.match(paint, /href="\.\.\/"/);
  assert.match(paint, /a\.href = '\.\.\/bossa-beat-box\/'/);
  assert.doesNotMatch(paint, /src="[^"]+\.(png|jpg|js|css|mp3|wav|ogg)"/);
  assert.match(paint, /function startBossaSlideshowMusic/);
  assert.match(paint, /bossaBeatBoxV1/);
  assert.match(paint, /id = 'ssMakeBossa'/);
  assert.doesNotMatch(paint, /disney|pokemon|barbie|mario|nintendo|fortnite|tetris/i);
});

test('My Bossa Beat words exist in English, Spanish, French and German', () => {
  const more4 = paint.split('const MORE4 = {')[1].split('const prefs')[0];
  for (const lang of ['en', 'es', 'fr', 'de']) {
    const block = more4.split(lang + ': {')[1].slice(0, 4000);
    assert.match(block, /ssMusMyBossa:'/, lang + ' missing ssMusMyBossa');
    assert.match(block, /ssMusMakeBossa:'/, lang + ' missing ssMusMakeBossa');
  }
});

test('ssMusic stays an optional swirlPrefs key, and mybossa is a new optional id', () => {
  const defaults = paint.match(/Object\.assign\(\{([^}]+)\}, JSON\.parse\(localStorage\.getItem\('swirlPrefs'\)/);
  assert.ok(defaults);
  assert.doesNotMatch(defaults[1], /ssMusic|ssMuted|mybossa/);
  assert.match(paint, /prefs\.ssMusic = s\.id/);
  assert.match(paint, /swirlResolveSsMusic/);
  const { SWIRL_TRACKS } = loadShow();
  assert.deepEqual([...SWIRL_TRACKS].map(tr => tr.id), ['off', 'bossa', 'lullaby', 'arcade', 'piano']);
});

test('bossaBeatBoxV1 parses one saved loop, a list of loops, and a legacy 6-row grid', () => {
  const { swirlBossaListSaves, swirlBossaParseOne, BOSSA_TRACKS, swirlBossaStepDuration, swirlBossaClampTempo } = loadShow();
  assert.equal(BOSSA_TRACKS.length, 10);
  assert.deepEqual([...BOSSA_TRACKS].map(tr => tr.id), [
    'drums', 'shaker', 'guitar', 'piano', 'marimba', 'sparkle', 'kalimba', 'bass', 'steel', 'flute'
  ]);
  assert.equal(swirlBossaListSaves(null).length, 0);
  assert.equal(swirlBossaListSaves('').length, 0);
  assert.equal(swirlBossaListSaves('not-json').length, 0);
  assert.equal(swirlBossaListSaves(JSON.stringify({ v: 1 })).length, 0);

  const one = swirlBossaListSaves(JSON.stringify(sampleSave()));
  assert.equal(one.length, 1);
  assert.equal(one[0].id, 'mybossa');
  assert.equal(one[0].bpm, 112);
  assert.equal(one[0].grid.length, 10);
  assert.equal(one[0].grid[0][0], 1);
  assert.equal(one[0].grid[9].join(''), '00000000');

  const six = Array.from({ length: 6 }, (_, t) => Array.from({ length: 8 }, (_, s) => (t === 0 && s === 3 ? 1 : 0)));
  const legacy = swirlBossaParseOne({ v: 1, name: 'Old Loop', bpm: 90, grid: six });
  assert.equal(legacy.grid.length, 10);
  assert.equal(legacy.grid[0][3], 1);
  assert.ok(legacy.grid.slice(6).every(row => row.every(v => v === 0)));

  const many = swirlBossaListSaves(JSON.stringify({
    v: 1,
    beats: [sampleSave({ name: 'Sunrise' }), sampleSave({ name: 'Moonlight', bpm: 80 })]
  }));
  assert.equal(many.length, 2);
  assert.equal(many[0].id, 'mybossa:0');
  assert.equal(many[1].id, 'mybossa:1');
  assert.equal(many[0].name, 'Sunrise');
  assert.equal(swirlBossaClampTempo(12), 60);
  assert.equal(swirlBossaClampTempo(400), 160);
  assert.ok(Math.abs(swirlBossaStepDuration(120) - 0.25) < 1e-9);
});

test('cleared Bossa saves fall back to Chill Bossa, and a live save keeps mybossa', () => {
  const { swirlResolveSsMusic, swirlIsBossaMusicId, swirlBossaListSaves, swirlBossaLabel, swirlMusicPattern } = loadShow();
  const saves = swirlBossaListSaves(JSON.stringify(sampleSave({ name: 'Star Jam' })));
  assert.equal(swirlResolveSsMusic('mybossa', saves), 'mybossa');
  assert.equal(swirlResolveSsMusic('mybossa', []), 'bossa');
  assert.equal(swirlResolveSsMusic('mybossa:0', []), 'bossa');
  assert.equal(swirlResolveSsMusic('off', []), 'off');
  assert.equal(swirlResolveSsMusic('arcade', []), 'arcade');
  assert.equal(swirlResolveSsMusic('mystery', saves), 'bossa');
  assert.ok(swirlIsBossaMusicId('mybossa'));
  assert.ok(swirlIsBossaMusicId('mybossa:2'));
  assert.ok(!swirlIsBossaMusicId('bossa'));
  assert.equal(swirlBossaLabel(saves[0], 'My Bossa Beat'), 'Star Jam');
  assert.equal(swirlMusicPattern('bossa').tempo, 108);
});

test('slideshow playback stops on mute, off, or close, and uses all ten Bossa voices', () => {
  assert.match(paint, /if \(prefs\.ssMuted \|\| !prefs\.ssMusic \|\| prefs\.ssMusic === 'off'\) return;/);
  assert.match(paint, /function ssClose\(\) \{ clearTimeout\(ss\.timer\); stopSlideshowMusic\(\)/);
  assert.match(paint, /prefs\.ssMuted = !prefs\.ssMuted/);
  for (const kind of ['drums', 'shaker', 'guitar', 'piano', 'marimba', 'sparkle', 'kalimba', 'bass', 'steel', 'flute']) {
    assert.match(paint, new RegExp("kind === '" + kind + "'|trackId === '" + kind + "'"));
  }
  assert.match(paint, /playKick/);
  assert.match(paint, /playShaker/);
  assert.match(paint, /swirlBossaFreqsFor/);
  assert.match(paint, /ssMusicState = \{ kind: 'mybossa'/);
  assert.match(paint, /musicGen\+\+/);
});
