#!/usr/bin/env node
// Headless playtest for Comic Strip Maker.
//   node tests/playtest/comic_maker.js [--mobile] [--pad] [--out=/workspace/rublox-shots/comic-maker]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/comic-maker');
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
  const raw = [...document.querySelectorAll('button, a[href], [role=button], .tool, .sw, .bgBtn, input[type=text], input[type=range]')];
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

function blankPanels(n) {
  return Array.from({ length: n }, () => ({ bg: 'white', strokes: [], stickers: [], bubbles: [] }));
}

(async () => {
  const {server, url} = await L.serve();
  const hub = url;
  const game = url.replace(/\/index\.html.*/, '/comic-maker/');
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
  const card = home.cards.find(c => c.id === 'comic-maker');
  if (!card) fail('Comic Strip Maker card missing on Tessa\'s Creations', home);
  if (!/Make a comic/.test(card.badges || '')) fail('empty badge', card);

  await p.evaluate((panels) => {
    const rec = { v: 1, comics: [
      { id: 'c1', title: 'Star', layout: '2', panels, when: 1 },
      { id: 'c2', title: 'Moon', layout: '3', panels: panels.concat([{ bg: 'sky', strokes: [], stickers: [], bubbles: [] }]), when: 2 }
    ]};
    rec.comics[1].panels = [
      { bg: 'sky', strokes: [], stickers: [], bubbles: [] },
      { bg: 'white', strokes: [], stickers: [], bubbles: [] },
      { bg: 'meadow', strokes: [], stickers: [], bubbles: [] }
    ];
    localStorage.setItem('comicMakerV1', JSON.stringify(rec));
  }, blankPanels(2));
  await p.reload();
  await p.waitForSelector('#tessaHome.show .tccard', { timeout: 20000 });
  await p.waitForTimeout(400);
  const badged = await p.evaluate(() => {
    const c = document.querySelector('#tcGrid .tccard[data-tc="comic-maker"]');
    return c && c.querySelector('.tcbadges') && c.querySelector('.tcbadges').textContent.replace(/\s+/g, ' ').trim();
  });
  console.log('badge', badged);
  if (!/2 comic/.test(badged || '')) fail('saved badge', badged);
  await p.screenshot({ path: path.join(OUT, tag + '-tessa-home.png') });

  await p.goto(game);
  await p.waitForSelector('#page');
  await p.waitForFunction(() => window.COMICApp && document.getElementById('page').width > 10);
  if (PAD) await p.evaluate(() => { if (window.__pad) window.__pad.connect(); });
  await p.waitForTimeout(200);

  const info = await p.evaluate(() => ({
    title: document.title,
    back: [...document.querySelectorAll('a.rubloxBack')].map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') })),
    viewport: document.querySelector('meta[name=viewport]') && document.querySelector('meta[name=viewport]').content,
    layouts: [...document.querySelectorAll('[data-layout]')].map(b => b.dataset.layout),
    st: { layout: COMICApp.getState().layout, panels: COMICApp.getState().panels.length, title: COMICApp.getState().title }
  }));
  console.log('game', JSON.stringify(info));
  if (info.title !== 'Comic Strip Maker') fail('title', info);
  if (!info.back.length || info.back.some(b => b.href !== '../' || !/Tessa's Home/.test(b.text))) fail('back link', info);
  if (!/viewport-fit=cover/.test(info.viewport || '')) fail('viewport', info);
  if (info.layouts.join() !== '2,3,4,6') fail('layouts', info.layouts);
  if (info.st.layout !== '3' || info.st.panels !== 3) fail('default layout', info.st);

  if (PAD) {
    const before = await p.evaluate(() => COMICApp.getState().selected);
    await p.evaluate(async () => {
      window.__pad.clear();
      window.__pad.set(5, 1); // RB
      await new Promise(r => setTimeout(r, 80));
      window.__pad.set(5, 0);
      await new Promise(r => setTimeout(r, 80));
    });
    const mid = await p.evaluate(() => COMICApp.getState().selected);
    if (mid !== (before + 1) % 3) fail('pad RB did not switch panels', { before, mid });
    await p.evaluate(() => COMICApp.setCursor(0.5, 0.4));
    await p.evaluate(async () => {
      window.__pad.set(0, 1); // A
      await new Promise(r => setTimeout(r, 80));
      window.__pad.set(0, 0);
      await new Promise(r => setTimeout(r, 80));
    });
    const st = await p.evaluate(() => COMICApp.getState());
    const painted = st.panels[st.selected].strokes.length > 0 || st.panels[st.selected].bubbles.length > 0;
    if (!painted) fail('pad A did not add/draw', st.panels[st.selected]);
    await p.screenshot({ path: path.join(OUT, tag + '-pad.png') });
  } else {
    await p.evaluate(() => {
      COMICApp.setLayout('3');
      COMICApp.setTitle('Tessa Time');
      COMICApp.setSelected(0);
      COMICApp.setBg('sky');
      COMICApp.setColor('#ff4d6d');
      COMICApp.drawStroke([{ x: 0.2, y: 0.3 }, { x: 0.5, y: 0.55 }, { x: 0.7, y: 0.4 }], { color: '#ff4d6d', size: 8 });
      COMICApp.setCursor(0.7, 0.3);
      COMICApp.addBubble('speech');
      COMICApp.setCursor(0.3, 0.7);
      COMICApp.addSticker('cat');
    });
    let st = await p.evaluate(() => COMICApp.getState());
    console.log('built', { layout: st.layout, title: st.title, bg: st.panels[0].bg, strokes: st.panels[0].strokes.length, bubbles: st.panels[0].bubbles, stickers: st.panels[0].stickers });
    if (st.layout !== '3' || st.title !== 'Tessa Time') fail('title/layout', st);
    if (st.panels[0].bg !== 'sky') fail('background', st.panels[0].bg);
    if (!st.panels[0].strokes.length) fail('no stroke');
    if (!st.panels[0].bubbles.some(b => b.type === 'speech')) fail('no speech bubble', st.panels[0].bubbles);
    if (!st.panels[0].stickers.some(s => s.id === 'cat')) fail('no cat sticker', st.panels[0].stickers);
    await p.screenshot({ path: path.join(OUT, tag + '-panel.png') });

    const saved = await p.evaluate(() => {
      const rec = COMICApp.save();
      const raw = JSON.parse(localStorage.getItem('comicMakerV1') || '{}');
      return { id: rec && rec.id, n: (raw.comics || []).length, title: rec.title, layout: rec.layout };
    });
    console.log('save', saved);
    if (!saved.id || saved.n < 1 || saved.title !== 'Tessa Time') fail('save', saved);

    await p.reload();
    await p.waitForSelector('#page');
    await p.waitForFunction(() => window.COMICApp);
    const loaded = await p.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem('comicMakerV1') || '{}');
      const rec = (raw.comics || []).find(c => c.title === 'Tessa Time') || raw.comics[0];
      const ok = COMICApp.load(rec.id);
      const st = COMICApp.getState();
      return { ok, title: st.title, layout: st.layout, bg: st.panels[0].bg, strokes: st.panels[0].strokes.length, bubble: st.panels[0].bubbles[0] && st.panels[0].bubbles[0].type, sticker: st.panels[0].stickers[0] && st.panels[0].stickers[0].id };
    });
    console.log('reload', loaded);
    if (!loaded.ok || loaded.title !== 'Tessa Time' || loaded.bg !== 'sky' || loaded.strokes < 1 || loaded.bubble !== 'speech' || loaded.sticker !== 'cat') fail('load after reload', loaded);

    const png = await p.evaluate(() => {
      const url = COMICApp.downloadDataURL();
      return { ok: /^data:image\/png/.test(url), bytes: url.length };
    });
    if (!png.ok || png.bytes < 200) fail('png export', png);
    await p.screenshot({ path: path.join(OUT, tag + '-saved.png') });
  }

  const sizes = MOBILE ? SIZES.filter(s => s.tag !== 'desk-1280x800') : (PAD ? [{ tag: 'desk-1280x800', w: 1280, h: 800 }] : SIZES);
  for (const sz of sizes) {
    await p.setViewportSize({ width: sz.w, height: sz.h });
    await p.waitForTimeout(250);
    await p.evaluate(() => { if (window.COMICApp) COMICApp.fit(); document.getElementById('gallery').classList.remove('open'); });
    await p.waitForTimeout(150);
    let hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap editor ' + sz.tag, hits);
    await p.screenshot({ path: path.join(OUT, sz.tag + '-editor.png') });
    await p.click('#galleryBtn');
    await p.waitForSelector('#gallery.open');
    await p.waitForTimeout(150);
    hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap gallery ' + sz.tag, hits);
    await p.screenshot({ path: path.join(OUT, sz.tag + '-gallery.png') });
    await p.click('#galleryClose');
    await p.waitForTimeout(80);
  }

  if (errs.length) fail('page errors', errs);
  console.log('ok', tag);
  await b.close();
  server.close();
})().catch(e => { console.error(e); process.exit(1); });
