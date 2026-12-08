#!/usr/bin/env node
// Headless playtest for Marble Run Maker.
//   node tests/playtest/critter_courier.js [--mobile] [--pad] [--out=/workspace/rublox-shots/marble2]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/marble2');
const MOBILE = !!arg('mobile', false), PAD = !!arg('pad', false);
fs.mkdirSync(OUT, { recursive: true });
const tag = PAD ? 'pad' : MOBILE ? 'phone' : 'desk';
function fail(msg, extra){ console.error('FAIL', msg, extra == null ? '' : JSON.stringify(extra).slice(0, 600)); process.exit(1); }

const overlapFn = () => {
  const isShown = el => {
    if (!el || !el.isConnected) return false;
    let p = el;
    while (p && p !== document.documentElement) {
      const ps = getComputedStyle(p);
      if (ps.display === 'none' || ps.visibility === 'hidden' || +ps.opacity === 0) return false;
      p = p.parentElement;
    }
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0 || s.pointerEvents === 'none') return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    if (r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) return false;
    return true;
  };
  const label = el => {
    const id = el.id ? ('#' + el.id) : '';
    const cls = (el.className && typeof el.className === 'string') ? ('.' + el.className.trim().split(/\s+/).slice(0, 3).join('.')) : '';
    const t = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    return (el.tagName.toLowerCase() + id + cls + (t ? (' "' + t + '"') : ''));
  };
  const raw = [...document.querySelectorAll('button, a[href], [role=button], .tool, .sw, .tabBtn, .optBtn, .itemBtn, input[type=text], input[type=range]')];
  const vis = raw.filter(isShown);
  const allLeaf = vis.filter(a => !vis.some(b => b !== a && a.contains(b)));
  const controlAt = (x, y) => {
    let el = document.elementFromPoint(x, y);
    while (el) {
      if (allLeaf.includes(el)) return el;
      el = el.parentElement;
    }
    return null;
  };
  const leaf = allLeaf.filter(el => {
    const r = el.getBoundingClientRect();
    return controlAt(r.left + r.width / 2, r.top + r.height / 2) === el;
  });
  const hits = [];
  const seen = new Set();
  for (let i = 0; i < leaf.length; i++) {
    for (let j = i + 1; j < leaf.length; j++) {
      const A = leaf[i], B = leaf[j];
      const a = A.getBoundingClientRect(), b = B.getBoundingClientRect();
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w <= 2 || h <= 2) continue;
      const area = w * h;
      const minA = Math.min(a.width * a.height, b.width * b.height);
      if (area / minA < 0.02 && area < 8) continue;
      const ix = Math.max(a.left, b.left) + w / 2, iy = Math.max(a.top, b.top) + h / 2;
      const top = controlAt(ix, iy);
      if (top !== A && top !== B) continue;
      const key = [label(A), label(B)].sort().join('||');
      if (seen.has(key)) continue;
      seen.add(key);
      hits.push({ a: label(A), b: label(B), w: Math.round(w), h: Math.round(h), area: Math.round(area) });
    }
  }
  return hits;
};

const SIZES = [
  { tag: 'phone-360x640', w: 360, h: 640 },
  { tag: 'phone-390x844', w: 390, h: 844 },
  { tag: 'phone-412x915', w: 412, h: 915 },
  { tag: 'land-844x390', w: 844, h: 390 },
  { tag: 'tablet-768x1024', w: 768, h: 1024 },
  { tag: 'desk-1280x800', w: 1280, h: 800 }
];


(async () => {
  const { server, url } = await L.serve();
  const game = url.replace(/\/index\.html.*/, '/marble-run/');
  const b = await L.launch();
  const ctx = await b.newContext(MOBILE ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript({ path: path.join(__dirname, 'fakepad.js') });
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);
  const pr = async (i, ms) => p.evaluate(async ([i, ms]) => { window.__pad.set(i, 1); await new Promise(r => setTimeout(r, ms)); window.__pad.set(i, 0); await new Promise(r => setTimeout(r, 90)); }, [i, ms || 90]);
  const st = () => p.evaluate(() => MRApp.getState());
  const boardTap = async (c, r) => {
    const pt = await p.evaluate(([c, r]) => { const b = document.getElementById('page').getBoundingClientRect(); return { x: b.left + (c + 0.5) / 6 * b.width, y: b.top + (r + 0.5) / 8 * b.height }; }, [c, r]);
    if (MOBILE) await p.touchscreen.tap(pt.x, pt.y); else await p.mouse.click(pt.x, pt.y);
  };
  const finish = () => p.evaluate(() => { let n = 0; while (MRApp.getState().sim.phase === 'roll' && n < 3000) { MRApp.stepSim(1); n++; } return n / 60; });

  // Home card + badge
  await p.goto(url);
  await p.waitForSelector('#tessaHome .tccard', { timeout: 20000 });
  await p.waitForTimeout(600);
  let card = await p.evaluate(() => { const c = document.querySelector('#tcGrid .tccard[data-tc="marble-run"]'); return c ? c.textContent.replace(/\s+/g, ' ').trim() : null; });
  if (!card) fail('Marble Run Maker card missing on Tessa home');
  if (!/Build a run/.test(card)) fail('empty badge', card);
  await p.evaluate(() => localStorage.setItem('marbleRunMakerV1', JSON.stringify({ v: 1, runs: [{ name: 'A' }, { name: 'B' }], best: 3 })));
  await p.reload();
  await p.waitForSelector('#tessaHome .tccard', { timeout: 20000 });
  await p.waitForTimeout(600);
  card = await p.evaluate(() => { const c = document.querySelector('#tcGrid .tccard[data-tc="marble-run"]'); return c ? c.textContent.replace(/\s+/g, ' ').trim() : null; });
  if (!/3 best/.test(card) || !/2 runs/.test(card)) fail('saved badge', card);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-tessa-home.png') });
  await p.evaluate(() => localStorage.removeItem('marbleRunMakerV1'));

  // Builder
  await p.goto(game);
  await p.waitForFunction(() => window.MRApp);
  if (PAD) await p.evaluate(() => window.__pad && window.__pad.connect());
  await p.waitForTimeout(300);
  const info = await p.evaluate(() => ({ title: document.title, fav: !!document.querySelector('link[rel=icon]'), back: document.querySelector('a.rubloxBack').getAttribute('href') }));
  if (info.title !== 'Marble Run Maker' || !info.fav || info.back !== '../') fail('page basics', info);
  let s = await st();
  const starterCount = s.run.pieces.length;
  if (starterCount < 5) fail('starter track', s.run);

  // place a loop by tapping a square
  await p.click('#gPieces [data-tool="loop"]');
  await boardTap(4, 2);
  s = await st();
  if (!s.run.pieces.some(x => x.c === 4 && x.r === 2 && x.kind === 'loop')) fail('tap places loop', s.run.pieces);
  await boardTap(4, 2);
  s = await st();
  if (s.run.pieces.some(x => x.c === 4 && x.r === 2)) fail('tap again removes', s.run.pieces);
  await p.click('#undoBtn');
  s = await st();
  if (!s.run.pieces.some(x => x.c === 4 && x.r === 2 && x.kind === 'loop')) fail('undo restores', s.run.pieces);

  // marble + theme + name
  await p.click('#tabs [data-tab="marbles"]');
  await p.click('#gMarbles [data-marble="grape"]');
  await p.click('#tabs [data-tab="theme"]');
  await p.click('#gTheme [data-theme="night"]');
  await p.click('#tabs [data-tab="name"]');
  await p.fill('#nameInput', 'Zig Zag Zoom');
  s = await st();
  if (s.run.marble !== 'grape' || s.run.theme !== 'night' || s.run.name !== 'Zig Zag Zoom') fail('marble/theme/name', s.run);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-build-night.png') });
  await p.click('#tabs [data-tab="theme"]');
  await p.click('#gTheme [data-theme="playroom"]');
  await p.click('#tabs [data-tab="pieces"]');
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-build.png') });

  // save + reload + gallery
  await p.click('#saveBtn');
  await p.reload();
  await p.waitForFunction(() => window.MRApp);
  if (PAD) await p.evaluate(() => window.__pad && window.__pad.connect());
  s = await st();
  if (s.saved !== 1 || s.run.name !== 'Zig Zag Zoom' || s.run.marble !== 'grape') fail('save/reload', s);
  await p.click('#galleryBtn');
  const gal = await p.$$eval('#galleryList .card', cs => cs.length);
  if (gal !== 1) fail('gallery count', gal);
  await p.waitForTimeout(300);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-gallery.png') });
  await p.click('#galleryClose');

  // New gadgets: palette has them, placing + portal twins via Flip
  const palette = await p.$$eval('#gPieces .optBtn', bs => bs.map(b => b.dataset.tool));
  for (const k of ['fan', 'trampoline', 'portal', 'spinner', 'booster']) if (!palette.includes(k)) fail('palette missing ' + k, palette);
  await p.click('#gPieces [data-tool="portal"]');
  await boardTap(4, 1);
  await boardTap(5, 4);
  await boardTap(0, 3);
  s = await st();
  let ports = s.run.pieces.filter(x => x.kind === 'portal');
  if (ports.length !== 3) fail('3 portals placed', ports);
  const portAt = (c) => ports.find(x => x.c === c);
  if (portAt(4).pair !== portAt(5).pair || portAt(0).pair === portAt(4).pair) fail('portal pairing', ports);
  // select the lone portal with the cursor and Flip it into the first pair
  await p.evaluate(() => { MRApp.setTool('star'); });
  // move cursor by keyboard to (0,3)
  await p.evaluate(() => { const c = MRApp.getState().cursor; });
  for (let i = 0; i < 6; i++) await p.keyboard.press('ArrowLeft');
  for (let i = 0; i < 8; i++) await p.keyboard.press('ArrowUp');
  for (let i = 0; i < 3; i++) await p.keyboard.press('ArrowDown');
  await p.keyboard.press('f');
  s = await st();
  ports = s.run.pieces.filter(x => x.kind === 'portal');
  const cnt = {}; ports.forEach(x => { cnt[x.pair] = (cnt[x.pair] || 0) + 1; });
  const lone = ports.find(x => x.c === 0 && x.r === 3);
  if (!lone || cnt[lone.pair] !== 2 || Object.values(cnt).some(n => n > 2)) fail('flip re-pairs lone portal', { cursor: s.cursor, ports });
  await p.evaluate(() => { MRApp.setTool('fan'); MRApp.place(4, 2); MRApp.setTool('spinner'); MRApp.place(5, 2); MRApp.setTool('trampoline'); MRApp.place(5, 6); MRApp.setTool('booster'); MRApp.place(0, 5); MRApp.setTool('ramp'); });
  await p.waitForTimeout(300);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-gadgets.png') });
  // remove the gadgets again so the starter drop below is unchanged
  await p.evaluate(() => {
    MRApp.setTool('erase');
    [[4, 1], [5, 4], [0, 3], [4, 2], [5, 2], [5, 6], [0, 5]].forEach(([c, r]) => MRApp.place(c, r));
    MRApp.setTool('ramp');
  });
  s = await st();
  if (s.run.pieces.some(x => ['fan', 'portal', 'spinner', 'trampoline', 'booster'].includes(x.kind))) fail('erase gadgets', s.run.pieces);

  // top bar never scrolls sideways
  const hdr = await p.evaluate(() => { const h = document.querySelector('header'); const bad = [...h.querySelectorAll('button, a')].filter(b => { const r = b.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1; }).length; return { sw: h.scrollWidth, cw: h.clientWidth, bad }; });
  if (hdr.sw > hdr.cw + 1 || hdr.bad) fail('top bar scrolls sideways', hdr);

  // Drop the starter run
  await p.evaluate(() => MRApp.setDropCol(0));
  if (PAD) await pr(7);
  else if (MOBILE) await p.tap('#goBtn');
  else await p.keyboard.press('d');
  await p.waitForTimeout(150);
  s = await st();
  if (s.sim.phase !== 'roll') fail('drop starts roll', s.sim);
  // puff
  const puffs0 = s.sim.puffs;
  await p.click('#puffBtn');
  s = await st();
  if (s.sim.puffs !== puffs0 - 1) fail('puff', s.sim);
  await p.evaluate(() => { for (let i = 0; i < 100; i++) MRApp.stepSim(1); });
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-roll.png') });
  const secs = await finish();
  await p.waitForTimeout(700);
  s = await st();
  if (s.sim.phase !== 'done') fail('starter reaches basket', s.sim);
  const resultOpen = await p.evaluate(() => document.getElementById('result').classList.contains('open'));
  if (!resultOpen) fail('result modal');
  const stars = await p.textContent('#resultStars');
  if (stars !== '⭐⭐⭐') fail('3 stars', stars);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-result.png') });
  await p.click('#resultBuildBtn');
  s = await st();
  if (s.sim.phase !== 'idle' || s.best < 3) fail('keep building / best', s);

  if (PAD) {
    // D-pad moves cursor, A places, X flips, Y undo, RB cycle piece
    await pr(13); await pr(15);
    const c0 = (await st()).cursor;
    await pr(5); // RB next piece
    s = await st();
    if (s.tool !== 'mushroom' && s.tool !== 'bumper') fail('RB cycles piece', s.tool);
    await pr(4);
    const before = (await st()).run.pieces.length;
    await pr(0); // A place
    s = await st();
    if (s.run.pieces.length === before && !s.run.pieces.length) fail('A places', s.run);
    await pr(3); // Y undo
    await pr(8); // view my runs
    if (!(await p.evaluate(() => document.getElementById('gallery').classList.contains('open')))) fail('View opens gallery');
    await pr(1); // B closes modal
    if (await p.evaluate(() => document.getElementById('gallery').classList.contains('open'))) fail('B closes gallery');
  }

  // overlaps at all sizes: build, rolling, gallery, result
  const sizes = MOBILE ? SIZES.filter(x => x.tag !== 'desk-1280x800') : (PAD ? [{ tag: 'desk-1280x800', w: 1280, h: 800 }] : SIZES);
  for (const sz of sizes) {
    await p.setViewportSize({ width: sz.w, height: sz.h });
    await p.evaluate(() => { MRApp.closeModals(); MRApp.fit(); });
    await p.waitForTimeout(250);
    let hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap build ' + sz.tag, hits);
    await p.evaluate(() => { MRApp.drop(); for (let i = 0; i < 60; i++) MRApp.stepSim(1); MRApp.fit(); });
    await p.waitForTimeout(250);
    hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap roll ' + sz.tag, hits);
    await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, sz.tag + '-roll.png') });
    await p.evaluate(() => MRApp.openGallery());
    await p.waitForTimeout(200);
    hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap gallery ' + sz.tag, hits);
    await p.evaluate(() => { MRApp.closeModals(); for (let i = 0; i < 600; i++) MRApp.stepSim(1); });
    await p.waitForTimeout(700);
    hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap result ' + sz.tag, hits);
    await p.evaluate(() => { MRApp.closeModals(); });
  }
  if (errs.length) fail('console errors', errs.slice(0, 3));
  console.log('PASS marble_run ' + tag);
  await b.close(); server.close();
})().catch(e => fail(e && e.stack || e));
