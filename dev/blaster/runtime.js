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

  /* ----- v2: modes, teams, outfits & victory emotes ----- */
  function blTeamOf(uid){ return bl && bl.mode === 'team' ? (bl.teams || {})[uid] || '' : ''; }
  function blMates(a, b){ const ta = blTeamOf(a); return !!ta && ta === blTeamOf(b); }
  function blTeamCol(t){ const T = (BLR.BL_TEAMS || {})[t]; return T ? T.color : '#ffffff'; }
  function blOutfitAv(id){
    const o = BLR.blCos ? BLR.blCos('outfit', id || (bl && bl.save.outfit) || 'me') : null;
    let base = {}; try { if (typeof avatar !== 'undefined' && avatar) base = avatar; } catch (e){}
    return Object.assign({}, DEF, base, (o && o.av) || {});
  }
  /* v3: wear Tessa's Closet outfit (read generically through ClosetRules) or a Blockshot outfit */
  function blClosetOk(){ try { return typeof ClosetRules !== 'undefined' && typeof closetState === 'function' && typeof closetWorn === 'function'; } catch (e){ return false; } }
  /* v4: hats that cover the top of the head. Under these, the puffy Closet hair extras (space buns, top bun, curls...)
     are left off so hair doesn't poke through the hat or helmet. The avatar hat 'pumpkin' is a helmet over the whole head. */
  const BL_COVER_CLOSET_HAT = /beanie|bucket|sun ?hat|helmet|hood/i;   // by item name, so new Closet hats are handled without listing ids
  const BL_COVER_AV_HATS = ['pumpkin', 'cap', 'backcap', 'toque', 'burger', 'propeller', 'turkey', 'crown', 'party', 'santa', 'witch'];
  const BL_TALL_HAIR = ['bun', 'spacebuns', 'curly', 'beehive', 'spiky'];
  function blHatCovers(av){
    try {
      if (!av) return false;
      if (BL_COVER_AV_HATS.includes(av.hat)) return true;
      const o = typeof ClosetRules !== 'undefined' && ClosetRules.outfitOfAv ? ClosetRules.outfitOfAv(av) : null;
      const it = o && o.hat && ClosetRules.itemOf ? ClosetRules.itemOf(o.hat.id) : null;
      return !!(it && BL_COVER_CLOSET_HAT.test(String(it.name || '')));
    } catch (e){ return false; }
  }
  /* returns a copy of the look with the Closet hair code removed but the hair style kept (unless a full helmet hides all hair) */
  function blTuckHair(av){
    if (!av || !av.closethair || !blHatCovers(av)) return av;
    const a = Object.assign({}, av); delete a.closethair;
    // tall hair styles become a plain hair cap in the same colour, so the style still shows at the sides / back under the hat
    if (BL_TALL_HAIR.includes(a.hair)) a.hair = 'short';
    if (a.hat === 'pumpkin') a.hair = null;   // a helmet covers the whole head
    return a;
  }
  function blMyAv(){
    let base = {}; try { if (typeof avatar !== 'undefined' && avatar) base = avatar; } catch (e){}
    if (bl && bl.save.look === 'closet' && blClosetOk()){ try { return blTuckHair(Object.assign({}, DEF, closetWorn(base))); } catch (e){} }
    return blOutfitAv();
  }
  function blClosetCode(){ try { return blClosetOk() && typeof closetCode === 'function' ? closetCode() : null; } catch (e){ return null; } }
  function blClosetItems(){
    const out = [];
    try {
      if (!blClosetOk()) return out;
      const o = ClosetRules.cleanOutfit(closetState().worn) || {};
      Object.keys(o).forEach(k => { const v = o[k]; const it = v && ClosetRules.itemOf ? ClosetRules.itemOf(v.id) : null; if (it) out.push((it.emoji || '') + ' ' + it.name); });
    } catch (e){}
    return out;
  }
  function blClosetHairCode(){ try { return blClosetOk() && typeof closetHairCode === 'function' ? (closetHairCode() || null) : null; } catch (e){ return null; } }   // v4: separate optional 3-char Closet hair code
  function blLookMsg(){ const m = {k: 'look', st: bl.save.look === 'closet' ? 'closet' : 'blockshot', o: bl.save.outfit || 'me', c: bl.save.look === 'closet' ? (blClosetCode() || '') : ''};
    if (bl.save.look === 'closet') m.h = blClosetHairCode() || '';   // optional 3-char hair code ('' = none); older pages ignore it
    return m; }
  function blSendLook(){ if (mp.on && bl) blNet(blLookMsg()); }
  function blCleanHair(h){ try { return typeof h === 'string' && h.length <= 8 && typeof ClosetRules !== 'undefined' && ClosetRules.cleanHairCode ? (ClosetRules.cleanHairCode(h) || null) : null; } catch (e){ return null; } }
  /* v4: put a Closet hairstyle (3-char code) on a look, keeping any Closet clothes already on it */
  function blDressHair(av, hairCode){
    if (typeof ClosetRules === 'undefined') return av;
    let a = Object.assign({}, av); delete a.closethair;
    if (hairCode){
      a.closethair = hairCode;
      if (!a.closet) a = ClosetRules.applyOutfit(a, null);   // hair-only closet look
      else a = ClosetRules.applyOutfit(a, ClosetRules.decode(a.closet));
      a.closethair = hairCode;
    }
    return blTuckHair(a);
  }
  function blApplyLook(uid, d){
    if (!uid || uid === blMyUid()) return;
    const P0 = mp.players && mp.players.get(uid); if (!P0) return;
    bl.origAv = bl.origAv || {};
    if (!bl.origAv[uid]) bl.origAv[uid] = P0.av;
    const orig = bl.origAv[uid];
    const st = d.st === 'closet' ? 'closet' : 'blockshot', oid = typeof d.o === 'string' ? d.o.slice(0, 12) : 'me', code = typeof d.c === 'string' ? d.c.slice(0, 80) : '';
    const hasH = typeof d.h === 'string', hc = hasH ? blCleanHair(d.h) : null;   // bad / junk hair code -> rejected (null)
    const key = st + '|' + oid + '|' + code + '|' + (hasH ? 'h:' + (hc || '') : '-');
    if (P0.blLook === key) return;
    let av = Object.assign({}, orig); delete av.closet;
    const origHair = blCleanHair(orig.closethair);
    delete av.closethair;
    if (st === 'closet'){
      const cc = typeof ClosetRules !== 'undefined' && code ? ClosetRules.cleanCode(code) : null;
      if (cc) av = ClosetRules.applyOutfit(av, ClosetRules.decode(cc));
      // hair: the optional code from the look message; older pages don't send it, so fall back to the hair in their roster look
      const hair = hasH ? hc : origHair;
      av = blDressHair(av, hair);
    } else {
      const o = BLR.blCos('outfit', oid); if (o && o.id !== 'me') av = Object.assign(av, o.av);
      // Blockshot outfits keep their own hats / helmets: no Closet hairstyle on top (no clipping)
    }
    P0.av = av; P0.blLook = key;
    const E = mp.ents.get(uid);
    if (E && E.model && E.scene){ try { E.scene.remove(E.model.g); if (E.sh) E.scene.remove(E.sh); } catch (e){} E.model = null; E.scene = null; }
  }
  function blRestoreLooks(){
    if (!bl || !bl.origAv) return;
    Object.keys(bl.origAv).forEach(uid => {
      const P0 = mp.players && mp.players.get(uid); if (P0){ P0.av = bl.origAv[uid]; delete P0.blLook; }
      const E = mp.ents.get(uid); if (E && E.model && E.scene){ try { E.scene.remove(E.model.g); if (E.sh) E.scene.remove(E.sh); } catch (e){} E.model = null; E.scene = null; }
    });
    bl.origAv = {};
  }
  const BL_TAU = Math.PI * 2;
  function blEmotePose(id, t){
    const p = {};
    if (id === 'wave'){ p.aRo = 2.6 + Math.sin(t * 12) * .4; p.hz = .12; p.aLo = .08; p.y = Math.abs(Math.sin(t * 3)) * .05; }
    else if (id === 'dance'){ const w = Math.sin(t * 7); p.y = Math.abs(w) * .2; p.aLo = 1.3 + w; p.aRo = 1.3 - w; p.tilt = Math.sin(t * 3.5) * .18; p.lLo = .12 + Math.max(0, w) * .35; p.lRo = .12 + Math.max(0, -w) * .35; p.hz = -Math.sin(t * 3.5) * .2; p.spin = Math.sin(t * 1.7) * .6; }
    else if (id === 'flex'){ const k = Math.min(1, t / .3), pump = Math.sin(t * 9) * .18; p.aLo = p.aRo = 1.5 * k; p.aL = p.aR = -1.5 * k + pump; p.lean = -.1 * k; p.lLo = p.lRo = .22 * k; p.y = -.06 * k; p.hz = Math.sin(t * 4) * .1; }
    else if (id === 'spin'){ const c = t % 1.2, a = Math.min(1, c / .9); p.y = Math.sin(a * Math.PI) * 1.1; p.spin = a * BL_TAU * 2; p.aLo = p.aRo = 2.6; p.lL = p.lR = -.5; }
    else if (id === 'robot'){ const st = Math.floor(t * 4) % 4, R = [[-1.57, 0, .25, .3], [0, -1.57, -.25, -.3], [-1.57, -1.57, .3, 0], [0, 0, -.3, 0]][st]; p.aL = R[0]; p.aR = R[1]; p.hz = R[2]; p.spin = R[3]; p.y = st % 2 ? .06 : 0; p.lLo = st === 2 ? .3 : 0; }
    else if (id === 'noodle'){ const w = t * 8; p.aL = Math.sin(w) * 1.6; p.aR = Math.sin(w + 2) * 1.6; p.aLo = .8 + Math.sin(w * 1.3) * .7; p.aRo = .8 + Math.cos(w * 1.1) * .7; p.tilt = Math.sin(t * 4) * .2; p.hz = Math.sin(t * 5) * .25; p.lLo = p.lRo = .15 + Math.abs(Math.sin(w)) * .2; }
    else if (id === 'confetti'){ const c = t % 1.6, k = Math.min(1, c / .35); p.aR = p.aL = -2.9 * k; p.aLo = p.aRo = .2; p.lean = -.15 * k; p.y = c > .4 && c < .9 ? Math.sin((c - .4) / .5 * Math.PI) * .5 : 0; }
    else if (id === 'backflip'){ const c = t % 1.6; if (c < .3){ const k = c / .3; p.y = -.15 * k; p.lL = p.lR = -.5 * k; p.aL = p.aR = .8 * k; } else if (c < 1.1){ const a = (c - .3) / .8; p.y = Math.sin(a * Math.PI) * 1.4; p.flip = -a * BL_TAU; p.aL = p.aR = -2.8; p.lL = p.lR = -.9; } else { p.aL = p.aR = -2.9; p.aLo = p.aRo = .4; } }
    return p;
  }
  function blConfettiBurst(x, y, z, n){
    const cols = ['#ff5d73', '#ffd23f', '#4fd17a', '#47b4ff', '#a66bff', '#ff8fc8'];
    for (let i = 0; i < (n || 36); i++){
      const m = new THREE.Mesh(bl.geo.bit, new THREE.MeshBasicMaterial({color: cols[i % cols.length], transparent: true}));
      m.scale.set(1, .25, 1.4); m.position.set(x, y, z); scene.add(m);
      bl.fx.push({m, v: [(Math.random() - .5) * 7, 6 + Math.random() * 6, (Math.random() - .5) * 7], life: 1.8, max: 1.8, grav: 9, spin: true});
    }
    beep([500, 800, 1100], .05, 'triangle', .04);
  }
  function blEnsureMe3d(){
    const key = (bl.save.look === 'closet' ? 'closet:' + (blClosetCode() || '') + ':' + (blClosetHairCode() || '') : bl.save.outfit || 'me') + JSON.stringify((() => { try { return typeof avatar !== 'undefined' ? avatar : {}; } catch (e){ return {}; } })());
    if (bl.me3d && bl.me3dKey === key) return bl.me3d;
    if (bl.me3d) scene.remove(bl.me3d.g);
    bl.me3d = buildPlayer(blMyAv()); bl.me3dKey = key; bl.me3d.g.visible = false; scene.add(bl.me3d.g);
    return bl.me3d;
  }
  /* the showcase: your outfit doing your emote (mid-match selfie cam, or orbiting on the results screen) */
  function blShowcase(){
    const now = performance.now(), dt = Math.min(.05, (now - (bl.showClock || now)) / 1000); bl.showClock = now;
    const end = bl.phase === 'end';
    const id = end ? (bl.save.emote || 'dance') : bl.emo.id;
    let t;
    if (end){ bl.endT = (bl.endT || 0) + dt; t = bl.endT; blFxStep(dt); } else t = bl.emo.t;
    const M = blEnsureMe3d(); M.g.visible = true;
    const x = P.x, y = P.y, z = P.z; M.g.position.set(x, y, z);
    let cx, cy, cz, ly;
    const wide = camera.aspect > 1.25;
    if (end){ const a = Math.sin(t * .5) * .9 + (bl.endYaw || 0), D = wide ? 5.2 : Math.min(11, 4.6 / Math.max(.42, camera.aspect)); cx = x + Math.sin(a) * D; cz = z + Math.cos(a) * D; cy = y + (wide ? 2.4 : 3.2); ly = wide ? y + 1.5 : y - D * .14; M.g.rotation.y = bl.endYaw || 0; }
    else { cx = x - Math.sin(cam.yaw) * 5; cz = z - Math.cos(cam.yaw) * 5; cy = y + 2.7; ly = y + 1.6; M.g.rotation.y = Math.atan2(cx - x, cz - z); }
    try { applyPose(dt, blEmotePose(id, t), M); } catch (e){}
    if (id === 'confetti'){ const c = t % 1.6, pc = (t - dt) % 1.6; if (c >= .45 && (pc < .45 || pc > c)) blConfettiBurst(x, y + 3.4, z, end ? 40 : 28); }
    camera.position.set(cx, cy, cz); camera.lookAt(x, ly, z);
    if (end && wide) camera.rotateY(-.3);   // the results panel sits on the right, so keep the dancer on the left
    if (bl.baseFov != null && Math.abs(camera.fov - bl.baseFov) > .2){ camera.fov = bl.baseFov; camera.updateProjectionMatrix(); }
    $('#obby').classList.remove('blscope');
  }
  function blEmote(){
    if (!bl || bl.phase !== 'play' || !bl.me || bl.me.out > 0 || bl.ready > 0 || bl.emo) return;
    const id = bl.save.emote || 'dance';
    bl.emo = {id, t: 0, dur: 2.4}; bl.held = false;
    blNet({k: 'emo', e: id});
    const E = BLR.blCos && BLR.blCos('emote', id); if (E) blFeedAdd(`${E.emoji} You did ${E.name}!`);
  }
  function blBubble(uid, emoji){
    const pos = blPosOf(uid); if (!pos) return;
    const sp = label(emoji, 'rgba(255,255,255,.85)', '#222'); sp.scale.multiplyScalar(.7); scene.add(sp);
    bl.bubbles.push({uid, sp, t: 2.4});
  }
  function blHillMesh(){
    if (bl.hillMesh){ scene.remove(bl.hillMesh); bl.hillMesh = null; }
    if (bl.mode !== 'koth') return;
    const h = bl.map.hill || [0, 0], R = BLR.BL_HILL_R || 4.5, g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R, .18, 8, 48), new THREE.MeshBasicMaterial({color: '#ffffff'}));
    ring.rotation.x = Math.PI / 2; ring.position.y = .12; g.add(ring);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(R, 40), new THREE.MeshBasicMaterial({color: '#ffe14d', transparent: true, opacity: .35, depthWrite: false}));
    disc.rotation.x = -Math.PI / 2; disc.position.y = .05; g.add(disc);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 7, 40, 1, true), new THREE.MeshBasicMaterial({color: '#ffe14d', transparent: true, opacity: .13, side: THREE.DoubleSide, depthWrite: false}));
    beam.position.y = 3.5; g.add(beam);
    const crown = label('👑', 'rgba(0,0,0,0)', '#fff'); crown.position.y = 7.6; g.add(crown);
    g.position.set(h[0], 0, h[1]); g.userData = {ring, disc, beam}; scene.add(g); bl.hillMesh = g;
  }
  function blHillBodies(){
    const out = [], me = blMyUid();
    if (bl.me && bl.me.out <= 0) out.push({id: me, x: P.x, z: P.z});
    bl.bots.forEach(B => { if (B.out <= 0) out.push({id: B.uid, x: B.x, z: B.z}); });
    if (mp.on){ const now = performance.now(); mp.ents.forEach((E, uid) => { if (E && E.m === 'blaster' && now - E.seen < 3000 && uid !== me && !(bl.remoteOut[uid] > 0)) out.push({id: uid, x: E.x, z: E.z}); }); }
    return out;
  }
  function blModeState(){
    const lives = {}; if (bl.mode === 'lms') blParticipants().forEach(u => { lives[u] = bl.lives[u] != null ? bl.lives[u] : 3; });
    return {mode: bl.mode, scores: bl.tags, teams: bl.teams, teamScores: bl.ts, gg: bl.gg, hill: bl.hill, lives, outAt: bl.outAt, time: BLR.BL_TIME || 180};
  }
  function blEnsureTeams(){
    if (bl.mode !== 'team' || mpGuest()) return;
    blParticipants().forEach(u => { if (!bl.teams[u]){ let r = 0, b = 0; Object.values(bl.teams).forEach(t => t === 'red' ? r++ : b++); bl.teams[u] = r <= b ? 'red' : 'blue'; } });
  }
  function blRemoteMarks(){   // team colour tag over every friend in team play
    const now = performance.now(), me = blMyUid(), seen = new Set();
    if (mp.on && bl.mode === 'team'){
      mp.ents.forEach((E, uid) => {
        if (!E || E.m !== 'blaster' || now - E.seen > 3000 || uid === me) return;
        const t = blTeamOf(uid); if (!t) return; seen.add(uid);
        let R = bl.rmarks[uid];
        if (!R || R.t !== t){ if (R) scene.remove(R.sp); const T = BLR.BL_TEAMS[t]; R = bl.rmarks[uid] = {t, sp: label(T.emoji + ' ' + (blName(uid) || ''), T.color, '#ffffff')}; R.sp.scale.multiplyScalar(.6); scene.add(R.sp); }
        R.sp.position.set(E.x, E.y + 4.2, E.z); R.sp.visible = !(bl.remoteOut[uid] > 0);
      });
    }
    Object.keys(bl.rmarks).forEach(u => { if (!seen.has(u)){ scene.remove(bl.rmarks[u].sp); delete bl.rmarks[u]; } });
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
      // solid (not additive) colours with a darker rim, so the flash still pops on white or yellow floors
      const fmat = c => new THREE.MeshBasicMaterial({color: c, depthTest: false, depthWrite: false, side: THREE.DoubleSide});
      const flash = new THREE.Group();
      const starG = (ro, ri) => { const st = new THREE.Shape(); for (let i = 0; i <= 10; i++){ const a = i / 10 * Math.PI * 2, r = i % 2 ? ri : ro; const px = Math.cos(a) * r, py = Math.sin(a) * r; if (i) st.lineTo(px, py); else st.moveTo(px, py); } return new THREE.ShapeGeometry(st); };
      const f0 = new THREE.Mesh(starG(.2, .08), fmat('#e04a00')); flash.add(f0);
      const f1 = new THREE.Mesh(starG(.16, .065), fmat('#ff9a1a')); f1.position.z = .002; flash.add(f1);
      const fc = new THREE.Mesh(starG(.09, .045), fmat('#fff36b')); fc.position.z = .004; flash.add(fc);
      const fw = new THREE.Mesh(new THREE.CircleGeometry(.035, 10), fmat('#ffffff')); fw.position.z = .006; flash.add(fw);
      const fo = fmat('#ff9a1a');
      const f2 = new THREE.Mesh(new THREE.PlaneGeometry(.08, .36), fo); f2.rotation.x = Math.PI / 2; f2.position.z = -.14; flash.add(f2);
      const f3 = new THREE.Mesh(new THREE.PlaneGeometry(.36, .08), fo); f3.rotation.y = Math.PI / 2; f3.position.z = -.14; flash.add(f3);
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
    (map.deco || []).forEach(d => blDeco(d));
    bl.builtMap = id;
  }
  /* GB-40: pretty, walk-through decorations for the new maps (no collision, cleared with the map). */
  function blDeco(d){
    const kind = d[0], x = d[1], z = d[2], g = new THREE.Group();
    const mat = (c, e) => new THREE.MeshLambertMaterial(e ? {color: c, emissive: e} : {color: c});
    const box = (w, h, dd, c, px, py, pz, e) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), mat(c, e)); m.position.set(px, py, pz); g.add(m); return m; };
    const sph = (r, c, px, py, pz, e) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), mat(c, e)); m.position.set(px, py, pz); g.add(m); return m; };
    if (kind === 'snowman'){   // sits on top of the snow wall at x,z
      const top = colTop(x, z) || 0;
      sph(.9, '#ffffff', 0, top + .8, 0); sph(.65, '#ffffff', 0, top + 2, 0); sph(.08, '#222222', -.22, top + 2.15, .6); sph(.08, '#222222', .22, top + 2.15, .6);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(.12, .6, 8), mat('#ff8c2b')); nose.rotation.x = Math.PI / 2; nose.position.set(0, top + 1.95, .85); g.add(nose);
      box(1.1, .35, 1.1, '#d6404e', 0, top + 1.45, 0);
    } else if (kind === 'lamp'){   // cozy glowing lamp post
      box(.25, 4, .25, '#3b3550', 0, 2, 0); box(.9, .9, .9, d[3], 0, 4.3, 0, d[3]); box(1.1, .2, 1.1, '#3b3550', 0, 4.85, 0);
    } else if (kind === 'gift'){   // little present beside the tree
      const c = bl.map.cols[d[3] % bl.map.cols.length]; box(1.4, 1.2, 1.4, c, 0, .6, 0); box(1.5, .15, .3, '#ffe08a', 0, 1.22, 0); box(.3, .15, 1.5, '#ffe08a', 0, 1.22, 0);
    } else if (kind === 'stars'){   // twinkle star on the tree top
      const top = colTop(x, z) || 0;
      const st = new THREE.Mesh(new THREE.OctahedronGeometry(.8), mat('#fff3a0', '#ffd23f')); st.position.set(0, top + .9, 0); g.add(st);
      for (let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2, r = i % 2 ? 1.6 : 2.3, y = top - (i % 2 ? 1.2 : 2.4); sph(.22, ['#ff5d73', '#ffe066', '#6ee7ff', '#b28dff'][i % 4], Math.cos(a) * r, y, Math.sin(a) * r, '#ffffff'); }
    } else if (kind === 'ball'){   // bouncy toy ball
      sph(1.1, bl.map.cols[d[3] % bl.map.cols.length], 0, 1.1, 0); sph(.5, '#ffffff', .55, 1.6, .55);
    } else if (kind === 'rug'){   // flat round rug
      const m = new THREE.Mesh(new THREE.CircleGeometry(3.2, 28), mat(bl.map.cols[d[3] % bl.map.cols.length])); m.rotation.x = -Math.PI / 2; m.position.y = .03; g.add(m);
      const m2 = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.5, 28), mat('#ffffff')); m2.rotation.x = -Math.PI / 2; m2.position.y = .04; g.add(m2);
    } else if (kind === 'star'){   // big golden star above the temple
      const top = colTop(x, z) || 0; const st = new THREE.Mesh(new THREE.OctahedronGeometry(1.3), mat('#ffe066', '#ffb703')); st.position.set(0, top + 2.2, 0); g.add(st); g.userData.spin = st;
    } else if (kind === 'cloud'){   // fluffy cloud puffs by the walls
      sph(1.8, '#ffffff', 0, 2.2, 0); sph(1.3, '#ffffff', 1.8, 1.7, .4); sph(1.2, '#ffffff', -1.7, 1.6, -.3);
    } else if (kind === 'pearl'){   // big shiny pearl on the giant clam
      const top = colTop(x, z) || 0; sph(1.1, '#fff8fb', 0, top + .9, 0, '#d8c8ff'); sph(.3, '#ffffff', .4, top + 1.4, .5);
    } else if (kind === 'seaweed'){   // swaying-looking seaweed stalks
      for (let i = 0; i < 3; i++){ const h = 2.4 + i * .7; const m = box(.35, h, .35, i % 2 ? '#2fa36b' : '#3fbf7a', (i - 1) * .8, h / 2, (i % 2) * .5); m.rotation.z = (i - 1) * .12; }
    } else if (kind === 'bubcol'){   // a column of rising bubbles by the walls
      for (let i = 0; i < 5; i++) sph(.25 + (i % 3) * .12, '#dff6ff', Math.sin(i * 1.7) * .6, 1 + i * 1.1, Math.cos(i * 1.3) * .5, '#bfe9ff');
    } else if (kind === 'starfish'){
      const m = sph(.7, '#ff9f43', 0, .12, 0); m.scale.set(1, .18, 1);
    } else if (kind === 'cactus'){   // friendly cactus with little arms
      box(.9, 3.2, .9, '#3f9b4f', 0, 1.6, 0); box(.5, 1.3, .5, '#3f9b4f', .8, 2, 0); box(.7, .5, .5, '#3f9b4f', .55, 1.5, 0); box(.5, 1, .5, '#3f9b4f', -.8, 1.8, 0); box(.7, .5, .5, '#3f9b4f', -.55, 1.4, 0); sph(.18, '#ff7fb0', 0, 3.3, 0);
    } else if (kind === 'sun'){   // golden sun stone on the pyramid top
      const top = colTop(x, z) || 0; const st = new THREE.Mesh(new THREE.OctahedronGeometry(1), mat('#ffe066', '#ffb703')); st.position.set(0, top + 1.4, 0); g.add(st);
    } else if (kind === 'pot'){   // clay pot
      const m = new THREE.Mesh(new THREE.CylinderGeometry(.55, .75, 1.3, 10), mat('#c4703f')); m.position.y = .65; g.add(m);
    } else if (kind === 'shroom'){   // giant glowing mushroom cap on top of its stalk block
      const top = colTop(x, z) || 0, c = bl.map.cols[d[3] % bl.map.cols.length];
      const cap = sph(2.6, c, 0, top + .2, 0, c); cap.scale.set(1, .55, 1);
      for (let i = 0; i < 5; i++){ const an = i * 1.3; sph(.35, '#fff8e8', Math.cos(an) * (1 + i % 2), top + .95, Math.sin(an) * (1 + i % 2)); }
    } else if (kind === 'firefly'){   // twinkly firefly lights
      for (let i = 0; i < 4; i++) sph(.14, '#fff3a0', Math.sin(i * 2.1) * 1.2, 1.6 + (i % 3) * .7, Math.cos(i * 1.9) * 1.2, '#ffe066');
    } else if (kind === 'moon'){   // big friendly moon on the back wall
      const m = sph(3.2, '#fff6c8', 0, 5.2, 0, '#fff0a0'); g.add(m);
    }
    g.position.set(x, 0, z); scene.add(g); bl.mapMeshes.push(g);
    return g;
  }
  function buildBlaster(){
    bl = {
      save: blLoadState(), mapSolids: [], mapMeshes: [], phase: 'pick', t: 0, left: 0, bots: [], shots: [], fx: [], decals: [],
      tags: {}, me: null, cur: 'handgun', w: {}, held: false, prevHeld: false, recoil: 0, bob: 0, gun: null, gunKey: '', hudT: 0, netT: 0, shotNetT: 0,
      feed: [], earnedXp: 0, endInfo: null, pendingUnlocks: [], ready: 0, built: false, botFireMul: 1, lastHitT: -9, hitMarkT: 0,
      mode: 'ffa', teams: {}, ts: {red: 0, blue: 0}, gg: {}, hill: {}, lives: {}, outAt: {}, hillT: 0, hillWho: '', emo: null, bubbles: [], rmarks: {}, loadTab: 'guns'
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
    bl.cur = bl.save.cur || 'handgun';
    if (!blUnlocked().includes(bl.cur)) bl.cur = 'handgun';
    if (bl.mode === 'gungame') bl.cur = BLR.blGgGun(0);
  }
  function blSwap(dir){
    if (bl.mode === 'gungame' && bl.phase === 'play'){ blFeedAdd('🔫 Gun Game: tag someone to get the next gun!'); return; }
    const list = blUnlocked(); if (!list.length) return;
    const i = Math.max(0, list.indexOf(bl.cur));
    blSelect(list[(i + dir + list.length) % list.length]);
  }
  function blSelect(id, force){
    if (!force && bl.mode === 'gungame' && bl.phase === 'play') return;
    if ((!force && !blUnlocked().includes(id)) || id === bl.cur) return;
    const w = bl.w[bl.cur]; if (w){ w.charge = 0; w.spin = 0; }
    bl.cur = id; if (!force){ bl.save.cur = id; blSaveState(); }
    if (force && bl.w[id]) bl.w[id] = BLR.blNewWeapon(blB(id));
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
    const m = new THREE.Mesh(bl.geo.puff, new THREE.MeshBasicMaterial({color: '#ff8a00', transparent: true, opacity: 1}));
    m.position.set(x, y, z); m.scale.setScalar(.5); scene.add(m);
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
    const live = bl.me && bl.me.out <= 0 && bl.ready <= 0 && !bl.emo;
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
    if (bl.me && bl.me.out <= 0 && forOwner !== me && !blMates(forOwner, me)) out.push({uid: me, x: P.x, y: P.y, z: P.z, kind: 'me'});
    bl.bots.forEach(B => { if (B.out <= 0 && B.uid !== forOwner && !blMates(forOwner, B.uid)) out.push({uid: B.uid, x: B.x, y: B.y, z: B.z, kind: 'bot', B}); });
    if (mp.on && forOwner === me){
      const now = performance.now();
      mp.ents.forEach((E, uid) => { if (E && E.m === 'blaster' && now - E.seen < 3000 && uid !== me && !(bl.remoteOut[uid] > 0) && !blMates(me, uid) && !(bl.mode === 'lms' && bl.lives[uid] === 0)) out.push({uid, x: E.x, y: E.y, z: E.z, kind: 'remote'}); });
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
    blModeOnTag(uid, by);
    const elim = bl.mode === 'lms' && bl.lives[uid] === 0;
    blFeedAdd(by === blMyUid() ? `🎯 You tagged ${blName(uid)}!` : uid === blMyUid() ? `💫 ${blName(by)} tagged you!` : `${blName(by)} tagged ${blName(uid)}`);
    if (uid === blMyUid()){
      const M = bl.me; M.out = elim ? Infinity : BLR.BL_RESPAWN || 2.4; M.hp = BLR.BL_HP || 100; M.elim = elim; bl.emo = null;
      SND.die && SND.die();
      const sp = blNextSpawn(uid); M.spawn = sp;
      $('#blOut').classList.add('show'); $('#blOutT').textContent = elim ? '💔 Out of lives! Watching the rest…' : by ? blName(by) + ' tagged you out!' : 'Tagged out!';
      if (elim){ $('#blOutN').textContent = 'You can still cheer them on 🎉'; const sk = $('#blSkip'); if (sk) sk.classList.toggle('show', !mp.on || !!mp.host); }
      if (!fromNet && mp.on) blNet({k: 'out', u: uid, by});
      blSpecStart();
      if (blSpecOn()){ bl.feed = []; $('#blFeed').innerHTML = ''; }   // the follow-cam bar sits where the feed is: drop the 'tagged you' lines
    } else {
      const B = bl.bots.find(b => b.uid === uid);
      if (B){ B.out = elim ? Infinity : BLR.BL_RESPAWN || 2.4; B.hp = B.maxHp; B.model.g.visible = false; B.tagL.visible = false; B.elim = elim; }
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
    const t = blTeamOf(uid);
    const pool = t ? BLR.BL_SPAWNS.filter(s => t === 'red' ? s[1] <= 0 : s[1] >= 0) : BLR.BL_SPAWNS;
    return BLR.blPickSpawn(pool, others, Math.random);
  }
  function blModeOnTag(uid, by){
    const me = blMyUid(), m = bl.mode;
    if (m === 'team' && by && by !== uid){ const t = blTeamOf(by); if (t && t !== blTeamOf(uid)) bl.ts[t] = (bl.ts[t] || 0) + 1; }
    if (m === 'gungame' && by && by !== uid){
      const lv = bl.gg[by] = BLR.blGgAdvance(bl.gg[by] || 0), n = BLR.BL_GG_LADDER.length;
      if (lv < n){
        const gid = BLR.blGgGun(lv);
        if (by === me){ blSelect(gid, true); const g = blB(gid); banner(`🔫 Next gun: ${g.emoji} ${g.name} (${lv + 1}/${n})`); }
        else { const B = bl.bots.find(b => b.uid === by); if (B) blBotGun(B, blB(gid)); }
      }
    }
    if (m === 'lms'){ const left = Math.max(0, (bl.lives[uid] != null ? bl.lives[uid] : 3) - 1); bl.lives[uid] = left; if (left === 0){ bl.outAt[uid] = bl.t; blFeedAdd(`💔 ${blName(uid)} ${uid === me ? 'are' : 'is'} out of lives!`); } }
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
    const n = BLR.blModeBots ? BLR.blModeBots(bl.mode, bl.diff, mp.on) : BLR.blBotCount(bl.diff, mp.on);
    const D = BLR.blDiff(bl.diff);
    const pool = (BLR.BL_BLASTERS || []).filter(b => b.unlock <= (bl.diff === 'easy' ? 3 : bl.diff === 'normal' ? 7 : 10) && b.kind !== 'sniper');
    for (let i = 0; i < n; i++){
      const L = BLR.BL_BOTS[i % BLR.BL_BOTS.length];
      const model = buildPlayer(Object.assign({}, DEF, L.av)); scene.add(model.g);
      const wb = bl.mode === 'gungame' ? blB(BLR.blGgGun(0)) : pool[(i * 3 + 1) % pool.length];
      const team = bl.mode === 'team' ? (i % 2 ? 'red' : 'blue') : '';
      if (team) bl.teams['bot' + i] = team;
      const T = team && BLR.BL_TEAMS[team];
      if (T){ const ring = new THREE.Mesh(new THREE.RingGeometry(.75, 1.05, 24), new THREE.MeshBasicMaterial({color: T.color, side: THREE.DoubleSide})); ring.rotation.x = -Math.PI / 2; ring.position.y = .06; model.g.add(ring); }
      const tagL = label((T ? T.emoji + ' ' : L.emoji + ' ') + L.name, T ? T.color : 'rgba(0,0,0,.55)', '#ffffff'); tagL.scale.multiplyScalar(.6); scene.add(tagL);
      const sp = team ? blNextSpawn('bot' + i) : BLR.BL_SPAWNS[(i + 3) % BLR.BL_SPAWNS.length];
      bl.bots.push({uid: 'bot' + i, name: L.name, emoji: L.emoji, model, tagL, pack: (L.av && L.av.anim) || 'default', wb, w: BLR.blNewWeapon(wb), team,
        x: sp[0], y: 1, z: sp[1], vx: 0, vy: 0, vz: 0, onGround: false, face: 0, walk: 0, airT: 0, coyote: 0, jumped: false,
        hp: D.hp, maxHp: D.hp, out: 0, shield: 1, lastHurt: -9, think: Math.random() * .3, dir: [0, 1], want: .6, wander: Math.random() * 6.28,
        goal: null, target: null, seeT: 0, strafe: Math.random() < .5 ? 1 : -1, strafeT: 1, stuckT: 0, lastPos: [sp[0], sp[1]], angry: null, rng: Math.random});
      blBotGun(bl.bots[bl.bots.length - 1], wb);
    }
  }
  function blBotGun(B, wb){
    if (B.gunM){ B.model.g.remove(B.gunM); }
    const gun = blMakeGun(wb, 'classic', false); gun.scale.setScalar(1.7); gun.position.set(.45, 1.55, .6); gun.rotation.y = Math.PI; B.model.g.add(gun);
    B.gunM = gun; B.wb = wb; B.w = BLR.blNewWeapon(wb);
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
      if (bl.mode === 'koth'){ const h = bl.map.hill || [0, 0], hx = h[0] - B.x, hz = h[1] - B.z, hd = Math.hypot(hx, hz) || 1; if (hd > 3) want = [want[0] * .5 + hx / hd, want[1] * .5 + hz / hd]; }
    } else if (bl.mode === 'koth'){
      const h = bl.map.hill || [0, 0];
      if (!B.goal || Math.hypot(B.goal[0] - B.x, B.goal[1] - B.z) < 1.5 || Math.random() < .04) B.goal = [h[0] + (Math.random() - .5) * 5, h[1] + (Math.random() - .5) * 5];
      const dx = B.goal[0] - B.x, dz = B.goal[1] - B.z, d = Math.hypot(dx, dz) || 1; want = d < 1 ? [0, 0] : [dx / d, dz / d];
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
        B.model.g.visible = true; B.tagL.visible = true; B.w = BLR.blNewWeapon(B.wb); B.out = 0;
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
    blPanel('blEnd', false); blPanel('blLoad', false); blPanel('blUnlock', false); blPanel('blRank', false); document.body.classList.remove('blresults');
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
    const curMode = BLR.blMode(bl.save.mode || 'ffa');
    const modes = BLR.BL_MODES.map(m => `<button type="button" class="blmd${curMode.id === m.id ? ' on' : ''}" data-mode="${m.id}" ${guest ? 'disabled' : ''}><em>${m.emoji}</em><b>${m.name}</b></button>`).join('');
    const teamNote = curMode.id === 'team' ? (mp.on ? ' Teams are auto-balanced.' : ' Bots fill both teams.') : '';
    const modeHtml = `<div class="blsub">Mode</div><div class="blmds">${modes}</div><div class="blmdnote">${curMode.emoji} ${curMode.blurb}${teamNote}</div><div class="blsub">Map</div>`;
    const maps = BLR.BL_MAPS.map(m => `<button type="button" class="blmap${(bl.save.map || 'toybox') === m.id ? ' on' : ''}" data-map="${m.id}" style="--mc:${m.cols[0]};--mc2:${m.cols[1]}" ${guest ? 'disabled' : ''}><em>${m.emoji}</em><b>${m.name}</b><span>${m.blurb}</span></button>`).join('');
    const diffs = mp.on ? `<div class="blnote">👫 Playing with friends: real players only, no bots. ${guest ? 'Waiting for the host to start…' : 'Press Start when everyone is ready!'}</div>`
      : `<div class="bldiffs"><span>Bots:</span>` + Object.values(BLR.BL_DIFFS).map(d => `<button type="button" class="bldiff${(bl.save.diff || 'normal') === d.id ? ' on' : ''}" data-diff="${d.id}">${d.emoji} ${d.name}</button>`).join('') + '</div>';
    $('#blPickBody').innerHTML = blLevelHtml() + blRankChipHtml() + modeHtml + `<div class="blmaps">${maps}</div>` + diffs;
    $('#blStart').style.display = guest ? 'none' : '';
    { const rc = $('#blRankChip'); if (rc) rc.onclick = () => blRankOpen(); }
    $('#blPickBody').querySelectorAll('.blmd').forEach(b => b.onclick = () => { bl.save.mode = b.dataset.mode; blSaveState(); beep([660], .04, 'triangle', .03); blRenderPick(); });
    $('#blPickBody').querySelectorAll('.blmap').forEach(b => b.onclick = () => { bl.save.map = b.dataset.map; blSaveState(); beep([600], .04, 'triangle', .03); blRenderPick(); });
    $('#blPickBody').querySelectorAll('.bldiff').forEach(b => b.onclick = () => { bl.save.diff = b.dataset.diff; blSaveState(); beep([600], .04, 'triangle', .03); blRenderPick(); });
  }
  function blStartPressed(){
    if (mpGuest()) return;
    const map = bl.save.map || 'toybox';
    blBegin(map);
    if (mp.on) blNet({k: 'go', map, mode: bl.mode, teams: bl.teams});
  }
  function blBegin(mapId, net){
    if (bl.builtMap !== mapId) blBuildMap(mapId);
    bl.diff = bl.save.diff || 'normal';
    bl.mode = BLR.blMode(net && net.mode ? net.mode : (bl.save.mode || 'ffa')).id;
    bl.ts = {red: 0, blue: 0}; bl.gg = {}; bl.hill = {}; bl.lives = {}; bl.outAt = {}; bl.hillT = 0; bl.hillWho = ''; bl.emo = null; bl.endT = 0;
    bl.bubbles.forEach(b => scene.remove(b.sp)); bl.bubbles = []; bl.lookT = 0;
    document.body.classList.remove('blresults'); blPanel('blRank', false);
    if (bl.me3d) bl.me3d.g.visible = false;
    { const sk = $('#blSkip'); if (sk) sk.classList.remove('show'); }
    bl.teams = {};
    if (bl.mode === 'team'){
      if (net && net.teams) bl.teams = blCleanTeams(net.teams);
      else if (mp.on){ const now = performance.now(), ids = [blMyUid()]; mp.ents.forEach((E, uid) => { if (E && E.m === 'blaster' && now - E.seen < 5000 && uid !== blMyUid()) ids.push(uid); }); bl.teams = BLR.blTeamSplit(ids); }
      else bl.teams[blMyUid()] = 'red';
    }
    blPanel('blPick', false); blPanel('blEnd', false); blPanel('blLoad', false); blPanel('blUnlock', false);
    bl.shots.forEach(s => { scene.remove(s.m); s.m.material.dispose(); }); bl.shots = [];
    bl.tags = {}; bl.myTags = 0; bl.remoteOut = {}; bl.feed = []; $('#blFeed').innerHTML = '';
    bl.t = 0; bl.left = BLR.BL_TIME || 180; bl.ready = 2.2; bl.phase = 'play'; bl.ended = false;
    bl.me = {hp: BLR.BL_HP || 100, out: 0, shield: (BLR.BL_SHIELD || 1.6) + 2.2, lastHurt: -9};
    blResetWeapons(); blUpdateGun(); blSpawnBots();
    if (bl.mode === 'lms') blParticipants().forEach(u => { bl.lives[u] = 3; });
    blHillMesh();
    const myTeam = blTeamOf(blMyUid());
    const sp = BLR.blPickSpawn(myTeam ? BLR.BL_SPAWNS.filter(s => myTeam === 'red' ? s[1] < 0 : s[1] > 0) : BLR.BL_SPAWNS, bl.bots.filter(B => !blMates(blMyUid(), B.uid)).map(B => ({x: B.x, z: B.z})), Math.random);
    blPlaceMe(sp);
    checkpoints[0].spawn = {x: sp[0], y: 1, z: sp[1]};
    choosing = false; over = false;
    $('#blBox').style.display = ''; $('#obby').classList.add('blplay');
    { const Md = BLR.blMode(bl.mode), T = myTeam && BLR.BL_TEAMS[myTeam]; banner(`${Md.emoji} ${Md.name} on ${bl.map.emoji} ${bl.map.name}! ${T ? 'You are on ' + T.emoji + ' ' + T.name + '. ' : ''}${Md.blurb}`); }
    $('#obby').classList.toggle('blgg', bl.mode === 'gungame');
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
    if (BLR.blModeOver(blModeState(), (BLR.BL_TIME || 180) - bl.left)) blEndMatch();
  }
  function blEndMatch(hostRows){
    if (bl.ended) return;
    bl.ended = true; bl.phase = 'end'; over = true; bl.held = false; big(''); $('#obby').classList.remove('blplay', 'blgg');
    if (mp.on && mp.host) blNet(Object.assign({k: 'end'}, blNetState()));
    if (hostRows && typeof hostRows === 'object') blApplyNetState(hostRows);
    bl.emo = null; bl.endT = 0; bl.showClock = 0; bl.endYaw = cam.yaw + Math.PI;
    { const sk = $('#blSkip'); if (sk) sk.classList.remove('show'); }
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e){}
    $('#blOut').classList.remove('show'); blSpecStop();
    const st = blModeState(), rows = BLR.blRankMode(st, blParticipants());
    const me = blMyUid(), myRow = rows.find(r => r.id === me), place = myRow ? myRow.place : rows.length;
    const res = BLR.blMatchReward(bl.save, {tags: bl.tags[me] || 0, place, players: rows.length, finished: true, mode: bl.mode, diff: bl.diff, mp: !!mp.on}, Date.now());
    const before = bl.save;
    bl.save = res.state; blSaveState();
    if (res.coins > 0) setCoins(coins + res.coins);
    if (place === 1 || res.rank.promoted){ SND.win && SND.win(); confetti(); if (place === 1) blAch('bl:win'); } else SND.cp && SND.cp();
    if (BLR.blLevelInfo(bl.save.xp).level >= 5) blAch('bl:lvl5');
    const medal = ['🥇', '🥈', '🥉'];
    const winT = bl.mode === 'team' ? BLR.blTeamWinner(bl.ts) : '';
    $('#blEndTitle').textContent = bl.mode === 'team' ? (winT ? `${BLR.BL_TEAMS[winT].emoji} ${BLR.BL_TEAMS[winT].name} team wins!${place === 1 ? ' 🏆' : ''}` : '🤝 It\'s a tie!')
      : bl.mode === 'lms' && place === 1 ? '🏆 Last one standing!' : place === 1 ? '🏆 You win the round!' : `You came ${place}${['st', 'nd', 'rd'][place - 1] || 'th'}!`;
    const val = r => bl.mode === 'gungame' ? `🔫 ${Math.min(BLR.BL_GG_LADDER.length, (bl.gg[r.id] || 0))}/${BLR.BL_GG_LADDER.length}` : bl.mode === 'koth' ? `👑 ${bl.hill[r.id] || 0}` : bl.mode === 'lms' ? `❤️ ${st.lives[r.id] || 0} · ${r.tags} 🎯` : `${r.tags} 🎯`;
    const teamHead = bl.mode === 'team' ? `<div class="blteamsc"><span style="color:${blTeamCol('red')}">🔴 Red ${bl.ts.red || 0}</span><span style="color:${blTeamCol('blue')}">${bl.ts.blue || 0} Blue 🔵</span></div>` : '';
    $('#blEndBoard').innerHTML = teamHead + rows.map((r, i) => `<div class="blrow${r.id === me ? ' you' : ''}"${r.team ? ` style="border-left:5px solid ${blTeamCol(r.team)}"` : ''}><span>${bl.mode === 'team' ? (r.team ? BLR.BL_TEAMS[r.team].emoji : '') : medal[r.place - 1] || r.place}</span><span>${mpEsc(blName(r.id))}</span><span>${val(r)}</span></div>`).join('');
    const capNote = res.capped ? ' <em>(daily coin limit reached, come back tomorrow!)</em>' : '';
    $('#blEndStats').innerHTML = `+${res.xp} XP · +${res.coins} 🪙${capNote}` + blLevelHtml();
    bl.pendingUnlocks = res.unlocks || [];
    $('#blEndStats').innerHTML += blRankLine(res);
    { const E = BLR.blCos('emote', bl.save.emote || 'dance'), O = BLR.blCos('outfit', bl.save.outfit || 'me'); $('#blEndStats').innerHTML += `<div class="blshowtag">${bl.save.look === 'closet' ? '👗 My Closet outfit' : O ? O.emoji + ' ' + O.name : ''} · ${E ? E.emoji + ' ' + E.name : ''}</div>`; }
    document.body.classList.add('blresults');
    if (bl.gun) bl.gun.visible = false;
    $('#blBox').style.display = 'none';
    blPanel('blEnd', true);
    if (bl.pendingUnlocks.length) setTimeout(() => { if (bl && bl.phase === 'end') blShowUnlock(); }, 600);
    try { window.rubloxPadFocus && window.rubloxPadFocus($('#blAgain')); } catch (e){}
    blHud(true);
    void before;
  }
  /* ----- ranked ladder + trophy shelf ----- */
  function blRankLine(res){
    const rk = res.rank, I = rk.after;
    if (!rk.delta && rk.before.rp === rk.after.rp && !rk.capped && res.newTrophies.length === 0 && !rk.promoted) {
      return `<div class="blranklin" style="--tc:${I.tier.color}"><b>${I.emoji} ${I.label}</b> · ${I.rp} RP</div>`;
    }
    const arrow = rk.delta > 0 ? '▲' : rk.delta < 0 ? '▼' : '•';
    let h = `<div class="blranklin ${rk.delta > 0 ? 'up' : rk.delta < 0 ? 'down' : ''}" style="--tc:${I.tier.color}"><b>${I.emoji} ${I.label}</b> · ${rk.delta > 0 ? '+' : ''}${rk.delta} RP ${arrow} <span>(${I.rp} RP)</span></div>`;
    if (rk.promoted) h += `<div class="blranknote promo">🎉 Promoted to ${rk.tierUp.emoji} ${rk.tierUp.name}!</div>`;
    else if (rk.capped) h += `<div class="blranknote">🤖 Bots only go so far. Play real friends to climb higher!</div>`;
    res.newTrophies.forEach(t => { h += `<div class="blranknote promo">🏆 New trophy: ${t.emoji} ${t.name}!</div>`; });
    return h;
  }
  function blRankChipHtml(){
    const I = BLR.blRankInfo(bl.save.rp);
    return `<button type="button" class="blrankchip" id="blRankChip" style="--tc:${I.tier.color}"><em>${I.emoji}</em><b>${I.label}</b><span>${I.rp} RP${I.max ? '' : ' · ' + I.toNext + ' to ' + I.next.name}</span><i>🏅 Ranked &amp; trophies ▸</i></button>`;
  }
  function blRankOpen(){ blRenderRank(); blPanel('blRank', true); setTimeout(() => { try { const b = $('#blRankClose'); if (window.rubloxPadFocus) window.rubloxPadFocus(b); else if (b) b.focus(); } catch (e){} }, 0); }
  function blRenderRank(){
    const I = BLR.blRankInfo(bl.save.rp), tr = BLR.blTrophies(bl.save), got = tr.filter(t => t.have).length;
    const tiers = BLR.BL_TIERS.map((t, i) => `<div class="bltier${i === I.tierIndex ? ' on' : ''}${i < I.tierIndex ? ' done' : ''}" style="--tc:${t.color}"><em>${t.emoji}</em><b>${t.name}</b><span>${t.min}+</span></div>`).join('');
    const bar = I.max ? '<div class="blbar big"><i style="width:100%"></i></div><div class="blrkmsg">👑 You are a Champion! Keep winning to stay on top.</div>'
      : `<div class="blbar big"><i style="width:${I.pct}%"></i></div><div class="blrkmsg">${I.toNext} RP to ${I.next.emoji} ${I.next.name}</div>`;
    const shelf = tr.map(t => `<div class="bltrophy${t.have ? ' have' : ''}" title="${mpEsc(t.desc)}"><em>${t.have ? t.emoji : '🔒'}</em><b>${t.name}</b><span>${t.have ? '✅ Won!' : t.value + ' / ' + t.goal}</span><small>${t.desc}</small></div>`).join('');
    $('#blRankBody').innerHTML = `<div class="blrkhead" style="--tc:${I.tier.color}"><em>${I.emoji}</em><div><b>${I.label}</b><span>${I.rp} rank points · peak ${Math.max(bl.save.peak || 0, I.rp)}</span></div></div>${bar}<div class="bltiers">${tiers}</div>` +
      `<div class="blnote">🏁 Win rounds to earn rank points, lose a round and you slip back a little (never out of your tier). 🤖 Alone, bots fill the match: easy bots go up to Silver, normal to Gold, hard all the way. 👫 With friends it is real players only, no limit.</div>` +
      `<div class="blsub">🏆 Trophy shelf · ${got} / ${tr.length}</div><div class="bltrophies">${shelf}</div>`;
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
    const cu = BLR.blCosUnlocksAt ? BLR.blCosUnlocksAt(u.level) : {outfits: [], emotes: []};
    cu.outfits.forEach(id => { const o = BLR.blCos('outfit', id); cards.push(`<div class="blucard sk"><em style="${blOutfitBg(o)}">${o.emoji}</em><b>New outfit: ${o.name}</b><span>Wear it from 🎒 Loadout</span></div>`); });
    cu.emotes.forEach(id => { const e = BLR.blCos('emote', id); cards.push(`<div class="blucard sk"><em style="background:#ffe9a8">${e.emoji}</em><b>New emote: ${e.name}</b><span>Pick it in 🎒 Loadout</span></div>`); });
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
  function blOutfitBg(o){ const a = Object.assign({}, DEF, (o && o.av) || {}); const sh = o && o.id === 'me' ? blOutfitAv('me').shirt : a.shirt, pa = o && o.id === 'me' ? blOutfitAv('me').pants : a.pants; return `background:linear-gradient(${sh} 0 58%, ${pa} 58%)`; }
  function blRenderLoad(){
    const tab = bl.loadTab || 'guns';
    const tabs = `<div class="bltabs">${[['guns', '🔫 Guns'], ['outfit', '🧍 Outfits'], ['emote', '💃 Emotes']].map(([k, n]) => `<button type="button" class="bltab${tab === k ? ' on' : ''}" data-tab="${k}">${n}</button>`).join('')}</div>`;
    if (tab !== 'guns') return blRenderCos(tab, tabs);
    blRenderGuns(tabs);
  }
  function blBindTabs(){ $('#blLoadBody').querySelectorAll('.bltab').forEach(b => b.onclick = () => { bl.loadTab = b.dataset.tab; beep([600], .04, 'triangle', .03); blRenderLoad(); }); }
  function blRenderCos(kind, tabs){
    const list = BLR.blCosList(kind), cur = kind === 'emote' ? bl.save.emote || 'dance' : bl.save.outfit || 'me';
    const cards = list.map(c => {
      const st = BLR.blCosState(bl.save, kind, c.id).state, on = cur === c.id && !(kind === 'outfit' && bl.save.look === 'closet');
      const tag = on ? '✅ On' : st === 'owned' ? (kind === 'emote' ? 'Pick' : 'Wear') : st === 'buy' ? `🪙 ${c.price}` : `⭐ Lv ${c.level}`;
      const bg = kind === 'emote' ? 'background:#ffe9a8' : blOutfitBg(c);
      return `<button type="button" class="blcos${on ? ' on' : ''} st-${st}" data-cos="${c.id}"><em style="${bg}">${st === 'level' ? '🔒' : c.emoji}</em><b>${c.name}</b><span>${tag}</span></button>`;
    }).join('');
    const hint = kind === 'emote' ? 'Your emote plays on the results screen. In a match press 😎 (G key / Ⓨ on a pad) to show it off!' : 'Your outfit shows up on the results screen and when you emote.';
    let seg = '', closetCard = '';
    if (kind === 'outfit'){
      const cl = bl.save.look === 'closet', items = blClosetItems(), ok = blClosetOk();
      seg = `<div class="blseg"><button type="button" class="blsegb${cl ? ' on' : ''}" data-look="closet"${ok ? '' : ' disabled'}>👗 My Closet outfit</button><button type="button" class="blsegb${cl ? '' : ' on'}" data-look="blockshot">🧍 Blockshot outfits</button></div>`;
      if (cl) closetCard = `<div class="blclosetcard"><canvas id="blClosetCv" width="104" height="124" aria-label="Your Closet outfit"></canvas><div><b>👗 You are wearing your Closet outfit</b><span>${items.length ? items.map(mpEsc).join(' · ') : 'Nothing from the Closet yet, so it is just you. Open 👗 Closet on the home screen to dress up!'}</span><span class="blmini">Your friends see it too. Pick a Blockshot outfit below to switch back.</span></div></div>`;
    }
    $('#blLoadBody').innerHTML = `<div class="blcoins">🪙 ${coins} coins · ⭐ Level ${blLevel()}</div>${tabs}${seg}${closetCard}<div class="blnote">${hint}</div><div class="blcoss">${cards}</div><div class="blmsg" id="blLoadMsg"></div>`;
    blBindTabs();
    $('#blLoadBody').querySelectorAll('.blsegb').forEach(b => b.onclick = () => { if (b.disabled) return; bl.save.look = b.dataset.look === 'closet' ? 'closet' : 'blockshot'; blSaveState(); beep([600], .04, 'triangle', .03); blSendLook(); blRenderLoad(); });
    { const cv = $('#blClosetCv'); if (cv && typeof drawAvatar === 'function'){ try { drawAvatar(cv.getContext('2d'), blMyAv(), {noShadow: true}); } catch (e){} } }
    $('#blLoadBody').querySelectorAll('.blcos').forEach(b => b.onclick = () => blCosClick(kind, b.dataset.cos));
  }
  function blCosClick(kind, id){
    const st = BLR.blCosState(bl.save, kind, id), msg = t => { const m = $('#blLoadMsg'); if (m) m.textContent = t; };
    const c = st.item;
    if (st.state === 'owned'){ const wasLook = bl.save.look; bl.save = BLR.blWearCos(bl.save, kind, id).state; if (kind === 'outfit') bl.save.look = 'blockshot'; blSaveState(); if (kind === 'outfit') blSendLook(); blRenderLoad(); msg(kind === 'emote' ? `${c.emoji} ${c.name} is your emote!` : `${c.emoji} Looking great!`); return; }
    if (st.state === 'buy'){
      const r = BLR.blBuyCos(bl.save, coins, kind, id);
      if (!r.ok){ blRenderLoad(); msg(r.why === 'coins' ? `You need ${r.need} more coins. Win rounds to earn more!` : 'Not available yet.'); return; }
      setCoins(r.coins); bl.save = r.state; if (kind === 'outfit') bl.save.look = 'blockshot'; blSaveState(); if (kind === 'outfit') blSendLook(); SND.coin && SND.coin();
      blRenderLoad(); msg(`Unlocked ${c.emoji} ${c.name}! 🎉`); return;
    }
    msg(`Reach level ${st.level} to unlock ${c.name}.`);
  }
  function blRenderGuns(tabs){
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
    $('#blLoadBody').innerHTML = `<div class="blcoins">🪙 ${coins} coins · ⭐ Level ${L}</div>${tabs}<div class="blguns">${list}</div>` +
      `<div class="blsel"><div class="blselhead"><em style="background:${sel.color}">${sel.emoji}</em><div><b>${sel.name}</b><span>${ok ? sel.blurb : 'Unlocks at level ' + sel.unlock}</span></div></div>${blStats(sel)}` +
      (ok ? `<button type="button" class="blequip${bl.cur === sel.id ? ' on' : ''}" id="blEquipGun">${bl.cur === sel.id ? '✅ Holding this one' : '🎯 Use this gun'}</button>` : '') +
      `<div class="blskins">${skins}</div><div class="blmsg" id="blLoadMsg"></div></div>`;
    const body = $('#blLoadBody');
    blBindTabs();
    body.querySelectorAll('.blgun').forEach(b => b.onclick = () => { bl.loadSel = b.dataset.gun; blRenderLoad(); });
    const eq = $('#blEquipGun'); if (eq) eq.onclick = () => { if (bl.phase === 'play' && bl.mode === 'gungame'){ bl.save.cur = sel.id; blSaveState(); } else if (bl.phase === 'play') blSelect(sel.id); else { bl.cur = sel.id; bl.save.cur = sel.id; blSaveState(); } blRenderLoad(); };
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

  /* ----- follow-cam: when you are tagged out, watch someone who is still in (third-person, smooth) ----- */
  function blSpecOn(){ return !!(bl && bl.phase === 'play' && bl.me && bl.me.out > 0 && bl.spec && bl.spec.uid); }
  function blSpecAlive(uid){
    if (!bl || uid === blMyUid()) return false;
    if (bl.mode === 'lms' && bl.lives[uid] === 0) return false;
    const B = bl.bots.find(b => b.uid === uid);
    if (B) return B.out <= 0;
    if (mp.on){ const E = mp.ents.get(uid); return !!(E && E.m === 'blaster' && performance.now() - E.seen < 5000 && !(bl.remoteOut[uid] > 0)); }
    return false;
  }
  function blSpecList(){
    const seen = new Set(), out = [];
    bl.bots.forEach(B => seen.add(B.uid));
    blParticipants().forEach(u => seen.add(u));
    seen.forEach(u => { if (blSpecAlive(u)) out.push(u); });
    return out;
  }
  function blSpecTarget(uid){
    const B = bl.bots.find(b => b.uid === uid);
    if (B) return {x: B.x, y: B.y, z: B.z, face: B.face};
    const E = mp.on ? mp.ents.get(uid) : null;
    if (E) return {x: E.x, y: E.y, z: E.z, face: E.face};
    return null;
  }
  function blSpecStart(){
    if (!bl || bl.phase !== 'play') return;
    const list = blSpecList();
    if (!list.length){ bl.spec = null; blSpecHud(); return; }
    // start with whoever is closest, so the camera does not fly across the map
    let best = list[0], bd = Infinity;
    list.forEach(u => { const T = blSpecTarget(u); if (!T) return; const d = Math.hypot(T.x - P.x, T.z - P.z); if (d < bd){ bd = d; best = u; } });
    bl.spec = {uid: best, yaw: null, pos: null, clock: 0};
    blSpecHud();
  }
  function blSpecStop(){ if (bl) bl.spec = null; blSpecHud(); }
  function blSpecCycle(dir){
    if (!bl || bl.phase !== 'play' || !bl.me || !(bl.me.out > 0)) return false;
    const list = blSpecList();
    if (!list.length){ bl.spec = null; blSpecHud(); return true; }
    const i = bl.spec ? list.indexOf(bl.spec.uid) : -1;
    const next = i < 0 ? (dir > 0 ? 0 : list.length - 1) : (i + dir + list.length) % list.length;
    if (!bl.spec) bl.spec = {uid: null, yaw: null, pos: null, clock: 0};
    bl.spec.uid = list[next]; bl.spec.yaw = null;   // swing smoothly round behind the new player
    beep([dir > 0 ? 900 : 700], .04, 'triangle', .03);
    blSpecHud();
    return true;
  }
  function blSpecTick(){   // keep following someone who is still in
    if (!bl || bl.phase !== 'play' || !bl.me){ return; }
    if (!(bl.me.out > 0)){ if (bl.spec) blSpecStop(); return; }
    if (!bl.spec){ blSpecStart(); return; }
    if (!blSpecAlive(bl.spec.uid)){
      const list = blSpecList();
      if (!list.length){ bl.spec = null; }
      else { bl.spec.uid = list[0]; bl.spec.yaw = null; }
      blSpecHud();
    } else blSpecHud(true);
  }
  function blSpecHud(soft){
    const on = blSpecOn();
    const o = $('#blOut'); if (o) o.classList.toggle('blspec', on);
    const row = $('#blSpec'); if (row) row.classList.toggle('show', on);
    [$('#blSpecPrev'), $('#blSpecNext')].forEach(b => { if (b) b.classList.toggle('show', on); });
    $('#obby').classList.toggle('blspeccing', on);
    if (!on) return;
    const n = $('#blSpecN'); if (n){ const t = '👀 Watching ' + blName(bl.spec.uid); if (n.textContent !== t) n.textContent = t; }
    if (!soft){ const c = blSpecList().length; [$('#blSpecPrev'), $('#blSpecNext')].forEach(b => { if (b) b.disabled = c < 2; }); }
  }
  function blSpecCam(){
    const S = bl.spec, T = S && blSpecTarget(S.uid);
    if (!T) return;
    const now = performance.now(), dt = Math.min(.1, Math.max(0, (now - (S.clock || now)) / 1000)); S.clock = now;
    const tx = T.x, ty = T.y + 3.1, tz = T.z;   // aim a bit high so the player sits in the lower-middle, clear of the top bars
    const face = isFinite(T.face) ? T.face : (S.yaw == null ? cam.yaw + Math.PI : S.yaw + Math.PI);
    const want = face + Math.PI;   // behind the player
    if (S.yaw == null) S.yaw = want;
    let d = want - S.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    // only drift back behind when they turn a lot, so little turns don't swing the camera
    if (Math.abs(d) > .35 || S.settling){ S.settling = Math.abs(d) > .08; S.yaw += d * (1 - Math.exp(-dt * 2.2)); }
    const pitch = .2, cp = Math.cos(pitch), sp = Math.sin(pitch);
    let dist = camera.aspect < .8 ? 8.5 : 6.8;
    const sx = Math.sin(S.yaw), cz = Math.cos(S.yaw);
    for (let s = 1.4; s <= dist; s += .3){
      let hit = false; try { hit = !!camSolidAt(tx + sx * cp * s, ty + sp * s, tz + cz * cp * s, .3); } catch (e){}
      if (hit){ dist = Math.max(1.4, s - .3); break; }
    }
    const wx = tx + sx * cp * dist, wy = ty + sp * dist, wz = tz + cz * cp * dist;
    if (!S.pos) S.pos = {x: wx, y: wy, z: wz};
    const k = 1 - Math.exp(-dt * 5);
    S.pos.x += (wx - S.pos.x) * k; S.pos.y += (wy - S.pos.y) * k; S.pos.z += (wz - S.pos.z) * k;
    camera.position.set(S.pos.x, S.pos.y, S.pos.z); camera.lookAt(tx, ty, tz);
    if (bl.baseFov != null && Math.abs(camera.fov - bl.baseFov) > .2){ camera.fov = bl.baseFov; camera.updateProjectionMatrix(); }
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
      if (!M.elim) $('#blOutN').textContent = `Back in ${Math.max(1, Math.ceil(M.out))}…`;
      if (M.out <= 0){ M.out = 0; M.shield = BLR.BL_SHIELD || 1.6; blPlaceMe(M.spawn); $('#blOut').classList.remove('show'); blSpecStop(); }
    } else {
      M.shield = Math.max(0, M.shield - dt);
      if (bl.t - M.lastHurt > (BLR.BL_REGEN_WAIT || 4)) M.hp = Math.min(BLR.BL_HP || 100, M.hp + (BLR.BL_REGEN || 25) * dt);
      const S = bl.map.S - .5; P.x = Math.max(-S, Math.min(S, P.x)); P.z = Math.max(-S, Math.min(S, P.z));
    }
    if (bl.emo){ bl.emo.t += dt; P.vx = P.vz = 0; if (bl.emo.t >= bl.emo.dur || M.out > 0) bl.emo = null; }
    if (bl.mode === 'koth' && bl.ready <= 0){
      bl.hillT += dt;
      if (bl.hillT >= 1){
        bl.hillT -= 1;
        if (!mpGuest()){
          const bodies = blHillBodies(), h = bl.map.hill || [0, 0], R = BLR.BL_HILL_R || 4.5;
          bl.hillN = bodies.filter(b => Math.hypot(b.x - h[0], b.z - h[1]) <= R).length;
          const who = BLR.blHillScorer(bodies, h, R, false); bl.hillWho = who;
          if (who){ bl.hill[who] = (bl.hill[who] || 0) + 1; if (who === blMyUid()) beep([880], .04, 'triangle', .03); }
        }
      }
      const HM = bl.hillMesh; if (HM){ const c = bl.hillWho === blMyUid() ? '#4fd17a' : bl.hillWho ? '#ffb43a' : bl.hillN > 1 ? '#ff5d73' : '#ffffff'; HM.userData.ring.material.color.set(c); HM.userData.ring.rotation.z += dt * .6; }
    }
    bl.bubbles = bl.bubbles.filter(b => { b.t -= dt; const p = blPosOf(b.uid); if (b.t <= 0 || !p){ scene.remove(b.sp); return false; } b.sp.position.set(p.x, p.y + 4.6 + (2.4 - b.t) * .2, p.z); return true; });
    blRemoteMarks();
    if (mp.on){ bl.lookT = (bl.lookT || 0) - dt; if (bl.lookT <= 0){ bl.lookT = 5; blSendLook(); } }
    blWeaponTick(dt);
    bl.bots.forEach(B => blBotStep(B, dt));
    blAnimBots(dt);
    bl.shots = bl.shots.filter(s => { const keep = blShotStep(s, dt); if (!keep){ scene.remove(s.m); s.m.material.dispose(); } return keep; });
    blFxStep(dt);
    Object.keys(bl.remoteOut).forEach(u => { bl.remoteOut[u] -= dt; if (bl.remoteOut[u] <= 0) delete bl.remoteOut[u]; });
    bl.feed.forEach(f => f.t -= dt);
    if (bl.feed.length && bl.feed[bl.feed.length - 1].t <= 0){ bl.feed.pop(); $('#blFeed').innerHTML = bl.feed.map(f => `<div>${mpEsc(f.text)}</div>`).join(''); }
    bl.hitMarkT = Math.max(0, bl.hitMarkT - dt);
    blSpecTick();
    bl.recoil = Math.max(0, bl.recoil - dt * .6);
    bl.swapT = Math.max(0, (bl.swapT || 0) - dt);
    if (mp.on && mp.host){ bl.netT -= dt; if (bl.netT <= 0){ bl.netT = 1; blEnsureTeams(); blNet(Object.assign({k: 'sc', left: Math.round(bl.left), map: bl.builtMap}, blNetState())); } }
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
    const Md = BLR.blMode(bl.mode);
    const leadOf = o => { let l = null, n = -1; Object.keys(o).forEach(u => { if (o[u] > n){ n = o[u]; l = u; } }); return [l, n]; };
    const leadTxt = (o, unit) => { const [l, n] = leadOf(o); return l && n > 0 ? (l === me ? '👑 You lead!' : `👑 ${blName(l)} ${unit(n)}`) : ''; };
    let sc = `🎯 ${mine} / ${Md.target}`, ld = leadTxt(bl.tags, n => n);
    if (bl.mode === 'team'){ const t = blTeamOf(me), T = BLR.BL_TEAMS[t]; sc = `🔴 ${bl.ts.red || 0} : ${bl.ts.blue || 0} 🔵 (to ${Md.target})`; ld = T ? `You're ${T.emoji} ${T.name}` : ''; }
    else if (bl.mode === 'gungame'){ const n = BLR.BL_GG_LADDER.length; sc = `🔫 Gun ${Math.min(n, (bl.gg[me] || 0) + 1)} / ${n}`; ld = leadTxt(bl.gg, v => 'gun ' + Math.min(n, v + 1)); }
    else if (bl.mode === 'koth'){ sc = `👑 ${bl.hill[me] || 0} / ${Md.target}`; ld = bl.hillWho === me ? '⛰️ You hold the hill!' : bl.hillWho ? `⛰️ ${blName(bl.hillWho)} holds the hill` : leadTxt(bl.hill, v => v); }
    else if (bl.mode === 'lms'){ const lv = bl.lives[me] != null ? bl.lives[me] : 3, alive = blParticipants().filter(u => (bl.lives[u] != null ? bl.lives[u] : 3) > 0).length; sc = `❤️ ${'❤'.repeat(lv) || '0'} lives`; ld = `🧍 ${alive} still in`; }
    $('#blScore').textContent = sc;
    $('#blLead').textContent = ld;
    const tb = $('#blTop'); if (tb){ const t = blTeamOf(me); tb.style.borderBottom = t ? `4px solid ${blTeamCol(t)}` : ''; }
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
    const showing = bl.phase === 'end' || (bl.phase === 'play' && !!bl.emo);
    $('#obby').classList.toggle('blemo', showing);
    if (showing){ bl.gun.visible = false; blShowcase(); return; }
    if (blSpecOn() && !menuOpen && !paused){ bl.gun.visible = false; bl.showClock = 0; if (bl.me3d) bl.me3d.g.visible = false; blSpecCam(); return; }
    bl.showClock = 0; if (bl.me3d) bl.me3d.g.visible = false;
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
    if (bl.me && bl.me.out > 0 && /^(KeyQ|KeyE|ArrowLeft|ArrowRight)$/.test(e.code)){ if (down && !e.repeat) blSpecCycle(e.code === 'KeyQ' || e.code === 'ArrowLeft' ? -1 : 1); return true; }   // follow-cam: watch the previous / next player
    if (e.code === 'KeyF'){ bl.held = down; return true; }
    if (e.code === 'KeyZ'){ bl.zoomed = down; return true; }
    if (!down) return /^(Digit\d|KeyR|KeyQ|KeyE|KeyG)$/.test(e.code);
    if (e.code === 'KeyG'){ blEmote(); return true; }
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
    if (jp[3]) blEmote();
    if (bl.me && bl.me.out > 0){   // follow-cam: LB/RB or D-pad left/right
      if (jp[4] || jp[14]) blSpecCycle(-1);
      if (jp[5] || jp[15]) blSpecCycle(1);
      return true;
    }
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
    hold('#blEmo', () => bl && bl.phase === 'play' && blEmote());
    hold('#blSpecPrev', () => blSpecCycle(-1));
    hold('#blSpecNext', () => blSpecCycle(1));
    { const sk = $('#blSkip'); if (sk) sk.onclick = () => { if (bl && bl.phase === 'play' && (!mp.on || mp.host)) blEndMatch(); }; }
    $('#blStart').onclick = () => blStartPressed();
    $('#blPickLoad').onclick = () => blLoadOpen();
    $('#blPickHome').onclick = () => { try { stop(); } catch (e){} };
    $('#blLoadClose').onclick = () => { blPanel('blLoad', false); if (bl && bl.phase === 'pick') blRenderPick(); };
    $('#blAgain').onclick = () => { if (mpGuest()){ blPickOpen(); return; } blBegin(bl.save.map || bl.builtMap); if (mp.on) blNet({k: 'go', map: bl.builtMap, mode: bl.mode, teams: bl.teams}); };
    $('#blEndMaps').onclick = () => blPickOpen();
    $('#blEndLoad').onclick = () => blLoadOpen();
    $('#blEndRank').onclick = () => blRankOpen();
    $('#blRankClose').onclick = () => { blPanel('blRank', false); if (bl && bl.phase === 'pick') blRenderPick(); };
    $('#blEndHome').onclick = () => { try { stop(); } catch (e){} };
    $('#blUnOk').onclick = () => { blPanel('blUnlock', false); if (bl && bl.pendingUnlocks.length) blShowUnlock(); };
    $('#blUnEquip').onclick = () => { if (bl && bl.unlockEquip){ bl.cur = bl.unlockEquip; bl.save.cur = bl.cur; blSaveState(); blUpdateGun(); } blPanel('blUnlock', false); if (bl && bl.pendingUnlocks.length) blShowUnlock(); };
  }

  /* ----- multiplayer: free-for-all with real players only ----- */
  function blNet(msg){ if (!mp.on) return; msg.t = 'bla'; msg.from = mp.me; try { mpSend(msg); } catch (e){} }
  const blNum = (v, lo, hi, d = 0) => { v = +v; return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
  function blCleanTags(o){ const t = {}; if (o && typeof o === 'object') Object.keys(o).slice(0, 16).forEach(k => { if (typeof k === 'string' && k.length <= 12) t[k] = Math.round(blNum(o[k], 0, 99)); }); return t; }
  function blCleanTeams(o){ const t = {}; if (o && typeof o === 'object') Object.keys(o).slice(0, 16).forEach(k => { if (k.length <= 12 && (o[k] === 'red' || o[k] === 'blue')) t[k] = o[k]; }); return t; }
  function blNetState(){ return {tags: bl.tags, mode: bl.mode, teams: bl.teams, ts: bl.ts, gg: bl.gg, hill: bl.hill, hw: bl.hillWho || '', lives: bl.lives, outAt: bl.outAt}; }
  function blApplyNetState(d){
    bl.tags = blCleanTags(d.tags);
    if (d.teams) bl.teams = blCleanTeams(d.teams);
    if (d.ts) bl.ts = Object.assign({red: 0, blue: 0}, blCleanTags(d.ts));
    if (d.gg){ const g = blCleanTags(d.gg); const me = blMyUid(); if (bl.mode === 'gungame' && g[me] != null && g[me] !== (bl.gg[me] || 0) && g[me] < BLR.BL_GG_LADDER.length) blSelect(BLR.blGgGun(g[me]), true); bl.gg = g; }
    if (d.hill) bl.hill = blCleanTags(d.hill);
    if (typeof d.hw === 'string') bl.hillWho = d.hw.slice(0, 12);
    if (d.lives) bl.lives = blCleanTags(d.lives);
    if (d.outAt) bl.outAt = blCleanTags(d.outAt);
  }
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
    const netMode = typeof d.mode === 'string' ? BLR.blMode(d.mode).id : 'ffa';
    if (d.k === 'go'){ const map = blMapOf(d.map).id; bl.save.map = map; bl.save.mode = netMode; blBegin(map, {mode: netMode, teams: d.teams}); return; }
    if (d.k === 'sc'){
      if (bl.phase === 'pick' && !$('#blLoad').classList.contains('show')){ const map = blMapOf(d.map).id; blBegin(map, {mode: netMode, teams: d.teams}); }
      if (bl.phase === 'play'){ blApplyNetState(d); bl.left = blNum(d.left, 0, 600, bl.left); }
      return;
    }
    if (d.k === 'end'){ if (bl.phase === 'play') blEndMatch(d); return; }
    if (d.k === 'look'){ blApplyLook(from, d); return; }
    if (d.k === 'emo'){ const E = BLR.blCos('emote', typeof d.e === 'string' ? d.e : ''); if (E && bl.phase === 'play') blBubble(from, E.emoji); return; }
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
    $('#obby').classList.remove('blmode', 'blplay', 'blgg', 'blemo');
    blSpecStop();
    { const sk = $('#blSkip'); if (sk) sk.classList.remove('show'); }
    ['blPick', 'blLoad', 'blEnd', 'blUnlock', 'blRank'].forEach(id => blPanel(id, false));
    document.body.classList.remove('blresults');
    const box = $('#blBox'); if (box) box.style.display = 'none';
    const o = $('#blOut'); if (o) o.classList.remove('show');
    if (bl){
      bl.shots.forEach(s => { scene.remove(s.m); s.m.material.dispose(); });
      bl.fx.forEach(f => { scene.remove(f.m); f.m.material.dispose(); });
      bl.decals.forEach(d => { scene.remove(d.m); });
      bl.bots.forEach(B => { scene.remove(B.model.g); scene.remove(B.tagL); });
      if (bl.gun) scene.remove(bl.gun);
      if (bl.me3d) scene.remove(bl.me3d.g);
      blRestoreLooks();
      if (bl.hillMesh) scene.remove(bl.hillMesh);
      bl.bubbles.forEach(b => scene.remove(b.sp)); Object.keys(bl.rmarks).forEach(u => scene.remove(bl.rmarks[u].sp));
      if (bl.baseFov != null){ camera.fov = bl.baseFov; camera.updateProjectionMatrix(); }
      $('#obby').classList.remove('blscope');
      bl.held = false; bl.phase = 'off';
    }
    bl = null;
  }
  try {
    window.blDebug = {
      state: () => bl && {phase: bl.phase, map: bl.builtMap, diff: bl.diff, bots: bl.bots.length, tags: Object.assign({}, bl.tags), cur: bl.cur, left: bl.left, ready: bl.ready, me: bl.me && Object.assign({}, bl.me), xp: bl.save.xp, level: BLR.blLevelInfo(bl.save.xp).level, shots: bl.shots.length, choosing, over, look: bl.save.look, rp: bl.save.rp, trophies: (bl.save.tl || []).length, mode: bl.mode, teams: Object.assign({}, bl.teams), ts: Object.assign({}, bl.ts), gg: Object.assign({}, bl.gg), hill: Object.assign({}, bl.hill), hillWho: bl.hillWho, lives: Object.assign({}, bl.lives), emo: bl.emo && bl.emo.id, outfit: bl.save.outfit, emote: bl.save.emote, showcase: !!(bl.me3d && bl.me3d.g.visible), ammo: bl.w[bl.cur] && bl.w[bl.cur].ammo, gunVisible: !!(bl.gun && bl.gun.visible), solids: bl.mapSolids.length},
      pickMap: id => { bl.save.map = id; blRenderPick(); },
      start: (map, diff, md) => { if (map) bl.save.map = map; if (diff) bl.save.diff = diff; if (md) bl.save.mode = md; blStartPressed(); },
      pickMode: id => { bl.save.mode = id; blRenderPick(); },
      emote: () => blEmote(),
      tagBot: (i, by) => { const B = bl.bots[i]; if (B && B.out <= 0) blTagged(B.uid, by || blMyUid()); },
      tagMe: by => blTagged(blMyUid(), by || 'bot0'),
      spec: () => bl && {on: blSpecOn(), uid: bl.spec && bl.spec.uid, list: bl ? blSpecList() : [], name: ($('#blSpecN') || {}).textContent || '', row: !!($('#blSpec') && $('#blSpec').classList.contains('show')), cam: {x: +camera.position.x.toFixed(2), y: +camera.position.y.toFixed(2), z: +camera.position.z.toFixed(2)}},
      specCycle: d => blSpecCycle(d),
      fakeRemoteAt: (uid, x, z, face, off) => { mp.on = !off; let E = mp.ents.get(uid); if (!E){ E = {uid, x, y: 0, z, tx: x, ty: 0, tz: z, face: face || 0, tf: face || 0, v: 0, s: 0, e: '', et: 0, walk: 0}; mp.ents.set(uid, E); } Object.assign(E, {m: 'blaster', seen: performance.now(), x, z, tx: x, tz: z, face: face || 0, tf: face || 0}); mp.players.set(uid, mp.players.get(uid) || {name: 'Nora', av: Object.assign({}, DEF)}); return true; },
      wear: (kind, id) => { const r = BLR.blWearCos(bl.save, kind, id); if (r.ok){ bl.save = r.state; blSaveState(); } return r.ok; },
      loadTab: t => { bl.loadTab = t; blLoadOpen(); },
      hill: () => bl.map.hill,
      botTeams: () => bl.bots.map(B => B.team),
      setTeamScore: (t, n) => { bl.ts[t] = n; },
      setGun: n => { const me = blMyUid(); bl.gg[me] = n; blSelect(BLR.blGgGun(n), true); },
      botHp: i => bl.bots[i] && bl.bots[i].hp,
      flash: () => { bl.flashT = 5; },
      resetDay: () => { bl.save.coinsDay = 0; blSaveState(); },
      setLook: v => { bl.save.look = v; blSaveState(); blSendLook(); },
      look: () => bl.save.look,
      lookMsg: () => blLookMsg(),
      applyLook: (uid, d) => blApplyLook(uid, d),
      openRank: () => blRankOpen(),
      setRp: n => { bl.save.rp = n; bl.save.peak = Math.max(bl.save.peak || 0, n); blSaveState(); },
      myAv: () => blMyAv(),
      closetParts: () => { let n = 0; try { if (bl.me3d) bl.me3d.g.traverse(o => { if (o.userData && o.userData.closet) n++; }); } catch (e){} return n; },
      fakeRemote: (uid, d) => { const had = mp.players.get(uid); if (!had) mp.players.set(uid, {name: 'Zed', av: Object.assign({}, DEF)}); blApplyLook(uid, d); const o = mp.players.get(uid); return {closet: o.av.closet || null, hair: o.av.closethair || null, hairStyle: o.av.hair || null, hat: o.av.hat, shirt: o.av.shirt, key: o.blLook}; },
      restoreRemotes: () => { blRestoreLooks(); const o = mp.players.get('gZ'); return o ? {closet: o.av.closet || null, shirt: o.av.shirt} : null; },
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
