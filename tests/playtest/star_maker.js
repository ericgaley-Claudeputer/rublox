#!/usr/bin/env node
// Headless playtest for Stargazing & Constellation Maker.
//   node tests/playtest/star_maker.js [--mobile] [--pad] [--out=/workspace/rublox-shots/star-maker]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/star-maker');
const MOBILE = !!arg('mobile', false), PAD = !!arg('pad', false);
fs.mkdirSync(OUT, { recursive: true });
const tag = PAD ? 'pad' : MOBILE ? 'phone' : 'desk';

function fail(msg, extra){ console.error('FAIL', msg, extra || ''); process.exit(1); }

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
  const raw = [...document.querySelectorAll('button, a[href], [role=button], .tool, .sw, .themeBtn, .figBtn, .conBtn, input[type=text], input[type=range]')];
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
  const {server, url} = await L.serve();
  const hub = url;
  const game = url.replace(/\/index\.html.*/, '/star-maker/');
  const b = await L.launch();
  const ctxOpts = MOBILE
    ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }
    : { viewport: { width: 1280, height: 800 } };
  const ctx = await b.newContext(ctxOpts);
  await ctx.addInitScript({ path: path.join(__dirname, 'fakepad.js') });
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);

  await p.goto(hub);
  await p.waitForSelector('#tessaHome.show .tccard', { timeout: 20000 });
  await p.waitForTimeout(400);
  const home = await p.evaluate(() => {
    const cards = [...document.querySelectorAll('#tcGrid .tccard')].map(c => ({
      id: c.dataset.tc,
      name: (c.querySelector('h3') || {}).textContent,
      badges: (c.querySelector('.tcbadges') && c.querySelector('.tcbadges').textContent.replace(/\s+/g, ' ').trim()) || ''
    }));
    return { cards };
  });
  console.log('home', JSON.stringify(home));
  const card = home.cards.find(c => c.id === 'star-maker');
  if (!card) fail('Star Maker card missing on Tessa\'s Creations', home);
  if (!/Make a constellation/.test(card.badges || '')) fail('empty badge', card);

  await p.evaluate(() => {
    localStorage.setItem('starMakerV1', JSON.stringify({
      v: 1,
      skies: [
        { id: 's1', name: 'Moon Cat', theme: 'midnight', moon: 'full', figure: 'cat', stars: [{ x: 0.3, y: 0.4, size: 4, color: '#fff8e7', twinkle: true }, { x: 0.5, y: 0.5, size: 5, color: '#ffe066', twinkle: true }], lines: [[0,1]], when: 1 },
        { id: 's2', name: 'Sky Fish', theme: 'aurora', moon: 'new', figure: 'fish', stars: [{ x: 0.4, y: 0.4, size: 4, color: '#b8e0ff', twinkle: true }], lines: [], when: 2 }
      ]
    }));
  });
  await p.reload();
  await p.waitForSelector('#tessaHome.show .tccard', { timeout: 20000 });
  await p.waitForTimeout(400);
  const badged = await p.evaluate(() => {
    const c = document.querySelector('#tcGrid .tccard[data-tc="star-maker"]');
    return c && c.querySelector('.tcbadges') && c.querySelector('.tcbadges').textContent.replace(/\s+/g, ' ').trim();
  });
  console.log('badge', badged);
  if (!/2 constellation/.test(badged || '')) fail('saved badge', badged);
  await p.screenshot({ path: path.join(OUT, tag + '-tessa-home.png') });

  await p.goto(game);
  await p.waitForSelector('#page');
  await p.waitForFunction(() => window.STARApp && document.getElementById('page').width > 10);
  if (PAD) await p.evaluate(() => { if (window.__pad) window.__pad.connect(); });
  await p.waitForTimeout(200);

  const info = await p.evaluate(() => ({
    title: document.title,
    back: [...document.querySelectorAll('a.rubloxBack')].map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') })),
    viewport: document.querySelector('meta[name=viewport]') && document.querySelector('meta[name=viewport]').content,
    st: STARApp.getState()
  }));
  console.log('game', JSON.stringify(info));
  if (info.title !== 'Stargazing & Constellation Maker') fail('title', info);
  if (!info.back.length || info.back.some(b => b.href !== '../' || !/Tessa's Home/.test(b.text))) fail('back link', info);
  if (!/viewport-fit=cover/.test(info.viewport || '')) fail('viewport', info);
  if (info.st.mode !== 'stargaze') fail('default mode', info.st);

  if (PAD) {
    const before = await p.evaluate(() => STARApp.getState().mode);
    await p.evaluate(async () => {
      window.__pad.clear();
      window.__pad.set(2, 1); // X
      await new Promise(r => setTimeout(r, 80));
      window.__pad.set(2, 0);
      await new Promise(r => setTimeout(r, 80));
    });
    const mid = await p.evaluate(() => STARApp.getState().mode);
    if (mid !== 'maker') fail('pad X did not switch to maker', { before, mid });
    await p.evaluate(() => STARApp.setCursor(0.4, 0.4));
    await p.evaluate(async () => {
      window.__pad.set(0, 1); // A place
      await new Promise(r => setTimeout(r, 80));
      window.__pad.set(0, 0);
      await new Promise(r => setTimeout(r, 80));
    });
    const placed = await p.evaluate(() => STARApp.getState().sky.stars.length);
    if (!(placed >= 1)) fail('pad A did not place a star', placed);
    await p.evaluate(async () => {
      window.__pad.set(3, 1); // Y undo
      await new Promise(r => setTimeout(r, 80));
      window.__pad.set(3, 0);
      await new Promise(r => setTimeout(r, 80));
    });
    const afterUndo = await p.evaluate(() => STARApp.getState().sky.stars.length);
    if (afterUndo !== placed - 1) fail('pad Y undo', { placed, afterUndo });
    await p.screenshot({ path: path.join(OUT, tag + '-pad.png') });
  } else {
    await p.evaluate(() => {
      STARApp.setMode('stargaze');
      STARApp.setTheme('aurora');
      STARApp.cycleMoon();
      STARApp.reveal('orion');
    });
    let st = await p.evaluate(() => STARApp.getState());
    const fact = await p.evaluate(() => document.getElementById('factBody').textContent);
    console.log('stargaze', { theme: st.theme, moon: st.moon, revealed: st.revealed, fact: fact.slice(0, 80) });
    if (st.theme !== 'aurora') fail('theme', st.theme);
    if (st.revealed !== 'orion') fail('reveal', st.revealed);
    if (!/Belt/.test(fact) || !/Betelgeuse/.test(fact) || !/Rigel/.test(fact)) fail('orion fact', fact);
    const factOpen = await p.evaluate(() => document.getElementById('fact').classList.contains('open'));
    if (!factOpen) fail('fact card closed');
    await p.screenshot({ path: path.join(OUT, tag + '-stargaze.png') });
    await p.click('#factClose');
    const wish = await p.evaluate(() => {
      const shot = STARApp.spawnShot();
      return STARApp.catchWish(shot.x, shot.y);
    });
    if (!wish) fail('wish not granted');
    const toast = await p.evaluate(() => document.getElementById('toast').textContent);
    if (!/Wish|wish|star|hug|dream/i.test(toast)) fail('wish toast', toast);

    await p.evaluate(() => {
      STARApp.setMode('maker');
      STARApp.setTheme('galaxy');
      STARApp.setBrush({ size: 6, color: 'gold', twinkle: true });
      STARApp.setName('Moon Cat');
      STARApp.placeStar(0.3, 0.4);
      STARApp.placeStar(0.5, 0.45);
      STARApp.placeStar(0.42, 0.62);
      STARApp.setFigure('cat');
    });
    st = await p.evaluate(() => STARApp.getState());
    console.log('maker', st.sky);
    if (st.mode !== 'maker') fail('maker mode');
    if (st.sky.stars.length !== 3) fail('stars', st.sky.stars);
    if (st.sky.lines.length < 2) fail('lines were not connected', st.sky.lines);
    if (st.sky.figure !== 'cat') fail('figure', st.sky.figure);
    if (st.sky.name !== 'Moon Cat') fail('name', st.sky.name);
    const beforeUndo = st.sky.stars.length;
    await p.evaluate(() => STARApp.undo());
    const after = await p.evaluate(() => STARApp.getState().sky.stars.length);
    if (!(after < beforeUndo)) fail('undo', { beforeUndo, after });
    await p.evaluate(() => {
      STARApp.placeStar(0.6, 0.5);
      STARApp.setName('Moon Cat');
    });
    await p.screenshot({ path: path.join(OUT, tag + '-maker.png') });

    await p.click('#saveBtn');
    await p.waitForTimeout(200);
    const saved = await p.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem('starMakerV1') || '{}');
      return { n: (raw.skies || []).length, names: (raw.skies || []).map(s => s.name) };
    });
    console.log('save', saved);
    if (!saved.names.includes('Moon Cat')) fail('save', saved);

    await p.reload();
    await p.waitForSelector('#page');
    await p.waitForFunction(() => window.STARApp);
    const loaded = await p.evaluate(() => {
      const raw = STARApp.loadStore();
      return { names: (raw.skies || []).map(s => s.name), n: (raw.skies || []).length };
    });
    console.log('reload', loaded);
    if (!loaded.names.includes('Moon Cat')) fail('persist', loaded);

    const png = await p.evaluate(() => {
      const url = STARApp.downloadDataURL();
      return { ok: /^data:image\/png/.test(url), bytes: url.length };
    });
    if (!png.ok || png.bytes < 200) fail('png export', png);
    await p.screenshot({ path: path.join(OUT, tag + '-saved.png') });
  }

  const sizes = MOBILE ? SIZES.filter(s => s.tag !== 'desk-1280x800') : (PAD ? [{ tag: 'desk-1280x800', w: 1280, h: 800 }] : SIZES);
  for (const sz of sizes) {
    await p.setViewportSize({ width: sz.w, height: sz.h });
    await p.waitForTimeout(250);
    await p.evaluate(() => {
      if (window.STARApp) { STARApp.closeModals(); STARApp.setMode('stargaze'); STARApp.fit(); }
    });
    await p.waitForTimeout(150);
    let hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap stargaze ' + sz.tag, hits);
    await p.screenshot({ path: path.join(OUT, sz.tag + '-stargaze.png') });
    await p.evaluate(() => STARApp.setMode('maker'));
    await p.waitForTimeout(150);
    hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap maker ' + sz.tag, hits);
    await p.screenshot({ path: path.join(OUT, sz.tag + '-maker.png') });
    await p.click('#galleryBtn');
    await p.waitForSelector('#gallery.open');
    await p.waitForTimeout(150);
    hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap journal ' + sz.tag, hits);
    await p.screenshot({ path: path.join(OUT, sz.tag + '-journal.png') });
    await p.click('#galleryClose');
    await p.waitForTimeout(80);
    await p.evaluate(() => STARApp.setMode('stargaze'));
    await p.click('#cons .conBtn');
    await p.waitForSelector('#fact.open');
    await p.waitForTimeout(150);
    hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap fact ' + sz.tag, hits);
    await p.screenshot({ path: path.join(OUT, sz.tag + '-fact.png') });
    await p.click('#factClose');
    await p.waitForTimeout(80);
  }

  if (errs.length) fail('page errors', errs);
  console.log('ok', tag);
  await b.close();
  server.close();
})().catch(e => { console.error(e); process.exit(1); });
