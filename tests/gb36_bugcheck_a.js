// GB-36 bug check (slice A): Swirl Paint, Bossa Beat Box, Pixel Art Maker, Sticker Studio, Comic Maker, Tessa's Home.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const OG = require(path.join(ROOT, 'dev/othergames/othergames.js'));
const html = read('index.html');
const ogSrc = read('dev/othergames/othergames.js');

test('home: othergames.js is still inlined verbatim in index.html', () => {
  assert.ok(html.includes(ogSrc.replace(/\n$/, '')));
});

test('home: peeking at the Swirl library never leaves it without a drawings shelf', () => {
  const i = ogSrc.indexOf("indexedDB.open('swirlPaintLibrary')");
  assert.ok(i > 0);
  const body = ogSrc.slice(i, i + 700);
  assert.match(body, /onupgradeneeded/);
  assert.match(body, /createObjectStore\('drawings', \{ keyPath: 'id' \}\)/);
});

test('home: time-of-day greeting and creation total', () => {
  assert.match(OG.tessaGreeting(8), /morning/);
  assert.match(OG.tessaGreeting(14), /afternoon/);
  assert.match(OG.tessaGreeting(19), /evening/);
  assert.match(OG.tessaGreeting(2), /night owl/);
  assert.match(OG.tessaGreeting('x'), /afternoon/);
  assert.equal(OG.tessaCreationTotal({}), 0);
  assert.equal(OG.tessaCreationTotal({ swirl: 3, pixel: 2, comic: 1, coins: 500, pets: 4, bobaStars: 9, swirl2: 7 }), 6);
  assert.equal(OG.tessaCreationTotal({ swirl: null, globes: -1, bossa: 1 }), 1);
  assert.match(OG.tessaLeadText({}), /joyful home/);
  assert.match(OG.tessaLeadText({ bossa: 1 }), /1 creation so far/);
  assert.match(OG.tessaLeadText({ bossa: 1, nailLooks: 2 }), /3 creations so far/);
});

test('swirl: library open heals a missing drawings shelf; save guarded; broken images do not hang', () => {
  const s = read('swirl-paint/index.html');
  assert.match(s, /function openSwirlLib\(ver\)/);
  assert.match(s, /const dbReady = openSwirlLib\(\);/);
  assert.match(s, /db\.version \+ 1/);
  assert.match(s, /if \(savingLib\) return;/);
  assert.match(s, /catch \(e\) \{ toast\('😕 ' \+ t\('saveFail'\)\); \}/);
  assert.match(s, /i\.onerror = \(\) => ok\(null\)/);
  assert.equal((s.match(/saveFail:'/g) || []).length, 4);
  assert.equal((s.match(/Tessa's Home/g) || []).length, 2);
});

test('bossa: undo button, honest save toast, and controller can mix/tempo/undo', () => {
  const s = read('bossa-beat-box/index.html');
  assert.match(s, /id="undoBtn"/);
  assert.match(s, /function undo\(\)/);
  assert.match(s, /return true; \} catch \(e\) \{ return false; \}/);
  assert.match(s, /Could not save on this device/);
  for (const b of [2, 4, 5, 8]) assert.ok(s.includes('if (edge(' + b + '))'), 'pad button ' + b);
  assert.match(s, /X mixes · LB\/RB tempo/);
  assert.ok(s.includes(read('bossa-beat-box/engine.js').replace(/\n$/, '')), 'engine still inlined verbatim');
});

test('pixel art: full storage no longer crashes save; LB/RB colors, Back undo, Start save; 20 colors', () => {
  const s = read('pixel-art-maker/index.html');
  assert.match(s, /try \{ localStorage\.setItem\(PIXEL_STORAGE_KEY, JSON\.stringify\(data\)\); return true; \}/);
  assert.match(s, /Storage is full/);
  for (const b of [4, 5, 8, 9]) assert.ok(s.includes('edge(' + b + ')'), 'pad button ' + b);
  const pal = s.match(/const PIXEL_PALETTE = \[([^\]]+)\]/)[1].split(',');
  assert.equal(pal.length, 20);
  assert.equal(new Set(pal).size, 20);
});

test('comic: full storage no longer crashes save; Y undo and Start save on controller', () => {
  const s = read('comic-maker/index.html');
  assert.match(s, /try \{ localStorage\.setItem\(COMIC_STORAGE_KEY, JSON\.stringify\(data\)\); return true; \}/);
  assert.match(s, /Storage is full/);
  assert.ok(s.includes('if (edge(3) || edge(8)) undo();'));
  assert.ok(s.includes('if (edge(9)) saveComic();'));
});

test('sticker studio: failed save says so; Y undo and Start save on controller', () => {
  const s = read('sticker-studio/index.html');
  assert.match(s, /return true; \} catch \(e\)\{ return false; \}/);
  assert.match(s, /Storage is full/);
  assert.ok(s.includes("if (edge(3) || edge(8)) document.getElementById('undoBtn').click();"));
  assert.ok(s.includes('if (edge(9)) saveSceneNow();'));
});
