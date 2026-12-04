// GB-16: Tessa's Creations unified home page.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const ogSrc = fs.readFileSync(path.join(ROOT, 'dev/othergames/othergames.js'), 'utf8');
const OG = require(path.join(ROOT, 'dev/othergames/othergames.js'));
const paint = fs.readFileSync(path.join(ROOT, 'swirl-paint/index.html'), 'utf8');
const bossa = fs.readFileSync(path.join(ROOT, 'bossa-beat-box/index.html'), 'utf8');
const sticker = fs.readFileSync(path.join(ROOT, 'sticker-studio/index.html'), 'utf8');
const pixel = fs.readFileSync(path.join(ROOT, 'pixel-art-maker/index.html'), 'utf8');
const boba = fs.readFileSync(path.join(ROOT, 'boba-bakery/index.html'), 'utf8');
const slimePage = fs.readFileSync(path.join(ROOT, 'slime-lab/index.html'), 'utf8');
const flower = fs.readFileSync(path.join(ROOT, 'flower-shop/index.html'), 'utf8');
const starPage = fs.readFileSync(path.join(ROOT, 'star-maker/index.html'), 'utf8');
const globePage = fs.readFileSync(path.join(ROOT, 'snow-globe-maker/index.html'), 'utf8');
const nails = fs.readFileSync(path.join(ROOT, 'nail-jewelry-studio/index.html'), 'utf8');

test("tessaCreations prepends Rublox and reuses OTHER_GAMES so new games show up automatically", () => {
  const list = OG.tessaCreations();
  assert.ok(Array.isArray(list) && list.length === OG.OTHER_GAMES.length + 1);
  assert.equal(list[0].id, 'rublox');
  assert.equal(list[0].name, 'Rublox');
  assert.equal(list[0].open, 'rublox');
  assert.match(list[0].tag, /Dream House|Museum|multiplayer/i);
  assert.ok(!OG.OTHER_GAMES.some(g => g.id === 'rublox'), 'Rublox stays out of the in-hub Other Games list');
  const ids = list.map(g => g.id);
  assert.ok(ids.includes('swirl-paint') && ids.includes('bossa-beat-box') && ids.includes('pixel-art-maker') && ids.includes('sticker-studio') && ids.includes('comic-maker') && ids.includes('boba-bakery') && ids.includes('slime-lab') && ids.includes('flower-shop') && ids.includes('star-maker') && ids.includes('nail-jewelry-studio') && ids.includes('snow-globe-maker'));
  const extra = OG.OTHER_GAMES.concat([{id:'future-game', name:'Future Game', emoji:'🎲', tag:'A placeholder.', href:'future-game/'}]);
  // the helper always reads OTHER_GAMES live, so adding an entry is enough
  const before = OG.OTHER_GAMES.length;
  OG.OTHER_GAMES.push({id:'future-game', name:'Future Game', emoji:'🎲', tag:'A placeholder.', href:'future-game/'});
  try {
    const next = OG.tessaCreations();
    assert.equal(next.length, before + 2);
    assert.equal(next[next.length - 1].id, 'future-game');
    assert.equal(OG.otherGameHref(next[next.length - 1]), 'future-game/');
  } finally {
    OG.OTHER_GAMES.pop();
  }
});

test('the landing is skipped for multiplayer join links and Rublox deep links', () => {
  const show = OG.tessaHomeShouldShow;
  assert.equal(show('https://example.com/rublox/'), true);
  assert.equal(show('https://example.com/rublox/index.html'), true);
  assert.equal(show('/index.html'), true);
  assert.equal(show('?v=123'), true);
  assert.equal(show('#tessa'), true);
  assert.equal(show('#creations'), true);
  assert.equal(show('#tessahome'), true);
  assert.equal(show('#rublox'), false);
  assert.equal(show('?app=rublox'), false);
  assert.equal(show('?app=rublox#tessa'), false);
  assert.equal(show('?join=KQZTA'), false);
  assert.equal(show('?join='), false);
  assert.equal(show('/index.html?join=ABCDE#tessa'), false);
  assert.equal(show('#home'), false);
  assert.equal(show('#games'), false);
  assert.equal(show('#othergames'), false);
  assert.equal(show('#dhtest=v6inside'), false);
  assert.equal(show('?v=123#rublox'), false);
});

test('badge helpers read existing saves and fall back gracefully when empty', () => {
  assert.equal(OG.tessaCoinCount({}), 0);
  assert.equal(OG.tessaCoinCount({ rubloxCoins: 1234 }), 1234);
  assert.equal(OG.tessaPetCount({}), 0);
  assert.equal(OG.tessaPetCount({ rubloxPets: { v: 1, pets: [{ id: 'a' }, { id: 'b' }] } }), 2);
  assert.equal(OG.tessaBossaLoopCount({}), 0);
  assert.equal(OG.tessaBossaLoopCount({ bossaBeatBoxV1: 'nope' }), 0);
  const grid = Array.from({ length: 6 }, () => Array(8).fill(0));
  assert.equal(OG.tessaBossaLoopCount({ bossaBeatBoxV1: { v: 1, name: 'Jam', bpm: 108, grid } }), 1);
  const rublox = OG.tessaBadgeHtml({ id: 'rublox' }, { coins: 1234, pets: 2 });
  assert.match(rublox, /1234/);
  assert.match(rublox, /2 pals/);
  const swirlEmpty = OG.tessaBadgeHtml({ id: 'swirl-paint' }, { swirl: 0 });
  assert.match(swirlEmpty, /Paint something/);
  const swirlSome = OG.tessaBadgeHtml({ id: 'swirl-paint' }, { swirl: 3 });
  assert.match(swirlSome, /3 paintings/);
  const bossaEmpty = OG.tessaBadgeHtml({ id: 'bossa-beat-box' }, { bossa: 0 });
  assert.match(bossaEmpty, /Make a beat/);
  const bossaSome = OG.tessaBadgeHtml({ id: 'bossa-beat-box' }, { bossa: 1 });
  assert.match(bossaSome, /1 loop/);
  assert.equal(OG.tessaStickerSceneCount({}), 0);
  assert.equal(OG.tessaStickerSceneCount({ stickerStudioV1: 'nope' }), 0);
  assert.equal(OG.tessaStickerSceneCount({ stickerStudioV1: { v: 1, scenes: [{ id: 'a' }, { id: 'b' }] } }), 2);
  assert.equal(OG.tessaStickerSceneCount({ stickerStudioV1: { id: 'solo', bg: 'meadow', items: [] } }), 1);
  const stickerEmpty = OG.tessaBadgeHtml({ id: 'sticker-studio' }, { sticker: 0 });
  assert.match(stickerEmpty, /Make a scene/);
  const stickerSome = OG.tessaBadgeHtml({ id: 'sticker-studio' }, { sticker: 2 });
  assert.match(stickerSome, /2 scenes/);
  const counts = OG.tessaCountsFromStore({ stickerStudioV1: { v: 1, scenes: [{ id: 'a' }] } });
  assert.equal(counts.sticker, 1);
  assert.equal(OG.tessaPixelArtCount({}), 0);
  const pixelArt = { id: 'p1', name: 'Star', size: 16, frames: [new Array(256).fill(null)], fps: 8 };
  assert.equal(OG.tessaPixelArtCount({ pixelArtMakerV1: { v: 1, arts: [pixelArt] } }), 1);
  const pixelEmpty = OG.tessaBadgeHtml({ id: 'pixel-art-maker' }, { pixel: 0 });
  assert.match(pixelEmpty, /Draw pixel art/);
  const pixelSome = OG.tessaBadgeHtml({ id: 'pixel-art-maker' }, { pixel: 3 });
  assert.match(pixelSome, /3 pixel arts/);
  assert.equal(OG.tessaCountsFromStore({ pixelArtMakerV1: { v: 1, arts: [pixelArt] } }).pixel, 1);
  assert.equal(OG.tessaComicCount({}), 0);
  const comicRec = { id: 'c1', title: 'Wow', layout: '3', panels: [{ bg: 'white', strokes: [], stickers: [], bubbles: [] }, { bg: 'white', strokes: [], stickers: [], bubbles: [] }, { bg: 'white', strokes: [], stickers: [], bubbles: [] }] };
  assert.equal(OG.tessaComicCount({ comicMakerV1: { v: 1, comics: [comicRec, comicRec] } }), 2);
  const comicEmpty = OG.tessaBadgeHtml({ id: 'comic-maker' }, { comic: 0 });
  assert.match(comicEmpty, /Make a comic/);
  const comicSome = OG.tessaBadgeHtml({ id: 'comic-maker' }, { comic: 2 });
  assert.match(comicSome, /2 comics/);
  assert.equal(OG.tessaBobaOrderCount({}), 0);
  assert.equal(OG.tessaBobaOrderCount({ bobaBakeryV1: 'nope' }), 0);
  assert.equal(OG.tessaBobaOrderCount({ bobaBakeryV1: { v: 1, ordersServed: 4, starsEarned: 4 } }), 4);
  assert.equal(OG.tessaBobaStarCount({ bobaBakeryV1: { v: 1, ordersServed: 4, starsEarned: 3 } }), 3);
  const bobaEmpty = OG.tessaBadgeHtml({ id: 'boba-bakery' }, { bobaOrders: 0, bobaStars: 0 });
  assert.match(bobaEmpty, /Open your cafe/);
  const bobaOrders = OG.tessaBadgeHtml({ id: 'boba-bakery' }, { bobaOrders: 2, bobaStars: 2 });
  assert.match(bobaOrders, /2 orders/);
  const bobaStarsOnly = OG.tessaBadgeHtml({ id: 'boba-bakery' }, { bobaOrders: 0, bobaStars: 3 });
  assert.match(bobaStarsOnly, /3 stars/);
  assert.equal(OG.tessaCountsFromStore({ bobaBakeryV1: { v: 1, ordersServed: 5, starsEarned: 5 } }).bobaOrders, 5);
  assert.equal(OG.tessaSlimeCount({}), 0);
  assert.equal(OG.tessaSlimePotionCount({ slimeLabV1: { v: 1, slimes: [], discovered: ['giggle'] } }), 1);
  assert.equal(OG.tessaSlimeCount({ slimeLabV1: { v: 1, slimes: [{ id: 's', name: 'Goop', base: 'glossy', colors: [], mixins: [] }], discovered: [] } }), 1);
  const slimeEmpty = OG.tessaBadgeHtml({ id: 'slime-lab' }, { slime: 0, slimePotions: 0 });
  assert.match(slimeEmpty, /Mix & brew/);
  const slimeSome = OG.tessaBadgeHtml({ id: 'slime-lab' }, { slime: 2, slimePotions: 3 });
  assert.match(slimeSome, /2 slimes/);
  assert.match(slimeSome, /3 potions/);
  assert.equal(OG.tessaFlowerBouquetCount({}), 0);
  assert.equal(OG.tessaFlowerBouquetCount({ flowerShopV1: 'nope' }), 0);
  assert.equal(OG.tessaFlowerBouquetCount({ flowerShopV1: { v: 1, bouquetsServed: 4, starsEarned: 8 } }), 4);
  assert.equal(OG.tessaFlowerStarCount({ flowerShopV1: { v: 1, bouquetsServed: 4, starsEarned: 8 } }), 8);
  const flowerEmpty = OG.tessaBadgeHtml({ id: 'flower-shop' }, { flowerBouquets: 0, flowerStars: 0 });
  assert.match(flowerEmpty, /Grow flowers/);
  const flowerSome = OG.tessaBadgeHtml({ id: 'flower-shop' }, { flowerBouquets: 2, flowerStars: 4 });
  assert.match(flowerSome, /2 bouquets/);
  const flowerStarsOnly = OG.tessaBadgeHtml({ id: 'flower-shop' }, { flowerBouquets: 0, flowerStars: 3 });
  assert.match(flowerStarsOnly, /3 stars/);
  assert.equal(OG.tessaCountsFromStore({ flowerShopV1: { v: 1, bouquetsServed: 5, starsEarned: 10 } }).flowerBouquets, 5);
  assert.equal(OG.tessaStarCount({}), 0);
  assert.equal(OG.tessaStarCount({ starMakerV1: { v: 1, skies: [{ id: 's', name: 'Moon Cat', theme: 'midnight', moon: 'full', figure: 'none', stars: [], lines: [] }] } }), 1);
  const starEmpty = OG.tessaBadgeHtml({ id: 'star-maker' }, { stars: 0 });
  assert.match(starEmpty, /Make a constellation/);
  const starSome = OG.tessaBadgeHtml({ id: 'star-maker' }, { stars: 2 });
  assert.match(starSome, /2 constellations/);
  assert.equal(OG.tessaNailLookCount({}), 0);
  assert.equal(OG.tessaNailLookCount({ nailJewelryV1: 'nope' }), 0);
  assert.equal(OG.tessaNailLookCount({ nailJewelryV1: { v: 1, gallery: [{ id: 'look-1', name: 'Sparkle' }] } }), 1);
  const nailEmpty = OG.tessaBadgeHtml({ id: 'nail-jewelry-studio' }, { nailLooks: 0 });
  assert.match(nailEmpty, /Get glam/);
  const nailSome = OG.tessaBadgeHtml({ id: 'nail-jewelry-studio' }, { nailLooks: 2 });
  assert.match(nailSome, /2 looks/);
  assert.equal(OG.tessaCountsFromStore({ nailJewelryV1: { v: 1, gallery: [{ id: 'a' }, { id: 'b' }] } }).nailLooks, 2);
});

test('the Rublox thumbnail drawer runs without a DOM', () => {
  const calls = [];
  const ctx = {
    createLinearGradient(){ return { addColorStop(){} }; },
    fillRect(...a){ calls.push(['fillRect', a]); },
    beginPath(){}, moveTo(){}, lineTo(){}, arc(){}, closePath(){}, fill(){}, stroke(){}, strokeRect(){},
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set lineCap(v){}
  };
  OG.drawRubloxThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({ id: 'rublox' }, ctx, 320, 200);
  assert.ok(calls.length >= 1);
});

test("index.html wires Tessa's Creations at the root, with a way back from the Rublox hub", () => {
  assert.match(html, /id="tessaHome"/);
  assert.match(html, /id="tcGrid"/);
  assert.match(html, /Tessa's Creations/);
  assert.match(html, /id="tessaHomeHero"/);
  assert.match(html, /id="ogTessaHome"/);
  assert.match(html, /function tessaHomeShouldShow\(/);
  assert.match(html, /function enterRublox\(/);
  assert.match(html, /function showTessaHome\(/);
  assert.match(html, /try \{ if \(typeof buildTessaHome === 'function'\) buildTessaHome\(\); \}/);
  assert.match(html, /syncTessaHomeFromLocation/);
  assert.match(html, /tessaHomeIsOpen\(\)\)\) askName/);
  assert.match(html, /root: tessaHome/);
  assert.match(html, /body\.tessahome-on header\.top,body\.tessahome-on main\{display:none!important\}/);
  assert.doesNotMatch(html, /rubloxTessaHome|rubloxCreationsKey/);
  const snippet = ogSrc.replace(/\n$/, '');
  assert.ok(html.includes(snippet), 'dev/othergames/othergames.js appears verbatim in index.html');
});

test("Swirl Paint, Bossa Beat Box, Pixel Art Maker, and Sticker Studio link back to Tessa's Home", () => {
  assert.equal((paint.match(/Tessa's Home/g) || []).length, 2);
  assert.match(paint, /href="\.\.\/"/);
  assert.doesNotMatch(paint, /Back to Rublox/);
  assert.equal((bossa.match(/Tessa's Home/g) || []).length, 1);
  assert.match(bossa, /href="\.\.\/"/);
  assert.doesNotMatch(bossa, /Back to Rublox/);
  assert.equal((sticker.match(/Tessa's Home/g) || []).length, 1);
  assert.match(sticker, /href="\.\.\/"/);
  assert.doesNotMatch(sticker, /Back to Rublox/);
  assert.ok((pixel.match(/Tessa's Home/g) || []).length >= 1);
  assert.match(pixel, /href="\.\.\/"/);
  assert.doesNotMatch(pixel, /Back to Rublox/);

  assert.equal((boba.match(/Tessa's Home/g) || []).length, 1);
  assert.match(boba, /href="\.\.\/"/);
  assert.doesNotMatch(boba, /Back to Rublox/);
  assert.ok((slimePage.match(/Tessa's Home/g) || []).length >= 1);
  assert.match(slimePage, /href="\.\.\/"/);
  assert.doesNotMatch(slimePage, /Back to Rublox/);
  assert.equal((flower.match(/Tessa's Home/g) || []).length, 1);
  assert.match(flower, /href="\.\.\/"/);
  assert.doesNotMatch(flower, /Back to Rublox/);
  assert.ok((starPage.match(/Tessa's Home/g) || []).length >= 1);
  assert.match(starPage, /href="\.\.\/"/);
  assert.doesNotMatch(starPage, /Back to Rublox/);
  assert.ok((globePage.match(/Tessa's Home/g) || []).length >= 1);
  assert.match(globePage, /href="\.\.\/"/);
  assert.doesNotMatch(globePage, /Back to Rublox/);
  assert.equal((nails.match(/Tessa's Home/g) || []).length, 1);
  assert.match(nails, /href="\.\.\/"/);
  assert.doesNotMatch(nails, /Back to Rublox/);
});
