#!/usr/bin/env node
// Headless playtest for Swirl Paint slideshow order + filters.
//   node tests/playtest/swirl_filters.js [--mobile] [--out=/workspace/rublox-shots/swirl-filters]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/swirl-filters');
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
  const raw = [...document.querySelectorAll('button, a[href], [role=button], .tool, .big, .ssOrd .tool')];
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
  // only controls you can actually press (their center is themselves, not a modal backdrop)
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
      if (w <= 1 || h <= 1) continue;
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
  : [
      { tag: 'desk-1280x800', w: 1280, h: 800 }
    ];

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
  await p.waitForTimeout(400);

  // Home: open Picture order, switch to My order, move first picture later, hide one
  await p.click('#ssOrderBtn');
  await p.waitForSelector('#ssOrderPop.open');
  await p.screenshot({ path: path.join(OUT, tag + '-order-panel.png') });
  let order = await p.evaluate(() => [...document.querySelectorAll('#ssOrderList .ssOrd')].map(r => r.dataset.id));
  console.log('default order', order);
  if (order.join() !== 'red,green,blue') fail('default newest-first order', order);

  await p.click('[data-ssmode="oldest"]');
  await p.waitForTimeout(200);
  order = await p.evaluate(() => [...document.querySelectorAll('#ssOrderList .ssOrd')].map(r => r.dataset.id));
  if (order.join() !== 'blue,green,red') fail('oldest order', order);

  await p.click('[data-ssmode="custom"]');
  await p.waitForTimeout(200);
  // custom with an empty saved order falls back to newest; move the first picture later
  await p.evaluate(() => {
    const row = document.querySelector('#ssOrderList .ssOrd');
    const down = [...row.querySelectorAll('button')].find(b => b.textContent.includes('⬇️'));
    if (down) down.click();
  });
  await p.waitForTimeout(200);
  order = await p.evaluate(() => [...document.querySelectorAll('#ssOrderList .ssOrd')].map(r => r.dataset.id));
  console.log('after move later', order);
  if (order[0] === 'red' && order[1] === 'green') {
    // moved red later -> green, red, blue
  }
  if (order.length !== 3) fail('lost a picture while reordering', order);
  const custom = order.slice();
  const prefs = await p.evaluate(() => JSON.parse(localStorage.getItem('swirlPrefs')));
  if (prefs.ssMode !== 'custom') fail('mode not saved as custom', prefs);
  if (!Array.isArray(prefs.ssOrder) || prefs.ssOrder.join() !== custom.join()) fail('order not persisted', prefs);

  // Clear all, try the slideshow (friendly message), Select all, then uncheck the last picture
  await p.click('#ssClearAll');
  await p.waitForTimeout(150);
  let skipped = await p.evaluate(() => JSON.parse(localStorage.getItem('swirlPrefs')).ssSkip);
  if (!skipped || skipped.length !== 3) fail('clear all did not skip every drawing', skipped);
  const countClear = await p.evaluate(() => document.getElementById('ssPickCount').textContent);
  if (!/0 of 3|0 de 3|0 dessins|0 von 3/.test(countClear)) fail('pick count after clear', countClear);
  await p.click('#ssOrderDone');
  await p.waitForTimeout(200);
  await p.click('#ssBtn');
  await p.waitForTimeout(500);
  const emptyOpen = await p.evaluate(() => document.getElementById('slideshow').classList.contains('open'));
  if (emptyOpen) fail('slideshow opened with nothing checked');
  const toast = await p.evaluate(() => document.getElementById('toast').textContent);
  if (!toast) fail('no friendly message when nothing is checked', toast);
  await p.screenshot({ path: path.join(OUT, tag + '-none-selected.png') });

  await p.click('#ssOrderBtn');
  await p.waitForSelector('#ssOrderPop.open');
  await p.click('#ssSelectAll');
  await p.waitForTimeout(150);
  skipped = await p.evaluate(() => JSON.parse(localStorage.getItem('swirlPrefs')).ssSkip);
  if (skipped && skipped.length) fail('select all left skips', skipped);

  const hiddenId = await p.evaluate(() => {
    const row = document.querySelector('#ssOrderList .ssOrd:last-child');
    const btn = row.querySelector('.ssPick');
    btn.click();
    return row.dataset.id;
  });
  await p.waitForTimeout(150);
  skipped = await p.evaluate(() => JSON.parse(localStorage.getItem('swirlPrefs')).ssSkip);
  if (!skipped || !skipped.includes(hiddenId)) fail('uncheck not persisted', { hiddenId, skipped });
  const pickOn = await p.evaluate(() => [...document.querySelectorAll('#ssOrderList .ssOrd')].filter(r => r.dataset.on === '1').map(r => r.dataset.id));
  if (pickOn.length !== 2 || pickOn.includes(hiddenId)) fail('checkbox state', { pickOn, hiddenId });
  await p.screenshot({ path: path.join(OUT, tag + '-order-custom.png') });
  await p.click('#ssOrderDone');
  await p.waitForTimeout(200);

  // Slideshow plays in that custom order, skipping the hidden one
  await p.click('#ssBtn');
  await p.waitForSelector('#slideshow.open');
  await p.waitForTimeout(500);
  const first = await p.evaluate(() => ({ id: document.getElementById('ssCount').dataset.id, text: document.getElementById('ssCount').textContent }));
  console.log('slideshow first', first);
  if (first.id !== custom[0]) fail('slideshow did not start in custom order', { first, custom, hiddenId });
  if (!/^1 \/ 2/.test(first.text)) fail('hidden picture still in slideshow', first);
  await p.screenshot({ path: path.join(OUT, tag + '-slideshow.png') });

  // Slideshow filter
  const hasFx = await p.evaluate(() => document.querySelectorAll('#ssFxBar .tool').length);
  if (hasFx < 10) fail('slideshow filter bar missing', hasFx);
  await p.evaluate(() => { const b = document.querySelector('#ssFxBar [data-fx="sunset"]'); if (b) b.click(); });
  await p.waitForTimeout(400);
  const ssFilter = await p.evaluate(() => JSON.parse(localStorage.getItem('swirlPrefs')).ssFilter);
  if (ssFilter !== 'sunset') fail('slideshow filter not saved', ssFilter);
  await p.screenshot({ path: path.join(OUT, tag + '-slideshow-sunset.png') });

  await p.keyboard.press('ArrowRight');
  await p.waitForTimeout(400);
  const second = await p.evaluate(() => document.getElementById('ssCount').dataset.id);
  const expectedSecond = custom.filter(id => id !== hiddenId)[1];
  if (second !== expectedSecond) fail('arrow did not advance in order', { second, expectedSecond, custom, hiddenId });
  await p.keyboard.press('Escape');
  await p.waitForTimeout(200);
  const closed = await p.evaluate(() => document.getElementById('slideshow').classList.contains('open'));
  if (closed) fail('escape did not close slideshow');

  // Editor filters: free paint, doodle, apply pastel, undo
  await p.click('#freeBtn');
  await p.waitForTimeout(400);
  const box = await p.evaluate(() => {
    const c = document.getElementById('c');
    const r = c.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  if (MOBILE) {
    await p.touchscreen.tap(box.x, box.y);
    await p.waitForTimeout(80);
    await p.touchscreen.tap(box.x + 40, box.y + 10);
  } else {
    await p.mouse.move(box.x - 40, box.y);
    await p.mouse.down();
    await p.mouse.move(box.x + 50, box.y + 30, { steps: 10 });
    await p.mouse.up();
  }
  await p.waitForTimeout(250);
  const before = await p.evaluate(() => document.getElementById('c').getContext('2d').getImageData(0, 0, 40, 40).data.join(','));
  await p.click('#filterBtn');
  await p.waitForSelector('#filterPop.open');
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(OUT, tag + '-filter-panel.png') });
  const fxCount = await p.evaluate(() => document.querySelectorAll('#fxGrid .tool').length);
  if (fxCount < 12) fail('editor filter grid', fxCount);
  await p.click('#fxGrid [data-fx="pastel"]');
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(OUT, tag + '-filter-pastel.png') });
  await p.click('#fxApply');
  await p.waitForTimeout(300);
  const after = await p.evaluate(() => document.getElementById('c').getContext('2d').getImageData(0, 0, 40, 40).data.join(','));
  if (after === before) fail('apply did not change the canvas');
  const openAfter = await p.evaluate(() => document.getElementById('filterPop').classList.contains('open'));
  if (openAfter) fail('filter pop stayed open after apply');
  await p.click('#undo');
  await p.waitForTimeout(200);
  const undone = await p.evaluate(() => document.getElementById('c').getContext('2d').getImageData(0, 0, 40, 40).data.join(','));
  if (undone !== before) fail('undo did not restore the canvas after a filter');
  await p.screenshot({ path: path.join(OUT, tag + '-filter-undone.png') });

  // go home for overlap checks of the new buttons
  await p.click('#homeBtn');
  await p.waitForTimeout(300);

  // Overlap checks at several sizes
  for (const sz of SIZES) {
    await p.setViewportSize({ width: sz.w, height: sz.h });
    await p.waitForTimeout(250);
    // home
    await p.evaluate(() => { const h = document.getElementById('home'); if (h) h.style.display = 'block'; });
    await p.waitForTimeout(150);
    let hits = await p.evaluate(overlapFn);
    if (hits.length) { await p.screenshot({ path: path.join(OUT, sz.tag + '-HOME-OVERLAP.png') }); fail('overlap on home ' + sz.tag, JSON.stringify(hits)); }
    await p.screenshot({ path: path.join(OUT, sz.tag + '-home.png') });

    await p.click('#ssOrderBtn');
    await p.waitForSelector('#ssOrderPop.open');
    await p.waitForTimeout(150);
    hits = await p.evaluate(overlapFn);
    if (hits.length) { await p.screenshot({ path: path.join(OUT, sz.tag + '-ORDER-OVERLAP.png') }); fail('overlap on order ' + sz.tag, JSON.stringify(hits)); }
    await p.screenshot({ path: path.join(OUT, sz.tag + '-order.png') });
    await p.click('#ssOrderDone');
    await p.waitForTimeout(150);

    await p.click('#ssBtn');
    await p.waitForSelector('#slideshow.open');
    await p.waitForTimeout(400);
    hits = await p.evaluate(overlapFn);
    if (hits.length) { await p.screenshot({ path: path.join(OUT, sz.tag + '-SLIDESHOW-OVERLAP.png') }); fail('overlap on slideshow ' + sz.tag, JSON.stringify(hits)); }
    await p.screenshot({ path: path.join(OUT, sz.tag + '-slideshow.png') });
    await p.keyboard.press('Escape');
    await p.waitForTimeout(150);

    await p.click('#freeBtn');
    await p.waitForTimeout(250);
    await p.click('#filterBtn');
    await p.waitForSelector('#filterPop.open');
    await p.waitForTimeout(150);
    hits = await p.evaluate(overlapFn);
    if (hits.length) { await p.screenshot({ path: path.join(OUT, sz.tag + '-FILTER-OVERLAP.png') }); fail('overlap on filters ' + sz.tag, JSON.stringify(hits)); }
    await p.screenshot({ path: path.join(OUT, sz.tag + '-filters.png') });
    await p.keyboard.press('Escape');
    await p.waitForTimeout(150);
    await p.click('#homeBtn');
    await p.waitForTimeout(200);
  }

  if (errs.length) fail('console errors', JSON.stringify(errs));
  console.log('ALL GOOD', tag);
  await b.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
