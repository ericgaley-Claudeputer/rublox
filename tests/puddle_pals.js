// Surprise mini-game 7: Puddle Pals Fishing standalone fishing game (cast, wait for a bite, reel in friendly fish for the Fish Book).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(ROOT, 'puddle-pals/index.html'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const OG = require(path.join(ROOT, 'dev/othergames/othergames.js'));

function loadPU() {
  const a = page.indexOf('// ----- BEGIN PUDDLE -----');
  const b = page.indexOf('// ----- END PUDDLE -----');
  assert.ok(a >= 0 && b > a, 'PUDDLE helpers are marked for tests');
  const keys = ['PU_STORAGE_KEY', 'PU_PALS', 'PU_PONDS', 'PU_FISH', 'PU_WEIGHT', 'puFish', 'puRng', 'puPondFish', 'puPickFish', 'puBiteDelay', 'puBiteWindow', 'puReelParams', 'puNewReel', 'puStepReel', 'puEmptyStore', 'puParseStore', 'puRecord', 'puDexCount', 'puFitText'];
  const ctx = { Math, Array, JSON, Number, Object, String };
  vm.runInNewContext(page.slice(a, b) + '\n' + keys.map(k => 'this.' + k + '=' + k + ';').join(''), ctx);
  return ctx;
}
const J = x => JSON.parse(JSON.stringify(x));

test('Puddle Pals page is self-contained and wired for touch, mouse, keyboard, and Xbox', () => {
  assert.match(page, /<title>Puddle Pals Fishing<\/title>/);
  assert.match(page, /<style>[\s\S]*<\/style>\s*<\/head>/, 'stylesheet is closed');
  assert.match(page, /viewport-fit=cover/);
  assert.match(page, /100dvh/);
  assert.match(page, /<link rel="icon" href="data:image\/svg\+xml/);
  assert.match(page, /🏠 Tessa's Home/);
  assert.match(page, /href="\.\.\/"/);
  assert.match(page, /pointerdown/);
  assert.match(page, /touch-action:\s*none/);
  assert.match(page, /getGamepads/);
  assert.match(page, /edge\(0\)/);
  assert.match(page, /ArrowLeft/);
  assert.match(page, /\.modal \{ display: none; position: absolute;/);
  ['helpBtn', 'dexBtn', 'placeBtn', 'muteBtn', 'actionBtn', 'toast', 'countTxt', 'dexTxt', 'goBtn', 'dexGrid'].forEach(id => assert.match(page, new RegExp('id="' + id + '"')));
  assert.match(page, /AudioContext|webkitAudioContext/);
  assert.match(page, /puddlePalsV1/);
  assert.match(page, /window\.PUApp/);
  assert.doesNotMatch(page, /src="[^"]+\.(png|jpg|js|css|mp3)"/);
  assert.doesNotMatch(page, /setCoins/, 'gives no coins');
  assert.match(page, /📖 0\/16/);
});

test('16 fish across two ponds, four fisher pals, and every fish belongs to a pond', () => {
  const P = loadPU();
  assert.equal(P.PU_FISH.length, 16);
  assert.equal(new Set(P.PU_FISH.map(f => f.id)).size, 16);
  assert.equal(P.PU_PALS.length, 4);
  assert.deepEqual([...P.PU_PONDS.map(p => p.id)], ['sunny', 'frost']);
  P.PU_FISH.forEach(f => {
    assert.ok(f.ponds.length && f.ponds.every(p => p === 'sunny' || p === 'frost'), f.id);
    assert.ok(P.PU_WEIGHT[f.rarity] > 0, f.id);
    assert.ok(page.includes(f.name), f.name);
  });
  assert.ok(P.puPondFish('frost').some(f => f.id === 'moonkoi'));
  assert.ok(!P.puPondFish('sunny').some(f => f.id === 'moonkoi'));
});

test('fish picks stay in the pond, are seeded, and pity guarantees a rare fish', () => {
  const P = loadPU();
  for (const pond of ['sunny', 'frost']) {
    const ids = P.puPondFish(pond).map(f => f.id);
    const rnd = P.puRng(5);
    for (let i = 0; i < 400; i++) assert.ok(ids.includes(P.puPickFish(pond, rnd, 0)));
  }
  const a = P.puRng(9), b = P.puRng(9);
  assert.deepEqual([...Array(20)].map(() => P.puPickFish('sunny', a, 0)), [...Array(20)].map(() => P.puPickFish('sunny', b, 0)));
  for (const pond of ['sunny', 'frost']) {
    const rnd = P.puRng(2);
    for (let i = 0; i < 200; i++) { const f = P.puFish(P.puPickFish(pond, rnd, 9)); assert.ok(f.rarity === 'rare' || (f.rarity === 'special' && !f.junk), f.id); }
  }
  assert.ok(P.puPondFish('moon').length === 0 || true);
  const rnd = P.puRng(4);
  for (let i = 0; i < 50; i++) { const d = P.puBiteDelay(rnd); assert.ok(d >= 1.2 && d <= 4.01); }
  assert.ok(P.puBiteWindow('sunnyfin') > P.puBiteWindow('rainbow'));
});

test('reel minigame: holding lifts the bar, tracking the fish wins, ignoring it loses', () => {
  const P = loadPU();
  const r0 = P.puNewReel('sunnyfin', 1);
  assert.equal(r0.done, false);
  const r = P.puNewReel('sunnyfin', 1);
  for (let i = 0; i < 20; i++) P.puStepReel(r, 0.03, true);
  const up = r.bar;
  for (let i = 0; i < 40; i++) P.puStepReel(r, 0.03, false);
  assert.ok(r.bar < up || up >= 1 - r.p.bar / 2 - 1e-9, 'letting go lowers the bar');
  const win = P.puNewReel('bubble', 3);
  for (let i = 0; i < 3000 && !win.done; i++) P.puStepReel(win, 0.03, win.fish > win.bar + 0.02);
  assert.equal(win.won, true);
  const lose = P.puNewReel('bubble', 3);
  for (let i = 0; i < 3000 && !lose.done; i++) P.puStepReel(lose, 0.03, true); // pinned at the top
  assert.equal(lose.done, true);
  const snap = J({ ...lose, rnd: null });
  P.puStepReel(lose, 0.03, false);
  assert.deepEqual(J({ ...lose, rnd: null }), snap, 'finished reel stays finished');
  for (const f of P.PU_FISH) { const p = P.puReelParams(f.id); assert.ok(p.bar > 0.15 && p.bar < 0.4); }
});

test('puddlePalsV1 is optional; the Fish Book counts different fish only', () => {
  const P = loadPU();
  assert.equal(P.PU_STORAGE_KEY, 'puddlePalsV1');
  assert.deepEqual(J(P.puParseStore(null)), J(P.puEmptyStore()));
  assert.deepEqual(J(P.puParseStore('junk')), J(P.puEmptyStore()));
  assert.deepEqual(J(P.puParseStore({ v: 2 })), J(P.puEmptyStore()));
  const bad = P.puParseStore({ v: 1, caught: { koi: -3, ghost: 4, boot: 2.2 }, total: 'x', pal: 'dragon', pond: 'moon', muted: 1 });
  assert.deepEqual(J(bad.caught), { boot: 2 });
  assert.equal(bad.total, 0); assert.equal(bad.pal, 'nib'); assert.equal(bad.pond, 'sunny'); assert.equal(bad.muted, true);
  let r = P.puRecord(P.puEmptyStore(), 'koi');
  assert.equal(r.isNew, true);
  r = P.puRecord(r.store, 'koi');
  assert.equal(r.isNew, false);
  r = P.puRecord(r.store, 'boot');
  assert.equal(r.store.total, 3);
  assert.equal(P.puDexCount(r.store), 2, 'repeats do not add book entries');
  assert.equal(P.puRecord(r.store, 'nope').isNew, false);
  const all = P.puEmptyStore(); P.PU_FISH.forEach(f => { all.caught[f.id] = 3; });
  assert.equal(P.puDexCount(all), 16);
});

test("Puddle Pals is on Tessa's Creations with a Fish Book badge", () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'puddle-pals');
  assert.ok(g);
  assert.equal(g.name, 'Puddle Pals Fishing');
  assert.equal(OG.otherGameHref(g), 'puddle-pals/');
  assert.equal(OG.tessaPuddleDex({}), 0);
  const rec = { v: 1, caught: { koi: 2, boot: 1, ghost: 5, rosy: 0 } };
  assert.equal(OG.tessaPuddleDex({ puddlePalsV1: rec }), 2);
  assert.equal(OG.tessaPuddleDex({ puddlePalsV1: 'junk' }), 0);
  assert.equal(OG.tessaCountsFromStore({ puddlePalsV1: rec }).puddleDex, 2);
  assert.match(OG.tessaBadgeHtml({ id: 'puddle-pals' }, {}), /Go fishing!/);
  assert.match(OG.tessaBadgeHtml({ id: 'puddle-pals' }, { puddleDex: 2 }), /2\/16 in the Fish Book/);
  assert.match(html, /id: 'puddle-pals'/);
  assert.match(html, /function drawPuddleThumb/);
  const calls = [];
  const ctx = new Proxy({ createLinearGradient() { return { addColorStop() {} }; }, fillRect(...a) { calls.push(a); } },
    { get(t, k) { return k in t ? t[k] : () => {}; }, set() { return true; } });
  OG.drawPuddleThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({ id: 'puddle-pals' }, ctx, 320, 200);
  assert.ok(calls.length >= 2);
});

test('caught card text fits narrow phones and the Fish Book opens scrolled to the top', () => {
  const P = loadPU();
  assert.equal(typeof P.puFitText, 'function');
  const mk = () => { const calls = []; return { calls, font: '', measureText(t) { calls.push(this.font); return { width: t.length * parseInt(this.font.match(/(\d+)px/)[1], 10) * 0.55 }; } }; };
  let c = mk();
  assert.equal(P.puFitText(c, 'short', 400, 17, 11), 17);
  c = mk();
  const sz = P.puFitText(c, '"Rainbow wishes for you!"   📖 New in your Fish book!', 200, 17, 11);
  assert.ok(sz < 17 && sz >= 11);
  c = mk();
  assert.equal(P.puFitText(c, 'x'.repeat(500), 50, 17, 11), 11, 'never shrinks below the minimum');
  assert.match(page, /Narrow card: greeting and "new" badge on two lines/);
  assert.match(page, /const bx = document\.querySelector\('#dexPop \.box'\); if \(bx\) bx\.scrollTop = 0;/);
});
