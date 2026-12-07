  /* ---------- 🎯 Blockshot Arena: first-person blocky-gun free-for-all (bots only when you play alone) ---------- */
  const BLR = (typeof BlasterRules !== 'undefined' && BlasterRules) ? BlasterRules : (window.BlasterRules || {});
  let bl = null;
  const BL_SKIN_CSS = {
    classic: c => c,
    candy: c => `repeating-linear-gradient(45deg, ${c} 0 8px, #fff 8px 14px)`,
    camo: c => `radial-gradient(circle at 30% 30%, #ffd6e8 0 22%, transparent 23%), radial-gradient(circle at 70% 60%, #c6f6d5 0 24%, transparent 25%), radial-gradient(circle at 40% 80%, #cfe3ff 0 18%, transparent 19%), ${c}`,
    galaxy: () => 'radial-gradient(circle at 25% 30%, #fff 0 2px, transparent 3px), radial-gradient(circle at 70% 65%, #fff 0 1.5px, transparent 2.5px), radial-gradient(circle at 55% 25%, #ffe08a 0 2px, transparent 3px), radial-gradient(circle at 50% 50%, #6d3bd6, #1b1446)',
    rainbow: () => 'linear-gradient(90deg, #ff5d73, #ffb43a, #ffe14d, #4fd17a, #47b4ff, #a66bff)',
    glitter: () => 'radial-gradient(circle at 30% 35%, #fff 0 2px, transparent 3px), radial-gradient(circle at 72% 60%, #fff7c2 0 2px, transparent 3px), linear-gradient(135deg, #ffe066, #d9a400 60%, #fff1a8)'
  };
  function blRules(){ return BLR; }
  function blB(id){ return BLR.blBlaster ? BLR.blBlaster(id) : null; }
  function blMyUid(){ return mp.on ? mp.me : 'me'; }
  function blName(uid){
    if (uid === blMyUid()) return 'You';
    if (bl && bl.bots){ const B = bl.bots.find(b => b.uid === uid); if (B) return B.emoji + ' ' + B.name; }
    const L = mpLook(uid); return L ? L.short : 'Player';
  }
  function blLoadState(){ let raw = null; try { raw = localStorage.getItem(BLR.BL_KEY || 'rubloxBlasterV1'); } catch (e){} return BLR.blLoad ? BLR.blLoad(raw) : {xp: 0}; }
  function blSaveState(){ try { localStorage.setItem(BLR.BL_KEY || 'rubloxBlasterV1', JSON.stringify(bl.save)); } catch (e){} }
  function blAch(k){ try { if (typeof window.achNote === 'function') window.achNote(k); } catch (e){} }
  function blGoreRank(){
    try {
      const G = (typeof GoreRules !== 'undefined' && GoreRules) || window.GoreRules;
      const s = typeof goreSetting === 'function' ? goreSetting() : 'off';
      if (!G || !G.goreRank) return s === 'off' ? 0 : 1;
      const eff = G.goreEffective ? G.goreEffective(s, {lessScary: false}) : s;
      return G.goreRank(eff) || 0;
    } catch (e){ return 0; }
  }

  /* ----- skin textures for the toy blasters ----- */
  function blSkinTex(pat, base){
    const key = pat + base; bl.texCache = bl.texCache || {};
    if (bl.texCache[key]) return bl.texCache[key];
    const t = canvasTex(64, 64, c => {
      c.fillStyle = base; c.fillRect(0, 0, 64, 64);
      if (pat === 'candy'){ c.fillStyle = '#ffffff'; for (let i = -64; i < 128; i += 16){ c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 7, 0); c.lineTo(i + 71, 64); c.lineTo(i + 64, 64); c.fill(); } }
      else if (pat === 'camo'){ [['#ffd6e8', 14, 16, 12], ['#c6f6d5', 44, 34, 14], ['#cfe3ff', 22, 48, 10], ['#fff2b3', 50, 10, 9]].forEach(([col, x, y, r]) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }); }
      else if (pat === 'galaxy'){ c.fillStyle = '#231a5c'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#6d3bd6'; c.beginPath(); c.arc(32, 32, 22, 0, 7); c.fill(); c.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) c.fillRect((i * 37) % 64, (i * 23) % 64, 2, 2); }
      else if (pat === 'rainbow'){ ['#ff5d73', '#ffb43a', '#ffe14d', '#4fd17a', '#47b4ff', '#a66bff'].forEach((col, i) => { c.fillStyle = col; c.fillRect(0, i * 11, 64, 11); }); }
      else if (pat === 'glitter'){ c.fillStyle = '#e8b80f'; c.fillRect(0, 0, 64, 64); for (let i = 0; i < 40; i++){ c.fillStyle = i % 3 ? '#fff3a3' : '#ffffff'; c.fillRect((i * 29) % 64, (i * 41) % 64, 2, 2); } }
    });
    bl.texCache[key] = t; return t;
  }
  function blSkinPat(skinId){ const P = BLR.BL_PATTERNS || {}; return P[skinId] || P.classic || {id: 'classic', name: 'Classic'}; }
  const blAcc = b => shade(b.color, -45);
  const blLevel = () => BLR.blLevelInfo(bl.save.xp).level;
  const blMapOf = id => BLR.blMap(id) || BLR.BL_MAPS[0];
  const blBox = box => { const p = box.mesh.position; return {x: p.x, y: p.y, z: p.z, hw: box.hw, hh: box.hh, hd: box.hd}; };
  const blLife = b => b.life || (b.kind === 'lob' ? 3 : b.kind === 'bounce' ? 2.6 : b.kind === 'sniper' ? 1.2 : 1.1);
  function blGunMat(color, opts = {}){
    return new THREE.MeshLambertMaterial(Object.assign({color, depthTest: false, depthWrite: false, transparent: true, opacity: 1}, opts));
  }
  /* blocky, toy-like gun models by type: boxes only (body painted by the skin), plus a muzzle point and an ejection port */
  const BL_LOOKS = {
    //        [w, h, d, x, y, z, part]   part: b = body (skin), d = dark metal, w = wood/grip, m = light metal
    pistol:   [[.11,.13,.34,0,.02,-.08,'b'],[.08,.07,.12,0,.03,-.28,'d'],[.09,.2,.1,0,-.12,.04,'w'],[.03,.03,.03,0,.1,-.22,'d']],
    revolver: [[.1,.1,.2,0,.04,-.02,'m'],[.13,.13,.12,0,.02,-.13,'b'],[.07,.07,.26,0,.05,-.32,'m'],[.09,.21,.1,0,-.11,.08,'w']],
    smg:      [[.12,.14,.42,0,.02,-.1,'b'],[.06,.06,.16,0,.03,-.38,'d'],[.08,.24,.08,0,-.15,-.1,'d'],[.08,.16,.08,0,-.1,.08,'w'],[.06,.06,.14,0,.02,.18,'d']],
    rifle:    [[.12,.15,.6,0,.02,-.12,'b'],[.05,.05,.26,0,.04,-.54,'d'],[.08,.22,.1,0,-.14,-.16,'d'],[.08,.16,.08,0,-.1,.06,'w'],[.1,.14,.26,0,0,.28,'b'],[.05,.06,.18,0,.12,-.1,'d']],
    shotgun:  [[.12,.13,.5,0,.03,-.08,'b'],[.07,.07,.4,0,.08,-.44,'d'],[.1,.08,.22,0,-.02,-.42,'w'],[.08,.17,.08,0,-.1,.08,'w'],[.1,.14,.28,0,0,.3,'w']],
    sniper:   [[.11,.13,.66,0,.02,-.1,'b'],[.045,.045,.4,0,.04,-.62,'d'],[.08,.08,.3,0,.15,-.08,'d'],[.08,.16,.08,0,-.1,.06,'w'],[.1,.15,.32,0,-.01,.34,'b']],
    lmg:      [[.15,.17,.62,0,.02,-.1,'b'],[.07,.07,.28,0,.04,-.56,'d'],[.16,.18,.18,0,-.14,-.06,'d'],[.08,.16,.08,0,-.1,.12,'w'],[.12,.14,.24,0,0,.32,'b'],[.03,.12,.03,-.04,-.08,-.5,'d'],[.03,.12,.03,.04,-.08,-.5,'d']],
    launcher: [[.15,.15,.44,0,.03,-.06,'b'],[.12,.12,.24,0,.05,-.38,'d'],[.08,.17,.08,0,-.1,.06,'w'],[.1,.13,.22,0,0,.26,'b'],[.05,.09,.05,0,.15,-.16,'d']],
    dmr:      [[.11,.14,.62,0,.02,-.1,'b'],[.045,.045,.32,0,.04,-.56,'d'],[.07,.07,.22,0,.15,-.06,'d'],[.07,.18,.08,0,-.13,-.14,'d'],[.08,.16,.08,0,-.1,.06,'w'],[.1,.14,.28,0,0,.32,'w']]
  };
  function blMakeGun(b, skinId, fp){
    const g = new THREE.Group();
    const pat = blSkinPat(skinId), tex = blSkinTex(pat.id, b.color);
    const M = fp ? (c, o) => blGunMat(c, o) : (c, o) => new THREE.MeshLambertMaterial(Object.assign({color: c}, o || {}));
    const mats = {b: M('#ffffff', {map: tex}), d: M('#25282f'), w: M(b.look === 'revolver' || b.look === 'shotgun' || b.look === 'dmr' ? '#8b5a2b' : '#30333a'), m: M('#b9bfc9')};
    const parts = BL_LOOKS[b.look] || BL_LOOKS.pistol;
    let tipZ = 0;
    parts.forEach(([w, h, d, x, y, z, k]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats[k] || mats.b); m.position.set(x, y, z); g.add(m); tipZ = Math.min(tipZ, z - d / 2); });
    const barrel = parts[1];
    g.userData.muzzle = new THREE.Vector3(0, barrel[4], tipZ - .02);
    g.userData.port = new THREE.Vector3(.07, .06, -.05);
    if (fp){
      const fm = new THREE.MeshBasicMaterial({color: '#ffd24a', transparent: true, opacity: .95, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending});
      const flash = new THREE.Group();
      const star = new THREE.Shape(); for (let i = 0; i <= 10; i++){ const a = i / 10 * Math.PI * 2, r = i % 2 ? .05 : .13; const px = Math.cos(a) * r, py = Math.sin(a) * r; if (i) star.lineTo(px, py); else star.moveTo(px, py); }
      const sg = new THREE.ShapeGeometry(star);
      const f1 = new THREE.Mesh(sg, fm); flash.add(f1);
      const f2 = new THREE.Mesh(new THREE.PlaneGeometry(.07, .3), fm); f2.rotation.x = Math.PI / 2; f2.position.z = -.12; flash.add(f2);
      const f3 = new THREE.Mesh(new THREE.PlaneGeometry(.3, .07), fm); f3.rotation.y = Math.PI / 2; f3.position.z = -.12; flash.add(f3);
      flash.position.copy(g.userData.muzzle); flash.visible = false; g.add(flash); g.userData.flash = flash;
      g.traverse(o => { if (o.isMesh) o.renderOrder = 999; });
    }
    return g;
  }

  /* ----- map building ----- */
  function blAddSolid(fn){ const before = solids.length; const r = fn(); for (let i = before; i < solids.length; i++){ bl.mapSolids.push(solids[i]); bl.mapMeshes.push(solids[i].mesh); } return r; }
  function blClearMap(){
    if (!bl) return;
    const set = new Set(bl.mapSolids);
    solids = solids.filter(b => !set.has(b));
    bl.mapMeshes.forEach(m => { scene.remove(m); m.traverse(o => { if (o.geometry) o.geometry.dispose(); }); });
    bl.mapSolids = []; bl.mapMeshes = [];
  }
  function blBuildMap(id){
    blClearMap();
    const map = blMapOf(id), S = map.S;
    bl.map = map;
    scene.background = new THREE.Color(map.sky);
    if (scene.fog) scene.fog.color.set(map.fog); else scene.fog = new THREE.Fog(map.fog, 60, 160);
    scene.fog.near = 55; scene.fog.far = 150;
    const floorTex = canvasTex(32, 32, c => { c.fillStyle = map.floor; c.fillRect(0, 0, 32, 32); c.fillStyle = map.floor2; c.fillRect(0, 0, 16, 16); c.fillRect(16, 16, 16, 16); });
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(S / 2, S / 2);
    blAddSolid(() => { const f = plat(0, 0, 0, S * 2 + 4, S * 2 + 4, map.floor, 1, {material: new THREE.MeshLambertMaterial({map: floorTex}), noEdge: true}); f.floorOnly = true; return f; });
    const wh = 7;
    blAddSolid(() => { plat(0, wh, -S - 1, S * 2 + 4, 2, map.wall, wh); plat(0, wh, S + 1, S * 2 + 4, 2, map.wall, wh); plat(-S - 1, wh, 0, 2, S * 2, map.wall, wh); plat(S + 1, wh, 0, 2, S * 2, map.wall, wh); });
    map.cover.forEach(([x, z, w, d, h, ci]) => blAddSolid(() => plat(x, h, z, w, d, map.cols[ci % map.cols.length], h)));
    (map.ramps || []).forEach(([x, z, w, dir, n, col]) => blAddSolid(() => stairs(x, z, dir === 'z' ? [0, 1] : dir === '-z' ? [0, -1] : dir === 'x' ? [1, 0] : [-1, 0], w, n, col)));
    // little decorations on the walls: big polka dots so every map has its own look
    for (let i = 0; i < 10; i++){
      const a = i / 10 * Math.PI * 2, x = Math.cos(a) * (S + .02), z = Math.sin(a) * (S + .02);
      if (Math.abs(x) < S - 1 && Math.abs(z) < S - 1) continue;
      const dot = new THREE.Mesh(new THREE.CircleGeometry(1.2, 18), new THREE.MeshBasicMaterial({color: map.cols[i % map.cols.length]}));
      const cx = Math.max(-S, Math.min(S, x)), cz = Math.max(-S, Math.min(S, z));
      dot.position.set(cx, 4, cz); dot.lookAt(0, 4, 0); scene.add(dot); bl.mapMeshes.push(dot);
    }
    bl.builtMap = id;
  }
  function buildBlaster(){
    bl = {
      save: blLoadState(), mapSolids: [], mapMeshes: [], phase: 'pick', t: 0, left: 0, bots: [], shots: [], fx: [], decals: [],
      tags: {}, me: null, cur: 'handgun', w: {}, held: false, prevHeld: false, recoil: 0, bob: 0, gun: null, gunKey: '', hudT: 0, netT: 0, shotNetT: 0,
      feed: [], earnedXp: 0, endInfo: null, pendingUnlocks: [], ready: 0, built: false, botFireMul: 1, lastHitT: -9, hitMarkT: 0
    };
    bl.cur = bl.save.cur || 'handgun';
    const mapId = bl.save.map || 'toybox';
    blBuildMap(mapId);
    const sp = (BLR.BL_SPAWNS || [[0, 20]])[0];
    checkpoints[0] = {idx: 0, spawn: {x: sp[0], y: 1, z: sp[1]}, flag: new THREE.Object3D()};
    // projectile + fx pools live in the scene; geometry shared
    bl.geo = {tracer: new THREE.BoxGeometry(.05, .05, 1.1), nade: new THREE.SphereGeometry(.18, 10, 8), puff: new THREE.SphereGeometry(.35, 8, 6), bit: new THREE.BoxGeometry(.14, .14, .14), casing: new THREE.BoxGeometry(.035, .035, .08)};
    bl.built = true;
  }

  /* ----- weapons ----- */
  function blUnlocked(){ return BLR.blUnlockedBlasters ? BLR.blUnlockedBlasters(blLevel()) : ['handgun']; }
  function blResetWeapons(){
    bl.w = {};
    (BLR.BL_BLASTERS || []).forEach(b => { bl.w[b.id] = BLR.blNewWeapon(b); });
    if (!blUnlocked().includes(bl.cur)) bl.cur = 'handgun';
  }
  function blSwap(dir){
    const list = blUnlocked(); if (!list.length) return;
    const i = Math.max(0, list.indexOf(bl.cur));
    blSelect(list[(i + dir + list.length) % list.length]);
  }
  function blSelect(id){
    if (!blUnlocked().includes(id) || id === bl.cur) return;
    const w = bl.w[bl.cur]; if (w){ w.charge = 0; w.spin = 0; }
    bl.cur = id; bl.save.cur = id; blSaveState();
    bl.swapT = .25; beep([380, 520], .05, 'triangle', .04);
    blUpdateGun(); blHud(true);
  }
  function blReload(){
    const b = blB(bl.cur), w = bl.w[bl.cur];
    if (b && w && BLR.blStartReload(w, bl.t, b)) beep([300, 450], .06, 'triangle', .04);
  }
  function blUpdateGun(){
    const b = blB(bl.cur); if (!b) return;
    const skin = BLR.blSkinOf(bl.save, b.id), key = b.id + ':' + skin;
    if (bl.gun && bl.gunKey === key) return;
    if (bl.gun){ scene.remove(bl.gun); bl.gun.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
    bl.gun = blMakeGun(b, skin, true); bl.gun.scale.setScalar(.72); bl.gunKey = key; scene.add(bl.gun);
  }
  function blEye(){ return {x: P.x - Math.sin(cam.yaw) * .22, y: P.y + eyeHeight(), z: P.z - Math.cos(cam.yaw) * .22}; }
  function blAimDir(){
    const cp = Math.cos(cam.pitch);
    return [-Math.sin(cam.yaw) * cp, -Math.sin(cam.pitch), -Math.cos(cam.yaw) * cp];
  }
  function blSpawnShot(owner, b, o, d, dmg, visualOnly){
    const lob = b.kind === 'lob';
    let m;
    if (lob) m = new THREE.Mesh(bl.geo.nade, new THREE.MeshLambertMaterial({color: '#5b7a3a'}));
    else m = new THREE.Mesh(bl.geo.tracer, new THREE.MeshBasicMaterial({color: b.kind === 'sniper' || b.kind === 'pierce' ? '#fff3b0' : '#ffd96a', transparent: true, opacity: .9}));
    m.position.set(o[0], o[1], o[2]); scene.add(m);
    const v = [d[0] * b.speed, d[1] * b.speed + (lob ? 3.5 : 0), d[2] * b.speed];
    if (!lob) m.lookAt(o[0] + v[0], o[1] + v[1], o[2] + v[2]);
    const s = {m, x: o[0], y: o[1], z: o[2], v, owner, b, dmg, life: blLife(b), bounces: b.bounces || 0, pierce: b.pierce || 0, hit: new Set(), visual: !!visualOnly, grav: b.grav || 0};
    bl.shots.push(s);
    if (bl.shots.length > 160){ const old = bl.shots.shift(); scene.remove(old.m); old.m.material.dispose(); }
    return s;
  }
  function blFireFrom(owner, b, o, aim, dmg, rng){
    const n = b.pellets || 1;
    for (let i = 0; i < n; i++){
      const d = n > 1 || b.spread ? BLR.blSpreadDir(aim, b.spread || 0, rng || Math.random) : aim;
      blSpawnShot(owner, b, o, d, dmg, false);
    }
  }
  /* gun sounds: a short filtered noise "crack" plus a low thump, shaped per gun type */
  const BL_SND = {semi: [2600, .09, 150, .1], spread: [900, .22, 70, .16], auto: [3000, .06, 170, .07], burst: [2400, .07, 140, .08], sniper: [1300, .4, 60, .17], spin: [2000, .07, 110, .08], lob: [500, .18, 55, .12], pierce: [1700, .2, 90, .13]};
  let blNoise = null, blSndN = 0, blSndT = 0;
  function blGunSound(b, vol){
    if (typeof muted !== 'undefined' && muted) return;
    const now = performance.now(); if (now - blSndT > 1000){ blSndT = now; blSndN = 0; } if (++blSndN > 30) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const ac = actx, t = ac.currentTime, P = BL_SND[b.kind] || BL_SND.semi, v = (vol == null ? 1 : vol) * P[3];
      if (!blNoise){ blNoise = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const d = blNoise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = blNoise; f.type = 'lowpass'; f.frequency.setValueAtTime(P[0], t); f.frequency.exponentialRampToValueAtTime(Math.max(200, P[0] * .25), t + P[1]);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + P[1]);
      src.connect(f); f.connect(g); g.connect(ac.destination); src.start(t, Math.random() * .3); src.stop(t + P[1] + .05);
      const o = ac.createOscillator(), og = ac.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(P[2] * 1.6, t); o.frequency.exponentialRampToValueAtTime(P[2] * .6, t + .12);
      og.gain.setValueAtTime(v * .9, t); og.gain.exponentialRampToValueAtTime(.0008, t + .14);
      o.connect(og); og.connect(ac.destination); o.start(t); o.stop(t + .16);
      if (window.rubloxMusic) rubloxMusic.duck();
    } catch (e){}
  }
  function blFireSound(b, vol){ blGunSound(b, vol); }
  function blCasing(pos, dir, shell){
    const m = new THREE.Mesh(bl.geo.casing, new THREE.MeshLambertMaterial({color: shell ? '#d23b3b' : '#e0b040', transparent: true}));
    if (shell) m.scale.set(1.5, 1.5, 1.4);
    m.position.copy(pos); scene.add(m);
    bl.fx.push({m, v: [dir[0] * 2.6 + (Math.random() - .5), 2.2 + Math.random() * 1.4, dir[1] * 2.6 + (Math.random() - .5)], life: .9, max: .9, grav: 16, spin: true, floor: true});
    if (bl.fx.length > 220){ const f = bl.fx.shift(); scene.remove(f.m); f.m.material.dispose(); }
  }
  function blMuzzleFx(x, y, z){
    const m = new THREE.Mesh(bl.geo.puff, new THREE.MeshBasicMaterial({color: '#ffcc44', transparent: true, opacity: .9}));
    m.position.set(x, y, z); m.scale.setScalar(.45); scene.add(m);
    bl.fx.push({m, v: [0, 0, 0], life: .07, max: .07, grow: .6});
  }
  function blMyFire(dmgOverride){
    const b = blB(bl.cur), w = bl.w[bl.cur];
    if (!b || !w || !BLR.blCanFire(w, bl.t, b)) return false;
    w.ammo--;
    if (b.kind === 'burst'){ w.burstLeft = (w.burstLeft > 0 ? w.burstLeft : b.burst) - 1; w.next = bl.t + (w.burstLeft > 0 ? b.burstGap : b.rate); }
    else w.next = bl.t + b.rate;
    const eye = blEye(), aim = blAimDir();
    let o = [eye.x + aim[0] * .7 + Math.cos(cam.yaw) * .18, eye.y + aim[1] * .7 - .14, eye.z + aim[2] * .7 - Math.sin(cam.yaw) * .18];
    if (bl.gun && bl.gun.userData.muzzle){ const mz = bl.gun.localToWorld(bl.gun.userData.muzzle.clone()); o = [mz.x, mz.y, mz.z]; }
    const dmg = dmgOverride != null ? dmgOverride : b.dmg;
    // shots leave from the muzzle but aim at what the crosshair points at (40 m out)
    const tgt = [eye.x + aim[0] * 40, eye.y + aim[1] * 40, eye.z + aim[2] * 40];
    const dir = b.kind === 'lob' ? aim : BLR.blNorm([tgt[0] - o[0], tgt[1] - o[1], tgt[2] - o[2]]);
    blFireFrom(blMyUid(), b, o, dir, dmg);
    bl.recoil = Math.min(.16, bl.recoil + (b.kick || .03) * 1.4);
    bl.flashT = .055;
    cam.pitch = Math.max(-1.3, cam.pitch - (b.kick || .02) * (bl.zoomed ? .5 : 1));
    cam.yaw += (Math.random() - .5) * (b.kick || .02) * .5;
    if (bl.gun && b.kind !== 'lob' && b.look !== 'revolver'){
      const port = bl.gun.localToWorld(bl.gun.userData.port.clone());
      blCasing(port, [Math.cos(cam.yaw), -Math.sin(cam.yaw)], b.kind === 'spread');
    }
    if (bl.me) bl.me.shield = 0;
    blFireSound(b);
    if (mp.on && bl.t - bl.shotNetT > .12){ bl.shotNetT = bl.t; blNet({k: 'shot', w: b.id, o: o.map(v => +v.toFixed(2)), d: dir.map(v => +v.toFixed(3))}); }
    if (w.ammo <= 0){ w.burstLeft = 0; BLR.blStartReload(w, bl.t, b); }
    return true;
  }
  function blWeaponTick(dt){
    const b = blB(bl.cur), w = bl.w[bl.cur]; if (!b || !w) return;
    (BLR.BL_BLASTERS || []).forEach(x => BLR.blTickReload(bl.w[x.id], bl.t, x));
    const live = bl.me && bl.me.out <= 0 && bl.ready <= 0;
    const held = live && bl.held;
    if (b.kind === 'charge'){
      if (held && BLR.blCanFire(w, bl.t, b)) w.charge = Math.min(b.charge, w.charge + dt);
      else if (!held && w.charge > 0){ const dmg = BLR.blChargeDmg(b, w.charge); w.charge = 0; blMyFire(dmg); }
    } else if (b.kind === 'spin'){
      if (held && w.ammo > 0 && !w.reloading){ w.spin = Math.min(b.spin, w.spin + dt); if (w.spin >= b.spin) blMyFire(); }
      else w.spin = Math.max(0, w.spin - dt * 2);
    } else if (b.kind === 'burst'){
      if ((held || w.burstLeft > 0) && live) blMyFire();
    } else if (held) blMyFire();
    bl.prevHeld = held;
  }

  /* ----- bodies: me, bots, remote players ----- */
  function blTargets(forOwner){
    const out = [];
    const me = blMyUid();
    if (bl.me && bl.me.out <= 0 && forOwner !== me) out.push({uid: me, x: P.x, y: P.y, z: P.z, kind: 'me'});
    bl.bots.forEach(B => { if (B.out <= 0 && B.uid !== forOwner) out.push({uid: B.uid, x: B.x, y: B.y, z: B.z, kind: 'bot', B}); });
    if (mp.on && forOwner === me){
      const now = performance.now();
      mp.ents.forEach((E, uid) => { if (E && E.m === 'blaster' && now - E.seen < 3000 && uid !== me && !(bl.remoteOut[uid] > 0)) out.push({uid, x: E.x, y: E.y, z: E.z, kind: 'remote'}); });
    }
    return out;
  }
  function blDamage(target, dmg, by){
    if (target.kind === 'me') return blHurtMe(dmg, by);
    if (target.kind === 'bot') return blHurtBot(target.B, dmg, by);
    if (target.kind === 'remote'){ blNet({k: 'hit', to: target.uid, dmg: Math.round(dmg)}); return false; }
  }
  function blHurtMe(dmg, by){
    const M = bl.me; if (!M || M.out > 0 || M.shield > 0 || bl.phase !== 'play') return false;
    M.hp -= dmg; M.lastHurt = bl.t; bl.hurtFlash = .35;
    const f = $('#oFlash'); if (f){ f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
    beep([200, 150], .08, 'sawtooth', .03);
    if (M.hp <= 0){ blTagged(blMyUid(), by); return true; }
    return false;
  }
  function blHurtBot(B, dmg, by){
    if (B.out > 0 || B.shield > 0) return false;
    B.hp -= dmg; B.lastHurt = bl.t; B.angry = by;
    if (B.hp <= 0){ blTagged(B.uid, by); return true; }
    return false;
  }
  function blPosOf(uid){
    if (uid === blMyUid()) return {x: P.x, y: P.y, z: P.z};
    const B = bl.bots.find(b => b.uid === uid); if (B) return {x: B.x, y: B.y, z: B.z};
    const E = mp.ents.get(uid); if (E) return {x: E.x, y: E.y, z: E.z};
    return null;
  }
  /* someone got tagged out: poof, score, respawn timer */
  function blTagged(uid, by, fromNet){
    const pos = blPosOf(uid);
    if (pos) blPoof(pos.x, pos.y + 1.3, pos.z, by);
    if (by && by !== uid) bl.tags[by] = (bl.tags[by] || 0) + 1;
    blFeedAdd(by === blMyUid() ? `🎯 You tagged ${blName(uid)}!` : uid === blMyUid() ? `💫 ${blName(by)} tagged you!` : `${blName(by)} tagged ${blName(uid)}`);
    if (uid === blMyUid()){
      const M = bl.me; M.out = BLR.BL_RESPAWN || 2.4; M.hp = BLR.BL_HP || 100;
      SND.die && SND.die();
      const sp = blNextSpawn(uid); M.spawn = sp;
      $('#blOut').classList.add('show'); $('#blOutT').textContent = by ? blName(by) + ' tagged you out!' : 'Tagged out!';
      if (!fromNet && mp.on) blNet({k: 'out', u: uid, by});
    } else {
      const B = bl.bots.find(b => b.uid === uid);
      if (B){ B.out = BLR.BL_RESPAWN || 2.4; B.hp = B.maxHp; B.model.g.visible = false; B.tagL.visible = false; }
      else if (mp.on) bl.remoteOut[uid] = 1.2;
    }
    if (by === blMyUid() && uid !== by){
      bl.myTags = (bl.myTags || 0) + 1; SND.coin && SND.coin(); blAch('bl:tag');
      bl.hitMarkT = .35;
    }
    blHud(true);
    blCheckEnd();
  }
  function blNextSpawn(uid){
    const others = blTargets(uid).filter(t => t.uid !== uid);
    return BLR.blPickSpawn(BLR.BL_SPAWNS, others, Math.random);
  }
  function blPoof(x, y, z, by){
    for (let i = 0; i < 9; i++){
      const m = new THREE.Mesh(bl.geo.puff, new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: .9}));
      m.position.set(x + (Math.random() - .5) * .6, y + (Math.random() - .5) * .8, z + (Math.random() - .5) * .6); scene.add(m);
      bl.fx.push({m, v: [(Math.random() - .5) * 4, Math.random() * 3, (Math.random() - .5) * 4], life: .7, max: .7, grow: 2.2});
    }
    const cols = ['#ff5d73', '#ffd23f', '#4fd17a', '#47b4ff', '#a66bff'];
    for (let i = 0; i < 14; i++){
      const m = new THREE.Mesh(bl.geo.bit, new THREE.MeshBasicMaterial({color: cols[i % cols.length], transparent: true}));
      m.position.set(x, y, z); scene.add(m);
      bl.fx.push({m, v: [(Math.random() - .5) * 9, 3 + Math.random() * 6, (Math.random() - .5) * 9], life: 1, max: 1, grav: 18, spin: true});
    }
    beep([700, 900, 1200], .05, 'triangle', .035);
    if (blGoreRank() > 0) blSplat(x, z);
  }
  /* Gore setting only (Off by default): a cartoon paint-splat sticker on the floor that fades away */
  function blSplat(x, z){
    const shape = new THREE.Shape(); const n = 14;
    for (let i = 0; i <= n; i++){ const a = i / n * Math.PI * 2, r = (i % 2 ? .55 : .9) * (0.8 + Math.random() * .3); const px = Math.cos(a) * r, pz = Math.sin(a) * r; if (i) shape.lineTo(px, pz); else shape.moveTo(px, pz); }
    const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({color: '#e8344e', transparent: true, opacity: .8, depthWrite: false}));
    m.rotation.x = -Math.PI / 2; m.position.set(x, colTop(x, z) + .03, z); scene.add(m);
    bl.decals.push({m, life: 8});
    if (bl.decals.length > 12){ const d = bl.decals.shift(); scene.remove(d.m); d.m.geometry.dispose(); d.m.material.dispose(); }
  }
  function blFeedAdd(text){
    bl.feed.unshift({text, t: 4}); bl.feed.length = Math.min(bl.feed.length, 4);
    const el = $('#blFeed'); if (el) el.innerHTML = bl.feed.map(f => `<div>${mpEsc(f.text)}</div>`).join('');
  }

  /* ----- projectiles ----- */
  function blShotStep(s, dt){
    s.life -= dt; if (s.life <= 0) return false;
    if (s.grav) s.v[1] -= s.grav * dt;
    const a = [s.x, s.y, s.z], b = [s.x + s.v[0] * dt, s.y + s.v[1] * dt, s.z + s.v[2] * dt];
    let best = null;
    for (const box of solids){
      if (!box.active || box.camOnly) continue;
      const p = box.mesh.position;
      const h = BLR.blSegBox(a, b, blBox(box));
      if (h && (!best || h.t < best.t)) best = {t: h.t, n: h.n, solid: true};
    }
    if (!s.visual){
      for (const T of blTargets(s.owner)){
        if (s.hit.has(T.uid)) continue;
        const t = BLR.blSegBody(a, b, T.x, T.y, T.z);
        if (t != null && (!best || t < best.t)) best = {t, target: T};
      }
    }
    if (!best){ s.x = b[0]; s.y = b[1]; s.z = b[2]; s.m.position.set(s.x, s.y, s.z); if (!s.grav) s.m.lookAt(s.x + s.v[0], s.y + s.v[1], s.z + s.v[2]); return true; }
    const hx = a[0] + (b[0] - a[0]) * best.t, hy = a[1] + (b[1] - a[1]) * best.t, hz = a[2] + (b[2] - a[2]) * best.t;
    if (best.target){
      if (!s.b.splash) blHitTarget(s, best.target, s.dmg);
      s.hit.add(best.target.uid);
      if (s.b.splash){ blSplash(s, hx, hy, hz); return false; }
      if (s.pierce > 0){ s.pierce--; s.x = hx + s.v[0] * .02; s.y = hy + s.v[1] * .02; s.z = hz + s.v[2] * .02; return true; }
      blPop(hx, hy, hz, s.b.color); return false;
    }
    if (s.b.splash){ blSplash(s, hx, hy, hz); return false; }
    if (s.bounces > 0){
      s.bounces--; s.v = BLR.blReflect(s.v, best.n, .85);
      s.x = hx + best.n[0] * .05; s.y = hy + best.n[1] * .05; s.z = hz + best.n[2] * .05; s.m.position.set(s.x, s.y, s.z);
      beep([520], .03, 'sine', .02); return true;
    }
    blPop(hx, hy, hz, s.b.color); return false;
  }
  function blHitTarget(s, T, dmg){
    if (T.kind === 'me' || s.visual) { if (!s.visual) blDamage(T, dmg, s.owner); return; }
    blDamage(T, dmg, s.owner);
    if (s.owner === blMyUid()){ bl.hitMarkT = Math.max(bl.hitMarkT, .15); beep([900], .03, 'square', .02); }
  }
  function blSplash(s, x, y, z){
    blPop(x, y, z, s.b.color, true);
    if (s.visual) return;
    for (const T of blTargets(s.owner)){
      const d = Math.hypot(T.x - x, T.y + 1.2 - y, T.z - z);
      const dmg = BLR.blSplashDmg(s.b, d);
      if (dmg > 0) blHitTarget(s, T, dmg);
    }
  }
  function blPop(x, y, z, col, big){
    const n = big ? 8 : 4;
    for (let i = 0; i < n; i++){
      const m = new THREE.Mesh(bl.geo.bit, new THREE.MeshBasicMaterial({color: col, transparent: true}));
      m.position.set(x, y, z); m.scale.setScalar(big ? 1.4 : .9); scene.add(m);
      bl.fx.push({m, v: [(Math.random() - .5) * 5, Math.random() * 4, (Math.random() - .5) * 5], life: .45, max: .45, grav: 14});
    }
    if (big){ const m = new THREE.Mesh(bl.geo.puff, new THREE.MeshBasicMaterial({color: col, transparent: true, opacity: .55})); m.position.set(x, y, z); scene.add(m); bl.fx.push({m, v: [0, 0, 0], life: .35, max: .35, grow: 7}); }
  }
  function blFxStep(dt){
    bl.fx = bl.fx.filter(f => {
      f.life -= dt;
      if (f.life <= 0){ scene.remove(f.m); f.m.material.dispose(); return false; }
      if (f.grav) f.v[1] -= f.grav * dt;
      f.m.position.x += f.v[0] * dt; f.m.position.y += f.v[1] * dt; f.m.position.z += f.v[2] * dt;
      if (f.grow) f.m.scale.setScalar(1 + (1 - f.life / f.max) * f.grow);
      if (f.floor){ const top = colTop(f.m.position.x, f.m.position.z) + .03; if (f.m.position.y < top){ f.m.position.y = top; f.v = [f.v[0] * .4, Math.abs(f.v[1]) * .25, f.v[2] * .4]; } }
      if (f.spin){ f.m.rotation.x += dt * 8; f.m.rotation.y += dt * 6; }
      f.m.material.opacity = Math.min(1, f.life / f.max * 1.4) * (f.grow ? .8 : 1);
      return true;
    });
    bl.decals = bl.decals.filter(d => { d.life -= dt; if (d.life <= 0){ scene.remove(d.m); d.m.geometry.dispose(); d.m.material.dispose(); return false; } if (d.life < 2) d.m.material.opacity = .8 * d.life / 2; return true; });
  }

  /* ----- bots (single-player only) ----- */
  function blSpawnBots(){
    bl.bots.forEach(B => { scene.remove(B.model.g); scene.remove(B.tagL); });
    bl.bots = [];
    const n = BLR.blBotCount(bl.diff, mp.on);
    const D = BLR.blDiff(bl.diff);
    const pool = (BLR.BL_BLASTERS || []).filter(b => b.unlock <= (bl.diff === 'easy' ? 3 : bl.diff === 'normal' ? 7 : 10) && b.kind !== 'sniper');
    for (let i = 0; i < n; i++){
      const L = BLR.BL_BOTS[i % BLR.BL_BOTS.length];
      const model = buildPlayer(Object.assign({}, DEF, L.av)); scene.add(model.g);
      const wb = pool[(i * 3 + 1) % pool.length];
      const gun = blMakeGun(wb, 'classic', false); gun.scale.setScalar(1.7); gun.position.set(.45, 1.55, .6); gun.rotation.y = Math.PI; model.g.add(gun);
      const tagL = label(L.emoji + ' ' + L.name, 'rgba(0,0,0,.55)', '#ffffff'); tagL.scale.multiplyScalar(.6); scene.add(tagL);
      const sp = BLR.BL_SPAWNS[(i + 3) % BLR.BL_SPAWNS.length];
      bl.bots.push({uid: 'bot' + i, name: L.name, emoji: L.emoji, model, tagL, pack: (L.av && L.av.anim) || 'default', wb, w: BLR.blNewWeapon(wb),
        x: sp[0], y: 1, z: sp[1], vx: 0, vy: 0, vz: 0, onGround: false, face: 0, walk: 0, airT: 0, coyote: 0, jumped: false,
        hp: D.hp, maxHp: D.hp, out: 0, shield: 1, lastHurt: -9, think: Math.random() * .3, dir: [0, 1], want: .6, wander: Math.random() * 6.28,
        goal: null, target: null, seeT: 0, strafe: Math.random() < .5 ? 1 : -1, strafeT: 1, stuckT: 0, lastPos: [sp[0], sp[1]], angry: null, rng: Math.random});
    }
  }
  function blLos(a, b){
    for (const box of solids){
      if (!box.active || box.floorOnly || box.camOnly) continue;
      const p = box.mesh.position;
      if (BLR.blSegBox(a, b, blBox(box))) return false;
    }
    return true;
  }
  function blBotThink(B){
    const D = BLR.blDiff(bl.diff);
    const eye = [B.x, B.y + 2.1, B.z];
    let best = null, bd = 1e9;
    blTargets(B.uid).forEach(T => {
      const d = Math.hypot(T.x - B.x, T.z - B.z);
      if (d > D.sight) return;
      let score = d - (T.uid === B.angry ? 8 : 0) - (T.kind === 'me' ? 2 : 0);
      if (!blLos(eye, [T.x, T.y + 1.6, T.z])) return;
      if (score < bd){ bd = score; best = T; }
    });
    if (!best || !B.target || best.uid !== B.target.uid) B.seeT = 0;
    B.target = best;
    let want = [0, 0];
    const S = bl.map.S;
    if (best){
      const dx = best.x - B.x, dz = best.z - B.z, d = Math.hypot(dx, dz) || 1;
      const ideal = B.wb.kind === 'spread' ? 7 : B.wb.kind === 'sniper' ? 22 : B.wb.kind === 'lob' ? 14 : 11;
      const k = d > ideal + 3 ? 1 : d < ideal - 3 ? -1 : 0;
      want = [dx / d * k + (-dz / d) * B.strafe * .8, dz / d * k + (dx / d) * B.strafe * .8];
      B.face = Math.atan2(dx, dz);
    } else {
      if (!B.goal || Math.hypot(B.goal[0] - B.x, B.goal[1] - B.z) < 2.5 || Math.random() < .03) B.goal = [(Math.random() * 2 - 1) * (S - 4), (Math.random() * 2 - 1) * (S - 4)];
      const dx = B.goal[0] - B.x, dz = B.goal[1] - B.z, d = Math.hypot(dx, dz) || 1; want = [dx / d, dz / d];
    }
    const wl = Math.hypot(want[0], want[1]);
    if (wl < .05){ B.want = 0; return; }
    want = [want[0] / wl, want[1] / wl];
    const cands = [];
    for (let a = 0; a < 16; a++){
      const ang = a / 16 * Math.PI * 2, dx = Math.sin(ang), dz = Math.cos(ang), px = B.x + dx * 3, pz = B.z + dz * 3;
      const top = blockedAhead(B, dx, dz, 1.3), tall = top !== null && top - B.y > 2.6;
      let s = (dx * want[0] + dz * want[1]) * 3;
      if (tall) s -= 9; if (Math.abs(px) > S - 1.5 || Math.abs(pz) > S - 1.5) s -= 7;
      s += (dx * B.dir[0] + dz * B.dir[1]) * .8 + Math.random() * .5;
      cands.push([s, dx, dz]);
    }
    cands.sort((p, q) => q[0] - p[0]); B.dir = [cands[0][1], cands[0][2]];
    B.want = best ? .85 : .6;
  }
  function blBotStep(B, dt){
    const D = BLR.blDiff(bl.diff);
    if (B.out > 0){
      B.out -= dt;
      if (B.out <= 0){
        const sp = blNextSpawn(B.uid); Object.assign(B, {x: sp[0], y: 1, z: sp[1], vx: 0, vy: 0, vz: 0, hp: B.maxHp, shield: BLR.BL_SHIELD || 1.6, target: null, seeT: 0});
        B.model.g.visible = true; B.tagL.visible = true; B.w = BLR.blNewWeapon(B.wb);
      }
      return;
    }
    B.shield = Math.max(0, B.shield - dt);
    if (bl.t - B.lastHurt > (BLR.BL_REGEN_WAIT || 4)) B.hp = Math.min(B.maxHp, B.hp + (BLR.BL_REGEN || 25) * dt);
    let mx = 0, mz = 0, jump = false;
    if (bl.ready <= 0){
      B.think -= dt; if (B.think <= 0){ B.think = .18 + Math.random() * .12; blBotThink(B); }
      B.strafeT -= dt; if (B.strafeT <= 0){ B.strafeT = .8 + Math.random() * 1.4; B.strafe *= -1; }
      mx = B.dir[0] * B.want; mz = B.dir[1] * B.want;
      const top = blockedAhead(B, B.dir[0], B.dir[1], .9);
      if (top !== null && top - B.y <= 2.6) jump = true;
      if (B.stuckT > .9){ jump = true; B.wander += 2.1; B.dir = [Math.sin(B.wander), Math.cos(B.wander)]; B.stuckT = 0; B.goal = null; }
      // shooting
      BLR.blTickReload(B.w, bl.t, B.wb);
      if (B.target){
        B.seeT += dt;
        const T = blTargets(B.uid).find(t => t.uid === B.target.uid);
        if (T && B.seeT >= D.react && BLR.blCanFire(B.w, bl.t, B.wb)){
          const o = [B.x + Math.sin(B.face) * .7, B.y + 1.75, B.z + Math.cos(B.face) * .7];
          const lob = B.wb.kind === 'lob';
          const tgt = [T.x - o[0], T.y + (lob ? 0.4 : 1.4) - o[1], T.z - o[2]];
          if (lob){ const d = Math.hypot(tgt[0], tgt[2]); tgt[1] += d * d * (B.wb.grav || 22) / (2 * B.wb.speed * B.wb.speed) - 3.5 * d / B.wb.speed; }
          const err = [BLR.blAimError(bl.diff, Math.random), BLR.blAimError(bl.diff, Math.random) * .6];
          const base = BLR.blNorm(tgt);
          const yaw = Math.atan2(base[0], base[2]) + err[0], pit = Math.asin(Math.max(-1, Math.min(1, base[1]))) + err[1];
          const dir = [Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)];
          B.w.ammo--; B.w.next = bl.t + B.wb.rate * D.rateMul;
          blFireFrom(B.uid, B.wb, o, dir, B.wb.dmg);
          blMuzzleFx(o[0], o[1], o[2]);
          { const dd = Math.hypot(B.x - P.x, B.z - P.z); if (dd < 45) blFireSound(B.wb, Math.max(.15, 1 - dd / 45) * .6); }
          if (B.w.ammo <= 0) BLR.blStartReload(B.w, bl.t, B.wb);
        }
      }
    }
    const sp = SPEED * .8 * D.speed;
    const k = Math.min(1, dt * (B.onGround ? 14 : 6));
    B.vx += (mx * sp - B.vx) * k; B.vz += (mz * sp - B.vz) * k;
    if (!B.target && Math.hypot(mx, mz) > .1) B.face = Math.atan2(mx, mz);
    B.vy = Math.max(-40, B.vy - GRAV * dt); B.coyote = B.onGround ? .1 : B.coyote - dt;
    if (jump && B.coyote > 0 && B.vy <= .01){ B.vy = JUMP; B.coyote = 0; B.jumped = true; B.airT = 0; }
    B.px = B.x; B.x += B.vx * dt; resolve('x', B); B.pz = B.z; B.z += B.vz * dt; resolve('z', B);
    B.onGround = false; B.ground = null; B.py = B.y; B.y += B.vy * dt; resolve('y', B);
    if (B.onGround){ B.airT = 0; B.jumped = false; } else B.airT += dt;
    const S = bl.map.S - .6; B.x = Math.max(-S, Math.min(S, B.x)); B.z = Math.max(-S, Math.min(S, B.z));
    if (B.y < -20) Object.assign(B, {x: 0, y: 6, z: 0, vy: 0});
    const dd = Math.hypot(B.x - B.lastPos[0], B.z - B.lastPos[1]);
    B.stuckT = dd < dt * 1.5 && B.want > .5 ? B.stuckT + dt : Math.max(0, B.stuckT - dt); B.lastPos = [B.x, B.z];
  }
  function blAnimBots(dt){
    bl.bots.forEach((B, n) => {
      const M = B.model; M.g.position.set(B.x, B.y, B.z);
      let d = B.face - M.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); M.g.rotation.y += d * Math.min(1, dt * 10);
      const sp = Math.hypot(B.vx, B.vz); B.walk += dt * sp * 1.3;
      const st = {state: !B.onGround && B.airT > .08 ? 'jump' : sp > .8 ? 'walk' : 'idle', t: worldT + n, ph: B.walk, sp: Math.min(1, sp / 5), air: B.airT, jumped: B.jumped};
      try { applyPose(dt, animPose(B.pack, st), M); } catch (e){}
      B.tagL.position.set(B.x, B.y + 3.7, B.z);
      M.g.traverse(o => { if (o.isMesh && o.material && o.material.emissive && B.shield > 0) {} });
      M.g.visible = B.out <= 0 && (B.shield <= 0 || Math.floor(bl.t * 10) % 2 === 0);
    });
  }

  /* ----- match flow ----- */
  function blPanel(id, on){ const el = $('#' + id); if (el) el.classList.toggle('show', !!on); }
  function blEnter(){
    if (!bl) return;
    blBindOnce();
    $('#obby').classList.add('blmode');
    $('#blBox').style.display = 'none';
    blPickOpen();
  }
  function blPickOpen(){
    bl.phase = 'pick'; choosing = true; over = false; big('');
    blPanel('blEnd', false); blPanel('blLoad', false); blPanel('blUnlock', false);
    blRenderPick(); blPanel('blPick', true);
    $('#obby').classList.remove('blplay');
    try { if (typeof document.exitPointerLock === 'function' && document.pointerLockElement) document.exitPointerLock(); } catch (e){}
    try { window.rubloxPadFocus && window.rubloxPadFocus($('#blStart')); } catch (e){}
  }
  function blLevelHtml(){
    const L = BLR.blLevelInfo(bl.save.xp);
    const pct = L.max ? 100 : Math.round(L.into / L.need * 100);
    return `<div class="bllvl"><b>⭐ Level ${L.level}</b><div class="blbar"><i style="width:${pct}%"></i></div><span>${L.max ? 'Max level!' : L.into + ' / ' + L.need + ' XP'}</span></div>`;
  }
  function blRenderPick(){
    const guest = mpGuest();
    const maps = BLR.BL_MAPS.map(m => `<button type="button" class="blmap${(bl.save.map || 'toybox') === m.id ? ' on' : ''}" data-map="${m.id}" style="--mc:${m.cols[0]};--mc2:${m.cols[1]}" ${guest ? 'disabled' : ''}><em>${m.emoji}</em><b>${m.name}</b><span>${m.blurb}</span></button>`).join('');
    const diffs = mp.on ? `<div class="blnote">👫 Playing with friends: real players only, no bots. ${guest ? 'Waiting for the host to start…' : 'Press Start when everyone is ready!'}</div>`
      : `<div class="bldiffs"><span>Bots:</span>` + Object.values(BLR.BL_DIFFS).map(d => `<button type="button" class="bldiff${(bl.save.diff || 'normal') === d.id ? ' on' : ''}" data-diff="${d.id}">${d.emoji} ${d.name}</button>`).join('') + '</div>';
    $('#blPickBody').innerHTML = blLevelHtml() + `<div class="blmaps">${maps}</div>` + diffs;
    $('#blStart').style.display = guest ? 'none' : '';
    $('#blPickBody').querySelectorAll('.blmap').forEach(b => b.onclick = () => { bl.save.map = b.dataset.map; blSaveState(); beep([600], .04, 'triangle', .03); blRenderPick(); });
    $('#blPickBody').querySelectorAll('.bldiff').forEach(b => b.onclick = () => { bl.save.diff = b.dataset.diff; blSaveState(); beep([600], .04, 'triangle', .03); blRenderPick(); });
  }
  function blStartPressed(){
    if (mpGuest()) return;
    const map = bl.save.map || 'toybox';
    if (mp.on) blNet({k: 'go', map});
    blBegin(map);
  }
  function blBegin(mapId){
    if (bl.builtMap !== mapId) blBuildMap(mapId);
    bl.diff = bl.save.diff || 'normal';
    blPanel('blPick', false); blPanel('blEnd', false); blPanel('blLoad', false); blPanel('blUnlock', false);
    bl.shots.forEach(s => { scene.remove(s.m); s.m.material.dispose(); }); bl.shots = [];
    bl.tags = {}; bl.myTags = 0; bl.remoteOut = {}; bl.feed = []; $('#blFeed').innerHTML = '';
    bl.t = 0; bl.left = BLR.BL_TIME || 180; bl.ready = 2.2; bl.phase = 'play'; bl.ended = false;
    bl.me = {hp: BLR.BL_HP || 100, out: 0, shield: (BLR.BL_SHIELD || 1.6) + 2.2, lastHurt: -9};
    blResetWeapons(); blUpdateGun(); blSpawnBots();
    const sp = BLR.blPickSpawn(BLR.BL_SPAWNS, bl.bots.map(B => ({x: B.x, z: B.z})), Math.random);
    blPlaceMe(sp);
    checkpoints[0].spawn = {x: sp[0], y: 1, z: sp[1]};
    choosing = false; over = false;
    $('#blBox').style.display = ''; $('#obby').classList.add('blplay');
    banner(`🎯 ${bl.map.emoji} ${bl.map.name}! First to ${BLR.BL_TARGET} tags wins!`);
    big('Ready…');
    try { $('#oTip').style.display = 'none'; } catch (e){}
    blHud(true);
  }
  function blPlaceMe(sp){
    P.x = sp[0]; P.z = sp[1]; P.y = 1; P.vx = P.vy = P.vz = 0;
    cam.yaw = Math.atan2(sp[0], sp[1]); cam.pitch = 0.05;
  }
  function blParticipants(){
    const me = blMyUid();
    const list = [me, ...bl.bots.map(B => B.uid)];
    if (mp.on){ const now = performance.now(); mp.ents.forEach((E, uid) => { if (E && E.m === 'blaster' && now - E.seen < 5000 && uid !== me) list.push(uid); }); Object.keys(bl.tags).forEach(u => { if (!list.includes(u)) list.push(u); }); }
    return list;
  }
  function blCheckEnd(){
    if (bl.phase !== 'play' || bl.ended) return;
    if (mpGuest()) return;   // the host calls the end in multiplayer
    if (BLR.blMatchOver(Object.keys(bl.tags).map(k => ({id: k, tags: bl.tags[k]})), (BLR.BL_TIME || 180) - bl.left)) blEndMatch();
  }
  function blEndMatch(hostRows){
    if (bl.ended) return;
    bl.ended = true; bl.phase = 'end'; over = true; bl.held = false; big(''); $('#obby').classList.remove('blplay');
    if (mp.on && mp.host) blNet({k: 'end', tags: bl.tags});
    if (hostRows && typeof hostRows === 'object') bl.tags = hostRows;
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e){}
    $('#blOut').classList.remove('show');
    const rows = BLR.blRank(blParticipants().map(u => ({id: u, tags: bl.tags[u] || 0})));
    const me = blMyUid(), place = rows.findIndex(r => r.id === me) + 1;
    const res = BLR.blMatchReward(bl.save, {tags: bl.tags[me] || 0, place, players: rows.length, finished: true}, Date.now());
    const before = bl.save;
    bl.save = res.state; blSaveState();
    if (res.coins > 0) setCoins(coins + res.coins);
    if (place === 1){ SND.win && SND.win(); confetti(); blAch('bl:win'); } else SND.cp && SND.cp();
    if (BLR.blLevelInfo(bl.save.xp).level >= 5) blAch('bl:lvl5');
    const medal = ['🥇', '🥈', '🥉'];
    $('#blEndTitle').textContent = place === 1 ? '🏆 You win the round!' : `You came ${place}${['st', 'nd', 'rd'][place - 1] || 'th'}!`;
    $('#blEndBoard').innerHTML = rows.map((r, i) => `<div class="blrow${r.id === me ? ' you' : ''}"><span>${medal[i] || i + 1}</span><span>${mpEsc(blName(r.id))}</span><span>${r.tags} 🎯</span></div>`).join('');
    const capNote = res.capped ? ' <em>(daily coin limit reached, come back tomorrow!)</em>' : '';
    $('#blEndStats').innerHTML = `+${res.xp} XP · +${res.coins} 🪙${capNote}` + blLevelHtml();
    bl.pendingUnlocks = res.unlocks || [];
    blPanel('blEnd', true);
    if (bl.pendingUnlocks.length) setTimeout(() => { if (bl && bl.phase === 'end') blShowUnlock(); }, 600);
    try { window.rubloxPadFocus && window.rubloxPadFocus($('#blAgain')); } catch (e){}
    blHud(true);
    void before;
  }
  function blStatBar(label, v){ return `<div class="blstat"><span>${label}</span><div class="blbar"><i style="width:${Math.round(Math.max(.08, Math.min(1, v)) * 100)}%"></i></div></div>`; }
  function blStats(b){
    const pow = (b.kind === 'charge' ? b.dmgMax : b.dmg * (b.pellets || 1)) / 100;
    const spd = Math.min(1, .15 / b.rate);
    const rng = Math.min(1, b.speed * blLife(b) * (b.kind === 'lob' ? .45 : 1) / 150);
    return blStatBar('Power', pow) + blStatBar('Speed', spd) + blStatBar('Range', rng);
  }
  function blShowUnlock(){
    const u = bl.pendingUnlocks.shift(); if (!u){ blPanel('blUnlock', false); return; }
    const cards = [];
    (u.blasters || []).forEach(id => { const b = blB(id); cards.push(`<div class="blucard"><em style="background:${b.color}">${b.emoji}</em><b>NEW GUN: ${b.name}</b><span>${b.blurb}</span>${blStats(b)}</div>`); });
    (u.skins || []).forEach(key => { const [bid, sid] = key.split(':'); const b = blB(bid), p = blSkinPat(sid); cards.push(`<div class="blucard sk"><em style="background:${BL_SKIN_CSS[sid] ? BL_SKIN_CSS[sid](b.color) : b.color}"></em><b>New skin: ${p.name}</b><span>for the ${b.name}</span></div>`); });
    $('#blUnTitle').textContent = `🎉 Level ${u.level}!`;
    $('#blUnBody').innerHTML = cards.join('') || '<div class="blnote">Nice work!</div>';
    bl.unlockEquip = (u.blasters || [])[0] || null;
    $('#blUnEquip').style.display = bl.unlockEquip ? '' : 'none';
    blPanel('blUnlock', true);
    SND.win && SND.win(); confetti();
    try { window.rubloxPadFocus && window.rubloxPadFocus($('#blUnOk')); } catch (e){}
  }

  /* ----- loadout & skins ----- */
  function blLoadOpen(){
    bl.loadSel = bl.loadSel || bl.cur;
    blRenderLoad(); blPanel('blLoad', true);
    try { window.rubloxPadFocus && window.rubloxPadFocus($('#blLoadClose')); } catch (e){}
  }
  function blRenderLoad(){
    const L = blLevel(), sel = blB(bl.loadSel) || blB('handgun');
    const list = BLR.BL_BLASTERS.map(b => {
      const ok = b.unlock <= L;
      return `<button type="button" class="blgun${b.id === sel.id ? ' on' : ''}${ok ? '' : ' locked'}" data-gun="${b.id}"><em style="background:${ok ? b.color : '#9aa0aa'}">${ok ? b.emoji : '🔒'}</em><span>${ok ? b.name : 'Level ' + b.unlock}</span></button>`;
    }).join('');
    const skins = BLR.blSkinsFor(sel.id).map(sk => {
      const st = BLR.blSkinState(bl.save, sel.id, sk.id).state;
      const on = BLR.blSkinOf(bl.save, sel.id) === sk.id;
      const tag = on ? '✅ On' : st === 'owned' ? 'Use' : st === 'buy' ? `🪙 ${sk.price}` : st === 'level' ? `⭐ Lv ${sk.level}` : '🔒';
      return `<button type="button" class="blskin${on ? ' on' : ''} st-${st}" data-skin="${sk.id}"><em style="background:${BL_SKIN_CSS[sk.id] ? BL_SKIN_CSS[sk.id](sel.color) : sel.color}"></em><b>${sk.name}</b><span>${tag}</span></button>`;
    }).join('');
    const ok = sel.unlock <= L;
    $('#blLoadBody').innerHTML = `<div class="blcoins">🪙 ${coins} coins · ⭐ Level ${L}</div><div class="blguns">${list}</div>` +
      `<div class="blsel"><div class="blselhead"><em style="background:${sel.color}">${sel.emoji}</em><div><b>${sel.name}</b><span>${ok ? sel.blurb : 'Unlocks at level ' + sel.unlock}</span></div></div>${blStats(sel)}` +
      (ok ? `<button type="button" class="blequip${bl.cur === sel.id ? ' on' : ''}" id="blEquipGun">${bl.cur === sel.id ? '✅ Holding this one' : '🎯 Use this gun'}</button>` : '') +
      `<div class="blskins">${skins}</div><div class="blmsg" id="blLoadMsg"></div></div>`;
    const body = $('#blLoadBody');
    body.querySelectorAll('.blgun').forEach(b => b.onclick = () => { bl.loadSel = b.dataset.gun; blRenderLoad(); });
    const eq = $('#blEquipGun'); if (eq) eq.onclick = () => { if (bl.phase === 'play') blSelect(sel.id); else { bl.cur = sel.id; bl.save.cur = sel.id; blSaveState(); } blRenderLoad(); };
    body.querySelectorAll('.blskin').forEach(b => b.onclick = () => blSkinClick(sel.id, b.dataset.skin));
  }
  function blSkinClick(bid, sid){
    const st = BLR.blSkinState(bl.save, bid, sid).state;
    const msg = t => { const m = $('#blLoadMsg'); if (m) m.textContent = t; };
    if (st === 'owned'){ bl.save = BLR.blEquip(bl.save, bid, sid).state; blSaveState(); blUpdateGun(); blRenderLoad(); msg('Looking sharp! ✨'); return; }
    if (st === 'buy'){
      const r = BLR.blBuySkin(bl.save, coins, bid, sid);
      if (!r.ok){ blRenderLoad(); msg(r.why === 'coins' ? 'Not enough coins yet. Win rounds to earn more!' : 'Not available yet.'); return; }
      setCoins(r.coins); bl.save = r.state; blSaveState(); blUpdateGun(); SND.coin && SND.coin(); blAch('bl:skin');
      blRenderLoad(); msg('New skin unlocked! 🎨'); return;
    }
    const sk = BLR.blSkinsFor(bid).find(s => s.id === sid);
    msg(st === 'level' ? `Reach level ${sk.level} to unlock this skin.` : 'Unlock this gun first.');
  }

  /* ----- per-frame ----- */
  function blUpdate(dt){
    if (!bl || bl.phase !== 'play') return;
    bl.t += dt;
    if (bl.ready > 0){ bl.ready -= dt; if (bl.ready <= 0){ big('GO! 🎯'); bl.goT = .8; SND.cp && SND.cp(); } }
    else if (bl.goT > 0){ bl.goT -= dt; if (bl.goT <= 0) big(''); }
    else if (!mpGuest() || !bl.hostLeft) bl.left = Math.max(0, bl.left - dt);
    const M = bl.me;
    if (M.out > 0){
      M.out -= dt;
      P.x = M.spawn[0]; P.z = M.spawn[1]; P.vx = P.vz = 0;
      $('#blOutN').textContent = `Back in ${Math.max(1, Math.ceil(M.out))}…`;
      if (M.out <= 0){ M.out = 0; M.shield = BLR.BL_SHIELD || 1.6; blPlaceMe(M.spawn); $('#blOut').classList.remove('show'); }
    } else {
      M.shield = Math.max(0, M.shield - dt);
      if (bl.t - M.lastHurt > (BLR.BL_REGEN_WAIT || 4)) M.hp = Math.min(BLR.BL_HP || 100, M.hp + (BLR.BL_REGEN || 25) * dt);
      const S = bl.map.S - .5; P.x = Math.max(-S, Math.min(S, P.x)); P.z = Math.max(-S, Math.min(S, P.z));
    }
    blWeaponTick(dt);
    bl.bots.forEach(B => blBotStep(B, dt));
    blAnimBots(dt);
    bl.shots = bl.shots.filter(s => { const keep = blShotStep(s, dt); if (!keep){ scene.remove(s.m); s.m.material.dispose(); } return keep; });
    blFxStep(dt);
    Object.keys(bl.remoteOut).forEach(u => { bl.remoteOut[u] -= dt; if (bl.remoteOut[u] <= 0) delete bl.remoteOut[u]; });
    bl.feed.forEach(f => f.t -= dt);
    if (bl.feed.length && bl.feed[bl.feed.length - 1].t <= 0){ bl.feed.pop(); $('#blFeed').innerHTML = bl.feed.map(f => `<div>${mpEsc(f.text)}</div>`).join(''); }
    bl.hitMarkT = Math.max(0, bl.hitMarkT - dt);
    bl.recoil = Math.max(0, bl.recoil - dt * .6);
    bl.swapT = Math.max(0, (bl.swapT || 0) - dt);
    if (mp.on && mp.host){ bl.netT -= dt; if (bl.netT <= 0){ bl.netT = 1; blNet({k: 'sc', tags: bl.tags, left: Math.round(bl.left), map: bl.builtMap}); } }
    bl.hudT -= dt; if (bl.hudT <= 0) blHud();
    blCheckEnd();
  }
  function blHud(force){
    if (!bl) return;
    bl.hudT = .1;
    const M = bl.me, b = blB(bl.cur), w = bl.w[bl.cur];
    if (M){
      const hp = Math.max(0, Math.round(M.hp)), pct = hp / (BLR.BL_HP || 100) * 100;
      $('#blHpF').style.width = pct + '%'; $('#blHpF').style.background = pct > 55 ? '#4fd17a' : pct > 25 ? '#ffc93a' : '#ff5d73';
      $('#blHpT').textContent = (M.shield > 0 ? '🛡️ ' : '❤️ ') + hp;
    }
    const m = Math.floor(bl.left / 60), s = Math.floor(bl.left % 60);
    $('#blTime').textContent = `⏱️ ${m}:${String(s).padStart(2, '0')}`;
    const me = blMyUid(), mine = bl.tags[me] || 0;
    $('#blScore').textContent = `🎯 ${mine} / ${BLR.BL_TARGET}`;
    let lead = null, ln = -1; Object.keys(bl.tags).forEach(u => { if (bl.tags[u] > ln){ ln = bl.tags[u]; lead = u; } });
    $('#blLead').textContent = lead && ln > 0 ? (lead === me ? '👑 You lead!' : `👑 ${blName(lead)} ${ln}`) : '';
    if (b && w){
      $('#blWName').textContent = b.emoji + ' ' + b.name;
      $('#blAmmoN').textContent = w.reloading ? '🔄 Reloading…' : `${w.ammo} / ${b.mag}`;
      const ch = $('#blCharge'), f = $('#blChargeF');
      if (b.kind === 'charge' || b.kind === 'spin'){ ch.style.display = ''; f.style.width = Math.round((b.kind === 'charge' ? w.charge / b.charge : w.spin / b.spin) * 100) + '%'; }
      else ch.style.display = 'none';
    }
    const cross = $('#blCross'); if (cross) cross.classList.toggle('hit', bl.hitMarkT > 0);
  }
  /* viewmodel follows the camera (kept out of the camera's own children so other modes are untouched) */
  function blView(){
    if (!bl || !bl.gun || mode !== 'blaster') return;
    const show = bl.phase === 'play' && bl.me && bl.me.out <= 0;
    bl.gun.visible = show;
    if (!show) return;
    const sp = Math.hypot(P.vx || 0, P.vz || 0);
    bl.bob += (sp > 1 && P.onGround ? sp : 0) * .016 * 1.2;
    bl.gun.position.copy(camera.position); bl.gun.quaternion.copy(camera.quaternion);
    const ax = Math.min(1, Math.max(.32, camera.aspect / 1.5));
    bl.gun.scale.setScalar(.72 * Math.max(.5, Math.min(1, camera.aspect / 1.3)));
    bl.gun.translateX(.24 * ax + Math.sin(bl.bob) * .012);
    bl.gun.translateY(-.22 + Math.abs(Math.cos(bl.bob)) * .012 - (bl.swapT || 0) * .8);
    bl.gun.translateZ(-.5 + bl.recoil);
    bl.gun.rotateX(bl.recoil * 1.2);
    const b = blB(bl.cur), w = bl.w[bl.cur];
    const fl = bl.gun.userData.flash; if (fl){ fl.visible = bl.flashT > 0; fl.rotation.z = Math.random() * 6.28; fl.scale.setScalar(.8 + Math.random() * .5); }
    bl.flashT = Math.max(0, (bl.flashT || 0) - .016);
    const zoom = !!(bl.zoomed && b && b.kind === 'sniper' && bl.me && bl.me.out <= 0);
    if (bl.baseFov == null) bl.baseFov = camera.fov;
    const want = zoom ? 28 : bl.baseFov; if (Math.abs(camera.fov - want) > .2){ camera.fov += (want - camera.fov) * .3; camera.updateProjectionMatrix(); }
    bl.gun.visible = show && !(zoom && camera.fov < 34);
    $('#obby').classList.toggle('blscope', zoom && camera.fov < 34);
  }

  /* ----- input ----- */
  function blActive(){ return mode === 'blaster' && bl && running && !paused && !menuOpen; }
  function blKey(e){
    if (!bl) return false;
    const down = e.type === 'keydown';
    if (bl.phase !== 'play'){
      if (down && e.code === 'Enter' && bl.phase === 'pick' && !mpGuest() && !$('#blLoad').classList.contains('show')){ blStartPressed(); return true; }
      return false;
    }
    if (e.code === 'KeyF'){ bl.held = down; return true; }
    if (e.code === 'KeyZ'){ bl.zoomed = down; return true; }
    if (!down) return /^(Digit\d|KeyR|KeyQ|KeyE)$/.test(e.code);
    if (e.code === 'KeyR'){ blReload(); return true; }
    if (e.code === 'KeyQ'){ blSwap(-1); return true; }
    if (e.code === 'KeyE'){ blSwap(1); return true; }
    const m = /^Digit(\d)$/.exec(e.code);
    if (m){ const i = (+m[1] + 9) % 10, list = blUnlocked(); if (list[i]) blSelect(list[i]); return true; }
    return false;
  }
  function blPad(s, jp){
    if (!bl || mode !== 'blaster') return false;
    if (bl.phase !== 'play') return false;
    bl.padHeld = (s.v[7] || 0) > .5;
    bl.padZoom = (s.v[6] || 0) > .5; bl.zoomed = bl.padZoom || bl.rmb || false;
    bl.held = bl.padHeld || bl.mouseHeld || bl.touchHeld || false;
    if (jp[2]) blReload();
    if (jp[4]) blSwap(-1);
    if (jp[5]) blSwap(1);
    return true;
  }
  let blBound = false;
  function blBindOnce(){
    if (blBound) return; blBound = true;
    const canvasEl = () => renderer && renderer.domElement;
    document.addEventListener('mousedown', e => {
      if (!blActive() || bl.phase !== 'play' || e.button !== 0) return;
      const locked = !!document.pointerLockElement;
      if (!locked && !(fp && fp.noLock && e.target === canvasEl())) return;
      bl.mouseHeld = true; bl.held = true;
    });
    document.addEventListener('mousedown', e => { if (blActive() && bl.phase === 'play' && e.button === 2){ bl.rmb = true; bl.zoomed = true; } });
    document.addEventListener('contextmenu', e => { if (blActive() && bl.phase === 'play') e.preventDefault(); });
    document.addEventListener('mouseup', e => { if (bl && e.button === 2){ bl.rmb = false; bl.zoomed = !!bl.padZoom; } });
    document.addEventListener('mouseup', e => { if (!bl || e.button !== 0) return; bl.mouseHeld = false; bl.held = !!(bl.padHeld || bl.touchHeld); });
    window.addEventListener('wheel', e => {
      if (!blActive() || bl.phase !== 'play') return;
      if (e.target && e.target.closest && e.target.closest('.opanel')) return;
      e.preventDefault(); e.stopImmediatePropagation();
      bl.wheelT = bl.wheelT || 0; const now = performance.now(); if (now - bl.wheelT < 140) return; bl.wheelT = now;
      blSwap(e.deltaY > 0 ? 1 : -1);
    }, {capture: true, passive: false});
    const hold = (id, on, off) => {
      const el = $(id); if (!el) return;
      el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { el.setPointerCapture(e.pointerId); } catch (x){} on(); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => el.addEventListener(t, e => { e.stopPropagation(); off && off(); }));
      el.addEventListener('touchstart', e => e.stopPropagation(), {passive: true});
    };
    hold('#blFire', () => { if (!bl) return; bl.touchHeld = true; bl.held = true; $('#blFire').classList.add('on'); }, () => { if (!bl) return; bl.touchHeld = false; bl.held = !!(bl.padHeld || bl.mouseHeld); $('#blFire').classList.remove('on'); });
    hold('#blReload', () => bl && bl.phase === 'play' && blReload());
    hold('#blSwap', () => bl && bl.phase === 'play' && blSwap(1));
    $('#blStart').onclick = () => blStartPressed();
    $('#blPickLoad').onclick = () => blLoadOpen();
    $('#blPickHome').onclick = () => { try { stop(); } catch (e){} };
    $('#blLoadClose').onclick = () => { blPanel('blLoad', false); if (bl && bl.phase === 'pick') blRenderPick(); };
    $('#blAgain').onclick = () => { if (mpGuest()){ blPickOpen(); return; } blBegin(bl.save.map || bl.builtMap); if (mp.on) blNet({k: 'go', map: bl.builtMap}); };
    $('#blEndMaps').onclick = () => blPickOpen();
    $('#blEndLoad').onclick = () => blLoadOpen();
    $('#blEndHome').onclick = () => { try { stop(); } catch (e){} };
    $('#blUnOk').onclick = () => { blPanel('blUnlock', false); if (bl && bl.pendingUnlocks.length) blShowUnlock(); };
    $('#blUnEquip').onclick = () => { if (bl && bl.unlockEquip){ bl.cur = bl.unlockEquip; bl.save.cur = bl.cur; blSaveState(); blUpdateGun(); } blPanel('blUnlock', false); if (bl && bl.pendingUnlocks.length) blShowUnlock(); };
  }

  /* ----- multiplayer: free-for-all with real players only ----- */
  function blNet(msg){ if (!mp.on) return; msg.t = 'bla'; msg.from = mp.me; try { mpSend(msg); } catch (e){} }
  const blNum = (v, lo, hi, d = 0) => { v = +v; return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
  function blCleanTags(o){ const t = {}; if (o && typeof o === 'object') Object.keys(o).slice(0, 16).forEach(k => { if (typeof k === 'string' && k.length <= 12) t[k] = Math.round(blNum(o[k], 0, 99)); }); return t; }
  function blFromNet(g, d){   // host got a message from a guest: trust its sender id, pass it on to everyone else, then handle it
    if (!d || typeof d !== 'object') return;
    d.from = g && g.uid ? g.uid : d.from;
    if (d.k === 'go' || d.k === 'sc' || d.k === 'end') return;   // only the host runs the match
    try { mpBroadcast(d, g && g.conn); } catch (e){}
    blHandle(d);
  }
  function blFromHost(d){ if (d && typeof d === 'object') blHandle(d); }
  function blHandle(d){
    if (!bl || mode !== 'blaster') return;
    const from = typeof d.from === 'string' ? d.from.slice(0, 12) : '';
    const me = blMyUid();
    if (from === me) return;
    if (d.k === 'go'){ const map = blMapOf(d.map).id; bl.save.map = map; blBegin(map); return; }
    if (d.k === 'sc'){
      bl.tags = blCleanTags(d.tags); bl.left = blNum(d.left, 0, 600, bl.left);
      if (bl.phase === 'pick' && !$('#blLoad').classList.contains('show')){ const map = blMapOf(d.map).id; blBegin(map); bl.tags = blCleanTags(d.tags); bl.left = blNum(d.left, 0, 600, bl.left); }
      return;
    }
    if (d.k === 'end'){ if (bl.phase === 'play') blEndMatch(blCleanTags(d.tags)); return; }
    if (bl.phase !== 'play') return;
    if (d.k === 'shot'){
      const b = blB(d.w); if (!b || !Array.isArray(d.o) || !Array.isArray(d.d)) return;
      const o = d.o.slice(0, 3).map(v => blNum(v, -80, 80)), dir = BLR.blNorm(d.d.slice(0, 3).map(v => blNum(v, -1, 1)));
      blMuzzleFx(o[0], o[1], o[2]); { const E = mp.ents.get(from); const dd = E ? Math.hypot(E.x - P.x, E.z - P.z) : 30; if (dd < 45) blFireSound(b, Math.max(.15, 1 - dd / 45) * .6); }
      const n = b.pellets || 1; for (let i = 0; i < n; i++) blSpawnShot(from, b, o, n > 1 ? BLR.blSpreadDir(dir, b.spread || 0, Math.random) : dir, 0, true);
      return;
    }
    if (d.k === 'hit'){ if (d.to === me) blHurtMe(blNum(d.dmg, 0, 100), from); return; }
    if (d.k === 'out'){ const u = typeof d.u === 'string' ? d.u.slice(0, 12) : from; const by = typeof d.by === 'string' ? d.by.slice(0, 12) : ''; if (u === me) return; blTagged(u, by, true); return; }
  }

  function blasterStop(){
    $('#obby').classList.remove('blmode', 'blplay');
    ['blPick', 'blLoad', 'blEnd', 'blUnlock'].forEach(id => blPanel(id, false));
    const box = $('#blBox'); if (box) box.style.display = 'none';
    const o = $('#blOut'); if (o) o.classList.remove('show');
    if (bl){
      bl.shots.forEach(s => { scene.remove(s.m); s.m.material.dispose(); });
      bl.fx.forEach(f => { scene.remove(f.m); f.m.material.dispose(); });
      bl.decals.forEach(d => { scene.remove(d.m); });
      bl.bots.forEach(B => { scene.remove(B.model.g); scene.remove(B.tagL); });
      if (bl.gun) scene.remove(bl.gun);
      if (bl.baseFov != null){ camera.fov = bl.baseFov; camera.updateProjectionMatrix(); }
      $('#obby').classList.remove('blscope');
      bl.held = false; bl.phase = 'off';
    }
    bl = null;
  }
  try {
    window.blDebug = {
      state: () => bl && {phase: bl.phase, map: bl.builtMap, diff: bl.diff, bots: bl.bots.length, tags: Object.assign({}, bl.tags), cur: bl.cur, left: bl.left, ready: bl.ready, me: bl.me && Object.assign({}, bl.me), xp: bl.save.xp, level: BLR.blLevelInfo(bl.save.xp).level, shots: bl.shots.length, choosing, over, ammo: bl.w[bl.cur] && bl.w[bl.cur].ammo, gunVisible: !!(bl.gun && bl.gun.visible), solids: bl.mapSolids.length},
      pickMap: id => { bl.save.map = id; blRenderPick(); },
      start: (map, diff) => { if (map) bl.save.map = map; if (diff) bl.save.diff = diff; blStartPressed(); },
      skipReady: () => { if (bl) bl.ready = .001; },
      fire: () => blMyFire(),
      hold: on => { if (bl) bl.held = !!on; },
      select: id => blSelect(id),
      aimAt: (x, y, z) => { const e = blEye(); const dx = x - e.x, dy = y - e.y, dz = z - e.z; cam.yaw = Math.atan2(-dx, -dz); cam.pitch = -Math.atan2(dy, Math.hypot(dx, dz)); },
      botPos: i => bl.bots[i] && {x: bl.bots[i].x, y: bl.bots[i].y, z: bl.bots[i].z, hp: bl.bots[i].hp, out: bl.bots[i].out},
      freezeBots: () => { bl.bots.forEach(B => { B.want = 0; B.think = 1e9; B.target = null; }); },
      moveBot: (i, x, z) => { const B = bl.bots[i]; if (B){ B.x = x; B.z = z; B.y = colTop(x, z); B.vx = B.vz = 0; } },
      tp: (x, z) => { P.x = x; P.z = z; P.y = colTop(x, z) + .05; P.vy = 0; },
      setXp: xp => { bl.save.xp = xp; blSaveState(); },
      endNow: () => { if (bl && bl.phase === 'play') blEndMatch(); },
      giveTags: n => { bl.tags[blMyUid()] = n; },
      openLoad: id => { if (id) bl.loadSel = id; blLoadOpen(); },
      unlock: lv => { bl.pendingUnlocks = [BLR.blUnlocksAt(lv)]; blShowUnlock(); },
      hurtMe: (n, by) => blHurtMe(n, by || 'bot0')
    };
  } catch (e){}
