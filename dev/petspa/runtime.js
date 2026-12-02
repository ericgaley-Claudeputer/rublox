  /* ===== GB-30: 🛁 Pippa's Pet Spa & Grooming Salon ===== */
  let spa = null;
  const SPA_SPOTS = {
    desk:  {x:0,  z:7.2, r:2.4, id:'desk',  name:'Pippa the Spa Keeper', emoji:'💜'},
    bath:  {x:-7, z:-1.2, r:2.2, id:'bath',  name:'Bubble Bath', emoji:'🛁'},
    dry:   {x:7,  z:-1.2, r:2.2, id:'dry',   name:'Warm Blow-Dry & Fluff', emoji:'💨'},
    brush: {x:-7, z:-7.2, r:2.2, id:'brush', name:'Brush & Shine', emoji:'✨'},
    spritz:{x:7,  z:-7.2, r:2.2, id:'spritz',name:'Bow & Scent Spritz', emoji:'🌸'}
  };

  function spaRules(){ return (typeof PetSpaRules !== 'undefined') ? PetSpaRules : null; }
  function spaPets(){
    const R = spaRules();
    let list = [];
    try {
      if (typeof t297Pets === 'function') list = t297Pets() || [];
    } catch (e){}
    if (!list.length){
      try {
        const s = (typeof load === 'function') ? load('rubloxPets', null) : null;
        list = (s && Array.isArray(s.pets)) ? s.pets : [];
      } catch (e){}
    }
    return R ? R.spaPickPets(list) : (list.length ? list : [{id:'salon-pal', n:'Salon Pal', name:'Salon Pal', k:'bunny', kind:'bunny', emoji:'🐰', pal:true}]);
  }
  function spaSave(state){
    const R = spaRules(); if (!R || !state) return;
    try { if (typeof save === 'function') save(R.SPA_KEY, state); } catch (e){}
  }
  function spaHud(hint, act){
    const h = document.getElementById('spaHint'); if (h) h.textContent = hint || '';
    const b = document.getElementById('spaAct');
    if (b){
      if (act){ b.textContent = act; b.classList.add('show'); }
      else b.classList.remove('show');
    }
  }
  function spaNear(spot){
    if (!spot || typeof P === 'undefined' || !P) return false;
    return Math.hypot((P.x || 0) - spot.x, (P.z || 0) - spot.z) <= (spot.r || 2.2);
  }
  function spaAt(){
    if (spaNear(SPA_SPOTS.desk)) return 'desk';
    if (spaNear(SPA_SPOTS.bath)) return 'bath';
    if (spaNear(SPA_SPOTS.dry)) return 'dry';
    if (spaNear(SPA_SPOTS.brush)) return 'brush';
    if (spaNear(SPA_SPOTS.spritz)) return 'spritz';
    return '';
  }
  function spaBurst(kind, x, y, z){
    if (!spa || typeof THREE === 'undefined') return;
    const n = kind === 'bath' ? 14 : 10;
    for (let i = 0; i < n; i++){
      const col = kind === 'bath' ? 0xe8f7ff : kind === 'dry' ? 0xffe566 : kind === 'brush' ? 0xff8fab : 0xd4b3ff;
      const g = new THREE.SphereGeometry(kind === 'bath' ? 0.14 : 0.08, 8, 8);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({color: col, transparent:true, opacity:0.9}));
      m.position.set(x + (Math.random()-0.5)*1.2, y + Math.random()*0.4, z + (Math.random()-0.5)*1.2);
      scene.add(m);
      spa.fx.push({m, t:0, vy: kind === 'dry' ? 1.8 + Math.random() : 0.9 + Math.random(), kind});
    }
  }
  function spaAttachPet(pet){
    if (!spa) return null;
    if (spa.mesh && spa.mesh.g && spa.meshFor === pet) return spa.mesh;
    spaDropPet();
    const kind = (pet && (pet.k || pet.kind)) || 'bunny';
    const k = (typeof PET_KINDS !== 'undefined' && PET_KINDS[kind]) ? kind : 'bunny';
    const c = (pet && pet.c) | 0;
    const st = (typeof stageOf === 'function') ? stageOf(+(pet && pet.xp) || 0) : 2;
    if (typeof buildPet !== 'function') return null;
    const m = buildPet(k, c, st);
    try { if (typeof dress === 'function' && pet && pet.acc) dress(m, pet.acc); } catch (e){}
    try {
      const tag = (typeof label === 'function') ? label('🐾 ' + ((pet && (pet.n || pet.name)) || 'Salon Pal'), 'rgba(255,111,181,.92)', '#fff', 220) : null;
      if (tag){ tag.scale.multiplyScalar(0.5); tag.position.y = (m.top || 1.2) + 0.45; m.g.add(tag); }
    } catch (e){}
    m.g.position.set((P && P.x || 0) + 1.1, 0, (P && P.z || 0) - 1.1);
    scene.add(m.g);
    spa.mesh = m; spa.meshFor = pet; spa.trash.push(m.g);
    return m;
  }
  function spaDropPet(){
    if (!spa || !spa.mesh) return;
    try { if (spa.mesh.g && spa.mesh.g.parent) spa.mesh.g.parent.remove(spa.mesh.g); } catch (e){}
    spa.mesh = null; spa.meshFor = null;
  }
  function spaDrivePet(dt){
    if (!spa || !spa.mesh || !spa.mesh.g || typeof P === 'undefined') return;
    const M = spa.mesh;
    const tx = (P.x || 0) + Math.sin((P.face || 0) + 0.4) * 1.15;
    const tz = (P.z || 0) + Math.cos((P.face || 0) + 0.4) * 1.15;
    const dx = tx - M.g.position.x, dz = tz - M.g.position.z, dd = Math.hypot(dx, dz);
    let sp = 0, y = 0;
    if (spa.busy){
      y = Math.sin((spa.busy.t || 0) * 6) * 0.12;
      if (spa.busy.kind === 'dry') y = Math.abs(Math.sin((spa.busy.t || 0) * 8)) * 0.28;
    }
    if (dd > 0.3){
      const v = Math.min(6.5, dd * 4);
      M.g.position.x += dx / dd * v * dt;
      M.g.position.z += dz / dd * v * dt;
      M.g.rotation.y = Math.atan2(dx, dz);
      sp = v;
    }
    M.g.position.y = y;
    if (typeof animPet === 'function') animPet(M, sp > 0.5 ? 1 : 0, sp, dt, (typeof worldT !== 'undefined' ? worldT : 0));
    if (spa.run && spa.run.aura && M.g){
      spa.auraT = (spa.auraT || 0) + dt;
      const pulse = 0.85 + Math.sin(spa.auraT * 5) * 0.15;
      if (spa.aura && spa.aura.material) spa.aura.material.opacity = 0.35 * pulse;
      spa.aura.position.copy(M.g.position); spa.aura.position.y = 0.7;
    }
  }
  function spaAura(on){
    if (!spa) return;
    if (spa.aura){ try { if (spa.aura.parent) spa.aura.parent.remove(spa.aura); } catch (e){} spa.aura = null; }
    if (!on || typeof THREE === 'undefined') return;
    const m = new THREE.Mesh(new THREE.SphereGeometry(1.05, 16, 16), new THREE.MeshBasicMaterial({color:0xffe566, transparent:true, opacity:0.4, depthWrite:false}));
    scene.add(m); spa.aura = m; spa.trash.push(m);
  }
  function spaBowMesh(){
    if (!spa || !spa.mesh || !spa.mesh.g || !spa.run || !spa.run.bow) return;
    try { if (spa.bowMesh && spa.bowMesh.parent) spa.bowMesh.parent.remove(spa.bowMesh); } catch (e){}
    const col = spa.run.bow === 'bandana' ? 0xffd60a : spa.run.bow === 'flower' ? 0xff8fab : 0xff4d8a;
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), new THREE.MeshLambertMaterial({color: col}));
    m.position.set(0.2, (spa.mesh.top || 1.1) + 0.08, 0.15);
    spa.mesh.g.add(m); spa.bowMesh = m;
  }
  function spaOpenPick(kind, on){
    const ids = {pet:'spaPick', bow:'spaBows'};
    const id = ids[kind];
    const el = id && document.getElementById(id);
    if (!el) return;
    if (on){
      document.querySelectorAll('#spaPick, #spaBows').forEach(n => { if (n !== el) n.classList.remove('show'); });
      el.classList.add('show');
      if (kind === 'pet') spaPaintPets();
      if (kind === 'bow') spaPaintBows();
      try { if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock(); } catch (e){}
    } else el.classList.remove('show');
  }
  function spaPickerOpen(){ return !!(document.querySelector('#spaPick.show, #spaBows.show')); }
  function spaPaintPets(){
    const box = document.getElementById('spaPetList'); if (!box) return;
    const pets = spaPets();
    box.innerHTML = pets.map((p, i) => {
      const nm = (p.n || p.name || 'Pal');
      const em = p.emoji || '🐾';
      return '<button type="button" class="spapet" data-spa-pet="' + i + '">' + em + ' ' + String(nm).replace(/</g,'') + (p.pal ? ' <small>starter</small>' : '') + '</button>';
    }).join('');
  }
  function spaPaintBows(){
    const R = spaRules(); if (!R) return;
    const box = document.getElementById('spaBowList'); if (!box) return;
    box.innerHTML = R.SPA_BOWS.map(b => {
      const on = spa && spa.run && spa.run.bow === b.id ? ' on' : '';
      return '<button type="button" class="spabow' + on + '" data-spa-bow="' + b.id + '">' + b.emoji + ' ' + b.name + '</button>';
    }).join('');
  }
  function spaBind(){
    if (typeof window !== 'undefined' && window.__spaBound) return;
    if (typeof window !== 'undefined') window.__spaBound = true;
    const act = document.getElementById('spaAct');
    if (act) act.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); spaAct(); };
    ['spaPickX','spaBowsX'].forEach(id => {
      const x = document.getElementById(id);
      if (x) x.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); spaOpenPick('pet', false); spaOpenPick('bow', false); };
    });
    const pets = document.getElementById('spaPick');
    if (pets) pets.addEventListener('click', ev => {
      if (ev.target === pets){ spaOpenPick('pet', false); return; }
      const b = ev.target.closest && ev.target.closest('[data-spa-pet]');
      if (b){ ev.preventDefault(); spaChoosePet(+b.getAttribute('data-spa-pet')); }
    });
    const bows = document.getElementById('spaBows');
    if (bows) bows.addEventListener('click', ev => {
      if (ev.target === bows){ spaOpenPick('bow', false); return; }
      const b = ev.target.closest && ev.target.closest('[data-spa-bow]');
      if (b){ ev.preventDefault(); spaChooseBow(b.getAttribute('data-spa-bow')); }
    });
    if (typeof window !== 'undefined'){
      window.__spaDebug = {
        start: (i) => spaChoosePet(i || 0),
        do: (id) => spaDoStation(id),
        finish: () => spaComplete(),
        all: () => {
          const R = spaRules(); if (!R || !spa) return {ok:false};
          spaChoosePet(0);
          R.SPA_STATIONS.forEach(s => spaDoStation(s.id));
          return spaComplete();
        },
        state: () => spa && spa.sv,
        run: () => spa && spa.run
      };
    }
  }
  function spaChoosePet(i){
    const R = spaRules(); if (!R || !spa) return false;
    const pets = spaPets();
    const pet = pets[i] || pets[0] || R.spaStarter();
    const rec = R.spaStart(spa.run || R.spaNewRun(), pet);
    if (!rec.ok) return false;
    spa.run = rec.run;
    spaAttachPet(pet);
    spaAura(false);
    spaOpenPick('pet', false);
    if (typeof banner === 'function') banner('🛁 ' + R.spaPetName(pet) + ' is ready for a cozy spa day!');
    spaHud('Walk to the 🛁 Bubble Bath to start!', '🛁 Bath');
    return true;
  }
  function spaChooseBow(id){
    const R = spaRules(); if (!R || !spa || !spa.run) return false;
    const rec = R.spaPickBow(spa.run, id);
    if (!rec.ok) return false;
    spaBowMesh();
    spaPaintBows();
    if (typeof banner === 'function') banner(rec.bow.emoji + ' ' + rec.bow.name + ' — a free salon finish!');
    return true;
  }
  function spaDoStation(id){
    const R = spaRules(); if (!R || !spa || !spa.run || !spa.run.on) return {ok:false, why:'run'};
    if (id === 'spritz'){
      if (!spa.run.bow) spaOpenPick('bow', true);
    }
    const rec = R.spaDo(spa.run, id);
    if (!rec.ok) return rec;
    const spot = SPA_SPOTS[id] || {x:0,z:0};
    spa.busy = {kind:id, t:0, dur:1.15};
    spaBurst(id, spot.x, 1.1, spot.z);
    if (id === 'spritz') spaBowMesh();
    if (typeof banner === 'function') banner(rec.station.emoji + ' ' + rec.station.name + '!');
    if (rec.all) spaComplete();
    return rec;
  }
  function spaComplete(){
    const R = spaRules(); if (!R || !spa || !spa.run) return {ok:false};
    if (spa.run.recordResult) return spa.run.recordResult;
    const fin = R.spaFinish(spa.run);
    if (!fin.ok) return fin;
    const rec = R.spaRecord(spa.sv, spa.run, Date.now());
    if (rec.ok){
      spa.run.recordResult = rec;
      spa.sv = rec.state;
      spaSave(spa.sv);
      if (rec.coins && typeof setCoins === 'function'){
        try { setCoins((typeof coins === 'number' ? coins : 0) + rec.coins); } catch (e){}
      }
      spaAura(true);
      const msg = rec.coins
        ? ('✨ ' + (spa.run.petName || 'Your pal') + ' is glowing!  +' + rec.coins + ' 🪙')
        : ('✨ ' + (spa.run.petName || 'Your pal') + ' is glowing!  Today\'s spa coins are all handed out — still free to pamper.');
      if (typeof banner === 'function') banner(msg);
      spaHud('What a shine! Visit Pippa to start another spa day.', '🛁 Again');
    }
    return rec;
  }
  function spaAct(){
    if (!spa) return false;
    if (spaPickerOpen()) return true;
    const at = spaAt();
    const R = spaRules(); if (!R) return false;
    if (at === 'desk' || !spa.run || !spa.run.on || spa.run.done){
      if (at === 'desk' || !at){ spaOpenPick('pet', true); return true; }
    }
    if (!spa.run || !spa.run.on){ spaOpenPick('pet', true); return true; }
    if (at === 'bath' || at === 'dry' || at === 'brush' || at === 'spritz'){
      spaDoStation(at); return true;
    }
    if (typeof banner === 'function') banner('Visit each spa station: bath, blow-dry, brush, then a free bow and spritz!');
    return true;
  }
  function buildPetSpa(){
    const R = spaRules();
    spa = {sv: R ? R.spaLoad((typeof load === 'function') ? load(R.SPA_KEY, null) : null, Date.now()) : null, run: R ? R.spaNewRun() : null, fx: [], trash: [], mesh: null, aura: null, busy: null};
    if (typeof scene !== 'undefined' && scene) scene.background = new THREE.Color('#ffe8f5');
    plat(0, 0, 0, 30, 24, '#fff0f8', 0.3);
    plat(0, 0.08, 0, 22, 18, '#ffd6ea', 0.08);
    // walls
    plat(0, 2.2, -11.5, 30, 0.5, '#f7c1e0', 4.4);
    plat(-15, 2.2, 0, 0.5, 24, '#f7c1e0', 4.4);
    plat(15, 2.2, 0, 0.5, 24, '#f7c1e0', 4.4);
    plat(0, 2.2, 11.8, 30, 0.5, '#f7c1e0', 4.4);
    // desk + Pippa
    plat(0, 1.1, 8.2, 5.5, 1.8, '#c9a0ff', 1.1);
    plat(0, 0.2, 4.4, 3.2, 3.2, '#ffe08a', 0.16);
    try {
      const pip = (typeof label === 'function') ? label('💜 Pippa · Spa Keeper', 'rgba(124,80,180,.95)', '#fff', 360) : null;
      if (pip){ pip.position.set(0, 2.7, 8.2); scene.add(pip); spa.trash.push(pip); }
    } catch (e){}
    // bubble tub
    plat(-7, 0.55, -1.2, 3.2, 2.6, '#7fd6ff', 0.7);
    plat(-7, 0.85, -1.2, 2.4, 1.8, '#d6f6ff', 0.35);
    // dryer
    plat(7, 0.25, -1.2, 2.6, 2.6, '#fff3bf', 0.25);
    plat(7, 1.5, -2.2, 0.5, 0.5, '#ffd23f', 2.4);
    plat(7, 2.6, -1.5, 1.4, 1.4, '#fff', 0.35);
    // brush table
    plat(-7, 0.85, -7.2, 2.8, 2.2, '#ffb3c7', 0.85);
    // spritz vanity
    plat(7, 0.85, -7.2, 2.8, 2.2, '#d4b3ff', 0.85);
    plat(7, 1.8, -8.1, 2.4, 0.2, '#fff', 1.4);
    Object.keys(SPA_SPOTS).forEach(k => {
      const s = SPA_SPOTS[k];
      try {
        const L = (typeof label === 'function') ? label(s.emoji + ' ' + s.name, 'rgba(29,35,64,.9)', '#fff', 340) : null;
        if (L){ L.position.set(s.x, k === 'desk' ? 3.3 : 2.35, s.z); L.scale.multiplyScalar(0.7); scene.add(L); spa.trash.push(L); }
      } catch (e){}
    });
    Object.assign(P, {x:0, y:0.05, z:3.2, vx:0, vy:0, vz:0});
    P.face = 0; cam.yaw = 0; cam.pitch = 0.3; cam.dist = 11;
    checkpoints[0] = {idx:0, spawn:{x:0,y:0.05,z:3.2}, flag:new THREE.Object3D()};
  }
  function spaEnter(){
    if (!spa) return;
    cam.pitch = 0.3; cam.dist = 11;
    spaBind();
    const box = document.getElementById('spaBox'); if (box) box.style.display = '';
    spaHud('Say hi to Pippa and pick a pet for a cozy spa day!', '💜 Hi Pippa');
    if (typeof banner === 'function') banner('🛁 Welcome to Pippa\'s Pet Spa! Four stations, a free bow, and a sparkle finish.');
  }
  function spaUpdate(dt){
    if (!spa || mode !== 'petspa') return;
    spa.fx = (spa.fx || []).filter(f => {
      f.t += dt;
      f.m.position.y += (f.vy || 1) * dt;
      if (f.kind === 'bath') f.m.position.x += Math.sin(f.t * 4) * dt * 0.3;
      if (f.m.material) f.m.material.opacity = Math.max(0, 0.9 - f.t * 0.85);
      if (f.t > 1.1){ try { if (f.m.parent) f.m.parent.remove(f.m); f.m.geometry && f.m.geometry.dispose(); } catch (e){} return false; }
      return true;
    });
    if (spa.busy){ spa.busy.t += dt; if (spa.busy.t >= spa.busy.dur) spa.busy = null; }
    spaDrivePet(dt);
    if (spaPickerOpen()){ spaHud('', ''); return; }
    const at = spaAt();
    if (!spa.run || !spa.run.on || spa.run.done){
      if (at === 'desk') spaHud('Ask Pippa to pamper a pal.', '💜 Pick a pet');
      else spaHud('Walk up to Pippa\'s desk to start a spa day.', '');
      return;
    }
    const R = spaRules();
    const done = (spa.run.doneAt || {});
    if (at === 'bath' || at === 'dry' || at === 'brush' || at === 'spritz'){
      const st = R && R.spaStation(at);
      spaHud((done[at] ? 'Already glowing here — visit the next station!' : ('Time for ' + (st ? st.emoji + ' ' + st.name : at) + '!')), st ? (st.emoji + ' ' + st.name) : '✨ Groom');
    } else {
      const next = (R && R.SPA_STATIONS || []).find(s => !done[s.id]);
      spaHud(next ? ('Next: ' + next.emoji + ' ' + next.name) : 'All done — sparkle time!', next ? next.emoji + ' Next' : '✨');
    }
  }
  function spaKey(e){
    if (mode !== 'petspa' || !spa || e.repeat) return false;
    const c = e.code || e.key;
    if (spaPickerOpen() && (c === 'Escape' || c === 'Esc' || c === 'KeyB')){ spaOpenPick('pet', false); spaOpenPick('bow', false); return true; }
    if (spaPickerOpen() && spa && spa.run && spa.run.on && e.code && /^Digit[1-3]$/.test(e.code)){
      const R = spaRules();
      const b = R && R.SPA_BOWS[+e.code.slice(-1) - 1];
      if (b){ spaChooseBow(b.id); return true; }
    }
    if (c === 'KeyE' || c === 'KeyF' || c === 'e' || c === 'f'){ spaAct(); return true; }
    return false;
  }
  function spaPad(jp){
    if (mode !== 'petspa' || !spa || !jp) return false;
    if (spaPickerOpen() && jp[1]){ spaOpenPick('pet', false); spaOpenPick('bow', false); spa._pad = true; return true; }
    if (jp[0] || jp[2] || jp[3]){
      if (!spa._pad){ spa._pad = true; spaAct(); }
      return true;
    }
    spa._pad = false;
    return false;
  }
  function spaStop(){
    if (!spa) return;
    spaOpenPick('pet', false); spaOpenPick('bow', false);
    spaDropPet(); spaAura(false);
    try { (spa.fx || []).forEach(f => { if (f.m && f.m.parent) f.m.parent.remove(f.m); }); } catch (e){}
    try { (spa.trash || []).forEach(m => { if (m && m.parent) m.parent.remove(m); }); } catch (e){}
    const box = document.getElementById('spaBox'); if (box) box.style.display = 'none';
    const act = document.getElementById('spaAct'); if (act) act.classList.remove('show');
    spa = null;
  }
