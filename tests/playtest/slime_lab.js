#!/usr/bin/env node
// Headless playtest for Slime & Potion Mixing Lab.
//   node tests/playtest/slime_lab.js [--mobile] [--pad] [--out=/workspace/rublox-shots/slime-lab]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/slime-lab');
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
  const raw = [...document.querySelectorAll('button, a[href], [role=button], .tool, .sw, .baseBtn, .mixBtn, .ingBtn, input[type=text], input[type=range]')];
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
  const game = url.replace(/\/index\.html.*/, '/slime-lab/');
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
  const card = home.cards.find(c => c.id === 'slime-lab');
  if (!card) fail('Slime & Potion Lab card missing on Tessa\'s Creations', home);
  if (!/Mix & brew/.test(card.badges || '')) fail('empty badge', card);

  await p.evaluate(() => {
    localStorage.setItem('slimeLabV1', JSON.stringify({
      v: 1,
      slimes: [{ id: 's1', name: 'Goop', base: 'glossy', colors: ['pink','sky'], mixins: ['glitter'], when: 1 }],
      potions: [],
      discovered: ['giggle', 'floatcloud']
    }));
  });
  await p.reload();
  await p.waitForSelector('#tessaHome.show .tccard', { timeout: 20000 });
  await p.waitForTimeout(400);
  const badged = await p.evaluate(() => {
    const c = document.querySelector('#tcGrid .tccard[data-tc="slime-lab"]');
    return c && c.querySelector('.tcbadges') && c.querySelector('.tcbadges').textContent.replace(/\s+/g, ' ').trim();
  });
  console.log('badge', badged);
  if (!/1 slime/.test(badged || '') || !/2 potion/.test(badged || '')) fail('saved badge', badged);
  await p.screenshot({ path: path.join(OUT, tag + '-tessa-home.png') });

  await p.goto(game);
  await p.waitForSelector('#page');
  await p.waitForFunction(() => window.SLIMEApp && document.getElementById('page').width > 10);
  if (PAD) await p.evaluate(() => { if (window.__pad) window.__pad.connect(); });
  await p.waitForTimeout(200);

  const info = await p.evaluate(() => ({
    title: document.title,
    back: [...document.querySelectorAll('a.rubloxBack')].map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') })),
    viewport: document.querySelector('meta[name=viewport]') && document.querySelector('meta[name=viewport]').content,
    st: SLIMEApp.getState()
  }));
  console.log('game', JSON.stringify(info));
  if (info.title !== 'Slime & Potion Mixing Lab') fail('title', info);
  if (!info.back.length || info.back.some(b => b.href !== '../' || !/Tessa's Home/.test(b.text))) fail('back link', info);
  if (!/viewport-fit=cover/.test(info.viewport || '')) fail('viewport', info);
  if (info.st.mode !== 'slime') fail('default mode', info.st);

  if (PAD) {
    const before = await p.evaluate(() => SLIMEApp.getState().mode);
    await p.evaluate(async () => {
      window.__pad.clear();
      window.__pad.set(2, 1); // X
      await new Promise(r => setTimeout(r, 80));
      window.__pad.set(2, 0);
      await new Promise(r => setTimeout(r, 80));
    });
    const mid = await p.evaluate(() => SLIMEApp.getState().mode);
    if (mid !== 'potion') fail('pad X did not switch to potion', { before, mid });
    await p.evaluate(async () => {
      window.__pad.set(2, 1);
      await new Promise(r => setTimeout(r, 80));
      window.__pad.set(2, 0);
      await new Promise(r => setTimeout(r, 80));
    });
    const back = await p.evaluate(() => SLIMEApp.getState().mode);
    if (back !== 'slime') fail('pad X did not switch back', back);
    await p.evaluate(() => SLIMEApp.setCursor(0.5, 0.4));
    const pokedBefore = await p.evaluate(() => SLIMEApp.getState().slime.poked);
    await p.evaluate(() => { SLIMEApp.poke(0.5, 0.4); });
    const poked = await p.evaluate(() => SLIMEApp.getState().slime.poked);
    if (!(poked > pokedBefore)) fail('poke', { pokedBefore, poked });
    await p.evaluate(async () => {
      window.__pad.set(3, 1); // Y mute
      await new Promise(r => setTimeout(r, 80));
      window.__pad.set(3, 0);
      await new Promise(r => setTimeout(r, 80));
    });
    const muted = await p.evaluate(() => SLIMEApp.getState().muted);
    if (!muted) fail('pad Y mute', muted);
    await p.screenshot({ path: path.join(OUT, tag + '-pad.png') });
  } else {
    await p.evaluate(() => {
      SLIMEApp.setMode('slime');
      SLIMEApp.setBase('fluffy');
      SLIMEApp.addColor('pink');
      SLIMEApp.addColor('sky');
      SLIMEApp.addMixin('glitter');
      SLIMEApp.setName('Galaxy Goop');
      SLIMEApp.poke(0.5, 0.42);
      SLIMEApp.stretch(0.6);
    });
    let st = await p.evaluate(() => SLIMEApp.getState());
    console.log('slime', st.slime);
    if (st.slime.base !== 'fluffy') fail('base', st.slime);
    if (st.slime.colors.length < 2) fail('colors', st.slime.colors);
    if (!st.slime.mixins.includes('glitter')) fail('glitter', st.slime.mixins);
    if (!(st.slime.poked >= 2)) fail('poke/stretch', st.slime);
    if (st.slime.name !== 'Galaxy Goop') fail('name', st.slime);
    await p.screenshot({ path: path.join(OUT, tag + '-slime.png') });

    await p.click('#saveBtn');
    await p.waitForTimeout(200);
    const saved = await p.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem('slimeLabV1') || '{}');
      return { n: (raw.slimes || []).length, names: (raw.slimes || []).map(s => s.name) };
    });
    console.log('save slime', saved);
    if (!saved.names.includes('Galaxy Goop')) fail('save slime', saved);

    await p.evaluate(() => {
      SLIMEApp.setMode('potion');
      SLIMEApp.addIngredient('berry');
      SLIMEApp.addIngredient('mint');
      SLIMEApp.stir();
      SLIMEApp.brew();
    });
    st = await p.evaluate(() => SLIMEApp.getState());
    console.log('potion', st.pot);
    if (!st.pot.lastBrew || st.pot.lastBrew.id !== 'giggle') fail('brew', st.pot);
    if (!st.store.discovered.includes('giggle')) fail('discover', st.store);
    await p.click('#bookBtn');
    await p.waitForSelector('#book.open');
    const book = await p.evaluate(() => [...document.querySelectorAll('#bookList .card')].map(c => c.textContent.replace(/\s+/g, ' ').trim()));
    console.log('book', book.slice(0, 3), 'n=', book.length);
    if (book.length < 12) fail('recipe book size', book.length);
    if (!book.some(t => /Giggle Fizz/.test(t))) fail('recipe book missing giggle', book);
    await p.screenshot({ path: path.join(OUT, tag + '-potion.png') });
    await p.click('#bookClose');
    await p.waitForTimeout(80);

    await p.evaluate(() => SLIMEApp.setName('Silly Sip'));
    await p.click('#saveBtn');
    await p.waitForTimeout(200);

    await p.reload();
    await p.waitForSelector('#page');
    await p.waitForFunction(() => window.SLIMEApp);
    const loaded = await p.evaluate(() => {
      const raw = SLIMEApp.loadStore();
      return {
        slimes: (raw.slimes || []).map(s => s.name),
        discovered: raw.discovered || [],
        potions: (raw.potions || []).map(p => p.name)
      };
    });
    console.log('reload', loaded);
    if (!loaded.slimes.includes('Galaxy Goop')) fail('slime persist', loaded);
    if (!loaded.discovered.includes('giggle')) fail('potion persist', loaded);
    if (!loaded.potions.includes('Silly Sip')) fail('saved potion persist', loaded);

    const png = await p.evaluate(() => {
      const url = SLIMEApp.downloadDataURL();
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
      if (window.SLIMEApp) { SLIMEApp.closeModals(); SLIMEApp.setMode('slime'); SLIMEApp.fit(); }
    });
    await p.waitForTimeout(150);
    let hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap slime editor ' + sz.tag, hits);
    await p.screenshot({ path: path.join(OUT, sz.tag + '-slime.png') });
    await p.evaluate(() => SLIMEApp.setMode('potion'));
    await p.waitForTimeout(150);
    hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap potion editor ' + sz.tag, hits);
    await p.screenshot({ path: path.join(OUT, sz.tag + '-potion.png') });
    await p.click('#bookBtn');
    await p.waitForSelector('#book.open');
    await p.waitForTimeout(150);
    hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap recipe book ' + sz.tag, hits);
    await p.screenshot({ path: path.join(OUT, sz.tag + '-book.png') });
    await p.click('#bookClose');
    await p.waitForTimeout(80);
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
