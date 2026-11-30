// GB-20: Sticker Dress-Up & Scene Maker.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const SS = require(path.join(ROOT, 'sticker-studio/engine.js'));
const html = fs.readFileSync(path.join(ROOT, 'sticker-studio/index.html'), 'utf8');
const engine = fs.readFileSync(path.join(ROOT, 'sticker-studio/engine.js'), 'utf8');

test('engine.js is inlined verbatim in the self-contained Sticker Studio page', () => {
  assert.ok(html.includes(engine.replace(/\n$/, '')), 'engine.js is inlined in the game page');
  assert.match(html, /<title>Sticker Studio<\/title>/);
  assert.match(html, /viewport-fit=cover/);
  assert.match(html, /width=device-width/);
  assert.match(html, /100dvh/);
  assert.match(html, /Tessa's Home/);
  assert.match(html, /href="\.\.\/"/);
  assert.doesNotMatch(html, /Back to Rublox/);
  assert.doesNotMatch(html, /src="[^"]+\.(png|jpg|js|css)"/);
  assert.doesNotMatch(html, /Obby\.|GAMES|setCoins|buildGames/);
  assert.doesNotMatch(html, /disney|pokemon|barbie|mario|nintendo|fortnite/i);
  assert.match(html, /localStorage/);
  assert.match(html, /stickerStudioV1/);
  assert.match(html, /getGamepads/);
  assert.match(html, /id="undoBtn"/);
  assert.match(html, /id="clearBtn"/);
  assert.match(html, /id="flipBtn"/);
  assert.match(html, /id="fwdBtn"/);
  assert.match(html, /id="backBtn"/);
  assert.match(html, /id="delBtn"/);
  assert.match(html, /id="saveBtn"/);
  assert.match(html, /id="loadBtn"/);
  assert.match(html, /id="dlBtn"/);
  assert.match(html, /id="scale"/);
  assert.match(html, /id="rot"/);
  assert.match(html, /Download PNG/);
  assert.match(html, /window\.SSApp/);
  assert.equal(SS.STORAGE_KEY, 'stickerStudioV1');
});

test('catalogs include seven original backgrounds, three pals, wear slots, and scene stickers', () => {
  assert.equal(SS.BACKGROUNDS.length, 7);
  const bg = SS.BACKGROUNDS.map(b => b.name);
  for (const name of ['Sunny Meadow', 'Starry Bedroom', 'Beach Boardwalk', 'Cozy Cafe', 'Magical Castle', 'Winter Snow Park', 'Pastel Rainbow']) {
    assert.ok(bg.includes(name), name);
  }
  const chars = SS.CHARACTERS.map(c => c.id);
  assert.deepEqual(chars, ['lila', 'pudding', 'cloudhop']);
  assert.ok(SS.CHARACTERS.find(c => c.kind === 'girl'));
  assert.ok(SS.CHARACTERS.find(c => c.kind === 'cat'));
  assert.ok(SS.CHARACTERS.find(c => c.kind === 'bunny'));
  assert.deepEqual(SS.WEAR_SLOTS, ['outfit', 'hat', 'glasses', 'wings', 'bow', 'hair']);
  const stickerIds = SS.STICKERS.map(s => s.id);
  for (const id of ['rainbow', 'cloud', 'star', 'heart', 'cupcake', 'boba', 'flower', 'butterfly', 'sparkle', 'note', 'hi', 'yay', 'besties', 'colon3', 'tree', 'lamp', 'chair', 'table']) {
    assert.ok(stickerIds.includes(id), id);
  }
  const texts = SS.STICKERS.filter(s => s.text).map(s => s.text);
  assert.deepEqual(texts.sort(), [':3', 'Besties!', 'Hi!', 'Yay!'].sort());
  const allNames = []
    .concat(SS.BACKGROUNDS, SS.CHARACTERS, SS.OUTFITS, SS.HATS, SS.GLASSES, SS.WINGS, SS.BOWS, SS.HAIR, SS.STICKERS)
    .map(x => (x.name || '') + ' ' + (x.text || '') + ' ' + (x.id || ''));
  allNames.forEach(n => assert.doesNotMatch(n, /disney|pokemon|barbie|mario|nintendo|fortnite|hello kitty|sanrio/i));
});

test('you can dress a pal, place stickers, flip, resize, and restack', () => {
  let s = SS.emptyScene();
  assert.equal(s.bg, 'meadow');
  s = Object.assign(SS.cloneScene(s), { bg: 'castle' });
  s = SS.addCharacter(s, 'lila', 200, 300);
  const lila = SS.findItem(s, s.selectedId);
  assert.equal(lila.catalog, 'lila');
  assert.equal(lila.wear.outfit, 'sunshine');
  s = SS.applyWear(s, s.selectedId, 'hat', 'crown');
  s = SS.applyWear(s, s.selectedId, 'wings', 'sparkle');
  s = SS.applyWear(s, s.selectedId, 'glasses', 'hearts');
  s = SS.applyWear(s, s.selectedId, 'bow', 'bigbow');
  s = SS.applyWear(s, s.selectedId, 'outfit', 'starlight');
  s = SS.applyWear(s, s.selectedId, 'hair', 'pigtails');
  const dressed = SS.findItem(s, s.selectedId);
  assert.equal(dressed.wear.hat, 'crown');
  assert.equal(dressed.wear.wings, 'sparkle');
  assert.equal(dressed.wear.glasses, 'hearts');
  assert.equal(dressed.wear.bow, 'bigbow');
  assert.equal(dressed.wear.outfit, 'starlight');
  assert.equal(dressed.wear.hair, 'pigtails');
  s = SS.applyWear(s, s.selectedId, 'hat', 'not-a-hat');
  assert.equal(SS.findItem(s, s.selectedId).wear.hat, null);
  const beforeBad = JSON.stringify(s);
  s = SS.applyWear(s, s.selectedId, 'cape', 'sparkle');
  assert.equal(JSON.stringify(s.items), JSON.stringify(JSON.parse(beforeBad).items));

  s = SS.addCharacter(s, 'pudding', 400, 300);
  s = SS.addCharacter(s, 'cloudhop', 600, 300);
  s = SS.addSticker(s, 'rainbow', 120, 120);
  s = SS.addSticker(s, 'colon3', 500, 140);
  assert.equal(s.items.length, 5);
  const rainbow = SS.findItem(s, s.selectedId);
  assert.equal(rainbow.catalog, 'colon3');
  s = SS.flipItem(s, rainbow.id);
  assert.equal(SS.findItem(s, rainbow.id).flip, -1);
  s = SS.flipItem(s, rainbow.id);
  assert.equal(SS.findItem(s, rainbow.id).flip, 1);
  s = SS.setScale(s, rainbow.id, 3);
  assert.equal(SS.findItem(s, rainbow.id).scale, SS.SCALE_MAX);
  s = SS.setScale(s, rainbow.id, 0.1);
  assert.equal(SS.findItem(s, rainbow.id).scale, SS.SCALE_MIN);
  s = SS.setRot(s, rainbow.id, -45);
  assert.equal(SS.findItem(s, rainbow.id).rot, 315);
  const zBefore = SS.findItem(s, rainbow.id).z;
  const lilaId = s.items.find(it => it.catalog === 'lila').id;
  s = SS.bringForward(s, lilaId);
  assert.ok(SS.findItem(s, lilaId).z > zBefore);
  s = SS.sendBack(s, lilaId);
  const backZ = SS.findItem(s, lilaId).z;
  s.items.filter(it => it.id !== lilaId).forEach(it => assert.ok(backZ <= it.z));
  s = SS.setPos(s, rainbow.id, -40, 9999);
  const clamped = SS.findItem(s, rainbow.id);
  assert.equal(clamped.x, 20);
  assert.equal(clamped.y, SS.H - 20);
  const hit = SS.hitTest(s, 200, 300);
  assert.ok(hit);
  s = SS.deleteItem(s, rainbow.id);
  assert.equal(s.items.length, 4);
  assert.ok(s.selectedId && s.selectedId !== rainbow.id);
  assert.ok(SS.findItem(s, s.selectedId));
  s = SS.addSticker(s, 'nope', 10, 10);
  assert.equal(s.items.length, 4);
});

test('scenes save and load from stickerStudioV1, including a lone scene shaped store', () => {
  assert.equal(SS.countScenes(null), 0);
  assert.equal(SS.countScenes(SS.parseStore('nope')), 0);
  assert.equal(SS.countScenes(SS.emptyStore()), 0);
  let s = SS.emptyScene();
  s = Object.assign(s, { bg: 'cafe', name: 'New Scene' });
  s = SS.addCharacter(s, 'lila', 220, 280);
  s = SS.applyWear(s, s.selectedId, 'hat', 'crown');
  s = SS.addSticker(s, 'cupcake', 360, 180);
  let store = SS.saveScene(SS.emptyStore(), s);
  assert.equal(SS.countScenes(store), 1);
  assert.match(store.scenes[0].name, /^Scene \d+$/);
  const raw = SS.serializeStore(store);
  assert.match(raw, /stickerStudioV1|scenes/);
  const loaded = SS.loadScene(SS.parseStore(raw), store.scenes[0].id);
  assert.ok(loaded);
  assert.equal(loaded.bg, 'cafe');
  assert.equal(loaded.items.length, 2);
  assert.equal(loaded.items[0].wear.hat, 'crown');
  // overwrite same id
  loaded.items[0].x = 300;
  store = SS.saveScene(store, loaded);
  assert.equal(SS.countScenes(store), 1);
  assert.equal(SS.loadScene(store, loaded.id).items[0].x, 300);
  // second scene
  let s2 = SS.emptyScene();
  s2.bg = 'snow';
  s2 = SS.addSticker(s2, 'star', 100, 100);
  store = SS.saveScene(store, s2);
  assert.equal(SS.countScenes(store), 2);
  // lone scene object counts as one
  const lone = SS.parseStore(JSON.stringify({ id: 'solo', name: 'Solo', bg: 'beach', items: [] }));
  assert.equal(SS.countScenes(lone), 1);
  assert.equal(lone.scenes[0].bg, 'beach');
  store = SS.deleteSaved(store, loaded.id);
  assert.equal(SS.countScenes(store), 1);
});

test('drawScene and tray icons run without a real canvas', () => {
  const calls = [];
  const ctx = {
    canvas: { width: 800, height: 500 },
    save(){ calls.push('save'); }, restore(){ calls.push('restore'); },
    translate(){}, scale(){}, rotate(){},
    beginPath(){}, moveTo(){}, lineTo(){}, quadraticCurveTo(){}, bezierCurveTo(){}, arcTo(){},
    arc(){}, ellipse(){}, closePath(){}, fill(){ calls.push('fill'); }, stroke(){},
    fillRect(...a){ calls.push(['fillRect', a]); }, strokeRect(){}, clearRect(){},
    fillText(){}, strokeText(){}, setLineDash(){},
    createLinearGradient(){ return { addColorStop(){} }; },
    createRadialGradient(){ return { addColorStop(){} }; },
    measureText(t){ return { width: String(t).length * 8 }; },
    setTransform(){},
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set lineCap(v){},
    set lineJoin(v){}, set font(v){}, set textAlign(v){}, set textBaseline(v){},
    set globalAlpha(v){}, set shadowColor(v){}, set shadowBlur(v){}
  };
  let s = SS.emptyScene();
  s = SS.addCharacter(s, 'lila', 200, 300);
  s = SS.applyWear(s, s.selectedId, 'hat', 'crown');
  s = SS.applyWear(s, s.selectedId, 'wings', 'flutter');
  s = SS.addCharacter(s, 'pudding', 400, 300);
  s = SS.addCharacter(s, 'cloudhop', 600, 300);
  s = SS.addSticker(s, 'rainbow', 120, 80);
  s = SS.addSticker(s, 'besties', 500, 80);
  SS.BACKGROUNDS.forEach(bg => SS.drawBackground(ctx, bg.id, 800, 500));
  SS.drawScene(ctx, s, 800, 500, { selectedId: s.selectedId });
  SS.drawTrayIcon(ctx, 'bg', 'meadow', 64, 64);
  SS.drawTrayIcon(ctx, 'char', 'lila', 64, 64);
  SS.drawTrayIcon(ctx, 'sticker', 'cupcake', 64, 64);
  SS.drawTrayIcon(ctx, 'hat', 'crown', 64, 64);
  SS.drawTrayIcon(ctx, 'outfit', 'sunshine', 64, 64);
  assert.ok(calls.length > 10);
});
