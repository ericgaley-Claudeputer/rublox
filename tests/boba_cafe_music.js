// GB-29: play saved Bossa Beat Box loops on the Boba & Bakery cafe radio.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'boba-bakery/index.html'), 'utf8');
const engine = fs.readFileSync(path.join(ROOT, 'boba-bakery/engine.js'), 'utf8');
const BB = require(path.join(ROOT, 'boba-bakery/engine.js'));

function loadRadio() {
  const a = html.indexOf('// ----- BEGIN CAFE_RADIO -----');
  const b = html.indexOf('// ----- END CAFE_RADIO -----');
  assert.ok(a >= 0 && b > a, 'CAFE_RADIO helpers are marked for tests');
  const ctx = { Math };
  vm.runInNewContext(
    html.slice(a, b + '// ----- END CAFE_RADIO -----'.length)
      + '\nthis.CAFE_TRACKS=CAFE_TRACKS; this.CAFE_PRESETS=CAFE_PRESETS; this.BOSSA_TRACKS=BOSSA_TRACKS;'
      + ' this.CAFE_MUSIC_DEFAULT=CAFE_MUSIC_DEFAULT; this.cafeBossaListSaves=cafeBossaListSaves;'
      + ' this.cafeBossaParseOne=cafeBossaParseOne; this.cafeBossaNormalizeGrid=cafeBossaNormalizeGrid;'
      + ' this.cafeResolveMusic=cafeResolveMusic; this.cafeIsBossaMusicId=cafeIsBossaMusicId;'
      + ' this.cafeLoopFor=cafeLoopFor; this.cafeBossaLabel=cafeBossaLabel;'
      + ' this.cafeReadMusicFromStore=cafeReadMusicFromStore; this.cafeWriteMusicToStore=cafeWriteMusicToStore;'
      + ' this.cafeBossaClampTempo=cafeBossaClampTempo; this.cafeBossaStepDuration=cafeBossaStepDuration;',
    ctx
  );
  return ctx;
}

function sampleSave(extra) {
  const grid = Array.from({ length: 10 }, () => Array(8).fill(0));
  grid[0][0] = 1; grid[1][2] = 1; grid[2][0] = 1; grid[7][4] = 1;
  return Object.assign({ v: 1, name: 'My Beat', bpm: 112, grid }, extra || {});
}

test('Boba & Bakery stays self-contained, engine stays verbatim, and Tessa Home is intact', () => {
  assert.ok(html.includes(engine.replace(/\n$/, '')), 'engine.js is still inlined verbatim');
  assert.match(html, /<title>Boba &amp; Bakery<\/title>/);
  assert.equal((html.match(/Tessa's Home/g) || []).length, 1);
  assert.match(html, /href="\.\.\/"/);
  assert.match(html, /id="radioBtn"/);
  assert.match(html, /id="cafeRadioTray"/);
  assert.match(html, /a\.href = '\.\.\/bossa-beat-box\/'/);
  assert.match(html, /function startCafeLoop/);
  assert.match(html, /bossaBeatBoxV1/);
  assert.doesNotMatch(html, /src="[^"]+\.(png|jpg|js|css|mp3|wav|ogg)"/);
  assert.doesNotMatch(html, /disney|pokemon|barbie|mario|nintendo|fortnite|starbucks/i);
});

test('Cafe Radio is in the top bar and does not need Music Box decor unlocked', () => {
  const header = html.split('<header>')[1].split('</header>')[0];
  assert.match(header, /id="radioBtn"/);
  assert.match(header, /id="muteBtn"/);
  assert.match(html, /toggleRadioTray/);
  assert.doesNotMatch(html, /unlocked\.indexOf\('music'\).*radioBtn|radioBtn.*unlocked/);
});

test('built-in cafe tracks plus Off are original Bossa Beat Box loops', () => {
  const { CAFE_TRACKS, CAFE_PRESETS, CAFE_MUSIC_DEFAULT, cafeLoopFor, BOSSA_TRACKS } = loadRadio();
  assert.deepEqual([...CAFE_TRACKS].map(tr => tr.id), ['off', 'cozy-cafe', 'bossa-breeze', 'starry-lullaby']);
  assert.equal(CAFE_MUSIC_DEFAULT, 'cozy-cafe');
  assert.equal([...BOSSA_TRACKS].length, 10);
  assert.deepEqual([...BOSSA_TRACKS].map(tr => tr.id), [
    'drums', 'shaker', 'guitar', 'piano', 'marimba', 'sparkle', 'kalimba', 'bass', 'steel', 'flute'
  ]);
  for (const id of ['cozy-cafe', 'bossa-breeze', 'starry-lullaby']) {
    const loop = cafeLoopFor(id, []);
    assert.equal(loop.id, id);
    assert.equal(loop.grid.length, 10);
    assert.equal(loop.grid[0].length, 8);
    assert.ok(loop.bpm >= 60 && loop.bpm <= 160);
    assert.ok(CAFE_PRESETS[id].grid.some(row => row.some(Boolean)));
  }
  const breeze = JSON.stringify(cafeLoopFor('bossa-breeze', []).grid);
  const lullaby = JSON.stringify(cafeLoopFor('starry-lullaby', []).grid);
  const cozy = JSON.stringify(cafeLoopFor('cozy-cafe', []).grid);
  assert.equal(new Set([breeze, lullaby, cozy]).size, 3);
  assert.equal(cafeLoopFor('off', []), null);
});

test('bossaBeatBoxV1 parses one loop, many loops, and a legacy 6-row grid', () => {
  const { cafeBossaListSaves, cafeBossaParseOne, cafeBossaClampTempo, cafeBossaStepDuration } = loadRadio();
  assert.equal(cafeBossaListSaves(null).length, 0);
  assert.equal(cafeBossaListSaves('not-json').length, 0);
  const one = cafeBossaListSaves(JSON.stringify(sampleSave({ name: 'Star Jam' })));
  assert.equal(one.length, 1);
  assert.equal(one[0].id, 'mybossa');
  assert.equal(one[0].name, 'Star Jam');
  assert.equal(one[0].grid.length, 10);
  const six = Array.from({ length: 6 }, (_, t) => Array.from({ length: 8 }, (_, s) => (t === 0 && s === 3 ? 1 : 0)));
  const legacy = cafeBossaParseOne({ v: 1, name: 'Old Loop', bpm: 90, grid: six });
  assert.equal(legacy.grid.length, 10);
  assert.equal(legacy.grid[0][3], 1);
  assert.ok(legacy.grid.slice(6).every(row => row.every(v => v === 0)));
  const many = cafeBossaListSaves(JSON.stringify({
    v: 1,
    beats: [sampleSave({ name: 'Sunrise' }), sampleSave({ name: 'Moonlight', bpm: 80 })]
  }));
  assert.equal(many.length, 2);
  assert.equal(many[0].id, 'mybossa:0');
  assert.equal(many[1].name, 'Moonlight');
  assert.equal(cafeBossaClampTempo(12), 60);
  assert.ok(Math.abs(cafeBossaStepDuration(120) - 0.25) < 1e-9);
});

test('cleared Bossa saves fall back to Cozy Cafe, and a live save keeps mybossa', () => {
  const { cafeResolveMusic, cafeIsBossaMusicId, cafeBossaListSaves, cafeBossaLabel, cafeLoopFor } = loadRadio();
  const saves = cafeBossaListSaves(JSON.stringify(sampleSave({ name: 'Star Jam' })));
  assert.equal(cafeResolveMusic('mybossa', saves), 'mybossa');
  assert.equal(cafeResolveMusic('mybossa', []), 'cozy-cafe');
  assert.equal(cafeResolveMusic('off', []), 'off');
  assert.equal(cafeResolveMusic('bossa-breeze', []), 'bossa-breeze');
  assert.equal(cafeResolveMusic('mystery', saves), 'cozy-cafe');
  assert.ok(cafeIsBossaMusicId('mybossa:2'));
  assert.ok(!cafeIsBossaMusicId('cozy-cafe'));
  assert.equal(cafeBossaLabel(saves[0], 'My Bossa Beat'), 'Star Jam');
  assert.equal(cafeLoopFor('mybossa', saves).bpm, 112);
  assert.equal(cafeLoopFor('mybossa', []).id, 'cozy-cafe');
});

test('music is an optional bobaBakeryV1 field and never breaks older saves', () => {
  const { cafeReadMusicFromStore, cafeWriteMusicToStore } = loadRadio();
  const old = BB.serializeStore(BB.snapshotSave(Object.assign(BB.emptyState(), { stars: 3, starsEarned: 3, ordersServed: 2, unlocked: ['lights'], muted: true })));
  assert.equal(cafeReadMusicFromStore(old), '');
  const parsed = BB.parseStore(old);
  assert.equal(parsed.stars, 3);
  assert.equal(parsed.ordersServed, 2);
  assert.deepEqual(parsed.unlocked, ['lights']);
  assert.equal(parsed.muted, true);
  const next = cafeWriteMusicToStore(old, 'mybossa');
  const data = JSON.parse(next);
  assert.equal(data.v, 1);
  assert.equal(data.music, 'mybossa');
  assert.equal(data.stars, 3);
  assert.equal(data.ordersServed, 2);
  assert.deepEqual(data.unlocked, ['lights']);
  assert.equal(data.muted, true);
  const loaded = BB.applySave(BB.emptyState(), next);
  assert.equal(loaded.stars, 3);
  assert.equal(loaded.ordersServed, 2);
  assert.deepEqual(loaded.unlocked, ['lights']);
  assert.equal(loaded.muted, true);
  assert.equal('music' in loaded, false, 'engine state stays free of the new optional key');
  assert.equal(cafeReadMusicFromStore(next), 'mybossa');
  assert.equal(cafeReadMusicFromStore('nope'), '');
  assert.equal(cafeReadMusicFromStore(null), '');
});

test('mute, Off, and the existing Y / M mute path stop cafe music', () => {
  assert.match(html, /if \(state\.muted \|\| !id \|\| id === 'off'\)/);
  assert.match(html, /function stopCafeMusic/);
  assert.match(html, /syncCafeMusic\(\)/);
  assert.match(html, /edge\(3\).*muteBtn/);
  assert.match(html, /ev\.key === 'm' \|\| ev\.key === 'M'/);
  for (const kind of ['drums', 'shaker', 'guitar', 'piano', 'marimba', 'sparkle', 'kalimba', 'bass', 'steel', 'flute']) {
    assert.match(html, new RegExp("kind === '" + kind + "'|trackId === '" + kind + "'"));
  }
});
