  /* ---------- t297u shared helpers + Cozy Café, Ripple Lake, Pet Talent Show, Treasure Trail ---------- */
  let cafe = null, fishg = null, psg = null, huntg = null;

  let t297Ui = {id:null, x:0, z:0, openAt:0, closedAt:0};

  function t297OverlayList(){
    if (typeof CafeRules !== 'undefined' && CafeRules.t297OverlayIds) return CafeRules.t297OverlayIds();
    return ['cafeDecor','cafeBoard','fishIndex','huntMap','psVoteBox'];
  }
  function t297OverlayOpen(){
    return t297OverlayList().find(id => {
      const el = document.getElementById(id);
      return el && el.classList.contains('show');
    }) || null;
  }
  function t297OverlayClose(id){
    const ids = id ? [id] : t297OverlayList();
    let closed = false;
    ids.forEach(i => {
      const el = document.getElementById(i);
      if (el && el.classList.contains('show')){ el.classList.remove('show'); closed = true; }
    });
    if (closed){
      t297Ui.id = null;
      t297Ui.closedAt = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    }
    return closed;
  }
  function t297OverlayShow(id, on){
    const el = document.getElementById(id);
    if (!el) return false;
    const show = on == null ? !el.classList.contains('show') : !!on;
    if (show){
      const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      const may = (typeof CafeRules !== 'undefined' && CafeRules.t297UiMayOpen)
        ? CafeRules.t297UiMayOpen(t297Ui.closedAt, now)
        : (t297Ui.closedAt == null || (now - t297Ui.closedAt) >= 700);
      // Manual X / Esc / B / tap / a HUD button may always re-open later; only block
      // an automatic proximity re-open (on === true with a recent close and no user id).
      if (on === true && !may && t297Ui._auto) return false;
      t297OverlayList().forEach(i => { if (i !== id){ const o = document.getElementById(i); if (o) o.classList.remove('show'); } });
      el.classList.add('show');
      t297Ui.id = id;
      t297Ui.x = (typeof P !== 'undefined' && P) ? P.x : 0;
      t297Ui.z = (typeof P !== 'undefined' && P) ? P.z : 0;
      t297Ui.openAt = now;
      try { if (typeof document !== 'undefined' && document.pointerLockElement && document.exitPointerLock) document.exitPointerLock(); } catch (e){}
      return true;
    }
    return t297OverlayClose(id);
  }
  function t297OverlayTick(){
    const open = t297OverlayOpen();
    if (!open || !t297Ui || t297Ui.id !== open) return;
    if (typeof P === 'undefined' || !P) return;
    const away = (typeof CafeRules !== 'undefined' && CafeRules.t297UiWalkAway)
      ? CafeRules.t297UiWalkAway(t297Ui.x, t297Ui.z, P.x, P.z)
      : Math.hypot(P.x - t297Ui.x, P.z - t297Ui.z) > 4.5;
    if (away) t297OverlayClose(open);
  }
  function t297BindOverlays(){
    if (typeof window !== 'undefined' && window.__t297OvBound) return;
    if (typeof window !== 'undefined') window.__t297OvBound = true;
    t297OverlayList().forEach(id => {
      const el = document.getElementById(id);
      if (!el || el.__t297Ov) return;
      el.__t297Ov = true;
      el.addEventListener('click', ev => {
        if (ev.target === el){ ev.preventDefault(); ev.stopPropagation(); t297OverlayClose(id); }
      });
      const x = el.querySelector('.t297x');
      if (x && !x.__t297OvX){
        x.__t297OvX = true;
        x.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); t297OverlayClose(id); });
      }
    });
  }
  function t297EatOverlayKey(e){
    if (!t297OverlayOpen()) return false;
    const c = e && (e.code || e.key);
    if (c === 'Escape' || c === 'Esc' || c === 'KeyB'){ t297OverlayClose(); return true; }
    return false;
  }
  function t297EatOverlayPad(jp){
    if (!jp || !t297OverlayOpen()) return false;
    if (jp[1]){ t297OverlayClose(); return true; }
    return false;
  }


  function t297Lab(text, x, y, z, bg){
    try {
      const m = (typeof label === 'function') ? label(text, bg || 'rgba(29,35,64,.9)', '#fff', 420) : null;
      if (m){ m.position.set(x, y, z); m.scale.multiplyScalar(0.8); scene.add(m); return m; }
    } catch (e){}
    return null;
  }
  function t297Keep(st, m){ if (m && st && st.trash) st.trash.push(m); return m; }
  function t297Tree(st, x, z, col){
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.7, 6), new THREE.MeshLambertMaterial({color:'#8d5524'}));
    pot.position.set(x, 0.35, z); scene.add(pot); t297Keep(st, pot);
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.2, 8), new THREE.MeshLambertMaterial({color: col || '#2f8f4a'}));
    leaf.position.set(x, 1.7, z); scene.add(leaf); t297Keep(st, leaf);
  }
  function t297Hud(text, act){
    const hint = document.getElementById('t297Hint');
    if (hint) hint.textContent = text || '';
    const btn = document.getElementById('t297Act');
    if (btn){ if (act){ btn.textContent = act; btn.classList.add('show'); } else btn.classList.remove('show'); }
  }
  function t297Near(x, z, r){ return Math.hypot(P.x - x, P.z - z) <= (r == null ? 1.8 : r); }
  function t297Note(ev, n){ try { if (typeof qNoteHook === 'function') qNoteHook(ev, n == null ? 1 : n); } catch (e){} }
  function t297Ach(id){ try { if (typeof achNote === 'function') achNote(id); } catch (e){} }
  function t297Board(id, v){ try { if (typeof lbRecord === 'function') lbRecord(id, v); } catch (e){} }
  function t297Pay(n, label){
    if (!(n > 0)) return;
    try { setCoins(coins + n); runCoins = (runCoins || 0) + n; } catch (e){}
    try { if (typeof banner === 'function') banner((label || 'Nice!') + ' +' + n + ' 🪙'); } catch (e){}
    try { if (typeof SND !== 'undefined' && SND.coin) SND.coin(); } catch (e){}
  }
  function t297Save(key, obj){ try { if (typeof save === 'function') save(key, obj); } catch (e){} }
  function t297Pets(){
    try {
      if (typeof activePet === 'function'){
        const a = activePet();
        if (a) return [a].concat(((typeof pt !== 'undefined' && pt && pt.s && Array.isArray(pt.s.pets)) ? pt.s.pets : []).filter(p => p && p !== a));
      }
    } catch (e){}
    try {
      const s = (typeof load === 'function') ? load('rubloxPets', null) : null;
      const list = s && Array.isArray(s.pets) ? s.pets : [];
      if (list.length){
        const i = Math.max(0, s.a | 0);
        if (list[i]) return [list[i]].concat(list.filter((_, k) => k !== i));
        return list.slice();
      }
    } catch (e){}
    return [];
  }

  /* ===== Cozy Corner Café ===== */
  function buildCafe(){
    const R = (typeof CafeRules !== 'undefined') ? CafeRules : null;
    const sv = R ? R.cafeLoad(typeof load === 'function' ? load(R.CAFE_KEY, null) : null) : {served:0, earned:0, decor:[]};
    cafe = {trash:[], sv, tickets:[], hold:null, near:null, npcs:[], seq:0, t:0, remote: !!(typeof mpGuest === 'function' && mpGuest())};
    scene.background = new THREE.Color('#f4e0c4');
    scene.fog = new THREE.Fog('#f4e0c4', 28, 80);
    plat(0, 0, 0, 22, 20, '#d9b089', 0.2);
    plat(0, 4.4, -10.2, 22, 0.4, '#8d4f2a', 8.8, {noEdge:true});
    plat(0, 4.4, 10.2, 22, 0.4, '#8d4f2a', 8.8, {noEdge:true});
    plat(-11.2, 4.4, 0, 0.4, 20, '#8d4f2a', 8.8, {noEdge:true});
    plat(11.2, 4.4, 0, 0.4, 20, '#8d4f2a', 8.8, {noEdge:true});
    plat(0, 8.8, 0, 22.4, 20.4, '#f7efe4', 0.3, {noEdge:true});
    // counter
    plat(0, 1.1, -3, 10, 1.4, '#6b3a1d', 1.1);
    plat(0, 0.5, -5.6, 10, 3.2, '#c48a5a', 0.5);
    cafe.stations = [
      {id:'cocoa', x:-3.2, z:-5.2, name:'☕ Cocoa'},
      {id:'tea',   x:-1.1, z:-5.2, name:'🍵 Tea'},
      {id:'latte', x: 1.1, z:-5.2, name:'🥛 Latte'},
      {id:'fizz',  x: 3.2, z:-5.2, name:'🍓 Fizz'},
      {id:'oven',  x: 0,   z:-7.2, name:'Oven'}
    ];
    cafe.stations.forEach(s => {
      const col = s.id === 'oven' ? '#555' : '#fff8ee';
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.7, 1.1), new THREE.MeshLambertMaterial({color: col}));
      m.position.set(s.x, 1.4, s.z); scene.add(m); t297Keep(cafe, m);
      t297Keep(cafe, t297Lab(s.name, s.x, 2.2, s.z, 'rgba(80,40,20,.9)'));
    });
    t297Keep(cafe, t297Lab('☕ Cozy Corner Café', 0, 3.4, -2.2, 'rgba(80,40,20,.92)'));
    // seats
    [[-6, 3], [-3, 3], [3, 3], [6, 3], [-6, 6], [6, 6]].forEach(([x,z]) => {
      plat(x, 0.45, z, 1.2, 1.2, '#c45c4a', 0.45);
    });
    // door gap marker
    plat(0, 0.05, 9.4, 2.4, 0.6, '#6b3a1d', 0.05);
    t297Keep(cafe, t297Lab('🚪 Door', 0, 2.4, 9.2));
    // decor already owned
    (sv.decor || []).forEach(id => cafePlaceDecor(id, true));
    cafeNextTickets(true);
    if (!mp.on) cafeSpawnNpc();
    checkpoints[0] = {idx:0, spawn:{x:0,y:0.5,z:6}, flag:new THREE.Object3D()};
    Object.assign(P, {x:0,y:0.5,z:6, vx:0,vy:0,vz:0, face:Math.PI});
  }
  function cafePlaceDecor(id, silent){
    if (!cafe) return;
    const spots = {plant:[-8, 7], lamp:[8, 7], rug:[0, 4], art:[-9, -1], piano:[8, -1]};
    const p = spots[id]; if (!p) return;
    const col = {plant:'#2f8f4a', lamp:'#ffd23f', rug:'#c45c4a', art:'#3a86ff', piano:'#2a2a32'}[id] || '#fff';
    const m = new THREE.Mesh(new THREE.BoxGeometry(id==='rug'?2.4:0.8, id==='rug'?0.06:1.1, id==='rug'?1.6:0.8), new THREE.MeshLambertMaterial({color:col}));
    m.position.set(p[0], id==='rug'?0.24:0.7, p[1]); scene.add(m); t297Keep(cafe, m);
    if (!silent) t297Keep(cafe, t297Lab((CafeRules.CAFE_DECOR.find(d=>d.id===id)||{}).emoji || '✨', p[0], 1.8, p[1]));
  }
  function cafeNextTickets(reset){
    if (!cafe || !CafeRules) return;
    if (reset) cafe.tickets = [];
    while (cafe.tickets.length < 3){
      cafe.seq += 1;
      cafe.tickets.push(CafeRules.cafeTicket(cafe.seq, CafeRules.CAFE_MENU[cafe.seq % CafeRules.CAFE_MENU.length].id));
    }
    cafePaintBoard();
  }
  function cafePaintBoard(){
    const el = document.getElementById('cafeBoardList');
    if (!el || !cafe) return;
    el.innerHTML = (cafe.tickets || []).map(t => '<div class="t297row"><span>'+t.emoji+' Ticket #'+t.n+'</span><b>'+t.name+'</b></div>').join('') || '<p>No tickets right now.</p>';
    const dec = document.getElementById('cafeDecorList');
    if (dec && CafeRules){
      dec.innerHTML = CafeRules.CAFE_DECOR.map(d => {
        const have = cafe.sv.decor.indexOf(d.id) >= 0;
        return '<button type="button" data-cafedec="'+d.id+'" '+(have?'disabled':'')+'>'+d.emoji+' '+d.name+(have?' ✓':' · '+d.cost+' 🪙')+'</button>';
      }).join('');
      dec.querySelectorAll('button').forEach(b => b.onclick = ev => { ev.preventDefault(); cafeBuy(b.getAttribute('data-cafedec')); });
    }
  }
  function cafeBuy(id){
    if (!cafe || !CafeRules || cafe.remote) return;
    const r = CafeRules.cafeBuyDecor(cafe.sv, id, coins);
    if (!r.ok){ banner(r.why === 'coins' ? 'Need more coins for that decor.' : 'Already have that!'); return; }
    cafe.sv = r.state; t297Save(CafeRules.CAFE_KEY, cafe.sv);
    setCoins(r.coins);
    cafePlaceDecor(id, false);
    cafePaintBoard();
    t297Ach('cafe-decor');
    banner('Decor added! ' + r.item.emoji);
  }
  function cafeSpawnNpc(){
    if (!cafe) return;
    for (let i = 0; i < 2; i++){
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.4, 0.5), new THREE.MeshLambertMaterial({color: i ? '#3a86ff' : '#2ec27e'}));
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshLambertMaterial({color:'#f6d2b0'}));
      const g = new THREE.Group(); g.add(body); head.position.y = 1.05; g.add(head);
      const x = (i ? 3 : -3), z = 9;
      g.position.set(x, 0.7, z); scene.add(g); t297Keep(cafe, g);
      cafe.npcs.push({g, x, z, y:0.7, wait: 2 + i * 3, want:null, phase:'idle'});
    }
  }
  function cafeEnter(){
    if (!cafe) return;
    cam.pitch = 0.36; cam.dist = 12;
    t297Note('play:cafe'); t297Ach('cafe-visit');
    cafePaintBoard();
    const act = document.getElementById('t297Act');
    if (act && !window.__t297ActBound){ window.__t297ActBound = true; act.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); t297Act(); }; }
    ['cafeBoardBtn','cafeDecorBtn','cafeBoardX','cafeDecorX'].forEach(id => {
      const el = document.getElementById(id);
      if (el && !el.__t297){ el.__t297 = true; el.onclick = ev => { ev.preventDefault(); cafeToggle(id); }; }
    });
    banner('☕ Welcome to Cozy Corner Café! Make the ticket drinks and treats, then serve them.');
    t297Hud('Walk to a station and press E / Ⓧ to make the next ticket.', '☕ Make');
  }
  function cafeToggle(id){
    t297BindOverlays();
    if (id === 'cafeBoardBtn') t297OverlayShow('cafeBoard', true);
    else if (id === 'cafeBoardX') t297OverlayClose('cafeBoard');
    else if (id === 'cafeDecorBtn'){ t297OverlayShow('cafeDecor', true); cafePaintBoard(); }
    else if (id === 'cafeDecorX') t297OverlayClose('cafeDecor');
  }
  function cafeStop(){
    if (!cafe) return;
    try { cafe.trash.forEach(m => { if (m && m.parent) m.parent.remove(m); }); } catch (e){}
    t297OverlayClose();
    cafe = null;
  }
  function cafeStationNear(){
    if (!cafe) return null;
    let best = null, bd = 99;
    cafe.stations.forEach(s => { const d = Math.hypot(P.x - s.x, P.z - s.z); if (d < 1.6 && d < bd){ bd = d; best = s; } });
    return best;
  }
  function cafeAct(){
    if (!cafe || !CafeRules) return false;
    const st = cafeStationNear();
    if (cafe.hold){
      // serve at the front of the counter
      if (t297Near(0, -2.2, 2.2) || st){
        const r = CafeRules.cafeServe(cafe.sv, cafe.hold);
        if (r.ok){
          cafe.sv = r.state; t297Save(CafeRules.CAFE_KEY, cafe.sv);
          t297Pay(r.coins, r.item.emoji + ' Served ' + r.item.name);
          t297Note('cafe-serve'); t297Ach('cafe-first');
          if (cafe.sv.served >= 20) t297Ach('cafe-20');
          t297Board('cafe-served', cafe.sv.served);
          cafe.tickets = cafe.tickets.filter(t => t !== cafe.hold && t.n !== cafe.hold.n);
          cafe.hold = null; cafeNextTickets(false); cafePaintBoard();
          return true;
        }
      }
    }
    if (!st){ banner('Stand at a station or the counter.'); return true; }
    const want = cafe.tickets.find(t => CafeRules.cafeItem(t.id).st === st.id);
    if (!want){ banner('No ticket needs the ' + st.name + ' right now. Check the board!'); return true; }
    const mk = CafeRules.cafeMake(want, st.id);
    if (!mk.ok){ banner('That station is for a different ticket.'); return true; }
    cafe.hold = want;
    banner('Made ' + want.emoji + ' ' + want.name + '! Take it to the counter to serve.');
    t297Hud('Carry the ' + want.name + ' to the counter and press E / Ⓧ to serve.', '🍽️ Serve');
    return true;
  }
  function cafeUpdate(dt){
    if (!cafe) return;
    cafe.t += dt;
    if (!mp.on && cafe.npcs){
      cafe.npcs.forEach((n, i) => {
        if (n.phase === 'idle'){ n.wait -= dt; if (n.wait <= 0){ n.phase = 'walk'; n.tx = i ? 2 : -2; n.tz = -1.6; } }
        else if (n.phase === 'walk'){
          n.x += (n.tx - n.x) * Math.min(1, dt * 1.6); n.z += (n.tz - n.z) * Math.min(1, dt * 1.6);
          if (Math.hypot(n.x-n.tx, n.z-n.tz) < 0.2){ n.phase = 'wait'; n.wait = 8; }
        } else if (n.phase === 'wait'){ n.wait -= dt; if (n.wait <= 0){ n.phase = 'leave'; n.tx = i ? 3 : -3; n.tz = 9; } }
        else if (n.phase === 'leave'){
          n.x += (n.tx - n.x) * Math.min(1, dt * 1.6); n.z += (n.tz - n.z) * Math.min(1, dt * 1.6);
          if (Math.hypot(n.x-n.tx, n.z-n.tz) < 0.3){ n.phase = 'idle'; n.wait = 4 + i; }
        }
        if (n.g) n.g.position.set(n.x, n.y, n.z);
      });
    }
    const st = cafeStationNear();
    if (cafe.hold) t297Hud('Serve the ' + cafe.hold.name + ' at the counter.', '🍽️ Serve');
    else if (st) t297Hud('Make a ticket at the ' + st.name + '.', '☕ Make');
    else t297Hud('Check the ticket board, then use a station.', '');
  }
  function cafeKey(e){
    if (!cafe || e.repeat) return false;
    if (t297EatOverlayKey(e)) return true;
    if (e.code === 'KeyE' || e.code === 'KeyF' || e.key === 'e' || e.key === 'f'){ cafeAct(); return true; }
    if (e.code === 'KeyB'){ cafeToggle('cafeBoardBtn'); return true; }
    return false;
  }
  function cafePad(jp){ if (!cafe) return false; if (t297EatOverlayPad(jp)) return true; if (jp && (jp[2] || jp[3])){ cafeAct(); return true; } return false; }

  /* ===== Ripple Lake Fishing ===== */
  function buildFish(){
    const R = (typeof FishRules !== 'undefined') ? FishRules : null;
    const ice = !!(typeof evFestOn === 'function' && evFestOn());
    const sv = R ? R.fishLoad(typeof load === 'function' ? load(R.FISH_KEY, null) : null) : {caught:{}, total:0};
    fishg = {trash:[], sv, ice, hook:null, q:0, t:0, sweet:0.5, cursor:0, dir:1, biting:false, near:false};
    scene.background = new THREE.Color(ice ? '#c5d8ec' : '#87c8ef');
    scene.fog = new THREE.Fog(ice ? '#c5d8ec' : '#87c8ef', 40, 110);
    plat(0, 0, 8, 48, 28, ice ? '#d5e6f4' : '#6dbf7a', 1.0);
    // lake
    const lake = plat(0, ice ? 0.05 : -0.25, -8, 28, 22, ice ? '#d8eefc' : '#2f8ec8', ice ? 0.1 : 0.8);
    if (lake) lake.ice = !!ice;
    // pier
    plat(0, 0.35, -1, 3.2, 10, '#8d5524', 0.35);
    plat(0, 0.35, -6.5, 4.2, 3, '#8d5524', 0.35);
    [[-16, 10], [16, 10], [-18, 4], [18, 4], [-14, 16], [14, 16]].forEach(([x,z]) => t297Tree(fishg, x, z, ice ? '#1f5a3a' : '#2f8f4a'));
    t297Keep(fishg, t297Lab(ice ? '🧊 Ice fishing hole — press E / Ⓧ to drop a line!' : '🎣 Cast from the pier — press E / Ⓧ!', 0, 3.2, -6.5));
    t297Keep(fishg, t297Lab('📖 Fish Index — press I or the book button', 0, 2.6, 4));
    if (ice){
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.2, 16), new THREE.MeshLambertMaterial({color:'#1d4e7a'}));
      hole.position.set(0, 0.12, -7.2); scene.add(hole); t297Keep(fishg, hole);
    }
    checkpoints[0] = {idx:0, spawn:{x:0,y:0.6,z:6}, flag:new THREE.Object3D()};
    Object.assign(P, {x:0,y:0.6,z:6, vx:0,vy:0,vz:0, face:Math.PI});
  }
  function fishEnter(){
    if (!fishg) return;
    cam.pitch = 0.38; cam.dist = 13;
    t297Note('play:fish'); t297Ach('fish-visit');
    if (fishg.ice) t297Ach('fish-ice');
    const act = document.getElementById('t297Act');
    if (act && !window.__t297ActBound){ window.__t297ActBound = true; act.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); t297Act(); }; }
    const idx = document.getElementById('fishIndexBtn');
    const x = document.getElementById('fishIndexX');
    if (idx && !idx.__t297){ idx.__t297 = true; idx.onclick = ev => { ev.preventDefault(); fishToggleIndex(); }; }
    if (x && !x.__t297){ x.__t297 = true; x.onclick = ev => { ev.preventDefault(); fishToggleIndex(false); }; }
    banner(fishg.ice ? '🧊 The lake is frozen for the Snow Festival! Ice-only fish are in season.' : '🎣 Welcome to Ripple Lake! Cast from the pier and time the bite.');
    t297Hud('Walk onto the pier and press E / Ⓧ to cast.', '🎣 Cast');
  }
  function fishStop(){
    if (!fishg) return;
    try { fishg.trash.forEach(m => { if (m && m.parent) m.parent.remove(m); }); } catch (e){}
    const bar = document.getElementById('fishBar'); if (bar) bar.classList.remove('show');
    const idx = document.getElementById('fishIndex'); if (idx) idx.classList.remove('show');
    fishg = null;
  }
  function fishToggleIndex(on){
    t297BindOverlays();
    const show = on == null ? (t297OverlayOpen() !== 'fishIndex') : !!on;
    if (show){ t297OverlayShow('fishIndex', true); fishPaintIndex(); }
    else t297OverlayClose('fishIndex');
  }
  function fishPaintIndex(){
    const el = document.getElementById('fishIndexList');
    if (!el || !fishg || !FishRules) return;
    const rows = FishRules.fishIndex(fishg.sv, fishg.ice);
    const kinds = FishRules.fishKinds(fishg.sv);
    const head = document.getElementById('fishIndexHead');
    if (head) head.textContent = 'Fish Index — ' + kinds + ' kinds caught';
    el.innerHTML = rows.map(r => '<div class="t297row '+(r.found?'':'dim')+'"><span>'+(r.found?r.emoji:'❓')+' '+ (r.found?r.name:'???')+'</span><b>'+(r.found?(r.rec+' · '+r.count+' · best '+r.best+' cm'):r.rarity)+'</b></div>').join('');
  }
  function fishOnPier(){ return P.z < 1.2 && P.z > -8.5 && Math.abs(P.x) < 2.6; }
  function fishAct(){
    if (!fishg || !FishRules) return false;
    if (!fishOnPier()){ banner('Walk onto the pier to fish.'); return true; }
    if (!fishg.hook){
      fishg.hook = 'wait'; fishg.t = 0; fishg.cursor = 0; fishg.dir = 1; fishg.sweet = 0.35 + Math.random() * 0.3; fishg.biting = false;
      const bar = document.getElementById('fishBar'); if (bar) bar.classList.add('show');
      banner('The line is out... wait for a nibble, then hit the green zone!');
      t297Hud('Wait for the bite, then press E / Ⓧ in the green zone!', '🎣 Hook');
      return true;
    }
    if (fishg.hook === 'wait' && !fishg.biting){ banner('Not a bite yet — wait for the splash!'); return true; }
    const q = FishRules.fishQuality(fishg.cursor, fishg.sweet, 0.16);
    const bar = document.getElementById('fishBar'); if (bar) bar.classList.remove('show');
    fishg.hook = null;
    if (q <= 0){ banner('It got away! Try again.'); try { if (SND && SND.hit) SND.hit(); } catch(e){} return true; }
    const f = FishRules.fishPick(Math.random, fishg.ice, q);
    const size = FishRules.fishSize(f, Math.random, q);
    const r = FishRules.fishCatch(fishg.sv, f, size);
    fishg.sv = r.state; t297Save(FishRules.FISH_KEY, fishg.sv);
    t297Pay(r.coins, (r.first ? 'New catch! ' : '') + f.emoji + ' ' + f.name + ' · ' + r.size + ' cm');
    t297Note('fish-catch'); t297Ach('fish-first');
    if (f.r >= 2) t297Ach('fish-rare');
    if (FishRules.fishKinds(fishg.sv) >= 10) t297Ach('fish-index');
    if (f.ice) t297Ach('fish-ice');
    t297Board('fish-kinds', FishRules.fishKinds(fishg.sv));
    t297Board('fish-biggest', fishg.sv.biggest);
    fishPaintIndex();
    return true;
  }
  function fishUpdate(dt){
    if (!fishg) return;
    if (fishg.hook === 'wait'){
      fishg.t += dt;
      if (!fishg.biting && fishg.t > 1.2 + Math.random()*0.4){ fishg.biting = true; fishg.t = 0; banner('💥 A bite! Time the green zone!'); }
      if (fishg.biting){
        fishg.cursor += fishg.dir * dt * 1.25;
        if (fishg.cursor > 1){ fishg.cursor = 1; fishg.dir = -1; }
        if (fishg.cursor < 0){ fishg.cursor = 0; fishg.dir = 1; }
        const cur = document.getElementById('fishCursor');
        const sw = document.getElementById('fishSweet');
        if (cur) cur.style.left = (fishg.cursor * 100) + '%';
        if (sw){ sw.style.left = ((fishg.sweet - 0.16) * 100) + '%'; sw.style.width = '32%'; }
        if (fishg.t > 3.2){ fishg.hook = null; const bar = document.getElementById('fishBar'); if (bar) bar.classList.remove('show'); banner('It got away! Cast again.'); }
      }
    }
    if (!fishg.hook) t297Hud(fishOnPier() ? 'Press E / Ⓧ to cast.' : 'Walk onto the pier to fish.', fishOnPier() ? '🎣 Cast' : '');
  }
  function fishKey(e){
    if (!fishg || e.repeat) return false;
    if (t297EatOverlayKey(e)) return true;
    if (e.code === 'KeyI'){ fishToggleIndex(); return true; }
    if (e.code === 'KeyE' || e.code === 'KeyF' || e.key === 'e' || e.key === 'f'){ fishAct(); return true; }
    return false;
  }
  function fishPad(jp){ if (!fishg) return false; if (t297EatOverlayPad(jp)) return true; if (jp && (jp[2] || jp[3])){ fishAct(); return true; } return false; }

  /* ===== Pet Talent Show ===== */
  function buildPetShow(){
    const R = (typeof PsRules !== 'undefined') ? PsRules : null;
    const sv = R ? R.psLoad(typeof load === 'function' ? load(R.PS_KEY, null) : null) : {tricks:{}, shows:0, best:0};
    const pets = t297Pets();
    const pal = {id:'pal', n:'Stage Pal', name:'Stage Pal', kind:'bunny', emoji:'🐰'};
    const use = pets.length ? pets[0] : pal;
    psg = {trash:[], sv, pets, pet: use, pal: !pets.length, near:null, show:false, step:0, qs:[], routine:[], votes:{}, t:0, remote: !!(typeof mpGuest === 'function' && mpGuest())};
    scene.background = new THREE.Color('#d8c6f0');
    scene.fog = new THREE.Fog('#d8c6f0', 32, 90);
    plat(0, 0, 2, 28, 28, '#efe7fb', 0.2);
    // stage
    plat(0, 0.7, -8, 12, 8, '#f4e27a', 0.7);
    plat(0, 0.2, -2.2, 10, 2.2, '#6b4aa0', 0.2);
    t297Keep(psg, t297Lab('🎭 Stage — start a show here', 0, 3.4, -7)); // QA t330u: was at z -5, right on top of the starting camera
    // judges as fixtures
    [[-3, -11.2], [0, -11.2], [3, -11.2]].forEach(([x,z], i) => {
      plat(x, 1.0, z, 1.4, 1.0, '#3d2a62', 1.0);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshLambertMaterial({color:'#f6d2b0'}));
      head.position.set(x, 2.15, z); scene.add(head); t297Keep(psg, head);
      t297Keep(psg, t297Lab('Judge', x, 2.8, z, 'rgba(40,20,70,.92)'));
    });
    t297Keep(psg, t297Lab('🐾 Pet Talent Show', 0, 5.2, -8));
    // practice mats
    psg.mats = (PsRules ? PsRules.PS_TRICKS : []).map((t, i) => {
      const x = -8 + i * 4, z = 8;
      plat(x, 0.12, z, 2.2, 2.2, i % 2 ? '#ffd6ea' : '#d6f0ff', 0.12);
      // QA t330u: these filled the screen right under the camera. Smaller, lower and staggered so neighbours don't overlap.
      const ml = t297Lab(t.emoji + ' ' + t.name, x, 1.5 + (i % 2) * 0.55, z); if (ml) ml.scale.multiplyScalar(0.6);
      t297Keep(psg, ml);
      return {id:t.id, x, z, name:t.name, emoji:t.emoji};
    });
    // seats
    for (let i = -3; i <= 3; i++) plat(i * 2.2, 0.4, 12, 1.6, 1.2, '#6b4aa0', 0.4);
    // Real pet mesh (every species, including dogs) — attached in psEnter/psUpdate.
    psg.mesh = null; psg.ownMesh = false; psg.useFollow = false; psg.busy = null; psg.lastMat = null; psg.holdFollow = false;
    try { psFarmBuild(); } catch (e){ psg.farm = null; }
    try { ptcBuild(); } catch (e){ psg.trick = null; }
    try { prwBuild(); } catch (e){ psg.runway = null; }
    try { spwBuild(); } catch (e){ if (psg) psg.photos = null; }
    checkpoints[0] = {idx:0, spawn:{x:0,y:0.5,z:4}, flag:new THREE.Object3D()};
    Object.assign(P, {x:0,y:0.5,z:4, vx:0,vy:0,vz:0, face:Math.PI});
  }
  function psEnter(){
    if (!psg) return;
    cam.pitch = 0.36; cam.dist = 13;
    t297Note('play:petshow'); t297Ach('ps-visit');
    const act = document.getElementById('t297Act');
    if (act && !window.__t297ActBound){ window.__t297ActBound = true; act.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); t297Act(); }; }
    ['psVoteX','psVote'].forEach(id => {
      const el = document.getElementById(id === 'psVote' ? 'psVoteBox' : id);
    });
    const box = document.getElementById('psVoteBox');
    if (box && !box.__t297){
      box.__t297 = true;
      box.querySelectorAll('[data-psvote]').forEach(b => b.onclick = ev => { ev.preventDefault(); psCastVote(+b.getAttribute('data-psvote')); });
    }
    const vx = document.getElementById('psVoteX');
    if (vx && !vx.__t297){ vx.__t297 = true; vx.onclick = ev => { ev.preventDefault(); const el=document.getElementById('psVoteBox'); if (el) el.classList.remove('show'); }; }
    if (psg.pal) banner('🐰 Bring a pal from Adopt a Pet next time — today Stage Pal will practice with you!');
    else banner('🐾 Teach ' + (psg.pet.n || psg.pet.name || 'your pet') + ' tricks on the mats, then perform on the stage!');
    t297Hud('Step on a practice mat — your pet will do the trick!', '');
    psAttachPet();
  }
  function psStop(){
    if (!psg) return;
    if (typeof pf !== 'undefined' && pf) pf.holdFollow = false;
    try { psFarmStop(); } catch (e){}
    try { ptcStop(); } catch (e){}
    try { prwStop(); } catch (e){}
    try { spwStop(); } catch (e){}
    try { psg.trash.forEach(m => { if (m && m.parent) m.parent.remove(m); }); } catch (e){}
    const el = document.getElementById('psVoteBox'); if (el) el.classList.remove('show');
    psg = null;
  }
  function psKnown(){
    if (!psg || !PsRules) return [];
    return PsRules.psKnown(psg.sv, psg.pet && (PsRules.psPetId ? PsRules.psPetId(psg.pet) : (psg.pet.id || psg.pet.n || psg.pet.name || 'pal')));
  }
  function psMatNear(){
    if (!psg) return null;
    if (typeof PsRules !== 'undefined' && PsRules.psOnMat) return PsRules.psOnMat(P.x, P.z, psg.mats, 1.6);
    let best=null, bd=99;
    (psg.mats||[]).forEach(m => { const d=Math.hypot(P.x-m.x,P.z-m.z); if (d<=1.6 && d<bd){ bd=d; best=m; } });
    return best;
  }

  function psAttachPet(){
    if (!psg) return null;
    if (typeof pf !== 'undefined' && pf && pf.pet && pf.pet.m && pf.pet.m.g){
      if (psg.ownMesh && psg.mesh && psg.mesh.g && psg.mesh !== pf.pet.m){
        try { if (psg.mesh.g.parent) psg.mesh.g.parent.remove(psg.mesh.g); } catch (e){}
        psg.ownMesh = false;
      }
      psg.mesh = pf.pet.m;
      psg.useFollow = true;
      return psg.mesh;
    }
    if (psg.mesh && psg.mesh.g) return psg.mesh;
    const pet = psg.pet || {};
    const kind = (typeof PsRules !== 'undefined' && PsRules.psPetKind) ? PsRules.psPetKind(pet) : (pet.k || pet.kind || 'bunny');
    const k = (typeof PET_KINDS !== 'undefined' && PET_KINDS[kind]) ? kind : 'bunny';
    const c = pet.c | 0;
    const st = (typeof stageOf === 'function') ? stageOf(+pet.xp || 0) : 2;
    if (typeof buildPet === 'function'){
      const m = buildPet(k, c, st);
      try { if (typeof dress === 'function') dress(m, pet.acc); } catch (e){}
      try {
        const nm = pet.n || pet.name || 'Pal';
        const tag = (typeof label === 'function') ? label('🐾 ' + nm, 'rgba(255,111,181,.92)', '#fff', 220) : null;
        if (tag){ tag.scale.multiplyScalar(0.5); tag.position.y = (m.top || 1.2) + 0.45; m.g.add(tag); }
      } catch (e){}
      m.g.position.set(P.x || 2, 0, (P.z || 2) - 1.4);
      scene.add(m.g);
      t297Keep(psg, m.g);
      psg.mesh = m;
      psg.ownMesh = true;
      psg.useFollow = false;
      return m;
    }
    return null;
  }
  function psPetMesh(){
    if (!psg) return null;
    if (psg.useFollow && typeof pf !== 'undefined' && pf && pf.pet && pf.pet.m) return pf.pet.m;
    return psg.mesh || null;
  }
  function psStartPractice(mat){
    if (!psg || !PsRules || !mat || psg.show) return false;
    if (psg.busy && psg.busy.kind === 'practice' && psg.busy.id === mat.id) return true;
    const q = 0.7 + Math.random() * 0.3;
    const pid = PsRules.psPetId ? PsRules.psPetId(psg.pet) : (psg.pet.id || psg.pet.n || psg.pet.name || 'pal');
    const r = PsRules.psTeach(psg.sv, pid, mat.id, q);
    psg.busy = {kind:'practice', id: mat.id, t:0, dur:1.8, x: mat.x, z: mat.z, y:0};
    psg.holdFollow = true;
    if (typeof pf !== 'undefined' && pf) pf.holdFollow = true;
    psg.lastMat = mat.id;
    if (!r.ok){ banner('Almost! Try the ' + mat.name + ' again.'); return true; }
    psg.sv = r.state; t297Save(PsRules.PS_KEY, psg.sv);
    t297Note('ps-trick'); t297Ach('ps-teach');
    banner((r.first ? 'Learned! ' : 'Nailed it! ') + mat.emoji + ' ' + mat.name);
    return true;
  }
  function psDrivePet(dt){
    if (!psg) return;
    psAttachPet();
    const M = psPetMesh();
    if (!M || !M.g) return;
    if (M.inner){ M.g.rotation.x = 0; M.g.rotation.z = 0; }
    if (psg.busy && PsRules && PsRules.psTrickPose){
      const b = psg.busy;
      const pose = PsRules.psTrickPose(b.id, b.t, b.dur);
      const y = (b.y || 0) + (pose.hop || 0);
      M.g.position.set(b.x, y, b.z);
      M.g.rotation.y = pose.yaw || 0;
      if (typeof animPet === 'function') animPet(M, pose.act, 0, dt, (typeof worldT !== 'undefined' ? worldT : b.t));
      if (pose.roll){ if (M.inner) M.inner.rotation.z = pose.roll; else M.g.rotation.z = pose.roll; }
      if (psg.useFollow && typeof pf !== 'undefined' && pf && pf.pet){ pf.pet.x = b.x; pf.pet.y = y; pf.pet.z = b.z; pf.pet.sp = 0; pf.pet.face = pose.yaw || 0; }
      return;
    }
    if (psg.useFollow) return;
    const face = (typeof P !== 'undefined' && P) ? (P.face || 0) : 0;
    const tx = P.x - Math.sin(face) * 1.55, tz = P.z - Math.cos(face) * 1.55;
    const dx = tx - M.g.position.x, dz = tz - M.g.position.z, dd = Math.hypot(dx, dz);
    let sp = 0;
    if (dd > 0.35){
      const v = Math.min(7, dd * 4);
      M.g.position.x += dx / dd * v * dt;
      M.g.position.z += dz / dd * v * dt;
      M.g.rotation.y = Math.atan2(dx, dz);
      sp = v;
    }
    M.g.position.y = 0;
    if (typeof animPet === 'function') animPet(M, sp > 0.6 ? 1 : 0, sp, dt, (typeof worldT !== 'undefined' ? worldT : 0));
  }
  function pshowAct(){
    if (!psg || !PsRules) return false;
    if (typeof spwAct === 'function' && (spwNear() || (psg.photos && psg.photos.open)) && spwAct()) return true;
    if (psg.show) return true;
    if (psg.farm && psg.farm.run.show) return true;
    if (psFarmAct()) return true;
    if (psg.trick && psg.trick.run && psg.trick.run.on){ ptcHitCurrent(); return true; }
    if (ptcAct()) return true;
    if (psg.runway && psg.runway.run && psg.runway.run.on && psg.runway.run.phase === 'walk'){ if (prwAct()) return true; }
    if (prwAct()) return true;
    const mat = psMatNear();
    if (mat){
      if (psg.busy) psg.busy = null;
      return psStartPractice(mat);
    }
    if (t297Near(0, -6, 3.2)){
      const known = psKnown();
      if (!known.length){ banner('Teach a trick on a practice mat first!'); return true; }
      psg.show = true; psg.routine = known.slice(); psg.qs = []; psg.step = 0; psg.t = 0; psg.votes = {};
      psg.busy = {kind:'show', id: psg.routine[0], t:0, dur:1.6, x:0, z:-7.2, y:0, step:0};
      psg.holdFollow = true; if (typeof pf !== 'undefined' && pf) pf.holdFollow = true;
      banner('Showtime! ' + (psg.pet.n || psg.pet.name) + ' will perform ' + known.length + ' trick' + (known.length>1?'s':'') + '!');
      if (mp.on){ t297BindOverlays(); t297OverlayShow('psVoteBox', true); }
      return true;
    }
    banner('Practice on a mat, or walk onto the stage to perform.');
    return true;
  }
  function psCastVote(n){
    if (!psg || !PsRules) return;
    const v = PsRules.psCleanVote(n);
    if (v == null) return;
    const uid = (typeof mp !== 'undefined' && mp && mp.me) ? String(mp.me) : 'me';
    psg.votes[uid] = v;
    try {
      if (typeof mpSend === 'function') mpSend({t:'ps', a:'vote', n:v});
    } catch (e){}
    banner('Your score: ' + v + '/10');
  }
  function psFromNet(g, d){
    if (!psg || !d || d.t !== 'ps') return;
    if (d.a === 'vote'){
      const v = PsRules.psCleanVote(d.n);
      if (v == null) return;
      const uid = String((g && g.uid) || 'friend');
      psg.votes[uid] = v;
    }
  }
  function psFinish(){
    if (!psg || !PsRules) return;
    try { if (typeof spwArmSnap === 'function') spwArmSnap('Talent Show', 'Talent Show moment'); } catch (e){}
    const votes = Object.keys(psg.votes).map(k => psg.votes[k]);
    const judged = PsRules.psJudge(psg.routine, psg.qs, votes);
    const rec = PsRules.psRecord(psg.sv, judged);
    psg.show = false;
    if (rec.ok){
      psg.sv = rec.state; t297Save(PsRules.PS_KEY, psg.sv);
      t297Pay(rec.coins, rec.ribbon.emoji + ' ' + rec.ribbon.name + ' · ' + rec.score + '/10');
      t297Note('ps-show'); t297Ach('ps-show');
      if (rec.ribbon.id === 'gold') t297Ach('ps-gold');
      t297Board('ps-best', psg.sv.best);
    }
    const el=document.getElementById('psVoteBox'); if (el) el.classList.remove('show');
  }
  function psUpdate(dt){
    if (!psg) return;
    try { if (typeof spwTickHud === 'function') spwTickHud(); } catch (e){}
    if (prwUpdate(dt)) return;
    if (ptcUpdate(dt)) return;
    if (psFarmUpdate(dt)){ if (psg.busy){ psg.busy.t += dt; if (psg.busy.t >= psg.busy.dur) psg.busy = null; } if (!psg.busy){ psg.holdFollow = false; if (typeof pf !== 'undefined' && pf) pf.holdFollow = false; } psDrivePet(dt); return; }
    if (psg.show){
      psg.holdFollow = true; if (typeof pf !== 'undefined' && pf) pf.holdFollow = true;
      psg.t += dt;
      if (psg.busy && psg.busy.kind === 'show') psg.busy.t += dt;
      const cur = psg.routine[psg.step];
      if (!psg.busy || psg.busy.step !== psg.step){
        psg.busy = {kind:'show', id: cur, t:0, dur:1.6, x:0, z:-7.2, y:0, step: psg.step};
      }
      psDrivePet(dt);
      if (psg.t > 1.6){
        psg.qs.push(0.7 + Math.random()*0.3);
        psg.step += 1; psg.t = 0;
        if (psg.step >= psg.routine.length){ psg.busy = null; psg.holdFollow = false; if (typeof pf !== 'undefined' && pf) pf.holdFollow = false; psFinish(); }
        else {
          psg.busy = {kind:'show', id: psg.routine[psg.step], t:0, dur:1.6, x:0, z:-7.2, y:0, step: psg.step};
          banner('Next trick: ' + (PsRules.psTrick(psg.routine[psg.step])||{}).emoji);
        }
      } else t297Hud('Performing ' + ((PsRules.psTrick(cur)||{}).name || 'a trick') + '...', '');
      return;
    }
    const mat = psMatNear();
    if (mat){
      if (!psg.busy && psg.lastMat !== mat.id) psStartPractice(mat);
      t297Hud('Watch ' + (psg.pet.n || psg.pet.name || 'your pal') + ' do ' + mat.name + ' — or press Practice again.', (mat.emoji || '🐾') + ' Practice');
    } else {
      psg.lastMat = null;
      if (!psg.busy){ psg.holdFollow = false; if (typeof pf !== 'undefined' && pf) pf.holdFollow = false; }
      if (t297Near(0, -6, 3.2)) t297Hud('Start a show with the tricks you taught!', '🎭 Show');
      else t297Hud('Step on a practice mat and your pet will do the trick.', '');
    }
    if (psg.busy){
      psg.busy.t += dt;
      if (psg.busy.t >= psg.busy.dur) psg.busy = null;
    }
    psDrivePet(dt);
  }
  /* ===== GB-7: 🌾 Little Ones Ring — farm babies class at the Pet Talent Show ===== */
  const PSF_GATE = {x:17.2, z:-5.2}, PSF_GROOM = {x:17.2, z:5.0}, PSF_RING = {x:23.2, z:0, r:3.0};
  function psFarmBuild(){
    if (!psg || typeof FarmShowRules === 'undefined') return;
    const FR = FarmShowRules;
    const sv = FR.fbLoad(typeof load === 'function' ? load(FR.FB_KEY, null) : null);
    const babies = FR.fbBabies(psg.pets);
    psg.farm = {sv, babies, run: FR.fbNewRun(), mesh: null, meshFor: null, bow: null, fx: [], t: 0, st: 0, step: 0, qs: [], judges: [], scoreLabs: [], hidPf: false};
    const keep = m => t297Keep(psg, m);
    const box = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({color: c})); m.position.set(x, y, z); scene.add(m); return keep(m); };
    const cyl = (r1, r2, h, c, x, y, z, seg) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg || 10), new THREE.MeshLambertMaterial({color: c})); m.position.set(x, y, z); scene.add(m); return keep(m); };
    plat(22, 0, 0, 16, 18, '#eadfb2', 0.2);                 // straw floor joined to the show hall
    // the show ring: straw circle with a white post-and-rail fence and a gap facing the hall
    cyl(PSF_RING.r, PSF_RING.r, 0.05, '#f2d77a', PSF_RING.x, 0.03, PSF_RING.z, 28);
    for (let i = 0; i < 16; i++){
      const a = i / 16 * Math.PI * 2; if (Math.cos(a) < -0.8) continue;   // opening on the hall side
      cyl(0.07, 0.07, 0.8, '#ffffff', PSF_RING.x + Math.cos(a) * (PSF_RING.r + 0.5), 0.4, PSF_RING.z + Math.sin(a) * (PSF_RING.r + 0.5), 6);
    }
    keep(t297Lab('🌾 Little Ones Ring', PSF_RING.x + 1.2, 5.6, PSF_RING.z, 'rgba(70,110,40,.92)'));
    { const ar = t297Lab('🌾 Farm babies ring →', 12.4, 3.0, -1.6, 'rgba(70,110,40,.92)'); if (ar) ar.scale.multiplyScalar(0.6); keep(ar); }
    // baby gate (pick which farm baby to enter)
    box(2.6, 0.9, 0.12, '#c8955a', PSF_GATE.x, 0.45, PSF_GATE.z - 1.0);
    box(0.12, 0.9, 2.0, '#c8955a', PSF_GATE.x - 1.3, 0.45, PSF_GATE.z);
    box(0.12, 0.9, 2.0, '#c8955a', PSF_GATE.x + 1.3, 0.45, PSF_GATE.z);
    keep(t297Lab('🍼 Pick a farm baby', PSF_GATE.x, 2.3, PSF_GATE.z - 0.6));
    // grooming table with a bubble tub and a brush
    box(2.2, 0.12, 1.3, '#f4f1e6', PSF_GROOM.x + 0.6, 0.78, PSF_GROOM.z);
    [[-0.4, -0.5], [-0.4, 0.5], [1.6, -0.5], [1.6, 0.5]].forEach(([dx, dz]) => box(0.1, 0.78, 0.1, '#9a6a3a', PSF_GROOM.x + dx, 0.39, PSF_GROOM.z + dz));
    cyl(0.42, 0.34, 0.36, '#8ecae6', PSF_GROOM.x - 1.3, 0.2, PSF_GROOM.z + 0.2);
    box(0.5, 0.08, 0.16, '#ff8fab', PSF_GROOM.x + 1.4, 0.88, PSF_GROOM.z - 0.4);
    keep(t297Lab('🪮 Grooming table', PSF_GROOM.x, 2.4, PSF_GROOM.z + 0.6));
    // three judges at a little table, facing the ring
    box(1.2, 0.8, 6.6, '#6b4aa0', 28.2, 0.4, 0);
    const looks = [
      {body:'girl', head:'#f1c27d', shirt:'#f4a259', pants:'#5b8e3a', pantsPat:'skirt', hair:'bun', hairColor:'#c0762b', face:'smile', hat:'none'},
      {body:'boy', head:'#c68642', shirt:'#3a5a8a', pants:'#2b2b33', hair:'short', hairColor:'#2b1a10', face:'smile', hat:'tophat'},
      {head:'#e0ac69', shirt:'#ff8fc8', pants:'#6b4aa0', hair:'pigtails', hairColor:'#7a3d14', face:'smile', hat:'flower'}
    ];
    FR.FB_JUDGES.forEach((j, i) => {
      const z = -2.4 + i * 2.4, x = 29.3;
      let m = null;
      try { m = buildPlayer(Object.assign({}, typeof DEF !== 'undefined' ? DEF : {}, looks[i])); m.g.position.set(x, 0.05, z); m.g.rotation.y = Math.atan2(PSF_RING.x - x, PSF_RING.z - z); scene.add(m.g); keep(m.g); } catch (e){ box(0.6, 1.6, 0.5, '#f6d2b0', x, 0.8, z); }
      { const jl = t297Lab(j.emoji + ' ' + j.name.replace('Judge ', '').split(' ')[0], x, 3.5 + (i % 2) * 0.45, z, 'rgba(40,20,70,.92)'); if (jl) jl.scale.multiplyScalar(0.55); keep(jl); }
      psg.farm.judges.push({id: j.id, x, z, m});
    });
    psFarmMesh();
  }
  function psFarmPet(){ const F = psg && psg.farm; return F && F.babies.length ? F.babies[(F.run.pick | 0) % F.babies.length] : null; }
  function psFarmMesh(){
    const F = psg && psg.farm; if (!F) return null;
    const pet = psFarmPet();
    if (F.mesh && F.meshFor === pet) return F.mesh;
    if (F.mesh && F.mesh.g){ try { if (F.mesh.g.parent) F.mesh.g.parent.remove(F.mesh.g); } catch (e){} }
    F.mesh = null; F.bow = null; F.meshFor = pet;
    if (!pet || typeof buildPet !== 'function') return null;
    const kind = (typeof PET_KINDS !== 'undefined' && PET_KINDS[pet.k]) ? pet.k : 'chick';
    let m = null;
    try { m = buildPet(kind, pet.c | 0, 2); } catch (e){ m = null; }
    if (!m || !m.g) return null;
    try { const tag = label('🐾 ' + (pet.n || pet.name || 'Baby'), 'rgba(90,140,50,.92)', '#fff', 220); if (tag){ tag.scale.multiplyScalar(0.5); tag.position.y = (m.top || 1.0) + 0.45; m.g.add(tag); } } catch (e){}
    m.g.position.set(PSF_GROOM.x + 0.6, 0.84, PSF_GROOM.z);
    scene.add(m.g); t297Keep(psg, m.g); F.mesh = m;
    return m;
  }
  function psFarmBow(on){
    const F = psg && psg.farm; if (!F || !F.mesh) return;
    if (on && !F.bow){
      const g = new THREE.Group(), mt = new THREE.MeshLambertMaterial({color: '#ff4d94'});
      [-1, 1].forEach(k => { const l = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 6), mt); l.rotation.z = k * Math.PI / 2; l.position.x = k * 0.1; g.add(l); });
      g.add(new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), mt));
      g.position.set(0, (F.mesh.top || 0.8) + 0.02, 0.05); F.mesh.g.add(g); F.bow = g;
    } else if (!on && F.bow){ try { F.mesh.g.remove(F.bow); } catch (e){} F.bow = null; }
  }
  function psFarmFx(kind){
    const F = psg && psg.farm; if (!F || !F.mesh) return;
    const p = F.mesh.g.position, col = kind === 'bath' ? '#dff4ff' : kind === 'brush' ? '#fff3a8' : '#ffb3d9';
    for (let i = 0; i < 8; i++){
      const s = new THREE.Mesh(new THREE.SphereGeometry(kind === 'bath' ? 0.12 : 0.06, 6, 4), new THREE.MeshBasicMaterial({color: col, transparent: true, opacity: 0.85}));
      s.position.set(p.x + Math.cos(i) * 0.4, p.y + 0.3 + (i % 3) * 0.15, p.z + Math.sin(i) * 0.4); scene.add(s); t297Keep(psg, s);
      F.fx.push({m: s, t: 0, vy: 0.5 + (i % 3) * 0.2});
    }
  }
  function psFarmZone(){ return !!(psg && psg.farm && P && P.x > 14.2); }
  function psFarmWhere(){
    if (t297Near(PSF_GATE.x, PSF_GATE.z, 2.0)) return 'gate';
    if (t297Near(PSF_GROOM.x, PSF_GROOM.z, 2.1)) return 'groom';
    if (t297Near(PSF_RING.x, PSF_RING.z, PSF_RING.r + 0.6)) return 'ring';
    return '';
  }
  function psFarmAct(){
    const F = psg && psg.farm; if (!F) return false;
    if (F.run.show) return true;
    if (!psFarmZone()) return false;
    const FR = FarmShowRules, at = psFarmWhere(), pet = psFarmPet();
    if (!F.babies.length){ banner('🍼 Adopt a little one at Honeymeadow Farm (Afterbell School field trip) — then bring them to the Little Ones Ring!'); return true; }
    if (at === 'gate'){
      const r = FR.fbPick(F.run, F.babies, 1);
      if (r.ok){ psFarmBow(false); psFarmMesh(); banner('🍼 ' + (r.pet.n || 'Your baby') + ' is up next! Groom them at the table, then come to the ring.'); }
      return true;
    }
    if (at === 'groom'){
      const r = FR.fbGroom(F.run);
      if (!r.ok){ banner(r.why === 'done' ? '✨ ' + (pet.n || 'Your baby') + ' is all groomed — step into the ring for the show!' : 'Wait for the show to finish.'); return true; }
      psFarmFx(r.step.id); if (r.step.id === 'bow') psFarmBow(true);
      try { if (typeof SND !== 'undefined' && SND.coin) SND.coin(); } catch (e){}
      banner(r.step.emoji + ' ' + r.step.line + (r.done ? '  Ready for the ring!' : '  (' + r.left + ' more)'));
      return true;
    }
    if (at === 'ring'){
      let known = [];
      try { known = PsRules.psKnown(psg.sv, PsRules.psPetId ? PsRules.psPetId(pet) : (pet.id || pet.n)); } catch (e){}
      const r = FR.fbStart(F.run, pet, known);
      if (!r.ok){ banner(r.why === 'groom' ? '🪮 Groom ' + (pet.n || 'your baby') + ' at the table first (' + r.need + ' step' + (r.need > 1 ? 's' : '') + ' left).' : 'The judges are getting ready…'); return true; }
      F.st = 0; F.step = 0; F.qs = [];
      psFarmScores(null);
      const sig = FR.fbTrickName(r.routine[0]);
      banner('🌾 Showtime in the Little Ones Ring! ' + (pet.n || 'Your baby') + ' starts with ' + sig.emoji + ' ' + sig.name + '!');
      return true;
    }
    banner('🌾 Pick a baby at the gate, groom them at the table, then show them in the ring!');
    return true;
  }
  function psFarmScores(judged){
    const F = psg && psg.farm; if (!F) return;
    (F.scoreLabs || []).forEach(l => { try { if (l && l.parent) l.parent.remove(l); } catch (e){} });
    F.scoreLabs = [];
    if (!judged) return;
    judged.judges.forEach((j, i) => { const J = F.judges[i]; if (!J) return; const l = t297Lab('⭐ ' + j.score, J.x - 1.0, 2.5, J.z, 'rgba(255,170,40,.95)'); if (l){ l.scale.multiplyScalar(0.55); t297Keep(psg, l); F.scoreLabs.push(l); } });
    const rl = t297Lab(judged.ribbon.emoji + ' ' + judged.ribbon.name, PSF_RING.x, 2.2, PSF_RING.z, 'rgba(255,111,181,.95)'); if (rl){ rl.scale.multiplyScalar(0.6); t297Keep(psg, rl); F.scoreLabs.push(rl); }
  }
  function psFarmFinish(){
    const F = psg && psg.farm; if (!F) return;
    const FR = FarmShowRules, pet = psFarmPet();
    const judged = FR.fbJudge(F.run, F.qs);
    const rec = FR.fbRecord(F.sv, F.run, judged, Date.now());
    F.run.show = false;
    psFarmBow(false);
    if (!rec.ok) return;
    F.sv = rec.state; t297Save(FR.FB_KEY, F.sv);
    try { if (typeof spwArmSnap === 'function') spwArmSnap('Little Ones Ring', 'Little Ones moment'); } catch (e){}
    psFarmScores(judged);
    const head = rec.ribbon.emoji + ' ' + (pet && pet.n || 'Your baby') + ' won the ' + rec.ribbon.name + ' · ' + rec.score + '/10';
    if (rec.coins) t297Pay(rec.coins, head);
    else banner(head + ' — what a star! (Today\'s ring coins are all handed out — ribbons still count.)');
    t297Note('ps-show');
  }
  function psFarmUpdate(dt){
    const F = psg && psg.farm; if (!F) return false;
    F.t += dt;
    F.fx = F.fx.filter(f => { f.t += dt; f.m.position.y += f.vy * dt; if (f.m.material) f.m.material.opacity = Math.max(0, 0.85 - f.t); if (f.t > 0.9){ try { if (f.m.parent) f.m.parent.remove(f.m); } catch (e){} return false; } return true; });
    const M = psFarmMesh();
    // Hide the follow-along copy of the same baby while it is in the ring area, so there are never two.
    const same = M && typeof pf !== 'undefined' && pf && pf.pet && pf.pet.m && pf.pet.m.g && psg.pets[0] === F.meshFor;
    const hide = !!(same && (psFarmZone() || F.run.show));
    if (same){ pf.pet.m.g.visible = !hide; F.hidPf = hide; }
    if (psg.show) return false;
    if (F.run.show){
      const FR = FarmShowRules, cur = F.run.routine[F.step], dur = 1.8;
      F.st += dt;
      if (M && M.g){
        const pose = PsRules.psTrickPose(FR.fbPoseOf(cur), F.st, dur);
        M.g.position.set(PSF_RING.x, pose.hop || 0, PSF_RING.z);
        M.g.rotation.set(0, (pose.yaw || 0) + Math.PI / 2, 0);
        if (typeof animPet === 'function') animPet(M, pose.act, 0, dt, F.t);
        if (pose.roll){ if (M.inner) M.inner.rotation.z = pose.roll; else M.g.rotation.z = pose.roll; }
      }
      if (F.st >= dur){
        F.qs.push(0.7 + Math.random() * 0.3); F.step += 1; F.st = 0;
        if (M && M.inner) M.inner.rotation.z = 0;
        if (F.step >= F.run.routine.length){ psFarmFinish(); }
        else { const n = FR.fbTrickName(F.run.routine[F.step]); banner('Next: ' + n.emoji + ' ' + n.name); }
      }
      const n = FR.fbTrickName(cur || '');
      t297Hud('🌾 ' + ((psFarmPet() || {}).n || 'Your baby') + ' is doing ' + n.emoji + ' ' + n.name + ' for the judges…', '');
      return true;
    }
    if (M && M.g){
      M.g.position.set(PSF_GROOM.x + 0.6, 0.84 + Math.abs(Math.sin(F.t * 2.2)) * 0.04, PSF_GROOM.z);
      M.g.rotation.set(0, Math.atan2(P.x - M.g.position.x, P.z - M.g.position.z), 0);
      if (M.inner) M.inner.rotation.z = 0;
      if (typeof animPet === 'function') animPet(M, 0, 0, dt, F.t);
    }
    if (!psFarmZone()) return false;
    const at = psFarmWhere(), pet = psFarmPet(), nm = (pet && pet.n) || 'your baby';
    if (!F.babies.length) t297Hud('Adopt a farm baby at Honeymeadow Farm to enter the Little Ones Ring.', at ? '🍼 Look' : '');
    else if (at === 'gate') t297Hud('Up now: ' + nm + '. Press again to pick another farm baby (' + F.babies.length + ').', '🍼 Next baby');
    else if (at === 'groom') t297Hud(F.run.groom.length >= 3 ? nm + ' is groomed and ready for the ring!' : 'Groom ' + nm + ': ' + FarmShowRules.FB_GROOM.map(s => (F.run.groom.indexOf(s.id) >= 0 ? '✅' : s.emoji) + ' ' + s.name).join(' · '), F.run.groom.length >= 3 ? '' : (FarmShowRules.FB_GROOM[F.run.groom.length].emoji + ' ' + FarmShowRules.FB_GROOM[F.run.groom.length].name));
    else if (at === 'ring') t297Hud(F.run.groom.length >= 3 ? 'Show ' + nm + ' to the three judges!' : 'Groom ' + nm + ' at the table before the show.', '🌾 Show');
    else t297Hud('🌾 Little Ones Ring: pick a baby at the gate, groom at the table, then show in the ring.', '');
    return true;
  }
  function psFarmStop(){
    const F = psg && psg.farm; if (!F) return;
    if (F.hidPf && typeof pf !== 'undefined' && pf && pf.pet && pf.pet.m && pf.pet.m.g) pf.pet.m.g.visible = true;
    psFarmScores(null);
  }
  if (typeof window !== 'undefined') window.psFarmDebug = {
    state(){ const F = psg && psg.farm; return F ? {babies: F.babies.map(b => b.n + ':' + b.k), pick: F.run.pick, groom: F.run.groom.slice(), show: F.run.show, paid: F.run.paid, step: F.step, sv: F.sv, mesh: !!F.mesh} : null; },
    go(where){ const t = {gate: PSF_GATE, groom: PSF_GROOM, ring: PSF_RING}[where]; if (t && P){ P.x = t.x - (where === 'ring' ? 3.1 : 0); P.z = t.z + (where === 'ring' ? 0 : 1.2); P.y = 0.5; P.vx = P.vz = 0; } },
    view(){ if (P){ P.x = 14.8; P.z = 0.2; P.y = 0.5; } if (typeof cam !== 'undefined' && cam){ cam.yaw = -Math.PI / 2; cam.pitch = 0.22; cam.dist = 9; } },
    fast(){ const F = psg && psg.farm; if (F && F.run.show) F.st = 99; }
  };


  /* ===== GB-22: 🌟 Pet Trick Contest — Hazel, Otto and Juniper score a rhythm routine ===== */
  const PTC_STAGE = {x:-22.2, z:0}, PTC_GATE = {x:-16.2, z:6.2};
  function ptcBuild(){
    if (!psg || typeof TrickContestRules === 'undefined') return;
    const TR = TrickContestRules;
    const sv = TR.ptcLoad(typeof load === 'function' ? load(TR.PTC_KEY, null) : null);
    const pets = TR.ptcPickPets(psg.pets);
    psg.trick = {sv, pets, pick: 0, run: TR.ptcNewRun(), judges: [], scoreLabs: [], pose: null, poseT: 0, flash: 0};
    const keep = m => t297Keep(psg, m);
    const box = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({color: c})); m.position.set(x, y, z); scene.add(m); return keep(m); };
    const cyl = (r1, r2, h, c, x, y, z, seg) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg || 12), new THREE.MeshLambertMaterial({color: c})); m.position.set(x, y, z); scene.add(m); return keep(m); };
    plat(-22, 0, 0, 16, 18, '#f3e6ff', 0.2);
    // spotlight stage
    cyl(3.1, 3.1, 0.16, '#f7e27a', PTC_STAGE.x, 0.12, PTC_STAGE.z, 28);
    cyl(0.6, 1.6, 0.04, '#fff6c2', PTC_STAGE.x, 0.22, PTC_STAGE.z, 16);
    box(0.2, 4.4, 0.2, '#6b4aa0', PTC_STAGE.x, 2.4, PTC_STAGE.z - 3.4);
    cyl(0.7, 0.9, 0.16, '#ffe566', PTC_STAGE.x, 4.7, PTC_STAGE.z - 3.4, 12);
    keep(t297Lab('🌟 Trick Contest', PTC_STAGE.x, 5.5, PTC_STAGE.z, 'rgba(80,40,120,.92)'));
    { const ar = t297Lab('🌟 Trick Contest ←', -12.4, 3.0, -1.6, 'rgba(80,40,120,.92)'); if (ar) ar.scale.multiplyScalar(0.6); keep(ar); }
    box(2.2, 0.9, 0.12, '#c9a0e8', PTC_GATE.x + 1.0, 0.45, PTC_GATE.z - 1.1);
    box(0.12, 0.9, 2.0, '#c9a0e8', PTC_GATE.x + 0.0, 0.45, PTC_GATE.z);
    psg.trick.gateLab = keep(t297Lab('🐾 Pick a pal', PTC_GATE.x, 2.3, PTC_GATE.z - 0.5));
    box(1.2, 0.8, 6.6, '#3d2a62', -27.6, 0.4, 0);
    const looks = [
      {body:'girl', head:'#f1c27d', shirt:'#c0762b', pants:'#5b3a1a', pantsPat:'skirt', hair:'bun', hairColor:'#5a2e0c', face:'smile', hat:'none'},
      {body:'boy', head:'#e0ac69', shirt:'#1d2340', pants:'#f4fbff', hair:'short', hairColor:'#1d2340', face:'smile', hat:'none'},
      {body:'girl', head:'#f1c27d', shirt:'#2f8f4a', pants:'#3a5a2a', pantsPat:'skirt', hair:'pigtails', hairColor:'#7a3d14', face:'smile', hat:'flower'}
    ];
    TR.PTC_JUDGES.forEach((j, i) => {
      const z = -2.4 + i * 2.4, x = -28.6;
      let m = null;
      try { m = buildPlayer(Object.assign({}, typeof DEF !== 'undefined' ? DEF : {}, looks[i] || looks[0])); m.g.position.set(x, 0.05, z); m.g.rotation.y = Math.atan2(PTC_STAGE.x - x, PTC_STAGE.z - z); scene.add(m.g); keep(m.g); } catch (e){ box(0.6, 1.6, 0.5, '#f6d2b0', x, 0.8, z); }
      { const jl = t297Lab(j.emoji + ' ' + j.name.replace('Judge ', ''), x, 3.5 + (i % 2) * 0.45, z, 'rgba(40,20,70,.92)'); if (jl) jl.scale.multiplyScalar(0.55); keep(jl); }
      psg.trick.judges.push({id: j.id, x, z, m});
    });
    ptcBind();
  }
  function ptcStop(){
    ptcPad(false);
    ptcScores(null);
    try { const root = document.getElementById('obby') || document.body; if (root && root.classList) root.classList.remove('ptcon'); } catch (e){}
  }
  function ptcBind(){
    const pad = document.getElementById('ptcPad');
    if (pad && !pad.__ptc){
      pad.__ptc = true;
      pad.addEventListener('click', ev => {
        const b = ev.target && ev.target.closest ? ev.target.closest('[data-ptc]') : null;
        if (!b) return;
        ev.preventDefault(); ev.stopPropagation();
        ptcHitCurrent(b.getAttribute('data-ptc'));
      });
    }
  }
  function ptcZone(){ return !!(psg && psg.trick && P && P.x < -14.2); }
  function ptcPet(){
    const T = psg && psg.trick; if (!T) return TrickContestRules.ptcStarter();
    const list = T.pets || [];
    return list.length ? list[(T.pick | 0) % list.length] : TrickContestRules.ptcStarter();
  }
  function ptcPad(on){
    const el = document.getElementById('ptcPad');
    if (el){ if (on) el.classList.add('show'); else el.classList.remove('show'); }
    try { const root = document.getElementById('obby') || document.body; if (root && root.classList) root.classList.toggle('ptcon', !!on); } catch (e){}
    const T = psg && psg.trick;
    if (T && T.gateLab) T.gateLab.visible = !on;
  }
  function ptcPaint(){
    const T = psg && psg.trick, TR = TrickContestRules;
    if (!T || !TR) return;
    const prompt = document.getElementById('ptcPrompt');
    const p = TR.ptcPrompt(T.run);
    if (prompt){
      if (p){
        const hit = Math.round((0.5 - Math.abs(p.u - 0.5)) * 200);
        prompt.innerHTML = '<b>' + p.trick.emoji + ' ' + p.trick.name + '</b>  ·  ' + (p.step + 1) + '/' + p.total + (p.combo ? ('  ·  🔥 ' + p.combo) : '') + '<i style="width:' + Math.max(8, hit) + '%"></i>';
        prompt.classList.add('show');
      } else prompt.classList.remove('show');
    }
  }
  function ptcScores(judged){
    const T = psg && psg.trick; if (!T) return;
    (T.scoreLabs || []).forEach(l => { try { if (l && l.parent) l.parent.remove(l); } catch (e){} });
    T.scoreLabs = [];
    if (!judged) return;
    judged.judges.forEach((j, i) => {
      const J = T.judges[i]; if (!J) return;
      const l = t297Lab('⭐ ' + j.score, J.x + 1.0, 2.6, J.z, 'rgba(255,170,40,.95)');
      if (l){ l.scale.multiplyScalar(0.55); t297Keep(psg, l); T.scoreLabs.push(l); }
    });
    const rl = t297Lab(judged.ribbon.emoji + ' ' + judged.ribbon.name, PTC_STAGE.x, 2.4, PTC_STAGE.z, 'rgba(255,111,181,.95)');
    if (rl){ rl.scale.multiplyScalar(0.7); t297Keep(psg, rl); T.scoreLabs.push(rl); }
  }
  function ptcAct(){
    const T = psg && psg.trick; if (!T || typeof TrickContestRules === 'undefined') return false;
    if (T.run && T.run.on){ ptcHitCurrent(); return true; }
    if (!ptcZone()) return false;
    const TR = TrickContestRules;
    if (t297Near(PTC_GATE.x, PTC_GATE.z, 2.1)){
      if (!T.pets.length){ banner('🐰 Stage Pal will perform with you today — bring a pal from Adopt a Pet next time!'); return true; }
      T.pick = ((T.pick | 0) + 1) % T.pets.length;
      const pet = ptcPet();
      psg.pet = pet;
      try { psAttachPet(); } catch (e){}
      banner('🐾 ' + TR.ptcPetName(pet) + ' is ready for the Trick Contest!');
      return true;
    }
    if (t297Near(PTC_STAGE.x, PTC_STAGE.z, 3.2)){
      const pet = ptcPet();
      const r = TR.ptcStart(T.run, pet, Date.now());
      if (!r.ok){ banner('The judges are getting ready…'); return true; }
      psg.pet = pet;
      T.pose = null; T.poseT = 0; T.flash = 0;
      ptcScores(null);
      ptcPad(true);
      ptcPaint();
      banner('🌟 Showtime! ' + TR.ptcPetName(pet) + ' — hit ' + r.trick.emoji + ' ' + r.trick.name + ' when the beat is in the middle!');
      t297Hud('Hit ' + r.trick.emoji + ' ' + r.trick.name + ' in time!', r.trick.emoji + ' ' + r.trick.name);
      return true;
    }
    banner('🌟 Pick a pal at the gate, then walk onto the spotlight to start the Trick Contest!');
    return true;
  }
  function ptcHitCurrent(id){
    const T = psg && psg.trick; if (!T || typeof TrickContestRules === 'undefined') return false;
    if (!T.run || !T.run.on) return false;
    const TR = TrickContestRules;
    const r = TR.ptcHit(T.run, id);
    if (!r.ok) return false;
    T.pose = r.hit.id; T.poseT = 0; T.flash = 0.35;
    const word = r.hit.tag === 'perfect' ? 'Perfect!' : r.hit.tag === 'great' ? 'Great!' : r.hit.tag === 'good' ? 'Nice!' : r.hit.tag === 'oops' ? 'Almost — that was a different trick!' : 'A little early!';
    if (r.done){
      ptcFinish();
    } else {
      banner((r.trick ? r.trick.emoji : '✨') + ' ' + word + (r.combo > 1 ? ('  🔥 combo ' + r.combo) : '') + (r.next ? ('  ·  Next: ' + r.next.emoji + ' ' + r.next.name) : ''));
      t297Hud('Next: ' + (r.next ? (r.next.emoji + ' ' + r.next.name) : 'Judges!'), r.next ? (r.next.emoji + ' ' + r.next.name) : '🌟');
    }
    ptcPaint();
    return true;
  }
  function ptcFinish(){
    const T = psg && psg.trick, TR = TrickContestRules; if (!T || !TR) return;
    const judged = TR.ptcJudge(T.run);
    const rec = TR.ptcRecord(T.sv, T.run, judged, Date.now());
    ptcPad(false);
    if (judged.ok) ptcScores(judged);
    if (rec.ok){
      T.sv = rec.state; t297Save(TR.PTC_KEY, T.sv);
      const head = rec.ribbon.emoji + ' ' + rec.ribbon.name + ' · ' + rec.score + '/10';
      if (rec.coins) t297Pay(rec.coins, head);
      else banner(head + (rec.capped ? '  The judges have handed out the contest coins for today — come back tomorrow!' : ''));
    } else if (judged.ok){
      banner(judged.ribbon.emoji + ' ' + judged.ribbon.name + ' · ' + judged.score + '/10');
    }
    try { if (typeof spwArmSnap === 'function') spwArmSnap('Trick Contest', 'Trick Contest moment'); } catch (e){}
    judged.judges.forEach(j => { try { banner(j.line); } catch (e){} });
    if (judged.judges[0]) banner(judged.judges.map(j => j.emoji + ' ' + j.score).join('   ') + '  ·  ' + (judged.ribbon ? judged.ribbon.emoji : ''));
    t297Hud('Walk back onto the spotlight to try again!', '🌟 Again');
  }
  function ptcDrive(dt){
    const T = psg && psg.trick; if (!T) return;
    psAttachPet();
    const M = psPetMesh();
    if (!M || !M.g) return;
    const pet = ptcPet();
    const onStage = !!(T.run && (T.run.on || T.pose));
    const x = onStage ? PTC_STAGE.x : (P.x - 1.2), z = onStage ? PTC_STAGE.z : (P.z + 0.2);
    if (T.pose && TrickContestRules.ptcPose){
      T.poseT = (T.poseT || 0) + dt;
      const pose = TrickContestRules.ptcPose(T.pose, T.poseT, 1.05);
      M.g.position.set(x, pose.hop || 0, z);
      M.g.rotation.y = pose.yaw || 0;
      if (typeof animPet === 'function') animPet(M, pose.act, 0, dt, T.poseT);
      if (pose.roll){ if (M.inner) M.inner.rotation.z = pose.roll; else M.g.rotation.z = pose.roll; }
      if (pose.pitch){ if (M.inner) M.inner.rotation.x = pose.pitch; else M.g.rotation.x = pose.pitch; }
      if (T.poseT > 1.05) T.pose = null;
      psg.holdFollow = true; if (typeof pf !== 'undefined' && pf) pf.holdFollow = true;
      return;
    }
    psg.holdFollow = false; if (typeof pf !== 'undefined' && pf) pf.holdFollow = false;
    if (psg.useFollow) return;
    M.g.position.set(x, 0, z);
    if (typeof animPet === 'function') animPet(M, 0, 0, dt, (typeof worldT !== 'undefined' ? worldT : 0));
  }
  function ptcUpdate(dt){
    const T = psg && psg.trick; if (!T || typeof TrickContestRules === 'undefined') return false;
    const running = !!(T.run && T.run.on);
    if (!running && !ptcZone()) { ptcPad(false); return false; }
    if (running){
      const before = T.run.step;
      TrickContestRules.ptcTick(T.run, dt);
      if (T.run.done){ ptcFinish(); }
      else if ((T.run.step | 0) !== before){
        const p = TrickContestRules.ptcPrompt(T.run);
        if (p){ banner('Next: ' + p.trick.emoji + ' ' + p.trick.name); t297Hud('Hit ' + p.trick.emoji + ' ' + p.trick.name + ' in time!', p.trick.emoji + ' ' + p.trick.name); }
      }
      ptcPaint();
      ptcPad(true);
    } else {
      const pet = ptcPet();
      if (t297Near(PTC_GATE.x, PTC_GATE.z, 2.1)) t297Hud('Pick who will perform: ' + TrickContestRules.ptcPetName(pet), '🐾 Next pal');
      else if (t297Near(PTC_STAGE.x, PTC_STAGE.z, 3.2)) t297Hud('Start the Trick Contest with ' + TrickContestRules.ptcPetName(pet) + '!', '🌟 Start');
      else t297Hud('🌟 Trick Contest: pick a pal, then walk onto the spotlight.', '');
    }
    ptcDrive(dt);
    return true;
  }
  if (typeof window !== 'undefined') window.ptcDebug = {
    state(){ const T = psg && psg.trick; return T ? {pick:T.pick, pets:(T.pets||[]).map(p => p.n || p.name), on:!!(T.run&&T.run.on), step:T.run&&T.run.step, done:!!(T.run&&T.run.done), sv:T.sv} : null; },
    go(where){ const t = {gate: PTC_GATE, stage: PTC_STAGE}[where] || PTC_STAGE; if (P){ P.x = t.x; P.z = t.z + (where === 'gate' ? 1.1 : 0); P.y = 0.5; P.vx = P.vz = 0; } if (typeof cam !== 'undefined' && cam){ cam.yaw = Math.PI / 2; cam.pitch = 0.28; cam.dist = 11; } },
    start(){ if (P){ P.x = PTC_STAGE.x; P.z = PTC_STAGE.z; P.y = 0.5; } ptcAct(); },
    hit(id){ ptcHitCurrent(id); },
    arm(){ const T = psg && psg.trick; if (T && T.run && T.run.on) T.run.beat = TrickContestRules.PTC_BEAT * 0.5; },
    perfect(){ const T = psg && psg.trick; if (!T || !T.run || !T.run.on) return; T.run.beat = TrickContestRules.PTC_BEAT * 0.5; ptcHitCurrent(TrickContestRules.ptcPrompt(T.run).trick.id); },
    finish(){ const T = psg && psg.trick; if (!T) return; while (T.run && T.run.on && !T.run.done){ T.run.beat = TrickContestRules.PTC_BEAT * 0.5; ptcHitCurrent(TrickContestRules.ptcPrompt(T.run).trick.id); } return T.sv; }
  };

  function pshowKey(e){
    if (!psg || e.repeat) return false;
    if (psg.photos && psg.photos.open){
      const c = e.code || e.key;
      if (c === 'Escape' || c === 'Esc' || c === 'KeyB'){ spwClose(); return true; }
      return true;
    }
    if (t297EatOverlayKey(e)) return true;
    if (psg.trick && psg.trick.run && psg.trick.run.on){
      if (e.code && /^Digit[1-6]$/.test(e.code)){ const t = TrickContestRules.PTC_TRICKS[+e.code.slice(-1) - 1]; if (t) ptcHitCurrent(t.id); return true; }
      if (e.code === 'Space' || e.code === 'KeyE' || e.code === 'KeyF' || e.key === 'e' || e.key === 'f'){ ptcHitCurrent(); return true; }
    }
    if (psg.runway && psg.runway.run && psg.runway.run.on){
      if (e.code && /^Digit[1-6]$/.test(e.code)){ const acc = PetRunwayRules.PRW_ACCESSORIES[+e.code.slice(-1) - 1]; if (acc) prwWearToggle(acc.id); return true; }
      if (e.code === 'Space' || e.code === 'KeyE' || e.code === 'KeyF' || e.key === 'e' || e.key === 'f'){ prwAct(); return true; }
    }
    if (e.code === 'KeyE' || e.code === 'KeyF' || e.key === 'e' || e.key === 'f'){ pshowAct(); return true; }
    if (e.code && /^Digit[1-9]$/.test(e.code) && psg.show && mp.on){ psCastVote(+e.code.slice(-1)); return true; }
    return false;
  }
  function pshowPad(jp){ if (!psg) return false; if (t297EatOverlayPad(jp)) return true; if (psg.trick && psg.trick.run && psg.trick.run.on && jp && (jp[0] || jp[2])){ if (!psg.trick._pad){ psg.trick._pad = true; ptcHitCurrent(); } return true; } if (psg.trick) psg.trick._pad = !!(jp && (jp[0] || jp[2])); if (psg.runway && psg.runway.run && psg.runway.run.on && jp && (jp[0] || jp[2])){ if (!psg.runway._pad){ psg.runway._pad = true; prwAct(); } return true; } if (psg.runway) psg.runway._pad = !!(jp && (jp[0] || jp[2])); if (jp && (jp[2] || jp[3])){ pshowAct(); return true; } return false; }


  /* ===== GB-26: 🐾 Pet Fashion Runway ===== */
  const PRW_GATE = {x:0, z:16.8}, PRW_STYLE = {x:3.4, z:18.6};
  const PRW_SPOTS_AT = [
    {id:'sparkle', x:0, z:20.8},
    {id:'twirl',   x:0, z:23.4},
    {id:'finale',  x:0, z:26.0}
  ];
  const PRW_JUDGE_AT = {x:0, z:28.8};
  function prwBuild(){
    if (!psg || typeof PetRunwayRules === 'undefined') return;
    const R = PetRunwayRules;
    const sv = R.prwLoad(typeof load === 'function' ? load(R.PRW_KEY, null) : null);
    psg.runway = {trash:[], sv, run: R.prwNewRun(), pick:0, pets: R.prwPickPets(psg.pets), mesh:null, acc:[], flash:null, confetti:[], t:0};
    const keep = m => { if (m){ t297Keep(psg, m); psg.runway.trash.push(m); } return m; };
    const box = (w,h,d,c,x,y,z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), new THREE.MeshLambertMaterial({color:c}));
      m.position.set(x,y,z); scene.add(m); return keep(m);
    };
    const cyl = (rt, rb, h, c, x, y, z, seg) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 16), new THREE.MeshLambertMaterial({color:c, emissive:c, emissiveIntensity:0.18}));
      m.position.set(x,y,z); scene.add(m); return keep(m);
    };
    plat(0, 0, 22.6, 12, 18, '#1b1230', 0.16);
    plat(0, 0.06, 23.2, 3.4, 15.2, '#ffd0f0', 0.06);
    plat(0, 0.09, 23.2, 2.4, 14.4, '#fff6c8', 0.04);
    // glowing edge lights
    for (let i = 0; i < 10; i++){
      const z = 16.8 + i * 1.4;
      cyl(0.08, 0.08, 0.28, i % 2 ? '#ff8fab' : '#ffe566', -1.5, 0.24, z, 8);
      cyl(0.08, 0.08, 0.28, i % 2 ? '#ffe566' : '#9fd4ff',  1.5, 0.24, z, 8);
    }
    keep(t297Lab('🐾 Pet Fashion Runway', 0, 5.4, 22.4, 'rgba(90,20,70,.92)'));
    box(2.4, 0.9, 0.12, '#ff8fab', PRW_GATE.x, 0.45, PRW_GATE.z - 1.0);
    box(0.12, 0.9, 2.0, '#ff8fab', PRW_GATE.x - 1.2, 0.45, PRW_GATE.z);
    box(0.12, 0.9, 2.0, '#ff8fab', PRW_GATE.x + 1.2, 0.45, PRW_GATE.z);
    keep(t297Lab('🐾 Pick a pal', PRW_GATE.x, 2.3, PRW_GATE.z - 0.5));
    box(2.2, 0.9, 1.4, '#c77dff', PRW_STYLE.x, 0.5, PRW_STYLE.z);
    keep(t297Lab('🎀 Style booth', PRW_STYLE.x, 2.3, PRW_STYLE.z));
    PRW_SPOTS_AT.forEach((s, i) => {
      cyl(0.7, 0.7, 0.08, i === 2 ? '#ffe566' : '#ff9ed1', s.x, 0.16, s.z, 20);
      keep(t297Lab((R.prwSpot(s.id) || s).emoji + ' ' + ((R.prwSpot(s.id) || s).name), s.x, 2.0, s.z, 'rgba(80,20,60,.9)'));
    });
    const looks = [
      {skin:'#f6d2b0', hair:'#3d2a18', top:'#ffe566', bot:'#6b4aa0', name:'Hazel'},
      {skin:'#f3d0b8', hair:'#1d2340', top:'#4d96ff', bot:'#1d2340', name:'Otto'},
      {skin:'#f8dcc4', hair:'#6b3a2a', top:'#80ed99', bot:'#3d2a18', name:'Juniper'}
    ];
    R.PRW_JUDGES.forEach((j, i) => {
      const x = PRW_JUDGE_AT.x + (i - 1) * 2.4, z = PRW_JUDGE_AT.z;
      plat(x, 0.7, z, 1.4, 1.0, '#3d2a62', 0.7);
      try {
        const m = buildPlayer(Object.assign({}, typeof DEF !== 'undefined' ? DEF : {}, looks[i] || looks[0]));
        m.g.position.set(x, 0.05, z);
        m.g.rotation.y = Math.PI;
        scene.add(m.g); keep(m.g);
      } catch (e){ box(0.6, 1.6, 0.5, '#f6d2b0', x, 0.8, z); }
      keep(t297Lab(j.emoji + ' ' + j.name, x, 2.7, z, 'rgba(40,20,70,.92)'));
    });
    prwBind();
  }
  function prwWhere(){
    if (!psg || !psg.runway) return '';
    if (t297Near(PRW_GATE.x, PRW_GATE.z, 2.0)) return 'gate';
    if (t297Near(PRW_STYLE.x, PRW_STYLE.z, 2.1)) return 'style';
    for (const s of PRW_SPOTS_AT){ if (t297Near(s.x, s.z, 1.35)) return s.id; }
    if (t297Near(PRW_JUDGE_AT.x, PRW_JUDGE_AT.z, 3.0)) return 'judges';
    if (P && P.z > 17.4 && Math.abs(P.x) < 2.4 && P.z < 27.4) return 'walk';
    return '';
  }
  function prwPet(){
    const T = psg && psg.runway, R = typeof PetRunwayRules !== 'undefined' ? PetRunwayRules : null;
    if (!T || !R) return R ? R.prwStarter() : null;
    const list = T.pets && T.pets.length ? T.pets : R.prwPickPets(psg.pets);
    T.pets = list;
    return list[(T.pick | 0) % list.length];
  }
  function prwBind(){
    const box = document.getElementById('prwWear');
    if (box && !box.__prw){
      box.__prw = true;
      box.addEventListener('click', ev => {
        const b = ev.target.closest && ev.target.closest('[data-prwacc]');
        if (!b) return;
        ev.preventDefault(); ev.stopPropagation();
        prwWearToggle(b.getAttribute('data-prwacc'));
      });
    }
  }
  function prwWearPanel(on){
    let el = document.getElementById('prwWear');
    if (!el && on && typeof document !== 'undefined'){
      el = document.createElement('div'); el.id = 'prwWear';
      const host = document.getElementById('obby') || document.body;
      host.appendChild(el);
    }
    if (!el) return;
    const R = PetRunwayRules, T = psg && psg.runway;
    if (!on || !T || !R){ el.classList.remove('show'); el.innerHTML = ''; return; }
    const worn = R.prwWearList(T.run);
    el.innerHTML = '<div class="prwwear-h">🎀 Runway looks (all free)</div>' + R.PRW_ACCESSORIES.map(a =>
      '<button type="button" class="prwacc' + (worn.indexOf(a.id) >= 0 ? ' on' : '') + '" data-prwacc="' + a.id + '" data-gp>' + a.emoji + ' ' + a.name + '</button>'
    ).join('');
    el.classList.add('show');
    prwBind();
  }
  function prwWearToggle(id){
    const T = psg && psg.runway, R = typeof PetRunwayRules !== 'undefined' ? PetRunwayRules : null;
    if (!T || !R) return false;
    if (!T.run.on) R.prwStart(T.run, prwPet());
    const r = R.prwToggleWear(T.run, id);
    if (!r.ok){ if (r.why === 'walk') banner('Looks are locked once the walk starts!'); return false; }
    prwWearPanel(true);
    prwPaintAcc();
    const acc = R.prwAcc(id);
    banner((r.on ? '🎀 On: ' : 'Returned: ') + (acc ? acc.emoji + ' ' + acc.name : id));
    return true;
  }
  function prwPaintAcc(){
    const T = psg && psg.runway;
    if (!T) return;
    (T.acc || []).forEach(m => { try { if (m && m.parent) m.parent.remove(m); } catch (e){} });
    T.acc = [];
    const host = (T.mesh && T.mesh.g) ? T.mesh.g : (psg.mesh && psg.mesh.g);
    if (!host || typeof THREE === 'undefined') return;
    const worn = PetRunwayRules.prwWearList(T.run);
    const add = (geo, mat, x, y, z, rx, ry, rz) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      if (rx) m.rotation.x = rx; if (ry) m.rotation.y = ry; if (rz) m.rotation.z = rz;
      host.add(m); T.acc.push(m);
    };
    const lamb = c => new THREE.MeshLambertMaterial({color:c, emissive:c, emissiveIntensity:0.2});
    if (worn.indexOf('crown') >= 0) add(new THREE.ConeGeometry(0.16, 0.28, 5), lamb('#ffe566'), 0, 1.55, 0);
    if (worn.indexOf('wings') >= 0){
      add(new THREE.BoxGeometry(0.7, 0.4, 0.04), lamb('#c77dff'), -0.45, 1.05, -0.1, 0, 0.4, 0.2);
      add(new THREE.BoxGeometry(0.7, 0.4, 0.04), lamb('#c77dff'),  0.45, 1.05, -0.1, 0, -0.4, -0.2);
    }
    if (worn.indexOf('bowtie') >= 0) add(new THREE.BoxGeometry(0.28, 0.12, 0.08), lamb('#ff6fb5'), 0, 0.95, 0.22);
    if (worn.indexOf('shades') >= 0) add(new THREE.BoxGeometry(0.36, 0.08, 0.08), lamb('#1d2340'), 0, 1.28, 0.22);
    if (worn.indexOf('garland') >= 0) add(new THREE.TorusGeometry(0.2, 0.04, 6, 10), lamb('#80ed99'), 0, 1.48, 0, Math.PI / 2, 0, 0);
    if (worn.indexOf('cape') >= 0) add(new THREE.BoxGeometry(0.7, 0.7, 0.05), lamb('#9d4edd'), 0, 0.85, -0.28, 0.25, 0, 0);
  }
  function prwFlash(){
    const T = psg && psg.runway; if (!T) return;
    let el = document.getElementById('prwFlash');
    if (!el){
      el = document.createElement('div'); el.id = 'prwFlash';
      (document.getElementById('obby') || document.body).appendChild(el);
    }
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
    // confetti bursts
    if (typeof THREE === 'undefined') return;
    for (let i = 0; i < 10; i++){
      const c = ['#ffe566', '#ff8fab', '#9fd4ff', '#80ed99', '#c77dff'][i % 5];
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.04), new THREE.MeshLambertMaterial({color:c}));
      const z = (PRW_SPOTS_AT[Math.min((T.run.poses||[]).length, 3) - 1] || PRW_SPOTS_AT[0]).z;
      m.position.set((Math.random() - 0.5) * 2.2, 1.6 + Math.random(), z + (Math.random() - 0.5));
      m.userData.v = 1.6 + Math.random(); m.userData.life = 0.9;
      scene.add(m); t297Keep(psg, m); T.confetti.push(m);
    }
  }
  function prwScoreShow(judged){
    const T = psg && psg.runway; if (!T || !judged) return;
    (T.scoreLabs || []).forEach(m => { try { if (m && m.parent) m.parent.remove(m); } catch (e){} });
    T.scoreLabs = [];
    judged.judges.forEach((j, i) => {
      const x = PRW_JUDGE_AT.x + (i - 1) * 2.4, z = PRW_JUDGE_AT.z - 0.6;
      const lab = t297Lab(j.emoji + ' ' + Math.round(j.score), x, 3.3, z, 'rgba(255,255,255,.96)');
      if (lab){ T.scoreLabs.push(lab); t297Keep(psg, lab); }
    });
    const rl = t297Lab(judged.ribbon.emoji + ' ' + judged.ribbon.name, 0, 3.0, 23.4, 'rgba(255,111,181,.95)');
    if (rl){ T.scoreLabs.push(rl); t297Keep(psg, rl); }
  }
  function prwFinish(){
    const T = psg && psg.runway, R = PetRunwayRules;
    if (!T || !R) return null;
    const judged = R.prwJudge(T.run);
    if (!judged.ok) return judged;
    const rec = R.prwRecord(T.sv, T.run, judged, Date.now());
    if (rec.ok){
      T.sv = rec.state;
      if (typeof t297Save === 'function') t297Save(R.PRW_KEY, T.sv);
      else if (typeof save === 'function') save(R.PRW_KEY, T.sv);
      if (rec.coins && typeof setCoins === 'function'){
        try { setCoins((typeof coins === 'number' ? coins : 0) + rec.coins); } catch (e){}
      } else if (rec.coins && typeof t297Pay === 'function') t297Pay(rec.coins);
      prwScoreShow(judged);
      try { if (typeof spwArmSnap === 'function') spwArmSnap('Pet Fashion Runway', 'Fashion Runway moment'); } catch (e){}
      const head = judged.judges.map(j => j.emoji + ' ' + Math.round(j.score)).join('  ') + '  ·  ' + judged.ribbon.emoji + ' ' + judged.ribbon.name;
      banner('🐾 Fashion score ' + judged.score + '!  ' + head + (rec.coins ? ('  +' + rec.coins + ' 🪙') : '') + (rec.capped ? '  The runway coins for today are all handed out — come back tomorrow!' : ''));
    }
    prwWearPanel(false);
    return rec;
  }
  function prwAct(){
    const T = psg && psg.runway, R = typeof PetRunwayRules !== 'undefined' ? PetRunwayRules : null;
    if (!T || !R) return false;
    const at = prwWhere();
    if (T.run && T.run.on && T.run.phase === 'walk' && (at === 'sparkle' || at === 'twirl' || at === 'finale')){
      const r = R.prwPose(T.run, at);
      if (!r.ok){ if (r.why === 'posed') banner('You already posed here — stroll to the next glow!'); return true; }
      prwFlash();
      banner('📸 ' + r.spot.emoji + ' ' + r.spot.name + '!' + (r.finished ? ' The judges hold up their scorecards!' : (r.next ? ' Next: ' + r.next.emoji + ' ' + r.next.name : '')));
      if (r.finished) prwFinish();
      return true;
    }
    if (at === 'gate'){
      if (T.run && T.run.on && !T.run.done && T.run.phase !== 'done'){ banner('The walk is already underway!'); return true; }
      T.pets = R.prwPickPets(psg.pets);
      T.pick = ((T.pick | 0) + 1) % Math.max(1, T.pets.length);
      const pet = prwPet();
      T.run = R.prwNewRun();
      R.prwStart(T.run, pet);
      banner('🐾 ' + R.prwPetName(pet) + ' is ready — style a look at the 🎀 booth, then walk the glowing runway!');
      prwWearPanel(true);
      return true;
    }
    if (at === 'style'){
      if (!T.run.on) R.prwStart(T.run, prwPet());
      prwWearPanel(true);
      banner('🎀 Tap a look (or press 1–6) — every accessory is free. Then stroll to the first glow!');
      return true;
    }
    if (at === 'walk' || at === 'judges'){
      if (!T.run.on){ R.prwStart(T.run, prwPet()); }
      if (T.run.phase === 'style' || T.run.phase === 'pick'){
        R.prwBeginWalk(T.run);
        prwWearPanel(false);
        banner('✨ Walk the glowing runway and strike a pose at each sparkle! E / tap / Ⓐ or Ⓧ to pose.');
        return true;
      }
      if (T.run.phase === 'score'){ prwFinish(); return true; }
      return false;
    }
    return false;
  }
  function prwUpdate(dt){
    const T = psg && psg.runway, R = typeof PetRunwayRules !== 'undefined' ? PetRunwayRules : null;
    if (!T || !R) return false;
    T.t = (T.t || 0) + (dt || 0);
    if (T.run && T.run.on) R.prwTick(T.run, dt);
    (T.confetti || []).forEach(m => {
      if (!m || !m.userData) return;
      m.userData.life -= dt || 0;
      m.position.y += (m.userData.v || 0) * (dt || 0);
      m.userData.v = (m.userData.v || 0) - 6 * (dt || 0);
      m.rotation.z += (dt || 0) * 6;
      if (m.userData.life <= 0 && m.parent) m.parent.remove(m);
    });
    T.confetti = (T.confetti || []).filter(m => m && m.userData && m.userData.life > 0);
    if (T.mesh && T.mesh.g && T.run && T.run.poseId && T.run.poseT < 1.1){
      const pose = R.prwPoseAnim(T.run.poseId, T.run.poseT, 1.05);
      T.mesh.g.rotation.y = (T.mesh.baseYaw || 0) + (pose.yaw || 0);
      T.mesh.g.position.y = pose.hop || 0;
    }
    const at = prwWhere();
    const showWear = at === 'style' || (T.run && T.run.on && (T.run.phase === 'style' || T.run.phase === 'pick') && (at === 'gate' || at === 'style'));
    if (showWear) prwWearPanel(true);
    else if (!(T.run && T.run.phase === 'style' && at === 'style')) prwWearPanel(false);
    if (T.run && T.run.on && T.run.phase === 'walk'){
      const next = R.prwNextSpot(T.run);
      const here = at === 'sparkle' || at === 'twirl' || at === 'finale';
      t297Hud('🐾 Fashion Runway: walk to each glow and strike a pose!', here ? '✨ Pose' : (next ? (next.emoji + ' ' + next.name) : '✨ Pose'));
      return true;
    }
    if (at === 'gate'){ t297Hud('Pick who will walk the runway: ' + R.prwPetName(prwPet()), '🐾 Next pal'); return !!at; }
    if (at === 'style'){ t297Hud('Style a free runway look, then stroll down the catwalk.', '🎀 Style'); return true; }
    if (at) { t297Hud('🐾 Pet Fashion Runway: pick a pal, style a look, and hit three pose spots.', ''); return false; }
    return false;
  }
  function prwStop(){
    prwWearPanel(false);
    const flash = document.getElementById('prwFlash');
    if (flash) flash.classList.remove('pop');
  }
  if (typeof window !== 'undefined') window.prwDebug = {
    state(){ const T = psg && psg.runway; return T ? {pick:T.pick, on:!!(T.run&&T.run.on), phase:T.run&&T.run.phase, wear: T.run && PetRunwayRules.prwWearList(T.run), poses:(T.run&&T.run.poses)||[], done:!!(T.run&&T.run.done), sv:T.sv, at: prwWhere()} : null; },
    go(where){
      const map = {gate: PRW_GATE, style: PRW_STYLE, judges: PRW_JUDGE_AT};
      PRW_SPOTS_AT.forEach(s => { map[s.id] = s; });
      const t = map[where] || PRW_GATE;
      if (P){ P.x = t.x + (where === 'style' ? -1.1 : 0); P.z = t.z + (where === 'gate' ? 1.0 : 0); P.y = 0.5; P.vx = P.vz = 0; }
      if (typeof cam !== 'undefined' && cam){ cam.yaw = Math.PI; cam.pitch = 0.32; cam.dist = 12; }
    },
    start(){ const T = psg && psg.runway; if (!T) return null; this.go('gate'); PetRunwayRules.prwStart(T.run, prwPet()); prwWearPanel(true); return this.state(); },
    wear(id){ return prwWearToggle(id); },
    walk(){ const T = psg && psg.runway; if (!T) return null; if (!T.run.on) PetRunwayRules.prwStart(T.run, prwPet()); PetRunwayRules.prwBeginWalk(T.run); prwWearPanel(false); return this.state(); },
    pose(id){ const T = psg && psg.runway; if (!T) return null; const r = PetRunwayRules.prwPose(T.run, id || PetRunwayRules.prwNextSpot(T.run) && PetRunwayRules.prwNextSpot(T.run).id); if (r && r.ok) prwFlash(); if (r && r.finished) prwFinish(); return this.state(); },
    finish(){ const T = psg && psg.runway; if (!T) return null; if (!T.run.on) PetRunwayRules.prwStart(T.run, prwPet()); ['crown','wings','bowtie','shades','garland','cape'].forEach(id => { if (!T.run.wear[id]) PetRunwayRules.prwToggleWear(T.run, id); }); if (T.run.phase !== 'walk' && T.run.phase !== 'score') PetRunwayRules.prwBeginWalk(T.run); PetRunwayRules.PRW_SPOTS.forEach(s => { if ((T.run.poses||[]).indexOf(s.id) < 0) PetRunwayRules.prwPose(T.run, s.id); }); prwFlash(); prwFinish(); return this.state(); }
  };


  /* ===== Treasure Trail ===== */
  function buildHunt(){
    const R = (typeof HuntRules !== 'undefined') ? HuntRules : null;
    const now = Date.now();
    const sv = R ? R.huntLoad(typeof load === 'function' ? load(R.HUNT_KEY, null) : null, now) : {step:0, found:[]};
    const cur = R ? R.huntCurrent(sv, now) : {map:{steps:[]}, step:null, done:false, state:sv};
    huntg = {trash:[], sv: cur.state, map: cur.map, marks:{}, t:0};
    scene.background = new THREE.Color('#f7d7a0');
    scene.fog = new THREE.Fog('#f7e4b8', 45, 120);
    plat(0, 0, 0, 56, 56, '#e8c97a', 1.0);
    // brook
    plat(8, 0.05, -8, 3, 18, '#5dade2', 0.2);
    (HuntRules ? HuntRules.HUNT_SPOTS : []).forEach(s => {
      const col = {mill:'#c45c4a', bridge:'#3a86ff', oak:'#2f8f4a', dune:'#e8c36a', arch:'#9aa3b5', well:'#7a8a9a', dock:'#8d5524', camp:'#c45c4a'}[s.id] || '#8d5524';
      if (s.id === 'oak') t297Tree(huntg, s.x, s.z, '#1f7a4c');
      else if (s.id === 'bridge'){ plat(s.x, 0.5, s.z, 4, 1.4, '#3a86ff', 0.5); }
      else if (s.id === 'dune'){ plat(s.x, 0.8, s.z, 4, 4, '#e8c36a', 0.8); }
      else if (s.id === 'arch'){
        plat(s.x-1.3, 1.6, s.z, 0.6, 0.6, '#9aa3b5', 1.6);
        plat(s.x+1.3, 1.6, s.z, 0.6, 0.6, '#9aa3b5', 1.6);
        plat(s.x, 3.4, s.z, 3.2, 0.6, '#9aa3b5', 0.6);
      } else {
        plat(s.x, 1.4, s.z, 2.2, 2.2, col, 1.4);
      }
      const lab = t297Keep(huntg, t297Lab(s.emoji + ' ' + s.name, s.x, 3.4, s.z));
      huntg.marks[s.id] = {x:s.x, z:s.z, lab};
    });
    t297Keep(huntg, t297Lab('🗺️ Treasure Trail — follow today\'s clues!', 0, 3.2, 4));
    checkpoints[0] = {idx:0, spawn:{x:0,y:0.6,z:6}, flag:new THREE.Object3D()};
    Object.assign(P, {x:0,y:0.6,z:6, vx:0,vy:0,vz:0, face:Math.PI});
  }
  function huntEnter(){
    if (!huntg) return;
    cam.pitch = 0.4; cam.dist = 16;
    t297Note('play:hunt'); t297Ach('hunt-visit');
    const act = document.getElementById('t297Act');
    if (act && !window.__t297ActBound){ window.__t297ActBound = true; act.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); t297Act(); }; }
    const mb = document.getElementById('huntMapBtn');
    const mx = document.getElementById('huntMapX');
    if (mb && !mb.__t297){ mb.__t297 = true; mb.onclick = ev => { ev.preventDefault(); huntToggleMap(); }; }
    if (mx && !mx.__t297){ mx.__t297 = true; mx.onclick = ev => { ev.preventDefault(); huntToggleMap(false); }; }
    huntPaintMap();
    const step = huntg.map && huntg.map.steps[huntg.sv.step];
    banner(step ? ('🗺️ Today\'s first clue: ' + step.clue) : '🗺️ You already finished today\'s map — come back tomorrow!');
    t297Hud(step ? step.clue : 'Today\'s map is done. Wander or come back tomorrow!', '🗺️ Map');
  }
  function huntStop(){
    if (!huntg) return;
    try { huntg.trash.forEach(m => { if (m && m.parent) m.parent.remove(m); }); } catch (e){}
    const el = document.getElementById('huntMap'); if (el) el.classList.remove('show');
    huntg = null;
  }
  function huntToggleMap(on){
    t297BindOverlays();
    const show = on == null ? (t297OverlayOpen() !== 'huntMap') : !!on;
    if (show){ t297OverlayShow('huntMap', true); huntPaintMap(); }
    else t297OverlayClose('huntMap');
  }
  function huntPaintMap(){
    const el = document.getElementById('huntMapList');
    if (!el || !huntg) return;
    const steps = (huntg.map && huntg.map.steps) || [];
    el.innerHTML = steps.map((s, i) => {
      const done = i < (huntg.sv.step|0);
      const cur = i === (huntg.sv.step|0);
      return '<div class="t297row '+(done?'dim':'')+'"><span>'+(done?'✅':(cur?'👉':s.emoji))+' '+(cur||done?s.name:'Hidden clue')+'</span><b>'+(cur?s.clue:(done?'Found!':'???'))+'</b></div>';
    }).join('');
  }
  function huntSpotNear(){
    if (!huntg || !HuntRules) return null;
    let best=null, bd=99;
    HuntRules.HUNT_SPOTS.forEach(s => { const d=Math.hypot(P.x-s.x,P.z-s.z); if (d<2.6 && d<bd){ bd=d; best=s; } });
    return best;
  }
  function huntAct(){
    if (!huntg || !HuntRules) return false;
    const s = huntSpotNear();
    if (!s){ huntToggleMap(); return true; }
    const r = HuntRules.huntDig(huntg.sv, s.id, Date.now());
    huntg.sv = r.state; t297Save(HuntRules.HUNT_KEY, huntg.sv);
    if (!r.ok){
      banner(r.why === 'empty' ? ('Nothing here. ' + (r.hint || 'Check your map!')) : r.why === 'done' ? 'Today\'s map is finished — new clues tomorrow!' : 'Already dug here.');
      huntPaintMap();
      return true;
    }
    t297Pay(r.coins, r.finished ? '💎 You found the last chest!' : ('📦 A chest at the ' + s.name + '!'));
    t297Note('hunt-chest'); t297Ach('hunt-first');
    if (r.finished){
      t297Ach('hunt-map');
      if ((huntg.sv.maps|0) >= 3) t297Ach('hunt-week');
      t297Board('hunt-maps', huntg.sv.maps);
    }
    huntg.map = HuntRules.huntCurrent(huntg.sv, Date.now()).map;
    huntPaintMap();
    const next = huntg.map.steps[huntg.sv.step];
    if (next) banner('Next clue: ' + next.clue);
    return true;
  }
  function huntUpdate(){
    if (!huntg || !HuntRules) return;
    const s = huntSpotNear();
    const cur = huntg.map && huntg.map.steps[huntg.sv.step];
    if (s) t297Hud('Dig at the ' + s.name + '?', '⛏️ Dig');
    else if (cur) t297Hud(cur.clue, '🗺️ Map');
    else t297Hud('Today\'s map is complete!', '🗺️ Map');
  }
  function huntKey(e){
    if (!huntg || e.repeat) return false;
    if (t297EatOverlayKey(e)) return true;
    if (e.code === 'KeyM'){ huntToggleMap(); return true; }
    if (e.code === 'KeyE' || e.code === 'KeyF' || e.key === 'e' || e.key === 'f'){ huntAct(); return true; }
    return false;
  }
  function huntPad(jp){ if (!huntg) return false; if (t297EatOverlayPad(jp)) return true; if (jp && (jp[2] || jp[3])){ huntAct(); return true; } return false; }

  /* ===== GB-30: 📸 Talent Show Photo Wall ===== */
  const SPW_AT = {x:0, z:14.2};
  const SPW_FRAMES = [0,1,2,3,4,5].map(i => ({i, x: -6 + i * 2.4, y: 1.55, z: 14.2}));

  function spwRules(){ return (typeof ShowPhotosRules !== 'undefined') ? ShowPhotosRules : null; }
  function spwSvLoad(){
    const R = spwRules(); if (!R) return null;
    try {
      const raw = (typeof load === 'function') ? load(R.SPW_KEY, null) : null;
      return R.spwLoad(raw);
    } catch (e){ return R.spwLoad(null); }
  }
  function spwSvSave(state){
    const R = spwRules(); if (!R || !state) return;
    try { if (typeof t297Save === 'function') t297Save(R.SPW_KEY, state); else if (typeof save === 'function') save(R.SPW_KEY, state); } catch (e){}
  }
  function spwBuild(){
    if (!psg || !spwRules()) return;
    const wall = plat(0, 1.35, 14.55, 15.6, 0.35, '#5c3d8a', 2.7);
    const rail = plat(0, 0.25, 14.35, 15.8, 0.8, '#3d2a62', 0.25);
    const lab = t297Lab('📸 Photo Wall', 0, 3.15, 14.2);
    psg.photos = {sv: spwSvLoad(), frames: [], mats: [wall, rail, lab].filter(Boolean), open: false, snapUntil: 0, snapTitle: '', snapRing: ''};
    SPW_FRAMES.forEach(f => {
      const wood = plat(f.x, f.y, 14.35, 1.7, 0.16, '#5a3518', 1.35);
      const pane = plat(f.x, f.y, 14.22, 1.38, 0.08, '#efe4c8', 1.08);
      const mesh = pane && (pane.mesh || pane);
      psg.photos.frames.push({i:f.i, x:f.x, y:f.y, z:f.z, wood, pane, mesh, tex:null});
    });
    spwRefreshFrames();
    spwBindHud();
  }
  function spwStop(){
    spwClose(true);
    const btn = document.getElementById('psSnapBtn');
    if (btn){ btn.classList.remove('ready','show'); btn.style.display = 'none'; }
    if (psg && psg.photos && psg.photos.frames){
      psg.photos.frames.forEach(f => { try { if (f.tex && f.tex.dispose) f.tex.dispose(); } catch (e){} });
    }
  }
  function spwNear(){ return typeof t297Near === 'function' ? t297Near(SPW_AT.x, SPW_AT.z, 3.0) : false; }
  function spwShowKind(){
    if (!psg) return '';
    if (psg.show) return 'Talent Show';
    if (psg.farm && psg.farm.run && psg.farm.run.show) return 'Little Ones Ring';
    if (psg.trick && psg.trick.run && psg.trick.run.on) return 'Trick Contest';
    if (psg.runway && psg.runway.run && psg.runway.run.on) return 'Pet Fashion Runway';
    return psg.photos && psg.photos.snapRing ? psg.photos.snapRing : '';
  }
  function spwSnapReady(){
    const R = spwRules(); if (!R || !psg) return false;
    const after = !!(psg.photos && psg.photos.snapUntil && Date.now() < psg.photos.snapUntil);
    const scored = !!(document.querySelector('.t297overlay.show, #prwWear.show'));
    return R.spwCanSnap({
      show: !!(psg.show),
      farmShow: !!(psg.farm && psg.farm.run && psg.farm.run.show),
      trickOn: !!(psg.trick && psg.trick.run && psg.trick.run.on),
      runwayOn: !!(psg.runway && psg.runway.run && psg.runway.run.on),
      scorecards: scored,
      after: after
    });
  }
  function spwArmSnap(ring, title){
    if (!psg) return;
    psg.photos = psg.photos || {sv: spwSvLoad(), frames: [], snapUntil: 0};
    psg.photos.snapUntil = Date.now() + 45000;
    if (ring) psg.photos.snapRing = ring;
    if (title) psg.photos.snapTitle = title;
    spwTickHud();
  }
  function spwTickHud(){
    const btn = document.getElementById('psSnapBtn');
    if (!btn) return;
    const on = !!(mode === 'petshow' && spwSnapReady() && !(psg && psg.photos && psg.photos.open));
    btn.classList.toggle('ready', on);
    btn.classList.toggle('show', on);
    btn.style.display = on ? 'block' : 'none';
    if (psg && psg.photos && psg.photos.open) return;
    if (spwNear()) t297Hud('Open the Photo Wall to pin or browse your show moments.', '📸 Wall');
  }
  function spwDownscale(src, w, h, q){
    try {
      const c = document.createElement('canvas');
      c.width = w || 320; c.height = h || 180;
      const g = c.getContext('2d');
      if (!g) return '';
      g.fillStyle = '#2a1848'; g.fillRect(0, 0, c.width, c.height);
      if (src) g.drawImage(src, 0, 0, c.width, c.height);
      let data = c.toDataURL('image/jpeg', q == null ? 0.7 : q);
      if (data.length > 55000) data = c.toDataURL('image/jpeg', 0.5);
      if (data.length > 55000){
        c.width = 240; c.height = 135;
        g.fillStyle = '#2a1848'; g.fillRect(0, 0, c.width, c.height);
        if (src) g.drawImage(src, 0, 0, c.width, c.height);
        data = c.toDataURL('image/jpeg', 0.55);
      }
      return data;
    } catch (e){ return ''; }
  }
  function spwCapture(){
    const R = spwRules(); if (!R || !psg) return {ok:false, why:'ready'};
    if (!spwSnapReady()) return {ok:false, why:'ready'};
    try { if (typeof renderer !== 'undefined' && renderer && typeof scene !== 'undefined' && typeof camera !== 'undefined') renderer.render(scene, camera); } catch (e){}
    const el = (typeof renderer !== 'undefined' && renderer && renderer.domElement) ? renderer.domElement : null;
    let thumb = el ? spwDownscale(el, 320, 180, 0.7) : '';
    const ring = spwShowKind() || (psg.photos && psg.photos.snapRing) || 'Talent Show';
    let petName = 'Pet Pal';
    try {
      if (psg.runway && psg.runway.run && psg.runway.run.petName) petName = psg.runway.run.petName;
      else if (psg.pet) petName = psg.pet.n || psg.pet.name || petName;
    } catch (e){}
    const title = (psg.photos && psg.photos.snapTitle) || R.spwTitle(ring, petName, '');
    if (!thumb || thumb.length < 80){
      try {
        const c = document.createElement('canvas');
        c.width = 320; c.height = 180;
        const g = c.getContext('2d');
        const lg = g.createLinearGradient(0, 0, 0, 180);
        lg.addColorStop(0, '#7a4dff'); lg.addColorStop(1, '#ff8fab');
        g.fillStyle = lg; g.fillRect(0, 0, 320, 180);
        g.fillStyle = '#fff'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center';
        g.fillText('📸 ' + String(title).slice(0, 28), 160, 96);
        thumb = c.toDataURL('image/jpeg', 0.75);
      } catch (e){}
    }
    const rec = R.spwAdd(psg.photos.sv || spwSvLoad(), {
      id: 'snap-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      title, thumb, ring, when: Date.now()
    }, Date.now());
    if (!rec.ok){ banner('Could not save that photo.'); return rec; }
    psg.photos.sv = rec.state;
    spwSvSave(rec.state);
    spwRefreshFrames();
    banner('📸 Saved to your Photo Wall!  (0 🪙)');
    return rec;
  }
  function spwRefreshFrames(){
    if (!psg || !psg.photos) return;
    const R = spwRules(); if (!R) return;
    psg.photos.sv = psg.photos.sv || spwSvLoad();
    const wall = R.spwWall(psg.photos.sv);
    psg.photos.frames.forEach((f, i) => {
      const photo = wall[i];
      const mesh = f.mesh && (f.mesh.isMesh ? f.mesh : (f.mesh.mesh || f.mesh));
      if (!mesh || !mesh.material) return;
      try { if (f.tex && f.tex.dispose) f.tex.dispose(); } catch (e){}
      f.tex = null;
      if (photo && photo.thumb){
        try {
          const tex = new THREE.TextureLoader().load(photo.thumb);
          if (tex.colorSpace !== undefined && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
          tex.needsUpdate = true;
          f.tex = tex;
          mesh.material = new THREE.MeshBasicMaterial({map: tex});
        } catch (e){}
      } else {
        try { mesh.material = new THREE.MeshLambertMaterial({color: 0xefe4c8}); } catch (e){}
      }
    });
  }
  function spwOpen(){
    if (!psg) return false;
    psg.photos = psg.photos || {sv: spwSvLoad(), frames: [], open:false};
    psg.photos.sv = spwSvLoad();
    psg.photos.open = true;
    const el = document.getElementById('psPhotoWall');
    if (el){ el.classList.add('show'); spwPaint(); }
    spwTickHud();
    try { if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock(); } catch (e){}
    banner('📸 Photo Wall — pin a favorite or delete an old snap.');
    return true;
  }
  function spwClose(silent){
    const el = document.getElementById('psPhotoWall');
    if (el) el.classList.remove('show');
    if (psg && psg.photos) psg.photos.open = false;
    if (!silent) spwTickHud();
  }
  function spwPaint(){
    const R = spwRules(); if (!R) return;
    const box = document.getElementById('psPhotoList');
    if (!box) return;
    const sv = (psg && psg.photos && psg.photos.sv) || spwSvLoad();
    const photos = (sv.photos || []).slice().reverse();
    const wall = sv.wall || [];
    if (!photos.length){
      box.innerHTML = '<p class="spwempty">No snaps yet — hit 📸 Snap Moment during or after a Talent Show ring!</p>';
      return;
    }
    box.innerHTML = photos.map(p => {
      const pinned = wall.indexOf(p.id);
      const date = p.when ? new Date(p.when).toLocaleDateString() : '';
      const pins = [0,1,2,3,4,5].map(i => '<button type="button" class="spwpin' + (wall[i]===p.id?' on':'') + '" data-spwpin="' + i + '" data-spwid="' + p.id + '">Frame ' + (i+1) + (wall[i]===p.id?' ✓':'') + '</button>').join('');
      return '<article class="spwcard" data-spwid="' + p.id + '">'
        + (p.thumb ? '<img alt="" src="' + p.thumb + '">' : '<div class="spwph"></div>')
        + '<div class="spwmeta"><b>' + String(p.title || 'Show Moment').replace(/</g,'') + '</b>'
        + '<span>' + date + (pinned >= 0 ? ' · on the wall' : '') + '</span>'
        + '<div class="spwpins">' + pins + '</div>'
        + '<button type="button" class="spwdel" data-spwdel="' + p.id + '">Delete</button></div></article>';
    }).join('');
  }
  function spwBindHud(){
    const snap = document.getElementById('psSnapBtn');
    if (snap && !snap.__spw){ snap.__spw = true; snap.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); spwCapture(); }; }
    const x = document.getElementById('psPhotoX');
    if (x && !x.__spw){ x.__spw = true; x.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); spwClose(); }; }
    const wall = document.getElementById('psPhotoWall');
    if (wall && !wall.__spw){
      wall.__spw = true;
      wall.addEventListener('click', ev => {
        if (ev.target === wall){ ev.preventDefault(); spwClose(); return; }
        const pin = ev.target.closest && ev.target.closest('[data-spwpin]');
        if (pin){
          ev.preventDefault();
          const R = spwRules(); if (!R || !psg) return;
          const slot = +pin.getAttribute('data-spwpin');
          const id = pin.getAttribute('data-spwid');
          const cur = (psg.photos.sv.wall || [])[slot];
          const rec = R.spwPin(psg.photos.sv, slot, cur === id ? null : id);
          if (rec.ok){ psg.photos.sv = rec.state; spwSvSave(rec.state); spwRefreshFrames(); spwPaint(); }
          return;
        }
        const del = ev.target.closest && ev.target.closest('[data-spwdel]');
        if (del){
          ev.preventDefault();
          const R = spwRules(); if (!R || !psg) return;
          const rec = R.spwDelete(psg.photos.sv, del.getAttribute('data-spwdel'));
          if (rec.ok){ psg.photos.sv = rec.state; spwSvSave(rec.state); spwRefreshFrames(); spwPaint(); }
        }
      });
    }
    if (typeof window !== 'undefined'){
      window.__spwDebug = {
        snap: () => { if (psg && psg.photos){ psg.photos.snapUntil = Date.now() + 60000; psg.photos.snapRing = 'Talent Show'; } return spwCapture(); },
        open: () => spwOpen(),
        close: () => spwClose(),
        pin: (slot, id) => {
          const R = spwRules(); if (!R || !psg) return null;
          const rec = R.spwPin(psg.photos.sv || spwSvLoad(), slot, id);
          if (rec.ok){ psg.photos.sv = rec.state; spwSvSave(rec.state); spwRefreshFrames(); spwPaint(); }
          return rec;
        },
        state: () => (psg && psg.photos && psg.photos.sv) || spwSvLoad(),
        ready: () => spwSnapReady(),
        arm: (ring, title) => spwArmSnap(ring, title)
      };
    }
  }
  function spwAct(){
    if (!psg) return false;
    if (psg.photos && psg.photos.open){ spwClose(); return true; }
    if (spwNear()){ spwOpen(); return true; }
    return false;
  }
  function t297Act(){
    if (mode === 'cafe') return cafeAct();
    if (mode === 'fish') return fishAct();
    if (mode === 'petshow') return pshowAct();
    if (mode === 'hunt') return huntAct();
    return false;
  }
  function t297Update(dt){
    t297BindOverlays();
    t297OverlayTick();
    if (cafe) cafeUpdate(dt);
    if (fishg) fishUpdate(dt);
    if (psg) psUpdate(dt);
    if (huntg) huntUpdate(dt);
  }
  function t297Key(e){
    if (t297EatOverlayKey(e)) return true;
    if (mode === 'cafe') return cafeKey(e);
    if (mode === 'fish') return fishKey(e);
    if (mode === 'petshow') return pshowKey(e);
    if (mode === 'hunt') return huntKey(e);
    return false;
  }
  function t297Pad(jp){
    if (t297EatOverlayPad(jp)) return true;
    if (mode === 'cafe') return cafePad(jp);
    if (mode === 'fish') return fishPad(jp);
    if (mode === 'petshow') return pshowPad(jp);
    if (mode === 'hunt') return huntPad(jp);
    return false;
  }
  function t297Stop(){
    cafeStop(); fishStop(); psStop(); huntStop();
    const box = document.getElementById('t297Box'); if (box) box.style.display = 'none';
    const act = document.getElementById('t297Act'); if (act) act.classList.remove('show');
  }
