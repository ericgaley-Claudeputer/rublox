// GB-27: Cozy Gardening & Flower Shop.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const FS = require(path.join(ROOT, 'flower-shop/engine.js'));
const html = fs.readFileSync(path.join(ROOT, 'flower-shop/index.html'), 'utf8');
const engine = fs.readFileSync(path.join(ROOT, 'flower-shop/engine.js'), 'utf8');

test('engine.js is inlined verbatim in the self-contained Flower Shop page', () => {
  assert.ok(html.includes(engine.replace(/\n$/, '')), 'engine.js is inlined in the game page');
  assert.match(html, /<title>Flower Shop<\/title>/);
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
  assert.match(html, /flowerShopV1/);
  assert.match(html, /getGamepads/);
  assert.match(html, /id="waterBtn"/);
  assert.match(html, /id="harvestBtn"/);
  assert.match(html, /id="serveBtn"/);
  assert.match(html, /id="muteBtn"/);
  assert.match(html, /window\.FSApp/);
  assert.equal(FS.STORAGE_KEY, 'flowerShopV1');
  assert.equal(FS.BED_COUNT, 8);
});

test('catalogs include original flowers, wraps, charms, pals, and shop decor', () => {
  assert.deepEqual(FS.FLOWERS.map(f => f.name), ['Sunbeam Daisy', 'Berry Tulip', 'Starlight Lily', 'Cloud Hydrangea', 'Cotton Rose', 'Moonbell Lavender', 'Snowdrop Bell']);
  assert.deepEqual(FS.WRAPS.map(w => w.id), ['blush', 'sunshine', 'mint', 'sky', 'lilac']);
  assert.deepEqual(FS.CHARMS.map(c => c.id), ['ribbon', 'butterfly', 'heart']);
  assert.deepEqual(FS.CUSTOMERS.map(c => c.id), ['pip', 'mochi', 'boba', 'sunny', 'zuzu', 'coco', 'pudding', 'cloudhop']);
  const decor = FS.DECOR.map(d => d.id);
  for (const id of ['lights', 'ferns', 'windmill', 'fountain', 'awning']) assert.ok(decor.includes(id), id);
  assert.equal(FS.byId(FS.DECOR, 'lights').cost, 2);
  const names = []
    .concat(FS.FLOWERS, FS.WRAPS, FS.CHARMS, FS.CUSTOMERS, FS.DECOR)
    .map(x => (x.name || '') + ' ' + (x.id || ''));
  names.forEach(n => assert.doesNotMatch(n, /disney|pokemon|barbie|mario|nintendo|fortnite|hello kitty/i));
});

test('seeds grow from seed to sprout to bud to bloom, then harvest into the basket', () => {
  let s = FS.emptyState();
  assert.equal(s.beds.length, 8);
  assert.equal(s.beds[0].stage, 'empty');
  const busy = FS.water(s, 0);
  assert.match(busy.message, /Nothing to water/);
  s = FS.plant(s, 0, 'sunbeam');
  assert.equal(s.beds[0].stage, 'seed');
  assert.equal(s.beds[0].flower, 'sunbeam');
  const twice = FS.plant(s, 0, 'berry');
  assert.match(twice.message, /already growing/);
  s = FS.water(s, 0);
  assert.equal(s.beds[0].stage, 'sprout');
  s = FS.water(s, 0);
  assert.equal(s.beds[0].stage, 'bud');
  const early = FS.harvest(s, 0);
  assert.equal(early.basket.sunbeam, 0);
  assert.match(early.message, /not ready/);
  s = FS.water(s, 0);
  assert.equal(s.beds[0].stage, 'bloom');
  const again = FS.water(s, 0);
  assert.match(again.message, /already|bloom/i);
  s = FS.harvest(s, 0);
  assert.equal(s.basket.sunbeam, 1);
  assert.equal(s.beds[0].stage, 'empty');
  assert.equal(s.beds[0].flower, null);
});

test('a matching bouquet spends basket flowers and earns petal stars', () => {
  let s = FS.emptyState();
  s.basket.sunbeam = 1; s.basket.berry = 1; s.basket.cloud = 2;
  s = FS.nextCustomer(s, { customerId: 'pip', order: { flowers: ['sunbeam', 'berry', 'cloud'], wrap: 'blush', charm: 'ribbon' } });
  assert.match(FS.orderLabel(s.customer.order), /Sunbeam Daisy/);
  const unfinished = FS.serve(s);
  assert.match(unfinished.message, /3 flowers|wrap|charm/i);
  s = FS.pickFlower(s, 'sunbeam');
  s = FS.pickFlower(s, 'berry');
  s = FS.pickFlower(s, 'cloud');
  s = FS.pickWrap(s, 'mint');
  s = FS.pickCharm(s, 'ribbon');
  const miss = FS.serve(s);
  assert.equal(miss.lastResult, 'miss');
  assert.equal(miss.bouquetsServed, 0);
  s = FS.clearDraft(s);
  s = FS.pickFlower(s, 'sunbeam');
  s = FS.pickFlower(s, 'cloud');
  s = FS.pickFlower(s, 'berry'); // order of picking should not matter
  s = FS.pickWrap(s, 'blush');
  s = FS.pickCharm(s, 'ribbon');
  assert.equal(FS.draftMatches(s), true);
  s = FS.serve(s);
  assert.equal(s.lastResult, 'ok');
  assert.equal(s.bouquetsServed, 1);
  assert.equal(s.stars, 2);
  assert.equal(s.starsEarned, 2);
  assert.equal(s.basket.sunbeam, 0);
  assert.equal(s.basket.cloud, 1);
  assert.ok(s.customer);
});

test('petal stars unlock shop decor and flowerShopV1 saves persist', () => {
  let s = FS.emptyState();
  s.stars = 2; s.starsEarned = 2; s.bouquetsServed = 1;
  s.beds[0] = { id: 0, flower: 'moonbell', stage: 'sprout' };
  s.basket.cotton = 3;
  const poor = FS.unlockDecor(s, 'ferns');
  assert.equal(poor.unlocked.length, 0);
  assert.match(poor.message, /Need/);
  s = FS.unlockDecor(s, 'lights');
  assert.deepEqual(s.unlocked, ['lights']);
  assert.equal(s.stars, 0);
  assert.equal(s.starsEarned, 2);
  const raw = FS.serializeStore(FS.snapshotSave(s));
  assert.equal(FS.parseStore('nope').bouquetsServed, 0);
  const loaded = FS.applySave(FS.emptyState(), raw);
  assert.equal(loaded.bouquetsServed, 1);
  assert.equal(loaded.starsEarned, 2);
  assert.deepEqual(loaded.unlocked, ['lights']);
  assert.equal(loaded.beds[0].flower, 'moonbell');
  assert.equal(loaded.beds[0].stage, 'sprout');
  assert.equal(loaded.basket.cotton, 3);
  const st = FS.statsFromStore(raw);
  assert.equal(st.bouquets, 1);
  assert.equal(st.stars, 2);
});

test('drawShop, pot stages, and tray icons run without a real canvas', () => {
  const calls = [];
  const ctx = {
    canvas: { width: 800, height: 320 },
    save(){ calls.push('save'); }, restore(){ calls.push('restore'); },
    translate(){}, scale(){}, rotate(){},
    beginPath(){}, moveTo(){}, lineTo(){}, quadraticCurveTo(){}, bezierCurveTo(){},
    arc(){}, ellipse(){}, arcTo(){}, closePath(){}, fill(){ calls.push('fill'); }, stroke(){},
    fillRect(...a){ calls.push(['fillRect', a]); }, strokeRect(){}, clearRect(){},
    fillText(){}, measureText(t){ return { width: String(t).length * 7 }; },
    setTransform(){},
    createLinearGradient(){ return { addColorStop(){} }; },
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set lineCap(v){},
    set font(v){}, set textAlign(v){}, set textBaseline(v){}
  };
  let s = FS.emptyState();
  s = FS.plant(s, 0, 'sunbeam');
  s = FS.water(s, 0); s = FS.water(s, 0); s = FS.water(s, 0);
  s.unlocked = ['lights', 'ferns', 'windmill', 'fountain', 'awning'];
  s = FS.nextCustomer(s, { customerId: 'mochi', order: { flowers: ['sunbeam', 'sunbeam', 'berry'], wrap: 'sky', charm: 'butterfly' } });
  s = FS.pickWrap(s, 'sky');
  FS.drawShop(ctx, s, 800, 320);
  FS.STAGES.forEach((st, i) => FS.drawStage(ctx, { flower: 'cloud', stage: st }, 20, 20, 1));
  FS.FLOWERS.forEach(f => FS.drawTrayIcon(ctx, 'seed', f.id, 64, 48));
  FS.WRAPS.forEach(w => FS.drawTrayIcon(ctx, 'wrap', w.id, 64, 48));
  FS.CHARMS.forEach(c => FS.drawTrayIcon(ctx, 'charm', c.id, 64, 48));
  FS.DECOR.forEach(d => FS.drawTrayIcon(ctx, 'decor', d.id, 64, 48));
  FS.CUSTOMERS.forEach(c => FS.drawCustomer(ctx, c, 20, 20, 1));
  assert.ok(calls.length > 10);
});
