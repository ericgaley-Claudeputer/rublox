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
