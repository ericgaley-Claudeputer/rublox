/* Cozy Bakery & Boba Shop — original cafe logic (also inlined in index.html). */
(function (root) {
  const STORAGE_KEY = 'bobaBakeryV1';
  const RUSH_SECONDS = 60;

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

  const TEAS = [
    { id: 'milk-tea', name: 'Milk Tea', color: '#c0894f' },
    { id: 'matcha', name: 'Matcha', color: '#8ac926' },
    { id: 'strawberry-milk', name: 'Strawberry Milk', color: '#ff8fab' },
    { id: 'taro', name: 'Taro', color: '#c77dff' },
    { id: 'mango', name: 'Mango', color: '#ffd60a' },
    { id: 'cocoa', name: 'Snowy Cocoa', color: '#8a5a3b' }
  ];
  const TOPPINGS = [
    { id: 'pearls', name: 'Tapioca Pearls', color: '#3d2a1f' },
    { id: 'jelly', name: 'Rainbow Jelly', color: '#ff6b6b' },
    { id: 'popping', name: 'Popping Boba', color: '#4d96ff' },
    { id: 'cream', name: 'Whipped Cream', color: '#fff6e5' },
    { id: 'marshmallow', name: 'Mini Marshmallows', color: '#ffffff' }
  ];
  const TREATS = [
    { id: 'cupcake', name: 'Cupcake' },
    { id: 'croissant', name: 'Croissant' },
    { id: 'donut', name: 'Donut' },
    { id: 'cookie', name: 'Cookie' }
  ];
  const FROSTINGS = [
    { id: 'vanilla', name: 'Vanilla', color: '#fff3c4' },
    { id: 'chocolate', name: 'Chocolate', color: '#6b3f2a' },
    { id: 'strawberry', name: 'Strawberry', color: '#ff8fab' },
    { id: 'matcha', name: 'Matcha', color: '#8ac926' }
  ];
  const TOPPERS = [
    { id: 'sprinkles', name: 'Sprinkles' },
    { id: 'cherry', name: 'Cherry' }
  ];
  const DECOR = [
    { id: 'lights', name: 'Fairy Lights', cost: 2, blurb: 'Twinkly cafe lights!' },
    { id: 'planter', name: 'Cat Planter', cost: 4, blurb: 'A sleepy cat in a pot.' },
    { id: 'neon', name: 'Neon Boba Sign', cost: 6, blurb: 'A glowing boba neon sign.' },
    { id: 'stand', name: 'Pastry Stand', cost: 5, blurb: 'A tray of extra treats.' },
    { id: 'music', name: 'Music Box', cost: 8, blurb: 'Soft cozy cafe tunes.' }
  ];

  const CATALOGS = { tea: TEAS, topping: TOPPINGS, treat: TREATS, frosting: FROSTINGS, topper: TOPPERS, decor: DECOR, customer: CUSTOMERS };

  function byId(list, id){ return (list || []).find(x => x.id === id) || null; }
  function clone(o){ return JSON.parse(JSON.stringify(o)); }

  function emptyDraft(){
    return { kind: null, tea: null, topping: null, treat: null, frosting: null, topper: null };
  }

  function emptyRush(){
    return { active: false, timeLeft: RUSH_SECONDS, score: 0, duration: RUSH_SECONDS };
  }

  function emptyState(){
    return {
      mode: 'cozy',
      muted: false,
      stars: 0,
      starsEarned: 0,
      ordersServed: 0,
      highScore: 0,
      unlocked: [],
      customer: null,
      draft: emptyDraft(),
      shaken: false,
      lastResult: null,
      rush: emptyRush(),
      seed: 1,
      message: 'Open your cafe!',
      seq: 0
    };
  }

  function emptyStore(){
    return { v: 1, stars: 0, starsEarned: 0, ordersServed: 0, highScore: 0, unlocked: [], muted: false };
  }

  function snapshotSave(state){
    const s = state || emptyState();
    return {
      v: 1,
      stars: Math.max(0, +s.stars || 0),
      starsEarned: Math.max(0, +s.starsEarned || 0),
      ordersServed: Math.max(0, +s.ordersServed || 0),
      highScore: Math.max(0, +s.highScore || 0),
      unlocked: uniqueDecor(s.unlocked),
      muted: !!s.muted
    };
  }

  function uniqueDecor(list){
    const out = [];
    (Array.isArray(list) ? list : []).forEach(id => {
      if (byId(DECOR, id) && out.indexOf(id) < 0) out.push(id);
    });
    return out;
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
      ordersServed: Math.max(0, +data.ordersServed || 0),
      highScore: Math.max(0, +data.highScore || 0),
      unlocked: uniqueDecor(data.unlocked),
      muted: !!data.muted
    };
  }

  function serializeStore(store){
    return JSON.stringify(parseStore(store));
  }

  function applySave(state, raw){
    const next = clone(state || emptyState());
    const st = parseStore(raw);
    next.stars = st.stars;
    next.starsEarned = st.starsEarned;
    next.ordersServed = st.ordersServed;
    next.highScore = st.highScore;
    next.unlocked = st.unlocked.slice();
    next.muted = st.muted;
    return next;
  }

  function statsFromStore(raw){
    const st = parseStore(raw);
    return { orders: st.ordersServed, stars: st.starsEarned, highScore: st.highScore };
  }

  function rng(state){
    let x = (state.seed = (Math.imul((state.seed || 1), 1664525) + 1013904223) | 0);
    return ((x >>> 0) % 10000) / 10000;
  }

  function pickFrom(list, state){
    return list[Math.floor(rng(state) * list.length) % list.length];
  }

  function randomOrder(state, kind){
    const k = kind || (rng(state) < 0.5 ? 'boba' : 'pastry');
    if (k === 'boba'){
      return { kind: 'boba', tea: pickFrom(TEAS, state).id, topping: pickFrom(TOPPINGS, state).id };
    }
    return { kind: 'pastry', treat: pickFrom(TREATS, state).id, frosting: pickFrom(FROSTINGS, state).id, topper: pickFrom(TOPPERS, state).id };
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
    const order = opts.order ? normalizeOrder(opts.order) : randomOrder(next, opts.kind);
    if (!order) return next;
    next.customer = { id: cust.id, name: cust.name, order };
    next.draft = emptyDraft();
    next.draft.kind = order.kind;
    next.shaken = false;
    next.lastResult = null;
    next.seq = (next.seq || 0) + 1;
    next.message = cust.name + ': ' + orderLabel(order);
    return next;
  }

  function normalizeOrder(order){
    if (!order || typeof order !== 'object') return null;
    if (order.kind === 'boba' && byId(TEAS, order.tea) && byId(TOPPINGS, order.topping)){
      return { kind: 'boba', tea: order.tea, topping: order.topping };
    }
    if (order.kind === 'pastry' && byId(TREATS, order.treat) && byId(FROSTINGS, order.frosting) && byId(TOPPERS, order.topper)){
      return { kind: 'pastry', treat: order.treat, frosting: order.frosting, topper: order.topper };
    }
    return null;
  }

  function orderLabel(order){
    if (!order) return '…';
    if (order.kind === 'boba'){
      const tea = byId(TEAS, order.tea);
      const top = byId(TOPPINGS, order.topping);
      return (tea ? tea.name : 'Tea') + ' with ' + (top ? top.name : 'toppings') + ', please!';
    }
    const treat = byId(TREATS, order.treat);
    const frost = byId(FROSTINGS, order.frosting);
    const top = byId(TOPPERS, order.topper);
    return 'A ' + (frost ? frost.name + ' ' : '') + (treat ? treat.name : 'treat') + ' with ' + (top ? top.name.toLowerCase() : 'a topper') + '!';
  }

  function setMode(state, mode){
    const next = clone(state || emptyState());
    if (mode === 'rush'){
      next.mode = 'rush';
      next.rush = { active: true, timeLeft: RUSH_SECONDS, score: 0, duration: RUSH_SECONDS };
      next.message = 'Rush Mode! Serve as many pals as you can!';
      return nextCustomer(next);
    }
    next.mode = 'cozy';
    if (next.rush && next.rush.active){
      if (next.rush.score > next.highScore) next.highScore = next.rush.score;
    }
    next.rush = emptyRush();
    next.message = 'Cozy Mode — no timer, just vibes.';
    if (!next.customer) return nextCustomer(next);
    return next;
  }

  function tick(state, dt){
    const next = clone(state || emptyState());
    if (!next.rush || !next.rush.active) return next;
    const step = Number(dt);
    if (!Number.isFinite(step) || step <= 0) return next;
    next.rush.timeLeft = Math.max(0, next.rush.timeLeft - step);
    if (next.rush.timeLeft <= 0){
      next.rush.active = false;
      next.rush.timeLeft = 0;
      if (next.rush.score > next.highScore) next.highScore = next.rush.score;
      next.message = 'Time! You served ' + next.rush.score + ' order' + (next.rush.score === 1 ? '' : 's') + '!';
    }
    return next;
  }

  function pick(state, slot, id){
    const next = clone(state || emptyState());
    const list = CATALOGS[slot];
    if (!list || !byId(list, id)) return next;
    if (slot === 'tea' || slot === 'topping'){
      next.draft.kind = 'boba';
      next.draft[slot] = id;
      if (slot === 'tea' || slot === 'topping') next.shaken = false;
      next.lastResult = null;
      return next;
    }
    if (slot === 'treat' || slot === 'frosting' || slot === 'topper'){
      next.draft.kind = 'pastry';
      next.draft[slot] = id;
      next.lastResult = null;
      return next;
    }
    return next;
  }

  function clearDraft(state){
    const next = clone(state || emptyState());
    const kind = next.customer && next.customer.order ? next.customer.order.kind : null;
    next.draft = emptyDraft();
    next.draft.kind = kind;
    next.shaken = false;
    next.lastResult = null;
    next.message = next.customer ? next.customer.name + ': ' + orderLabel(next.customer.order) : 'Pick a treat or a drink!';
    return next;
  }

  function canShake(state){
    const d = state && state.draft;
    return !!(d && d.tea && d.topping && !state.shaken);
  }

  function shake(state){
    const next = clone(state || emptyState());
    if (!next.draft.tea || !next.draft.topping){
      next.message = 'Pick a tea and a topping first!';
      return next;
    }
    next.draft.kind = 'boba';
    next.shaken = true;
    next.message = 'Shake, shake! Ready to serve.';
    return next;
  }

  function draftReady(state){
    const d = state && state.draft;
    if (!d) return false;
    if (d.kind === 'boba' || d.tea || d.topping) return !!(d.tea && d.topping && state.shaken);
    if (d.kind === 'pastry' || d.treat || d.frosting || d.topper) return !!(d.treat && d.frosting && d.topper);
    return false;
  }

  function draftMatches(state){
    const order = state && state.customer && state.customer.order;
    const d = state && state.draft;
    if (!order || !d) return false;
    if (order.kind === 'boba'){
      return d.tea === order.tea && d.topping === order.topping && !!state.shaken;
    }
    if (order.kind === 'pastry'){
      return d.treat === order.treat && d.frosting === order.frosting && d.topper === order.topper;
    }
    return false;
  }

  function serve(state){
    const next = clone(state || emptyState());
    if (next.rush && next.rush.active === false && next.mode === 'rush' && next.rush.timeLeft <= 0){
      next.message = 'Rush is over — switch to Cozy or start a new Rush!';
      return next;
    }
    if (!next.customer || !next.customer.order){
      next.message = 'No one is at the counter yet!';
      return next;
    }
    const order = next.customer.order;
    if (order.kind === 'boba' && !next.shaken){
      next.message = 'Shake the drink first!';
      return next;
    }
    if (order.kind === 'boba' && (!next.draft.tea || !next.draft.topping)){
      next.message = 'This order needs a tea and a topping!';
      return next;
    }
    if (order.kind === 'pastry' && (!next.draft.treat || !next.draft.frosting || !next.draft.topper)){
      next.message = 'Still decorating!';
      return next;
    }
    if (!draftMatches(next)){
      next.lastResult = 'miss';
      next.message = 'Almost! That is not what ' + next.customer.name + ' asked for.';
      return next;
    }
    next.lastResult = 'ok';
    next.ordersServed += 1;
    next.stars += 1;
    next.starsEarned += 1;
    if (next.rush && next.rush.active) next.rush.score += 1;
    const who = next.customer.name;
    const msg = 'Yay! ' + who + ' loved it! +1 star';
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
    if (isUnlocked(next, id)){ next.message = d.name + ' is already in your cafe!'; return next; }
    if (next.stars < d.cost){
      next.message = 'Need ' + d.cost + ' stars for ' + d.name + '.';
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

  function teaColor(id){ const t = byId(TEAS, id); return t ? t.color : '#c0894f'; }
  function frostColor(id){ const t = byId(FROSTINGS, id); return t ? t.color : '#fff3c4'; }

  function drawBubble(ctx, x, y, text){
    ctx.save();
    ctx.font = '700 11px system-ui, sans-serif';
    const lines = String(text || '').split(' ');
    const packed = [];
    let line = '';
    lines.forEach(w => {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > 130 && line){ packed.push(line); line = w; }
      else line = t;
    });
    if (line) packed.push(line);
    const w = 150, h = 16 + packed.length * 14;
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#5d3a4a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const r = 10, bx = x - w / 2, by = y - h;
    ctx.moveTo(bx + r, by);
    ctx.arcTo(bx + w, by, bx + w, by + h, r);
    ctx.arcTo(bx + w, by + h, bx, by + h, r);
    ctx.arcTo(bx, by + h, bx, by, r);
    ctx.arcTo(bx, by, bx + w, by, r);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 8, y - 2); ctx.lineTo(x, y + 8); ctx.lineTo(x + 8, y - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3d2a1f';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    packed.forEach((ln, i) => ctx.fillText(ln, x, by + 12 + i * 14));
    ctx.restore();
  }

  function drawCustomer(ctx, cust, x, y, scale){
    scale = scale || 1;
    const c = byId(CUSTOMERS, cust && cust.id) || CUSTOMERS[0];
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = c.color;
    if (c.kind === 'chick' || c.kind === 'bird'){
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill();
      ctx.fillStyle = '#ff9f1c';
      ctx.beginPath(); ctx.moveTo(20, 2); ctx.lineTo(30, 6); ctx.lineTo(20, 10); ctx.closePath(); ctx.fill();
    } else if (c.kind === 'fox' || c.kind === 'cat' || c.kind === 'bunny' || c.kind === 'hamster' || c.kind === 'bear' || c.kind === 'otter'){
      ctx.beginPath(); ctx.arc(0, 4, 22, 0, 7); ctx.fill();
      if (c.kind === 'bunny'){
        ctx.beginPath(); ctx.ellipse(-10, -24, 6, 16, -0.2, 0, 7); ctx.ellipse(10, -24, 6, 16, 0.2, 0, 7); ctx.fill();
        ctx.fillStyle = '#ffc2d1';
        ctx.beginPath(); ctx.ellipse(-10, -24, 3, 10, -0.2, 0, 7); ctx.ellipse(10, -24, 3, 10, 0.2, 0, 7); ctx.fill();
        ctx.fillStyle = c.color;
      } else if (c.kind === 'fox' || c.kind === 'cat' || c.kind === 'hamster' || c.kind === 'bear'){
        ctx.beginPath(); ctx.moveTo(-18, -6); ctx.lineTo(-12, -22); ctx.lineTo(-4, -8); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(18, -6); ctx.lineTo(12, -22); ctx.lineTo(4, -8); ctx.closePath(); ctx.fill();
      }
    }
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(-7, 0, 2.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(7, 0, 2.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff8fab';
    ctx.beginPath(); ctx.ellipse(-12, 8, 3, 2, 0, 0, 7); ctx.ellipse(12, 8, 3, 2, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  function drawBobaCup(ctx, x, y, tea, topping, s){
    s = s || 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath(); ctx.moveTo(-16, -28); ctx.lineTo(16, -28); ctx.lineTo(13, 22); ctx.lineTo(-13, 22); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5d3a4a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = teaColor(tea);
    ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(14, -8); ctx.lineTo(12, 20); ctx.lineTo(-12, 20); ctx.closePath(); ctx.fill();
    if (topping === 'pearls' || topping === 'popping'){
      ctx.fillStyle = topping === 'popping' ? '#4d96ff' : '#3d2a1f';
      [[-6, 12], [2, 16], [7, 10], [-2, 18]].forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], 3, 0, 7); ctx.fill(); });
    } else if (topping === 'jelly'){
      ['#ff6b6b', '#ffd60a', '#6bcb77', '#4d96ff'].forEach((c, i) => {
        ctx.fillStyle = c; ctx.fillRect(-8 + i * 5, 10, 4, 8);
      });
    } else if (topping === 'cream'){
      ctx.fillStyle = '#fff6e5';
      ctx.beginPath(); ctx.arc(-8, -18, 8, 0, 7); ctx.arc(0, -22, 9, 0, 7); ctx.arc(8, -18, 8, 0, 7); ctx.fill();
    } else if (topping === 'marshmallow'){
      // GB-37: puffy mini marshmallows floating on top
      [[-8, -10, '#ffffff'], [-1, -12, '#ffd6e8'], [6, -10, '#ffffff'], [2, -6, '#d8f3ff']].forEach(p => {
        ctx.fillStyle = p[2]; ctx.strokeStyle = '#e8c9d6'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(p[0], p[1], 4, 3.2, 0, 0, 7); ctx.fill(); ctx.stroke();
      });
    }
    ctx.fillStyle = '#fff'; ctx.fillRect(6, -36, 3, 28);
    ctx.restore();
  }

  function drawPastry(ctx, x, y, treat, frosting, topper, s){
    s = s || 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const f = frostColor(frosting);
    if (treat === 'cupcake'){
      ctx.fillStyle = '#c0894f';
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.lineTo(10, 18); ctx.lineTo(-10, 18); ctx.closePath(); ctx.fill();
      ctx.fillStyle = f;
      ctx.beginPath(); ctx.arc(-8, -4, 8, 0, 7); ctx.arc(0, -10, 10, 0, 7); ctx.arc(8, -4, 8, 0, 7); ctx.fill();
    } else if (treat === 'croissant'){
      ctx.fillStyle = '#e8a54b';
      ctx.beginPath(); ctx.ellipse(0, 4, 20, 10, -0.4, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c0894f'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 4, 14, 6, -0.4, 0, 7); ctx.stroke();
      ctx.fillStyle = f; ctx.globalAlpha = 0.5;
      ctx.beginPath(); ctx.ellipse(0, 2, 16, 6, -0.4, 0, 7); ctx.fill();
      ctx.globalAlpha = 1;
    } else if (treat === 'donut'){
      ctx.fillStyle = '#e8a54b';
      ctx.beginPath(); ctx.arc(0, 2, 16, 0, 7); ctx.fill();
      ctx.fillStyle = f;
      ctx.beginPath(); ctx.arc(0, 2, 16, 0, 7); ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(0, 2, 6, 0, 7); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = '#c0894f'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 2, 6, 0, 7); ctx.stroke();
    } else {
      ctx.fillStyle = '#e8a54b';
      ctx.beginPath(); ctx.arc(0, 4, 16, 0, 7); ctx.fill();
      ctx.fillStyle = f;
      ctx.beginPath(); ctx.arc(0, 2, 14, 0, Math.PI, true); ctx.fill();
    }
    if (topper === 'cherry'){
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath(); ctx.arc(2, -16, 5, 0, 7); ctx.fill();
      ctx.strokeStyle = '#2ec27e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(2, -20); ctx.lineTo(8, -26); ctx.stroke();
    } else if (topper === 'sprinkles'){
      ['#ff6b6b', '#4d96ff', '#ffd60a', '#c77dff'].forEach((c, i) => {
        ctx.strokeStyle = c; ctx.lineWidth = 2;
        ctx.beginPath();
        const a = i * 0.9;
        ctx.moveTo(Math.cos(a) * 6, -8 + Math.sin(a) * 4);
        ctx.lineTo(Math.cos(a) * 10, -14 + Math.sin(a) * 6);
        ctx.stroke();
      });
    }
    ctx.restore();
  }

  function drawDecorItem(ctx, id, w, h){
    ctx.save();
    if (id === 'lights'){
      ctx.strokeStyle = '#5d3a4a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(8, 10); ctx.quadraticCurveTo(w / 2, 28, w - 8, 10); ctx.stroke();
      ['#ff6b6b', '#ffd60a', '#6bcb77', '#4d96ff', '#c77dff'].forEach((c, i) => {
        const t = (i + 0.5) / 5, x = 8 + t * (w - 16), y = 10 + Math.sin(t * Math.PI) * 14;
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill();
      });
    } else if (id === 'planter'){
      ctx.fillStyle = '#c0894f'; ctx.fillRect(w * 0.3, h * 0.55, w * 0.4, h * 0.32);
      ctx.fillStyle = '#2ec27e';
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.48, 16, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffc2a8';
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.42, 10, 0, 7); ctx.fill();
      ctx.fillStyle = '#333';
      ctx.beginPath(); ctx.arc(w * 0.46, h * 0.4, 1.5, 0, 7); ctx.arc(w * 0.54, h * 0.4, 1.5, 0, 7); ctx.fill();
    } else if (id === 'neon'){
      ctx.strokeStyle = '#c77dff'; ctx.lineWidth = 3;
      ctx.strokeRect(10, 12, w - 20, h - 24);
      ctx.fillStyle = '#bde0fe';
      ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('BOBA', w / 2, h / 2);
    } else if (id === 'stand'){
      ctx.fillStyle = '#d4a373'; ctx.fillRect(w * 0.2, h * 0.7, w * 0.6, 8);
      ctx.fillRect(w * 0.46, h * 0.7, 8, h * 0.22);
      drawPastry(ctx, w * 0.35, h * 0.55, 'cupcake', 'strawberry', 'cherry', 0.7);
      drawPastry(ctx, w * 0.62, h * 0.55, 'donut', 'chocolate', 'sprinkles', 0.7);
    } else if (id === 'music'){
      ctx.fillStyle = '#c77dff'; ctx.fillRect(w * 0.3, h * 0.4, w * 0.4, h * 0.35);
      ctx.fillStyle = '#ffd60a';
      ctx.font = '18px serif'; ctx.fillText('♪', w * 0.62, h * 0.35);
      ctx.fillText('♫', w * 0.2, h * 0.3);
    }
    ctx.restore();
  }

  function drawCafe(ctx, state, w, h){
    w = w || 800; h = h || 420;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#ffd6e8'); sky.addColorStop(0.45, '#fff0c9'); sky.addColorStop(1, '#c9f0ff');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // wall
    ctx.fillStyle = '#ffe5d9';
    ctx.fillRect(0, 0, w, h * 0.62);
    ctx.fillStyle = '#f7d6c8';
    ctx.fillRect(0, h * 0.62, w, 16);
    // window
    ctx.fillStyle = '#bde0fe';
    ctx.fillRect(w * 0.08, h * 0.1, w * 0.22, h * 0.28);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
    ctx.strokeRect(w * 0.08, h * 0.1, w * 0.22, h * 0.28);
    ctx.beginPath(); ctx.moveTo(w * 0.19, h * 0.1); ctx.lineTo(w * 0.19, h * 0.38);
    ctx.moveTo(w * 0.08, h * 0.24); ctx.lineTo(w * 0.3, h * 0.24); ctx.stroke();
    const unlocked = (state && state.unlocked) || [];
    if (unlocked.indexOf('lights') >= 0) drawDecorItem(ctx, 'lights', w, 48);
    if (unlocked.indexOf('neon') >= 0){
      ctx.save(); ctx.translate(w * 0.62, h * 0.08); drawDecorItem(ctx, 'neon', 90, 48); ctx.restore();
    }
    if (unlocked.indexOf('planter') >= 0){
      ctx.save(); ctx.translate(w * 0.34, h * 0.28); drawDecorItem(ctx, 'planter', 70, 70); ctx.restore();
    }
    if (unlocked.indexOf('stand') >= 0){
      ctx.save(); ctx.translate(w * 0.72, h * 0.28); drawDecorItem(ctx, 'stand', 90, 80); ctx.restore();
    }
    if (unlocked.indexOf('music') >= 0){
      ctx.save(); ctx.translate(w * 0.48, h * 0.32); drawDecorItem(ctx, 'music', 70, 70); ctx.restore();
    }
    // counter
    ctx.fillStyle = '#d4a373';
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
    ctx.fillStyle = '#b08968';
    ctx.fillRect(0, h * 0.72, w, 14);
    // menu board
    ctx.fillStyle = '#3d2a1f';
    ctx.fillRect(w * 0.4, h * 0.1, w * 0.18, h * 0.22);
    ctx.fillStyle = '#ffd60a';
    ctx.font = 'bold 12px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('MENU', w * 0.49, h * 0.18);
    ctx.fillStyle = '#fff';
    ctx.font = '10px system-ui';
    ctx.fillText('Boba  •  Bakes', w * 0.49, h * 0.26);
    if (state && state.customer){
      drawCustomer(ctx, state.customer, w * 0.28, h * 0.58, 1.35);
      drawBubble(ctx, w * 0.28, h * 0.40, orderLabel(state.customer.order));
    }
    // drink / pastry on the counter
    if (state && state.draft){
      if (state.draft.tea || state.draft.topping){
        drawBobaCup(ctx, w * 0.62, h * 0.68, state.draft.tea, state.draft.topping, 1.1);
      } else if (state.draft.treat || state.draft.frosting){
        drawPastry(ctx, w * 0.62, h * 0.66, state.draft.treat, state.draft.frosting, state.draft.topper, 1.15);
      }
    }
  }

  function drawTrayIcon(ctx, kind, id, w, h){
    w = w || 72; h = h || 56;
    ctx.fillStyle = '#fffef8'; ctx.fillRect(0, 0, w, h);
    if (kind === 'tea') drawBobaCup(ctx, w / 2, h / 2 + 4, id, null, 0.85);
    else if (kind === 'topping') drawBobaCup(ctx, w / 2, h / 2 + 4, 'milk-tea', id, 0.85);
    else if (kind === 'treat') drawPastry(ctx, w / 2, h / 2 + 4, id, 'vanilla', null, 0.85);
    else if (kind === 'frosting') drawPastry(ctx, w / 2, h / 2 + 4, 'cupcake', id, null, 0.85);
    else if (kind === 'topper') drawPastry(ctx, w / 2, h / 2 + 4, 'cupcake', 'vanilla', id, 0.85);
    else if (kind === 'decor') drawDecorItem(ctx, id, w, h);
    else if (kind === 'customer') drawCustomer(ctx, { id }, w / 2, h / 2 + 6, 0.9);
  }

  const BB = {
    STORAGE_KEY, RUSH_SECONDS,
    CUSTOMERS, TEAS, TOPPINGS, TREATS, FROSTINGS, TOPPERS, DECOR, CATALOGS,
    byId, emptyState, emptyDraft, emptyStore, emptyRush,
    parseStore, serializeStore, snapshotSave, applySave, statsFromStore,
    randomOrder, normalizeOrder, orderLabel, nextCustomer,
    setMode, tick, pick, clearDraft, canShake, shake, draftReady, draftMatches, serve,
    isUnlocked, canUnlock, unlockDecor, toggleMute,
    drawCafe, drawCustomer, drawBobaCup, drawPastry, drawDecorItem, drawTrayIcon, drawBubble
  };
  if (typeof module === 'object' && module.exports) module.exports = BB;
  root.BB = BB;
})(typeof globalThis !== 'undefined' ? globalThis : this);
