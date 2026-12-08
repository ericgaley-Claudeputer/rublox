// Surprise 4: Critter Dance Party standalone rhythm game (tap arrows to the beat, earn stars; no losing).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(ROOT, 'dance-party/index.html'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const OG = require(path.join(ROOT, 'dev/othergames/othergames.js'));

function loadDC() {
  const a = page.indexOf('// ----- BEGIN DANCE_PARTY -----');
  const b = page.indexOf('// ----- END DANCE_PARTY -----');
  assert.ok(a >= 0 && b > a, 'DANCE_PARTY helpers are marked for tests');
  const keys = ['DC_STORAGE_KEY', 'DC_LEAD_IN_BEATS', 'DC_LANES', 'DC_LEADS', 'DC_DIFFS', 'DC_SONGS', 'DC_FORM',
    'dcSong', 'dcWindows', 'dcFallTime', 'dcBarCount', 'dcChart', 'dcSongLength', 'dcNewSim', 'dcMult', 'dcPress', 'dcStep',
    'dcAccuracy', 'dcStars', 'dcResult', 'dcEmptyStore', 'dcParseStore', 'dcRecord', 'dcSongStars', 'dcTotalStars', 'dcPlanMusic'];
  const ctx = { Math, Array, JSON, Date, Set, Number, Object, String };
  vm.runInNewContext(page.slice(a, b) + '\n' + keys.map(k => 'this.' + k + '=' + k + ';').join(''), ctx);
  return ctx;
}
const J = x => JSON.parse(JSON.stringify(x));
function perfectRun(D, songId, diff, skip) {
  const sim = D.dcNewSim(songId, diff);
  let i = 0;
  for (const n of sim.notes) { i++; D.dcStep(sim, n.t); if (!skip || i % skip) D.dcPress(sim, n.lane); }
  D.dcStep(sim, D.dcSongLength(songId) + 0.1);
  return sim;
}

test('Critter Dance Party is self-contained and wired for touch, keyboard, and Xbox', () => {
  assert.match(page, /<title>Critter Dance Party<\/title>/);
  assert.match(page, /viewport-fit=cover/);
  assert.match(page, /100dvh/);
  assert.match(page, /<link rel="icon" href="data:image\/svg\+xml/);
  assert.match(page, /🏠 Tessa's Home/);
  assert.match(page, /href="\.\.\/"/);
  assert.match(page, /pointerdown/);
  assert.match(page, /touch-action:\s*none/);
  assert.match(page, /getGamepads/);
  assert.match(page, /edge\(14\)/);
  assert.match(page, /edge\(9\)/);
  assert.match(page, /edge\(1\)\) goBack/);
  assert.match(page, /ArrowLeft/);
  assert.match(page, /id="helpBtn"/);
  assert.match(page, /id="muteBtn"/);
  assert.match(page, /AudioContext|webkitAudioContext/);
  assert.match(page, /critterDanceV1/);
  assert.match(page, /window\.DCApp/);
  assert.match(page, /id="toast"/);
  assert.doesNotMatch(page, /src="[^"]+\.(png|jpg|js|css|mp3)"/);
  ['Sunny Hop', 'Moonlight Shuffle', 'Candy Disco', 'Pip', 'Nib', 'Luma', 'Coco'].forEach(w => assert.ok(page.includes(w), w));
});

test('songs and charts are well formed, original-length, and easy is simpler than fancy', () => {
  const D = loadDC();
  assert.equal(D.DC_SONGS.length, 3);
  for (const s of D.DC_SONGS) {
    ['A', 'B'].forEach(ph => {
      assert.equal(s[ph].length, 8, s.id + ' ' + ph + ' has 8 bars');
      s[ph].forEach(bar => assert.match(bar, /^[0-3.]{8}$/, s.id + ' bar ' + bar));
    });
    assert.equal(s.lanes.length, 4);
    assert.equal(s.prog.length, 8);
    const easy = D.dcChart(s.id, 'easy'), fancy = D.dcChart(s.id, 'fancy');
    assert.ok(easy.length >= 20 && easy.length < fancy.length, s.id + ' easy < fancy');
    assert.ok(fancy.length <= 130, 'not endless');
    const beat = 60 / s.bpm;
    assert.ok(easy[0].t >= D.DC_LEAD_IN_BEATS * beat - 1e-9, 'count-in first');
    for (let i = 1; i < fancy.length; i++) assert.ok(fancy[i].t >= fancy[i - 1].t);
    easy.forEach(n => assert.ok(Math.round(n.t / beat * 2) % 2 === 0, 'easy only lands on beats'));
    const len = D.dcSongLength(s.id);
    assert.ok(len > 50 && len < 95, s.id + ' song is a sensible length: ' + len);
    assert.ok(fancy[fancy.length - 1].t < len);
  }
});

test('judging windows, scoring, combo and misses', () => {
  const D = loadDC();
  const w = J(D.dcWindows('fancy')), e = J(D.dcWindows('easy'));
  assert.ok(e.ok > w.ok && e.perfect > w.perfect, 'easy is more forgiving');
  const sim = D.dcNewSim('sunny', 'fancy');
  const n0 = sim.notes[0];
  D.dcStep(sim, n0.t);
  assert.equal(D.dcPress(sim, (n0.lane + 1) % 4), null, 'wrong lane does nothing');
  assert.equal(D.dcPress(sim, n0.lane), 'perfect');
  assert.equal(D.dcPress(sim, n0.lane), null, 'a note only counts once');
  assert.equal(sim.combo, 1);
  const n1 = sim.notes[1];
  D.dcStep(sim, n1.t + 0.1);
  assert.equal(D.dcPress(sim, n1.lane), 'great');
  const n2 = sim.notes[2];
  D.dcStep(sim, n2.t + 0.18);
  assert.equal(D.dcPress(sim, n2.lane), 'ok');
  assert.equal(sim.combo, 3);
  const n3 = sim.notes[3];
  D.dcStep(sim, n3.t + 0.5);
  assert.equal(n3.state, 2, 'late note is a miss');
  assert.equal(sim.combo, 0, 'miss resets combo only');
  assert.equal(sim.counts.miss, 1);
  assert.equal(sim.maxCombo, 3);
  const early = D.dcNewSim('sunny', 'fancy');
  D.dcStep(early, early.notes[0].t - 0.5);
  assert.equal(D.dcPress(early, early.notes[0].lane), null, 'way too early is ignored (no penalty)');
  assert.equal(early.counts.miss, 0);
  assert.equal(D.dcMult(0), 1); assert.equal(D.dcMult(10), 1.25); assert.equal(D.dcMult(500), 2);
});

test('stars: perfect run earns 3, no presses still ends with 0 and no fail state', () => {
  const D = loadDC();
  for (const s of D.DC_SONGS) for (const d of ['easy', 'fancy']) {
    const sim = perfectRun(D, s.id, d);
    const r = J(D.dcResult(sim));
    assert.equal(sim.done, true);
    assert.equal(r.stars, 3);
    assert.equal(r.counts.perfect, sim.total);
    assert.equal(r.maxCombo, sim.total);
  }
  const some = J(D.dcResult(perfectRun(D, 'sunny', 'easy', 5)));
  assert.equal(some.stars, 2, '80% of notes still earns stars');
  const half = J(D.dcResult(perfectRun(D, 'sunny', 'easy', 2)));
  assert.equal(half.stars, 1);
  const idle = D.dcNewSim('moon', 'fancy');
  D.dcStep(idle, D.dcSongLength('moon') + 0.1);
  assert.equal(idle.done, true, 'song always ends by itself');
  assert.equal(D.dcResult(idle).stars, 0);
  assert.equal(D.dcStars(0.9), 3); assert.equal(D.dcStars(0.89), 2); assert.equal(D.dcStars(0.75), 2); assert.equal(D.dcStars(0.5), 1); assert.equal(D.dcStars(0.49), 0);
});

test('critterDanceV1 is optional; saves only the best per song and mode (no farming)', () => {
  const D = loadDC();
  assert.equal(D.DC_STORAGE_KEY, 'critterDanceV1');
  assert.deepEqual(J(D.dcParseStore(null)), J(D.dcEmptyStore()));
  assert.deepEqual(J(D.dcParseStore('not json')), J(D.dcEmptyStore()));
  assert.deepEqual(J(D.dcParseStore('{"v":2}')), J(D.dcEmptyStore()));
  const bad = D.dcParseStore(JSON.stringify({ v: 1, lead: 'dragon', song: 'x', diff: 'nope', best: { 'sunny:easy': { stars: 99, score: -5, combo: 'a' }, 'bogus:easy': { stars: 3 } }, plays: 'many', muted: 1 }));
  assert.equal(bad.lead, 'pip'); assert.equal(bad.song, 'sunny'); assert.equal(bad.diff, 'easy');
  assert.deepEqual(J(bad.best['sunny:easy']), { stars: 3, score: 0, combo: 0 });
  assert.equal(bad.best['bogus:easy'], undefined);
  assert.equal(bad.muted, true);
  assert.equal(bad.plays, 0);
  let store = D.dcEmptyStore();
  const hi = { songId: 'moon', diff: 'fancy', stars: 3, score: 5000, maxCombo: 40 };
  let rec = D.dcRecord(store, hi);
  assert.equal(rec.improved, true); assert.equal(rec.newStars, true);
  store = rec.store;
  rec = D.dcRecord(store, { songId: 'moon', diff: 'fancy', stars: 1, score: 100, maxCombo: 3 });
  assert.equal(rec.improved, false, 'a worse run is not a new best');
  assert.deepEqual(J(rec.store.best['moon:fancy']), { stars: 3, score: 5000, combo: 40 });
  assert.equal(rec.store.plays, 2);
  for (let i = 0; i < 20; i++) rec = D.dcRecord(rec.store, hi);
  assert.equal(D.dcTotalStars(rec.store), 3, 'replaying the same song never adds stars');
  const all = D.dcEmptyStore();
  D.DC_SONGS.forEach(s => D.DC_DIFFS.forEach(d => { all.best[s.id + ':' + d] = { stars: 3, score: 1, combo: 1 }; }));
  assert.equal(D.dcTotalStars(all), 9, 'at most 3 stars per song');
});

test('backing track plan covers every bar, starts with a count-in, and fits the song', () => {
  const D = loadDC();
  for (const s of D.DC_SONGS) {
    const ev = D.dcPlanMusic(s.id);
    const beat = 60 / s.bpm, len = D.dcSongLength(s.id);
    assert.equal(ev.filter(e => e.type === 'click').length, 4);
    assert.equal(ev.filter(e => e.type === 'kick').length >= 16, true);
    assert.equal(ev.filter(e => e.type === 'pad').length, 3 * D.dcBarCount());
    ev.forEach(e => assert.ok(e.t >= 0 && e.t <= len + 1e-9, 'event in range'));
    assert.ok(ev.filter(e => e.type === 'bass').every(e => e.midi >= 24 && e.midi <= 70));
    assert.ok(Math.abs(ev.filter(e => e.type === 'bass')[0].t - 4 * beat) < 1e-9);
  }
});

test("Critter Dance Party is on Tessa's Creations with a star badge", () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'dance-party');
  assert.ok(g);
  assert.equal(g.name, 'Critter Dance Party');
  assert.equal(OG.otherGameHref(g), 'dance-party/');
  assert.equal(OG.tessaDanceStars({}), 0);
  const rec = { v: 1, best: { 'sunny:easy': { stars: 2 }, 'sunny:fancy': { stars: 3 }, 'candy:easy': { stars: 1 }, 'moon:easy': { stars: 9 } } };
  assert.equal(OG.tessaDanceStars({ critterDanceV1: rec }), 3 + 1 + 3);
  assert.equal(OG.tessaDanceStars({ critterDanceV1: 'junk' }), 0);
  const counts = OG.tessaCountsFromStore({ critterDanceV1: rec });
  assert.equal(counts.danceStars, 7);
  assert.match(OG.tessaBadgeHtml({ id: 'dance-party' }, {}), /Dance!/);
  assert.match(OG.tessaBadgeHtml({ id: 'dance-party' }, { danceStars: 1 }), /1 dance star</);
  assert.match(OG.tessaBadgeHtml({ id: 'dance-party' }, { danceStars: 7 }), /7 dance stars/);
  assert.match(html, /id: 'dance-party'/);
  assert.match(html, /function drawDanceThumb/);
  const calls = [];
  const ctx = new Proxy({ createLinearGradient() { return { addColorStop() {} }; }, createRadialGradient() { return { addColorStop() {} }; }, fillRect(...a) { calls.push(a); }, fillText() {} },
    { get(t, k) { return k in t ? t[k] : () => {}; }, set() { return true; } });
  OG.drawDanceThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({ id: 'dance-party' }, ctx, 320, 200);
  assert.ok(calls.length >= 2);
});
