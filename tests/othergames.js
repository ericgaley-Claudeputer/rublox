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
  assert.equal((paint.match(/Back to Rublox/g) || []).length, 2);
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

test('hero actions use a wrapping flex/grid and Swirl Paint keeps Back to Rublox clear of tools', () => {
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
