// GB-31: Nail Art & Jewelry Studio.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const NJ = require(path.join(ROOT, 'nail-jewelry-studio/engine.js'));
const html = fs.readFileSync(path.join(ROOT, 'nail-jewelry-studio/index.html'), 'utf8');
const engine = fs.readFileSync(path.join(ROOT, 'nail-jewelry-studio/engine.js'), 'utf8');

test('engine.js is inlined verbatim in the self-contained Nail & Jewelry Studio page', () => {
  assert.ok(html.includes(engine.replace(/\n$/, '')), 'engine.js is inlined in the game page');
  assert.match(html, /<title>Nail Art & Jewelry Studio<\/title>/);
  assert.match(html, /viewport-fit=cover/);
  assert.match(html, /width=device-width/);
  assert.match(html, /100dvh/);
  assert.match(html, /Tessa's Home/);
  assert.match(html, /href="\.\.\/"/);
  assert.doesNotMatch(html, /Back to Rublox/);
  assert.doesNotMatch(html, /src="[^"]+\.(png|jpg|js|css)"/);
  assert.doesNotMatch(html, /Obby\.|GAMES|setCoins|buildGames/);
  assert.doesNotMatch(html, /disney|pokemon|barbie|mario|nintendo|fortnite|hello kitty/i);
  assert.match(html, /localStorage/);
  assert.match(html, /nailJewelryV1/);
  assert.match(html, /getGamepads/);
  assert.match(html, /id="applyBtn"/);
  assert.match(html, /id="undoBtn"/);
  assert.match(html, /id="muteBtn"/);
  assert.match(html, /window\.NJApp/);
  assert.match(html, /toDataURL/);
  assert.equal(NJ.STORAGE_KEY, 'nailJewelryV1');
  assert.equal(NJ.NAIL_COUNT, 5);
});

test('catalogs include original nail shapes, finishes, stickers, beads, and charms', () => {
  assert.deepEqual(NJ.SHAPES.map(x => x.id), ['round', 'square', 'almond', 'stiletto']);
  assert.deepEqual(NJ.FINISHES.map(x => x.id), ['glossy', 'glitter', 'matte', 'chrome', 'ombre']);
  assert.deepEqual(NJ.PATTERNS.map(x => x.id), ['none', 'polka', 'stripes', 'french', 'rainbow']);
  assert.deepEqual(NJ.STICKERS.map(x => x.id), ['heart', 'star', 'flower', 'moon', 'bow', 'rhinestone', 'snowflake']);
  assert.ok(NJ.POLISH.length >= 8);
  assert.deepEqual(NJ.CHARMS.map(x => x.id), ['heart', 'star', 'boba', 'unicorn', 'paw', 'flower']);
  assert.equal(NJ.LETTERS.join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  assert.ok(NJ.BANDS.find(b => b.id === 'gold'));
  assert.ok(NJ.GEMS.find(g => g.id === 'ruby'));
  const names = []
    .concat(NJ.SHAPES, NJ.FINISHES, NJ.PATTERNS, NJ.STICKERS, NJ.POLISH, NJ.CHARMS, NJ.BANDS, NJ.GEMS)
    .map(x => (x.name || '') + ' ' + (x.id || ''));
  names.forEach(n => assert.doesNotMatch(n, /disney|pokemon|barbie|mario|nintendo|fortnite|hello kitty/i));
});

test('polish can be applied to one nail or all five, with undo and clear', () => {
  let s = NJ.emptyState();
  s = NJ.setColor(s, '#ff4d6d');
  s = NJ.setShape(s, 'almond');
  s = NJ.setFinish(s, 'glitter');
  s = NJ.setPattern(s, 'french');
  s = NJ.selectNail(s, 2);
  s = NJ.applyPolish(s);
  assert.equal(s.nails[2].shape, 'almond');
  assert.equal(s.nails[2].finish, 'glitter');
  assert.equal(s.nails[2].pattern, 'french');
  assert.equal(s.nails[0].shape, 'round');
  s = NJ.setApplyAll(s, true);
  s = NJ.setShape(s, 'square');
  s = NJ.setFinish(s, 'chrome');
  s = NJ.applyPolish(s);
  assert.ok(s.nails.every(n => n.shape === 'square' && n.finish === 'chrome'));
  s = NJ.undo(s);
  assert.equal(s.nails[2].shape, 'almond');
  assert.equal(s.nails[0].shape, 'round');
  s = NJ.clearNails(s);
  assert.ok(s.nails.every(n => n.shape === 'round' && n.stickers.length === 0));
});

test('stickers and gems can be placed on a nail and undone', () => {
  let s = NJ.emptyState();
  const early = NJ.placeSticker(s, 0, 0.5, 0.5);
  assert.match(early.message, /Pick a sticker/);
  s = NJ.setSticker(s, 'heart');
  s = NJ.placeSticker(s, 1, 0.4, 0.3);
  assert.equal(s.nails[1].stickers.length, 1);
  assert.equal(s.nails[1].stickers[0].id, 'heart');
  s = NJ.setSticker(s, 'rhinestone');
  s = NJ.placeSticker(s, 1, 0.7, 0.6);
  assert.equal(s.nails[1].stickers.length, 2);
  s = NJ.undo(s);
  assert.equal(s.nails[1].stickers.length, 1);
});

test('bracelets and necklaces string color beads, letter beads, and charms', () => {
  let s = NJ.setMode(NJ.emptyState(), 'jewelry');
  s = NJ.addColorBead(s, 'pink');
  s = NJ.addLetter(s, 'T');
  s = NJ.addCharm(s, 'unicorn');
  s = NJ.addLetter(s, 'e');
  assert.deepEqual(s.beads.map(b => b.type + ':' + b.value), ['color:pink', 'letter:T', 'charm:unicorn', 'letter:E']);
  s = NJ.selectBead(s, 1);
  s = NJ.moveBead(s, 1, 1);
  assert.equal(s.beads[2].value, 'T');
  s = NJ.removeBead(s, 0);
  assert.equal(s.beads[0].type, 'charm');
  const bad = NJ.addCharm(s, 'not-a-charm');
  assert.equal(bad.beads.length, s.beads.length);
  s = NJ.setJewelryKind(s, 'necklace');
  assert.equal(s.jewelryKind, 'necklace');
});

test('ring designer, gallery save, and nailJewelryV1 persistence', () => {
  let s = NJ.emptyState();
  s = NJ.setRingBand(s, 'rose');
  s = NJ.setRingGem(s, 'amethyst');
  assert.equal(s.ring.band, 'rose');
  assert.equal(s.ring.gem, 'amethyst');
  s = NJ.addLetter(s, 'N');
  s = NJ.saveLook(s, 'Sparkle');
  assert.equal(s.gallery.length, 1);
  assert.equal(s.gallery[0].name, 'Sparkle');
  const raw = NJ.serializeStore(NJ.snapshotSave(s));
  assert.equal(NJ.parseStore('nope').looks, 0);
  const loaded = NJ.applySave(NJ.emptyState(), raw);
  assert.equal(loaded.gallery.length, 1);
  assert.equal(loaded.ring.gem, 'amethyst');
  assert.equal(loaded.beads[0].value, 'N');
  assert.equal(NJ.statsFromStore(raw).looks, 1);
  let cleared = NJ.clearJewelry(loaded);
  assert.equal(cleared.beads.length, 0);
  cleared = NJ.loadLook(cleared, loaded.gallery[0].id);
  assert.equal(cleared.beads[0].value, 'N');
});

test('drawStudio, nails, jewelry, and tray icons run without a real canvas', () => {
  const calls = [];
  const ctx = {
    canvas: { width: 800, height: 420 },
    save(){ calls.push('save'); }, restore(){ calls.push('restore'); },
    translate(){}, scale(){}, rotate(){},
    beginPath(){}, moveTo(){}, lineTo(){}, quadraticCurveTo(){}, bezierCurveTo(){},
    arc(){}, ellipse(){}, closePath(){}, fill(){ calls.push('fill'); }, stroke(){},
    fillRect(){ calls.push('fillRect'); }, strokeRect(){}, clearRect(){}, fillText(){},
    measureText(t){ return { width: String(t).length * 7 }; },
    setTransform(){}, clip(){},
    createLinearGradient(){ return { addColorStop(){} }; },
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set lineCap(v){},
    set font(v){}, set textAlign(v){}, set textBaseline(v){}, set globalCompositeOperation(v){}
  };
  let s = NJ.emptyState();
  s = NJ.setColor(s, '#80ed99');
  s = NJ.setFinish(s, 'ombre');
  s = NJ.setPattern(s, 'rainbow');
  s = NJ.setApplyAll(s, true);
  s = NJ.applyPolish(s);
  s = NJ.setSticker(s, 'bow');
  s = NJ.placeSticker(s, 0, 0.5, 0.4);
  NJ.drawStudio(ctx, s, 800, 420);
  s = NJ.setMode(s, 'jewelry');
  s = NJ.addCharm(s, 'boba');
  s = NJ.addCharm(s, 'paw');
  NJ.SHAPES.forEach(x => NJ.drawTrayIcon(ctx, 'shape', x.id, 64, 48));
  NJ.FINISHES.forEach(x => NJ.drawTrayIcon(ctx, 'finish', x.id, 64, 48));
  NJ.PATTERNS.forEach(x => NJ.drawTrayIcon(ctx, 'pattern', x.id, 64, 48));
  NJ.STICKERS.forEach(x => NJ.drawTrayIcon(ctx, 'sticker', x.id, 64, 48));
  NJ.CHARMS.forEach(x => NJ.drawTrayIcon(ctx, 'charm', x.id, 64, 48));
  NJ.BANDS.forEach(x => NJ.drawTrayIcon(ctx, 'band', x.id, 64, 48));
  NJ.GEMS.forEach(x => NJ.drawTrayIcon(ctx, 'gem', x.id, 64, 48));
  s = NJ.setJewelryKind(s, 'necklace');
  NJ.drawStudio(ctx, s, 800, 420);
  s = NJ.setJewelryKind(s, 'ring');
  NJ.drawStudio(ctx, s, 800, 420);
  assert.ok(calls.length > 10);
  assert.ok(NJ.hitNail(0.47 * 800, 0.07 * 420, 800, 420) === 2);
});
