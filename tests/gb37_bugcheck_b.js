// GB-37: bug check + small upgrades for Boba Bakery, Slime Lab, Flower Shop, Nail & Jewelry Studio, Star Maker, Snow Globe Maker.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');
const read = g => fs.readFileSync(path.join(ROOT, g, 'index.html'), 'utf8');
const GAMES = ['boba-bakery', 'slime-lab', 'flower-shop', 'nail-jewelry-studio', 'star-maker', 'snow-globe-maker'];

test('every game has an inline favicon (no 404) and a controller-ready hint toast', () => {
  GAMES.forEach(g => {
    const html = read(g);
    assert.match(html, /<link rel="icon" href="data:image\/svg\+xml,/, g + ' favicon');
    assert.match(html, /gamepadconnected', \(\) => \{ try \{ toast\('🎮 Controller ready!/, g + ' pad hint');
  });
});

test('the first A press does not leave the game through the Home link', () => {
  ['boba-bakery', 'flower-shop', 'nail-jewelry-studio'].forEach(g => assert.match(read(g), /let navIndex = 1;/, g));
  assert.match(read('slime-lab'), /let focus = 1;/);
  assert.doesNotMatch(read('nail-jewelry-studio'), /setNav\(0\)/);
  assert.match(read('slime-lab'), /function closeModals\(\)\{[^}]*focus = 1;/);
});

test('B closes popups before going home', () => {
  assert.match(read('boba-bakery'), /if \(edge\(1\)\)\{ if \(radioOpen\) closeRadioTray\(\); else location\.href = '\.\.\/'; \}/);
  assert.match(read('slime-lab'), /if \(edge\(1\)\) \{ if \(document\.getElementById\('gallery'\)\.classList\.contains\('open'\) \|\| document\.getElementById\('book'\)/);
  assert.match(read('star-maker'), /if \(edge\(1\)\) \{ if \(document\.getElementById\('gallery'\)\.classList\.contains\('open'\) \|\| document\.getElementById\('fact'\)/);
  const globe = read('snow-globe-maker');
  assert.match(globe, /if \(edge\(1\) \|\| edge\(8\)\) closeModals\(\);/);
  assert.match(globe, /if \(edge\(9\)\) saveCurrent\(\);/);
  assert.match(globe, /if \(edge\(8\)\) \{ openGallery\(\);/);
  const star = read('star-maker');
  assert.match(star, /if \(edge\(9\)\) saveCurrent\(\);/);
  assert.match(star, /if \(edge\(8\)\) openGallery\(\);/);
});

test('Slime Lab hides potion tools in slime mode; long header hints never get cut off', () => {
  assert.match(read('slime-lab'), /\[hidden\] \{ display: none !important; \}/);
  ['slime-lab', 'star-maker'].forEach(g => assert.match(read(g), /@media \(max-width: 1600px\) \{ header \.hint \{ display: none; \} \}/, g));
});

test('Nail & Jewelry Studio nails stay inside the picture', () => {
  const NJ = require(path.join(ROOT, 'nail-jewelry-studio/engine.js'));
  NJ.NAIL_LAYOUT.forEach((L, i) => assert.ok(L.y - L.h / 2 >= 0, 'nail ' + i + ' top is on the canvas'));
});

test('new treats, flowers, charms, figures, and globe items are listed', () => {
  const BB = require(path.join(ROOT, 'boba-bakery/engine.js'));
  assert.ok(BB.TEAS.some(t => t.id === 'cocoa'));
  assert.ok(BB.TOPPINGS.some(t => t.id === 'marshmallow'));
  const FS = require(path.join(ROOT, 'flower-shop/engine.js'));
  assert.ok(FS.FLOWERS.some(f => f.id === 'snowdrop'));
  assert.ok(FS.CHARMS.some(c => c.id === 'heart'));
  const NJ = require(path.join(ROOT, 'nail-jewelry-studio/engine.js'));
  assert.ok(NJ.STICKERS.some(s => s.id === 'snowflake'));
  assert.match(read('slime-lab'), /id: 'snowflakes', name: 'Snowflake Charms'/);
  assert.match(read('slime-lab'), /id: 'snow', name: 'Snow Sugar'/);
  assert.match(read('star-maker'), /id: 'bunny', name: 'Moon Bunny'/);
  assert.match(read('snow-globe-maker'), /id: 'sled', name: 'Little Sled'/);
  assert.match(read('snow-globe-maker'), /id: 'cocoa', name: 'Cocoa Mug'/);
});
