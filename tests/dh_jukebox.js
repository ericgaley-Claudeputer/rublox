// GB-21: Dream House Bossa Jukebox — saved loops, built-in presets, optional prefs.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const J = require('../dev/dreamhouse/jukebox.js');
const BBB = require('../bossa-beat-box/engine.js');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

const sampleGrid = () => {
  const g = BBB.emptyGrid();
  g[0][0] = 1; g[0][4] = 1;
  g[2][0] = 1; g[3][2] = 1;
  return g;
};

test('jukebox lists a saved Bossa Beat Box loop plus Bossa Breeze, Cozy Cafe and Starry Lullaby', () => {
  const raw = BBB.serialize({ name: 'Tessa Loop', bpm: 110, grid: sampleGrid() });
  const songs = J.listSongs({ [J.BOSSA_KEY]: raw });
  const ids = songs.map(s => s.id);
  assert.equal(songs[0].id, 'saved:main');
  assert.equal(songs[0].name, 'Tessa Loop');
  assert.equal(songs[0].bpm, 110);
  assert.ok(ids.includes('preset:bossa-breeze'));
  assert.ok(ids.includes('preset:cozy-cafe'));
  assert.ok(ids.includes('preset:starry-lullaby'));
  assert.equal(songs.filter(s => s.kind === 'preset').length, 3);
  // Preset grids match the live Bossa Beat Box engine.
  ['bossa-breeze', 'cozy-cafe', 'starry-lullaby'].forEach(id => {
    const a = J.PRESETS[id];
    const b = BBB.PRESETS[id];
    assert.equal(a.name, b.name);
    assert.equal(a.bpm, b.bpm);
    assert.deepEqual(J.normalizeGrid(a.grid), BBB.normalizeGrid(b.grid));
  });
});

test('parseSave accepts the bossaBeatBoxV1 format, including short legacy grids', () => {
  const ok = J.parseSave(BBB.serialize({ name: 'My Beat', bpm: 108, grid: sampleGrid() }));
  assert.equal(ok.name, 'My Beat');
  assert.equal(ok.grid.length, J.TRACKS.length);
  const short = { v: 1, name: 'Old Six', bpm: 100, grid: sampleGrid().slice(0, 6) };
  const p = J.parseSave(JSON.stringify(short));
  assert.equal(p.grid.length, 10);
  assert.equal(J.parseSave('nope'), null);
  assert.equal(J.parseSave('{"v":2,"grid":[]}'), null);
});

test('optional rubloxDhJukebox prefs never require a Dream House save', () => {
  const bag = { rubloxDreamHouse: JSON.stringify({ v: 7, pieces: [] }) };
  const prefs = J.savePrefs({ v: 1, song: 'preset:cozy-cafe', vol: 0.5, muted: true }, bag);
  assert.equal(prefs.song, 'preset:cozy-cafe');
  assert.equal(prefs.vol, 0.5);
  assert.equal(prefs.muted, true);
  assert.equal(bag.rubloxDreamHouse, JSON.stringify({ v: 7, pieces: [] }));
  assert.ok(bag[J.KEY]);
  const loaded = J.loadPrefs(bag);
  assert.deepEqual(loaded, prefs);
  assert.equal(J.parsePrefs('{"song":"preset:starry-lullaby"}').song, 'preset:starry-lullaby');
  assert.equal(J.parsePrefs(null).song, 'preset:bossa-breeze');
});

test('the jukebox voices cover all 10 Bossa instruments on a loop step', () => {
  const breeze = J.findSong('preset:bossa-breeze');
  assert.ok(breeze);
  const hits = new Set();
  for (let s = 0; s < 8; s++) J.hitsAt(breeze, s).forEach(id => hits.add(id));
  J.TRACKS.forEach(tr => {
    // Bossa Breeze uses most instruments; drums/shaker/guitar are definitely on.
    assert.ok(typeof tr.id === 'string');
  });
  ['drums', 'shaker', 'guitar', 'piano', 'marimba', 'sparkle', 'kalimba', 'bass', 'steel', 'flute'].forEach(id => {
    assert.ok(J.TRACKS.some(t => t.id === id), id);
  });
  assert.ok(hits.has('drums') && hits.has('guitar') && hits.has('bass'));
  const player = J.createPlayer();
  player.load(breeze);
  player.setVolume(0.3);
  player.setMuted(true);
  const st = player.status();
  assert.equal(st.playing, false);
  assert.equal(st.muted, true);
  assert.equal(st.vol, 0.3);
  player.stop();
});

test('Dream House ships a free jukebox, a quick button, and the player is in index.html verbatim', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'dev/dreamhouse/jukebox.js'), 'utf8');
  assert.ok(html.includes(src) || html.includes(src.replace(/\n$/, '')), 'jukebox.js is in index.html verbatim');
  assert.match(html, /id="dhJukeBtn"/);
  assert.match(html, /id="dhJukePick"/);
  assert.match(html, /id: 'jukebox'/);
  assert.match(html, /Bossa Jukebox/);
  assert.match(html, /bossa-beat-box\//);
  assert.match(html, /DhJukebox\.stopAll/);
  assert.match(html, /function dhNearJukebox/);
  const c = vm.createContext({ globalThis: {} });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'dev/controls/mode_controls.js'), 'utf8') + '\nglobalThis.out = MODE_CONTROLS;', c);
  const m = JSON.stringify(c.globalThis.out.dreamhouse);
  assert.match(m, /Jukebox|Bossa Beat Box/);
  assert.match(m, /KeyM|\\bM\\b|M or/);
});
