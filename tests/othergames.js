// GB-9: Other Games hub section + hosted Swirl Paint.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const ogSrc = fs.readFileSync(path.join(ROOT, 'dev/othergames/othergames.js'), 'utf8');
const paint = fs.readFileSync(path.join(ROOT, 'swirl-paint/index.html'), 'utf8');
const OG = require(path.join(ROOT, 'dev/othergames/othergames.js'));

test('OTHER_GAMES is a data list so more games can be added later', () => {
  assert.ok(Array.isArray(OG.OTHER_GAMES) && OG.OTHER_GAMES.length >= 1);
  const ids = new Set();
  OG.OTHER_GAMES.forEach(g => {
    assert.ok(g.id && g.name && g.tag && g.emoji);
    assert.ok(g.tag.length > 8 && g.tag.length < 140, 'one-line blurb');
    assert.doesNotMatch(g.name + g.tag, /disney|pokemon|barbie|mario|nintendo|fortnite/i);
    assert.equal(ids.has(g.id), false);
    ids.add(g.id);
    const href = OG.otherGameHref(g);
    assert.match(href, /^[a-z0-9-]+\/$/);
    assert.ok(fs.existsSync(path.join(ROOT, href, 'index.html')), href + ' is hosted in the repo');
  });
  // adding a game is just another entry
  const extra = OG.OTHER_GAMES.concat([{id:'future-game', name:'Future Game', emoji:'🎲', tag:'A placeholder.', href:'future-game/'}]);
  assert.equal(extra.length, OG.OTHER_GAMES.length + 1);
  assert.equal(OG.otherGameHref(extra[extra.length - 1]), 'future-game/');
});

test('the list includes Swirl Paint and the hub section is wired for mouse, touch and pad', () => {
  const sp = OG.OTHER_GAMES.find(g => g.id === 'swirl-paint');
  assert.ok(sp);
  assert.equal(sp.name, 'Swirl Paint');
  assert.match(sp.tag, /swirl/i);
  assert.equal(OG.otherGameHref(sp), 'swirl-paint/');

  assert.match(html, /id="othergames"/);
  assert.match(html, /id="ogGrid"/);
  assert.match(html, /🎲 Other Games/);
  assert.match(html, /data-go="othergames"/);
  assert.match(html, /function buildOtherGames\(/);
  assert.match(html, /try \{ buildOtherGames\(\); \}/);
  // play control is a real link so the existing page pad map (A to open, B back/home) can focus it
  assert.match(html, /<a class="big green" href="/);
  assert.match(html, /card\.setAttribute\('data-gp', ''\)/);
  // not an in-engine GAMES mode (would require Obby.play + mode_controls)
  assert.doesNotMatch(html.slice(html.indexOf('const GAMES = ['), html.indexOf('\n];', html.indexOf('const GAMES = ['))), /swirl-paint/);
  // no new required save keys
  assert.doesNotMatch(html, /rubloxOtherGames|rubloxSwirl/);
  const snippet = ogSrc.replace(/\n$/, '');
  assert.ok(html.includes(snippet), 'dev/othergames/othergames.js appears verbatim in index.html');
});

test('Swirl Paint is hosted standalone under swirl-paint/ and links back to Rublox', () => {
  assert.match(paint, /<title>Swirl Paint<\/title>/);
  assert.match(paint, /viewport-fit=cover/);
  assert.match(paint, /width=device-width/);
  assert.match(paint, /touch-action:\s*none/);
  assert.match(paint, /pointerdown/);
  assert.equal((paint.match(/Tessa's Home/g) || []).length, 2);
  assert.match(paint, /href="\.\.\/"/);
  assert.match(paint, /🌀|spiral|Swirl Smudge|spiralSpeed|data-t="spiral"/);
  assert.match(paint, /id="undo"/);
  assert.match(paint, /id="clear"/);
  assert.match(paint, /id="save"/);
  assert.match(paint, /id="size"/);
  // self-contained: no missing relative images or scripts
  assert.doesNotMatch(paint, /src="[^"]+\.(png|jpg|js|css)"/);
  // does not depend on Rublox globals
  assert.doesNotMatch(paint, /Obby\.|GAMES|setCoins|buildGames/);
  const colors = paint.match(/const COLORS = \[([^\]]+)\]/);
  assert.ok(colors);
  assert.ok(colors[1].split(',').length >= 10);
});

test('the thumbnail drawer runs without a DOM', () => {
  const calls = [];
  const ctx = {
    createLinearGradient(){ return { addColorStop(){} }; },
    fillRect(...a){ calls.push(['fillRect', a]); },
    beginPath(){}, moveTo(){}, lineTo(){}, arc(){}, closePath(){}, fill(){}, stroke(){}, strokeRect(){},
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set lineCap(v){}
  };
  OG.drawSwirlPaintThumb(ctx, 320, 200);
  assert.ok(calls.length >= 1);
});

test("hero actions use a wrapping flex/grid and Swirl Paint keeps Tessa's Home clear of tools", () => {
  assert.match(html, /class="hero-actions"/);
  assert.match(html, /\.hero-actions\{display:flex;flex-wrap:wrap/);
  assert.match(html, /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  // Color of the day sits at the bottom so it cannot cover the header Back link or tools
  assert.match(paint, /id="stage"[\s\S]*id="cotdPop"/);
  assert.match(paint, /#cotdPop \{[^}]*position:absolute/);
  assert.match(paint, /#cotdPop \{[^}]*top:12px/);
  assert.doesNotMatch(paint, /#cotdPop \{[^}]*top:18px/);
  assert.match(paint, /body:has\(#home:not\(\[style\*="display: none"\]\)\) header \{ visibility:hidden/);
});

test('the list includes Bossa Beat Box hosted under bossa-beat-box/', () => {
  const b = OG.OTHER_GAMES.find(g => g.id === 'bossa-beat-box');
  assert.ok(b);
  assert.equal(b.name, 'Bossa Beat Box');
  assert.match(b.tag, /bossa|beat|critter/i);
  assert.equal(OG.otherGameHref(b), 'bossa-beat-box/');
  const game = fs.readFileSync(path.join(ROOT, 'bossa-beat-box/index.html'), 'utf8');
  const engine = fs.readFileSync(path.join(ROOT, 'bossa-beat-box/engine.js'), 'utf8');
  assert.ok(game.includes(engine.replace(/\n$/, '')), 'engine.js is inlined in the game page');
  assert.match(game, /<title>Bossa Beat Box<\/title>/);
  assert.match(game, /viewport-fit=cover/);
  assert.match(game, /width=device-width/);
  assert.match(game, /100dvh/);
  assert.match(game, /Tessa's Home/);
  assert.match(game, /href="\.\.\/"/);
  assert.match(game, /Chill Bossa Guitar/);
  assert.match(game, /Cozy Piano/);
  assert.match(game, /Marimba/);
  assert.match(game, /Sparkle Synth/);
  assert.match(game, /Soft Drums|Shaker/);
  assert.match(game, /Bossa Breeze/);
  assert.match(game, /Starry Lullaby/);
  assert.match(game, /Arcade Hop/);
  assert.match(game, /Kalimba/);
  assert.match(game, /Warm Bass/);
  assert.match(game, /Steel Drum/);
  assert.match(game, /Bell Flute/);
  assert.match(game, /Tropical Sunset/);
  assert.match(game, /Cozy Cafe/);
  assert.match(game, /Critter Party/);
  assert.match(game, /localStorage/);
  assert.match(game, /getGamepads/);
  assert.doesNotMatch(game, /src="[^"]+\.(png|jpg|js|css)"/);
  assert.doesNotMatch(game, /Obby\.|GAMES|setCoins|buildGames/);
  assert.doesNotMatch(game, /disney|pokemon|barbie|mario|nintendo|fortnite/i);
});

test('the Bossa Beat Box thumbnail drawer runs without a DOM', () => {
  const calls = [];
  const ctx = {
    createLinearGradient(){ return { addColorStop(){} }; },
    fillRect(...a){ calls.push(['fillRect', a]); },
    beginPath(){}, moveTo(){}, lineTo(){}, arc(){}, ellipse(){}, closePath(){}, fill(){}, stroke(){}, strokeRect(){}, fillText(){},
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set lineCap(v){}, set font(v){}, set textAlign(v){}
  };
  OG.drawBossaBeatThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({id:'bossa-beat-box'}, ctx, 320, 200);
  assert.ok(calls.length >= 1);
});


test('the list includes Sticker Studio hosted under sticker-studio/', () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'sticker-studio');
  assert.ok(g);
  assert.equal(g.name, 'Sticker Studio');
  assert.equal(g.emoji, '🎀');
  assert.match(g.tag, /dress|sticker|scene/i);
  assert.equal(OG.otherGameHref(g), 'sticker-studio/');
  const game = fs.readFileSync(path.join(ROOT, 'sticker-studio/index.html'), 'utf8');
  const engine = fs.readFileSync(path.join(ROOT, 'sticker-studio/engine.js'), 'utf8');
  assert.ok(game.includes(engine.replace(/\n$/, '')), 'engine.js is inlined in the game page');
  assert.match(game, /<title>Sticker Studio<\/title>/);
  assert.match(game, /viewport-fit=cover/);
  assert.match(game, /100dvh/);
  assert.match(game, /Tessa's Home/);
  assert.match(game, /href="\.\.\/"/);
  assert.match(game, /Sunny Meadow/);
  assert.match(game, /stickerStudioV1/);
  assert.doesNotMatch(game, /src="[^"]+\.(png|jpg|js|css)"/);
  assert.doesNotMatch(html.slice(html.indexOf('const GAMES = ['), html.indexOf('\n];', html.indexOf('const GAMES = ['))), /sticker-studio/);
});

test('the Sticker Studio thumbnail drawer runs without a DOM', () => {
  const calls = [];
  const ctx = {
    createLinearGradient(){ return { addColorStop(){} }; },
    fillRect(...a){ calls.push(['fillRect', a]); },
    beginPath(){}, moveTo(){}, lineTo(){}, arc(){}, closePath(){}, fill(){}, stroke(){}, strokeRect(){}, fillText(){},
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set lineCap(v){}, set font(v){}, set textAlign(v){}
  };
  OG.drawStickerStudioThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({id:'sticker-studio'}, ctx, 320, 200);
  assert.ok(calls.length >= 1);
});

test('the list includes Pixel Art Maker hosted under pixel-art-maker/', () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'pixel-art-maker');
  assert.ok(g);
  assert.equal(g.name, 'Pixel Art Maker');
  assert.equal(OG.otherGameHref(g), 'pixel-art-maker/');
  const game = fs.readFileSync(path.join(ROOT, 'pixel-art-maker/index.html'), 'utf8');
  assert.match(game, /<title>Pixel Art Maker<\/title>/);
  assert.match(game, /viewport-fit=cover/);
  assert.match(game, /100dvh/);
  assert.match(game, /Tessa's Home/);
  assert.match(game, /href="\.\.\/"/);
  assert.match(game, /pixelArtMakerV1/);
  assert.match(game, /getGamepads/);
  assert.doesNotMatch(game, /src="[^"]+\.(png|jpg|js|css)"/);
});

test('the Pixel Art Maker thumbnail drawer runs without a DOM', () => {
  const calls = [];
  const ctx = {
    createLinearGradient(){ return { addColorStop(){} }; },
    fillRect(...a){ calls.push(['fillRect', a]); },
    beginPath(){}, moveTo(){}, lineTo(){}, arc(){}, closePath(){}, fill(){}, stroke(){}, strokeRect(){},
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set lineCap(v){}
  };
  OG.drawPixelArtThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({id:'pixel-art-maker'}, ctx, 320, 200);
  assert.ok(calls.length >= 1);
});


test('the list includes Comic Strip Maker hosted under comic-maker/', () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'comic-maker');
  assert.ok(g);
  assert.equal(g.name, 'Comic Strip Maker');
  assert.equal(OG.otherGameHref(g), 'comic-maker/');
  const game = fs.readFileSync(path.join(ROOT, 'comic-maker/index.html'), 'utf8');
  assert.match(game, /<title>Comic Strip Maker<\/title>/);
  assert.match(game, /viewport-fit=cover/);
  assert.match(game, /100dvh/);
  assert.match(game, /Tessa's Home/);
  assert.match(game, /href="\.\.\/"/);
  assert.match(game, /comicMakerV1/);
  assert.match(game, /getGamepads/);
  assert.doesNotMatch(game, /src="[^"]+\.(png|jpg|js|css)"/);
});

test('the Comic Strip Maker thumbnail drawer runs without a DOM', () => {
  const calls = [];
  const ctx = {
    createLinearGradient(){ return { addColorStop(){} }; },
    fillRect(...a){ calls.push(['fillRect', a]); },
    beginPath(){}, moveTo(){}, lineTo(){}, arc(){}, ellipse(){}, closePath(){}, fill(){}, stroke(){}, strokeRect(){}, fillText(){},
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set lineCap(v){}, set font(v){}, set textAlign(v){}, set textBaseline(v){}
  };
  OG.drawComicMakerThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({id:'comic-maker'}, ctx, 320, 200);
  assert.ok(calls.length >= 1);
});

test('the list includes Boba & Bakery hosted under boba-bakery/', () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'boba-bakery');
  assert.ok(g);
  assert.equal(g.name, 'Boba & Bakery');
  assert.equal(g.emoji, '🧋');
  assert.match(g.tag, /boba|bakery|treat|cafe|rush/i);
  assert.equal(OG.otherGameHref(g), 'boba-bakery/');
  const game = fs.readFileSync(path.join(ROOT, 'boba-bakery/index.html'), 'utf8');
  const engine = fs.readFileSync(path.join(ROOT, 'boba-bakery/engine.js'), 'utf8');
  assert.ok(game.includes(engine.replace(/\n$/, '')), 'engine.js is inlined in the game page');
  assert.match(game, /<title>Boba &amp; Bakery<\/title>/);
  assert.match(game, /viewport-fit=cover/);
  assert.match(game, /100dvh/);
  assert.match(game, /Tessa's Home/);
  assert.match(game, /href="\.\.\/"/);
  assert.match(game, /Milk Tea/);
  assert.match(game, /bobaBakeryV1/);
  assert.doesNotMatch(game, /src="[^"]+\.(png|jpg|js|css)"/);
  assert.doesNotMatch(html.slice(html.indexOf('const GAMES = ['), html.indexOf('\n];', html.indexOf('const GAMES = ['))), /boba-bakery/);
});

test('the Boba & Bakery thumbnail drawer runs without a DOM', () => {
  const calls = [];
  const ctx = {
    createLinearGradient(){ return { addColorStop(){} }; },
    fillRect(...a){ calls.push(['fillRect', a]); },
    beginPath(){}, moveTo(){}, lineTo(){}, quadraticCurveTo(){}, arc(){}, closePath(){}, fill(){}, stroke(){}, strokeRect(){}, fillText(){},
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set lineCap(v){}, set font(v){}, set textAlign(v){}
  };
  OG.drawBobaBakeryThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({id:'boba-bakery'}, ctx, 320, 200);
  assert.ok(calls.length >= 1);
});


test('the list includes Slime & Potion Lab hosted under slime-lab/', () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'slime-lab');
  assert.ok(g);
  assert.equal(g.name, 'Slime & Potion Lab');
  assert.equal(OG.otherGameHref(g), 'slime-lab/');
  const game = fs.readFileSync(path.join(ROOT, 'slime-lab/index.html'), 'utf8');
  assert.match(game, /<title>Slime &amp; Potion Mixing Lab<\/title>/);
  assert.match(game, /viewport-fit=cover/);
  assert.match(game, /100dvh/);
  assert.match(game, /Tessa's Home/);
  assert.match(game, /href="\.\.\/"/);
  assert.match(game, /slimeLabV1/);
  assert.match(game, /getGamepads/);
  assert.doesNotMatch(game, /src="[^"]+\.(png|jpg|js|css)"/);
});

test('the Slime & Potion Lab thumbnail drawer runs without a DOM', () => {
  const calls = [];
  const ctx = {
    createLinearGradient(){ return { addColorStop(){} }; },
    fillRect(...a){ calls.push(['fillRect', a]); },
    beginPath(){}, moveTo(){}, lineTo(){}, quadraticCurveTo(){}, arc(){}, ellipse(){}, closePath(){}, fill(){}, stroke(){}, strokeRect(){}, fillText(){},
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set lineCap(v){}, set font(v){}, set textAlign(v){}
  };
  OG.drawSlimeLabThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({id:'slime-lab'}, ctx, 320, 200);
  assert.ok(calls.length >= 1);
});

test('the list includes Flower Shop hosted under flower-shop/', () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'flower-shop');
  assert.ok(g);
  assert.equal(g.name, 'Flower Shop');
  assert.equal(g.emoji, '🌸');
  assert.match(g.tag, /flower|bouquet|garden| pal/i);
  assert.equal(OG.otherGameHref(g), 'flower-shop/');
  const game = fs.readFileSync(path.join(ROOT, 'flower-shop/index.html'), 'utf8');
  const engine = fs.readFileSync(path.join(ROOT, 'flower-shop/engine.js'), 'utf8');
  assert.ok(game.includes(engine.replace(/\n$/, '')), 'engine.js is inlined in the game page');
  assert.match(game, /<title>Flower Shop<\/title>/);
  assert.match(game, /viewport-fit=cover/);
  assert.match(game, /100dvh/);
  assert.match(game, /Tessa's Home/);
  assert.match(game, /href="\.\.\/"/);
  assert.match(game, /Sunbeam Daisy/);
  assert.match(game, /flowerShopV1/);
  assert.doesNotMatch(game, /src="[^"]+\.(png|jpg|js|css)"/);
  assert.doesNotMatch(html.slice(html.indexOf('const GAMES = ['), html.indexOf('\n];', html.indexOf('const GAMES = ['))), /flower-shop/);
});

test('the Flower Shop thumbnail drawer runs without a DOM', () => {
  const calls = [];
  const ctx = {
    createLinearGradient(){ return { addColorStop(){} }; },
    fillRect(...a){ calls.push(['fillRect', a]); },
    beginPath(){}, moveTo(){}, lineTo(){}, quadraticCurveTo(){}, arc(){}, ellipse(){}, closePath(){}, fill(){}, stroke(){}, strokeRect(){}, fillText(){},
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set lineCap(v){}, set font(v){}, set textAlign(v){}
  };
  OG.drawFlowerShopThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({id:'flower-shop'}, ctx, 320, 200);
  assert.ok(calls.length >= 1);
});


test('the list includes Star Maker hosted under star-maker/', () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'star-maker');
  assert.ok(g);
  assert.equal(g.name, 'Star Maker');
  assert.equal(OG.otherGameHref(g), 'star-maker/');
  const game = fs.readFileSync(path.join(ROOT, 'star-maker/index.html'), 'utf8');
  assert.match(game, /<title>Stargazing &amp; Constellation Maker<\/title>/);
  assert.match(game, /viewport-fit=cover/);
  assert.match(game, /100dvh/);
  assert.match(game, /Tessa's Home/);
  assert.match(game, /href="\.\.\/"/);
  assert.match(game, /starMakerV1/);
  assert.match(game, /getGamepads/);
  assert.doesNotMatch(game, /src="[^"]+\.(png|jpg|js|css)"/);
});

test('the Star Maker thumbnail drawer runs without a DOM', () => {
  const calls = [];
  const ctx = {
    createLinearGradient(){ return { addColorStop(){} }; },
    fillRect(...a){ calls.push(['fillRect', a]); },
    beginPath(){}, moveTo(){}, lineTo(){}, quadraticCurveTo(){}, arc(){}, ellipse(){}, closePath(){}, fill(){}, stroke(){}, strokeRect(){}, fillText(){},
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set lineCap(v){}, set font(v){}, set textAlign(v){}
  };
  OG.drawStarMakerThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({id:'star-maker'}, ctx, 320, 200);
  assert.ok(calls.length >= 1);
});

test('the list includes Nail & Jewelry Studio hosted under nail-jewelry-studio/', () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'nail-jewelry-studio');
  assert.ok(g);
  assert.equal(g.name, 'Nail & Jewelry Studio');
  assert.equal(g.emoji, '💅');
  assert.match(g.tag, /nail|bead|jewel|glam|polish/i);
  assert.equal(OG.otherGameHref(g), 'nail-jewelry-studio/');
  const game = fs.readFileSync(path.join(ROOT, 'nail-jewelry-studio/index.html'), 'utf8');
  const engine = fs.readFileSync(path.join(ROOT, 'nail-jewelry-studio/engine.js'), 'utf8');
  assert.ok(game.includes(engine.replace(/\n$/, '')), 'engine.js is inlined in the game page');
  assert.match(game, /<title>Nail Art & Jewelry Studio<\/title>/);
  assert.match(game, /viewport-fit=cover/);
  assert.match(game, /100dvh/);
  assert.match(game, /Tessa's Home/);
  assert.match(game, /href="\.\.\/"/);
  assert.match(game, /nailJewelryV1/);
  assert.doesNotMatch(game, /src="[^"]+\.(png|jpg|js|css)"/);
  assert.doesNotMatch(html.slice(html.indexOf('const GAMES = ['), html.indexOf('\n];', html.indexOf('const GAMES = ['))), /nail-jewelry-studio/);
});

test('the Nail & Jewelry Studio thumbnail drawer runs without a DOM', () => {
  const calls = [];
  const ctx = {
    createLinearGradient(){ return { addColorStop(){} }; },
    fillRect(...a){ calls.push(['fillRect', a]); },
    save(){}, restore(){}, translate(){}, rotate(){}, scale(){},
    beginPath(){}, moveTo(){}, lineTo(){}, quadraticCurveTo(){}, arc(){}, ellipse(){}, closePath(){}, fill(){}, stroke(){}, strokeRect(){}, fillText(){},
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set lineCap(v){}
  };
  OG.drawNailJewelryThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({id:'nail-jewelry-studio'}, ctx, 320, 200);
  assert.ok(calls.length >= 1);
});


test('the list includes Snow Globe Maker hosted under snow-globe-maker/', () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'snow-globe-maker');
  assert.ok(g);
  assert.equal(OG.otherGameHref(g), 'snow-globe-maker/');
  const game = fs.readFileSync(path.join(ROOT, 'snow-globe-maker/index.html'), 'utf8');
  assert.match(game, /<title>Snow Globe Maker<\/title>/);
  assert.match(game, /viewport-fit=cover/);
  assert.match(game, /100dvh/);
  assert.match(game, /Tessa's Home/);
  assert.match(game, /href="\.\.\/"/);
  assert.match(game, /snowGlobeMakerV1/);
  assert.doesNotMatch(game, /src="[^"]+\.(png|jpg|js|css)"/);
});
