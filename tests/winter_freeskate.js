const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const W = require('../dev/winter/winter_logic.js');
const SM = require('../dev/winter/skate_music.js');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const logic = fs.readFileSync(path.join(__dirname, '..', 'dev/winter/winter_logic.js'), 'utf8');
const music = fs.readFileSync(path.join(__dirname, '..', 'dev/winter/skate_music.js'), 'utf8');
const runtime = fs.readFileSync(path.join(__dirname, '..', 'dev/winter/runtime.js'), 'utf8');

test('Frostlane Free Skate with Music ships in Pinebell and in index.html verbatim', () => {
  assert.ok(html.includes(logic.replace(/\n$/, '')) || html.includes(logic), 'winter_logic.js verbatim');
  assert.ok(html.includes(runtime.replace(/\n$/, '')) || html.includes(runtime), 'winter runtime verbatim');
  assert.ok(html.includes(music.replace(/\n$/, '')) || html.includes(music), 'skate_music.js verbatim');
  assert.match(html, /Free Skate with Music/);
  assert.match(html, /id="wnFreeSkate"/);
  assert.match(html, /id="wnSkateTune"/);
  assert.deepEqual(SM.TRACKS.map(t => t.name), ['Winter Waltz', 'Starlight Glider', 'Cozy Bossa Snow', 'Off / Mute']);
});

test('Free Skate starts without a show timer and awards 0 coins for tricks or laps', () => {
  const fresh = W.wnNewVisit();
  const run = fresh.run, state = fresh.state;
  const start = W.wnFreeSkateStart(run, 'waltz');
  assert.equal(start.ok, true);
  assert.equal(run.skate.on, true);
  assert.equal(run.skate.free, true);
  assert.equal(run.skate.tune, 'waltz');
  const trick = W.wnSkateTrick(run, state);
  assert.equal(trick.ok, true);
  assert.equal(trick.coins, 0);
  assert.equal(trick.free, true);
  run.skate.laps = 3; run.skate.banked = 0;
  const bank = W.wnSkateBank(run, state);
  assert.equal(bank.ok, false);
  assert.equal(bank.why, 'free');
  assert.equal(bank.coins, 0);
  const stop = W.wnFreeSkateStop(run);
  assert.equal(stop.ok, true);
  assert.equal(run.skate.free, false);
});

test('cycling tracks includes Off/Mute and toggling free skate twice leaves the rink quiet', () => {
  const run = W.wnNewVisit().run;
  W.wnFreeSkateStart(run, 'waltz');
  assert.equal(W.wnSkateSetTune(run, 'glider'), 'glider');
  assert.equal(W.wnSkateSetTune(run, 'bossa'), 'bossa');
  assert.equal(W.wnSkateSetTune(run, 'off'), 'off');
  const tog = W.wnFreeSkateToggle(run, 'off');
  assert.equal(tog.on, false);
  assert.equal(run.skate.on, false);
});

test('paid loop skating still uses the winter jar, and free skate cannot farm it', () => {
  const fresh = W.wnNewVisit();
  W.wnSkateStart(fresh.run);
  const paid = W.wnSkateTrick(fresh.run, fresh.state);
  assert.ok(paid.coins > 0 || paid.capped);
  const run2 = W.wnNewVisit().run;
  W.wnFreeSkateStart(run2, 'waltz');
  // 20 tricks in free play still pay nothing
  let coins = 0;
  for (let i = 0; i < 20; i++){
    run2.skate.trickT = 0;
    const r = W.wnSkateTrick(run2, fresh.state);
    coins += r.coins || 0;
  }
  assert.equal(coins, 0);
});
