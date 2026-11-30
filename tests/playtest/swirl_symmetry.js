#!/usr/bin/env node
// Headless playtest for Swirl Paint symmetry / mirror brush.
//   node tests/playtest/swirl_symmetry.js [--mobile] [--out=/workspace/rublox-shots/swirl-symmetry]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/swirl-symmetry');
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

async function enterEditor(p) {
  await p.waitForSelector('#freeBtn');
  await p.click('#freeBtn');
  await p.waitForFunction(() => {
    const home = document.getElementById('home');
    const c = document.getElementById('c');
    return home && home.style.display === 'none' && c && c.width > 10;
  });
}

const countPaint = () => {
  const c = document.getElementById('c');
  const im = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  const W = c.width, H = c.height, cx = W / 2, cy = H / 2;
  const painted = (x, y) => {
    const i = (Math.round(y) * W + Math.round(x)) * 4;
    return im[i] < 250 || im[i + 1] < 250 || im[i + 2] < 250;
  };
  let total = 0, left = 0, right = 0, top = 0, bot = 0;
  const quads = [0, 0, 0, 0];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (im[i] >= 250 && im[i + 1] >= 250 && im[i + 2] >= 250) continue;
      total++;
      if (x < cx) left++; else if (x > cx) right++;
      if (y < cy) top++; else if (y > cy) bot++;
      const qi = (y < cy ? 0 : 2) + (x < cx ? 0 : 1);
      quads[qi]++;
    }
  }
  return { total, left, right, top, bot, quads, W, H, paintedNear: null };
};

function sampleAround(im, W, H, x, y, r) {
  let n = 0;
  const x0 = Math.max(0, Math.round(x) - r), x1 = Math.min(W - 1, Math.round(x) + r);
  const y0 = Math.max(0, Math.round(y) - r), y1 = Math.min(H - 1, Math.round(y) + r);
  for (let yy = y0; yy <= y1; yy++) {
    for (let xx = x0; xx <= x1; xx++) {
      const i = (yy * W + xx) * 4;
      if (im[i] < 250 || im[i + 1] < 250 || im[i + 2] < 250) n++;
    }
  }
  return n;
}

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
  await enterEditor(p);

  const modes = await p.evaluate(() => [...document.querySelectorAll('#symRow [data-sym]')].map(b => b.dataset.sym));
  if (modes.join() !== 'off,lr,ud,4,6,8') fail('mode buttons', modes);

  // ---- paint a stroke in each mode and check mirrors ----
  const strokeAndCheck = async (mode) => {
    await p.evaluate((mode) => {
      document.getElementById('clear').click();
      document.querySelector('[data-tool="paint"]').click();
      setMirror(mode);
      const sizeEl = document.getElementById('size');
      sizeEl.value = 28; sizeEl.dispatchEvent(new Event('input'));
      const pal = document.querySelector('[data-color]') || document.querySelector('.swatch, [data-col]');
      if (pal) pal.click();
    }, mode);
    // draw a short stroke on the left-upper side using canvas coordinates
    const box = await p.evaluate(() => {
      const c = document.getElementById('c');
      const r = c.getBoundingClientRect();
      const toClient = (x, y) => ({ x: r.left + (x / c.width) * r.width, y: r.top + (y / c.height) * r.height });
      const a = toClient(c.width * 0.28, c.height * 0.38);
      const b = toClient(c.width * 0.36, c.height * 0.46);
      return { a, b, W: c.width, H: c.height };
    });
    await p.mouse.move(box.a.x, box.a.y);
    await p.mouse.down();
    await p.mouse.move(box.b.x, box.b.y, { steps: 8 });
    await p.mouse.up();
    await p.waitForTimeout(80);
    const stats = await p.evaluate((mode) => {
      const c = document.getElementById('c');
      const W = c.width, H = c.height, cx = W / 2, cy = H / 2;
      const im = c.getContext('2d').getImageData(0, 0, W, H).data;
      const around = (x, y, r) => {
        let n = 0;
        const x0 = Math.max(0, Math.round(x) - r), x1 = Math.min(W - 1, Math.round(x) + r);
        const y0 = Math.max(0, Math.round(y) - r), y1 = Math.min(H - 1, Math.round(y) + r);
        for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
          const i = (yy * W + xx) * 4;
          if (im[i] < 250 || im[i + 1] < 250 || im[i + 2] < 250) n++;
        }
        return n;
      };
      const src = { x: W * 0.32, y: H * 0.42 };
      const pts = swirlSymPoints(src, W, H, mode);
      const hits = pts.map(q => around(q.x, q.y, 18));
      let total = 0, left = 0, right = 0, top = 0, bot = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        if (im[i] >= 250 && im[i + 1] >= 250 && im[i + 2] >= 250) continue;
        total++;
        if (x < cx) left++; else if (x > cx) right++;
        if (y < cy) top++; else if (y > cy) bot++;
      }
      return { hits, total, left, right, top, bot, n: pts.length };
    }, mode);
    console.log('stroke', mode, stats);
    if (stats.hits.some(n => n < 4)) fail('mirrored stroke missing paint for ' + mode, stats);
    if (mode === 'lr') {
      if (stats.left < 8 || stats.right < 8) fail('lr not both sides', stats);
      const ratio = stats.left / stats.right;
      if (ratio < 0.35 || ratio > 2.8) fail('lr unbalanced', stats);
    }
    if (mode === 'ud') {
      if (stats.top < 8 || stats.bot < 8) fail('ud not both sides', stats);
    }
    if (mode === '4') {
      if (stats.left < 8 || stats.right < 8 || stats.top < 8 || stats.bot < 8) fail('4-way missing quadrant', stats);
    }
    return stats;
  };

  const lr = await strokeAndCheck('lr');
  await p.screenshot({ path: path.join(OUT, tag + '-lr.png') });

  // undo should remove the whole mirrored stroke in one click
  await p.click('#undo');
  await p.waitForTimeout(80);
  const afterUndo = await p.evaluate(countPaint);
  console.log('undo', afterUndo);
  if (afterUndo.total > 4) fail('undo did not clear the whole mirrored stroke', afterUndo);
  await p.screenshot({ path: path.join(OUT, tag + '-undo.png') });

  await strokeAndCheck('ud');
  await p.screenshot({ path: path.join(OUT, tag + '-ud.png') });
  await strokeAndCheck('4');
  await p.screenshot({ path: path.join(OUT, tag + '-quad.png') });
  await strokeAndCheck('6');
  await p.screenshot({ path: path.join(OUT, tag + '-mandala6.png') });
  await strokeAndCheck('8');
  await p.screenshot({ path: path.join(OUT, tag + '-kaleido8.png') });

  // also a quick rainbow + marker check in 4-way
  for (const tool of ['rainbow', 'marker', 'glitter']) {
    await p.evaluate((tool) => {
      document.getElementById('clear').click();
      const btn = document.querySelector('[data-tool="' + tool + '"]');
      if (btn) btn.click();
      else {
        const more = [...document.querySelectorAll('#morePanel [data-tool]')].find(b => b.dataset.tool === tool);
        if (more) more.click();
      }
      setMirror('4');
    }, tool);
    const box = await p.evaluate(() => {
      const c = document.getElementById('c');
      const r = c.getBoundingClientRect();
      const toClient = (x, y) => ({ x: r.left + (x / c.width) * r.width, y: r.top + (y / c.height) * r.height });
      return { a: toClient(c.width * 0.28, c.height * 0.38), b: toClient(c.width * 0.36, c.height * 0.46) };
    });
    await p.mouse.move(box.a.x, box.a.y);
    await p.mouse.down();
    await p.mouse.move(box.b.x, box.b.y, { steps: 8 });
    await p.mouse.up();
    await p.waitForTimeout(80);
    const st = await p.evaluate(() => {
      const c = document.getElementById('c');
      const W = c.width, H = c.height, src = { x: W * 0.32, y: H * 0.42 };
      const im = c.getContext('2d').getImageData(0, 0, W, H).data;
      const around = (x, y, r) => {
        let n = 0;
        const x0 = Math.max(0, Math.round(x) - r), x1 = Math.min(W - 1, Math.round(x) + r);
        const y0 = Math.max(0, Math.round(y) - r), y1 = Math.min(H - 1, Math.round(y) + r);
        for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
          const i = (yy * W + xx) * 4;
          if (im[i] < 250 || im[i + 1] < 250 || im[i + 2] < 250) n++;
        }
        return n;
      };
      return swirlSymPoints(src, W, H, '4').map(q => around(q.x, q.y, 22));
    });
    console.log('tool', tool, st);
    if (st.some(n => n < 2)) fail(tool + ' not mirrored', st);
  }
  await p.screenshot({ path: path.join(OUT, tag + '-tools.png') });

  // guide overlay is visible on #guide but not baked into composite / saved PNG
  await p.evaluate(() => {
    document.getElementById('clear').click();
    setMirror('8');
    drawGuide();
  });
  await p.waitForTimeout(50);
  const bake = await p.evaluate(() => {
    const g = document.getElementById('guide');
    const gi = g.getContext('2d').getImageData(0, 0, g.width, g.height).data;
    let guideInk = 0, purple = 0;
    for (let i = 0; i < gi.length; i += 4) {
      if (gi[i + 3] > 20) {
        guideInk++;
        if (gi[i] > 80 && gi[i] < 180 && gi[i + 2] > 180) purple++;
      }
    }
    const tmp = document.createElement('canvas');
    tmp.width = canvas.width; tmp.height = canvas.height;
    composite(tmp.getContext('2d'), tmp.width, tmp.height);
    const ci = tmp.getContext('2d').getImageData(0, 0, tmp.width, tmp.height).data;
    let compInk = 0, compPurple = 0;
    for (let i = 0; i < ci.length; i += 4) {
      if (ci[i] < 250 || ci[i + 1] < 250 || ci[i + 2] < 250) {
        compInk++;
        if (ci[i] > 80 && ci[i] < 180 && ci[i + 2] > 180 && ci[i + 1] < 120) compPurple++;
      }
    }
    return { guideInk, purple, compInk, compPurple };
  });
  console.log('guide bake', bake);
  if (bake.guideInk < 20 || bake.purple < 10) fail('guides not drawn on overlay', bake);
  if (bake.compPurple > 5) fail('guides baked into composite', bake);
  await p.screenshot({ path: path.join(OUT, tag + '-guides.png') });

  // persist last mode
  await p.evaluate(() => setMirror('6'));
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('swirlPrefs') || '{}').symMode);
  if (saved !== '6') fail('symMode not saved', saved);
  await p.reload();
  await enterEditor(p);
  const restored = await p.evaluate(() => {
    const pref = JSON.parse(localStorage.getItem('swirlPrefs') || '{}').symMode;
    const active = document.querySelector('[data-sym].active');
    const on = document.getElementById('mirrorBtn').classList.contains('on');
    const g = document.getElementById('guide');
    const gi = g.getContext('2d').getImageData(0, 0, g.width, g.height).data;
    let ink = 0;
    for (let i = 0; i < gi.length; i += 4) if (gi[i + 3] > 20) ink++;
    return { pref, active: active && active.dataset.sym, on, ink };
  });
  console.log('restored', restored);
  if (restored.pref !== '6' || restored.active !== '6' || !restored.on || restored.ink < 10) fail('symMode not restored', restored);
  await p.screenshot({ path: path.join(OUT, tag + '-restored.png') });

  // overlap checks at required sizes (home + editor + symmetry panel open)
  for (const sz of SIZES) {
    await p.setViewportSize({ width: sz.w, height: sz.h });
    await p.waitForTimeout(200);
    await p.click('#homeBtn');
    await p.waitForTimeout(200);
    let hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap home ' + sz.tag, hits);
    await p.screenshot({ path: path.join(OUT, sz.tag + '-home.png') });

    await enterEditor(p);
    await p.waitForTimeout(200);
    hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap editor ' + sz.tag, hits);
    await p.screenshot({ path: path.join(OUT, sz.tag + '-editor.png') });

    await p.click('#mirrorBtn');
    await p.waitForSelector('#mirrorPanel', { state: 'visible' });
    await p.waitForTimeout(200);
    const tops = await p.evaluate(() => [...document.querySelectorAll('#symRow [data-sym]')].map(b => {
      const r = b.getBoundingClientRect();
      let el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      while (el && !el.dataset.sym) el = el.parentElement;
      return { mode: b.dataset.sym, top: el && el.dataset.sym, y: Math.round(r.top), h: Math.round(r.height) };
    }));
    if (tops.some(x => x.top !== x.mode)) fail('mode button covered ' + sz.tag, tops);
    hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap panel ' + sz.tag, hits);
    await p.screenshot({ path: path.join(OUT, sz.tag + '-panel.png') });
    // actually click a mode (Left-Right) so the picker is usable, then reopen and close
    await p.click('#symRow [data-sym="lr"]');
    await p.waitForTimeout(100);
    const on = await p.evaluate(() => document.getElementById('mirrorBtn').classList.contains('on') && document.querySelector('[data-sym].active')?.dataset.sym);
    if (on !== 'lr') fail('could not click Left-Right in ' + sz.tag, on);
    await p.evaluate(() => { if (typeof closePanels === 'function') closePanels(); });
  }

  if (errs.length) fail('page errors', errs);
  console.log('ok', tag);
  await b.close();
  server.close();
})().catch(e => { console.error(e); process.exit(1); });
