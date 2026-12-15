// GB-39: Adopt a Pet 2 (Starbright Sanctuary) rules + wiring.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const R = require('../dev/adopt2/adopt2_logic.js');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const T0 = new Date(2026, 11, 13, 10, 0, 0).getTime();

test('roster: 22 original pets across Cozy / Sparkly / Dreamy, unique ids and names', () => {
  assert.equal(R.PETS.length, 22);
  assert.equal(new Set(R.PETS.map(p => p.id)).size, 22);
  assert.equal(new Set(R.PETS.map(p => p.name)).size, 22);
  [0, 1, 2].forEach(t => assert.ok(R.PETS.filter(p => p.t === t).length >= 4, 'tier ' + t));
  ['Starlight Fox', 'Cloud Bunny', 'Honey Bear', 'Bubble Otter', 'Peach Axolotl', 'Velvet Kitten', 'Clover Corgi', 'Dewdrop Dragon'].forEach(n => assert.ok(R.PETS.some(p => p.name === n), n));
  assert.deepEqual(R.TIERS.map(t => t.name), ['Cozy', 'Sparkly', 'Dreamy']);
  assert.deepEqual(R.STAGES.map(s => s.name), ['Baby', 'Sprout', 'Bestie', 'Star Pal']);
});
test('first daily roll offers one pet of each tier; rolls are stable for the day and rerolls are limited', () => {
  const s = R.fresh(T0);
  const k = R.todayRoll(s, T0);
  assert.equal(k.length, 3);
  assert.deepEqual(k.map(id => R.PET[id].t), [0, 1, 2]);
  assert.deepEqual(R.todayRoll(s, T0 + 3600e3), k);
  assert.ok(R.reroll(s, T0).ok); assert.ok(R.reroll(s, T0).ok);
  assert.equal(R.reroll(s, T0).ok, false);
  const next = R.todayRoll(s, T0 + 86400e3); assert.equal(s.roll.n, 0); assert.equal(next.length, 3);
});
test('adopting: names are cleaned/filtered, no duplicates, becomes the active pet', () => {
  const s = R.fresh(T0);
  const a = R.adopt(s, 'fox', 'Nova', T0);
  assert.ok(a.ok); assert.equal(s.pets[0].n, 'Nova'); assert.equal(s.active, 0);
  assert.equal(R.adopt(s, 'fox', 'Again', T0).why, 'have');
  assert.equal(R.adopt(s, 'kitten', 'stupid', T0).why, 'name');
  assert.equal(R.adopt(s, 'nope', 'X', T0).why, 'kind');
  const b = R.adopt(s, 'kitten', '', T0); assert.ok(b.ok); assert.equal(s.pets[1].n, 'Velvet');
  assert.ok(b.unlocked.includes('scarf'), 'adopting 2 pets unlocks the Cozy Scarf');
});
test('care fills needs and grows the pet Baby → Sprout → Bestie → Star Pal over days, paying stage coins once', () => {
  const s = R.fresh(T0); R.adopt(s, 'corgi', 'Pip', T0);
  let t = T0, coinsPaid = 0, grew = [];
  for (let day = 0; day < 6; day++){
    for (let round = 0; round < 12; round++){
      t += R.DECAY_MS * 40;   // needs drop so care counts again
      ['feed', 'brush', 'bath', 'cuddle'].forEach(a => { const r = R.care(s, 0, a, null, t); if (r.ok){ coinsPaid += r.coins; if (r.grew != null) grew.push(r.grew); } });
      const f = R.care(s, 0, 'fetch', {score: 1}, t); if (f.ok){ coinsPaid += f.coins; if (f.grew != null) grew.push(f.grew); }
    }
  }
  assert.equal(R.stageOf(s.pets[0].xp), 3);
  assert.deepEqual(grew, [1, 2, 3]);
  assert.equal(s.pets[0].paid, 3);
  assert.ok(coinsPaid <= R.COIN_DAY_CAP * 6 && coinsPaid > 0);
});
test('a need that is already full gives nothing (no spamming), daily xp per pet is capped', () => {
  const s = R.fresh(T0); R.adopt(s, 'bear', '', T0);
  s.pets[0].needs.h = 99;
  assert.equal(R.care(s, 0, 'feed', null, T0).why, 'full');
  let gained = 0, t = T0;
  for (let i = 0; i < 200; i++){ t += R.DECAY_MS * 60; if (new Date(t).getDate() !== new Date(T0).getDate()) break; const r = R.care(s, 0, ['feed', 'brush', 'bath', 'cuddle'][i % 4], null, t); if (r.ok) gained += r.gain; }
  assert.ok(gained <= R.DAY_XP_CAP, 'gained ' + gained);
});
test('coins are capped per day and for life (no farming)', () => {
  const s = R.fresh(T0);
  let total = 0; for (let i = 0; i < 100; i++) total += R.payCoins(s, 7, T0);
  assert.equal(total, R.COIN_DAY_CAP);
  let life = total; for (let d = 1; d < 60; d++) for (let i = 0; i < 20; i++) life += R.payCoins(s, 7, T0 + d * 86400e3);
  assert.equal(life, R.COIN_LIFE_CAP);
  assert.equal(R.payCoins(s, 50, T0 + 999 * 86400e3), 0);
  const s2 = R.fresh(T0); R.adopt(s2, 'otter', '', T0);
  let play = 0, t = T0; for (let i = 0; i < 200; i++){ t += 1000; s2.pets[0].needs.f = 10; const r = R.care(s2, 0, 'fetch', {score: 1}, t); if (r.ok) play += r.coins; }
  assert.ok(play <= R.COIN_DAY_CAP, 'fetch coins ' + play);
});
test('accessories: free ones to start, stage/pet unlocks, coin shop, equip toggles per slot', () => {
  const s = R.fresh(T0); R.adopt(s, 'bunny', '', T0);
  assert.ok(R.ACCS.length >= 12); R.SLOTS.forEach(sl => assert.ok(R.ACCS.some(a => a.slot === sl), sl));
  assert.deepEqual(s.unlocked.sort(), ['bow', 'daisy', 'heart', 'specs']);
  assert.equal(R.equip(s, 0, 'tophat').why, 'locked');
  assert.ok(R.equip(s, 0, 'bow').on); assert.equal(s.pets[0].acc.head, 'bow');
  assert.ok(R.equip(s, 0, 'daisy').on); assert.equal(s.pets[0].acc.head, 'daisy');
  assert.equal(R.equip(s, 0, 'daisy').on, false); assert.equal(s.pets[0].acc.head, undefined);
  assert.equal(R.buy(s, 'beret', 10).why, 'coins');
  const b = R.buy(s, 'beret', 100); assert.ok(b.ok); assert.equal(b.coins, 60);
  assert.equal(R.buy(s, 'beret', 100).why, 'have');
  assert.equal(R.buy(s, 'tophat', 999).why, 'notforsale');
  s.pets[0].xp = 200; assert.ok(R.unlockCheck(s).includes('fairy'));
  assert.deepEqual(R.setLegacy(s, true), ['pawtag']);
});
test('lighting moods + graphics quality: smart defaults, saved choices', () => {
  assert.equal(R.defaultQuality({w: 390, h: 844, touch: true, cores: 8, mem: 8}), 'smooth');
  assert.equal(R.defaultQuality({w: 1920, h: 1080, cores: 12, mem: 16}), 'ultra');
  assert.equal(R.defaultQuality({w: 1280, h: 800, cores: 4, mem: 4}), 'high');
  const s = R.fresh(T0);
  assert.equal(R.quality(s, {w: 390, h: 844, touch: true}), 'smooth');
  assert.ok(R.setQuality(s, 'ultra')); assert.equal(R.quality(s, {touch: true}), 'ultra');
  assert.equal(R.setQuality(s, 'mega'), false);
  assert.ok(R.setMood(s, 'twilight')); assert.equal(R.setMood(s, 'disco'), false);
  assert.equal(R.nextMood('twilight'), 'golden');
  assert.ok(R.QUALITY.ultra.shadow > R.QUALITY.high.shadow && R.QUALITY.high.shadow > R.QUALITY.smooth.shadow);
  const back = R.clean(JSON.parse(JSON.stringify(s)), T0);
  assert.equal(back.settings.q, 'ultra'); assert.equal(back.settings.auto, false); assert.equal(back.settings.mood, 'twilight');
});
test('save/load: round trip, junk and tampering are cleaned, old empty saves are fine', () => {
  const s = R.fresh(T0); R.adopt(s, 'dragon', 'Dew', T0); R.care(s, 0, 'feed', null, T0); R.equip(s, 0, 'heart');
  const back = R.clean(JSON.parse(JSON.stringify(s)), T0);
  assert.equal(back.pets[0].n, 'Dew'); assert.equal(back.pets[0].acc.neck, 'heart'); assert.equal(back.pets[0].xp, s.pets[0].xp);
  const bad = R.clean({pets: [{k: 'dragon', xp: 1e9, needs: {h: 999}, acc: {head: 'heart', neck: 'nope'}}, {k: 'dragon'}, {k: 'ghost'}], unlocked: ['tiara', 'zzz'], coins: {today: 9999, life: -5}, settings: {q: 'mega', mood: 'x'}}, T0);
  assert.equal(bad.pets.length, 1); assert.equal(bad.pets[0].xp, 1e5); assert.equal(bad.pets[0].needs.h, 100); assert.deepEqual(bad.pets[0].acc, {});
  assert.ok(bad.unlocked.includes('tiara') && !bad.unlocked.includes('zzz'));
  assert.equal(bad.coins.today, R.COIN_DAY_CAP); assert.equal(bad.coins.life, 0);
  assert.equal(bad.settings.q, null); assert.equal(bad.settings.mood, 'golden');
  ['', null, 'x', 5, []].forEach(v => assert.equal(R.clean(v, T0).pets.length, 0));
  assert.equal(R.KEY, 'adoptAPet2V1');
});
test('wired into Rublox: own renderer, game card, controller, no global lighting changes', () => {
  assert.match(html, /\{id:'adopt2', name:'Adopt a Pet 2'[^\n]*draw: drawAdopt2, playable: true/);
  assert.ok(html.indexOf("{id:'adopt2'") < html.indexOf("{id:'pets',"), 'shown right next to the original');
  assert.match(html, /if \(id === 'adopt2'\)\{ if \(typeof window !== 'undefined' && window\.AP2\) window\.AP2\.open\(\); return; \}/);
  const rt = fs.readFileSync(path.join(ROOT, 'dev/adopt2/runtime.js'), 'utf8');
  assert.ok(html.includes(rt.trim().slice(0, 4000)) && html.includes(rt.trim().slice(-2000)), 'runtime inlined');
  assert.ok(html.includes(fs.readFileSync(path.join(ROOT, 'dev/adopt2/adopt2_logic.js'), 'utf8').trim()), 'logic inlined');
  assert.ok(html.includes(fs.readFileSync(path.join(ROOT, 'dev/adopt2/adopt2.css'), 'utf8').trim()), 'css inlined');
  assert.match(rt, /new THREE\.WebGLRenderer\(\{canvas: cv/);
  assert.match(rt, /ACESFilmicToneMapping/); assert.match(rt, /PCFSoftShadowMap/); assert.match(rt, /HemisphereLight/); assert.match(rt, /FogExp2/); assert.match(rt, /MeshPhysicalMaterial/); assert.match(rt, /PMREMGenerator/);
  // the AP2 code only touches its own renderer/scene
  assert.ok(!/(?<![.\w])renderer\.|Obby\.renderer|THREE\.ColorManagement/.test(rt), 'never touches the shared Rublox renderer or global color settings');
  assert.match(rt, /setCoins\(Math\.min\(999999/);
  assert.match(html, /ap2: '#ap2X', ap2Adopt: '#ap2AdoptX'/);
  assert.match(html, /window\.ap2Pad\(s\)\) return;/);
});

// winter pals + looks update
const NEW_PETS = ['penguin', 'sealpup', 'hedgehog', 'redpanda', 'snowowl', 'frostdeer'];
const NEW_ACCS = ['beanie', 'earmuffs', 'santa', 'icescarf', 'mittens', 'carrotnose', 'iceshades', 'snowcape'];
test('new winter pets: 6 added across Cozy / Sparkly / Dreamy, and new outfits cover every slot', () => {
  NEW_PETS.forEach(id => assert.ok(R.PET[id], id));
  assert.deepEqual(NEW_PETS.map(id => R.PET[id].t).sort(), [0, 0, 1, 1, 2, 2]);
  NEW_PETS.forEach(id => { const p = R.PET[id]; assert.ok(['quad', 'bunny', 'bird', 'swim', 'shell'].includes(p.b), id); assert.equal(p.c.length, 3); });
  assert.equal(NEW_ACCS.length, 8);
  NEW_ACCS.forEach(id => assert.ok(R.ACC[id], id));
  R.SLOTS.forEach(sl => assert.ok(NEW_ACCS.some(id => R.ACC[id].slot === sl), sl));
  assert.equal(R.MAX_PETS, 22);
  assert.equal(R.COIN_DAY_CAP, 60); assert.equal(R.COIN_LIFE_CAP, 900);
  const rt = fs.readFileSync(path.join(ROOT, 'dev/adopt2/runtime.js'), 'utf8');
  NEW_PETS.forEach(id => assert.ok(rt.includes("K.id === '" + id + "'"), 'mesh for ' + id));
  NEW_ACCS.forEach(id => assert.ok(rt.includes("'" + id + "'"), 'mesh for ' + id));
});
test('new pets can be adopted, grow through all stages, and survive save/load', () => {
  NEW_PETS.forEach(id => {
    const s = R.fresh(T0); const a = R.adopt(s, id, '', T0); assert.ok(a.ok, id);
    let t = T0; for (let day = 0; day < 6; day++) for (let round = 0; round < 12; round++){ t += R.DECAY_MS * 40; ['feed', 'brush', 'bath', 'cuddle'].forEach(x => R.care(s, 0, x, null, t)); }
    assert.equal(R.stageOf(s.pets[0].xp), 3, id);
    const back = R.clean(JSON.parse(JSON.stringify(s)), t); assert.equal(back.pets.length, 1); assert.equal(back.pets[0].k, id);
  });
});
test('new outfits unlock by stage / pet count / boutique and equip into their slot; old saves stay intact', () => {
  const s = R.fresh(T0); R.adopt(s, 'penguin', '', T0);
  assert.equal(R.equip(s, 0, 'beanie').why, 'locked');
  s.pets[0].xp = 30; assert.ok(R.unlockCheck(s).includes('beanie'));
  assert.ok(R.equip(s, 0, 'beanie').on); assert.equal(s.pets[0].acc.head, 'beanie');
  ['hedgehog', 'sealpup'].forEach(k => R.adopt(s, k, '', T0)); assert.ok(s.unlocked.includes('earmuffs'));
  const b = R.buy(s, 'santa', 50); assert.ok(b.ok); assert.equal(b.coins, 5);
  assert.ok(R.equip(s, 0, 'santa').on); assert.equal(s.pets[0].acc.head, 'santa');
  assert.ok(R.equip(s, 0, 'snowcape').why === 'locked');
  const back = R.clean(JSON.parse(JSON.stringify(s)), T0); assert.equal(back.pets[0].acc.head, 'santa'); assert.ok(back.unlocked.includes('santa'));
  // a save from before this update (old pets + old outfits) loads unchanged
  const old = R.clean({v: 1, pets: [{k: 'fox', n: 'Nova', xp: 100, acc: {head: 'bow', neck: 'scarf'}}, {k: 'corgi', n: 'Pip', xp: 5}], active: 1, unlocked: ['bow', 'daisy', 'heart', 'specs', 'scarf'], seen: {fox: 1, corgi: 1}, roll: {day: '2026-12-13', n: 0, k: ['bear', 'otter', 'dragon']}}, T0);
  assert.equal(old.pets.length, 2); assert.equal(old.active, 1); assert.deepEqual(old.pets[0].acc, {head: 'bow', neck: 'scarf'});
  assert.deepEqual(old.roll.k, ['bear', 'otter', 'dragon']); assert.ok(!old.unlocked.includes('beanie'));
});
