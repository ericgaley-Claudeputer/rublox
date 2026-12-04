// GB-28: Slime & Potion Mixing Lab standalone creation.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(ROOT, 'slime-lab/index.html'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const OG = require(path.join(ROOT, 'dev/othergames/othergames.js'));

function loadLab() {
  const a = page.indexOf('// ----- BEGIN SLIME_LAB -----');
  const b = page.indexOf('// ----- END SLIME_LAB -----');
  assert.ok(a >= 0 && b > a, 'SLIME_LAB helpers are marked for tests');
  const keys = [
    'SLIME_STORAGE_KEY','SLIME_EXPORT_SCALE','SLIME_BASES','SLIME_COLORS','SLIME_MIXINS',
    'POTION_INGREDIENTS','POTION_BOOK','slimeBase','slimeColor','slimeMixin','potionIng',
    'slimeBlendHex','slimeSwirl','slimeNew','slimeAddColor','slimeAddMixin','slimeSetBase',
    'slimePoke','slimeStretch','potionNew','potionUnique','potionKey','potionAddIngredient',
    'potionCanBrew','potionFind','potionBrew','potionStir','slimeEmptyStore','slimeParseStore',
    'slimeCount','slimeDiscoveredCount','slimeLabCount','slimeDiscover','slimeShelfSave',
    'slimePotionSave','slimeExportSize'
  ];
  const ctx = { Math, Array, JSON, Date };
  vm.runInNewContext(
    page.slice(a, b + '// ----- END SLIME_LAB -----'.length)
      + '\n' + keys.map(k => 'this.' + k + '=' + k + ';').join(''),
    ctx
  );
  return ctx;
}

test('Slime & Potion Mixing Lab is self-contained and wired for mouse, touch, and Xbox', () => {
  assert.match(page, /<title>Slime &amp; Potion Mixing Lab<\/title>/);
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
  assert.match(page, /edge\(2\)/); // X switches mode
  assert.match(page, /edge\(3\)/); // Y mutes
  assert.match(page, /AudioContext|webkitAudioContext/);
  assert.match(page, /id="muteBtn"/);
  assert.doesNotMatch(page, /src="[^"]+\.(png|jpg|js|css|mp3)"/);
  assert.match(page, /Slime Studio/);
  assert.match(page, /Potion Cauldron/);
  assert.match(page, /Glossy/);
  assert.match(page, /Fluffy Cloud/);
  assert.match(page, /Clear Crystal/);
  assert.match(page, /Butter/);
  assert.match(page, /Galaxy Metallic/);
  assert.match(page, /Rainbow Glitter/);
  assert.match(page, /Star Confetti/);
  assert.match(page, /Foam Beads/);
  assert.match(page, /Moonbeam Dew/);
  assert.match(page, /Berry Sparkle/);
  assert.match(page, /Cloud Puff/);
  assert.match(page, /Rainbow Crystal/);
  assert.match(page, /Starlight Honey/);
  assert.match(page, /Mint Fizz/);
  assert.match(page, /Giggle Fizz/);
  assert.match(page, /Floating Cloud Brew/);
  assert.match(page, /Rainbow Glow Elixir/);
  assert.match(page, /Cozy Catnap Tea/);
  assert.match(page, /Glitter Starburst/);
  assert.match(page, /Potion Recipe Book/);
  assert.match(page, /slimeLabV1/);
  assert.match(page, /window\.SLIMEApp/);
});

test('slimeLabV1 is optional, slimes swirl with 2+ colors, and potions discover 12+ recipes', () => {
  const L = loadLab();
  assert.equal(L.SLIME_STORAGE_KEY, 'slimeLabV1');
  assert.equal(L.slimeParseStore(undefined).slimes.length, 0);
  assert.equal(L.slimeParseStore('nope').discovered.length, 0);
  assert.equal(L.slimeLabCount(undefined), 0);
  assert.equal(L.SLIME_BASES.length, 5);
  assert.deepEqual([...L.SLIME_BASES].map(b => b.id), ['glossy','fluffy','crystal','butter','galaxy']);
  assert.ok(L.SLIME_MIXINS.some(m => m.id === 'glitter'));
  assert.ok(L.SLIME_MIXINS.some(m => m.id === 'unicorns'));
  assert.ok(L.SLIME_MIXINS.some(m => m.id === 'boba'));
  assert.ok(L.SLIME_MIXINS.some(m => m.id === 'flowers'));
  assert.equal(L.POTION_INGREDIENTS.length, 7);
  assert.ok(L.SLIME_MIXINS.some(m => m.id === 'snowflakes')); // GB-37
  assert.equal(L.potionFind(['berry', 'snow']).id, 'snowcone');
  assert.equal(L.potionFind(['honey', 'snow']).name, 'Cozy Snow Cocoa');
  assert.ok(L.POTION_BOOK.length >= 12);

  let s = L.slimeNew();
  L.slimeSetBase(s, 'fluffy');
  L.slimeAddColor(s, 'pink');
  assert.equal(L.slimeSwirl(s.colors).swirl, false);
  L.slimeAddColor(s, 'sky');
  assert.equal(L.slimeSwirl(s.colors).swirl, true);
  assert.match(L.slimeSwirl(s.colors).blended, /^#/);
  L.slimeAddMixin(s, 'glitter');
  L.slimeAddMixin(s, 'glitter');
  assert.equal(s.mixins.length, 1);
  L.slimePoke(s);
  L.slimeStretch(s, 0.5);
  assert.ok(s.poked >= 2);
  assert.ok(s.stretch > 0);

  let p = L.potionNew();
  assert.equal(L.potionCanBrew(p), false);
  L.potionAddIngredient(p, 'berry');
  assert.equal(L.potionCanBrew(p), false);
  L.potionAddIngredient(p, 'mint');
  assert.equal(L.potionCanBrew(p), true);
  const brew = L.potionBrew(p);
  assert.equal(brew.id, 'giggle');
  assert.equal(brew.name, 'Giggle Fizz');
  const cloud = L.potionFind(['moon','cloud']);
  assert.equal(cloud.name, 'Floating Cloud Brew');
  const secret = L.potionFind(['berry','mint','moon']);
  assert.equal(secret.id, 'supersparkle');
  const named = [...L.POTION_BOOK].filter(x => x.id !== 'supersparkle');
  assert.ok(named.length >= 12);
  named.forEach(rec => {
    const found = L.potionFind(rec.needs);
    assert.equal(found && found.id, rec.id, rec.name);
  });

  let store = L.slimeShelfSave(undefined, s);
  store = L.slimePotionSave(store, brew, 'Silly Sip');
  assert.equal(L.slimeCount(store), 1);
  assert.equal(L.slimeDiscoveredCount(store), 1);
  assert.equal(L.slimeLabCount(store), 2);
  const size = L.slimeExportSize();
  assert.ok(size.w >= 200 && size.h >= 200);
});

test('Slime & Potion Lab is listed on Tessa\'s Creations with a live save badge', () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'slime-lab');
  assert.ok(g);
  assert.equal(g.name, 'Slime & Potion Lab');
  assert.equal(g.emoji, '🧪');
  assert.match(g.tag, /slime|potion/i);
  assert.equal(OG.otherGameHref(g), 'slime-lab/');
  assert.equal(OG.tessaSlimeCount({}), 0);
  assert.equal(OG.tessaSlimePotionCount({}), 0);
  const rec = { v: 1, slimes: [{ id: 's1', name: 'Goop', base: 'glossy', colors: ['pink'], mixins: [] }], discovered: ['giggle','floatcloud'], potions: [] };
  assert.equal(OG.tessaSlimeCount({ slimeLabV1: rec }), 1);
  assert.equal(OG.tessaSlimePotionCount({ slimeLabV1: rec }), 2);
  const counts = OG.tessaCountsFromStore({ slimeLabV1: rec });
  assert.equal(counts.slime, 1);
  assert.equal(counts.slimePotions, 2);
  assert.match(OG.tessaBadgeHtml({ id: 'slime-lab' }, { slime: 0, slimePotions: 0 }), /Mix & brew/);
  assert.match(OG.tessaBadgeHtml({ id: 'slime-lab' }, { slime: 2, slimePotions: 0 }), /2 slimes/);
  assert.match(OG.tessaBadgeHtml({ id: 'slime-lab' }, { slime: 1, slimePotions: 3 }), /1 slime/);
  assert.match(OG.tessaBadgeHtml({ id: 'slime-lab' }, { slime: 1, slimePotions: 3 }), /3 potions/);
  assert.match(html, /id: 'slime-lab'/);
  assert.match(html, /function drawSlimeLabThumb/);
});
