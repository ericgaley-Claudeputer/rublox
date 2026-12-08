// GB-38: Tessa's Closet — catalog, saves, buying (no farming), outfit code for multiplayer, art that never hides the face,
// and the hooks in index.html (hub button, regular games, multiplayer, Fashion Show stays separate).
const {test, describe} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const C = require('../dev/closet/closet_logic.js');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

function recorder(){
  const fills = []; let shapes = [], cur = null;
  const ctx = {
    canvas: {width: 112, height: 112}, fillStyle: '', strokeStyle: '', lineWidth: 1, save(){}, restore(){}, clearRect(){}, translate(){}, scale(){},
    fillRect(x, y, w, h){ fills.push({r: [x, y, x + w, y + h], c: ctx.fillStyle}); },
    beginPath(){ shapes = []; cur = null; }, closePath(){},
    moveTo(x, y){ cur = [[x, y]]; shapes.push({p: cur}); }, lineTo(x, y){ if (!cur){ cur = []; shapes.push({p: cur}); } cur.push([x, y]); },
    quadraticCurveTo(cx, cy, x, y){ if (!cur){ cur = []; shapes.push({p: cur}); } cur.push([x, y]); },
    arc(x, y, r){ shapes.push({e: [x, y, r, r]}); cur = null; }, ellipse(x, y, rx, ry){ shapes.push({e: [x, y, rx, ry]}); cur = null; },
    fill(){ shapes.forEach(s => fills.push(Object.assign({c: ctx.fillStyle}, s))); }, stroke(){ ctx.strokes = (ctx.strokes || 0) + 1; },
  };
  return {ctx, fills};
}
function inside(s, x, y){
  if (s.r) return x > s.r[0] && x < s.r[2] && y > s.r[1] && y < s.r[3];
  if (s.e){ const dx = (x - s.e[0]) / s.e[2], dy = (y - s.e[1]) / s.e[3]; return dx * dx + dy * dy < 1; }
  const p = s.p; if (!p || p.length < 3) return false; let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  return c;
}
const covers = (s, z) => { for (let x = z[0] + 1; x < z[2]; x += 2) for (let y = z[1] + 1; y < z[3]; y += 2) if (inside(s, x, y)) return [x, y]; return null; };
const EYES = [[108, 66, 118, 80], [142, 66, 152, 80]], MOUTH = [[116, 84, 144, 100]];
const seeThrough = c => { const m = /^rgba\([^)]*,\s*([\d.]+)\)$/.exec(String(c)); return !!m && +m[1] <= .6; };

describe('closet catalog', () => {
  test('at least 30 original items across hats/hair, tops, bottoms, shoes and extras', () => {
    assert.ok(C.ITEMS.length >= 30, C.ITEMS.length + ' items');
    const per = {}; C.ITEMS.forEach(it => per[it.slot] = (per[it.slot] || 0) + 1);
    ['hat', 'top', 'bottom', 'shoes'].forEach(s => assert.ok(per[s] >= 5, s + ' has ' + per[s]));
    assert.ok(per.back + per.face >= 6, 'extras');
    assert.equal(new Set(C.ITEMS.map(i => i.id)).size, C.ITEMS.length, 'unique ids');
    assert.equal(new Set(C.ITEMS.map(i => i.n)).size, C.ITEMS.length, 'unique code numbers');
    C.ITEMS.forEach(it => { assert.ok(it.n > 0 && it.n < 36 * 36); assert.ok(it.name && it.emoji); assert.ok(C.ALL_SLOTS.includes(it.slot)); });
    const tabSlots = C.TABS.flatMap(t => t.slots).sort(); assert.deepEqual(tabSlots, C.ALL_SLOTS.slice().sort());
  });
  test('some free, some for coins, all under the price cap; 12 colour choices', () => {
    const free = C.ITEMS.filter(C.isFree), paid = C.ITEMS.filter(i => !C.isFree(i));
    assert.ok(free.length >= 5 && paid.length >= 15);
    paid.forEach(it => assert.ok(C.priceOf(it) > 0 && C.priceOf(it) <= C.PRICE_MAX, it.id));
    assert.equal(C.COLORS.length, 12); C.COLORS.forEach(c => assert.match(c.hex, /^#[0-9a-f]{6}$/));
    ['hat', 'top', 'bottom', 'shoes', 'back'].forEach(s => assert.ok(free.some(i => i.slot === s), 'a free ' + s));
  });
});

describe('closet saves', () => {
  test('a fresh or damaged save is the plain outfit', () => {
    for (const bad of [null, undefined, 7, 'x', [], {owned: 'all'}, {worn: 5, slots: 'no'}, {worn: {hat: {id: 'nope'}}}, {v: 1, owned: [null, 3, 'tiara', 'tiara', 'bow'], worn: {top: {id: 'tiara'}}, slots: [1, {}, null, {hat: {id: 'bow', c: 99}}]}]){
      const st = C.cleanState(bad);
      assert.equal(st.v, 1); assert.equal(st.slots.length, C.SLOT_COUNT); assert.ok(Array.isArray(st.owned));
      st.owned.forEach(id => assert.ok(C.itemOf(id) && !C.isFree(C.itemOf(id))));
      assert.equal(new Set(st.owned).size, st.owned.length);
    }
    assert.equal(C.cleanState(null).worn, null);
    assert.deepEqual(C.cleanState({owned: ['tiara', 'tiara', 'bow']}).owned, ['tiara']);
    assert.equal(C.cleanState({worn: {hat: {id: 'tiara', c: 1}}}).worn, null, 'unbought paid item is not worn');
    assert.equal(C.cleanState({worn: {hat: {id: 'bow', c: 99}}}).worn.hat.c, 0, 'bad colour → item default');
  });
  test('buying spends coins only, never goes below zero, never pays out', () => {
    let st = C.fresh();
    const o = C.setPiece(C.setPiece(C.setPiece(null, 'tiara', 2), 'backpack'), 'skates');
    assert.equal(C.costOf(st, o), 240);
    const poor = C.buy(st, o, 100); assert.equal(poor.ok, false); assert.equal(poor.coins, 100); assert.equal(poor.spent, 0); assert.equal(poor.need, 140);
    const r = C.buy(st, o, 500); assert.ok(r.ok); assert.equal(r.coins, 260); assert.equal(r.spent, 240);
    st = r.state;
    const again = C.buy(st, o, 260); assert.equal(again.coins, 260, 'owned items are not charged twice');
    assert.ok(C.wear(st, o).ok);
    // fuzz: no sequence of closet actions ever increases coins
    let coins = 1000, S = C.fresh(), draft = null;
    const ids = C.ITEMS.map(i => i.id);
    for (let i = 0; i < 4000; i++){
      const k = (i * 7919) % 5;
      if (k === 0) draft = C.togglePiece(draft, ids[(i * 31) % ids.length]);
      else if (k === 1) draft = C.setColor(draft, C.SLOTS[i % 6], i % 15 - 1);
      else if (k === 2){ const b = C.buy(S, draft, coins); assert.ok(b.coins <= coins && b.coins >= 0); coins = b.coins; S = b.state; }
      else if (k === 3){ const w = C.wear(S, draft); S = w.state; }
      else { const w = C.saveSlot(S, i % 4, draft); S = w.state; }
    }
    assert.ok(coins >= 1000 - C.ITEMS.reduce((n, it) => n + C.priceOf(it), 0));
  });
  test('wear and save need owned pieces; 3 slots', () => {
    let st = C.fresh();
    const o = C.setPiece(null, 'hoodie');
    assert.equal(C.wear(st, o).ok, false); assert.equal(C.saveSlot(st, 0, o).ok, false);
    st = C.buy(st, o, 60).state;
    st = C.saveSlot(st, 2, o).state; assert.ok(C.sameOutfit(C.loadSlot(st, 2), o));
    assert.equal(C.saveSlot(st, 3, o).ok, false); assert.equal(C.loadSlot(st, -1), null);
    st = C.wear(st, C.emptyOutfit()).state; assert.equal(st.worn, null, 'plain = null');
  });
});

describe('outfit code (multiplayer)', () => {
  test('round-trips every item and colour as 18 safe characters', () => {
    C.ITEMS.filter(it => it.slot !== 'hair').forEach((it, i) => {
      const o = C.setPiece(null, it.id, i % 12);
      const code = C.encode(o);
      assert.match(code, /^[0-9a-z]{18}$/); assert.ok(code.length <= 24);
      assert.ok(C.sameOutfit(C.decode(code), o), it.id);
    });
    assert.equal(C.encode(null), null); assert.equal(C.encode(C.emptyOutfit()), null);
  });
  test('junk codes from other players are rejected or cleaned', () => {
    for (const bad of [null, 5, '', 'zzzzzzzzzzzzzzzzzz', '<script>alert(1)', '000000000000000000', 'ABCDEFABCDEFABCDEF', '0'.repeat(30)]) assert.equal(C.cleanCode(bad), null, String(bad));
    // a tiara code placed in the shoes slot is dropped
    assert.equal(C.cleanCode('000000000080000000'), null);
    assert.equal(C.cleanCode('08z000000000000000'), '089000000000000000', 'bad colour falls back to the item colour');
  });
  test('applyOutfit layers on top of the avatar without touching it; plain keeps the old look', () => {
    const av = {head: '#ffd23f', shirt: '#3a86ff', pants: '#2d2d2d', hat: 'crown', back: 'wings', shirtPat: 'star', pantsPat: 'jeans'};
    const copy = JSON.stringify(av);
    const plain = C.applyOutfit(av, null);
    assert.deepEqual(plain, av); assert.ok(!('closet' in plain));
    const o = C.setPiece(C.setPiece(C.setPiece(null, 'beanie', 6), 'hoodie', 8), 'tutu', 0);
    const w = C.applyOutfit(av, o);
    assert.equal(JSON.stringify(av), copy, 'input not changed');
    assert.equal(w.hat, 'none'); assert.equal(w.shirt, C.COLORS[8].hex); assert.equal(w.shirtPat, 'hoodie'); assert.equal(w.pantsPat, 'skirt'); assert.equal(w.back, 'wings', 'no closet back item → keep yours');
    assert.equal(w.closet, C.encode(o));
    assert.ok(C.applyOutfit(av, C.setPiece(null, 'cape')).back === null);
  });
});

describe('closet art', () => {
  test('every item draws in 2D (all layers + icon) and nothing on the head hides the eyes or mouth', () => {
    C.ITEMS.forEach(it => {
      for (let c = 0; c < 12; c += 5){
        const av = C.applyOutfit({head: '#ffd23f'}, C.setPiece(null, it.id, c));
        const {ctx, fills} = recorder();
        ['back', 'top', 'bottom', 'shoes', 'head'].forEach(l => C.draw2d(ctx, av, l));
        if (it.slot !== 'hair') assert.ok(fills.length + (ctx.strokes || 0) > 0, it.id + ' draws');   // GB-39: hairstyles are drawn by the avatar's own hair art
        const {ctx: hctx, fills: hf} = recorder(); C.draw2d(hctx, av, 'head');
        hf.forEach(s => [...EYES, ...MOUTH].forEach(z => { const hit = covers(s, z); if (hit) assert.ok(seeThrough(s.c), it.id + ' covers the face at ' + hit + ' with ' + s.c); }));
        const {ctx: ictx} = recorder(); assert.ok(C.drawIcon(ictx, it.id, c));
      }
    });
    const {ctx} = recorder(); assert.equal(C.draw2d(ctx, {head: '#fff'}, 'head'), false, 'no code → nothing drawn');
  });
  test('every item builds 3D pieces; lenses are see-through', () => {
    const made = [];
    class Geo { constructor(...a){ this.a = a; } }
    const mkMesh = function (geo, mat){ this.geometry = geo; this.material = mat; this.position = {set(){}}; this.rotation = {}; this.scale = {set(){}}; this.userData = {}; made.push(this); };
    const T = {Mesh: mkMesh, BoxGeometry: Geo, SphereGeometry: Geo, CylinderGeometry: Geo, MeshLambertMaterial: function (o){ Object.assign(this, o); }};
    const grp = () => ({kids: [], children: [{}], add(m){ this.kids.push(m); }});
    C.ITEMS.forEach(it => {
      const g = grp(), legs = [grp(), grp()], arms = [grp(), grp()];
      const n = C.build3d(C.applyOutfit({}, C.setPiece(null, it.id)), {THREE: T, g, legs, arms, mat: c => ({color: c})});
      if (it.slot === 'top' && !['hoodie', 'heartsweater', 'puffvest', 'jacket'].includes(it.id)) return;   // plain tops are the shirt colour + front art
      if (it.id === 'shorts') return;   // Play Shorts reuse the avatar's shorts shape in your colour
      if (it.slot === 'hair') return;   // GB-39: hairstyles reuse the avatar's own 3D hair   // Play Shorts reuse the avatar's shorts shape in your colour
      assert.ok(n > 0, it.id + ' has 3D pieces');
    });
    made.filter(m => m.material && m.material.transparent).forEach(m => assert.ok(m.material.opacity <= .8));
    assert.equal(C.build3d({}, {THREE: T, g: grp()}), 0);
  });
});

describe('closet in index.html', () => {
  test('dev/closet files are inlined verbatim', () => {
    for (const f of ['dev/closet/closet_logic.js', 'dev/closet/runtime.js', 'dev/closet/closet.css', 'dev/closet/modal.html', 'dev/photobooth/runtime.js']) assert.ok(html.includes(read(f)), f);
  });
  test('opens from the hub and the avatar page; has a controls map and controller hooks', () => {
    assert.match(html, /id="hubClosetBtn"[^>]*>👗 Closet</);
    assert.match(html, /id="avClosetBtn"/);
    assert.match(html, /id="clsCtrl"[\s\S]{0,400}🎮 Controller/);
    assert.ok(html.includes("closetModal: '#clsX'"), 'B closes');
    assert.ok(html.includes("window.closetPad(s)"), 'LB/RB/X/Y + right stick');
  });
  test('worn outfit reaches the hub chip, regular games and multiplayer; the Fashion Show stays separate', () => {
    assert.ok(html.includes("drawAvatar($('#chipAv').getContext('2d'), typeof closetWorn === 'function' ? closetWorn(avatar) : avatar"));
    assert.ok(html.includes("model = buildPlayer(mode === 'fashion' || mode === 'blaster' || typeof closetWorn !== 'function' ? avatar : closetWorn(avatar))"));
    assert.ok(html.includes("ClosetRules.build3d(av, {THREE, g, legs, arms, mat, TW, TD, AW, LW, G})"));
    assert.ok(html.includes("const cc = ClosetRules.cleanCode(a.closet); if (cc) o.closet = cc;"), 'cleanAv checks the code');
    assert.ok(html.includes("function myLook(){ const av = cleanAv(avatar); const cc = typeof closetCode === 'function' ? closetCode() : null; if (cc) av.closet = cc;"), 'plain avatar + closet code to other players');
    assert.ok(html.includes("if (av.closet){ if (typeof ClosetRules === 'undefined' || (running && mode === 'fashion')) delete av.closet; else av = ClosetRules.applyOutfit(av, ClosetRules.decode(av.closet)); }"), 'buildPlayer dresses anyone carrying a code, except in the Fashion Show');
    assert.ok(html.includes("if ((av.closet || av.closethair) && typeof ClosetRules !== 'undefined') av = ClosetRules.applyOutfit(av, ClosetRules.decode(av.closet));"), '2D drawings too');
    assert.ok(/fs\.fit = cleanAv\(Object\.assign\(\{\}, avatar, s\.av \|\| \{\}\)\)/.test(html), 'fashion fits still start from your plain avatar');
    assert.ok(!/function fsBuild[^\n]*closet/.test(html));
    assert.ok(!/save\('rubloxAvatar'[^\n]*closet/.test(html), 'closet never written into rubloxAvatar');
    // the logic must run before the first avatar drawing
    assert.ok(html.indexOf('root.ClosetRules = api') < html.indexOf("const DEF = {head:'#ffd23f'"));
  });
});

describe('GB-39 hairstyles and new items', () => {
  const OLD37 = ['bow', 'headband', 'beanie', 'sunhat', 'flowercrown', 'starclips', 'buckethat', 'tiara', 'tee', 'stripetee', 'hoodie', 'heartsweater', 'jacket', 'sparkletop', 'puffvest', 'pockettee',
    'pants', 'shorts', 'tutu', 'pleatskirt', 'patchpants', 'starleggings', 'flares', 'sneakers', 'rainboots', 'sparkleshoes', 'skates', 'slippers', 'hightops', 'backpack', 'butterfly', 'cape', 'teddypack',
    'fairywings', 'roundglasses', 'starshades', 'heartshades'];
  test('the 37 original items keep their code numbers; 20+ new items incl. 10 hairstyles', () => {
    OLD37.forEach((id, i) => { const it = C.itemOf(id); assert.ok(it, id); assert.equal(it.n, i + 1, id + ' number'); });
    const fresh = C.ITEMS.filter(it => !OLD37.includes(it.id));
    assert.ok(fresh.length >= 20, fresh.length + ' new');
    assert.ok(fresh.filter(it => it.slot === 'hair').length >= 8);
    ['top', 'bottom', 'shoes'].forEach(s => assert.ok(fresh.some(it => it.slot === s), 'new ' + s));
    assert.ok(fresh.some(it => it.slot === 'back' || it.slot === 'face'), 'new extras');
    assert.ok(fresh.some(C.isFree) && fresh.some(it => !C.isFree(it)), 'some free, some coins');
    fresh.forEach(it => assert.ok(C.priceOf(it) <= C.PRICE_MAX));
    assert.equal(C.TABS[0].id, 'hair');
  });
  test('clothes code stays 18 chars; hair rides in its own 3-char code; old codes still decode', () => {
    const o = C.setPiece(C.setPiece(C.setPiece(null, 'tiara', 3), 'skates', 5), 'hairspace', 0);
    assert.equal(C.encode(o), '0830000000r5000000');
    assert.equal(C.encodeHair(o), '170');
    const hairOnly = C.setPiece(null, 'hairwolf', 2);
    assert.equal(C.encode(hairOnly), null);
    assert.match(C.encodeHair(hairOnly), /^[0-9a-z]{3}$/);
    C.ITEMS.filter(it => it.slot === 'hair').forEach(it => { const h = C.encodeHair(C.setPiece(null, it.id, 4)); assert.equal(C.decodeHair(h).id, it.id); assert.equal(C.decodeHair(h).c, 4); });
    for (const bad of [null, 3, '', 'zzz', '010', '1700', '<b>']) assert.equal(C.cleanHairCode(bad), bad === '010' ? null : null, String(bad));
  });
  test('a closet hairstyle changes the hair and its colour; without one your own hair stays', () => {
    const base = {hair: 'short', hairColor: '#000000', hat: 'crown'};
    const a = C.applyOutfit(base, C.setPiece(null, 'hairbraids', 5));
    assert.equal(a.hair, 'twinbraids'); assert.equal(a.hairColor, C.COLORS[5].hex); assert.equal(a.hat, 'crown'); assert.ok(!a.closet);
    const b = C.applyOutfit({hair: 'short', closethair: C.encodeHair(C.setPiece(null, 'hairbun', 1))}, null);
    assert.equal(b.hair, 'bun', 'other player carrying only a hair code');
    const c = C.applyOutfit(base, null);
    assert.equal(c.hair, 'short'); assert.ok(!c.closethair);
  });
  test('old saves (no hair) keep working; hair in a save must be owned', () => {
    const old = {v: 1, owned: ['tiara'], worn: {hat: {id: 'tiara', c: 1}}, slots: [null, {top: {id: 'hoodie', c: 2}}, null]};
    const st = C.cleanState(old);
    assert.equal(st.worn.hat.id, 'tiara'); assert.equal(st.worn.hair, null); assert.equal(st.slots[1], null, 'unowned hoodie dropped as before');
    const st2 = C.cleanState({v: 1, owned: ['hairbun'], worn: {hair: {id: 'hairbun', c: 3}}, slots: [null, null, {hair: {id: 'hairwolf'}}]});
    assert.equal(st2.worn.hair.id, 'hairbun'); assert.equal(st2.slots[2], null);
    assert.ok(C.owns(C.fresh(), 'hairlong'), 'free hairstyle');
  });
  test('mid-room look updates are wired', () => {
    assert.ok(html.includes("{t: 'lookupd', name: myLook().name, av: myLook().av}"));
    assert.ok(html.includes("else if (d.t === 'lookupd')"));
    assert.ok(html.includes("case 'roster': mpSetRoster(d.roster); mpRedressAll(); mpRender(); break;"));
    assert.ok(html.includes('closetLookChanged();'));
    assert.ok(html.includes('cleanHairCode(a.closethair)'));
  });
});
