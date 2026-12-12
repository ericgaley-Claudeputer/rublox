// Rublox Advent Calendar: date window (Dec 1-25), Dec 26 auto-removal, one claim per door, no coin farming,
// rewards that stay after Christmas, and the hooks in index.html.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const A = require('../dev/advent/advent_logic.js');
const C = require('../dev/closet/closet_logic.js');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const D = s => A.today(s);   // 'YYYY-MM-DD' -> date parts

test('the calendar is active only on Dec 1-25 (local month === 11 && 1 <= day <= 25)', () => {
  let on = 0;
  for (let d = new Date(2026, 0, 1); d.getFullYear() === 2026; d.setDate(d.getDate() + 1)){
    const dt = A.fromDate(new Date(d));
    const want = d.getMonth() === 11 && d.getDate() >= 1 && d.getDate() <= 25;
    assert.strictEqual(A.isActive(dt), want, d.toDateString());
    if (want) on++;
  }
  assert.strictEqual(on, 25);
  assert.ok(A.isActive(D('2026-12-01')) && A.isActive(D('2026-12-25')));
  assert.ok(!A.isActive(D('2026-11-30')) && !A.isActive(D('2026-12-26')) && !A.isActive(D('2027-01-01')) && !A.isActive(D('2026-12-31')));
});

test('date override: valid YYYY-MM-DD wins, junk falls back to the real date', () => {
  assert.deepStrictEqual(A.parseISO('2026-12-11'), {y: 2026, m: 11, d: 11});
  ['2026-02-30', '2026-13-01', 'Dec 11', '', null, undefined, 12, {}].forEach(bad => assert.strictEqual(A.parseISO(bad), null, String(bad)));
  assert.deepStrictEqual(A.today('2026-12-25'), {y: 2026, m: 11, d: 25});
  const real = A.fromDate(new Date());
  assert.deepStrictEqual(A.today('nonsense'), real);
  assert.deepStrictEqual(A.today(undefined, new Date(2026, 11, 3)), {y: 2026, m: 11, d: 3});
});

test('Dec 11: doors 1-11 are ready to open, 12-25 are locked with their date', () => {
  const dt = D('2026-12-11'), st = A.fresh();
  for (let d = 1; d <= 25; d++) assert.strictEqual(A.doorState(st, dt, d), d <= 11 ? 'ready' : 'locked', 'door ' + d);
  assert.strictEqual(A.readyCount(st, dt), 11);
  assert.deepStrictEqual(A.summary(st, dt), {opened: 0, ready: 11, locked: 14});
  assert.strictEqual(A.nextReady(st, dt), 1);
  assert.strictEqual(A.dateLabel(12), 'Dec 12');
  const r = A.open(st, dt, 12);
  assert.ok(!r.ok && r.reason === 'locked');
  assert.deepStrictEqual(r.state, A.fresh(), 'a locked door changes nothing');
});

test('Dec 25: all 25 doors can be opened', () => {
  const dt = D('2026-12-25'); let st = A.fresh();
  assert.strictEqual(A.readyCount(st, dt), 25);
  for (let d = 1; d <= 25; d++){ const r = A.open(st, dt, d); assert.ok(r.ok, 'door ' + d); st = r.state; }
  assert.strictEqual(A.summary(st, dt).opened, 25);
  assert.strictEqual(A.readyCount(st, dt), 0);
});

test('Dec 26 and every other date: the whole calendar is gone and nothing can be opened', () => {
  const st = A.fresh();
  ['2026-12-26', '2026-12-31', '2027-01-05', '2026-11-30', '2026-06-15'].forEach(s => {
    const dt = D(s);
    assert.strictEqual(A.readyCount(st, dt), 0, s);
    assert.strictEqual(A.nextReady(st, dt), 0, s);
    assert.deepStrictEqual(A.summary(st, dt), {opened: 0, ready: 0, locked: 0}, s);
    for (let d = 1; d <= 25; d++) assert.strictEqual(A.doorState(st, dt, d), 'gone');
    const r = A.open(st, dt, 3);
    assert.ok(!r.ok && r.reason === 'gone' && r.pay === undefined, s);
  });
});

test('25 original doors: a mix of closet items, Dream House furniture, coins and a Day 25 finale', () => {
  assert.strictEqual(A.DOORS.length, 25);
  A.DOORS.forEach((d, i) => assert.strictEqual(d.day, i + 1));
  const kinds = k => A.DOORS.filter(d => d.kind === k);
  assert.ok(kinds('closet').length >= 8 && kinds('furn').length >= 10 && kinds('coins').length >= 5);
  assert.strictEqual(kinds('finale').length, 1);
  assert.strictEqual(A.DOORS[24].kind, 'finale');
  assert.strictEqual(new Set(A.DOORS.map(d => d.name)).size, 25, 'unique names');
  A.DOORS.forEach(d => { assert.ok(d.name && d.emoji); assert.ok(A.WHERE[d.kind]); });
  const bad = /santa|rudolph|grinch|frosty the|elf on|disney|nintendo|pokemon|mario|minecraft|roblox/i;
  A.DOORS.forEach(d => assert.ok(!bad.test(d.name), d.name));
});

test('every closet gift is a real closet item that can never be bought with coins', () => {
  assert.ok(A.CLOSET_IDS.length >= 9);
  A.CLOSET_IDS.forEach(id => {
    const it = C.itemOf(id); assert.ok(it && it.adv, id);
    assert.ok(!C.isFree(it), 'not free: ' + id);
    assert.ok(C.priceOf(it) > 0 && C.priceOf(it) <= C.PRICE_MAX);
    assert.ok(!C.owns(null, id), 'not owned by default');
    const o = C.setPiece(null, id);
    const r = C.buy(C.fresh(), o, 100000);
    assert.ok(!r.ok && r.reason === 'advent', id + ' cannot be bought');
    const owned = C.cleanState({owned: [id]});
    assert.ok(C.owns(owned, id) && C.wear(owned, o).ok, 'once opened it can be worn');
    assert.ok(it.slot === 'hair' ? C.decodeHair(C.encodeHair(o)) : C.decode(C.encode(o)), 'friends can see it');
  });
  ['hat', 'top', 'bottom', 'shoes', 'hair', 'face', 'back'].forEach(s => assert.ok(A.CLOSET_IDS.some(id => C.itemOf(id).slot === s), 'a gift for ' + s));
  A.CLOSET_IDS.forEach(id => assert.ok(C.ITEMS.filter(i => i.id === id).length === 1));
});

test('every furniture gift has a catalog entry and a 3D builder in the Dream House', () => {
  assert.ok(A.FURN_IDS.length >= 11);
  A.FURN_IDS.forEach(id => {
    assert.ok(html.includes("{id: '" + id + "',"), 'DH_ADV_FURN has ' + id);
    assert.ok(new RegExp("id === '" + id + "'").test(html), 'builder branch for ' + id);
  });
  assert.ok(html.includes("furn: true, free: true, adv: true})))"), 'furniture is free but flagged adv');
  assert.ok(html.includes("DH_MATS.filter(m => m.furn && (!m.adv || dhAdvHas(m.id)))"), 'shop only lists unlocked gifts');
  assert.ok(html.includes("if (m.adv && !dhAdvHas(id))"), 'cannot buy a locked gift');
  assert.ok(html.includes("dhAdvIs(id)){\n      dhAdvBuild("), 'mesh branch');
  assert.ok(html.includes("|| dhAdvIs(id);"), 'sits on the slab');
});

test('opening a door: saved once, rewards listed, second try does nothing', () => {
  const dt = D('2026-12-11'); let st = A.fresh();
  let r = A.open(st, dt, 1);
  assert.ok(r.ok && r.closet.join() === 'advbeanie' && r.pay === 0 && r.furn.length === 0);
  assert.deepStrictEqual(r.state.opened['2026'], [1]); assert.deepStrictEqual(r.state.closet, ['advbeanie']);
  st = r.state;
  const again = A.open(st, dt, 1);
  assert.ok(!again.ok && again.reason === 'opened');
  assert.deepStrictEqual(again.state, st);
  r = A.open(st, dt, 2); assert.deepStrictEqual(r.furn, ['advtree']); assert.deepStrictEqual(r.state.furn, ['advtree']);
  r = A.open(r.state, dt, 3); assert.strictEqual(r.pay, 25);
  assert.strictEqual(A.doorState(r.state, dt, 3), 'opened');
  assert.ok(!A.open(r.state, dt, 99).ok && !A.open(r.state, dt, 0).ok && !A.open(r.state, dt, 'x').ok);
});

test('no coin farming: each coin door pays once, the whole calendar pays at most 300 a year', () => {
  const dt = D('2026-12-25'); let st = A.fresh(), total = 0;
  for (let round = 0; round < 3; round++) for (let d = 1; d <= 25; d++){ const r = A.open(st, dt, d); if (r.ok) total += r.pay; st = r.state; }   // hammering every door 3 times
  assert.strictEqual(total, 295);
  assert.ok(total <= A.COIN_CAP && A.coinsPaid(st, 2026) === 295);
  // a save that already took 290 only gets the last 10
  const nearCap = A.clean({v: 1, opened: {}, coins: {'2026': 290}});
  const r = A.open(nearCap, dt, 22); assert.strictEqual(r.pay, 10);
  // coins can never be pushed past the cap by editing the save
  assert.strictEqual(A.coinsPaid({coins: {'2026': 99999}}, 2026), A.COIN_CAP);
  // a new year is a new calendar, with its own cap
  const next = A.open(st, D('2027-12-03'), 3); assert.ok(next.ok && next.pay === 25);
  assert.ok(A.isOpened(next.state, 2026, 3) && A.isOpened(next.state, 2027, 3));
});

test('every closet and furniture gift is unlocked after the full calendar', () => {
  const dt = D('2026-12-25'); let st = A.fresh();
  for (let d = 1; d <= 25; d++) st = A.open(st, dt, d).state;
  A.CLOSET_IDS.forEach(id => assert.ok(A.hasClosetItem(st, id), id));
  A.FURN_IDS.forEach(id => assert.ok(A.hasFurn(st, id), id));
  const fin = A.doorOf(25); assert.strictEqual(fin.kind, 'finale'); assert.ok(fin.id && fin.furn && fin.coins);
});

test('rewards stay after Dec 25: the calendar is gone but the save is kept', () => {
  const dt25 = D('2026-12-25'); let st = A.fresh();
  for (let d = 1; d <= 25; d++) st = A.open(st, dt25, d).state;
  const saved = JSON.parse(JSON.stringify(st));
  const after = A.clean(saved);                     // what the page loads on Dec 26
  assert.deepStrictEqual(after, st);
  const dt26 = D('2026-12-26');
  assert.ok(!A.isActive(dt26));
  A.CLOSET_IDS.forEach(id => assert.ok(A.hasClosetItem(after, id)));
  A.FURN_IDS.forEach(id => assert.ok(A.hasFurn(after, id)));
  assert.strictEqual(A.openedIn(after, 2026).length, 25);
  assert.strictEqual(A.coinsPaid(after, 2026), 295);
  assert.ok(!A.open(after, dt26, 1).ok);
});

test('damaged or hand-edited saves are cleaned', () => {
  [null, undefined, 5, 'x', [], {opened: 'all'}, {opened: {'2026': 'x'}}, {closet: 'x', furn: 7}].forEach(bad => {
    const s = A.clean(bad); assert.strictEqual(s.v, 1); assert.deepStrictEqual(s.closet, []); assert.deepStrictEqual(s.furn, []);
  });
  const s = A.clean({v: 9, opened: {'2026': [3, 3, 1, 0, 26, 'a', 12.7], 'oops': [1], '12': [2]}, coins: {'2026': -5, 'x': 4}, closet: ['advbeanie', 'tiara', 'advbeanie', '<b>'], furn: ['advtree', 'sofa', 7]});
  assert.deepStrictEqual(s.opened, {'2026': [1, 3, 12]});
  assert.deepStrictEqual(s.coins, {'2026': 0});
  assert.deepStrictEqual(s.closet, ['advbeanie']);
  assert.deepStrictEqual(s.furn, ['advtree']);
});

test('index.html: the calendar builds its UI only while active and removes it otherwise', () => {
  assert.ok(html.includes("window.AdventRules = api") || html.includes('root.AdventRules = api'), 'rules module is inline');
  const logic = fs.readFileSync(path.join(root, 'dev/advent/advent_logic.js'), 'utf8');
  const rt = fs.readFileSync(path.join(root, 'dev/advent/runtime.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'dev/advent/advent.css'), 'utf8');
  assert.ok(html.includes(logic) && html.includes(rt) && html.includes(css), 'dev copies match index.html');
  assert.ok(rt.includes("function advRemoveUI()") && /if \(!advIsActive\(\)\)\{ advRemoveUI\(\); return false; \}/.test(rt), 'removes itself when not Dec 1-25');
  assert.ok(rt.includes("setInterval(advRefresh, 30000)"), 'notices midnight by itself');
  assert.ok(rt.includes('__adventDateOverride') && rt.includes("get('adventDate')"), 'test date override');
  assert.ok(rt.includes("document.createElement('button')") && !/id="hubAdventBtn"/.test(html.replace(rt, '')), 'hub button is created by script, not static HTML');
  assert.ok(html.includes('advModal: \'#advX\', advReveal: \'#advRevOk\''), 'controller: B closes');
  assert.ok(html.includes("window.advPadY()"), 'controller: Y opens the calendar');
  assert.ok(html.includes("e.id === 'advModal'") || html.includes("c.root.id === 'advModal'"), 'controller: focus starts on a ready door');
});

test('coins only go through setCoins, once, after the door is saved', () => {
  const rt = fs.readFileSync(path.join(root, 'dev/advent/runtime.js'), 'utf8');
  assert.ok(rt.includes('setCoins(Math.min(999999, coins + r.pay))'));
  assert.strictEqual((rt.match(/setCoins\(/g) || []).length, 1, 'one payout call');
  assert.ok(!/\bcoins\s*(\+=|=[^=])/.test(rt.replace(/setCoins\(Math\.min\(999999, coins \+ r\.pay\)\)/, '')), 'never writes coins directly');
  assert.ok(rt.indexOf('advSave(r.state);') < rt.indexOf('setCoins('), 'saved before paid');
  assert.ok(rt.includes('if (r.pay > 0'));
  assert.ok(rt.includes("AdventRules.KEY") && A.KEY === 'rubloxAdventV1' && A.KEY !== 'rubloxClosetV1' && A.KEY !== 'rubloxDreamHouse');
});

test('closet shows an Advent gift only after it is opened; the Closet save is the permanent home', () => {
  assert.ok(html.includes("(!it.adv || R.owns(st, it.id))"));
  const rt = fs.readFileSync(path.join(root, 'dev/advent/runtime.js'), 'utf8');
  assert.ok(rt.includes('function advSyncUnlocks()') && /advRefresh\(\)\{\s*try \{ advSyncUnlocks\(\); \}/.test(rt), 'unlocks are re-synced on every start, even on Dec 26+');
  assert.ok(rt.includes('closetSave(cs)'));
});

test('build stamp is 2026.11.30-48 and matches version.json', () => {
  assert.ok(html.includes("const BUILD = '2026.11.30-48'"));
  assert.strictEqual(JSON.parse(fs.readFileSync(path.join(root, 'version.json'), 'utf8')).build, '2026.11.30-48');
});
