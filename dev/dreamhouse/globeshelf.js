  /* ===== GB-4x: Snow Globe Shelf in Dream House Builders =====
     A free furniture piece ('globeshelf', 2 shelves x 3 slots). Each slot can hold one of the snow globes
     saved in the Snow Globe Maker (snowGlobeMakerV1, read only) or a sample globe. The slot list lives in the
     shelf's own piece record at index 6 ({v:1, slots:[...]}) so it saves with the house and rides along in the
     multiplayer house snapshot that friends get when they visit. Old saves have no such piece and are unchanged. */
  const DH_GS_ID = 'globeshelf', DH_GS_SLOTS = 6, DH_GS_KEY = 'snowGlobeMakerV1';
  const DH_GS_BASES = {wood: '#a0673a', gold: '#e0b13a', candy: '#ff6f91', sparkly: '#b79cff'};
  const DH_GS_BACKS = {night: ['#1d2a5a', '#3b4f8f'], sunset: ['#ff9ec4', '#ffd2a1'], aurora: ['#1f6f6a', '#7ef0c8'], village: ['#3a4a7a', '#8fa3d9']};
  const DH_GS_SNOW = {white: '#ffffff', ice: '#bfe6ff', pink: '#ffb8d9', gold: '#ffe27a', rainbow: '#ff8fe0'};
  const DH_GS_ITEM_EMOJI = {cabin: '🏠', pine: '🌲', snowman: '⛄', ginger: '🍪', cat: '🐱', puppy: '🐶', penguin: '🐧', frostbuck: '🦌', lantern: '🏮', present: '🎁', star: '⭐', sled: '🛷', cocoa: '☕'};
  const DH_GS_SAMPLES = [
    {sid: 'sample-cabin', name: 'Cozy Cabin', base: 'wood', backdrop: 'night', snow: {type: 'classic', color: 'white'}, items: [{kind: 'cabin', x: 400, y: 470, s: 1.2}, {kind: 'pine', x: 250, y: 490, s: 1}, {kind: 'pine', x: 560, y: 500, s: .8}]},
    {sid: 'sample-snowman', name: 'Snowman & Penguin', base: 'candy', backdrop: 'sunset', snow: {type: 'hearts', color: 'pink'}, items: [{kind: 'snowman', x: 340, y: 470, s: 1.2}, {kind: 'penguin', x: 500, y: 500, s: .9}]},
    {sid: 'sample-gifts', name: 'Present Pile', base: 'gold', backdrop: 'aurora', snow: {type: 'stars', color: 'gold'}, items: [{kind: 'present', x: 330, y: 500, s: 1}, {kind: 'present', x: 470, y: 510, s: .8}, {kind: 'star', x: 400, y: 300, s: 1}]}
  ];
  const dhGsNum = (v, lo, hi, d) => { v = +v; return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
  const dhGsStr = (v, n) => typeof v === 'string' ? v.replace(/[<>]/g, '').slice(0, n) : '';
  /* a compact, checked copy of one globe (from the maker or the network) */
  function dhGsCleanGlobe(g){
    if (!g || typeof g !== 'object') return null;
    const base = own(DH_GS_BASES, g.base) ? g.base : 'wood';
    const backdrop = own(DH_GS_BACKS, g.backdrop) ? g.backdrop : 'night';
    const sn = g.snow && typeof g.snow === 'object' ? g.snow : {};
    const items = (Array.isArray(g.items) ? g.items : []).slice(0, 14).filter(i => i && typeof i === 'object' && typeof i.kind === 'string' && own(DH_GS_ITEM_EMOJI, i.kind))
      .map(i => ({kind: i.kind, x: Math.round(dhGsNum(i.x, 0, 800, 400)), y: Math.round(dhGsNum(i.y, 0, 800, 470)), s: +dhGsNum(i.s, .5, 2.2, 1).toFixed(2), flip: !!i.flip}));
    const out = {name: dhGsStr(g.name, 24) || 'Snow Globe', base, backdrop, snow: {type: dhGsStr(sn.type, 12) || 'classic', color: own(DH_GS_SNOW, sn.color) ? sn.color : 'white'}, items};
    if (typeof g.sid === 'string') out.sid = dhGsStr(g.sid, 40);
    else if (typeof g.id === 'string' || typeof g.id === 'number') out.sid = dhGsStr(String(g.id), 40);
    return out;
  }
  function dhGsCleanSlots(data){
    const src = data && typeof data === 'object' && Array.isArray(data.slots) ? data.slots : [];
    const slots = [];
    for (let i = 0; i < DH_GS_SLOTS; i++) slots.push(dhGsCleanGlobe(src[i]));
    return {v: 1, slots};
  }
  function dhGsSavedGlobes(){
    try {
      const raw = load(DH_GS_KEY, null);
      if (!raw || raw.v !== 1 || !Array.isArray(raw.globes)) return [];
      return raw.globes.map(dhGsCleanGlobe).filter(Boolean).slice(0, 40);
    } catch (e){ return []; }
  }
  function dhGsLibrary(){
    return dhGsSavedGlobes().map(g => Object.assign({sample: false}, g)).concat(DH_GS_SAMPLES.map(g => Object.assign({sample: true}, dhGsCleanGlobe(g))));
  }
  /* shelf records on a plot */
  function dhGsRecs(plot){ return ((dh && dh.pieces && dh.pieces[plot]) || []).filter(a => a && a[0] === DH_GS_ID); }
  function dhGsMesh(plot, rec){
    const list = (dh && dh.pieces && dh.pieces[plot]) || [], i = list.indexOf(rec);
    return i >= 0 ? (dh.meshes[plot] || [])[i] : null;
  }
  function dhGsNear(){
    if (!dh || typeof P === 'undefined' || !P) return null;
    let best = null, bd = 3.0;
    for (let plot = 0; plot < DH_PLOTS; plot++){
      dhGsRecs(plot).forEach(rec => {
        const w = dhWorldRec(plot, rec); if (!w) return;
        const d = Math.hypot((P.x || 0) - w.x, (P.z || 0) - w.z);
        if (d < bd){ bd = d; best = {plot, rec}; }
      });
    }
    return best;
  }
  function dhGsCanEdit(plot){ return !!dh && !dhIsVisitor() && plot === dh.mine; }

  /* ---------- 3D globes ---------- */
  function dhGsTex(draw, w, h){
    try {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d'); if (!ctx) return null;
      draw(ctx, w, h);
      const t = new THREE.CanvasTexture(c); return t;
    } catch (e){ return null; }
  }
  function dhGsBackdropTex(id){
    dh._gsTex = dh._gsTex || {};
    if (dh._gsTex[id]) return dh._gsTex[id];
    const cols = DH_GS_BACKS[id] || DH_GS_BACKS.night;
    const t = dhGsTex((ctx, w, h) => {
      const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
      if (id === 'night' || id === 'village'){ ctx.fillStyle = '#fff'; for (let i = 0; i < 26; i++){ const x = (i * 53) % w, y = (i * 31) % (h * .6); ctx.fillRect(x, y, 2, 2); } }
      if (id === 'aurora'){ ctx.strokeStyle = 'rgba(190,255,220,.7)'; ctx.lineWidth = 8; for (let k = 0; k < 3; k++){ ctx.beginPath(); for (let x = 0; x <= w; x += 8) ctx.lineTo(x, h * .25 + k * 14 + Math.sin(x / 22 + k) * 10); ctx.stroke(); } }
      if (id === 'village'){ ctx.fillStyle = '#26304f'; for (let i = 0; i < 5; i++){ const x = 8 + i * 26, hh = 18 + (i % 3) * 8; ctx.fillRect(x, h * .78 - hh, 20, hh); ctx.fillStyle = '#ffe27a'; ctx.fillRect(x + 7, h * .78 - hh + 6, 6, 6); ctx.fillStyle = '#26304f'; } }
      ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.ellipse(w / 2, h * .92, w * .62, h * .2, 0, 0, Math.PI * 2); ctx.fill();
    }, 128, 128);
    dh._gsTex[id] = t; return t;
  }
  function dhGsEmojiTex(kind){
    dh._gsTex = dh._gsTex || {};
    const k = 'e:' + kind; if (dh._gsTex[k]) return dh._gsTex[k];
    const t = dhGsTex((ctx, w, h) => { ctx.font = Math.floor(h * .78) + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(DH_GS_ITEM_EMOJI[kind] || '❄️', w / 2, h / 2 + 2); }, 64, 64);
    dh._gsTex[k] = t; return t;
  }
  function dhGsSnowTex(type){
    dh._gsTex = dh._gsTex || {};
    const k = 's:' + type; if (dh._gsTex[k]) return dh._gsTex[k];
    const t = dhGsTex((ctx, w, h) => {
      ctx.fillStyle = '#fff'; ctx.translate(w / 2, h / 2);
      if (type === 'hearts'){ ctx.beginPath(); ctx.moveTo(0, 22); ctx.bezierCurveTo(-30, 0, -16, -24, 0, -8); ctx.bezierCurveTo(16, -24, 30, 0, 0, 22); ctx.fill(); }
      else if (type === 'stars'){ ctx.beginPath(); for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 26; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); }
      else if (type === 'confetti'){ ctx.fillRect(-20, -9, 40, 18); }
      else if (type === 'glitter'){ ctx.beginPath(); for (let i = 0; i < 8; i++){ const a = i * Math.PI / 4, r = i % 2 ? 8 : 28; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); }
    }, 64, 64);
    dh._gsTex[k] = t; return t;
  }
  const DH_GS_R = .2;   // glass radius
  function dhGsMakeGlobe(globe){
    const g = new THREE.Group();
    const baseCol = DH_GS_BASES[globe.base] || DH_GS_BASES.wood;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.15, .18, .09, 16), dhMat(baseCol)); base.position.y = .045; g.add(base);
    if (globe.base === 'candy'){ const stripe = new THREE.Mesh(new THREE.CylinderGeometry(.166, .172, .03, 16), dhMat('#ffffff')); stripe.position.y = .045; g.add(stripe); }
    const R = DH_GS_R, cy = .09 + R * .92;
    // backdrop disc inside, facing the front (+z)
    const back = new THREE.Mesh(new THREE.CircleGeometry(R * .86, 24), new THREE.MeshBasicMaterial({map: dhGsBackdropTex(globe.backdrop), color: '#ffffff'}));
    back.position.set(0, cy, -R * .45); g.add(back);
    // snowy floor
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(R * .8, R * .8, .02, 20), dhMat('#f4f8ff')); floor.position.y = cy - R * .62; g.add(floor);
    // little figures (emoji sprites), placed from the maker's 800x800 canvas coords
    (globe.items || []).forEach(it => {
      const nx = (it.x - 400) / 290, ny = (470 - it.y) / 290;
      const s = .13 * (it.s || 1);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({map: dhGsEmojiTex(it.kind), transparent: true, depthWrite: false}));
      sp.scale.set(it.flip ? -s : s, s, 1);
      const lim = R * .7, d = Math.hypot(nx, ny); const k = d > lim ? lim / d : 1;
      sp.position.set(nx * k * R, cy + ny * k * R * .8 - R * .05, R * .05); g.add(sp);
    });
    // snow: a Points cloud inside the glass, falling gently and swirling when shaken
    const n = dhGfxLow() ? 26 : 48, pos = new Float32Array(n * 3), vel = [];
    for (let i = 0; i < n; i++){
      const a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * R * .8;
      pos[i * 3] = Math.cos(a) * rr; pos[i * 3 + 1] = cy - R * .6 + Math.random() * R * 1.45; pos[i * 3 + 2] = Math.sin(a) * rr * .8;
      vel.push([0, 0]);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const snowCol = DH_GS_SNOW[globe.snow && globe.snow.color] || '#ffffff';
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({map: dhGsSnowTex(globe.snow && globe.snow.type), color: snowCol, size: .035, transparent: true, depthWrite: false, sizeAttenuation: true}));
    g.add(pts);
    // glass
    const glass = new THREE.Mesh(new THREE.SphereGeometry(R, 20, 14), new THREE.MeshLambertMaterial({color: '#dff3ff', transparent: true, opacity: .22, depthWrite: false}));
    glass.position.y = cy; g.add(glass);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(R * .18, 8, 6), new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: .55}));
    shine.position.set(-R * .45, cy + R * .5, R * .62); shine.scale.set(1, .6, .3); g.add(shine);
    g.userData.gs = {pts, vel, n, cy, shake: 0, t: Math.random() * 10, rainbow: !!(globe.snow && globe.snow.color === 'rainbow')};
    return g;
  }
  const DH_GS_SLOT_POS = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) DH_GS_SLOT_POS.push({x: (c - 1) * .6, y: r === 0 ? .93 : .1});
  function dhGsBuildShelf(g, rec, add, box, solid, M){
    const wood = M.wood || dhMat('#8a5a36'), light = dhMat('#c8965e'), back = dhMat('#e9f4ff');
    solid(1.9, .08, .42, 0, 1.84, 0, wood);                      // top
    solid(.08, 1.88, .42, -.95, .94, 0, wood); solid(.08, 1.88, .42, .95, .94, 0, wood);   // sides
    add(box(1.84, 1.8, .03, back), 0, .94, -.19);                 // back panel
    solid(1.84, .06, .4, 0, .9, 0, light);                        // middle shelf board
    solid(1.9, .08, .42, 0, .04, 0, wood);                        // bottom
    // little snowflake badge on top
    const badge = add(box(.26, .18, .04, dhMat('#bfe6ff')), 0, 1.97, .1);
    const holder = new THREE.Group(); g.add(holder);
    g.userData.gsHolder = holder;
    dhGsFillShelf(holder, rec);
  }
  function dhGsFillShelf(holder, rec){
    while (holder.children.length){ const c = holder.children.pop(); holder.remove(c); }
    const data = dhGsCleanSlots(rec && rec[6]);
    data.slots.forEach((gl, i) => {
      const p = DH_GS_SLOT_POS[i];
      if (gl){ const m = dhGsMakeGlobe(gl); m.position.set(p.x, p.y + .03, .02); holder.add(m); }
      else {   // empty slot marker: a small pale ring so you can see where a globe can go
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .012, 18), dhMat('#d7e6f5'));
        ring.position.set(p.x, p.y + .036, .02); holder.add(ring);
      }
    });
  }
  function dhGsRefresh(plot, rec){
    const mesh = dhGsMesh(plot, rec);
    if (mesh && mesh.userData.gsHolder) dhGsFillShelf(mesh.userData.gsHolder, rec);
  }
  function dhGsAnimate(dt){
    if (!dh || !dh.meshes) return;
    dt = Math.min(.05, dt || .016);
    Object.keys(dh.meshes).forEach(k => (dh.meshes[k] || []).forEach(mesh => {
      const holder = mesh && mesh.userData && mesh.userData.gsHolder; if (!holder) return;
      holder.children.forEach(gl => {
        const S = gl.userData && gl.userData.gs; if (!S) return;
        S.t += dt; if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * .45);
        const arr = S.pts.geometry.attributes.position.array, R = DH_GS_R;
        for (let i = 0; i < S.n; i++){
          let x = arr[i * 3], y = arr[i * 3 + 1], z = arr[i * 3 + 2];
          const v = S.vel[i];
          if (S.shake > 0){
            v[0] += Math.sin(S.t * 7 + i) * dt * 1.2 * S.shake; v[1] += (Math.cos(S.t * 9 + i * 1.7) * .6 + .25) * dt * 1.4 * S.shake;
          }
          v[1] -= dt * .12;                          // gravity
          v[0] *= .96; v[1] *= .96;
          x += (v[0] + Math.sin(S.t * 1.3 + i) * .01) * dt * 3; y += v[1] * dt * 3;
          const floorY = S.cy - R * .6;
          if (y < floorY){ y = floorY; v[1] = 0; }
          const dx = x, dy = y - S.cy, d = Math.hypot(dx, dy, z), lim = R * .86;
          if (d > lim){ x *= lim / d; y = S.cy + dy * lim / d; }
          arr[i * 3] = x; arr[i * 3 + 1] = y;
        }
        S.pts.geometry.attributes.position.needsUpdate = true;
        if (S.rainbow && S.pts.material.color) S.pts.material.color.setHSL((S.t * .15) % 1, .8, .75);
        gl.rotation.z = S.shake > 0 ? Math.sin(S.t * 18) * .06 * S.shake : 0;
      });
    }));
  }
  function dhGsShakeAll(plot, rec){
    const mesh = rec ? dhGsMesh(plot, rec) : null;
    const holders = [];
    if (mesh) holders.push(mesh.userData.gsHolder);
    else Object.keys(dh.meshes || {}).forEach(k => (dh.meshes[k] || []).forEach(m => { if (m && m.userData && m.userData.gsHolder) holders.push(m.userData.gsHolder); }));
    let n = 0;
    holders.forEach(h => h && h.children.forEach(gl => { if (gl.userData && gl.userData.gs){ gl.userData.gs.shake = 1; gl.userData.gs.vel.forEach(v => { v[1] += .6; }); n++; } }));
    return n;
  }

  /* ---------- changing slots ---------- */
  function dhGsSetSlot(plot, rec, slot, globe){
    if (!dh || !rec || rec[0] !== DH_GS_ID) return false;
    if (!dhGsCanEdit(plot)){ banner('👀 Only the owner can change the snow globe shelf'); return false; }
    slot = slot | 0; if (slot < 0 || slot >= DH_GS_SLOTS) return false;
    const data = dhGsCleanSlots(rec[6]);
    data.slots[slot] = globe ? dhGsCleanGlobe(globe) : null;
    rec[6] = data;
    dhGsRefresh(plot, rec);
    dhSave();
    return true;
  }

  /* ---------- picker panel ---------- */
  function dhGsPanel(){ return typeof $ === 'function' ? $('#dhGlobePick') : null; }
  function dhGsOpen(near){
    if (!dh) return false;
    near = near || dhGsNear(); if (!near) return false;
    dh.gsOpen = {plot: near.plot, key: dhKeyOf(near.rec), slot: 0};
    const data = dhGsCleanSlots(near.rec[6]);
    const firstEmpty = data.slots.findIndex(s => !s); dh.gsOpen.slot = firstEmpty >= 0 ? firstEmpty : 0;
    dhGsRender();
    return true;
  }
  function dhGsClose(){
    if (!dh) return;
    dh.gsOpen = null;
    const el = dhGsPanel(); if (el){ el.style.display = 'none'; el.classList.remove('show'); el.innerHTML = ''; }
    if (typeof updateDhChrome === 'function') updateDhChrome();
  }
  function dhGsCurrent(){
    if (!dh || !dh.gsOpen) return null;
    const rec = ((dh.pieces && dh.pieces[dh.gsOpen.plot]) || []).find(a => dhKeyOf(a) === dh.gsOpen.key);
    return rec ? {plot: dh.gsOpen.plot, rec} : null;
  }
  function dhGsEsc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])); }
  function dhGsRender(){
    const el = dhGsPanel(), cur = dhGsCurrent(); if (!el) return;
    if (!cur){ dhGsClose(); return; }
    const edit = dhGsCanEdit(cur.plot);
    const data = dhGsCleanSlots(cur.rec[6]), sel = dh.gsOpen.slot | 0;
    const lib = dhGsLibrary(), saved = lib.filter(g => !g.sample);
    el.style.display = ''; el.classList.add('show');
    const slotBtn = (i) => {
      const gl = data.slots[i];
      return '<button type="button" class="dhgs-slot' + (i === sel ? ' on' : '') + '" data-slot="' + i + '" data-gp aria-pressed="' + (i === sel) + '">'
        + '<span class="dhgs-num">' + (i + 1) + '</span><span class="dhgs-ico">' + (gl ? '🔮' : '⚪') + '</span><span class="dhgs-nm">' + (gl ? dhGsEsc(gl.name) : 'Empty') + '</span></button>';
    };
    const libBtn = (g, i) => '<button type="button" class="dhgs-lib" data-lib="' + i + '" data-gp' + (edit ? '' : ' disabled') + '>'
      + '<span class="dhgs-ico">🔮</span><span class="dhgs-nm">' + dhGsEsc(g.name) + (g.sample ? ' <small>(sample)</small>' : '') + '</span></button>';
    el.innerHTML = '<div class="dhsbox dhgsbox"><div class="dhshead"><h3>🔮 Snow Globe Shelf</h3><button class="dhb" id="dhGsX" type="button" data-gp>Close</button></div>'
      + '<div class="dhsbody">'
      + (edit ? '<p class="dhgs-hint">Pick a slot, then pick a snow globe to put there.</p>' : '<p class="dhgs-hint">👀 You are visiting — look, and shake the globes!</p>')
      + '<div class="dhgs-slots">' + [0, 1, 2, 3, 4, 5].map(slotBtn).join('') + '</div>'
      + '<div class="dhgs-actions"><button type="button" class="dhb" id="dhGsShake" data-gp>❄️ Shake the globes</button>'
      + (edit ? '<button type="button" class="dhb" id="dhGsRemove" data-gp' + (data.slots[sel] ? '' : ' disabled') + '>🗑️ Remove from slot ' + (sel + 1) + '</button>' : '') + '</div>'
      + (edit ? '<h4>Your snow globes' + (saved.length ? '' : ' — none saved yet') + '</h4>'
        + (saved.length ? '' : '<p class="dhgs-hint">Make one in the Snow Globe Maker, or use a sample below.</p>')
        + '<div class="dhgs-libs">' + lib.map(libBtn).join('') + '</div>' : '')
      + '</div></div>';
    el.querySelector('#dhGsX').onclick = () => dhGsClose();
    el.querySelectorAll('.dhgs-slot').forEach(b => b.onclick = () => { dh.gsOpen.slot = +b.dataset.slot | 0; dhGsRender(); const s = el.querySelector('.dhgs-slot.on'); if (s && s.focus) try { s.focus({preventScroll: true}); } catch (e){} });
    el.querySelector('#dhGsShake').onclick = () => { dhGsShakeAll(cur.plot, cur.rec); };
    const rm = el.querySelector('#dhGsRemove'); if (rm) rm.onclick = () => { if (dhGsSetSlot(cur.plot, cur.rec, sel, null)){ banner('🗑️ Took the snow globe off slot ' + (sel + 1)); dhGsRender(); } };
    el.querySelectorAll('.dhgs-lib').forEach(b => b.onclick = () => {
      const g = lib[+b.dataset.lib]; if (!g) return;
      if (dhGsSetSlot(cur.plot, cur.rec, sel, g)){
        banner('🔮 ' + g.name + ' is on slot ' + (sel + 1) + '!');
        const next = dhGsCleanSlots(cur.rec[6]).slots.findIndex((s, i) => !s && i > sel);
        if (next >= 0) dh.gsOpen.slot = next;
        dhGsShakeAll(cur.plot, cur.rec);
        dhGsRender();
      }
    });
  }
  try { window.dhGlobeShelf = {open: dhGsOpen, close: dhGsClose, near: dhGsNear, saved: dhGsSavedGlobes, library: dhGsLibrary, setSlot: dhGsSetSlot, shake: dhGsShakeAll, slots: rec => dhGsCleanSlots(rec && rec[0] === DH_GS_ID ? rec[6] : rec).slots, clean: dhGsCleanGlobe}; } catch (e){}
