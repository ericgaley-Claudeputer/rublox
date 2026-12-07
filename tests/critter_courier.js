// Surprise 2: Critter Courier standalone creation (paper-plane mail route with swoop-back loops).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(ROOT, 'critter-courier/index.html'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const OG = require(path.join(ROOT, 'dev/othergames/othergames.js'));

function loadCC() {
  const a = page.indexOf('// ----- BEGIN CRITTER_COURIER -----');
  const b = page.indexOf('// ----- END CRITTER_COURIER -----');
  assert.ok(a >= 0 && b > a, 'CRITTER_COURIER helpers are marked for tests');
  const keys = ['CC_STORAGE_KEY', 'CC_BODIES', 'CC_COLORS', 'CC_PILOTS', 'CC_TRAILS', 'CC_SKIES', 'CC_WINDS', 'CC_MELODY', 'CC_ROUTE', 'CC_RING_SPACING',
    'ccNewDesign', 'ccCloneDesign', 'ccParseStore', 'ccSaveDesign', 'ccDeleteDesign', 'ccCount', 'ccBuildRoute', 'ccStars', 'ccNewFlight', 'ccStep', 'ccSwoop', 'ccClampWind'];
  const ctx = { Math, Array, JSON, Date };
  vm.runInNewContext(page.slice(a, b + '// ----- END CRITTER_COURIER -----'.length) + '\n' + keys.map(k => 'this.' + k + '=' + k + ';').join(''), ctx);
  return ctx;
}

test('Critter Courier is self-contained and wired for mouse, touch, keyboard, and Xbox', () => {
  assert.match(page, /<title>Critter Courier<\/title>/);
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
  assert.match(page, /edge\(2\)\) setMode/);
  assert.match(page, /id="helpBtn"/);
  assert.match(page, /AudioContext|webkitAudioContext/);
  assert.match(page, /critterCourierV1/);
  assert.match(page, /window\.CCApp/);
  assert.match(page, /id="toast"/);
  assert.doesNotMatch(page, /src="[^"]+\.(png|jpg|js|css|mp3)"/);
  ['Dart', 'Glider', 'Biplane', 'Rocket', 'Bear', 'Bunny', 'Penguin', 'Fox', 'Sparkles', 'Hearts', 'Bubbles', 'Rainbow', 'Sunny Morning', 'Peach Sunset', 'Starry Night', 'Candy Clouds', 'Breeze', 'Wild'].forEach(w => assert.ok(page.includes(w), w));
});

test('critterCourierV1 is optional; designs save, load, delete; best stars kept', () => {
  const C = loadCC();
  assert.equal(C.CC_STORAGE_KEY, 'critterCourierV1');
  assert.equal(C.ccParseStore(undefined).designs.length, 0);
  assert.equal(C.ccParseStore('garbage').designs.length, 0);
  assert.equal(C.ccParseStore(JSON.stringify({ v: 2 })).designs.length, 0);
  const d = C.ccNewDesign();
  d.body = 'rocket'; d.pilot = 'fox'; d.name = 'Zoomy';
  let r = C.ccSaveDesign(undefined, d);
  assert.equal(r.store.designs.length, 1);
  r = C.ccSaveDesign(r.store, Object.assign({}, d, { id: r.id, name: 'Zoomy 2' }));
  assert.equal(r.store.designs.length, 1, 'saving again updates the same plane');
  assert.equal(r.store.designs[0].name, 'Zoomy 2');
  const bad = C.ccCloneDesign({ body: 'nope', color: 'neon', pilot: 5 });
  assert.equal(bad.body, 'dart'); assert.equal(bad.color, 'sky'); assert.equal(bad.pilot, 'bear');
  assert.equal(C.ccDeleteDesign(r.store, r.id).designs.length, 0);
  assert.equal(C.ccCount(JSON.stringify(r.store)), 1);
});

test('mail routes: 5 wind levels, rings inside the sky, windier = swingier; stars', () => {
  const C = loadCC();
  assert.equal(C.CC_WINDS.length, 5);
  let prevSwing = 0;
  for (let w = 1; w <= 5; w++) {
    const r = C.ccBuildRoute(w);
    assert.ok(r.rings.length >= 6, 'enough rings');
    r.rings.forEach(g => { assert.ok(g.y >= 100 && g.y <= 500, 'ring on screen'); assert.ok(g.x > 0 && g.x < C.CC_ROUTE); });
    const ys = r.rings.map(g => g.y);
    const swing = Math.max(...ys) - Math.min(...ys);
    if (w === 1) prevSwing = swing;
    if (w === 5) assert.ok(swing > prevSwing, 'wild wind swings more');
    assert.ok(r.puffs.length === w * 3);
    assert.deepEqual(JSON.parse(JSON.stringify(C.ccBuildRoute(w).rings)), JSON.parse(JSON.stringify(r.rings)), 'same wind, same route');
  }
  assert.equal(C.ccClampWind(9), 5); assert.equal(C.ccClampWind(0), 1);
  assert.equal(C.ccStars(8, 8), 3);
  assert.equal(C.ccStars(4, 8), 2);
  assert.equal(C.ccStars(1, 8), 1);
});

test('flight: climb/glide, rings count when flown through, swoop-back loop flies back', () => {
  const C = loadCC();
  const f = C.ccNewFlight(1);
  assert.equal(f.phase, 'ready');
  f.phase = 'fly';
  const y0 = f.y;
  for (let i = 0; i < 60; i++) C.ccStep(f, 1 / 60, { climb: true });
  assert.ok(f.y < y0 - 100, 'holding climbs');
  for (let i = 0; i < 90; i++) C.ccStep(f, 1 / 60, {});
  assert.ok(f.y > y0 - 60, 'letting go glides down');

  // fly straight through the first ring
  const g = C.ccNewFlight(1); g.phase = 'fly';
  let frames = 0;
  while (g.phase === 'fly' && frames < 6000) {
    const next = g.rings.filter(r => !r.got && r.x > g.x - 60).sort((a, b) => a.x - b.x)[0];
    C.ccStep(g, 1 / 60, { climb: next ? g.y > next.y + 8 : false });
    frames++;
  }
  assert.equal(g.phase, 'done');
  assert.equal(g.got, g.total, 'autopilot gets every ring');
  assert.ok(frames / 60 > 25 && frames / 60 < 50, 'a route lasts about 30-45 seconds');

  // swoop back
  const s = C.ccNewFlight(1); s.phase = 'fly'; s.x = 4000; s.prevX = 4000;
  assert.equal(C.ccSwoop(s), true);
  assert.equal(s.swoops, 2 + 1 - 1);
  let minX = s.x;
  for (let i = 0; i < 900 && s.loop > 0; i++) { C.ccStep(s, 1 / 60, {}); minX = Math.min(minX, s.x); }
  assert.ok(4000 - minX > C.CC_RING_SPACING * 0.9, 'swoops back about one ring');
  assert.equal(s.loop, 0, 'loop ends');
  assert.equal(s.dir, 1, 'facing forward again');
  assert.ok(s.x > minX + 250, "flies forward again");
});

test("Critter Courier is on Tessa's Creations with a stars/planes badge", () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'critter-courier');
  assert.ok(g);
  assert.equal(g.name, 'Critter Courier');
  assert.equal(g.emoji, '✉️');
  assert.equal(OG.otherGameHref(g), 'critter-courier/');
  assert.equal(OG.tessaCritterCourierCount({}), 0);
  const rec = { v: 1, designs: [{ name: 'A' }, { name: 'B' }], best: { stars: [3, 1, 0, 0, 0], rings: [8, 3, 0, 0, 0] } };
  assert.equal(OG.tessaCritterCourierCount({ critterCourierV1: rec }), 2);
  assert.equal(OG.tessaCritterCourierStars({ critterCourierV1: rec }), 4);
  const counts = OG.tessaCountsFromStore({ critterCourierV1: rec });
  assert.equal(counts.planes, 2); assert.equal(counts.courierStars, 4);
  assert.match(OG.tessaBadgeHtml({ id: 'critter-courier' }, {}), /Fly the mail/);
  assert.match(OG.tessaBadgeHtml({ id: 'critter-courier' }, { planes: 1 }), /1 plane</);
  assert.match(OG.tessaBadgeHtml({ id: 'critter-courier' }, { courierStars: 2, planes: 2 }), /2 stars/);
  assert.match(html, /id: 'critter-courier'/);
  assert.match(html, /function drawCritterCourierThumb/);
  const calls = [];
  const ctx = {
    createLinearGradient(){ return { addColorStop(){} }; },
    fillRect(...a){ calls.push(a); },
    beginPath(){}, moveTo(){}, lineTo(){}, quadraticCurveTo(){}, arc(){}, closePath(){}, fill(){}, stroke(){},
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}
  };
  OG.drawCritterCourierThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({ id: 'critter-courier' }, ctx, 320, 200);
  assert.ok(calls.length >= 2);
});
