// GB-14: Tessa's Art Gallery in Brightwhistle Museum.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../dev/museum/museum_logic.js');
const Art = require('../dev/dreamhouse/swirlart.js');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('Tessa Art Gallery has four frames inside the hall that do not overlap', () => {
  assert.ok(M.MU_GALLERY && M.MU_GALLERY.length === 4);
  M.MU_GALLERY.forEach(f => {
    assert.ok(f.id && f.name && Number.isFinite(f.x) && Number.isFinite(f.z));
    assert.ok(M.muInHall(f.x, f.z), f.id + ' should be inside the hall');
  });
  assert.equal(M.muGalleryOverlap(), false);
});

test('hanging Swirl Art uses an optional gallery key and never awards coins or exhibits', () => {
  const raw = {ver:1, found:['dino'], tokens:['owl-dino'], huntDone:false, visits:2, won:false, coins:8, gifts:[]};
  const st = M.muLoad(raw);
  assert.deepEqual(st.found, ['dino']);
  assert.deepEqual(st.tokens, ['owl-dino']);
  assert.equal(st.coins, 8);
  assert.deepEqual(st.gallery, {});

  const hung = M.muHangArt(st, 'gal-a', {sid:'playtest-tessa-swirl-1', name:'My Swirl Art', thumb:'data:image/png;base64,aaa'});
  assert.equal(hung.ok, true);
  assert.equal(hung.coins, 0);
  assert.equal(hung.state.coins, 8);
  assert.deepEqual(hung.state.found, ['dino']);
  assert.equal(hung.state.gallery['gal-a'].sid, 'playtest-tessa-swirl-1');
  assert.equal(hung.state.gallery['gal-a'].name, 'My Swirl Art');

  const again = M.muLoad(JSON.parse(JSON.stringify(hung.state)));
  assert.equal(again.gallery['gal-a'].sid, 'playtest-tessa-swirl-1');
  assert.deepEqual(again.found, ['dino']);
  assert.deepEqual(again.tokens, ['owl-dino']);

  const junk = M.muLoad({
    found: hung.state.found, tokens: hung.state.tokens, coins: hung.state.coins,
    gallery: {
      'nope': {sid:'x'},
      'gal-a': hung.state.gallery['gal-a'],
      'gal-b': {sid:'sample-cat', name:'Friendly Cat', sample:true}
    }
  });
  assert.equal(junk.gallery['nope'], undefined);
  assert.equal(junk.gallery['gal-b'].sid, 'sample-cat');
  assert.equal(junk.gallery['gal-a'].sid, 'playtest-tessa-swirl-1');

  assert.equal(M.muHangArt(st, 'nope', {sid:'x'}).why, 'unknown');
  assert.equal(M.muHangArt(st, 'gal-a', null).why, 'art');
});

test('walking up to a gallery frame offers hang or change, and samples are available', () => {
  const run = {phase:'hall'};
  const f = M.MU_GALLERY[0];
  const near = M.muNear(f.x, f.z, M.muFresh(), run);
  assert.equal(near.kind, 'gallery');
  assert.equal(near.hung, false);
  assert.match(near.act, /Hang Swirl Art/);

  const hung = M.muHangArt(null, f.id, Art.artRefFromSample('sample-sunny'));
  const near2 = M.muNear(f.x, f.z, hung.state, run);
  assert.equal(near2.kind, 'gallery');
  assert.equal(near2.hung, true);
  assert.match(near2.act, /Change this painting/);
  assert.equal(near2.name, 'Sunny Day');

  assert.equal(Art.SWIRL_SAMPLES.length, 3);
  assert.equal(Art.SWIRL_DB, 'swirlPaintLibrary');
  assert.equal(Art.SWIRL_STORE, 'drawings');
});

test('museum page wires the gallery picker, controls, and shared IndexedDB reader', () => {
  assert.match(html, /id="muArtPick"/);
  assert.match(html, /id="muArtX"/);
  assert.match(html, /href="swirl-paint\/"/);
  assert.match(html, /Tessa's Art Gallery/);
  assert.match(html, /function muOpenArtPicker/);
  assert.match(html, /function muHangOn/);
  assert.match(html, /kind:'gallery'/);
  assert.match(html, /E on a gallery frame: hang or change your Swirl Paint art/);
  assert.match(html, /Ⓧ on a gallery frame: hang or change your Swirl Paint art/);
  assert.match(html, /Tap 🖼\uFE0F on a gallery frame to hang or change your painting/);
  assert.ok(html.includes("const SWIRL_DB = 'swirlPaintLibrary'"));
  const logic = fs.readFileSync(path.join(__dirname, '..', 'dev/museum/museum_logic.js'), 'utf8').replace(/\n$/, '');
  const runtime = fs.readFileSync(path.join(__dirname, '..', 'dev/museum/runtime.js'), 'utf8').replace(/\n$/, '');
  assert.ok(html.includes(logic), 'museum_logic.js is in index.html verbatim');
  assert.ok(html.includes(runtime), 'runtime.js is in index.html verbatim');
});
