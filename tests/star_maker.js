// GB-32: Stargazing & Constellation Maker standalone creation.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(ROOT, 'star-maker/index.html'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const OG = require(path.join(ROOT, 'dev/othergames/othergames.js'));

function loadStar() {
  const a = page.indexOf('// ----- BEGIN STAR_MAKER -----');
  const b = page.indexOf('// ----- END STAR_MAKER -----');
  assert.ok(a >= 0 && b > a, 'STAR_MAKER helpers are marked for tests');
  const keys = [
    'STAR_STORAGE_KEY','STAR_EXPORT_SCALE','STAR_THEMES','STAR_MOON_PHASES','STAR_COLORS',
    'STAR_FIGURES','STAR_WISHES','STAR_CONSTELLATIONS','starTheme','starMoon','starMoonNext',
    'starConstellation','starColor','starFigure','starNewSky','starCloneSky','starAddStar',
    'starConnect','starHit','starHitConstellation','starEmptyStore','starParseStore',
    'starCount','starSaveSky','starWishAt','starShootingHit','starBounds','starExportSize'
  ];
  const ctx = { Math, Array, JSON, Date };
  vm.runInNewContext(
    page.slice(a, b + '// ----- END STAR_MAKER -----'.length)
      + '\n' + keys.map(k => 'this.' + k + '=' + k + ';').join(''),
    ctx
  );
  return ctx;
}

test('Stargazing & Constellation Maker is self-contained and wired for mouse, touch, and Xbox', () => {
  assert.match(page, /<title>Stargazing &amp; Constellation Maker<\/title>/);
  assert.match(page, /viewport-fit=cover/);
  assert.match(page, /width=device-width/);
  assert.match(page, /100dvh/);
  assert.match(page, /🏠 Tessa's Home/);
  assert.match(page, /href="\.\.\/"/);
  assert.match(page, /pointerdown/);
  assert.match(page, /touch-action:\s*none/);
  assert.match(page, /getGamepads/);
  assert.match(page, /edge\(0\)/); // A
  assert.match(page, /edge\(1\).*location\.href = '\.\.\//);
  assert.match(page, /edge\(2\)/); // X mode
  assert.match(page, /edge\(3\)/); // Y undo
  assert.match(page, /AudioContext|webkitAudioContext/);
  assert.match(page, /id="muteBtn"/);
  assert.doesNotMatch(page, /src="[^"]+\.(png|jpg|js|css|mp3)"/);
  assert.match(page, /Stargaze/);
  assert.match(page, /Make a Constellation/);
  assert.match(page, /Midnight Blue/);
  assert.match(page, /Aurora/);
  assert.match(page, /Galaxy Purple/);
  assert.match(page, /Sunset Dusk/);
  assert.match(page, /Big Dipper/);
  assert.match(page, /Orion/);
  assert.match(page, /Cassiopeia/);
  assert.match(page, /Leo/);
  assert.match(page, /Cygnus/);
  assert.match(page, /starMakerV1/);
  assert.match(page, /window\.STARApp/);
  assert.match(page, /Star Journal/);
});

test('starMakerV1 is optional, skies can be drawn, and constellation facts are accurate', () => {
  const S = loadStar();
  assert.equal(S.STAR_STORAGE_KEY, 'starMakerV1');
  assert.equal(S.starParseStore(undefined).skies.length, 0);
  assert.equal(S.starCount('nope'), 0);
  assert.equal(S.STAR_THEMES.length, 4);
  assert.ok(S.STAR_FIGURES.some(f => f.id === 'bunny') && S.STAR_FIGURES.some(f => f.id === 'snowflake')); // GB-37
  assert.equal(S.STAR_MOON_PHASES.length, 8);
  assert.equal(S.starMoonNext('full').id, 'waning-gibbous');
  assert.equal(S.starMoonNext('waning-crescent').id, 'new');
  assert.ok(S.STAR_CONSTELLATIONS.length >= 5);
  const ids = [...S.STAR_CONSTELLATIONS].map(c => c.id);
  ['dipper','orion','cassiopeia','leo','cygnus'].forEach(id => assert.ok(ids.includes(id), id));

  const dipper = S.starConstellation('dipper');
  assert.match(dipper.fact, /Ursa Major/);
  assert.match(dipper.fact, /Polaris/);
  assert.match(dipper.fact, /Dubhe/);
  assert.match(dipper.fact, /Merak/);
  assert.equal(dipper.stars.length, 7);
  const orion = S.starConstellation('orion');
  assert.match(orion.fact, /Belt/);
  assert.match(orion.fact, /Betelgeuse/);
  assert.match(orion.fact, /Rigel/);
  const cass = S.starConstellation('cassiopeia');
  assert.match(cass.fact, /W or an M|W or a M|W or an M/i);
  assert.match(cass.fact, /North Star|northern sky/i);
  const leo = S.starConstellation('leo');
  assert.match(leo.fact, /Sickle/);
  assert.match(leo.fact, /Regulus/);
  assert.match(leo.fact, /zodiac/i);
  const cyg = S.starConstellation('cygnus');
  assert.match(cyg.fact, /swan/i);
  assert.match(cyg.fact, /Northern Cross/);
  assert.match(cyg.fact, /Deneb/);
  assert.match(cyg.fact, /Summer Triangle/);

  let sky = S.starNewSky();
  const a = S.starAddStar(sky, 0.2, 0.3, { color: 'gold', size: 5 });
  const b = S.starAddStar(sky, 0.4, 0.5, { color: 'blue' });
  assert.equal(sky.stars.length, 2);
  assert.equal(S.starConnect(sky, a, b), true);
  assert.equal(sky.lines.length, 1);
  assert.equal(S.starConnect(sky, a, b), false);
  assert.equal(S.starHit(sky, 0.2, 0.3, 0.05), a);
  const hid = S.starHitConstellation(orion.stars[0].x, orion.stars[0].y, 0.02);
  assert.equal(hid, 'orion');

  sky.name = 'Moon Cat';
  sky.theme = 'aurora';
  sky.figure = 'cat';
  let store = S.starSaveSky(undefined, sky);
  assert.equal(S.starCount(store), 1);
  assert.equal(store.skies[0].name, 'Moon Cat');
  assert.match(S.starWishAt(0), /./);
  assert.equal(S.starShootingHit({ x: 0.5, y: 0.5 }, 0.5, 0.5), true);
  assert.equal(S.starShootingHit({ x: 0.5, y: 0.5 }, 0.9, 0.9), false);
  const size = S.starExportSize();
  assert.ok(size.w >= 200 && size.h >= 200);
});

test('Star Maker is listed on Tessa\'s Creations with a live save badge', () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'star-maker');
  assert.ok(g);
  assert.equal(g.name, 'Star Maker');
  assert.equal(g.emoji, '⭐');
  assert.match(g.tag, /star|constellation|stargaze/i);
  assert.equal(OG.otherGameHref(g), 'star-maker/');
  assert.equal(OG.tessaStarCount({}), 0);
  const rec = { v: 1, skies: [{ id: 's1', name: 'Moon Cat', theme: 'midnight', moon: 'full', figure: 'none', stars: [], lines: [] }] };
  assert.equal(OG.tessaStarCount({ starMakerV1: rec }), 1);
  assert.equal(OG.tessaCountsFromStore({ starMakerV1: rec }).stars, 1);
  assert.match(OG.tessaBadgeHtml({ id: 'star-maker' }, { stars: 0 }), /Make a constellation/);
  assert.match(OG.tessaBadgeHtml({ id: 'star-maker' }, { stars: 2 }), /2 constellations/);
  assert.match(html, /id: 'star-maker'/);
  assert.match(html, /function drawStarMakerThumb/);
});
