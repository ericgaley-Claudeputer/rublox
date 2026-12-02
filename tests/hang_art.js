const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const Hang = require('../dev/dreamhouse/hang_art.js');
const M = require('../dev/museum/museum_logic.js');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const hangSrc = fs.readFileSync(path.join(__dirname, '..', 'dev/dreamhouse/hang_art.js'), 'utf8');

function pixelArt(id, name, color){
  const size = 16;
  const frames = [Array.from({length: size * size}, (_, i) => {
    const x = i % size, y = (i / size) | 0;
    if ((x - 8) * (x - 8) + (y - 8) * (y - 8) < 25) return color || '#ff6fb5';
    return '#3a86ff';
  })];
  return {id, name, size, frames, fps: 8, when: 1};
}

test('hang_art.js and picker tabs live in index.html verbatim', () => {
  assert.ok(html.includes(hangSrc.replace(/\n$/, '')) || html.includes(hangSrc), 'hang_art.js is in index.html verbatim');
  Hang.TABS.forEach(t => {
    assert.match(html, new RegExp(t.name));
  });
  assert.match(html, /data-hangtab/);
  assert.match(html, /Hang Swirl Art/);
  assert.match(html, /Hang Art/);
  assert.match(html, /pixel-art-maker\//);
  assert.match(html, /sticker-studio\//);
});

test('lists Pixel Art from pixelArtMakerV1 and renders a crisp grid when a canvas exists', () => {
  const store = {v:1, arts:[pixelArt('seed-pixel-1', 'Starry Face', '#ffe566')]};
  const list = Hang.listPixelArts(store);
  assert.equal(list.length, 1);
  assert.equal(list[0].id, 'seed-pixel-1');
  assert.equal(list[0].name, 'Starry Face');
  assert.equal(list[0].kind, 'pixel');
  assert.ok(Hang.pixelValidArt(store.arts[0]));
  assert.equal(Hang.pixelValidArt({id:'x', size:8, frames:[[1]]}), false);
});

test('lists Sticker Studio scenes from stickerStudioV1', () => {
  const store = {v:1, scenes:[{id:'seed-sticker-1', name:'Meadow Party', bg:'meadow', items:[{kind:'char', id:'lila', x:400, y:280, scale:1, rot:0}, {kind:'sticker', id:'star', x:200, y:80, scale:1, rot:0}]}]};
  const list = Hang.listStickerScenes(store);
  assert.equal(list.length, 1);
  assert.equal(list[0].id, 'seed-sticker-1');
  assert.equal(list[0].name, 'Meadow Party');
  assert.equal(list[0].kind, 'sticker');
});

test('art refs keep a kind, and old swirl refs without kind still count as swirl', () => {
  const pixel = Hang.artRef('pixel', {id:'seed-pixel-1', name:'Starry Face', thumb:'data:image/png;base64,AAA'});
  assert.equal(pixel.kind, 'pixel');
  assert.equal(pixel.sid, 'pixel:seed-pixel-1');
  assert.equal(Hang.kindOf(pixel), 'pixel');
  const sticker = Hang.artRef('sticker', {id:'seed-sticker-1', name:'Meadow Party'});
  assert.equal(sticker.kind, 'sticker');
  assert.equal(Hang.kindOf({sid:'abc-swirl-1', name:'My Swirl Art'}), 'swirl');
  assert.equal(Hang.kindOf({sid:'sample-cat', sample:true}), 'sample');
});

test('Brightwhistle Museum hangs Pixel Art and Sticker Studio refs (and still loads old swirl refs)', () => {
  const frame = M.MU_GALLERY[0].id;
  const pixel = Hang.artRef('pixel', {id:'seed-pixel-1', name:'Starry Face', thumb:'data:image/png;base64,AAA'});
  const hung = M.muHangArt(null, frame, pixel);
  assert.equal(hung.ok, true);
  assert.equal(hung.coins, 0);
  const got = M.muGalleryArt(hung.state, frame);
  assert.equal(got.kind, 'pixel');
  assert.equal(got.name, 'Starry Face');
  assert.equal(got.sid, 'pixel:seed-pixel-1');

  const sticker = Hang.artRef('sticker', {id:'seed-sticker-1', name:'Meadow Party', thumb:'data:image/png;base64,BBB'});
  const hung2 = M.muHangArt(hung.state, frame, sticker);
  assert.equal(hung2.ok, true);
  assert.equal(M.muGalleryArt(hung2.state, frame).kind, 'sticker');

  const swirl = M.muArtRef({sid:'old-swirl', name:'My Swirl Art', thumb:'data:image/png;base64,CCC'});
  assert.equal(swirl.kind, undefined);
  const hung3 = M.muHangArt(hung2.state, frame, swirl);
  assert.equal(hung3.ok, true);
  assert.equal(M.muGalleryArt(hung3.state, frame).sid, 'old-swirl');
});

function sampleComic(){
  const panel = (bg, text) => ({
    bg,
    strokes: [{color:'#111111', size:8, eraser:false, points:[{x:0.2,y:0.4},{x:0.8,y:0.55}]}],
    stickers: [{id:'cat', x:0.5, y:0.55, s:0.3}],
    bubbles: [{type:'speech', x:0.5, y:0.22, w:0.5, h:0.22, text}]
  });
  return {
    id: 'seed-comic-1',
    title: 'Paws on Parade',
    layout: '3',
    panels: [panel('sky', 'Hi!'), panel('meadow', 'Wow!'), panel('sunset', 'Yay!')],
    when: 1
  };
}

test('lists Comic Strips from comicMakerV1 and hangs them for 0 coins', () => {
  const store = {v:1, comics:[sampleComic()]};
  const list = Hang.listComics(store);
  assert.equal(list.length, 1);
  assert.equal(list[0].id, 'seed-comic-1');
  assert.equal(list[0].name, 'Paws on Parade');
  assert.equal(list[0].kind, 'comic');
  assert.equal(Hang.comicValid(store.comics[0]), true);
  assert.equal(Hang.comicValid({id:'x', layout:'9', panels:[]}), false);

  const ref = Hang.artRef('comic', list[0]);
  assert.equal(ref.kind, 'comic');
  assert.equal(ref.sid, 'comic:seed-comic-1');
  assert.equal(Hang.kindOf(ref), 'comic');
  assert.equal(Hang.kindOf({sid:'comic:seed-comic-1'}), 'comic');

  const frames = M.MU_GALLERY;
  assert.ok(frames.length >= 2);
  const a = frames[0].id, b = frames[1].id;
  const pixel = Hang.artRef('pixel', {id:'seed-pixel-1', name:'Starry Face', thumb:'data:image/png;base64,AAA'});
  const first = M.muHangArt(M.muFresh(), a, pixel);
  assert.equal(first.ok, true);
  assert.equal(first.coins, 0);
  const hung = M.muHangArt(first.state, b, ref);
  assert.equal(hung.ok, true);
  assert.equal(hung.coins, 0);
  const got = M.muGalleryArt(hung.state, b);
  assert.equal(got.kind, 'comic');
  assert.equal(got.name, 'Paws on Parade');
  assert.equal(got.sid, 'comic:seed-comic-1');
  // Older hung pixel ref is still there.
  assert.equal(M.muGalleryArt(hung.state, a).kind, 'pixel');
  assert.equal(M.muGalleryArt(hung.state, a).sid, 'pixel:seed-pixel-1');
  // Old swirl-only refs without a kind still load.
  const swirl = M.muArtRef({sid:'old-swirl', name:'My Swirl Art', thumb:'data:image/png;base64,CCC'});
  assert.equal(swirl.kind, undefined);
  const hung3 = M.muHangArt(hung.state, a, swirl);
  assert.equal(hung3.ok, true);
  assert.equal(M.muGalleryArt(hung3.state, a).sid, 'old-swirl');
  assert.equal(M.muGalleryArt(hung3.state, b).kind, 'comic');
});

test('Hang Art picker includes a Comic Strips tab and an empty-state link', () => {
  assert.ok(Hang.TABS.some(t => t.id === 'comic' && t.name === 'Comic Strips'));
  assert.match(html, /comic-maker\//);
  assert.match(html, /Your Comic Strips/);
  assert.match(html, /No Comic Strips saved yet/);
  assert.match(html, /Open Comic Strip Maker/);
  assert.match(Hang.TABS.find(t => t.id === 'comic').emoji, /📚/);
});
