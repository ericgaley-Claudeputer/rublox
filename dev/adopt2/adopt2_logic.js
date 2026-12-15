/* Adopt a Pet 2: Starbright Sanctuary — rules (pure, testable). Save key: adoptAPet2V1 (optional, new). */
(function(root, factory){
  const R = factory();
  if (typeof module === 'object' && module.exports) module.exports = R;
  else root.Adopt2Rules = R;
})(typeof self !== 'undefined' ? self : this, function(){
  'use strict';
  const KEY = 'adoptAPet2V1';
  const TIERS = [
    {id: 'cozy', name: 'Cozy', emoji: '🧸', color: '#ffb46b', w: 68},
    {id: 'sparkly', name: 'Sparkly', emoji: '✨', color: '#5fd0ff', w: 25},
    {id: 'dreamy', name: 'Dreamy', emoji: '🌙', color: '#c58bff', w: 7}];
  // b: body type, c: [fur, belly/accent, extra], p: personality (animation)
  const PETS = [
    {id: 'corgi',   name: 'Clover Corgi',    t: 0, b: 'quad', ear: 'pointy', tail: 'stub',   c: ['#e39a4c', '#fff4e4', '#3a2a22'], p: 'wiggle', emoji: '🐶', likes: 'fetch'},
    {id: 'kitten',  name: 'Velvet Kitten',   t: 0, b: 'quad', ear: 'pointy', tail: 'long',   c: ['#8b7fa8', '#efe6ff', '#f2a7c3'], p: 'stretch', emoji: '🐱', likes: 'cuddles'},
    {id: 'bear',    name: 'Honey Bear',      t: 0, b: 'quad', ear: 'round',  tail: 'stub',   c: ['#b9773f', '#f4d29a', '#ffb43a'], p: 'sway', emoji: '🐻', likes: 'snacks'},
    {id: 'axolotl', name: 'Peach Axolotl',   t: 0, b: 'swim', ear: 'gills',  tail: 'fin',    c: ['#ffb3a7', '#ffe3dc', '#ff6f8e'], p: 'wiggle', emoji: '🦎', likes: 'bubble baths'},
    {id: 'duckling',name: 'Puddle Duckling', t: 0, b: 'bird', ear: 'none',   tail: 'stub',   c: ['#ffd95a', '#fff2b8', '#ff9f2e'], p: 'hop', emoji: '🐥', likes: 'puddles'},
    {id: 'bunny',   name: 'Biscuit Bunny',   t: 0, b: 'bunny',ear: 'long',   tail: 'puff',   c: ['#d8b48c', '#fff6ea', '#ffb7c5'], p: 'hop', emoji: '🐰', likes: 'brushing'},
    {id: 'cloudbun',name: 'Cloud Bunny',     t: 1, b: 'bunny',ear: 'long',   tail: 'puff',   c: ['#f5f8ff', '#dfe9ff', '#9fd2ff'], p: 'float', emoji: '☁️', likes: 'naps', fx: 'cloud'},
    {id: 'otter',   name: 'Bubble Otter',    t: 1, b: 'swim', ear: 'round',  tail: 'long',   c: ['#8a5a3c', '#e9c9a6', '#7fd8ff'], p: 'spin', emoji: '🦦', likes: 'bubble baths'},
    {id: 'tortoise',name: 'Mossy Tortoise',  t: 1, b: 'shell',ear: 'none',   tail: 'stub',   c: ['#9ccf73', '#5c8f4a', '#ffd1e6'], p: 'sway', emoji: '🐢', likes: 'sunbeams'},
    {id: 'fawn',    name: 'Petal Fawn',      t: 1, b: 'quad', ear: 'pointy', tail: 'stub',   c: ['#c98d5a', '#fff1df', '#ff9fc6'], p: 'hop', emoji: '🦌', likes: 'flowers', fx: 'spots'},
    {id: 'hamster', name: 'Sugarplum Hamster',t: 1,b: 'bunny',ear: 'round',  tail: 'none',   c: ['#c9a2e8', '#fff0fb', '#ff8fd0'], p: 'spin', emoji: '🐹', likes: 'snacks'},
    {id: 'owlet',   name: 'Lemon Owlet',     t: 1, b: 'bird', ear: 'tuft',   tail: 'stub',   c: ['#f3e27a', '#fffbe0', '#8a6a3a'], p: 'tilt', emoji: '🦉', likes: 'stories'},
    {id: 'fox',     name: 'Starlight Fox',   t: 2, b: 'quad', ear: 'pointy', tail: 'bushy',  c: ['#3b4b9e', '#e8eeff', '#ffe27a'], p: 'spin', emoji: '🦊', likes: 'stargazing', fx: 'stars'},
    {id: 'dragon',  name: 'Dewdrop Dragon',  t: 2, b: 'quad', ear: 'horns',  tail: 'long',   c: ['#5fd3c4', '#e4fff9', '#7fb8ff'], p: 'float', emoji: '🐉', likes: 'rain songs', fx: 'wings'},
    {id: 'wingpony',name: 'Aurora Wingpony', t: 2, b: 'quad', ear: 'pointy', tail: 'bushy',  c: ['#fdf6ff', '#ffd6f2', '#8fe8ff'], p: 'float', emoji: '🦄', likes: 'rainbows', fx: 'wings'},
    {id: 'narwhal', name: 'Nebula Narwhal',  t: 2, b: 'swim', ear: 'horn',   tail: 'fin',    c: ['#7a6cff', '#dcd6ff', '#ffb8f0'], p: 'float', emoji: '🐋', likes: 'moonbeams', fx: 'stars'},
    // winter pals (new, optional in saves)
    {id: 'penguin', name: 'Cocoa Penguin',   t: 0, b: 'bird', ear: 'none',   tail: 'stub',   c: ['#34405e', '#fffaf2', '#ffb03a'], p: 'wiggle', emoji: '🐧', likes: 'hot cocoa'},
    {id: 'sealpup', name: 'Snowdrop Seal Pup',t: 0,b: 'swim', ear: 'none',   tail: 'fin',    c: ['#eef3f8', '#ffffff', '#9fb6cc'], p: 'sway', emoji: '🦭', likes: 'snow slides'},
    {id: 'hedgehog',name: 'Holly Hedgehog',  t: 1, b: 'bunny',ear: 'round',  tail: 'stub',   c: ['#c89a6b', '#f6e3c8', '#7a5236'], p: 'wiggle', emoji: '🦔', likes: 'holly berries'},
    {id: 'redpanda',name: 'Cinnamon Red Panda',t: 1,b: 'quad',ear: 'pointy', tail: 'bushy',  c: ['#d8703a', '#fff3e2', '#5a3326'], p: 'stretch', emoji: '🦝', likes: 'tree naps'},
    {id: 'snowowl', name: 'Snowbell Owl',    t: 2, b: 'bird', ear: 'tuft',   tail: 'stub',   c: ['#f7f9ff', '#ffffff', '#3b3a4a'], p: 'tilt', emoji: '🦉', likes: 'snowy nights', fx: 'snow'},
    {id: 'frostdeer',name: 'Frostberry Deer',t: 2, b: 'quad', ear: 'pointy', tail: 'stub',   c: ['#cfe6ff', '#ffffff', '#8fd0ff'], p: 'float', emoji: '🦌', likes: 'frost flowers', fx: 'frost'}];
  const PET = {}; PETS.forEach(p => { PET[p.id] = p; });
  const STAGES = [
    {id: 'baby', name: 'Baby', emoji: '🍼', xp: 0, scale: .62, coins: 0},
    {id: 'sprout', name: 'Sprout', emoji: '🌱', xp: 30, scale: .78, coins: 10},
    {id: 'bestie', name: 'Bestie', emoji: '💞', xp: 90, scale: .92, coins: 20},
    {id: 'starpal', name: 'Star Pal', emoji: '🌟', xp: 180, scale: 1.06, coins: 40}];
  // care actions: need they fill, xp, zone
  const CARE = {
    feed:   {name: 'Feed', emoji: '🥕', need: 'h', xp: 8, zone: 'cottage'},
    cuddle: {name: 'Cuddle', emoji: '🤗', need: 'l', xp: 6, zone: 'cottage'},
    brush:  {name: 'Brush', emoji: '🪮', need: 'c', xp: 8, zone: 'spa'},
    bath:   {name: 'Bubble Bath', emoji: '🛁', need: 'c', xp: 10, zone: 'spa'},
    fetch:  {name: 'Fetch', emoji: '🎾', need: 'f', xp: 12, zone: 'park'},
    bubbles:{name: 'Bubble Pop', emoji: '🫧', need: 'f', xp: 10, zone: 'park'}};
  const NEEDS = ['h', 'c', 'f', 'l'];
  const NEED_NAMES = {h: 'Tummy', c: 'Clean', f: 'Fun', l: 'Love'};
  const FILL = 35, FULL = 92, DECAY_MS = 40000, DAY_XP_CAP = 120;
  const ZONES = [
    {id: 'meadow', name: 'Adoption Meadow', emoji: '🌼'},
    {id: 'spa', name: 'Grooming Spa', emoji: '🛁'},
    {id: 'park', name: 'Play Park', emoji: '🎾'},
    {id: 'cottage', name: 'Cozy Pet Cottage', emoji: '🏡'}];
  const SLOTS = ['head', 'neck', 'face', 'back'];
  // u: how it unlocks — free, {stage:n} (any pet reaches that stage), {pets:n} (adopt that many), {price:n} (buy in the Spa boutique), legacy
  const ACCS = [
    {id: 'daisy',    name: 'Daisy Crown',     slot: 'head', emoji: '🌼', u: 'free'},
    {id: 'bow',      name: 'Polka Bow',       slot: 'head', emoji: '🎀', u: 'free'},
    {id: 'heart',    name: 'Heart Collar',    slot: 'neck', emoji: '💗', u: 'free'},
    {id: 'specs',    name: 'Round Specs',     slot: 'face', emoji: '👓', u: 'free'},
    {id: 'bell',     name: 'Jingle Collar',   slot: 'neck', emoji: '🔔', u: {stage: 1}},
    {id: 'tophat',   name: 'Tiny Top Hat',    slot: 'head', emoji: '🎩', u: {stage: 2}},
    {id: 'fairy',    name: 'Fairy Wings',     slot: 'back', emoji: '🧚', u: {stage: 3}},
    {id: 'scarf',    name: 'Cozy Scarf',      slot: 'neck', emoji: '🧣', u: {pets: 2}},
    {id: 'shades',   name: 'Star Shades',     slot: 'face', emoji: '🕶️', u: {pets: 4}},
    {id: 'beret',    name: 'Berry Beret',     slot: 'head', emoji: '🫐', u: {price: 40}},
    {id: 'pearls',   name: 'Pearl Necklace',  slot: 'neck', emoji: '🦪', u: {price: 50}},
    {id: 'butterfly',name: 'Butterfly Wings', slot: 'back', emoji: '🦋', u: {price: 80}},
    {id: 'tiara',    name: 'Star Tiara',      slot: 'head', emoji: '👑', u: {price: 120}},
    {id: 'pawtag',   name: 'Classic Paw Tag', slot: 'neck', emoji: '🐾', u: 'legacy'},
    // winter looks (new, optional in saves)
    {id: 'beanie',   name: 'Pom-Pom Beanie',  slot: 'head', emoji: '🧶', u: {stage: 1}},
    {id: 'earmuffs', name: 'Fluffy Earmuffs', slot: 'head', emoji: '🎧', u: {pets: 3}},
    {id: 'santa',    name: 'Santa Hat',       slot: 'head', emoji: '🎅', u: {price: 45}},
    {id: 'icescarf', name: 'Snowflake Scarf', slot: 'neck', emoji: '❄️', u: {stage: 2}},
    {id: 'mittens',  name: 'Mitten Necklace', slot: 'neck', emoji: '🧤', u: {price: 35}},
    {id: 'carrotnose',name: 'Carrot Nose',    slot: 'face', emoji: '🥕', u: {pets: 6}},
    {id: 'iceshades',name: 'Icicle Shades',   slot: 'face', emoji: '🧊', u: {price: 60}},
    {id: 'snowcape', name: 'Snowdrift Cape',    slot: 'back', emoji: '🧥', u: {stage: 3}}];
  const ACC = {}; ACCS.forEach(a => { ACC[a.id] = a; });
  const MOODS = [
    {id: 'golden', name: 'Golden Hour', emoji: '🌅'},
    {id: 'sunny', name: 'Sunny Day', emoji: '☀️'},
    {id: 'twilight', name: 'Cozy Twilight', emoji: '🌙'}];
  const QUALITY = {
    ultra:  {id: 'ultra', name: 'Ultra', pr: 2, shadow: 4096, soft: true, aa: true, lamps: 6, sparks: 160, env: true, physical: true},
    high:   {id: 'high', name: 'High', pr: 1.5, shadow: 2048, soft: true, aa: true, lamps: 4, sparks: 90, env: true, physical: true},
    smooth: {id: 'smooth', name: 'Smooth', pr: 1, shadow: 1024, soft: false, aa: false, lamps: 2, sparks: 40, env: false, physical: false}};
  const QORDER = ['ultra', 'high', 'smooth'];
  const MAX_PETS = PETS.length;
  const COIN_DAY_CAP = 60, COIN_LIFE_CAP = 900, PLAY_COINS = 3;
  const NAMES = ['Mochi', 'Pip', 'Clover', 'Biscuit', 'Luna', 'Sprinkle', 'Maple', 'Pudding', 'Bean', 'Dottie', 'Twinkle', 'Puddle', 'Nova', 'Waffles', 'Peach', 'Honey', 'Comet', 'Juniper', 'Pebble', 'Marshmallow'];
  const BAD = ['fuck', 'fuk', 'shit', 'bitch', 'cunt', 'pussy', 'slut', 'whore', 'nigg', 'retard', 'porn', 'penis', 'vagina', 'boob', 'nazi', 'hitler'];
  const BAD_WORD = ['ass', 'sex', 'sexy', 'fat', 'gun', 'dick', 'cock', 'fag', 'kkk', 'rape', 'damn', 'crap', 'piss', 'idiot', 'stupid', 'dumb', 'loser', 'ugly', 'hate', 'kill', 'die', 'poop', 'butt', 'fart', 'weed', 'drug', 'beer'];

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  function dayKey(now){ const d = new Date(now == null ? Date.now() : now); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function nameBad(n){
    const s = String(n).toLowerCase().replace(/[@4]/g, 'a').replace(/3/g, 'e').replace(/[1!|]/g, 'i').replace(/0/g, 'o').replace(/[5$]/g, 's');
    const flat = s.replace(/[^a-z]/g, ''), words = s.split(/[^a-z]+/).filter(Boolean);
    return BAD.some(w => flat.includes(w)) || words.concat([flat]).some(w => BAD_WORD.some(b => w === b || w === b + 's' || w === b + 'y'));
  }
  function nameClean(n){ let s = String(n || '').replace(/[^A-Za-z0-9 '\-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14); s = s ? s[0].toUpperCase() + s.slice(1) : ''; return s && !nameBad(s) ? s : ''; }
  function stageOf(xp){ let i = 0; STAGES.forEach((S, k) => { if ((+xp || 0) >= S.xp) i = k; }); return i; }
  function defaultQuality(env){
    env = env || {};
    const w = +env.w || 1280, h = +env.h || 800, touch = !!env.touch, cores = +env.cores || 4, mem = +env.mem || 4;
    if (touch || Math.min(w, h) < 600) return 'smooth';
    if (cores >= 8 && mem >= 8) return 'ultra';
    return cores >= 4 ? 'high' : 'smooth';
  }
  function fresh(now){
    return {v: 1, pets: [], active: -1, unlocked: ACCS.filter(a => a.u === 'free').map(a => a.id), seen: {}, roll: null,
      coins: {day: '', today: 0, life: 0}, settings: {q: null, auto: true, mood: 'golden', cycle: false}, tut: 0, legacy: false, best: 0, t: now == null ? Date.now() : now};
  }
  function cleanPet(p, now){
    if (!p || typeof p !== 'object' || !own(PET, p.k)) return null;
    const needs = {}; NEEDS.forEach(k => { const v = p.needs && +p.needs[k]; needs[k] = clamp(isFinite(v) ? v : 60, 0, 100); });
    const acc = {}; SLOTS.forEach(s => { const a = p.acc && p.acc[s]; if (a && own(ACC, a) && ACC[a].slot === s) acc[s] = a; });
    return {k: p.k, n: nameClean(p.n) || PET[p.k].name.split(' ')[0], xp: clamp(+p.xp || 0, 0, 1e5), paid: clamp(p.paid | 0, 0, 3), needs, acc,
      t: +p.t || now, dd: typeof p.dd === 'string' ? p.dd : '', dxp: clamp(+p.dxp || 0, 0, DAY_XP_CAP), b: +p.b || now};
  }
  function clean(o, now){
    now = now == null ? Date.now() : now;
    const s = fresh(now);
    if (!o || typeof o !== 'object') return s;
    const seenK = {};
    (Array.isArray(o.pets) ? o.pets : []).forEach(p => { const c = cleanPet(p, now); if (c && !seenK[c.k] && s.pets.length < MAX_PETS){ seenK[c.k] = 1; s.pets.push(c); } });
    s.active = s.pets.length ? clamp(o.active | 0, 0, s.pets.length - 1) : -1;
    if (Array.isArray(o.unlocked)) o.unlocked.forEach(a => { if (own(ACC, a) && s.unlocked.indexOf(a) < 0) s.unlocked.push(a); });
    if (o.seen && typeof o.seen === 'object') for (const k in o.seen) if (own(PET, k) && o.seen[k]) s.seen[k] = 1;
    s.pets.forEach(p => { s.seen[p.k] = 1; });
    const r = o.roll;
    if (r && typeof r.day === 'string' && Array.isArray(r.k) && r.k.length === 3 && r.k.every(k => own(PET, k))) s.roll = {day: r.day, n: clamp(r.n | 0, 0, 9), k: r.k.slice()};
    const c = o.coins || {};
    s.coins = {day: typeof c.day === 'string' ? c.day : '', today: clamp(c.today | 0, 0, COIN_DAY_CAP), life: clamp(c.life | 0, 0, COIN_LIFE_CAP)};
    const st = o.settings || {};
    s.settings = {q: own(QUALITY, st.q) ? st.q : null, auto: st.auto !== false || !own(QUALITY, st.q), mood: MOODS.some(m => m.id === st.mood) ? st.mood : 'golden', cycle: !!st.cycle};
    s.tut = clamp(o.tut | 0, 0, 5); s.legacy = !!o.legacy; s.best = clamp(o.best | 0, 0, 999); s.t = +o.t || now;
    return s;
  }
  // seeded daily roll of 3 pets you have not adopted yet (first roll: one of each tier)
  function rng(seed){ let h = 2166136261; for (let i = 0; i < seed.length; i++){ h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; }
  function rollFor(s, day, n){
    const r = rng(day + ':' + n + ':' + s.pets.length), have = {}; s.pets.forEach(p => { have[p.k] = 1; });
    const pool = PETS.filter(p => !have[p.id]); const out = [];
    const first = !s.pets.length && !s.roll;
    while (out.length < 3 && pool.length){
      let tier;
      if (first) tier = out.length;
      else { const x = r() * 100; tier = x < TIERS[0].w ? 0 : x < TIERS[0].w + TIERS[1].w ? 1 : 2; }
      let cand = pool.filter(p => p.t === tier); if (!cand.length) cand = pool;
      const pick = cand[Math.floor(r() * cand.length)];
      out.push(pick.id); pool.splice(pool.indexOf(pick), 1);
    }
    return out;
  }
  function todayRoll(s, now){
    const day = dayKey(now);
    if (!s.roll || s.roll.day !== day){
      s.roll = {day, n: s.roll && s.roll.day === day ? s.roll.n : 0, k: rollFor(s, day, 0)};
    }
    s.roll.k.forEach(k => { s.seen[k] = 1; });
    return s.roll.k.slice();
  }
  const REROLLS = 2;
  function reroll(s, now){
    const day = dayKey(now); todayRoll(s, now);
    if (s.roll.n >= REROLLS) return {ok: false, why: 'limit'};
    s.roll.n += 1; s.roll.k = rollFor(s, day, s.roll.n); s.roll.k.forEach(k => { s.seen[k] = 1; });
    return {ok: true, k: s.roll.k.slice(), left: REROLLS - s.roll.n};
  }
  function adopt(s, kind, name, now){
    now = now == null ? Date.now() : now;
    if (!own(PET, kind)) return {ok: false, why: 'kind'};
    if (s.pets.some(p => p.k === kind)) return {ok: false, why: 'have'};
    if (s.pets.length >= MAX_PETS) return {ok: false, why: 'full'};
    const n = nameClean(name);
    if (name && String(name).trim() && !n) return {ok: false, why: 'name'};
    const pet = cleanPet({k: kind, n: n || PET[kind].name.split(' ')[0], xp: 0, needs: {h: 55, c: 60, f: 50, l: 65}, t: now, b: now}, now);
    s.pets.push(pet); s.active = s.pets.length - 1; s.seen[kind] = 1;
    const un = unlockCheck(s);
    return {ok: true, pet, i: s.active, unlocked: un};
  }
  function decay(p, now){
    const dt = Math.max(0, (now - (p.t || now)));
    const drop = Math.floor(dt / DECAY_MS);
    if (drop > 0){ NEEDS.forEach(k => { p.needs[k] = clamp(p.needs[k] - drop, 10, 100); }); p.t = (p.t || now) + drop * DECAY_MS; }
    if (p.t > now) p.t = now;
    return p;
  }
  function payCoins(s, amt, now){
    const day = dayKey(now);
    if (s.coins.day !== day){ s.coins.day = day; s.coins.today = 0; }
    const room = Math.max(0, Math.min(COIN_DAY_CAP - s.coins.today, COIN_LIFE_CAP - s.coins.life));
    const pay = Math.max(0, Math.min(room, amt | 0));
    s.coins.today += pay; s.coins.life += pay;
    return pay;
  }
  function care(s, i, act, opt, now){
    now = now == null ? Date.now() : now; opt = opt || {};
    const p = s.pets[i], C = CARE[act];
    if (!p || !C) return {ok: false, why: 'bad'};
    decay(p, now);
    const day = dayKey(now);
    if (p.dd !== day){ p.dd = day; p.dxp = 0; }
    const before = p.needs[C.need];
    if (before >= FULL) return {ok: false, why: 'full', need: C.need, pet: p};
    const score = act === 'fetch' || act === 'bubbles' ? clamp(+opt.score || 0, 0, 1) : 1;
    p.needs[C.need] = clamp(before + FILL, 0, 100);
    if (act === 'cuddle') p.needs.l = clamp(p.needs.l, 0, 100);
    if (act === 'bath') p.needs.f = clamp(p.needs.f + 5, 0, 100);
    const want = Math.round(C.xp * (.5 + .5 * score));
    const gain = Math.max(0, Math.min(want, DAY_XP_CAP - p.dxp));
    const st0 = stageOf(p.xp);
    p.xp += gain; p.dxp += gain;
    const st1 = stageOf(p.xp);
    let coins = 0;
    if ((act === 'fetch' || act === 'bubbles') && score > .2) coins += PLAY_COINS;
    let grew = null;
    if (st1 > st0){ grew = st1; while (p.paid < st1){ p.paid += 1; coins += STAGES[p.paid].coins; } }
    const paid = coins ? payCoins(s, coins, now) : 0;
    if (opt.score != null && act === 'fetch') s.best = Math.max(s.best, Math.round(score * 10));
    const un = grew != null ? unlockCheck(s) : [];
    return {ok: true, gain, capped: gain < want, grew, stage: st1, coins: paid, wanted: coins, unlocked: un, pet: p};
  }
  function unlockCheck(s){
    const best = s.pets.reduce((m, p) => Math.max(m, stageOf(p.xp)), 0), got = [];
    ACCS.forEach(a => {
      if (s.unlocked.indexOf(a.id) >= 0) return;
      const u = a.u; let ok = false;
      if (u === 'legacy') ok = !!s.legacy;
      else if (u && u.stage != null) ok = best >= u.stage;
      else if (u && u.pets != null) ok = s.pets.length >= u.pets;
      if (ok){ s.unlocked.push(a.id); got.push(a.id); }
    });
    return got;
  }
  function buy(s, id, coins){
    const a = ACC[id];
    if (!a || !a.u || a.u.price == null) return {ok: false, why: 'notforsale'};
    if (s.unlocked.indexOf(id) >= 0) return {ok: false, why: 'have'};
    if ((+coins || 0) < a.u.price) return {ok: false, why: 'coins', need: a.u.price};
    s.unlocked.push(id);
    return {ok: true, cost: a.u.price, coins: (+coins || 0) - a.u.price};
  }
  function equip(s, i, id){
    const p = s.pets[i]; if (!p) return {ok: false, why: 'pet'};
    const a = ACC[id]; if (!a) return {ok: false, why: 'acc'};
    if (s.unlocked.indexOf(id) < 0) return {ok: false, why: 'locked'};
    if (p.acc[a.slot] === id){ delete p.acc[a.slot]; return {ok: true, on: false, slot: a.slot}; }
    p.acc[a.slot] = id; return {ok: true, on: true, slot: a.slot};
  }
  function setLegacy(s, had){ if (had && !s.legacy){ s.legacy = true; return unlockCheck(s); } return []; }
  function setQuality(s, q){ if (!own(QUALITY, q)) return false; s.settings.q = q; s.settings.auto = false; return true; }
  function quality(s, env){ return s.settings.q && !s.settings.auto ? s.settings.q : (s.settings.q || defaultQuality(env)); }
  function setMood(s, m){ if (!MOODS.some(x => x.id === m)) return false; s.settings.mood = m; return true; }
  function nextMood(m){ const i = MOODS.findIndex(x => x.id === m); return MOODS[(i + 1) % MOODS.length].id; }
  return {KEY, TIERS, PETS, PET, STAGES, CARE, NEEDS, NEED_NAMES, ZONES, SLOTS, ACCS, ACC, MOODS, QUALITY, QORDER, MAX_PETS, COIN_DAY_CAP, COIN_LIFE_CAP, PLAY_COINS, DAY_XP_CAP, FULL, FILL, DECAY_MS, NAMES, REROLLS,
    dayKey, nameBad, nameClean, stageOf, defaultQuality, fresh, clean, todayRoll, reroll, adopt, decay, care, payCoins, unlockCheck, buy, equip, setLegacy, setQuality, quality, setMood, nextMood};
});
