const {test, describe} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const R = require('../dev/t297/petrunway_logic.js');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const src = fs.readFileSync(path.join(__dirname, '..', 'dev/t297/petrunway_logic.js'), 'utf8');

describe('Pet Fashion Runway rules', () => {
  test('ships in index.html with the three judges, six free looks, and the optional save key', () => {
    assert.ok(html.includes(src.replace(/\n$/, '')) || html.includes(src), 'petrunway_logic.js is in index.html verbatim');
    assert.match(html, /Pet Fashion Runway/);
    assert.match(html, /rubloxPetRunway/);
    assert.equal(R.PRW_KEY, 'rubloxPetRunway');
    assert.equal(R.PRW_DAILY_PAID, 3);
    assert.deepEqual(R.PRW_JUDGES.map(j => j.name), ['Judge Hazel', 'Judge Otto', 'Judge Juniper']);
    assert.deepEqual(R.PRW_ACCESSORIES.map(a => a.name), ['Star Crown', 'Butterfly Wings', 'Bow Tie', 'Cool Shades', 'Flower Garland', 'Sparkle Cape']);
    assert.match(html, /prwBuild\(/);
    assert.match(html, /try \{ prwBuild\(\); \} catch \(e\)\{ psg\.runway = null; \}/);
  });

  test('a starter Stage Pal can walk, pose at three spots, and earn 1-10 scorecards plus a ribbon', () => {
    const run = R.prwNewRun();
    const start = R.prwStart(run, null);
    assert.equal(start.ok, true);
    assert.equal(run.petName, 'Stage Pal');
    ['crown','wings','bowtie','shades','garland','cape'].forEach(id => {
      const r = R.prwToggleWear(run, id);
      assert.equal(r.ok, true);
      assert.equal(r.on, true);
    });
    assert.equal(R.prwBeginWalk(run).ok, true);
    R.PRW_SPOTS.forEach(s => {
      const r = R.prwPose(run, s.id);
      assert.equal(r.ok, true, s.id);
    });
    const judged = R.prwJudge(run);
    assert.equal(judged.ok, true);
    assert.ok(judged.score >= 1 && judged.score <= 10);
    judged.judges.forEach(j => {
      assert.ok(j.score >= 1 && j.score <= 10);
      assert.match(j.line, /Hazel|Otto|Juniper/);
    });
    assert.ok(judged.ribbon && judged.ribbon.name);
  });

  test('only the first three paid walks each day award coins, and later walks are capped at 0', () => {
    let state = R.prwFresh();
    const now = Date.parse('2026-11-30T12:00:00');
    const walk = () => {
      const run = R.prwNewRun();
      R.prwStart(run, R.prwStarter());
      ['crown','cape','wings'].forEach(id => R.prwToggleWear(run, id));
      R.prwBeginWalk(run);
      R.PRW_SPOTS.forEach(s => R.prwPose(run, s.id));
      const judged = R.prwJudge(run);
      return R.prwRecord(state, run, judged, now);
    };
    const a = walk(); state = a.state;
    const b = walk(); state = b.state;
    const c = walk(); state = c.state;
    const d = walk();
    assert.ok(a.coins > 0 && b.coins > 0 && c.coins > 0);
    assert.equal(a.coins, 4 + Math.round(a.score));
    assert.equal(d.coins, 0);
    assert.equal(d.capped, true);
    assert.equal(d.state.paidToday, 3);
    assert.equal(d.state.shows, 4);
    assert.ok(d.state.best >= a.score);
    // a second record on an already-paid run pays nothing
    const again = R.prwRecord(d.state, {on:false, paid:true, done:true}, {ok:true, score:10, ribbon:R.PRW_RIBBON[0]}, now);
    assert.equal(again.ok, false);
    assert.equal(again.coins, 0);
  });

  test('looks stay free: toggling accessories never returns coins', () => {
    const run = R.prwNewRun();
    R.prwStart(run, R.prwStarter());
    const r = R.prwToggleWear(run, 'crown');
    assert.equal(r.ok, true);
    assert.equal(r.on, true);
    assert.equal(r.coins, undefined);
  });
});
