// GB-15: Bossa Beat Box sequencer logic.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const BBB = require(path.join(ROOT, 'bossa-beat-box/engine.js'));

test('grid helpers toggle, clear, and stay in bounds', () => {
  const g = BBB.emptyGrid();
  assert.equal(g.length, BBB.TRACKS.length);
  assert.ok(g.every(row => row.length === BBB.STEPS && row.every(c => c === 0)));
  const on = BBB.toggleCell(g, 2, 3);
  assert.equal(BBB.isOn(on, 2, 3), true);
  assert.equal(BBB.isOn(g, 2, 3), false, 'toggle does not mutate the original grid');
  const off = BBB.toggleCell(on, 2, 3);
  assert.equal(BBB.isOn(off, 2, 3), false);
  const bad = BBB.toggleCell(on, -1, 99);
  assert.deepEqual(bad, on);
  assert.equal(BBB.isOn(on, 99, 0), false);
  const cleared = BBB.clearGrid();
  assert.ok(cleared.every(row => row.every(c => c === 0)));
});

test('presets are musical 10x8 loops with original names', () => {
  const names = BBB.listPresetNames();
  assert.deepEqual(names.map(n => n.id), ['bossa-breeze', 'starry-lullaby', 'arcade-hop', 'tropical-sunset', 'cozy-cafe', 'critter-party']);
  assert.ok(names.every(n => n.bpm >= BBB.TEMPO_MIN && n.bpm <= BBB.TEMPO_MAX));
  for (const n of names) {
    const p = BBB.applyPreset(n.id);
    assert.equal(p.name, n.name);
    assert.equal(p.grid.length, BBB.TRACKS.length);
    assert.ok(p.grid.every(row => row.length === BBB.STEPS));
    assert.ok(p.grid.some(row => row.some(Boolean)), n.name + ' is not silent');
    const copy = BBB.applyPreset(n.id);
    copy.grid[0][0] = copy.grid[0][0] ? 0 : 1;
    assert.notEqual(copy.grid[0][0], p.grid[0][0], 'preset grid is cloned');
  }
  assert.equal(BBB.applyPreset('nope'), null);
  const joined = names.map(n => n.name).join(' ');
  assert.match(joined, /Bossa Breeze/);
  assert.match(joined, /Starry Lullaby/);
  assert.match(joined, /Arcade Hop/);
  assert.match(joined, /Tropical Sunset/);
  assert.match(joined, /Cozy Cafe/);
  assert.match(joined, /Critter Party/);
  assert.doesNotMatch(joined, /disney|pokemon|barbie|mario|nintendo|fortnite/i);
  // new loops actually use the new instruments
  const trop = BBB.applyPreset('tropical-sunset');
  const steel = BBB.TRACKS.findIndex(tr => tr.id === 'steel');
  assert.ok(trop.grid[steel].some(Boolean));
});

test('instruments include the cozy bossa set and original critters', () => {
  const names = BBB.TRACKS.map(t => t.name).join(' ');
  assert.match(names, /Chill Bossa Guitar/);
  assert.match(names, /Cozy Piano/);
  assert.match(names, /Marimba/);
  assert.match(names, /Sparkle Synth/);
  assert.match(names, /Soft Drums/);
  assert.match(names, /Shaker/);
  assert.match(names, /Kalimba/);
  assert.match(names, /Warm Bass/);
  assert.match(names, /Steel Drum/);
  assert.match(names, /Bell Flute/);
  assert.equal(BBB.TRACKS.length, 10);
  assert.equal(BBB.CRITTERS.length, BBB.TRACKS.length);
  assert.deepEqual(BBB.CRITTERS.map(c => c.kind), ['chick', 'bunny', 'bird', 'kitty', 'frog', 'owl', 'hamster', 'bear', 'fox', 'otter']);
  assert.deepEqual(BBB.CRITTERS.slice(6).map(c => c.name), ['Mochi', 'Boba', 'Sunny', 'Zuzu']);
  assert.doesNotMatch(names + BBB.CRITTERS.map(c => c.name + c.kind).join(' '), /disney|pokemon|barbie|mario|nintendo|fortnite|pikachu|mickey/i);
});

test('tempo is clamped and step duration is eighth notes', () => {
  assert.equal(BBB.clampTempo(108), 108);
  assert.equal(BBB.clampTempo(10), BBB.TEMPO_MIN);
  assert.equal(BBB.clampTempo(400), BBB.TEMPO_MAX);
  assert.equal(BBB.clampTempo('nope'), BBB.DEFAULT_BPM);
  assert.equal(BBB.stepDuration(120), 0.25);
  assert.equal(BBB.nextStep(7), 0);
  assert.equal(BBB.nextStep(0), 1);
});

test('cursor wraps around the grid', () => {
  assert.deepEqual(BBB.moveCursor(0, 0, -1, 0), { track: BBB.TRACKS.length - 1, step: 0 });
  assert.deepEqual(BBB.moveCursor(0, 0, 0, -1), { track: 0, step: BBB.STEPS - 1 });
  assert.deepEqual(BBB.moveCursor(BBB.TRACKS.length - 1, BBB.STEPS - 1, 1, 1), { track: 0, step: 0 });
  assert.deepEqual(BBB.moveCursor(2, 3, 0, 1), { track: 2, step: 4 });
});

test('randomize uses the rng and is never silent', () => {
  let i = 0;
  const seq = [0.9, 0.1, 0.9, 0.1, 0.9, 0.1, 0.9, 0.1];
  const rng = () => seq[i++ % seq.length];
  const a = BBB.randomize(BBB.emptyGrid(), rng);
  const b = BBB.randomize(BBB.emptyGrid(), () => 0.99);
  assert.ok(a.some(row => row.some(Boolean)));
  assert.ok(b[0][0] === 1, 'forced pulse on a quiet roll');
  assert.notDeepEqual(a, b);
});

test('save/load round-trips and rejects junk', () => {
  const state = { name: 'My Beat', bpm: 96, grid: BBB.applyPreset('arcade-hop').grid };
  const raw = BBB.serialize(state);
  const back = BBB.parseSave(raw);
  assert.equal(back.v, 1);
  assert.equal(back.bpm, 96);
  assert.equal(back.name, 'My Beat');
  assert.deepEqual(back.grid, state.grid);
  assert.equal(BBB.parseSave('not-json'), null);
  assert.equal(BBB.parseSave('{}'), null);
  assert.equal(BBB.parseSave({ v: 2, grid: state.grid, bpm: 96 }), null);
  assert.equal(BBB.parseSave({ v: 1, grid: [[1]], bpm: 96 }), null);
  assert.equal(BBB.STORAGE_KEY, 'bossaBeatBoxV1');
  assert.equal(BBB.AUTO_KEY, 'bossaBeatBoxAuto');
});

test('legacy 6-row bossaBeatBoxV1 saves pad new instrument rows and still load', () => {
  const six = [
    [1, 0, 0, 1, 1, 0, 0, 1],
    [1, 0, 1, 1, 1, 0, 1, 1],
    [1, 0, 1, 0, 1, 0, 0, 1],
    [0, 0, 1, 0, 0, 1, 0, 0],
    [0, 1, 0, 0, 0, 0, 1, 0],
    [0, 0, 0, 1, 0, 0, 0, 1]
  ];
  const loaded = BBB.parseSave({ v: 1, name: 'Legacy Jam', bpm: 96, grid: six });
  assert.ok(loaded);
  assert.equal(loaded.grid.length, 10);
  assert.deepEqual(loaded.grid.slice(0, 6), six);
  assert.ok(loaded.grid.slice(6).every(row => row.length === 8 && row.every(c => c === 0)));
  assert.equal(loaded.bpm, 96);
  assert.equal(loaded.name, 'Legacy Jam');
  // normalizeGrid itself pads without throwing
  const padded = BBB.normalizeGrid(six);
  assert.equal(padded.length, 10);
  assert.deepEqual(padded.slice(0, 6), six);
});

test('pitched tracks return musical frequencies', () => {
  assert.ok(Math.abs(BBB.noteFreq(69) - 440) < 0.01);
  assert.ok(BBB.pitchesFor('guitar', 0).length >= 2);
  assert.ok(BBB.freqsFor('piano', 0)[0] > 200);
  assert.deepEqual(BBB.pitchesFor('drums', 0), []);
  const g0 = BBB.pitchesFor('guitar', 8); // wraps
  assert.deepEqual(g0, BBB.pitchesFor('guitar', 0));
  assert.ok(BBB.freqsFor('bass', 0)[0] < 100, 'warm bass is low');
  assert.ok(BBB.freqsFor('kalimba', 0)[0] > 300);
  assert.ok(BBB.freqsFor('steel', 0)[0] > 200);
  assert.ok(BBB.freqsFor('flute', 0)[0] > 400);
});
