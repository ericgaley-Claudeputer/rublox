#!/usr/bin/env node
// Headless playtest for Critter Courier.
//   node tests/playtest/critter_courier.js [--mobile] [--pad] [--out=/workspace/rublox-shots/surprise2]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/surprise2');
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
  const game = url.replace(/\/index\.html.*/, '/critter-courier/');
  const b = await L.launch();
  const ctx = await b.newContext(MOBILE ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript({ path: path.join(__dirname, 'fakepad.js') });
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);
  const pr = async (i, ms) => p.evaluate(async ([i, ms]) => { window.__pad.set(i, 1); await new Promise(r => setTimeout(r, ms)); window.__pad.set(i, 0); await new Promise(r => setTimeout(r, 90)); }, [i, ms || 90]);
  const st = () => p.evaluate(() => CCApp.getState());

  // Home card + badge
  await p.goto(url);
  await p.waitForSelector('#tessaHome .tccard', { timeout: 20000 });
  await p.waitForTimeout(600);
  let card = await p.evaluate(() => { const c = document.querySelector('#tcGrid .tccard[data-tc="critter-courier"]'); return c ? c.textContent.replace(/\s+/g, ' ').trim() : null; });
  if (!card) fail('Critter Courier card missing on Tessa home');
  if (!/Fly the mail/.test(card)) fail('empty badge', card);
  await p.evaluate(() => localStorage.setItem('critterCourierV1', JSON.stringify({ v: 1, designs: [{ name: 'A' }, { name: 'B' }], best: { stars: [3, 2, 0, 0, 0] } })));
  await p.reload();
  await p.waitForSelector('#tessaHome .tccard', { timeout: 20000 });
  await p.waitForTimeout(600);
  card = await p.evaluate(() => { const c = document.querySelector('#tcGrid .tccard[data-tc="critter-courier"]'); return c ? c.textContent.replace(/\s+/g, ' ').trim() : null; });
  if (!/5 stars/.test(card) || !/2 planes/.test(card)) fail('saved badge', card);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-tessa-home.png') });
  await p.evaluate(() => localStorage.removeItem('critterCourierV1'));

  // Workshop
  await p.goto(game);
  await p.waitForFunction(() => window.CCApp);
  if (PAD) await p.evaluate(() => window.__pad && window.__pad.connect());
  await p.waitForTimeout(300);
  const info = await p.evaluate(() => ({ title: document.title, fav: !!document.querySelector('link[rel=icon]'), back: document.querySelector('a.rubloxBack').getAttribute('href') }));
  if (info.title !== 'Critter Courier' || !info.fav || info.back !== '../') fail('page basics', info);
  await p.click('#gBody .optBtn:nth-child(4)');
  let s = await st();
  if (s.design.body !== 'rocket') fail('body pick', s.design);
  await p.click('#tabs [data-tab="pilot"]');
  await p.click('#gPilot .optBtn:nth-child(6)');
  s = await st();
  if (s.design.pilot !== 'fox') fail('pilot pick', s.design);
  await p.click('#undoBtn');
  s = await st();
  if (s.design.pilot !== 'bear') fail('undo', s.design);
  await p.click('#tabs [data-tab="name"]');
  await p.fill('#nameInput', 'Sky Pup');
  await p.click('#saveBtn');
  await p.reload();
  await p.waitForFunction(() => window.CCApp);
  if (PAD) await p.evaluate(() => window.__pad && window.__pad.connect());
  s = await st();
  if (s.saved !== 1 || s.design.name !== 'Sky Pup' || s.design.body !== 'rocket') fail('save/reload', s);
  await p.click('#galleryBtn');
  const gal = await p.$$eval('#galleryList .card', cs => cs.length);
  if (gal !== 1) fail('gallery count', gal);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-gallery.png') });
  await p.click('#galleryClose');
  const png = await p.evaluate(() => { const off = document.createElement('canvas'); return true; });
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-workshop.png') });

  // Fly
  await p.click('#modeFly');
  s = await st();
  if (s.mode !== 'fly' || s.flight.phase !== 'ready') fail('fly mode', s);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-ready.png') });
  if (PAD) {
    await pr(0); // A launch
  } else if (MOBILE) {
    await p.tap('#page');
  } else {
    await p.keyboard.press('Space');
  }
  await p.waitForTimeout(200);
  s = await st();
  if (s.flight.phase !== 'fly') fail('launch', s.flight.phase);
  // autopilot through the route via the sim API, checking ring counting
  const res = await p.evaluate(() => {
    let n = 0;
    while (CCApp.getState().flight.phase === 'fly' && n < 6000) {
      const f = CCApp.getState().flight;
      const next = f.rings.filter(r => !r.got && r.x > f.x - 60).sort((a, b) => a.x - b.x)[0];
      CCApp.stepSim(1, { climb: next ? f.y > next.y + 8 : false });
      n++;
    }
    return CCApp.getState();
  });
  if (res.flight.phase !== 'done' || res.flight.got !== res.flight.total) fail('route finish', res.flight);
  await p.waitForTimeout(200);
  const resultOpen = await p.evaluate(() => document.getElementById('result').classList.contains('open'));
  if (!resultOpen) fail('result modal');
  const stars = await p.textContent('#resultStars');
  if (stars !== '⭐⭐⭐') fail('3 stars', stars);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-result.png'), timeout: 90000, animations: 'disabled' });
  await p.click('#againBtn');
  s = await st();
  if (s.flight.phase !== 'fly') fail('fly again', s.flight.phase);
  if (s.best.stars[0] !== 3) fail('best stars saved', s.best);

  // swoop back (keyboard down on desktop, API elsewhere for touch, pad below)
  if (!MOBILE && !PAD) { await p.keyboard.press('ArrowDown'); }
  else await p.evaluate(() => CCApp.swoop());
  s = await st();
  if (s.flight.loop !== 1) fail('swoop did not start', s.flight);

  if (PAD) {
    await p.evaluate(() => { CCApp.land(); });
    await pr(5); // RB wind up
    s = await st();
    if (s.wind !== 2) fail('RB wind', s.wind);
    await pr(4);
    await pr(2); // X workshop
    s = await st();
    if (s.mode !== 'workshop') fail('X to workshop', s.mode);
    await pr(8); // view gallery
    if (!(await p.evaluate(() => document.getElementById('gallery').classList.contains('open')))) fail('View gallery');
    await pr(1); // B closes modal
    if (await p.evaluate(() => document.getElementById('gallery').classList.contains('open'))) fail('B closes gallery');
  }

  // overlaps at all sizes: workshop, fly, gallery
  const sizes = MOBILE ? SIZES.filter(x => x.tag !== 'desk-1280x800') : (PAD ? [{ tag: 'desk-1280x800', w: 1280, h: 800 }] : SIZES);
  for (const sz of sizes) {
    await p.setViewportSize({ width: sz.w, height: sz.h });
    await p.evaluate(() => { CCApp.setMode('workshop'); CCApp.fit(); });
    await p.waitForTimeout(250);
    let hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap workshop ' + sz.tag, hits);
    await p.evaluate(() => { CCApp.setMode('fly'); CCApp.launch(); CCApp.teleport(1400); CCApp.fit(); });
    await p.waitForTimeout(250);
    hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap fly ' + sz.tag, hits);
    await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, sz.tag + '-fly.png') });
    await p.evaluate(() => CCApp.openGallery());
    await p.waitForTimeout(200);
    hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap gallery ' + sz.tag, hits);
    await p.evaluate(() => CCApp.closeModals());
  }
  if (errs.length) fail('console errors', errs.slice(0, 3));
  console.log('PASS critter_courier ' + tag);
  await b.close(); server.close();
})().catch(e => fail(e && e.stack || e));
