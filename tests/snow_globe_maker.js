// GB-34: Snow Globe Maker standalone creation.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(ROOT, 'snow-globe-maker/index.html'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const OG = require(path.join(ROOT, 'dev/othergames/othergames.js'));

function loadSG() {
  const a = page.indexOf('// ----- BEGIN SNOW_GLOBE -----');
  const b = page.indexOf('// ----- END SNOW_GLOBE -----');
  assert.ok(a >= 0 && b > a, 'SNOW_GLOBE helpers are marked for tests');
  const keys = ['SG_STORAGE_KEY','SG_BASES','SG_BACKDROPS','SG_ITEMS','SG_SNOW_TYPES','SG_SNOW_COLORS','SG_FLOOR','SG_CX','SG_CY','SG_R',
    'sgNewGlobe','sgCloneGlobe','sgInsideGlobe','sgClampPoint','sgAddItem','sgMoveItem','sgResizeItem','sgFlipItem','sgRemoveItem','sgHitItem',
    'sgMakeParticles','sgSettleAll','sgShakeParticles','sgStepParticle','sgSettledCount','sgParseStore','sgCount','sgSaveGlobe','sgDeleteGlobe',
    'sgShakeMagnitude','sgIsShake','sgExportSize','SG_MELODY'];
  const ctx = { Math, Array, JSON, Date };
  vm.runInNewContext(page.slice(a, b + '// ----- END SNOW_GLOBE -----'.length) + '\n' + keys.map(k => 'this.' + k + '=' + k + ';').join(''), ctx);
  return ctx;
}

test('Snow Globe Maker is self-contained and wired for mouse, touch, shake, and Xbox', () => {
  assert.match(page, /<title>Snow Globe Maker<\/title>/);
  assert.match(page, /viewport-fit=cover/);
  assert.match(page, /100dvh/);
  assert.match(page, /🏠 Tessa's Home/);
  assert.match(page, /href="\.\.\/"/);
  assert.match(page, /pointerdown/);
  assert.match(page, /touch-action:\s*none/);
  assert.match(page, /getGamepads/);
  assert.match(page, /edge\(0\)/);
  assert.match(page, /edge\(1\)\) location\.href = '\.\.\//);
  assert.match(page, /edge\(2\)/); // X build/shake
  assert.match(page, /edge\(3\)/); // Y undo
  assert.match(page, /edge\(5\)\) shake/); // RB shake
  assert.match(page, /devicemotion/);
  assert.match(page, /requestPermission/);
  assert.match(page, /AudioContext|webkitAudioContext/);
  assert.match(page, /id="muteBtn"/);
  assert.match(page, /id="shakeBtn"/);
  assert.match(page, /snowGlobeMakerV1/);
  assert.match(page, /window\.SGApp/);
  assert.doesNotMatch(page, /src="[^"]+\.(png|jpg|js|css|mp3)"/);
  ['Wood', 'Gold', 'Candy Stripe', 'Sparkly', 'Snowy Night', 'Pink Sunset', 'Aurora', 'Cozy Village', 'Classic Snow', 'Glitter', 'Hearts', 'Stars', 'Confetti',
   'Cabin', 'Pine Tree', 'Snowman', 'Gingerbread House', 'Cat', 'Puppy', 'Penguin', 'Frostbuck', 'Lantern', 'Present'].forEach(w => assert.ok(page.includes(w), w));
});

test('snowGlobeMakerV1 is optional; items resize, flip, remove; snow shakes and settles', () => {
  const S = loadSG();
  assert.equal(S.SG_STORAGE_KEY, 'snowGlobeMakerV1');
  assert.equal(S.sgParseStore(undefined).globes.length, 0);
  assert.equal(S.sgParseStore('nope').globes.length, 0);
  assert.equal(S.sgCount({ v: 1, globes: [] }), 0);
  assert.equal(S.SG_BASES.length, 4);
  assert.equal(S.SG_BACKDROPS.length, 4);
  assert.ok(S.SG_ITEMS.length >= 13);
  assert.ok(S.SG_ITEMS.some(i => i.id === 'sled') && S.SG_ITEMS.some(i => i.id === 'cocoa')); // GB-37
  assert.equal(S.SG_SNOW_TYPES.length, 5);

  const g = S.sgNewGlobe();
  const a = S.sgAddItem(g, 'cabin', 400, 560, 1);
  const b = S.sgAddItem(g, 'snowman', 5000, 5000, 1); // clamped into the glass
  assert.ok(S.sgInsideGlobe(g.items[b].x, g.items[b].y, 0.9));
  assert.equal(S.sgAddItem(g, 'nope', 1, 1), -1);
  assert.equal(S.sgHitItem(g, 400, 540), a);
  assert.equal(S.sgHitItem(g, 20, 20), -1);
  S.sgResizeItem(g, a, 5);
  assert.equal(g.items[a].s, 2.2);
  S.sgResizeItem(g, a, -9);
  assert.equal(g.items[a].s, 0.5);
  S.sgFlipItem(g, a); assert.equal(g.items[a].flip, true);
  S.sgMoveItem(g, a, 300, 520); assert.ok(Math.abs(g.items[a].x - 300) < 1);
  S.sgRemoveItem(g, a); assert.equal(g.items.length, 1);

  const parts = S.sgSettleAll(S.sgMakeParticles(120, 3));
  assert.equal(S.sgSettledCount(parts), 120);
  let k = 0; const rnd = () => ((k = (k * 9301 + 49297) % 233280) / 233280);
  S.sgShakeParticles(parts, 1, rnd);
  assert.equal(S.sgSettledCount(parts), 0);
  let t = 0, frames = 0;
  while (S.sgSettledCount(parts) < parts.length && frames < 6000) { frames++; t += 1 / 60; parts.forEach(p => S.sgStepParticle(p, t, Math.max(0, 1 - frames / 120))); }
  assert.equal(S.sgSettledCount(parts), parts.length, 'all flakes settle');
  assert.ok(frames > 150, 'flakes drift down gently, not instantly');
  parts.forEach(p => assert.ok(Math.hypot(p.x - S.SG_CX, p.y - S.SG_CY) <= S.SG_R, 'flake stays in the glass'));

  g.name = 'Cozy'; g.message = 'Hi Tessa';
  let store = S.sgSaveGlobe(undefined, g);
  store = S.sgSaveGlobe(store, g);
  assert.equal(S.sgCount(store), 2);
  assert.equal(store.globes[0].message, 'Hi Tessa');
  assert.equal(S.sgCount(S.sgDeleteGlobe(store, store.globes[0].id)), 1);
  assert.ok(S.sgShakeMagnitude({ x: 3, y: 4, z: 0 }) === 5);
  assert.equal(S.sgIsShake({ x: 0, y: 0, z: 9 }, { x: 20, y: 15, z: 0 }, 25), true);
  assert.equal(S.sgIsShake({ x: 0, y: 0, z: 9 }, { x: 0.5, y: 0, z: 9 }, 25), false);
  assert.ok(S.SG_MELODY.length >= 8);
});

test("Snow Globe Maker is listed on Tessa's Creations with a live save badge", () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'snow-globe-maker');
  assert.ok(g);
  assert.equal(g.name, 'Snow Globe Maker');
  assert.equal(g.emoji, '❄️');
  assert.match(g.tag, /globe/i);
  assert.equal(OG.otherGameHref(g), 'snow-globe-maker/');
  assert.equal(OG.tessaSnowGlobeCount({}), 0);
  const rec = { v: 1, globes: [{ id: 'a', name: 'A', base: 'wood', backdrop: 'night', items: [], snow: { type: 'classic', color: 'white', amount: 100 } }] };
  assert.equal(OG.tessaSnowGlobeCount({ snowGlobeMakerV1: rec }), 1);
  assert.equal(OG.tessaCountsFromStore({ snowGlobeMakerV1: rec }).globes, 1);
  assert.match(OG.tessaBadgeHtml({ id: 'snow-globe-maker' }, { globes: 0 }), /Make a snow globe/);
  assert.match(OG.tessaBadgeHtml({ id: 'snow-globe-maker' }, { globes: 2 }), /2 globes/);
  assert.match(OG.tessaBadgeHtml({ id: 'snow-globe-maker' }, { globes: 1 }), /1 globe</);
  assert.match(html, /id: 'snow-globe-maker'/);
  assert.match(html, /function drawSnowGlobeThumb/);
  const calls = [];
  const ctx = {
    createLinearGradient(){ return { addColorStop(){} }; },
    fillRect(...a){ calls.push(a); },
    beginPath(){}, moveTo(){}, lineTo(){}, quadraticCurveTo(){}, arc(){}, ellipse(){}, closePath(){}, fill(){}, stroke(){}, strokeRect(){}, fillText(){},
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}
  };
  OG.drawSnowGlobeThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({ id: 'snow-globe-maker' }, ctx, 320, 200);
  assert.ok(calls.length >= 1);
});
