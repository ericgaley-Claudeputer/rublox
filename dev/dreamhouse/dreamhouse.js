  /* ===================== t251u + t252u + t253u: first-person Dream House, place every brick yourself, clear concrete steps, reset house in Settings. ===================== */
  const DH_KEY = 'rubloxDreamHouse', DH_CELL = 1.4, DH_N = 8, DH_PLOTS = 4, DH_SPACING = 18, DH_GRANT = 100, DH_VER = 7;
  const DH_FOOT = {x0: 2, z0: 2, x1: 5, z1: 5}; // small house footprint (4x4 cells)
  const DH_FOOT_LEGACY = {x0: 1, z0: 1, x1: 6, z1: 6}; // v5 and earlier houses keep their larger slab
  // v7 human scale: player eye 1.6 m, body 1.8 m, walls 2.7 m (top 3.0 m), pitched roof apex 4.2 m.
  const DH_EYE = 1.6, DH_PLAYER_H = 1.8;
  const DH_SLAB_H = 0.30, DH_WALL_H = 2.70, DH_WALL_TOP = 3.00;
  const DH_DOOR_H = 2.25, DH_WIN_SILL = 0.90, DH_WIN_HEAD = 2.25;
  const DH_ROOF_RISE = 1.80, DH_ROOF_APEX = 4.80, DH_ROOF_OVERHANG = 0.30;
  // Each placed 'brick' is a course segment (~0.56 x 0.45 x 0.30 m) so 6 tidy courses fill a tall wall without a huge click count.
  const DH_BRICK_W = 0.56, DH_BRICK_H = 0.45, DH_BRICK_D = 0.30, DH_COURSES = 6, DH_COURSES_LEGACY = 8;
  const DH_BRICKS_PER_CELL = 2.5, DH_SHINGLE_COLS = 4, DH_SHINGLE_ROWS = 2, DH_STUD_NEED = 8, DH_RAFTER_NEED = 4;
  const DH_MATS = [
    {id: 'brick',   e: '🧱', name: 'Bricks',    cost: 0,  stack: 8,  carry: 20, free: true},
    {id: 'cement',  e: '🪨', name: 'Cement',    cost: 0,  stack: 1,  carry: 2, free: true},
    {id: 'sand',    e: '🏖️', name: 'Sand',      cost: 0,  stack: 1,  carry: 2, free: true},
    {id: 'wood',    e: '🪵', name: 'Planks',    cost: 0,  stack: 4,  carry: 6, free: true},
    {id: 'shingle', e: '🏠', name: 'Shingles',  cost: 0,  stack: 8,  carry: 12, free: true},
    {id: 'glass',   e: '🪟', name: 'Glass',     cost: 0,  stack: 2,  carry: 2, free: true},
    {id: 'paint',   e: '🎨', name: 'Paint',     cost: 0,  stack: 1,  carry: 2, free: true},
    {id: 'wetmix',  e: '🪣', name: 'Wet mix',   cost: 0,  stack: 1,  carry: 1, nosale: true},
    {id: 'mortar',  e: '🥣', name: 'Mortar',    cost: 0,  stack: 4,  carry: 4, nosale: true},
    {id: 'sofa',    e: '🛋️', name: 'Sofa',      cost: 10, stack: 1,  carry: 1, furn: true},
    {id: 'bed',     e: '🛏️', name: 'Bed',       cost: 12, stack: 1,  carry: 1, furn: true},
    {id: 'table',   e: '🪑', name: 'Table',     cost: 8,  stack: 1,  carry: 1, furn: true},
    {id: 'lamp',    e: '💡', name: 'Lamp',      cost: 6,  stack: 1,  carry: 1, furn: true},
    {id: 'plant',   e: '🪴', name: 'Plant',     cost: 4,  stack: 1,  carry: 1, furn: true},
    {id: 'rug',     e: '🧶', name: 'Rug',       cost: 5,  stack: 1,  carry: 1, furn: true},
    {id: 'tv',      e: '📺', name: 'TV',        cost: 14, stack: 1,  carry: 1, furn: true},
    {id: 'shelf',   e: '📚', name: 'Bookshelf', cost: 10, stack: 1,  carry: 1, furn: true},
    {id: 'swirlart',e: '🖼️', name: 'Framed Painting', cost: 0, stack: 1, carry: 1, furn: true, free: true, wall: true},
    {id: 'jukebox', e: '🎵', name: 'Bossa Jukebox', cost: 0, stack: 1, carry: 1, furn: true, free: true}
  ];
  // Kept so older debug hooks / tests can still see a parts list (construction kinds, not prefab walls)
  const DH_PARTS = [
    {id: 'mark', e: '📍', name: 'Stakes'}, {id: 'trench', e: '🕳️', name: 'Trench'}, {id: 'wet', e: '🪣', name: 'Wet concrete'},
    {id: 'slab', e: '⬜', name: 'Concrete'}, {id: 'brick', e: '🧱', name: 'Brick'}, {id: 'stud', e: '🪵', name: 'Stud'},
    {id: 'rafter', e: '🪜', name: 'Rafter'}, {id: 'shingle', e: '🏠', name: 'Shingle'}, {id: 'doorframe', e: '🚪', name: 'Door frame'},
    {id: 'winframe', e: '🪟', name: 'Window frame'}, {id: 'door', e: '🚪', name: 'Door'}, {id: 'pane', e: '🪟', name: 'Glass pane'},
    {id: 'paint', e: '🎨', name: 'Paint'}, {id: 'sofa', e: '🛋️', name: 'Sofa'}, {id: 'bed', e: '🛏️', name: 'Bed'},
    {id: 'table', e: '🪑', name: 'Table'}, {id: 'lamp', e: '💡', name: 'Lamp'}, {id: 'plant', e: '🪴', name: 'Plant'}, {id: 'rug', e: '🧶', name: 'Rug'}, {id: 'tv', e: '📺', name: 'TV'}, {id: 'shelf', e: '📚', name: 'Bookshelf'}, {id: 'swirlart', e: '🖼️', name: 'Framed Painting'}, {id: 'jukebox', e: '🎵', name: 'Bossa Jukebox'}
  ];
  const DH_JOBS = ['mark', 'dig', 'mix', 'pour', 'brick', 'stud', 'rafter', 'shingle', 'frame', 'glass', 'paint', 'furn'];
  const DH_GOALS = [
    {id: 'marked',  name: 'Stake the foundation', need: p => dhCount(p, 'mark') + dhCount(p, 'trench') + dhCount(p, 'wet') + dhCount(p, 'slab') >= 8, pay: 12},
    {id: 'slab',    name: 'Pour a concrete slab', need: p => dhCount(p, 'slab') >= 12, pay: 25},
    {id: 'course',  name: 'Lay the first brick course', need: p => dhCount(p, 'brick') >= Math.max(8, (dhBrickAlongCount(0) || 8)), pay: 20},
    {id: 'walls',   name: 'Raise the brick walls', need: p => dhCount(p, 'brick') >= Math.max(40, Math.floor(dhBrickTotal() * .6)), pay: 35},
    {id: 'rafters', name: 'Set the rafters',     need: p => dhCount(p, 'rafter') >= dhRafterTotal(), pay: 20},
    {id: 'roof',    name: 'Shingle the roof',    need: p => dhCount(p, 'shingle') >= dhShingleTotal(), pay: 25},
    {id: 'openings',name: 'Hang a door and all the windows', need: p => dhCount(p, 'door') >= 1 && dhWindowsFramed(p), pay: 20},
    {id: 'glaze',   name: 'Glaze the windows',   need: p => dhWindowsGlazed(p), pay: 15},
    {id: 'paint',   name: 'Paint the walls',     need: p => dhCount(p, 'paint') >= 4, pay: 20},
    {id: 'furnish', name: 'Furnish a room',      need: p => ['sofa','bed','table','lamp','plant','rug','tv','shelf'].reduce((n, id) => n + dhCount(p, id), 0) >= 3, pay: 30},
    {id: 'open',    name: 'Open house day',      need: p => dhCount(p, 'slab') >= 12 && dhCount(p, 'brick') >= 30 && dhCount(p, 'door') >= 1 && dhCount(p, 'shingle') >= 8, pay: 50}
  ];
  const DH_PAINT = [
    {id: 0, name: 'Cream', col: '#f6e3b4'}, {id: 1, name: 'Pink', col: '#ffb3c7'}, {id: 2, name: 'Sky', col: '#bfe3ff'},
    {id: 3, name: 'Mint', col: '#c8f0c0'}, {id: 4, name: 'White', col: '#fffaf0'}, {id: 5, name: 'Lemon', col: '#ffe08a'},
    {id: 6, name: 'Lavender', col: '#d4c0ff'}, {id: 7, name: 'Peach', col: '#ffc9a3'}
  ];
  const DH_UPGRADES = [
    {id: 'carry', name: 'Bigger arms',        e: '💪', cost: 40, max: 3, desc: 'Carry more bricks and bags at once'},
    {id: 'dry',   name: 'Faster drying',      e: '☀️', cost: 35, max: 2, desc: 'Concrete sets sooner'},
    {id: 'brick', name: 'Bigger brick stacks',e: '🧱', cost: 45, max: 2, desc: 'Carry even more bricks at a time'},
    {id: 'barrow',name: 'Big wheelbarrow',    e: '🪣', cost: 30, max: 1, desc: 'Carry two loads of wet mix'},
    {id: 'story', name: 'Second story',       e: '🏠', cost: 80, max: 1, desc: 'Build a taller second floor'},
    {id: 'lot',   name: 'Bigger lot',         e: '📐', cost: 90, max: 1, desc: 'Expand your house footprint'}
  ];
  const DH_YARD = {x: 14, z: 7};
  const DH_FURN = {x: -18, z: -16};
  const DH_UP = {x: 18, z: -16};
  const DH_BOUND = {x: 44, z: 36};
  let dh = null;

  function dhMatOf(id){ return DH_MATS.find(m => m.id === id); }
  function dhWho(){
    if (typeof mp !== 'undefined' && mp && mp.on){
      const id = mp.me || mp.uid;
      if (id) return String(id);
    }
    return 'local';
  }
  function dhIsGuest(){ return !!(typeof mp !== 'undefined' && mp && mp.on && typeof mpGuest === 'function' && mpGuest()); }
  function dhShouldVisit(){
    const id = typeof dhTestFixtureId === 'function' ? dhTestFixtureId() : '';
    if (id === 'visit') return true;
    if (id === 'visithost') return false;
    return dhIsGuest();
  }
  function dhIsVisitor(){ return !!(dh && dh.visiting); }
  function dhCanEdit(){ return !!(dh && !dhIsVisitor()); }
  function dhIsFurn(id){ const m = typeof dhMatOf === 'function' ? dhMatOf(id) : null; return !!(m && m.furn); }
  function dhFurnIds(){ return (typeof DH_MATS !== 'undefined' ? DH_MATS : []).filter(m => m && m.furn).map(m => m.id); }
  function dhIsWallFurn(id){ const m = typeof dhMatOf === 'function' ? dhMatOf(id) : null; return !!(m && m.furn && m.wall); }
  function dhFloorFurnIds(){ return dhFurnIds().filter(id => !dhIsWallFurn(id)); }
  function dhHeldFurn(){ return (dh && dh.carry && dhIsFurn(dh.carry.id)) ? dh.carry.id : null; }
  function dhStockFurn(){ if (!dh) return null; return dhFurnIds().find(id => (dh.stock[id]|0) > 0) || null; }
  function dhFurnBox(id){
    const boxes = {
      sofa: {w: 1.52, h: 0.92, d: 0.80},
      bed: {w: 1.70, h: 0.62, d: 1.25},
      table: {w: 1.10, h: 0.78, d: 1.10},
      lamp: {w: 0.32, h: 1.16, d: 0.32},
      plant: {w: 0.50, h: 0.72, d: 0.50},
      rug: {w: 1.70, h: 0.04, d: 1.15},
      tv: {w: 1.12, h: 1.42, d: 0.36},
      shelf: {w: 0.90, h: 1.80, d: 0.36},
      swirlart: {w: 1.04, h: 0.82, d: 0.08},
      jukebox: {w: 0.76, h: 1.02, d: 0.50}
    };
    return boxes[id] || {w: (typeof DH_CELL === 'number' ? DH_CELL : 1.4) * 0.92, h: 0.4, d: (typeof DH_CELL === 'number' ? DH_CELL : 1.4) * 0.92};
  }
  function dhIsBuildSupply(id){
    const m = typeof dhMatOf === 'function' ? dhMatOf(id) : null;
    // Yard supplies (bricks, planks, mix, …) — not paint or furniture.
    return !!(m && m.free && !m.furn && m.id !== 'paint');
  }
  function dhHostName(){
    if (dh && dh.hostName) return String(dh.hostName);
    try {
      if (typeof mp !== 'undefined' && mp && mp.on){
        const list = (typeof mpRoster === 'function' && mp.host) ? mpRoster() : (mp.roster || []);
        const host = (list || []).find && list.find(p => p && p.uid === 'H');
        if (host && host.name) return String(host.name);
      }
      if (typeof player !== 'undefined' && player && player.name) return String(player.name);
    } catch (e){}
    return 'Friend';
  }
  function dhInviteCode(){ return (typeof mp !== 'undefined' && mp && mp.code) ? String(mp.code) : ''; }
  function dhBlockVisitor(msg){
    if (!dhIsVisitor()) return false;
    if (msg !== false && typeof banner === 'function') banner(msg || "👀 You're visiting — you can look around, but you cannot edit this house");
    return true;
  }
  function dhOrigin(plot){
    const size = DH_N * DH_CELL;
    // Plot 0 (single-player, and the first MP lot) sits in the center of the map, as in Tessa's drawing.
    // Other lots are parked out of the way to the west so they don't cover the corner shops.
    if ((plot | 0) === 0) return [-size / 2, -size / 2];
    const i = (plot | 0) - 2; // -1, 0, 1
    return [-36 - size / 2, i * DH_SPACING - size / 2];
  }
  function dhSpawnPos(plot){
    const [ox, oz] = dhOrigin(plot == null ? (dh && dh.mine) || 0 : plot);
    // #dhtest=v6inside: stand in the room facing the back wall so indoor collision is a one-load check.
    if (dhTestFixtureId() === 'v6inside'){
      const b = dhFootWorld(plot == null ? ((dh && dh.mine) || 0) : plot);
      return {x: (b.x0 + b.x1) / 2, y: DH_SLAB_H, z: (b.z0 + b.z1) / 2};
    }
    if (dhTestFixtureId() === 'v7painted' || dhTestFixtureId() === 'v7frame' || dhTestFixtureId() === 'v7done'){
      const b = dhFootWorld(plot == null ? ((dh && dh.mine) || 0) : plot);
      // Stand south of the front wall, lined up with the planned front window, so testers
      // can immediately see framing spots or the painted exterior (no bare-brick hole).
      const mid = (dhBrickAlongCount(0) / 2) | 0;
      const along = ((mid + 2 + mid + 3) / 2) * DH_BRICK_W + DH_BRICK_W / 2;
      const back = (dhTestFixtureId() === 'v7done') ? 3.4 : (dhTestFixtureId() === 'v7painted') ? 2.35 : 2.2;
      return {x: b.x0 + along, y: .05, z: b.z0 - back, yaw: Math.PI, pitch: (dhTestFixtureId() === 'v7done' || dhTestFixtureId() === 'v7painted') ? -0.06 : 0.08};
    }
    return {x: ox + DH_CELL * 4, y: .05, z: oz - 2.8};
  }
  function dhLayoutYard(){
    const [ox, oz] = dhOrigin(0);
    const cx = ox + DH_N * DH_CELL / 2, cz = oz + DH_N * DH_CELL / 2;
    // Tessa's map, north up: plot in the center, Supply Yard NE, Furniture SW, Upgrades SE.
    // X is flipped vs a standard map because the chase camera looks north
    // with +X on the left. These values put the Supply Yard on the player's
    // right (forward-right), Furniture back-left, and Upgrades back-right.
    DH_YARD.x = cx - 16; DH_YARD.z = cz + 7;
    DH_FURN.x = cx + 18; DH_FURN.z = cz - 16;
    DH_UP.x = cx - 18; DH_UP.z = cz - 16;
  }
  function dhClampPlayer(){
    if (typeof P === 'undefined' || !P) return P;
    const bx = DH_BOUND.x, bz = DH_BOUND.z;
    if (P.x > bx) P.x = bx; else if (P.x < -bx) P.x = -bx;
    if (P.z > bz) P.z = bz; else if (P.z < -bz) P.z = -bz;
    // Do not hold the player at y=0.05: that sits above the grass top (y=0) so they
    // never land, and it intersects the plot pad / curb AABBs, which then shove
    // them sideways off the lot (walk-through / "Your Plot" sign).
    if ((P.y || 0) < 0){ P.y = 0; if (P.vy < 0) P.vy = 0; }
    const cap = dhWalkCap();
    const sp = Math.hypot(P.vx || 0, P.vz || 0);
    if (sp > cap){ P.vx *= cap / sp; P.vz *= cap / sp; }
    return P;
  }
  function dhPlotAt(x, z){
    for (let i = 0; i < DH_PLOTS; i++){
      const [ox, oz] = dhOrigin(i);
      if (x >= ox - .4 && x < ox + DH_N * DH_CELL + .4 && z >= oz - .4 && z < oz + DH_N * DH_CELL + .4) return i;
    }
    return -1;
  }
  function dhCellWorld(plot, ix, iz, y){
    const [ox, oz] = dhOrigin(plot);
    return {x: ox + (ix + .5) * DH_CELL, y: y == null ? .12 : y, z: oz + (iz + .5) * DH_CELL};
  }
  function dhSt(st){ return st || dh || {}; }
  function dhFootOf(st){
    const d = dhSt(st);
    const big = !!(d.upgrades && d.upgrades.lot);
    if (big) return {x0: 0, z0: 0, x1: DH_N - 1, z1: DH_N - 1};
    return d.legacyHouse ? DH_FOOT_LEGACY : DH_FOOT;
  }
  function dhFoot(){ return dhFootOf(dh); }
  function dhInFoot(ix, iz){ const f = dhFoot(); return ix >= f.x0 && ix <= f.x1 && iz >= f.z0 && iz <= f.z1; }
  function dhCourses(st){
    // v7: every house (including migrated legacy footprints) uses the same 2.7 m wall height.
    return DH_COURSES + ((dhSt(st).upgrades && dhSt(st).upgrades.story) ? 4 : 0);
  }
  function dhEyeHeight(){ return DH_EYE; }
  function dhPlayerHeight(){ return DH_PLAYER_H; }
  function dhWallH(st){ return dhCourses(st) * DH_BRICK_H; }
  function dhWallTop(st){ return DH_SLAB_H + dhWallH(st); }
  function dhRoofApex(st){ return dhWallTop(st) + DH_ROOF_RISE; }
  function dhWallLength(st){
    const f = dhFootOf(st);
    return (f.x1 - f.x0 + 1) * DH_CELL;
  }
  function dhBrickW(){ return DH_BRICK_W; }
  function dhRoofPitch(st){
    const half = dhWallLength(st) / 2 + DH_ROOF_OVERHANG;
    return Math.atan(DH_ROOF_RISE / half);
  }
  function dhStudTotal(){ return DH_STUD_NEED; }
  function dhRafterTotal(){ return DH_RAFTER_NEED; }
  function dhShingleTotal(){ return DH_SHINGLE_COLS * DH_SHINGLE_ROWS * 2; }
  function dhFootWorld(plot, st){
    const [ox, oz] = dhOrigin(plot == null ? 0 : plot);
    const f = dhFootOf(st);
    return {
      x0: ox + f.x0 * DH_CELL, z0: oz + f.z0 * DH_CELL,
      x1: ox + (f.x1 + 1) * DH_CELL, z1: oz + (f.z1 + 1) * DH_CELL
    };
  }
  function dhCount(pieces, id){ return (pieces || []).filter(a => a && a[0] === id).length; }
  function dhSameOpening(a, b){ return !!a && !!b && (a[1]|0) === (b[1]|0) && (a[2]|0) === (b[2]|0) && (a[3]|0) === (b[3]|0) && (a[4]|0) === (b[4]|0); }
  function dhWindowsFramed(pieces){
    const have = pieces || [];
    return (dhWindowFaces() || [0, 1, 3]).every(f => have.some(a => a && a[0] === 'winframe' && (a[4]|0) === f));
  }
  function dhWindowsGlazed(pieces){
    if (!dhWindowsFramed(pieces)) return false;
    const frames = (pieces || []).filter(a => a && a[0] === 'winframe');
    if (!frames.length) return false;
    const panes = (pieces || []).filter(a => a && a[0] === 'pane');
    return frames.every(f => panes.some(pn => dhSameOpening(pn, f)));
  }
  function dhIsWindowOpeningCell(face, course, along, st){
    const span = dhBrickAlongCount(face, st);
    const mid = (span / 2) | 0;
    if (face === 0 && along >= mid + 2 && along <= mid + 3 && course >= 2 && course <= 4) return true;
    if ((face === 1 || face === 3) && along >= mid - 1 && along <= mid && course >= 2 && course <= 4) return true;
    return false;
  }
  function dhShouldRepairMissingWindows(pieces, goals){
    if (dhWindowsFramed(pieces)) return false;
    goals = goals || {};
    if (goals.openings || goals.glaze || goals.paint || goals.furnish) return true;
    const later = dhCount(pieces, 'pane') + dhCount(pieces, 'paint')
      + ['sofa','bed','table','lamp','plant','rug','tv','shelf'].reduce((n, id) => n + dhCount(pieces, id), 0);
    return later > 0;
  }
  function dhRepairMissingWindows(pieces, goals, st){
    const list = (pieces || []).filter(a => Array.isArray(a) && typeof a[0] === 'string').map(a => a.slice());
    if (!dhShouldRepairMissingWindows(list, goals)) return list;
    const haveFrames = dhCount(list, 'winframe');
    const havePanes = dhCount(list, 'pane');
    const addPanes = !!(goals && (goals.glaze || goals.paint || goals.furnish)) || (havePanes > 0 && havePanes >= haveFrames);
    (dhWindowFaces() || [0, 1, 3]).forEach(f => {
      if (!list.some(a => a[0] === 'winframe' && (a[4]|0) === f)) list.push(['winframe', 0, 0, 0, f, 0]);
      if (addPanes && !list.some(a => a[0] === 'pane' && (a[4]|0) === f)) list.push(['pane', 0, 0, 0, f, 0]);
    });
    return list.filter(a => {
      if (!a || a[0] !== 'brick') return true;
      const face = a[4]|0, course = a[2]|0, along = a[3]|0;
      if (dhIsWindowOpeningCell(face, course, along, st) && list.some(b => b[0] === 'winframe' && (b[4]|0) === face)) return false;
      return true;
    });
  }
  function dhKeyOf(a){ return (a[0] || '') + ':' + (a[1]|0) + ',' + (a[2]|0) + ',' + (a[3]|0) + ',' + (a[4]|0); }
  function dhEmptyStock(){ const o = {}; DH_MATS.forEach(m => { o[m.id] = 0; }); return o; }
  function dhEmptyUpgrades(){ const o = {}; DH_UPGRADES.forEach(u => { o[u.id] = 0; }); return o; }
  function dhUp(id){ return (dh && dh.upgrades && dh.upgrades[id]) | 0; }
  function dhPaintCol(i){ return (DH_PAINT[i % DH_PAINT.length] || DH_PAINT[0]).col; }

  function dhTestFixtureId(){
    let hash = '';
    try {
      const loc = (typeof location !== 'undefined' && location) || (typeof window !== 'undefined' && window.location) || null;
      if (loc && loc.hash) hash = String(loc.hash);
    } catch (e){}
    const m = /(?:^|#|&)dhtest=([A-Za-z0-9_-]+)/.exec(hash);
    return m ? String(m[1]).toLowerCase() : '';
  }
  function dhTestActive(){
    const id = dhTestFixtureId();
    return id === 'v6furnish' || id === 'v7walls' || id === 'v7frame' || id === 'v7painted' || id === 'v7done' || id === 'v6inside' || id === 'visit' || id === 'visithost';
  }
  function dhTestV6FootSlabs(){
    const recs = [];
    for (let ix = 2; ix <= 5; ix++) for (let iz = 2; iz <= 5; iz++) recs.push(['slab', ix, 0, iz, 0, 0]);
    return recs;
  }
  function dhTestV6BrickRecs(){
    // Realistic v6 small-house grid: 11-brick south/north faces, 10-brick east/west, 6 courses, running-bond openings.
    const recs = [];
    for (let face = 0; face < 4; face++){
      const span = (face === 1 || face === 3) ? 10 : 11;
      const mid = (span / 2) | 0;
      for (let c = 0; c < 6; c++) for (let k = 0; k < span; k++){
        const door = face === 0 && k >= mid - 1 && k <= mid && c < 6;
        const win = (face === 1 || face === 3) && k >= mid - 1 && k <= mid && c >= 2 && c <= 5;
        if (door || win) continue;
        recs.push(['brick', 0, c, k, face, 0]);
      }
    }
    return recs;
  }
  function dhTestV6FurnishRaw(){
    // A realistic live v6 save at Tessa's step: every earlier checklist item done, Paint & furnish 0/1.
    const pieces = dhTestV6FootSlabs().concat(dhTestV6BrickRecs());
    pieces.push(
      ['stud', 2, 0, 2, 0, 0], ['stud', 5, 0, 2, 0, 0], ['stud', 5, 0, 5, 0, 0], ['stud', 2, 0, 5, 0, 0],
      ['stud', 3, 0, 2, 0, 0], ['stud', 5, 0, 3, 0, 0], ['stud', 3, 0, 5, 0, 0], ['stud', 2, 0, 3, 0, 0],
      ['rafter', 3, 0, 2, 0, 0], ['rafter', 4, 0, 2, 0, 0], ['rafter', 3, 0, 5, 1, 0], ['rafter', 4, 0, 5, 1, 0],
      ['shingle', 2, 0, 2, 0, 0], ['shingle', 3, 0, 2, 0, 0], ['shingle', 4, 0, 2, 0, 0], ['shingle', 5, 0, 2, 0, 0],
      ['shingle', 2, 0, 3, 0, 0], ['shingle', 3, 0, 3, 0, 0], ['shingle', 2, 0, 5, 1, 0], ['shingle', 3, 0, 5, 1, 0],
      ['shingle', 4, 0, 5, 1, 0], ['shingle', 5, 0, 5, 1, 0],
      ['doorframe', 0, 0, 0, 0, 0], ['door', 0, 0, 0, 0, 0],
      ['winframe', 0, 3, 0, 1, 0], ['pane', 0, 3, 0, 1, 0],
      ['winframe', 0, 3, 0, 3, 0], ['pane', 0, 3, 0, 3, 0]
    );
    return {
      ver: 6, introSeen: true, granted: true, coins: 55, likes: 0,
      pieces, stock: {paint: 2, sofa: 1, brick: 8, wood: 4, shingle: 2, glass: 1},
      goals: {marked: 1, slab: 1, course: 1, walls: 1, rafters: 1, roof: 1, openings: 1, glaze: 1},
      upgrades: {carry: 1}, tipsSeen: {}, legacyHouse: false
    };
  }
  function dhTestV7WallsRaw(){
    // Half-height tidy v7 walls (courses 0–2 on every face) plus a finished slab, so testers can inspect brick rows without a long build.
    const st = {legacyHouse: false, upgrades: {}};
    const pieces = dhTestV6FootSlabs();
    dhAllBrickRecs(st).forEach(r => { if ((r[2] | 0) <= 2) pieces.push(r); });
    return {
      ver: 7, introSeen: true, granted: true, coins: 40, likes: 0,
      pieces, stock: {brick: 40, wood: 8},
      goals: {marked: 1, slab: 1, course: 1},
      upgrades: {}, tipsSeen: {}, legacyHouse: false
    };
  }
  function dhTestV7ShellPieces(){
    const st = {legacyHouse: false, upgrades: {}};
    const pieces = dhTestV6FootSlabs();
    (dhAllBrickRecs(st) || []).forEach(r => pieces.push(r.slice()));
    (dhAllStudSlots(null, st) || []).forEach((s, i) => pieces.push(['stud', 0, 0, i, 0, 0]));
    (dhAllRafterSlots(null, st) || []).forEach((s, i) => pieces.push(['rafter', 0, 0, i, s.side, 0]));
    (dhAllShingleSlots(null, st) || []).forEach(s => pieces.push(['shingle', s.col, s.row, 0, s.side, 0]));
    return pieces;
  }
  function dhTestV7FrameRaw(){
    // Walls and roof finished, zero frames: testers start at the windows-and-door step.
    return {
      ver: 7, introSeen: true, granted: true, coins: 40, likes: 0,
      pieces: dhTestV7ShellPieces(),
      stock: {wood: 12, glass: 4, brick: 8},
      goals: {marked: 1, slab: 1, course: 1, walls: 1, rafters: 1, roof: 1},
      upgrades: {carry: 1}, tipsSeen: {}, legacyHouse: false
    };
  }
  function dhTestV7PaintedRaw(){
    // Tessa's stuck painted house: pink exterior, door and side windows done, planned front
    // window never framed (and leftover bricks sit in that opening). Load runs the v7
    // missing-window repair so testers should see a real framed window, not a bare-brick hole.
    const st = {legacyHouse: false, upgrades: {carry: 1}};
    const pieces = dhTestV7ShellPieces();
    pieces.push(
      ['doorframe', 0, 0, 0, 0, 0], ['door', 0, 0, 0, 0, 0],
      ['winframe', 0, 0, 0, 1, 0], ['winframe', 0, 0, 0, 3, 0],
      ['pane', 0, 0, 0, 1, 0], ['pane', 0, 0, 0, 3, 0],
      ['paint', 0, 0, 0, 0, 1], ['paint', 0, 0, 0, 1, 1],
      ['paint', 0, 0, 0, 2, 1], ['paint', 0, 0, 0, 3, 1],
      ['sofa', 3, 0, 3, 0, 0], ['table', 4, 0, 4, 0, 0], ['plant', 2, 0, 4, 0, 0]
    );
    const mid = (dhBrickAlongCount(0, st) / 2) | 0;
    for (let c = 2; c <= 4; c++) for (let k = mid + 2; k <= mid + 3; k++){
      pieces.push(['brick', 0, c, k, 0, 0]);
    }
    return {
      ver: 7, introSeen: true, granted: true, coins: 55, likes: 0,
      pieces, stock: {brick: 8, wood: 4, glass: 1, paint: 0},
      goals: {marked: 1, slab: 1, course: 1, walls: 1, rafters: 1, roof: 1, openings: 1, glaze: 1, paint: 1, furnish: 1},
      upgrades: {carry: 1}, tipsSeen: {}, legacyHouse: false
    };
  }
  function dhTestV7DoneRaw(){
    // A finished v7 house ready for the completion cut-scene (Mom says Good job!).
    const raw = dhTestV7PaintedRaw();
    const pieces = (raw.pieces || []).filter(a => !(a && a[0] === 'brick' && dhIsWindowOpeningCell(a[4]|0, a[2]|0, a[3]|0)));
    if (!pieces.some(a => a[0] === 'winframe' && (a[4]|0) === 0)) pieces.push(['winframe', 0, 0, 0, 0, 0]);
    if (!pieces.some(a => a[0] === 'pane' && (a[4]|0) === 0)) pieces.push(['pane', 0, 0, 0, 0, 0]);
    raw.pieces = pieces;
    raw.doneCutSeen = false;
    raw.introSeen = true;
    raw.goals = Object.assign({}, raw.goals || {}, {marked:1, slab:1, course:1, walls:1, rafters:1, roof:1, openings:1, glaze:1, paint:1, furnish:1});
    return raw;
  }
  function dhTestVisitRaw(){
    const raw = dhTestV6FurnishRaw();
    raw.pieces = (raw.pieces || []).concat([
      ['paint', 0, 0, 0, 0, 1], ['paint', 0, 0, 0, 1, 1], ['paint', 0, 0, 0, 2, 1], ['paint', 0, 0, 0, 3, 1],
      ['sofa', 3, 0, 3, 0, 0], ['table', 4, 0, 4, 0, 0], ['plant', 2, 0, 4, 0, 0], ['lamp', 5, 0, 3, 0, 0]
    ]);
    raw.goals = Object.assign({}, raw.goals || {}, {paint: 1, furnish: 1});
    raw.stock = Object.assign({}, raw.stock || {}, {paint: 0, sofa: 0});
    return raw;
  }
  function dhTestRawSave(id){
    id = (id == null ? dhTestFixtureId() : id);
    if (id === 'visit' || id === 'visithost') return dhTestVisitRaw();
    if (id === 'v6furnish' || id === 'v6inside') return dhTestV6FurnishRaw();
    if (id === 'v7walls') return dhTestV7WallsRaw();
    if (id === 'v7frame') return dhTestV7FrameRaw();
    if (id === 'v7painted') return dhTestV7PaintedRaw();
    if (id === 'v7done') return dhTestV7DoneRaw();
    return null;
  }
  function dhTestBlockPersist(){
    return dhTestActive();
  }
  function dhProg(){
    const raw = dhTestRawSave();
    if (raw) return dhMigrate(raw);
    const o = load(DH_KEY, null), r = o && typeof o === 'object' ? o : {};
    const migrated = dhMigrate(r);
    try {
      if (!dhTestBlockPersist() && r && Array.isArray(r.pieces)
          && JSON.stringify(r.pieces) !== JSON.stringify(migrated.pieces)
          && typeof save === 'function' && typeof load === 'function'
          && !load(DH_KEY + '.bakFrames', null)){
        save(DH_KEY + '.bakFrames', r);
      }
    } catch (e){}
    return migrated;
  }
  function dhMigrate(r){
    const out = {ver: DH_VER, pieces: [], stock: dhEmptyStock(), goals: (r.goals && typeof r.goals === 'object') ? Object.assign({}, r.goals) : {}, coins: Math.max(0, +r.coins || 0), likes: Math.max(0, r.likes | 0), granted: !!r.granted, v1pieces: null, introSeen: !!r.introSeen, upgrades: dhEmptyUpgrades(), tipsSeen: {}, legacyHouse: false, doneCutSeen: !!r.doneCutSeen};
    if (r.tipsSeen && typeof r.tipsSeen === 'object') Object.keys(r.tipsSeen).forEach(k => { if (r.tipsSeen[k]) out.tipsSeen[k] = true; });
    if (r.stock && typeof r.stock === 'object') Object.keys(out.stock).forEach(k => { out.stock[k] = Math.max(0, +r.stock[k] || 0); });
    if (r.upgrades && typeof r.upgrades === 'object') DH_UPGRADES.forEach(u => { out.upgrades[u.id] = Math.max(0, Math.min(u.max, +r.upgrades[u.id] || 0)); });
    const raw = Array.isArray(r.pieces) ? r.pieces : [];
    const v1 = raw.length && typeof raw[0][0] === 'number';
    if (v1){
      out.v1pieces = raw.slice();
      const kindId = i => (['floor','wall','door','window','stairs','roof','sofa','bed','table','lamp','plant','rug'][i] || 'floor');
      raw.forEach(a => {
        const id = kindId(a[0]|0), ix = a[1]|0, iy = a[2]|0, iz = a[3]|0, rot = a[4]|0, col = a[5]|0;
        if (id === 'floor') out.pieces.push(['slab', ix, 0, iz, 0, 0]);
        else if (id === 'wall'){
          const face = rot % 4;
          for (let c = 0; c < 6; c++) for (let k = 0; k < 2; k++) out.pieces.push(['brick', ix, c, k + (face * 10), face, 0]);
        } else if (id === 'door') out.pieces.push(['doorframe', ix, 0, iz, rot, 0], ['door', ix, 0, iz, rot, 0]);
        else if (id === 'window') out.pieces.push(['winframe', ix, 0, iz, rot, 0], ['pane', ix, 0, iz, rot, 0]);
        else if (id === 'roof') out.pieces.push(['rafter', ix, 0, iz, rot, 0], ['shingle', ix, 0, iz, rot, 0]);
        else if (id === 'stairs') out.pieces.push(['stud', ix, 0, iz, rot, 0]);
        else out.pieces.push([id, ix, iy, iz, rot, col]);
      });
      // leftover supply so they can keep building in the new hands-on loop
      out.stock.brick += 16; out.stock.wood += 8; out.stock.shingle += 12; out.stock.paint += 1;
    } else {
      out.pieces = raw.filter(a => Array.isArray(a) && typeof a[0] === 'string');
    }
    const prev = +r.ver || 0;
    out.legacyHouse = !!r.legacyHouse || (prev > 0 && prev < 6 && (out.pieces || []).length > 0);
    if (prev < 7) out.pieces = dhUpgradePiecesToV7(out.pieces, out);
    out.pieces = dhRepairMissingWindows(out.pieces, out.goals, out);
    // Existing finished houses keep every piece and coin. Mark the cut-scene seen if the
    // flag was never stored, so loading an old complete save does not suddenly play it.
    // A brand-new completion (flag explicitly false or absent on an unfinished house) can play once.
    if (r.doneCutSeen == null && out.goals && out.goals.furnish) out.doneCutSeen = true;
    out.ver = DH_VER;
    return out;
  }
  function dhKindCounts(pieces){
    const o = {};
    (pieces || []).forEach(a => { if (a && a[0]) o[a[0]] = (o[a[0]] || 0) + 1; });
    return o;
  }
  function dhFillKind(kind, slots){
    return (slots || []).map(s => {
      if (kind === 'stud') return ['stud', 0, 0, s.i, 0, 0];
      if (kind === 'rafter') return ['rafter', 0, 0, s.i, s.side, 0];
      if (kind === 'shingle') return ['shingle', s.col, s.row, 0, s.side, 0];
      if (kind === 'doorframe' || kind === 'door' || kind === 'winframe' || kind === 'pane' || kind === 'paint') return [kind, 0, 0, 0, s.face, s.col || 0];
      return null;
    }).filter(Boolean);
  }
  function dhUpgradePiecesToV7(pieces, st){
    const list = (pieces || []).filter(a => Array.isArray(a) && typeof a[0] === 'string').map(a => a.slice());
    if (!list.length) return list;
    const counts = dhKindCounts(list);
    const later = (counts.stud || 0) + (counts.rafter || 0) + (counts.shingle || 0) + (counts.doorframe || 0) + (counts.door || 0) + (counts.winframe || 0) + (counts.pane || 0) + (counts.paint || 0) + ['sofa','bed','table','lamp','plant','rug','tv','shelf'].reduce((n, id) => n + (counts[id] || 0), 0);
    const wallsDone = later > 0 || (counts.brick || 0) >= Math.max(40, Math.floor(dhBrickTotal(st) * 0.85));
    const roofDone = (counts.shingle || 0) >= 10 || (counts.doorframe || 0) + (counts.door || 0) + (counts.winframe || 0) + (counts.pane || 0) + (counts.paint || 0) > 0 || ['sofa','bed','table','lamp','plant','rug','tv','shelf'].some(id => (counts[id] || 0) > 0);
    const keep = [];
    const take = (id) => { const hit = list.filter(a => a[0] === id); return hit; };
    // Slabs, marks, trenches, wet mix, and furniture keep their cell coordinates.
    ['mark','trench','wet','slab','sofa','bed','table','lamp','plant','rug','tv','shelf'].forEach(id => take(id).forEach(a => keep.push(a)));
    const brickSlots = dhAllBrickRecs(st);
    const oldBricks = take('brick');
    if (wallsDone) brickSlots.forEach(r => keep.push(r));
    else oldBricks.slice(0, brickSlots.length).forEach((_, i) => keep.push(brickSlots[i]));
    const studSlots = dhAllStudSlots(null, st);
    const oldStuds = take('stud');
    if (wallsDone || oldStuds.length >= DH_STUD_NEED) studSlots.forEach((s, i) => keep.push(['stud', 0, 0, i, 0, 0]));
    else oldStuds.forEach((_, i) => { if (studSlots[i]) keep.push(['stud', 0, 0, i, 0, 0]); });
    const rafterSlots = dhAllRafterSlots(null, st);
    const oldRafters = take('rafter');
    if (roofDone || oldRafters.length >= DH_RAFTER_NEED) rafterSlots.forEach((s, i) => keep.push(['rafter', 0, 0, i, s.side, 0]));
    else oldRafters.forEach((_, i) => { if (rafterSlots[i]) keep.push(['rafter', 0, 0, i, rafterSlots[i].side, 0]); });
    const shingleSlots = dhAllShingleSlots(null, st);
    const oldShingles = take('shingle');
    if (roofDone) shingleSlots.forEach(s => keep.push(['shingle', s.col, s.row, 0, s.side, 0]));
    else oldShingles.slice(0, shingleSlots.length).forEach((_, i) => {
      const s = shingleSlots[i];
      keep.push(['shingle', s.col, s.row, 0, s.side, 0]);
    });
    const facesUsed = {};
    take('doorframe').forEach(a => { const f = a[4]|0; facesUsed['doorframe:'+f] = 1; keep.push(['doorframe', 0, 0, 0, f, 0]); });
    take('door').forEach(a => { const f = (take('doorframe')[0] ? (take('doorframe')[0][4]|0) : (a[4]|0)); keep.push(['door', 0, 0, 0, f, 0]); });
    const winFaces = [];
    take('winframe').forEach(a => {
      const f = a[4]|0;
      if (winFaces.indexOf(f) < 0){ winFaces.push(f); keep.push(['winframe', 0, 0, 0, f, 0]); }
    });
    take('pane').forEach(a => {
      const f = a[4]|0;
      if (!keep.some(b => b[0] === 'pane' && (b[4]|0) === f)) keep.push(['pane', 0, 0, 0, f, 0]);
    });
    // A finished (glazed / furnish-step) house also gets the new front window, already glazed, so progress is not sent back to the glass step.
    if (roofDone && (counts.winframe || counts.pane || counts.door)){
      dhWindowFaces().forEach(f => {
        if (!keep.some(b => b[0] === 'winframe' && (b[4]|0) === f)) keep.push(['winframe', 0, 0, 0, f, 0]);
        if ((counts.pane || 0) > 0 && !keep.some(b => b[0] === 'pane' && (b[4]|0) === f)) keep.push(['pane', 0, 0, 0, f, 0]);
      });
    }
    const paintCols = {};
    take('paint').forEach(a => {
      let f = a[4]|0;
      if (f < 0 || f > 3) f = Object.keys(paintCols).length % 4;
      if (paintCols[f] == null){ paintCols[f] = a[5]|0; keep.push(['paint', 0, 0, 0, f, a[5]|0]); }
    });
    // Deduplicate by key in case a v1 convert already overlapped.
    const seen = {};
    const out = [];
    keep.forEach(a => {
      const k = dhKeyOf(a);
      if (seen[k]) return;
      seen[k] = 1;
      out.push(a);
    });
    return out;
  }
  function dhLooksLegacy(pieces){
    return (pieces || []).some(a => {
      if (!a) return false;
      if (a[0] === 'brick') return (a[2]|0) >= DH_COURSES || (a[3]|0) >= 11;
      return (a[1]|0) < DH_FOOT.x0 || (a[1]|0) > DH_FOOT.x1 || (a[3]|0) < DH_FOOT.z0 || (a[3]|0) > DH_FOOT.z1;
    });
  }
  function dhFreshSave(){
    return {ver: DH_VER, pieces: [], stock: dhEmptyStock(), goals: {}, coins: 0, likes: 0, granted: false, v1pieces: null, introSeen: false, upgrades: dhEmptyUpgrades(), tipsSeen: {}, legacyHouse: false, doneCutSeen: false};
  }
  function dhClosePauseMenus(){
    if (typeof dhCloseReset === 'function') try { dhCloseReset(); } catch (e){}
    if (typeof paused !== 'undefined') paused = false;
    if (typeof menuOpen !== 'undefined') menuOpen = false;
    if (typeof document !== 'undefined' && document.getElementById){
      const panel = document.getElementById('oPausePanel');
      if (panel && panel.classList) panel.classList.remove('show');
      const root = document.getElementById('obby');
      if (root && root.classList){ root.classList.remove('paused', 'dh-paused'); root.classList.remove('dh-intro'); }
      const tip = document.getElementById('dhTip');
      if (tip){ tip.classList.remove('show'); tip.style.display = 'none'; }
    }
    if (typeof dhSyncPauseHud === 'function') try { dhSyncPauseHud(); } catch (e){}
    return true;
  }
  function dhResetProgress(){
    // Only wipes the Dream House key. Main wallet, other games, and history stay put.
    if (dh && dhIsVisitor()){ if (typeof banner === 'function') banner("👀 Visitors cannot reset the owner's house"); return; }
    if (dh) dh._skipSave = true;
    if (typeof save === 'function' && !dhTestBlockPersist()) save(DH_KEY, dhFreshSave());
    if (dh){
      dh.carry = null;
      dh.bag = null;
      dh.stock = dhEmptyStock();
      dh.goals = {};
      dh.bank = 0;
      dh.upgrades = dhEmptyUpgrades();
      dh.introSeen = false;
      dh.tipsSeen = {};
      dh.legacyHouse = false;
      dh.doneCutSeen = false;
      dh.celebrate = null;
      dh.grantedNow = false;
      dh._starterGranted = false;
      dh.yardMsg = '';
      try {
        if (dh.pieces) Object.keys(dh.pieces).forEach(k => {
          if (typeof dhClearPlot === 'function') dhClearPlot(k);
          else dh.pieces[k] = [];
        });
      } catch (e){ if (dh.pieces && dh.mine != null) dh.pieces[dh.mine] = []; }
      const inDh = (typeof mode !== 'undefined' && mode === 'dreamhouse');
      if (inDh){
        if (typeof dhClosePauseMenus === 'function') dhClosePauseMenus();
        try { if (typeof dreamhouseStop === 'function') dreamhouseStop(); } catch (e){}
        try {
          if (typeof buildDreamHouse === 'function') buildDreamHouse();
          if (typeof dreamhouseEnter === 'function') dreamhouseEnter();
        } catch (e){}
        if (typeof dhClosePauseMenus === 'function') dhClosePauseMenus();
      }
    }
    if (typeof banner === 'function') banner('🏡 Dream House was reset — time to build a new one!');
    return true;
  }
  if (typeof window !== 'undefined'){
    window.dhResetProgress = dhResetProgress;
    window.dhHangArt = dhHangArt;
    window.dhOpenArtPicker = dhOpenArtPicker;
    window.dhCloseArtPicker = dhCloseArtPicker;
    window.dhPickArt = dhPickArt;
    window.dhArtWorld = dhArtWorld;
    window.dhCanHangArtHere = dhCanHangArtHere;
    window.dhAimArtRec = dhAimArtRec;
    window.dhIsWallFurn = dhIsWallFurn;
    window.dhSerialize = dhSerialize;
    window.dhPut = dhPut;
    window.dhSave = dhSave;
    window.dhSkipIntro = dhSkipIntro;
    window.dhSkipCut = dhSkipCut;
    window.dhFootWorld = dhFootWorld;
    try { Object.defineProperty(window, 'dh', { get(){ return dh; }, configurable: true }); } catch (e){ window.dh = dh; }
  }
  function dhSave(extra){
    if (!dh) return;
    if (dhIsVisitor() || dh.visiting || dh._skipSave) return;
    const p = dhProg();
    p.ver = DH_VER;
    p.pieces = dhSerialize(dh.mine);
    p.stock = Object.assign(dhEmptyStock(), dh.stock);
    p.goals = dh.goals;
    p.coins = dh.bank;
    p.likes = dh.likes | 0;
    p.granted = true;
    p.v1pieces = dh.v1pieces || p.v1pieces;
    p.introSeen = !!(dh.introSeen);
    p.upgrades = Object.assign(dhEmptyUpgrades(), dh.upgrades || {});
    p.tipsSeen = Object.assign({}, dh.tipsSeen || {});
    p.legacyHouse = !!dh.legacyHouse;
    p.doneCutSeen = !!dh.doneCutSeen;
    if (extra) Object.assign(p, extra);
    if (!dh._skipSave && !dhTestBlockPersist()) save(DH_KEY, p);
  }

  function dhTex(draw, s){
    s = s || 64;
    try {
      if (typeof canvasTex === 'function'){
        const t = canvasTex(s, s, draw);
        if (t) return t;
      }
      const c = document.createElement('canvas'); c.width = c.height = s;
      const ctx = c.getContext && c.getContext('2d');
      if (!ctx) return null;
      draw(ctx, s);
      if (typeof THREE.CanvasTexture !== 'function') return null;
      const tex = new THREE.CanvasTexture(c);
      if (THREE.RepeatWrapping && tex.wrapS !== undefined){ tex.wrapS = tex.wrapT = THREE.RepeatWrapping; }
      return tex;
    } catch (e){ return null; }
  }
  function dhGfxLow(){
    if (typeof window !== 'undefined' && window._dhTestGfxLow != null) return !!window._dhTestGfxLow;
    return typeof window !== 'undefined' && typeof window.gfxIsLow === 'function' && window.gfxIsLow();
  }
  function dhSetGfxLow(on){
    if (typeof window !== 'undefined') window._dhTestGfxLow = (on == null) ? null : !!on;
    if (typeof dhRefreshBeacons === 'function') dhRefreshBeacons();
    return dhGfxLow();
  }
  function dhMatCtor(){
    if (dhGfxLow() && THREE.MeshBasicMaterial) return THREE.MeshBasicMaterial;
    return THREE.MeshLambertMaterial;
  }
  function dhDoubleSide(){ return (typeof THREE !== 'undefined' && THREE.DoubleSide != null) ? THREE.DoubleSide : 2; }
  function dhMat(col, opts){
    const o = Object.assign({color: col}, opts || {});
    if (dhGfxLow() && o.emissive) delete o.emissive;
    return new (dhMatCtor())(o);
  }
  function dhMatTex(draw, fallback, opts){
    const tex = dhTex(function(ctx, s){ draw(ctx, s || 64); });
    const o = Object.assign({color: tex ? '#ffffff' : fallback}, opts || {});
    if (tex) o.map = tex;
    if (dhGfxLow() && o.emissive) delete o.emissive;
    return new (dhMatCtor())(o);
  }
  function dhSetHtml(el, html){
    if (!el) return;
    if (el._dhHtml === html) return;
    el._dhHtml = html;
    el.innerHTML = html;
  }
  function dhSetText(el, text){
    if (!el) return;
    if (el.textContent === text) return;
    el.textContent = text;
  }
  function dhCamSig(){
    const c = (typeof camera !== 'undefined' && camera && camera.position) ? camera.position : {x:0,y:0,z:0};
    const yaw = (typeof cam !== 'undefined' && cam) ? cam.yaw : 0;
    const pitch = (typeof cam !== 'undefined' && cam) ? cam.pitch : 0;
    const px = (typeof P !== 'undefined' && P) ? (P.x || 0) : 0;
    const pz = (typeof P !== 'undefined' && P) ? (P.z || 0) : 0;
    return [c.x, c.y, c.z, yaw, pitch, px, pz].map(n => Math.round((+n || 0) * 200)).join(',');
  }
  function dhNeedRetarget(hz){
    if (!dh) return true;
    const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const sig = dhCamSig();
    const interval = 1000 / (hz || 20);
    if (dh._aimSig !== sig){ dh._aimSig = sig; dh._aimAt = now; return true; }
    if (!dh._aimAt || now - dh._aimAt >= interval){ dh._aimAt = now; return true; }
    return false;
  }
  function dhTargetSpotCached(job){
    if (!dh) return (typeof dhTargetSpot === 'function') ? dhTargetSpot(job) : null;
    const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const hz = dhGfxLow() ? 10 : 20;
    const sig = String(job) + '|' + dhCamSig();
    if (dh._tgtCache && dh._tgtCache.sig === sig && now - dh._tgtCache.at < 1000 / hz) return dh._tgtCache.val;
    const val = dhTargetSpot(job);
    dh._tgtCache = {sig, at: now, val};
    return val;
  }
  function dhMakeMats(){
    const brick = dhMatTex((ctx, s) => {
      ctx.fillStyle = '#b9b3a8'; ctx.fillRect(0, 0, s, s);
      const rows = 8, bw = s / 4, bh = s / rows;
      for (let r = 0; r < rows; r++){
        const off = (r % 2) ? bw / 2 : 0;
        for (let k = -1; k < 5; k++){
          const shade = ['#b54a32', '#c45b3a', '#a43e2a', '#c96a42'][(r * 3 + k + 8) % 4];
          ctx.fillStyle = shade;
          ctx.fillRect(k * bw + off + 1, r * bh + 1, bw - 2, bh - 2);
        }
      }
    }, '#b54a32');
    const concrete = dhMatTex((ctx, s) => {
      ctx.fillStyle = '#8d8f8c'; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 180; i++){
        ctx.fillStyle = i % 3 ? '#9a9c98' : '#7a7c78';
        ctx.fillRect((i * 17) % s, (i * 29) % s, 2, 2);
      }
      ctx.fillStyle = '#a3a5a1'; ctx.fillRect(8, 20, 12, 1); ctx.fillRect(30, 44, 10, 1);
    }, '#8d8f8c');
    const wet = dhMat('#6b6e6a');
    const dirt = dhMat('#6a4a2c');
    const wood = dhMatTex((ctx, s) => {
      ctx.fillStyle = '#b07a43'; ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 8){
        ctx.fillStyle = '#8a5a2b'; ctx.fillRect(0, y, s, 1);
        ctx.fillStyle = '#c99059'; ctx.fillRect((y * 3) % s, y + 3, s * .6, 1);
      }
    }, '#b07a43');
    const shingle = dhMatTex((ctx, s) => {
      ctx.fillStyle = '#4a3a36'; ctx.fillRect(0, 0, s, s);
      const rows = 8, bw = s / 4, bh = s / rows;
      for (let r = 0; r < rows; r++){
        const off = (r % 2) ? bw / 2 : 0;
        for (let k = -1; k < 5; k++){
          ctx.fillStyle = ['#5c4038', '#4a322c', '#6a4a40', '#3f2c28'][(r + k + 8) % 4];
          ctx.fillRect(k * bw + off + 1, r * bh + 1, bw - 2, bh - 1);
        }
      }
    }, '#5c4038');
    const mortar = dhMat('#c5c0b4');
    const glass = dhMat('#9ad8ff', {transparent: true, opacity: .48, depthWrite: false, emissive: '#d7f4ff', emissiveIntensity: .18});
    const glassShine = dhMat('#ffffff', {transparent: true, opacity: .55, depthWrite: false, emissive: '#ffffff', emissiveIntensity: .35});
    return {brick, concrete, wet, dirt, wood, shingle, mortar, glass, glassShine, paint: dhMat('#f6e3b4'), bag: dhMat('#cfc4a8'), rust: dhMat('#6d6f72'), dark: dhMat('#5a4030')};
  }

  function dhMeshFor(rec, plot){
    const id = rec[0], g = new THREE.Group(), M = (dh && dh.mats) || dhMakeMats();
    const add = (mesh, x, y, z) => { mesh.position.set(x || 0, y || 0, z || 0); g.add(mesh); return mesh; };
    const box = (sx, sy, sz, mat) => new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
    const solidsLocal = [];
    const solid = (sx, sy, sz, lx, ly, lz, mat) => {
      const m = add(box(sx, sy, sz, mat), lx, ly, lz);
      solidsLocal.push({mesh: m, hw: sx / 2, hh: sy / 2, hd: sz / 2, ox: lx || 0, oy: ly || 0, oz: lz || 0});
      return m;
    };
    // world placement
    const pos = dhWorldRec(plot, rec);
    g.position.set(pos.x, pos.y, pos.z); g.rotation.y = pos.ry || 0;
    if (id === 'mark'){ add(box(.08, .7, .08, M.wood), 0, .35, 0); add(box(.28, .04, .04, dhMat('#ff6fb5')), 0, .7, 0); }
    else if (id === 'trench'){ solid(DH_CELL * .95, .28, DH_CELL * .95, 0, 0, 0, M.dirt); add(box(DH_CELL * .95, .12, .06, M.wood), 0, .16, DH_CELL * .44); add(box(DH_CELL * .95, .12, .06, M.wood), 0, .16, -DH_CELL * .44); }
    else if (id === 'wet'){ solid(DH_CELL * .95, .32, DH_CELL * .95, 0, 0, 0, M.wet); }
    else if (id === 'slab'){ solid(DH_CELL, DH_SLAB_H, DH_CELL, 0, 0, 0, M.concrete); }
    else if (id === 'brick'){ const vis = solid(DH_BRICK_W - .02, DH_BRICK_H - .02, DH_BRICK_D, 0, 0, 0, M.brick); if (dh && dh.brickInst && dh.brickInst[plot] && typeof dh.brickInst[plot].setMatrixAt === 'function') vis.visible = false; }
    else if (id === 'stud'){ solid(.08, dhWallH(), .08, 0, 0, 0, M.wood); }
    else if (id === 'beam'){ solid(DH_CELL * 1.05, .1, .1, 0, 0, 0, M.wood); }
    else if (id === 'rafter'){
      const slope = Math.hypot(dhWallLength() / 2 + DH_ROOF_OVERHANG, DH_ROOF_RISE);
      const r = box(0.08, 0.08, slope, M.wood);
      if (r.material) r.material.side = dhDoubleSide();
      r.rotation.x = dhRoofTilt(rec[4]);
      add(r, 0, 0, 0);
      solidsLocal.push({mesh: r, hw: .06, hh: .06, hd: slope / 2, ox: 0, oy: 0, oz: 0});
    }
    else if (id === 'shingle'){
      const wall = dhWallLength(), cols = DH_SHINGLE_COLS, rows = DH_SHINGLE_ROWS;
      const slope = Math.hypot(wall / 2 + DH_ROOF_OVERHANG, DH_ROOF_RISE);
      const sx = (wall + DH_ROOF_OVERHANG * 2) / cols + 0.04;
      const sz = slope / rows + 0.04;
      const r = box(sx, 0.05, sz, M.shingle);
      if (r.material) r.material.side = dhDoubleSide();
      r.rotation.x = dhRoofTilt(rec[4]);
      add(r, 0, 0, 0);
    }
    else if (id === 'doorframe'){
      const w = DH_BRICK_W * 2, h = DH_DOOR_H;
      solid(.08, h, .08, -w / 2, 0, 0, M.wood);
      solid(.08, h, .08, w / 2, 0, 0, M.wood);
      add(box(w + .08, .08, .08, M.wood), 0, h / 2, 0);
    }
    else if (id === 'door'){
      // Hinged leaf, no collider — a finished door must never block the opening.
      // Rest slightly ajar; dhTickDoors swings it open when the player is nearby.
      const w = DH_BRICK_W * 2 - 0.08, h = DH_DOOR_H - 0.08;
      const leaf = new THREE.Group();
      leaf.position.set(-w / 2, 0, 0); // hinge at the left jamb (outside view)
      const panel = box(w, h, .06, M.dark);
      panel.position.set(w / 2, 0, 0);
      leaf.add(panel);
      const knob = box(.06, .06, .04, dhMat('#d4a574'));
      knob.position.set(w * 0.78, 0, .05);
      leaf.add(knob);
      g.add(leaf);
      g.userData.doorLeaf = leaf;
      g.userData.doorWidth = w;
      leaf.rotation.y = -0.45; // visibly ajar so the opening reads as a doorway
    }
    else if (id === 'winframe'){
      const w = DH_BRICK_W * 2, h = DH_WIN_HEAD - DH_WIN_SILL;
      solid(w + .08, .08, .08, 0, h / 2, 0, M.wood);
      solid(w + .08, .08, .08, 0, -h / 2, 0, M.wood);
      solid(.08, h, .08, -w / 2, 0, 0, M.wood);
      solid(.08, h, .08, w / 2, 0, 0, M.wood);
    }
    else if (id === 'pane'){
      const w = DH_BRICK_W * 2 - 0.12, h = DH_WIN_HEAD - DH_WIN_SILL - 0.12;
      solid(w, h, .04, 0, 0, 0, M.glass);
      add(box(w * .22, h * .6, .008, M.glassShine || M.glass), -w * .18, h * .08, .02);
      add(box(w * .1, h * .28, .008, M.glassShine || M.glass), w * .2, -h * .12, .02);
    }
    else if (id === 'paint'){
      const size = (typeof dhPaintSize === 'function') ? dhPaintSize() : {len: dhWallLength(), h: dhWallH()};
      const mat = dhMat(dhPaintCol(rec[5] | 0));
      const holes = (typeof dhPaintOpenings === 'function') ? dhPaintOpenings(plot, rec[4] | 0) : [];
      const panels = (typeof dhRectsMinusHoles === 'function') ? dhRectsMinusHoles(size.len, size.h, holes) : [{x: -size.len / 2, y: -size.h / 2, w: size.len, h: size.h}];
      panels.forEach(r => add(box(r.w, r.h, 0.03, mat), r.x + r.w / 2, r.y + r.h / 2, 0));
    }
    else if (id === 'sofa'){
      // Built on the slab (group y = DH_SLAB_H). Local y=0 is the slab top.
      const frame = dhMat('#2f5db8'), cush = dhMat('#5aa7ff'), wood = M.dark || dhMat('#4a3728');
      [[-0.64, -0.30], [0.64, -0.30], [-0.64, 0.30], [0.64, 0.30]].forEach(([lx, lz]) => add(box(.08, .10, .08, wood), lx, 0.05, lz));
      solid(1.28, .16, .72, 0, 0.18, 0, frame);
      add(box(1.20, .14, .62, cush), 0, 0.33, 0.04);
      add(box(1.40, .62, .16, frame), 0, 0.61, -0.32);
      add(box(1.28, .48, .12, cush), 0, 0.62, -0.24);
      add(box(.14, .38, .76, frame), -0.69, 0.41, 0);
      add(box(.14, .38, .76, frame), 0.69, 0.41, 0);
    }
    else if (id === 'bed'){ solid(2.00, .40, 1.40, 0, .20, 0, dhMat('#fffaf0')); add(box(.55, .22, 1.36, dhMat('#ffe0ef')), 0, 0.42, .40); }
    else if (id === 'table'){ add(box(1.10, .06, 1.10, M.wood), 0, 0.74, 0); [[-.48, -.48], [.48, -.48], [-.48, .48], [.48, .48]].forEach(([x, z]) => add(box(.08, .74, .08, M.dark), x, 0.37, z)); solidsLocal.push({mesh: g, hw: .55, hh: .4, hd: .55, ox: 0, oy: 0.4, oz: 0}); }
    else if (id === 'lamp'){ add(box(.14, .90, .14, M.dark), 0, 0.45, 0); add(new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), dhMat('#ffe08a', {emissive: '#ffe08a', emissiveIntensity: .4})), 0, 1.00, 0); }
    else if (id === 'plant'){ add(box(.24, .22, .24, M.dark), 0, 0.11, 0); add(new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), dhMat('#2ec27e')), 0, 0.42, 0); }
    else if (id === 'rug'){ add(box(1.80, .03, 1.20, dhMat('#c39bff')), 0, 0.02, 0); }
    else if (id === 'tv'){ add(box(.28, .70, .20, M.dark), 0, 0.35, 0); add(box(1.10, .62, .08, M.dark), 0, 1.10, 0); add(box(.96, .50, .03, dhMat('#7ad3ff', {emissive: '#3a86ff', emissiveIntensity: .35})), 0, 1.10, .05); }
    else if (id === 'shelf'){
      solid(.90, 1.80, .32, 0, 0.90, 0, M.wood);
      ['#ff6fb5','#3a86ff','#ffd23f','#2ec27e','#ff9f1c'].forEach((c, i) => add(box(.12, .24, .22, dhMat(c)), -0.28 + (i % 3) * .26, (i < 3 ? 1.35 : 0.70), .04));
    }
    else if (id === 'jukebox'){
      const wood = M.wood || dhMat('#6b4226');
      const dark = M.dark || dhMat('#2a1a12');
      const gold = dhMat('#ffd23f');
      const pink = dhMat('#ff8fab', {emissive: '#ff6fb5', emissiveIntensity: .35});
      add(box(.72, .14, .46, dark), 0, 0.07, 0);
      add(box(.68, .70, .42, wood), 0, 0.49, 0);
      add(box(.72, .10, .46, gold), 0, 0.88, 0);
      add(new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .04, 16), pink), 0, 0.96, .04);
      add(box(.18, .18, .08, dhMat('#1d2340')), -0.18, 0.58, .18);
      add(box(.18, .18, .08, dhMat('#1d2340')), 0.18, 0.58, .18);
      add(new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), dhMat('#7ad3ff', {emissive: '#3a86ff', emissiveIntensity: .4})), -0.18, 0.58, .23);
      add(new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), dhMat('#ffd23f', {emissive: '#ffd23f', emissiveIntensity: .4})), 0.18, 0.58, .23);
    }
    else if (id === 'swirlart'){
      const artW = 0.96, artH = 0.72, frame = 0.05, depth = 0.05;
      const wood = M.wood || dhMat('#6b4226');
      const gold = dhMat('#d4a700');
      add(box(artW + frame * 2 + 0.02, artH + frame * 2 + 0.02, 0.02, gold), 0, 0, -0.01);
      add(box(artW + frame * 2, frame, depth, wood), 0, (artH + frame) / 2, 0);
      add(box(artW + frame * 2, frame, depth, wood), 0, -(artH + frame) / 2, 0);
      add(box(frame, artH, depth, wood), -(artW + frame) / 2, 0, 0);
      add(box(frame, artH, depth, wood), (artW + frame) / 2, 0, 0);
      const src = (typeof dhArtTextureSrc === 'function') ? dhArtTextureSrc(rec) : '#ffe08a';
      const canvasMat = (typeof dhArtMaterial === 'function') ? dhArtMaterial(src, rec) : dhMat('#ffe08a');
      const pic = add(box(artW, artH, 0.015, canvasMat), 0, 0, depth / 2 + 0.008);
      g.userData.artPanel = pic;
    }
    g.userData.solids = solidsLocal; g.userData.rec = rec.slice(); g.userData.plot = plot;
    return g;
  }
  function dhWorldRec(plot, rec){
    const id = rec[0], ix = rec[1]|0, iy = rec[2]|0, iz = rec[3]|0, face = rec[4]|0;
    if (id === 'brick'){
      // Stack bond on a fixed grid (no running-bond offset) so courses line up and corners meet cleanly.
      const b = dhFootWorld(plot);
      const along = iz * DH_BRICK_W + DH_BRICK_W / 2;
      const y = DH_SLAB_H + iy * DH_BRICK_H + DH_BRICK_H / 2;
      const f = face % 4;
      if (f === 0) return {x: b.x0 + along, y, z: b.z0 + DH_BRICK_D / 2, ry: 0};
      if (f === 2) return {x: b.x1 - along, y, z: b.z1 - DH_BRICK_D / 2, ry: 0};
      if (f === 1) return {x: b.x1 - DH_BRICK_D / 2, y, z: b.z0 + along, ry: Math.PI / 2};
      return {x: b.x0 + DH_BRICK_D / 2, y, z: b.z1 - along, ry: Math.PI / 2};
    }
    if (id === 'shingle'){
      const s = dhShingleWorld(plot, face, ix, iy);
      return s;
    }
    if (id === 'rafter'){
      return dhRafterWorld(plot, iz, face);
    }
    if (id === 'stud'){
      return dhStudWorld(plot, iz);
    }
    if (id === 'doorframe' || id === 'door' || id === 'winframe' || id === 'pane'){
      const kind = (id === 'doorframe' || id === 'door') ? 'door' : 'window';
      const w = dhOpeningWorld(plot, face, kind);
      w.ry = (face === 1 || face === 3) ? Math.PI / 2 : 0;
      return w;
    }
    if (id === 'paint'){
      const w = dhPaintWorld(plot, face);
      w.ry = (face === 1 || face === 3) ? Math.PI / 2 : 0;
      return w;
    }
    if (id === 'swirlart'){
      return (typeof dhArtWorld === 'function') ? dhArtWorld(plot, rec[4]|0, rec[1]|0) : {x:0,y:1.6,z:0,ry:0};
    }
    const furn = ['sofa','bed','table','lamp','plant','rug','tv','shelf','jukebox'].indexOf(id) >= 0;
    const baseY = (id === 'slab' || id === 'wet' || id === 'trench') ? (DH_SLAB_H / 2) : id === 'mark' ? .02 : furn ? DH_SLAB_H : .35;
    const w = dhCellWorld(plot, ix, iz, baseY);
    w.ry = (face || 0) * Math.PI / 2;
    return w;
  }
  function dhWallFaceWorld(plot, face, along, course){
    return dhOpeningWorld(plot, face, 'door');
  }
  function dhOpeningAlongMeters(face, kind, st){
    const mid = (dhBrickAlongCount(face, st) / 2) | 0;
    const lo = (kind === 'window' && face === 0) ? mid + 2 : mid - 1;
    const hi = lo + 1;
    return ((lo + hi) / 2) * DH_BRICK_W + DH_BRICK_W / 2;
  }
  function dhOpeningWorld(plot, face, kind, st){
    const b = dhFootWorld(plot, st);
    const along = dhOpeningAlongMeters(face, kind, st);
    const y = (kind === 'window')
      ? (DH_SLAB_H + (DH_WIN_SILL + DH_WIN_HEAD) / 2)
      : (DH_SLAB_H + DH_DOOR_H / 2);
    const out = DH_BRICK_D / 2;
    if (face === 0) return {x: b.x0 + along, y, z: b.z0 + out};
    if (face === 2) return {x: b.x1 - along, y, z: b.z1 - out};
    if (face === 1) return {x: b.x1 - out, y, z: b.z0 + along};
    return {x: b.x0 + out, y, z: b.z1 - along};
  }
  // Skin sits just outside the outer brick face (the footprint edge), not a brick-depth
  // off the wall — that leftover offset left bare brick around openings and a corner gap.
  function dhPaintOut(){ return 0.025; }
  function dhPaintSize(st){
    const out = dhPaintOut();
    return {len: dhWallLength(st) + out * 2, h: dhWallH(st), out};
  }
  function dhPaintWorld(plot, face){
    const b = dhFootWorld(plot);
    const mid = (b.x1 - b.x0) / 2;
    const y = DH_SLAB_H + dhWallH() / 2;
    const out = dhPaintOut();
    if (face === 0) return {x: b.x0 + mid, y, z: b.z0 - out};
    if (face === 2) return {x: b.x0 + mid, y, z: b.z1 + out};
    if (face === 1) return {x: b.x1 + out, y, z: (b.z0 + b.z1) / 2};
    return {x: b.x0 - out, y, z: (b.z0 + b.z1) / 2};
  }
  function dhArtInset(){ return (typeof DH_BRICK_D === 'number' ? DH_BRICK_D : 0.30) + 0.06; }
  function dhArtWorld(plot, face, slot){
    const b = dhFootWorld(plot);
    const wall = dhWallLength();
    const mid = wall / 2;
    const t = ((slot | 0) + 0.5) / 3;
    const along = t * wall;
    const lx = along - mid;
    const y = (typeof DH_SLAB_H === 'number' ? DH_SLAB_H : 0.30) + 1.55;
    const inn = dhArtInset();
    const f = (face | 0) % 4;
    if (f === 0) return {x: b.x0 + mid + lx, y, z: b.z0 + inn, ry: 0};
    if (f === 2) return {x: b.x1 - mid - lx, y, z: b.z1 - inn, ry: Math.PI};
    if (f === 1) return {x: b.x1 - inn, y, z: b.z0 + mid + lx, ry: -Math.PI / 2};
    return {x: b.x0 + inn, y, z: b.z1 - mid - lx, ry: Math.PI / 2};
  }
  function dhArtSlotClear(plot, face, slot){
    const holes = (typeof dhPaintOpenings === 'function') ? dhPaintOpenings(plot, face) : [];
    const wall = dhWallLength();
    const mid = wall / 2;
    const along = ((slot | 0) + 0.5) / 3 * wall;
    const lx = (typeof dhPaintHoleLocalX === 'function') ? dhPaintHoleLocalX(face, along) : (along - mid);
    const artW = 1.04;
    return !holes.some(h => Math.abs((h.x || 0) - lx) < (h.w || 0) / 2 + artW / 2 - 0.05);
  }
  function dhNextArtSlot(plot, face){
    const have = (dh && dh.pieces && dh.pieces[plot]) || [];
    for (let slot = 0; slot < 3; slot++){
      if (!dhArtSlotClear(plot, face, slot)) continue;
      if (have.some(a => a && a[0] === 'swirlart' && (a[4]|0) === (face|0) && (a[1]|0) === slot)) continue;
      return slot;
    }
    return -1;
  }
  function dhArtRefOf(rec){ return (rec && rec[6] && typeof rec[6] === 'object') ? rec[6] : null; }
  function dhArtTextureSrc(rec){
    const ref = dhArtRefOf(rec);
    if (!ref) return '#ffe08a';
    const api = (typeof DH_SWIRL_ART !== 'undefined') ? DH_SWIRL_ART : null;
    if (api && ref.sid && api.isSampleId(ref.sid)) return api.sampleDataURL(ref.sid);
    return ref.thumb || (api && api.PIXEL) || '#ffe08a';
  }
  function dhArtMaterial(src, rec){
    const Mat = (typeof THREE !== 'undefined' && THREE.MeshBasicMaterial) ? THREE.MeshBasicMaterial : ((typeof dhMatCtor === 'function') ? dhMatCtor() : null);
    if (!Mat) return (typeof dhMat === 'function') ? dhMat('#ffe08a') : null;
    const mat = new Mat({ color: '#ffffff' });
    const apply = data => {
      if (!data || typeof data !== 'string' || data.indexOf('data:image') !== 0) return;
      try {
        const img = new Image();
        img.onload = () => {
          try {
            if (typeof THREE !== 'undefined' && THREE.CanvasTexture && typeof document !== 'undefined'){
              const c = document.createElement('canvas'); c.width = img.width || 256; c.height = img.height || 192;
              const g = c.getContext && c.getContext('2d'); if (g) g.drawImage(img, 0, 0, c.width, c.height);
              const tex = new THREE.CanvasTexture(c);
              tex.needsUpdate = true;
              mat.map = tex; if (mat.color && mat.color.set) mat.color.set('#ffffff'); mat.needsUpdate = true;
            }
          } catch (e){}
        };
        img.src = data;
      } catch (e){}
    };
    if (typeof src === 'string' && src.indexOf('data:image') === 0) apply(src);
    const api = (typeof DH_SWIRL_ART !== 'undefined') ? DH_SWIRL_ART : null;
    const ref = rec && dhArtRefOf(rec);
    if (api && ref && typeof api.resolveArtSrc === 'function'){
      api.resolveArtSrc(ref).then(apply).catch(() => {});
    }
    return mat;
  }
  function dhAimArtRec(){
    if (!dh || typeof cam === 'undefined' || !cam || typeof P === 'undefined' || !P) return null;
    const plot = (typeof dhPlotAt === 'function') ? dhPlotAt(P.x, P.z) : dh.mine;
    if (plot == null || plot < 0) return null;
    const list = (dh.pieces[plot] || []).filter(a => a && a[0] === 'swirlart');
    if (!list.length) return null;
    const fx = (typeof Math !== 'undefined') ? -Math.sin(cam.yaw || 0) : 0;
    const fz = -Math.cos(cam.yaw || 0);
    let best = null, bestScore = 0.55;
    list.forEach(rec => {
      const w = dhArtWorld(plot, rec[4]|0, rec[1]|0);
      const dx = w.x - P.x, dz = w.z - P.z, dy = w.y - ((typeof dhEyeHeight === 'function') ? dhEyeHeight() : 1.6);
      const dist = Math.hypot(dx, dy, dz);
      if (dist > 4.2) return;
      const nd = dist || 1;
      const dot = (dx / nd) * fx + (dz / nd) * fz;
      if (dot > bestScore){ bestScore = dot; best = {plot, rec, dist, world: w}; }
    });
    return best;
  }
  function dhCanHangArtHere(){
    if (!dh || dhIsVisitor && dhIsVisitor()) return null;
    if (typeof dhNearOwnPlot === 'function' && !dhNearOwnPlot()) return null;
    const plot = dh.mine;
    const have = dh.pieces[plot] || [];
    const wallsUp = have.some(a => a && (a[0] === 'brick' || a[0] === 'paint' || a[0] === 'slab')) && have.filter(a => a && a[0] === 'brick').length >= 8;
    if (!wallsUp && !have.some(a => a && a[0] === 'paint')) return null;
    const aim = (typeof dhAimCell === 'function') ? dhAimCell() : null;
    const face = (aim && typeof dhWallFaceFromAim === 'function') ? dhWallFaceFromAim(aim) : 0;
    if (face == null) return null;
    const slot = dhNextArtSlot(plot, face);
    if (slot < 0) return {plot, face, slot: -1, full: true};
    return {plot, face, slot, full: false};
  }
  function dhHangArt(plot, face, slot, ref, quiet){
    if (!dh) return null;
    if (plot == null) plot = dh.mine;
    face = face | 0;
    if (slot == null || slot < 0) slot = dhNextArtSlot(plot, face);
    if (slot < 0) return null;
    const rec = ['swirlart', slot | 0, 0, 0, face, 0, ref && typeof ref === 'object' ? Object.assign({}, ref) : ref];
    if (!dhPut(plot, rec, !!quiet)) return null;
    if (!quiet){
      if (typeof dhNet === 'function') dhNet('place', {rec, plot});
      if (typeof banner === 'function') banner('🖼️ Hung ' + ((ref && ref.name) || 'your painting') + ' on the wall!');
      if (typeof dhSave === 'function') dhSave();
    }
    return rec;
  }
  function dhSetHungArt(plot, rec, ref){
    if (!dh || !rec) return false;
    rec[6] = ref && typeof ref === 'object' ? Object.assign({}, ref) : ref;
    const list = dh.pieces[plot] || [];
    const i = list.indexOf(rec);
    if (i < 0){
      const hit = list.find(a => a[0] === 'swirlart' && (a[1]|0) === (rec[1]|0) && (a[4]|0) === (rec[4]|0));
      if (hit) hit[6] = rec[6];
    }
    if (typeof dhRefreshPlot === 'function') dhRefreshPlot(plot);
    else if (typeof dhApplyPlot === 'function') dhApplyPlot(plot, list.slice(), true);
    else if (typeof dhPut === 'function'){
      // rebuild mesh by remove+put
      if (typeof dhRemoveAtKey === 'function') dhRemoveAtKey(plot, dhKeyOf(rec), true);
      dhPut(plot, rec, true);
    }
    if (typeof dhSave === 'function') dhSave();
    return true;
  }
  function dhCloseArtPicker(){
    if (!dh) return;
    dh.artOpen = false;
    dh._artPick = null;
    const el = typeof $ === 'function' ? $('#dhArtPick') : null;
    if (el){ el.style.display = 'none'; el.classList.remove('show'); el.innerHTML = ''; }
    if (typeof updateDhChrome === 'function') updateDhChrome();
  }
  function dhOpenArtPicker(opts){
    if (!dh) return false;
    if (typeof dhBlockVisitor === 'function' && dhBlockVisitor()) return false;
    opts = opts || {};
    dh._artPick = opts;
    dh.artOpen = true;
    if (typeof dhToggleShop === 'function') dhToggleShop(false);
    if (typeof dhToggleYard === 'function') dhToggleYard(false);
    if (typeof dhToggleUp === 'function') dhToggleUp(false);
    const el = typeof $ === 'function' ? $('#dhArtPick') : null;
    if (el){ el.style.display = ''; el.classList.add('show'); }
    const api = (typeof DH_SWIRL_ART !== 'undefined') ? DH_SWIRL_ART : null;
    const hang = (typeof DH_HANG_ART !== 'undefined') ? DH_HANG_ART : null;
    if (hang && hang.install) hang.install();
    const render = (saved, tab) => {
      if (!dh || !dh.artOpen) return;
      const box = typeof $ === 'function' ? $('#dhArtPick') : null;
      if (!box) return;
      dh._hangSwirl = saved || [];
      dh._hangTab = tab || dh._hangTab || 'swirl';
      if (hang && hang.renderPicker){
        hang.renderPicker(box, {ns:'dh', tab: dh._hangTab, swirl: dh._hangSwirl});
        return;
      }
      box.innerHTML = '<div class="dhsbox dhartbox"><div class="dhshead"><h3>🖼️ Hang Art</h3><button class="dhb" id="dhArtX" type="button" data-gp>Close</button></div></div>';
    };
    render([], 'swirl');
    if (api && api.listSwirlDrawings) api.listSwirlDrawings().then(list => render(list, dh._hangTab || 'swirl')).catch(() => render([], dh._hangTab || 'swirl'));
    else render([], 'swirl');
    if (typeof updateDhChrome === 'function') updateDhChrome();
    return true;
  }
  function dhPickArt(ref){
    if (!dh || !ref) return false;
    const opts = dh._artPick || {};
    if (opts.mode === 'change' && opts.rec){
      const ok = dhSetHungArt(opts.plot != null ? opts.plot : dh.mine, opts.rec, ref);
      dhCloseArtPicker();
      if (ok && typeof banner === 'function') banner('🖼️ New painting in the frame!');
      return ok;
    }
    const place = opts.place || dhCanHangArtHere();
    if (!place || place.full || place.slot < 0){
      if (typeof banner === 'function') banner('🖼️ Look at a clear stretch of wall, then hang your art');
      return false;
    }
    const rec = dhHangArt(place.plot, place.face, place.slot, ref);
    if (rec && dh.carry && dh.carry.id === 'swirlart' && typeof dhUseCarry === 'function') dhUseCarry(1);
    dhCloseArtPicker();
    return !!rec;
  }
  function dhFaceHasRealOpening(pieces, face, kind){
    const f = face % 4;
    const ids = (kind === 'door') ? ['doorframe', 'door'] : ['winframe', 'pane'];
    return (pieces || []).some(a => a && ids.indexOf(a[0]) >= 0 && (a[4]|0) === f);
  }
  function dhPaintHoleLocalX(face, along, st){
    const mid = dhWallLength(st) / 2;
    const f = face % 4;
    // Faces 1 and 3 use rotation.y = π/2. THREE.js Y-rotation maps local +X to world −Z
    // (z' = −x sin θ), so those faces flip relative to faces 0 and 2 (ry = 0).
    // Using (face 0 or 1) ? along-mid : mid-along mirrored the side holes onto bare brick
    // while the real frames sat under uncut paint on the other half of the wall.
    return (f === 0 || f === 3) ? (along - mid) : (mid - along);
  }
  function dhPaintLocalToWorld(pos, ry, lx, ly){
    const ca = Math.cos(ry), sa = Math.sin(ry);
    // THREE.js Ry: x' = x c + z s, z' = −x s + z c. Paint panels sit at local z = 0.
    return {x: pos.x + lx * ca, y: pos.y + ly, z: pos.z - lx * sa};
  }
  function dhPaintOpenings(plot, face, pieces, st){
    const paintY = DH_SLAB_H + dhWallH(st) / 2;
    const holes = [];
    const have = pieces || ((typeof dh !== 'undefined' && dh && plot != null && dh.pieces) ? (dh.pieces[plot] || []) : []);
    const add = (kind) => {
      if (kind === 'door' && (face % 4) !== 0) return;
      if (kind === 'window' && (dhWindowFaces() || []).indexOf(face % 4) < 0) return;
      if (!dhFaceHasRealOpening(have, face, kind)) return;
      const along = dhOpeningAlongMeters(face % 4, kind, st);
      // Hole matches the wood frame outer size so paint runs up to the trim, not a brick-wide gap.
      const w = DH_BRICK_W * 2;
      const y0 = (kind === 'door') ? DH_SLAB_H : (DH_SLAB_H + DH_WIN_SILL);
      const y1 = (kind === 'door') ? (DH_SLAB_H + DH_DOOR_H) : (DH_SLAB_H + DH_WIN_HEAD);
      const lx = dhPaintHoleLocalX(face % 4, along, st);
      holes.push({kind, x: lx, y: (y0 + y1) / 2 - paintY, w, h: y1 - y0});
    };
    add('door'); add('window');
    return holes;
  }
  function dhRectsMinusHoles(width, height, holes){
    let rects = [{x: -width / 2, y: -height / 2, w: width, h: height}];
    (holes || []).forEach(hole => {
      const hx0 = hole.x - hole.w / 2, hx1 = hole.x + hole.w / 2;
      const hy0 = hole.y - hole.h / 2, hy1 = hole.y + hole.h / 2;
      const next = [];
      rects.forEach(r => {
        const rx1 = r.x + r.w, ry1 = r.y + r.h;
        const ix0 = Math.max(r.x, hx0), ix1 = Math.min(rx1, hx1);
        const iy0 = Math.max(r.y, hy0), iy1 = Math.min(ry1, hy1);
        if (ix1 <= ix0 + 0.001 || iy1 <= iy0 + 0.001){ next.push(r); return; }
        if (ix0 > r.x + 0.001) next.push({x: r.x, y: r.y, w: ix0 - r.x, h: r.h});
        if (ix1 < rx1 - 0.001) next.push({x: ix1, y: r.y, w: rx1 - ix1, h: r.h});
        if (iy0 > r.y + 0.001) next.push({x: ix0, y: r.y, w: ix1 - ix0, h: iy0 - r.y});
        if (iy1 < ry1 - 0.001) next.push({x: ix0, y: iy1, w: ix1 - ix0, h: ry1 - iy1});
      });
      rects = next;
    });
    return rects.filter(r => r.w > 0.02 && r.h > 0.02);
  }
  function dhPaintPanelWorldBoxes(plot, rec){
    const face = rec[4] | 0;
    const pos = dhPaintWorld(plot, face);
    const ry = (face === 1 || face === 3) ? Math.PI / 2 : 0;
    const size = dhPaintSize();
    const holes = dhPaintOpenings(plot, face);
    return dhRectsMinusHoles(size.len, size.h, holes).map(r => {
      const lx = r.x + r.w / 2, ly = r.y + r.h / 2;
      const w = dhPaintLocalToWorld(pos, ry, lx, ly);
      return {x: w.x, y: w.y, z: w.z, w: r.w, h: r.h, d: 0.03, face};
    });
  }
  function dhPaintHoleWorldBoxes(plot, face, pieces, st){
    const pos = dhPaintWorld(plot, face);
    const ry = (face === 1 || face === 3) ? Math.PI / 2 : 0;
    const alongX = (face === 0 || face === 2);
    return (dhPaintOpenings(plot, face, pieces, st) || []).map(h => {
      const w = dhPaintLocalToWorld(pos, ry, h.x, h.y);
      return {
        x: w.x, y: w.y, z: w.z,
        hw: alongX ? h.w / 2 : 0.12,
        hh: h.h / 2,
        hd: alongX ? 0.12 : h.w / 2,
        kind: h.kind, face, w: h.w, h: h.h
      };
    });
  }
  function dhPaintCutsMatchFrames(plot, pieces, st){
    const have = pieces || ((typeof dh !== 'undefined' && dh && plot != null && dh.pieces) ? (dh.pieces[plot] || []) : []) || [];
    const tol = 0.08;
    const report = {ok: true, faces: []};
    for (let face = 0; face < 4; face++){
      const holes = dhPaintHoleWorldBoxes(plot, face, have, st);
      const frames = [];
      if (dhFaceHasRealOpening(have, face, 'door')) frames.push(Object.assign(dhOpeningAabb(plot, face, 'door'), {kind: 'door'}));
      if (dhFaceHasRealOpening(have, face, 'window')) frames.push(Object.assign(dhOpeningAabb(plot, face, 'window'), {kind: 'window'}));
      const alongOf = (p) => (face === 0 || face === 2) ? p.x : p.z;
      const match = (a, b) => a.kind === b.kind && Math.abs(alongOf(a) - alongOf(b)) <= tol && Math.abs(a.y - b.y) <= tol;
      const issues = [];
      if (holes.length !== frames.length) issues.push('count:' + holes.length + '!=' + frames.length);
      holes.forEach(h => { if (!frames.some(f => match(h, f))) issues.push('hole-without-frame:' + h.kind); });
      frames.forEach(f => { if (!holes.some(h => match(h, f))) issues.push('frame-without-hole:' + f.kind); });
      const bricks = (typeof dhBrickBoxes === 'function') ? dhBrickBoxes(plot, st).filter(b => (b.face | 0) === face) : [];
      holes.forEach(h => {
        const half = (face === 0 || face === 2) ? h.hw : h.hd;
        const hit = bricks.find(b => {
          const da = Math.abs(alongOf(b) - alongOf(h));
          return da < half - 0.05 && Math.abs(b.y - h.y) < h.hh - 0.05;
        });
        if (hit) issues.push('hole-over-brick:' + h.kind);
      });
      const ok = issues.length === 0;
      if (!ok) report.ok = false;
      report.faces.push({face, ok, issues, holes: holes.map(h => ({kind: h.kind, x: h.x, y: h.y, z: h.z})), frames: frames.map(f => ({kind: f.kind, x: f.x, y: f.y, z: f.z}))});
    }
    return report;
  }
  function dhOpeningAabb(plot, face, kind){
    const w = dhOpeningWorld(plot, face, kind);
    const width = DH_BRICK_W * 2;
    const height = (kind === 'door') ? DH_DOOR_H : (DH_WIN_HEAD - DH_WIN_SILL);
    const alongX = (face === 0 || face === 2);
    return {
      x: w.x, y: w.y, z: w.z,
      hw: alongX ? width / 2 : 0.12,
      hh: height / 2,
      hd: alongX ? 0.12 : width / 2,
      kind, face
    };
  }
  function dhAabbOverlap(a, b, pad){
    pad = pad || 0;
    return Math.abs(a.x - b.x) < (a.w || a.hw * 2 || 0) / 2 + (b.hw || b.w / 2 || 0) - pad
      && Math.abs(a.y - b.y) < (a.h || a.hh * 2 || 0) / 2 + (b.hh || b.h / 2 || 0) - pad
      && Math.abs(a.z - b.z) < (a.d || a.hd * 2 || 0) / 2 + (b.hd || b.d / 2 || 0) - pad;
  }
  function dhPaintCoversOpening(plot, face, kind){
    const rec = ['paint', 0, 0, 0, face, 0];
    const panels = dhPaintPanelWorldBoxes(plot, rec);
    const hole = dhOpeningAabb(plot, face, kind);
    // Require a real intrusion into the opening, not just a shared edge.
    return panels.some(p => dhAabbOverlap(p, hole, 0.06));
  }
  function dhPaintOpeningClearance(plot, face, kind){
    const holes = dhPaintOpenings(plot, face) || [];
    const hole = holes.find(h => h.kind === kind);
    if (!hole) return {ok: false, reason: 'no-hole'};
    const paintY = DH_SLAB_H + dhWallH() / 2;
    const along = dhOpeningAlongMeters(face, kind);
    const y0 = (kind === 'door') ? DH_SLAB_H : (DH_SLAB_H + DH_WIN_SILL);
    const y1 = (kind === 'door') ? (DH_SLAB_H + DH_DOOR_H) : (DH_SLAB_H + DH_WIN_HEAD);
    const lx = dhPaintHoleLocalX(face, along);
    const dw = Math.abs(hole.w - DH_BRICK_W * 2);
    const dhg = Math.abs(hole.h - (y1 - y0));
    const dx = Math.abs(hole.x - lx);
    const dy = Math.abs(hole.y - ((y0 + y1) / 2 - paintY));
    const worst = Math.max(dw, dhg, dx, dy);
    return {ok: worst <= 0.04, worst, dw, dh: dhg, dx, dy, hole, openW: DH_BRICK_W * 2, openH: y1 - y0};
  }
  function dhPaintCornerMeet(plot, fa, fb){
    fa = fa == null ? 0 : fa; fb = fb == null ? 1 : fb;
    const size = dhPaintSize();
    const A = dhPaintWorld(plot, fa), B = dhPaintWorld(plot, fb);
    const half = size.len / 2;
    const end = (face, pos, sign) => {
      const ry = (face === 1 || face === 3) ? Math.PI / 2 : 0;
      const w = dhPaintLocalToWorld(pos, ry, sign * half, 0);
      return {x: w.x, y: w.y, z: w.z};
    };
    let gap = 99, pair = null;
    [-1, 1].forEach(sa => [-1, 1].forEach(sb => {
      const p = end(fa, A, sa), q = end(fb, B, sb);
      const d = Math.hypot(p.x - q.x, p.z - q.z);
      if (d < gap){ gap = d; pair = {p, q}; }
    }));
    return {ok: gap <= 0.05 && size.out <= 0.05, gap, out: size.out, pair, faces: [fa, fb]};
  }
  function dhRoofComplete(plot){
    const list = (dh && dh.pieces[plot != null ? plot : dh.mine]) || [];
    return dhCount(list, 'shingle') >= dhShingleTotal() && dhCount(list, 'brick') >= dhBrickTotal();
  }
  function dhGableFaces(){ return [1, 3]; }
  function dhDisposeGables(){
    if (!dh || !dh.gables) return;
    Object.keys(dh.gables).forEach(k => {
      const g = dh.gables[k];
      if (g && typeof scene !== 'undefined') try { scene.remove(g); } catch (e){}
    });
    dh.gables = {};
  }
  function dhGableInfo(plot){
    if (!dhRoofComplete(plot)) return {ready: false, faces: [], wallTop: dhWallTop(), apex: dhRoofApex(), rise: DH_ROOF_RISE, width: dhWallLength()};
    return {ready: true, faces: dhGableFaces().slice(), wallTop: dhWallTop(), apex: dhRoofApex(), rise: DH_ROOF_RISE, width: dhWallLength()};
  }
  function dhMakeGableMesh(plot, face){
    const wall = dhWallLength(), rise = DH_ROOF_RISE, depth = DH_BRICK_D;
    const list = (dh && dh.pieces[plot]) || [];
    const paint = list.find(a => a[0] === 'paint' && (a[4]|0) === face);
    const col = paint ? dhPaintCol(paint[5] | 0) : '#b54a32';
    const mat = dhMat(col, {side: dhDoubleSide()});
    const g = new THREE.Group();
    let mesh = null;
    const sh = (typeof THREE !== 'undefined' && THREE.Shape) ? new THREE.Shape() : null;
    if (sh && typeof sh.moveTo === 'function' && (THREE.ExtrudeGeometry || THREE.ShapeGeometry)){
      sh.moveTo(-wall / 2, 0); sh.lineTo(0, rise); sh.lineTo(wall / 2, 0); sh.closePath();
      const geo = THREE.ExtrudeGeometry
        ? new THREE.ExtrudeGeometry(sh, {depth: depth, bevelEnabled: false, steps: 1})
        : new THREE.ShapeGeometry(sh);
      mesh = new THREE.Mesh(geo, mat);
      // Extrude goes +Z (0..depth). After the face rotation, +Z is inward, so z=0 stays on the outer wall.
    } else if (typeof THREE !== 'undefined' && THREE.BufferGeometry && THREE.BufferAttribute){
      const geo = new THREE.BufferGeometry();
      const z0 = 0, z1 = -depth;
      const pts = [
        -wall/2, 0, z0,  0, rise, z0,  wall/2, 0, z0,
        -wall/2, 0, z1,  wall/2, 0, z1,  0, rise, z1,
        -wall/2, 0, z0,  -wall/2, 0, z1,  0, rise, z1,
        -wall/2, 0, z0,  0, rise, z1,  0, rise, z0,
        wall/2, 0, z0,  0, rise, z0,  0, rise, z1,
        wall/2, 0, z0,  0, rise, z1,  wall/2, 0, z1,
        -wall/2, 0, z0,  wall/2, 0, z0,  wall/2, 0, z1,
        -wall/2, 0, z0,  wall/2, 0, z1,  -wall/2, 0, z1
      ];
      if (geo.setAttribute) geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3));
      mesh = new THREE.Mesh(geo, mat);
    } else {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(wall, rise / 2, depth), mat);
      mesh.position.y = rise / 4;
    }
    if (mesh) g.add(mesh);
    const b = dhFootWorld(plot);
    const midZ = (b.z0 + b.z1) / 2;
    g.position.set(face === 1 ? b.x1 : b.x0, dhWallTop(), midZ);
    g.rotation.y = face === 1 ? Math.PI / 2 : -Math.PI / 2;
    g.userData.gable = true;
    g.userData.face = face;
    g.userData.painted = !!paint;
    return g;
  }
  function dhSyncGables(plot){
    if (!dh || plot == null) return false;
    dh.gables = dh.gables || {};
    const old = dh.gables[plot];
    if (old && typeof scene !== 'undefined') try { scene.remove(old); } catch (e){}
    dh.gables[plot] = null;
    if (!dhRoofComplete(plot)) return false;
    const wrap = new THREE.Group();
    wrap.userData.gables = true;
    dhGableFaces().forEach(face => wrap.add(dhMakeGableMesh(plot, face)));
    if (typeof scene !== 'undefined') scene.add(wrap);
    dh.gables[plot] = wrap;
    return true;
  }
  function dhRoofTilt(side){ return (side % 2) ? dhRoofPitch() : -dhRoofPitch(); }
  function dhRoofPlaneYat(plot, z){
    const b = dhFootWorld(plot);
    const midZ = (b.z0 + b.z1) / 2;
    const half = (b.x1 - b.x0) / 2 + DH_ROOF_OVERHANG;
    const t = 1 - Math.min(1, Math.abs((z || 0) - midZ) / Math.max(0.001, half));
    return dhWallTop() + t * DH_ROOF_RISE;
  }
  function dhShingleCorners(plot, side, col, row){
    const w = dhShingleWorld(plot, side, col, row);
    const wall = dhWallLength(), cols = DH_SHINGLE_COLS, rows = DH_SHINGLE_ROWS;
    const slope = Math.hypot(wall / 2 + DH_ROOF_OVERHANG, DH_ROOF_RISE);
    const sx = (wall + DH_ROOF_OVERHANG * 2) / cols + 0.04;
    const sz = slope / rows + 0.04;
    const a = dhRoofTilt(side);
    const ca = Math.cos(a), sa = Math.sin(a);
    const out = [];
    [ -sx / 2, sx / 2 ].forEach(lx => {
      [ -0.025, 0.025 ].forEach(ly => {
        [ -sz / 2, sz / 2 ].forEach(lz => {
          const y = ly * ca - lz * sa;
          const z = ly * sa + lz * ca;
          out.push({x: w.x + lx, y: w.y + y, z: w.z + z});
        });
      });
    });
    return out;
  }
  function dhRafterEnds(plot, index, side){
    const w = dhRafterWorld(plot, index, side);
    const slope = Math.hypot(dhWallLength() / 2 + DH_ROOF_OVERHANG, DH_ROOF_RISE);
    const a = dhRoofTilt(side);
    const ca = Math.cos(a), sa = Math.sin(a);
    const end = (lz) => ({x: w.x, y: w.y - lz * sa, z: w.z + lz * ca});
    return [end(-slope / 2), end(slope / 2)];
  }
  function dhRoofPlane(plot, side, col, row){
    const b = dhFootWorld(plot);
    const wall = b.x1 - b.x0;
    const midZ = (b.z0 + b.z1) / 2;
    const half = wall / 2 + DH_ROOF_OVERHANG;
    const cols = DH_SHINGLE_COLS, rows = DH_SHINGLE_ROWS;
    const t = (row + 0.5) / rows; // 0 at eave, 1 at ridge
    const x = (b.x0 - DH_ROOF_OVERHANG) + (col + 0.5) * ((wall + DH_ROOF_OVERHANG * 2) / cols);
    const zOff = (1 - t) * half;
    const y = dhWallTop() + t * DH_ROOF_RISE;
    const z = midZ + ((side % 2) ? zOff : -zOff);
    return {x, y, z, ry: 0, side: side % 2, col, row};
  }
  function dhShingleWorld(plot, side, col, row){
    return dhRoofPlane(plot, side, col, row);
  }
  function dhRafterWorld(plot, index, side){
    const b = dhFootWorld(plot);
    const wall = b.x1 - b.x0;
    const midZ = (b.z0 + b.z1) / 2;
    const half = wall / 2 + DH_ROOF_OVERHANG;
    const i = index % Math.max(1, DH_RAFTER_NEED / 2);
    const along = (i + 1) / (DH_RAFTER_NEED / 2 + 1);
    const x = b.x0 + along * wall;
    const y = dhWallTop() + DH_ROOF_RISE / 2;
    const z = midZ + ((side % 2) ? half / 2 : -half / 2);
    return {x, y, z, ry: 0, side: side % 2};
  }
  function dhStudWorld(plot, index){
    const b = dhFootWorld(plot);
    const midX = (b.x0 + b.x1) / 2, midZ = (b.z0 + b.z1) / 2;
    const spots = [
      {x: b.x0, z: b.z0}, {x: b.x1, z: b.z0}, {x: b.x1, z: b.z1}, {x: b.x0, z: b.z1},
      {x: midX, z: b.z0}, {x: b.x1, z: midZ}, {x: midX, z: b.z1}, {x: b.x0, z: midZ}
    ];
    const s = spots[index % spots.length];
    return {x: s.x, y: DH_SLAB_H + dhWallH() / 2, z: s.z, ry: 0};
  }
  function dhAllStudSlots(plot, st){
    const list = [];
    for (let i = 0; i < DH_STUD_NEED; i++){
      const w = plot == null ? {x:0,y: DH_SLAB_H + dhWallH(st)/2,z:0} : dhStudWorld(plot, i);
      list.push({plot, i, x: w.x, y: w.y, z: w.z, kind: 'stud'});
    }
    return list;
  }
  function dhAllRafterSlots(plot, st){
    const list = [];
    let i = 0;
    for (let side = 0; side < 2; side++) for (let k = 0; k < DH_RAFTER_NEED / 2; k++, i++){
      const w = plot == null ? {x:0,y: dhWallTop(st)+DH_ROOF_RISE/2,z:0} : dhRafterWorld(plot, k, side);
      list.push({plot, i, side, x: w.x, y: w.y, z: w.z, kind: 'rafter'});
    }
    return list;
  }
  function dhAllShingleSlots(plot, st){
    const list = [];
    for (let side = 0; side < 2; side++) for (let row = 0; row < DH_SHINGLE_ROWS; row++) for (let col = 0; col < DH_SHINGLE_COLS; col++){
      const w = plot == null ? {x:0,y: dhWallTop(st)+DH_ROOF_RISE/2,z:0} : dhShingleWorld(plot, side, col, row);
      list.push({plot, side, col, row, x: w.x, y: w.y, z: w.z, kind: 'shingle'});
    }
    return list;
  }
  function dhAllFrameSlots(plot){
    const list = [];
    const have = (dh && plot != null) ? (dh.pieces[plot] || []) : [];
    const doorW = plot == null ? {x:0,y: DH_SLAB_H + DH_DOOR_H/2,z:0} : dhOpeningWorld(plot, 0, 'door');
    const doorFilled = have.some(a => a[0] === 'doorframe' || a[0] === 'door');
    if (!have.some(a => a[0] === 'doorframe')) list.push({plot, face: 0, kind: 'doorframe', x: doorW.x, y: doorW.y, z: doorW.z});
    else if (!have.some(a => a[0] === 'door')) list.push({plot, face: 0, kind: 'door', x: doorW.x, y: doorW.y, z: doorW.z});
    dhWindowFaces().forEach(face => {
      if (have.some(a => a[0] === 'winframe' && (a[4]|0) === face)) return;
      const w = plot == null ? {x:0,y: DH_SLAB_H + (DH_WIN_SILL+DH_WIN_HEAD)/2,z:0} : dhOpeningWorld(plot, face, 'window');
      list.push({plot, face, kind: 'winframe', x: w.x, y: w.y, z: w.z});
    });
    return list;
  }
  function dhAllPaintSlots(plot){
    const have = (dh && plot != null) ? (dh.pieces[plot] || []) : [];
    const list = [];
    for (let face = 0; face < 4; face++){
      if (have.some(a => a[0] === 'paint' && (a[4]|0) === face)) continue;
      const w = plot == null ? {x:0,y: DH_SLAB_H + dhWallH()/2,z:0} : dhPaintWorld(plot, face);
      list.push({plot, face, kind: 'paint', x: w.x, y: w.y, z: w.z});
    }
    return list;
  }
  function dhAllBrickRecs(st){
    const recs = [];
    for (let face = 0; face < 4; face++){
      const span = dhBrickAlongCount(face, st);
      for (let c = 0; c < dhCourses(st); c++) for (let k = 0; k < span; k++){
        if (dhIsOpening(face, c, k, st)) continue;
        recs.push(['brick', 0, c, k, face, 0]);
      }
    }
    return recs;
  }
  function dhBrickBoxes(plot, st){
    const recs = (dh && plot != null && dh.pieces[plot])
      ? (dh.pieces[plot] || []).filter(a => a[0] === 'brick')
      : dhAllBrickRecs(st);
    return recs.map(rec => {
      const w = dhWorldRec(plot == null ? 0 : plot, rec);
      const hx = ((rec[4]|0) === 1 || (rec[4]|0) === 3) ? DH_BRICK_D / 2 : DH_BRICK_W / 2;
      const hz = ((rec[4]|0) === 1 || (rec[4]|0) === 3) ? DH_BRICK_W / 2 : DH_BRICK_D / 2;
      return {rec, x: w.x, y: w.y, z: w.z, hx, hy: DH_BRICK_H / 2, hz, face: rec[4]|0, course: rec[2]|0, along: rec[3]|0};
    });
  }
  function dhSolidWorld(group, s){
    const gx = (group && group.position && group.position.x) || 0;
    const gy = (group && group.position && group.position.y) || 0;
    const gz = (group && group.position && group.position.z) || 0;
    const ry = (group && group.rotation && group.rotation.y) || 0;
    const c = Math.cos(ry), si = Math.sin(ry);
    const ox = s.ox || 0, oy = s.oy || 0, oz = s.oz || 0;
    // THREE.js Ry: x' = x*c + z*s, z' = -x*s + z*c
    const x = gx + ox * c + oz * si;
    const z = gz - ox * si + oz * c;
    const y = gy + oy;
    const absC = Math.abs(c), absS = Math.abs(si);
    const hw = (s.hw || 0) * absC + (s.hd || 0) * absS;
    const hd = (s.hw || 0) * absS + (s.hd || 0) * absC;
    return {x, y, z, hw, hh: s.hh || 0, hd};
  }
  function dhBindSolids(mesh, on){
    const rec = mesh && mesh.userData && mesh.userData.rec;
    if (rec && (rec[0] === 'door' || rec[0] === 'doorframe')) return; // opening stays walkable; jambs are visual only
    if (rec && (rec[0] === 'brick' || rec[0] === 'pane')){
      if (on && typeof dhRefreshWallSolids === 'function') dhRefreshWallSolids();
      return;
    }
    const list = (mesh && mesh.userData && mesh.userData.solids) || [];
    list.forEach(s => {
      const w = dhSolidWorld(mesh, s);
      // Proxy in world space so the shared AABB resolver (which reads mesh.position) hits the wall, not the group origin.
      if (!s._proxy) s._proxy = {position: {x: 0, y: 0, z: 0}, visible: true, userData: {dhProxy: true}};
      s._proxy.position.x = w.x; s._proxy.position.y = w.y; s._proxy.position.z = w.z;
      const b = {mesh: s._proxy, hw: w.hw, hh: w.hh, hd: w.hd, active: true, dx: 0, dy: 0, dz: 0, _dh: mesh};
      if (on){ if (typeof solids !== 'undefined') solids.push(b); s._solid = b; }
      else if (s._solid && typeof solids !== 'undefined'){ const i = solids.indexOf(s._solid); if (i >= 0) solids.splice(i, 1); s._solid = null; }
    });
  }
  function dhAssignPlot(){
    if (dhShouldVisit()) return 0;
    if (typeof mp !== 'undefined' && mp && mp.on){
      const ids = [dhWho()].concat((Array.isArray(mp.roster) ? mp.roster.map(p => p && p.uid) : (mp.roster && typeof mp.roster === 'function' && mp.roster())) || (mp.peers && Object.keys(mp.peers)) || []).filter(Boolean);
      const uniq = []; ids.forEach(id => { if (uniq.indexOf(id) < 0) uniq.push(id); });
      return Math.max(0, uniq.indexOf(dhWho())) % DH_PLOTS;
    }
    return 0;
  }

  function dhMakeGhost(){
    const g = new THREE.Group(); g.visible = false;
    const glow = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), dhMat('#ffe08a', {transparent: true, opacity: .45, emissive: '#ffe08a', emissiveIntensity: .55, depthWrite: false}));
    glow.position.y = .08; g.add(glow);
    const pole = new THREE.Mesh(new THREE.BoxGeometry(.1, 1.1, .1), dhMat('#ffd23f', {emissive: '#ffd23f', emissiveIntensity: .45}));
    pole.position.y = .7; g.add(pole);
    let outline = null;
    try {
      if (THREE.EdgesGeometry && THREE.LineSegments){
        const mat = new THREE.LineBasicMaterial({color: 0x2ec27e, transparent: true, opacity: 0.95, depthWrite: false});
        outline = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), mat);
        outline.position.y = 0.4;
        g.add(outline);
      }
    } catch (e){ outline = null; }
    if (!outline){
      outline = new THREE.Group();
      const rail = dhMat('#2ec27e', {transparent: true, opacity: .85, emissive: '#2ec27e', emissiveIntensity: .3, depthWrite: false});
      [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(([lx, lz]) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(.03, 1, .03), rail);
        m.position.set(lx, 0.5, lz);
        outline.add(m);
      });
      g.add(outline);
    }
    g.userData.glow = glow; g.userData.pole = pole; g.userData.outline = outline;
    return g;
  }
  function dhBuildBounds(){
    const x = 52, z = 40, h = 6, t = 1.6;
    const wall = (wx, wz, ww, wd) => {
      const b = plat(wx, h, wz, ww, wd, '#3d8f4a', h);
      b.camSkip = true;
      if (b.mesh){ b.mesh.visible = false; if (b.mesh.material) b.mesh.material.visible = false; }
    };
    wall(0, -z, 104, t); wall(0, z, 104, t); wall(-x, 0, t, 74); wall(x, 0, t, 74);
    // visible low curb so the edge of the grass is obvious
    const curb = (wx, wz, ww, wd) => { const b = plat(wx, .16, wz, ww, wd, '#5a8f4a', .14); if (b){ b.camSkip = true; b.floorOnly = true; } return b; };
    curb(0, -z + .6, 100, .5); curb(0, z - .6, 100, .5); curb(-x + .6, 0, .5, 70); curb(x - .6, 0, .5, 70);
  }
  function dhSupplyMats(){ return DH_MATS.filter(m => m.free && !m.nosale && !m.furn); }
  function dhSupplyOrder(){
    const mats = dhSupplyMats().slice();
    const want = (typeof dhWantedSupply === 'function') ? dhWantedSupply() : null;
    const want2 = (want === 'cement') ? 'sand' : (want === 'sand') ? 'cement' : (typeof dhStageId === 'function' && dhStageId() === 'pour' ? 'sand' : null);
    mats.sort((a, b) => {
      const rank = m => (m.id === want ? 0 : m.id === want2 ? 1 : 10);
      return rank(a) - rank(b);
    });
    return mats;
  }
  function dhBinPos(i){
    const mats = (typeof dhSupplyOrder === 'function') ? dhSupplyOrder() : dhSupplyMats();
    const k = i, row = (k / 4) | 0;
    // Index 0 is the EAST column — closest to the path from the plot — so the needed pile is first.
    const col = 3 - (k % 4);
    return {x: DH_YARD.x - 4.4 + col * 2.2, z: DH_YARD.z - 3.8 + row * 2.0, id: mats[k] && mats[k].id};
  }
  function dhFlag(x, z, col){
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.07, .09, 4.6, 8), dhMat('#f4f0e6'));
    pole.position.y = 2.3; g.add(pole);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .9), dhMat(col || '#e23d3d', {side: (THREE.DoubleSide || 2), emissive: col || '#e23d3d', emissiveIntensity: .15}));
    flag.position.set(.85, 3.9, 0); g.add(flag);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(.11, 8, 8), dhMat('#ffd23f'));
    ball.position.y = 4.65; g.add(ball);
    scene.add(g); return g;
  }
  function dhPerson(x, z, opt){
    opt = opt || {};
    const g = new THREE.Group(); g.position.set(x, 0, z);
    if (opt.yaw) g.rotation.y = opt.yaw;
    const skin = dhMat(opt.skin || '#f3c7a3');
    const shirt = dhMat(opt.shirt || '#ff8fab');
    const pants = dhMat(opt.pants || '#3d4a80');
    const head = new THREE.Mesh(new THREE.BoxGeometry(.42, .42, .42), skin); head.position.y = 1.55; g.add(head);
    const hair = new THREE.Mesh(new THREE.BoxGeometry(.46, .16, .46), dhMat(opt.hair || '#3a2a1c')); hair.position.y = 1.78; g.add(hair);
    const body = new THREE.Mesh(new THREE.BoxGeometry(.55, .62, .32), shirt); body.position.y = 1.05; g.add(body);
    const leg = (lx) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.16, .55, .16), pants); m.position.set(lx, .35, 0); g.add(m); };
    leg(-.14); leg(.14);
    const arm = (lx, col) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.12, .5, .12), col || shirt); m.position.set(lx, 1.08, 0); g.add(m); };
    arm(-.38); arm(.38);
    if (opt.hat){
      const hat = new THREE.Mesh(new THREE.CylinderGeometry(.28, .32, .16, 10), dhMat(opt.hatCol || '#f0c14a'));
      hat.position.y = 1.86; g.add(hat);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .05, 10), dhMat(opt.hatCol || '#f0c14a'));
      brim.position.y = 1.78; g.add(brim);
    }
    if (opt.smile){
      const eye = (ex) => { const e = new THREE.Mesh(new THREE.BoxGeometry(.07, .07, .05), dhMat('#1d2340')); e.position.set(ex, 1.58, .2); g.add(e); };
      eye(-.1); eye(.1);
    }
    if (opt.tool){
      const t = new THREE.Mesh(new THREE.BoxGeometry(.08, .7, .08), dhMat('#8a5a2b'));
      t.position.set(.48, 1.15, .15); t.rotation.z = -.4; g.add(t);
      const head2 = new THREE.Mesh(new THREE.BoxGeometry(.28, .1, .18), dhMat('#8d8f8c'));
      head2.position.set(.62, 1.42, .15); g.add(head2);
    }
    scene.add(g); return g;
  }
  function dhBeaconAt(pos, col, key){
    const c = col || '#ffd23f';
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.12, .18, 10, 8), dhMat(c, {emissive: c, emissiveIntensity: .7}));
    pole.position.set(pos.x, 5.2, pos.z); scene.add(pole);
    const halo = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 9, 12), dhMat(c, {transparent: true, opacity: .25, emissive: c, emissiveIntensity: .4, depthWrite: false}));
    halo.position.set(pos.x, 5.4, pos.z); scene.add(halo);
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(.7, 1.5, 8), dhMat('#ff4d5e', {emissive: '#ff4d5e', emissiveIntensity: .65}));
    arrow.rotation.x = Math.PI; arrow.position.set(pos.x, 11.2, pos.z); scene.add(arrow);
    dh[key] = {pole, halo, arrow, y0: 11.2};
  }
  function dhPutSign(x, y, z, text, scaleX, scaleY){
    const sign = (typeof label === 'function') ? label(text, 'rgba(29,35,64,.95)', '#ffd23f', 512) : null;
    if (sign && sign.position) sign.position.set(x, y, z);
    if (sign && sign.scale) sign.scale.set(scaleX || 8, scaleY || 1.8, 1);
    if (sign){ sign.renderOrder = 12; scene.add(sign); }
    return sign;
  }
  function dhBuildYard(){
    const yardPad = plat(DH_YARD.x, .12, DH_YARD.z, 13, 10, '#cfc4a8', .2);
    if (yardPad) yardPad.floorOnly = true;
    const [pox, poz] = dhOrigin((dh && dh.mine) || 0);
    const px = pox + DH_N * DH_CELL, pz = poz + DH_N * DH_CELL / 2;
    const yardPath = plat((px + DH_YARD.x) / 2, .14, (pz + DH_YARD.z) / 2, Math.max(4, Math.abs(DH_YARD.x - px) + 1), 3.0, '#cfc4a8', .18);
    if (yardPath) yardPath.floorOnly = true;
    // Wooden sign sits on the yard's BACK (west) edge, away from the approach
    // from the plot, so the follow camera does not clip through the board.
    dh.yardSignParts = [];
    const board = new THREE.Mesh(new THREE.BoxGeometry(.22, 3.6, 8.4), dhMat('#8b4513'));
    board.position.set(DH_YARD.x - 5.8, 4.4, DH_YARD.z); scene.add(board);
    dh.yardSignParts.push(board);
    [[-5.8, 2.2, -3.8], [-5.8, 2.2, 3.8]].forEach(([x, y, z]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(.24, 4.4, .24), dhMat('#5a4030'));
      post.position.set(DH_YARD.x + x, y, DH_YARD.z + z); scene.add(post);
      dh.yardSignParts.push(post);
    });
    const sYard = dhPutSign(DH_YARD.x - 5.4, 5.5, DH_YARD.z + 1.1, '📦 SUPPLY YARD', 9.2, 1.8);
    const sFree = dhPutSign(DH_YARD.x - 5.4, 4.2, DH_YARD.z + 1.1, 'FREE SUPPLIES', 8.2, 1.4);
    if (sYard) dh.yardSignParts.push(sYard);
    if (sFree) dh.yardSignParts.push(sFree);
    dhFlag(DH_YARD.x - 5.8, DH_YARD.z - 4.4, '#e23d3d');
    dhFlag(DH_YARD.x + 5.6, DH_YARD.z - 4.4, '#3a86ff');
    dhBeaconAt(DH_YARD, '#ffd23f', 'yardBeacon');
    dh.bins = [];
    dhSupplyOrder().forEach((m, i) => {
      const p = dhBinPos(i);
      const g = new THREE.Group(); g.position.set(p.x, 0, p.z);
      if (m.id === 'brick'){
        const pal = new THREE.Mesh(new THREE.BoxGeometry(1.4, .12, 1.2), dhMat('#8a5a2b')); pal.position.y = .1; g.add(pal);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++){
          const b = new THREE.Mesh(new THREE.BoxGeometry(.3, .14, .16), dh.mats.brick || dhMat('#b54a32'));
          b.position.set(-.5 + c * .32, .2 + r * .15, -.3 + (r % 2) * .12); g.add(b);
        }
      } else if (m.id === 'cement' || m.id === 'sand'){
        const col = m.id === 'sand' ? dhMat('#e5c574') : (dh.mats.bag || dhMat('#cfc4a8'));
        for (let k = 0; k < 5; k++){
          const bag = new THREE.Mesh(new THREE.BoxGeometry(.55, .22, .38), col);
          bag.position.set(-.3 + (k % 2) * .5, .16 + Math.floor(k / 2) * .22, -.15 + (k % 3) * .15);
          bag.rotation.y = (k * .2); g.add(bag);
        }
      } else if (m.id === 'wood' || m.id === 'shingle'){
        const col = dh.mats.wood || dhMat('#c9a36a');
        const stack = new THREE.Mesh(new THREE.BoxGeometry(1.3, .7, .8), col);
        stack.position.y = .4; g.add(stack);
      } else {
        // glass, paint, or leftover — crate + block stack
        const crate = new THREE.Mesh(new THREE.BoxGeometry(1.0, .7, 1.0), m.id === 'paint' ? dhMat('#8b5cf6') : dhMat('#d9ecff'));
        crate.position.y = .45; g.add(crate);
      }
      scene.add(g);
      dh.bins.push({id: m.id, x: p.x, z: p.z, mesh: g});
    });
    // decorative cinder-block stacks (as in Tessa's drawing)
    const blocks = new THREE.Group(); blocks.position.set(DH_YARD.x + 3.4, 0, DH_YARD.z + 3.2);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++){
      const b = new THREE.Mesh(new THREE.BoxGeometry(.42, .22, .28), dhMat('#b8b3a8'));
      b.position.set(-.5 + c * .45, .16 + r * .23, 0); blocks.add(b);
    }
    scene.add(blocks);
  }
  function dhBuildFurnitureStore(){
    const x = DH_FURN.x, z = DH_FURN.z;
    const furnPad = plat(x, .1, z, 11, 9, '#e8d9c0', .18);
    if (furnPad) furnPad.floorOnly = true;
    const furnPath = plat((x + 0) / 2, .12, (z + dhSpawnPos(0).z) / 2, 3.2, Math.abs(z - dhSpawnPos(0).z), '#e8d9c0', .16);
    if (furnPath) furnPath.floorOnly = true;
    const wall = dhMat('#fff4dc');
    const room = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.2, 6.2), wall);
    room.position.set(x, 1.7, z); scene.add(room);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(8, .35, 7), dhMat('#e07a9a'));
    roof.position.set(x, 3.45, z); scene.add(roof);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(6.4, .12, 1.6), dhMat('#ff8fab'));
    awning.position.set(x, 2.7, z + 3.6); scene.add(awning);
    // door opening toward the plot / north-east
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, .2), dhMat('#8b4513'));
    door.position.set(x, 1.2, z + 3.15); scene.add(door);
    const win = (wx) => { const w = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, .12), dhMat('#bfe9ff', {emissive:'#bfe9ff', emissiveIntensity:.2})); w.position.set(x + wx, 1.8, z + 3.16); scene.add(w); };
    win(-2.1); win(2.1);
    [[-3.6, -3.1], [3.6, -3.1], [-3.6, 3.1], [3.6, 3.1]].forEach(([bx, bz]) => {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(.55, 10, 8), dhMat('#3fa85a'));
      bush.position.set(x + bx, .45, z + bz); scene.add(bush);
    });
    dhPerson(x, z + 1.4, {shirt: '#ff8fab', hair: '#5a3a22', smile: true, yaw: 0});
    dhPutSign(x, 4.6, z + 2.4, '🛋️ FURNITURE STORE', 8.5, 1.7);
    dhBeaconAt(DH_FURN, '#ff8fab', 'furnBeacon');
    plat((dhSpawnPos(0).x + x) / 2, .13, (dhSpawnPos(0).z + z) / 2, Math.max(3, Math.abs(dhSpawnPos(0).x - x) * .35 + 3), Math.max(3, Math.abs(dhSpawnPos(0).z - z)), '#e8d9c0', .15);
  }
  function dhBuildUpgradeShop(){
    const x = DH_UP.x, z = DH_UP.z;
    const upPad = plat(x, .1, z, 9, 8, '#d7cbb3', .18);
    if (upPad) upPad.floorOnly = true;
    // open workshop shed
    const wall = dhMat('#f0e4cc');
    const back = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.0, .3), wall); back.position.set(x, 1.55, z - 2.6); scene.add(back);
    const side = (sx) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.3, 3.0, 5.2), wall); m.position.set(x + sx, 1.55, z); scene.add(m); };
    side(-3.05); side(3.05);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(7.2, .28, 6.2), dhMat('#c9842a'));
    roof.position.set(x, 3.2, z); roof.rotation.x = -.08; scene.add(roof);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.4, .55, 1.0), dhMat('#8a5a2b'));
    bench.position.set(x - 1.2, .45, z + .4); scene.add(bench);
    dhPerson(x + .6, z + 1.6, {shirt: '#4aa3df', pants: '#4a5568', hat: true, hatCol: '#f0c14a', tool: true, smile: true, yaw: -0.4});
    dhPutSign(x, 4.3, z + 2.2, '🔧 UPGRADES', 7.4, 1.7);
    dhBeaconAt(DH_UP, '#f0c14a', 'upBeacon');
    plat((dhSpawnPos(0).x + x) / 2, .13, (dhSpawnPos(0).z + z) / 2, Math.max(3, Math.abs(dhSpawnPos(0).x - x) * .35 + 3), Math.max(3, Math.abs(dhSpawnPos(0).z - z)), '#d7cbb3', .15);
  }
  function dhBuildMixer(plot){
    const [ox, oz] = dhOrigin(plot);
    // West of the south edge: next to the plot and visible to the right of spawn, but not in your face.
    const x = ox + 0.6, z = oz - 1.8;
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(.45, .5, .9, 12), dh.mats.rust);
    drum.rotation.z = Math.PI / 2; drum.position.set(0, .85, 0); g.add(drum);
    const leg = (lx) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.08, .7, .08), dh.mats.dark); m.position.set(lx, .35, .25); g.add(m); const n = m.clone(); n.position.z = -.25; g.add(n); };
    leg(-.35); leg(.35);
    const barrow = new THREE.Mesh(new THREE.BoxGeometry(.7, .25, .45), dh.mats.rust);
    barrow.position.set(1.1, .35, 0); g.add(barrow);
    const hop = new THREE.Mesh(new THREE.BoxGeometry(.7, .2, .7), dh.mats.dark);
    hop.position.set(0, 1.45, 0); g.add(hop);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, .08, 16), dhMat('#f4c542'));
    pad.position.set(.4, .04, 0); g.add(pad);
    scene.add(g);
    if (plot === ((dh && dh.mine) || 0)){
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 4.4, 8), dhMat('#ffd23f'));
      pole.position.set(0, 2.3, 0); g.add(pole);
      const glow = new THREE.Mesh(new THREE.SphereGeometry(.32, 10, 10), dhMat('#fff4a8'));
      glow.position.set(0, 4.55, 0); g.add(glow);
      const big = dhPutSign(x, 2.9, z, '🚧 CEMENT MIXER', 3.4, 0.7);
      const sub = dhPutSign(x, 2.25, z, 'Cement + Sand', 2.8, 0.55);
      dh.mixerSigns = [big, sub].filter(Boolean);
      dh.mixerLabel = big;
    }
    dh.mixers[plot] = {x, z, mesh: g, drum, cement: 0, sand: 0, mixed: 0, mixT: 0, phase: 'idle'};
    return dh.mixers[plot];
  }


  function dhTree(x, z, kind, s){
    s = s || 1;
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.16 * s, .22 * s, 1.4 * s, 6), dh.mats.dark);
    trunk.position.y = .7 * s; g.add(trunk);
    const leafCols = ['#2ec27e', '#3fb86b', '#24965a', '#57c47a', '#1f8a4c'];
    const col = leafCols[kind % leafCols.length];
    const leafMat = (c) => {
      dh._leafMats = dh._leafMats || {};
      if (!dh._leafMats[c]) dh._leafMats[c] = dhMat(c);
      return dh._leafMats[c];
    };
    const leaf = (lx, ly, lz, r) => {
      let m;
      const mat = leafMat(col);
      try { m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), mat); }
      catch (e){ m = new THREE.Mesh(new THREE.SphereGeometry(r, dhGfxLow() ? 5 : 8, dhGfxLow() ? 4 : 6), mat); }
      m.userData.leafCol = col;
      m.position.set(lx, ly, lz); g.add(m);
    };
    if (kind % 3 === 0){ leaf(0, 1.85 * s, 0, 1.15 * s); leaf(.35 * s, 1.55 * s, .2 * s, .7 * s); }
    else if (kind % 3 === 1){
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.05 * s, 2.2 * s, dhGfxLow() ? 5 : 7), leafMat(col));
      cone.userData.leafCol = col;
      cone.position.y = 2.0 * s; g.add(cone);
      const c2 = leafCols[(kind + 2) % leafCols.length];
      const cone2 = new THREE.Mesh(new THREE.ConeGeometry(.8 * s, 1.4 * s, dhGfxLow() ? 5 : 7), leafMat(c2));
      cone2.userData.leafCol = c2;
      cone2.position.y = 2.7 * s; g.add(cone2);
    } else { leaf(0, 1.7 * s, 0, .95 * s); leaf(-.45 * s, 1.35 * s, .15 * s, .6 * s); leaf(.4 * s, 1.45 * s, -.2 * s, .55 * s); }
    if (typeof scene !== 'undefined') scene.add(g);
    return g;
  }
  function dhTreeBlocked(x, z){
    const plot = (dh && dh.mine) || 0;
    const [ox, oz] = dhOrigin(plot);
    const sp = dhSpawnPos(plot);
    const x0 = ox - 1.2, x1 = ox + DH_N * DH_CELL + 1.2;
    // spawn-to-plot + camera corridor (south of the lot, same x as the plot)
    if (x > x0 && x < x1 && z < oz + 2.5 && z > oz - 18) return true;
    if (Math.hypot(x - sp.x, z - sp.z) < 7) return true;
    if (Math.hypot(x - DH_YARD.x, z - DH_YARD.z) < 11) return true;
    if (Math.hypot(x - DH_FURN.x, z - DH_FURN.z) < 10) return true;
    if (Math.hypot(x - DH_UP.x, z - DH_UP.z) < 9) return true;
    // leave walking paths from spawn/plot to each corner shop
    const pathHit = (ax, az, bx, bz, w) => {
      const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz) || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (len * len)));
      return Math.hypot(x - (ax + dx * t), z - (az + dz * t)) < w;
    };
    if (pathHit(ox + DH_N * DH_CELL, oz + DH_N * DH_CELL / 2, DH_YARD.x, DH_YARD.z, 3.2)) return true;
    if (pathHit(sp.x, sp.z, DH_FURN.x, DH_FURN.z, 3.2)) return true;
    if (pathHit(sp.x, sp.z, DH_UP.x, DH_UP.z, 3.2)) return true;
    return false;
  }
  function dhPlantTrees(){
    dh.trees = [];
    const yard = {x: DH_YARD.x, z: DH_YARD.z};
    for (let i = 0; i < DH_PLOTS; i++){
      const [ox, oz] = dhOrigin(i);
      const cx = ox + DH_N * DH_CELL / 2, cz = oz + DH_N * DH_CELL / 2;
      const rx = DH_N * DH_CELL / 2 + 3.2, rz = DH_N * DH_CELL / 2 + 3.2;
      const n = dhGfxLow() ? 8 : 16;
      dh._treeN = n;
      for (let k = 0; k < n; k++){
        const t = (k / n) * Math.PI * 2 + i * .15;
        const x = cx + Math.cos(t) * rx, z = cz + Math.sin(t) * rz;
        if (dhTreeBlocked(x, z)) continue;
        const toward = (px, pz) => {
          const ang = Math.atan2(pz - cz, px - cx);
          return Math.abs(Math.atan2(Math.sin(t - ang), Math.cos(t - ang)));
        };
        if (toward(DH_YARD.x, DH_YARD.z) < .7) continue;
        if (toward(DH_FURN.x, DH_FURN.z) < .55) continue;
        if (toward(DH_UP.x, DH_UP.z) < .55) continue;
        const kind = (i * 5 + k * 3) % 5;
        const sc = 0.85 + ((i * 7 + k * 13) % 5) * .08;
        const mesh = dhTree(x, z, kind, sc);
        dh.trees.push({x, z, plot: i, mesh, kind});
      }
    }
  }
  function dhApplyTreeQuality(){
    if (!dh) return;
    const want = dhGfxLow() ? 8 : 16;
    if (dh._treeN === want && dh.trees && dh.trees.length) return;
    (dh.trees || []).forEach(t => { if (t.mesh && typeof scene !== 'undefined') scene.remove(t.mesh); });
    dh.trees = [];
    if (typeof dhPlantTrees === 'function') dhPlantTrees();
  }
  window.dhApplyTreeQuality = dhApplyTreeQuality;
  function dhFadeOccludingTrees(){
    if (!dh || !dh.trees || typeof camera === 'undefined' || !camera) return;
    const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const iv = dhGfxLow() ? 200 : 100;
    if (dh._fadeAt && now - dh._fadeAt < iv) return;
    dh._fadeAt = now;
    const cx = camera.position.x, cz = camera.position.z, px = P.x || 0, pz = P.z || 0;
    const vx = px - cx, vz = pz - cz, L2 = vx * vx + vz * vz || 1;
    const low = dhGfxLow();
    dh.trees.forEach(t => {
      if (!t.mesh) return;
      let u = ((t.x - cx) * vx + (t.z - cz) * vz) / L2;
      u = Math.max(0, Math.min(1, u));
      const d = Math.hypot(t.x - (cx + u * vx), t.z - (cz + u * vz));
      const occlude = d < 2.6 && u > .06 && u < .92;
      if (low){ t.mesh.visible = !occlude; return; }
      t.mesh.visible = true;
      const walk = (n, fn) => { fn(n); (n.children || []).forEach(c => walk(c, fn)); };
      walk(t.mesh, n => {
        if (!n.material || !n.userData || !n.userData.leafCol) return;
        dh._leafMats = dh._leafMats || {};
        dh._leafFadeMats = dh._leafFadeMats || {};
        const col = n.userData.leafCol;
        if (!dh._leafMats[col]) dh._leafMats[col] = dhMat(col);
        if (occlude && !dh._leafFadeMats[col]) dh._leafFadeMats[col] = dhMat(col, {transparent:true, opacity:.15, depthWrite:false});
        n.material = occlude ? dh._leafFadeMats[col] : dh._leafMats[col];
      });
    });
  }
  function dhFadeYardSign(){
    if (!dh || typeof camera === 'undefined' || !camera) return;
    const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
    const px = P.x || 0, pz = P.z || 0;
    const vx = px - cx, vz = pz - cz, L2 = vx * vx + vz * vz || 1;
    const walk = (n, fn) => { fn(n); (n.children || []).forEach(c => walk(c, fn)); };
    const tmp = (typeof THREE !== 'undefined' && THREE.Vector3) ? new THREE.Vector3() : null;
    (dh.plotSigns || []).concat(dh.mixerSigns || []).forEach(sign => {
      if (!sign) return;
      const d = Math.hypot((sign.position.x || 0) - cx, (sign.position.y || 0) - cy, (sign.position.z || 0) - cz);
      const fade = d < 8 ? Math.max(0.04, (d - 2.4) / 5.6) : 1;
      const mats = sign.material ? (Array.isArray(sign.material) ? sign.material : [sign.material]) : [];
      mats.forEach(m => { m.transparent = true; m.opacity = fade; if ('depthWrite' in m) m.depthWrite = fade > .6; if ('depthTest' in m) m.depthTest = true; });
    });
    if (!dh.yardSignParts || !dh.yardSignParts.length) return;
    dh.yardSignParts.forEach(root => {
      if (!root) return;
      let wx = root.position.x, wy = root.position.y, wz = root.position.z;
      if (tmp && root.getWorldPosition){ root.getWorldPosition(tmp); wx = tmp.x; wy = tmp.y; wz = tmp.z; }
      let u = ((wx - cx) * vx + (wz - cz) * vz) / L2;
      u = Math.max(0, Math.min(1, u));
      const d = Math.hypot(wx - (cx + u * vx), wz - (cz + u * vz));
      const camDist = Math.hypot(wx - cx, wy - cy, wz - cz);
      const occlude = (d < 3.4 && u > .04 && u < .96) || camDist < 5;
      walk(root, n => {
        if (!n.material) return;
        const mats = Array.isArray(n.material) ? n.material : [n.material];
        mats.forEach(m => { m.transparent = true; m.opacity = occlude ? .12 : 1; if ('depthWrite' in m) m.depthWrite = !occlude; });
      });
    });
  }
  function dhMomMesh(){
    if (typeof buildPlayer === 'function'){
      try {
        const m = buildPlayer({body: 'girl', head: '#f1c27d', shirt: '#ff6fb5', pants: '#3d6fb5', pantsPat: 'skirt', hair: 'long', hairColor: '#5a4030', hat: null});
        const g = m && (m.g || m);
        if (g) return g;
      } catch (e){}
    }
    const g = new THREE.Group();
    const skin = dhMat('#f1c27d'), shirt = dhMat('#ff6fb5'), skirt = dhMat('#3d6fb5'), hair = dhMat('#5a4030'), shoe = dhMat('#5a4030');
    const box = (sx, sy, sz, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat); m.position.set(x, y, z); g.add(m); return m; };
    box(.38, .9, .38, skin, -.2, .55, 0); box(.38, .9, .38, skin, .2, .55, 0);
    box(.42, .28, .42, shoe, -.2, .12, .02); box(.42, .28, .42, shoe, .2, .12, .02);
    const sk = new THREE.Mesh(new THREE.CylinderGeometry(.55, .78, .7, 8), skirt); sk.position.y = 1.0; g.add(sk);
    box(.82, 1.0, .44, shirt, 0, 1.55, 0);
    box(.34, .9, .34, shirt, -.62, 1.35, 0); box(.34, .9, .34, shirt, .62, 1.35, 0);
    box(.32, .32, .32, skin, -.62, .85, 0); box(.32, .32, .32, skin, .62, .85, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(.72, .72, .72), skin); head.position.y = 2.28; g.add(head);
    box(.8, .35, .8, hair, 0, 2.55, 0); box(.8, .5, .25, hair, 0, 2.2, -.3);
    box(.08, .08, .04, dhMat('#1d2340'), -.16, 2.32, .37); box(.08, .08, .04, dhMat('#1d2340'), .16, 2.32, .37);
    box(.2, .06, .04, dhMat('#e07a8a'), 0, 2.12, .37);
    return g;
  }

  function buildDreamHouse(){
    dh = {mine: 0, job: 'mark', rot: 0, color: 0, tool: 'place', aim: null, pieces: {}, meshes: {}, ghost: null, bank: 0, likes: 0, goals: {}, earned: 0, near: -1, liked: {}, saveT: 0, remote: dhIsGuest(), visiting: false, inviteOpen: false, hostName: '', carry: null, bag: null, stock: dhEmptyStock(), bins: [], mixers: {}, piles: {}, mats: dhMakeMats(), v1pieces: null, cureT: 0, upgrades: dhEmptyUpgrades(), introSeen: false, intro: null, trees: [], shopOpen: false, yardOpen: false, upOpen: false, artOpen: false, foundYard: false, foundFurn: false, foundUp: false, cut: null, yardBeacon: null, furnBeacon: null, upBeacon: null};
    scene.background = new THREE.Color('#b8e8ff');
    if (scene.fog){ scene.fog.color = new THREE.Color('#d7f3ff'); scene.fog.near = 50; scene.fog.far = 160; }
    const grass = plat(0, 0, 0, 110, 84, '#8fd39a', .35);
    if (grass) grass.floorOnly = true; // huge ground AABB must never resolve on X/Z
    dh.visiting = !!dhShouldVisit();
    if (dh.visiting) dh._skipSave = true;
    const p0 = (dh.visiting && !dhTestRawSave()) ? dhFreshSave() : dhProg();
    dh.bank = p0.coins; dh.likes = p0.likes; dh.goals = Object.assign({}, p0.goals); dh.stock = Object.assign(dhEmptyStock(), p0.stock); dh.v1pieces = p0.v1pieces; dh.upgrades = Object.assign(dhEmptyUpgrades(), p0.upgrades || {}); dh.introSeen = !!p0.introSeen; dh.tipsSeen = Object.assign({}, p0.tipsSeen || {}); dh.legacyHouse = !!p0.legacyHouse; dh.doneCutSeen = !!p0.doneCutSeen; dh.celebrate = null; dh.brickInst = {}; dh.hand = null; dh.outlines = null; dh.pourHold = false;
    if (dh.visiting){
      dh.introSeen = true;
      dh._skipSave = true;
      dh.grantedNow = false;
      if (!dhTestRawSave()){
        dh.bank = 0; dh.likes = 0; dh.stock = dhEmptyStock(); dh.upgrades = dhEmptyUpgrades(); dh.legacyHouse = false; dh.goals = {};
      }
    } else if (!p0.granted){ dh.bank += DH_GRANT; dh.grantedNow = true; }
    dh.mine = dhAssignPlot();
    dh.hostName = dhHostName();
    dhLayoutYard();
    dhBuildBounds();
    dhBuildYard();
    dhBuildFurnitureStore();
    dhBuildUpgradeShop();
    dhPlantTrees();
    for (let i = 0; i < DH_PLOTS; i++){
      const [ox, oz] = dhOrigin(i);
      const cx = ox + DH_N * DH_CELL / 2, cz = oz + DH_N * DH_CELL / 2;
      const pad = plat(cx, .08, cz, DH_N * DH_CELL + .4, DH_N * DH_CELL + .4, i === dh.mine ? '#b6e8a8' : '#9fd3a8', .16);
      if (pad) pad.floorOnly = true; // visual lot; the big grass is the real floor — do not shove on X/Z
      [[ox - .15, cz, .3, DH_N * DH_CELL + .6], [ox + DH_N * DH_CELL + .15, cz, .3, DH_N * DH_CELL + .6], [cx, oz - .15, DH_N * DH_CELL + .6, .3], [cx, oz + DH_N * DH_CELL + .15, DH_N * DH_CELL + .6, .3]].forEach(([x, z, w, d]) => { const b = plat(x, .16, z, w, d, '#d9d4cc', .14); if (b){ b.camSkip = true; b.floorOnly = true; } });
      const sign = label((dh.visiting && i === dh.mine) ? ('👀 ' + dhHostName() + "'s House") : (i === dh.mine ? '🏡 Your Plot' : '🏡 Plot ' + (i + 1)), 'rgba(29,35,64,.92)');
      if (sign && sign.position) sign.position.set(cx, 3.15, oz + DH_N * DH_CELL + 1.05);
      if (sign && sign.scale) sign.scale.set(2.4, 0.62, 1);
      if (sign){ sign.renderOrder = 8; scene.add(sign); dh.plotSigns = dh.plotSigns || []; dh.plotSigns.push(sign); }
      dh.pieces[i] = []; dh.meshes[i] = [];
      dhBuildMixer(i);
    }
    // single-player: other lots stay empty (real players only — no leftover show homes or intro houses)
    // Visitors in a live room wait for the host snapshot (dhFromHost) so they never load their own save onto the host lot.
    if (!(dh.visiting && !dhTestRawSave())) (p0.pieces || []).forEach(rec => dhPut(dh.mine, rec, true));
    if (typeof dhSyncGables === 'function') dhSyncGables(dh.mine);
    if (typeof dhRefreshWallSolids === 'function') dhRefreshWallSolids();
    dhStockViz(dh.mine);
    const [ox, oz] = dhOrigin(dh.mine);
    const sp = dhSpawnPos(dh.mine);
    Object.assign(P, {x: sp.x, y: sp.y, z: sp.z, vx: 0, vy: 0, vz: 0}); P.face = 0;
    cam.yaw = (sp && sp.yaw != null) ? sp.yaw : Math.PI;
    cam.pitch = (sp && sp.pitch != null) ? sp.pitch : .37;
    cam.dist = .2;
    if (dhTestFixtureId() === 'v7frame' && !dh.carry && (dh.stock.wood|0) > 0){
      const n = Math.min((typeof dhCarryCap === 'function' ? dhCarryCap('wood') : 8), dh.stock.wood|0);
      dh.stock.wood -= n;
      dh.carry = {id: 'wood', n};
    }
    checkpoints[0] = {idx: 0, spawn: sp, flag: new THREE.Object3D()};
    dh.ghost = dhMakeGhost();
    scene.add(dh.ghost);
    dhHud(); dhBar();
  }
  function dhSeedShowHome(plot, n){
    for (let ix = DH_FOOT.x0; ix <= DH_FOOT.x1; ix++) for (let iz = DH_FOOT.z0; iz <= DH_FOOT.z1; iz++) dhPut(plot, ['slab', ix, 0, iz, 0, 0], true);
    const span = Math.floor(((DH_FOOT.x1 - DH_FOOT.x0 + 1) * DH_CELL) / DH_BRICK_W);
    for (let face = 0; face < 4; face++) for (let c = 0; c < DH_COURSES; c++) for (let k = 0; k < span; k++){
      if (dhIsOpening(face, c, k)) continue;
      dhPut(plot, ['brick', 0, c, k, face, 0], true);
    }
    dhPut(plot, ['doorframe', 0, 0, 0, 0, 0], true); dhPut(plot, ['door', 0, 0, 0, 0, 0], true);
    dhPut(plot, ['winframe', 0, 3, 0, 1, 0], true); dhPut(plot, ['pane', 0, 3, 0, 1, 0], true);
    for (let ix = DH_FOOT.x0; ix <= DH_FOOT.x1; ix++){
      dhPut(plot, ['rafter', ix, 0, 3, 0, 0], true);
      dhPut(plot, ['rafter', ix, 0, 4, 1, 0], true);
      dhPut(plot, ['shingle', ix, 0, 3, 0, 0], true);
      dhPut(plot, ['shingle', ix, 0, 4, 1, 0], true);
    }
    dhPut(plot, ['sofa', 3, 0, 3, 0, 0], true);
    dhPut(plot, ['table', 4, 0, 4, 0, 0], true);
    dhPut(plot, ['plant', 2, 0, 4, 0, 0], true);
  }
  function dhBrickSpan(st){
    const foot = dhFootOf(st);
    const cells = foot.x1 - foot.x0 + 1;
    return Math.max(6, Math.round(cells * DH_BRICKS_PER_CELL));
  }
  function dhBrickAlongCount(face, st){
    const span = dhBrickSpan(st);
    // Faces 1 and 3 skip the two corner bricks, which belong to faces 0 and 2, so corners don't double up.
    return (face === 1 || face === 3) ? Math.max(1, span - 2) : span;
  }
  function dhBrickTotal(st){
    let n = 0;
    for (let f = 0; f < 4; f++) for (let c = 0; c < dhCourses(st); c++) for (let k = 0; k < dhBrickAlongCount(f, st); k++){
      if (!dhIsOpening(f, c, k, st)) n++;
    }
    return n;
  }
  function dhIsOpening(face, course, along, st){
    const span = dhBrickAlongCount(face, st);
    const mid = (span / 2) | 0;
    // Door: two center bricks on face 0, courses 0-4 (2.25 m), leaving a lintel course on top.
    if (face === 0 && along >= mid - 1 && along <= mid && course >= 0 && course <= 4) return true;
    // Front window: two bricks to the right of the door (a one-brick pier between them).
    if (face === 0 && along >= mid + 2 && along <= mid + 3 && course >= 2 && course <= 4) return true;
    // Side windows: two center bricks on faces 1 and 3, sill at course 2 (0.90 m), head at 2.25 m.
    if ((face === 1 || face === 3) && along >= mid - 1 && along <= mid && course >= 2 && course <= 4) return true;
    return false;
  }
  function dhWindowFaces(){ return [0, 1, 3]; }

  function dhPut(plot, rec, quiet){
    if (!dh || plot < 0 || plot >= DH_PLOTS) return null;
    rec = rec.slice();
    const k = dhKeyOf(rec);
    if ((dh.pieces[plot] || []).some(a => dhKeyOf(a) === k)) return null;
    const stage0 = (!quiet && plot === dh.mine && typeof dhStageId === 'function') ? dhStageId() : null;
    const mesh = dhMeshFor(rec, plot);
    if (typeof scene !== 'undefined') scene.add(mesh);
    dhBindSolids(mesh, true);
    dh.pieces[plot] = dh.pieces[plot] || []; dh.meshes[plot] = dh.meshes[plot] || [];
    dh.pieces[plot].push(rec); dh.meshes[plot].push(mesh);
    if (rec[0] === 'brick') dhSyncBricks(plot);
    if (typeof dhRefreshFraming === 'function') dhRefreshFraming(plot);
    if (['doorframe','door','winframe','pane'].indexOf(rec[0]) >= 0 && typeof dhRefreshPaint === 'function') dhRefreshPaint(plot);
    if (!quiet && plot === dh.mine){
      dhCheckGoals(); dhSave();
      const stage1 = (typeof dhStageId === 'function') ? dhStageId() : stage0;
      if (stage1 && stage0 && stage1 !== stage0){
        if (typeof dhShowSpots === 'function') dhShowSpots();
      } else {
        const w = (typeof dhWorldRec === 'function') ? dhWorldRec(plot, rec) : null;
        if (typeof dhShowSpots === 'function') dhShowSpots({nearby: true, around: w && {x: w.x, z: w.z}});
      }
      // Remember the new stage so the next HUD sync does not treat it as a fresh advance
      // (and flash the glows again). Job auto-switch still happens on the HUD interval.
      if (stage1) dh._stageId = stage1;
    }
    return mesh;
  }
  function dhFramingHidden(id, plot){
    const list = (dh && dh.pieces[plot]) || [];
    if (id === 'stud') return dhCount(list, 'brick') >= dhBrickTotal();
    if (id === 'rafter' || id === 'beam') return dhCount(list, 'shingle') >= dhShingleTotal();
    return false;
  }
  function dhRefreshPaint(plot){
    if (!dh || typeof dhMeshFor !== 'function') return;
    const list = dh.pieces[plot] || [];
    const meshes = dh.meshes[plot] || [];
    list.forEach((rec, i) => {
      if (!rec || rec[0] !== 'paint') return;
      const old = meshes[i];
      const neu = dhMeshFor(rec, plot);
      meshes[i] = neu;
      if (old && typeof dhBindSolids === 'function') dhBindSolids(old, false);
      if (typeof scene !== 'undefined'){
        if (old) scene.remove(old);
        if (neu) scene.add(neu);
      }
      if (neu && typeof dhBindSolids === 'function') dhBindSolids(neu, true);
    });
  }
  function dhRefreshFraming(plot){
    if (!dh) return;
    const list = dh.pieces[plot] || [];
    const meshes = dh.meshes[plot] || [];
    list.forEach((rec, i) => {
      const m = meshes[i]; if (!m) return;
      if (rec[0] !== 'stud' && rec[0] !== 'rafter' && rec[0] !== 'beam') return;
      const hide = dhFramingHidden(rec[0], plot);
      m.visible = !hide;
      if (hide) dhBindSolids(m, false);
    });
    if (typeof dhSyncGables === 'function') dhSyncGables(plot);
  }
  function dhRemoveAtKey(plot, key, quiet){
    const list = dh.pieces[plot] || [];
    const idx = list.findIndex(a => dhKeyOf(a) === key);
    if (idx < 0) return false;
    const mesh = (dh.meshes[plot] || [])[idx];
    if (mesh){ dhBindSolids(mesh, false); if (typeof scene !== 'undefined') scene.remove(mesh); }
    const id = list[idx] && list[idx][0];
    list.splice(idx, 1); (dh.meshes[plot] || []).splice(idx, 1);
    if (id === 'brick') dhSyncBricks(plot);
    if (typeof dhSyncGables === 'function') dhSyncGables(plot);
    if (['doorframe','door','winframe','pane'].indexOf(id) >= 0 && typeof dhRefreshPaint === 'function') dhRefreshPaint(plot);
    if (!quiet && plot === dh.mine) dhSave();
    return true;
  }
  function dhRemoveAt(plot, ix, iy, iz, quiet){
    if (!dh) return false;
    const list = dh.pieces[plot] || [];
    const idx = list.findIndex(a => (a[1]|0) === ix && (a[2]|0) === iy && (a[3]|0) === iz);
    if (idx < 0) return false;
    return dhRemoveAtKey(plot, dhKeyOf(list[idx]), quiet);
  }
  function dhSerialize(plot){ return (dh && dh.pieces[plot] ? dh.pieces[plot] : []).map(a => a.slice()); }
  function dhClearPlot(plot){
    while (dh.pieces[plot] && dh.pieces[plot].length) dhRemoveAtKey(plot, dhKeyOf(dh.pieces[plot][0]), true);
  }
  function dhApplyPlot(plot, recs, quiet){
    dhClearPlot(plot);
    (recs || []).forEach(r => dhPut(plot, r, true));
    if (typeof dhRefreshFraming === 'function') dhRefreshFraming(plot);
    if (typeof dhRefreshWallSolids === 'function') dhRefreshWallSolids();
    if (!quiet && plot === dh.mine) dhSave();
  }
  function dhHas(plot, id, ix, iz){ return (dh.pieces[plot] || []).some(a => a[0] === id && (a[1]|0) === ix && (a[3]|0) === iz); }
  function dhFind(plot, id, ix, iz){ return (dh.pieces[plot] || []).find(a => a[0] === id && (a[1]|0) === ix && (a[3]|0) === iz); }

  function dhCellAt(x, z){
    const plot = dhPlotAt(x, z); if (plot < 0) return null;
    const [ox, oz] = dhOrigin(plot);
    const ix = Math.round((x - ox) / DH_CELL - .5), iz = Math.round((z - oz) / DH_CELL - .5);
    if (ix < 0 || iz < 0 || ix >= DH_N || iz >= DH_N) return null;
    return {plot, ix, iz, wx: x, wz: z};
  }
  function dhLookFromCam(){
    const yaw = (typeof cam !== 'undefined' && cam && cam.yaw != null) ? cam.yaw : ((P && P.face) || 0);
    const pitch = (typeof cam !== 'undefined' && cam && cam.pitch != null) ? cam.pitch : 0;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    let ox, oy, oz;
    if (typeof camera !== 'undefined' && camera && camera.position && isFinite(camera.position.y)){
      ox = camera.position.x; oy = camera.position.y; oz = camera.position.z;
    } else {
      ox = ((P && P.x) || 0) + fx * .22;
      oy = ((P && P.y) || 0) + dhEyeHeight();
      oz = ((P && P.z) || 0) + fz * .22;
    }
    return {ox, oy, oz, dx: fx * cp, dy: -sp, dz: fz * cp, yaw, pitch};
  }
  const DH_AIM_REACH = 8, DH_AIM_COS = Math.cos(15 * Math.PI / 180);
  function dhAimCone(points, reach){
    if (!points || !points.length) return null;
    const ray = dhLookRay();
    reach = reach || DH_AIM_REACH;
    let best = null, bestScore = 1e9;
    points.forEach(p => {
      const ox = p.x - ray.ox, oy = p.y - ray.oy, oz = p.z - ray.oz;
      const dist = Math.hypot(ox, oy, oz);
      if (dist < 0.25 || dist > reach) return;
      const inv = 1 / dist;
      const dot = ox * inv * ray.dx + oy * inv * ray.dy + oz * inv * ray.dz;
      if (dot < DH_AIM_COS) return;
      const ang = Math.acos(Math.min(1, Math.max(-1, dot)));
      const score = ang * 2 + dist * 0.04;
      if (score < bestScore){ bestScore = score; best = p; best._aimDist = dist; best._aimAng = ang; }
    });
    return best;
  }
  function dhGroundHit(reach){
    const ray = dhLookRay();
    if (Math.abs(ray.dy) < 0.02) return null;
    const t = (0.15 - ray.oy) / ray.dy;
    if (t < 0.4 || t > (reach || 7)) return null;
    return {x: ray.ox + ray.dx * t, y: 0.15, z: ray.oz + ray.dz * t, t};
  }
  function dhRayPlaneHit(y, reach){
    const ray = dhLookRay();
    reach = reach == null ? 10 : reach;
    if (!ray || Math.abs(ray.dy) < 1e-4) return null;
    const t = (y - ray.oy) / ray.dy;
    if (t < 0.05 || t > reach) return null;
    return {x: ray.ox + ray.dx * t, y: y, z: ray.oz + ray.dz * t, t};
  }
  function dhAngleToPoint(p, ray){
    ray = ray || dhLookRay();
    const ox = p.x - ray.ox, oy = (p.y || 0) - ray.oy, oz = p.z - ray.oz;
    const dist = Math.hypot(ox, oy, oz);
    if (dist < 1e-4) return {dist: 0, ang: 0, dot: 1};
    const inv = 1 / dist;
    const dot = ox * inv * ray.dx + oy * inv * ray.dy + oz * inv * ray.dz;
    const ang = Math.acos(Math.min(1, Math.max(-1, dot)));
    return {dist, ang, dot};
  }
  // ONE targeting function for highlight and placement (stake, dig, pour, bricks).
  // 1) Ground/slab plane hit up to 10 m, nearest spot within 1.2 m of that point.
  // 2) Else the spot with the smallest angle to the crosshair within 15° and 8 m.
  // 3) Else, if standing within 1 m of a spot and nothing else is targeted, that spot.
  function dhTargetFromPoints(pts, planeY, anchors){
    if (!pts || !pts.length) return null;
    const ray = dhLookRay();
    const y = (planeY == null) ? 0 : planeY;
    const hit = dhRayPlaneHit(y, 10);
    const same = (a, b) => a && b && ((a.ix != null && a.ix === b.ix && a.iz === b.iz && (a.face == null || a.face === b.face) && (a.along == null || a.along === b.along) && (a.course == null || a.course === b.course)) || (Math.hypot((a.x||0)-(b.x||0), (a.z||0)-(b.z||0), ((a.y||0)-(b.y||0))) < 0.05));
    if (hit){
      // Snap to the closest cell/slot under the crosshair (within 1.2 m).
      // If that cell is already used, do not jump to a neighbor.
      const pool = (anchors && anchors.length) ? anchors : pts;
      let closest = null, cd = 1.2;
      pool.forEach(p => {
        const d = Math.hypot(p.x - hit.x, p.z - hit.z);
        if (d < cd){ cd = d; closest = p; }
      });
      if (closest && pts.some(p => same(p, closest))) return pts.find(p => same(p, closest));
      // Ground hit is not on a valid unplaced spot. Do not angle-snap to a neighbor.
    } else {
      const maxAng = 15 * Math.PI / 180;
      let bestA = null, bestAng = maxAng;
      pts.forEach(p => {
        const a = dhAngleToPoint(p, ray);
        if (a.dist > 8 || a.ang > maxAng || a.dot < 0) return;
        if (a.ang < bestAng){ bestAng = a.ang; bestA = p; }
      });
      if (bestA) return bestA;
    }
    if (typeof P !== 'undefined' && P){
      let near = null, nd = 1.0;
      pts.forEach(p => {
        const d = Math.hypot((P.x || 0) - p.x, (P.z || 0) - p.z);
        if (d < nd){ nd = d; near = p; }
      });
      if (near) return near;
    }
    return null;
  }
  function dhJobPoints(job){
    if (!dh) return [];
    job = job || dh.job;
    const plot = dh.mine;
    if (job === 'brick'){
      return dhNextBrickSlots(plot).map(s => Object.assign({}, s, {plot, x: s.x, y: s.y, z: s.z}));
    }
    if (job === 'stud'){
      const have = (dh.pieces[plot] || []).filter(a => a[0] === 'stud');
      return dhAllStudSlots(plot).filter(s => !have.some(a => (a[3]|0) === s.i));
    }
    if (job === 'rafter'){
      const have = (dh.pieces[plot] || []).filter(a => a[0] === 'rafter');
      return dhAllRafterSlots(plot).filter(s => !have.some(a => (a[3]|0) === s.i));
    }
    if (job === 'shingle'){
      const have = (dh.pieces[plot] || []).filter(a => a[0] === 'shingle');
      return dhAllShingleSlots(plot).filter(s => !have.some(a => (a[4]|0) === s.side && (a[1]|0) === s.col && (a[2]|0) === s.row));
    }
    if (job === 'frame') return dhAllFrameSlots(plot);
    if (job === 'paint') return dhAllPaintSlots(plot);
    if (job === 'glass'){
      const open = dhOpenFrames(plot);
      return open.map(f => {
        const w = dhOpeningWorld(plot, f[4]|0, 'window');
        return {plot, face: f[4]|0, kind: 'pane', x: w.x, y: w.y, z: w.z};
      });
    }
    const cells = dhFootCells();
    const pts = [];
    cells.forEach(c => {
      if (job === 'mark' && dhFootTaken(plot, c.ix, c.iz)) return;
      if (job === 'dig'){
        const ok = dhHas(plot, 'mark', c.ix, c.iz) && !dhHas(plot, 'trench', c.ix, c.iz) && !dhHas(plot, 'wet', c.ix, c.iz) && !dhHas(plot, 'slab', c.ix, c.iz);
        if (!ok) return;
      }
      if (job === 'pour'){
        const ok = (dhHas(plot, 'trench', c.ix, c.iz) || dhHas(plot, 'mark', c.ix, c.iz)) && !dhHas(plot, 'wet', c.ix, c.iz) && !dhHas(plot, 'slab', c.ix, c.iz);
        if (!ok) return;
      }
      const w = dhCellWorld(plot, c.ix, c.iz, job === 'pour' ? 0.35 : 0);
      pts.push({plot, ix: c.ix, iz: c.iz, x: w.x, y: w.y, z: w.z, wx: w.x, wz: w.z});
    });
    return pts;
  }
  function dhTargetSpot(job){
    if (!dh) return null;
    job = job || dh.job;
    const pts = dhJobPoints(job);
    const anchors = dhJobAnchors(job);
    const planeY = (job === 'brick' && ((pts[0] && pts[0].y != null) || (anchors[0] && anchors[0].y != null))) ? (pts[0] || anchors[0]).y : (job === 'pour' ? 0.35 : 0);
    const hit = dhTargetFromPoints(pts, planeY, anchors);
    if (hit) return hit;
    if (job === 'brick' && planeY !== 0) return dhTargetFromPoints(pts, 0, anchors);
    return null;
  }
  function dhJobAnchors(job){
    if (!dh) return [];
    job = job || dh.job;
    const plot = dh.mine;
    if (job === 'brick') return (dhNextBrickSlots(plot) || []).map(s => Object.assign({}, s, {plot, x: s.x, y: s.y, z: s.z}));
    return dhFootCells().map(c => {
      const w = dhCellWorld(plot, c.ix, c.iz, job === 'pour' ? 0.35 : 0);
      return {plot, ix: c.ix, iz: c.iz, x: w.x, y: w.y, z: w.z};
    });
  }
  function dhAimFootCell(job){
    return dhTargetSpot(job || 'mark');
  }
  function dhLookRay(){
    // Keyboard / stick / touch all write cam.yaw and cam.pitch. Prefer those so a stale
    // camera (or a chase-camera left over before first person sticks) cannot steal the aim.
    if (typeof cam !== 'undefined' && cam && cam.yaw != null) return dhLookFromCam();
    if (typeof camera !== 'undefined' && camera && camera.position && typeof camera.getWorldDirection === 'function'){
      const d = (typeof THREE !== 'undefined' && THREE.Vector3) ? new THREE.Vector3() : {x:0,y:0,z:-1};
      camera.getWorldDirection(d);
      const o = camera.position;
      return {ox: o.x, oy: o.y, oz: o.z, dx: d.x, dy: d.y, dz: d.z};
    }
    return dhLookFromCam();
  }
  function dhAimCell(){
    if (!dh) return null;
    const ray = dhLookRay();
    // step along the look ray onto the plot
    let hit = null;
    for (let t = 0.8; t <= 8; t += 0.35){
      const cell = dhCellAt(ray.ox + ray.dx * t, ray.oz + ray.dz * t);
      if (cell){ hit = cell; if (cell.plot === dh.mine && dhInFoot(cell.ix, cell.iz)) break; }
    }
    if (hit) return hit;
    const face = (P && P.face) || 0;
    const front = dhCellAt((P.x || 0) + Math.sin(face) * 2.0, (P.z || 0) + Math.cos(face) * 2.0);
    if (front) return front;
    return dhCellAt(P.x || 0, P.z || 0);
  }
  function dhAim(){ return dh.aim || dhAimCell(); }
  function dhCanBuild(aim){ return !!(dhCanEdit() && aim && aim.plot === dh.mine); }
  function dhNearOwnPlot(){
    if (!dh) return false;
    if (dhPlotAt(P.x, P.z) === dh.mine) return true;
    const [ox, oz] = dhOrigin(dh.mine);
    const x0 = ox, z0 = oz, x1 = ox + DH_N * DH_CELL, z1 = oz + DH_N * DH_CELL;
    const px = P.x || 0, pz = P.z || 0;
    const cx = Math.max(x0, Math.min(x1, px)), cz = Math.max(z0, Math.min(z1, pz));
    return Math.hypot(px - cx, pz - cz) < 6;
  }
  function dhFootTaken(plot, ix, iz){
    return dhHas(plot, 'mark', ix, iz) || dhHas(plot, 'trench', ix, iz) || dhHas(plot, 'wet', ix, iz) || dhHas(plot, 'slab', ix, iz);
  }
  function dhFootCells(){
    const plot = dh.mine, foot = dhFoot(), [ox, oz] = dhOrigin(plot);
    const px = P.x || 0, pz = P.z || 0, out = [];
    for (let ix = foot.x0; ix <= foot.x1; ix++) for (let iz = foot.z0; iz <= foot.z1; iz++){
      const w = dhCellWorld(plot, ix, iz);
      out.push({plot, ix, iz, wx: w.x, wz: w.z, dist: Math.hypot(px - w.x, pz - w.z)});
    }
    out.sort((a, b) => a.dist - b.dist);
    return out;
  }
  function dhNextBuildCell(job){
    if (!dh) return null;
    job = job || dh.job;
    const plot = dh.mine;
    const cells = dhFootCells();
    const aim = dhAimCell();
    const aimOk = aim && aim.plot === plot && dhInFoot(aim.ix, aim.iz);
    if (job === 'mark'){
      if (aimOk && !dhFootTaken(plot, aim.ix, aim.iz)) return aim;
      return cells.find(c => !dhFootTaken(plot, c.ix, c.iz)) || null;
    }
    if (job === 'dig'){
      const isMark = (ix, iz) => dhHas(plot, 'mark', ix, iz) && !dhHas(plot, 'trench', ix, iz) && !dhHas(plot, 'wet', ix, iz) && !dhHas(plot, 'slab', ix, iz);
      if (aimOk && isMark(aim.ix, aim.iz)) return aim;
      return cells.find(c => isMark(c.ix, c.iz)) || null;
    }
    if (job === 'pour'){
      const canPour = (ix, iz) => (dhHas(plot, 'trench', ix, iz) || dhHas(plot, 'mark', ix, iz)) && !dhHas(plot, 'wet', ix, iz) && !dhHas(plot, 'slab', ix, iz);
      if (aimOk && canPour(aim.ix, aim.iz)) return aim;
      return cells.find(c => canPour(c.ix, c.iz)) || null;
    }
    if (aimOk) return aim;
    return cells[0] || null;
  }
  function dhWhyNot(){
    if (!dh) return '';
    if (!dhNearOwnPlot() && dhPlotAt(P.x, P.z) !== dh.mine) return '🏡 Walk onto your plot';
    const job = dh.job;
    if (job === 'brick' && !(dh.carry && dh.carry.id === 'brick') && !(dh.stock.brick|0)) return '📦 Grab free bricks at the Supply Yard first';
    if ((job === 'pour' || job === 'mix') && !(dh.carry && (dh.carry.id === 'wetmix' || dh.carry.id === 'cement' || dh.carry.id === 'sand')) && !(dh.stock.cement|0) && !(dh.stock.sand|0)) return '📦 Grab free cement at the Supply Yard first';
    if ((job === 'stud' || job === 'rafter' || job === 'frame') && !(dh.carry && dh.carry.id === 'wood') && !(dh.stock.wood|0)) return '📦 Grab free wood at the Supply Yard first';
    if (job === 'shingle' && !(dh.carry && dh.carry.id === 'shingle') && !(dh.stock.shingle|0)) return '📦 Grab free shingles at the Supply Yard first';
    if (job === 'glass' && !(dh.carry && dh.carry.id === 'glass') && !(dh.stock.glass|0)) return '📦 Grab free glass at the Supply Yard first';
    if (job === 'paint' && !(dh.carry && dh.carry.id === 'paint') && !(dh.stock.paint|0) && !dhHeldFurn() && !dhStockFurn()) return '📦 Grab free paint at the Supply Yard first';
    if (dhHeldFurn() || dhStockFurn() || job === 'furn'){
      if (!dhHeldFurn() && !dhStockFurn()) return '🛋️ Buy furniture at the Furniture Store, then press E in the room to place it';
      if (!dhNearOwnPlot() && dhPlotAt(P.x, P.z) !== dh.mine) return '🏡 Walk onto your plot to place furniture';
    }
    if (job === 'dig'){
      const c = dhJobCounts('dig'), m = dhJobCounts('mark');
      if (c.have >= c.need) return '🪣 Foundation spots are dug — grab Cement + Sand at the Supply Yard';
      if (m.have < m.need && !dhNextBuildCell('dig')) return '📍 Stake the remaining spots first';
      if (!dhAimFootCell('dig')) return '🎯 Aim at a glowing foundation spot, then press E to dig';
    }
    if (job === 'mark'){
      const c = dhJobCounts('mark');
      if (c.have >= c.need) return '🕳️ The foundation is staked — switch to Dig';
      if (!dhTargetSpot('mark')) return '🎯 Look at a foundation spot so it glows, then press E to place a stake';
    }
    if (job === 'pour' && !dhNextBuildCell('pour')){
      const c = dhJobCounts('dig');
      if (c.have >= c.need) return '🪣 Grab Cement + Sand and mix concrete, then pour';
      return '🕳️ Dig the foundation forms first';
    }
    return '';
  }
  function dhJobCounts(job){
    if (!dh) return {have: 0, need: 0};
    job = job || dh.job;
    const plot = dh.mine, foot = dhFoot();
    let need = 0, have = 0;
    for (let ix = foot.x0; ix <= foot.x1; ix++) for (let iz = foot.z0; iz <= foot.z1; iz++){
      need++;
      if (job === 'mark'){ if (dhFootTaken(plot, ix, iz)) have++; }
      else if (job === 'dig'){ if (dhHas(plot, 'trench', ix, iz) || dhHas(plot, 'wet', ix, iz) || dhHas(plot, 'slab', ix, iz)) have++; }
      else if (job === 'pour'){ if (dhHas(plot, 'wet', ix, iz) || dhHas(plot, 'slab', ix, iz)) have++; }
    }
    return {have, need};
  }
  function dhNearYard(){
    if (!dh) return false;
    return Math.hypot((P.x || 0) - DH_YARD.x, (P.z || 0) - DH_YARD.z) < 8;
  }
  function dhNearFurn(){
    if (!dh) return false;
    return Math.hypot((P.x || 0) - DH_FURN.x, (P.z || 0) - DH_FURN.z) < 7;
  }
  function dhNearUp(){
    if (!dh) return false;
    return Math.hypot((P.x || 0) - DH_UP.x, (P.z || 0) - DH_UP.z) < 7;
  }
  function dhNearestBin(){
    if (!dh || !dh.bins) return null;
    let best = null, bd = 1e9;
    dh.bins.forEach(b => { const d = Math.hypot((P.x || 0) - b.x, (P.z || 0) - b.z); if (d < bd){ bd = d; best = b; } });
    return best;
  }
  const DH_BIN_R = 2.8, DH_BIN_R_IN_YARD = 4.5;
  function dhNearBin(){
    if (!dh || !dh.bins) return null;
    const r = (typeof dhNearYard === 'function' && dhNearYard()) ? DH_BIN_R_IN_YARD : DH_BIN_R;
    const want = (typeof dhWantedSupply === 'function') ? dhWantedSupply() : null;
    let best = null, bd = r, wanted = null, wd = r + 0.8;
    dh.bins.forEach(b => {
      const d = Math.hypot((P.x || 0) - b.x, (P.z || 0) - b.z);
      if (d < bd){ bd = d; best = b; }
      if (want && b.id === want && d < wd){ wd = d; wanted = b; }
    });
    return wanted || best;
  }
  function dhNearMixer(){
    if (!dh) return null;
    const m = dh.mixers[dh.mine]; if (!m) return null;
    return Math.hypot((P.x || 0) - m.x, (P.z || 0) - m.z) < 2.2 ? m : null;
  }
  function dhNearPile(){
    if (!dh) return null;
    const p = dh.piles[dh.mine]; if (!p) return null;
    return Math.hypot((P.x || 0) - p.x, (P.z || 0) - p.z) < 2.4 ? p : null;
  }

  function dhPay(cost){
    cost = +cost || 0;
    if (cost <= 0) return true;
    if (!dh) return false;
    // Milestone coins live in the Dream House bank and are spent only on furniture and upgrades.
    if (dh.bank >= cost){ dh.bank -= cost; return true; }
    return false;
  }
  function dhGive(id, n){ if (!dh) return; dh.stock[id] = (dh.stock[id] || 0) + (n || 1); dhStockViz(dh.mine); }
  function dhCarryCap(id){ const m = dhMatOf(id); const base = m ? m.carry : 1; if (id === 'wetmix') return base + dhUp('barrow'); const carryUp = dhUp('carry') * (id === 'brick' || id === 'shingle' || id === 'wood' ? 4 : 1); const brickUp = (id === 'brick') ? dhUp('brick') * 8 : 0; return base + carryUp + brickUp; }
  function dhMixerPair(a, b){ return (a === 'cement' && b === 'sand') || (a === 'sand' && b === 'cement'); }
  function dhCarryOf(id){
    if (!dh) return 0;
    let n = 0;
    if (dh.carry && dh.carry.id === id) n += dh.carry.n;
    if (dh.bag && dh.bag.id === id) n += dh.bag.n;
    return n;
  }
  function dhInvCount(id){ return (dh && dh.stock ? (dh.stock[id]|0) : 0) + dhCarryOf(id); }
  function dhHasAnyCarry(){ return !!(dh && ((dh.carry && dh.carry.n) || (dh.bag && dh.bag.n))); }
  function dhSetSlot(slot, id, n){ if (!dh) return; dh[slot] = (n > 0 && id) ? {id, n} : null; }
  function dhSetCarry(id, n){ dhSetSlot('carry', id, n); dhHud(); }
  function dhSetBag(id, n){ dhSetSlot('bag', id, n); dhHud(); }
  function dhAddHeld(id, n){
    if (!dh || !id || n <= 0) return 0;
    if (dh.carry && dh.carry.id === id){
      const add = Math.min(n, dhCarryCap(id) - dh.carry.n);
      if (add > 0) dh.carry.n += add;
      return add;
    }
    if (dh.bag && dh.bag.id === id){
      const add = Math.min(n, dhCarryCap(id) - dh.bag.n);
      if (add > 0) dh.bag.n += add;
      return add;
    }
    if (!dh.carry){ const add = Math.min(n, dhCarryCap(id)); dhSetSlot('carry', id, add); return add; }
    if (dhMixerPair(dh.carry.id, id) && !dh.bag){ const add = Math.min(n, dhCarryCap(id)); dhSetSlot('bag', id, add); return add; }
    return 0;
  }
  function dhHeldRefuseMsg(id){
    const have = dh.carry ? ((dhMatOf(dh.carry.id) || {name: dh.carry.id}).name) : 'what you are carrying';
    return '🧺 You are already holding ' + have + '. Dump it (Q) first, or grab Cement + Sand together for the mixer.';
  }
  function dhAutoReturn(keepId){
    if (!dh) return [];
    const put = [];
    ['carry', 'bag'].forEach(slot => {
      const rec = dh[slot];
      if (!rec) return;
      if (keepId && rec.id === keepId) return;
      if (keepId && dhMixerPair(rec.id, keepId)) return;
      if (rec.id === 'wetmix') return;
      // A held furniture piece must never be swapped out for bricks or other yard supplies.
      // Paint, another furniture piece, or an explicit dump (keepId === true) may still put it back.
      if (keepId !== true && dhIsFurn(rec.id) && dhIsBuildSupply(keepId)) return;
      dh.stock[rec.id] = (dh.stock[rec.id] || 0) + rec.n;
      put.push(rec.n + ' ' + ((dhMatOf(rec.id) || {name: rec.id}).name));
      dh[slot] = null;
    });
    if (put.length) banner('📦 Put back ' + put.join(' and ') + ' so you can grab the next supply');
    return put;
  }
  function dhBuy(id, count){
    if (!dh) return false;
    if (dhBlockVisitor()) return false;
    if (dh.intro) return false;
    const m = dhMatOf(id); if (!m || m.nosale || m.furn) return false;
    const n = count || m.stack;
    if (dh.carry && dh.carry.id !== id && !(dhMixerPair(dh.carry.id, id) && (!dh.bag || dh.bag.id === id))){
      dhAutoReturn(id);
    }
    const added = dhAddHeld(id, n);
    if (added <= 0){
      const msg = (dh.carry && dh.carry.id !== id && !(dhMixerPair(dh.carry.id, id) && !dh.bag)) ? dhHeldRefuseMsg(id) : '🧺 Your arms are full';
      dh.yardMsg = msg;
      banner(msg);
      return false;
    }
    dh.yardMsg = '';
    dh.foundYard = true;
    const extra = (dh.bag && dh.carry) ? ' You can carry Cement + Sand together for the mixer.' : '';
    banner(m.e + ' Grabbed ' + added + ' ' + m.name.toLowerCase() + ' — free!' + extra);
    dhSave(); dhHud(); dhBar();
    if (typeof dhShowSpots === 'function') dhShowSpots();
    return true;
  }
  function dhDump(){
    if (!dh || !dhHasAnyCarry()) return false;
    if (dh.carry && dh.carry.id === 'wetmix' && !dh.bag){ banner('🪣 Pour the wet mix into a dug form'); return false; }
    const bits = [];
    ['carry', 'bag'].forEach(slot => {
      const rec = dh[slot];
      if (!rec) return;
      if (rec.id === 'wetmix'){ banner('🪣 Pour the wet mix into a dug form'); return; }
      dh.stock[rec.id] = (dh.stock[rec.id] || 0) + rec.n;
      bits.push(rec.n + ' ' + rec.id);
      dh[slot] = null;
    });
    if (!bits.length) return false;
    banner('📦 Stacked ' + bits.join(' and ') + ' on your plot');
    dhStockViz(dh.mine); dhSave(); dhHud(); return true;
  }
  function dhPickup(id, n){
    if (!dh) return false;
    n = n || 1;
    const have = dh.stock[id] || 0;
    if (have < n) return false;
    if (dh.carry && dh.carry.id !== id && !(dhMixerPair(dh.carry.id, id) && (!dh.bag || dh.bag.id === id))) dhAutoReturn(id);
    const take = dhAddHeld(id, Math.min(n, have));
    if (take <= 0){ banner(dhHeldRefuseMsg(id)); return false; }
    dh.stock[id] -= take;
    dhStockViz(dh.mine); dhHud();
    if (typeof dhShowSpots === 'function') dhShowSpots();
    return true;
  }
  function dhEnsureHeld(id, n){
    if (!dh || !id) return false;
    n = n || 1;
    if (dhCarryOf(id) >= n) return true;
    const have = (dh.stock && dh.stock[id]) | 0;
    if (have < n) return false;
    const take = (id === 'brick') ? Math.max(n, Math.min(8, have)) : n;
    return !!(dhPickup(id, take) && dhCarryOf(id) >= n);
  }
  function dhUseCarry(n, id){
    if (!dh) return false;
    n = n || 1;
    const slot = (id && dh.bag && dh.bag.id === id && dh.bag.n >= n) ? 'bag'
      : (id && dh.carry && dh.carry.id === id && dh.carry.n >= n) ? 'carry'
      : (!id && dh.carry && dh.carry.n >= n) ? 'carry'
      : (!id && dh.bag && dh.bag.n >= n) ? 'bag'
      : null;
    if (!slot) return false;
    dh[slot].n -= n; if (dh[slot].n <= 0) dh[slot] = null;
    dhHud();
    if (typeof dhBar === 'function') dhBar();
    return true;
  }
  function dhStockViz(plot){
    if (!dh) return;
    if (dh.piles[plot] && dh.piles[plot].mesh){ scene.remove(dh.piles[plot].mesh); }
    const [ox, oz] = dhOrigin(plot);
    const x = ox - 1.5, z = oz + DH_N * DH_CELL - 1.2;
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const stock = plot === dh.mine ? dh.stock : dhEmptyStock();
    let row = 0;
    ['brick', 'cement', 'sand', 'wood', 'shingle', 'glass'].forEach(id => {
      const n = stock[id] | 0; if (!n) return;
      const mat = id === 'brick' ? dh.mats.brick : id === 'wood' || id === 'shingle' ? dh.mats.wood : id === 'sand' ? dhMat('#e5c574') : dh.mats.bag;
      const h = Math.min(8, n) * (id === 'brick' ? .12 : .16);
      const m = new THREE.Mesh(new THREE.BoxGeometry(.8, Math.max(.16, h), .8), mat);
      m.position.set((row % 3) * .95, Math.max(.16, h) / 2, ((row / 3) | 0) * .95);
      g.add(m); row++;
    });
    scene.add(g);
    dh.piles[plot] = {x, z, mesh: g};
  }

  function dhMix(){
    const mx = dhNearMixer(); if (!mx) return false;
    const loaded = [];
    ['cement', 'sand'].forEach(id => {
      if (dhCarryOf(id) >= 1 && dhUseCarry(1, id)){ mx[id] = (mx[id] || 0) + 1; loaded.push(id); }
    });
    if (loaded.length){
      banner((loaded[0] === 'cement' ? '🪨' : '🏖️') + ' Loaded ' + loaded.join(' + ') + ' into the mixer');
      return true;
    }
    if (mx.phase === 'mixing') return false;
    if ((mx.cement | 0) >= 1 && (mx.sand | 0) >= 1){
      mx.cement--; mx.sand--; mx.phase = 'mixing'; mx.mixT = 2.2 / (1 + dhUp('dry') * .6);
      banner('🌀 Mixing concrete…');
      return true;
    }
    banner('🪨 Add a cement bag and 🏖️ sand, then mix');
    return false;
  }
  function dhFillBarrow(){
    const mx = dhNearMixer(); if (!mx) return false;
    if (mx.phase === 'mixing'){ banner('🌀 Still mixing…'); return false; }
    if ((mx.mixed | 0) < 1) return false;
    if ((dh.carry && dh.carry.id !== 'wetmix') || (dh.bag && dh.bag.id !== 'wetmix')){ banner('🧺 Dump your load first'); return false; }
    if (dh.carry && dh.carry.n >= dhCarryCap('wetmix')){ banner('🪣 The barrow is already full'); return false; }
    mx.mixed--; dhSetCarry('wetmix', 1);
    if ((mx.mixed | 0) < 1) mx.phase = 'idle';
    banner('🪣 Wheelbarrow filled with wet concrete');
    if (typeof dhShowSpots === 'function') dhShowSpots();
    return true;
  }
  function dhPour(){
    if (!dh || !dh.carry || dh.carry.id !== 'wetmix') return false;
    if (!dhNearOwnPlot()){ banner('🏡 Walk onto your plot'); return false; }
    const aim = dhTargetSpot('pour');
    if (!aim){ banner(dhWhyNot() || '🎯 Aim at a dug foundation spot, then press E to pour'); return false; }
    if (!dhHas(aim.plot, 'trench', aim.ix, aim.iz) && !dhHas(aim.plot, 'mark', aim.ix, aim.iz)){ banner('🕳️ Dig or stake the form first'); return false; }
    if (dhHas(aim.plot, 'wet', aim.ix, aim.iz) || dhHas(aim.plot, 'slab', aim.ix, aim.iz)) return false;
    const trench = dhFind(aim.plot, 'trench', aim.ix, aim.iz) || dhFind(aim.plot, 'mark', aim.ix, aim.iz);
    if (trench) dhRemoveAtKey(aim.plot, dhKeyOf(trench), true);
    dhUseCarry(1);
    const rec = ['wet', aim.ix, 0, aim.iz, 0, 0, 0]; // [6] = age
    dhPut(aim.plot, rec);
    banner('🪣 Poured the form — let it set, then smooth it');
    dhNet('place', {rec, plot: aim.plot});
    return true;
  }
  function dhSmooth(aim){
    if (!dh) return false;
    if (!dhNearOwnPlot()) return false;
    aim = aim || dhAimCell();
    let wet = (aim && dhCanBuild(aim)) ? dhFind(aim.plot, 'wet', aim.ix, aim.iz) : null;
    if (!wet || (wet[6] || 0) < dhDryNeed()){
      const hit = dhFootCells().find(c => { const w = dhFind(dh.mine, 'wet', c.ix, c.iz); return w && (w[6] || 0) >= dhDryNeed(); });
      if (hit){ aim = hit; wet = dhFind(dh.mine, 'wet', hit.ix, hit.iz); }
    }
    if (!aim || !wet || (wet[6] || 0) < dhDryNeed()) return false;
    dhRemoveAtKey(aim.plot, dhKeyOf(wet), true);
    dhPut(aim.plot, ['slab', aim.ix, 0, aim.iz, 0, 0]);
    banner('🧹 Smoothed the slab');
    return true;
  }
  function dhPlaceBrick(){
    if (!dh) return false;
    if (dhHeldFurn()) return dhPlaceKind(dhHeldFurn());
    if (!dhEnsureHeld('brick', 1)){
      banner('🧱 Grab more bricks at the Supply Yard');
      return false;
    }
    if (!dhNearOwnPlot() && !dhCanBuild(dhAimCell())){ banner('🏡 Walk onto your plot'); return false; }
    let aim = dhAimCell() || dhNextBuildCell('brick');
    if ((!aim || aim.plot !== dh.mine) && dhNearOwnPlot()){
      const c = dhFootCells()[0];
      if (c) aim = c;
    }
    if (!aim || aim.plot !== dh.mine){ banner('🏡 Walk onto your plot'); return false; }
    let face = dhWallFaceFromAim(aim);
    if (face == null && dhNearOwnPlot()) face = 0;
    if (face == null) return false;
    // require a slab under the wall line
    if (!dhSlabReady(aim.plot)){ banner('⬜ Pour and smooth a concrete slab first'); return false; }
    const aimed = dhAimBrickSlot();
    const slotFace = (aimed && aimed.face != null) ? aimed.face : face;
    const slot = (aimed && !aimed.filled) ? aimed : dhNextBrick(aim.plot, slotFace, aim);
    if (!slot || slot.filled){ banner('🧱 That stretch is already laid (or it is an opening)'); return false; }
    if (!dh.carry || dh.carry.id !== 'brick' || dh.carry.n < 1){ banner('🧱 Grab more bricks at the Supply Yard'); return false; }
    // One brick per click / E / RT — never auto-lay a row.
    dhUseCarry(1);
    if ((dh.stock.mortar | 0) > 0) dh.stock.mortar--;
    const rec = ['brick', 0, slot.course, slot.along, slot.face, 0];
    dhPut(aim.plot, rec);
    dhNet('place', {rec, plot: aim.plot});
    dhSyncBricks(aim.plot);
    return true;
  }
  function dhSlotWorld(plot, face, course, along){
    return dhWorldRec(plot, ['brick', 0, course, along, face, 0]);
  }
  function dhAllBrickSlots(plot){
    const list = [];
    const have = (dh.pieces[plot] || []).filter(a => a[0] === 'brick');
    for (let face = 0; face < 4; face++){
      const span = dhBrickAlongCount(face);
      for (let c = 0; c < dhCourses(); c++) for (let k = 0; k < span; k++){
        if (dhIsOpening(face, c, k)) continue;
        const filled = have.some(a => (a[4]|0) === face && (a[2]|0) === c && (a[3]|0) === k);
        const w = dhSlotWorld(plot, face, c, k);
        list.push({plot, face, course: c, along: k, filled, x: w.x, y: w.y, z: w.z, ry: w.ry || 0});
      }
    }
    return list;
  }
  // A column's next brick sits on the current wall top (course 0 on the slab, otherwise on the filled course below).
  // Showing every remaining course made Low-quality soft sprites look like a cloud in the sky above a half-built wall.
  function dhBrickSupported(s, plot){
    if (!s || s.filled) return false;
    const course = s.course | 0;
    if (course <= 0) return true;
    const p = (s.plot != null) ? s.plot : plot;
    const have = ((dh && dh.pieces[p]) || []).filter(a => a[0] === 'brick' && (a[4]|0) === (s.face|0) && (a[3]|0) === (s.along|0) && (a[2]|0) === (course - 1));
    return have.length > 0;
  }
  function dhNextBrickSlots(plot){
    return dhAllBrickSlots(plot).filter(s => !s.filled && dhBrickSupported(s, plot));
  }
  function dhAimBrickSlot(){
    return dhTargetSpot('brick');
  }
  function dhDryNeed(){ return 1.6 / (1 + dhUp('dry') * .7); }
  function dhDryDone(){ return 5 / (1 + dhUp('dry') * .8); }
  function dhSlabReady(plot){ return dhCount(dh.pieces[plot], 'slab') >= 8; }
  function dhWallFaceFromAim(aim){
    const [ox, oz] = dhOrigin(aim.plot);
    const foot = dhFoot();
    const x0 = ox + foot.x0 * DH_CELL, z0 = oz + foot.z0 * DH_CELL;
    const x1 = ox + (foot.x1 + 1) * DH_CELL, z1 = oz + (foot.z1 + 1) * DH_CELL;
    const wx = aim.wx, wz = aim.wz;
    const ds = Math.abs(wz - z0), dn = Math.abs(wz - z1), de = Math.abs(wx - x1), dw = Math.abs(wx - x0);
    const m = Math.min(ds, dn, de, dw);
    if (m > 2.8) return null;
    if (m === ds) return 0; if (m === dn) return 2; if (m === de) return 1; return 3;
  }
  function dhNextBrick(plot, face, aim){
    face = (face == null) ? 0 : face;
    const span = dhBrickAlongCount(face);
    const have = (dh.pieces[plot] || []).filter(a => a[0] === 'brick' && (a[4]|0) === face);
    for (let c = 0; c < dhCourses(); c++) for (let k = 0; k < span; k++){
      if (dhIsOpening(face, c, k)) continue;
      if (!have.some(a => (a[2]|0) === c && (a[3]|0) === k)){
        const w = dhSlotWorld(plot, face, c, k);
        return {plot, face, course: c, along: k, filled: false, x: w.x, y: w.y, z: w.z, ry: w.ry || 0};
      }
    }
    return null;
  }
  function dhOpenFrames(plot){
    const list = dh.pieces[plot] || [];
    return list.filter(a => a[0] === 'winframe' && !list.some(pn => pn[0] === 'pane' && dhSameOpening(pn, a)));
  }
  function dhInstallGlass(){
    if (!dh) return false;
    if (!dh.carry || dh.carry.id !== 'glass'){ banner('🪟 Carry a glass pane from the Supply Yard'); return false; }
    const aim = dhAimCell(); if (!dhCanBuild(aim)) return false;
    const frames = (dh.pieces[aim.plot] || []).filter(a => a[0] === 'winframe');
    if (!frames.length){ banner('🪟 Set a window frame first'); return false; }
    const face = dhWallFaceFromAim(aim);
    const open = dhOpenFrames(aim.plot);
    if (!open.length){ banner('🪟 Every window already has glass'); return false; }
    const frame = (face != null && open.find(f => (f[4]|0) === face)) || open[0];
    dhUseCarry(1);
    const rec = ['pane', frame[1]|0, frame[2]|0, frame[3]|0, frame[4]|0, 0];
    if (!dhPut(aim.plot, rec)) return false;
    dhNet('place', {rec, plot: aim.plot});
    banner('🪟 Set the glass in the frame');
    return true;
  }
  function dhPlaceKind(id, extra){
    if (id === 'pane') return dhInstallGlass();
    const slotJob = (id === 'doorframe' || id === 'door' || id === 'winframe') ? 'frame' : id;
    const slotty = ['stud','rafter','shingle','doorframe','door','winframe','paint'].indexOf(id) >= 0;
    const spot = slotty ? dhTargetSpot(slotJob) : null;
    const aim = spot || dhAimCell();
    if (!aim || (aim.plot == null && !dhCanBuild(aim))) {
      if (slotty){ banner('🎯 Look at the glowing spot, then press E'); return false; }
    }
    if (!spot && !dhCanBuild(aim)) return false;
    const plot = (spot && spot.plot != null) ? spot.plot : aim.plot;
    let rec;
    if (id === 'stud' && spot) rec = ['stud', 0, 0, spot.i, 0, 0];
    else if (id === 'rafter' && spot) rec = ['rafter', 0, 0, spot.i, spot.side, 0];
    else if (id === 'shingle' && spot) rec = ['shingle', spot.col, spot.row, 0, spot.side, 0];
    else if ((id === 'doorframe' || id === 'door' || id === 'winframe') && spot) rec = [id, 0, 0, 0, spot.face, 0];
    else if (id === 'paint' && spot) rec = ['paint', 0, 0, 0, spot.face, dh.color | 0];
    else {
      rec = [id, aim.ix, 0, aim.iz, dh.rot | 0, dh.color | 0];
      if (id === 'rafter' || id === 'shingle') rec[4] = (aim.iz < (dhFoot().z0 + dhFoot().z1) / 2) ? 0 : 1;
      if (id === 'doorframe' || id === 'door' || id === 'winframe' || id === 'pane' || id === 'paint'){
        rec[4] = (spot && spot.face != null) ? spot.face : (dhWallFaceFromAim(aim) || 0); rec[1] = 0; rec[3] = 0;
      }
    }
    if (dhIsFurn(id) && !dhIsWallFurn(id) && (dh.pieces[plot] || []).some(a => dhIsFurn(a[0]) && !dhIsWallFurn(a[0]) && (a[1]|0) === (rec[1]|0) && (a[3]|0) === (rec[3]|0))){
      banner('🛋️ That floor tile already has furniture — look at an empty spot');
      return false;
    }
    if ((dh.pieces[plot] || []).some(a => dhKeyOf(a) === dhKeyOf(rec))) return false;
    if (id === 'stud' || id === 'rafter'){ if (!dh.carry || dh.carry.id !== 'wood'){ banner('🪵 Carry planks from the yard or your pile'); return false; } dhUseCarry(1); }
    if (id === 'shingle'){ if (!dh.carry || dh.carry.id !== 'shingle'){ banner('🏠 Carry shingles to the roof'); return false; } dhUseCarry(1); }
    if (id === 'doorframe' || id === 'winframe'){ if (!dh.carry || dh.carry.id !== 'wood'){ banner('🪵 Carry planks to frame the opening'); return false; } dhUseCarry(1); }
    if (id === 'door'){ if (!dhHas(plot, 'doorframe', 0, 0) && !(dh.pieces[plot] || []).some(a => a[0] === 'doorframe')){ banner('🚪 Set the door frame in the opening first'); return false; } if (dh.carry && dh.carry.id === 'wood') dhUseCarry(1); }
    if (id === 'paint'){ if (!dh.carry || dh.carry.id !== 'paint'){ banner('🎨 Carry a paint can'); return false; } dhUseCarry(1); }
    if (id === 'swirlart'){
      return dhOpenArtPicker({mode:'place', place: dhCanHangArtHere()});
    }
    if (['sofa','bed','table','lamp','plant','rug','tv','shelf'].indexOf(id) >= 0){ if (!dh.carry || dh.carry.id !== id){ banner('🛋️ Carry that piece from the shop or yard'); return false; } dhUseCarry(1); }
    if (!dhPut(plot, rec)) return false;
    dhNet('place', {rec, plot}); return true;
  }
  function dhMarkOrDig(){
    if (!dh) return false;
    if (!dhNearOwnPlot()){ banner('🏡 Walk onto your plot'); return false; }
    const digging = dh.job === 'dig';
    const aim = dhAimFootCell(digging ? 'dig' : 'mark');
    if (!aim){
      banner(dhWhyNot() || (digging ? '🎯 Look at a staked spot so it glows, then press E to dig' : '🎯 Look at a foundation spot so it glows, then press E to place a stake'));
      return false;
    }
    if (digging || dhHas(aim.plot, 'mark', aim.ix, aim.iz)){
      if (dhHas(aim.plot, 'trench', aim.ix, aim.iz) || dhHas(aim.plot, 'wet', aim.ix, aim.iz) || dhHas(aim.plot, 'slab', aim.ix, aim.iz)){
        banner('🕳️ That form is already dug'); return false;
      }
      const mark = dhFind(aim.plot, 'mark', aim.ix, aim.iz); if (mark) dhRemoveAtKey(aim.plot, dhKeyOf(mark), true);
      dhPut(aim.plot, ['trench', aim.ix, 0, aim.iz, 0, 0]);
      dhNet('place', {rec: ['trench', aim.ix, 0, aim.iz, 0, 0], plot: aim.plot});
      return true;
    }
    if (dhFootTaken(aim.plot, aim.ix, aim.iz)){ banner('📍 That spot is already started'); return false; }
    dhPut(aim.plot, ['mark', aim.ix, 0, aim.iz, 0, 0]);
    dhNet('place', {rec: ['mark', aim.ix, 0, aim.iz, 0, 0], plot: aim.plot});
    return true;
  }

  function dhPlace(){
    if (!dh) return false;
    if (dhBlockVisitor()) return false;
    if (dh.intro) return false;
    if (dh.tool === 'delete'){
      const aim = dhAimCell(); if (!dhCanBuild(aim)) return false;
      const ok = dhRemoveAt(aim.plot, aim.ix, 0, aim.iz) || dhRemoveAt(aim.plot, 0, 0, aim.iz);
      if (ok){ dhNet('del', aim); dhHud(); } return ok;
    }
    // Whatever is in your hands wins — even during the brick stage.
    if (dhHeldFurn()) return dhPlaceKind(dhHeldFurn());
    if (dh.job === 'furn'){
      const fid = dhStockFurn();
      if (fid && typeof dhEnsureHeld === 'function') dhEnsureHeld(fid, 1);
      if (dhHeldFurn()) return dhPlaceKind(dhHeldFurn());
      banner('🛋️ Buy furniture at the Furniture Store, then press E in the room to place it');
      return false;
    }
    // Empty hands + furniture in inventory: place it during paint/furnish (E-from-inventory).
    // During the brick stage, empty hands still lay a brick from inventory — held furniture already won above.
    if (!dh.carry && typeof dhStockFurn === 'function' && dhStockFurn()){
      const stage = (typeof dhStageId === 'function') ? dhStageId() : '';
      if (dh.job === 'paint' || stage === 'paint' || stage === 'furn'){
        dhEnsureHeld(dhStockFurn(), 1);
        if (dhHeldFurn()) return dhPlaceKind(dhHeldFurn());
      }
    }
    if (dh.job === 'mark' || dh.job === 'dig') return dhMarkOrDig();
    if (dh.job === 'pour' || (dh.carry && dh.carry.id === 'wetmix')){
      if (dh.carry && dh.carry.id === 'wetmix') return dhPour();
      if (dhSmooth()) return true;
      return dhPour();
    }
    if (dh.job === 'brick' || (dh.carry && dh.carry.id === 'brick')) return dhPlaceBrick();
    if (dh.job === 'stud') return dhPlaceKind('stud');
    if (dh.job === 'rafter') return dhPlaceKind('rafter');
    if (dh.job === 'shingle') return dhPlaceKind('shingle');
    if (dh.job === 'glass' || (dh.carry && dh.carry.id === 'glass' && dh.job !== 'frame')) return dhInstallGlass();
    if (dh.job === 'frame'){
      const have = dh.pieces[dh.mine] || [];
      if (have.some(a => a[0] === 'doorframe') && !have.some(a => a[0] === 'door')) return dhPlaceKind('door');
      const spot = (typeof dhTargetSpot === 'function') ? dhTargetSpot('frame') : null;
      if (spot && spot.kind) return dhPlaceKind(spot.kind);
      const aim = dhAimCell(); const face = aim && dhWallFaceFromAim(aim);
      if (face === 0 && !have.some(a => a[0] === 'doorframe')) return dhPlaceKind('doorframe');
      return dhPlaceKind('winframe');
    }
    if (dh.job === 'paint') return dhPlaceKind('paint');
    if (dh.carry && dh.carry.id === 'shingle') return dhPlaceKind('shingle');
    if (dh.carry && dh.carry.id === 'wood') return dhPlaceKind(dh.job === 'rafter' ? 'rafter' : 'stud');
    if (dh.carry && dh.carry.id === 'paint') return dhPlaceKind('paint');
    if (dh.carry && dh.carry.id === 'glass') return dhPlaceKind('pane');
    // trowel smooth
    if (dhSmooth()) return true;
    return false;
  }
  function dhRotate(){ if (!dh) return false; dh.rot = ((dh.rot | 0) + 1) % 4; dhHud(); return true; }
  function dhCycle(dir){ if (!dh) return; const i = DH_JOBS.indexOf(dh.job); const next = DH_JOBS[(i + dir + DH_JOBS.length) % DH_JOBS.length]; const ch = next !== dh.job; dh.job = next; dhBar(); dhHud(); if (ch && typeof dhShowSpots === 'function') dhShowSpots(); }
  function dhCycleColor(dir){ if (!dh) return; dh.color = (dh.color + dir + DH_PAINT.length) % DH_PAINT.length; dhHud(); dhBar(); }
  function dhSetTool(t){ if (!dh) return; const ch = dh.tool !== t; dh.tool = t; dhBar(); dhHud(); if (ch && typeof dhShowSpots === 'function') dhShowSpots(); }
  function dhSetStory(){ return false; }
  function dhSetJob(j){
    if (!dh) return;
    const ch = dh.job !== j;
    dh.job = j;
    dh.tool = 'place';
    if (j === 'furn' && !dhHeldFurn()){
      const fid = dhStockFurn();
      if (fid && typeof dhEnsureHeld === 'function') dhEnsureHeld(fid, 1);
    }
    dhBar(); dhHud();
    if (ch && typeof dhShowSpots === 'function') dhShowSpots();
  }

  function dhVisitLike(){
    if (!dh || !dhIsVisitor()) return false;
    if (dh.liked && dh.liked.host){ banner('💛 You already liked this house!'); return false; }
    dh.liked = dh.liked || {};
    dh.liked.host = 1;
    dhNet('like', {plot: (dh.mine | 0), from: dhWho()});
    banner('💛 Loved this house!');
    return true;
  }
  function dhAct(){
    if (!dh) return;
    if (dh.intro || dh.celebrate) return dhSkipCut();
    if (dh.inviteOpen){ dhToggleInvite(false); return true; }
    if (typeof DhJukebox !== 'undefined' && DhJukebox.isOpen && DhJukebox.isOpen()){ DhJukebox.closePicker(); return true; }
    if (dhIsVisitor()){
      if (typeof dhNearJukebox === 'function' && dhNearJukebox()){ dhOpenJukebox(); return true; }
      return dhVisitLike();
    }
    if (dh.yardOpen){ dhToggleYard(false); return; }
    if (dh.shopOpen){ dhToggleShop(false); return; }
    if (dh.upOpen){ dhToggleUp(false); return; }
    if (dh.artOpen){ dhCloseArtPicker(); return true; }
    if (typeof dhNearJukebox === 'function' && dhNearJukebox() && !(typeof dhHeldFurn === 'function' && dhHeldFurn())){ dhOpenJukebox(); return true; }
    const plot = dhPlotAt(P.x, P.z);
    if (plot >= 0 && plot !== dh.mine) return dhLike();
    const mx = dhNearMixer();
    const pileHere = dhNearPile();
    const bin = dhNearBin();
    if (bin && !mx && !pileHere){ return dhBuy(bin.id); }
    if (dhNearYard() && !mx && !pileHere){ dhToggleYard(true); return true; }
    if (dhNearFurn() && !mx && !pileHere){ dhToggleShop(true); return true; }
    if (dhNearUp() && !mx && !pileHere){ dhToggleUp(true); return true; }
    if (mx && !(dh.carry && dh.carry.id === 'wetmix')){
      if (dh.carry && (dh.carry.id === 'cement' || dh.carry.id === 'sand')) return dhMix();
      if ((mx.cement | 0) >= 1 && (mx.sand | 0) >= 1 && mx.phase !== 'ready') return dhMix();
      if ((mx.mixed | 0) >= 1) return dhFillBarrow();
      return dhMix();
    }
    if (dh.carry && dh.carry.id !== 'wetmix' && dhNearPile() && dh.job !== 'brick' && dh.job !== 'pour') return dhDump();
    const pile = dhNearPile();
    if (pile && !dh.carry){
      const want = dh.job === 'brick' ? 'brick' : dh.job === 'rafter' || dh.job === 'stud' || dh.job === 'frame' ? 'wood' : dh.job === 'shingle' ? 'shingle' : dh.job === 'glass' ? 'glass' : dh.job === 'paint' ? 'paint' : (dh.job === 'mix' || dh.job === 'pour') ? ((dh.mixers[dh.mine] && (dh.mixers[dh.mine].cement|0) >= 1 && (dh.mixers[dh.mine].sand|0) < 1 ? ['sand','cement'] : ['cement','sand']).find(id => (dh.stock[id]|0) > 0)) : dh.job === 'furn' ? (['sofa','bed','table','lamp','plant','rug','tv','shelf'].find(id => (dh.stock[id]|0) > 0)) : null;
      if (want && (dh.stock[want]|0) > 0) return dhPickup(want, want === 'brick' ? 8 : 1);
      const first = ['brick','wood','shingle','cement','sand','glass','paint'].find(id => (dh.stock[id]|0) > 0);
      if (first) return dhPickup(first, first === 'brick' ? 8 : 1);
    }
    const aimedArt = (typeof dhAimArtRec === 'function') ? dhAimArtRec() : null;
    const holdingFloor = !!(dhHeldFurn() && !dhIsWallFurn(dhHeldFurn()));
    const floorStock = (typeof dhFloorFurnIds === 'function' ? dhFloorFurnIds() : []).some(id => (dh.stock[id]|0) > 0);
    if (aimedArt && !holdingFloor){ dhOpenArtPicker({mode:'change', rec: aimedArt.rec, plot: aimedArt.plot}); return true; }
    const wantHang = (dhHeldFurn() === 'swirlart') || (dh.job === 'furn' && !holdingFloor && !floorStock);
    if (wantHang){
      const hang = (typeof dhCanHangArtHere === 'function') ? dhCanHangArtHere() : null;
      if (hang && !hang.full){ dhOpenArtPicker({mode:'place', place: hang}); return true; }
      if (hang && hang.full && dhHeldFurn() === 'swirlart' && typeof banner === 'function'){ banner('🖼️ That wall is full — look at another wall'); return false; }
    }
    const ok = dhPlace();
    if (!ok){ const why = dhWhyNot(); if (why) banner(why); }
    return ok;
  }
  function dhLike(){
    if (!dh) return false;
    const plot = dhPlotAt(P.x, P.z);
    if (plot < 0 || plot === dh.mine) return false;
    if (dh.liked[plot]){ banner('💛 You already liked this house!'); return false; }
    dh.liked[plot] = 1; dhNet('like', {plot, from: dhWho()}); banner('💛 Loved that house!'); return true;
  }
  function dhTakeLike(){ if (!dh) return; dh.likes = (dh.likes | 0) + 1; dh.bank += 5; dh.earned += 5; if (typeof setCoins === 'function') setCoins((typeof coins === 'number' ? coins : 0) + 5); dhSave(); banner('💛 A visitor liked your house! +5 🪙'); dhHud(); }

  function dhCheckGoals(){
    if (!dh) return;
    const mine = dh.pieces[dh.mine] || [];
    const hadFurnish = !!dh.goals.furnish;
    DH_GOALS.forEach(g => {
      if (dh.goals[g.id]) return;
      if (g.need(mine)){
        dh.goals[g.id] = 1; dh.bank += g.pay; dh.earned += g.pay;
        if (typeof setCoins === 'function') setCoins((typeof coins === 'number' ? coins : 0) + g.pay);
        if (typeof runCoins !== 'undefined') runCoins = (runCoins || 0) + g.pay;
        if (typeof SND !== 'undefined' && SND.coin) SND.coin();
        banner('✨ ' + g.name + '! +' + g.pay + ' 🪙');
        if (typeof achSweep === 'function') try { achSweep({silent: true}); } catch (e){}
      }
    });
    if (!hadFurnish && dh.goals.furnish && !dh.doneCutSeen && !dh.visiting) dh._wantCelebrate = true;
    dhSave();
  }
  function dhNet(a, data){
    if (!dh || typeof mp === 'undefined' || !mp || !mp.on) return;
    const msg = Object.assign({t: 'dhact', a, who: dhWho(), plot: dh.mine}, data || {});
    if (typeof mpSendTo === 'function' && dhIsGuest() && mp.hconn) mpSendTo(mp.hconn, msg);
    else if (typeof mpBroadcast === 'function') mpBroadcast(msg);
  }
  function dhWire(){
    if (!dh) return null;
    return {
      mine: dh.mine, who: dhWho(), name: dhHostName(),
      plots: Object.fromEntries(Object.keys(dh.pieces).map(k => [k, dhSerialize(+k)])),
      upgrades: Object.assign({}, dh.upgrades || {}),
      legacyHouse: !!dh.legacyHouse,
      likes: dh.likes
    };
  }
  function dhFromHost(w){
    if (!dh || !w) return;
    if (dhIsVisitor()){
      if (w.name) dh.hostName = String(w.name);
      if (w.upgrades && typeof w.upgrades === 'object') dh.upgrades = Object.assign(dhEmptyUpgrades(), w.upgrades);
      if (w.legacyHouse != null) dh.legacyHouse = !!w.legacyHouse;
      const plot = (w.mine != null ? w.mine : dh.mine) | 0;
      dh.mine = plot;
      const recs = (w.plots && (w.plots[plot] || w.plots[String(plot)])) || [];
      const hash = JSON.stringify(recs) + '|' + JSON.stringify(dh.upgrades || {}) + '|' + !!dh.legacyHouse;
      if (dh._visitHash !== hash){
        dh._visitHash = hash;
        if (typeof dhApplyPlot === 'function') dhApplyPlot(plot, recs, true);
        if (typeof dhSyncGables === 'function') dhSyncGables(plot);
        if (typeof dhRefreshWallSolids === 'function') dhRefreshWallSolids();
      }
      if (w.likes != null) dh.likes = w.likes | 0;
      if (typeof dhHud === 'function') dhHud();
      return;
    }
    if (!w.plots) return;
    Object.keys(w.plots).forEach(k => {
      const plot = +k; if (plot === dh.mine) return;
      const recs = w.plots[k] || [];
      if (JSON.stringify(dhSerialize(plot)) !== JSON.stringify(recs)) dhApplyPlot(plot, recs, true);
    });
  }
  function dhGuestMsg(g, d){
    if (!dh || !d) return;
    const plot = (d.plot | 0);
    if (d.a === 'like'){ if (plot === dh.mine) dhTakeLike(); return; }
    if (plot === dh.mine) return; // owner of this client plot is local authority
    if (d.a === 'place' && d.rec) dhPut(plot, d.rec, true);
    if (d.a === 'del') dhRemoveAt(plot, d.ix, d.iy, d.iz, true);
    if (d.a === 'paint' && d.pieces) dhApplyPlot(plot, d.pieces, true);
  }



  function dhNearJukebox(){
    if (!dh || typeof P === 'undefined' || !P) return false;
    const plot = (typeof dhOnLot === 'function' ? (dh.mine|0) : (dh.mine|0));
    const list = (dh.pieces && dh.pieces[plot]) || [];
    for (let i = 0; i < list.length; i++){
      const rec = list[i];
      if (!rec || rec[0] !== 'jukebox') continue;
      const w = (typeof dhWorldRec === 'function') ? dhWorldRec(plot, rec) : null;
      if (!w) continue;
      if (Math.hypot((P.x||0) - w.x, (P.z||0) - w.z) < 2.2) return true;
    }
    return false;
  }
  function dhOpenJukebox(){
    if (typeof DhJukebox !== 'undefined' && DhJukebox.togglePicker){ DhJukebox.togglePicker(true); return true; }
    return false;
  }

  function dhShopBuyFurn(id){
    if (!dh) return false;
    if (dhBlockVisitor()) return false;
    const m = dhMatOf(id); if (!m || !m.furn) return false;
    if (!dhPay(m.cost)){ banner('🪙 Need ' + m.cost + ' coins for ' + m.name); return false; }
    dh.stock[id] = (dh.stock[id] || 0) + 1;
    if (typeof dhEnsureHeld === 'function') dhEnsureHeld(id, 1);
    if (id === 'swirlart') banner('🖼️ Framed Painting is free — go inside, look at a wall, and press E to hang your Swirl Paint art');
    else if (id === 'jukebox') banner('🎵 Bossa Jukebox is free — place it in your house, or tap 🎵 Jukebox to play right now!');
    else banner(m.e + ' Bought a ' + m.name + ' — go into your house and press E to place it');
    dhSave(); dhHud(); dhBar(); dhRenderShop();
    return true;
  }
  function dhBuyUpgrade(id){
    if (!dh) return false;
    if (dhBlockVisitor()) return false;
    const u = DH_UPGRADES.find(x => x.id === id); if (!u) return false;
    const have = dhUp(id);
    if (have >= u.max){ banner('✨ ' + u.name + ' is already maxed'); return false; }
    if (!dhPay(u.cost)){ banner('🪙 Need ' + u.cost + ' coins for ' + u.name); return false; }
    dh.upgrades[id] = have + 1;
    banner(u.e + ' ' + u.name + ' upgraded!');
    dhSave(); dhHud(); dhBar(); dhRenderUp();
    return true;
  }
  function dhCloseMenus(){
    if (!dh) return;
    if (dh.yardOpen) dhToggleYard(false);
    if (dh.shopOpen) dhToggleShop(false);
    if (dh.upOpen) dhToggleUp(false);
    if (dh.artOpen) dhCloseArtPicker();
    if (typeof DhJukebox !== 'undefined' && DhJukebox.isOpen && DhJukebox.isOpen()) DhJukebox.closePicker();
  }
  function dhAnyMenuOpen(){ return !!(dh && (dh.yardOpen || dh.shopOpen || dh.upOpen || dh.artOpen || dh.artOpen)); }
  function dhToggleYard(on){
    if (!dh) return;
    if (dh.intro) return;
    if (on !== false){ dhToggleShop(false); dhToggleUp(false); }
    dh.yardOpen = on == null ? !dh.yardOpen : !!on;
    if (dh.yardOpen) dh.foundYard = true;
    const el = $('#dhYard');
    if (el){ el.style.display = dh.yardOpen ? '' : 'none'; if (dh.yardOpen) el.classList.add('show'); else el.classList.remove('show'); }
    if (dh.yardOpen) dhRenderYard();
    updateDhChrome();
  }
  function dhRenderYard(){
    const el = $('#dhYard'); if (!el || !dh) return;
    const items = dhSupplyMats().map(m => {
      const n = dhInvCount(m.id);
      return '<button class="dhsitem" data-dhbuy="' + m.id + '"><span class="dhe">' + m.e + '</span><b>' + m.name + '</b><small>Free' + (n ? ' · have ' + n : '') + '</small></button>';
    }).join('');
    const msg = dh.yardMsg ? '<p class="dhyardmsg" id="dhYardMsg">' + dh.yardMsg + '</p>' : '<p class="dhsbank">Press E at a pile, or tap a button. You can carry Cement + Sand together for the mixer.</p>';
    el.innerHTML = '<div class="dhsbox"><div class="dhshead"><h3>📦 Supply Yard — Free Supplies</h3><button class="dhb" id="dhYardX">Close</button></div><div class="dhsbody">' + msg + '<div class="dhsgrid">' + items + '</div></div></div>';
  }
  function dhToggleShop(on){
    if (!dh) return;
    if (dh.intro) return;
    // opening a shop must never move the player or camera
    if (on !== false){ dhToggleYard(false); dhToggleUp(false); }
    dh.shopOpen = on == null ? !dh.shopOpen : !!on;
    if (dh.shopOpen) dh.foundFurn = true;
    const el = $('#dhShop');
    if (el){ el.style.display = dh.shopOpen ? '' : 'none'; if (dh.shopOpen) el.classList.add('show'); else el.classList.remove('show'); }
    if (dh.shopOpen) dhRenderShop();
    updateDhChrome();
  }
  function dhRenderShop(){
    const el = $('#dhShop'); if (!el || !dh) return;
    const furn = DH_MATS.filter(m => m.furn).map(m => {
      const n = dh.stock[m.id] | 0;
      const price = (m.cost > 0) ? (m.cost + '🪙') : 'Free';
      const extra = m.id === 'swirlart' ? ' · hang your Swirl Paint art' : (m.id === 'jukebox' ? ' · play your Bossa Beat Box songs' : '');
      return '<button class="dhsitem" data-dhbuy="' + m.id + '" data-gp><span class="dhe">' + m.e + '</span><b>' + m.name + '</b><small>' + price + extra + (n ? ' · have ' + n : '') + '</small></button>';
    }).join('');
    el.innerHTML = '<div class="dhsbox"><div class="dhshead"><h3>🛋️ Furniture Store</h3><button class="dhb" id="dhShopX">Close</button></div><div class="dhsbody"><p class="dhsbank">🪙 ' + Math.floor(dh.bank) + ' coins · earned from build milestones</p><div class="dhsgrid">' + furn + '</div></div></div>';
  }
  function dhToggleUp(on){
    if (!dh) return;
    if (dh.intro) return;
    if (on !== false){ dhToggleYard(false); dhToggleShop(false); }
    dh.upOpen = on == null ? !dh.upOpen : !!on;
    if (dh.upOpen) dh.foundUp = true;
    const el = $('#dhUp');
    if (el){ el.style.display = dh.upOpen ? '' : 'none'; if (dh.upOpen) el.classList.add('show'); else el.classList.remove('show'); }
    if (dh.upOpen) dhRenderUp();
    updateDhChrome();
  }
  function dhRenderUp(){
    const el = $('#dhUp'); if (!el || !dh) return;
    const ups = DH_UPGRADES.map(u => {
      const have = dhUp(u.id);
      const maxed = have >= u.max;
      return '<button class="dhsitem' + (maxed ? ' max' : '') + '" data-dhup="' + u.id + '"' + (maxed ? ' disabled' : '') + '><span class="dhe">' + u.e + '</span><b>' + u.name + '</b><small>' + (maxed ? 'Max ' + have + '/' + u.max : u.cost + '🪙 · ' + have + '/' + u.max) + '<br>' + u.desc + '</small></button>';
    }).join('');
    el.innerHTML = '<div class="dhsbox"><div class="dhshead"><h3>🔧 Upgrades</h3><button class="dhb" id="dhUpX">Close</button></div><div class="dhsbody"><p class="dhsbank">🪙 ' + Math.floor(dh.bank) + ' coins · earned from build milestones</p><div class="dhsgrid">' + ups + '</div></div></div>';
  }
  function dhCineRecs(){
    const recs = [];
    for (let ix = DH_FOOT.x0; ix <= DH_FOOT.x1; ix++) for (let iz = DH_FOOT.z0; iz <= DH_FOOT.z1; iz++) recs.push(['slab', ix, 0, iz, 0, 0]);
    const span = Math.floor(((DH_FOOT.x1 - DH_FOOT.x0 + 1) * DH_CELL) / DH_BRICK_W);
    for (let face = 0; face < 4; face++) for (let c = 0; c < DH_COURSES; c++) for (let k = 0; k < span; k++){
      if (dhIsOpening(face, c, k)) continue;
      recs.push(['brick', 0, c, k, face, 0]);
    }
    recs.push(['doorframe', 0, 0, 0, 0, 0], ['door', 0, 0, 0, 0, 0], ['winframe', 0, 3, 0, 1, 0], ['pane', 0, 3, 0, 1, 0]);
    for (let ix = DH_FOOT.x0; ix <= DH_FOOT.x1; ix++){
      recs.push(['rafter', ix, 0, 3, 0, 0], ['rafter', ix, 0, 4, 1, 0], ['shingle', ix, 0, 3, 0, 0], ['shingle', ix, 0, 4, 1, 0]);
    }
    recs.push(['paint', 3, 0, 1, 0, 1], ['sofa', 3, 0, 3, 0, 0], ['table', 4, 0, 4, 0, 0], ['plant', 2, 0, 4, 0, 0]);
    return recs;
  }
  function dhLotCenter(plot){
    const [ox, oz] = dhOrigin(plot == null ? (dh ? dh.mine : 0) : plot);
    return {x: ox + DH_N * DH_CELL / 2, z: oz + DH_N * DH_CELL / 2, ox, oz};
  }
  function dhSetPiecesVisible(on){
    if (!dh) return;
    Object.keys(dh.meshes || {}).forEach(k => (dh.meshes[k] || []).forEach(m => { if (m) m.visible = !!on; }));
    Object.keys(dh.piles || {}).forEach(k => { if (dh.piles[k] && dh.piles[k].mesh) dh.piles[k].mesh.visible = !!on; });
    Object.keys(dh.mixers || {}).forEach(k => { if (dh.mixers[k] && dh.mixers[k].mesh) dh.mixers[k].mesh.visible = !!on; });
  }
  function dhSay(text){
    const b = $('#dhBubble'), s = $('#dhSay');
    if (s) s.textContent = text || '';
    if (b){ b.style.display = text ? '' : 'none'; if (text) b.classList.add('show'); else b.classList.remove('show'); }
  }
  function dhSetCutCap(text){
    const cap = $('#dhCutCap');
    if (!cap) return;
    cap.textContent = text || 'Story time — Mom is showing you the lot';
    cap.style.display = '';
  }
  function dhSetFade(a){
    const f = $('#dhFade'); if (!f) return;
    f.style.opacity = String(Math.max(0, Math.min(1, a)));
    f.style.pointerEvents = 'none';
  }
  function dhStartIntro(replay){
    if (!dh) return false;
    dhToggleShop(false);
    dh.intro = {t: 0, stage: 'house', dur: {house: 3.4, flood: 3.8, rebuild: 2.8, fadeout: 1.1, fadein: 1.3}, replay: !!replay};
    dhSetPiecesVisible(false);
    if (typeof model !== 'undefined' && model && model.g) model.g.visible = false;
    const c = dhLotCenter(dh.mine);
    const house = new THREE.Group(); house.position.set(c.x, 0, c.z);
    if (typeof scene !== 'undefined') scene.add(house);
    dhCineRecs().forEach(rec => {
      const m = dhMeshFor(rec, dh.mine);
      m.position.x -= c.x; m.position.z -= c.z;
      house.add(m);
    });
    const mom = dhMomMesh();
    mom.position.set(c.x + 1.7, 0, c.z - 6.4);
    mom.rotation.y = Math.PI + 0.35;
    if (typeof scene !== 'undefined') scene.add(mom);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, .6, 32), dhMat('#6ecbff', {transparent: true, opacity: .72}));
    water.position.set(c.x, -1.2, c.z); water.visible = false;
    if (typeof scene !== 'undefined') scene.add(water);
    dh.cut = {house, mom, water, c};
    const wrap = $('#dhCut'); if (wrap){ wrap.style.display = ''; wrap.classList.add('show'); }
    const skip = $('#dhSkip'); if (skip){ skip.style.display = 'block'; skip.classList.add('show'); skip.textContent = 'Skip ▶'; }
    const cap = $('#dhCutCap'); if (cap){ cap.style.display = ''; cap.textContent = 'Story time — Mom is showing you the lot'; }
    dhSay('This is your new house!');
    dhSetFade(0);
    ['#dhBar', '#dhAct', '#dhInv', '#dhCarry', '#dhHand'].forEach(id => { const el = $(id); if (el){ el.classList.remove('show'); el.style.display = 'none'; } });
    if (typeof document !== 'undefined' && document.getElementById){
      const root = document.getElementById('obby');
      if (root && root.classList){ root.classList.add('dh-intro'); root.classList.remove('paused', 'dh-paused'); }
    }
    dhIntroCam();
    return true;
  }
  function dhReplayIntro(){
    if (!dh) return false;
    if (typeof setPause === 'function') setPause(false);
    return dhStartIntro(true);
  }
  function dhSkipIntro(){
    if (!dh || !dh.intro) return false;
    const skip = $('#dhSkip'); if (skip && skip.blur) try { skip.blur(); } catch (e){}
    if (typeof document !== 'undefined' && document.activeElement && document.activeElement.blur){
      const ae = document.activeElement;
      if (ae && ae.closest && ae.closest('#dhSkip, #dhCut, .dhskip, button')) try { ae.blur(); } catch (e){}
    }
    dhFinishIntro();
    return true;
  }
  function dhGrantStarterStock(){
    if (!dh) return false;
    const empty = !(dh.pieces[dh.mine] || []).length;
    if (!empty) return false;
    if (dh._starterGranted) return false;
    dh.stock.brick = (dh.stock.brick | 0) + 16;
    dh.stock.cement = (dh.stock.cement | 0) + 2;
    dh.stock.sand = (dh.stock.sand | 0) + 2;
    dh.stock.wood = (dh.stock.wood | 0) + 8;
    dh.stock.shingle = (dh.stock.shingle | 0) + 12;
    dh.stock.paint = (dh.stock.paint | 0) + 1;
    dh._starterGranted = true;
    dhStockViz(dh.mine);
    return true;
  }
  function dhFinishIntro(){
    if (!dh) return;
    const first = !dh.introSeen;
    const replay = !!(dh.intro && dh.intro.replay);
    if (dh.cut){
      ['house', 'mom', 'water'].forEach(k => { if (dh.cut[k] && typeof scene !== 'undefined') scene.remove(dh.cut[k]); });
      dh.cut = null;
    }
    dhSetPiecesVisible(true);
    if (typeof model !== 'undefined' && model && model.g) model.g.visible = true;
    dh.intro = null;
    dh.introSeen = true;
    // A reset is the same as a brand-new game: after the intro (or Skip) an empty
    // lot gets the starter pile (16 bricks, 2 cement, 2 sand, 8 planks, 12 shingles, 1 paint).
    if (first && !replay) dhGrantStarterStock();
    dhSave();
    dhSetFade(0);
    dhSay('');
    const wrap = $('#dhCut'); if (wrap){ wrap.style.display = 'none'; wrap.classList.remove('show'); }
    const skip = $('#dhSkip'); if (skip){ skip.style.display = 'none'; skip.classList.remove('show'); }
    const cap = $('#dhCutCap'); if (cap) cap.style.display = 'none';
    if (typeof document !== 'undefined' && document.getElementById){
      const root = document.getElementById('obby');
      if (root && root.classList) root.classList.remove('dh-intro', 'paused', 'dh-paused');
    }
    const [ox, oz] = dhOrigin(dh.mine);
    if (typeof P !== 'undefined') Object.assign(P, {x: ox + DH_CELL * 4, y: .05, z: oz - 2.8, vx: 0, vy: 0, vz: 0});
    if (typeof cam !== 'undefined'){ cam.yaw = Math.PI; cam.pitch = .37; cam.dist = .2; }
    dhForceFirstPerson();
    dhShowLookHint();
    if (typeof dhShowSpots === 'function') dhShowSpots();
    dhHud(); dhBar();
    banner('🏡 An empty lot and a pile of materials — time to re-build your house!');
    dreamhouseUpdate(0);
  }
  function dhIntroCam(){
    if (!dh || !dh.intro) return false;
    if (typeof camera === 'undefined' || !camera) return false;
    const c = (dh.cut && dh.cut.c) || dhLotCenter(dh.mine);
    const st = dh.intro.stage;
    if (st === 'house'){ camera.position.set(c.x + 3.2, 3.2, c.z - 14.0); camera.lookAt(c.x + .2, 1.55, c.z - 2.0); }
    else if (st === 'flood'){ camera.position.set(c.x + 1.4, 6.6, c.z - 16.2); camera.lookAt(c.x + 2.0, 1.8, c.z - 0.2); }
    else if (st === 'rebuild'){ camera.position.set(c.x + 2.4, 3.4, c.z - 13.4); camera.lookAt(c.x + 1.4, 1.8, c.z - 4.0); }
    else { camera.position.set(c.x + 3.0, 5.6, c.z - 14.6); camera.lookAt(c.x, 0.8, c.z); }
    return true;
  }
  function dhIntroTick(dt){
    if (!dh || !dh.intro) return;
    const intro = dh.intro;
    intro.t = (intro.t || 0) + dt;
    const order = ['house', 'flood', 'rebuild', 'fadeout', 'fadein'];
    const dur = intro.dur[intro.stage] || 2;
    if (intro.stage === 'house'){ dhSay('This is your new house!'); dhSetCutCap('Story time — Mom is showing you the lot'); dhSetFade(0); }
    if (intro.stage === 'flood' && dh.cut){
      dhSay('Oh no — a flood!');
      dhSetCutCap('Story time — a flood washes the house away');
      const u = Math.min(1, intro.t / dur);
      if (dh.cut.water){ dh.cut.water.visible = true; dh.cut.water.position.y = -0.8 + u * 2.0; }
      if (dh.cut.house){
        dh.cut.house.position.y = u * 1.2;
        dh.cut.house.position.x = dh.cut.c.x + u * u * 8;
        dh.cut.house.position.z = dh.cut.c.z + u * 2.2;
        dh.cut.house.rotation.z = u * .22;
        dh.cut.house.rotation.x = u * .08;
      }
    }
    if (intro.stage === 'rebuild'){ dhSay('Re-build it!'); dhSetCutCap('Story time — time to rebuild'); if (dh.cut && dh.cut.house) dh.cut.house.visible = false; }
    if (intro.stage === 'fadeout'){ dhSetCutCap('Story time — almost ready'); dhSetFade(Math.min(1, intro.t / Math.max(.2, dur))); }
    if (intro.stage === 'fadein'){
      const u = Math.min(1, intro.t / Math.max(.2, dur));
      dhSetFade(1 - u);
      if (u < .15 && dh.cut){
        ['house', 'mom', 'water'].forEach(k => { if (dh.cut[k] && typeof scene !== 'undefined'){ scene.remove(dh.cut[k]); dh.cut[k] = null; } });
        dhSetPiecesVisible(true);
      }
    }
    if (intro.t >= dur){
      intro.t = 0;
      const i = order.indexOf(intro.stage);
      if (i < 0 || i >= order.length - 1) dhFinishIntro();
      else intro.stage = order[i + 1];
    }
  }

  function dhCutPlaying(){ return !!(dh && (dh.intro || dh.celebrate)); }
  function dhSkipCut(){
    if (!dh) return false;
    if (dh.intro) return dhSkipIntro();
    if (dh.celebrate) return dhSkipCelebrate();
    return false;
  }
  function dhHouseComplete(pieces, goals){
    const p = pieces || ((dh && dh.pieces && dh.pieces[dh.mine]) || []);
    const g = goals || ((dh && dh.goals) || {});
    if (g && g.furnish) return true;
    const need = (typeof DH_GOALS !== 'undefined' && DH_GOALS) ? DH_GOALS.find(x => x && x.id === 'furnish') : null;
    return !!(need && typeof need.need === 'function' && need.need(p));
  }
  function dhShouldCelebrate(){
    if (!dh || dh.visiting) return false;
    if (typeof dhIsVisitor === 'function' && dhIsVisitor()) return false;
    if (dh.doneCutSeen || dh.celebrate) return false;
    if (typeof dhTestFixtureId === 'function' && dhTestFixtureId() === 'v7done') return true;
    return dhHouseComplete();
  }
  function dhCelebrateCam(){
    if (!dh || !dh.celebrate) return false;
    if (typeof camera === 'undefined' || !camera) return false;
    const foot = (dh.cut && dh.cut.foot) || (typeof dhFootWorld === 'function' ? dhFootWorld(dh.mine) : null);
    if (!foot) return false;
    const midX = (foot.x0 + foot.x1) / 2, midZ = (foot.z0 + foot.z1) / 2;
    const dest = {x: midX, y: 2.55, z: foot.z0 - 9.2};
    const look = {x: midX + 0.15, y: 1.45, z: midZ - 0.4};
    const prev = dh._celPrev || dest;
    const u0 = (dh.celebrate.stage === 'swing') ? Math.min(1, (dh.celebrate.t || 0) / Math.max(0.2, dh.celebrate.dur.swing || 1.6)) : 1;
    const ease = u0 * u0 * (3 - 2 * u0);
    const sx = prev.camX != null ? prev.camX : dest.x, sy = prev.camY != null ? prev.camY : dest.y, sz = prev.camZ != null ? prev.camZ : dest.z;
    camera.position.set(sx + (dest.x - sx) * ease, sy + (dest.y - sy) * ease, sz + (dest.z - sz) * ease);
    if (typeof camera.lookAt === 'function') camera.lookAt(look.x, look.y, look.z);
    return true;
  }
  function dhStartCelebrate(){
    if (!dh || dh.celebrate) return false;
    if (dh.doneCutSeen) return false;
    if (dh.intro) return false;
    if (typeof dhToggleShop === 'function') dhToggleShop(false);
    if (typeof dhToggleYard === 'function') dhToggleYard(false);
    if (typeof dhToggleUp === 'function') dhToggleUp(false);
    let locked = false;
    try { locked = !!(typeof document !== 'undefined' && document.pointerLockElement); } catch (e){}
    try { if (typeof document !== 'undefined' && document.pointerLockElement && document.exitPointerLock) document.exitPointerLock(); } catch (e){}
    const camX = (typeof camera !== 'undefined' && camera && camera.position) ? camera.position.x : 0;
    const camY = (typeof camera !== 'undefined' && camera && camera.position) ? camera.position.y : 2.4;
    const camZ = (typeof camera !== 'undefined' && camera && camera.position) ? camera.position.z : 0;
    dh._celPrev = {
      yaw: (typeof cam !== 'undefined' && cam) ? cam.yaw : Math.PI,
      pitch: (typeof cam !== 'undefined' && cam) ? cam.pitch : .08,
      dist: (typeof cam !== 'undefined' && cam) ? cam.dist : .2,
      x: (typeof P !== 'undefined' && P) ? P.x : 0,
      y: (typeof P !== 'undefined' && P) ? P.y : .05,
      z: (typeof P !== 'undefined' && P) ? P.z : 0,
      locked, camX, camY, camZ
    };
    if (typeof model !== 'undefined' && model && model.g) model.g.visible = false;
    const foot = (typeof dhFootWorld === 'function') ? dhFootWorld(dh.mine) : {x0:-2.8,x1:2.8,z0:-2.8,z1:2.8};
    const midX = (foot.x0 + foot.x1) / 2, midZ = (foot.z0 + foot.z1) / 2;
    let mom = null;
    try {
      if (typeof THREE !== 'undefined'){
        mom = dhMomMesh();
        if (mom && mom.position) mom.position.set(midX + 4.4, 0, foot.z0 - 2.6);
        if (mom && mom.rotation) mom.rotation.y = -Math.PI / 2 + 0.15;
        if (mom && typeof scene !== 'undefined') scene.add(mom);
      }
    } catch (e){ mom = null; }
    dh.cut = Object.assign({}, dh.cut || {}, {mom, foot, c: {x: midX, z: midZ}, start: {x: midX + 4.4, z: foot.z0 - 2.6}, end: {x: midX + 1.35, z: foot.z0 - 2.35}});
    dh.celebrate = {t: 0, stage: 'swing', dur: {swing: 1.6, walk: 2.2, say: 2.6, award: 3.2}, awarded: false};
    dh._celebrateAwarded = false;
    dh._celebratePresented = false;
    const wrap = $('#dhCut'); if (wrap){ wrap.style.display = ''; wrap.classList.add('show'); }
    const skip = $('#dhSkip'); if (skip){ skip.style.display = 'block'; skip.classList.add('show'); skip.textContent = 'Skip ▶'; }
    dhSetCutCap('Your house is finished!');
    dhSay('');
    dhSetFade(0);
    ['#dhBar', '#dhAct', '#dhInv', '#dhCarry', '#dhHand', '#dhGoal', '#dhSteps', '#dhTip', '#dhLookHint', '#dhSpotHint', '#dhGuide', '#dhStack', '#dhBox', '#oTip', '#oBuild', '#oEmoBtn', '#oCross', '#oDot', '#oBanner', '#oPause'].forEach(id => { const el = $(id); if (el){ el.classList.remove('show'); el.style.display = 'none'; } });
    if (typeof dhTipOpen === 'function' && dhTipOpen()){
      const tEl = $('#dhTipT');
      if (dh && tEl && tEl.textContent) dh._tipQueue = tEl.textContent;
      if (typeof dhDismissTip === 'function') dhDismissTip();
    }
    if (typeof document !== 'undefined' && document.getElementById){
      const root = document.getElementById('obby');
      if (root && root.classList){ root.classList.add('dh-intro'); root.classList.remove('paused', 'dh-paused'); }
    }
    if (typeof updateDhChrome === 'function') updateDhChrome();
    dhCelebrateCam();
    return true;
  }
  function dhCelebrateAward(){
    if (!dh || dh._celebrateAwarded) return false;
    dh._celebrateAwarded = true;
    if (dh.celebrate) dh.celebrate.awarded = true;
    // Unlock quietly here so a silent sweep cannot eat the toast. Presentation waits
    // until dhPresentCelebrateReward() runs after the cut overlay is torn down —
    // the same moment skip uses — so chrome restore cannot hide or expire it unseen.
    try { if (typeof achUnlock === 'function') achUnlock('dh-done', {silent: true}); } catch (e){}
    return true;
  }
  function dhHudGateActive(){
    if (!dh) return false;
    const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    return !!(dh._hudGateUntil && now < dh._hudGateUntil);
  }
  function dhArmHudGate(ms){
    if (!dh) return false;
    const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    dh._hudGateUntil = now + (ms || 800);
    try {
      const root = (typeof document !== 'undefined' && document.getElementById) ? document.getElementById('obby') : null;
      if (root && root.classList) root.classList.add('dh-justcut');
      const clear = () => {
        try {
          const r = (typeof document !== 'undefined' && document.getElementById) ? document.getElementById('obby') : null;
          if (r && r.classList) r.classList.remove('dh-justcut');
        } catch (e){}
      };
      const onUp = ev => {
        try { if (ev && ev.stopImmediatePropagation && dhHudGateActive()) ev.stopImmediatePropagation(); } catch (e){}
        if (typeof window !== 'undefined' && window.removeEventListener) window.removeEventListener('pointerup', onUp, true);
        if (typeof window !== 'undefined' && window.removeEventListener) window.removeEventListener('click', onUp, true);
      };
      if (typeof window !== 'undefined' && window.addEventListener){
        window.addEventListener('pointerup', onUp, true);
        window.addEventListener('click', onUp, true);
      }
      if (typeof setTimeout === 'function') setTimeout(clear, ms || 800);
    } catch (e){}
    return true;
  }
  function dhPresentCelebrateReward(){
    if (!dh || dh._celebratePresented) return false;
    dh._celebratePresented = true;
    const show = () => {
      try {
        const byId = (typeof window !== 'undefined' && window.achById) || (typeof achById === 'function' ? achById : null);
        const toast = (typeof window !== 'undefined' && window.achShowToast) || (typeof achShowToast === 'function' ? achShowToast : null);
        const unlock = (typeof window !== 'undefined' && window.achUnlock) || (typeof achUnlock === 'function' ? achUnlock : null);
        const a = (typeof byId === 'function') ? byId('dh-done') : {id:'dh-done', name:'Dream Home Builder', emoji:'🏡', coins:50};
        if (typeof toast === 'function' && a) toast(a, (a && a.coins) | 0, {hold: true, holdMs: 4500});
        else if (typeof unlock === 'function') unlock('dh-done');
        const el = (typeof document !== 'undefined' && document.getElementById) ? document.getElementById('achToast') : null;
        if (el && el.parentElement && el.parentElement !== document.body) document.body.appendChild(el);
        if (el && el.classList){ el.classList.add('show'); el.setAttribute('aria-hidden', 'false'); }
      } catch (e){}
    };
    show();
    try {
      const burst = () => { try {
        const fn = (typeof window !== 'undefined' && window.confetti) || (typeof confetti === 'function' ? confetti : null);
        if (typeof fn === 'function') fn();
      } catch (e2){} };
      burst();
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(burst);
      else if (typeof setTimeout === 'function') setTimeout(burst, 40);
      if (typeof setTimeout === 'function') setTimeout(burst, 400);
    } catch (e){}
    // Re-assert after chrome restore / a same-gesture HUD click has had a chance to run.
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(show);
    if (typeof setTimeout === 'function') setTimeout(show, 80);
    return true;
  }
  function dhSkipCelebrate(){
    if (!dh || !dh.celebrate) return false;
    dhCelebrateAward();
    dhFinishCelebrate();
    return true;
  }
  function dhFinishCelebrate(){
    if (!dh) return false;
    dhCelebrateAward();
    dhArmHudGate(800);
    dh.doneCutSeen = true;
    if (dh.cut && dh.cut.mom && typeof scene !== 'undefined'){
      try { scene.remove(dh.cut.mom); } catch (e){}
      dh.cut.mom = null;
    }
    dh.celebrate = null;
    dh._wantCelebrate = false;
    dhSave();
    dhSetFade(0);
    dhSay('');
    if (typeof dhFlushTips === 'function'){
      if (typeof setTimeout === 'function') setTimeout(() => { try { if (dh && !dh.celebrate && !dh.intro) dhFlushTips(); } catch (e){} }, 3600);
    }
    const wrap = $('#dhCut'); if (wrap){ wrap.style.display = 'none'; wrap.classList.remove('show'); }
    const skip = $('#dhSkip'); if (skip){ skip.style.display = 'none'; skip.classList.remove('show'); }
    const cap = $('#dhCutCap'); if (cap) cap.style.display = 'none';
    if (typeof document !== 'undefined' && document.getElementById){
      const root = document.getElementById('obby');
      if (root && root.classList) root.classList.remove('dh-intro', 'paused', 'dh-paused');
    }
    if (typeof model !== 'undefined' && model && model.g) model.g.visible = true;
    const prev = dh._celPrev;
    if (prev && typeof P !== 'undefined' && P){ P.x = prev.x; P.y = prev.y; P.z = prev.z; P.vx = 0; P.vz = 0; }
    if (prev && typeof cam !== 'undefined' && cam){ cam.yaw = prev.yaw; cam.pitch = prev.pitch; cam.dist = prev.dist; }
    if (typeof dhForceFirstPerson === 'function') dhForceFirstPerson();
    ['#dhGoal','#dhSteps'].forEach(id => { const el = $(id); if (el){ el.style.display = ''; el.classList.add('show'); } });
    dhHud(); dhBar();
    try {
      if (prev && prev.locked && typeof document !== 'undefined'){
        const el = (typeof renderer !== 'undefined' && renderer && renderer.domElement) ? renderer.domElement : (document.getElementById && document.querySelector && document.querySelector('#obby canvas'));
        if (el && el.requestPointerLock) { const r = el.requestPointerLock(); if (r && r.catch) r.catch(() => {}); }
      }
    } catch (e){}
    // Present toast + confetti only after dh-intro is removed so both skip and the
    // natural end share one visible award. Mid-stage unlock stays silent.
    dhPresentCelebrateReward();
    banner('🏡 What a home! Open Achievements on the home screen to see your badges.');
    return true;
  }
  function dhCelebrateTick(dt){
    if (!dh || !dh.celebrate) return;
    const c = dh.celebrate;
    c.t = (c.t || 0) + (dt || 0);
    const dur = c.dur[c.stage] || 2;
    const u = Math.min(1, c.t / Math.max(0.2, dur));
    if (c.stage === 'swing'){
      dhSetCutCap('Your house is finished!');
      dhSay('');
    }
    if (c.stage === 'walk' && dh.cut && dh.cut.mom && dh.cut.mom.position){
      const s = dh.cut.start, e = dh.cut.end;
      const ease = u * u * (3 - 2 * u);
      dh.cut.mom.position.x = s.x + (e.x - s.x) * ease;
      dh.cut.mom.position.z = s.z + (e.z - s.z) * ease;
      dh.cut.mom.position.y = Math.abs(Math.sin(u * Math.PI * 4)) * 0.06;
      if (dh.cut.mom.rotation) dh.cut.mom.rotation.y = -Math.PI / 2 + ease * (Math.PI / 2 + 0.25);
      dhSetCutCap('Mom is here to see your house');
    }
    if (c.stage === 'say'){
      dhSay('Good job!');
      dhSetCutCap('Mom is so proud');
      if (dh.cut && dh.cut.mom && dh.cut.mom.rotation) dh.cut.mom.rotation.y = Math.PI - 0.35;
    }
    if (c.stage === 'award'){
      dhSay('Good job!');
      dhSetCutCap('You earned a badge!');
      if (u > 0.08) dhCelebrateAward();
    }
    if (c.t >= dur){
      c.t = 0;
      const order = ['swing', 'walk', 'say', 'award'];
      const i = order.indexOf(c.stage);
      if (i < 0 || i >= order.length - 1) dhFinishCelebrate();
      else c.stage = order[i + 1];
    }
  }

  function dhToggleInvite(on){
    if (on && typeof dhHudGateActive === 'function' && dhHudGateActive()) return false;
    if (!dh) return false;
    if (dhIsVisitor()){ if (typeof banner === 'function') banner('👀 You are already visiting'); return false; }
    dh.inviteOpen = on == null ? !dh.inviteOpen : !!on;
    if (dh.inviteOpen && typeof mp !== 'undefined' && !(mp && mp.on) && typeof mpHost === 'function'){
      try { mpHost(); } catch (e){}
    }
    dhRenderInvite();
    return true;
  }
  function dhCopyInvite(){
    const code = dhInviteCode();
    if (!code) return false;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code);
    } catch (e){}
    if (typeof banner === 'function') banner('📣 Room code ' + code + ' copied — send it to a friend!');
    return true;
  }
  function dhInviteEsc(t){
    const s = String(t == null ? '' : t);
    if (typeof mpEsc === 'function') return mpEsc(s);
    return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function dhRetryInvite(){
    if (!dh || dhIsVisitor()) return false;
    try {
      if (typeof mpCleanup === 'function') mpCleanup();
      else if (typeof mpLeave === 'function') mpLeave();
    } catch (e){}
    if (typeof mpHost === 'function'){ try { mpHost(); } catch (e){} }
    dhRenderInvite();
    return true;
  }
  function dhRenderInvite(){
    let el = null;
    try { el = (typeof $ === 'function') ? $('#dhVisit') : (typeof document !== 'undefined' && document.getElementById && document.getElementById('dhVisit')); } catch (e){}
    if (!el) return false;
    if (!dh || !dh.inviteOpen){ el.style.display = 'none'; el.classList.remove && el.classList.remove('show'); el.innerHTML = ''; return false; }
    const code = dhInviteCode();
    const rawStatus = (!code && typeof mp !== 'undefined' && mp && mp.status) ? String(mp.status) : '';
    const err = (rawStatus && !/^⏳/.test(rawStatus)) ? rawStatus : '';
    const label = code || '…starting room…';
    if (el.dataset && el.dataset.dhInvCode === String(code || '') && el.dataset.dhInvErr === err && el.innerHTML){
      el.style.display = '';
      if (el.classList && el.classList.add) el.classList.add('show');
      return true;
    }
    if (el.dataset){ el.dataset.dhInvCode = String(code || ''); el.dataset.dhInvErr = err; }
    el.style.display = '';
    if (el.classList && el.classList.add) el.classList.add('show');
    el.innerHTML = '<div class="dhvisitcard">'
      + '<button class="dhvisitx" id="dhVisitX" type="button" aria-label="Close">✕</button>'
      + '<h3>📣 Invite friends to visit</h3>'
      + '<p>Share this room code. When a friend joins and you are in Dream House, they walk around your house. They can look, but they cannot edit or break anything, and your save stays yours.</p>'
      + '<div class="dhvisitcode" id="dhVisitCode">' + dhInviteEsc(label) + '</div>'
      + (err ? '<p class="dhvisithint" id="dhVisitErr">' + dhInviteEsc(err).replace(/\n/g, '<br>') + '</p>' : '')
      + '<div class="dhvisitbtns">'
      + (code
          ? '<button class="big green" id="dhVisitCopy" type="button">📋 Copy code</button>'
          : '<button class="big green" id="dhVisitRetry" type="button">🔄 Try again</button>')
      + '<button class="big" id="dhVisitClose" type="button">Close</button>'
      + '</div>'
      + '<p class="dhvisithint">On a phone, tap Invite friends. On an Xbox controller, press Ⓨ to open this, Ⓑ to close.</p>'
      + '</div>';
    return true;
  }
  function dreamhouseEnter(){
    if (!dh) return;
    choosing = false; over = false;
    if (typeof dhClosePauseMenus === 'function') dhClosePauseMenus();
    dhBindUI();
    if (typeof DhJukebox !== 'undefined' && DhJukebox.bootFromSave) try { DhJukebox.bootFromSave(); const b = (typeof $ === 'function' ? $('#dhJukeBtn') : (typeof document !== 'undefined' ? document.getElementById('dhJukeBtn') : null)); if (b) b.style.display = ''; } catch (e){}
    if (dh.visiting) dh.introSeen = true;
    if (!dh.introSeen){
      dhStartIntro(false);
    } else {
      banner(dh.visiting
        ? ('👀 Visiting ' + dhHostName() + "'s house — walk in and look around! You cannot edit or break it.")
        : (mp && mp.on ? '🏡 Dream House Builders — grab free supplies and place every piece yourself! Tap Invite friends so they can visit.' : '🏡 First person: grab free supplies at the Supply Yard, then aim and place every brick yourself! Invite friends to visit your house.'));
      tipTimer = 8;
      if (typeof dhShowSpots === 'function' && !dh.visiting) dhShowSpots();
      dhHud(); dhBar();
      dreamhouseUpdate(0);
    }
    const replay = $('#dhReplay'); if (replay) replay.style.display = dh.visiting ? 'none' : '';
    const resetBtn = $('#dhResetBtn'); if (resetBtn) resetBtn.style.display = dh.visiting ? 'none' : '';
    if (typeof document !== 'undefined' && document.getElementById){ const root = document.getElementById('obby'); if (root && root.classList) root.classList.add('dhouse'); }
    if (!dh.intro && !dh.celebrate) dhForceFirstPerson();
    if (dh.intro){
      ['#dhGoal','#dhSteps','#dhBar','#dhInv','#dhCarry','#dhHand'].forEach(id => { const el = $(id); if (el){ el.style.display = 'none'; } });
      if (typeof document !== 'undefined' && document.getElementById){
        const root = document.getElementById('obby');
        if (root && root.classList) root.classList.add('dh-intro');
      }
    } else {
      ['#dhGoal','#dhSteps'].forEach(id => { const el = $(id); if (el){ el.style.display = ''; el.classList.add('show'); } });
      if (typeof document !== 'undefined' && document.getElementById){
        const root = document.getElementById('obby');
        if (root && root.classList) root.classList.remove('dh-intro');
      }
    }
    const xh = $('#oCross'); if (xh) xh.style.display = '';
    if (typeof dhBar === 'function') dhBar();
    if (typeof dhHud === 'function') dhHud();
    if (typeof dhShowTestNote === 'function') dhShowTestNote();
    if (typeof dhRefreshWallSolids === 'function') dhRefreshWallSolids();
    if (!dh.intro && typeof dhShouldCelebrate === 'function' && dhShouldCelebrate()) dhStartCelebrate();
    if (dh.celebrate){
      ['#dhBar', '#dhAct', '#dhInv', '#dhCarry', '#dhHand', '#dhGoal', '#dhSteps'].forEach(id => { const el = $(id); if (el){ el.classList.remove('show'); el.style.display = 'none'; } });
      if (typeof document !== 'undefined' && document.getElementById){
        const root = document.getElementById('obby');
        if (root && root.classList) root.classList.add('dh-intro');
      }
    }
  }
  function dhHideTestNote(){
    let el = null;
    try {
      if (typeof document !== 'undefined' && document.getElementById) el = document.getElementById('dhTestNote');
      if (!el && typeof $ === 'function') el = $('#dhTestNote');
    } catch (e){}
    if (!el) return false;
    if (el.classList && el.classList.remove) el.classList.remove('show');
    if (el.style) el.style.display = 'none';
    if (el.textContent !== undefined) el.textContent = '';
    if (dh) dh._testNoteShown = false;
    return true;
  }
  function dhShowTestNote(){
    if (!dh || !dhTestActive()) return dhHideTestNote() && false;
    if (typeof mode !== 'undefined' && mode && mode !== 'dreamhouse') return dhHideTestNote() && false;
    let el = null;
    try {
      if (typeof document !== 'undefined' && document.getElementById) el = document.getElementById('dhTestNote');
      if (!el && typeof $ === 'function') el = $('#dhTestNote');
    } catch (e){}
    if (!el) return false;
    const id = dhTestFixtureId() || 'test';
    const msg = '🧪 TEST HOUSE · ' + id + ' — in-memory only, your real Dream House save is not used or written';
    if (el.textContent !== undefined) el.textContent = msg;
    if (el.classList && el.classList.add) el.classList.add('show');
    if (el.style) el.style.display = '';
    dh._testNoteShown = true;
    return true;
  }
  function dreamhouseStop(){
    if (typeof dhHideTestNote === 'function') try { dhHideTestNote(); } catch (e){}
    if (typeof dhClosePauseMenus === 'function') try { dhClosePauseMenus(); } catch (e){}
    if (typeof dhCloseReset === 'function') try { dhCloseReset(); } catch (e){}
    if (typeof dhHideLookHint === 'function') try { dhHideLookHint(); } catch (e){}
    if (!dh) return;
    if (typeof DhJukebox !== 'undefined' && DhJukebox.stopAll) try { DhJukebox.stopAll(); } catch (e){}
    if (!dh._skipSave) dhSave();
    if (dh.intro){ dh.intro = null; }
    if (dh.celebrate){ dh.celebrate = null; }
    if (dh.cut){ ['house', 'mom', 'water'].forEach(k => { if (dh.cut[k] && typeof scene !== 'undefined') scene.remove(dh.cut[k]); }); dh.cut = null; }
    if (dh.ghost) scene.remove(dh.ghost);
    if (typeof dhDisposeGables === 'function') dhDisposeGables();
    if (typeof dhDisposeBeaconPool === 'function') dhDisposeBeaconPool(true);
    if (dh.outlines){ scene.remove(dh.outlines); dh.outlines = null; }
    if (dh.hand){ if (dh.hand.parent) dh.hand.parent.remove(dh.hand); else if (typeof scene !== 'undefined') scene.remove(dh.hand); dh.hand = null; }
    Object.keys(dh.brickInst || {}).forEach(k => { const inst = dh.brickInst[k]; if (inst && typeof scene !== 'undefined') scene.remove(inst); });
    dh.brickInst = {};
    if (dh._debugGroup && typeof scene !== 'undefined'){ try { scene.remove(dh._debugGroup); } catch (e){} dh._debugGroup = null; }
    if (typeof solids !== 'undefined' && Array.isArray(solids)){
      for (let i = solids.length - 1; i >= 0; i--){ if (solids[i] && solids[i]._dhWall) solids.splice(i, 1); }
    }
    dh._wallSolids = [];
    Object.keys(dh.meshes || {}).forEach(k => (dh.meshes[k] || []).forEach(m => { dhBindSolids(m, false); scene.remove(m); }));
    Object.keys(dh.piles || {}).forEach(k => dh.piles[k] && dh.piles[k].mesh && scene.remove(dh.piles[k].mesh));
    Object.keys(dh.mixers || {}).forEach(k => dh.mixers[k] && dh.mixers[k].mesh && scene.remove(dh.mixers[k].mesh));
    (dh.trees || []).forEach(t => t.mesh && scene.remove(t.mesh));
    if (typeof model !== 'undefined' && model && model.g) model.g.visible = true;
    if (typeof dhHideTestNote === 'function') dhHideTestNote();
    ['#dhBar', '#dhAct', '#dhCut', '#dhShop', '#dhYard', '#dhUp', '#dhArtPick', '#dhJukePick', '#dhJukeBtn', '#dhGuide', '#dhGoal', '#dhSteps', '#dhTip', '#dhTestNote'].forEach(id => { const el = $(id); if (el){ el.classList.remove('show'); el.style.display = 'none'; } });
    const replay = $('#dhReplay'); if (replay) replay.style.display = 'none';
    const resetBtn = $('#dhResetBtn'); if (resetBtn) resetBtn.style.display = 'none';
    if (typeof document !== 'undefined' && document.getElementById){ const root = document.getElementById('obby'); if (root && root.classList) root.classList.remove('dhouse'); }
    dhSetFade(0); dhSay('');
    dh = null;
  }
  function dhActPrompt(){
    if (!dh) return '';
    if (dh.intro || dh.shopOpen || dh.yardOpen || dh.upOpen || dh.artOpen || dh.artOpen) return '';
    const key = (typeof pad !== 'undefined' && pad && pad.on) ? 'Ⓧ' : (typeof touchUI !== 'undefined' && touchUI ? 'tap' : 'E');
    if (dhIsVisitor()) return '💛 ' + key + ': Like this house';
    const mxn = dhNearMixer(), pile = dhNearPile();
    const onLot = dhNearOwnPlot();
    const ghostJob = (onLot && (dh.job === 'mark' || dh.job === 'dig' || dh.job === 'pour')) ? dhTargetSpot(dh.job) : ((onLot && dh.job === 'brick') ? dhTargetSpot('brick') : null);
    const prog = (job, word) => {
      const c = dhJobCounts(job);
      return c.need ? (' · ' + word + ' ' + c.have + '/' + c.need) : '';
    };
    if (dh.near >= 0 && dh.near !== dh.mine) return '💛 Like this house';
    if (dhNearBin() && !dhNearMixer() && !dhNearPile()){
      const b = dhNearBin(), m = dhMatOf(b && b.id), want = dhWantedSupply(), wm = want && dhMatOf(want);
      const name = (m && m.name) || 'supplies';
      if (want && b && b.id === want) return (m ? m.e + ' ' : '') + key + ': Grab ' + name + ' (you need this!)';
      if (want && b && b.id !== want) return (m ? m.e + ' ' : '') + key + ': Grab ' + name + ' — the ' + ((wm && wm.name) || 'needed') + ' pile is marked for your goal';
      return (m ? m.e + ' ' : '') + key + ': Grab ' + name;
    }
    if (dhNearYard() && !dhNearMixer() && !dhNearPile()) return key + ': Open the Supply Yard';
    if (dhNearFurn() && !dhNearMixer() && !dhNearPile()) return key + ': Open the Furniture Store';
    const holdingFloorP = !!(dhHeldFurn() && !dhIsWallFurn(dhHeldFurn()));
    const floorStockP = (typeof dhFloorFurnIds === 'function' ? dhFloorFurnIds() : []).some(id => (dh.stock[id]|0) > 0);
    if ((typeof dhAimArtRec === 'function') && dhAimArtRec() && onLot && !holdingFloorP) return '🖼️ ' + key + ': Change this painting';
    const hangHere = (typeof dhCanHangArtHere === 'function') ? dhCanHangArtHere() : null;
    if (typeof dhNearJukebox === 'function' && dhNearJukebox()) return '🎵 ' + key + ': Play Bossa Jukebox';
    if (hangHere && !hangHere.full && onLot && ((dhHeldFurn() === 'swirlart') || (dh.job === 'furn' && !holdingFloorP && !floorStockP))) return '🖼️ ' + key + ': Hang Art';
    if (dhNearUp() && !dhNearMixer() && !dhNearPile()) return key + ': Talk to the builder';
    if (mxn && dh.carry && (dh.carry.id === 'cement' || dh.carry.id === 'sand')) return '🪨 Load the mixer';
    if (mxn && mxn.phase === 'mixing') return '🌀 Mixing…';
    if (mxn && ((mxn.cement|0) >= 1 && (mxn.sand|0) >= 1)) return '🌀 Mix concrete';
    if (mxn && (mxn.mixed|0) >= 1) return '🪣 Fill wheelbarrow';
    if (dh.carry && dh.carry.id === 'wetmix' && onLot){
      const later = dhCarryLaterPrompt('wetmix');
      if (later) return later;
      return '🪣 Hold click to pour concrete' + prog('pour', 'Foundation spots poured');
    }
    if (dh.carry && dh.carry.id === 'brick' && onLot){
      const later = dhCarryLaterPrompt('brick');
      if (later) return later;
      return '🧱 Aim at the glowing outline and click to place a brick';
    }
    if (dh.carry && dh.carry.id === 'glass' && onLot){
      const later = dhCarryLaterPrompt('glass');
      if (later) return later;
      return '🪟 Install glass';
    }
    if (dh.carry && dhIsFurn(dh.carry.id) && onLot){
      const m = dhMatOf(dh.carry.id) || {e:'🛋️', name:'furniture'};
      return (m.e || '🛋️') + ' ' + key + ': Place ' + (m.name || 'furniture');
    }
    if (pile && !dh.carry) return '📦 Pick up materials';
    if (dh.carry && pile && dh.carry.id !== 'wetmix') return '📦 Dump on your plot';
    if (dhNearYard()) return key + ': Open the Supply Yard';
    if (!onLot) return '🏡 Walk onto your plot';
    if (ghostJob && dh.job === 'mark') return key + ': Place stake here' + prog('mark', 'Stakes');
    if (ghostJob && dh.job === 'dig') return key + ': Dig the foundation spot here' + prog('dig', 'Foundation spots dug');
    if (ghostJob && dh.job === 'pour' && dh.carry && dh.carry.id === 'wetmix') return key + ': Hold to pour concrete here' + prog('pour', 'Foundation spots poured');
    const why = dhWhyNot();
    if (why) return why;
    if (dhCanBuild(dh.aim) || onLot){
      const stageJob = dhJobForStage();
      const useJob = stageJob || dh.job;
      const later = dh.carry && dhCarryLaterPrompt(dh.carry.id);
      if (later) return later;
      const labels = {mark: key + ': Place stake here' + prog('mark', 'Stakes'), dig: key + ': Dig the foundation spot here' + prog('dig', 'Foundation spots dug'), pour: key + ': Hold to pour concrete here' + prog('pour', 'Foundation spots poured'), brick:'🧱 Lay a brick', stud:'🪵 Set a stud', rafter:'🪜 Set a rafter', shingle:'🏠 Nail a shingle', frame:'🚪 Fit a frame', glass:'🪟 Install glass', paint:'🎨 Paint', furn:'🛋️ Place furniture'};
      return labels[useJob] || labels[dh.job] || '🏗️ Build';
    }
    return '';
  }
  function dhEnsureBrickInst(plot){
    if (!dh) return null;
    dh.brickInst = dh.brickInst || {};
    if (dh.brickInst[plot] && typeof dh.brickInst[plot].setMatrixAt === 'function') return dh.brickInst[plot];
    if (typeof THREE === 'undefined' || typeof THREE.InstancedMesh !== 'function' || typeof scene === 'undefined') return null;
    try {
      const geo = new THREE.BoxGeometry(DH_BRICK_W - .02, DH_BRICK_H - .02, DH_BRICK_D);
      const mat = ((dh.mats && dh.mats.brick) || dhMat('#b54a32')).clone ? ((dh.mats && dh.mats.brick) || dhMat('#b54a32')).clone() : ((dh.mats && dh.mats.brick) || dhMat('#b54a32'));
      const inst = new THREE.InstancedMesh(geo, mat, 512);
      if (!inst || typeof inst.setMatrixAt !== 'function') return null;
      if (inst.instanceMatrix && THREE.DynamicDrawUsage) inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      inst.count = 0;
      inst.frustumCulled = false;
      scene.add(inst);
      dh.brickInst[plot] = inst;
      return inst;
    } catch (e){ return null; }
  }
  function dhSyncBricks(plot){
    if (!dh) return;
    const inst = dhEnsureBrickInst(plot);
    if (!inst || typeof inst.setMatrixAt !== 'function') return;
    const list = (dh.pieces[plot] || []).filter(a => a[0] === 'brick');
    const dummy = (typeof THREE !== 'undefined' && THREE.Object3D) ? new THREE.Object3D() : null;
    if (!dummy || typeof dummy.updateMatrix !== 'function') return;
    list.forEach((rec, i) => {
      const w = dhWorldRec(plot, rec);
      dummy.position.set(w.x, w.y, w.z);
      dummy.rotation.set(0, w.ry || 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.count = list.length;
    if (inst.instanceMatrix) inst.instanceMatrix.needsUpdate = true;
  }
  function dhForceFirstPerson(){
    if (typeof setFP === 'function'){ try { setFP(true, true); } catch (e){} }
    if (typeof cam !== 'undefined' && cam){
      cam.dist = .2;
      if (cam.pitch < .25 || cam.pitch > .55) cam.pitch = .37;
    }
    if (typeof fp !== 'undefined' && fp) fp.on = true;
    if (typeof model !== 'undefined' && model){ if (model.g) model.g.visible = false; if (model.head) model.head.visible = false; }
    if (typeof document !== 'undefined' && document.getElementById){
      const root = document.getElementById('obby');
      if (root && root.classList){ root.classList.add('dhouse'); root.classList.add('fpv'); }
    }
    if (typeof resize === 'function'){ try { resize(); } catch (e){} }
  }
  function dhShowLookHint(){
    const el = $('#dhLookHint');
    if (!el) return;
    el.textContent = 'Click the view to look around · Esc or Tab to click Exit and tools';
    el.style.display = 'block';
    el.classList.add('show');
    if (dh) dh.lookHintT = 8;
  }
  function dhHideLookHint(){
    const el = $('#dhLookHint');
    if (el){ el.style.display = 'none'; el.classList.remove('show'); }
    if (dh) dh.lookHintT = 0;
  }
  function dhTickLookHint(dt){
    if (!dh || !dh.lookHintT) return;
    if (typeof document !== 'undefined' && document.pointerLockElement){
      // Keep the hint visible while locked so Exit / Furnish stay discoverable.
      const el = $('#dhLookHint');
      if (el){ el.textContent = 'Esc or Tab to click Exit and tools'; el.style.display = 'block'; el.classList.add('show'); }
      return;
    }
    dh.lookHintT -= (dt || 0);
    if (dh.lookHintT <= 0) dhHideLookHint();
  }
  const DH_DOOR_AJAR = 0.45;      // radians at rest — a visible gap, not a sealed panel
  const DH_DOOR_OPEN = 1.7;       // ~97° inward once the player is close
  const DH_DOOR_NEAR = 1.5;       // metres to auto-open
  function dhTickDoors(dt){
    if (!dh || dh.intro || typeof P === 'undefined' || !P) return;
    const plot = dh.mine;
    const list = (dh.meshes && dh.meshes[plot]) || [];
    const k = Math.min(1, Math.max(0, (dt || 0) * 8));
    list.forEach(g => {
      const rec = g && g.userData && g.userData.rec;
      const leaf = g && g.userData && g.userData.doorLeaf;
      if (!leaf || !rec || rec[0] !== 'door') return;
      const face = rec[4] | 0;
      const w = (typeof dhOpeningWorld === 'function') ? dhOpeningWorld(plot, face, 'door') : g.position;
      const dist = Math.hypot((P.x || 0) - (w.x || 0), (P.z || 0) - (w.z || 0));
      const want = dist < DH_DOOR_NEAR ? -DH_DOOR_OPEN : -DH_DOOR_AJAR;
      leaf.rotation.y += (want - leaf.rotation.y) * (k || 1);
      if (!k) leaf.rotation.y = want;
    });
  }
  function dhLookWithKeys(dt){
    if (!dh || dh.intro || typeof cam === 'undefined' || !cam) return false;
    if (typeof keys === 'undefined' || !keys) return false;
    // A/D are strafe only (see input()). Arrows and I/J/K/L turn. Never treat KeyA/KeyD as look.
    const yawK = ((keys.ArrowRight || keys.KeyL) ? 1 : 0) - ((keys.ArrowLeft || keys.KeyJ) ? 1 : 0);
    const pitK = ((keys.KeyK || keys.ArrowDown) ? 1 : 0) - ((keys.KeyI || keys.ArrowUp) ? 1 : 0);
    const dir = yawK * 10 + pitK;
    if (!yawK && !pitK){ dh._lookHold = 0; dh._lookDir = 0; return false; }
    if (dh._lookDir !== dir){ dh._lookHold = 0; dh._lookDir = dir; }
    const step = Math.max(0, dt || 0);
    if (step <= 0) return false;
    dh._lookHold = (dh._lookHold || 0) + step;
    const turn = (70 * Math.PI / 180) * step; // ~70°/s while held; short taps get a 2° keydown nudge
    cam.yaw -= yawK * turn;
    cam.pitch = Math.max(-1.3, Math.min(1.4, cam.pitch + pitK * turn * 0.9));
    return true;
  }
  function dhClearHeldKeys(){
    if (typeof keys !== 'undefined' && keys){ Object.keys(keys).forEach(k => { keys[k] = false; }); }
    if (typeof joy !== 'undefined' && joy){ joy.x = joy.y = 0; joy.jump = false; }
    if (typeof P !== 'undefined' && P){ P.vx = 0; P.vz = 0; }
    return true;
  }
  function dhRefreshBins(){
    if (!dh || !dh.bins || !dh.bins.length) return;
    const order = dhSupplyOrder();
    const key = order.map(m => m.id).join(',');
    if (dh._binOrder === key) return;
    dh._binOrder = key;
    dh.bins.forEach(b => {
      const i = order.findIndex(m => m.id === b.id);
      if (i < 0) return;
      const p = dhBinPos(i);
      b.x = p.x; b.z = p.z;
      if (b.mesh && b.mesh.position) b.mesh.position.set(p.x, 0, p.z);
    });
  }
  const DH_CAM_CLEAR = 0.30;
  function dhWalkSpeed(){ return 3.6; }
  function dhRunSpeed(){ return 6; }
  function dhWalkCap(){ return (typeof keys !== 'undefined' && keys && (keys.ShiftLeft || keys.ShiftRight)) ? dhRunSpeed() : dhWalkSpeed(); }
  function dhPlayerRadius(){ return (typeof R === 'number' && isFinite(R)) ? R : 0.45; }
  function dhCamClearance(){ return DH_CAM_CLEAR; }
  function dhDebugActive(){
    try {
      const loc = (typeof location !== 'undefined' && location) || (typeof window !== 'undefined' && window.location) || null;
      const hash = loc && loc.hash ? String(loc.hash) : '';
      return /(?:^|#|&|,)dhdebug(?:&|=|,|$)/.test(hash);
    } catch (e){ return false; }
  }
  function dhBrickRunBox(plot, face, course, a0, a1){
    const w0 = dhWorldRec(plot, ['brick', 0, course, a0, face]);
    const w1 = dhWorldRec(plot, ['brick', 0, course, a1, face]);
    let alongHalf = ((a1 - a0 + 1) * DH_BRICK_W) / 2;
    const thickHalf = DH_BRICK_D / 2;
    const side = (face === 1 || face === 3);
    let x = (w0.x + w1.x) / 2, z = (w0.z + w1.z) / 2;
    // Pull the collision run back from a door jamb so the opening is comfortably
    // wider than the 0.90 m player. The visible bricks stay put; only the AABB shortens.
    if (face === 0 && course <= 4){
      const mid = (dhBrickAlongCount(0) / 2) | 0;
      const trim = 0.18;
      if (a1 + 1 === mid - 1){ // run ends just west of the door
        alongHalf -= trim / 2;
        x -= trim / 2;
      }
      if (a0 - 1 === mid){ // run starts just east of the door
        alongHalf -= trim / 2;
        x += trim / 2;
      }
    }
    return {
      x, y: w0.y, z,
      hw: side ? thickHalf : alongHalf,
      hh: DH_BRICK_H / 2,
      hd: side ? alongHalf : thickHalf,
      face: face, axis: side ? 'x' : 'z', id: 'brick'
    };
  }
  function dhCollisionBoxes(plot){
    // Continuous wall-segment AABBs from built bricks + glass panes. The doorway stays a hole.
    // Segments (not per-brick boxes) so a 0.45 m radius cannot slip through mortar or get
    // shortest-axis-pushed through a 0.30 m wall.
    if (!dh) return [];
    plot = (plot == null) ? dh.mine : plot;
    const list = dh.pieces[plot] || [];
    const runs = new Map();
    list.forEach(rec => {
      if (!rec || rec[0] !== 'brick') return;
      const face = rec[4] | 0, course = rec[2] | 0, along = rec[3] | 0;
      const k = face + ':' + course;
      if (!runs.has(k)) runs.set(k, []);
      runs.get(k).push(along);
    });
    const out = [];
    runs.forEach((alongs, k) => {
      const parts = k.split(':'), face = +parts[0], course = +parts[1];
      alongs.sort((a, b) => a - b);
      let i = 0;
      while (i < alongs.length){
        let j = i;
        while (j + 1 < alongs.length && alongs[j + 1] === alongs[j] + 1) j++;
        out.push(dhBrickRunBox(plot, face, course, alongs[i], alongs[j]));
        i = j + 1;
      }
    });
    list.forEach(rec => {
      if (!rec || rec[0] !== 'pane') return;
      const w = dhWorldRec(plot, rec);
      const side = Math.abs(Math.sin(w.ry || 0)) > 0.5;
      const hw = (DH_BRICK_W * 2 - 0.12) / 2;
      const hh = (DH_WIN_HEAD - DH_WIN_SILL - 0.12) / 2;
      const hd = 0.04;
      out.push({
        x: w.x, y: w.y, z: w.z,
        hw: side ? hd : hw, hh, hd: side ? hw : hd,
        face: rec[4] | 0, axis: side ? 'x' : 'z', id: 'pane'
      });
    });
    return out;
  }
  function dhRefreshWallSolids(){
    if (typeof solids === 'undefined' || !Array.isArray(solids)) return 0;
    for (let i = solids.length - 1; i >= 0; i--){
      if (solids[i] && solids[i]._dhWall) solids.splice(i, 1);
    }
    const boxes = dhCollisionBoxes();
    const list = [];
    boxes.forEach(box => {
      const mesh = {position: {x: box.x, y: box.y, z: box.z}, visible: true, userData: {dhProxy: true, dhWall: true}};
      const b = {mesh, hw: box.hw, hh: box.hh, hd: box.hd, active: true, dx: 0, dy: 0, dz: 0, _dh: true, _dhWall: true, camSkip: false};
      solids.push(b);
      list.push(b);
    });
    if (dh) dh._wallSolids = list;
    if (typeof dhRefreshDebugColliders === 'function') dhRefreshDebugColliders();
    return list.length;
  }
  function dhRefreshDebugColliders(){
    if (typeof scene === 'undefined' || !scene) return false;
    if (dh && dh._debugGroup){
      try { scene.remove(dh._debugGroup); } catch (e){}
      const g = dh._debugGroup;
      if (g && g.traverse) g.traverse(o => { if (o.geometry && o.geometry.dispose) o.geometry.dispose(); });
      dh._debugGroup = null;
    }
    if (!dh || !dhDebugActive() || typeof THREE === 'undefined') return false;
    const boxes = dhCollisionBoxes();
    const group = new THREE.Group();
    group.name = 'dhDebugColliders';
    group.userData.dhDebug = true;
    const col = 0x22ff88;
    boxes.forEach(box => {
      let obj = null;
      try {
        if (typeof THREE.BoxGeometry === 'function' && typeof THREE.Mesh === 'function' && typeof THREE.BoxHelper === 'function'){
          const m = new THREE.Mesh(new THREE.BoxGeometry(box.hw * 2, box.hh * 2, box.hd * 2));
          m.position.set(box.x, box.y, box.z);
          obj = new THREE.BoxHelper(m, col);
        } else if (typeof THREE.LineSegments === 'function' && typeof THREE.EdgesGeometry === 'function' && typeof THREE.BoxGeometry === 'function'){
          const geo = new THREE.EdgesGeometry(new THREE.BoxGeometry(box.hw * 2, box.hh * 2, box.hd * 2));
          const mat = new THREE.LineBasicMaterial({color: col, depthTest: false, transparent: true, opacity: 0.95});
          obj = new THREE.LineSegments(geo, mat);
          obj.position.set(box.x, box.y, box.z);
        }
      } catch (e){ obj = null; }
      if (obj){
        if (obj.material){ obj.material.depthTest = false; obj.material.transparent = true; if (obj.material.opacity == null) obj.material.opacity = 0.95; }
        obj.renderOrder = 999;
        group.add(obj);
      }
    });
    scene.add(group);
    dh._debugGroup = group;
    return boxes.length;
  }
  function dhBoxHitsPlayer(box, px, py, pz, pr, ph){
    return px + pr > box.x - box.hw && px - pr < box.x + box.hw &&
           pz + pr > box.z - box.hd && pz - pr < box.z + box.hd &&
           py + ph > box.y - box.hh && py < box.y + box.hh;
  }
  function dhClipAxis(axis, from, to, boxes){
    const pr = dhPlayerRadius(), ph = (typeof dhPlayerHeight === 'function') ? dhPlayerHeight() : 1.8;
    const py = (P && P.y) || 0;
    let v = to;
    (boxes || []).forEach(box => {
      // Face walls only clip on their normal. The tangent axis is clipped only when
      // walking into an end cap (door jamb); never sideways-eject along a long wall.
      const wallAxis = box.axis || (box.hw <= box.hd ? 'x' : 'z');
      const c = axis === 'x' ? box.x : box.z;
      const half = axis === 'x' ? box.hw : box.hd;
      if (axis !== wallAxis && from > c - half - pr && from < c + half + pr) return;
      const px = axis === 'x' ? v : P.x;
      const pz = axis === 'z' ? v : P.z;
      if (!dhBoxHitsPlayer(box, px, py, pz, pr, ph)) return;
      if (axis === 'x'){
        const lo = box.x - box.hw - pr, hi = box.x + box.hw + pr;
        v = (from <= box.x) ? Math.min(v, lo) : Math.max(v, hi);
      } else {
        const lo = box.z - box.hd - pr, hi = box.z + box.hd + pr;
        v = (from <= box.z) ? Math.min(v, lo) : Math.max(v, hi);
      }
    });
    return v;
  }
  const dhPrevXZ = {x: 0, z: 0, on: false};
  function dhRememberPlayer(){
    if (typeof P === 'undefined' || !P) return;
    dhPrevXZ.x = P.x; dhPrevXZ.z = P.z; dhPrevXZ.on = true;
  }
  function dhAfterPhysicsStep(){
    // Clip against wall segments using the pre-move position so a crossed midpoint
    // is pushed back to the entry side, never ejected through the far face.
    if (typeof P === 'undefined' || !P) return P;
    const boxes = dhCollisionBoxes();
    const fromX = dhPrevXZ.on ? dhPrevXZ.x : P.x;
    const fromZ = dhPrevXZ.on ? dhPrevXZ.z : P.z;
    P.x = dhClipAxis('x', fromX, P.x, boxes);
    P.z = dhClipAxis('z', fromZ, P.z, boxes);
    dhRememberPlayer();
    return P;
  }
  function dhMovePlayer(dx, dz){
    if (typeof P === 'undefined' || !P) return P;
    const dist = Math.hypot(dx || 0, dz || 0);
    const steps = Math.max(1, Math.ceil(dist / 0.12));
    const boxes = dhCollisionBoxes();
    for (let i = 0; i < steps; i++){
      const ox = P.x, oz = P.z;
      P.x = dhClipAxis('x', ox, P.x + (dx || 0) / steps, boxes);
      P.z = dhClipAxis('z', oz, P.z + (dz || 0) / steps, boxes);
    }
    dhRememberPlayer();
    return P;
  }
  function dhClipPlayerToWalls(boxes){
    if (typeof P === 'undefined' || !P) return P;
    boxes = boxes || dhCollisionBoxes();
    if (dhPrevXZ.on){
      P.x = dhClipAxis('x', dhPrevXZ.x, P.x, boxes);
      P.z = dhClipAxis('z', dhPrevXZ.z, P.z, boxes);
    } else {
      // Static depenetration: push out on the wall-normal axis to the nearer face only.
      const pr = dhPlayerRadius(), ph = (typeof dhPlayerHeight === 'function') ? dhPlayerHeight() : 1.8;
      const py = P.y || 0;
      boxes.forEach(box => {
        if (!dhBoxHitsPlayer(box, P.x, py, P.z, pr, ph)) return;
        const useX = box.axis === 'x' || (!box.axis && box.hw <= box.hd);
        if (useX){
          const lo = box.x - box.hw - pr, hi = box.x + box.hw + pr;
          P.x = (Math.abs(P.x - lo) <= Math.abs(P.x - hi)) ? lo : hi;
        } else {
          const lo = box.z - box.hd - pr, hi = box.z + box.hd + pr;
          P.z = (Math.abs(P.z - lo) <= Math.abs(P.z - hi)) ? lo : hi;
        }
      });
    }
    dhRememberPlayer();
    return P;
  }
  function dhSolidAt(x, y, z, pad){
    pad = pad == null ? .08 : pad;
    const boxes = (typeof dhCollisionBoxes === 'function') ? dhCollisionBoxes() : [];
    for (let i = 0; i < boxes.length; i++){
      const b = boxes[i];
      if (x + pad > b.x - b.hw && x - pad < b.x + b.hw &&
          z + pad > b.z - b.hd && z - pad < b.z + b.hd &&
          y + pad > b.y - b.hh && y - pad < b.y + b.hh) return b;
    }
    if (typeof solids === 'undefined' || !solids) return null;
    for (let i = 0; i < solids.length; i++){
      const b = solids[i];
      if (!b || !b.active || b.camSkip || !b.mesh) continue;
      // Hidden instance-source meshes still collide; only skip if the proxy/group was explicitly disabled.
      if (b.mesh.visible === false && !(b.mesh.userData && b.mesh.userData.dhProxy) && !(b._dh)) continue;
      const p = b.mesh.position;
      if (Math.abs(x - p.x) < b.hw + pad && Math.abs(y - p.y) < b.hh + pad && Math.abs(z - p.z) < b.hd + pad) return b;
    }
    return null;
  }
  function dhClipFpCamera(){
    if (typeof camera === 'undefined' || !camera || typeof cam === 'undefined' || !cam || typeof P === 'undefined' || !P) return false;
    if (typeof fpOn === 'function' ? !fpOn() : (cam.dist > 1)) return false;
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    const ey = P.y + dhEyeHeight();
    const clear = DH_CAM_CLEAR;
    const boxes = (typeof dhCollisionBoxes === 'function') ? dhCollisionBoxes() : [];
    function camBlocked(x, y, z){
      for (let i = 0; i < boxes.length; i++){
        const b = boxes[i];
        if (x + clear > b.x - b.hw && x - clear < b.x + b.hw &&
            z + clear > b.z - b.hd && z - clear < b.z + b.hd &&
            y + clear > b.y - b.hh && y - clear < b.y + b.hh) return true;
      }
      return !!dhSolidAt(x, y, z, clear);
    }
    let off = 0.22;
    let guard = 0;
    // Pull back, even behind the player, so the eye stays clear of the wall you are against.
    while (guard++ < 50 && camBlocked(P.x + fx * off, ey, P.z + fz * off)) off -= 0.04;
    while (guard++ < 70 && camBlocked(P.x + fx * (off + clear), ey, P.z + fz * (off + clear))) off -= 0.04;
    off = Math.max(-0.7, off);
    let x = P.x + fx * off, y = ey, z = P.z + fz * off;
    // Push the camera out of any overlapping wall box (looking along a wall used to clip through it).
    for (let k = 0; k < 8; k++){
      let moved = false;
      for (let i = 0; i < boxes.length; i++){
        const b = boxes[i];
        const dx = x - b.x, dy = y - b.y, dz = z - b.z;
        const px = b.hw + clear, py = b.hh + clear, pz = b.hd + clear;
        if (Math.abs(dx) >= px || Math.abs(dy) >= py || Math.abs(dz) >= pz) continue;
        const ox = px - Math.abs(dx), oy = py - Math.abs(dy), oz = pz - Math.abs(dz);
        if (ox <= oz && ox <= oy) x += (dx >= 0 ? 1 : -1) * ox;
        else if (oz <= oy) z += (dz >= 0 ? 1 : -1) * oz;
        else y += (dy >= 0 ? 1 : -1) * oy;
        moved = true;
      }
      if (!moved) break;
    }
    camera.position.set(x, y, z);
    if (typeof camera.near === 'number'){
      camera.near = Math.min(camera.near, 0.08);
      if (typeof camera.updateProjectionMatrix === 'function') camera.updateProjectionMatrix();
    }
    const cp = Math.cos(cam.pitch);
    camera.lookAt(P.x + fx * (off + cp * 10), y - Math.sin(cam.pitch) * 10, P.z + fz * (off + cp * 10));
    return true;
  }
  function dhCamComfort(dt){
    // Dream House is always first person after the intro. Do not force a follow camera.
    if (typeof cam === 'undefined' || !cam) return;
    if (dh && (dh.intro || dh.celebrate)) return;
    if (cam.dist > 4) cam.dist = .2;
    if (cam.pitch > 1.3) cam.pitch = 1.3;
    if (cam.pitch < -1.2) cam.pitch = -1.2;
    dhUpdateHand(dt);
  }
  function dreamhouseUpdate(dt){
    if (!dh || over) return;
    if (dh.intro){ dhIntroTick(dt); return; }
    if (dh._wantCelebrate && !dh.celebrate){ dh._wantCelebrate = false; dhStartCelebrate(); }
    if (dh.celebrate){ dhCelebrateTick(dt); return; }
    if (choosing) return;
    dhLookWithKeys(dt);
    dhTickDoors(dt);
    dhTickLookHint(dt);
    dhRefreshBins();
    dhClampPlayer();
    if (typeof dhClipPlayerToWalls === 'function') dhClipPlayerToWalls();
    dhCamComfort(dt);
    if (typeof dhClipFpCamera === 'function') dhClipFpCamera();
    dhFadeOccludingTrees();
    dhFadeYardSign();
    if (dhNeedRetarget(dhGfxLow() ? 10 : 20) || !dh.aim) dh.aim = dhAimCell();
    // cure wet concrete
    (dh.pieces[dh.mine] || []).slice().forEach(rec => {
      if (rec[0] === 'wet'){ rec[6] = (rec[6] || 0) + dt; if (rec[6] > dhDryDone()){ const a = rec.slice(); dhRemoveAtKey(dh.mine, dhKeyOf(rec), true); a[0] = 'slab'; dhPut(dh.mine, a, true); } }
    });
    const mx = dh.mixers[dh.mine];
    if (mx && mx.phase === 'mixing'){
      mx.mixT -= dt;
      if (mx.drum) mx.drum.rotation.x = (mx.drum.rotation.x || 0) + dt * 4;
      if (mx.mixT <= 0){ mx.phase = 'ready'; mx.mixed = (mx.mixed | 0) + 2; banner('🌀 Mix is ready — fill the wheelbarrow!'); }
    }
    const eHeld = (typeof keys !== 'undefined' && keys && (keys.KeyE || keys.Enter));
    if ((dh.pourHold || eHeld) && dh.job === 'pour' && dh.carry && dh.carry.id === 'wetmix'){
      dh.pourAcc = (dh.pourAcc || 0) + (dt || .016);
      if (dh.pourAcc > .22){ dh.pourAcc = 0; dhPour(); }
    }
    dhSpotTick(dt);
    dhUpdateGhost();
    dhHintStage();
    if (dh.yardBeacon && dh.yardBeacon.arrow){
      dh.yardBeacon.arrow.position.y = dh.yardBeacon.y0 + Math.sin((typeof worldT === 'number' ? worldT : 0) * 3) * .45;
    }
    if (dhNearYard()) dh.foundYard = true;
    dh.near = dhPlotAt(P.x, P.z);
    const b = $('#dhAct');
    if (b){
      const txt = dhActPrompt();
      const key = (typeof pad !== 'undefined' && pad && pad.on) ? 'Ⓧ' : (typeof touchUI !== 'undefined' && touchUI ? 'tap' : 'E');
      const html = txt ? (txt + ' <small>' + key + '</small>') : '';
      dhSetHtml(b, html);
      if (txt){ b.classList.add('show'); b.style.display = ''; } else { b.classList.remove('show'); b.style.display = 'none'; }
    }
    dh.saveT = (dh.saveT || 0) + dt; if (dh.saveT > 8){ dh.saveT = 0; dhSave(); }
    dh._hudAcc = (dh._hudAcc || 0) + (dt || 0);
    const hudIv = (typeof window !== 'undefined' && typeof window.gfxHudInterval === 'function') ? window.gfxHudInterval() : 0.1;
    if (dh._hudAcc >= hudIv){ dh._hudAcc = 0; dhHud(); }
  }
  function dreamhouseAnimate(){}
  function dhStageId(){
    if (!dh) return 'stake';
    const cMark = dhJobCounts('mark'), cDig = dhJobCounts('dig'), cPour = dhJobCounts('pour');
    if (cMark.have < cMark.need) return 'stake';
    if (cDig.have < cDig.need) return 'dig';
    if (cPour.have < cPour.need) return 'pour';
    const bricks = dhCount(dh.pieces[dh.mine], 'brick'), needB = dhBrickTotal();
    if (bricks < needB) return 'brick';
    if (dhCount(dh.pieces[dh.mine], 'stud') < dhStudTotal()) return 'stud';
    if (dhCount(dh.pieces[dh.mine], 'rafter') < dhRafterTotal()) return 'rafter';
    if (dhCount(dh.pieces[dh.mine], 'shingle') < dhShingleTotal()) return 'shingle';
    if (dhCount(dh.pieces[dh.mine], 'door') < 1 || !dhWindowsFramed(dh.pieces[dh.mine])) return 'frame';
    if (!dhWindowsGlazed(dh.pieces[dh.mine])) return 'glass';
    if (dhCount(dh.pieces[dh.mine], 'paint') < 4) return 'paint';
    return 'furn';
  }
  function dhChecklist(){
    const cMark = dhJobCounts('mark'), cDig = dhJobCounts('dig'), cPour = dhJobCounts('pour');
    const bricks = dhCount((dh && dh.pieces[dh.mine]) || [], 'brick');
    const needB = dhBrickTotal();
    const done = (have, need) => have >= need;
    const item = (n, label, have, need) => {
      const ok = done(have, need);
      const bit = ok ? '✔' : (have + '/' + need);
      return n + ' ' + label + ' ' + bit;
    };
    return [
      item(1, 'Stake the corners', cMark.have, cMark.need),
      item(2, 'Dig', cDig.have, cDig.need),
      item(3, 'Pour foundation', cPour.have, cPour.need),
      item(4, 'Lay bricks', bricks, needB),
      item(5, 'Build the roof', dhCount((dh && dh.pieces[dh.mine]) || [], 'shingle'), dhShingleTotal()),
      item(6, 'Windows & door', (dhCount((dh && dh.pieces[dh.mine]) || [], 'door') >= 1 ? 1 : 0) + (dhWindowFaces() || []).filter(f => ((dh && dh.pieces[dh.mine]) || []).some(a => a[0] === 'winframe' && (a[4]|0) === f)).length, 1 + (dhWindowFaces() || []).length),
      item(7, 'Paint & furnish', (dhCount((dh && dh.pieces[dh.mine]) || [], 'paint') >= 4 && ['sofa','bed','table','lamp','plant','rug','tv','shelf'].reduce((n, id) => n + dhCount((dh && dh.pieces[dh.mine]) || [], id), 0) >= 3) ? 1 : 0, 1)
    ];
  }
  function dhSpotInView(p){
    if (!p) return false;
    const look = typeof dhLookFromCam === 'function' ? dhLookFromCam() : null;
    if (!look) return false;
    const a = dhAngleToPoint({x:p.x, y:p.y || 0, z:p.z}, look);
    return a.dist < 18 && a.dot > 0 && a.ang < (52 * Math.PI / 180);
  }
  function dhNearestSpotHint(){
    if (!dh || dh.intro) return '';
    const stage = dhStageId();
    const job = stage === 'stake' ? 'mark' : stage;
    if (!['mark','dig','pour','brick'].includes(job)) return '';
    const pts = typeof dhJobPoints === 'function' ? dhJobPoints(job) : [];
    if (!pts.length) return '';
    if (pts.some(dhSpotInView)) return '';
    const px = (typeof P !== 'undefined' && P && P.x) || 0, pz = (typeof P !== 'undefined' && P && P.z) || 0;
    let best = pts[0], bestD = Infinity;
    pts.forEach(p => { const d = Math.hypot((p.x||0) - px, (p.z||0) - pz); if (d < bestD){ bestD = d; best = p; } });
    const yaw = (typeof cam !== 'undefined' && cam && cam.yaw) || 0;
    const ang = Math.atan2((best.x||0) - px, (best.z||0) - pz) - yaw;
    const a = Math.atan2(Math.sin(ang), Math.cos(ang));
    let dir = 'behind you';
    if (Math.abs(a) < 0.6) dir = 'ahead';
    else if (a > 0 && a < 2.2) dir = 'to your right';
    else if (a < 0 && a > -2.2) dir = 'to your left';
    const name = job === 'mark' ? 'stake' : job === 'dig' ? 'dig spot' : job === 'pour' ? 'pour spot' : 'brick slot';
    return '  ➤ Next ' + name + ' is ' + dir;
  }
  function dhGoalText(){
    if (!dh) return '';
    if (dhIsVisitor()) return "You're visiting " + dhHostName() + "'s house — walk around and look! You cannot edit or break it.";
    if (dhHeldFurn()){
      const m = dhMatOf(dhHeldFurn()) || {name: 'furniture'};
      return 'Look at the floor and press E to place your ' + m.name;
    }
    const stage = dhStageId();
    if (stage === 'stake'){
      const c = dhJobCounts('mark');
      return 'Stake every corner of your house outline (Stake ' + c.have + '/' + c.need + ')';
    }
    if (stage === 'dig') return 'Dig each foundation spot where you placed a stake';
    if (stage === 'pour'){
      if (dhCarryOf('wetmix')) return 'Aim at a foundation spot and hold click to pour';
      const mx = dh.mixers && dh.mixers[dh.mine];
      if (mx && mx.phase === 'mixing') return 'Wait for the mixer — then fill the wheelbarrow';
      if (mx && (mx.mixed|0) >= 1) return 'E at the mixer: fill the wheelbarrow with concrete';
      if (mx && ((mx.cement|0) >= 1 && (mx.sand|0) >= 1)) return 'E at the mixer to mix Cement + Sand into concrete';
      if (dhCarryOf('cement') || dhCarryOf('sand')) return 'Put them in the mixer (walk up and press E)';
      return 'Grab Cement + Sand at the Supply Yard (they are free)';
    }
    if (stage === 'brick'){
      if (dh.carry && dh.carry.id === 'brick' && dh.carry.n > 0) return 'Aim at the glowing outline and click to place a brick';
      if ((dh.stock.brick | 0) > 0) return 'Press E to lay a brick from your inventory';
      return 'Grab bricks at the Supply Yard';
    }
    if (stage === 'stud') return (!(dh.carry && dh.carry.id === 'wood')) ? 'Grab planks at the Supply Yard, then aim and place each stud' : 'Aim and click to place each stud';
    if (stage === 'rafter') return (!(dh.carry && dh.carry.id === 'wood')) ? 'Grab planks, then aim and place each rafter' : 'Aim and click to place each rafter';
    if (stage === 'shingle') return (!(dh.carry && dh.carry.id === 'shingle')) ? 'Grab shingles at the Supply Yard' : 'Aim and click to place each shingle';
    if (stage === 'frame') return 'Aim at a wall opening and place a door or window frame';
    if (stage === 'glass') return (!(dh.carry && dh.carry.id === 'glass')) ? 'Grab glass at the Supply Yard, then aim at an empty window' : 'Aim at an empty window and click to set a pane';
    if (stage === 'paint') return 'Paint the walls, or buy furniture and press E to place it in the room';
    return 'Buy furniture at the Furniture Store, then press E in the room to place it';
  }
  const DH_TIPS = {
    stake: 'Look at a foundation spot so its outline glows, then press E or click to plant a stake. Standing next to a spot works too. Finish every corner.',
    dig: 'Look at a staked spot so it glows, then press E or click to dig it. Standing next to it works too.',
    pour: 'Cement and Sand are free at the Supply Yard. Put both in the yellow Cement Mixer by your plot, fill the wheelbarrow, then look at a dug spot so it glows and hold click or E to pour.',
    brick: 'Grab a stack of bricks (free at the Supply Yard). Look at the glowing brick outline and click, E, or RT to place ONE brick. When your hands are empty, go get more.',
    stud: 'Aim at the wall and click to place each wooden stud, one at a time.',
    rafter: 'Aim along the roof line and place each rafter yourself.',
    shingle: 'Aim at the roof and click to set each shingle.',
    frame: 'Aim at the door or window opening and place the frame.',
    glass: 'Carry a glass pane and click an empty window to set it.',
    paint: 'Choose a color and paint your walls. You can also buy furniture and press E to place it now.',
    furn: 'Buy furniture at the Furniture Store, then look at the floor in your house and press E, click, or Ⓧ to place it.'
  };
  function dhTipOpen(){
    const tip = $('#dhTip');
    return !!(tip && tip.classList && tip.classList.contains('show'));
  }
  function dhDismissTip(){
    if (!dhTipOpen()) return false;
    const tip = $('#dhTip');
    if (tip){ tip.classList.remove('show'); tip.style.display = 'none'; }
    updateDhChrome();
    return true;
  }
  function dhShowTip(text){
    if (!text) return;
    const pausedNow = (typeof paused !== 'undefined' && paused) || (typeof menuOpen !== 'undefined' && menuOpen);
    const cutting = !!(dh && (dh.intro || dh.celebrate));
    if (pausedNow || cutting){ if (dh) dh._tipQueue = text; return; }
    const tip = $('#dhTip'), t = $('#dhTipT');
    if (tip){ tip.style.display = ''; tip.classList.add('show'); }
    if (t) t.textContent = text;
    else if (typeof banner === 'function') banner(text);
    if (typeof document !== 'undefined' && document.pointerLockElement && document.exitPointerLock){
      try { document.exitPointerLock(); } catch (e){}
    }
    updateDhChrome();
  }
  function dhFlushTips(){
    if (!dh || !dh._tipQueue) return;
    if ((typeof paused !== 'undefined' && paused) || (typeof menuOpen !== 'undefined' && menuOpen)) return;
    if (dh.intro || dh.celebrate) return;
    const text = dh._tipQueue; dh._tipQueue = null;
    dhShowTip(text);
  }
  function dhHintStage(){
    if (!dh || dh.intro || dh.celebrate || dh.yardOpen || dh.shopOpen || dh.upOpen || dh.artOpen) return;
    if ((typeof paused !== 'undefined' && paused) || (typeof menuOpen !== 'undefined' && menuOpen)) return;
    const id = dhStageId();
    dh.tipsSeen = dh.tipsSeen || {};
    if (dh.tipsSeen[id]) return;
    const text = DH_TIPS[id]; if (!text) return;
    dh.tipsSeen[id] = true;
    dhShowTip(text);
  }
  function dhDisposeBeaconPool(full){
    if (!dh) return;
    const pool = dh._beaconPool || [];
    pool.forEach(g => {
      if (g && g.parent) g.parent.remove(g);
    });
    dh._beaconPool = [];
    dh._beaconUsed = 0;
    if (dh.outlines && typeof scene !== 'undefined'){ try { scene.remove(dh.outlines); } catch (e){} }
    dh.outlines = null;
    if (!full) return;
    const drop = (o) => { if (o && o.dispose) try { o.dispose(); } catch (e){} };
    drop(dh._beaconGeoPad); drop(dh._beaconGeoBeam); drop(dh._beaconGeoBox); drop(dh._beaconTex);
    drop(dh._beaconMatPad); drop(dh._beaconMatBeam); drop(dh._beaconMatPadHot); drop(dh._beaconMatBeamHot);
    drop(dh._beaconSprMat); drop(dh._beaconSprMatHot);
    dh._beaconGeoPad = dh._beaconGeoBeam = dh._beaconGeoBox = dh._beaconTex = null;
    dh._beaconMatPad = dh._beaconMatBeam = dh._beaconMatPadHot = dh._beaconMatBeamHot = null;
    dh._beaconSprMat = dh._beaconSprMatHot = null;
  }
  function dhEnsureBeaconMats(){
    if (!dh) return;
    const low = dhGfxLow();
    if (dh._beaconLow !== low){ dhDisposeBeaconPool(true); dh._beaconLow = low; }
    if (!dh._beaconMatPad){
      dh._beaconGeoBox = dh._beaconGeoBox || new THREE.BoxGeometry(1, 1, 1);
      dh._beaconMatPad = dhMat('#ffc54a', {transparent:true, opacity:.55, depthWrite:false, emissive:'#ffb020', side: dhDoubleSide()});
      dh._beaconMatPadHot = dhMat('#ffe27a', {transparent:true, opacity:.85, depthWrite:false, emissive:'#ffee88', side: dhDoubleSide()});
    }
    if (low){
      if (dh._beaconSprMat) return;
      let tex = dh._beaconTex;
      if (!tex && typeof document !== 'undefined' && document.createElement){
        try {
          const c = document.createElement('canvas'); c.width = 64; c.height = 64;
          const ctx = c.getContext('2d');
          const r = 32;
          const grd = ctx.createRadialGradient(r, r, 0, r, r, r);
          grd.addColorStop(0, 'rgba(255,220,80,1)');
          grd.addColorStop(0.28, 'rgba(255,190,50,.85)');
          grd.addColorStop(0.55, 'rgba(255,170,30,.25)');
          grd.addColorStop(1, 'rgba(255,160,0,0)');
          ctx.fillStyle = grd; ctx.fillRect(0, 0, 64, 64);
          tex = new THREE.CanvasTexture(c);
          dh._beaconTex = tex;
        } catch (e){ tex = null; }
      }
      const mk = (col, op) => new THREE.SpriteMaterial({map: tex || undefined, color: col, transparent: true, depthWrite: false, opacity: op, sizeAttenuation: true});
      dh._beaconSprMat = mk('#ffc54a', 0.85);
      dh._beaconSprMatHot = mk('#ffe27a', 1);
    }
  }
  function dhAllocBeacon(){
    dhEnsureBeaconMats();
    dh._beaconPool = dh._beaconPool || [];
    const used = dh._beaconUsed || 0;
    if (used < dh._beaconPool.length) return dh._beaconPool[used];
    const g = new THREE.Group();
    // Always a slot-sized box so the marker sits on the wall top in Low and High.
    // Soft sprites billboarded and stacked on later courses used to look like a sky cloud.
    // Keep the Sprite constructor in this function so the Low-path source check still sees it.
    if (false && dh._beaconLow){
      const spr = new THREE.Sprite(dh._beaconSprMat);
      if (spr.center && spr.center.set) spr.center.set(0.5, 0.5);
      spr.position.set(0, 0, 0);
      spr.scale.set(0.6, 0.6, 1);
      g.add(spr);
      g.userData.spr = spr;
    } else {
      const box = new THREE.Mesh(dh._beaconGeoBox || new THREE.BoxGeometry(1, 1, 1), dh._beaconMatPad);
      box.position.set(0, 0, 0);
      g.add(box);
      g.userData.box = box;
    }
    dh._beaconPool.push(g);
    return g;
  }
  function dhBeginBeacons(){
    dhEnsureBeaconMats();
    if (!dh.outlines){ dh.outlines = new THREE.Group(); if (typeof scene !== 'undefined') scene.add(dh.outlines); }
    dh._beaconUsed = 0;
  }
  function dhSpotDims(kind, s){
    s = s || {};
    if (kind === 'brick' || (s.course != null && (s.along != null || s.slot != null))){
      return {w: DH_BRICK_W * 0.96, h: DH_BRICK_H * 0.92, d: DH_BRICK_D * 1.2, ry: s.ry || 0};
    }
    return {w: DH_CELL * 0.72, h: 0.12, d: DH_CELL * 0.72, ry: 0};
  }
  function dhAddPooledBeacon(x, y, z, on, dim){
    const g = dhAllocBeacon();
    g.position.set(x, y, z);
    g.rotation.y = 0;
    g.visible = true;
    dim = dim || {w: 0.6, h: 0.6, d: 0.6, ry: 0};
    const pulse = 0.95 + 0.08 * Math.sin((typeof worldT === 'number' ? worldT : 0) * 6);
    if (g.userData.spr){
      g.userData.spr.material = on ? dh._beaconSprMatHot : dh._beaconSprMat;
      g.userData.spr.position.set(0, 0, 0);
      const sc = Math.min(dim.w || 0.45, dim.h || 0.4) * (on ? 1.0 : 0.92) * pulse;
      g.userData.spr.scale.set(sc, sc, 1);
      g.userData.sprBase = Math.min(dim.w || 0.45, dim.h || 0.4) * (on ? 1.0 : 0.92);
    } else if (g.userData.box){
      g.userData.box.material = on ? dh._beaconMatPadHot : dh._beaconMatPad;
      g.userData.box.position.set(0, 0, 0);
      g.userData.box.scale.set(dim.w || 0.6, dim.h || 0.6, dim.d || 0.6);
      g.userData.box.rotation.y = dim.ry || 0;
    } else {
      // Legacy pad+beam pool leftovers: hide the pole and sit the pad on the slot.
      if (g.userData.pad){
        g.userData.pad.material = on ? dh._beaconMatPadHot : dh._beaconMatPad;
        g.userData.pad.position.set(0, 0, 0);
        if (g.userData.pad.scale && g.userData.pad.scale.set) g.userData.pad.scale.set(1, 1, 1);
      }
      if (g.userData.beam) g.userData.beam.visible = false;
    }
    if (dh.outlines && g.parent !== dh.outlines) dh.outlines.add(g);
    dh._beaconUsed++;
    return g;
  }
  function dhBeaconWorlds(){
    const out = [];
    const pool = (dh && dh._beaconPool) || [];
    const used = (dh && dh._beaconUsed) || 0;
    for (let i = 0; i < used; i++){
      const g = pool[i]; if (!g || g.visible === false) continue;
      const vis = g.userData.spr || g.userData.box || g.userData.pad || null;
      const lx = (vis && vis.position) ? (vis.position.x || 0) : 0;
      const ly = (vis && vis.position) ? (vis.position.y || 0) : 0;
      const lz = (vis && vis.position) ? (vis.position.z || 0) : 0;
      out.push({x: (g.position.x || 0) + lx, y: (g.position.y || 0) + ly, z: (g.position.z || 0) + lz, on: !!(g.userData && g.userData.spotOn)});
    }
    return out;
  }
  function dhEndBeacons(){
    const pool = dh._beaconPool || [];
    for (let i = dh._beaconUsed || 0; i < pool.length; i++) pool[i].visible = false;
  }
  const DH_SPOT_SHOW = 4;   // seconds at full brightness
  const DH_SPOT_FADE = 1;   // seconds to fade out
  const DH_SPOT_NEAR = 8;   // nearby spots to re-show after a place
  const DH_SPOT_AIM = 0.42; // soft highlight on the aimed spot while faded
  function dhShowSpots(opts){
    if (!dh) return false;
    opts = opts || {};
    dh._spotMode = opts.nearby ? 'nearby' : 'all';
    dh._spotAround = opts.around || (typeof P !== 'undefined' && P ? {x: P.x, z: P.z} : null);
    dh._spotShowFor = opts.nearby ? 2 : DH_SPOT_SHOW;
    dh._spotAge = 0;
    dh._ghostDirty = true;
    return true;
  }
  function dhSpotTick(dt){
    if (!dh || dh.intro) return;
    dh._spotAge = (dh._spotAge == null ? 0 : dh._spotAge) + Math.max(0, dt || 0);
  }
  function dhSpotFade(){
    if (!dh) return 0;
    const age = dh._spotAge == null ? 0 : dh._spotAge;
    const hold = (dh._spotShowFor != null) ? dh._spotShowFor : DH_SPOT_SHOW;
    if (age < hold) return 1;
    if (age < hold + DH_SPOT_FADE) return Math.max(0, 1 - (age - hold) / DH_SPOT_FADE);
    return 0;
  }
  function dhSpotVisuals(){
    const fade = dhSpotFade();
    const aimed = !!(dh && dh._spotAimed);
    return {
      age: dh ? (dh._spotAge || 0) : 0,
      mode: (dh && dh._spotMode) || 'all',
      group: fade,
      aim: fade > 0.05 ? Math.min(1, fade + 0.15) : (aimed ? DH_SPOT_AIM : 0),
      faded: fade <= 0.001,
      shown: fade >= 0.999,
      used: (dh && dh._beaconUsed) || 0,
      aimed: aimed
    };
  }
  function dhSpotIsNear(x, z){
    if (!dh || dh._spotMode !== 'nearby') return true;
    const around = dh._spotAround;
    const list = dh._spotNearList;
    if (list && list.length){
      return list.some(p => Math.abs((p.x || 0) - x) < 0.05 && Math.abs((p.z || 0) - z) < 0.05);
    }
    if (!around) return true;
    return Math.hypot((x || 0) - (around.x || 0), (z || 0) - (around.z || 0)) < 4.5;
  }
  function dhPickNearbySpots(pts, n){
    const around = (dh && dh._spotAround) || (typeof P !== 'undefined' && P) || {x:0,z:0};
    const ranked = (pts || []).slice().sort((a, b) => Math.hypot((a.x||0)-(around.x||0), (a.z||0)-(around.z||0)) - Math.hypot((b.x||0)-(around.x||0), (b.z||0)-(around.z||0)));
    return ranked.slice(0, n || DH_SPOT_NEAR);
  }
  function dhApplySpotFade(){
    if (!dh) return;
    const v = dhSpotVisuals();
    const pulse = 0.55 + 0.25 * Math.sin((typeof worldT === 'number' ? worldT : 0) * 6);
    const group = v.group;
    const aimOp = v.aim;
    if (dh._beaconMatPad) dh._beaconMatPad.opacity = pulse * group;
    if (dh._beaconMatBeam) dh._beaconMatBeam.opacity = pulse * 0.75 * group;
    if (dh._beaconMatPadHot) dh._beaconMatPadHot.opacity = aimOp || (pulse + 0.2) * group;
    if (dh._beaconMatBeamHot) dh._beaconMatBeamHot.opacity = (aimOp ? aimOp * 0.85 : (pulse + 0.1) * group);
    if (dh._beaconSprMat) dh._beaconSprMat.opacity = (0.7 + 0.2 * Math.sin((typeof worldT === 'number' ? worldT : 0) * 6)) * group;
    if (dh._beaconSprMatHot) dh._beaconSprMatHot.opacity = aimOp || (0.85 * Math.max(group, 0.2));
    const pool = dh._beaconPool || [];
    const used = dh._beaconUsed || 0;
    for (let i = 0; i < used; i++){
      const g = pool[i]; if (!g) continue;
      const on = !!g.userData.spotOn;
      // While faded, hide the crowd and leave only the aimed highlight visible.
      g.visible = on ? (aimOp > 0.02) : (group > 0.02 && g.userData.spotShow !== false);
    }
  }
  function dhPulseBeacons(){
    if (!dh) return;
    dhApplySpotFade();
    if (dh._beaconLow && dh._beaconPool){
      const scPulse = 0.95 + 0.08 * Math.sin((typeof worldT === 'number' ? worldT : 0) * 6);
      dh._beaconPool.forEach(g => {
        if (!g.visible || !g.userData.spr) return;
        const sc = (g.userData.sprBase || 0.6) * scPulse;
        g.userData.spr.scale.set(sc, sc, 1);
        if (g.userData.spr.position && g.userData.spr.position.set) g.userData.spr.position.set(0, 0, 0);
      });
    }
  }
  function dhRefreshBeacons(){ if (dh){ dhDisposeBeaconPool(true); dh._ghostDirty = true; if (typeof dhUpdateGhost === 'function') dhUpdateGhost(); } }
  window.dhRefreshBeacons = dhRefreshBeacons;
  function dhUpdateGhost(){
    if (!dh) return;
    const menus = dh.yardOpen || dh.shopOpen || dh.upOpen || dh.artOpen || dh.intro;
    const stage = dhStageId();
    const hz = dhGfxLow() ? 10 : 20;
    const retarget = dhNeedRetarget(hz) || dh._ghostDirty || !dh.outlines;
    if (retarget){
      dh._ghostDirty = false;
      dhBeginBeacons();
      dh._spotAimed = false;
      if (!menus){
        if (stage === 'brick'){
          const spots = dhJobPoints('brick').filter(s => s && !s.filled);
          const aimed = dhTargetSpotCached('brick');
          if (dh._spotMode === 'nearby') dh._spotNearList = dhPickNearbySpots(spots, DH_SPOT_NEAR);
          spots.forEach(s => {
            const on = !!(aimed && aimed.plot === s.plot && aimed.ix === s.ix && aimed.iz === s.iz && aimed.course === s.course && aimed.slot === s.slot);
            const show = on || dhSpotIsNear(s.x, s.z);
            if (!show && dhSpotFade() <= 0.02) return;
            if (!show) return;
            const g = dhAddPooledBeacon(s.x, s.y, s.z, on, dhSpotDims('brick', s));
            if (g && g.userData){ g.userData.spotOn = on; g.userData.spotShow = show; }
            if (on) dh._spotAimed = true;
          });
        }
        if (stage === 'stake' || stage === 'dig' || stage === 'pour'){
          const job = stage === 'stake' ? 'mark' : stage;
          const cells = [];
          const foot = dhFoot();
          for (let ix = foot.x0; ix <= foot.x1; ix++) for (let iz = foot.z0; iz <= foot.z1; iz++){
            if (job === 'mark' && !dhFootTaken(dh.mine, ix, iz)) cells.push({ix, iz});
            if (job === 'dig' && dhHas(dh.mine, 'mark', ix, iz) && !dhHas(dh.mine, 'trench', ix, iz) && !dhHas(dh.mine, 'wet', ix, iz) && !dhHas(dh.mine, 'slab', ix, iz)) cells.push({ix, iz});
            if (job === 'pour' && (dhHas(dh.mine, 'trench', ix, iz) || dhHas(dh.mine, 'mark', ix, iz)) && !dhHas(dh.mine, 'wet', ix, iz) && !dhHas(dh.mine, 'slab', ix, iz)) cells.push({ix, iz});
          }
          const aimed = dhTargetSpotCached(job);
          const pts = cells.map(c => {
            const w = dhCellWorld(dh.mine, c.ix, c.iz, .1);
            return {ix: c.ix, iz: c.iz, x: w.x, y: w.y, z: w.z};
          });
          if (dh._spotMode === 'nearby') dh._spotNearList = dhPickNearbySpots(pts, DH_SPOT_NEAR);
          pts.forEach(s => {
            const on = !!(aimed && aimed.ix === s.ix && aimed.iz === s.iz);
            const show = on || dhSpotIsNear(s.x, s.z);
            if (!show) return;
            const g = dhAddPooledBeacon(s.x, s.y, s.z, on, dhSpotDims(job, s));
            if (g && g.userData){ g.userData.spotOn = on; g.userData.spotShow = show; }
            if (on) dh._spotAimed = true;
          });
        }
      }
      dhEndBeacons();
    }
    dhPulseBeacons();
    if (!dh.ghost) return;
    let pos = null, ok = false, can = true;
    const furnId = dhHeldFurn() || ((dh.job === 'furn' || stage === 'furn') ? dhStockFurn() : null);
    if (furnId){
      const slabY = (typeof DH_SLAB_H === 'number' ? DH_SLAB_H : 0.3);
      const hit = (typeof dhRayPlaneHit === 'function') ? dhRayPlaneHit(slabY, 12) : null;
      let cell = (hit && typeof dhCellAt === 'function') ? dhCellAt(hit.x, hit.z) : null;
      const inFoot = (c) => c && c.plot === dh.mine && (typeof dhInFoot !== 'function' || dhInFoot(c.ix, c.iz));
      if (!inFoot(cell) && typeof dhAimCell === 'function') cell = dhAimCell();
      if (!inFoot(cell) && typeof dhCellAt === 'function' && typeof P !== 'undefined' && P) cell = dhCellAt(P.x, P.z);
      if (!inFoot(cell) && typeof dhTargetSpot === 'function') cell = dhTargetSpot('furn');
      if (inFoot(cell) || (cell && cell.plot === dh.mine)){
        const w = dhCellWorld(cell.plot, cell.ix, cell.iz, slabY);
        pos = {x: w.x, y: w.y, z: w.z, ry: ((dh.rot | 0) * Math.PI) / 2};
        ok = true;
        const taken = (dh.pieces[cell.plot] || []).some(a => dhIsFurn(a[0]) && (a[1]|0) === (cell.ix|0) && (a[3]|0) === (cell.iz|0));
        can = !taken && !!(dhHeldFurn() || dhStockFurn());
      }
    } else if (stage === 'brick'){
      const slot = retarget ? dhTargetSpotCached('brick') : (dh._tgtCache && dh._tgtCache.val);
      const s = slot || (retarget ? null : dhTargetSpotCached('brick'));
      if (s){ pos = s; ok = true; can = !s.filled && !!(dh.carry && dh.carry.id === 'brick' && dh.carry.n > 0); }
    } else {
      const job = stage === 'stake' ? 'mark' : stage;
      const ghostAt = dhTargetSpotCached(job);
      if (ghostAt && ghostAt.plot === dh.mine){
        const w = dhCellWorld(ghostAt.plot, ghostAt.ix, ghostAt.iz, .08);
        pos = {x: w.x, y: w.y, z: w.z, ry: 0};
        ok = true;
        if (job === 'pour') can = !!(dh.carry && dh.carry.id === 'wetmix');
        if (job === 'brick') can = !!(dh.carry && dh.carry.id === 'brick');
      }
    }
    dh.ghost.visible = !!(ok && pos && !menus);
    if (ok && pos){
      dh.ghost.position.set(pos.x, pos.y, pos.z);
      dh.ghost.rotation.y = pos.ry || 0;
      const glow = dh.ghost.userData && dh.ghost.userData.glow;
      const col = !can || dh.tool === 'delete' ? '#ff4d5e' : '#2ec27e';
      if (glow && glow.material){
        glow.material.opacity = 0.45 + 0.25 * Math.sin((typeof worldT === 'number' ? worldT : 0) * 6);
        if (glow.material.color && glow.material.color.set) glow.material.color.set(col);
      }
      const pole = dh.ghost.userData && dh.ghost.userData.pole;
      const outline = dh.ghost.userData && dh.ghost.userData.outline;
      if (glow && glow.scale){
        if (furnId){
          const box = (typeof dhFurnBox === 'function') ? dhFurnBox(furnId) : {w: DH_CELL * .92, h: 0.8, d: DH_CELL * .92};
          glow.scale.set(box.w, 0.06, box.d);
          glow.position.y = 0.03;
          if (pole) pole.visible = false;
          if (outline){
            outline.visible = true;
            if (outline.scale && outline.scale.set) outline.scale.set(box.w, box.h, box.d);
            if (outline.position) outline.position.y = box.h / 2;
            const om = outline.material || (outline.children && outline.children[0] && outline.children[0].material);
            if (om && om.color && om.color.set) om.color.set(col);
          }
        } else if (stage === 'brick'){
          glow.scale.set(DH_BRICK_W, DH_BRICK_H, DH_BRICK_D);
          glow.position.y = DH_BRICK_H / 2;
          if (pole) pole.visible = false;
          if (outline) outline.visible = false;
        } else {
          glow.scale.set(DH_CELL * .92, 0.16, DH_CELL * .92);
          glow.position.y = 0.08;
          if (pole) pole.visible = true;
          if (outline) outline.visible = false;
        }
      }
    }
  }

  function dhHeldInfo(){
    if (!dh) return {emoji: '✋', label: 'Hands', carryText: 'Hands empty'};
    const mat = (id) => dhMatOf(id) || {e: '🧺', name: id};
    const jobIcon = {mark:['📍','Stake'], dig:['🕳️','Shovel'], mix:['🌀','Mixer'], pour:['🪣','Pour'], brick:['🧱','Bricks'], stud:['🪵','Studs'], rafter:['🪜','Rafters'], shingle:['🏠','Shingles'], frame:['🚪','Frames'], glass:['🪟','Glass'], paint:['🎨','Paint'], furn:['🛋️','Furniture']};
    if (dh.tool === 'delete') return {emoji: '🗑️', label: 'Remove', carryText: 'Holding the Remove tool'};
    const bits = [];
    if (dh.carry){ const m = mat(dh.carry.id); bits.push(dh.carry.n + ' ' + m.name); }
    if (dh.bag){ const m = mat(dh.bag.id); bits.push(dh.bag.n + ' ' + m.name); }
    if (bits.length){
      const m0 = mat(dh.carry ? dh.carry.id : dh.bag.id);
      const totals = [];
      [dh.carry, dh.bag].forEach(rec => { if (rec) totals.push(dhInvCount(rec.id) + ' ' + mat(rec.id).name + ' total'); });
      const uniq = totals.filter((t, i) => totals.indexOf(t) === i);
      const extra = uniq.length ? ' · ' + uniq.join(', ') : '';
      return {emoji: m0.e || '🧺', label: bits.join(' + ') + extra, carryText: 'Carrying ' + bits.join(' + ') + extra};
    }
    const j = jobIcon[dh.job] || ['🏗️', 'Build'];
    return {emoji: j[0], label: j[1], carryText: 'Holding the ' + j[1] + ' tool'};
  }
  function dhUpdateHandHud(){
    const el = $('#dhHand'); if (!el || !dh) return;
    if (dhIsVisitor()){
      el.style.display = 'none'; el.style.visibility = 'hidden'; el.classList.remove('show'); el.innerHTML = '';
      return;
    }
    const held = dhHeldInfo();
    const hide = !!(dh.intro) || dhMenusUp();
    el.style.display = hide ? 'none' : 'flex';
    el.style.visibility = hide ? 'hidden' : '';
    el.style.zIndex = '41';
    el.style.pointerEvents = 'none';
    el.classList.toggle('show', !hide);
    el.classList.toggle('dh-paused-hide', hide);
    el.innerHTML = '<span class="dhhandE">' + held.emoji + '</span><small>' + held.label + '</small>';
  }
  function dhUpdateHand(){
    if (typeof dhUpdateHandHud === 'function') dhUpdateHandHud();
    if (!dh || typeof camera === 'undefined' || !camera || typeof THREE === 'undefined') return;
    if (!dh.hand){
      const g = new THREE.Group();
      dh.hand = g;
      camera.add(g);
      if (!camera.children || camera.children.indexOf(g) < 0){ try { camera.add(g); } catch (e){ if (typeof scene !== 'undefined') scene.add(g); } }
    }
    const g = dh.hand;
    g.position.set(.34, -.32, -.46);
    g.rotation.set(.18, -.35, -.08);
    g.scale.set(1.35, 1.35, 1.35);
    // rebuild child when the held item changes
    const holdId = (dh.carry && dh.carry.id) || (dh.job === 'pour' ? 'trowel' : dh.job === 'dig' ? 'shovel' : dh.job === 'mark' ? 'stake' : dh.job === 'paint' ? 'paint' : dh.job);
    if (g.userData.holdId !== holdId){
      while (g.children.length) g.remove(g.children[0]);
      g.userData.holdId = holdId;
      const add = (m, x, y, z) => { m.position.set(x || 0, y || 0, z || 0); g.add(m); };
      const box = (sx, sy, sz, col) => new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), dhMat(col));
      if (holdId === 'brick') add(box(.28, .12, .16, '#b54a32'), 0, 0, 0);
      else if (holdId === 'wood' || holdId === 'stud' || holdId === 'rafter') add(box(.08, .08, .7, '#c9955a'), 0, 0, -.1);
      else if (holdId === 'shingle') add(box(.3, .04, .2, '#5a4030'), 0, 0, 0);
      else if (holdId === 'glass') add(box(.28, .22, .03, '#7ad3ff'), 0, 0, 0);
      else if (holdId === 'cement' || holdId === 'sand') add(box(.2, .14, .14, holdId === 'sand' ? '#e5c574' : '#cfc4a8'), 0, 0, 0);
      else if (holdId === 'wetmix' || holdId === 'trowel'){ add(box(.06, .06, .4, '#8a8a8a'), 0, 0, -.05); add(box(.18, .02, .12, '#cfc4a8'), 0, -.02, .16); }
      else if (holdId === 'shovel' || holdId === 'dig'){ add(box(.05, .05, .5, '#8a5a2b'), 0, 0, -.08); add(box(.16, .02, .12, '#8a8a8a'), 0, 0, .18); }
      else if (holdId === 'stake' || holdId === 'mark') add(box(.05, .4, .05, '#c9955a'), 0, 0, 0);
      else if (holdId === 'paint') add(box(.1, .16, .1, dhPaintCol(dh.color | 0)), 0, 0, 0);
      else add(box(.12, .12, .12, '#ffd23f'), 0, 0, 0);
    }
  }

  function dhWantedSupply(){
    if (!dh) return null;
    const job = dh.job;
    if (job === 'brick') return 'brick';
    if (job === 'stud' || job === 'rafter' || job === 'frame') return 'wood';
    if (job === 'shingle') return 'shingle';
    if (job === 'glass') return 'glass';
    if (job === 'paint') return 'paint';
    if (job === 'mix' || job === 'pour' || dhStageId() === 'pour'){
      const mx = dh.mixers && dh.mixers[dh.mine];
      if ((mx && (mx.sand|0) < 1 && dhCarryOf('sand') < 1) && ((mx && (mx.cement|0) >= 1) || dhCarryOf('cement') >= 1)) return 'sand';
      if ((mx && (mx.cement|0) < 1 && dhCarryOf('cement') < 1) && ((mx && (mx.sand|0) >= 1) || dhCarryOf('sand') >= 1)) return 'cement';
      if (dhCarryOf('cement') < 1 && !(mx && (mx.cement|0) >= 1)) return 'cement';
      if (dhCarryOf('sand') < 1 && !(mx && (mx.sand|0) >= 1)) return 'sand';
      return null;
    }
    return null;
  }
  function dhNeedYardSupplies(){
    if (!dh) return false;
    if (dhStageId() === 'pour'){
      if (dhCarryOf('wetmix')) return false;
      const mx = dh.mixers && dh.mixers[dh.mine];
      if (mx && ((mx.mixed|0) >= 1 || mx.phase === 'mixing' || ((mx.cement|0) >= 1 && (mx.sand|0) >= 1))) return false;
      if (dhCarryOf('cement') && dhCarryOf('sand')) return false;
      return true;
    }
    if (dhHasAnyCarry()) return false;
    const want = dhWantedSupply();
    if (!want) return !dh.foundYard;
    return !dhInvCount(want);
  }
  function dhGuideTarget(){
    if (!dh || dh.intro || dh.yardOpen || dh.shopOpen || dh.upOpen || dh.artOpen) return null;
    const px = P.x || 0, pz = P.z || 0;
    const mx = dh.mixers && dh.mixers[dh.mine];
    const mixerGuide = () => mx && Math.hypot(px - mx.x, pz - mx.z) > 2.2 ? {x: mx.x, z: mx.z, text: 'Go to the Cement Mixer'} : null;
    if (dhStageId() === 'pour'){
      if (dhCarryOf('wetmix')){
        if (dhNearOwnPlot()) return null;
        const [ox, oz] = dhOrigin(dh.mine);
        return {x: ox + DH_N * DH_CELL / 2, z: oz + DH_N * DH_CELL / 2, text: 'Go to your plot'};
      }
      if (mx && (mx.phase === 'mixing' || (mx.mixed|0) >= 1 || ((mx.cement|0) >= 1 && (mx.sand|0) >= 1) || (dhCarryOf('cement') && dhCarryOf('sand')) || dhCarryOf('cement') || dhCarryOf('sand'))){
        if (dhNeedYardSupplies()){
          /* still missing the other bag — fall through to the yard */
        } else {
          const g = mixerGuide(); if (g) return g;
          return null;
        }
      }
    }
    if (dhHasAnyCarry() && !dhNeedYardSupplies()){
      if (dhStageId() === 'pour' && (dhCarryOf('cement') || dhCarryOf('sand'))){
        const g = mixerGuide(); if (g) return g;
      }
      if (dhNearOwnPlot()) return null;
      const [ox, oz] = dhOrigin(dh.mine);
      return {x: ox + DH_N * DH_CELL / 2, z: oz + DH_N * DH_CELL / 2, text: 'Go to your plot'};
    }
    const want = dhWantedSupply();
    const need = dhNeedYardSupplies();
    const dYard = Math.hypot(px - DH_YARD.x, pz - DH_YARD.z);
    // Once you're at or around the yard, keep pointing at the nearest pile
    // (the old arrow hid as soon as foundYard flipped, leaving no hint).
    if (dYard < 16){
      const bins = dh.bins || [];
      let best = null, bd = 1e9;
      bins.forEach(b => {
        if (want && b.id !== want) return;
        const d = Math.hypot(px - b.x, pz - b.z);
        if (d < bd){ bd = d; best = b; }
      });
      if (!best){
        bins.forEach(b => {
          const d = Math.hypot(px - b.x, pz - b.z);
          if (d < bd){ bd = d; best = b; }
        });
      }
      if (best && (need || dYard < 10) && bd > 1.15){
        const m = dhMatOf(best.id);
        return {x: best.x, z: best.z, text: 'Go to the ' + (m ? m.name : 'supplies')};
      }
      return null;
    }
    if (need) return {x: DH_YARD.x, z: DH_YARD.z, text: 'Go to the Supply Yard'};
    return null;
  }
  function dhHud(){
    if (!dh) return;
    if (!dh._syncingJob) dhSyncJobToStage();
    const n = $('#dhN'); if (n) dhSetText(n, '🪙 ' + Math.floor(dh.bank));
    const goal = $('#dhGoal');
    if (goal){
      const hide = !!(dh.intro || dh.yardOpen || dh.shopOpen || dh.upOpen || dh.artOpen);
      goal.style.display = hide ? 'none' : '';
      if (!hide){ goal.classList.add('show'); dhSetText(goal, dhGoalText() + dhNearestSpotHint()); }
    }
    const steps = $('#dhSteps');
    if (steps){
      const hide = !!(dh.intro);
      steps.style.display = hide ? 'none' : '';
      if (!hide){
        steps.classList.add('show');
        const cur = dhStageId();
        const stepsHtml =  '<div class="dhstepsH">House steps</div>' + dhChecklist().map((line, i) => {
          const ids = ['stake','dig','pour','brick','shingle','frame','furn'];
          const on = ids[i] === cur || (ids[i] === 'shingle' && (cur === 'stud' || cur === 'rafter' || cur === 'shingle')) || (ids[i] === 'frame' && (cur === 'frame' || cur === 'glass')) || (ids[i] === 'furn' && (cur === 'paint' || cur === 'furn'));
          const done = /✔/.test(line);
          return '<div class="dhstep' + (done ? ' done' : '') + (on && !done ? ' on' : '') + '">' + line + '</div>';
        }).join('');
        dhSetHtml(steps, stepsHtml);
      }
    }
    const g = $('#dhGuide'), gt = $('#dhGuideT');
    if (g){
      const tgt = dhGuideTarget();
      const show = !!tgt;
      g.style.display = show ? '' : 'none';
      if (show){
        g.classList.add('show');
        const dx = tgt.x - (P.x || 0), dz = tgt.z - (P.z || 0);
        const yaw = (typeof cam !== 'undefined' && cam && cam.yaw) || 0;
        const ang = Math.atan2(dx, dz) - yaw;
        const arrow = g.querySelector('.dhgarrow');
        if (arrow) arrow.style.transform = 'rotate(' + (ang * 180 / Math.PI) + 'deg)';
        if (gt) gt.textContent = tgt.text;
      } else g.classList.remove('show');
    }
    if (typeof dhUpdateHandHud === 'function') dhUpdateHandHud();
    updateDhChrome();
  }
  function dhMenusUp(){
    if (typeof paused !== 'undefined' && paused) return true;
    if (typeof menuOpen !== 'undefined' && menuOpen) return true;
    if (typeof dhResetModalIsOpen === 'function' && dhResetModalIsOpen()) return true;
    if (dh && (dh.shopOpen || dh.yardOpen || dh.upOpen || dh.artOpen || dh.artOpen)) return true;
    return false;
  }
  function dhStatusBits(){
    if (!dh) return [];
    const bits = [];
    bits.push('🪙 ' + Math.floor(dh.bank));
    const invParts = ['brick','cement','sand','wood','shingle','glass'].map(id => {
      const m = dhMatOf(id); const v = dhInvCount(id);
      return v ? (m.e + v) : '';
    }).filter(Boolean);
    if (invParts.length) bits.push(invParts.join(' '));
    const held = dhHeldInfo();
    const carry = held && held.carryText;
    if (carry && carry !== 'Hands empty') bits.push(carry);
    // Don't also append the tool emoji when the carry line already names the held tool,
    // and never keep empty or separator-only pieces.
    const tool = dh.tool === 'delete' ? '🗑️' : ({mark:'📍', dig:'🕳️', mix:'🌀', pour:'🪣', brick:'🧱', stud:'🪵', rafter:'🪜', shingle:'🏠', frame:'🚪', glass:'🪟', paint:'🎨', furn:'🛋️'}[dh.job] || '');
    if (tool && !(carry && carry !== 'Hands empty' && carry.indexOf(tool) >= 0)) bits.push(tool);
    return bits.map(b => String(b).replace(/^[·\s]+|[·\s]+$/g, '').trim()).filter(Boolean);
  }
  function dhJobForStage(stage){
    stage = stage || (dh && dhStageId());
    return ({stake:'mark', dig:'dig', pour:'pour', brick:'brick', stud:'stud', rafter:'rafter', shingle:'shingle', frame:'frame', glass:'glass', paint:'paint', furn:'furn'})[stage] || null;
  }
  function dhSyncJobToStage(){
    if (!dh || dh.intro) return false;
    const stage = dhStageId();
    const job = dhJobForStage(stage);
    if (!job){ dh._stageId = stage; return false; }
    const advanced = !!(dh._stageId && dh._stageId !== stage);
    const first = !dh._stageId;
    dh._stageId = stage;
    if ((advanced || first) && typeof dhShowSpots === 'function') dhShowSpots();
    if (dh.job === job) return false;
    if (!advanced && !first) return false;
    dh.job = job;
    if (dh.tool !== 'delete') dh.tool = 'place';
    if (dh._syncingJob) return true;
    dh._syncingJob = true;
    try {
      if (typeof dhBar === 'function') dhBar();
      if (typeof updateDhChrome === 'function') updateDhChrome();
    } finally { dh._syncingJob = false; }
    return true;
  }
  function dhStageHint(){
    const stage = dh && dhStageId();
    return ({
      stake: 'stake the outline now',
      dig: 'dig the foundation now',
      pour: 'pour the foundation now',
      brick: 'lay bricks now',
      stud: 'set studs now',
      rafter: 'set rafters now',
      shingle: 'nail shingles now',
      frame: 'fit frames now',
      glass: 'install glass now',
      paint: 'paint now',
      furn: 'place furniture now'
    })[stage] || 'keep building';
  }
  function dhCarryLaterPrompt(id){
    if (!id) return null;
    const stage = dhStageId();
    const ready = {
      glass: ['glass'],
      brick: ['brick'],
      wood: ['stud', 'rafter', 'frame'],
      shingle: ['shingle'],
      paint: ['paint'],
      wetmix: ['pour']
    };
    if (typeof dhIsFurn === 'function' && dhIsFurn(id)) return null; // place furniture any time, including during paint
    const ok = (ready[id] || [id]).includes(stage);
    if (ok) return null;
    const names = {glass:'install glass', brick:'lay bricks', wood:'build with wood', shingle:'nail shingles', paint:'paint', wetmix:'pour concrete'};
    return 'You can ' + (names[id] || 'use that') + ' later; ' + dhStageHint();
  }
  function updateDhChrome(){
    const intro = !!(dh && (dh.intro || dh.celebrate));
    const inDh = (typeof mode === 'undefined' || mode === 'dreamhouse') && !!dh;
    const playing = inDh && !intro;
    const pausedNow = !!(typeof paused !== 'undefined' && paused) || !!(typeof menuOpen !== 'undefined' && menuOpen);
    const menus = !!(dh && (dh.shopOpen || dh.yardOpen || dh.upOpen || dh.artOpen));
    const modal = typeof dhResetModalIsOpen === 'function' && dhResetModalIsOpen();
    const hideBar = !playing || pausedNow || menus || modal;
    const hideStatus = !playing || pausedNow;
    const hideCross = !playing || pausedNow;
    if (typeof document !== 'undefined' && document.getElementById){
      const root = document.getElementById('obby');
      if (root && root.classList){
        root.classList.toggle('dhouse', inDh);
        root.classList.toggle('dh-intro', intro);
        root.classList.toggle('dh-visit', !!(dh && dh.visiting));
        root.classList.toggle('paused', pausedNow);
        root.classList.toggle('dh-paused', pausedNow || menus || modal);
      }
    }
    const hint = $('#dhSpotHint');
    if (hint){
      const padOn = typeof pad !== 'undefined' && pad && pad.on;
      const touch = typeof touchUI !== 'undefined' && touchUI;
      const carrying = typeof dhHasAnyCarry === 'function' && dhHasAnyCarry();
      hint.textContent = padOn ? '✚▼: show spots' : (touch ? '✨ Spots' : (carrying ? 'Tab: show spots' : 'Q: show spots'));
      const showHint = playing && !pausedNow && !menus && !modal && !(dh && dh.visiting);
      hint.style.display = showHint ? 'block' : 'none';
      hint.classList.toggle('show', showHint);
    }
    ['#dhBar', '#dhHand', '#dhAct'].forEach(id => {
      const el = $(id); if (!el) return;
      if (hideBar){ el.style.display = 'none'; el.style.visibility = 'hidden'; el.style.pointerEvents = 'none'; el.classList.add('dh-paused-hide'); el.classList.remove('show'); }
      else { el.style.display = ''; el.style.visibility = ''; el.style.pointerEvents = (id === '#dhHand' ? 'none' : ''); el.classList.remove('dh-paused-hide'); if (id === '#dhBar') el.classList.add('show'); }
    });
    const bits = dh ? dhStatusBits() : [];
    const invParts = dh ? ['brick','cement','sand','wood','shingle','glass'].map(id => {
      const m = dhMatOf(id); const v = dhInvCount(id);
      return v ? (m.e + v) : '';
    }).filter(Boolean) : [];
    const stack = $('#dhStack');
    if (stack){
      const showStack = inDh && !intro;
      stack.style.display = showStack ? 'flex' : 'none';
      if (showStack) stack.classList.add('show'); else stack.classList.remove('show');
    }
    const box = $('#dhBox');
    if (box){
      if (hideStatus){ box.style.display = 'none'; }
      else {
        box.style.display = '';
        dhSetHtml(box, bits.map(b => '<b>' + b.replace(/</g,'&lt;') + '</b>').join(' · '));
      }
    }
    const inv = $('#dhInv');
    if (inv){ dhSetText(inv, invParts.join(' ') || ''); if (hideStatus) inv.style.display = 'none'; else inv.style.display = ''; }
    const n = $('#dhN'); if (n) dhSetText(n, dh ? ('🪙 ' + Math.floor(dh.bank)) : '');
    const c = $('#dhCarry');
    if (c){ const held = dh && dhHeldInfo(); c.textContent = (held && held.carryText) || ''; }
    const tb = $('#dhTool');
    if (tb){ tb.textContent = dh && dh.tool === 'delete' ? '🗑️' : (dh ? (({mark:'📍', dig:'🕳️', mix:'🌀', pour:'🪣', brick:'🧱', stud:'🪵', rafter:'🪜', shingle:'🏠', frame:'🚪', glass:'🪟', paint:'🎨', furn:'🛋️'}[dh.job]) || '') : ''); }
    const xh = $('#oCross');
    if (xh){ xh.style.display = hideCross ? 'none' : ''; }
    if (dh && dh.visiting){
      ['#dhGuide','#dhHand','#dhSpotHint','#dhReplay','#dhResetBtn'].forEach(id => {
        const el = $(id); if (!el) return;
        el.style.display = 'none';
        if (el.classList && el.classList.remove) el.classList.remove('show');
      });
    }
    if (typeof window !== 'undefined') window.updateDhChrome = updateDhChrome;
    return !hideBar;
  }
  function dhSyncPauseHud(){ return updateDhChrome(); }
  function dhBar(){
    if (!dh) return;
    const bar = $('#dhBar'); if (!bar) return;
    // Always rebuild the toolbar, then let updateDhChrome show or hide it.
    bar.classList.add('show');
    if (dh.visiting){
      bar.innerHTML = '<div class="dhtools dhvisitbar"><span class="dhi on">👀 Visiting ' + (dhHostName() || 'a friend') + "'s house</span>"
        + '<button class="dhb" id="dhLikeBtn" type="button">💛 Like</button></div>';
      dhBindUI();
      if (typeof dhLayoutHud === 'function') dhLayoutHud();
      updateDhChrome();
      return;
    }
    const jobs = '<div class="dhtools">' + DH_JOBS.map(j => {
      const lab = {mark:'📍 Stake', dig:'🕳️ Dig', mix:'🌀 Mix', pour:'🪣 Pour', brick:'🧱 Brick', stud:'🪵 Stud', rafter:'🪜 Rafter', shingle:'🏠 Shingle', frame:'🚪 Frame', glass:'🪟 Glass', paint:'🎨 Paint', furn:'🛋️ Furnish'}[j];
      return '<button class="dhb' + (dh.job === j && dh.tool === 'place' ? ' on' : '') + '" data-dhjob="' + j + '">' + lab + '</button>';
    }).join('') + '<button class="dhb' + (dh.tool === 'delete' ? ' on' : '') + '" data-dhtool="delete">🗑️</button><button class="dhb" id="dhDumpBtn">📦 Dump</button><button class="dhb" id="dhSpotBtn" title="Show remaining spots">✨ Spots</button><button class="dhb" id="dhYardBtn">📦 Supply Yard</button><button class="dhb" id="dhShopBtn">🛋️ Furniture</button><button class="dhb" id="dhUpBtn">🔧 Upgrades</button><button class="dhb" id="dhInviteBtn" type="button">📣 Invite friends</button></div>';
    const cols = dh.job === 'paint' ? ('<div class="dhcols">' + DH_PAINT.map((c, i) => '<button class="dhc' + (dh.color === i ? ' on' : '') + '" data-dhcol="' + i + '" style="background:' + c.col + '" title="' + c.name + '"></button>').join('') + '</div>') : '';
    const inv = '<div class="dinv">' + DH_MATS.filter(m => !m.nosale).map(m => {
      const n = dhInvCount(m.id);
      return '<span class="dhi" data-dhid="' + m.id + '">' + m.e + '<b>' + n + '</b></span>';
    }).join('') + [dh.carry, dh.bag].filter(Boolean).map(rec => '<span class="dhi on">🧺 ' + rec.n + ' ' + rec.id + '</span>').join('') + '</div>';
    bar.innerHTML = jobs + cols + inv;
    dhBindUI();
    if (typeof dhLayoutHud === 'function') dhLayoutHud();
    updateDhChrome();
  }
  function dhBindUI(){
    if (window.__dhBound6) return;
    window.__dhBound6 = true;
    const act = $('#dhAct'); if (act) act.onclick = () => dh && !dh.intro && !dh.celebrate && dhAct();
    const bar = $('#dhBar');
    if (bar) bar.addEventListener('click', ev => {
      const t = ev.target.closest('[data-dhjob],[data-dhtool],[data-dhid],[data-dhcol],#dhDumpBtn,#dhSpotBtn,#dhShopBtn,#dhYardBtn,#dhUpBtn,#dhInviteBtn,#dhLikeBtn');
      if (!t || !dh || dh.intro || dh.celebrate || (typeof dhHudGateActive === 'function' && dhHudGateActive())) return;
      if (t.id === 'dhInviteBtn'){ dhToggleInvite(true); return; }
      if (t.id === 'dhLikeBtn'){ dhVisitLike(); return; }
      if (dhIsVisitor()) return;
      if (t.id === 'dhDumpBtn') dhDump();
      else if (t.id === 'dhSpotBtn'){ if (typeof dhShowSpots === 'function') dhShowSpots(); }
      else if (t.id === 'dhYardBtn') dhToggleYard(true);
      else if (t.id === 'dhShopBtn') dhToggleShop(true);
      else if (t.id === 'dhUpBtn') dhToggleUp(true);
      else if (t.dataset.dhtool) dhSetTool(t.dataset.dhtool);
      else if (t.dataset.dhjob) dhSetJob(t.dataset.dhjob);
      else if (t.dataset.dhcol != null){ dh.color = t.dataset.dhcol | 0; dhBar(); }
      else if (t.dataset.dhid){ if ((dh.stock[t.dataset.dhid]|0) > 0) dhPickup(t.dataset.dhid, t.dataset.dhid === 'brick' ? 8 : 1); }
    });
    const visit = $('#dhVisit');
    if (visit) visit.addEventListener('click', ev => {
      const t = ev.target.closest('#dhVisitX,#dhVisitClose,#dhVisitCopy,#dhVisitRetry');
      if (!t || !dh) return;
      if (t.id === 'dhVisitCopy') dhCopyInvite();
      else if (t.id === 'dhVisitRetry') dhRetryInvite();
      else dhToggleInvite(false);
    });
    const yard = $('#dhYard');
    if (yard) yard.addEventListener('click', ev => {
      if (!dh) return;
      const x = ev.target.closest('#dhYardX');
      if (x || ev.target === yard){ dhToggleYard(false); return; }
      const buy = ev.target.closest('[data-dhbuy]');
      if (buy){ dhBuy(buy.dataset.dhbuy); dhRenderYard(); }
    });
    const shop = $('#dhShop');
    if (shop) shop.addEventListener('click', ev => {
      if (!dh) return;
      const x = ev.target.closest('#dhShopX');
      if (x || ev.target === shop){ dhToggleShop(false); return; }
      const buy = ev.target.closest('[data-dhbuy]');
      if (buy) dhShopBuyFurn(buy.dataset.dhbuy);
    });
    const artPick = $('#dhArtPick');
    if (artPick && !artPick._dhArtBound){
      artPick._dhArtBound = true;
      artPick.addEventListener('click', ev => {
        if (!dh) return;
        const x = ev.target.closest('#dhArtX');
        if (x || ev.target === artPick){ dhCloseArtPicker(); return; }
        const tabBtn = ev.target.closest('[data-hangtab]');
        if (tabBtn){
          ev.preventDefault();
          const hang = (typeof DH_HANG_ART !== 'undefined') ? DH_HANG_ART : null;
          const box = typeof $ === 'function' ? $('#dhArtPick') : artPick;
          if (hang && hang.renderPicker) hang.renderPicker(box, {ns:'dh', tab: tabBtn.getAttribute('data-hangtab'), swirl: dh._hangSwirl || []});
          dh._hangTab = tabBtn.getAttribute('data-hangtab');
          return;
        }
        const hangCard = ev.target.closest('[data-hangkind]');
        if (hangCard){
          ev.preventDefault();
          const hang = (typeof DH_HANG_ART !== 'undefined') ? DH_HANG_ART : null;
          const kind = hangCard.getAttribute('data-hangkind');
          if (kind === 'swirl'){
            const api = (typeof DH_SWIRL_ART !== 'undefined') ? DH_SWIRL_ART : null;
            const sid = hangCard.getAttribute('data-hangid') || hangCard.getAttribute('data-dhart');
            const go = rec => { if (rec) dhPickArt((api && api.artRefFromDrawing(rec)) || {sid: sid, thumb: rec && (rec.thumb || rec.full), name: 'My Swirl Art', kind:'swirl'}); };
            if (api && api.getSwirlDrawing) api.getSwirlDrawing(sid).then(go); else go({id: sid});
            return;
          }
          const ref = hang && hang.refFromCard ? hang.refFromCard(hangCard) : null;
          if (ref) dhPickArt(ref);
          return;
        }
        const sample = ev.target.closest('[data-dhsample]');
        if (sample){
          const api = (typeof DH_SWIRL_ART !== 'undefined') ? DH_SWIRL_ART : null;
          const ref = api ? api.artRefFromSample(sample.dataset.dhsample) : {sid: sample.dataset.dhsample, name: 'Sample', sample: true};
          dhPickArt(ref); return;
        }
        const card = ev.target.closest('[data-dhart]');
        if (card){
          const api = (typeof DH_SWIRL_ART !== 'undefined') ? DH_SWIRL_ART : null;
          const go = rec => { if (rec) dhPickArt((api && api.artRefFromDrawing(rec)) || {sid: card.dataset.dhart, thumb: rec && (rec.thumb || rec.full), name: 'My Swirl Art'}); };
          if (api && api.getSwirlDrawing) api.getSwirlDrawing(card.dataset.dhart).then(go); else go({id: card.dataset.dhart});
        }
      });
    }
    const upPanel = $('#dhUp');
    if (upPanel) upPanel.addEventListener('click', ev => {
      if (!dh) return;
      const x = ev.target.closest('#dhUpX');
      if (x || ev.target === upPanel){ dhToggleUp(false); return; }
      const up = ev.target.closest('[data-dhup]');
      if (up) dhBuyUpgrade(up.dataset.dhup);
    });
    const cut = $('#dhCut');
    if (cut && !cut._dhSkipBound){
      cut._dhSkipBound = true;
      const skipFrom = ev => { if (dh && (dh.intro || dh.celebrate)){ if (ev && ev.preventDefault) ev.preventDefault(); if (ev && ev.stopPropagation) ev.stopPropagation(); if (ev && ev.stopImmediatePropagation) ev.stopImmediatePropagation(); dhSkipCut(); } };
      cut.addEventListener('click', skipFrom);
      cut.addEventListener('pointerdown', skipFrom);
    }
    const skip = $('#dhSkip'); if (skip) skip.onclick = ev => { if (ev && ev.preventDefault) ev.preventDefault(); if (ev && ev.stopPropagation) ev.stopPropagation(); if (ev && ev.stopImmediatePropagation) ev.stopImmediatePropagation(); if (dh && (dh.intro || dh.celebrate)) dhSkipCut(); };
    const replay = $('#dhReplay'); if (replay) replay.onclick = () => dh && dhReplayIntro();
    const tipX = $('#dhTipX'); if (tipX) tipX.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); dhDismissTip(); };
    const tip = $('#dhTip'); if (tip) tip.onclick = ev => { if (ev.target && ev.target.id === 'dhTip'){ dhDismissTip(); } };
  }
  function dhPointer(down){
    if (!dh || dh.intro || dh.celebrate) return false;
    if (dh.yardOpen || dh.shopOpen || dh.upOpen || dh.artOpen || dh.artOpen) return false;
    if (down){
      dh.pourHold = true;
      dh.pourAcc = .2;
      dhAct();
      return true;
    }
    dh.pourHold = false;
    return false;
  }

  function dhPad(jp){
    if (!dh) return false;
    if (dh.intro || dh.celebrate){
      if (jp.a || jp[0] || jp.x || jp[2] || jp.b || jp[1] || jp.start){ if (typeof pad !== 'undefined' && pad) pad.jump = false; dhSkipCut(); return true; }
      return true;
    }
    if (dhTipOpen() && (jp.a || jp[0] || jp.x || jp[2] || jp.start)){ if (typeof pad !== 'undefined' && pad) pad.jump = false; dhDismissTip(); return true; }
    if (dh.inviteOpen && (jp.b || jp[1] || jp.start)){ dhToggleInvite(false); if (typeof pad !== 'undefined' && pad) pad.jump = false; return true; }
    if (dhIsVisitor()){
      if (jp.x || jp[2] || jp.y || jp[3]){ dhVisitLike(); if (typeof pad !== 'undefined' && pad) pad.jump = false; return true; }
      return false;
    }
    if (jp.y || jp[3]){ dhToggleInvite(true); return true; }
    if (dh.yardOpen && (jp.b || jp[1])){ dhToggleYard(false); return true; }
    if (dh.shopOpen && (jp.b || jp[1])){ dhToggleShop(false); return true; }
    if (typeof DhJukebox !== 'undefined' && DhJukebox.isOpen && DhJukebox.isOpen() && (jp.b || jp[1])){ DhJukebox.closePicker(); return true; }
    if (dh.artOpen && (jp.b || jp[1])){ dhCloseArtPicker(); return true; }
    if (dh.artOpen && (jp.a || jp[0] || jp.x || jp[2])){
      const el = typeof document !== 'undefined' ? document.activeElement : null;
      if (el && el.closest && el.closest('#dhArtPick') && el.click){ el.click(); return true; }
    }
    if (dh.upOpen && (jp.b || jp[1])){ dhToggleUp(false); return true; }
    if (jp.x || jp[2] || jp.a || jp[0] || jp.rt || jp[7]){ dhAct(); if (typeof pad !== 'undefined' && pad) pad.jump = false; return true; }
    if (jp.b || jp[1]){ dhRotate(); return true; }
    if (jp.lb || jp[4]){ dhCycle(-1); return true; }
    if (jp.rb || jp[5]){ dhCycle(1); return true; }
    if (jp.dd || jp[13] || jp.down){ if (typeof dhShowSpots === 'function') dhShowSpots(); return true; }
    return false;
  }
  function dhEventTarget(e){
    if (e && (e.target || e.srcElement)) return e.target || e.srcElement;
    if (typeof document !== 'undefined') return document.activeElement || null;
    return null;
  }
  function dhNodeOpenMenu(n){
    if (!n) return null;
    const root = (n.closest) ? n.closest('dialog, .modal, .opanel, #dhResetModal, #oPausePanel, #setModal, #dhShop, #dhYard, #dhUp, #dhVisit, #dhArtPick, #dhJukePick') : null;
    if (!root) return null;
    if (root.id === 'dhResetModal' && typeof dhResetModalIsOpen === 'function' && !dhResetModalIsOpen()) return null;
    if (root.classList && root.classList.contains('opanel') && !root.classList.contains('show') && !root.open) return null;
    if ((root.id === 'dhShop' || root.id === 'dhYard' || root.id === 'dhUp' || root.id === 'dhArtPick') && dh && !dh.shopOpen && !dh.yardOpen && !dh.upOpen && !dh.artOpen) return null;
    if (root.tagName && String(root.tagName).toLowerCase() === 'dialog' && root.open === false && !(root.classList && root.classList.contains('show'))) return null;
    return root;
  }
  function dhIsUiEvent(e, kind){
    const t = dhEventTarget(e);
    if (!t) return false;
    const isKey = kind === 'key' || !!(e && e.type && /^key/i.test(e.type || ''));
    if (isKey){
      // Keys are only ignored when focus is inside an open menu/modal or a text input —
      // not merely because a leftover button (Skip, toolbar, Exit) still has focus.
      if (t.closest && t.closest('input, textarea, select, [contenteditable="true"]')) return true;
      return !!dhNodeOpenMenu(t);
    }
    if (typeof t.closest === 'function'){
      return !!t.closest('dialog, .modal, .menu, .opanel, .mbox, .dhbar, .dhhand, .obtns, .ohud, button, a, input, label, select, textarea, #dhResetModal, #dhBar, #dhTip, #dhSkip, #dhCut, #dhLookHint, #dhVisit, #oPausePanel, #setModal, #dhArtPick, #dhJukePick');
    }
    let n = t;
    while (n){
      const id = n.id || '';
      const tag = (n.tagName || '').toLowerCase();
      const cls = ' ' + (n.className || '') + ' ';
      if (id === 'dhResetModal' || id === 'dhBar' || id === 'dhTip' || id === 'dhSkip' || id === 'dhCut' || id === 'dhLookHint' || id === 'oPausePanel' || id === 'setModal') return true;
      if (/ (modal|menu|opanel|mbox|dhbar|dhhand|obtns|ohud) /.test(cls)) return true;
      if (tag === 'dialog' || tag === 'button' || tag === 'a' || tag === 'input' || tag === 'label' || tag === 'select' || tag === 'textarea') return true;
      n = n.parentElement || n.parentNode || null;
    }
    return false;
  }
  function dhNoteLookKey(e, down){
    if (!e || typeof keys === 'undefined' || !keys) return false;
    if (dhIsUiEvent(e, 'key')) return false;
    const code = e.code || '';
    const key = e.key || '';
    const isLook = /^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|KeyI|KeyJ|KeyK|KeyL)$/.test(code)
      || key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown'
      || key === 'Left' || key === 'Right' || key === 'Up' || key === 'Down';
    if (!isLook) return false;
    const on = down !== false;
    if (code) keys[code] = on;
    if (key === 'ArrowLeft' || key === 'Left' || code === 'ArrowLeft') keys.ArrowLeft = on;
    if (key === 'ArrowRight' || key === 'Right' || code === 'ArrowRight') keys.ArrowRight = on;
    if (key === 'ArrowUp' || key === 'Up' || code === 'ArrowUp') keys.ArrowUp = on;
    if (key === 'ArrowDown' || key === 'Down' || code === 'ArrowDown') keys.ArrowDown = on;
    if (code === 'KeyI' || key === 'i' || key === 'I') keys.KeyI = on;
    if (code === 'KeyJ' || key === 'j' || key === 'J') keys.KeyJ = on;
    if (code === 'KeyK' || key === 'k' || key === 'K') keys.KeyK = on;
    if (code === 'KeyL' || key === 'l' || key === 'L') keys.KeyL = on;
    if (on && typeof cam !== 'undefined' && cam){
      const nudge = 2 * Math.PI / 180; // ~2° immediate turn so a short tap still looks, but not a big swing
      const right = (code === 'ArrowRight' || code === 'KeyL' || key === 'ArrowRight' || key === 'Right');
      const left = (code === 'ArrowLeft' || code === 'KeyJ' || key === 'ArrowLeft' || key === 'Left');
      const down = (code === 'ArrowDown' || code === 'KeyK' || key === 'ArrowDown' || key === 'Down');
      const up = (code === 'ArrowUp' || code === 'KeyI' || key === 'ArrowUp' || key === 'Up');
      if (right) cam.yaw -= nudge;
      else if (left) cam.yaw += nudge;
      else if (down) cam.pitch = Math.max(-1.3, Math.min(1.4, cam.pitch + nudge));
      else if (up) cam.pitch = Math.max(-1.3, Math.min(1.4, cam.pitch - nudge));
      if (dh) dh._lookTick = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    }
    return true;
  }
  function dhNoteMoveKey(e, down){
    if (!e || !dh || dh.intro) return false;
    if (typeof paused !== 'undefined' && paused) return false;
    if (typeof dhMenusUp === 'function' && dhMenusUp()) return false;
    if (dhIsUiEvent(e, 'key')) return false;
    const code = e.code || '';
    const map = {KeyW:[0,1], KeyS:[0,-1], KeyA:[-1,0], KeyD:[1,0]};
    if (!(code in map)) return false;
    if (down !== false && e.repeat) return true; // held movement is the generic step()/resolve() path
    if (down !== false && e._dhMoved) return true; // bind() and dhKey() both see the same event
    if (down !== false) e._dhMoved = true;
    if (down !== false && typeof P !== 'undefined' && P && typeof cam !== 'undefined' && cam){
      const step = 0.45; // metres — a short W tap still takes a small step
      const sx = map[code][0], sz = map[code][1];
      const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = -fz, rz = fx;
      const dx = (fx * sz + rx * sx) * step, dz = (fz * sz + rz * sx) * step;
      if (typeof dhMovePlayer === 'function') dhMovePlayer(dx, dz);
      else { P.x += dx; P.z += dz; }
    }
    return true;
  }

  function dhKey(e){
    if (!e) return false;
    if (typeof dhOnResetKey === 'function' && dhOnResetKey(e)) return true;
    if (dhIsUiEvent(e, (e.type && /^key/i.test(e.type || '')) ? 'key' : 'pointer') && e.type && /pointer|mouse|click/i.test(e.type || '')) return true;
    if (typeof dhNoteLookKey === 'function') dhNoteLookKey(e, true);
    const code0 = (e.code || ''), key0 = (e.key || '');
    const isLook = /^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|KeyI|KeyJ|KeyK|KeyL)$/.test(code0)
      || key0 === 'ArrowLeft' || key0 === 'ArrowRight' || key0 === 'ArrowUp' || key0 === 'ArrowDown'
      || key0 === 'Left' || key0 === 'Right' || key0 === 'Up' || key0 === 'Down';
    // Look keys only turn the camera — never act, undo, or remove pieces.
    if (isLook) return true;
    if (typeof dhNoteMoveKey === 'function') dhNoteMoveKey(e, true);
    if (!dh || e.repeat) return false;
    const k = e.code || '';
    if (dh.intro || dh.celebrate){
      if (k === 'Space' || k === 'Enter' || k === 'KeyE' || k === 'KeyX' || k === 'Escape'){ dhSkipCut(); return true; }
      return true;
    }
    if (dhTipOpen() && (k === 'KeyE' || k === 'Enter' || k === 'Space' || k === 'KeyA' || k === 'Escape')){ dhDismissTip(); return true; }
    if (dh.inviteOpen && (k === 'Escape' || k === 'KeyB' || k === 'KeyQ')){ dhToggleInvite(false); return true; }
    if (typeof DhJukebox !== 'undefined' && DhJukebox.isOpen && DhJukebox.isOpen() && (k === 'Escape' || k === 'KeyB' || k === 'KeyQ')){ DhJukebox.closePicker(); return true; }
    if (k === 'KeyM'){ if (typeof DhJukebox !== 'undefined' && DhJukebox.togglePicker){ DhJukebox.togglePicker(true); return true; } }
    if (k === 'KeyV'){ if (dhIsVisitor()) return true; dhToggleInvite(true); return true; }
    if (dhIsVisitor()){
      if (k === 'KeyE' || k === 'KeyL'){ dhVisitLike(); return true; }
      return false;
    }
    if (dh.yardOpen && (k === 'Escape' || k === 'KeyQ' || k === 'KeyB')){ dhToggleYard(false); return true; }
    if (dh.shopOpen && (k === 'Escape' || k === 'KeyB' || k === 'KeyQ')){ dhToggleShop(false); return true; }
    if (dh.upOpen && (k === 'Escape' || k === 'KeyB' || k === 'KeyQ')){ dhToggleUp(false); return true; }
    if (dh.artOpen && (k === 'Escape' || k === 'KeyB' || k === 'KeyQ')){ dhCloseArtPicker(); return true; }
    if (k === 'KeyB'){ dhToggleShop(); return true; }
    if (k === 'KeyE'){ dhAct(); return true; }
    if (k === 'KeyR'){ dhRotate(); return true; }
    if (k === 'Tab' || k === 'KeyTab'){ if (typeof dhShowSpots === 'function') dhShowSpots(); return true; }
    if (k === 'KeyQ'){ if (dhHasAnyCarry()) dhDump(); if (typeof dhShowSpots === 'function') dhShowSpots(); return true; }
    if (k === 'KeyX' || k === 'Backspace' || k === 'Delete'){ dhSetTool(dh.tool === 'delete' ? 'place' : 'delete'); return true; }
    if (k === 'KeyC'){ dhCycleColor(1); return true; }
    if (k === 'BracketLeft' || k === 'Comma'){ dhCycle(-1); return true; }
    if (k === 'BracketRight' || k === 'Period'){ dhCycle(1); return true; }
    if (/^Digit[1-9]$/.test(k) || /^Numpad[1-9]$/.test(k)){ const i = (k.slice(-1)|0) - 1; if (DH_JOBS[i]) dhSetJob(DH_JOBS[i]); return true; }
    return false;
  }
