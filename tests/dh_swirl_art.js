// GB-12: hang Swirl Paint art in the Dream House.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const artSrc = fs.readFileSync(path.join(ROOT, 'dev/dreamhouse/swirlart.js'), 'utf8');
const dhSrc = fs.readFileSync(path.join(ROOT, 'dev/dreamhouse/dreamhouse.js'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const mc = fs.readFileSync(path.join(ROOT, 'dev/controls/mode_controls.js'), 'utf8');
const ART = require(path.join(ROOT, 'dev/dreamhouse/swirlart.js'));

function V(){ const o = {x:0,y:0,z:0, set(x,y,z){ this.x=x; this.y=y; this.z=z; return this; }, setScalar(){ return this; }, multiplyScalar(){ return this; }, copy(v){ if(v){ this.x=v.x; this.y=v.y; this.z=v.z; } return this; } }; return o; }
function O(){ const o = {position: V(), rotation: V(), scale: V(), visible: true, children: [], material: {color: {set(){}, r:1,g:1,b:1}, opacity:1, transparent:false}, userData: {}, parent: null, matrix: {}, instanceMatrix: {setUsage(){}, needsUpdate:false}, count:0, add(c){ this.children.push(c); if (c) c.parent = this; return c; }, remove(c){ this.children = this.children.filter(x => x !== c); if (c) c.parent = null; }, copy(){ return this; }, clone(){ return O(); }, updateMatrix(){}, setMatrixAt(){}, getWorldPosition(v){ if (v&&v.set) v.set(this.position.x,this.position.y,this.position.z); return v||this.position; }, getWorldDirection(v){ if (v&&v.set) v.set(0,0,-1); return v||{x:0,y:0,z:-1}; } }; return o; }

function world(store0, opts){
  const store = Object.assign({}, store0 || {}), els = {};
  const solids = [];
  const ctx = {
    console, Math, JSON, Object, Array, Set, Number, String, Date, isFinite, parseInt, parseFloat,
    document: {createElement(){ return {className:'', innerHTML:'', width:0, height:0, onclick:null, dataset:{}, style:{}, classList:{add(){},remove(){},contains(){return false;},toggle(){}}, getContext(){ return null; }, setAttribute(){}, addEventListener(){}, blur(){}, appendChild(){}, querySelector(){ return null; }, querySelectorAll: () => []}; }, querySelector(){ return null; }, getElementById(){ return null; }},
    THREE: new Proxy({}, {get: (_, name) => function(...args){
      const o = O();
      if (name === 'Vector3'){ o.x = args[0]||0; o.y = args[1]||0; o.z = args[2]||0; o.set = function(x,y,z){ this.x=x; this.y=y; this.z=z; return this; }; }
      if (name === 'Color'){ o.set = function(){ return this; }; o.r=1; }
      if (name === 'MeshLambertMaterial' || name === 'MeshBasicMaterial' || name === 'LineBasicMaterial'){ o.color = {set(){}}; o.transparent = !!(args[0]&&args[0].transparent); }
      if (name === 'BoxGeometry' || name === 'EdgesGeometry'){ o.parameters = {width: args[0]||1, height: args[1]||1, depth: args[2]||1}; }
      if (name === 'Mesh' || name === 'LineSegments'){ o.geometry = args[0]; if (args[1]) o.material = args[1]; }
      if (name === 'CanvasTexture'){ o.needsUpdate = true; }
      return o;
    }}),
    scene: {add(){}, remove(){}, background: null, fog: null},
    load: (k, d) => k in store ? JSON.parse(store[k]) : d,
    save: (k, v) => { store[k] = JSON.stringify(v); },
    $: id => els[id] || (els[id] = {id: String(id).replace(/^#/,''), textContent: '', innerHTML: '', style: {}, dataset: {}, classList: {add(){}, remove(){}, contains(){ return false; }, toggle(){}}, appendChild(){}, querySelector(){ return {style: {}, textContent: '', focus(){}}; }, querySelectorAll: () => [], setAttribute(){}, removeAttribute(){}, addEventListener(){}, blur(){}, focus(){}, onclick: null, closest: () => null}),
    plat: (x,y,z,w,d,col,h) => { const m = O(); m.position.set(x,y,z); solids.push({mesh: m, hw:(w||1)/2, hh:(h||.4)/2, hd:(d||1)/2, active:true}); return {mesh:m}; },
    confetti(){}, SND: {coin(){}, cp(){}, win(){}, jump(){}}, store,
    setCoins: n => { ctx.coins = n; }, banner: t => ctx.banners.push(t),
    banners: [], coins: (opts && opts.coins) || 20, runCoins: 0, running: true, paused: false, choosing: false, worldT: 0, mode: 'dreamhouse',
    P: {x: 0, y: .05, z: 0, face: 0, vx: 0, vy: 0, vz: 0, onGround: true}, pad: {on: false}, touchUI: false, keys: {},
    cam: {yaw: Math.PI, pitch: .34, dist: 12}, tipTimer: 0, mp: {on: false},
    checkpoints: [], solids, label: () => O(), shade: (c) => c, els,
    window: {__dhBound: false}, location: {hash: (opts && opts.hash) || ''}
  };
  ctx.window = ctx;
  ctx.window.location = ctx.location;
  ctx.Image = function(){ this.onload = null; this.src = ''; };
  vm.createContext(ctx);
  const expose = `\n;globalThis.A = {get dh(){ return dh; }, buildDreamHouse, dreamhouseEnter, dreamhouseUpdate, dhHangArt, dhOpenArtPicker, dhCloseArtPicker, dhPickArt, dhArtWorld, dhCanHangArtHere, dhAimArtRec, dhIsWallFurn, dhFloorFurnIds, dhFurnIds, dhShopBuyFurn, dhPay, dhSerialize, dhSave, dhPut, dhMeshFor, dhWorldRec, dhCheckGoals, dhSkipIntro, dhSkipCut, dhKey, DH_MATS, DH_PARTS, DH_KEY, DH_GOALS, DH_VER, dhFootWorld, dhAct, dhActPrompt};`;
  vm.runInContext(artSrc + '\n' + dhSrc + expose, ctx);
  return ctx;
}

function enterDone(W){
  // finished house, intro already seen, cut already seen
  const raw = W.A.dhTestV7DoneRaw ? null : null;
}

test('Swirl Paint library schema and sample paintings are documented', () => {
  assert.equal(ART.SWIRL_DB, 'swirlPaintLibrary');
  assert.equal(ART.SWIRL_STORE, 'drawings');
  assert.equal(ART.SWIRL_ART_KIND, 'swirlart');
  assert.equal(ART.SWIRL_SAMPLES.length, 3);
  ART.SWIRL_SAMPLES.forEach(s => {
    assert.ok(s.id && s.name && s.emoji);
    assert.match(s.id, /^sample-/);
    assert.doesNotMatch(s.name + s.id, /disney|pokemon|barbie|mario|nintendo|fortnite/i);
  });
  const ref = ART.artRefFromDrawing({id:'abc-1', when:1, thumb:'data:image/png;base64,aaa', full:'data:image/jpeg;base64,bbb'});
  assert.equal(ref.sid, 'abc-1');
  assert.ok(ref.thumb);
  assert.equal(ART.isSampleId('sample-sunny'), true);
  assert.equal(ART.isSampleId('playtest-tessa-1'), false);
});

test('test drawings can be listed without IndexedDB and resolve a fallback thumb', async () => {
  ART.setSwirlDrawingsForTest([{id:'t1', when: 50, thumb:'data:image/png;base64,THUMB', name:'Sky'}]);
  const all = await ART.listSwirlDrawings();
  assert.equal(all.length, 1);
  assert.equal(all[0].id, 't1');
  const row = await ART.getSwirlDrawing('t1');
  assert.equal(row.thumb, 'data:image/png;base64,THUMB');
  const src = await ART.resolveArtSrc({sid:'missing-id', thumb:'data:image/png;base64,FALLBACK'});
  assert.equal(src, 'data:image/png;base64,FALLBACK');
  ART.setSwirlDrawingsForTest(null);
});

test('the framed painting is a free Dream House wall item and is wired in the page', () => {
  const W = world();
  W.A.buildDreamHouse(); W.A.dreamhouseEnter();
  if (W.A.dh && W.A.dh.intro) W.A.dhSkipIntro();
  const item = W.A.DH_MATS.find(m => m.id === 'swirlart');
  assert.ok(item);
  assert.equal(item.cost, 0);
  assert.equal(item.furn, true);
  assert.equal(item.free, true);
  assert.equal(item.wall, true);
  assert.equal(item.name, 'Framed Painting');
  assert.ok(W.A.dhIsWallFurn('swirlart'));
  assert.ok(!W.A.dhIsWallFurn('sofa'));
  assert.ok(W.A.dhFloorFurnIds().includes('sofa'));
  assert.ok(!W.A.dhFloorFurnIds().includes('swirlart'));
  assert.ok(W.A.dhFurnIds().includes('swirlart'));
  assert.match(html, /id="dhArtPick"/);
  assert.match(html, /Hang Swirl Art/);
  assert.match(html, /swirl-paint\//);
  assert.ok(html.includes(artSrc.replace(/\n$/, '')), 'dev/dreamhouse/swirlart.js appears verbatim in index.html');
  assert.match(mc, /hang or change Swirl Paint art/);
  assert.match(html, /hang or change Swirl Paint art/);
});

test('buying a frame is free and hanging art does not touch the coin wallet', () => {
  const W = world();
  W.A.buildDreamHouse(); W.A.dreamhouseEnter();
  if (W.A.dh.intro) W.A.dhSkipIntro();
  const bank0 = W.A.dh.bank, coins0 = W.coins;
  assert.equal(W.A.dhPay(0), true);
  assert.equal(W.A.dh.bank, bank0);
  const ok = W.A.dhShopBuyFurn('swirlart');
  assert.ok(ok);
  assert.equal(W.A.dh.bank, bank0);
  assert.equal(W.coins, coins0);
  assert.ok(((W.A.dh.stock.swirlart|0) >= 1) || (W.A.dh.carry && W.A.dh.carry.id === 'swirlart'));
});

test('a painting hangs on an interior wall, is visible in the mesh, and persists in a new optional rec field', () => {
  const W = world({
    rubloxDreamHouse: JSON.stringify({
      ver: 7, introSeen: true, granted: true, coins: 40, doneCutSeen: true,
      pieces: (function(){
        // use the v7 done fixture by booting then replacing — pieces filled after enter with hash
        return [];
      })(),
      stock: {}, goals: {marked:1,slab:1,course:1,walls:1,rafters:1,roof:1,openings:1,glaze:1,paint:1,furnish:1},
      upgrades: {}, tipsSeen: {}, legacyHouse: false
    })
  }, {hash: '#dhtest=v6inside'});
  W.location.hash = '#dhtest=v6inside';
  W.A.buildDreamHouse(); W.A.dreamhouseEnter();
  if (W.A.dh.intro) W.A.dhSkipIntro();
  if (W.A.dh.celebrate && W.A.dhSkipCut) W.A.dhSkipCut();
  // Ensure there is a house shell so hang is allowed
  if (!(W.A.dh.pieces[0]||[]).some(a => a[0]==='brick' || a[0]==='paint')){
    const raw = W.A.dh; // fallback: inject a slab+bricks+paint
    const recs = [['slab', 3, 0, 3, 0, 0]];
    for (let face=0; face<4; face++) for (let c=0;c<6;c++) for (let k=0;k<4;k++) recs.push(['brick', 0, c, k, face, 0]);
    recs.push(['paint',0,0,0,2,1]);
    recs.forEach(r => W.A.dhPut(0, r, true));
  }
  const coins0 = W.coins;
  const ref = ART.artRefFromSample('sample-sunny');
  const rec = W.A.dhHangArt(0, 2, 1, ref, true);
  assert.ok(rec);
  assert.equal(rec[0], 'swirlart');
  assert.equal(rec[4], 2);
  assert.equal(rec[6].sid, 'sample-sunny');
  assert.equal(W.coins, coins0);
  const hung = (W.A.dh.pieces[0]||[]).filter(a => a[0]==='swirlart');
  assert.equal(hung.length, 1);
  const mesh = W.A.dhMeshFor(rec, 0);
  assert.ok(mesh);
  assert.ok(mesh.userData && mesh.userData.artPanel);
  const pos = W.A.dhWorldRec(0, rec);
  assert.ok(pos && typeof pos.y === 'number' && pos.y > 1);
  // interior of back wall: z should be inside the footprint
  const foot = W.A.dhFootWorld(0);
  assert.ok(pos.z < foot.z1 && pos.z > foot.z0, {pos, foot});
  const pieces = W.A.dhSerialize(0);
  const savedArt = (pieces||[]).find(a => a[0]==='swirlart');
  assert.ok(savedArt && savedArt[6] && savedArt[6].sid === 'sample-sunny');
  // Fixture hashes block auto-persist; build a plain save so a reload still sees the art.
  const saved = {ver: 7, introSeen: true, granted: true, coins: W.A.dh.bank, doneCutSeen: true, pieces, stock: Object.assign({}, W.A.dh.stock), goals: Object.assign({}, W.A.dh.goals), upgrades: {}, tipsSeen: {}, legacyHouse: false};

  const W2 = world({rubloxDreamHouse: JSON.stringify(saved)}, {hash:''});
  W2.A.buildDreamHouse(); W2.A.dreamhouseEnter();
  if (W2.A.dh.intro) W2.A.dhSkipIntro();
  const again = (W2.A.dh.pieces[0]||[]).find(a => a[0]==='swirlart');
  assert.ok(again);
  assert.equal(again[6].sid, 'sample-sunny');
});

test('an existing Dream House save without art still loads, and hanging art does not count as furnish furniture', () => {
  const legacy = {
    ver: 7, introSeen: true, granted: true, coins: 55, doneCutSeen: true,
    pieces: [['slab',3,0,3,0,0],['sofa',3,0,3,0,0],['table',4,0,4,0,0]],
    stock: {sofa:0}, goals: {marked:1, slab:1, course:1, walls:1},
    upgrades: {}, tipsSeen: {}, legacyHouse: false
  };
  const W = world({rubloxDreamHouse: JSON.stringify(legacy)});
  W.A.buildDreamHouse(); W.A.dreamhouseEnter();
  if (W.A.dh.intro) W.A.dhSkipIntro();
  assert.ok(W.A.dh);
  assert.equal(W.A.DH_VER, 7);
  const kinds = (W.A.dh.pieces[0]||[]).map(a => a[0]);
  assert.ok(kinds.includes('sofa') && kinds.includes('table'));
  assert.ok(!kinds.includes('swirlart'));
  assert.equal(!!W.A.dh.goals.furnish, false);
  // add walls so hang is allowed, then hang 3 samples — furnish still incomplete (needs 3 floor pieces; we have 2)
  for (let face=0; face<4; face++) for (let c=0;c<6;c++) W.A.dhPut(0, ['brick', 0, c, 0, face, 0], true);
  W.A.dhHangArt(0, 2, 0, ART.artRefFromSample('sample-sunny'));
  W.A.dhHangArt(0, 2, 1, ART.artRefFromSample('sample-cat'));
  W.A.dhHangArt(0, 1, 0, ART.artRefFromSample('sample-swirl'));
  W.A.dhCheckGoals();
  assert.equal(!!W.A.dh.goals.furnish, false, 'free paintings must not complete the furnish goal');
});

test('a saved Swirl Paint drawing can be hung by id with a thumbnail fallback', async () => {
  ART.setSwirlDrawingsForTest([{id:'play-1', when: Date.now(), thumb:'data:image/png;base64,AAA', full:'data:image/jpeg;base64,BBB'}]);
  const W = world();
  W.A.buildDreamHouse(); W.A.dreamhouseEnter();
  if (W.A.dh.intro) W.A.dhSkipIntro();
  for (let face=0; face<4; face++) for (let c=0;c<6;c++) W.A.dhPut(0, ['brick', 0, c, 1, face, 0], true);
  const row = await ART.getSwirlDrawing('play-1');
  const rec = W.A.dhHangArt(0, 0, 0, ART.artRefFromDrawing(row));
  assert.ok(rec);
  assert.equal(rec[6].sid, 'play-1');
  assert.equal(rec[6].thumb, 'data:image/png;base64,AAA');
  ART.setSwirlDrawingsForTest(null);
  const src = await ART.resolveArtSrc(rec[6]);
  assert.equal(src, 'data:image/png;base64,AAA');
});
