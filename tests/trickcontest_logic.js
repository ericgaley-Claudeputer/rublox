const {test, describe} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const T = require('../dev/t297/trickcontest_logic.js');
const R = require('../dev/reset/reset_logic.js');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function runShow(seed, when){
  const run = T.ptcNewRun();
  T.ptcStart(run, T.ptcStarter(), seed == null ? 11 : seed);
  while (!run.done){
    // wait until the middle of the window, then hit the prompted trick
    run.beat = T.PTC_BEAT * 0.5;
    const p = T.ptcPrompt(run);
    const hit = T.ptcHit(run, p.trick.id);
    assert.equal(hit.ok, true);
  }
  const judged = T.ptcJudge(run);
  const rec = T.ptcRecord({}, run, judged, when || Date.UTC(2026, 10, 30, 18));
  return {run, judged, rec};
}

describe('Pet Trick Contest rules', () => {
  test('uses a new optional save key and keeps older pet-show saves untouched', () => {
    assert.equal(T.PTC_KEY, 'rubloxPetTrick');
    const keep = T.ptcLoad({shows: 2, best: 8.5, earned: 20});
    assert.equal(keep.shows, 2);
    assert.equal(keep.best, 8.5);
    assert.equal(keep.earned, 20);
    assert.equal(keep.paidToday, 0);
    assert.equal(T.ptcLoad(null).shows, 0);
    const g = R.resetGame('petshow');
    assert.ok(g.keys.includes('rubloxPetShow'));
    assert.ok(g.keys.includes('rubloxFarmShow'));
    assert.ok(g.keys.includes('rubloxPetTrick'));
  });

  test('the six contest tricks have poses, and Stage Pal fills in when you have no pet', () => {
    assert.deepEqual(T.PTC_TRICKS.map(t => t.id), ['spin', 'backflip', 'highjump', 'bow', 'sparkle', 'zoomies']);
    assert.equal(T.ptcPickPets([]).length, 1);
    assert.equal(T.ptcPickPets([])[0].n, 'Stage Pal');
    assert.ok(T.ptcPose('spin', 1.1, 1.1).yaw > 6);
    assert.ok(T.ptcPose('backflip', 0.55, 1.1).hop > 0.5);
    assert.ok(T.ptcPose('highjump', 0.55, 1.1).hop > 0.7);
    assert.ok(T.ptcPose('bow', 0.55, 1.1).pitch > 0.4);
    assert.equal(T.ptcPose('sparkle', 0.2, 1.1).act, 5);
    assert.ok(T.ptcPose('zoomies', 0.5, 1.1).yaw > 1);
  });

  test('Hazel, Otto and Juniper score a rhythm combo and award a ribbon', () => {
    const {judged, rec} = runShow(11);
    assert.equal(judged.ok, true);
    assert.equal(judged.judges.length, 3);
    assert.deepEqual(judged.judges.map(j => j.id), ['hazel', 'otto', 'juniper']);
    judged.judges.forEach(j => {
      assert.ok(j.score >= 1 && j.score <= 10);
      assert.ok(j.line && j.line.length > 8);
      assert.doesNotMatch(j.line, /hurt|blood|kill/i);
    });
    assert.ok(judged.score >= 9);
    assert.equal(judged.ribbon.id, 'gold');
    assert.equal(rec.ok, true);
    assert.ok(rec.coins > 0);
    assert.equal(rec.state.shows, 1);
    assert.equal(rec.state.best, judged.score);
  });

  test('a missed beat breaks the combo, and a second cash-in on the same run pays nothing', () => {
    const run = T.ptcNewRun();
    T.ptcStart(run, T.ptcStarter(), 3);
    run.beat = T.PTC_BEAT * 0.5;
    T.ptcHit(run, 'spin');
    assert.equal(run.combo, 1);
    for (let t = 0; t < T.PTC_BEAT + 0.2; t += 0.1) T.ptcTick(run, 0.1); // miss the next window
    assert.equal(run.combo, 0);
    assert.equal(run.hits[1].tag, 'miss');
    while (!run.done){
      run.beat = T.PTC_BEAT * 0.5;
      T.ptcHit(run, T.ptcPrompt(run).trick.id);
    }
    const judged = T.ptcJudge(run);
    const rec = T.ptcRecord({}, run, judged, Date.UTC(2026, 10, 30, 18));
    assert.equal(rec.ok, true);
    const again = T.ptcRecord(rec.state, run, judged, Date.UTC(2026, 10, 30, 18));
    assert.equal(again.ok, false);
    assert.equal(again.coins, 0);
  });

  test('only the first three paid contests each day award coins', () => {
    let state = {};
    const when = Date.UTC(2026, 10, 30, 18);
    const pays = [];
    for (let i = 0; i < 5; i++){
      const run = T.ptcNewRun();
      T.ptcStart(run, T.ptcStarter(), 20 + i);
      while (!run.done){ run.beat = T.PTC_BEAT * 0.5; T.ptcHit(run, T.ptcPrompt(run).trick.id); }
      const rec = T.ptcRecord(state, run, T.ptcJudge(run), when);
      pays.push(rec.coins);
      state = rec.state;
    }
    assert.ok(pays.slice(0, 3).every(c => c > 0));
    assert.deepEqual(pays.slice(3), [0, 0]);
    assert.equal(state.paidToday, T.PTC_DAILY_PAID);
    // a new day refills the cap
    const run = T.ptcNewRun();
    T.ptcStart(run, T.ptcStarter(), 99);
    while (!run.done){ run.beat = T.PTC_BEAT * 0.5; T.ptcHit(run, T.ptcPrompt(run).trick.id); }
    const nxt = T.ptcRecord(state, run, T.ptcJudge(run), Date.UTC(2026, 11, 1, 18));
    assert.ok(nxt.coins > 0);
    assert.equal(nxt.state.paidToday, 1);
  });

  test('the contest is wired into the Pet Talent Show page', () => {
    const src = fs.readFileSync(path.join(__dirname, '..', 'dev/t297/trickcontest_logic.js'), 'utf8').trim();
    assert.ok(html.includes(src), 'trickcontest_logic.js must appear in index.html');
    assert.match(html, /Trick Contest/);
    assert.match(html, /TrickContestRules/);
    assert.match(html, /ptcBuild\(/);
    assert.match(html, /function ptcAct\(/);
    const rt = fs.readFileSync(path.join(__dirname, '..', 'dev/t297/runtime.js'), 'utf8');
    assert.match(rt, /try \{ ptcBuild\(\); \} catch \(e\)\{ psg\.trick = null; \}/);
    assert.match(rt, /if \(ptcAct\(\)\) return true;/);
  });
});
