/* ---------- Adopt a Pet 2: Starbright Sanctuary (GB-39) ----------
   A sequel to Adopt a Pet with its OWN WebGL renderer, scene and lights, so the upgraded realistic lighting
   (PBR materials, soft shadows, ACES tone mapping, sky + sun halo, fog, glowing lanterns) only exists inside
   Adopt a Pet 2. The rest of Rublox keeps its usual look. Save key: adoptAPet2V1 (optional, new). */
const AP2R = (typeof Adopt2Rules !== 'undefined') ? Adopt2Rules : (typeof window !== 'undefined' ? window.Adopt2Rules : null);
let ap2 = null;   // live session (null when closed)
function ap2Load(){ return AP2R.clean(load(AP2R.KEY, null)); }
function ap2Save(){ if (ap2) save(AP2R.KEY, ap2.s); }
function ap2Env(){ return {w: innerWidth, h: innerHeight, touch: !!(window.matchMedia && matchMedia('(pointer: coarse)').matches), cores: navigator.hardwareConcurrency || 4, mem: navigator.deviceMemory || 8}; }
function ap2Esc(t){ return String(t).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c])); }
/* ----- sounds: original little Web Audio blips ----- */
let ap2Ac = null;
function ap2Tone(freqs, opt){
  try {
    opt = opt || {};
    if (!ap2Ac) ap2Ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ap2Ac.state === 'suspended') ap2Ac.resume();
    const t0 = ap2Ac.currentTime + .01, g = ap2Ac.createGain(); g.connect(ap2Ac.destination); g.gain.value = 0;
    freqs.forEach((f, i) => {
      const o = ap2Ac.createOscillator(), og = ap2Ac.createGain(); o.type = opt.type || 'sine';
      const t = t0 + i * (opt.step || .09); o.frequency.setValueAtTime(f, t);
      if (opt.slide) o.frequency.exponentialRampToValueAtTime(f * opt.slide, t + (opt.len || .18));
      og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(opt.vol || .12, t + .015); og.gain.exponentialRampToValueAtTime(.0008, t + (opt.len || .22));
      o.connect(og); og.connect(ap2Ac.destination); o.start(t); o.stop(t + (opt.len || .22) + .05);
    });
  } catch (e){}
}
const AP2SND = {
  click: () => ap2Tone([660], {len: .07, vol: .06, type: 'triangle'}),
  adopt: () => ap2Tone([523, 659, 784, 1047, 1319], {step: .1, len: .35, vol: .1, type: 'triangle'}),
  munch: () => ap2Tone([220, 196, 233], {step: .12, len: .08, vol: .1, type: 'square'}),
  splash: () => ap2Tone([900, 600, 1200, 700], {step: .06, len: .12, vol: .07, slide: .5}),
  brush: () => ap2Tone([1400, 1500, 1350, 1450], {step: .11, len: .06, vol: .035, type: 'sawtooth'}),
  pop: () => ap2Tone([880], {len: .08, vol: .1, slide: 1.8}),
  boing: () => ap2Tone([300], {len: .3, vol: .1, slide: 2.4, type: 'triangle'}),
  love: () => ap2Tone([784, 988, 1175], {step: .12, len: .3, vol: .08}),
  grow: () => ap2Tone([523, 659, 784, 659, 784, 1047, 1319, 1568], {step: .09, len: .3, vol: .1, type: 'triangle'}),
  no: () => ap2Tone([330, 262], {step: .12, len: .14, vol: .06, type: 'triangle'})};

/* ----- DOM ----- */
function ap2Html(){
  return `<canvas id="ap2Cv"></canvas>
  <div class="ap2ui">
    <div class="ap2top"><div class="ap2title">🐾 Adopt a Pet 2 <small>Starbright Sanctuary</small></div><span class="ap2coins" id="ap2Coins">🪙 0</span>
      <button id="ap2MoodBtn" class="ap2btn" aria-label="Lighting mood">🌅</button><button id="ap2SetBtn" class="ap2btn" aria-label="Settings">⚙️</button><button id="ap2X" class="ap2btn ap2x" aria-label="Back to Rublox">✖</button></div>
    <div class="ap2zones" id="ap2Zones">${AP2R.ZONES.map(z => `<button class="ap2zone" data-zone="${z.id}">${z.emoji} <span>${z.name}</span></button>`).join('')}</div>
    <div class="ap2say" id="ap2Say" aria-live="polite"></div>
    <div class="ap2gap"></div>
    <div class="ap2bot">
      <div class="ap2card" id="ap2Card"></div>
      <div class="ap2acts" id="ap2Acts"></div>
    </div>
  </div>
  <div class="ap2panel" id="ap2Adopt" data-ap2="1"><div class="ap2box"><h2>🌼 Adoption Meadow</h2><div id="ap2AdoptBody"></div><div class="ap2row"><button class="ap2big gray" id="ap2AdoptX">↩️ Back</button></div></div></div>
  <div class="ap2panel" id="ap2Dress" data-ap2="1"><div class="ap2box"><h2>👗 Dress-Up Mirror</h2><div id="ap2DressBody"></div><div class="ap2row"><button class="ap2big green" id="ap2DressX">✔ Done</button></div></div></div>
  <div class="ap2panel" id="ap2Pets" data-ap2="1"><div class="ap2box"><h2>🐾 My Pets</h2><div id="ap2PetsBody"></div><div class="ap2row"><button class="ap2big gray" id="ap2PetsX">↩️ Back</button></div></div></div>
  <div class="ap2panel" id="ap2Set" data-ap2="1"><div class="ap2box"><h2>⚙️ Lights &amp; Graphics</h2><div id="ap2SetBody"></div><div class="ap2row"><button class="ap2big green" id="ap2SetX">✔ Done</button></div></div></div>
  <div class="ap2panel ap2game" id="ap2Game" data-ap2="1"><div class="ap2box"><h2 id="ap2GameT">🎾 Fetch!</h2><div id="ap2GameBody"></div><div class="ap2row"><button class="ap2big green" id="ap2GameGo">🎾 Throw!</button><button class="ap2big gray" id="ap2GameX">↩️ Stop</button></div></div></div>`;
}
function ap2El(id){ return document.getElementById(id); }
function ap2Panel(id, on){ const p = ap2El(id); if (p) p.classList.toggle('show', !!on); }
function ap2AnyPanel(){ return !!document.querySelector('#ap2 .ap2panel.show'); }
function ap2Say(msg, ms){ const el = ap2El('ap2Say'); if (!el) return; el.textContent = msg; el.classList.add('show'); clearTimeout(ap2Say._t); ap2Say._t = setTimeout(() => el.classList.remove('show'), ms || 3200); }

/* ----- open / close ----- */
function ap2Open(){
  if (ap2) return;
  if (typeof THREE === 'undefined' || !AP2R){ try { toast('🐾 Adopt a Pet 2 could not start here.'); } catch (e){} return; }
  let root = ap2El('ap2');
  if (!root){ root = document.createElement('div'); root.id = 'ap2'; root.className = 'ap2'; root.innerHTML = ap2Html(); document.body.appendChild(root); ap2Bind(root); }
  const s = ap2Load();
  ap2 = {s, root, zone: 'meadow', t: 0, yaw: 0, pitch: 0, busy: null, fx: [], pets: [], q: null, fps: [], down: 0, mood: null, game: null};
  try { const old = load('rubloxPets', null); const got = AP2R.setLegacy(s, !!(old && Array.isArray(old.pets) && old.pets.length)); if (got.length) setTimeout(() => ap2Say('💌 Your pals from Adopt a Pet sent a gift: 🐾 Classic Paw Tag!', 4200), 1600); } catch (e){}
  AP2R.todayRoll(s);
  root.classList.add('show'); document.documentElement.classList.add('ap2on');
  ap2Build();
  ap2Zone(s.pets.length ? 'cottage' : 'meadow', true);
  ap2Ui();
  if (!s.tut){ s.tut = 1; setTimeout(() => ap2Say('🧑‍🌾 Willa: “Welcome to Starbright Sanctuary! Three new friends are waiting in the Adoption Meadow.”', 5200), 400); }
  ap2Save();
  ap2.raf = requestAnimationFrame(ap2Loop);
}
function ap2Close(){
  if (!ap2) return;
  cancelAnimationFrame(ap2.raf); ap2Save();
  try { ap2.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach(x => { for (const k in x) if (x[k] && x[k].isTexture) x[k].dispose(); x.dispose(); }); }); } catch (e){}
  try { if (ap2.envRT) ap2.envRT.dispose(); ap2.renderer.dispose(); ap2.renderer.forceContextLoss(); } catch (e){}
  const root = ap2.root; ap2 = null;
  root.classList.remove('show'); root.querySelectorAll('.ap2panel').forEach(p => p.classList.remove('show'));
  const cv = ap2El('ap2Cv'); if (cv){ const n = document.createElement('canvas'); n.id = 'ap2Cv'; cv.replaceWith(n); }
  document.documentElement.classList.remove('ap2on');
}

/* ----- the realistic-lighting world (only in Adopt a Pet 2) ----- */
const AP2_ZYAW = {meadow: .35, spa: -.25, park: -1.25, cottage: Math.PI};
const AP2_ZPOS = {meadow: [-13, 0, 2], spa: [0, 0, -13], park: [13, 0, 2], cottage: [0, 0, 14]};
const AP2_MOODS = {
  golden:   {el: 13, az: -35, sun: '#ffb062', si: 2.5, hs: '#ffd7a6', hg: '#5f5233', hi: .75, top: '#4f74cf', hor: '#ffc283', fog: '#f0c193', fd: .011, exp: 1.08, lamp: .9, win: .9, halo: 1.25},
  sunny:    {el: 52, az: 25, sun: '#fff3df', si: 2.9, hs: '#cfe7ff', hg: '#5b7637', hi: .85, top: '#2f83e6', hor: '#cfe8ff', fog: '#cfe2f2', fd: .007, exp: 1.0, lamp: 0, win: .35, halo: .9},
  twilight: {el: 9, az: 150, sun: '#a9b8ff', si: .75, hs: '#6c6db8', hg: '#2b2440', hi: .5, top: '#17194a', hor: '#ff9fae', fog: '#4c4475', fd: .016, exp: 1.25, lamp: 2.2, win: 1.8, halo: .7}};
function ap2Lerp(a, b, k){
  const o = {}, C = THREE.Color;
  for (const key in a){ if (typeof a[key] === 'number') o[key] = a[key] + (b[key] - a[key]) * k; else o[key] = '#' + new C(a[key]).lerp(new C(b[key]), k).getHexString(); }
  return o;
}
function ap2Tex(w, h, draw){ const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return new THREE.CanvasTexture(c); }
function ap2Glow(col){ return ap2Tex(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, col); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }); }
function ap2Mat(o){
  const Q = AP2R.QUALITY[ap2.q];
  if (Q.physical) return new THREE.MeshPhysicalMaterial(o);
  const p = Object.assign({}, o); ['sheen', 'sheenColor', 'sheenRoughness', 'clearcoat', 'clearcoatRoughness', 'transmission', 'thickness', 'ior', 'iridescence', 'iridescenceIOR', 'specularIntensity'].forEach(k => delete p[k]);
  if (o.transmission){ p.transparent = true; p.opacity = Math.min(p.opacity || 1, .55); }
  return new THREE.MeshStandardMaterial(p);
}
function ap2Build(){
  const A = ap2, s = A.s, env = ap2Env();
  A.q = AP2R.quality(s, env);
  const Q = AP2R.QUALITY[A.q];
  const cv = ap2El('ap2Cv');
  const r = new THREE.WebGLRenderer({canvas: cv, antialias: Q.aa, powerPreference: 'high-performance'});
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, Q.pr));
  r.setSize(innerWidth, innerHeight, false);
  // colors stay in the same (legacy) color space as the rest of Rublox; ACES tone mapping gives the filmic look
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.shadowMap.enabled = true;
  r.shadowMap.type = Q.soft ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
  A.renderer = r;
  const sc = new THREE.Scene(); A.scene = sc;
  A.camera = new THREE.PerspectiveCamera(46, innerWidth / innerHeight, .1, 900);
  A.look = new THREE.Vector3(...AP2_ZPOS.meadow); A.lookTo = A.look.clone(); A.dist = 10; A.distTo = 10;
  // sky dome with a soft sun glow baked into the shader
  A.skyU = {top: {value: new THREE.Color()}, hor: {value: new THREE.Color()}, bot: {value: new THREE.Color('#3a3a2a')}, sunDir: {value: new THREE.Vector3(0, 1, 0)}, sunCol: {value: new THREE.Color()}};
  const skyM = new THREE.ShaderMaterial({uniforms: A.skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; uniform vec3 bot; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h > 0.0 ? mix(hor, top, pow(clamp(h, 0.0, 1.0), 0.55)) : mix(hor, bot, clamp(-h * 4.0, 0.0, 1.0)); float sd = max(dot(normalize(vP), normalize(sunDir)), 0.0); c += sunCol * (pow(sd, 18.0) * 0.55 + pow(sd, 900.0) * 3.0); gl_FragColor = vec4(c, 1.0); }'});
  A.sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), skyM); sc.add(A.sky);
  A.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({map: ap2Glow('rgba(255,236,190,.9)'), color: '#ffffff', blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true}));
  A.sunDisc.scale.set(46, 46, 1); sc.add(A.sunDisc);
  A.halo = new THREE.Sprite(new THREE.SpriteMaterial({map: ap2Glow('rgba(255,190,120,.35)'), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: .6}));
  A.halo.scale.set(170, 170, 1); sc.add(A.halo);
  A.hemi = new THREE.HemisphereLight('#fff', '#444', .7); sc.add(A.hemi);
  const sun = new THREE.DirectionalLight('#fff', 2.5); sun.castShadow = true;
  sun.shadow.mapSize.set(Q.shadow, Q.shadow); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = Q.soft ? 4 : 1;
  const cam = sun.shadow.camera; cam.left = -11; cam.right = 11; cam.top = 11; cam.bottom = -11; cam.near = 1; cam.far = 90;
  A.sun = sun; sc.add(sun); sc.add(sun.target);
  sc.fog = new THREE.FogExp2('#f0c193', .011);
  ap2World(Q);
  A.pets = []; s.pets.forEach((p, i) => ap2SpawnPet(i));
  ap2Pens();
  ap2ApplyMood(AP2_MOODS[s.settings.mood] || AP2_MOODS.golden, true);
  addEventListener('resize', ap2Resize);
}
function ap2Resize(){ if (!ap2) return; ap2.renderer.setSize(innerWidth, innerHeight, false); ap2.camera.aspect = innerWidth / innerHeight; ap2.camera.updateProjectionMatrix(); }
function ap2Rebuild(){ // quality change: fresh renderer (antialias can only be set at creation)
  if (!ap2) return; const keep = {zone: ap2.zone, yaw: ap2.yaw};
  cancelAnimationFrame(ap2.raf);
  try { ap2.renderer.dispose(); ap2.renderer.forceContextLoss(); if (ap2.envRT) ap2.envRT.dispose(); } catch (e){}
  const cv = ap2El('ap2Cv'); const n = document.createElement('canvas'); n.id = 'ap2Cv'; cv.replaceWith(n);
  ap2.fx = []; ap2.busy = null; ap2Build(); ap2.yaw = keep.yaw; ap2Zone(keep.zone, true); ap2Ui();
  ap2.raf = requestAnimationFrame(ap2Loop);
}
function ap2ApplyMood(M, envToo){
  const A = ap2; A.mood = M;
  const el = M.el * Math.PI / 180, az = M.az * Math.PI / 180;
  A.sunDir = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).normalize();
  A.skyU.top.value.set(M.top); A.skyU.hor.value.set(M.hor); A.skyU.sunDir.value.copy(A.sunDir); A.skyU.sunCol.value.set(M.sun).multiplyScalar(M.halo);
  A.sun.color.set(M.sun); A.sun.intensity = M.si; A.hemi.color.set(M.hs); A.hemi.groundColor.set(M.hg); A.hemi.intensity = M.hi;
  A.scene.fog.color.set(M.fog); A.scene.fog.density = M.fd; A.renderer.toneMappingExposure = M.exp;
  A.sunDisc.position.copy(A.sunDir).multiplyScalar(330); A.halo.position.copy(A.sunDir).multiplyScalar(320);
  A.sunDisc.material.color.set(M.sun); A.halo.material.color.set(M.sun); A.halo.material.opacity = .35 + .3 * M.halo;
  (A.lamps || []).forEach(L => { L.light.intensity = M.lamp * L.k; L.bulb.material.emissiveIntensity = .6 + M.lamp * 1.4; if (L.glow) L.glow.material.opacity = Math.min(1, .15 + M.lamp * .4); });
  (A.windows || []).forEach(w => { w.material.emissiveIntensity = M.win; });
  if (envToo && AP2R.QUALITY[A.q].env) ap2Env2();
}
function ap2Env2(){ // reflections for glass, water, metal: a tiny copy of today's sky
  const A = ap2;
  try {
    const es = new THREE.Scene(); const m = A.sky.material.clone(); m.uniforms = A.skyU; es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 24, 12), m));
    const g = new THREE.Mesh(new THREE.CircleGeometry(9, 16), new THREE.MeshBasicMaterial({color: A.mood.hg})); g.rotation.x = -Math.PI / 2; g.position.y = -1; es.add(g);
    const pm = new THREE.PMREMGenerator(A.renderer); const rt = pm.fromScene(es, .03); pm.dispose();
    if (A.envRT) A.envRT.dispose(); A.envRT = rt; A.scene.environment = rt.texture;
  } catch (e){}
}
function ap2Box(w, h, d, mat, x, y, z, par){ const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (par || ap2.scene).add(m); return m; }
function ap2Mesh(geo, mat, x, y, z, par, noShadow){ const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); if (!noShadow){ m.castShadow = true; m.receiveShadow = true; } (par || ap2.scene).add(m); return m; }
function ap2World(Q){
  const A = ap2, sc = A.scene, S = THREE;
  const grassTex = ap2Tex(256, 256, (g, w, h) => { g.fillStyle = '#5f9a3f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++){ const v = Math.random(); g.fillStyle = `rgba(${60 + v * 70 | 0},${120 + v * 70 | 0},${40 + v * 30 | 0},.55)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 5); } });
  grassTex.wrapS = grassTex.wrapT = S.RepeatWrapping; grassTex.repeat.set(26, 26);
  const ground = ap2Mesh(new S.CircleGeometry(90, 64), new S.MeshStandardMaterial({map: grassTex, roughness: .95, metalness: 0}), 0, 0, 0); ground.rotation.x = -Math.PI / 2; ground.castShadow = false;
  const woodTex = ap2Tex(128, 128, (g, w, h) => { g.fillStyle = '#9a6a42'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4){ g.fillStyle = `rgba(60,35,20,${.1 + Math.random() * .2})`; g.fillRect(0, y, w, 1 + Math.random() * 2); } g.fillStyle = 'rgba(40,20,10,.5)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 2, h); });
  const wood = new S.MeshStandardMaterial({map: woodTex, roughness: .72, metalness: 0});
  const stone = new S.MeshStandardMaterial({color: '#d9cbb3', roughness: .85});
  const white = ap2Mat({color: '#fbf8f3', roughness: .18, clearcoat: 1, clearcoatRoughness: .08});
  const metal = new S.MeshStandardMaterial({color: '#e8e8ef', roughness: .18, metalness: 1});
  A.windows = []; A.lamps = []; A.click = [];
  // stone paths from the plaza to each zone
  ap2Mesh(new S.CylinderGeometry(5, 5, .08, 40), stone, 0, .04, 2);
  Object.keys(AP2_ZPOS).forEach(z => { const p = AP2_ZPOS[z]; const len = Math.hypot(p[0], p[2] - 2); const m = ap2Box(2.2, .06, len, stone, p[0] / 2, .03, (p[2] + 2) / 2); m.rotation.y = Math.atan2(p[0], p[2] - 2); });
  // fountain in the plaza: glossy water
  ap2Mesh(new S.CylinderGeometry(2.1, 2.3, .6, 32), stone, 0, .3, 2);
  const water = ap2Mat({color: '#59b8e6', roughness: .04, metalness: 0, transmission: .7, thickness: .6, ior: 1.33, clearcoat: 1, opacity: .9, transparent: true});
  A.water = ap2Mesh(new S.CylinderGeometry(1.85, 1.85, .1, 32), water, 0, .58, 2, null, true);
  ap2Mesh(new S.CylinderGeometry(.18, .25, 1.3, 12), stone, 0, 1.2, 2);
  // trees all around
  const leafM = [new S.MeshStandardMaterial({color: '#4f9a45', roughness: .8, flatShading: true}), new S.MeshStandardMaterial({color: '#6fb54d', roughness: .8, flatShading: true}), new S.MeshStandardMaterial({color: '#e9a5c6', roughness: .75, flatShading: true})];
  for (let i = 0; i < 26; i++){
    const a = i / 26 * Math.PI * 2 + Math.sin(i * 7) * .08, rr = 26 + (i % 3) * 4;
    const x = Math.cos(a) * rr, z = Math.sin(a) * rr + 2;
    ap2Mesh(new S.CylinderGeometry(.25, .38, 2.4, 8), wood, x, 1.2, z);
    const k = 1.4 + (i % 4) * .3; ap2Mesh(new S.IcosahedronGeometry(k, 1), leafM[i % 3], x, 2.6 + k * .6, z); ap2Mesh(new S.IcosahedronGeometry(k * .7, 1), leafM[(i + 1) % 3], x + .5, 3.6 + k * .6, z - .3);
  }
  // grass tufts + flowers (instanced)
  const nT = Q.id === 'ultra' ? 900 : Q.id === 'high' ? 500 : 180;
  const tuft = new S.InstancedMesh(new S.ConeGeometry(.05, .28, 4), new S.MeshStandardMaterial({color: '#4f8f35', roughness: .9}), nT); const dm = new S.Object3D();
  for (let i = 0; i < nT; i++){ const a = Math.random() * Math.PI * 2, rr = 3 + Math.random() * 22; dm.position.set(Math.cos(a) * rr, .18, Math.sin(a) * rr + 2); dm.rotation.set((Math.random() - .5) * .4, 0, (Math.random() - .5) * .4); dm.scale.setScalar(.6 + Math.random() * .8); dm.updateMatrix(); tuft.setMatrixAt(i, dm.matrix); }
  tuft.receiveShadow = true; sc.add(tuft);
  const fl = new S.InstancedMesh(new S.SphereGeometry(.09, 8, 6), new S.MeshStandardMaterial({roughness: .5}), 160); const fc = ['#ff8fb8', '#ffd84d', '#ffffff', '#b78cff', '#ff9f5a'];
  for (let i = 0; i < 160; i++){ const z0 = AP2_ZPOS.meadow; dm.position.set(z0[0] + (Math.random() - .5) * 12, .22, z0[2] + (Math.random() - .5) * 12); dm.rotation.set(0, 0, 0); dm.scale.setScalar(1); dm.updateMatrix(); fl.setMatrixAt(i, dm.matrix); fl.setColorAt(i, new S.Color(fc[i % 5])); }
  fl.castShadow = true; sc.add(fl);
  // lanterns (warm point lights; how many depends on the quality)
  const lampSpots = [[-4, 9.5], [4, 9.5], [7, -1.5], [-7, -1.5], [5.5, -10], [-5.5, -10], [17, 6], [-17, 6]].slice(0, Math.max(Q.lamps, 2) + 2);
  const glowTex = ap2Glow('rgba(255,190,110,.6)');
  lampSpots.forEach((p, i) => {
    ap2Mesh(new S.CylinderGeometry(.07, .09, 2.2, 8), metal, p[0], 1.1, p[1]);
    const bulb = ap2Mesh(new S.SphereGeometry(.22, 16, 12), new S.MeshStandardMaterial({color: '#ffe2a8', emissive: '#ffb45a', emissiveIntensity: 1, roughness: .3}), p[0], 2.35, p[1], null, true);
    const glow = new S.Sprite(new S.SpriteMaterial({map: glowTex, blending: S.AdditiveBlending, depthWrite: false, transparent: true})); glow.scale.set(1.8, 1.8, 1); glow.position.set(p[0], 2.35, p[1]); sc.add(glow);
    let light = {intensity: 0};
    if (i < Q.lamps){ light = new S.PointLight('#ffb66b', 1, 9, 2); light.position.set(p[0], 2.3, p[1]); sc.add(light); }
    A.lamps.push({light, bulb, glow, k: 1});
  });
  // --- Adoption Meadow: shelter booth + 3 pens + Willa ---
  const mz = AP2_ZPOS.meadow;
  const awn = ap2Tex(128, 32, (g) => { for (let i = 0; i < 8; i++){ g.fillStyle = i % 2 ? '#fff6ea' : '#ff8fb8'; g.fillRect(i * 16, 0, 16, 32); } });
  ap2Box(3.4, 1.1, 1.2, wood, mz[0] - 3.5, .55, mz[2] - 3.6);
  const aw = ap2Box(3.8, .12, 1.6, new S.MeshStandardMaterial({map: awn, roughness: .8}), mz[0] - 3.5, 2.5, mz[2] - 3.3); aw.rotation.x = .2;
  [-1.7, 1.7].forEach(dx => ap2Box(.12, 2.5, .12, wood, mz[0] - 3.5 + dx, 1.25, mz[2] - 3));
  ap2Npc('#4fae7d', '#ffcf9e', mz[0] - 3.5, mz[2] - 2.4, 'Willa');
  A.penPos = [[mz[0] - 3, mz[2] + 1.2], [mz[0], mz[2] + 2.2], [mz[0] + 3, mz[2] + 1.2]];
  A.penPos.forEach(p => { for (let k = 0; k < 10; k++){ const a = k / 10 * Math.PI * 2; ap2Mesh(new S.CylinderGeometry(.06, .06, .7, 6), wood, p[0] + Math.cos(a) * 1.15, .35, p[1] + Math.sin(a) * 1.15); }
    const ring = ap2Mesh(new S.TorusGeometry(1.15, .05, 6, 30), wood, p[0], .55, p[1]); ring.rotation.x = Math.PI / 2;
    const hay = ap2Mesh(new S.CylinderGeometry(1.05, 1.05, .05, 24), new S.MeshStandardMaterial({color: '#e8cf7a', roughness: 1}), p[0], .03, p[1]); hay.castShadow = false; });
  // --- Grooming Spa: tiles, clawfoot tub with water, mirror, Dr. Hazel ---
  const sz = AP2_ZPOS.spa;
  const tileTex = ap2Tex(128, 128, (g, w) => { g.fillStyle = '#e9f6f6'; g.fillRect(0, 0, w, w); g.strokeStyle = '#b7d8dc'; g.lineWidth = 3; for (let i = 0; i <= w; i += 32){ g.beginPath(); g.moveTo(i, 0); g.lineTo(i, w); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } });
  tileTex.wrapS = tileTex.wrapT = S.RepeatWrapping; tileTex.repeat.set(3, 3);
  ap2Mesh(new S.BoxGeometry(9, .14, 7), ap2Mat({map: tileTex, roughness: .15, clearcoat: .8, clearcoatRoughness: .1}), sz[0], .07, sz[2]);
  const tub = new S.Mesh(new S.CylinderGeometry(1.2, 1.0, .9, 32, 1, true), ap2Mat({color: '#fbf8f3', roughness: .12, clearcoat: 1, clearcoatRoughness: .05, side: S.DoubleSide})); tub.scale.set(1.4, 1, 1); tub.position.set(sz[0] - 1.8, .75, sz[2] + .3); tub.castShadow = tub.receiveShadow = true; sc.add(tub);
  const tb = ap2Mesh(new S.CylinderGeometry(1.0, 1.0, .1, 32), white, sz[0] - 1.8, .33, sz[2] + .3); tb.scale.set(1.4, 1, 1);
  A.tubWater = ap2Mesh(new S.CylinderGeometry(1.12, 1.12, .06, 32), water, sz[0] - 1.8, .95, sz[2] + .3, null, true); A.tubWater.scale.set(1.4, 1, 1);
  [[-1.2, -.6], [1.2, -.6], [-1.2, .6], [1.2, .6]].forEach(f => ap2Mesh(new S.SphereGeometry(.13, 12, 8), metal, sz[0] - 1.8 + f[0], .2, sz[2] + .3 + f[1]));
  const tap = ap2Mesh(new S.TorusGeometry(.22, .05, 8, 16, Math.PI), metal, sz[0] - 3.4, 1.35, sz[2] + .3); tap.rotation.y = Math.PI / 2;
  const mirror = ap2Mesh(new S.CircleGeometry(.95, 40), new S.MeshStandardMaterial({color: '#ffffff', roughness: .02, metalness: 1}), sz[0] + 2, 1.8, sz[2] - 2.6, null, true);
  const mf = ap2Mesh(new S.TorusGeometry(.98, .09, 10, 40), new S.MeshStandardMaterial({color: '#e2b75c', roughness: .25, metalness: 1}), sz[0] + 2, 1.8, sz[2] - 2.62);
  ap2Box(.2, 1, .2, wood, sz[0] + 2, .5, sz[2] - 2.65); mirror.userData.act = 'dress';
  ap2Box(1.6, .9, .8, wood, sz[0] + 3.4, .45, sz[2] + .6);
  const towel = ap2Box(1.3, .25, .6, ap2Mat({color: '#8fd3ff', roughness: .95, sheen: 1, sheenColor: new S.Color('#ffffff'), sheenRoughness: .6}), sz[0] + 3.4, 1.02, sz[2] + .6);
  ap2Npc('#7fc8ff', '#c98d5a', sz[0] + .4, sz[2] - 2, 'Dr. Hazel');
  A.tubPos = new S.Vector3(sz[0] - 1.8, .95, sz[2] + .3);
  // --- Play Park: tunnel arch, ball, bubble machine ---
  const pz = AP2_ZPOS.park;
  const arch = ap2Mesh(new S.TorusGeometry(1.3, .35, 14, 30, Math.PI), ap2Mat({color: '#ff7aa8', roughness: .35, clearcoat: .6}), pz[0] + 3, 0, pz[2] - 3); arch.rotation.y = .6;
  ['#ffd23f', '#5fd0ff', '#7ee0a6'].forEach((c, i) => ap2Mesh(new S.CylinderGeometry(.25, .25, .7 + i * .35, 16), ap2Mat({color: c, roughness: .3, clearcoat: .7}), pz[0] - 3 + i * .8, (.7 + i * .35) / 2, pz[2] - 3.5));
  A.ball = ap2Mesh(new S.SphereGeometry(.18, 20, 14), ap2Mat({color: '#d7f75a', roughness: .65, sheen: 1, sheenColor: new S.Color('#ffffff')}), pz[0] + 1, .18, pz[2] + 1.6);
  ap2Box(.9, 1, .9, ap2Mat({color: '#b78cff', roughness: .3, clearcoat: 1}), pz[0] - 3.5, .5, pz[2] + 1);
  // --- Cozy Pet Cottage: house with glowing windows, porch lanterns, bed, bowl ---
  const cz = AP2_ZPOS.cottage;
  const wallM = new S.MeshStandardMaterial({color: '#f3e3cc', roughness: .9});
  ap2Box(6, 3, .3, wallM, cz[0], 1.5, cz[2] + 3.2); ap2Box(.3, 3, 4, wallM, cz[0] - 3, 1.5, cz[2] + 1.2); ap2Box(.3, 3, 4, wallM, cz[0] + 3, 1.5, cz[2] + 1.2);
  const roof = ap2Mesh(new S.ConeGeometry(4.6, 2, 4), new S.MeshStandardMaterial({color: '#b5574b', roughness: .7}), cz[0], 4, cz[2] + 1.4); roof.rotation.y = Math.PI / 4; roof.scale.z = .7;
  ap2Mesh(new S.BoxGeometry(6, .12, 4.4), wood, cz[0], .06, cz[2] + 1.2);
  const winM = new S.MeshStandardMaterial({color: '#ffd99a', emissive: '#ffae4a', emissiveIntensity: 1, roughness: .2});
  [[-1.6, 3.04], [1.6, 3.04]].forEach(w => { const m = ap2Box(1, .9, .05, winM, cz[0] + w[0], 1.8, cz[2] + w[1]); m.castShadow = false; A.windows.push(m); });
  const rug = ap2Mesh(new S.CylinderGeometry(1.4, 1.4, .03, 32), ap2Mat({color: '#e07a9a', roughness: 1, sheen: 1, sheenColor: new S.Color('#ffd0e0')}), cz[0], .14, cz[2] + .8); rug.castShadow = false;
  const bed = ap2Mesh(new S.TorusGeometry(.6, .25, 12, 24), ap2Mat({color: '#8f7fd8', roughness: .9, sheen: 1, sheenColor: new S.Color('#e6ddff'), sheenRoughness: .4}), cz[0] + 1.9, .35, cz[2] + 2); bed.rotation.x = Math.PI / 2;
  ap2Mesh(new S.CylinderGeometry(.55, .55, .12, 20), ap2Mat({color: '#d6ccff', roughness: .9, sheen: 1}), cz[0] + 1.9, .25, cz[2] + 2);
  A.bowl = ap2Mesh(new S.CylinderGeometry(.35, .25, .18, 24, 1, true), new S.MeshStandardMaterial({color: '#e3e6ee', roughness: .15, metalness: 1, side: S.DoubleSide}), cz[0] - 1.6, .23, cz[2] + .4);
  A.food = ap2Mesh(new S.CylinderGeometry(.3, .3, .06, 16), new S.MeshStandardMaterial({color: '#c98a4a', roughness: .9}), cz[0] - 1.6, .2, cz[2] + .4); A.food.visible = false;
  const fire = new S.PointLight('#ff9a4a', 1.2, 6, 2); fire.position.set(cz[0] - 2.2, 1, cz[2] + 2.6); sc.add(fire);
  const fb = ap2Mesh(new S.SphereGeometry(.3, 12, 8), new S.MeshStandardMaterial({color: '#ffb35a', emissive: '#ff7a2a', emissiveIntensity: 2}), cz[0] - 2.2, .5, cz[2] + 2.7, null, true);
  ap2Box(1.4, 1.4, .5, stone, cz[0] - 2.2, .7, cz[2] + 2.95);
  A.lamps.push({light: fire, bulb: fb, glow: null, k: .8});
  // sparkle points pool
  const n = Q.sparks, geo = new S.BufferGeometry(); geo.setAttribute('position', new S.BufferAttribute(new Float32Array(n * 3).fill(-999), 3)); geo.setAttribute('color', new S.BufferAttribute(new Float32Array(n * 3), 3));
  A.spark = new S.Points(geo, new S.PointsMaterial({size: .32, map: ap2Glow('rgba(255,255,255,.8)'), vertexColors: true, transparent: true, depthWrite: false, blending: S.AdditiveBlending}));
  A.spark.frustumCulled = false; sc.add(A.spark); A.sparkData = Array.from({length: n}, () => ({life: 0})); A.sparkI = 0;
}
function ap2Npc(shirt, skin, x, z, name){
  const S = THREE, g = new S.Group(); g.position.set(x, 0, z);
  const body = ap2Mesh(new S.CapsuleGeometry(.32, .7, 6, 12), ap2Mat({color: shirt, roughness: .8, sheen: .6, sheenColor: new S.Color('#ffffff')}), 0, .85, 0, g);
  ap2Mesh(new S.SphereGeometry(.3, 20, 16), ap2Mat({color: skin, roughness: .6, sheen: .3}), 0, 1.65, 0, g);
  ap2Mesh(new S.SphereGeometry(.31, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), new S.MeshStandardMaterial({color: name === 'Willa' ? '#7a4a2a' : '#2d2d3a', roughness: .7}), 0, 1.7, -.02, g);
  [-.1, .1].forEach(dx => ap2Mesh(new S.SphereGeometry(.04, 10, 8), ap2Mat({color: '#1b1b22', roughness: .1, clearcoat: 1}), dx, 1.68, .27, g, true));
  ap2.scene.add(g); g.rotation.y = Math.atan2(AP2_ZPOS.meadow[0] - x === 0 ? 1 : 0, 1); return g;
}
/* ----- pets: original low-poly-but-soft designs with sheen fur, glossy eyes ----- */
function ap2PetMesh(kind, acc){
  const S = THREE, K = AP2R.PET[kind], c = K.c, g = new S.Group(), parts = {legs: [], ears: [], wings: [], eyes: []};
  const fur = ap2Mat({color: c[0], roughness: .78, sheen: 1, sheenColor: new S.Color(c[1]), sheenRoughness: .45});
  const belly = ap2Mat({color: c[1], roughness: .8, sheen: 1, sheenColor: new S.Color('#ffffff'), sheenRoughness: .5});
  const acc2 = ap2Mat({color: c[2], roughness: .35, clearcoat: .8, clearcoatRoughness: .2});
  const eyeM = ap2Mat({color: '#121219', roughness: .08, clearcoat: 1, clearcoatRoughness: .02});
  const shine = new S.MeshBasicMaterial({color: '#ffffff'});
  const B = K.b; const body = new S.Group(); g.add(body); parts.body = body;
  let headY = .78, headZ = .32, headR = .3;
  if (B === 'quad'){ const m = ap2Mesh(new S.CapsuleGeometry(.3, .42, 8, 16), fur, 0, .5, 0, body); m.rotation.x = Math.PI / 2; ap2Mesh(new S.SphereGeometry(.24, 16, 12), belly, 0, .42, .12, body).scale.set(1, .8, 1.3);
    [[-.17, .22], [.17, .22], [-.17, -.22], [.17, -.22]].forEach(p => { const l = ap2Mesh(new S.CapsuleGeometry(.08, .22, 4, 8), fur, p[0], .19, p[1], body); parts.legs.push(l); }); }
  else if (B === 'bunny'){ ap2Mesh(new S.SphereGeometry(.36, 20, 16), fur, 0, .38, -.05, body).scale.set(1, .95, 1.08); ap2Mesh(new S.SphereGeometry(.24, 16, 12), belly, 0, .36, .14, body); headY = .78; headZ = .16; headR = .28;
    [[-.2, -.1], [.2, -.1]].forEach(p => { const l = ap2Mesh(new S.SphereGeometry(.13, 12, 8), fur, p[0], .08, p[1], body); l.scale.set(.8, .5, 1.5); parts.legs.push(l); }); }
  else if (B === 'bird'){ ap2Mesh(new S.SphereGeometry(.34, 20, 16), fur, 0, .42, 0, body).scale.set(1, 1.05, 1.1); ap2Mesh(new S.SphereGeometry(.24, 16, 12), belly, 0, .4, .14, body); headY = .82; headZ = .08; headR = .25;
    [-1, 1].forEach(sd => { const w = ap2Mesh(new S.SphereGeometry(.18, 12, 8), fur, sd * .32, .45, -.02, body); w.scale.set(.35, .8, 1.1); parts.wings.push(w); });
    [-.1, .1].forEach(dx => ap2Mesh(new S.ConeGeometry(.07, .12, 6), acc2, dx, .05, .08, body).rotation.x = Math.PI); }
  else if (B === 'swim'){ const m = ap2Mesh(new S.CapsuleGeometry(.27, .55, 8, 16), fur, 0, .38, -.05, body); m.rotation.x = Math.PI / 2; ap2Mesh(new S.SphereGeometry(.2, 16, 12), belly, 0, .3, .1, body).scale.set(1, .7, 1.5); headY = .55; headZ = .42; headR = .3;
    [[-.24, .2], [.24, .2], [-.22, -.3], [.22, -.3]].forEach(p => { const l = ap2Mesh(new S.SphereGeometry(.09, 10, 8), fur, p[0], .14, p[1], body); l.scale.set(1.3, .5, 1); parts.legs.push(l); }); }
  else if (B === 'shell'){ ap2Mesh(new S.SphereGeometry(.45, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), ap2Mat({color: c[1], roughness: .5, clearcoat: .7}), 0, .25, -.05, body).scale.set(1, .85, 1.1);
    ap2Mesh(new S.CylinderGeometry(.46, .46, .08, 24), fur, 0, .25, -.05, body);
    for (let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2; ap2Mesh(new S.SphereGeometry(.09, 10, 8), ap2Mat({color: c[2], roughness: .4, clearcoat: .5}), Math.cos(a) * .22, .55, Math.sin(a) * .22 - .05, body).scale.y = .4; }
    [[-.3, .22], [.3, .22], [-.3, -.3], [.3, -.3]].forEach(p => parts.legs.push(ap2Mesh(new S.CapsuleGeometry(.08, .12, 4, 8), fur, p[0], .12, p[1], body))); headY = .45; headZ = .5; headR = .22; }
  const head = new S.Group(); head.position.set(0, headY, headZ); body.add(head); parts.head = head;
  ap2Mesh(new S.SphereGeometry(headR, 24, 18), fur, 0, 0, 0, head);
  ap2Mesh(new S.SphereGeometry(headR * .55, 16, 12), belly, 0, -headR * .3, headR * .62, head).scale.set(1.1, .8, .8);
  [-1, 1].forEach(sd => { const e = new S.Group(); e.position.set(sd * headR * .4, headR * .12, headR * .82); head.add(e);
    ap2Mesh(new S.SphereGeometry(headR * .2, 16, 12), eyeM, 0, 0, 0, e, true); ap2Mesh(new S.SphereGeometry(headR * .06, 8, 6), shine, headR * .06, headR * .07, headR * .16, e, true); parts.eyes.push(e);
    ap2Mesh(new S.SphereGeometry(headR * .13, 10, 8), new S.MeshStandardMaterial({color: '#ff9fb5', roughness: .8, transparent: true, opacity: .7}), sd * headR * .62, -headR * .25, headR * .7, head, true).scale.z = .3; });
  if (B === 'bird') ap2Mesh(new S.ConeGeometry(headR * .25, headR * .5, 8), acc2, 0, -headR * .1, headR * 1.05, head).rotation.x = Math.PI / 2;
  else ap2Mesh(new S.SphereGeometry(headR * .1, 10, 8), ap2Mat({color: '#2a1f22', roughness: .2, clearcoat: 1}), 0, -headR * .12, headR * .98, head, true);
  const E = K.ear;
  [-1, 1].forEach(sd => {
    let e = null;
    if (E === 'pointy'){ e = ap2Mesh(new S.ConeGeometry(headR * .32, headR * .75, 12), fur, sd * headR * .55, headR * .82, 0, head); e.rotation.z = -sd * .35; }
    else if (E === 'round'){ e = ap2Mesh(new S.SphereGeometry(headR * .3, 12, 10), fur, sd * headR * .7, headR * .72, 0, head); e.scale.z = .5; }
    else if (E === 'long'){ e = ap2Mesh(new S.CapsuleGeometry(headR * .2, headR * 1.3, 4, 10), fur, sd * headR * .4, headR * 1.45, -headR * .1, head); e.rotation.z = -sd * .18; ap2Mesh(new S.CapsuleGeometry(headR * .1, headR * 1.0, 4, 8), ap2Mat({color: c[2], roughness: .7}), 0, 0, headR * .12, e, true); }
    else if (E === 'gills'){ for (let k = 0; k < 3; k++){ const gl = ap2Mesh(new S.CapsuleGeometry(headR * .07, headR * .45, 4, 6), acc2, sd * headR * (.9 + k * .05), headR * (.35 - k * .3), -headR * .1, head); gl.rotation.z = -sd * (1 - k * .5); } }
    else if (E === 'tuft'){ e = ap2Mesh(new S.ConeGeometry(headR * .2, headR * .5, 8), fur, sd * headR * .55, headR * .95, 0, head); e.rotation.z = -sd * .5; }
    else if (E === 'horns'){ e = ap2Mesh(new S.ConeGeometry(headR * .14, headR * .6, 10), ap2Mat({color: c[2], roughness: .25, clearcoat: 1, metalness: .2}), sd * headR * .4, headR * 1.0, -headR * .2, head); e.rotation.x = -.4; }
    if (e) parts.ears.push(e);
  });
  if (E === 'horn') ap2Mesh(new S.ConeGeometry(headR * .1, headR * 1.3, 12), ap2Mat({color: '#fff6e8', roughness: .15, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.6}), 0, headR * .95, headR * .55, head).rotation.x = .8;
  if (K.id === 'wingpony'){ const mane = ap2Mat({color: c[2], roughness: .5, sheen: 1, sheenColor: new S.Color('#ffd6f2')}); for (let k = 0; k < 4; k++) ap2Mesh(new S.SphereGeometry(headR * .22, 10, 8), mane, 0, headR * (.8 - k * .35), -headR * (.45 + k * .2), head); ap2Mesh(new S.ConeGeometry(headR * .1, headR * .9, 10), ap2Mat({color: '#ffe8a8', roughness: .2, metalness: .6, clearcoat: 1}), 0, headR * 1.05, headR * .35, head).rotation.x = .5; }
  // tails
  const T = K.tail, tail = new S.Group(); const tz = B === 'bunny' ? -.42 : B === 'bird' ? -.36 : B === 'shell' ? -.55 : -.5;
  tail.position.set(0, B === 'swim' ? .4 : .52, tz); body.add(tail); parts.tail = tail;
  if (T === 'stub') ap2Mesh(new S.SphereGeometry(.09, 10, 8), fur, 0, 0, -.05, tail);
  else if (T === 'puff') ap2Mesh(new S.SphereGeometry(.13, 12, 10), belly, 0, -.05, -.05, tail);
  else if (T === 'long'){ for (let k = 0; k < 4; k++) ap2Mesh(new S.SphereGeometry(.08 - k * .012, 10, 8), fur, 0, k * .08, -.1 - k * .1, tail); }
  else if (T === 'bushy'){ const b = ap2Mesh(new S.SphereGeometry(.2, 14, 12), fur, 0, .12, -.22, tail); b.scale.set(.8, .8, 1.6); ap2Mesh(new S.SphereGeometry(.1, 10, 8), belly, 0, .17, -.5, tail); }
  else if (T === 'fin'){ const f = ap2Mesh(new S.SphereGeometry(.2, 12, 8), acc2, 0, 0, -.25, tail); f.scale.set(.15, .9, 1.4); }
  // extras
  if (K.fx === 'wings'){ [-1, 1].forEach(sd => { const w = new S.Group(); w.position.set(sd * .22, .78, -.05); body.add(w);
    const wm = ap2Mat({color: c[2], roughness: .3, transparent: true, opacity: .85, iridescence: 1, iridescenceIOR: 1.4, sheen: 1, sheenColor: new S.Color('#ffffff'), side: S.DoubleSide});
    for (let k = 0; k < 3; k++){ const f = ap2Mesh(new S.SphereGeometry(.22 - k * .04, 12, 8), wm, sd * (.18 + k * .12), .1 - k * .06, -k * .08, w); f.scale.set(1.3, .25, .7); }
    parts.wings.push(w); }); }
  if (K.fx === 'cloud'){ const cm = new S.MeshStandardMaterial({color: '#ffffff', roughness: 1, emissive: '#cfe6ff', emissiveIntensity: .25}); [[-.3, .1, .1], [.3, .1, 0], [0, .05, -.35], [-.15, .02, .3], [.2, .02, .3]].forEach(p => ap2Mesh(new S.SphereGeometry(.17, 12, 10), cm, p[0], p[1], p[2], body)); }
  if (K.fx === 'spots') [[.12, .66, -.1], [-.14, .68, .05], [.05, .7, .12], [-.06, .67, -.2]].forEach(p => ap2Mesh(new S.SphereGeometry(.045, 8, 6), belly, p[0], p[1], p[2], body, true));
  if (K.fx === 'stars'){ const sm = new S.MeshStandardMaterial({color: '#fff6c8', emissive: '#ffe27a', emissiveIntensity: 2.2}); [[.15, .72, -.1], [-.14, .7, .08], [0, .8, -.25], [.08, .62, .2]].forEach(p => ap2Mesh(new S.OctahedronGeometry(.045), sm, p[0], p[1], p[2], body, true)); parts.glow = true; }
  // winter pals: extra rounded bits that make each new friend its own
  const dark = ap2Mat({color: '#2a2430', roughness: .25, clearcoat: 1});
  if (K.id === 'penguin'){   // white face mask + flippers held close
    ap2Mesh(new S.SphereGeometry(headR * .8, 18, 14), belly, 0, -headR * .18, headR * .36, head, true).scale.set(1, .95, .8);
    [-1, 1].forEach(sd => ap2Mesh(new S.SphereGeometry(headR * .13, 12, 8), belly, sd * headR * .08, -headR * .05, headR * 1.0, head, true));
    ap2Mesh(new S.ConeGeometry(headR * .2, headR * .42, 8), acc2, 0, -headR * .12, headR * 1.12, head).rotation.x = Math.PI / 2;
    parts.wings.forEach(w => { w.scale.set(.45, .95, 1.2); w.rotation.x = .25; }); }
  if (K.id === 'sealpup'){   // big dark eyes-side whiskers, a spotty back
    [-1, 1].forEach(sd => { for (let k = -1; k <= 1; k++){ const w = ap2Mesh(new S.CylinderGeometry(headR * .022, headR * .022, headR * .8, 4), new S.MeshStandardMaterial({color: '#ffffff', roughness: .5}), sd * headR * .62, -headR * .28 + k * headR * .06, headR * .78, head, true); w.rotation.z = Math.PI / 2 + sd * k * .18; } });
    [[-.14, .6, -.2], [.12, .62, -.3], [-.05, .64, -.42], [.16, .56, -.05]].forEach(p => ap2Mesh(new S.SphereGeometry(.05, 8, 6), ap2Mat({color: c[2], roughness: .7}), p[0], p[1], p[2], body, true).scale.set(1, .3, 1.3));
    parts.tail.children.forEach(f => { f.scale.x = .5; }); }
  if (K.id === 'hedgehog'){  // prickly back of little cones, pointy snout
    const sp = ap2Mat({color: '#6b4530', roughness: .6, sheen: .4, sheenColor: new S.Color('#c9a27a')});
    const tip = ap2Mat({color: '#f1dcc0', roughness: .6});
    for (let i = 0; i < 26; i++){ const a = i * 2.399, rr = .12 + (i % 5) * .05; const x = Math.cos(a) * rr, z = Math.sin(a) * rr * 1.1 - .12; const yy = .38 + Math.sqrt(Math.max(0, .36 * .36 - rr * rr)) * .95 - .02;
      const q = ap2Mesh(new S.ConeGeometry(.05, .3, 6), sp, x, yy + .06, z, body); q.rotation.set(-z * 1.6, 0, x * 1.6);
      const tp = ap2Mesh(new S.ConeGeometry(.022, .09, 6), tip, 0, .17, 0, q, true); }
    const sn = ap2Mesh(new S.SphereGeometry(headR * .3, 12, 10), belly, 0, -headR * .28, headR * .92, head); sn.scale.set(.8, .7, 1.1);
    ap2Mesh(new S.SphereGeometry(headR * .12, 10, 8), dark, 0, -headR * .26, headR * 1.22, head, true); }
  if (K.id === 'redpanda'){  // white cheeks and brows, striped bushy tail, white ear insides
    [-1, 1].forEach(sd => { ap2Mesh(new S.SphereGeometry(headR * .3, 12, 10), belly, sd * headR * .55, -headR * .28, headR * .72, head, true).scale.set(1, .9, .5);
      ap2Mesh(new S.SphereGeometry(headR * .12, 10, 8), belly, sd * headR * .38, headR * .42, headR * .84, head, true).scale.set(1.2, .7, .4);
      const ie = ap2Mesh(new S.ConeGeometry(headR * .18, headR * .45, 10), belly, sd * headR * .55, headR * .86, headR * .08, head, true); ie.rotation.z = -sd * .35; });
    parts.tail.children.forEach((t, k) => { if (k === 0) t.material = fur; });
    for (let k = 0; k < 3; k++){ const ring = ap2Mesh(new S.TorusGeometry(.15 - k * .015, .045, 8, 18), ap2Mat({color: c[2], roughness: .75, sheen: .6, sheenColor: new S.Color('#d8b090')}), 0, .12 + (k - 1) * .0, -.12 - k * .14, parts.tail); ring.rotation.x = 0; ring.scale.set(.85, .85, 1); }
    parts.ears.forEach(e => { e.scale.set(1.15, 1.1, 1); }); }
  if (K.id === 'snowowl'){   // heart-shaped face disc, feather speckles, folded wings
    const disc = ap2Mat({color: '#ffffff', roughness: .9, sheen: .6, sheenColor: new S.Color('#dfe9ff')});
    [-1, 1].forEach(sd => ap2Mesh(new S.SphereGeometry(headR * .42, 14, 10), disc, sd * headR * .36, headR * .08, headR * .72, head, true).scale.set(1, 1.25, .35));
    const speck = ap2Mat({color: '#9aa6c4', roughness: .8}); [[-.12, .62, -.2], [.1, .66, -.26], [0, .5, -.34], [.18, .5, -.1], [-.2, .48, -.05]].forEach(p => ap2Mesh(new S.SphereGeometry(.035, 8, 6), speck, p[0], p[1], p[2], body, true).scale.set(1, .5, 1.4));
    parts.wings.forEach(w => w.scale.set(.4, 1, 1.2)); }
  if (K.id === 'frostdeer'){ // icy antlers, white spots, frosty glow
    const ice = ap2Mat({color: c[2], roughness: .08, transmission: .6, thickness: .2, ior: 1.31, clearcoat: 1, transparent: true, opacity: .9});
    [-1, 1].forEach(sd => { const an = new S.Group(); an.position.set(sd * headR * .38, headR * .85, -headR * .1); head.add(an);
      const beam = ap2Mesh(new S.CylinderGeometry(headR * .05, headR * .07, headR * .9, 8), ice, 0, headR * .4, 0, an); beam.rotation.z = -sd * .35;
      [[.25, .5, .35], [.5, .2, -.2], [.75, .6, .1]].forEach(q => { const t = ap2Mesh(new S.ConeGeometry(headR * .045, headR * .38, 7), ice, sd * headR * q[0], headR * (q[1] + .25), headR * q[2] * .3, an); t.rotation.z = -sd * 1.1; }); });
    [[.12, .66, -.1], [-.14, .68, .05], [.05, .7, .12], [-.06, .67, -.2], [.1, .6, .25]].forEach(p => ap2Mesh(new S.SphereGeometry(.04, 8, 6), belly, p[0], p[1], p[2], body, true)); parts.glow = true; }
  // anchors for accessories
  parts.anchor = {head: new S.Object3D(), neck: new S.Object3D(), face: new S.Object3D(), back: new S.Object3D()};
  parts.anchor.head.position.set(0, headR * .9, -headR * .05); parts.anchor.face.position.set(0, headR * .12, headR * .9); head.add(parts.anchor.head, parts.anchor.face);
  parts.anchor.neck.position.set(0, headY - headR * .85, headZ - .02); parts.anchor.back.position.set(0, B === 'shell' ? .6 : .8, -.1); body.add(parts.anchor.neck, parts.anchor.back);
  parts.headR = headR;
  g.userData.parts = parts;
  ap2Dress(g, acc || {});
  return g;
}
function ap2AccMesh(id, r){
  const S = THREE, g = new S.Group();
  const gold = new S.MeshStandardMaterial({color: '#f2c14e', roughness: .22, metalness: 1});
  const silk = c => ap2Mat({color: c, roughness: .45, sheen: 1, sheenColor: new S.Color('#ffffff'), sheenRoughness: .3, clearcoat: .3});
  if (id === 'daisy'){ for (let k = 0; k < 7; k++){ const a = k / 7 * Math.PI * 2; ap2Mesh(new S.SphereGeometry(r * .13, 10, 8), silk('#ffffff'), Math.cos(a) * r * .55, 0, Math.sin(a) * r * .55, g).scale.y = .5; ap2Mesh(new S.SphereGeometry(r * .07, 8, 6), silk('#ffd23f'), Math.cos(a) * r * .55, r * .05, Math.sin(a) * r * .55, g); } }
  else if (id === 'bow'){ [-1, 1].forEach(sd => { const b = ap2Mesh(new S.SphereGeometry(r * .3, 14, 10), silk('#ff5f9e'), sd * r * .3, r * .05, 0, g); b.scale.set(1.2, .8, .5); }); ap2Mesh(new S.SphereGeometry(r * .12, 10, 8), silk('#ff8fbe'), 0, r * .05, 0, g); g.position.x = r * .35; }
  else if (id === 'tophat'){ ap2Mesh(new S.CylinderGeometry(r * .5, r * .5, r * .06, 24), silk('#2b2440'), 0, 0, 0, g); ap2Mesh(new S.CylinderGeometry(r * .32, r * .34, r * .55, 24), silk('#2b2440'), 0, r * .3, 0, g); ap2Mesh(new S.CylinderGeometry(r * .345, r * .345, r * .1, 24), silk('#ff6f9e'), 0, r * .1, 0, g); }
  else if (id === 'beret'){ const b = ap2Mesh(new S.SphereGeometry(r * .55, 20, 12), silk('#7a5cff'), 0, r * .05, 0, g); b.scale.set(1, .35, 1); b.rotation.z = .25; ap2Mesh(new S.SphereGeometry(r * .07, 8, 6), silk('#7a5cff'), 0, r * .25, 0, g); }
  else if (id === 'tiara'){ ap2Mesh(new S.TorusGeometry(r * .45, r * .04, 8, 30), gold, 0, 0, 0, g).rotation.x = Math.PI / 2; const gem = ap2Mat({color: '#9fe8ff', roughness: .02, transmission: .9, thickness: .3, ior: 2.2, metalness: 0}); ap2Mesh(new S.OctahedronGeometry(r * .14), gem, 0, r * .2, r * .42, g); ap2Mesh(new S.ConeGeometry(r * .08, r * .3, 5), gold, 0, r * .15, r * .44, g); }
  else if (id === 'heart' || id === 'bell' || id === 'scarf' || id === 'pearls' || id === 'pawtag'){
    const col = {heart: '#ff4f8b', bell: '#3a86ff', scarf: '#ff8a3d', pearls: '#fffaf0', pawtag: '#7ee0a6'}[id];
    if (id === 'pearls'){ const pm = ap2Mat({color: '#fffaf0', roughness: .15, clearcoat: 1, iridescence: .6, iridescenceIOR: 1.5}); for (let k = 0; k < 14; k++){ const a = k / 14 * Math.PI * 2; ap2Mesh(new S.SphereGeometry(r * .07, 10, 8), pm, Math.cos(a) * r * .62, 0, Math.sin(a) * r * .62, g, true); } }
    else { const t = ap2Mesh(new S.TorusGeometry(r * .62, id === 'scarf' ? r * .14 : r * .07, 10, 30), id === 'scarf' ? silk(col) : ap2Mat({color: col, roughness: .3, clearcoat: 1, clearcoatRoughness: .1}), 0, 0, 0, g); t.rotation.x = Math.PI / 2; }
    if (id === 'heart'){ const h = ap2Mesh(new S.SphereGeometry(r * .12, 10, 8), gold, 0, -r * .1, r * .64, g); h.scale.set(1.2, 1, .5); }
    if (id === 'bell') ap2Mesh(new S.SphereGeometry(r * .13, 14, 10), gold, 0, -r * .12, r * .66, g);
    if (id === 'pawtag') ap2Mesh(new S.CylinderGeometry(r * .13, r * .13, r * .04, 16), gold, 0, -r * .14, r * .64, g).rotation.x = Math.PI / 2;
    if (id === 'scarf'){ const tail = ap2Mesh(new S.BoxGeometry(r * .22, r * .5, r * .08), silk(col), r * .25, -r * .3, r * .55, g); tail.rotation.z = .3; } }
  else if (id === 'specs' || id === 'shades'){
    const frame = id === 'specs' ? gold : ap2Mat({color: '#ff5fa8', roughness: .3, clearcoat: 1});
    const lens = ap2Mat(id === 'specs' ? {color: '#ffffff', roughness: .02, transmission: 1, thickness: .05, ior: 1.5, transparent: true, opacity: .35} : {color: '#2b2440', roughness: .05, metalness: .4, clearcoat: 1, transparent: true, opacity: .85});
    [-1, 1].forEach(sd => { ap2Mesh(new S.TorusGeometry(r * .2, r * .03, 8, 24), frame, sd * r * .38, 0, 0, g, true); ap2Mesh(new S.CircleGeometry(r * .2, 20), lens, sd * r * .38, 0, -.002, g, true); });
    ap2Mesh(new S.BoxGeometry(r * .3, r * .04, r * .04), frame, 0, 0, 0, g, true); }
  else if (id === 'fairy' || id === 'butterfly'){
    const wm = ap2Mat(id === 'fairy' ? {color: '#dff6ff', roughness: .1, transparent: true, opacity: .55, iridescence: 1, iridescenceIOR: 1.8, side: S.DoubleSide} : {color: '#ff9f43', roughness: .4, transparent: true, opacity: .9, sheen: 1, sheenColor: new S.Color('#ffe27a'), side: S.DoubleSide});
    [-1, 1].forEach(sd => { const w = new S.Group(); w.position.x = sd * .05; g.add(w); const a = ap2Mesh(new S.SphereGeometry(.28, 14, 8), wm, sd * .25, .12, 0, w, true); a.scale.set(1, 1.3, .08); a.rotation.z = -sd * .5; const b = ap2Mesh(new S.SphereGeometry(.18, 12, 8), wm, sd * .2, -.12, 0, w, true); b.scale.set(1, 1.2, .08); g.userData.wings = (g.userData.wings || []).concat([w]); });
    g.rotation.x = -.25; }
  else if (id === 'beanie'){ const knit = silk('#e8546b'); const cap = ap2Mesh(new S.SphereGeometry(r * .62, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), knit, 0, r * .02, 0, g); ap2Mesh(new S.TorusGeometry(r * .6, r * .09, 8, 28), silk('#ffd1dc'), 0, r * .03, 0, g).rotation.x = Math.PI / 2; ap2Mesh(new S.SphereGeometry(r * .2, 12, 10), silk('#fffaf4'), 0, r * .68, 0, g); }
  else if (id === 'earmuffs'){ const band = ap2Mesh(new S.TorusGeometry(r * .92, r * .06, 8, 30, Math.PI), silk('#6fc7ff'), 0, -r * .05, 0, g); [-1, 1].forEach(sd => { const m = ap2Mesh(new S.SphereGeometry(r * .3, 16, 12), silk('#fff4fb'), sd * r * .92, -r * .05, 0, g); m.scale.set(.6, 1, 1); ap2Mesh(new S.SphereGeometry(r * .18, 12, 10), silk('#ff9fd0'), sd * r * 1.0, -r * .05, 0, g).scale.x = .5; }); }
  else if (id === 'santa'){ const red = silk('#e23b4b'); const cone = ap2Mesh(new S.ConeGeometry(r * .5, r * .95, 20), red, r * .12, r * .42, -r * .1, g); cone.rotation.z = -.35; cone.rotation.x = -.2; ap2Mesh(new S.TorusGeometry(r * .5, r * .1, 8, 28), silk('#fffaf4'), 0, r * .02, 0, g).rotation.x = Math.PI / 2; ap2Mesh(new S.SphereGeometry(r * .16, 12, 10), silk('#fffaf4'), r * .42, r * .78, -r * .2, g); g.position.x = -r * .1; }
  else if (id === 'icescarf' || id === 'mittens'){
    const col = id === 'icescarf' ? '#8fd8ff' : '#b79cff';
    const t = ap2Mesh(new S.TorusGeometry(r * .62, id === 'icescarf' ? r * .13 : r * .06, 10, 30), id === 'icescarf' ? silk(col) : ap2Mat({color: col, roughness: .3, clearcoat: 1}), 0, 0, 0, g); t.rotation.x = Math.PI / 2;
    if (id === 'icescarf'){ const tail = ap2Mesh(new S.BoxGeometry(r * .24, r * .55, r * .08), silk('#e6f7ff'), r * .22, -r * .32, r * .55, g); tail.rotation.z = .25; const fl = ap2Mesh(new S.OctahedronGeometry(r * .09), new S.MeshStandardMaterial({color: '#ffffff', emissive: '#bfe9ff', emissiveIntensity: .8, roughness: .2}), r * .22, -r * .05, r * .7, g, true); }
    else { const mit = silk('#ff5f8f'); g.position.z += r * 1.0; g.position.y -= r * .15; const m = ap2Mesh(new S.SphereGeometry(r * .17, 12, 10), mit, 0, -r * .2, r * .66, g); m.scale.set(.85, 1.15, .55); const th = ap2Mesh(new S.SphereGeometry(r * .06, 8, 6), mit, r * .12, -r * .14, r * .64, g); th.scale.z = .6; ap2Mesh(new S.CylinderGeometry(r * .12, r * .12, r * .06, 10), silk('#fffaf4'), 0, -r * .04, r * .64, g).scale.z = .6; } }
  else if (id === 'carrotnose'){ const car = ap2Mesh(new S.ConeGeometry(r * .13, r * .75, 12), ap2Mat({color: '#ff8a2a', roughness: .5, clearcoat: .4}), 0, -r * .2, r * .45, g); car.rotation.x = Math.PI / 2; }
  else if (id === 'iceshades'){ g.position.z += r * .35; const frame = ap2Mat({color: '#bfe9ff', roughness: .05, transmission: .7, thickness: .1, ior: 1.31, transparent: true, opacity: .9, clearcoat: 1});
    const lens = ap2Mat({color: '#3f8cf5', roughness: .05, metalness: .2, clearcoat: 1, emissive: '#2a6fe0', emissiveIntensity: .45});
    [-1, 1].forEach(sd => { const l = ap2Mesh(new S.CircleGeometry(r * .25, 6), lens, sd * r * .38, 0, 0, g, true); ap2Mesh(new S.TorusGeometry(r * .25, r * .05, 6, 6), ap2Mat({color: '#e8f8ff', roughness: .1, clearcoat: 1, emissive: '#bfe9ff', emissiveIntensity: .4}), sd * r * .38, 0, .002, g, true); });
    ap2Mesh(new S.BoxGeometry(r * .3, r * .04, r * .04), frame, 0, r * .04, 0, g, true); }
  else if (id === 'snowcape'){ const cape = ap2Mesh(new S.SphereGeometry(.42, 18, 12, 0, Math.PI * 2, Math.PI * .35, Math.PI * .45), silk('#d8ecff'), 0, .05, -.08, g); cape.scale.set(1, 1.1, 1.05); cape.rotation.x = .35;
    const trim = ap2Mesh(new S.TorusGeometry(.36, .06, 8, 28, Math.PI * 1.2), silk('#ffffff'), 0, -.18, -.1, g); trim.rotation.x = Math.PI / 2 + .35; trim.rotation.z = -Math.PI * .1;
    ap2Mesh(new S.SphereGeometry(.07, 10, 8), ap2Mat({color: '#ffd86b', roughness: .25, metalness: .8}), 0, .1, .36, g); [-1, 1].forEach(sd => ap2Mesh(new S.SphereGeometry(.1, 10, 8), silk('#ffffff'), sd * .3, .08, .12, g).scale.set(1, .7, 1)); }
  return g;
}
function ap2Dress(petG, acc){
  const P = petG.userData.parts;
  AP2R.SLOTS.forEach(sl => { const an = P.anchor[sl]; while (an.children.length) an.remove(an.children[0]); if (acc[sl]) an.add(ap2AccMesh(acc[sl], P.headR)); });
}
function ap2SpawnPet(i){
  const A = ap2, p = A.s.pets[i]; if (!p) return;
  const g = ap2PetMesh(p.k, p.acc); A.scene.add(g);
  const home = AP2_ZPOS.cottage; g.position.set(home[0] + (i % 4 - 1.5) * 1.6, 0, home[2] - 1.5 - Math.floor(i / 4) * 1.3);
  A.pets[i] = {g, i, k: p.k, to: g.position.clone(), wander: Math.random() * 4, phase: Math.random() * 9, blink: 2 + Math.random() * 3, anim: null, scale: AP2R.STAGES[AP2R.stageOf(p.xp)].scale};
  g.scale.setScalar(A.pets[i].scale);
  g.traverse(o => { o.userData.petI = i; });
}
function ap2Pens(){
  const A = ap2; (A.penPets || []).forEach(x => { if (x) A.scene.remove(x.g); });
  A.penPets = A.s.roll.k.map((k, j) => { const taken = A.s.pets.some(p => p.k === k); if (taken) return null; const g = ap2PetMesh(k, {}); const P = A.penPos[j]; g.position.set(P[0], 0, P[1]); g.scale.setScalar(.62); g.rotation.y = .3 * (j - 1); g.traverse(o => { o.userData.pen = j; }); A.scene.add(g); return {g, k, phase: j * 2, blink: 2 + j, wander: 0, to: g.position.clone()}; });
}
/* ----- per-frame ----- */
function ap2Spark(pos, col, n, spread){
  const A = ap2; if (!A || !A.spark) return; const c = new THREE.Color(col || '#ffe27a');
  for (let k = 0; k < (n || 20); k++){ const d = A.sparkData[A.sparkI]; A.sparkI = (A.sparkI + 1) % A.sparkData.length;
    d.life = 1 + Math.random() * .6; d.p = pos.clone().add(new THREE.Vector3((Math.random() - .5) * (spread || .8), Math.random() * .6, (Math.random() - .5) * (spread || .8))); d.v = new THREE.Vector3((Math.random() - .5) * .8, .6 + Math.random() * 1.2, (Math.random() - .5) * .8); d.c = c; }
}
function ap2AnimPet(P, dt, t, isActive){
  const parts = P.g.userData.parts, K = AP2R.PET[P.k];
  P.phase += dt;
  // wander/move
  const d = P.to.clone().sub(P.g.position); d.y = 0; const dist = d.length();
  if (dist > .05){ const sp = Math.min(dist, dt * Math.max(2.6, dist * 2.2)); P.g.position.add(d.normalize().multiplyScalar(sp)); const ang = Math.atan2(d.x, d.z); P.g.rotation.y += ((ang - P.g.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 8); parts.legs.forEach((l, j) => { l.rotation.x = Math.sin(P.phase * 14 + j * Math.PI) * .5; }); }
  else parts.legs.forEach(l => { l.rotation.x *= .8; });
  const pers = K.p; let y = 0;
  if (pers === 'float') y = .35 + Math.sin(P.phase * 1.8) * .12;
  else if (pers === 'hop') y = Math.max(0, Math.sin(P.phase * 3.2)) * (dist > .05 ? .25 : .08);
  if (P.anim){ P.anim.t += dt; const a = P.anim, k = a.t / a.len;
    if (a.type === 'happy') y += Math.abs(Math.sin(a.t * 9)) * .35;
    if (a.type === 'spin') P.g.rotation.y += dt * 9;
    if (a.type === 'eat') parts.head.rotation.x = .3 + Math.sin(a.t * 14) * .2;
    if (a.type === 'grow'){ const s = P.scale * (1 + Math.sin(k * Math.PI) * .35); P.g.scale.setScalar(s); }
    if (k >= 1){ P.anim = null; parts.head.rotation.x = 0; P.g.scale.setScalar(P.scale); } }
  P.g.position.y += (y - P.g.position.y) * Math.min(1, dt * 8);
  // idle personality
  parts.body.scale.y = 1 + Math.sin(P.phase * 2.4) * .025;
  if (pers === 'wiggle') parts.body.rotation.z = Math.sin(P.phase * 5) * .06;
  if (pers === 'tilt' || pers === 'stretch') parts.head.rotation.z = Math.sin(P.phase * 1.3) * .18;
  if (pers === 'sway') parts.body.rotation.z = Math.sin(P.phase * 1.6) * .05;
  if (pers === 'spin' && !P.anim && Math.sin(P.phase * .5) > .995 && isActive) P.anim = {type: 'spin', t: 0, len: .7};
  if (parts.tail) parts.tail.rotation.y = Math.sin(P.phase * (isActive ? 9 : 4)) * .45;
  parts.wings.forEach((w, j) => { w.rotation.z = (j ? -1 : 1) * (.2 + Math.sin(P.phase * (pers === 'float' ? 9 : 3)) * .3); });
  const ab = parts.anchor.back.children[0]; if (ab && ab.userData.wings) ab.userData.wings.forEach((w, j) => { w.rotation.y = (j ? 1 : -1) * Math.sin(P.phase * 6) * .4; });
  P.blink -= dt; const bl = P.blink < 0 ? .1 : 1; if (P.blink < -.12) P.blink = 2 + Math.random() * 3.5; parts.eyes.forEach(e => { e.scale.y = bl; });
  if (parts.glow && Math.random() < dt * 2) ap2Spark(P.g.position.clone().add(new THREE.Vector3(0, .9, 0)), '#ffe9a0', 1, .6);
  const st = AP2R.stageOf(ap2.s.pets[P.i] ? ap2.s.pets[P.i].xp : 0); if (st === 3 && Math.random() < dt * 3) ap2Spark(P.g.position.clone().add(new THREE.Vector3(0, .5, 0)), '#ffd7ff', 1, 1.2);
}
function ap2Loop(ts){
  if (!ap2) return; const A = ap2;
  A.raf = requestAnimationFrame(ap2Loop);
  const now = performance.now(), dt = Math.min(.25, A.last ? (now - A.last) / 1000 : .016); A.last = now; A.t += dt;
  // fps watch: quietly step quality down once if the device struggles (only when quality is on Auto)
  A.fps.push(dt); if (A.fps.length > 120){ const avg = A.fps.reduce((a, b) => a + b, 0) / A.fps.length; A.fps = []; A.fpsNow = Math.round(1 / avg); if (A.s.settings.auto && A.fpsNow < 26 && !document.hidden && A.q !== 'smooth' && A.down < 2 && !window.__ap2NoAuto){ A.down++; A.s.settings.q = A.q === 'ultra' ? 'high' : 'smooth'; A.s.settings.auto = true; ap2Save(); ap2Rebuild(); return; } }
  if (A.s.settings.cycle){ A.cyc = (A.cyc || 0) + dt / 40; const ids = ['golden', 'sunny', 'golden', 'twilight']; const i = Math.floor(A.cyc) % 4, k = A.cyc % 1, e = k * k * (3 - 2 * k); ap2ApplyMood(ap2Lerp(AP2_MOODS[ids[i]], AP2_MOODS[ids[(i + 1) % 4]], e), false); if (Math.floor(A.cyc * 4) !== A.cycEnv){ A.cycEnv = Math.floor(A.cyc * 4); if (AP2R.QUALITY[A.q].env) ap2Env2(); } }
  // camera glide
  A.look.lerp(A.lookTo, Math.min(1, dt * 3)); A.dist += (A.distTo - A.dist) * Math.min(1, dt * 3);
  const yaw = A.yaw + (A.zyaw || 0), el = .42 + A.pitch;
  A.camera.position.set(A.look.x + Math.sin(yaw) * Math.cos(el) * A.dist, A.look.y + Math.sin(el) * A.dist + .4, A.look.z + Math.cos(yaw) * Math.cos(el) * A.dist);
  A.camera.lookAt(A.look.x, A.look.y + .6, A.look.z);
  // crisp shadow frustum that follows what you are looking at
  A.sun.position.copy(A.look).add(A.sunDir.clone().multiplyScalar(40)); A.sun.target.position.copy(A.look);
  A.sky.position.copy(A.camera.position);
  // pets
  A.pets.forEach((P, i) => { if (!P) return; const act = i === A.s.active;
    if (!act && !A.busyPet){ P.wander -= dt; if (P.wander < 0){ P.wander = 3 + Math.random() * 5; const z = AP2_ZPOS[i % 2 ? 'cottage' : 'park']; P.to.set(z[0] + (Math.random() - .5) * 6, 0, z[2] + (Math.random() - .5) * 4 - 1); } }
    ap2AnimPet(P, dt, A.t, act); });
  (A.penPets || []).forEach(P => { if (P) ap2AnimPet(Object.assign(P, {i: -1}), dt, A.t, false); });
  if (A.water) A.water.rotation.y += dt * .1;
  if (A.busy) ap2Busy(dt);
  if (A.game && A.game.tick) A.game.tick(dt);
  // sparkles
  const pos = A.spark.geometry.attributes.position, col = A.spark.geometry.attributes.color;
  A.sparkData.forEach((d, k) => { if (d.life > 0){ d.life -= dt; d.v.y -= dt * .9; d.p.addScaledVector(d.v, dt); pos.setXYZ(k, d.p.x, d.p.y, d.p.z); const f = Math.max(0, Math.min(1, d.life)); col.setXYZ(k, d.c.r * f, d.c.g * f, d.c.b * f); } else pos.setXYZ(k, 0, -999, 0); });
  pos.needsUpdate = col.needsUpdate = true;
  A.lamps.forEach((L, k) => { if (L.light && L.light.isPointLight && !L.glow) L.light.intensity = A.mood.lamp * L.k * (.85 + Math.sin(A.t * 13 + k) * .1 + Math.sin(A.t * 7.3) * .05); });
  A.renderer.render(A.scene, A.camera);
}
/* ----- zones, care, UI ----- */
function ap2ActivePet(){ return ap2 && ap2.s.active >= 0 ? ap2.pets[ap2.s.active] : null; }
function ap2Zone(z, instant){
  const A = ap2; if (!A || !AP2_ZPOS[z]) return; A.zone = z; const p = AP2_ZPOS[z];
  const zy = AP2_ZYAW[z]; A.zyaw = zy; A.lookTo.set(p[0], 0, p[2]); A.distTo = (innerWidth < innerHeight ? 12.5 : 9) * (z === 'spa' ? .8 : 1); if (instant){ A.look.copy(A.lookTo); A.dist = A.distTo; }
  A.yaw = 0; A.pitch = 0;
  const P = ap2ActivePet(); if (P){ P.to.set(p[0] + Math.sin(zy) * 2.2, 0, p[2] + Math.cos(zy) * 2.2); if (instant) P.g.position.copy(P.to); }
  if (!instant) AP2SND.click();
  ap2Ui();
}
function ap2NextZone(d){ const ids = AP2R.ZONES.map(x => x.id); ap2Zone(ids[(ids.indexOf(ap2.zone) + d + ids.length) % ids.length]); }
function ap2Pay(res){
  if (!res || !res.coins) return;
  try { setCoins(Math.min(999999, (typeof coins === 'number' ? coins : 0) + res.coins)); } catch (e){}
}
function ap2Care(act, opt){
  const A = ap2; if (!A) return;
  if (A.busy){ A.busy.t = A.busy.len; ap2Busy(0); }   // finish the last little animation right away
  const i = A.s.active; if (i < 0){ ap2Say('🌼 Adopt a pet in the Adoption Meadow first!'); ap2Zone('meadow'); return; }
  const C = AP2R.CARE[act]; if (C.zone !== A.zone && act !== 'cuddle'){ ap2Zone(C.zone); }
  const pre = A.s.pets[i]; AP2R.decay(pre, Date.now());
  if (pre.needs[C.need] >= AP2R.FULL && !opt){ AP2SND.no(); ap2Say('💤 ' + pre.n + (C.need === 'h' ? ' is full! Try something else.' : C.need === 'c' ? ' is already sparkly clean!' : C.need === 'f' ? ' is happily tired from playing.' : ' feels super loved already!')); return; }
  if ((act === 'fetch' || act === 'bubbles') && !opt){ ap2Game(act); return; }
  const res = AP2R.care(A.s, i, act, opt);
  if (!res.ok){ AP2SND.no(); ap2Say('💤 ' + pre.n + ' needs a little break first.'); return; }
  ap2Save(); ap2Pay(res);
  A.busy = {act, t: 0, len: act === 'bath' ? 2.6 : act === 'brush' ? 2 : 1.8, res};
  const P = ap2ActivePet();
  if (act === 'feed'){ AP2SND.munch(); A.food.visible = true; P.to.set(A.bowl.position.x, 0, A.bowl.position.z + .7); P.anim = {type: 'eat', t: 0, len: 1.8}; }
  if (act === 'brush'){ AP2SND.brush(); }
  if (act === 'bath'){ AP2SND.splash(); P.to.set(A.tubPos.x, 0, A.tubPos.z); }
  if (act === 'cuddle'){ AP2SND.love(); A.distTo = 5.5; P.anim = {type: 'happy', t: 0, len: 1.2}; }
  const msgs = {feed: '🥕 Yum yum! ', brush: '🪮 So fluffy! ', bath: '🫧 Splish splash! ', cuddle: '🤗 Aww, cuddles! ', fetch: '🎾 Great throw! ', bubbles: '🫧 Pop pop pop! '};
  let msg = msgs[act] + (res.gain ? '+' + res.gain + ' 💞' : '(💞 full for today)') + (res.coins ? ' · +' + res.coins + ' 🪙' : '');
  ap2Say(msg);
  if (res.grew != null) setTimeout(() => ap2Grew(i, res), 1300);
  else if (res.unlocked && res.unlocked.length) setTimeout(() => ap2Say('🎁 New dress-up item: ' + res.unlocked.map(id => AP2R.ACC[id].emoji + ' ' + AP2R.ACC[id].name).join(', ')), 2200);
  ap2Ui();
}
function ap2Busy(dt){
  const A = ap2, b = A.busy, P = ap2ActivePet(); b.t += dt;
  if (!P){ A.busy = null; return; }
  const at = P.g.position.clone().add(new THREE.Vector3(0, .7, 0));
  if (b.act === 'brush' && Math.random() < dt * 25) ap2Spark(at, '#ffffff', 2, .9);
  if (b.act === 'bath'){ if (b.t > .6 && Math.random() < dt * 30) ap2Spark(at, '#bfefff', 2, 1.2); P.g.position.y = .62; }
  if (b.act === 'cuddle' && Math.random() < dt * 12) ap2Spark(at.add(new THREE.Vector3(0, .4, 0)), '#ff7fb0', 1, .8);
  if (b.act === 'feed' && b.t > 1.5) A.food.visible = false;
  if (b.t >= b.len){ A.busy = null; A.food.visible = false; if (b.act === 'cuddle') A.distTo = innerWidth < innerHeight ? 13 : 10; if (b.act === 'bath'){ ap2Spark(at, '#ffffff', 25, 1.4); P.anim = {type: 'happy', t: 0, len: 1}; } ap2Zone(A.zone, false); }
}
function ap2Grew(i, res){
  const A = ap2; if (!A) return; const P = A.pets[i], p = A.s.pets[i], S = AP2R.STAGES[res.grew];
  P.scale = S.scale; P.anim = {type: 'grow', t: 0, len: 1.4};
  AP2SND.grow(); ap2Spark(P.g.position.clone().add(new THREE.Vector3(0, .8, 0)), '#ffe27a', 60, 2);
  try { if (typeof confetti === 'function') confetti(); } catch (e){}
  ap2Say('🌟 ' + p.n + ' grew into a ' + S.emoji + ' ' + S.name + '!' + (res.coins ? ' +' + res.coins + ' 🪙' : '') + (res.unlocked && res.unlocked.length ? ' 🎁 Unlocked: ' + res.unlocked.map(id => AP2R.ACC[id].emoji + ' ' + AP2R.ACC[id].name).join(', ') : ''), 5200);
  ap2Ui();
}
function ap2Game(kind){
  const A = ap2; A.game = {kind, phase: 'aim', x: 0, dir: 1, popped: 0, total: 0};
  ap2El('ap2GameT').textContent = kind === 'fetch' ? '🎾 Fetch!' : '🫧 Bubble Pop!';
  const body = ap2El('ap2GameBody'), go = ap2El('ap2GameGo');
  if (kind === 'fetch'){
    body.innerHTML = '<p>Stop the arrow in the <b>golden zone</b> for a super throw!</p><div class="ap2meter"><i class="ap2sweet"></i><b id="ap2Needle"></b></div>'; go.textContent = '🎾 Throw!';
    A.game.tick = dt => { const g = A.game; if (g.phase !== 'aim') return; g.x += g.dir * dt * 1.1; if (g.x > 1){ g.x = 1; g.dir = -1; } if (g.x < 0){ g.x = 0; g.dir = 1; } const n = ap2El('ap2Needle'); if (n) n.style.left = (g.x * 100) + '%'; };
  } else {
    body.innerHTML = '<p>Pop the bubbles before they float away! Tap the big button as each one glows.</p><div class="ap2bubs" id="ap2Bubs"></div>'; go.textContent = '🫧 Pop!';
    A.game.total = 8; A.game.left = 8; A.game.t = 0;
    A.game.tick = dt => { const g = A.game; if (g.phase !== 'aim') return; g.t += dt; if (g.t > .9){ g.t = 0; g.left -= 1; g.glow = !g.glow ? 1 : 0; if (g.left <= 0) ap2GameEnd(g.popped / g.total); } const el = ap2El('ap2Bubs'); if (el) el.innerHTML = '🫧'.repeat(Math.max(0, g.left)) + (g.glow ? ' ✨' : ''); };
  }
  ap2Panel('ap2Game', true);
}
function ap2GameGo(){
  const A = ap2, g = A && A.game; if (!g || g.phase !== 'aim') return;
  if (g.kind === 'fetch'){ g.phase = 'done'; const score = Math.max(0, 1 - Math.abs(g.x - .72) / .5); AP2SND.boing(); ap2GameEnd(score); ap2Throw(score); }
  else { if (g.glow){ g.popped += 1; g.glow = 0; AP2SND.pop(); const P = ap2ActivePet(); if (P) ap2Spark(P.g.position.clone().add(new THREE.Vector3(0, 1.2, 0)), '#bfefff', 10, 1.6); } else AP2SND.no(); }
}
function ap2Throw(score){
  const A = ap2, P = ap2ActivePet(); if (!P) return; const z = AP2_ZPOS.park; const far = 2 + score * 5;
  const from = new THREE.Vector3(z[0], .3, z[2] + 2), to = new THREE.Vector3(z[0] + far * .5, .18, z[2] + 2 - far);
  let t = 0; const old = A.game; A.game = {tick: dt => { t += dt; const k = Math.min(1, t / 1); A.ball.position.lerpVectors(from, to, k); A.ball.position.y = .18 + Math.sin(k * Math.PI) * (1 + score * 2); if (k >= 1 && t < 1.05){ P.to.copy(to); } if (t > 2.4){ P.to.set(z[0], 0, z[2] + 1); A.ball.position.set(z[0] + .4, .18, z[2] + 1.4); P.anim = {type: 'happy', t: 0, len: 1}; A.game = null; } }};
}
function ap2GameEnd(score){
  const A = ap2, kind = A.game && A.game.kind; ap2Panel('ap2Game', false);
  if (kind === 'bubbles') A.game = null;
  ap2Care(kind || 'fetch', {score: Math.max(.05, score)});
}
function ap2Ui(){
  const A = ap2; if (!A) return; const s = A.s;
  ap2El('ap2Coins').textContent = '🪙 ' + (typeof coins === 'number' ? coins : 0);
  const M = AP2R.MOODS.find(m => m.id === s.settings.mood); ap2El('ap2MoodBtn').textContent = s.settings.cycle ? '🔄' : M.emoji;
  A.root.querySelectorAll('.ap2zone').forEach(b => b.classList.toggle('on', b.dataset.zone === A.zone));
  const p = s.pets[s.active];
  const card = ap2El('ap2Card');
  if (p){ AP2R.decay(p, Date.now()); const st = AP2R.stageOf(p.xp), S = AP2R.STAGES[st], N = AP2R.STAGES[st + 1], K = AP2R.PET[p.k], T = AP2R.TIERS[K.t];
    const pct = N ? Math.round((p.xp - S.xp) / (N.xp - S.xp) * 100) : 100;
    card.innerHTML = `<div class="ap2pn"><b>${K.emoji} ${ap2Esc(p.n)}</b> <span class="ap2tier" style="background:${T.color}">${T.emoji} ${T.name}</span></div><div class="ap2st">${S.emoji} ${S.name}${N ? ' → ' + N.emoji + ' ' + N.name : ' · max!'}</div><div class="ap2xp"><i style="width:${pct}%"></i></div><div class="ap2needs">${AP2R.NEEDS.map(k => `<span title="${AP2R.NEED_NAMES[k]}">${{h: '🥕', c: '🫧', f: '🎾', l: '💗'}[k]}<i><b style="width:${Math.round(p.needs[k])}%"></b></i></span>`).join('')}</div>`;
  } else card.innerHTML = '<div class="ap2pn"><b>🐾 No pet yet</b></div><div class="ap2st">Visit the 🌼 Adoption Meadow!</div>';
  const acts = {meadow: [['adopt', '💕 Meet the pets'], ['pets', '🐾 My Pets']], spa: [['brush', '🪮 Brush'], ['bath', '🛁 Bubble Bath'], ['dress', '👗 Dress Up']], park: [['fetch', '🎾 Fetch'], ['bubbles', '🫧 Bubble Pop'], ['cuddle', '🤗 Cuddle']], cottage: [['feed', '🥕 Feed'], ['cuddle', '🤗 Cuddle'], ['dress', '👗 Dress Up']]}[A.zone];
  if (s.pets.length && A.zone !== 'meadow') acts.push(['pets', '🐾 My Pets']);
  ap2El('ap2Acts').innerHTML = acts.map(a => `<button class="ap2big${a[0] === 'adopt' ? ' green' : ''}" data-act="${a[0]}">${a[1]}</button>`).join('');
}
function ap2Act(a){
  if (!ap2) return; AP2SND.click();
  if (a === 'adopt') return ap2AdoptOpen();
  if (a === 'pets') return ap2PetsOpen();
  if (a === 'dress') return ap2DressOpen();
  ap2Care(a);
}
function ap2AdoptOpen(pick){
  const A = ap2, s = A.s; ap2Zone('meadow');
  const body = ap2El('ap2AdoptBody'); const ks = AP2R.todayRoll(s);
  if (pick){ const K = AP2R.PET[pick]; const names = AP2R.NAMES.slice().sort(() => Math.random() - .5).slice(0, 5);
    body.innerHTML = `<p class="ap2lead">${K.emoji} <b>${K.name}</b> · loves ${K.likes}. What will you call your new friend?</p><input id="ap2Name" maxlength="14" placeholder="${K.name.split(' ')[0]}" autocomplete="off"><div class="ap2chips">${names.map(n => `<button class="ap2chip" data-nm="${n}">${n}</button>`).join('')}</div><div class="ap2row"><button class="ap2big green" id="ap2AdoptOk" data-k="${pick}">💕 Adopt!</button></div><p class="ap2msg" id="ap2AdoptMsg"></p>`;
  } else {
    const left = AP2R.REROLLS - (s.roll ? s.roll.n : 0);
    body.innerHTML = `<p class="ap2lead">🧑‍🌾 Willa: “These pals are looking for a home today!” <small>(${s.pets.length}/${AP2R.MAX_PETS} adopted)</small></p><div class="ap2pick">${ks.map(k => { const K = AP2R.PET[k], T = AP2R.TIERS[K.t], have = s.pets.some(p => p.k === k);
      return `<button class="ap2pc${have ? ' have' : ''}" data-pick="${k}"${have ? ' disabled' : ''}><span class="ap2pe">${K.emoji}</span><b>${K.name}</b><span class="ap2tier" style="background:${T.color}">${T.emoji} ${T.name}</span><small>${have ? '🏡 Adopted!' : 'Loves ' + K.likes}</small></button>`; }).join('')}</div><div class="ap2row"><button class="ap2big" id="ap2Reroll"${left > 0 ? '' : ' disabled'}>🎲 New friends (${left} left today)</button></div>`;
  }
  ap2Panel('ap2Adopt', true);
}
function ap2AdoptDo(k, name){
  const A = ap2, r = AP2R.adopt(A.s, k, name);
  const msg = ap2El('ap2AdoptMsg');
  if (!r.ok){ AP2SND.no(); if (msg) msg.textContent = r.why === 'name' ? '🙈 Let’s pick a kinder name!' : r.why === 'have' ? 'You already adopted this pal!' : 'Your sanctuary is full!'; return; }
  AP2SND.adopt(); ap2Save(); ap2Panel('ap2Adopt', false);
  ap2SpawnPet(r.i); ap2Pens(); const P = A.pets[r.i]; const pen = A.penPos[A.s.roll.k.indexOf(k)] || A.penPos[1]; P.g.position.set(pen[0], 0, pen[1]); P.anim = {type: 'happy', t: 0, len: 1.4};
  ap2Spark(P.g.position.clone().add(new THREE.Vector3(0, .6, 0)), '#ff9fd0', 40, 1.6);
  try { if (typeof confetti === 'function') confetti(); } catch (e){}
  ap2Zone('meadow');
  ap2Say('💕 Welcome home, ' + r.pet.n + '! Visit the 🛁 Spa, 🎾 Park and 🏡 Cottage to grow your bond.' + (r.unlocked.length ? ' 🎁 Unlocked: ' + r.unlocked.map(id => AP2R.ACC[id].emoji + ' ' + AP2R.ACC[id].name).join(', ') : ''), 5000);
}
function ap2PetsOpen(){
  const A = ap2, s = A.s;
  ap2El('ap2PetsBody').innerHTML = (s.pets.length ? `<div class="ap2pick">${s.pets.map((p, i) => { const K = AP2R.PET[p.k], S = AP2R.STAGES[AP2R.stageOf(p.xp)]; return `<button class="ap2pc${i === s.active ? ' on' : ''}" data-sel="${i}"><span class="ap2pe">${K.emoji}</span><b>${ap2Esc(p.n)}</b><small>${K.name}</small><small>${S.emoji} ${S.name}</small></button>`; }).join('')}</div>` : '<p>No pets yet — meet some in the 🌼 Adoption Meadow!</p>')
    + `<p class="ap2lead">📖 Pet Album: ${Object.keys(s.seen).length}/${AP2R.PETS.length} met · ${s.pets.length}/${AP2R.PETS.length} adopted</p><div class="ap2album">${AP2R.PETS.map(K => `<span class="${s.pets.some(p => p.k === K.id) ? 'own' : s.seen[K.id] ? 'seen' : ''}" title="${s.seen[K.id] ? K.name : '???'}">${s.seen[K.id] ? K.emoji : '❔'}</span>`).join('')}</div>`;
  ap2Panel('ap2Pets', true);
}
function ap2DressOpen(){
  const A = ap2, s = A.s, p = s.pets[s.active];
  if (!p){ ap2Say('🌼 Adopt a pet first!'); return; }
  if (A.zone !== 'spa' && A.zone !== 'cottage') ap2Zone('spa');
  A.distTo = 5; const P = ap2ActivePet(); if (P && A.zone === 'spa'){ const sz = AP2_ZPOS.spa; P.to.set(sz[0] + 2, 0, sz[2] - 1.4); A.lookTo.set(sz[0] + 2, 0, sz[2] - 1.4); }
  ap2El('ap2DressBody').innerHTML = `<p class="ap2lead">Dress up <b>${ap2Esc(p.n)}</b>! Tap again to take it off. <span class="ap2coins">🪙 ${typeof coins === 'number' ? coins : 0}</span></p>` + AP2R.SLOTS.map(sl => `<div class="ap2slot"><h3>${{head: '🎩 Hats & bows', neck: '💗 Collars', face: '👓 Glasses', back: '🧚 Wings'}[sl]}</h3><div class="ap2accs">${AP2R.ACCS.filter(a => a.slot === sl).map(a => { const has = s.unlocked.indexOf(a.id) >= 0, on = p.acc[sl] === a.id;
    const why = has ? (on ? '✔ Wearing' : 'Wear') : a.u && a.u.price ? 'Buy ' + a.u.price + ' 🪙' : a.u && a.u.stage ? '🔒 ' + AP2R.STAGES[a.u.stage].name : a.u && a.u.pets ? '🔒 Adopt ' + a.u.pets : a.u === 'legacy' ? '🔒 Adopt a Pet 1 pals' : '🔒';
    return `<button class="ap2acc${on ? ' on' : ''}${has ? '' : ' lock'}" data-acc="${a.id}"><span>${a.emoji}</span><b>${a.name}</b><small>${why}</small></button>`; }).join('')}</div></div>`).join('');
  ap2Panel('ap2Dress', true);
}
function ap2AccTap(id){
  const A = ap2, s = A.s, a = AP2R.ACC[id];
  if (s.unlocked.indexOf(id) < 0){
    if (a.u && a.u.price){ const r = AP2R.buy(s, id, typeof coins === 'number' ? coins : 0); if (!r.ok){ AP2SND.no(); ap2Say('🪙 You need ' + a.u.price + ' coins for the ' + a.name + '.'); return; } setCoins(r.coins); AP2SND.adopt(); ap2Say('🛍️ You bought the ' + a.emoji + ' ' + a.name + '!'); }
    else { AP2SND.no(); ap2Say('🔒 Keep caring for your pets to unlock the ' + a.name + '!'); return; }
  }
  const r = AP2R.equip(s, s.active, id); if (!r.ok) return;
  ap2Save(); const P = ap2ActivePet(); if (P) ap2Dress(P.g, s.pets[s.active].acc);
  if (r.on){ AP2SND.pop(); if (P) ap2Spark(P.g.position.clone().add(new THREE.Vector3(0, 1, 0)), '#fff0a0', 20, 1); }
  ap2DressOpen(); ap2Ui();
}
function ap2SetOpen(){
  const A = ap2, s = A.s, q = A.q;
  ap2El('ap2SetBody').innerHTML = `<h3>💡 Lighting mood</h3><div class="ap2row">${AP2R.MOODS.map(m => `<button class="ap2big${!s.settings.cycle && s.settings.mood === m.id ? ' green' : ''}" data-mood="${m.id}">${m.emoji} ${m.name}</button>`).join('')}<button class="ap2big${s.settings.cycle ? ' green' : ''}" data-mood="cycle">🔄 Gentle cycle</button></div>
    <h3>✨ Graphics quality</h3><div class="ap2row">${AP2R.QORDER.map(id => `<button class="ap2big${!s.settings.auto && q === id ? ' green' : ''}" data-q="${id}">${{ultra: '💎', high: '✨', smooth: '⚡'}[id]} ${AP2R.QUALITY[id].name}</button>`).join('')}<button class="ap2big${s.settings.auto ? ' green' : ''}" data-q="auto">🤖 Auto (${AP2R.QUALITY[q].name})</button></div>
    <p class="ap2lead"><small>Ultra: 4K soft shadows, glass &amp; water shine, all lanterns. High: soft shadows. Smooth: fastest, best for phones. ${A.fpsNow ? '· ' + A.fpsNow + ' fps' : ''}</small></p>`;
  ap2Panel('ap2Set', true);
}
function ap2SetMood(m){
  const s = ap2.s;
  if (m === 'cycle'){ s.settings.cycle = !s.settings.cycle; if (!s.settings.cycle) ap2ApplyMood(AP2_MOODS[s.settings.mood], true); }
  else { s.settings.cycle = false; AP2R.setMood(s, m); ap2ApplyMood(AP2_MOODS[m], true); }
  ap2Save(); ap2Ui();
}
function ap2SetQ(q){
  const s = ap2.s;
  if (q === 'auto'){ s.settings.auto = true; s.settings.q = null; } else AP2R.setQuality(s, q);
  ap2Save(); ap2Rebuild(); ap2SetOpen();
}
function ap2Pick(ev){ // click a pet or the mirror in 3D
  const A = ap2; if (!A || ap2AnyPanel()) return;
  const r = A.renderer.domElement.getBoundingClientRect(); const v = new THREE.Vector2((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  const rc = new THREE.Raycaster(); rc.setFromCamera(v, A.camera);
  const hit = rc.intersectObjects(A.scene.children, true).find(h => h.object.userData.petI != null || h.object.userData.pen != null || h.object.userData.act);
  if (!hit) return; const u = hit.object.userData;
  if (u.pen != null && A.penPets[u.pen]) return ap2AdoptOpen(A.penPets[u.pen].k);
  if (u.act === 'dress') return ap2DressOpen();
  if (u.petI != null){ if (u.petI !== A.s.active){ A.s.active = u.petI; ap2Save(); ap2Zone(A.zone); ap2Say('🐾 ' + A.s.pets[u.petI].n + ' is with you now!'); } else { const P = ap2ActivePet(); P.anim = {type: 'happy', t: 0, len: .9}; AP2SND.love(); ap2Spark(P.g.position.clone().add(new THREE.Vector3(0, 1, 0)), '#ff7fb0', 8, .6); } }
}
function ap2Bind(root){
  root.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || !ap2) return;
    if (b.id === 'ap2X') return ap2Close();
    if (b.id === 'ap2SetBtn') return ap2SetOpen();
    if (b.id === 'ap2MoodBtn'){ const s = ap2.s; return ap2SetMood(s.settings.cycle ? s.settings.mood : AP2R.nextMood(s.settings.mood)); }
    if (/^ap2(Adopt|Dress|Pets|Set)X$/.test(b.id)){ ap2Panel(b.closest('.ap2panel').id, false); if (b.id === 'ap2DressX') ap2Zone(ap2.zone); return; }
    if (b.id === 'ap2GameX'){ ap2Panel('ap2Game', false); ap2.game = null; return; }
    if (b.id === 'ap2GameGo') return ap2GameGo();
    if (b.dataset.zone) return ap2Zone(b.dataset.zone);
    if (b.dataset.act) return ap2Act(b.dataset.act);
    if (b.dataset.pick) return ap2AdoptOpen(b.dataset.pick);
    if (b.id === 'ap2Reroll'){ const r = AP2R.reroll(ap2.s); if (r.ok){ AP2SND.boing(); ap2Save(); ap2Pens(); ap2AdoptOpen(); } return; }
    if (b.dataset.nm){ const i = ap2El('ap2Name'); if (i) i.value = b.dataset.nm; return; }
    if (b.id === 'ap2AdoptOk'){ const i = ap2El('ap2Name'); return ap2AdoptDo(b.dataset.k, i ? i.value : ''); }
    if (b.dataset.sel != null){ ap2.s.active = +b.dataset.sel; ap2Save(); ap2Panel('ap2Pets', false); ap2Zone(ap2.zone); return; }
    if (b.dataset.acc) return ap2AccTap(b.dataset.acc);
    if (b.dataset.mood) return ap2SetMood(b.dataset.mood);
    if (b.dataset.q) return ap2SetQ(b.dataset.q);
  });
  let drag = null;
  root.addEventListener('pointerdown', ev => { if (ev.target.id !== 'ap2Cv' && !ev.target.classList.contains('ap2gap') && !ev.target.classList.contains('ap2ui')) return; drag = {x: ev.clientX, y: ev.clientY, moved: 0}; });
  addEventListener('pointermove', ev => { if (!drag || !ap2) return; const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = ev.clientX; drag.y = ev.clientY; ap2.yaw -= dx * .006; ap2.pitch = Math.max(-.3, Math.min(.5, ap2.pitch + dy * .004)); });
  addEventListener('pointerup', ev => { if (drag && drag.moved < 8 && ap2) ap2Pick(ev); drag = null; });
  root.addEventListener('wheel', ev => { if (!ap2 || ap2AnyPanel()) return; ap2.distTo = Math.max(4, Math.min(18, ap2.distTo + ev.deltaY * .01)); }, {passive: true});
  addEventListener('keydown', ev => {
    if (!ap2 || ev.target && /INPUT|TEXTAREA/.test(ev.target.tagName) && ev.key !== 'Escape' && ev.key !== 'Enter') return;
    const k = ev.key.toLowerCase(); let used = true;
    const panel = document.querySelector('#ap2 .ap2panel.show');
    if (k === 'escape'){ if (panel){ const x = panel.querySelector('[id$="X"]'); if (x) x.click(); } else ap2Close(); }
    else if (panel && panel.id === 'ap2Game' && (k === ' ' || k === 'enter')) ap2GameGo();
    else if (panel && k === 'enter' && ev.target && ev.target.id === 'ap2Name'){ const ok = ap2El('ap2AdoptOk'); if (ok) ok.click(); }
    else if (panel) used = false;
    else if (k >= '1' && k <= '4') ap2Zone(AP2R.ZONES[+k - 1].id);
    else if (k === 'q') ap2NextZone(-1); else if (k === 'e') ap2NextZone(1);
    else if (k === 'f') ap2Care('feed'); else if (k === 'b') ap2Care('bath'); else if (k === 'r') ap2Care('brush'); else if (k === 'c') ap2Care('cuddle'); else if (k === 't') ap2Care('fetch');
    else if (k === 'g') ap2DressOpen(); else if (k === 'p') ap2PetsOpen(); else if (k === 'l'){ const s = ap2.s; ap2SetMood(s.settings.cycle ? s.settings.mood : AP2R.nextMood(s.settings.mood)); }
    else if (k === 'arrowleft' || k === 'a') ap2.yaw += .15; else if (k === 'arrowright' || k === 'd') ap2.yaw -= .15;
    else used = false;
    if (used){ ev.preventDefault(); ev.stopImmediatePropagation(); }
  }, true);
  document.addEventListener('visibilitychange', () => { if (ap2) ap2.last = 0; });
}
// controller extras (menus/A/B come from the shared controller code): LB/RB zones, X care, Y dress-up, View mood, right stick camera
function ap2Pad(s){
  if (!ap2) return false;
  if (Math.abs(s.rx) > .12 || Math.abs(s.ry) > .12){ ap2.yaw -= s.rx * .05; ap2.pitch = Math.max(-.3, Math.min(.5, ap2.pitch + s.ry * .03)); }
  if (s.v && (s.v[6] > .3 || s.v[7] > .3)) ap2.distTo = Math.max(4, Math.min(18, ap2.distTo + (s.v[6] - s.v[7]) * .2));
  const panel = document.querySelector('#ap2 .ap2panel.show');
  if (panel && panel.id === 'ap2Game' && (s.jp[0] || s.jp[2])){ ap2GameGo(); return true; }
  if (panel) return false;
  if (s.jp[4]){ ap2NextZone(-1); return true; }
  if (s.jp[5]){ ap2NextZone(1); return true; }
  if (s.jp[2]){ const z = ap2.zone; ap2Act(z === 'meadow' ? 'adopt' : z === 'spa' ? 'brush' : z === 'park' ? 'fetch' : 'feed'); return true; }
  if (s.jp[3]){ ap2DressOpen(); return true; }
  if (s.jp[8]){ const st = ap2.s; ap2SetMood(st.settings.cycle ? st.settings.mood : AP2R.nextMood(st.settings.mood)); return true; }
  return false;
}
function drawAdopt2(g){
  const w = 320, h = 200, sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#4f74cf'); sky.addColorStop(.6, '#ffc283'); sky.addColorStop(1, '#f0a868'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  const sun = g.createRadialGradient(250, 70, 4, 250, 70, 70); sun.addColorStop(0, 'rgba(255,250,220,1)'); sun.addColorStop(.2, 'rgba(255,214,150,.8)'); sun.addColorStop(1, 'rgba(255,180,100,0)'); g.fillStyle = sun; g.fillRect(0, 0, w, h);
  g.fillStyle = '#5f9a3f'; g.beginPath(); g.ellipse(160, 210, 260, 80, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(40,30,20,.35)'; g.beginPath(); g.ellipse(120, 168, 38, 9, 0, 0, Math.PI * 2); g.ellipse(205, 172, 30, 8, 0, 0, Math.PI * 2); g.fill();
  g.font = '64px serif'; g.textAlign = 'center'; g.fillText('🦊', 112, 162); g.font = '48px serif'; g.fillText('🐰', 205, 166); g.font = '30px serif'; g.fillText('✨', 60, 70); g.fillText('🏮', 290, 150);
  g.fillStyle = '#fff'; g.font = 'bold 30px system-ui, sans-serif'; g.strokeStyle = 'rgba(80,40,90,.6)'; g.lineWidth = 6; g.strokeText('2', 32, 182); g.fillText('2', 32, 182);
}
try { if (typeof window !== 'undefined'){ window.AP2 = {open: ap2Open, close: ap2Close, get isOpen(){ return !!ap2; }, pad: ap2Pad, debug: () => ap2, zone: ap2Zone, care: ap2Care, act: ap2Act, adopt: ap2AdoptDo, adoptOpen: ap2AdoptOpen, dress: ap2DressOpen, acc: ap2AccTap, settings: ap2SetOpen, mood: ap2SetMood, quality: ap2SetQ, game: ap2Game, gameGo: ap2GameGo, pets: ap2PetsOpen}; window.ap2Pad = ap2Pad; } } catch (e){}
