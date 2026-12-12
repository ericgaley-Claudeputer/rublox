/* GB-38: Tessa's Closet — dress-up clothes for your own Rublox character (hub, avatar chip, booth and the regular games).
   Saves live in their own key (rubloxClosetV1); the plain outfit stays the default, so old saves look the same.
   The Fashion Show keeps its own round outfits. Closet items are original block-style art drawn here (2D) and built here (3D).
   Glasses frames sit around the eyes with see-through lenses, so faces always stay visible. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ClosetRules = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const KEY = 'rubloxClosetV1';
  const PRICE_MAX = 200;            // no closet item ever costs more than this
  const SLOT_COUNT = 3;             // saved outfit slots
  const SLOTS = ['hat', 'top', 'bottom', 'shoes', 'back', 'face'];
  // GB-39: hairstyles are their own slot. They ride in a separate optional 3-char code (closethair), so the
  // 18-char clothes code keeps its exact old format for older pages and the Blockshot closet outfits.
  const HAIR = 'hair';
  const ALL_SLOTS = SLOTS.concat([HAIR]);
  const HAIR_STYLE = {hairlong: 'long', hairbraids: 'twinbraids', hairpigtails: 'pigtails', hairbun: 'bun', haircurly: 'curly',
    hairspace: 'spacebuns', hairsidepony: 'sidepony', hairwolf: 'wolf', hairshag: 'shag', haircurtains: 'curtains', advhair: 'sidepony'};
  const TABS = [
    {id: 'hair', emoji: '💇', name: 'Hair', slots: ['hair']},
    {id: 'hat', emoji: '🎀', name: 'Hats', slots: ['hat']},
    {id: 'top', emoji: '👕', name: 'Tops', slots: ['top']},
    {id: 'bottom', emoji: '👖', name: 'Bottoms', slots: ['bottom']},
    {id: 'shoes', emoji: '👟', name: 'Shoes', slots: ['shoes']},
    {id: 'extra', emoji: '🎒', name: 'Extras', slots: ['back', 'face']}
  ];
  const COLORS = [
    {hex: '#ff6fb5', name: 'Bubblegum'}, {hex: '#ff4d5e', name: 'Cherry'}, {hex: '#ff9f1c', name: 'Tangerine'},
    {hex: '#ffd23f', name: 'Sunshine'}, {hex: '#2ec27e', name: 'Leaf'}, {hex: '#7ee0c3', name: 'Mint'},
    {hex: '#4cc9f0', name: 'Sky'}, {hex: '#3a86ff', name: 'Ocean'}, {hex: '#8b5cf6', name: 'Grape'},
    {hex: '#c9a7ff', name: 'Lilac'}, {hex: '#f4f5fa', name: 'Snow'}, {hex: '#2d2d3a', name: 'Midnight'}
  ];
  // n = stable number used in the short multiplayer code (never reuse or renumber one)
  const ITEMS = [
    // hats & hair accessories
    {n: 1,  id: 'bow',        slot: 'hat', name: 'Big Hair Bow',     emoji: '🎀', price: 0,   c: 0},
    {n: 2,  id: 'headband',   slot: 'hat', name: 'Comfy Headband',   emoji: '💗', price: 0,   c: 8},
    {n: 3,  id: 'beanie',     slot: 'hat', name: 'Pom-Pom Beanie',   emoji: '🧶', price: 40,  c: 6},
    {n: 4,  id: 'sunhat',     slot: 'hat', name: 'Sunny Day Hat',    emoji: '👒', price: 60,  c: 3},
    {n: 5,  id: 'flowercrown',slot: 'hat', name: 'Flower Crown',     emoji: '🌸', price: 80,  c: 0},
    {n: 6,  id: 'starclips',  slot: 'hat', name: 'Star Hair Clips',  emoji: '⭐', price: 30,  c: 3},
    {n: 7,  id: 'buckethat',  slot: 'hat', name: 'Bucket Hat',       emoji: '🧢', price: 50,  c: 5},
    {n: 8,  id: 'tiara',      slot: 'hat', name: 'Sparkle Tiara',    emoji: '👑', price: 120, c: 9},
    // tops
    {n: 9,  id: 'tee',        slot: 'top', name: 'Comfy Tee',        emoji: '👕', price: 0,   c: 7, base: null},
    {n: 10, id: 'stripetee',  slot: 'top', name: 'Stripy Tee',       emoji: '🦓', price: 0,   c: 1, base: 'stripes'},
    {n: 11, id: 'hoodie',     slot: 'top', name: 'Cozy Hoodie',      emoji: '🧥', price: 60,  c: 8, base: 'hoodie'},
    {n: 12, id: 'heartsweater',slot:'top', name: 'Heart Sweater',    emoji: '💖', price: 70,  c: 9, base: null},
    {n: 13, id: 'jacket',     slot: 'top', name: 'Button Jacket',    emoji: '🧥', price: 90,  c: 4, base: null},
    {n: 14, id: 'sparkletop', slot: 'top', name: 'Sparkle Top',      emoji: '✨', price: 100, c: 0, base: null},
    {n: 15, id: 'puffvest',   slot: 'top', name: 'Puffy Vest',       emoji: '🦺', price: 80,  c: 2, base: null},
    {n: 16, id: 'pockettee',  slot: 'top', name: 'Rainbow Pocket Tee', emoji: '🌈', price: 40, c: 10, base: null},
    // bottoms
    {n: 17, id: 'pants',      slot: 'bottom', name: 'Everyday Pants', emoji: '👖', price: 0,  c: 7, base: null},
    {n: 18, id: 'shorts',     slot: 'bottom', name: 'Play Shorts',    emoji: '🩳', price: 0,  c: 6, base: 'shorts'},
    {n: 19, id: 'tutu',       slot: 'bottom', name: 'Twirly Tutu',    emoji: '🩰', price: 60, c: 0, base: 'skirt'},
    {n: 20, id: 'pleatskirt', slot: 'bottom', name: 'Pleated Skirt',  emoji: '👗', price: 50, c: 8, base: 'skirt'},
    {n: 21, id: 'patchpants', slot: 'bottom', name: 'Patchy Pants',   emoji: '🧵', price: 40, c: 4, base: null},
    {n: 22, id: 'starleggings',slot:'bottom', name: 'Star Leggings',  emoji: '🌟', price: 70, c: 11, base: null},
    {n: 23, id: 'flares',     slot: 'bottom', name: 'Flower Flares',  emoji: '🌼', price: 50, c: 9, base: null},
    // shoes
    {n: 24, id: 'sneakers',   slot: 'shoes', name: 'Speedy Sneakers', emoji: '👟', price: 0,   c: 10},
    {n: 25, id: 'rainboots',  slot: 'shoes', name: 'Puddle Boots',    emoji: '🥾', price: 40,  c: 3},
    {n: 26, id: 'sparkleshoes',slot:'shoes', name: 'Sparkle Shoes',   emoji: '💎', price: 70,  c: 0},
    {n: 27, id: 'skates',     slot: 'shoes', name: 'Roller Skates',   emoji: '🛼', price: 120, c: 5},
    {n: 28, id: 'slippers',   slot: 'shoes', name: 'Fuzzy Slippers',  emoji: '🐰', price: 50,  c: 9},
    {n: 29, id: 'hightops',   slot: 'shoes', name: 'High-Top Kicks',  emoji: '🏀', price: 60,  c: 1},
    // extras: back
    {n: 30, id: 'backpack',   slot: 'back', name: 'Little Backpack',  emoji: '🎒', price: 0,   c: 2},
    {n: 31, id: 'butterfly',  slot: 'back', name: 'Butterfly Wings',  emoji: '🦋', price: 150, c: 6},
    {n: 32, id: 'cape',       slot: 'back', name: 'Hero Cape',        emoji: '🦸', price: 80,  c: 1},
    {n: 33, id: 'teddypack',  slot: 'back', name: 'Teddy Backpack',   emoji: '🧸', price: 90,  c: 2},
    {n: 34, id: 'fairywings', slot: 'back', name: 'Fairy Wings',      emoji: '🧚', price: 130, c: 5},
    // extras: face
    {n: 35, id: 'roundglasses',slot:'face', name: 'Round Glasses',    emoji: '👓', price: 0,   c: 11},
    {n: 36, id: 'starshades', slot: 'face', name: 'Star Shades',      emoji: '🤩', price: 60,  c: 3},
    {n: 37, id: 'heartshades',slot: 'face', name: 'Heart Shades',     emoji: '😍', price: 60,  c: 0},
    // GB-39 hairstyles (own slot; hair colour = the item colour)
    {n: 38, id: 'hairlong',    slot: 'hair', name: 'Long & Sleek',     emoji: '💇‍♀️', price: 0,  c: 11},
    {n: 39, id: 'hairbraids',  slot: 'hair', name: 'Twin Braids',      emoji: '🪢', price: 40,  c: 11},
    {n: 40, id: 'hairpigtails',slot: 'hair', name: 'Playful Pigtails', emoji: '🎀', price: 0,   c: 11},
    {n: 41, id: 'hairbun',     slot: 'hair', name: 'Top Bun',          emoji: '🍩', price: 50,  c: 11},
    {n: 42, id: 'haircurly',   slot: 'hair', name: 'Bouncy Curls',     emoji: '🌀', price: 60,  c: 11},
    {n: 43, id: 'hairspace',   slot: 'hair', name: 'Space Buns',       emoji: '🪐', price: 70,  c: 11},
    {n: 44, id: 'hairsidepony',slot: 'hair', name: 'Side Ponytail',    emoji: '🐎', price: 40,  c: 11},
    {n: 45, id: 'hairwolf',    slot: 'hair', name: 'Wild Wolf Cut',    emoji: '🐺', price: 80,  c: 11},
    {n: 46, id: 'hairshag',    slot: 'hair', name: 'Messy Shag',       emoji: '🎸', price: 60,  c: 11},
    {n: 47, id: 'haircurtains',slot: 'hair', name: 'Curtain Bangs',    emoji: '🎬', price: 50,  c: 11},
    // GB-39 tops
    {n: 48, id: 'butterflytee',slot: 'top', name: 'Butterfly Baby Tee', emoji: '🦋', price: 40, c: 0, base: null},
    {n: 49, id: 'flannel',     slot: 'top', name: 'Grunge Flannel',     emoji: '🪵', price: 70, c: 1, base: null},
    {n: 50, id: 'startee',     slot: 'top', name: 'Star Baby Tee',      emoji: '⭐', price: 0,  c: 6, base: null},
    {n: 51, id: 'velour',      slot: 'top', name: 'Velour Zip Jacket',  emoji: '💜', price: 90, c: 8, base: null},
    // GB-39 bottoms
    {n: 52, id: 'baggyjeans',  slot: 'bottom', name: 'Baggy Skater Jeans', emoji: '🛹', price: 60, c: 7, base: null},
    {n: 53, id: 'plaidskirt',  slot: 'bottom', name: 'Plaid Pleat Skirt',  emoji: '🟥', price: 50, c: 1, base: 'skirt'},
    {n: 54, id: 'cargopants',  slot: 'bottom', name: 'Cargo Pants',        emoji: '🪖', price: 50, c: 4, base: null},
    // GB-39 shoes
    {n: 55, id: 'platforms',   slot: 'shoes', name: 'Platform Sneakers', emoji: '👠', price: 80, c: 10},
    {n: 56, id: 'chunkyboots', slot: 'shoes', name: 'Chunky Boots',      emoji: '🥾', price: 70, c: 11},
    {n: 57, id: 'maryjanes',   slot: 'shoes', name: 'Strap Mary Janes',  emoji: '🥿', price: 40, c: 11},
    // GB-39 extras
    {n: 58, id: 'choker',      slot: 'face', name: 'Star Choker',        emoji: '✨', price: 30, c: 11},
    {n: 59, id: 'crossbody',   slot: 'back', name: 'Mini Crossbody Bag', emoji: '👜', price: 0,  c: 0},
    {n: 60, id: 'shoulderpads',slot: 'back', name: 'Puffy Shoulder Bag', emoji: '👝', price: 60, c: 5},
    // Advent Calendar gifts (adv: 1): only appear in the Closet once their Advent door is opened; never sold for coins.
    {n: 61, id: 'advbeanie',   slot: 'hat',    name: 'Snowflake Pom Beanie',  emoji: '❄️', price: 120, c: 6,  adv: 1},
    {n: 62, id: 'advjester',   slot: 'hat',    name: 'Jingle Jester Hat',     emoji: '🔔', price: 120, c: 1,  adv: 1},
    {n: 63, id: 'advsweater',  slot: 'top',    name: 'Snowflake Sweater',     emoji: '🎿', price: 120, c: 7,  base: null, adv: 1},
    {n: 64, id: 'advleggings', slot: 'bottom', name: 'Peppermint Leggings',   emoji: '🍬', price: 120, c: 1,  base: null, adv: 1},
    {n: 65, id: 'advboots',    slot: 'shoes',  name: 'Fluffy Snow Boots',     emoji: '🥾', price: 120, c: 7,  adv: 1},
    {n: 66, id: 'advhair',     slot: 'hair',   name: 'Frosty Side Pony',      emoji: '🧊', price: 120, c: 10, adv: 1},
    {n: 67, id: 'advscarf',    slot: 'face',   name: 'Candy Stripe Scarf',    emoji: '🧣', price: 120, c: 1,  adv: 1},
    {n: 68, id: 'advcape',     slot: 'back',   name: 'Aurora Cape',           emoji: '🌌', price: 150, c: 8,  adv: 1},
    {n: 69, id: 'advcrown',    slot: 'hat',    name: 'Wishing Star Crown',    emoji: '🌟', price: 150, c: 3,  adv: 1}
  ];
  const BY_ID = {}, BY_N = {};
  ITEMS.forEach(it => { BY_ID[it.id] = it; BY_N[it.n] = it; });

  const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
  function itemOf(id){ return typeof id === 'string' && Object.prototype.hasOwnProperty.call(BY_ID, id) ? BY_ID[id] : null; }
  function colorIdx(c, d){ const n = Number(c); return Number.isInteger(n) && n >= 0 && n < COLORS.length ? n : d; }
  function colorHex(c){ return COLORS[colorIdx(c, 0)].hex; }
  function priceOf(it){ const p = Number(it && it.price); return Number.isFinite(p) ? Math.max(0, Math.min(PRICE_MAX, Math.floor(p))) : PRICE_MAX; }
  function isFree(it){ return !!it && priceOf(it) === 0; }

  /* ----- outfits: {hat:{id,c}|null, top, bottom, shoes, back, face} ----- */
  function emptyOutfit(){ const o = {}; ALL_SLOTS.forEach(s => o[s] = null); return o; }
  function cleanOutfit(raw){
    const o = emptyOutfit();
    if (!isObj(raw)) return o;
    ALL_SLOTS.forEach(s => {
      const v = raw[s];
      if (!isObj(v)) return;
      const it = itemOf(v.id);
      if (!it || it.slot !== s) return;
      o[s] = {id: it.id, c: colorIdx(v.c, it.c)};
    });
    return o;
  }
  function isPlain(o){ return !o || ALL_SLOTS.every(s => !o[s]); }
  function sameOutfit(a, b){
    const A = cleanOutfit(a), B = cleanOutfit(b);
    return ALL_SLOTS.every(s => (!A[s] && !B[s]) || (A[s] && B[s] && A[s].id === B[s].id && A[s].c === B[s].c));
  }
  function outfitItems(o){ const A = cleanOutfit(o); return ALL_SLOTS.filter(s => A[s]).map(s => itemOf(A[s].id)); }
  function setPiece(o, id, c){
    const it = itemOf(id), A = cleanOutfit(o);
    if (!it) return A;
    const cur = A[it.slot];
    A[it.slot] = {id: it.id, c: colorIdx(c, cur && cur.id === it.id ? cur.c : it.c)};
    return A;
  }
  function togglePiece(o, id){
    const it = itemOf(id), A = cleanOutfit(o);
    if (!it) return A;
    if (A[it.slot] && A[it.slot].id === it.id){ A[it.slot] = null; return A; }
    return setPiece(A, id);
  }
  function setColor(o, slot, c){
    const A = cleanOutfit(o);
    if (ALL_SLOTS.includes(slot) && A[slot]) A[slot] = {id: A[slot].id, c: colorIdx(c, A[slot].c)};
    return A;
  }

  /* ----- save state ----- */
  function fresh(){ return {v: 1, owned: [], worn: null, slots: [null, null, null]}; }
  function cleanState(raw){
    const st = fresh();
    if (!isObj(raw)) return st;
    if (Array.isArray(raw.owned)){
      const seen = new Set();
      raw.owned.forEach(id => { const it = itemOf(id); if (it && !isFree(it) && !seen.has(it.id)){ seen.add(it.id); st.owned.push(it.id); } });
    }
    const keepOwned = o => {
      const A = cleanOutfit(o);
      ALL_SLOTS.forEach(s => { if (A[s] && !ownsIn(st, A[s].id)) A[s] = null; });
      return isPlain(A) ? null : A;
    };
    st.worn = keepOwned(raw.worn);
    if (Array.isArray(raw.slots)) for (let i = 0; i < SLOT_COUNT; i++) st.slots[i] = keepOwned(raw.slots[i]);
    return st;
  }
  function ownsIn(st, id){ const it = itemOf(id); if (!it) return false; return isFree(it) || !!(st && Array.isArray(st.owned) && st.owned.includes(it.id)); }
  function owns(st, id){ return ownsIn(cleanState(st), id); }
  function unowned(st, o){ const S = cleanState(st); return outfitItems(o).filter(it => !ownsIn(S, it.id)); }
  function costOf(st, o){ return unowned(st, o).reduce((n, it) => n + priceOf(it), 0); }

  // Buy every not-yet-owned piece of an outfit at once. Spending only — the closet never pays coins out.
  function buy(st, o, coins){
    const S = cleanState(st), have = Math.max(0, Math.floor(Number(coins) || 0));
    const need = unowned(S, o);
    if (!need.length) return {ok: true, state: S, coins: have, spent: 0, bought: []};
    if (need.some(it => it.adv)) return {ok: false, reason: 'advent', state: S, coins: have, spent: 0, bought: []};   // Advent gifts are opened, never bought
    const cost = need.reduce((n, it) => n + priceOf(it), 0);
    if (cost > have) return {ok: false, reason: 'coins', state: S, coins: have, spent: 0, need: cost - have, bought: []};
    need.forEach(it => { if (!S.owned.includes(it.id)) S.owned.push(it.id); });
    return {ok: true, state: S, coins: have - cost, spent: cost, bought: need.map(it => it.id)};
  }
  function wear(st, o){
    const S = cleanState(st);
    if (unowned(S, o).length) return {ok: false, reason: 'unowned', state: S};
    const A = cleanOutfit(o);
    S.worn = isPlain(A) ? null : A;
    return {ok: true, state: S};
  }
  function saveSlot(st, i, o){
    const S = cleanState(st); i = Number(i);
    if (!Number.isInteger(i) || i < 0 || i >= SLOT_COUNT) return {ok: false, reason: 'slot', state: S};
    if (unowned(S, o).length) return {ok: false, reason: 'unowned', state: S};
    const A = cleanOutfit(o);
    S.slots[i] = isPlain(A) ? null : A;
    return {ok: true, state: S};
  }
  function loadSlot(st, i){ const S = cleanState(st); i = Number(i); return Number.isInteger(i) && i >= 0 && i < SLOT_COUNT && S.slots[i] ? cleanOutfit(S.slots[i]) : null; }

  /* ----- the short code other players get (18 chars of [0-9a-z]) ----- */
  function encode(o){
    const A = cleanOutfit(o);
    if (SLOTS.every(s => !A[s])) return null;   // GB-39: a hair-only outfit sends no clothes code (old format unchanged)
    return SLOTS.map(s => { const v = A[s]; if (!v) return '000'; const it = itemOf(v.id); return ('0' + it.n.toString(36)).slice(-2) + v.c.toString(36); }).join('');
  }
  function decode(code){
    if (typeof code !== 'string' || code.length !== SLOTS.length * 3 || !/^[0-9a-z]+$/.test(code)) return null;
    const o = emptyOutfit();
    SLOTS.forEach((s, i) => {
      const n = parseInt(code.slice(i * 3, i * 3 + 2), 36), c = parseInt(code.slice(i * 3 + 2, i * 3 + 3), 36);
      const it = BY_N[n];
      if (n && it && it.slot === s) o[s] = {id: it.id, c: colorIdx(c, it.c)};
    });
    return isPlain(o) ? null : o;
  }
  function cleanCode(code){ const o = decode(code); return o ? encode(o) : null; }
  // GB-39: the hairstyle code (3 chars: item number + colour). null = your own avatar hair.
  function encodeHair(o){
    const A = cleanOutfit(o);
    if (!A.hair) return null;
    const it = itemOf(A.hair.id);
    return ('0' + it.n.toString(36)).slice(-2) + A.hair.c.toString(36);
  }
  function decodeHair(code){
    if (typeof code !== 'string' || code.length !== 3 || !/^[0-9a-z]+$/.test(code)) return null;
    const n = parseInt(code.slice(0, 2), 36), c = parseInt(code.slice(2, 3), 36);
    const it = n && BY_N[n];
    return it && it.slot === HAIR ? {id: it.id, c: colorIdx(c, it.c)} : null;
  }
  function cleanHairCode(code){ const h = decodeHair(code); return h ? encodeHair({hair: h}) : null; }

  // The look you see: your own avatar with the closet outfit layered on (never saved back into rubloxAvatar).
  function applyOutfit(av, o){
    const a = Object.assign({}, av || {});
    delete a.closet;
    const A = cleanOutfit(o);
    const hc = typeof a.closethair === 'string' ? decodeHair(a.closethair) : null;
    delete a.closethair;
    if (!A.hair && hc) A.hair = hc;
    if (isPlain(A)) return a;
    if (A.hair){ const st = HAIR_STYLE[A.hair.id]; if (st){ a.hair = st; a.hairColor = colorHex(A.hair.c); } const hh = encodeHair(A); if (hh) a.closethair = hh; }
    if (A.hat) a.hat = 'none';
    if (A.back) a.back = null;
    if (A.top){ const it = itemOf(A.top.id); a.shirt = colorHex(A.top.c); a.shirtPat = it.base || null; }
    if (A.bottom){ const it = itemOf(A.bottom.id); a.pants = colorHex(A.bottom.c); a.pantsPat = it.base || null; }
    a.closet = encode(A);
    return a;
  }
  function outfitOfAv(av){
    const o = av && typeof av.closet === 'string' ? decode(av.closet) : null;
    const h = av && typeof av.closethair === 'string' ? decodeHair(av.closethair) : null;
    if (!o && !h) return null;
    const A = o || emptyOutfit();
    if (h && !A.hair) A.hair = h;
    return A;
  }

  /* ----- 2D art (260x310 avatar design space; layers: back, top, bottom, shoes, head) ----- */
  function shade(hex, amt){
    const n = parseInt(String(hex).slice(1), 16) || 0;
    const f = v => Math.max(0, Math.min(255, v + amt));
    return '#' + ((1 << 24) | (f((n >> 16) & 255) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1);
  }
  function light(hex){ const n = parseInt(String(hex).slice(1), 16) || 0; return (((n >> 16) & 255) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 165; }
  // see-through lens colour: glasses never hide the eyes
  function tint(hex, a){ const n = parseInt(String(hex).slice(1), 16) || 0; return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function P(ctx){
    return {
      rect(x, y, w, h, c){ ctx.fillStyle = c; ctx.fillRect(x, y, w, h); },
      blk(x, y, w, h, c){ ctx.fillStyle = c; ctx.fillRect(x, y, w, h); const e = Math.max(2, Math.min(w, h) * .12); ctx.fillStyle = shade(c, -35); ctx.fillRect(x + w - e, y, e, h); ctx.fillRect(x, y + h - e, w, e); ctx.fillStyle = shade(c, 40); ctx.fillRect(x, y, w - e, e * .6); },
      circ(x, y, r, c){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); },
      ell(x, y, rx, ry, rot, c){ ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill(); },
      poly(pts, c){ ctx.fillStyle = c; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); },
      ring(x, y, r, w, c){ ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); },
      line(pts, w, c){ ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); },
      star(x, y, r, c){ ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.fill(); },
      heart(x, y, s, c){ ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y + s * .9); ctx.quadraticCurveTo(x - s * 1.2, y, x - s * .55, y - s * .55); ctx.quadraticCurveTo(x, y - s * .9, x, y - s * .2); ctx.quadraticCurveTo(x, y - s * .9, x + s * .55, y - s * .55); ctx.quadraticCurveTo(x + s * 1.2, y, x, y + s * .9); ctx.closePath(); ctx.fill(); },
      starLine(x, y, r, w, c){ this.star(x, y, r, 'rgba(0,0,0,0)'); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); },
      heartLine(x, y, s, w, c){ this.heart(x, y, s, 'rgba(0,0,0,0)'); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); },
      flower(x, y, r, c){ for (let i = 0; i < 5; i++){ const a = i * Math.PI * 2 / 5; this.circ(x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7, r * .55, c); } this.circ(x, y, r * .45, '#ffd23f'); }
    };
  }
  const SPARKS = [[98, 130], [150, 136], [118, 160], [160, 176], [104, 188], [138, 192], [128, 128], [58, 140], [196, 150], [66, 176], [202, 184]];
  function drawHat(p, it, col, av){
    const hairUp = av && av.hair && !['combover', 'curl'].includes(av.hair);
    switch (it.id){
      case 'bow': p.poly([[130, 36], [100, 20], [100, 52]], col); p.poly([[130, 36], [160, 20], [160, 52]], col); p.circ(130, 36, 8, shade(col, -30)); p.rect(104, 30, 6, 12, shade(col, 40)); break;
      case 'headband': p.blk(88, 34, 84, 10, col); p.circ(150, 36, 7, shade(col, 50)); p.circ(150, 36, 3, '#ffffff'); break;
      case 'beanie': p.blk(86, 20, 88, 26, col); p.rect(86, 40, 88, 10, shade(col, -25)); for (let x = 92; x < 172; x += 10) p.rect(x, 40, 3, 10, shade(col, -45)); p.circ(130, 14, 11, '#f4f5fa'); p.circ(127, 11, 4, '#ffffff'); break;
      case 'sunhat': p.ell(130, 42, 66, 10, 0, col); p.blk(96, 16, 68, 28, col); p.rect(96, 34, 68, 7, '#ffffff'); p.flower(152, 36, 8, '#ff6fb5'); break;
      case 'flowercrown': p.line([[90, 40], [130, 32], [170, 40]], 4, '#2ec27e'); [[96, 38], [112, 34], [130, 30], [148, 34], [164, 38]].forEach(([x, y], i) => p.flower(x, y, 8, i % 2 ? '#f4f5fa' : col)); break;
      case 'starclips': p.star(102, 46, 9, col); p.star(158, 46, 9, col); p.circ(102, 46, 2.5, '#ffffff'); p.circ(158, 46, 2.5, '#ffffff'); break;
      case 'buckethat': p.poly([[80, 46], [180, 46], [170, 36], [90, 36]], shade(col, -20)); p.blk(94, 14, 72, 26, col); p.rect(94, 30, 72, 5, shade(col, 40)); break;
      case 'advbeanie': p.blk(86, 20, 88, 26, col); p.rect(86, 40, 88, 10, '#f4f5fa'); for (let x = 92; x < 172; x += 10) p.rect(x, 40, 3, 10, shade('#f4f5fa', -25)); [[104, 31], [130, 28], [156, 31]].forEach(([x, y]) => { p.line([[x - 5, y], [x + 5, y]], 2, '#ffffff'); p.line([[x, y - 5], [x, y + 5]], 2, '#ffffff'); p.line([[x - 3.5, y - 3.5], [x + 3.5, y + 3.5]], 2, '#ffffff'); p.line([[x - 3.5, y + 3.5], [x + 3.5, y - 3.5]], 2, '#ffffff'); }); p.circ(130, 12, 13, '#f4f5fa'); p.circ(126, 8, 4, '#ffffff'); break;
      case 'advjester': p.rect(90, 38, 80, 8, '#ffd23f'); p.poly([[90, 40], [74, 22], [66, 28], [78, 12], [108, 28], [118, 40]], col); p.poly([[170, 40], [186, 22], [194, 28], [182, 12], [152, 28], [142, 40]], shade(col, -35)); p.poly([[112, 40], [130, 14], [148, 40]], shade(col, 35)); p.circ(78, 12, 6, '#ffd23f'); p.circ(182, 12, 6, '#ffd23f'); p.circ(130, 14, 6, '#ffd23f'); p.circ(77, 10, 2, '#ffffff'); p.circ(181, 10, 2, '#ffffff'); break;
      case 'advcrown': p.poly([[94, 44], [94, 22], [110, 34], [130, 12], [150, 34], [166, 22], [166, 44]], col); p.rect(94, 38, 72, 8, shade(col, -30)); p.star(130, 30, 9, '#ffffff'); p.circ(103, 40, 3, '#ff4d5e'); p.circ(157, 40, 3, '#3a86ff'); p.circ(130, 41, 3, '#2ec27e'); break;
      case 'tiara': p.poly([[100, 40], [108, 24], [116, 36], [130, 16], [144, 36], [152, 24], [160, 40]], '#dfe6f5'); p.rect(100, 36, 60, 6, '#c6cde0'); p.circ(130, 26, 5, col); p.circ(110, 32, 3, col); p.circ(150, 32, 3, col); p.circ(128, 24, 1.6, '#ffffff'); break;
    }
    void hairUp;
  }
  function drawTop(p, it, col, av){
    const all = [[50, 118, 34, 80], [176, 118, 34, 80], [86, 116, 88, 88]];
    const ink = light(col) ? '#1d2340' : '#ffffff';
    switch (it.id){
      case 'tee': p.poly([[114, 116], [146, 116], [130, 128]], shade(col, -30)); p.rect(86, 196, 88, 8, shade(col, -20)); break;
      case 'stripetee': p.poly([[114, 116], [146, 116], [130, 128]], shade(col, -30)); break;
      case 'hoodie': p.line([[120, 124], [118, 146]], 3, '#f4f5fa'); p.line([[140, 124], [142, 146]], 3, '#f4f5fa'); p.blk(104, 168, 52, 26, shade(col, -18)); p.rect(86, 196, 88, 8, shade(col, -30)); break;
      case 'heartsweater': p.heart(130, 158, 22, light(col) ? '#ff4d5e' : '#ffffff'); [196].forEach(y => { p.rect(86, y, 88, 8, shade(col, -25)); p.rect(50, y - 6, 34, 8, shade(col, -25)); p.rect(176, y - 6, 34, 8, shade(col, -25)); }); for (let x = 90; x < 172; x += 8) p.rect(x, 196, 2, 8, shade(col, -45)); break;
      case 'jacket': p.rect(116, 116, 28, 88, av && av.shirt0 ? av.shirt0 : '#f4f5fa'); p.poly([[116, 116], [104, 116], [116, 140]], shade(col, 30)); p.poly([[144, 116], [156, 116], [144, 140]], shade(col, 30)); [136, 158, 180].forEach(y => p.circ(112, y, 3.5, '#ffd23f')); p.rect(92, 170, 18, 4, shade(col, -30)); p.rect(150, 170, 18, 4, shade(col, -30)); break;
      case 'sparkletop': SPARKS.forEach(([x, y], i) => p.star(x, y, i % 3 ? 5 : 7, i % 2 ? '#ffffff' : '#ffd23f')); break;
      case 'puffvest': p.rect(50, 118, 34, 80, av && av.shirt0 ? av.shirt0 : '#f4f5fa'); p.rect(176, 118, 34, 80, av && av.shirt0 ? av.shirt0 : '#f4f5fa'); for (let y = 136; y < 204; y += 22) p.rect(86, y, 88, 4, shade(col, -30)); p.rect(128, 116, 4, 88, shade(col, -40)); break;
      case 'pockettee': p.poly([[114, 116], [146, 116], [130, 128]], shade(col, -30)); ['#ff4d5e', '#ff9f1c', '#ffd23f', '#2ec27e', '#3a86ff', '#8b5cf6'].forEach((c, i) => p.rect(140, 146 + i * 4, 22, 4, c)); p.rect(140, 170, 22, 3, ink); break;
      case 'advsweater': { const wh = light(col) ? '#3a86ff' : '#ffffff'; [136, 190].forEach(y => { for (let x = 92; x < 170; x += 14){ p.poly([[x, y], [x + 5, y - 5], [x + 10, y], [x + 5, y + 5]], wh); } }); const cx = 130, cy = 164; [[0, 1], [1, 0], [.7, .7], [.7, -.7]].forEach(([dx, dy]) => p.line([[cx - dx * 18, cy - dy * 18], [cx + dx * 18, cy + dy * 18]], 3, wh)); p.circ(cx, cy, 4, wh); p.rect(86, 200, 88, 4, shade(col, -25)); p.rect(50, 190, 34, 8, '#f4f5fa'); p.rect(176, 190, 34, 8, '#f4f5fa'); break; }
      // GB-39
      case 'butterflytee': [[50, 118, 34, 44], [176, 118, 34, 44]].forEach(r => p.rect(...r, av && av.head ? av.head : '#ffd9b0')); p.ring(130, 121, 9, 3, shade(col, -35)); p.ell(118, 158, 13, 8, -.5, light(col) ? '#ff6fb5' : '#ffffff'); p.ell(142, 158, 13, 8, .5, light(col) ? '#ff6fb5' : '#ffffff'); p.ell(120, 170, 9, 6, .5, light(col) ? '#c9a7ff' : '#ffe0f0'); p.ell(140, 170, 9, 6, -.5, light(col) ? '#c9a7ff' : '#ffe0f0'); p.rect(128, 152, 4, 22, light(col) ? '#1d2340' : '#ffffff'); break;
      case 'flannel': { const dk = shade(col, -45), lt = 'rgba(255,255,255,.35)'; for (let y = 130; y < 204; y += 22){ p.rect(50, y, 160, 5, dk); } for (let x = 56; x < 210; x += 24){ p.rect(x, 116, 5, 88, dk); } p.rect(127, 116, 6, 88, shade(col, -60)); [140, 162, 184].forEach(y => p.circ(124, y, 3, '#f4f5fa')); p.poly([[112, 116], [98, 116], [112, 136]], shade(col, 25)); p.poly([[148, 116], [162, 116], [148, 136]], shade(col, 25)); void lt; break; }
      case 'startee': [[50, 118, 34, 48], [176, 118, 34, 48]].forEach(r => p.rect(...r, av && av.head ? av.head : '#ffd9b0')); p.ring(130, 121, 9, 3, shade(col, -35)); p.star(130, 160, 24, light(col) ? '#8b5cf6' : '#ffd23f'); p.star(118, 148, 7, '#ffffff'); break;
      case 'velour': p.rect(126, 116, 8, 88, '#dfe6f5'); p.rect(128, 116, 3, 88, '#aab3c9'); p.blk(128, 140, 8, 10, '#f4f5fa'); p.rect(50, 186, 34, 10, shade(col, -25)); p.rect(176, 186, 34, 10, shade(col, -25)); p.rect(86, 194, 88, 10, shade(col, -25)); p.poly([[112, 116], [100, 116], [114, 134]], shade(col, 35)); p.poly([[148, 116], [160, 116], [146, 134]], shade(col, 35)); p.heart(150, 150, 7, '#ffffff'); break;
    }
    void all;
  }
  function drawBottom(p, it, col, av){
    switch (it.id){
      case 'pants': p.rect(92, 200, 76, 6, shade(col, -30)); p.rect(126, 200, 8, 30, shade(col, -30)); break;
      case 'shorts': p.rect(92, 200, 76, 5, shade(col, -30)); break;
      case 'tutu': [[70, 246], [78, 236]].forEach(([x, y], i) => p.poly([[88, 200], [172, 200], [260 - x, y], [x, y]], i ? shade(col, 30) : shade(col, -10))); for (let x = 84; x < 180; x += 12) p.circ(x, 236, 2, '#ffffff'); p.rect(88, 198, 84, 7, shade(col, -25)); break;
      case 'pleatskirt': p.rect(88, 222, 84, 4, shade(col, 35)); p.rect(88, 240, 84, 3, shade(col, 35)); break;
      case 'patchpants': p.blk(98, 236, 18, 16, '#ffd23f'); p.blk(142, 214, 18, 16, '#ff6fb5'); p.line([[100, 238], [114, 250]], 1.5, '#1d2340'); p.line([[144, 216], [158, 228]], 1.5, '#1d2340'); break;
      case 'starleggings': [[100, 214], [116, 236], [104, 262], [144, 222], [158, 248], [146, 272]].forEach(([x, y], i) => p.star(x, y, 6, i % 2 ? '#ffd23f' : '#ffffff')); break;
      case 'flares': p.poly([[92, 262], [128, 262], [132, 284], [86, 284]], col); p.poly([[132, 262], [168, 262], [174, 284], [128, 284]], col); p.flower(104, 222, 6, '#f4f5fa'); p.flower(156, 246, 6, '#ffd23f'); break;
      // GB-39
      case 'advleggings': [92, 132].forEach(x => [214, 232, 250, 268, 286].forEach(y => p.rect(x, y, 36, 6, 'rgba(255,255,255,.9)'))); p.rect(92, 200, 76, 6, shade(col, -30)); break;
      case 'baggyjeans': p.poly([[84, 266], [128, 266], [130, 290], [80, 290]], col); p.poly([[132, 266], [176, 266], [180, 290], [130, 290]], col); p.rect(92, 200, 76, 7, shade(col, -30)); p.blk(126, 200, 8, 6, '#c6cde0'); p.line([[104, 212], [104, 280]], 2, shade(col, 35)); p.line([[156, 212], [156, 280]], 2, shade(col, 35)); p.line([[94, 222], [116, 222]], 2, '#ffd27a'); p.line([[144, 222], [166, 222]], 2, '#ffd27a'); break;
      case 'plaidskirt': { const dk = 'rgba(20,20,40,.3)', lt = 'rgba(255,255,255,.35)'; [100, 124, 148].forEach(x => p.rect(x, 202, 5, 48, dk)); [214, 232].forEach(y => p.rect(74, y, 112, 4, dk)); [112, 136, 160].forEach(x => p.rect(x, 202, 2, 48, lt)); break; }
      case 'cargopants': p.blk(94, 232, 22, 22, shade(col, -18)); p.blk(144, 232, 22, 22, shade(col, -18)); p.rect(94, 238, 22, 3, shade(col, -40)); p.rect(144, 238, 22, 3, shade(col, -40)); p.rect(92, 200, 76, 6, '#3a2a1a'); p.blk(126, 199, 9, 8, '#c6cde0'); break;
    }
    void av;
  }
  function drawShoes(p, it, col){
    const feet = [[88, 270], [128, 270]];
    switch (it.id){
      case 'sneakers': feet.forEach(([x, y]) => { p.blk(x, y, 44, 18, col); p.rect(x, y + 12, 44, 6, '#ffffff'); p.line([[x + 12, y + 4], [x + 22, y + 4]], 2, shade(col, -50)); }); break;
      case 'rainboots': feet.forEach(([x, y]) => { p.blk(x + 2, y - 26, 40, 44, col); p.rect(x + 2, y - 26, 40, 6, shade(col, 35)); p.rect(x + 2, y + 13, 40, 5, shade(col, -40)); }); break;
      case 'sparkleshoes': feet.forEach(([x, y]) => { p.blk(x, y + 2, 44, 16, col); p.star(x + 22, y + 9, 5, '#ffffff'); p.circ(x + 10, y + 7, 2, '#ffd23f'); p.circ(x + 34, y + 12, 2, '#ffd23f'); }); break;
      case 'skates': feet.forEach(([x, y]) => { p.blk(x, y - 8, 44, 22, col); p.rect(x, y + 12, 44, 3, '#c6cde0'); p.circ(x + 10, y + 20, 5, '#ffd23f'); p.circ(x + 34, y + 20, 5, '#ffd23f'); }); break;
      case 'slippers': feet.forEach(([x, y]) => { p.ell(x + 22, y + 10, 24, 10, 0, col); p.ell(x + 14, y - 2, 4, 9, -.3, col); p.ell(x + 30, y - 2, 4, 9, .3, col); p.circ(x + 22, y + 8, 3, '#ff6fb5'); }); break;
      case 'hightops': feet.forEach(([x, y]) => { p.blk(x + 2, y - 14, 40, 32, col); p.rect(x, y + 12, 44, 6, '#ffffff'); p.circ(x + 22, y - 2, 6, '#ffffff'); p.star(x + 22, y - 2, 4, col); }); break;
      // GB-39
      case 'platforms': feet.forEach(([x, y]) => { p.blk(x, y - 2, 44, 16, col); p.blk(x - 2, y + 12, 48, 12, '#f4f5fa'); p.rect(x - 2, y + 18, 48, 3, '#c6cde0'); p.star(x + 22, y + 6, 5, '#ff6fb5'); }); break;
      case 'chunkyboots': feet.forEach(([x, y]) => { p.blk(x + 2, y - 30, 40, 42, col); [y - 22, y - 12, y - 2].forEach(yy => { p.line([[x + 12, yy], [x + 32, yy + 5]], 2, '#f4f5fa'); p.line([[x + 32, yy], [x + 12, yy + 5]], 2, '#f4f5fa'); }); p.blk(x - 1, y + 10, 46, 12, shade(col, -45)); }); break;
      case 'advboots': feet.forEach(([x, y]) => { p.blk(x + 2, y - 20, 40, 38, col); p.ell(x + 22, y - 21, 26, 9, 0, '#f4f5fa'); p.circ(x + 8, y - 24, 5, '#ffffff'); p.circ(x + 36, y - 24, 5, '#ffffff'); p.rect(x, y + 13, 44, 5, '#f4f5fa'); p.star(x + 22, y - 2, 4, '#ffffff'); }); break;
      case 'maryjanes': feet.forEach(([x, y]) => { p.blk(x, y + 2, 44, 16, col); p.rect(x, y + 14, 44, 4, shade(col, -40)); p.rect(x + 4, y + 2, 36, 4, '#f4f5fa'); p.circ(x + 22, y + 4, 3, '#ffd23f'); }); break;
    }
  }
  function drawBack(p, it, col){
    switch (it.id){
      case 'backpack': p.blk(204, 124, 22, 56, col); p.blk(34, 124, 22, 56, col); break;   // peeks out past both arms
      case 'teddypack': p.blk(34, 124, 22, 56, col); p.circ(212, 112, 14, '#c98a4b'); p.circ(202, 99, 6, '#c98a4b'); p.circ(222, 99, 6, '#c98a4b'); p.circ(207, 110, 2, '#1d2340'); p.circ(217, 110, 2, '#1d2340'); p.circ(212, 117, 3, '#7a4a22'); break;
      case 'advcape': p.poly([[86, 118], [174, 118], [210, 286], [50, 286]], col); p.poly([[86, 118], [174, 118], [182, 142], [78, 142]], shade(col, -30)); p.poly([[58, 252], [202, 252], [206, 280], [54, 280]], shade(col, 35)); [[76, 200], [96, 238], [188, 214], [168, 170], [58, 262], [200, 268]].forEach(([x, y], i) => p.star(x, y, i % 2 ? 5 : 7, i % 2 ? '#ffffff' : '#ffd23f')); break;
      case 'cape': p.poly([[86, 118], [174, 118], [204, 286], [56, 286]], col); p.poly([[86, 118], [174, 118], [180, 140], [80, 140]], shade(col, -30)); p.star(196, 270, 8, '#ffd23f'); break;
      case 'butterfly': p.ell(60, 130, 40, 30, -.5, col); p.ell(200, 130, 40, 30, .5, col); p.ell(66, 176, 26, 20, .5, shade(col, -25)); p.ell(194, 176, 26, 20, -.5, shade(col, -25)); p.circ(54, 126, 8, '#ffffff'); p.circ(206, 126, 8, '#ffffff'); break;
      case 'fairywings': p.poly([[100, 140], [26, 80], [40, 150]], 'rgba(255,255,255,.75)'); p.poly([[160, 140], [234, 80], [220, 150]], 'rgba(255,255,255,.75)'); p.poly([[100, 150], [40, 200], [86, 186]], col); p.poly([[160, 150], [220, 200], [174, 186]], col); p.poly([[100, 140], [34, 92], [44, 140]], col); p.poly([[160, 140], [226, 92], [216, 140]], col); break;
      // GB-39
      case 'crossbody': p.blk(200, 160, 30, 26, col); p.rect(200, 166, 30, 4, shade(col, -30)); p.circ(215, 174, 3, '#ffd23f'); break;
      case 'shoulderpads': p.line([[160, 116], [176, 170]], 6, shade(col, -25)); break;   // the strap; the puffy bag is drawn in front (top layer)
    }
  }
  function drawFaceItem(p, it, col){
    const L = [113, 73], R = [147, 73];
    switch (it.id){
      case 'roundglasses': [L, R].forEach(([x, y]) => p.ring(x, y, 12, 3.5, col)); p.line([[125, 72], [135, 72]], 3, col); break;
      case 'starshades': [L, R].forEach(([x, y]) => { p.star(x, y, 18, tint(col, .3)); p.starLine(x, y, 18, 3, col); }); p.line([[124, 70], [136, 70]], 3, col); break;
      case 'heartshades': [L, R].forEach(([x, y]) => { p.heart(x, y - 2, 14, tint(col, .3)); p.heartLine(x, y - 2, 14, 3, col); }); p.line([[124, 70], [136, 70]], 3, col); break;
      // GB-39: a choker sits on the neck, never on the face
      case 'advscarf': p.rect(102, 109, 56, 11, col); [108, 124, 140].forEach(x => p.rect(x, 109, 6, 11, '#ffffff')); p.blk(136, 118, 16, 44, col); [126, 138, 150].forEach(y => p.rect(136, y, 16, 5, '#ffffff')); p.rect(136, 160, 16, 6, shade(col, -30)); break;
      case 'choker': p.rect(104, 112, 52, 6, col); p.star(130, 119, 6, '#ffd23f'); break;
    }
  }
  // Draw one layer of the closet outfit carried in av.closet. Safe to call with any av (no code = nothing drawn).
  function draw2d(ctx, av, layer){
    const o = outfitOfAv(av);
    if (!o || !ctx) return false;
    const p = P(ctx);
    const one = s => o[s] ? [itemOf(o[s].id), colorHex(o[s].c)] : null;
    ctx.save();
    try {
      if (layer === 'back'){ const b = one('back'); if (b) drawBack(p, b[0], b[1]); }
      else if (layer === 'top'){ const t = one('top'); if (t) drawTop(p, t[0], t[1], av); const bk = one('back'); if (bk && bk[0].id === 'shoulderpads'){ p.line([[100, 118], [166, 196]], 8, shade(bk[1], -25)); p.ell(166, 204, 24, 17, 0, bk[1]); p.ell(166, 198, 22, 8, 0, shade(bk[1], 25)); p.star(166, 207, 6, '#ffffff'); } if (bk && bk[0].id === 'crossbody'){ p.line([[96, 118], [176, 206]], 7, shade(bk[1], -20)); p.blk(160, 190, 34, 28, bk[1]); p.rect(160, 197, 34, 4, shade(bk[1], -35)); p.circ(177, 205, 3, '#ffd23f'); } const b = one('back'); if (b && (b[0].id === 'backpack' || b[0].id === 'teddypack')){ p.rect(94, 116, 8, 60, shade(b[1], -35)); p.rect(158, 116, 8, 60, shade(b[1], -35)); } }
      else if (layer === 'bottom'){ const b = one('bottom'); if (b) drawBottom(p, b[0], b[1], av); }
      else if (layer === 'shoes'){ const s = one('shoes'); if (s) drawShoes(p, s[0], s[1]); }
      else if (layer === 'head'){ const h = one('hat'); if (h) drawHat(p, h[0], h[1], av); const f = one('face'); if (f) drawFaceItem(p, f[0], f[1]); }
    } finally { ctx.restore(); }
    return true;
  }
  // Small item icon (for buttons): draws on a w x h canvas
  function drawIcon(ctx, id, c){
    const it = itemOf(id); if (!it || !ctx) return false;
    const W = ctx.canvas.width, H = ctx.canvas.height, col = colorHex(colorIdx(c, it.c)), p = P(ctx);
    const box = it.id === 'advscarf' ? [84, 96, 92, 76] : {hair: [74, 0, 112, 136], hat: [80, 0, 100, 60], top: [40, 108, 180, 104], bottom: [60, 194, 140, 96], shoes: [80, 236, 100, 64], back: [20, 70, 220, 220], face: [96, 52, 68, 40]}[it.slot];
    ctx.clearRect(0, 0, W, H); ctx.save();
    const s = Math.min(W / box[2], H / box[3]); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-(box[0] + box[2] / 2), -(box[1] + box[3] / 2));
    const fake = {hair: null, shirt0: '#f4f5fa'};
    if (it.slot === 'top'){ [[50, 118, 34, 80], [176, 118, 34, 80], [86, 116, 88, 88]].forEach(r => p.blk(...r, col)); if (it.id === 'stripetee'){ for (let y = 124; y < 210; y += 18){ p.rect(50, y, 34, 8, 'rgba(255,255,255,.55)'); p.rect(86, y, 88, 8, 'rgba(255,255,255,.55)'); p.rect(176, y, 34, 8, 'rgba(255,255,255,.55)'); } } if (it.id === 'hoodie') p.blk(92, 106, 76, 18, shade(col, -30)); drawTop(p, it, col, fake); }
    else if (it.slot === 'bottom'){ if (it.base === 'skirt') p.poly([[88, 198], [172, 198], [188, 252], [72, 252]], col); else if (it.base === 'shorts'){ p.blk(92, 200, 36, 40, col); p.blk(132, 200, 36, 40, col); } else { p.blk(92, 200, 36, 84, col); p.blk(132, 200, 36, 84, col); } drawBottom(p, it, col, fake); }
    else if (it.slot === 'hair'){
      const st = HAIR_STYLE[it.id] || 'short', hv = Object.assign({}, fake, {hair: st, hairColor: col, head: '#ffd9b0'});
      if (typeof hairBack === 'function') try { hairBack(ctx, hv); } catch (e){}
      p.blk(90, 42, 80, 72, '#ffd9b0');
      ctx.fillStyle = '#1d2340'; ctx.fillRect(108, 66, 10, 14); ctx.fillRect(142, 66, 10, 14);
      ctx.strokeStyle = '#1d2340'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(118, 92); ctx.quadraticCurveTo(130, 102, 142, 92); ctx.stroke();
      if (typeof hairFront === 'function') try { hairFront(ctx, hv); } catch (e){}
    }
    else if (it.slot === 'hat'){ p.blk(90, 42, 80, 20, '#ffd9b0'); drawHat(p, it, col, fake); }
    else if (it.slot === 'shoes') drawShoes(p, it, col);
    else if (it.slot === 'back' && it.id === 'crossbody'){ p.line([[100, 118], [166, 196]], 8, shade(col, -25)); p.blk(150, 180, 56, 46, col); p.rect(150, 192, 56, 6, shade(col, -30)); p.circ(178, 204, 5, '#ffd23f'); }
    else if (it.slot === 'back' && it.id === 'shoulderpads'){ p.line([[100, 118], [166, 196]], 8, shade(col, -25)); p.ell(168, 206, 40, 28, 0, col); p.ell(168, 196, 36, 12, 0, shade(col, 25)); p.star(168, 210, 10, '#ffffff'); }
    else if (it.slot === 'back'){ drawBack(p, it, col); if (it.id === 'backpack' || it.id === 'teddypack'){ p.blk(96, 112, 68, 92, col); p.rect(104, 150, 52, 22, shade(col, -25)); } }
    else if (it.slot === 'face' && it.id === 'advscarf'){ p.rect(112, 96, 36, 26, '#ffd9b0'); drawFaceItem(p, it, col); }
    else if (it.slot === 'face' && it.id === 'choker'){ p.rect(112, 50, 36, 40, '#ffd9b0'); p.rect(104, 66, 52, 9, col); p.star(130, 81, 9, '#ffd23f'); }
    else if (it.slot === 'face'){ p.rect(96, 52, 68, 40, 'rgba(255,217,176,.6)'); drawFaceItem(p, it, col); }
    ctx.restore();
    return true;
  }

  /* ----- 3D parts (block style, built from boxes/spheres) ----- */
  // h = {THREE, g, legs, arms, mat(hex), TW, TD, AW, LW, G}
  function build3d(av, h){
    const o = outfitOfAv(av);
    if (!o || !h || !h.THREE || !h.g) return 0;
    const T = h.THREE, g = h.g, M = c => (typeof h.mat === 'function' ? h.mat(c) : new T.MeshLambertMaterial({color: c}));
    const TW = h.TW || .96, TD = h.TD || .5, AW = h.AW || .4, LW = h.LW || .44;
    let n = 0;
    const add = (mesh, x, y, z, parent) => { mesh.position.set(x, y, z); (parent || g).add(mesh); n++; mesh.userData.closet = true; return mesh; };
    const bx = (w, hh, d, c, x, y, z, parent) => add(new T.Mesh(new T.BoxGeometry(w, hh, d), M(c)), x, y, z, parent);
    const sp = (r, c, x, y, z, parent) => add(new T.Mesh(new T.SphereGeometry(r, 10, 8), M(c)), x, y, z, parent);
    const cy = (r0, r1, hh, c, x, y, z, seg, parent) => add(new T.Mesh(new T.CylinderGeometry(r0, r1, hh, seg || 12), M(c)), x, y, z, parent);
    const hairUp = av.hair && !['combover', 'curl'].includes(av.hair);
    const top = hairUp ? 2.96 : 2.8;
    const piece = s => o[s] ? {it: itemOf(o[s].id), c: colorHex(o[s].c)} : null;
    // GB-39: puffier 3D curls / buns for the closet hairstyles, so they read from across the room
    const hairIt = piece('hair');
    if (hairIt){
      const c = hairIt.c, id = hairIt.it.id;
      if (id === 'haircurly'){
        for (let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2; sp(.2, i % 2 ? shade(c, -12) : c, Math.cos(a) * .46, 2.88 + (i % 3 === 0 ? .06 : 0), Math.sin(a) * .46); }
        for (let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2 + .3; sp(.2, c, Math.cos(a) * .22, 3.08, Math.sin(a) * .22); }
      } else if (id === 'hairspace'){
        [-1, 1].forEach(k => { sp(.3, c, k * .36, 3.14, -.04); sp(.1, shade(c, -30), k * .36, 2.9, 0); });
      } else if (id === 'hairsidepony' || id === 'advhair'){
        [[.64, 2.62, .3], [.7, 2.22, .27], [.66, 1.86, .22]].forEach(([x, y, r]) => sp(r, c, x, y, -.08));
      } else if (id === 'hairbun'){
        sp(.3, c, 0, 3.2, -.08);
      }
    }
    const hat = piece('hat');
    if (hat){
      const c = hat.c;
      if (hat.it.id === 'bow'){ const a = bx(.28, .24, .1, c, -.16, top + .06, -.05); a.rotation.z = .4; const b = bx(.28, .24, .1, c, .16, top + .06, -.05); b.rotation.z = -.4; bx(.1, .1, .12, shade(c, -30), 0, top + .06, -.05); }
      else if (hat.it.id === 'advbeanie'){ bx(.92, .28, .92, c, 0, top + .04, 0); bx(.94, .12, .94, '#f4f5fa', 0, top - .1, 0); sp(.17, '#f4f5fa', 0, top + .3, 0); [-.2, 0, .2].forEach(x => { const f = bx(.1, .1, .02, '#ffffff', x, top + .06, .47); f.rotation.z = Math.PI / 4; }); }
      else if (hat.it.id === 'advjester'){ cy(.5, .5, .08, '#ffd23f', 0, top - .08, 0, 16); [-1, 1].forEach(k => { const horn = cy(.02, .22, .62, k < 0 ? c : shade(c, -35), k * .3, top + .22, 0, 10); horn.rotation.z = -k * .55; sp(.08, '#ffd23f', k * .56, top + .5, 0); }); const mid = cy(.02, .2, .5, shade(c, 35), 0, top + .2, 0, 10); sp(.07, '#ffd23f', 0, top + .5, 0); }
      else if (hat.it.id === 'advcrown'){ cy(.46, .46, .1, c, 0, top - .02, 0, 16); for (let i = 0; i < 6; i++){ const a = i / 6 * Math.PI * 2; const sp2 = bx(.1, .22, .1, c, Math.sin(a) * .42, top + .13, Math.cos(a) * .42); sp2.rotation.y = a; } const st = bx(.2, .2, .04, '#ffffff', 0, top + .16, .46); st.rotation.z = Math.PI / 4; }
      else if (hat.it.id === 'headband'){ bx(.9, .1, .9, c, 0, top - .12, 0); sp(.07, shade(c, 50), .3, top - .1, .4); }
      else if (hat.it.id === 'beanie'){ bx(.92, .28, .92, c, 0, top + .04, 0); bx(.94, .1, .94, shade(c, -25), 0, top - .12, 0); sp(.13, '#f4f5fa', 0, top + .26, 0); }
      else if (hat.it.id === 'sunhat'){ cy(.75, .75, .05, c, 0, top - .02, 0, 20); cy(.36, .42, .3, c, 0, top + .15, 0, 16); cy(.43, .43, .06, '#ffffff', 0, top + .05, 0, 16); sp(.07, '#ff6fb5', .3, top + .08, .3); }
      else if (hat.it.id === 'flowercrown'){ for (let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2; sp(.09, i % 2 ? '#f4f5fa' : c, Math.sin(a) * .46, top - .06, Math.cos(a) * .46); } }
      else if (hat.it.id === 'starclips'){ [-1, 1].forEach(k => { const s = bx(.14, .14, .04, c, k * .3, top - .2, .42); s.rotation.z = Math.PI / 4; }); }
      else if (hat.it.id === 'buckethat'){ cy(.62, .7, .14, shade(c, -20), 0, top - .04, 0, 16); cy(.42, .46, .3, c, 0, top + .14, 0, 16); }
      else if (hat.it.id === 'tiara'){ bx(.7, .08, .06, '#dfe6f5', 0, top - .04, .38); const t = bx(.14, .14, .04, '#dfe6f5', 0, top + .08, .38); t.rotation.z = Math.PI / 4; sp(.05, c, 0, top + .08, .41); }
    }
    const face = piece('face');
    if (face){
      const c = face.c, fz = .42;
      const lens = new T.MeshLambertMaterial({color: '#ffffff', transparent: true, opacity: .25});
      if (face.it.id === 'advscarf'){ cy(.45, .45, .14, c, 0, 2.0, 0, 16); [-.3, 0, .3].forEach(a => bx(.14, .15, .1, '#ffffff', Math.sin(a * 3) * .44, 2.0, Math.cos(a * 3) * .44)); bx(.16, .5, .05, c, .2, 1.74, TD / 2 + .03); [1.84, 1.72, 1.6].forEach(y => bx(.17, .06, .06, '#ffffff', .2, y, TD / 2 + .03)); }
      else if (face.it.id === 'choker'){ cy(.43, .43, .07, c, 0, 2.02, 0, 16); sp(.06, '#ffd23f', 0, 1.98, .43); }
      else [-.17, .17].forEach(x => {
        bx(.24, .04, .03, c, x, 2.62, fz); bx(.24, .04, .03, c, x, 2.38, fz); bx(.04, .24, .03, c, x - .12, 2.5, fz); bx(.04, .24, .03, c, x + .12, 2.5, fz);
        if (face.it.id !== 'roundglasses'){ const l = new T.Mesh(new T.BoxGeometry(.2, .2, .01), lens); add(l, x, 2.5, fz + .01); }
        if (face.it.id === 'starshades'){ const s = bx(.1, .1, .03, c, x + (x < 0 ? -.14 : .14), 2.66, fz); s.rotation.z = Math.PI / 4; }
        if (face.it.id === 'heartshades'){ sp(.05, c, x - .06, 2.66, fz); sp(.05, c, x + .06, 2.66, fz); }
      });
      bx(.1, .03, .03, c, 0, 2.55, fz);
      bx(.03, .03, .4, c, -.42, 2.58, .22); bx(.03, .03, .4, c, .42, 2.58, .22);
    }
    const topP = piece('top');
    if (topP){
      const c = topP.c, id = topP.it.id;
      if (id === 'advsweater'){ [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4].forEach(r => { const b = bx(.34, .04, .02, light(c) ? '#3a86ff' : '#ffffff', 0, 1.55, TD / 2 + .015); b.rotation.z = r; }); bx(TW + .02, .1, TD + .02, shade(c, -25), 0, 1.04, 0); }
      if (id === 'hoodie'){ bx(TW * .5, .08, .04, '#f4f5fa', 0, 1.9, TD / 2 + .02); }
      if (id === 'heartsweater'){ bx(TW + .02, .1, TD + .02, shade(c, -25), 0, 1.04, 0); }
      if (id === 'puffvest'){ [1.25, 1.5, 1.75].forEach(y => bx(TW + .06, .06, TD + .06, shade(c, -30), 0, y, 0)); if (h.arms) h.arms.forEach(a => a.children[0] && (a.children[0].material = M(av.shirt0 || '#f4f5fa'))); }
      if (id === 'jacket'){ [-1, 1].forEach(k => bx(.16, .5, .04, shade(c, 30), k * .2, 1.78, TD / 2 + .02)); }
      // GB-39
      if (id === 'butterflytee' || id === 'startee'){
        if (h.arms) h.arms.forEach(a => { const m = a.children[0]; if (m){ m.material = M(av.head || '#ffd9b0'); if (m.scale) m.scale.y = .55; if (m.position) m.position.y = -.22; } });
        if (id === 'butterflytee'){ bx(.18, .12, .02, light(c) ? '#ff6fb5' : '#ffffff', -.12, 1.55, TD / 2 + .01); bx(.18, .12, .02, light(c) ? '#ff6fb5' : '#ffffff', .12, 1.55, TD / 2 + .01); }
        else { const st = bx(.26, .26, .02, light(c) ? '#8b5cf6' : '#ffd23f', 0, 1.55, TD / 2 + .01); st.rotation.z = Math.PI / 4; }
      }
      if (id === 'flannel'){ [-.26, 0, .26].forEach(x => bx(.05, 1.0, .02, shade(c, -45), x, 1.5, TD / 2 + .01)); [1.25, 1.55, 1.8].forEach(y => bx(TW + .01, .05, .02, shade(c, -45), 0, y, TD / 2 + .01)); bx(.04, 1.0, .03, shade(c, -60), 0, 1.5, TD / 2 + .015); }
      if (id === 'velour'){ bx(.07, 1.0, .03, '#dfe6f5', 0, 1.5, TD / 2 + .01); bx(TW + .02, .1, TD + .02, shade(c, -25), 0, 1.04, 0); [-1, 1].forEach(k => bx(.16, .18, .04, shade(c, 35), k * .14, 1.92, TD / 2 + .02)); }
    }
    const bot = piece('bottom');
    if (bot){
      const c = bot.c, id = bot.it.id, G = !!h.G;
      if (id === 'tutu'){ cy(G ? .6 : .66, G ? 1.0 : 1.06, .22, shade(c, 30), 0, .86, 0, 14); cy(G ? .58 : .64, G ? .9 : .96, .2, c, 0, .7, 0, 14); }
      if (id === 'pleatskirt'){ cy(G ? .76 : .82, G ? .77 : .83, .04, shade(c, 35), 0, .56, 0, 8); }
      if (id === 'flares' && h.legs) h.legs.forEach(L => cy(LW * .55, LW * .85, .28, c, 0, -.86, 0, 8, L));
      if (id === 'patchpants' && h.legs){ bx(.18, .16, .02, '#ffd23f', 0, -.6, LW / 2 + .01, h.legs[0]); bx(.18, .16, .02, '#ff6fb5', 0, -.3, LW / 2 + .01, h.legs[1]); }
      if (id === 'starleggings' && h.legs) h.legs.forEach((L, i) => [-.25, -.6].forEach((y, j) => { const s = bx(.1, .1, .02, (i + j) % 2 ? '#ffd23f' : '#ffffff', 0, y, LW / 2 + .01, L); s.rotation.z = Math.PI / 4; }));
      if (id === 'pants' && h.legs) h.legs.forEach(L => bx(LW + .02, .06, LW + .02, shade(c, -30), 0, -.03, 0, L));
      // GB-39
      if (id === 'baggyjeans' && h.legs) h.legs.forEach(L => { bx(LW + .12, .95, LW + .12, c, 0, -.5, 0, L); bx(LW + .16, .12, LW + .16, shade(c, -20), 0, -.9, 0, L); });
      if (id === 'plaidskirt'){ const r0 = G ? .48 : .55, r1 = G ? .72 : .78, rr = y => r0 + (r1 - r0) * (.72 + .3 - y) / .6 + .012;
        [0.58, 0.82].forEach(y => cy(rr(y), rr(y - .035), .035, shade(c, -40), 0, y, 0, 8));
        for (let i = 0; i < 6; i++){ const a = i / 6 * Math.PI * 2 + Math.PI / 6, q = bx(.035, .6, .02, shade(c, -40), Math.sin(a) * rr(.72), .72, Math.cos(a) * rr(.72)); q.rotation.y = a; } }
      if (id === 'advleggings' && h.legs) h.legs.forEach(L => [-.22, -.46, -.7].forEach(y => bx(LW + .02, .07, LW + .02, '#ffffff', 0, y, 0, L)));
      if (id === 'cargopants' && h.legs) h.legs.forEach(L => bx(LW * .6, .22, .06, shade(c, -18), 0, -.45, LW / 2 + .02, L));
    }
    const sh = piece('shoes');
    if (sh && h.legs){
      const c = sh.c, id = sh.it.id;
      h.legs.forEach(L => {
        if (id === 'rainboots'){ bx(LW + .08, .5, LW + .08, c, 0, -.76, 0, L); bx(LW + .1, .06, LW + .1, shade(c, 35), 0, -.52, 0, L); }
        else if (id === 'hightops'){ bx(LW + .08, .34, LW + .16, c, 0, -.84, .04, L); bx(LW + .1, .08, LW + .2, '#ffffff', 0, -.98, .04, L); }
        else if (id === 'skates'){ bx(LW + .08, .3, LW + .16, c, 0, -.86, .04, L); [-.14, .14].forEach(z => { const w = cy(.07, .07, LW, '#ffd23f', 0, -1.04, z + .04, 10, L); w.rotation.z = Math.PI / 2; }); }
        else if (id === 'slippers'){ bx(LW + .12, .2, LW + .26, c, 0, -.92, .06, L); sp(.07, c, -.1, -.78, .22, L); sp(.07, c, .1, -.78, .22, L); }
        else if (id === 'advboots'){ bx(LW + .1, .5, LW + .1, c, 0, -.76, 0, L); bx(LW + .18, .14, LW + .18, '#f4f5fa', 0, -.52, 0, L); bx(LW + .14, .08, LW + .24, '#f4f5fa', 0, -.98, .05, L); }
        else if (id === 'chunkyboots'){ bx(LW + .1, .62, LW + .1, c, 0, -.7, 0, L); bx(LW + .16, .16, LW + .26, shade(c, -45), 0, -.96, .06, L); }
        else if (id === 'platforms'){ bx(LW + .08, .18, LW + .2, c, 0, -.86, .05, L); bx(LW + .14, .14, LW + .3, '#f4f5fa', 0, -1.0, .06, L); }
        else if (id === 'maryjanes'){ bx(LW + .08, .16, LW + .22, c, 0, -.94, .05, L); bx(LW + .09, .04, LW * .5, '#f4f5fa', 0, -.84, .08, L); }
        else { bx(LW + .08, .2, LW + .2, c, 0, -.92, .05, L); bx(LW + .1, .06, LW + .22, id === 'sparkleshoes' ? '#ffd23f' : '#ffffff', 0, -.99, .05, L); }
      });
    }
    const back = piece('back');
    if (back){
      const c = back.c, id = back.it.id, bz = -(TD / 2);
      if (id === 'backpack' || id === 'teddypack'){
        bx(.62, .72, .26, c, 0, 1.5, bz - .13); bx(.46, .26, .08, shade(c, -25), 0, 1.36, bz - .29);
        [-1, 1].forEach(k => bx(.08, .7, .06, shade(c, -35), k * .22, 1.55, TD / 2 + .01));
        if (id === 'teddypack'){ sp(.17, '#c98a4b', 0, 1.98, bz - .16); sp(.07, '#c98a4b', -.13, 2.1, bz - .16); sp(.07, '#c98a4b', .13, 2.1, bz - .16); }
      } else if (id === 'cape' || id === 'advcape'){
        const cp = bx(TW + .08, 1.5, .04, c, 0, 1.2, bz - .05); cp.rotation.x = .08;
      } else if (id === 'crossbody' || id === 'shoulderpads'){
        const strap = bx(.08, 1.25, .03, shade(c, -25), 0, 1.55, TD / 2 + .02); strap.rotation.z = -.65;
        if (id === 'crossbody'){ bx(.34, .28, .14, c, .34, 1.12, TD / 2 + .07); bx(.34, .05, .15, shade(c, -30), .34, 1.2, TD / 2 + .07); }
        else { const bag = sp(.26, c, .36, 1.12, TD / 2 + .08); bag.scale.set(1, .75, .6); }
      } else if (id === 'butterfly' || id === 'fairywings'){
        const fairy = id === 'fairywings';
        const wingM = new T.MeshLambertMaterial({color: c, transparent: fairy, opacity: fairy ? .8 : 1});
        [-1, 1].forEach(k => {
          const up = new T.Mesh(fairy ? new T.BoxGeometry(.32, .95, .03) : new T.SphereGeometry(.42, 12, 8), wingM); if (!fairy) up.scale.set(1, .8, .08); up.rotation.z = k * (fairy ? -.7 : -.35); add(up, k * .42, 1.82, bz - .12);
          const lo = new T.Mesh(fairy ? new T.BoxGeometry(.24, .6, .03) : new T.SphereGeometry(.3, 12, 8), wingM); if (!fairy) lo.scale.set(1, .8, .08); lo.rotation.z = k * (fairy ? .9 : .4); add(lo, k * .34, 1.35, bz - .1);
        });
      }
    }
    return n;
  }

  return {KEY, PRICE_MAX, SLOT_COUNT, SLOTS, ALL_SLOTS, HAIR_STYLE, TABS, encodeHair, decodeHair, cleanHairCode, COLORS, ITEMS, itemOf, colorHex, priceOf, isFree,
    emptyOutfit, cleanOutfit, isPlain, sameOutfit, outfitItems, setPiece, togglePiece, setColor,
    fresh, cleanState, owns, unowned, costOf, buy, wear, saveSlot, loadSlot,
    encode, decode, cleanCode, applyOutfit, outfitOfAv, draw2d, drawIcon, build3d};
});
