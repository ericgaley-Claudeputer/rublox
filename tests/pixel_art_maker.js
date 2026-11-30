// GB-19: Pixel Art Maker standalone creation.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(ROOT, 'pixel-art-maker/index.html'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const OG = require(path.join(ROOT, 'dev/othergames/othergames.js'));

function loadPixel() {
  const a = page.indexOf('// ----- BEGIN PIXEL_ART -----');
  const b = page.indexOf('// ----- END PIXEL_ART -----');
  assert.ok(a >= 0 && b > a, 'PIXEL_ART helpers are marked for tests');
  const keys = ['PIXEL_SIZES','PIXEL_DEFAULT_SIZE','PIXEL_STORAGE_KEY','PIXEL_EXPORT_SCALE','PIXEL_PALETTE','pixelBlank','pixelAt','pixelMirrorX','pixelPaint','pixelFloodFill','pixelResize','pixelParseStore','pixelCountArts','pixelExportCanvas','pixelValidArt','pixelNewArt','pixelSame'];
  const ctx = { Math, Array };
  vm.runInNewContext(
    page.slice(a, b + '// ----- END PIXEL_ART -----'.length)
      + '\n' + keys.map(k => 'this.' + k + '=' + k + ';').join(''),
    ctx
  );
  return ctx;
}

test('Pixel Art Maker is self-contained and wired for mouse, touch, and Xbox', () => {
  assert.match(page, /<title>Pixel Art Maker<\/title>/);
  assert.match(page, /viewport-fit=cover/);
  assert.match(page, /width=device-width/);
  assert.match(page, /100dvh/);
  assert.match(page, /🏠 Tessa's Home/);
  assert.match(page, /href="\.\.\/"/);
  assert.match(page, /pointerdown/);
  assert.match(page, /touch-action:\s*none/);
  assert.match(page, /getGamepads/);
  assert.match(page, /edge\(0\)/); // A draws
  assert.match(page, /edge\(2\)/); // X erases
  assert.match(page, /edge\(3\)/); // Y plays
  assert.match(page, /edge\(1\).*location\.href = '\.\.\//);
  assert.doesNotMatch(page, /src="[^"]+\.(png|jpg|js|css|mp3|wav|ogg)"/);
  assert.doesNotMatch(page, /Obby\.|GAMES|setCoins|buildGames/);
  assert.doesNotMatch(page, /disney|pokemon|barbie|mario|nintendo|fortnite/i);
  for (const id of ['pencilBtn','eraserBtn','bucketBtn','eyedropBtn','mirrorBtn','undoBtn','redoBtn','clearBtn','saveBtn','galleryBtn','downloadBtn','gridBtn','addFrame','dupFrame','delFrame','onionBtn','playBtn','fps','art','homeLink']) {
    assert.match(page, new RegExp('id="' + id + '"'));
  }
  assert.match(page, /data-size="16"/);
  assert.match(page, /data-size="24"/);
  assert.match(page, /data-size="32"/);
});

test('pixelArtMakerV1 is an optional gallery key and defaults stay empty', () => {
  const { PIXEL_STORAGE_KEY, pixelParseStore, pixelCountArts, pixelNewArt, pixelValidArt } = loadPixel();
  assert.equal(PIXEL_STORAGE_KEY, 'pixelArtMakerV1');
  assert.equal(pixelParseStore(undefined).arts.length, 0);
  assert.equal(pixelParseStore('nope').arts.length, 0);
  assert.equal(pixelCountArts(null), 0);
  const art = pixelNewArt(16);
  assert.equal(art.size, 16);
  assert.equal(art.frames.length, 1);
  assert.ok(pixelValidArt(art));
  assert.equal(pixelCountArts({ v: 1, arts: [art, { size: 3, frames: [] }] }), 1);
});

test('grid sizes, paint, mirror, flood fill, and resize keep pixels crisp', () => {
  const P = loadPixel();
  assert.deepEqual([...P.PIXEL_SIZES], [16, 24, 32]);
  assert.equal(P.PIXEL_DEFAULT_SIZE, 16);
  assert.equal(P.PIXEL_EXPORT_SCALE, 16);
  assert.ok(P.PIXEL_PALETTE.length >= 12);
  const blank = P.pixelBlank(16);
  assert.equal(blank.length, 256);
  assert.equal(P.pixelAt(blank, 16, 0, 0), null);
  let pix = P.pixelPaint(blank, 16, 2, 4, '#ff4d6d', false);
  assert.equal(P.pixelAt(pix, 16, 2, 4), '#ff4d6d');
  assert.equal(P.pixelAt(pix, 16, 13, 4), null);
  pix = P.pixelPaint(blank, 16, 2, 4, '#ff4d6d', true);
  assert.equal(P.pixelAt(pix, 16, 2, 4), '#ff4d6d');
  assert.equal(P.pixelAt(pix, 16, P.pixelMirrorX(2, 16), 4), '#ff4d6d');
  assert.equal(P.pixelMirrorX(0, 16), 15);

  const field = P.pixelBlank(8);
  field[0] = '#00b4d8'; field[1] = '#00b4d8'; field[8] = '#00b4d8';
  const filled = P.pixelFloodFill(field, 8, 0, 0, '#ffd60a', false);
  assert.equal(P.pixelAt(filled, 8, 0, 0), '#ffd60a');
  assert.equal(P.pixelAt(filled, 8, 1, 0), '#ffd60a');
  assert.equal(P.pixelAt(filled, 8, 0, 1), '#ffd60a');
  assert.equal(P.pixelAt(filled, 8, 2, 0), null);

  const grown = P.pixelResize(pix, 16, 32);
  assert.equal(grown.length, 1024);
  const ox = Math.floor((32 - 16) / 2);
  assert.equal(P.pixelAt(grown, 32, 2 + ox, 4 + ox), '#ff4d6d');
  const ex = P.pixelExportCanvas(pix, 16, 16, {});
  assert.equal(ex.width, 256);
  assert.equal(ex.height, 256);
  assert.equal(P.PIXEL_EXPORT_SCALE * 16, 256);
});

test('Pixel Art Maker is listed on Tessa\'s Creations with a live save badge', () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'pixel-art-maker');
  assert.ok(g);
  assert.equal(g.name, 'Pixel Art Maker');
  assert.equal(OG.otherGameHref(g), 'pixel-art-maker/');
  assert.match(g.tag, /pixel|animat/i);
  assert.ok(fs.existsSync(path.join(ROOT, 'pixel-art-maker/index.html')));
  assert.equal(typeof OG.drawPixelArtThumb, 'function');
  assert.equal(OG.tessaPixelArtCount({}), 0);
  assert.equal(OG.tessaPixelArtCount({ pixelArtMakerV1: 'nope' }), 0);
  const art = { id: 'a', name: 'Star', size: 16, frames: [new Array(256).fill(null)], fps: 8 };
  assert.equal(OG.tessaPixelArtCount({ pixelArtMakerV1: { v: 1, arts: [art, art] } }), 2);
  const empty = OG.tessaBadgeHtml({ id: 'pixel-art-maker' }, { pixel: 0 });
  assert.match(empty, /Draw pixel art/);
  const some = OG.tessaBadgeHtml({ id: 'pixel-art-maker' }, { pixel: 2 });
  assert.match(some, /2 pixel arts/);
  const counts = OG.tessaCountsFromStore({ pixelArtMakerV1: { v: 1, arts: [art] } });
  assert.equal(counts.pixel, 1);
  const calls = [];
  const ctx = {
    createLinearGradient(){ return { addColorStop(){} }; },
    fillRect(...a){ calls.push(['fillRect', a]); },
    beginPath(){}, moveTo(){}, lineTo(){}, arc(){}, closePath(){}, fill(){}, stroke(){}, strokeRect(){},
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set lineCap(v){}
  };
  OG.drawPixelArtThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({ id: 'pixel-art-maker' }, ctx, 320, 200);
  assert.ok(calls.length >= 1);
  assert.match(html, /id: 'pixel-art-maker'/);
  assert.match(html, /pixelArtMakerV1/);
});
