/* Blockshot Arena — original kid-friendly first-person blocky-gun arena (rules, saves, unlocks). No blood: a tag is a poof. */
(function (root) {
  const BL_KEY = 'rubloxBlasterV1';
  const BL_VER = 1;
  const BL_MAX_LEVEL = 20;
  const BL_TARGET = 15;          // first to 15 tags wins
  const BL_TIME = 180;           // or the most tags after 3 minutes
  const BL_HP = 100;
  const BL_RESPAWN = 2.4;        // seconds poofed out
  const BL_SHIELD = 1.6;         // bubble shield after you pop back in
  const BL_REGEN_WAIT = 4, BL_REGEN = 25;
  const BL_COIN_MATCH_CAP = 25;  // coins one match can pay
  const BL_COIN_DAY_CAP = 120;   // coins all matches can pay in one day
  const BL_XP = {tag: 15, finish: 20, top3: 30, win: 60};

  // Arenas are 60 x 60 (half size S). Cover = [x, z, w, d, h, colorIndex]. Spawns sit at the edges, away from cover.
  const BL_MAPS = [
    {id:'toybox', name:'Toybox Town', emoji:'🧸', blurb:'Giant alphabet blocks, a toy train and two ramps.',
      sky:'#9fdcff', fog:'#cdeeff', floor:'#ffe9a8', floor2:'#ffd77a', wall:'#ff7aa8', cols:['#ff595e','#ffca3a','#8ac926','#1982c4','#6a4c93','#ff924c'], S:30,
      cover:[[0,0,6,6,3,3],[-12,-10,4,4,4,0],[12,10,4,4,4,1],[-12,12,8,2,2.4,2],[12,-12,8,2,2.4,4],[-22,0,2,8,3,5],[22,0,2,8,3,5],[0,-20,10,2,2.2,1],[0,20,10,2,2.2,0],[-6,8,2,2,5,4],[6,-8,2,2,5,2],[-20,-20,4,4,2,3],[20,20,4,4,2,3]],
      ramps:[[0,3,3,'z',6,'#ffca3a'],[0,-3,3,'-z',6,'#ffca3a']]},
    {id:'gumdrop', name:'Gumdrop Factory', emoji:'🍬', blurb:'Candy machines, conveyor crates and gumdrop towers.',
      sky:'#ffd1f0', fog:'#ffe6f6', floor:'#fff0f7', floor2:'#ffd6ea', wall:'#c77dff', cols:['#ff70a6','#ff9770','#ffd670','#70d6ff','#e9ff70','#b8f2e6'], S:30,
      cover:[[-8,0,4,14,3,0],[8,0,4,14,3,3],[0,-14,12,3,2.4,1],[0,14,12,3,2.4,2],[-20,-14,5,5,5,4],[20,14,5,5,5,4],[-20,14,3,3,3,5],[20,-14,3,3,3,5],[0,0,3,3,6,1],[-14,-24,6,2,2,3],[14,24,6,2,2,0]],
      ramps:[]},
    {id:'frosty', name:'Frostbite Fort Yard', emoji:'❄️', blurb:'Snow fort walls, igloos and a frozen pond.',
      sky:'#d8f1ff', fog:'#eef9ff', floor:'#f7fbff', floor2:'#e4f3ff', wall:'#9ed8ff', cols:['#ffffff','#cfe9ff','#a7d8ff','#e8f6ff','#bde0fe','#ffffff'], S:30,
      cover:[[-14,-14,10,1.6,1.8,0],[14,14,10,1.6,1.8,0],[-14,14,1.6,10,1.8,1],[14,-14,1.6,10,1.8,1],[0,0,5,5,2.6,2],[-22,0,4,4,3,3],[22,0,4,4,3,3],[0,-22,4,4,3,4],[0,22,4,4,3,4],[-6,-6,2,2,1.4,5],[6,6,2,2,1.4,5],[6,-6,2,2,1.4,5],[-6,6,2,2,1.4,5]],
      ramps:[]},
    {id:'starhop', name:'Starhop Station', emoji:'🚀', blurb:'A space station with glowing crates and a sky deck.',
      sky:'#2b2f72', fog:'#3a3f8f', floor:'#c9d3ff', floor2:'#aab8ff', wall:'#7b61ff', cols:['#7ae7ff','#ff6bd6','#ffe66d','#9bff8a','#b388ff','#ff9e5e'], S:30,
      cover:[[0,0,10,10,4,4],[-16,-16,4,8,3,0],[16,16,4,8,3,1],[-16,16,8,4,3,2],[16,-16,8,4,3,3],[-24,-6,2,6,4,5],[24,6,2,6,4,5],[-6,-24,6,2,2,0],[6,24,6,2,2,1]],
      ramps:[[0,5,4,'z',8,'#7ae7ff'],[0,-5,4,'-z',8,'#7ae7ff']]},
    {id:'jungle', name:'Jungle Jumble Temple', emoji:'🌴', blurb:'Mossy temple steps, stone blocks and leafy hideouts.',
      sky:'#bff3d0', fog:'#dcf9e6', floor:'#8fd18a', floor2:'#7bc275', wall:'#5e8c4a', cols:['#b5a27a','#9c8a62','#6cbf5b','#d9c89b','#4fa34a','#c2b07f'], S:30,
      cover:[[0,0,12,12,1.5,0],[0,0,8,8,3,3],[0,0,4,4,4.5,0],[-18,-8,4,4,3,1],[18,8,4,4,3,1],[-10,18,6,3,2.2,2],[10,-18,6,3,2.2,2],[-22,20,3,3,4,4],[22,-20,3,3,4,4],[-20,-22,5,2,2,5],[20,22,5,2,2,5]],
      ramps:[]},
    {id:'bubble', name:'Bubblebath Bay', emoji:'🛁', blurb:'Giant soap bars, rubber-duck rocks and a bath-tub wall.',
      sky:'#c6f2ff', fog:'#e3faff', floor:'#e8fbff', floor2:'#cdf3ff', wall:'#ffd166', cols:['#ffd166','#ff8fab','#90e0ef','#caffbf','#ffc6ff','#fdffb6'], S:30,
      cover:[[-10,-6,7,3,2,1],[10,6,7,3,2,1],[0,-16,3,7,2.6,2],[0,16,3,7,2.6,2],[-20,10,4,4,3.5,0],[20,-10,4,4,3.5,0],[-18,-20,6,2,2,3],[18,20,6,2,2,3],[0,0,4,4,1.2,4],[-24,-4,2,6,3,5],[24,4,2,6,3,5]],
      ramps:[]}
  ];
  const BL_SPAWNS = [[-26,-26],[26,26],[-26,26],[26,-26],[0,-27],[0,27],[-27,0],[27,0]];

  // Blocky, cartoon versions of real gun TYPES (generic names only, no brands or models).
  // kinds: semi, auto, burst, spread, lob, sniper, spin (wind-up), pierce. look = which blocky model to build.
  const BL_BLASTERS = [
    {id:'handgun', name:'Handgun', emoji:'🔫', unlock:1, kind:'semi', look:'pistol', dmg:24, rate:0.22, mag:12, reload:1.1, speed:160, spread:0.012, kick:0.025, color:'#4a4f5c', blurb:'Quick and steady. Tap, tap, tap!'},
    {id:'shotgun', name:'Shotgun', emoji:'💥', unlock:2, kind:'spread', look:'shotgun', dmg:12, pellets:8, rate:0.85, mag:6, reload:1.8, speed:120, spread:0.085, life:0.32, kick:0.09, color:'#6b4a2f', blurb:'Huge power up close. Pump and blast!'},
    {id:'smg', name:'SMG', emoji:'⚡', unlock:3, kind:'auto', look:'smg', dmg:10, rate:0.075, mag:30, reload:1.5, speed:150, spread:0.035, kick:0.012, color:'#3b3f4a', blurb:'Hold to spray. Super fast, a bit wild.'},
    {id:'revolver', name:'Revolver', emoji:'🤠', unlock:4, kind:'semi', look:'revolver', dmg:55, rate:0.6, mag:6, reload:2.0, speed:180, spread:0.006, kick:0.07, color:'#8a8f99', blurb:'Six big shots. Make each one count.'},
    {id:'burst', name:'Burst Rifle', emoji:'🎯', unlock:5, kind:'burst', look:'rifle', dmg:20, burst:3, burstGap:0.07, rate:0.45, mag:24, reload:1.7, speed:170, spread:0.014, kick:0.02, color:'#2f3a33', blurb:'Fires three quick shots every pull.'},
    {id:'rifle', name:'Assault Rifle', emoji:'🪖', unlock:6, kind:'auto', look:'rifle', dmg:15, rate:0.105, mag:30, reload:1.8, speed:175, spread:0.02, kick:0.018, color:'#353a40', blurb:'Strong all-rounder. Hold to fire.'},
    {id:'sniper', name:'Sniper Rifle', emoji:'🔭', unlock:7, kind:'sniper', look:'sniper', dmg:95, rate:1.3, mag:5, reload:2.2, speed:260, spread:0, kick:0.12, color:'#3d4a3a', blurb:'Zoom in from far away. One big hit.'},
    {id:'lmg', name:'LMG', emoji:'🧱', unlock:8, kind:'spin', look:'lmg', dmg:11, rate:0.08, spin:0.4, mag:60, reload:3.0, speed:160, spread:0.045, kick:0.014, color:'#40444c', blurb:'Huge box of ammo. Winds up, then keeps going.'},
    {id:'launcher', name:'Grenade Launcher', emoji:'🎆', unlock:9, kind:'lob', look:'launcher', dmg:70, splash:3.6, rate:1.0, mag:4, reload:2.2, speed:32, grav:22, kick:0.1, color:'#4b5a3a', blurb:'Lobs a confetti grenade that poofs everyone nearby.'},
    {id:'marksman', name:'Marksman Rifle', emoji:'🎖️', unlock:10, kind:'pierce', look:'dmr', dmg:45, pierce:1, rate:0.4, mag:10, reload:1.9, speed:220, spread:0.004, kick:0.05, color:'#5a4a3a', blurb:'Long and strong. Shots zip through two players.'}
  ];

  const BL_PATTERNS = {
    classic: {id:'classic', name:'Classic', emoji:'🎨'},
    candy:   {id:'candy', name:'Candy Stripe', emoji:'🍬'},
    camo:    {id:'camo', name:'Pastel Camo', emoji:'🌸'},
    galaxy:  {id:'galaxy', name:'Galaxy', emoji:'🌌'},
    rainbow: {id:'rainbow', name:'Rainbow Swirl', emoji:'🌈'},
    glitter: {id:'glitter', name:'Gold Glitter', emoji:'✨'}
  };
  // Every blaster: Classic (free), Candy Stripe (level), Pastel Camo (coins), Galaxy (coins), plus Rainbow or Glitter (high level).
  function blSkinsFor(id){
    const i = BL_BLASTERS.findIndex(b => b.id === id); if (i < 0) return [];
    const b = BL_BLASTERS[i];
    const list = [
      {id:'classic', free:true},
      {id:'candy', level:Math.min(BL_MAX_LEVEL, b.unlock + 2)},
      {id:'camo', price:60 + i * 5},
      {id:'galaxy', price:120 + i * 10},
      i % 2 === 0 ? {id:'rainbow', level:12} : {id:'glitter', level:15}
    ];
    return list.map(s => Object.assign({}, BL_PATTERNS[s.id], s, {key: id + ':' + s.id}));
  }

  const BL_DIFFS = {
    easy:   {id:'easy', name:'Easy', emoji:'🙂', bots:3, aim:0.16, react:0.9, rateMul:1.7, speed:0.72, hp:80, sight:30},
    normal: {id:'normal', name:'Normal', emoji:'😎', bots:4, aim:0.085, react:0.55, rateMul:1.25, speed:0.88, hp:100, sight:38},
    hard:   {id:'hard', name:'Hard', emoji:'🔥', bots:5, aim:0.045, react:0.3, rateMul:1.0, speed:1.0, hp:100, sight:46}
  };
  const BL_BOTS = [
    {name:'Sprocket', emoji:'🤖', av:{head:'#c0c8d8', shirt:'#3a86ff', pants:'#1d2340', hat:'cap', face:'grin', anim:'robot'}},
    {name:'Jellybean Jo', emoji:'🫘', av:{head:'#ffcf99', shirt:'#ff70a6', pants:'#6a4c93', hair:'bun', hairColor:'#7a3e1f', face:'wink', anim:'bouncy'}},
    {name:'Captain Crumble', emoji:'🍪', av:{head:'#8d5524', shirt:'#ff9f1c', pants:'#2d2d2d', hair:'short', hairColor:'#1d1d1d', hat:'party', face:'grin', anim:'ninja'}},
    {name:'Pixel Pip', emoji:'👾', av:{head:'#7bd389', shirt:'#8b5cf6', pants:'#2f6b3a', hair:'spiky', hairColor:'#ffd23f', face:'shades', anim:'robot'}},
    {name:'Mango Max', emoji:'🥭', av:{head:'#f1c27d', shirt:'#ffca3a', pants:'#1982c4', hair:'spiky', hairColor:'#ff595e', face:'tongue', anim:'bouncy'}},
    {name:'Bubbles McGee', emoji:'🫧', av:{head:'#ffe0bd', shirt:'#70d6ff', pants:'#3a86ff', hair:'bun', hairColor:'#ff70a6', face:'grin', anim:'ninja'}}
  ];

  const num = (v, lo, hi, d) => { v = +v; return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  function blBlaster(id){ return BL_BLASTERS.find(b => b.id === id) || null; }
  function blMap(id){ return BL_MAPS.find(m => m.id === id) || null; }
  function blDiff(id){ return BL_DIFFS[id] || BL_DIFFS.normal; }

  function blNeed(level){ return 100 + 50 * (Math.max(1, level) - 1); }
  function blLevelInfo(xp){
    xp = Math.max(0, Math.floor(+xp || 0));
    let level = 1, left = xp;
    while (level < BL_MAX_LEVEL && left >= blNeed(level)){ left -= blNeed(level); level++; }
    return {level, into: level >= BL_MAX_LEVEL ? 0 : left, need: level >= BL_MAX_LEVEL ? 0 : blNeed(level), max: level >= BL_MAX_LEVEL};
  }
  function blUnlockedBlasters(level){ return BL_BLASTERS.filter(b => b.unlock <= level).map(b => b.id); }
  function blUnlocksAt(level){
    const blasters = BL_BLASTERS.filter(b => b.unlock === level).map(b => b.id);
    const skins = [];
    BL_BLASTERS.forEach(b => blSkinsFor(b.id).forEach(s => { if (s.level === level && b.unlock <= level) skins.push(s.key); else if (s.level && s.level < level && b.unlock === level) skins.push(s.key); }));
    return {level, blasters, skins};
  }
  function blFresh(){
    return {v:BL_VER, xp:0, cur:'handgun', equip:{handgun:'classic'}, bought:[], map:'toybox', diff:'normal', day:'', coinsDay:0, matches:0, wins:0, tags:0, best:0, seenLevel:1};
  }
  function blLoad(raw){
    const s = blFresh();
    if (typeof raw === 'string'){ try { raw = JSON.parse(raw); } catch (e){ raw = null; } }
    if (!isObj(raw)) return s;
    s.xp = Math.floor(num(raw.xp, 0, 1e7, 0));
    const lv = blLevelInfo(s.xp).level;
    const keys = {}; BL_BLASTERS.forEach(b => blSkinsFor(b.id).forEach(k => keys[k.key] = k));
    s.bought = Array.isArray(raw.bought) ? raw.bought.filter((k, i, a) => typeof k === 'string' && keys[k] && keys[k].price && a.indexOf(k) === i).slice(0, 200) : [];
    if (isObj(raw.equip)) Object.keys(raw.equip).forEach(b => {
      if (!blBlaster(b)) return; const k = b + ':' + raw.equip[b];
      if (keys[k] && blSkinOwned(s, b, raw.equip[b], lv)) s.equip[b] = String(raw.equip[b]);
    });
    s.cur = typeof raw.cur === 'string' && blBlaster(raw.cur) && blBlaster(raw.cur).unlock <= lv ? raw.cur : 'handgun';
    s.map = typeof raw.map === 'string' && blMap(raw.map) ? raw.map : 'toybox';
    s.diff = typeof raw.diff === 'string' && BL_DIFFS[raw.diff] ? raw.diff : 'normal';
    s.day = typeof raw.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.day) ? raw.day : '';
    s.coinsDay = Math.floor(num(raw.coinsDay, 0, BL_COIN_DAY_CAP, 0));
    s.matches = Math.floor(num(raw.matches, 0, 1e6, 0)); s.wins = Math.floor(num(raw.wins, 0, 1e6, 0));
    s.tags = Math.floor(num(raw.tags, 0, 1e7, 0)); s.best = Math.floor(num(raw.best, 0, 999, 0));
    s.seenLevel = Math.floor(num(raw.seenLevel, 1, BL_MAX_LEVEL, 1));
    return s;
  }
  function blSkinOwned(s, blasterId, skinId, level){
    const b = blBlaster(blasterId); if (!b) return false;
    const sk = blSkinsFor(blasterId).find(k => k.id === skinId); if (!sk) return false;
    const lv = level == null ? blLevelInfo(s && s.xp).level : level;
    if (b.unlock > lv) return false;
    if (sk.free) return true;
    if (sk.level) return lv >= sk.level;
    return !!(s && Array.isArray(s.bought) && s.bought.indexOf(sk.key) >= 0);
  }
  // 'owned' | 'level' (needs a higher level) | 'buy' (costs coins) | 'locked' (blaster not unlocked yet)
  function blSkinState(s, blasterId, skinId){
    const b = blBlaster(blasterId), sk = blSkinsFor(blasterId).find(k => k.id === skinId);
    if (!b || !sk) return {state:'none'};
    const lv = blLevelInfo(s.xp).level;
    if (blSkinOwned(s, blasterId, skinId, lv)) return {state:'owned', skin:sk};
    if (b.unlock > lv) return {state:'locked', level:b.unlock, skin:sk};
    if (sk.level) return {state:'level', level:sk.level, skin:sk};
    return {state:'buy', price:sk.price, skin:sk};
  }
  function blBuySkin(s, coins, blasterId, skinId){
    const st = blSkinState(s, blasterId, skinId);
    if (st.state !== 'buy') return {ok:false, why:st.state, state:s, coins};
    const c = Math.max(0, Math.floor(+coins || 0));
    if (c < st.price) return {ok:false, why:'coins', need:st.price - c, state:s, coins:c};
    const n = blLoad(s); n.bought = n.bought.concat([st.skin.key]); n.equip[blasterId] = skinId;
    return {ok:true, state:n, coins:c - st.price, price:st.price};
  }
  function blEquip(s, blasterId, skinId){
    if (!blSkinOwned(s, blasterId, skinId)) return {ok:false, state:s};
    const n = blLoad(s); n.equip[blasterId] = skinId; return {ok:true, state:n};
  }
  function blSkinOf(s, blasterId){ const id = s && s.equip && s.equip[blasterId]; return id && blSkinOwned(s, blasterId, id) ? id : 'classic'; }
  function blDayStr(t){ const d = new Date(t == null ? Date.now() : t); const p = n => (n < 10 ? '0' : '') + n; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }

  // result: {tags, place (1 = winner), players, finished}. Pays capped coins, adds XP, reports level-ups and unlocks.
  function blMatchReward(s, result, now){
    const n = blLoad(s), r = result || {};
    const tags = Math.floor(num(r.tags, 0, 200, 0)), place = Math.floor(num(r.place, 1, 99, 99)), players = Math.floor(num(r.players, 1, 99, 1));
    const finished = r.finished !== false, won = finished && place === 1 && players > 1;
    let xp = tags * BL_XP.tag + (finished ? BL_XP.finish : 0) + (won ? BL_XP.win : (finished && place <= 3 && players > 3 ? BL_XP.top3 : 0));
    xp = Math.min(xp, 600);
    let coins = Math.min(BL_COIN_MATCH_CAP, tags * 2 + (finished ? 3 : 0) + (won ? 10 : 0));
    const day = blDayStr(now);
    if (n.day !== day){ n.day = day; n.coinsDay = 0; }
    coins = Math.max(0, Math.min(coins, BL_COIN_DAY_CAP - n.coinsDay));
    n.coinsDay += coins;
    const before = blLevelInfo(n.xp).level;
    n.xp = Math.min(1e7, n.xp + xp);
    const after = blLevelInfo(n.xp).level;
    n.matches += finished ? 1 : 0; n.wins += won ? 1 : 0; n.tags = Math.min(1e7, n.tags + tags); n.best = Math.max(n.best, tags);
    const unlocks = [];
    for (let L = before + 1; L <= after; L++) unlocks.push(blUnlocksAt(L));
    return {state:n, xp, coins, won, before, after, unlocks, capped: coins < Math.min(BL_COIN_MATCH_CAP, tags * 2 + (finished ? 3 : 0) + (won ? 10 : 0))};
  }

  // ---- combat helpers (pure) ----
  function blCanFire(w, now, b){
    if (!w || !b) return false;
    if (w.reloading) return false;
    if ((w.ammo | 0) <= 0) return false;
    return now >= (w.next || 0);
  }
  function blNewWeapon(b){ return {id:b.id, ammo:b.mag, next:0, reloading:false, reloadEnd:0, charge:0, spin:0}; }
  function blStartReload(w, now, b){ if (!w || !b || w.reloading || w.ammo >= b.mag) return false; w.reloading = true; w.reloadEnd = now + b.reload; return true; }
  function blTickReload(w, now, b){ if (w && w.reloading && now >= w.reloadEnd){ w.reloading = false; w.ammo = b.mag; return true; } return false; }
  function blChargeDmg(b, charge){ if (!b || b.kind !== 'charge') return b ? b.dmg : 0; const k = Math.max(0, Math.min(1, (charge || 0) / b.charge)); return Math.round(b.dmg + (b.dmgMax - b.dmg) * k); }
  function blNorm(v){ const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function blSpreadDir(dir, spread, rnd){
    rnd = rnd || Math.random; const d = blNorm(dir); if (!spread) return d;
    const up = Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
    const rx = blNorm([up[1] * d[2] - up[2] * d[1], up[2] * d[0] - up[0] * d[2], up[0] * d[1] - up[1] * d[0]]);
    const ry = [d[1] * rx[2] - d[2] * rx[1], d[2] * rx[0] - d[0] * rx[2], d[0] * rx[1] - d[1] * rx[0]];
    const a = rnd() * Math.PI * 2, m = Math.sqrt(rnd()) * spread;
    return blNorm([d[0] + (rx[0] * Math.cos(a) + ry[0] * Math.sin(a)) * m, d[1] + (rx[1] * Math.cos(a) + ry[1] * Math.sin(a)) * m, d[2] + (rx[2] * Math.cos(a) + ry[2] * Math.sin(a)) * m]);
  }
  // segment p0->p1 against an axis-aligned box {x,y,z,hw,hh,hd}; returns {t, n} for the first hit or null
  function blSegBox(p0, p1, b){
    let t0 = 0, t1 = 1, nAxis = -1, nSign = 0;
    const c = [b.x, b.y, b.z], h = [b.hw, b.hh, b.hd];
    for (let i = 0; i < 3; i++){
      const d = p1[i] - p0[i], lo = c[i] - h[i], hi = c[i] + h[i];
      if (Math.abs(d) < 1e-9){ if (p0[i] < lo || p0[i] > hi) return null; continue; }
      let a = (lo - p0[i]) / d, z = (hi - p0[i]) / d, s = -1;
      if (a > z){ const tmp = a; a = z; z = tmp; s = 1; }
      if (a > t0){ t0 = a; nAxis = i; nSign = d > 0 ? -1 : 1; }
      if (z < t1) t1 = z;
      if (t0 > t1) return null;
    }
    if (nAxis < 0) return {t:0, n:[0, 1, 0], inside:true};
    const n = [0, 0, 0]; n[nAxis] = nSign;
    return {t:t0, n};
  }
  // segment against a sphere; returns t in [0,1] or null
  function blSegSphere(p0, p1, c, r){
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], f = [p0[0] - c[0], p0[1] - c[1], p0[2] - c[2]];
    const a = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], bb = 2 * (f[0] * d[0] + f[1] * d[1] + f[2] * d[2]), cc = f[0] * f[0] + f[1] * f[1] + f[2] * f[2] - r * r;
    if (cc <= 0) return 0;
    if (a < 1e-12) return null;
    const disc = bb * bb - 4 * a * cc; if (disc < 0) return null;
    const t = (-bb - Math.sqrt(disc)) / (2 * a);
    return t >= 0 && t <= 1 ? t : null;
  }
  // a body is two stacked spheres (legs + chest/head), feet at y
  function blSegBody(p0, p1, x, y, z){
    const a = blSegSphere(p0, p1, [x, y + 0.9, z], 0.62), b = blSegSphere(p0, p1, [x, y + 2.05, z], 0.62);
    if (a == null) return b; if (b == null) return a; return Math.min(a, b);
  }
  function blReflect(v, n, keep){ const d = v[0] * n[0] + v[1] * n[1] + v[2] * n[2]; const k = keep == null ? 0.75 : keep; return [(v[0] - 2 * d * n[0]) * k, (v[1] - 2 * d * n[1]) * k, (v[2] - 2 * d * n[2]) * k]; }
  function blSplashDmg(b, dist){ if (!b || !b.splash) return 0; if (dist >= b.splash) return 0; return Math.round(b.dmg * (1 - 0.6 * dist / b.splash)); }
  function blAimError(diff, rnd){ rnd = rnd || Math.random; const d = blDiff(diff); return (rnd() - 0.5) * 2 * d.aim; }
  function blBotCount(diff, mpOn){ return mpOn ? 0 : blDiff(diff).bots; }
  function blPickSpawn(spawns, enemies, rnd){
    rnd = rnd || Math.random; const list = spawns && spawns.length ? spawns : BL_SPAWNS;
    let best = null, bestD = -1;
    list.forEach((s, i) => {
      let d = 1e9; (enemies || []).forEach(e => { d = Math.min(d, Math.hypot(e.x - s[0], e.z - s[1])); });
      d += rnd() * 6;
      if (d > bestD){ bestD = d; best = i; }
    });
    return list[best == null ? 0 : best];
  }
  function blRank(scores){
    // scores: [{id, tags}] -> sorted copy with place (ties share the place)
    const arr = (scores || []).map(s => ({id:s.id, name:s.name, tags:Math.max(0, s.tags | 0)})).sort((a, b) => b.tags - a.tags);
    arr.forEach((s, i) => { s.place = i > 0 && arr[i - 1].tags === s.tags ? arr[i - 1].place : i + 1; });
    return arr;
  }
  function blMatchOver(scores, t, target, time){
    target = target || BL_TARGET; time = time || BL_TIME;
    if ((scores || []).some(s => (s.tags | 0) >= target)) return 'target';
    if (t >= time) return 'time';
    return '';
  }

  const api = {
    BL_KEY, BL_VER, BL_MAX_LEVEL, BL_TARGET, BL_TIME, BL_HP, BL_RESPAWN, BL_SHIELD, BL_REGEN_WAIT, BL_REGEN, BL_COIN_MATCH_CAP, BL_COIN_DAY_CAP, BL_XP,
    BL_MAPS, BL_SPAWNS, BL_BLASTERS, BL_PATTERNS, BL_DIFFS, BL_BOTS,
    blBlaster, blMap, blDiff, blNeed, blLevelInfo, blUnlockedBlasters, blUnlocksAt, blSkinsFor, blFresh, blLoad, blSkinOwned, blSkinState, blBuySkin, blEquip, blSkinOf, blDayStr,
    blMatchReward, blCanFire, blNewWeapon, blStartReload, blTickReload, blChargeDmg, blNorm, blSpreadDir, blSegBox, blSegSphere, blSegBody, blReflect, blSplashDmg, blAimError, blBotCount, blPickSpawn, blRank, blMatchOver
  };
  root.BlasterRules = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
