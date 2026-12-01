const {test, describe} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const W = require('../dev/winter/winter_logic.js');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function finishRun(steer, hops, state, now){
  const started = W.wnNewVisit(state || null, now || 1000);
  const run = started.run;
  assert.equal(W.wnSledStart(run, now || 1000).ok, true);
  let i = 0;
  while (!run.sled.done && i < 400){
    const z = run.sled.z;
    const gate = (W.WN_SLED_GATES || []).find(g => z < g.z && g.z - z < 24);
    if (steer && gate){
      const need = Math.max(-1, Math.min(1, (gate.x - run.sled.x) * 0.5));
      W.wnSledSteer(run, need, 0.08);
    }
    if (hops && i % 9 === 3) W.wnSledJump(run);
    W.wnSledTick(run, 0.08);
    i++;
  }
  assert.equal(run.sled.done, true);
  return {run, state: started.state, ticks: i};
}

describe('Snowslide Sledding Race', () => {
  test('old winter saves keep their sled stats and new medal fields default to zero', () => {
    const keep = W.wnLoad({coinsEarned: 12, sledBest: 7.5, sledRuns: 3});
    assert.equal(keep.coinsEarned, 12);
    assert.equal(keep.sledBest, 7.5);
    assert.equal(keep.sledRuns, 3);
    assert.equal(keep.sledGold, 0);
    assert.equal(keep.sledSilver, 0);
    assert.equal(keep.sledBronze, 0);
    assert.equal(keep.sledGatesBest, 0);
  });

  test('a downhill run can be steered, hopped, boosted, and cashed in once', () => {
    const r = finishRun(false, true, null, 1000);
    const fin = W.wnSledFinish(r.run, r.state);
    assert.equal(fin.ok, true);
    assert.ok(fin.coins > 0);
    assert.ok(fin.time > 0);
    assert.ok(fin.medal && fin.medal.emoji);
    assert.equal(fin.state.sledRuns, 1);
    assert.ok(fin.state.sledBest > 0);
    const again = W.wnSledFinish(r.run, fin.state);
    assert.equal(again.already, true);
    assert.equal(again.coins, 0);
    assert.equal(again.state.sledRuns, 1);
  });

  test('boost arches, slalom gates, and ramps sit on the hill course', () => {
    assert.equal(W.WN_SLED_ARCHES.length, 3);
    assert.equal(W.WN_SLED_GATES.length, 4);
    assert.ok(W.WN_SLED_RAMPS.length >= 2);
    assert.ok(W.WN_SLED_TREES.length >= 6);
    const H = W.WN_HILL;
    W.WN_SLED_ARCHES.concat(W.WN_SLED_GATES).forEach(p => {
      assert.ok(p.z > H.startZ && p.z < H.finishZ, p.id + ' is on the slope');
      assert.ok(Math.abs(p.x) <= 8, p.id + ' is in the lane');
    });
    const hits = W.wnLayoutOverlaps(0.8);
    assert.deepEqual(hits, []);
  });

  test('medal times reward clean slalom runs', () => {
    assert.equal(W.wnSledMedalFor(4.2, 4, 0).medal.id, 'gold');
    assert.equal(W.wnSledMedalFor(4.7, 3, 1).medal.id, 'gold');
    assert.equal(W.wnSledMedalFor(3.8, 0, 4).medal.id, 'silver');
    assert.equal(W.wnSledMedalFor(8.5, 0, 4).medal.id, 'bronze');
  });

  test('weaving through slalom flags can earn gold, and first medals pay a one-time bonus', () => {
    const r = finishRun(true, false, null, 2000);
    assert.ok(r.run.sled.gates.length >= 3, 'expected to hit most gates, got ' + r.run.sled.gates.length + ' in ' + r.run.sled.time + 's');
    const fin = W.wnSledFinish(r.run, r.state);
    assert.equal(fin.ok, true);
    assert.ok(fin.firstMedal);
    assert.ok(fin.medalBonus >= 5);
    assert.ok(fin.coins >= fin.medalBonus);
    assert.equal(fin.state['sled' + fin.medal.id[0].toUpperCase() + fin.medal.id.slice(1)] >= 1 || fin.state.sledGold + fin.state.sledSilver + fin.state.sledBronze >= 1, true);
  });

  test('sled cash-in shares the winter daily jar and cannot be farmed forever', () => {
    let state = W.wnLoad({freeDay: '1970-01-01', freeCoins: 0});
    let coins = 0, medals = 0;
    for (let n = 0; n < 20; n++){
      const r = finishRun(false, false, state, 1000);
      r.run.day = '1970-01-01';
      const fin = W.wnSledFinish(r.run, state);
      assert.equal(fin.ok, true);
      coins += fin.coins;
      state = fin.state;
      if (fin.medalBonus) medals += fin.medalBonus;
    }
    // one-time medal bonuses plus at most the daily jar
    assert.ok(coins <= W.WN_FREE_CAP + 12 + 8 + 5, 'farmed ' + coins);
    assert.equal(state.freeCoins, W.WN_FREE_CAP);
    const later = finishRun(false, false, state, 1000);
    later.run.day = '1970-01-01';
    const dry = W.wnSledFinish(later.run, state);
    assert.equal(dry.jar, 0);
    assert.equal(dry.medalBonus, 0);
    assert.equal(dry.coins, 0);
    assert.equal(dry.capped, true);
  });

  test('the race is wired into Pinebell and listed in the controls', () => {
    assert.match(html, /Snowslide Sledding Race/);
    assert.match(html, /WN_SLED_ARCHES/);
    assert.match(html, /wnSledMedalFor/);
    assert.match(html, /wnBuildSledCourse/);
    const src = fs.readFileSync(path.join(__dirname, '..', 'dev/winter/winter_logic.js'), 'utf8').replace(/\n$/, '');
    assert.ok(html.includes(src), 'winter_logic.js must appear verbatim in index.html');
  });
});
