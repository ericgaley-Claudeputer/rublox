/* Nail Art & Jewelry Studio — original, self-contained engine. */
(function (root) {
  const STORAGE_KEY = 'nailJewelryV1';
  const NAIL_COUNT = 5;
  const UNDO_MAX = 40;

  const SHAPES = [
    { id: 'round', name: 'Round' },
    { id: 'square', name: 'Square' },
    { id: 'almond', name: 'Almond' },
    { id: 'stiletto', name: 'Stiletto' }
  ];
  const FINISHES = [
    { id: 'glossy', name: 'Glossy' },
    { id: 'glitter', name: 'Glitter' },
    { id: 'matte', name: 'Matte' },
    { id: 'chrome', name: 'Chrome' },
    { id: 'ombre', name: 'Ombre' }
  ];
  const PATTERNS = [
    { id: 'none', name: 'Plain' },
    { id: 'polka', name: 'Polka Dots' },
    { id: 'stripes', name: 'Stripes' },
    { id: 'french', name: 'French Tip' },
    { id: 'rainbow', name: 'Rainbow' }
  ];
  const STICKERS = [
    { id: 'heart', name: 'Hearts' },
    { id: 'star', name: 'Stars' },
    { id: 'flower', name: 'Flowers' },
    { id: 'moon', name: 'Moons' },
    { id: 'bow', name: 'Bows' },
    { id: 'rhinestone', name: 'Rhinestones' },
    { id: 'snowflake', name: 'Snowflakes' }
  ];
  const POLISH = [
    { id: 'blush', name: 'Blush', color: '#ff8fab' },
    { id: 'cherry', name: 'Cherry', color: '#ff4d6d' },
    { id: 'peach', name: 'Peach', color: '#ffb4a2' },
    { id: 'sunshine', name: 'Sunshine', color: '#ffd60a' },
    { id: 'mint', name: 'Mint', color: '#80ed99' },
    { id: 'sky', name: 'Sky', color: '#7ad7ff' },
    { id: 'lilac', name: 'Lilac', color: '#c77dff' },
    { id: 'lavender', name: 'Lavender', color: '#9b7ebd' },
    { id: 'cotton', name: 'Cotton', color: '#ffc2d1' },
    { id: 'coral', name: 'Coral', color: '#ff6b6b' },
    { id: 'pearl', name: 'Pearl', color: '#fff6ee' },
    { id: 'midnight', name: 'Midnight', color: '#3d348b' }
  ];
  const BEAD_COLORS = [
    { id: 'pink', name: 'Pink', color: '#ff8fab' },
    { id: 'red', name: 'Red', color: '#ff4d6d' },
    { id: 'orange', name: 'Orange', color: '#ff9f1c' },
    { id: 'yellow', name: 'Yellow', color: '#ffd60a' },
    { id: 'green', name: 'Green', color: '#70e000' },
    { id: 'blue', name: 'Blue', color: '#4d96ff' },
    { id: 'purple', name: 'Purple', color: '#7b2ff7' },
    { id: 'white', name: 'White', color: '#fffef8' },
    { id: 'black', name: 'Black', color: '#333' },
    { id: 'gold', name: 'Gold', color: '#f4d35e' }
  ];
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const CHARMS = [
    { id: 'heart', name: 'Heart' },
    { id: 'star', name: 'Star' },
    { id: 'boba', name: 'Boba' },
    { id: 'unicorn', name: 'Unicorn' },
    { id: 'paw', name: 'Paw' },
    { id: 'flower', name: 'Flower' }
  ];
  const BANDS = [
    { id: 'gold', name: 'Gold', color: '#f4d35e' },
    { id: 'silver', name: 'Silver', color: '#c0c0c8' },
    { id: 'rose', name: 'Rose Gold', color: '#e8a0bf' },
    { id: 'candy', name: 'Candy', color: '#ff8fab' },
    { id: 'mint', name: 'Mint', color: '#80ed99' },
    { id: 'sky', name: 'Sky', color: '#7ad7ff' }
  ];
  const GEMS = [
    { id: 'ruby', name: 'Ruby', color: '#e63946' },
    { id: 'sapphire', name: 'Sapphire', color: '#4361ee' },
    { id: 'emerald', name: 'Emerald', color: '#2ec27e' },
    { id: 'amethyst', name: 'Amethyst', color: '#7b2ff7' },
    { id: 'rose', name: 'Rose Quartz', color: '#ff8fab' },
    { id: 'citrine', name: 'Citrine', color: '#ffd60a' }
  ];
  const FINGER_NAMES = ['Pinky', 'Ring', 'Middle', 'Index', 'Thumb'];
  // Normalized nail beds on the hand canvas (center x/y, size, tilt).
  const NAIL_LAYOUT = [
    // GB-37: nails sit a little lower so the middle nail is no longer cut off at the top
    { x: 0.23, y: 0.235, w: 0.072, h: 0.155, angle: -0.22 },
    { x: 0.345, y: 0.15, w: 0.078, h: 0.175, angle: -0.1 },
    { x: 0.47, y: 0.115, w: 0.082, h: 0.195, angle: 0 },
    { x: 0.595, y: 0.16, w: 0.078, h: 0.175, angle: 0.1 },
    { x: 0.745, y: 0.415, w: 0.09, h: 0.155, angle: 0.72 }
  ];

  function byId(list, id){
    for (let i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function clone(v){
    return JSON.parse(JSON.stringify(v));
  }
  function emptyNail(){
    return { shape: 'round', color: '#f6c7b6', finish: 'glossy', pattern: 'none', stickers: [] };
  }
  function emptyNails(){
    const n = [];
    for (let i = 0; i < NAIL_COUNT; i++) n.push(emptyNail());
    return n;
  }
  function emptyRing(){
    return { band: 'gold', gem: 'ruby' };
  }
  function emptyState(){
    return {
      mode: 'nails',
      jewelryKind: 'bracelet',
      selectedNail: 0,
      applyAll: false,
      color: '#ff8fab',
      shape: 'round',
      finish: 'glossy',
      pattern: 'none',
      sticker: null,
      nails: emptyNails(),
      beads: [],
      selectedBead: -1,
      ring: emptyRing(),
      gallery: [],
      muted: false,
      message: 'Pick a polish and tap Apply!',
      seq: 1,
      undo: []
    };
  }
  function emptyStore(){
    return { v: 1, looks: 0, gallery: [], nails: emptyNails(), beads: [], ring: emptyRing(), muted: false, jewelryKind: 'bracelet' };
  }

  function pushUndo(s){
    const next = clone(s);
    const snap = { nails: clone(s.nails), beads: clone(s.beads), ring: clone(s.ring) };
    next.undo = (s.undo || []).concat([snap]);
    if (next.undo.length > UNDO_MAX) next.undo = next.undo.slice(next.undo.length - UNDO_MAX);
    return next;
  }
  function undo(s){
    const stack = (s && s.undo) || [];
    if (!stack.length){
      const n = clone(s || emptyState());
      n.message = 'Nothing to undo!';
      return n;
    }
    const snap = stack[stack.length - 1];
    const next = clone(s);
    next.nails = clone(snap.nails);
    next.beads = clone(snap.beads);
    next.ring = clone(snap.ring);
    next.undo = stack.slice(0, -1);
    next.selectedBead = Math.min(next.selectedBead, next.beads.length - 1);
    next.message = 'Undone!';
    return next;
  }

  function setMode(s, mode){
    const next = clone(s || emptyState());
    next.mode = mode === 'jewelry' ? 'jewelry' : 'nails';
    next.sticker = next.mode === 'nails' ? next.sticker : null;
    next.message = next.mode === 'nails' ? 'Nail art time!' : 'Let\'s string some beads!';
    return next;
  }
  function setJewelryKind(s, kind){
    const next = clone(s || emptyState());
    next.jewelryKind = (kind === 'necklace' || kind === 'ring' || kind === 'bracelet') ? kind : 'bracelet';
    next.mode = 'jewelry';
    return next;
  }
  function selectNail(s, index){
    const next = clone(s || emptyState());
    const i = Math.max(0, Math.min(NAIL_COUNT - 1, index | 0));
    next.selectedNail = i;
    next.message = FINGER_NAMES[i] + ' finger';
    return next;
  }
  function setApplyAll(s, on){
    const next = clone(s || emptyState());
    next.applyAll = !!on;
    next.message = next.applyAll ? 'Apply to every nail' : 'Apply to one nail';
    return next;
  }
  function setColor(s, color){
    const next = clone(s || emptyState());
    const c = String(color || '').trim();
    if (!/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(c)) {
      next.message = 'Pick a color swatch or a custom hex.';
      return next;
    }
    next.color = c.length === 4 ? ('#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]) : c;
    return next;
  }
  function setShape(s, id){
    const next = clone(s || emptyState());
    if (!byId(SHAPES, id)) { next.message = 'Unknown shape'; return next; }
    next.shape = id;
    return next;
  }
  function setFinish(s, id){
    const next = clone(s || emptyState());
    if (!byId(FINISHES, id)) { next.message = 'Unknown finish'; return next; }
    next.finish = id;
    return next;
  }
  function setPattern(s, id){
    const next = clone(s || emptyState());
    if (!byId(PATTERNS, id)) { next.message = 'Unknown pattern'; return next; }
    next.pattern = id;
    return next;
  }
  function setSticker(s, id){
    const next = clone(s || emptyState());
    if (id == null || id === 'none' || id === '') { next.sticker = null; return next; }
    if (!byId(STICKERS, id)) { next.message = 'Unknown sticker'; return next; }
    next.sticker = id;
    next.message = 'Tap a nail to place a ' + byId(STICKERS, id).name.replace(/s$/, '') + '!';
    return next;
  }

  function targets(s){
    if (s.applyAll) return [0, 1, 2, 3, 4];
    return [Math.max(0, Math.min(NAIL_COUNT - 1, s.selectedNail | 0))];
  }
  function applyPolish(s){
    let next = pushUndo(s || emptyState());
    const list = targets(next);
    list.forEach(i => {
      const nail = next.nails[i];
      nail.color = next.color;
      nail.shape = next.shape;
      nail.finish = next.finish;
      nail.pattern = next.pattern;
    });
    next.message = list.length === 5 ? 'Glam on every nail!' : (FINGER_NAMES[list[0]] + ' nail is ready!');
    return next;
  }
  function placeSticker(s, index, x, y){
    let next = clone(s || emptyState());
    const i = (index == null ? next.selectedNail : index) | 0;
    if (i < 0 || i >= NAIL_COUNT) { next.message = 'Tap a nail first!'; return next; }
    const kind = next.sticker;
    if (!kind || !byId(STICKERS, kind)) { next.message = 'Pick a sticker first!'; return next; }
    next = pushUndo(next);
    const px = Math.max(0.12, Math.min(0.88, x == null ? 0.5 : +x));
    const py = Math.max(0.12, Math.min(0.88, y == null ? 0.45 : +y));
    next.nails[i].stickers.push({ id: kind, x: px, y: py });
    next.selectedNail = i;
    next.message = 'Sticker added!';
    return next;
  }
  function clearNails(s){
    let next = pushUndo(s || emptyState());
    next.nails = emptyNails();
    next.message = 'Nails cleared!';
    return next;
  }
  function clearJewelry(s){
    let next = pushUndo(s || emptyState());
    next.beads = [];
    next.selectedBead = -1;
    next.ring = emptyRing();
    next.message = 'Jewelry cleared!';
    return next;
  }
  function clear(s){
    const cur = s || emptyState();
    return cur.mode === 'jewelry' ? clearJewelry(cur) : clearNails(cur);
  }

  function addBead(s, bead){
    let next = pushUndo(s || emptyState());
    const b = normalizeBead(bead);
    if (!b) { next.message = 'That bead is not in the tray.'; return clone(s || emptyState()); }
    const insertAt = next.selectedBead >= 0 ? next.selectedBead + 1 : next.beads.length;
    next.beads.splice(insertAt, 0, b);
    next.selectedBead = insertAt;
    next.mode = 'jewelry';
    if (next.jewelryKind === 'ring') next.jewelryKind = 'bracelet';
    next.message = b.type === 'letter' ? ('Added the letter ' + b.value + '!') : 'Bead added!';
    return next;
  }
  function addLetter(s, ch){
    const c = String(ch || '').toUpperCase().slice(0, 1);
    return addBead(s, { type: 'letter', value: c });
  }
  function addCharm(s, id){
    return addBead(s, { type: 'charm', value: id });
  }
  function addColorBead(s, id){
    return addBead(s, { type: 'color', value: id });
  }
  function normalizeBead(bead){
    if (!bead) return null;
    if (bead.type === 'letter') {
      const v = String(bead.value || '').toUpperCase().slice(0, 1);
      if (!LETTERS.includes(v)) return null;
      return { type: 'letter', value: v };
    }
    if (bead.type === 'charm') {
      if (!byId(CHARMS, bead.value)) return null;
      return { type: 'charm', value: bead.value };
    }
    if (bead.type === 'color') {
      if (!byId(BEAD_COLORS, bead.value)) return null;
      return { type: 'color', value: bead.value };
    }
    return null;
  }
  function selectBead(s, index){
    const next = clone(s || emptyState());
    const i = index | 0;
    next.selectedBead = (i < 0 || i >= next.beads.length) ? -1 : i;
    return next;
  }
  function removeBead(s, index){
    let next = clone(s || emptyState());
    const i = index == null ? next.selectedBead : (index | 0);
    if (i < 0 || i >= next.beads.length) { next.message = 'Pick a bead to remove.'; return next; }
    next = pushUndo(next);
    next.beads.splice(i, 1);
    next.selectedBead = next.beads.length ? Math.min(i, next.beads.length - 1) : -1;
    next.message = 'Bead removed!';
    return next;
  }
  function moveBead(s, index, dir){
    let next = clone(s || emptyState());
    const i = index == null ? next.selectedBead : (index | 0);
    const j = i + (dir < 0 ? -1 : 1);
    if (i < 0 || i >= next.beads.length || j < 0 || j >= next.beads.length) {
      next.message = 'That bead is already at the end.';
      return next;
    }
    next = pushUndo(next);
    const tmp = next.beads[i];
    next.beads[i] = next.beads[j];
    next.beads[j] = tmp;
    next.selectedBead = j;
    next.message = 'Bead moved!';
    return next;
  }
  function setRingBand(s, id){
    let next = pushUndo(s || emptyState());
    if (!byId(BANDS, id)) { return clone(s || emptyState()); }
    next.ring.band = id;
    next.mode = 'jewelry';
    next.jewelryKind = 'ring';
    next.message = 'Band color set!';
    return next;
  }
  function setRingGem(s, id){
    let next = pushUndo(s || emptyState());
    if (!byId(GEMS, id)) { return clone(s || emptyState()); }
    next.ring.gem = id;
    next.mode = 'jewelry';
    next.jewelryKind = 'ring';
    next.message = 'Gem set!';
    return next;
  }

  function saveLook(s, name){
    const next = clone(s || emptyState());
    const look = {
      id: 'look-' + (next.seq++),
      name: String(name || ('Look ' + next.seq)).slice(0, 32),
      kind: next.mode,
      nails: clone(next.nails),
      beads: clone(next.beads),
      jewelryKind: next.jewelryKind,
      ring: clone(next.ring)
    };
    next.gallery = (next.gallery || []).concat([look]);
    next.message = 'Saved ' + look.name + '!';
    return next;
  }
  function loadLook(s, id){
    const next = clone(s || emptyState());
    const look = (next.gallery || []).find(l => l.id === id);
    if (!look) { next.message = 'That look is not in the gallery.'; return next; }
    const withUndo = pushUndo(next);
    withUndo.nails = clone(look.nails || emptyNails());
    withUndo.beads = clone(look.beads || []);
    withUndo.ring = clone(look.ring || emptyRing());
    withUndo.jewelryKind = look.jewelryKind || 'bracelet';
    if (look.kind === 'jewelry' || look.kind === 'nails') withUndo.mode = look.kind;
    withUndo.selectedBead = -1;
    withUndo.message = 'Loaded ' + look.name + '!';
    return withUndo;
  }
  function deleteLook(s, id){
    const next = clone(s || emptyState());
    next.gallery = (next.gallery || []).filter(l => l.id !== id);
    next.message = 'Look removed.';
    return next;
  }

  function snapshotSave(s){
    s = s || emptyState();
    return {
      v: 1,
      muted: !!s.muted,
      mode: s.mode,
      jewelryKind: s.jewelryKind,
      nails: clone(s.nails),
      beads: clone(s.beads),
      ring: clone(s.ring),
      gallery: clone(s.gallery || []),
      color: s.color,
      shape: s.shape,
      finish: s.finish,
      pattern: s.pattern
    };
  }
  function parseStore(raw){
    try {
      const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!data || data.v !== 1) return emptyStore();
      const gallery = Array.isArray(data.gallery) ? data.gallery : [];
      return {
        v: 1,
        muted: !!data.muted,
        mode: data.mode === 'jewelry' ? 'jewelry' : 'nails',
        jewelryKind: data.jewelryKind || 'bracelet',
        nails: Array.isArray(data.nails) && data.nails.length === NAIL_COUNT ? data.nails.map(normalizeNail) : emptyNails(),
        beads: Array.isArray(data.beads) ? data.beads.map(normalizeBead).filter(Boolean) : [],
        ring: {
          band: byId(BANDS, data.ring && data.ring.band) ? data.ring.band : 'gold',
          gem: byId(GEMS, data.ring && data.ring.gem) ? data.ring.gem : 'ruby'
        },
        gallery: gallery.map(normalizeLook).filter(Boolean),
        looks: gallery.length,
        color: data.color,
        shape: data.shape,
        finish: data.finish,
        pattern: data.pattern
      };
    } catch (e) {
      return emptyStore();
    }
  }
  function normalizeNail(n){
    const d = emptyNail();
    if (!n || typeof n !== 'object') return d;
    d.shape = byId(SHAPES, n.shape) ? n.shape : 'round';
    d.color = typeof n.color === 'string' && /^#/.test(n.color) ? n.color : d.color;
    d.finish = byId(FINISHES, n.finish) ? n.finish : 'glossy';
    d.pattern = byId(PATTERNS, n.pattern) ? n.pattern : 'none';
    d.stickers = Array.isArray(n.stickers) ? n.stickers.filter(st => st && byId(STICKERS, st.id)).map(st => ({
      id: st.id, x: +st.x || 0.5, y: +st.y || 0.45
    })) : [];
    return d;
  }
  function normalizeLook(l){
    if (!l || typeof l !== 'object') return null;
    return {
      id: String(l.id || 'look'),
      name: String(l.name || 'Look').slice(0, 32),
      kind: l.kind === 'jewelry' ? 'jewelry' : 'nails',
      nails: Array.isArray(l.nails) ? l.nails.map(normalizeNail) : emptyNails(),
      beads: Array.isArray(l.beads) ? l.beads.map(normalizeBead).filter(Boolean) : [],
      jewelryKind: l.jewelryKind || 'bracelet',
      ring: l.ring && typeof l.ring === 'object' ? {
        band: byId(BANDS, l.ring.band) ? l.ring.band : 'gold',
        gem: byId(GEMS, l.ring.gem) ? l.ring.gem : 'ruby'
      } : emptyRing()
    };
  }
  function serializeStore(store){
    return JSON.stringify(store || emptyStore());
  }
  function applySave(s, raw){
    const data = parseStore(raw);
    const next = clone(s || emptyState());
    next.muted = data.muted;
    next.mode = data.mode;
    next.jewelryKind = data.jewelryKind;
    next.nails = data.nails;
    next.beads = data.beads;
    next.ring = data.ring;
    next.gallery = data.gallery;
    if (data.color) next.color = data.color;
    if (data.shape) next.shape = data.shape;
    if (data.finish) next.finish = data.finish;
    if (data.pattern) next.pattern = data.pattern;
    next.undo = [];
    return next;
  }
  function statsFromStore(raw){
    const data = parseStore(raw);
    const n = (data.gallery || []).length;
    return { looks: n };
  }
  function toggleMute(s){
    const next = clone(s || emptyState());
    next.muted = !next.muted;
    next.message = next.muted ? 'Sound off' : 'Sound on';
    return next;
  }

  function hitNail(px, py, w, h){
    w = w || 800; h = h || 420;
    let best = -1, bestD = 1e9;
    for (let i = 0; i < NAIL_LAYOUT.length; i++){
      const L = NAIL_LAYOUT[i];
      const cx = L.x * w, cy = L.y * h;
      const dx = (px - cx) / (L.w * w * 0.7);
      const dy = (py - cy) / (L.h * h * 0.7);
      const d = dx * dx + dy * dy;
      if (d < 1 && d < bestD) { bestD = d; best = i; }
    }
    return best;
  }
  function nailLayoutAt(i, w, h){
    const L = NAIL_LAYOUT[i] || NAIL_LAYOUT[0];
    return { x: L.x * w, y: L.y * h, w: L.w * w, h: L.h * h, angle: L.angle };
  }

  function nailPath(ctx, shape, w, h){
    const hw = w / 2, hh = h / 2;
    ctx.beginPath();
    if (shape === 'square'){
      const r = Math.min(hw, hh) * 0.18;
      const x = -hw, y = -hh, bw = w, bh = h;
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + bw - r, y);
      ctx.quadraticCurveTo(x + bw, y, x + bw, y + r);
      ctx.lineTo(x + bw, y + bh - r);
      ctx.quadraticCurveTo(x + bw, y + bh, x + bw - r, y + bh);
      ctx.lineTo(x + r, y + bh);
      ctx.quadraticCurveTo(x, y + bh, x, y + bh - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
    } else if (shape === 'almond'){
      ctx.moveTo(0, -hh);
      ctx.bezierCurveTo(hw * 0.95, -hh * 0.4, hw, hh * 0.3, 0, hh);
      ctx.bezierCurveTo(-hw, hh * 0.3, -hw * 0.95, -hh * 0.4, 0, -hh);
    } else if (shape === 'stiletto'){
      ctx.moveTo(0, -hh);
      ctx.bezierCurveTo(hw * 0.55, -hh * 0.25, hw * 0.95, hh * 0.25, 0, hh);
      ctx.bezierCurveTo(-hw * 0.95, hh * 0.25, -hw * 0.55, -hh * 0.25, 0, -hh);
    } else {
      ctx.ellipse(0, 0, hw * 0.92, hh, 0, 0, 7);
    }
    ctx.closePath();
  }
  function fillPattern(ctx, pattern, color, w, h){
    if (pattern === 'polka'){
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      for (let y = -h / 2 + 4; y < h / 2; y += 8)
        for (let x = -w / 2 + 4; x < w / 2; x += 8){
          ctx.beginPath(); ctx.arc(x, y, 1.7, 0, 7); ctx.fill();
        }
    } else if (pattern === 'stripes'){
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.2;
      for (let x = -w; x < w; x += 6){
        ctx.beginPath(); ctx.moveTo(x, -h); ctx.lineTo(x + h, h); ctx.stroke();
      }
    } else if (pattern === 'french'){
      ctx.fillStyle = '#fffef8';
      ctx.beginPath();
      ctx.ellipse(0, -h * 0.32, w * 0.42, h * 0.22, 0, 0, 7);
      ctx.fill();
    } else if (pattern === 'rainbow'){
      const cols = ['#ff4d6d', '#ff9f1c', '#ffd60a', '#70e000', '#4d96ff', '#7b2ff7'];
      const band = h / cols.length;
      cols.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(-w / 2, -h / 2 + i * band, w, band + 1);
      });
    }
  }
  function fillFinish(ctx, finish, color, w, h, seed){
    if (finish === 'matte'){
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(-w / 2, -h / 2, w, h);
    } else if (finish === 'glossy'){
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.ellipse(-w * 0.15, -h * 0.25, w * 0.18, h * 0.28, -0.4, 0, 7); ctx.fill();
    } else if (finish === 'chrome'){
      const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
      g.addColorStop(0, 'rgba(255,255,255,0.8)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.05)');
      g.addColorStop(0.55, 'rgba(0,0,0,0.2)');
      g.addColorStop(1, 'rgba(255,255,255,0.55)');
      ctx.fillStyle = g;
      ctx.fillRect(-w / 2, -h / 2, w, h);
    } else if (finish === 'ombre'){
      const g = ctx.createLinearGradient(0, h / 2, 0, -h / 2);
      g.addColorStop(0, color);
      g.addColorStop(1, '#fffef8');
      ctx.fillStyle = g;
      ctx.fillRect(-w / 2, -h / 2, w, h);
    } else if (finish === 'glitter'){
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath(); ctx.ellipse(-w * 0.12, -h * 0.2, w * 0.14, h * 0.2, -0.3, 0, 7); ctx.fill();
      let r = ((seed + 1) * 9973) >>> 0;
      for (let i = 0; i < 16; i++){
        r = (Math.imul(r, 1664525) + 1013904223) >>> 0;
        const x = ((r % 1000) / 1000 - 0.5) * w * 0.75;
        const y = ((((r / 1000) | 0) % 1000) / 1000 - 0.5) * h * 0.75;
        ctx.fillStyle = i % 3 === 0 ? '#fff' : (i % 3 === 1 ? '#ffd60a' : '#c0f0ff');
        ctx.beginPath(); ctx.arc(x, y, i % 4 === 0 ? 1.8 : 1.1, 0, 7); ctx.fill();
      }
    }
  }
  function drawStickerIcon(ctx, id, s){
    s = s || 1;
    ctx.save(); ctx.scale(s, s);
    if (id === 'heart'){
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath(); ctx.moveTo(0, 5);
      ctx.bezierCurveTo(-8, -1, -7, -8, 0, -4);
      ctx.bezierCurveTo(7, -8, 8, -1, 0, 5); ctx.fill();
    } else if (id === 'star'){
      ctx.fillStyle = '#ffd60a';
      ctx.beginPath();
      for (let i = 0; i < 5; i++){
        const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
        const b = a + Math.PI / 5;
        ctx.lineTo(Math.cos(a) * 7, Math.sin(a) * 7);
        ctx.lineTo(Math.cos(b) * 3, Math.sin(b) * 3);
      }
      ctx.closePath(); ctx.fill();
    } else if (id === 'flower'){
      ctx.fillStyle = '#ff8fab';
      for (let i = 0; i < 5; i++){
        const a = i * Math.PI * 2 / 5;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 4, Math.sin(a) * 4, 3.2, 2.4, a, 0, 7); ctx.fill();
      }
      ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, 7); ctx.fill();
    } else if (id === 'moon'){
      ctx.fillStyle = '#c0c0c8';
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, 7); ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(3, -1, 5, 0, 7); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    } else if (id === 'bow'){
      ctx.fillStyle = '#c77dff';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-8, -5); ctx.lineTo(-8, 5); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(8, -5); ctx.lineTo(8, 5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#9b5de5'; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, 7); ctx.fill();
    } else if (id === 'rhinestone'){
      ctx.fillStyle = '#e0f7ff';
      ctx.beginPath();
      ctx.moveTo(0, -6); ctx.lineTo(5, 0); ctx.lineTo(0, 6); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(80,140,200,0.6)'; ctx.lineWidth = 0.8; ctx.stroke();
    } else if (id === 'snowflake'){
      // GB-37: frosty six-point snowflake
      ctx.lineCap = 'round';
      [['#4ea8de', 3], ['#ffffff', 1.6]].forEach(pen => {
        ctx.strokeStyle = pen[0]; ctx.lineWidth = pen[1];
        for (let i = 0; i < 3; i++){
          const a = i * Math.PI / 3;
          ctx.beginPath(); ctx.moveTo(-Math.cos(a) * 6, -Math.sin(a) * 6); ctx.lineTo(Math.cos(a) * 6, Math.sin(a) * 6); ctx.stroke();
        }
      });
      ctx.fillStyle = '#7ad7ff'; ctx.beginPath(); ctx.arc(0, 0, 1.8, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  function drawNail(ctx, nail, x, y, w, h, angle, selected){
    nail = nail || emptyNail();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle || 0);
    nailPath(ctx, nail.shape, w, h);
    ctx.fillStyle = '#f3c1b0';
    ctx.fill();
    ctx.save();
    nailPath(ctx, nail.shape, w, h);
    ctx.clip();
    if (nail.finish === 'ombre'){
      const g = ctx.createLinearGradient(0, h / 2, 0, -h / 2);
      g.addColorStop(0, nail.color || '#ff8fab');
      g.addColorStop(1, '#fffef8');
      ctx.fillStyle = g;
    } else ctx.fillStyle = nail.color || '#ff8fab';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    fillPattern(ctx, nail.pattern, nail.color, w, h);
    fillFinish(ctx, nail.finish, nail.color, w, h, (x * 13 + y * 7) | 0);
    (nail.stickers || []).forEach(st => {
      ctx.save();
      ctx.translate((st.x - 0.5) * w * 0.8, (st.y - 0.5) * h * 0.8);
      drawStickerIcon(ctx, st.id, Math.min(w, h) / 18);
      ctx.restore();
    });
    ctx.restore();
    ctx.strokeStyle = selected ? '#7b2ff7' : 'rgba(80,40,40,0.35)';
    ctx.lineWidth = selected ? 3 : 1.2;
    nailPath(ctx, nail.shape, w, h);
    ctx.stroke();
    ctx.restore();
  }

  function drawHand(ctx, state, w, h){
    w = w || 800; h = h || 420;
    const skin = '#f6c7b6', skin2 = '#f0b09a';
    const finger = (baseX, baseY, tipX, tipY, thick) => {
      ctx.fillStyle = skin;
      ctx.strokeStyle = 'rgba(180,110,90,0.22)'; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(baseX - thick, baseY);
      ctx.quadraticCurveTo((baseX + tipX) / 2 - thick * 0.85, (baseY + tipY) / 2, tipX - thick * 0.62, tipY + 6);
      ctx.quadraticCurveTo(tipX, tipY - 6, tipX + thick * 0.62, tipY + 6);
      ctx.quadraticCurveTo((baseX + tipX) / 2 + thick * 0.85, (baseY + tipY) / 2, baseX + thick, baseY);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    };
    finger(w * 0.27, h * 0.55, w * 0.23, h * 0.26, 15);
    finger(w * 0.37, h * 0.52, w * 0.345, h * 0.175, 17);
    finger(w * 0.47, h * 0.50, w * 0.47, h * 0.135, 18);
    finger(w * 0.57, h * 0.52, w * 0.595, h * 0.185, 17);
    // thumb
    finger(w * 0.62, h * 0.68, w * 0.76, h * 0.385, 18);
    // palm + wrist on top of finger bases
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.moveTo(w * 0.22, h * 0.98);
    ctx.lineTo(w * 0.2, h * 0.72);
    ctx.quadraticCurveTo(w * 0.22, h * 0.54, w * 0.34, h * 0.5);
    ctx.quadraticCurveTo(w * 0.48, h * 0.46, w * 0.62, h * 0.52);
    ctx.quadraticCurveTo(w * 0.72, h * 0.58, w * 0.74, h * 0.72);
    ctx.quadraticCurveTo(w * 0.76, h * 0.9, w * 0.62, h * 0.98);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = skin2;
    ctx.beginPath(); ctx.ellipse(w * 0.46, h * 0.72, w * 0.13, h * 0.1, 0.12, 0, 7); ctx.fill();
    // cute wrist cuff
    ctx.fillStyle = '#ffd6e8';
    ctx.beginPath(); ctx.ellipse(w * 0.42, h * 0.96, w * 0.2, 14, 0, Math.PI, 0, true); ctx.fill();
    ctx.strokeStyle = '#ff8fab'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(w * 0.42, h * 0.96, w * 0.2, 14, 0, Math.PI, 0, true); ctx.stroke();

    const nails = (state && state.nails) || emptyNails();
    const sel = state && state.selectedNail;
    NAIL_LAYOUT.forEach((L, i) => {
      drawNail(ctx, nails[i], L.x * w, L.y * h, L.w * w, L.h * h, L.angle, sel === i);
    });
  }

  function drawCharm(ctx, id, s){
    s = s || 1;
    ctx.save(); ctx.scale(s, s);
    if (id === 'heart' || id === 'star' || id === 'flower'){
      drawStickerIcon(ctx, id, 1.15);
    } else if (id === 'boba'){
      ctx.fillStyle = '#d4a373'; ctx.fillRect(-5, -2, 10, 11);
      ctx.fillStyle = '#fff3'; ctx.fillRect(-4, 0, 8, 4);
      ctx.fillStyle = '#5d3a1f';
      ctx.beginPath(); ctx.arc(-2, 6, 1.5, 0, 7); ctx.arc(2, 6, 1.5, 0, 7); ctx.fill();
      ctx.strokeStyle = '#ff8fab'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(2, -2); ctx.lineTo(5, -9); ctx.stroke();
    } else if (id === 'unicorn'){
      ctx.fillStyle = '#fff6ee';
      ctx.beginPath(); ctx.arc(0, 1, 6, 0, 7); ctx.fill();
      ctx.fillStyle = '#c77dff';
      ctx.beginPath(); ctx.moveTo(-1, -5); ctx.lineTo(0, -13); ctx.lineTo(2, -5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff8fab';
      ctx.beginPath(); ctx.moveTo(4, -2); ctx.lineTo(9, -6); ctx.lineTo(5, 2); ctx.fill();
      ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(2, 0, 1, 0, 7); ctx.fill();
    } else if (id === 'paw'){
      ctx.fillStyle = '#c0894f';
      ctx.beginPath(); ctx.arc(0, 3, 5, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(-5, -3, 2.4, 0, 7); ctx.arc(0, -5, 2.4, 0, 7); ctx.arc(5, -3, 2.4, 0, 7); ctx.arc(5.5, 2, 2.1, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  function drawBead(ctx, bead, x, y, selected){
    ctx.save(); ctx.translate(x, y);
    if (bead.type === 'color'){
      ctx.fillStyle = (byId(BEAD_COLORS, bead.value) || {}).color || '#ff8fab';
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(-3, -3, 3, 0, 7); ctx.fill();
    } else if (bead.type === 'letter'){
      ctx.fillStyle = '#fffef8';
      ctx.strokeStyle = '#5d3a4a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-10, -10, 20, 20, 4) : ctx.rect(-10, -10, 20, 20);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3d2a1f'; ctx.font = '700 13px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(bead.value, 0, 1);
    } else if (bead.type === 'charm'){
      ctx.fillStyle = '#ffd60a';
      ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill();
      drawCharm(ctx, bead.value, 1.1);
    }
    if (selected){
      ctx.strokeStyle = '#7b2ff7'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.stroke();
    }
    ctx.restore();
  }
  function stringPoint(kind, t, w, h){
    let x0, y0, x1, y1, x2, y2;
    if (kind === 'necklace'){
      x0 = w * 0.12; y0 = h * 0.18; x1 = w * 0.5; y1 = h * 0.85; x2 = w * 0.88; y2 = h * 0.18;
    } else {
      x0 = w * 0.1; y0 = h * 0.45; x1 = w * 0.5; y1 = h * 0.82; x2 = w * 0.9; y2 = h * 0.45;
    }
    const u = 1 - t;
    return { x: u * u * x0 + 2 * u * t * x1 + t * t * x2, y: u * u * y0 + 2 * u * t * y1 + t * t * y2 };
  }
  function drawString(ctx, state, w, h, kind){
    const beads = (state && state.beads) || [];
    const isNeck = kind === 'necklace';
    ctx.strokeStyle = '#d4a373'; ctx.lineWidth = 3;
    ctx.beginPath();
    if (isNeck){
      ctx.moveTo(w * 0.12, h * 0.18);
      ctx.quadraticCurveTo(w * 0.5, h * 0.85, w * 0.88, h * 0.18);
    } else {
      ctx.moveTo(w * 0.1, h * 0.45);
      ctx.quadraticCurveTo(w * 0.5, h * 0.82, w * 0.9, h * 0.45);
    }
    ctx.stroke();
    beads.forEach((b, i) => {
      const t = beads.length === 1 ? 0.5 : i / (beads.length - 1);
      const p = stringPoint(kind, t, w, h);
      drawBead(ctx, b, p.x, p.y, state && state.selectedBead === i);
    });
    if (!beads.length){
      ctx.fillStyle = '#5d3a4a'; ctx.font = '700 16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Add beads from the tray!', w / 2, h * 0.48);
    }
  }
  function drawRing(ctx, state, x, y, s){
    s = s || 1;
    const ring = (state && state.ring) || emptyRing();
    const band = (byId(BANDS, ring.band) || BANDS[0]).color;
    const gem = (byId(GEMS, ring.gem) || GEMS[0]).color;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = band; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.ellipse(0, 10, 46, 20, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(-8, 4, 20, 8, -0.3, 0, 3); ctx.stroke();
    ctx.fillStyle = gem;
    ctx.beginPath();
    ctx.moveTo(0, -28); ctx.lineTo(16, -8); ctx.lineTo(0, 8); ctx.lineTo(-16, -8);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.moveTo(-4, -20); ctx.lineTo(2, -16); ctx.lineTo(-6, -10); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function drawJewelry(ctx, state, w, h){
    w = w || 800; h = h || 420;
    const kind = (state && state.jewelryKind) || 'bracelet';
    if (kind === 'ring') drawRing(ctx, state, w * 0.5, h * 0.5, 2.2);
    else drawString(ctx, state, w, h, kind);
  }
  function hitBead(state, px, py, w, h){
    w = w || 800; h = h || 420;
    const kind = (state && state.jewelryKind) || 'bracelet';
    if (kind === 'ring') return -1;
    const beads = (state && state.beads) || [];
    const hh = h * 0.92;
    for (let i = 0; i < beads.length; i++){
      const t = beads.length === 1 ? 0.5 : i / (beads.length - 1);
      const p = stringPoint(kind, t, w, hh);
      const dx = px - p.x, dy = py - p.y;
      if (dx * dx + dy * dy <= 18 * 18) return i;
    }
    return -1;
  }
  function drawStudio(ctx, state, w, h){
    w = w || 800; h = h || 420;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#ffe5f1'); sky.addColorStop(1, '#e0f0ff');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // vanity table
    ctx.fillStyle = '#f7d6c8'; ctx.fillRect(0, h * 0.86, w, h * 0.14);
    ctx.fillStyle = '#e8c4b8'; ctx.fillRect(0, h * 0.86, w, 8);
    if (state && state.mode === 'jewelry') drawJewelry(ctx, state, w, h * 0.92);
    else drawHand(ctx, state, w, h * 0.96);
  }
  function drawTrayIcon(ctx, kind, id, w, h){
    w = w || 64; h = h || 48;
    ctx.fillStyle = '#fffef8'; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.translate(w / 2, h / 2);
    if (kind === 'shape'){
      ctx.fillStyle = '#ff8fab';
      nailPath(ctx, id, 22, 30); ctx.fill();
    } else if (kind === 'color' || kind === 'polish'){
      const c = (byId(POLISH, id) || byId(BEAD_COLORS, id) || { color: id }).color || id;
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); ctx.fill();
    } else if (kind === 'finish'){
      ctx.fillStyle = '#ff8fab';
      nailPath(ctx, 'round', 22, 30); ctx.fill();
      ctx.save(); nailPath(ctx, 'round', 22, 30); ctx.clip();
      fillFinish(ctx, id, '#ff8fab', 22, 30, 3); ctx.restore();
    } else if (kind === 'pattern'){
      ctx.fillStyle = '#c77dff';
      nailPath(ctx, 'round', 22, 30); ctx.fill();
      ctx.save(); nailPath(ctx, 'round', 22, 30); ctx.clip();
      fillPattern(ctx, id, '#c77dff', 22, 30); ctx.restore();
    } else if (kind === 'sticker'){
      drawStickerIcon(ctx, id, 2.1);
    } else if (kind === 'charm'){
      drawCharm(ctx, id, 2);
    } else if (kind === 'letter'){
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#5d3a4a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.rect(-12, -12, 24, 24); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3d2a1f'; ctx.font = '700 16px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(id, 0, 1);
    } else if (kind === 'band'){
      ctx.strokeStyle = (byId(BANDS, id) || BANDS[0]).color; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(0, 2, 14, 8, 0, 0, 7); ctx.stroke();
    } else if (kind === 'gem'){
      ctx.fillStyle = (byId(GEMS, id) || GEMS[0]).color;
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(10, 0); ctx.lineTo(0, 12); ctx.lineTo(-10, 0); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  const NJ = {
    STORAGE_KEY, NAIL_COUNT, UNDO_MAX, SHAPES, FINISHES, PATTERNS, STICKERS, POLISH,
    BEAD_COLORS, LETTERS, CHARMS, BANDS, GEMS, FINGER_NAMES, NAIL_LAYOUT,
    byId, emptyState, emptyStore, emptyNail, emptyNails, emptyRing,
    setMode, setJewelryKind, selectNail, setApplyAll, setColor, setShape, setFinish, setPattern, setSticker,
    applyPolish, placeSticker, undo, clear, clearNails, clearJewelry,
    addBead, addLetter, addCharm, addColorBead, selectBead, removeBead, moveBead,
    setRingBand, setRingGem, saveLook, loadLook, deleteLook, toggleMute,
    snapshotSave, parseStore, serializeStore, applySave, statsFromStore,
    hitNail, hitBead, nailLayoutAt, drawStudio, drawHand, drawJewelry, drawRing, drawNail,
    drawBead, drawCharm, drawStickerIcon, drawTrayIcon
  };
  if (typeof module === 'object' && module.exports) module.exports = NJ;
  root.NJ = NJ;
})(typeof globalThis !== 'undefined' ? globalThis : this);
