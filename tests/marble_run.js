// Surprise 3: Marble Run Maker standalone creation (build a track of ramps, mushrooms, loops and stars; drop a marble into the basket).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(ROOT, 'marble-run/index.html'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const OG = require(path.join(ROOT, 'dev/othergames/othergames.js'));

function loadMR() {
  const a = page.indexOf('// ----- BEGIN MARBLE_RUN -----');
  const b = page.indexOf('// ----- END MARBLE_RUN -----');
  assert.ok(a >= 0 && b > a, 'MARBLE_RUN helpers are marked for tests');
  const keys = ['MR_STORAGE_KEY', 'MR_COLS', 'MR_ROWS', 'MR_PIECES', 'MR_MARBLES', 'MR_THEMES', 'MR_MELODY',
    'mrNewRun', 'mrCloneRun', 'mrParseStore', 'mrSaveRun', 'mrDeleteRun', 'mrCount', 'mrPlace', 'mrFlip', 'mrStars',
    'mrNewSim', 'mrDrop', 'mrPuff'];
  const ctx = { Math, Array, JSON, Date, Set };
  vm.runInNewContext(page.slice(a, b) + '\n' + keys.map(k => 'this.' + k + '=' + k + ';').join(''), ctx);
  return ctx;
}
const J = x => JSON.parse(JSON.stringify(x));
function runRoll(M, run) {
  const sim = M.mrNewSim(run); M.mrDrop(sim);
  let n = 0;
  while (sim.phase === 'roll' && n < 3000) { M.mrStep(sim, run, 1 / 60); n++; }
  return { sim, secs: n / 60 };
}

test('Marble Run Maker is self-contained and wired for mouse, touch, keyboard, and Xbox', () => {
  assert.match(page, /<title>Marble Run Maker<\/title>/);
  assert.match(page, /viewport-fit=cover/);
  assert.match(page, /100dvh/);
  assert.match(page, /<link rel="icon" href="data:image\/svg\+xml/);
  assert.match(page, /🏠 Tessa's Home/);
  assert.match(page, /href="\.\.\/"/);
  assert.match(page, /pointerdown/);
  assert.match(page, /touch-action:\s*none/);
  assert.match(page, /getGamepads/);
  assert.match(page, /edge\(0\)/);
  assert.match(page, /edge\(1\)\) location\.href = '\.\.\//);
  assert.match(page, /edge\(2\)\) flipAtCursor/);
  assert.match(page, /edge\(7\)\) drop/);
  assert.match(page, /id="helpBtn"/);
  assert.match(page, /AudioContext|webkitAudioContext/);
  assert.match(page, /marbleRunMakerV1/);
  assert.match(page, /window\.MRApp/);
  assert.match(page, /id="toast"/);
  assert.doesNotMatch(page, /src="[^"]+\.(png|jpg|js|css|mp3)"/);
  ['Ramp', 'Mushroom', 'Loop', 'Star', 'Eraser', 'Blueberry', 'Strawberry', 'Lemon Drop', 'Minty'].forEach(w => assert.ok(page.includes(w), w));
});

test('marbleRunMakerV1 is optional; runs save, load, delete; pieces sanitized', () => {
  const M = loadMR();
  assert.equal(M.MR_STORAGE_KEY, 'marbleRunMakerV1');
  assert.equal(M.mrParseStore(undefined).runs.length, 0);
  assert.equal(M.mrParseStore('garbage').runs.length, 0);
  assert.equal(M.mrParseStore(JSON.stringify({ v: 2 })).runs.length, 0);
  const d = M.mrNewRun(); d.name = 'Ziggy'; d.marble = 'mint';
  let r = M.mrSaveRun(undefined, d);
  assert.equal(r.store.runs.length, 1);
  r = M.mrSaveRun(r.store, Object.assign({}, d, { id: r.id, name: 'Ziggy 2' }));
  assert.equal(r.store.runs.length, 1, 'saving again updates the same run');
  assert.equal(r.store.runs[0].name, 'Ziggy 2');
  const bad = M.mrCloneRun({ theme: 'nope', marble: 5, dropCol: 99, pieces: [{ c: 0, r: 0, kind: 'lava' }, { c: 50, r: 1, kind: 'ramp' }, { c: 1, r: 1, kind: 'loop' }, { c: 1, r: 1, kind: 'ramp' }] });
  assert.equal(bad.dropCol, M.MR_COLS - 1);
  assert.equal(J(bad.pieces).length, 1);
  assert.equal(bad.pieces[0].kind, 'loop');
  assert.equal(M.mrDeleteRun(r.store, r.id).runs.length, 0);
  assert.equal(M.mrCount(JSON.stringify(r.store)), 1);
});

test('building: place, replace, remove, erase and flip pieces', () => {
  const M = loadMR();
  const run = M.mrCloneRun({ pieces: [] });
  assert.equal(M.mrPlace(run, 2, 2, 'ramp'), 'placed');
  assert.equal(M.mrPlace(run, 2, 2, 'loop'), 'replaced');
  assert.equal(run.pieces.length, 1);
  assert.equal(M.mrFlip(run, 2, 2), false, 'loops do not flip');
  assert.equal(M.mrPlace(run, 2, 2, 'ramp'), 'replaced');
  assert.equal(M.mrFlip(run, 2, 2), true);
  assert.equal(run.pieces[0].flip, true);
  assert.equal(M.mrPlace(run, 2, 2, 'ramp'), 'removed', 'tapping the same piece again takes it away');
  M.mrPlace(run, 3, 3, 'star');
  assert.equal(M.mrPlace(run, 3, 3, 'erase'), 'removed');
  assert.equal(M.mrPlace(run, 3, 3, 'erase'), 'nothing');
  assert.equal(M.mrPlace(run, 9, 3, 'ramp'), 'outside');
});

test('the starter track rolls into the basket and collects both stars from the first drop spots', () => {
  const M = loadMR();
  for (const col of [0, 1, 2]) {
    const run = M.mrNewRun(); run.dropCol = col;
    const { sim, secs } = runRoll(M, run);
    assert.equal(sim.phase, 'done', 'drop col ' + col + ' reaches the basket');
    assert.equal(sim.got, 2, 'both stars');
    assert.ok(secs > 2.5 && secs < 8, 'a pleasant few-second roll: ' + secs);
  }
  assert.equal(M.mrStars(2, 2), 3);
  assert.equal(M.mrStars(1, 2), 2);
  assert.equal(M.mrStars(0, 2), 1);
  assert.equal(M.mrStars(0, 0), 1);
});

test('switchback ramps, loops and mushrooms behave; puffs are limited', () => {
  const M = loadMR();
  const P = (c, r, kind, flip) => ({ c, r, kind, flip: !!flip });
  // zig down-right then switch back down-left and into the basket
  const zig = M.mrCloneRun({ dropCol: 0, pieces: [P(0, 1, 'ramp'), P(1, 2, 'ramp'), P(2, 3, 'ramp'), P(2, 4, 'ramp', true), P(1, 5, 'ramp', true), P(1, 6, 'ramp'), P(2, 7, 'ramp')] });
  assert.equal(runRoll(M, zig).sim.phase, 'done');
  // a loop dropped into from above sends the marble out of its bottom
  const loop = M.mrCloneRun({ dropCol: 2, pieces: [P(2, 2, 'loop')] });
  const ls = M.mrNewSim(loop); M.mrDrop(ls);
  let seenLoop = false;
  for (let n = 0; n < 1200 && ls.phase === 'roll'; n++) { M.mrStep(ls, loop, 1 / 60); if (ls.events.includes('loop') || ls.events.includes('loopdone')) seenLoop = true; }
  assert.ok(seenLoop, 'marble goes around the loop');
  assert.equal(ls.phase, 'done', 'a loop over the middle drops straight into the basket');
  // mushroom boings upward but stays on the board
  const mush = M.mrCloneRun({ dropCol: 3, pieces: [P(3, 3, 'bumper')] });
  const ms = M.mrNewSim(mush); M.mrDrop(ms);
  let boing = false, minY = 999;
  for (let n = 0; n < 1200 && ms.phase === 'roll'; n++) { M.mrStep(ms, mush, 1 / 60); if (ms.events.includes('boing')) boing = true; minY = Math.min(minY, ms.y); }
  assert.ok(boing, 'mushroom boings');
  assert.ok(minY >= 0, 'marble never leaves the top of the board');
  assert.notEqual(ms.phase, 'roll', 'roll ends');
  const s = M.mrNewSim(M.mrNewRun());
  assert.equal(M.mrPuff(s), false, 'no puff before dropping');
  M.mrDrop(s);
  assert.equal(M.mrPuff(s), true); assert.equal(M.mrPuff(s), true); assert.equal(M.mrPuff(s), true);
  assert.equal(M.mrPuff(s), false, 'only 3 puffs');
});

test("Marble Run Maker is on Tessa's Creations with a runs/best badge", () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'marble-run');
  assert.ok(g);
  assert.equal(g.name, 'Marble Run Maker');
  assert.equal(OG.otherGameHref(g), 'marble-run/');
  assert.equal(OG.tessaMarbleRunCount({}), 0);
  const rec = { v: 1, runs: [{ name: 'A' }, { name: 'B' }], best: 3 };
  assert.equal(OG.tessaMarbleRunCount({ marbleRunMakerV1: rec }), 2);
  assert.equal(OG.tessaMarbleRunStars({ marbleRunMakerV1: rec }), 3);
  const counts = OG.tessaCountsFromStore({ marbleRunMakerV1: rec });
  assert.equal(counts.marbleRuns, 2); assert.equal(counts.marbleStars, 3);
  assert.equal(OG.tessaCreationTotal({ marbleRuns: 2 }), 2);
  assert.match(OG.tessaBadgeHtml({ id: 'marble-run' }, {}), /Build a run/);
  assert.match(OG.tessaBadgeHtml({ id: 'marble-run' }, { marbleRuns: 1 }), /1 run</);
  assert.match(OG.tessaBadgeHtml({ id: 'marble-run' }, { marbleStars: 2, marbleRuns: 2 }), /2 best/);
  assert.match(html, /id: 'marble-run'/);
  assert.match(html, /function drawMarbleRunThumb/);
  const calls = [];
  const ctx = {
    createLinearGradient(){ return { addColorStop(){} }; },
    createRadialGradient(){ return { addColorStop(){} }; },
    fillRect(...a){ calls.push(a); },
    beginPath(){}, moveTo(){}, lineTo(){}, quadraticCurveTo(){}, arc(){}, closePath(){}, fill(){}, stroke(){},
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set lineCap(v){}
  };
  OG.drawMarbleRunThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({ id: 'marble-run' }, ctx, 320, 200);
  assert.ok(calls.length >= 2);
});
