/* Flower Shop — original garden & bouquet logic (also inlined in index.html). */
(function (root) {
  const STORAGE_KEY = 'flowerShopV1';
  const BED_COUNT = 8;
  const STAGES = ['empty', 'seed', 'sprout', 'bud', 'bloom'];
  const STARS_PER_BOUQUET = 2;

  const FLOWERS = [
    { id: 'sunbeam', name: 'Sunbeam Daisy', color: '#ffd60a', leaf: '#7dcf6b' },
    { id: 'berry', name: 'Berry Tulip', color: '#ff6b9d', leaf: '#2ec27e' },
    { id: 'starlight', name: 'Starlight Lily', color: '#c77dff', leaf: '#5fd068' },
    { id: 'cloud', name: 'Cloud Hydrangea', color: '#7ad7ff', leaf: '#49b85a' },
    { id: 'cotton', name: 'Cotton Rose', color: '#ffc2d1', leaf: '#8ac926' },
    { id: 'moonbell', name: 'Moonbell Lavender', color: '#9b7ebd', leaf: '#6bcb77' },
    { id: 'snowdrop', name: 'Snowdrop Bell', color: '#f4fbff', leaf: '#52b788' }
  ];
  const WRAPS = [
    { id: 'blush', name: 'Blush Wrap', color: '#ffc2d1' },
    { id: 'sunshine', name: 'Sunshine Wrap', color: '#ffe066' },
    { id: 'mint', name: 'Mint Wrap', color: '#b7efc5' },
    { id: 'sky', name: 'Sky Wrap', color: '#bde0fe' },
    { id: 'lilac', name: 'Lilac Wrap', color: '#e0b1cb' }
  ];
  const CHARMS = [
    { id: 'ribbon', name: 'Ribbon Charm' },
    { id: 'butterfly', name: 'Butterfly Charm' },
    { id: 'heart', name: 'Heart Charm' }
  ];
  const CUSTOMERS = [
    { id: 'pip', name: 'Pip', kind: 'chick', color: '#ffd93d' },
    { id: 'mochi', name: 'Mochi', kind: 'hamster', color: '#ffc2d1' },
    { id: 'boba', name: 'Boba', kind: 'bear', color: '#c0894f' },
    { id: 'sunny', name: 'Sunny', kind: 'fox', color: '#ff9f1c' },
    { id: 'zuzu', name: 'Zuzu', kind: 'otter', color: '#7ec8e3' },
    { id: 'coco', name: 'Coco', kind: 'bird', color: '#2ec4b6' },
    { id: 'pudding', name: 'Pudding', kind: 'cat', color: '#ffc2a8' },
    { id: 'cloudhop', name: 'Cloudhop', kind: 'bunny', color: '#f4f1de' }
  ];
  const DECOR = [
    { id: 'lights', name: 'Fairy Lights', cost: 2, blurb: 'Twinkly greenhouse lights!' },
    { id: 'ferns', name: 'Hanging Ferns', cost: 4, blurb: 'Leafy hanging baskets.' },
    { id: 'windmill', name: 'Wooden Windmill', cost: 5, blurb: 'A tiny garden windmill.' },
    { id: 'fountain', name: 'Butterfly Fountain', cost: 6, blurb: 'A sparkly water fountain.' },
    { id: 'awning', name: 'Pastel Awning', cost: 8, blurb: 'A cozy shop awning.' }
  ];

  function byId(list, id){ return (list || []).find(x => x.id === id) || null; }
  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function flowerName(id){ const f = byId(FLOWERS, id); return f ? f.name : 'flower'; }
  function stageIndex(s){ const i = STAGES.indexOf(s); return i < 0 ? 0 : i; }

  function emptyBasket(){
    const b = {};
    FLOWERS.forEach(f => { b[f.id] = 0; });
    return b;
  }
  function emptyBeds(){
    return Array.from({ length: BED_COUNT }, (_, i) => ({ id: i, flower: null, stage: 'empty' }));
  }
  function emptyDraft(){
    return { flowers: [], wrap: null, charm: null };
  }
  function emptyState(){
    return {
      stars: 0,
      starsEarned: 0,
      bouquetsServed: 0,
      beds: emptyBeds(),
      basket: emptyBasket(),
      unlocked: [],
      muted: false,
      selectedBed: 0,
      tool: 'plant',
      seed: 'sunbeam',
      customer: null,
      draft: emptyDraft(),
      lastResult: null,
      message: 'Grow flowers!',
      seedRng: 1,
      seq: 0
    };
  }
  function emptyStore(){
    return { v: 1, stars: 0, starsEarned: 0, bouquetsServed: 0, beds: emptyBeds(), basket: emptyBasket(), unlocked: [], muted: false };
  }

  function uniqueDecor(list){
    const out = [];
    (Array.isArray(list) ? list : []).forEach(id => {
      if (byId(DECOR, id) && out.indexOf(id) < 0) out.push(id);
    });
    return out;
  }
  function normalizeBeds(raw){
    const beds = emptyBeds();
    const src = Array.isArray(raw) ? raw : [];
    beds.forEach((b, i) => {
      const s = src[i] || {};
      const flower = byId(FLOWERS, s.flower) ? s.flower : null;
      let stage = STAGES.indexOf(s.stage) >= 0 ? s.stage : 'empty';
      if (!flower) stage = 'empty';
      if (flower && stage === 'empty') stage = 'seed';
      b.flower = flower;
      b.stage = stage;
    });
    return beds;
  }
  function normalizeBasket(raw){
    const b = emptyBasket();
    if (!raw || typeof raw !== 'object') return b;
    FLOWERS.forEach(f => {
      const n = +raw[f.id];
      b[f.id] = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
    });
    return b;
  }
  function basketTotal(basket){
    return FLOWERS.reduce((n, f) => n + (basket && basket[f.id] || 0), 0);
  }

  function snapshotSave(state){
    const s = state || emptyState();
    return {
      v: 1,
      stars: Math.max(0, +s.stars || 0),
      starsEarned: Math.max(0, +s.starsEarned || 0),
      bouquetsServed: Math.max(0, +s.bouquetsServed || 0),
      beds: normalizeBeds(s.beds),
      basket: normalizeBasket(s.basket),
      unlocked: uniqueDecor(s.unlocked),
      muted: !!s.muted
    };
  }
  function parseStore(raw){
    if (raw == null || raw === '') return emptyStore();
    let data = raw;
    if (typeof raw === 'string'){
      try { data = JSON.parse(raw); } catch (e){ return emptyStore(); }
    }
    if (!data || typeof data !== 'object' || data.v !== 1) return emptyStore();
    return {
      v: 1,
      stars: Math.max(0, +data.stars || 0),
      starsEarned: Math.max(0, +data.starsEarned || +data.stars || 0),
      bouquetsServed: Math.max(0, +data.bouquetsServed || 0),
      beds: normalizeBeds(data.beds),
      basket: normalizeBasket(data.basket),
      unlocked: uniqueDecor(data.unlocked),
      muted: !!data.muted
    };
  }
  function serializeStore(store){ return JSON.stringify(parseStore(store)); }
  function applySave(state, raw){
    const next = clone(state || emptyState());
    const st = parseStore(raw);
    next.stars = st.stars;
    next.starsEarned = st.starsEarned;
    next.bouquetsServed = st.bouquetsServed;
    next.beds = st.beds;
    next.basket = st.basket;
    next.unlocked = st.unlocked.slice();
    next.muted = st.muted;
    return next;
  }
  function statsFromStore(raw){
    const st = parseStore(raw);
    return { bouquets: st.bouquetsServed, stars: st.starsEarned };
  }

  function rng(state){
    let x = (state.seedRng = (Math.imul((state.seedRng || 1), 1664525) + 1013904223) | 0);
    return ((x >>> 0) % 10000) / 10000;
  }
  function pickFrom(list, state){
    return list[Math.floor(rng(state) * list.length) % list.length];
  }

  function normalizeOrder(order){
    if (!order || typeof order !== 'object') return null;
    const flowers = (Array.isArray(order.flowers) ? order.flowers : []).map(id => byId(FLOWERS, id) ? id : null).filter(Boolean);
    if (flowers.length !== 3) return null;
    if (!byId(WRAPS, order.wrap) || !byId(CHARMS, order.charm)) return null;
    return { flowers: flowers.slice(0, 3), wrap: order.wrap, charm: order.charm };
  }
  function countsOf(list){
    const c = {};
    (list || []).forEach(id => { c[id] = (c[id] || 0) + 1; });
    return c;
  }
  function sameCounts(a, b){
    const ca = countsOf(a), cb = countsOf(b);
    const keys = new Set(Object.keys(ca).concat(Object.keys(cb)));
    for (const k of keys){ if ((ca[k] || 0) !== (cb[k] || 0)) return false; }
    return true;
  }
  function orderLabel(order){
    if (!order) return '…';
    const names = order.flowers.map(flowerName);
    const wrap = byId(WRAPS, order.wrap);
    const charm = byId(CHARMS, order.charm);
    return names.join(', ') + ' in ' + (wrap ? wrap.name : 'wrap') + ' with a ' + (charm ? charm.name.toLowerCase() : 'charm') + '!';
  }

  function randomOrder(state){
    return {
      flowers: [pickFrom(FLOWERS, state).id, pickFrom(FLOWERS, state).id, pickFrom(FLOWERS, state).id],
      wrap: pickFrom(WRAPS, state).id,
      charm: pickFrom(CHARMS, state).id
    };
  }
  function nextCustomer(state, opts){
    const next = clone(state || emptyState());
    opts = opts || {};
    const prevId = next.customer && next.customer.id;
    let cust = opts.customerId ? byId(CUSTOMERS, opts.customerId) : null;
    if (!cust){
      let i = 0, picked = pickFrom(CUSTOMERS, next);
      while (picked.id === prevId && CUSTOMERS.length > 1 && i++ < 8) picked = pickFrom(CUSTOMERS, next);
      cust = picked;
    }
    const order = opts.order ? normalizeOrder(opts.order) : randomOrder(next);
    if (!order) return next;
    next.customer = { id: cust.id, name: cust.name, order };
    next.draft = emptyDraft();
    next.lastResult = null;
    next.seq = (next.seq || 0) + 1;
    next.message = cust.name + ': ' + orderLabel(order);
    return next;
  }

  function setTool(state, tool){
    const next = clone(state || emptyState());
    if (tool === 'plant' || tool === 'water' || tool === 'harvest') next.tool = tool;
    return next;
  }
  function setSeed(state, id){
    const next = clone(state || emptyState());
    if (byId(FLOWERS, id)) { next.seed = id; next.tool = 'plant'; }
    return next;
  }
  function selectBed(state, index){
    const next = clone(state || emptyState());
    const i = Math.max(0, Math.min(BED_COUNT - 1, +index));
    next.selectedBed = i;
    return next;
  }
  function bedAt(state, index){
    const i = +index;
    if (!state || !Array.isArray(state.beds) || i < 0 || i >= state.beds.length) return null;
    return state.beds[i];
  }

  function plant(state, index, flowerId){
    const next = clone(state || emptyState());
    const i = index == null ? next.selectedBed : +index;
    const bed = bedAt(next, i);
    const fid = flowerId || next.seed;
    if (!bed){ next.message = 'Pick a planter first!'; return next; }
    if (!byId(FLOWERS, fid)){ next.message = 'Pick a seed to plant!'; return next; }
    if (bed.stage !== 'empty'){ next.message = 'That pot is already growing!'; return next; }
    bed.flower = fid;
    bed.stage = 'seed';
    next.selectedBed = i;
    next.seed = fid;
    next.tool = 'plant';
    next.message = 'Planted a ' + flowerName(fid) + ' seed!';
    return next;
  }
  function water(state, index){
    const next = clone(state || emptyState());
    const i = index == null ? next.selectedBed : +index;
    const bed = bedAt(next, i);
    if (!bed){ next.message = 'Pick a planter first!'; return next; }
    next.selectedBed = i;
    next.tool = 'water';
    if (bed.stage === 'empty'){ next.message = 'Nothing to water here yet.'; return next; }
    if (bed.stage === 'bloom'){ next.message = 'It is already in full bloom!'; return next; }
    const nextStage = STAGES[stageIndex(bed.stage) + 1];
    bed.stage = nextStage;
    if (nextStage === 'bloom') next.message = 'Full bloom! A ' + flowerName(bed.flower) + '!';
    else if (nextStage === 'sprout') next.message = 'A tiny sprout popped up!';
    else next.message = 'A bud is forming!';
    return next;
  }
  function harvest(state, index){
    const next = clone(state || emptyState());
    const i = index == null ? next.selectedBed : +index;
    const bed = bedAt(next, i);
    if (!bed){ next.message = 'Pick a planter first!'; return next; }
    next.selectedBed = i;
    next.tool = 'harvest';
    if (bed.stage !== 'bloom'){ next.message = 'It is not ready to harvest yet.'; return next; }
    const fid = bed.flower;
    next.basket[fid] = (next.basket[fid] || 0) + 1;
    bed.flower = null;
    bed.stage = 'empty';
    next.message = 'Harvested a ' + flowerName(fid) + '!';
    return next;
  }
  function actOnBed(state, index){
    const s = state || emptyState();
    if (s.tool === 'water') return water(s, index);
    if (s.tool === 'harvest') return harvest(s, index);
    return plant(s, index, s.seed);
  }

  function pickFlower(state, flowerId){
    const next = clone(state || emptyState());
    if (!byId(FLOWERS, flowerId)) return next;
    if (next.draft.flowers.length >= 3){ next.message = 'This bouquet already has 3 flowers!'; return next; }
    const used = countsOf(next.draft.flowers)[flowerId] || 0;
    if ((next.basket[flowerId] || 0) <= used){ next.message = 'You need more ' + flowerName(flowerId) + ' in your basket!'; return next; }
    next.draft.flowers.push(flowerId);
    next.message = 'Added ' + flowerName(flowerId) + ' to the bouquet.';
    return next;
  }
  function pickWrap(state, id){
    const next = clone(state || emptyState());
    if (!byId(WRAPS, id)) return next;
    next.draft.wrap = id;
    next.message = 'Wrapped in ' + byId(WRAPS, id).name + '!';
    return next;
  }
  function pickCharm(state, id){
    const next = clone(state || emptyState());
    if (!byId(CHARMS, id)) return next;
    next.draft.charm = id;
    next.message = 'Tied on a ' + byId(CHARMS, id).name.toLowerCase() + '!';
    return next;
  }
  function clearDraft(state){
    const next = clone(state || emptyState());
    next.draft = emptyDraft();
    next.lastResult = null;
    next.message = next.customer ? next.customer.name + ': ' + orderLabel(next.customer.order) : 'Ready for a new bouquet!';
    return next;
  }
  function draftReady(state){
    const d = state && state.draft;
    return !!(d && d.flowers && d.flowers.length === 3 && d.wrap && d.charm);
  }
  function draftMatches(state){
    const order = state && state.customer && state.customer.order;
    const d = state && state.draft;
    if (!order || !d) return false;
    return sameCounts(order.flowers, d.flowers) && d.wrap === order.wrap && d.charm === order.charm;
  }
  function serve(state){
    const next = clone(state || emptyState());
    if (!next.customer || !next.customer.order){
      next.message = 'No pal is waiting at the counter!';
      return next;
    }
    if (!draftReady(next)){
      next.message = 'Pick 3 flowers, a wrap, and a charm first!';
      return next;
    }
    if (!draftMatches(next)){
      next.lastResult = 'miss';
      next.message = 'Almost! That is not the bouquet ' + next.customer.name + ' asked for.';
      return next;
    }
    next.draft.flowers.forEach(id => { next.basket[id] = Math.max(0, (next.basket[id] || 0) - 1); });
    next.lastResult = 'ok';
    next.bouquetsServed += 1;
    next.stars += STARS_PER_BOUQUET;
    next.starsEarned += STARS_PER_BOUQUET;
    const who = next.customer.name;
    const msg = 'Yay! ' + who + ' loved the bouquet! +' + STARS_PER_BOUQUET + ' stars';
    const after = nextCustomer(next);
    after.lastResult = 'ok';
    after.message = msg;
    return after;
  }

  function isUnlocked(state, id){
    return !!(state && Array.isArray(state.unlocked) && state.unlocked.indexOf(id) >= 0);
  }
  function canUnlock(state, id){
    const d = byId(DECOR, id);
    if (!d || isUnlocked(state, id)) return false;
    return (state && state.stars || 0) >= d.cost;
  }
  function unlockDecor(state, id){
    const next = clone(state || emptyState());
    const d = byId(DECOR, id);
    if (!d){ next.message = 'That decor is not in the shop.'; return next; }
    if (isUnlocked(next, id)){ next.message = d.name + ' is already in your shop!'; return next; }
    if (next.stars < d.cost){
      next.message = 'Need ' + d.cost + ' petal stars for ' + d.name + '.';
      return next;
    }
    next.stars -= d.cost;
    next.unlocked = uniqueDecor(next.unlocked.concat([id]));
    next.message = 'Unlocked ' + d.name + '!';
    return next;
  }
  function toggleMute(state){
    const next = clone(state || emptyState());
    next.muted = !next.muted;
    next.message = next.muted ? 'Sound off.' : 'Sound on!';
    return next;
  }

  function flowerColor(id){ const f = byId(FLOWERS, id); return f ? f.color : '#ffd60a'; }
  function leafColor(id){ const f = byId(FLOWERS, id); return f ? f.leaf : '#7dcf6b'; }

  function drawFlowerBloom(ctx, id, x, y, s){
    s = s || 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const col = flowerColor(id);
    const leaf = leafColor(id);
    ctx.fillStyle = leaf;
    ctx.beginPath(); ctx.ellipse(-6, 10, 5, 8, -0.5, 0, 7); ctx.ellipse(6, 10, 5, 8, 0.5, 0, 7); ctx.fill();
    ctx.strokeStyle = leaf; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(0, 2); ctx.stroke();
    ctx.fillStyle = col;
    if (id === 'berry'){
      ctx.beginPath(); ctx.ellipse(0, -6, 7, 14, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd6e8'; ctx.beginPath(); ctx.ellipse(0, -8, 3, 8, 0, 0, 7); ctx.fill();
    } else if (id === 'starlight'){
      for (let i = 0; i < 5; i++){
        const a = -Math.PI / 2 + i * Math.PI * 0.8;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a - 0.25) * 6, Math.sin(a - 0.25) * 6);
        ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14);
        ctx.lineTo(Math.cos(a + 0.25) * 6, Math.sin(a + 0.25) * 6);
        ctx.closePath(); ctx.fill();
      }
    } else if (id === 'cloud'){
      [[-7, -2], [0, -7], [7, -2], [-4, -8], [4, -8]].forEach(p => {
        ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, 7); ctx.fill();
      });
    } else if (id === 'moonbell'){
      ctx.beginPath(); ctx.ellipse(-5, -4, 5, 9, -0.3, 0, 7); ctx.ellipse(0, -6, 5, 10, 0, 0, 7); ctx.ellipse(5, -4, 5, 9, 0.3, 0, 7); ctx.fill();
    } else if (id === 'snowdrop'){
      // GB-37: droopy little white bells with a mint tip
      [[-7, -3, -0.35], [0, -8, 0], [7, -3, 0.35]].forEach(b => {
        ctx.save(); ctx.translate(b[0], b[1]); ctx.rotate(b[2]);
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.moveTo(-5, -4); ctx.quadraticCurveTo(0, -11, 5, -4); ctx.lineTo(6, 4); ctx.quadraticCurveTo(0, 1, -6, 4); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#b7d7e8'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = '#80ed99'; ctx.beginPath(); ctx.arc(0, 3, 1.6, 0, 7); ctx.fill();
        ctx.restore();
      });
    } else if (id === 'cotton'){
      for (let i = 0; i < 6; i++){
        const a = i * Math.PI / 3;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 6, Math.sin(a) * 6 - 2, 5, 7, a, 0, 7); ctx.fill();
      }
    } else {
      for (let i = 0; i < 8; i++){
        const a = i * Math.PI / 4;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 7, Math.sin(a) * 7 - 1, 4, 7, a, 0, 7); ctx.fill();
      }
    }
    ctx.fillStyle = id === 'sunbeam' ? '#fff' : '#ffe066';
    ctx.beginPath(); ctx.arc(0, 0, 4, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawStage(ctx, bed, x, y, s){
    s = s || 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // pot
    ctx.fillStyle = '#d4a373';
    ctx.beginPath(); ctx.moveTo(-16, 6); ctx.lineTo(16, 6); ctx.lineTo(12, 26); ctx.lineTo(-12, 26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b08968';
    ctx.beginPath(); ctx.ellipse(0, 6, 18, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#6b3f2a';
    ctx.beginPath(); ctx.ellipse(0, 6, 14, 4.5, 0, 0, 7); ctx.fill();
    const stage = bed && bed.stage || 'empty';
    const fid = bed && bed.flower;
    if (stage === 'seed' && fid){
      ctx.fillStyle = '#5d3a1f';
      ctx.beginPath(); ctx.ellipse(0, 4, 4, 3, 0, 0, 7); ctx.fill();
    } else if (stage === 'sprout' && fid){
      ctx.strokeStyle = leafColor(fid); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(-4, -2, -8, -8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(4, -2, 8, -6); ctx.stroke();
      ctx.fillStyle = leafColor(fid);
      ctx.beginPath(); ctx.ellipse(-9, -8, 5, 3, -0.6, 0, 7); ctx.ellipse(9, -6, 5, 3, 0.6, 0, 7); ctx.fill();
    } else if (stage === 'bud' && fid){
      ctx.strokeStyle = leafColor(fid); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -8); ctx.stroke();
      ctx.fillStyle = leafColor(fid);
      ctx.beginPath(); ctx.ellipse(-6, 0, 5, 3, -0.5, 0, 7); ctx.fill();
      ctx.fillStyle = flowerColor(fid);
      ctx.beginPath(); ctx.ellipse(0, -14, 6, 8, 0, 0, 7); ctx.fill();
    } else if (stage === 'bloom' && fid){
      ctx.restore();
      drawFlowerBloom(ctx, fid, x, y - 10 * s, s);
      return;
    }
    ctx.restore();
  }

  function drawCustomer(ctx, cust, x, y, scale){
    scale = scale || 1;
    const c = byId(CUSTOMERS, cust && cust.id) || CUSTOMERS[0];
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    ctx.fillStyle = c.color;
    ctx.beginPath(); ctx.arc(0, 8, 26, 0, 7); ctx.fill();
    if (c.kind === 'bunny'){
      ctx.beginPath(); ctx.ellipse(-12, -22, 6, 18, -0.15, 0, 7); ctx.ellipse(12, -22, 6, 18, 0.15, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff6';
      ctx.beginPath(); ctx.ellipse(-12, -22, 3, 10, -0.15, 0, 7); ctx.ellipse(12, -22, 3, 10, 0.15, 0, 7); ctx.fill();
      ctx.fillStyle = c.color;
    } else if (c.kind === 'fox' || c.kind === 'cat' || c.kind === 'hamster' || c.kind === 'bear'){
      ctx.beginPath(); ctx.moveTo(-20, -2); ctx.lineTo(-13, -24); ctx.lineTo(-4, -6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(20, -2); ctx.lineTo(13, -24); ctx.lineTo(4, -6); ctx.closePath(); ctx.fill();
    } else if (c.kind === 'chick' || c.kind === 'bird'){
      ctx.fillStyle = '#ff9f1c';
      ctx.beginPath(); ctx.moveTo(22, 6); ctx.lineTo(36, 10); ctx.lineTo(22, 16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c.color;
    }
    ctx.fillStyle = '#ffb3c6';
    ctx.beginPath(); ctx.ellipse(-14, 12, 5, 3, 0, 0, 7); ctx.ellipse(14, 12, 5, 3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(-8, 4, 3, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(8, 4, 3, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-7, 3, 1.1, 0, 7); ctx.arc(9, 3, 1.1, 0, 7); ctx.fill();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 12, 7, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.restore();
  }
  function drawBubble(ctx, x, y, text){
    ctx.save();
    ctx.font = '700 11px system-ui, sans-serif';
    const words = String(text || '').split(' ');
    const packed = [];
    let line = '';
    words.forEach(w => {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > 150 && line){ packed.push(line); line = w; }
      else line = t;
    });
    if (line) packed.push(line);
    const w = 170, h = 16 + packed.length * 14;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#5d3a4a'; ctx.lineWidth = 2;
    const bx = x - w / 2, by = y - h;
    ctx.beginPath();
    const r = 10;
    ctx.moveTo(bx + r, by);
    ctx.arcTo(bx + w, by, bx + w, by + h, r);
    ctx.arcTo(bx + w, by + h, bx, by + h, r);
    ctx.arcTo(bx, by + h, bx, by, r);
    ctx.arcTo(bx, by, bx + w, by, r);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 8, y - 2); ctx.lineTo(x, y + 8); ctx.lineTo(x + 8, y - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3d2a1f'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    packed.forEach((ln, i) => ctx.fillText(ln, x, by + 12 + i * 14));
    ctx.restore();
  }
  function drawDecorItem(ctx, id, w, h){
    ctx.save();
    if (id === 'lights'){
      ctx.strokeStyle = '#5d3a4a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(6, 10); ctx.quadraticCurveTo(w / 2, 26, w - 6, 10); ctx.stroke();
      ['#ff6b6b', '#ffd60a', '#6bcb77', '#4d96ff', '#c77dff'].forEach((c, i) => {
        const t = (i + 0.5) / 5, x = 8 + t * (w - 16), y = 10 + Math.sin(t * Math.PI) * 12;
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill();
      });
    } else if (id === 'ferns'){
      ctx.fillStyle = '#8d5524'; ctx.fillRect(w * 0.3, 8, w * 0.4, 6);
      ctx.strokeStyle = '#2ec27e'; ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++){
        ctx.beginPath(); ctx.moveTo(w * 0.5, 14); ctx.quadraticCurveTo(w * 0.3 + i * 10, 30, w * 0.2 + i * 14, h - 8); ctx.stroke();
      }
    } else if (id === 'windmill'){
      ctx.fillStyle = '#c0894f'; ctx.fillRect(w * 0.46, h * 0.4, 8, h * 0.5);
      ctx.fillStyle = '#ffd6e8';
      ctx.translate(w * 0.5, h * 0.4);
      for (let i = 0; i < 4; i++){
        ctx.rotate(Math.PI / 2);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(6, -22); ctx.lineTo(-6, -22); ctx.closePath(); ctx.fill();
      }
    } else if (id === 'fountain'){
      ctx.fillStyle = '#90e0ef';
      ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.7, w * 0.28, 8, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#4d96ff';
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.45, 8, 0, 7); ctx.fill();
      ctx.fillStyle = '#c77dff';
      ctx.beginPath(); ctx.ellipse(w * 0.35, h * 0.3, 8, 5, -0.4, 0, 7); ctx.ellipse(w * 0.65, h * 0.28, 8, 5, 0.4, 0, 7); ctx.fill();
    } else if (id === 'awning'){
      const cols = ['#ff8fab', '#fff0c9', '#bde0fe', '#ff8fab', '#fff0c9'];
      cols.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(4 + i * ((w - 8) / 5), 10, (w - 8) / 5, h * 0.4);
      });
      ctx.fillStyle = '#c0894f'; ctx.fillRect(6, h * 0.5, 4, h * 0.4); ctx.fillRect(w - 10, h * 0.5, 4, h * 0.4);
    }
    ctx.restore();
  }
  function drawBouquet(ctx, draft, x, y, s){
    s = s || 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (draft && draft.wrap){
      ctx.fillStyle = (byId(WRAPS, draft.wrap) || {}).color || '#ffc2d1';
      ctx.beginPath(); ctx.moveTo(-18, 8); ctx.lineTo(18, 8); ctx.lineTo(8, 28); ctx.lineTo(-8, 28); ctx.closePath(); ctx.fill();
    }
    (draft && draft.flowers || []).forEach((id, i) => {
      drawFlowerBloom(ctx, id, -12 + i * 12, -4, 0.7);
    });
    if (draft && draft.charm === 'ribbon'){
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath(); ctx.arc(-6, 18, 5, 0, 7); ctx.arc(6, 18, 5, 0, 7); ctx.fill();
    } else if (draft && draft.charm === 'butterfly'){
      ctx.fillStyle = '#c77dff';
      ctx.beginPath(); ctx.ellipse(-6, 16, 6, 4, -0.4, 0, 7); ctx.ellipse(6, 16, 6, 4, 0.4, 0, 7); ctx.fill();
    } else if (draft && draft.charm === 'heart'){
      ctx.fillStyle = '#ff4d8d';
      ctx.beginPath(); ctx.arc(-3.5, 15, 4, 0, 7); ctx.arc(3.5, 15, 4, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-7.5, 16); ctx.lineTo(0, 24); ctx.lineTo(7.5, 16); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  function drawShop(ctx, state, w, h){
    w = w || 800; h = h || 320;
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
    sky.addColorStop(0, '#bde0fe'); sky.addColorStop(1, '#fff0c9');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // back wall
    ctx.fillStyle = '#ffe5d9'; ctx.fillRect(0, h * 0.18, w, h * 0.62);
    ctx.fillStyle = '#f7d6c8'; ctx.fillRect(0, h * 0.18, w, 8);
    // window
    const wx = w * 0.62, wy = h * 0.26, ww = w * 0.28, wh = h * 0.32;
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(wx - 6, wy - 6, ww + 12, wh + 12);
    const glass = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    glass.addColorStop(0, '#c9f0ff'); glass.addColorStop(1, '#90e0ef');
    ctx.fillStyle = glass; ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = '#fff8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
    ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
    // shelf with display blooms
    ctx.fillStyle = '#c0894f'; ctx.fillRect(w * 0.06, h * 0.42, w * 0.22, 8);
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(w * 0.06, h * 0.5, w * 0.22, 6);
    drawFlowerBloom(ctx, 'sunbeam', w * 0.1, h * 0.36, 0.7);
    drawFlowerBloom(ctx, 'berry', w * 0.17, h * 0.36, 0.7);
    drawFlowerBloom(ctx, 'starlight', w * 0.24, h * 0.36, 0.7);
    const unlocked = (state && state.unlocked) || [];
    if (unlocked.indexOf('awning') >= 0){
      ctx.save(); ctx.translate(w * 0.08, 0); drawDecorItem(ctx, 'awning', w * 0.5, Math.max(60, h * 0.22)); ctx.restore();
    }
    if (unlocked.indexOf('lights') >= 0){
      ctx.save(); ctx.translate(0, h * 0.16); drawDecorItem(ctx, 'lights', w, 50); ctx.restore();
    }
    if (unlocked.indexOf('ferns') >= 0){
      ctx.save(); ctx.translate(w * 0.48, h * 0.2); drawDecorItem(ctx, 'ferns', 80, 80); ctx.restore();
    }
    if (unlocked.indexOf('windmill') >= 0){
      ctx.save(); ctx.translate(w * 0.86, h * 0.22); drawDecorItem(ctx, 'windmill', 70, 90); ctx.restore();
    }
    if (unlocked.indexOf('fountain') >= 0){
      ctx.save(); ctx.translate(w * 0.02, h * 0.48); drawDecorItem(ctx, 'fountain', 90, 80); ctx.restore();
    }
    // counter
    ctx.fillStyle = '#d4a373'; ctx.fillRect(0, h * 0.72, w, h * 0.28);
    ctx.fillStyle = '#b08968'; ctx.fillRect(0, h * 0.72, w, 14);
    ctx.fillStyle = '#e6ccb2'; ctx.fillRect(0, h * 0.72, w, 4);
    if (state && state.customer){
      drawCustomer(ctx, state.customer, w * 0.32, h * 0.58, 1.85);
      drawBubble(ctx, w * 0.32, h * 0.34, orderLabel(state.customer.order));
    }
    if (state && state.draft && (state.draft.flowers.length || state.draft.wrap || state.draft.charm)){
      drawBouquet(ctx, state.draft, w * 0.7, h * 0.62, 1.35);
    }
  }
  function drawTrayIcon(ctx, kind, id, w, h){
    w = w || 72; h = h || 56;
    ctx.fillStyle = '#fffef8'; ctx.fillRect(0, 0, w, h);
    if (kind === 'flower' || kind === 'seed'){
      if (kind === 'seed'){
        ctx.fillStyle = '#d4a373'; ctx.beginPath(); ctx.ellipse(w / 2, h * 0.7, 18, 8, 0, 0, 7); ctx.fill();
        drawFlowerBloom(ctx, id, w / 2, h * 0.42, 0.85);
      } else drawFlowerBloom(ctx, id, w / 2, h * 0.55, 0.9);
    } else if (kind === 'wrap'){
      ctx.fillStyle = (byId(WRAPS, id) || {}).color || '#ffc2d1';
      ctx.beginPath(); ctx.moveTo(w * 0.2, h * 0.3); ctx.lineTo(w * 0.8, h * 0.3); ctx.lineTo(w * 0.65, h * 0.8); ctx.lineTo(w * 0.35, h * 0.8); ctx.closePath(); ctx.fill();
    } else if (kind === 'charm'){
      if (id === 'ribbon'){
        ctx.fillStyle = '#ff4d6d';
        ctx.beginPath(); ctx.arc(w * 0.35, h * 0.5, 10, 0, 7); ctx.arc(w * 0.65, h * 0.5, 10, 0, 7); ctx.fill();
        ctx.fillRect(w * 0.45, h * 0.45, 8, 18);
      } else if (id === 'heart'){
        ctx.fillStyle = '#ff4d8d';
        ctx.beginPath(); ctx.arc(w * 0.42, h * 0.42, 9, 0, 7); ctx.arc(w * 0.58, h * 0.42, 9, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.moveTo(w * 0.32, h * 0.47); ctx.lineTo(w * 0.5, h * 0.8); ctx.lineTo(w * 0.68, h * 0.47); ctx.closePath(); ctx.fill();
      } else {
        ctx.fillStyle = '#c77dff';
        ctx.beginPath(); ctx.ellipse(w * 0.32, h * 0.45, 12, 8, -0.4, 0, 7); ctx.ellipse(w * 0.68, h * 0.45, 12, 8, 0.4, 0, 7); ctx.fill();
        ctx.fillStyle = '#333'; ctx.fillRect(w * 0.48, h * 0.35, 4, 16);
      }
    } else if (kind === 'decor') drawDecorItem(ctx, id, w, h);
  }

  const FS = {
    STORAGE_KEY, BED_COUNT, STAGES, STARS_PER_BOUQUET,
    FLOWERS, WRAPS, CHARMS, CUSTOMERS, DECOR,
    byId, flowerName, orderLabel, emptyState, emptyStore, emptyBasket, emptyBeds, emptyDraft,
    parseStore, serializeStore, snapshotSave, applySave, statsFromStore, basketTotal,
    normalizeOrder, nextCustomer, setTool, setSeed, selectBed, bedAt,
    plant, water, harvest, actOnBed, pickFlower, pickWrap, pickCharm, clearDraft,
    draftReady, draftMatches, serve, isUnlocked, canUnlock, unlockDecor, toggleMute,
    drawShop, drawStage, drawFlowerBloom, drawCustomer, drawBouquet, drawDecorItem, drawTrayIcon, drawBubble
  };
  if (typeof module === 'object' && module.exports) module.exports = FS;
  root.FS = FS;
})(typeof globalThis !== 'undefined' ? globalThis : this);
