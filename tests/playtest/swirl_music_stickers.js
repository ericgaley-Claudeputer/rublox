#!/usr/bin/env node
// Headless playtest for Swirl Paint music, transitions, stickers and frames.
//   node tests/playtest/swirl_music_stickers.js [--mobile] [--out=/workspace/rublox-shots/swirl-music-stickers]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/swirl-music-stickers');
const MOBILE = !!arg('mobile', false);
fs.mkdirSync(OUT, { recursive: true });
const tag = MOBILE ? 'phone' : 'desk';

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
  const raw = [...document.querySelectorAll('button, a[href], [role=button], .tool, .big')];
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

const SIZES = MOBILE
  ? [
      { tag: 'phone-360x640', w: 360, h: 640 },
      { tag: 'phone-390x844', w: 390, h: 844 },
      { tag: 'land-844x390', w: 844, h: 390 },
      { tag: 'tablet-768x1024', w: 768, h: 1024 }
    ]
  : [{ tag: 'desk-1280x800', w: 1280, h: 800 }];

(async () => {
  const {server, url} = await L.serve();
  const swirl = url.replace(/\/index\.html$/, '/swirl-paint/');
  const b = await L.launch();
  const ctxOpts = MOBILE
    ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }
    : { viewport: { width: 1280, height: 800 } };
  const ctx = await b.newContext(ctxOpts);
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);

  await p.goto(swirl);
  await p.waitForSelector('#ssOrderBtn');

  const items = await p.evaluate(() => {
    function pic(color, letter) {
      const c = document.createElement('canvas'); c.width = 240; c.height = 180;
      const g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, 240, 180);
      g.fillStyle = '#fff'; g.font = 'bold 72px sans-serif'; g.fillText(letter, 90, 115);
      const url = c.toDataURL('image/png');
      return { thumb: url, full: url, img: url };
    }
    const now = 1700000000000;
    return [
      Object.assign({ id: 'red', when: now + 3000, template: null, paper: 'plain' }, pic('#e03131', 'A')),
      Object.assign({ id: 'green', when: now + 2000, template: null, paper: 'plain' }, pic('#2f9e44', 'B')),
      Object.assign({ id: 'blue', when: now + 1000, template: null, paper: 'plain' }, pic('#1971c2', 'C'))
    ];
  });
  await p.evaluate(async (drawings) => {
    const db = await new Promise((ok, bad) => {
      const r = indexedDB.open('swirlPaintLibrary', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('drawings', { keyPath: 'id' });
      r.onsuccess = () => ok(r.result);
      r.onerror = () => bad(r.error);
    });
    await new Promise((ok, bad) => {
      const tx = db.transaction('drawings', 'readwrite');
      const st = tx.objectStore('drawings');
      st.clear();
      drawings.forEach(d => st.put(d));
      tx.oncomplete = ok; tx.onerror = () => bad(tx.error);
    });
    if (typeof showLibrary === 'function') showLibrary();
  }, items);
  await p.waitForTimeout(300);

  await p.click('#ssBtn');
  await p.waitForSelector('#slideshow.open');
  await p.waitForTimeout(400);
  const ui = await p.evaluate(() => ({
    music: !!document.getElementById('ssMusicBtn'),
    mute: !!document.getElementById('ssMuteBtn'),
    trans: !!document.getElementById('ssTransBtn'),
    tracks: typeof SWIRL_TRACKS === 'undefined' ? 0 : SWIRL_TRACKS.length,
    transN: typeof SWIRL_TRANS === 'undefined' ? 0 : SWIRL_TRANS.length
  }));
  if (!ui.music || !ui.mute || !ui.trans || ui.tracks !== 5 || ui.transN !== 6) fail('slideshow chrome', ui);
  await p.screenshot({ path: path.join(OUT, tag + '-slideshow.png') });

  await p.click('#ssMusicBtn');
  await p.waitForSelector('#ssMusicTray.open');
  const tracks = await p.evaluate(() => [...document.querySelectorAll('#ssMusicTray [data-track]')].map(b => b.dataset.track));
  if (tracks.join() !== 'off,bossa,lullaby,arcade,piano') fail('tracks', tracks);
  await p.click('#ssMusicTray [data-track="arcade"]');
  await p.waitForTimeout(200);
  const mus = await p.evaluate(() => {
    const pr = JSON.parse(localStorage.getItem('swirlPrefs') || '{}');
    return { music: pr.ssMusic, muted: pr.ssMuted, ac: !!(window.AC && AC.state), nodes: (typeof musicNodes !== 'undefined') && musicNodes.length };
  });
  console.log('music', mus);
  if (mus.music !== 'arcade' || mus.muted) fail('music not saved', mus);
  await p.screenshot({ path: path.join(OUT, tag + '-music-tray.png') });

  await p.click('#ssTransBtn');
  await p.waitForSelector('#ssTransTray.open');
  await p.click('#ssTransTray [data-trans="spin"]');
  await p.waitForTimeout(500);
  const trans = await p.evaluate(() => ({
    pref: JSON.parse(localStorage.getItem('swirlPrefs') || '{}').ssTrans,
    cls: document.querySelector('#slideshow canvas.show') && document.querySelector('#slideshow canvas.show').className,
    data: document.getElementById('ssCount').dataset.trans
  }));
  console.log('trans', trans);
  if (trans.pref !== 'spin' || trans.data !== 'spin' || !/ss-spin/.test(trans.cls || '')) fail('spin transition', trans);
  await p.screenshot({ path: path.join(OUT, tag + '-spin.png') });

  await p.click('#ssTransBtn');
  await p.waitForSelector('#ssTransTray.open');
  await p.click('#ssTransTray [data-trans="mix"]');
  await p.waitForTimeout(200);
  await p.click('#ssNext');
  await p.waitForTimeout(400);
  const mix = await p.evaluate(() => document.getElementById('ssCount').dataset.trans);
  if (!['fade','slide','zoom','spin','wipe'].includes(mix)) fail('random mix', mix);

  await p.keyboard.press('Escape'); // close tray or slideshow? tray first if open - after picking mix, tray may still be closed because we rebuild but don't close... ssBuildTransTray doesn't close tray. click trans might have closed and reopened. After picking mix, tray stays open. Escape should close tray first.
  await p.waitForTimeout(150);
  const afterEsc = await p.evaluate(() => ({
    tray: !!document.querySelector('#slideshow .ssTray.open'),
    open: document.getElementById('slideshow').classList.contains('open')
  }));
  if (afterEsc.tray) {
    await p.keyboard.press('Escape');
    await p.waitForTimeout(150);
  }
  const closed = await p.evaluate(() => document.getElementById('slideshow').classList.contains('open'));
  if (closed) {
    await p.keyboard.press('Escape');
    await p.waitForTimeout(150);
  }

  // Stickers in the editor
  await p.click('#freeBtn');
  await p.waitForTimeout(400);
  await p.click('#stickerBtn');
  await p.waitForSelector('#stickerPop.open');
  const stk = await p.evaluate(() => document.querySelectorAll('#stickerGrid [data-sticker]').length);
  if (stk < 13) fail('sticker grid', stk);
  await p.screenshot({ path: path.join(OUT, tag + '-stickers.png') });
  await p.click('#stickerGrid [data-sticker="unicorn"]');
  await p.waitForTimeout(200);
  const box = await p.evaluate(() => {
    const c = document.getElementById('c');
    const r = c.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  if (MOBILE) await p.touchscreen.tap(box.x, box.y);
  else await p.mouse.click(box.x, box.y);
  await p.waitForTimeout(200);
  const placed = await p.evaluate(() => {
    const g = document.getElementById('guide');
    const im = g.getContext('2d').getImageData(0, 0, g.width, g.height).data;
    let n = 0; for (let i = 3; i < im.length; i += 4) if (im[i] > 20) n++;
    return { n, tool: typeof tool === 'undefined' ? document.querySelector('[data-tool="stamp"]').classList.contains('active') : null, artBtn: document.querySelector('#stickerGrid [data-sticker="unicorn"].active') ? true : document.getElementById('stampBtn').classList.contains('active') };
  });
  console.log('placed', placed);
  if (placed.n < 40) fail('sticker was not placed as a floating unicorn', placed);
  await p.screenshot({ path: path.join(OUT, tag + '-sticker-placed.png') });
  // stick it down (blur any hidden size slider first so Enter/bake can run)
  await p.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); bakeSticker(); });
  await p.waitForTimeout(250);
  const baked = await p.evaluate(() => {
    const g = document.getElementById('guide');
    const im = g.getContext('2d').getImageData(0, 0, g.width, g.height).data;
    let n = 0; for (let i = 3; i < im.length; i += 4) if (im[i] > 20) n++;
    const hash = cv => { const im = cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data; let s=0; for (let i=0;i<im.length;i+=53) s=(s+im[i]+im[i+3])%100000; return s; };
    return { guide: n, back: hash(document.getElementById('c')), front: hash(document.getElementById('c2')) };
  });
  console.log('baked', baked);
  if (baked.guide >= 80) fail('sticker did not bake', baked);
  const beforeUndo = baked.back + ':' + baked.front;
  await p.click('#undo');
  await p.waitForTimeout(200);
  const afterUndo = await p.evaluate(() => {
    const hash = cv => { const im = cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data; let s=0; for (let i=0;i<im.length;i+=53) s=(s+im[i]+im[i+3])%100000; return s; };
    return hash(document.getElementById('c')) + ':' + hash(document.getElementById('c2'));
  });
  if (afterUndo === beforeUndo) fail('undo did not change canvas after sticker', { beforeUndo, afterUndo });

  // doodle then apply a frame
  if (MOBILE) {
    await p.touchscreen.tap(box.x, box.y);
  } else {
    await p.mouse.move(box.x - 40, box.y);
    await p.mouse.down();
    await p.mouse.move(box.x + 50, box.y + 20, { steps: 8 });
    await p.mouse.up();
  }
  await p.waitForTimeout(200);
  const preFrame = await p.evaluate(() => {
    const c = document.getElementById('c'); const im = c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    let s = 0; for (let i = 0; i < im.length; i += 53) s = (s + im[i]) % 100000; return s;
  });
  await p.click('#frameBtn');
  await p.waitForSelector('#framePop.open');
  const frn = await p.evaluate(() => document.querySelectorAll('#frGrid [data-frame]').length);
  if (frn < 9) fail('frame grid', frn);
  await p.click('#frGrid [data-frame="gold"]');
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(OUT, tag + '-frame-preview.png') });
  await p.click('#frApply');
  await p.waitForTimeout(300);
  const postFrame = await p.evaluate(() => {
    const c = document.getElementById('c2') || document.getElementById('c');
    const im = c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    let s = 0; for (let i = 0; i < im.length; i += 53) s = (s + im[i]) % 100000; return s;
  });
  const openFr = await p.evaluate(() => document.getElementById('framePop').classList.contains('open'));
  if (openFr) fail('frame pop stayed open');
  // gold is drawn on the front layer
  const frontChanged = await p.evaluate((before) => {
    const c = document.getElementById('c2');
    const im = c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    let s = 0; for (let i = 0; i < im.length; i += 53) s = (s + im[i]) % 100000;
    // also any non-zero alpha near the edge
    const w = c.width, edge = im[3] + im[(w-1)*4+3] + im[((c.height-1)*w)*4+3];
    return { s, edge, changed: s !== before };
  }, preFrame);
  console.log('frame', frontChanged);
  if (!frontChanged.edge) fail('gold frame did not paint the edge', frontChanged);
  await p.screenshot({ path: path.join(OUT, tag + '-frame-applied.png') });
  await p.click('#undo');
  await p.waitForTimeout(200);

  await p.click('#homeBtn');
  await p.waitForTimeout(250);

  for (const sz of SIZES) {
    await p.setViewportSize({ width: sz.w, height: sz.h });
    await p.waitForTimeout(250);
    await p.evaluate(() => { const h = document.getElementById('home'); if (h) h.style.display = 'block'; });
    await p.waitForTimeout(150);
    let hits = await p.evaluate(overlapFn);
    if (hits.length) { await p.screenshot({ path: path.join(OUT, sz.tag + '-HOME-OVERLAP.png') }); fail('overlap on home ' + sz.tag, JSON.stringify(hits)); }

    await p.click('#ssBtn');
    await p.waitForSelector('#slideshow.open');
    await p.waitForTimeout(350);
    hits = await p.evaluate(overlapFn);
    if (hits.length) { await p.screenshot({ path: path.join(OUT, sz.tag + '-SLIDESHOW-OVERLAP.png') }); fail('overlap on slideshow ' + sz.tag, JSON.stringify(hits)); }
    await p.screenshot({ path: path.join(OUT, sz.tag + '-slideshow.png') });

    await p.click('#ssMusicBtn');
    await p.waitForSelector('#ssMusicTray.open');
    await p.waitForTimeout(150);
    hits = await p.evaluate(overlapFn);
    if (hits.length) { await p.screenshot({ path: path.join(OUT, sz.tag + '-MUSIC-OVERLAP.png') }); fail('overlap on music tray ' + sz.tag, JSON.stringify(hits)); }
    await p.screenshot({ path: path.join(OUT, sz.tag + '-music.png') });

    await p.click('#ssTransBtn');
    await p.waitForSelector('#ssTransTray.open');
    await p.waitForTimeout(150);
    hits = await p.evaluate(overlapFn);
    if (hits.length) { await p.screenshot({ path: path.join(OUT, sz.tag + '-TRANS-OVERLAP.png') }); fail('overlap on trans tray ' + sz.tag, JSON.stringify(hits)); }
    await p.screenshot({ path: path.join(OUT, sz.tag + '-trans.png') });
    await p.keyboard.press('Escape');
    await p.waitForTimeout(150);
    if (await p.evaluate(() => document.getElementById('slideshow').classList.contains('open'))) {
      await p.keyboard.press('Escape');
      await p.waitForTimeout(150);
    }

    await p.click('#freeBtn');
    await p.waitForTimeout(250);
    await p.click('#stickerBtn');
    await p.waitForSelector('#stickerPop.open');
    await p.waitForTimeout(150);
    hits = await p.evaluate(overlapFn);
    if (hits.length) { await p.screenshot({ path: path.join(OUT, sz.tag + '-STICKER-OVERLAP.png') }); fail('overlap on stickers ' + sz.tag, JSON.stringify(hits)); }
    await p.screenshot({ path: path.join(OUT, sz.tag + '-stickers.png') });
    await p.keyboard.press('Escape');
    await p.waitForTimeout(120);

    await p.click('#frameBtn');
    await p.waitForSelector('#framePop.open');
    await p.waitForTimeout(150);
    hits = await p.evaluate(overlapFn);
    if (hits.length) { await p.screenshot({ path: path.join(OUT, sz.tag + '-FRAME-OVERLAP.png') }); fail('overlap on frames ' + sz.tag, JSON.stringify(hits)); }
    await p.screenshot({ path: path.join(OUT, sz.tag + '-frames.png') });
    await p.keyboard.press('Escape');
    await p.waitForTimeout(120);
    await p.click('#homeBtn');
    await p.waitForTimeout(200);
  }

  if (errs.length) fail('console errors', JSON.stringify(errs));
  console.log('ALL GOOD', tag);
  await b.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
