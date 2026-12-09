// Marble Run Maker challenges: 18 puzzles in 3 packs; every level's stored solution must reach the basket with every star.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(ROOT, 'marble-run/index.html'), 'utf8');

function loadMR() {
  const a = page.indexOf('// ----- BEGIN MARBLE_RUN -----');
  const b = page.indexOf('// ----- END MARBLE_RUN -----');
  assert.ok(a >= 0 && b > a, 'MARBLE_RUN helpers are marked for tests');
  const names = [...page.slice(a, b).matchAll(/^(?:function|const) (\w+)/gm)].map(m => m[1]);
  const ctx = { Math, Array, JSON, Date, Set };
  vm.runInNewContext(page.slice(a, b) + '\nthis.X={' + names.map(k => k + ':(typeof ' + k + '!=="undefined"?' + k + ':null)').join(',') + '};', ctx);
  return ctx.X;
}
const J = x => JSON.parse(JSON.stringify(x));
function roll(M, run) {
  const sim = M.mrNewSim(run); M.mrDrop(sim);
  let n = 0;
  while (sim.phase === 'roll' && n < 3000) { M.mrStep(sim, run, 1 / 60); n++; }
  return { phase: sim.phase, got: sim.got, total: sim.total, secs: n / 60 };
}
function withSolution(M, lv) {
  const run = M.mrLevelRun(lv);
  M.mrLevelPieces(lv.solution).forEach(p => run.pieces.push(p));
  return run;
}

test('challenge levels: 15-20 puzzles in a few themed packs, unique ids, valid pieces', () => {
  const M = loadMR();
  assert.ok(M.MR_LEVELS.length >= 15 && M.MR_LEVELS.length <= 20, 'about 15-20 levels');
  assert.ok(M.MR_PACKS.length >= 3);
  const ids = new Set();
  const packsSeen = [];
  for (const lv of M.MR_LEVELS) {
    assert.ok(!ids.has(lv.id), 'unique id ' + lv.id); ids.add(lv.id);
    assert.ok(M.MR_PACKS.some(p => p.id === lv.pack), 'known pack');
    if (packsSeen[packsSeen.length - 1] !== lv.pack) packsSeen.push(lv.pack);
    assert.ok(lv.dropCol >= 0 && lv.dropCol < 6);
    assert.ok(Object.keys(lv.give).length >= 1, lv.id + ' gives pieces');
    const cells = new Set();
    for (const a of lv.fixed.concat(lv.solution)) {
      assert.ok(a[0] >= 0 && a[0] < 6 && a[1] >= 0 && a[1] < 8, lv.id + ' piece on board');
      assert.ok(M.MR_KINDS.includes(a[2]), lv.id + ' known kind ' + a[2]);
    }
    lv.fixed.forEach(a => { const k = a[0] + ',' + a[1]; assert.ok(!cells.has(k)); cells.add(k); });
    lv.solution.forEach(a => assert.ok(!cells.has(a[0] + ',' + a[1]), lv.id + ' solution does not overlap fixed'));
    assert.ok(lv.fixed.some(a => a[2] === 'star'), lv.id + ' has stars to collect');
    // the solution only uses pieces the player is given
    const used = {};
    lv.solution.forEach(a => { used[a[2]] = (used[a[2]] || 0) + 1; });
    for (const k of Object.keys(used)) assert.ok((lv.give[k] || 0) >= used[k], lv.id + ' solution uses only given ' + k);
  }
  assert.equal(packsSeen.length, M.MR_PACKS.length, 'packs are contiguous groups');
});

test('every challenge level is solvable: its stored solution reaches the basket with every star', () => {
  const M = loadMR();
  for (const lv of M.MR_LEVELS) {
    const r = roll(M, withSolution(M, lv));
    assert.equal(r.phase, 'done', lv.id + ' solution reaches the basket (got ' + r.phase + ')');
    assert.ok(r.total > 0 && r.got === r.total, lv.id + ' solution collects every star (' + r.got + '/' + r.total + ')');
  }
});

test('challenge levels are puzzles: with only the fixed pieces the marble misses the basket', () => {
  const M = loadMR();
  for (const lv of M.MR_LEVELS) {
    const r = roll(M, M.mrLevelRun(lv));
    assert.notEqual(r.phase, 'done', lv.id + ' should not solve itself');
  }
});

test('challenge boards: fixed pieces are locked, inventory limits placement, drop spot fixed', () => {
  const M = loadMR();
  const lv = M.MR_LEVELS[0];
  const run = M.mrLevelRun(lv);
  assert.ok(run.pieces.length > 0 && run.pieces.every(p => p.locked));
  assert.equal(run.challenge, lv);
  const fx = run.pieces.find(p => p.kind === 'ramp');
  assert.equal(M.mrPlace(run, fx.c, fx.r, 'erase'), 'locked');
  assert.equal(M.mrPlace(run, fx.c, fx.r, 'fan'), 'locked');
  assert.equal(M.mrFlip(run, fx.c, fx.r), false);
  assert.equal(M.mrPlace(run, 5, 0, 'fan'), 'nogive', 'pieces not given cannot be placed');
  const sol = lv.solution[0];
  assert.equal(M.mrPlace(run, sol[0], sol[1], 'ramp'), 'placed');
  assert.equal(M.mrPlace(run, 4, 0, 'ramp'), 'nogive', 'only as many as given');
  assert.equal(J(M.mrLevelLeft(lv, run)).ramp, 0);
  assert.equal(M.mrPlace(run, sol[0], sol[1], 'ramp'), 'removed', 'taking your own piece back refunds it');
  assert.equal(J(M.mrLevelLeft(lv, run)).ramp, 1);
  // free build is unchanged: no inventory, nothing locked
  const free = M.mrNewRun();
  assert.equal(M.mrPlace(free, 5, 0, 'fan'), 'placed');
});

test('challenge progress: optional store.levels field, old saves load, unlock in order', () => {
  const M = loadMR();
  const old = M.mrParseStore(JSON.stringify({ v: 1, runs: [], best: 2, muted: true }));
  assert.deepEqual(J(old.levels), {});
  assert.equal(old.best, 2);
  assert.ok(M.mrLevelUnlocked(old, 0));
  assert.ok(!M.mrLevelUnlocked(old, 1));
  M.mrRecordLevel(old, M.MR_LEVELS[0].id, 2);
  M.mrRecordLevel(old, M.MR_LEVELS[0].id, 1); // best only
  assert.equal(M.mrLevelStarsOf(old, M.MR_LEVELS[0].id), 2);
  assert.ok(M.mrLevelUnlocked(old, 1));
  assert.ok(!M.mrLevelUnlocked(old, 2));
  const round = M.mrParseStore(JSON.stringify(old));
  assert.equal(M.mrLevelStarsOf(round, M.MR_LEVELS[0].id), 2);
  const junk = M.mrParseStore(JSON.stringify({ v: 1, runs: [], levels: { 'sunny-1': 7, 'nope': 3, 'sunny-2': 'x' } }));
  assert.deepEqual(J(junk.levels), {});
});
