const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const R = require('../dev/petspa/petspa_logic.js');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const src = fs.readFileSync(path.join(__dirname, '..', 'dev/petspa/petspa_logic.js'), 'utf8');
const draw = fs.readFileSync(path.join(__dirname, '..', 'dev/petspa/draw.js'), 'utf8');
const runtime = fs.readFileSync(path.join(__dirname, '..', 'dev/petspa/runtime.js'), 'utf8');

test('pet spa logic, draw, and runtime live in index.html', () => {
  assert.ok(html.includes(src.replace(/\n$/, '')) || html.includes(src), 'petspa_logic.js is in index.html verbatim');
  assert.ok(html.includes(draw.replace(/\n$/, '')) || html.includes(draw), 'drawPetSpa lives in index.html');
  assert.ok(html.includes(runtime.replace(/\n$/, '')) || html.includes(runtime), 'petspa runtime lives in index.html');
  assert.match(html, /id:'petspa'/);
  assert.match(html, /Pet Spa & Grooming Salon/);
  assert.match(html, /rubloxPetSpa/);
  assert.equal(R.SPA_KEY, 'rubloxPetSpa');
  assert.equal(R.SPA_PAY, 10);
  assert.equal(R.SPA_DAILY_PAID, 3);
  assert.equal(R.SPA_STATIONS.length, 4);
  assert.ok(html.includes("function setCoins") || html.includes('function setCoins('));
  assert.match(runtime, /setCoins/);
  assert.match(runtime, /SPA_PAY|spaRecord|rec\.coins/);
});

test('a full spa session pays 10 coins, max 3 paid sessions a day, then free pampering', () => {
  const day = Date.parse('2026-12-02T15:00:00-05:00');
  let st = R.spaFresh(day);
  const pal = R.spaStarter();
  function session(state, t){
    const started = R.spaStart(R.spaNewRun(), pal);
    assert.equal(started.ok, true);
    R.SPA_STATIONS.forEach(s => {
      const rec = R.spaDo(started.run, s.id);
      assert.equal(rec.ok, true);
    });
    const bow = R.spaPickBow(started.run, 'flower');
    assert.equal(bow.ok, true);
    const fin = R.spaFinish(started.run);
    assert.equal(fin.ok, true);
    assert.equal(started.run.aura, true);
    return R.spaRecord(state, started.run, t);
  }
  let total = 0;
  for (let i = 0; i < 3; i++){
    const rec = session(st, day + i * 1000);
    assert.equal(rec.ok, true);
    assert.equal(rec.coins, 10);
    assert.equal(rec.capped, false);
    total += rec.coins;
    st = rec.state;
  }
  assert.equal(total, 30);
  assert.equal(st.paidToday, 3);
  const extra = session(st, day + 4000);
  assert.equal(extra.ok, true);
  assert.equal(extra.coins, 0);
  assert.equal(extra.capped, true);
  assert.equal(extra.state.sessions, 4);
  assert.equal(extra.state.earned, 30);
  // A new day resets the paid cap.
  const tomorrow = session(extra.state, day + 24 * 60 * 60 * 1000);
  assert.equal(tomorrow.coins, 10);
  assert.equal(tomorrow.state.paidToday, 1);
});

test('spa save is optional and incomplete sessions do not pay', () => {
  const started = R.spaStart(R.spaNewRun(), R.spaStarter());
  R.spaDo(started.run, 'bath');
  R.spaDo(started.run, 'dry');
  const fin = R.spaFinish(started.run);
  assert.equal(fin.ok, false);
  const rec = R.spaRecord(R.spaFresh(), started.run, Date.now());
  assert.equal(rec.ok, false);
  assert.equal(rec.coins, 0);
  assert.equal(R.spaPickPets([]).length, 1);
  assert.equal(R.spaPickPets([])[0].n, 'Salon Pal');
});

test('finishing a session twice does not pay twice', () => {
  const day = Date.parse('2026-12-02T15:00:00-05:00');
  const started = R.spaStart(R.spaNewRun(), R.spaStarter());
  R.SPA_STATIONS.forEach(s => R.spaDo(started.run, s.id));
  assert.equal(R.spaFinish(started.run).ok, true);
  const first = R.spaRecord(R.spaFresh(day), started.run, day);
  assert.equal(first.coins, 10);
  const again = R.spaFinish(started.run);
  assert.equal(again.ok, true);
  const second = R.spaRecord(first.state, started.run, day);
  assert.equal(second.coins, 0);
  assert.equal(second.state.paidToday, 1);
  assert.equal(second.state.earned, 10);
});

test('a reused run object can start a second paid session the same day', () => {
  const day = Date.parse('2026-12-02T15:00:00-05:00');
  let st = R.spaFresh(day);
  let run = R.spaNewRun();
  for (let i = 0; i < 2; i++){
    const started = R.spaStart(run, R.spaStarter());
    R.SPA_STATIONS.forEach(s => R.spaDo(started.run, s.id));
    assert.equal(R.spaFinish(started.run).ok, true);
    const rec = R.spaRecord(st, started.run, day + i * 1000);
    assert.equal(rec.coins, 10);
    st = rec.state;
    run = started.run;
  }
  assert.equal(st.paidToday, 2);
  assert.equal(st.earned, 20);
});
