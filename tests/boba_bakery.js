// GB-24: Cozy Bakery & Boba Shop.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const BB = require(path.join(ROOT, 'boba-bakery/engine.js'));
const html = fs.readFileSync(path.join(ROOT, 'boba-bakery/index.html'), 'utf8');
const engine = fs.readFileSync(path.join(ROOT, 'boba-bakery/engine.js'), 'utf8');

test('engine.js is inlined verbatim in the self-contained Boba & Bakery page', () => {
  assert.ok(html.includes(engine.replace(/\n$/, '')), 'engine.js is inlined in the game page');
  assert.match(html, /<title>Boba &amp; Bakery<\/title>/);
  assert.match(html, /viewport-fit=cover/);
  assert.match(html, /width=device-width/);
  assert.match(html, /100dvh/);
  assert.match(html, /Tessa's Home/);
  assert.match(html, /href="\.\.\/"/);
  assert.doesNotMatch(html, /Back to Rublox/);
  assert.doesNotMatch(html, /src="[^"]+\.(png|jpg|js|css)"/);
  assert.doesNotMatch(html, /Obby\.|GAMES|setCoins|buildGames/);
  assert.doesNotMatch(html, /disney|pokemon|barbie|mario|nintendo|fortnite|starbucks|hello kitty/i);
  assert.match(html, /localStorage/);
  assert.match(html, /bobaBakeryV1/);
  assert.match(html, /getGamepads/);
  assert.match(html, /id="shakeBtn"/);
  assert.match(html, /id="serveBtn"/);
  assert.match(html, /id="cozyBtn"/);
  assert.match(html, /id="rushBtn"/);
  assert.match(html, /id="muteBtn"/);
  assert.match(html, /window\.BBApp/);
  assert.equal(BB.STORAGE_KEY, 'bobaBakeryV1');
});

test('catalogs include original pals, drinks, pastries, and cafe decor', () => {
  assert.deepEqual(BB.CUSTOMERS.map(c => c.id), ['pip', 'mochi', 'boba', 'sunny', 'zuzu', 'coco', 'pudding', 'cloudhop']);
  assert.deepEqual(BB.TEAS.map(t => t.name), ['Milk Tea', 'Matcha', 'Strawberry Milk', 'Taro', 'Mango', 'Snowy Cocoa']);
  assert.deepEqual(BB.TOPPINGS.map(t => t.name), ['Tapioca Pearls', 'Rainbow Jelly', 'Popping Boba', 'Whipped Cream', 'Mini Marshmallows']);
  assert.deepEqual(BB.TREATS.map(t => t.name), ['Cupcake', 'Croissant', 'Donut', 'Cookie']);
  assert.deepEqual(BB.FROSTINGS.map(t => t.name), ['Vanilla', 'Chocolate', 'Strawberry', 'Matcha']);
  assert.deepEqual(BB.TOPPERS.map(t => t.name), ['Sprinkles', 'Cherry']);
  const decor = BB.DECOR.map(d => d.id);
  for (const id of ['lights', 'planter', 'neon', 'stand', 'music']) assert.ok(decor.includes(id), id);
  assert.equal(BB.byId(BB.DECOR, 'lights').cost, 2);
  const names = []
    .concat(BB.CUSTOMERS, BB.TEAS, BB.TOPPINGS, BB.TREATS, BB.FROSTINGS, BB.TOPPERS, BB.DECOR)
    .map(x => (x.name || '') + ' ' + (x.id || ''));
  names.forEach(n => assert.doesNotMatch(n, /disney|pokemon|barbie|mario|nintendo|fortnite|starbucks|hello kitty/i));
});

test('a matching boba order needs a shake before it can be served', () => {
  let s = BB.emptyState();
  s = BB.nextCustomer(s, { customerId: 'pip', order: { kind: 'boba', tea: 'milk-tea', topping: 'pearls' } });
  assert.equal(s.customer.id, 'pip');
  assert.match(BB.orderLabel(s.customer.order), /Milk Tea/);
  assert.match(BB.orderLabel(s.customer.order), /Tapioca Pearls/);
  s = BB.pick(s, 'tea', 'milk-tea');
  s = BB.pick(s, 'topping', 'pearls');
  assert.equal(BB.canShake(s), true);
  assert.equal(BB.draftMatches(s), false);
  const noShake = BB.serve(s);
  assert.equal(noShake.ordersServed, 0);
  assert.match(noShake.message, /Shake/);
  s = BB.shake(s);
  assert.equal(s.shaken, true);
  assert.equal(BB.draftMatches(s), true);
  s = BB.serve(s);
  assert.equal(s.lastResult, 'ok');
  assert.equal(s.ordersServed, 1);
  assert.equal(s.stars, 1);
  assert.equal(s.starsEarned, 1);
  assert.ok(s.customer && s.customer.id);
});

test('a wrong drink is a miss, and a decorated pastry can be served', () => {
  let s = BB.emptyState();
  s = BB.nextCustomer(s, { customerId: 'mochi', order: { kind: 'boba', tea: 'matcha', topping: 'jelly' } });
  s = BB.pick(s, 'tea', 'mango');
  s = BB.pick(s, 'topping', 'cream');
  s = BB.shake(s);
  s = BB.serve(s);
  assert.equal(s.lastResult, 'miss');
  assert.equal(s.ordersServed, 0);
  assert.equal(s.stars, 0);
  s = BB.clearDraft(s);
  s = BB.pick(s, 'tea', 'matcha');
  s = BB.pick(s, 'topping', 'jelly');
  s = BB.shake(s);
  s = BB.serve(s);
  assert.equal(s.lastResult, 'ok');
  assert.equal(s.ordersServed, 1);

  s = BB.nextCustomer(s, { customerId: 'cloudhop', order: { kind: 'pastry', treat: 'cupcake', frosting: 'strawberry', topper: 'cherry' } });
  const unfinished = BB.serve(s);
  assert.match(unfinished.message, /decorating|Still/i);
  s = BB.pick(s, 'treat', 'cupcake');
  s = BB.pick(s, 'frosting', 'strawberry');
  s = BB.pick(s, 'topper', 'cherry');
  s = BB.serve(s);
  assert.equal(s.lastResult, 'ok');
  assert.equal(s.ordersServed, 2);
  assert.equal(s.stars, 2);
});

test('stars unlock cafe decor and saves persist in bobaBakeryV1', () => {
  let s = BB.emptyState();
  s.stars = 2; s.starsEarned = 2; s.ordersServed = 2;
  const poor = BB.unlockDecor(s, 'planter');
  assert.equal(poor.unlocked.length, 0);
  assert.match(poor.message, /Need/);
  s = BB.unlockDecor(s, 'lights');
  assert.deepEqual(s.unlocked, ['lights']);
  assert.equal(s.stars, 0);
  assert.equal(s.starsEarned, 2);
  const again = BB.unlockDecor(s, 'lights');
  assert.match(again.message, /already/);
  const raw = BB.serializeStore(BB.snapshotSave(s));
  assert.match(raw, /bobaBakeryV1|ordersServed|unlocked/);
  assert.equal(BB.parseStore('nope').ordersServed, 0);
  assert.equal(BB.statsFromStore(null).orders, 0);
  const loaded = BB.applySave(BB.emptyState(), raw);
  assert.equal(loaded.ordersServed, 2);
  assert.equal(loaded.starsEarned, 2);
  assert.deepEqual(loaded.unlocked, ['lights']);
  const st = BB.statsFromStore(raw);
  assert.equal(st.orders, 2);
  assert.equal(st.stars, 2);
});

test('Cozy Mode has no timer and Rush Mode scores a timed high score', () => {
  let s = BB.setMode(BB.emptyState(), 'cozy');
  assert.equal(s.mode, 'cozy');
  assert.equal(s.rush.active, false);
  s = BB.setMode(BB.emptyState(), 'rush');
  assert.equal(s.mode, 'rush');
  assert.equal(s.rush.active, true);
  assert.equal(s.rush.timeLeft, BB.RUSH_SECONDS);
  assert.ok(s.customer);
  s = BB.nextCustomer(s, { customerId: 'boba', order: { kind: 'boba', tea: 'taro', topping: 'popping' } });
  s = BB.pick(s, 'tea', 'taro');
  s = BB.pick(s, 'topping', 'popping');
  s = BB.shake(s);
  s = BB.serve(s);
  assert.equal(s.rush.score, 1);
  s = BB.tick(s, 70);
  assert.equal(s.rush.active, false);
  assert.equal(s.highScore, 1);
  assert.match(s.message, /Time/);
  // serving after the rush ends does not add more stars
  const frozen = s.stars;
  const after = BB.serve(s);
  assert.equal(after.stars, frozen);
});

test('drawCafe and tray icons run without a real canvas', () => {
  const calls = [];
  const ctx = {
    canvas: { width: 800, height: 420 },
    save(){ calls.push('save'); }, restore(){ calls.push('restore'); },
    translate(){}, scale(){}, rotate(){},
    beginPath(){}, moveTo(){}, lineTo(){}, quadraticCurveTo(){}, bezierCurveTo(){},
    arc(){}, ellipse(){}, arcTo(){}, closePath(){}, fill(){ calls.push('fill'); }, stroke(){},
    fillRect(...a){ calls.push(['fillRect', a]); }, strokeRect(){}, clearRect(){},
    fillText(){}, strokeText(){}, setLineDash(){}, measureText(t){ return { width: String(t).length * 7 }; },
    setTransform(){},
    createLinearGradient(){ return { addColorStop(){} }; },
    createRadialGradient(){ return { addColorStop(){} }; },
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set lineCap(v){},
    set lineJoin(v){}, set font(v){}, set textAlign(v){}, set textBaseline(v){},
    set globalAlpha(v){}, set globalCompositeOperation(v){}
  };
  let s = BB.emptyState();
  s = BB.nextCustomer(s, { customerId: 'sunny', order: { kind: 'pastry', treat: 'donut', frosting: 'chocolate', topper: 'sprinkles' } });
  s = BB.pick(s, 'treat', 'donut');
  s.unlocked = ['lights', 'planter', 'neon', 'stand', 'music'];
  BB.drawCafe(ctx, s, 800, 420);
  BB.TEAS.forEach(t => BB.drawTrayIcon(ctx, 'tea', t.id, 64, 48));
  BB.TOPPINGS.forEach(t => BB.drawTrayIcon(ctx, 'topping', t.id, 64, 48));
  BB.TREATS.forEach(t => BB.drawTrayIcon(ctx, 'treat', t.id, 64, 48));
  BB.DECOR.forEach(t => BB.drawTrayIcon(ctx, 'decor', t.id, 64, 48));
  BB.CUSTOMERS.forEach(c => BB.drawCustomer(ctx, c, 20, 20, 1));
  assert.ok(calls.length > 10);
});
