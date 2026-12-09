// Critter Courier (courier2): new delivery routes, new critter pilots with small perks, star-based unlocks.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(ROOT, 'critter-courier/index.html'), 'utf8');
function loadCC() {
  const a = page.indexOf('// ----- BEGIN CRITTER_COURIER -----');
  const b = page.indexOf('// ----- END CRITTER_COURIER -----');
  const names = [...page.slice(a, b).matchAll(/^(?:function|const) (\w+)/gm)].map(m => m[1]);
  const ctx = { Math, Array, JSON, Date, Set };
  vm.runInNewContext(page.slice(a, b) + '\nthis.X={' + names.map(k => k + ':(typeof ' + k + '!=="undefined"?' + k + ':null)').join(',') + '};', ctx);
  return ctx.X;
}
const J = x => JSON.parse(JSON.stringify(x));

test('5 new delivery routes with original names and scenery; 4 new pilots with perks', () => {
  const X = loadCC();
  const routes = X.CC_ROUTES.filter(r => r.id !== 'classic');
  assert.ok(routes.length >= 4 && routes.length <= 6);
  routes.forEach(r => { assert.ok(r.sky && r.sky.top && r.sky.ground, r.id + ' has scenery colours'); assert.ok(r.wind >= 1 && r.wind <= 5); });
  const pilots = X.CC_PILOTS.filter(p => X.CC_STAR_UNLOCKS[p.id]);
  assert.ok(pilots.length >= 3 && pilots.length <= 5);
  pilots.forEach(p => assert.ok(p.perk, p.id + ' has a perk'));
  assert.equal(new Set(X.CC_ROUTES.map(r => r.id)).size, X.CC_ROUTES.length);
});

test('new routes build their own ring layouts; classic route unchanged', () => {
  const X = loadCC();
  const classic = X.ccBuildRoute(3);
  const viaFor = X.ccBuildRouteFor('classic', 3);
  assert.deepEqual(J(viaFor.rings), J(classic.rings));
  const layouts = X.CC_ROUTES.map(r => JSON.stringify(X.ccBuildRouteFor(r.id, 3).rings.map(q => Math.round(q.y))));
  assert.equal(new Set(layouts).size, layouts.length, 'each route has a different layout');
  X.CC_ROUTES.forEach(r => X.ccBuildRouteFor(r.id, 3).rings.forEach(q => assert.ok(q.y >= 110 && q.y <= 470)));
});

test('pilot perks are small and applied', () => {
  const X = loadCC();
  const base = X.ccNewFlight(2, 'classic', 'bear');
  const owl = X.ccNewFlight(2, 'classic', 'owl');
  assert.equal(owl.swoops, base.swoops + 1);
  const hh = X.ccNewFlight(2, 'classic', 'hedgehog');
  hh.phase = 'fly';
  hh.gifts = [{ x: hh.x, y: hh.y, got: false, kind: 'balloon' }];
  X.ccStep(hh, 1 / 60, {});
  assert.ok(hh.powers.balloon > 9.9 && hh.powers.balloon <= 10, 'helpers last 10 s for hedgehog');
});

test('old saves load; routes progress is an optional field', () => {
  const X = loadCC();
  const old = X.ccParseStore(JSON.stringify({ v: 1, designs: [{ name: 'Old', body: 'biplane', pilot: 'fox' }], best: { stars: [2, 1, 0, 0, 0], rings: [5, 3, 0, 0, 0] }, muted: true }));
  assert.equal(old.designs.length, 1);
  assert.equal(old.designs[0].pilot, 'fox');
  assert.deepEqual(J(old.routes), {});
  assert.equal(X.ccDeliveryStars(old), 3);
  const junk = X.ccParseStore(JSON.stringify({ v: 1, routes: { lighthouse: { stars: 9, rings: -2 }, nope: { stars: 3 }, classic: { stars: 3 } } }));
  assert.deepEqual(J(junk.routes), { lighthouse: { stars: 3, rings: 0 } });
});

test('unlocks: delivery stars are capped bests, routes and pilots unlock in order', () => {
  const X = loadCC();
  const st = X.ccEmptyStore();
  assert.ok(X.ccRouteUnlocked(st, 'classic'));
  assert.ok(X.ccRouteUnlocked(st, 'lighthouse'));
  assert.ok(!X.ccRouteUnlocked(st, 'blossom'));
  assert.ok(!X.ccPilotUnlocked(st, 'owl'));
  st.best.stars = [3, 0, 0, 0, 0];
  assert.ok(X.ccRouteUnlocked(st, 'blossom'));
  assert.ok(X.ccPilotUnlocked(st, 'owl'));
  assert.ok(!X.ccRouteUnlocked(st, 'autumn'));
  X.ccRecordRoute(st, 'lighthouse', 2, 5);
  X.ccRecordRoute(st, 'lighthouse', 1, 7); // best stars kept; rings best kept
  assert.deepEqual(J(st.routes.lighthouse), { stars: 2, rings: 7 });
  assert.equal(X.ccDeliveryStars(st), 5);
  assert.ok(X.ccRouteUnlocked(st, 'autumn'));
  assert.ok(X.ccPilotUnlocked(st, 'duck'));
  const round = X.ccParseStore(JSON.stringify(st));
  assert.equal(X.ccDeliveryStars(round), 5);
  // max possible is bounded
  const full = X.ccEmptyStore(); full.best.stars = [3, 3, 3, 3, 3];
  X.CC_ROUTES.forEach(r => X.ccRecordRoute(full, r.id, 3, 8));
  assert.equal(X.ccDeliveryStars(full), 15 + 3 * (X.CC_ROUTES.length - 1));
});
