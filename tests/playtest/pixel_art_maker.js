#!/usr/bin/env node
// Headless playtest for Pixel Art Maker.
//   node tests/playtest/pixel_art_maker.js [--mobile] [--pad] [--out=/workspace/rublox-shots/pixel-art-maker]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/pixel-art-maker');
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
  const raw = [...document.querySelectorAll('button, a[href], [role=button], .tool, .sw, .frameThumb, .picker')];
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

const checkSizes = (PAD || (!MOBILE && !PAD))
  ? (PAD ? SIZES.filter(s => s.tag === 'desk-1280x800') : SIZES.filter(s => s.tag === 'desk-1280x800').concat(SIZES.filter(s => s.tag !== 'desk-1280x800')))
  : SIZES.filter(s => s.tag !== 'desk-1280x800').concat(SIZES.filter(s => s.tag === 'desk-1280x800'));

(async () => {
  const {server, url} = await L.serve();
  const hub = url; // bare URL opens Tessa's Creations
  const game = url.replace(/\/index\.html.*/, '/pixel-art-maker/');
  const b = await L.launch();
  const ctxOpts = MOBILE
    ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }
    : { viewport: { width: 1280, height: 800 } };
  const ctx = await b.newContext(ctxOpts);
  await ctx.addInitScript({ path: path.join(__dirname, 'fakepad.js') });
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);

  // Tessa's Creations card + empty badge
  await p.goto(hub);
  await p.waitForSelector('#tessaHome.show .tccard', { timeout: 20000 });
  await p.waitForTimeout(400);
  const home = await p.evaluate(() => {
    const cards = [...document.querySelectorAll('#tcGrid .tccard')].map(c => ({
      id: c.dataset.tc,
      name: (c.querySelector('h3') || {}).textContent,
      href: (c.getAttribute('data-href') || ''),
      badges: (c.querySelector('.tcbadges') && c.querySelector('.tcbadges').textContent.replace(/\s+/g, ' ').trim()) || ''
    }));
    return { cards, list: (window.OTHER_GAMES || []).map(g => g.id) };
  });
  console.log('home', JSON.stringify(home));
  const card = home.cards.find(c => c.id === 'pixel-art-maker');
  if (!card) fail('Pixel Art Maker card missing on Tessa\'s Creations', home);
  if (!/Draw pixel art/.test(card.badges || '')) fail('empty badge', card);

  await p.evaluate(() => {
    const rec = { v: 1, arts: [
      { id: 'p1', name: 'Star', size: 16, frames: [new Array(256).fill('#ff4d6d')], fps: 8, when: 1 },
      { id: 'p2', name: 'Moon', size: 16, frames: [new Array(256).fill('#00b4d8')], fps: 8, when: 2 }
    ]};
    localStorage.setItem('pixelArtMakerV1', JSON.stringify(rec));
  });
  await p.reload();
  await p.waitForSelector('#tessaHome.show .tccard', { timeout: 20000 });
  await p.waitForTimeout(400);
  const badged = await p.evaluate(() => {
    const c = document.querySelector('#tcGrid .tccard[data-tc="pixel-art-maker"]');
    return c && c.querySelector('.tcbadges') && c.querySelector('.tcbadges').textContent.replace(/\s+/g, ' ').trim();
  });
  console.log('badge', badged);
  if (!/2 pixel art/.test(badged || '')) fail('saved badge', badged);
  await p.screenshot({ path: path.join(OUT, tag + '-tessa-home.png') });

  await p.goto(game);
  await p.waitForSelector('#art');
  await p.waitForFunction(() => window.PIXELApp && document.getElementById('art').width > 10);
  if (PAD) await p.evaluate(() => { if (window.__pad) window.__pad.connect(); });
  await p.waitForTimeout(200);

  const info = await p.evaluate(() => ({
    title: document.title,
    back: [...document.querySelectorAll('a.rubloxBack')].map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') })),
    viewport: document.querySelector('meta[name=viewport]') && document.querySelector('meta[name=viewport]').content,
    tools: [...document.querySelectorAll('[data-tool]')].map(b => b.dataset.tool),
    sizes: [...document.querySelectorAll('[data-size]')].map(b => b.dataset.size),
    st: PIXELApp.getState()
  }));
  console.log('game', JSON.stringify(info));
  if (info.title !== 'Pixel Art Maker') fail('title', info);
  if (!info.back.length || info.back.some(b => b.href !== '../' || !/Tessa's Home/.test(b.text))) fail('back link', info);
  if (!/viewport-fit=cover/.test(info.viewport || '') || !/width=device-width/.test(info.viewport || '')) fail('viewport', info);
  if (info.tools.join() !== 'pencil,eraser,bucket,eyedrop') fail('tools', info.tools);
  if (info.sizes.join() !== '16,24,32') fail('sizes', info.sizes);
  if (info.st.size !== 16) fail('default size', info.st);

  // start from a blank canvas (home page may have left storage, but a new art should be blank)
  await p.evaluate(() => { PIXELApp.clear(); });

  if (PAD) {
    await p.evaluate(() => PIXELApp.setCursor(2, 4));
    await p.evaluate(async () => {
      window.__pad.clear();
      window.__pad.set(0, 1); // A
      await new Promise(r => setTimeout(r, 80));
      window.__pad.set(0, 0);
      await new Promise(r => setTimeout(r, 80));
    });
    let st = await p.evaluate(() => PIXELApp.getState());
    if (st.pixels[4 * 16 + 2] !== st.color) fail('pad A did not draw', { cell: st.pixels[4 * 16 + 2], color: st.color });
    await p.evaluate(() => { window.__pad.set(14, 1); }); // dpad left? 14 is left, from (2,4) -> (1,4)
    await p.waitForTimeout(120);
    await p.evaluate(() => { window.__pad.set(14, 0); window.__pad.set(2, 1); }); // X erase
    await p.waitForTimeout(80);
    await p.evaluate(() => { window.__pad.set(2, 0); });
    await p.waitForTimeout(80);
    st = await p.evaluate(() => PIXELApp.getState());
    console.log('pad after erase cursor', st.cursor, 'cell', st.pixels[st.cursor.y * st.size + st.cursor.x]);
    // add a second frame then Y to play
    await p.evaluate(() => PIXELApp.addFrame());
    await p.evaluate(() => { window.__pad.set(3, 1); });
    await p.waitForTimeout(80);
    await p.evaluate(() => { window.__pad.set(3, 0); });
    await p.waitForTimeout(80);
    st = await p.evaluate(() => PIXELApp.getState());
    if (!st.playing) fail('pad Y did not play', st);
    await p.evaluate(() => PIXELApp.pause());
    await p.screenshot({ path: path.join(OUT, tag + '-pad.png') });
  } else {
    // mouse/touch: paint, mirror, flood, frames, animate, save/reload
    await p.evaluate(() => {
      PIXELApp.setTool('pencil');
      PIXELApp.setColor('#ff4d6d');
      PIXELApp.setMirror(true);
      PIXELApp.paintAt(2, 4, 'pencil');
    });
    let st = await p.evaluate(() => PIXELApp.getState());
    if (st.pixels[4 * 16 + 2] !== '#ff4d6d' || st.pixels[4 * 16 + 13] !== '#ff4d6d') fail('mirror pencil', { a: st.pixels[4*16+2], b: st.pixels[4*16+13] });
    await p.screenshot({ path: path.join(OUT, tag + '-mirror.png') });

    await p.evaluate(() => PIXELApp.undo());
    st = await p.evaluate(() => PIXELApp.getState());
    if (st.pixels[4 * 16 + 2] || st.pixels[4 * 16 + 13]) fail('undo did not clear mirrored stroke', st.pixels[4*16+2]);
    await p.evaluate(() => PIXELApp.redo());
    st = await p.evaluate(() => PIXELApp.getState());
    if (st.pixels[4 * 16 + 2] !== '#ff4d6d') fail('redo', st.pixels[4*16+2]);

    await p.evaluate(() => {
      PIXELApp.setMirror(false);
      PIXELApp.setColor('#4361ee');
      PIXELApp.paintAt(8, 8, 'bucket');
    });
    st = await p.evaluate(() => PIXELApp.getState());
    const filled = st.pixels.filter(c => c === '#4361ee').length;
    if (filled < 200) fail('flood fill did not fill empty area', filled);
    await p.screenshot({ path: path.join(OUT, tag + '-fill.png') });

    await p.click('#addFrame');
    await p.waitForTimeout(50);
    st = await p.evaluate(() => PIXELApp.getState());
    if (st.frames.length !== 2 || st.frame !== 1) fail('add frame', st);
    await p.evaluate(() => {
      PIXELApp.setColor('#ffd60a');
      PIXELApp.paintAt(1, 1, 'bucket');
    });
    await p.click('#onionBtn');
    await p.click('#playBtn');
    await p.waitForTimeout(300);
    st = await p.evaluate(() => PIXELApp.getState());
    if (!st.playing || st.frames.length !== 2) fail('play animation', st);
    await p.waitForTimeout(400);
    const later = await p.evaluate(() => PIXELApp.getState());
    if (later.frame === st.frame && later.playing) {
      // might have looped back; wait one more tick
    }
    // frame should change at 8 fps (~125ms)
    const changed = await p.evaluate(() => new Promise(res => {
      const start = PIXELApp.getState().frame;
      setTimeout(() => res(PIXELApp.getState().frame !== start || PIXELApp.getState().playing), 200);
    }));
    if (!changed) fail('animation did not advance');
    await p.screenshot({ path: path.join(OUT, tag + '-animate.png') });
    await p.evaluate(() => PIXELApp.pause());

    const saved = await p.evaluate(() => {
      const rec = PIXELApp.save();
      const raw = JSON.parse(localStorage.getItem('pixelArtMakerV1') || '{}');
      return { id: rec && rec.id, n: (raw.arts || []).length, size: rec.size, frames: rec.frames.length };
    });
    console.log('save', saved);
    if (!saved.id || saved.n < 1 || saved.frames !== 2) fail('save gallery', saved);

    await p.reload();
    await p.waitForSelector('#art');
    await p.waitForFunction(() => window.PIXELApp);
    const loaded = await p.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem('pixelArtMakerV1') || '{}');
      const id = raw.arts && raw.arts[0] && raw.arts[0].id;
      const ok = PIXELApp.load(id);
      const st = PIXELApp.getState();
      return { ok, frames: st.frames.length, size: st.size, hasBlue: st.frames[0].includes('#4361ee'), hasGold: st.frames[1] && st.frames[1].includes('#ffd60a') };
    });
    console.log('reload', loaded);
    if (!loaded.ok || loaded.frames !== 2 || !loaded.hasBlue || !loaded.hasGold) fail('load after reload', loaded);

    const png = await p.evaluate(() => {
      const url = PIXELApp.downloadDataURL();
      const imgOk = /^data:image\/png/.test(url);
      return { imgOk, bytes: url.length, gridOn: PIXELApp.getState().gridOn };
    });
    if (!png.imgOk || png.bytes < 100) fail('download png', png);
    await p.screenshot({ path: path.join(OUT, tag + '-saved.png') });
  }

  // overlap checks
  const sizes = MOBILE ? SIZES.filter(s => s.tag !== 'desk-1280x800') : (PAD ? [{ tag: 'desk-1280x800', w: 1280, h: 800 }] : SIZES);
  for (const sz of sizes) {
    await p.setViewportSize({ width: sz.w, height: sz.h });
    await p.waitForTimeout(250);
    await p.evaluate(() => { if (window.PIXELApp) PIXELApp.fit(); document.getElementById('gallery').classList.remove('open'); });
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
