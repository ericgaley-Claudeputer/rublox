/* Sticker Studio — original dress-up & scene logic (also inlined in index.html). */
(function (root) {
  const W = 800, H = 500;
  const STORAGE_KEY = 'stickerStudioV1';
  const SCALE_MIN = 0.4, SCALE_MAX = 2.2;
  const WEAR_SLOTS = ['outfit', 'hat', 'glasses', 'wings', 'bow', 'hair'];

  const BACKGROUNDS = [
    { id: 'meadow', name: 'Sunny Meadow' },
    { id: 'bedroom', name: 'Starry Bedroom' },
    { id: 'beach', name: 'Beach Boardwalk' },
    { id: 'cafe', name: 'Cozy Cafe' },
    { id: 'castle', name: 'Magical Castle' },
    { id: 'snow', name: 'Winter Snow Park' },
    { id: 'rainbow', name: 'Pastel Rainbow' }
  ];
  const CHARACTERS = [
    { id: 'lila', name: 'Lila', kind: 'girl' },
    { id: 'pudding', name: 'Pudding', kind: 'cat' },
    { id: 'cloudhop', name: 'Cloudhop', kind: 'bunny' }
  ];
  const OUTFITS = [
    { id: 'sunshine', name: 'Sunshine Dress', color: '#ffd60a' },
    { id: 'cozy', name: 'Cozy Sweater', color: '#ff8fab' },
    { id: 'starlight', name: 'Starlight Gown', color: '#c77dff' },
    { id: 'overalls', name: 'Garden Overalls', color: '#4d96ff' },
    { id: 'pjs', name: 'Moon Pajamas', color: '#80ed99' }
  ];
  const HATS = [
    { id: 'crown', name: 'Twinkle Crown' },
    { id: 'sunhat', name: 'Sun Hat' },
    { id: 'beanie', name: 'Cozy Beanie' },
    { id: 'party', name: 'Party Hat' },
    { id: 'flowercrown', name: 'Flower Crown' }
  ];
  const GLASSES = [
    { id: 'round', name: 'Round Glasses' },
    { id: 'sunnies', name: 'Sunnies' },
    { id: 'hearts', name: 'Heart Glasses' },
    { id: 'stars', name: 'Star Glasses' }
  ];
  const WINGS = [
    { id: 'flutter', name: 'Flutter Wings' },
    { id: 'sparkle', name: 'Sparkle Wings' },
    { id: 'sky', name: 'Sky Wings' }
  ];
  const BOWS = [
    { id: 'bigbow', name: 'Big Bow' },
    { id: 'twinkle', name: 'Twinkle Bow' },
    { id: 'neckbow', name: 'Neck Bow' }
  ];
  const HAIR = [
    { id: 'bob', name: 'Soft Bob' },
    { id: 'pigtails', name: 'Pigtails' },
    { id: 'wavy', name: 'Wavy Long' },
    { id: 'buns', name: 'Space Buns' },
    { id: 'short', name: 'Short Crop' }
  ];
  const STICKERS = [
    { id: 'rainbow', name: 'Rainbow' },
    { id: 'cloud', name: 'Cloud' },
    { id: 'star', name: 'Star' },
    { id: 'heart', name: 'Heart' },
    { id: 'cupcake', name: 'Cupcake' },
    { id: 'boba', name: 'Boba Tea' },
    { id: 'flower', name: 'Flower' },
    { id: 'butterfly', name: 'Butterfly' },
    { id: 'sparkle', name: 'Sparkles' },
    { id: 'note', name: 'Music Note' },
    { id: 'hi', name: 'Hi!', text: 'Hi!' },
    { id: 'yay', name: 'Yay!', text: 'Yay!' },
    { id: 'besties', name: 'Besties!', text: 'Besties!' },
    { id: 'colon3', name: ':3', text: ':3' },
    { id: 'tree', name: 'Tree' },
    { id: 'lamp', name: 'Lamp' },
    { id: 'chair', name: 'Chair' },
    { id: 'table', name: 'Table' }
  ];

  const CATALOGS = {
    bg: BACKGROUNDS, char: CHARACTERS, outfit: OUTFITS, hat: HATS,
    glasses: GLASSES, wings: WINGS, bow: BOWS, hair: HAIR, sticker: STICKERS
  };

  let seq = 1;
  function nextId(){ return 's' + (seq++); }

  function byId(list, id){ return (list || []).find(x => x.id === id) || null; }
  function clamp(n, a, b){ const v = Number(n); if (!Number.isFinite(v)) return a; return Math.max(a, Math.min(b, v)); }
  function clampScale(s){ return clamp(s, SCALE_MIN, SCALE_MAX); }
  function normRot(r){ let n = Number(r) || 0; n = n % 360; if (n < 0) n += 360; return n; }

  function emptyWear(){
    const w = {};
    WEAR_SLOTS.forEach(s => { w[s] = null; });
    return w;
  }

  function emptyScene(){
    return { id: nextId(), name: 'New Scene', bg: 'meadow', items: [], selectedId: null };
  }

  function cloneWear(w){
    const n = emptyWear();
    if (!w) return n;
    WEAR_SLOTS.forEach(s => { n[s] = w[s] || null; });
    return n;
  }

  function cloneItem(it){
    if (!it) return null;
    const out = {
      id: it.id, kind: it.kind, catalog: it.catalog,
      x: +it.x, y: +it.y, scale: clampScale(it.scale == null ? 1 : it.scale),
      rot: normRot(it.rot), flip: it.flip === -1 || it.flip === true ? -1 : 1,
      z: Number.isFinite(+it.z) ? +it.z : 0
    };
    if (it.kind === 'char') out.wear = cloneWear(it.wear);
    return out;
  }

  function cloneScene(scene){
    const s = scene || emptyScene();
    return {
      id: s.id || nextId(),
      name: String(s.name || 'New Scene').slice(0, 40),
      bg: byId(BACKGROUNDS, s.bg) ? s.bg : 'meadow',
      items: Array.isArray(s.items) ? s.items.map(cloneItem).filter(Boolean) : [],
      selectedId: s.selectedId || null
    };
  }

  function sortedItems(scene){
    return (scene && scene.items ? scene.items.slice() : []).sort((a, b) => (a.z || 0) - (b.z || 0) || String(a.id).localeCompare(String(b.id)));
  }

  function findItem(scene, id){
    if (!scene || !id) return null;
    return (scene.items || []).find(it => it.id === id) || null;
  }

  function select(scene, id){
    const next = cloneScene(scene);
    next.selectedId = id && findItem(next, id) ? id : null;
    return next;
  }

  function addCharacter(scene, catalog, x, y){
    const next = cloneScene(scene);
    if (!byId(CHARACTERS, catalog)) return next;
    const it = {
      id: nextId(), kind: 'char', catalog,
      x: clamp(x, 60, W - 60), y: clamp(y, 80, H - 40),
      scale: 1, rot: 0, flip: 1, z: nextZ(next), wear: emptyWear()
    };
    it.wear.outfit = 'sunshine';
    it.wear.hair = catalog === 'lila' ? 'wavy' : 'bob';
    next.items.push(it);
    next.selectedId = it.id;
    return next;
  }

  function addSticker(scene, catalog, x, y){
    const next = cloneScene(scene);
    if (!byId(STICKERS, catalog)) return next;
    const it = {
      id: nextId(), kind: 'sticker', catalog,
      x: clamp(x, 40, W - 40), y: clamp(y, 40, H - 40),
      scale: 1, rot: 0, flip: 1, z: nextZ(next)
    };
    next.items.push(it);
    next.selectedId = it.id;
    return next;
  }

  function nextZ(scene){
    let m = 0;
    (scene.items || []).forEach(it => { if ((it.z || 0) >= m) m = (it.z || 0) + 1; });
    return m;
  }

  function applyWear(scene, itemId, slot, catalogId){
    const next = cloneScene(scene);
    if (WEAR_SLOTS.indexOf(slot) < 0) return next;
    let it = findItem(next, itemId);
    if (!it || it.kind !== 'char'){
      const chars = (next.items || []).filter(i => i.kind === 'char');
      it = chars[chars.length - 1] || null;
    }
    if (!it) return next;
    const list = CATALOGS[slot];
    it.wear = cloneWear(it.wear);
    it.wear[slot] = catalogId && byId(list, catalogId) ? catalogId : null;
    next.selectedId = it.id;
    return next;
  }

  function setPos(scene, id, x, y){
    const next = cloneScene(scene);
    const it = findItem(next, id);
    if (!it) return next;
    it.x = clamp(x, 20, W - 20);
    it.y = clamp(y, 20, H - 20);
    return next;
  }

  function moveBy(scene, id, dx, dy){
    const it = findItem(scene, id);
    if (!it) return cloneScene(scene);
    return setPos(scene, id, it.x + (Number(dx) || 0), it.y + (Number(dy) || 0));
  }

  function setScale(scene, id, scale){
    const next = cloneScene(scene);
    const it = findItem(next, id);
    if (!it) return next;
    it.scale = clampScale(scale);
    return next;
  }

  function setRot(scene, id, rot){
    const next = cloneScene(scene);
    const it = findItem(next, id);
    if (!it) return next;
    it.rot = normRot(rot);
    return next;
  }

  function flipItem(scene, id){
    const next = cloneScene(scene);
    const it = findItem(next, id);
    if (!it) return next;
    it.flip = it.flip === -1 ? 1 : -1;
    return next;
  }

  function bringForward(scene, id){
    const next = cloneScene(scene);
    const it = findItem(next, id);
    if (!it) return next;
    it.z = nextZ(next);
    return next;
  }

  function sendBack(scene, id){
    const next = cloneScene(scene);
    const it = findItem(next, id);
    if (!it) return next;
    let m = 0;
    next.items.forEach(i => { if (i.id !== id && (i.z || 0) <= m) m = (i.z || 0) - 1; });
    it.z = m;
    return next;
  }

  function deleteItem(scene, id){
    const next = cloneScene(scene);
    next.items = next.items.filter(it => it.id !== id);
    if (next.selectedId === id) next.selectedId = next.items.length ? next.items[next.items.length - 1].id : null;
    return next;
  }

  function itemSize(item){
    if (!item) return { w: 40, h: 40 };
    if (item.kind === 'char') return { w: 90, h: 130 };
    const bub = byId(STICKERS, item.catalog);
    if (bub && bub.text) return { w: Math.max(70, 16 + bub.text.length * 12), h: 48 };
    return { w: 56, h: 56 };
  }

  function itemBounds(item){
    const sz = itemSize(item);
    const s = clampScale(item && item.scale);
    const w = sz.w * s, h = sz.h * s;
    return { x: (item.x || 0) - w / 2, y: (item.y || 0) - h / 2, w, h, cx: item.x, cy: item.y };
  }

  function hitTest(scene, x, y){
    const list = sortedItems(scene).slice().reverse();
    for (let i = 0; i < list.length; i++){
      const b = itemBounds(list[i]);
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return list[i];
    }
    return null;
  }

  function cycleSelected(scene, dir){
    const next = cloneScene(scene);
    const list = sortedItems(next);
    if (!list.length){ next.selectedId = null; return next; }
    const idx = list.findIndex(it => it.id === next.selectedId);
    const n = list.length;
    const j = idx < 0 ? 0 : (idx + (dir >= 0 ? 1 : -1) + n) % n;
    next.selectedId = list[j].id;
    return next;
  }

  function emptyStore(){ return { v: 1, scenes: [] }; }

  function parseStore(raw){
    if (raw == null || raw === '') return emptyStore();
    let data = raw;
    if (typeof raw === 'string'){
      try { data = JSON.parse(raw); } catch (e){ return emptyStore(); }
    }
    if (!data || typeof data !== 'object') return emptyStore();
    const lone = !Array.isArray(data.scenes) && (data.bg || Array.isArray(data.items));
    if (data.v !== 1 && !lone) return emptyStore();
    const scenes = [];
    const src = Array.isArray(data.scenes) ? data.scenes : (lone ? [data] : []);
    src.forEach(s => {
      if (!s) return;
      const sc = cloneScene(s);
      if (!s.id) sc.id = nextId();
      scenes.push(sc);
    });
    return { v: 1, scenes };
  }

  function serializeStore(store){
    const st = parseStore(store);
    const scenes = (st.scenes || []).map(s => ({
      id: s.id, name: s.name, bg: s.bg, items: s.items.map(cloneItem), savedAt: s.savedAt || 0
    }));
    return JSON.stringify({ v: 1, scenes });
  }

  function countScenes(raw){
    return parseStore(raw).scenes.length;
  }

  function saveScene(store, scene){
    const st = parseStore(store);
    const sc = cloneScene(scene);
    sc.savedAt = Date.now();
    if (!sc.name || sc.name === 'New Scene') sc.name = 'Scene ' + (st.scenes.length + 1);
    const i = st.scenes.findIndex(s => s.id === sc.id);
    if (i >= 0) st.scenes[i] = sc;
    else st.scenes.push(sc);
    return st;
  }

  function loadScene(store, id){
    const st = parseStore(store);
    const sc = st.scenes.find(s => s.id === id);
    return sc ? cloneScene(sc) : null;
  }

  function deleteSaved(store, id){
    const st = parseStore(store);
    st.scenes = st.scenes.filter(s => s.id !== id);
    return st;
  }

  // ---------- drawing ----------
  function roundRect(ctx, x, y, w, h, r){
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawBackground(ctx, bgId, w, h){
    w = w || W; h = h || H;
    const id = byId(BACKGROUNDS, bgId) ? bgId : 'meadow';
    if (id === 'meadow'){
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#7ad7ff'); g.addColorStop(0.55, '#c9f0a8'); g.addColorStop(1, '#70e000');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.arc(w * 0.82, h * 0.16, Math.min(w, h) * 0.1, 0, 7); ctx.fill();
      ctx.fillStyle = '#5bb85a';
      ctx.beginPath(); ctx.ellipse(w * 0.25, h * 0.78, w * 0.4, h * 0.18, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(w * 0.75, h * 0.82, w * 0.45, h * 0.16, 0, 0, 7); ctx.fill();
      ['#ff6b6b', '#ffd60a', '#c77dff', '#ff8fab'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.arc(40 + i * w * 0.2, h * 0.86, 7, 0, 7); ctx.fill();
      });
    } else if (id === 'bedroom'){
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#1b3a4b'); g.addColorStop(1, '#3d2a5c');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      for (let i = 0; i < 18; i++){ ctx.beginPath(); ctx.arc((i * 83 + 20) % w, (i * 41 + 16) % (h * 0.45), 1.4 + (i % 3), 0, 7); ctx.fill(); }
      ctx.fillStyle = '#7b2ff7'; ctx.fillRect(w * 0.62, h * 0.18, w * 0.26, h * 0.32);
      ctx.fillStyle = '#7ad7ff'; ctx.fillRect(w * 0.64, h * 0.21, w * 0.22, h * 0.26);
      ctx.fillStyle = '#ffb3c6'; roundRect(ctx, w * 0.08, h * 0.62, w * 0.42, h * 0.28, 16); ctx.fill();
      ctx.fillStyle = '#c77dff'; ctx.fillRect(0, h * 0.86, w, h * 0.14);
    } else if (id === 'beach'){
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#7ad7ff'); g.addColorStop(0.45, '#4d96ff'); g.addColorStop(0.62, '#ffe0a3'); g.addColorStop(1, '#f4d35e');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.arc(w * 0.16, h * 0.16, 28, 0, 7); ctx.fill();
      ctx.fillStyle = '#c0894f';
      for (let i = 0; i < 8; i++) ctx.fillRect(i * (w / 8) + 2, h * 0.72, w / 8 - 6, 12);
    } else if (id === 'cafe'){
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#ffd6a5'); g.addColorStop(1, '#e07a5f');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#7ad7ff'; ctx.fillRect(w * 0.1, h * 0.12, w * 0.3, h * 0.32);
      ctx.strokeStyle = '#6b3f2a'; ctx.lineWidth = 8; ctx.strokeRect(w * 0.1, h * 0.12, w * 0.3, h * 0.32);
      ctx.fillStyle = '#6b3f2a'; ctx.fillRect(0, h * 0.62, w, h * 0.12);
      ctx.fillStyle = '#fffef8';
      for (let i = 0; i < 3; i++){ ctx.beginPath(); ctx.ellipse(w * 0.6 + i * 50, h * 0.55, 16, 10, 0, 0, 7); ctx.fill(); }
    } else if (id === 'castle'){
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#c9a8ff'); g.addColorStop(1, '#7b2ff7');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#efe8ff';
      ctx.fillRect(w * 0.28, h * 0.32, w * 0.44, h * 0.56);
      ctx.fillRect(w * 0.18, h * 0.42, w * 0.14, h * 0.46);
      ctx.fillRect(w * 0.68, h * 0.42, w * 0.14, h * 0.46);
      ctx.fillStyle = '#ff6b6b';
      ctx.beginPath(); ctx.moveTo(w * 0.18, h * 0.42); ctx.lineTo(w * 0.25, h * 0.26); ctx.lineTo(w * 0.32, h * 0.42); ctx.fill();
      ctx.beginPath(); ctx.moveTo(w * 0.68, h * 0.42); ctx.lineTo(w * 0.75, h * 0.26); ctx.lineTo(w * 0.82, h * 0.42); ctx.fill();
      ctx.fillStyle = '#ffd60a';
      for (let i = 0; i < 10; i++){ ctx.beginPath(); ctx.arc((i * 70 + 30) % w, (i * 29 + 20) % (h * 0.3), 2, 0, 7); ctx.fill(); }
    } else if (id === 'snow'){
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#d0efff'); g.addColorStop(1, '#ffffff');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#e8f6ff'; ctx.beginPath(); ctx.ellipse(w * 0.3, h * 0.8, w * 0.4, h * 0.16, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#2d6a1e';
      ctx.beginPath(); ctx.moveTo(w * 0.72, h * 0.86); ctx.lineTo(w * 0.82, h * 0.4); ctx.lineTo(w * 0.92, h * 0.86); ctx.fill();
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 22; i++){ ctx.beginPath(); ctx.arc((i * 67 + 10) % w, (i * 43 + 8) % h, 2 + (i % 3), 0, 7); ctx.fill(); }
    } else {
      const cols = ['#ffadad', '#ffd6a5', '#fdffb6', '#caffbf', '#9bf6ff', '#a0c4ff', '#bdb2ff'];
      cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, (h / 7) * i, w, h / 7 + 1); });
      ctx.fillStyle = 'rgba(255,255,255,.7)';
      ctx.beginPath(); ctx.ellipse(w * 0.2, h * 0.2, 40, 18, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(w * 0.8, h * 0.3, 50, 20, 0, 0, 7); ctx.fill();
    }
  }

  function outfitColor(id){
    const o = byId(OUTFITS, id);
    return (o && o.color) || '#ffd60a';
  }

  function drawWings(ctx, id){
    ctx.save();
    if (id === 'flutter'){
      ctx.fillStyle = 'rgba(199,125,255,.75)';
      ctx.beginPath(); ctx.ellipse(-38, -10, 22, 14, -0.5, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(38, -10, 22, 14, 0.5, 0, 7); ctx.fill();
    } else if (id === 'sparkle'){
      ctx.fillStyle = 'rgba(255,214,10,.8)';
      ctx.beginPath(); ctx.ellipse(-36, -6, 18, 22, -0.3, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(36, -6, 18, 22, 0.3, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(123,223,242,.8)';
      ctx.beginPath(); ctx.ellipse(-34, 0, 16, 18, -0.2, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(34, 0, 16, 18, 0.2, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  function drawHair(ctx, id, skin){
    ctx.fillStyle = '#4a2c1a';
    if (id === 'pigtails'){
      ctx.beginPath(); ctx.arc(-22, 4, 10, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(22, 4, 10, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -28, 22, 0, 7); ctx.fill();
    } else if (id === 'buns'){
      ctx.beginPath(); ctx.arc(-18, -30, 9, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(18, -30, 9, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -26, 20, 0, 7); ctx.fill();
    } else if (id === 'wavy'){
      ctx.beginPath(); ctx.arc(0, -20, 22, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-20, 10, 10, 22, 0.2, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(20, 10, 10, 22, -0.2, 0, 7); ctx.fill();
    } else if (id === 'short'){
      ctx.beginPath(); ctx.arc(0, -24, 18, 0, 7); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(0, -22, 20, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.arc(-16, -8, 8, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(16, -8, 8, 0, 7); ctx.fill();
    }
  }

  function drawHat(ctx, id){
    if (id === 'crown'){
      ctx.fillStyle = '#ffd60a';
      ctx.beginPath(); ctx.moveTo(-16, -34); ctx.lineTo(-10, -50); ctx.lineTo(-4, -34);
      ctx.lineTo(0, -48); ctx.lineTo(4, -34); ctx.lineTo(10, -50); ctx.lineTo(16, -34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff6b6b'; ctx.beginPath(); ctx.arc(0, -48, 3, 0, 7); ctx.fill();
    } else if (id === 'sunhat'){
      ctx.fillStyle = '#f4d35e';
      ctx.beginPath(); ctx.ellipse(0, -32, 28, 6, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -40, 14, 10, 0, 0, 7); ctx.fill();
    } else if (id === 'beanie'){
      ctx.fillStyle = '#4d96ff';
      ctx.beginPath(); ctx.arc(0, -30, 18, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -48, 5, 0, 7); ctx.fill();
    } else if (id === 'party'){
      ctx.fillStyle = '#ff6b6b';
      ctx.beginPath(); ctx.moveTo(-12, -32); ctx.lineTo(0, -58); ctx.lineTo(12, -32); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.arc(0, -58, 4, 0, 7); ctx.fill();
    } else if (id === 'flowercrown'){
      ['#ff8fab', '#ffd60a', '#c77dff', '#80ed99'].forEach((c, i) => {
        const a = -Math.PI + i * 0.7;
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 16, -36 + Math.sin(a) * 6, 5, 0, 7); ctx.fill();
      });
    }
  }

  function drawGlasses(ctx, id){
    ctx.lineWidth = 2.4; ctx.strokeStyle = '#333';
    if (id === 'sunnies'){
      ctx.fillStyle = '#333';
      ctx.beginPath(); ctx.ellipse(-8, -8, 7, 5, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(8, -8, 7, 5, 0, 0, 7); ctx.fill();
    } else if (id === 'hearts'){
      ctx.fillStyle = '#ff6b6b';
      ctx.beginPath(); ctx.arc(-9, -10, 5, 0, 7); ctx.arc(-5, -10, 5, 0, 7); ctx.lineTo(-7, -2); ctx.fill();
      ctx.beginPath(); ctx.arc(5, -10, 5, 0, 7); ctx.arc(9, -10, 5, 0, 7); ctx.lineTo(7, -2); ctx.fill();
    } else if (id === 'stars'){
      ctx.fillStyle = '#ffd60a';
      [-8, 8].forEach(x => { ctx.beginPath(); ctx.moveTo(x, -14); ctx.lineTo(x + 4, -4); ctx.lineTo(x - 5, -10); ctx.lineTo(x + 5, -10); ctx.lineTo(x - 4, -4); ctx.closePath(); ctx.fill(); });
    } else {
      ctx.beginPath(); ctx.arc(-8, -8, 6, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(8, -8, 6, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-2, -8); ctx.lineTo(2, -8); ctx.stroke();
    }
  }

  function drawBow(ctx, id, neck){
    ctx.fillStyle = id === 'twinkle' ? '#c77dff' : '#ff6b6b';
    const y = neck ? 22 : -28;
    ctx.beginPath(); ctx.ellipse(-8, y, 8, 5, -0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, y, 8, 5, 0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(0, y, 3.5, 0, 7); ctx.fill();
  }

  function drawLila(ctx, wear){
    wear = wear || emptyWear();
    if (wear.wings) drawWings(ctx, wear.wings);
    const col = outfitColor(wear.outfit);
    ctx.fillStyle = col;
    if (wear.outfit === 'starlight'){
      ctx.beginPath(); ctx.moveTo(-8, 16); ctx.lineTo(8, 16); ctx.lineTo(28, 70); ctx.lineTo(-28, 70); ctx.closePath(); ctx.fill();
    } else if (wear.outfit === 'overalls'){
      ctx.fillStyle = '#fffef8'; ctx.fillRect(-14, 16, 28, 22);
      ctx.fillStyle = '#4d96ff'; ctx.fillRect(-14, 30, 28, 36); ctx.fillRect(-18, 16, 8, 18); ctx.fillRect(10, 16, 8, 18);
    } else if (wear.outfit === 'pjs'){
      ctx.fillRect(-16, 16, 32, 50); ctx.fillStyle = '#fff'; ctx.fillRect(-16, 40, 32, 6);
    } else if (wear.outfit === 'cozy'){
      ctx.fillRect(-18, 16, 36, 36); ctx.fillRect(-16, 50, 12, 20); ctx.fillRect(4, 50, 12, 20);
    } else {
      ctx.beginPath(); ctx.moveTo(-10, 16); ctx.lineTo(10, 16); ctx.lineTo(20, 58); ctx.lineTo(-20, 58); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#f7c7a8';
    ctx.fillRect(-6, 8, 12, 12);
    ctx.beginPath(); ctx.arc(0, -10, 20, 0, 7); ctx.fill();
    if (wear.hair) drawHair(ctx, wear.hair);
    ctx.fillStyle = '#f7c7a8'; ctx.beginPath(); ctx.arc(0, -10, 16, 0, 7); ctx.fill();
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(-6, -12, 2.2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(6, -12, 2.2, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c77'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, -5, 5, 0.2, Math.PI - 0.2); ctx.stroke();
    if (wear.glasses) drawGlasses(ctx, wear.glasses);
    if (wear.hat) drawHat(ctx, wear.hat);
    if (wear.bow) drawBow(ctx, wear.bow, wear.bow === 'neckbow');
  }

  function drawPudding(ctx, wear){
    wear = wear || emptyWear();
    if (wear.wings) drawWings(ctx, wear.wings);
    ctx.fillStyle = '#f4a261';
    ctx.beginPath(); ctx.ellipse(0, 28, 26, 22, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -6, 20, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-16, -16); ctx.lineTo(-12, -36); ctx.lineTo(-4, -16); ctx.fill();
    ctx.beginPath(); ctx.moveTo(16, -16); ctx.lineTo(12, -36); ctx.lineTo(4, -16); ctx.fill();
    ctx.fillStyle = '#ffc2d1';
    ctx.beginPath(); ctx.moveTo(-12, -20); ctx.lineTo(-12, -30); ctx.lineTo(-7, -16); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12, -20); ctx.lineTo(12, -30); ctx.lineTo(7, -16); ctx.fill();
    if (wear.outfit){
      ctx.fillStyle = outfitColor(wear.outfit);
      ctx.beginPath(); ctx.ellipse(0, 30, 24, 16, 0, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(-7, -8, 2.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(7, -8, 2.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff8fab'; ctx.beginPath(); ctx.ellipse(0, -2, 3, 2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-28, -2); ctx.moveTo(-16, 3); ctx.lineTo(-28, 6);
    ctx.moveTo(16, 0); ctx.lineTo(28, -2); ctx.moveTo(16, 3); ctx.lineTo(28, 6); ctx.stroke();
    ctx.fillStyle = '#f4a261'; ctx.beginPath(); ctx.ellipse(24, 36, 8, 4, 0.4, 0, 7); ctx.fill();
    if (wear.glasses) drawGlasses(ctx, wear.glasses);
    if (wear.hat) drawHat(ctx, wear.hat);
    if (wear.bow) drawBow(ctx, wear.bow, wear.bow === 'neckbow');
  }

  function drawCloudhop(ctx, wear){
    wear = wear || emptyWear();
    if (wear.wings) drawWings(ctx, wear.wings);
    ctx.fillStyle = '#fff5f8';
    ctx.beginPath(); ctx.ellipse(-10, -36, 7, 20, -0.12, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, -36, 7, 20, 0.12, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffc2d1';
    ctx.beginPath(); ctx.ellipse(-10, -36, 3, 12, -0.12, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, -36, 3, 12, 0.12, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff5f8';
    ctx.beginPath(); ctx.ellipse(0, 24, 24, 22, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -8, 20, 0, 7); ctx.fill();
    if (wear.outfit){
      ctx.fillStyle = outfitColor(wear.outfit);
      ctx.beginPath(); ctx.ellipse(0, 28, 22, 14, 0, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(-6, -10, 2.3, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(6, -10, 2.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff8fab'; ctx.beginPath(); ctx.ellipse(0, -2, 3, 2, 0, 0, 7); ctx.fill();
    if (wear.glasses) drawGlasses(ctx, wear.glasses);
    if (wear.hat) drawHat(ctx, wear.hat);
    if (wear.bow) drawBow(ctx, wear.bow, wear.bow === 'neckbow');
  }

  function drawCharacter(ctx, item){
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate((item.rot || 0) * Math.PI / 180);
    ctx.scale((item.flip === -1 ? -1 : 1) * (item.scale || 1), (item.scale || 1));
    if (item.catalog === 'pudding') drawPudding(ctx, item.wear);
    else if (item.catalog === 'cloudhop') drawCloudhop(ctx, item.wear);
    else drawLila(ctx, item.wear);
    ctx.restore();
  }

  function drawStickerShape(ctx, id){
    const st = byId(STICKERS, id);
    if (st && st.text){
      ctx.fillStyle = '#fff';
      roundRect(ctx, -36, -20, 72, 32, 12); ctx.fill();
      ctx.strokeStyle = '#333'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6, 12); ctx.lineTo(0, 22); ctx.lineTo(8, 12); ctx.fill();
      ctx.fillStyle = '#333'; ctx.font = 'bold 14px Comic Sans MS, system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(st.text, 0, -2);
      return;
    }
    if (id === 'rainbow'){
      const cols = ['#ff6b6b', '#ff9f1c', '#ffd60a', '#70e000', '#4d96ff', '#c77dff'];
      cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 10, 26 - i * 5, Math.PI, 0); ctx.stroke(); });
    } else if (id === 'cloud'){
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-10, 0, 12, 0, 7); ctx.arc(4, -6, 14, 0, 7); ctx.arc(16, 2, 11, 0, 7); ctx.fill();
    } else if (id === 'star'){
      ctx.fillStyle = '#ffd60a';
      ctx.beginPath();
      for (let i = 0; i < 5; i++){
        const a = -Math.PI / 2 + i * Math.PI * 2 / 5, b = a + Math.PI / 5;
        if (i === 0) ctx.moveTo(Math.cos(a) * 22, Math.sin(a) * 22);
        else ctx.lineTo(Math.cos(a) * 22, Math.sin(a) * 22);
        ctx.lineTo(Math.cos(b) * 10, Math.sin(b) * 10);
      }
      ctx.closePath(); ctx.fill();
    } else if (id === 'heart'){
      ctx.fillStyle = '#ff6b6b';
      ctx.beginPath(); ctx.arc(-8, -4, 10, 0, 7); ctx.arc(8, -4, 10, 0, 7); ctx.lineTo(0, 18); ctx.closePath(); ctx.fill();
    } else if (id === 'cupcake'){
      ctx.fillStyle = '#ffc2d1'; ctx.beginPath(); ctx.ellipse(0, -6, 16, 12, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#d4a373'; ctx.beginPath(); ctx.moveTo(-12, -2); ctx.lineTo(12, -2); ctx.lineTo(8, 16); ctx.lineTo(-8, 16); ctx.fill();
      ctx.fillStyle = '#ff6b6b'; ctx.beginPath(); ctx.arc(0, -16, 4, 0, 7); ctx.fill();
    } else if (id === 'boba'){
      ctx.fillStyle = '#c0894f'; roundRect(ctx, -10, -8, 20, 28, 6); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(-8, -4, 16, 8);
      ctx.fillStyle = '#333'; ctx.fillRect(-2, -22, 3, 16);
      ctx.fillStyle = '#4a2c1a';
      ctx.beginPath(); ctx.arc(-4, 12, 3, 0, 7); ctx.arc(4, 10, 3, 0, 7); ctx.arc(0, 16, 3, 0, 7); ctx.fill();
    } else if (id === 'flower'){
      ctx.fillStyle = '#ff8fab';
      for (let i = 0; i < 5; i++){ ctx.beginPath(); ctx.arc(Math.cos(i * 1.26) * 10, Math.sin(i * 1.26) * 10, 7, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, 7); ctx.fill();
    } else if (id === 'butterfly'){
      ctx.fillStyle = '#c77dff';
      ctx.beginPath(); ctx.ellipse(-12, -6, 12, 8, -0.4, 0, 7); ctx.ellipse(-12, 6, 10, 7, 0.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#7bdff2';
      ctx.beginPath(); ctx.ellipse(12, -6, 12, 8, 0.4, 0, 7); ctx.ellipse(12, 6, 10, 7, -0.3, 0, 7); ctx.fill();
      ctx.strokeStyle = '#333'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 12); ctx.stroke();
    } else if (id === 'sparkle'){
      ctx.fillStyle = '#ffd60a';
      [[0, 0, 8], [-16, -8, 5], [14, 6, 5], [8, -14, 4]].forEach(p => {
        ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, 7); ctx.fill();
      });
    } else if (id === 'note'){
      ctx.fillStyle = '#333';
      ctx.beginPath(); ctx.ellipse(-4, 10, 8, 6, -0.3, 0, 7); ctx.fill();
      ctx.fillRect(2, -16, 3, 26);
      ctx.beginPath(); ctx.moveTo(5, -16); ctx.lineTo(18, -8); ctx.lineTo(5, -6); ctx.fill();
    } else if (id === 'tree'){
      ctx.fillStyle = '#8d6e4e'; ctx.fillRect(-5, 8, 10, 18);
      ctx.fillStyle = '#2d6a1e';
      ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(20, 12); ctx.lineTo(-20, 12); ctx.closePath(); ctx.fill();
    } else if (id === 'lamp'){
      ctx.fillStyle = '#6b3f2a'; ctx.fillRect(-3, 0, 6, 24); ctx.fillRect(-12, 22, 24, 4);
      ctx.fillStyle = '#ffe0a3'; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(12, 0); ctx.lineTo(8, -18); ctx.lineTo(-8, -18); ctx.fill();
    } else if (id === 'chair'){
      ctx.fillStyle = '#c0894f'; ctx.fillRect(-14, 0, 28, 6); ctx.fillRect(-14, 0, 5, 22); ctx.fillRect(9, 0, 5, 22); ctx.fillRect(-14, -16, 5, 16);
    } else if (id === 'table'){
      ctx.fillStyle = '#c0894f'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 8, 0, 0, 7); ctx.fill();
      ctx.fillRect(-16, 0, 5, 18); ctx.fillRect(11, 0, 5, 18);
    } else {
      ctx.fillStyle = '#c77dff'; ctx.beginPath(); ctx.arc(0, 0, 16, 0, 7); ctx.fill();
    }
  }

  function drawSticker(ctx, item){
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate((item.rot || 0) * Math.PI / 180);
    ctx.scale((item.flip === -1 ? -1 : 1) * (item.scale || 1), (item.scale || 1));
    drawStickerShape(ctx, item.catalog);
    ctx.restore();
  }

  function drawItem(ctx, item){
    if (!item) return;
    if (item.kind === 'char') drawCharacter(ctx, item);
    else drawSticker(ctx, item);
  }

  function drawSelection(ctx, item){
    const b = itemBounds(item);
    ctx.save();
    ctx.strokeStyle = '#222'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
    ctx.strokeRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd60a';
    ctx.fillRect(b.x + b.w - 4, b.y + b.h - 4, 12, 12);
    ctx.restore();
  }

  function drawScene(ctx, scene, w, h, opts){
    w = w || W; h = h || H;
    opts = opts || {};
    ctx.save();
    ctx.scale(w / W, h / H);
    drawBackground(ctx, scene && scene.bg, W, H);
    sortedItems(scene).forEach(it => drawItem(ctx, it));
    const sel = opts.selectedId != null ? findItem(scene, opts.selectedId) : (scene && scene.selectedId ? findItem(scene, scene.selectedId) : null);
    if (sel && opts.handles !== false) drawSelection(ctx, sel);
    ctx.restore();
  }

  function drawTrayIcon(ctx, kind, id, w, h){
    w = w || 64; h = h || 64;
    ctx.fillStyle = '#fffef8'; ctx.fillRect(0, 0, w, h);
    ctx.save();
    if (kind === 'bg'){
      drawBackground(ctx, id, w, h);
    } else {
    ctx.translate(w / 2, h / 2);
    ctx.scale(Math.min(w, h) / 80, Math.min(w, h) / 80);
    if (kind === 'char'){
      drawItem(ctx, { kind: 'char', catalog: id, x: 0, y: 10, scale: 0.7, rot: 0, flip: 1, wear: { outfit: 'sunshine', hair: 'wavy', hat: null, glasses: null, wings: null, bow: null } });
    } else if (kind === 'sticker'){
      drawStickerShape(ctx, id);
    } else if (kind === 'outfit'){
      ctx.fillStyle = outfitColor(id);
      ctx.beginPath(); ctx.moveTo(-12, -8); ctx.lineTo(12, -8); ctx.lineTo(20, 24); ctx.lineTo(-20, 24); ctx.closePath(); ctx.fill();
    } else if (kind === 'hat'){ drawHat(ctx, id); }
    else if (kind === 'glasses'){ drawGlasses(ctx, id); }
    else if (kind === 'wings'){ drawWings(ctx, id); }
    else if (kind === 'bow'){ drawBow(ctx, id, id === 'neckbow'); }
    else if (kind === 'hair'){ drawHair(ctx, id); }
    }
    ctx.restore();
  }

  const SS = {
    W, H, STORAGE_KEY, SCALE_MIN, SCALE_MAX, WEAR_SLOTS,
    BACKGROUNDS, CHARACTERS, OUTFITS, HATS, GLASSES, WINGS, BOWS, HAIR, STICKERS, CATALOGS,
    emptyScene, cloneScene, cloneItem, emptyWear, emptyStore,
    addCharacter, addSticker, applyWear, findItem, select, sortedItems,
    setPos, moveBy, setScale, setRot, flipItem, bringForward, sendBack, deleteItem,
    hitTest, itemBounds, itemSize, cycleSelected, nextId,
    parseStore, serializeStore, countScenes, saveScene, loadScene, deleteSaved,
    drawBackground, drawItem, drawScene, drawTrayIcon, drawStickerShape, byId, clampScale, normRot
  };
  if (typeof module === 'object' && module.exports) module.exports = SS;
  root.SS = SS;
})(typeof globalThis !== 'undefined' ? globalThis : this);
