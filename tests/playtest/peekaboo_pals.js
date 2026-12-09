#!/usr/bin/env node
// Headless playtest for Peekaboo Pals.
//   node tests/playtest/peekaboo_pals.js [--mobile | --pad] [--out=/workspace/rublox-shots/surprise5]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/surprise5');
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
  const game = url.replace(/\/index\.html.*/, '/peekaboo-pals/');
  const b = await L.launch();
  const ctx = await b.newContext(MOBILE ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript({ path: path.join(__dirname, 'fakepad.js') });
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);
  const pr = async (i, ms) => p.evaluate(async ([i, ms]) => { window.__pad.set(i, 1); await new Promise(r => setTimeout(r, ms)); window.__pad.set(i, 0); await new Promise(r => setTimeout(r, 120)); }, [i, ms || 230]);
  const st = () => p.evaluate(() => PPApp.getState());
  const sleep = ms => p.waitForTimeout(ms);
  // Find pal i with the input device under test.
  const findPal = async i => {
    await p.evaluate(i => PPApp.reveal(i), i);
    const pos = await p.evaluate(i => PPApp.clientPos(i), i);
    if (!pos.onScreen) fail('pal ' + i + ' can be brought on screen', pos);
    if (PAD) {
      const before = (await st()).left;
      for (let k = 0; k < 3; k++) {   // a slow headless frame can swallow a button press: retry like a person would
        await p.evaluate(([x, y]) => PPApp.setCursorClient(x, y), [pos.x, pos.y]); await pr(0, 300);
        if ((await st()).left < before) break;
      }
    }
    else if (MOBILE) await p.touchscreen.tap(pos.x, pos.y);
    else await p.mouse.click(pos.x, pos.y);
    await sleep(120);
  };

  // ---- Home card + badge
  await p.goto(url);
  await p.waitForSelector('#tessaHome .tccard', { timeout: 20000 });
  await sleep(600);
  const cardText = () => p.evaluate(() => { const c = document.querySelector('#tcGrid .tccard[data-tc="peekaboo-pals"]'); return c ? c.textContent.replace(/\s+/g, ' ').trim() : null; });
  let card = await cardText();
  if (!card) fail('Peekaboo Pals card missing on Tessa home');
  if (!/Find them!/.test(card)) fail('empty badge', card);
  await p.evaluate(() => localStorage.setItem('peekabooPalsV1', JSON.stringify({ v: 1, best: { garden: 3, pond: 1 } })));
  await p.reload();
  await p.waitForSelector('#tessaHome .tccard', { timeout: 20000 });
  await sleep(600);
  card = await cardText();
  if (!/4 pal stars/.test(card)) fail('saved badge', card);
  await p.evaluate(() => { const c = document.querySelector('#tcGrid .tccard[data-tc="peekaboo-pals"]'); c.scrollIntoView({ block: 'center' }); });
  await sleep(300);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-tessa-home.png') });
  await p.evaluate(() => localStorage.removeItem('peekabooPalsV1'));

  // ---- Page basics + menu
  await p.goto(game);
  await p.waitForFunction(() => window.PPApp);
  if (PAD) await p.evaluate(() => window.__pad && window.__pad.connect());
  await sleep(300);
  const info = await p.evaluate(() => ({ title: document.title, fav: !!document.querySelector('link[rel=icon]'), back: document.querySelector('a.rubloxBack').getAttribute('href'), scenes: document.querySelectorAll('#sceneRow .sceneBtn').length }));
  if (info.title !== 'Peekaboo Pals' || !info.fav || info.back !== '../' || info.scenes !== 3) fail('page basics', info);
  let s = await st();
  if (s.mode !== 'menu') fail('starts at menu', s);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-menu.png') });
  if (PAD) { await pr(15); await pr(0); }       // right → Cozy Bakery, A
  else if (MOBILE) await p.tap('#sceneRow [data-scene="bakery"]');
  else await p.click('#sceneRow [data-scene="bakery"]');
  await sleep(500);
  s = await st();
  if (s.mode !== 'play' || s.scene !== 'bakery' || s.total !== 6 || s.left !== 6) fail('scene starts', s);
  if (!s.audio) fail('audio context created', s);
  // seeded game for deterministic checks
  await p.evaluate(() => PPApp.start('garden', 11));
  await sleep(400);
  const slots = await p.evaluate(() => document.querySelectorAll('#tray .slot').length);
  if (slots !== 6) fail('tray slots', slots);

  // a miss in empty sky is harmless
  const sky = await p.evaluate(() => PPApp.clientPosWorld(500, 40));
  if (PAD) { await p.evaluate(([x, y]) => PPApp.setCursorClient(x, y), [sky.x, sky.y]); await pr(0); }
  else if (MOBILE) await p.touchscreen.tap(sky.x, sky.y); else await p.mouse.click(sky.x, sky.y);
  await sleep(150);
  s = await st();
  if (s.left !== 6 || s.misses !== 1) fail('miss is harmless', s);

  // find two pals with the real input device, then screenshot
  await findPal(0);
  s = await st();
  if (s.left !== 5) fail('first pal found', s);
  await findPal(1);
  s = await st();
  if (s.left !== 4) fail('second pal found', s);
  const got = await p.evaluate(() => document.querySelectorAll('#tray .slot.got').length);
  if (got !== 2) fail('tray shows found pals', got);
  await sleep(900);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-play.png') });

  // zoom + pan
  if (PAD) { await pr(2); } else if (MOBILE) await p.tap('#zoomBtn'); else await p.click('#zoomBtn');
  await sleep(1200);
  s = await st();
  if (s.zoom !== 2) fail('zoom in', s);
  if (PAD) {
    const before = await p.evaluate(() => PPApp.getState().cursor.x);
    await p.evaluate(() => window.__pad.axis(0, 1)); await sleep(500); await p.evaluate(() => window.__pad.axis(0, 0));
    const after = await p.evaluate(() => PPApp.getState().cursor.x);
    if (!(after > before + 20)) fail('stick moves the magnifier', { before, after });
  } else {
    const before = await p.evaluate(() => PPApp.clientPosWorld(500, 350).x);
    await p.evaluate(() => { const c = document.getElementById('stage'), r = c.getBoundingClientRect(); const ev = (t, x) => c.dispatchEvent(new PointerEvent(t, { pointerId: 9, clientX: x, clientY: r.top + r.height / 2, bubbles: true, isPrimary: true })); ev('pointerdown', r.left + 300); ev('pointermove', r.left + 200); ev('pointermove', r.left + 100); ev('pointerup', r.left + 100); });
    await sleep(900);
    const after = await p.evaluate(() => PPApp.clientPosWorld(500, 350).x);
    if (Math.abs(after - before) < 20) fail('drag pans the zoomed view', { before, after });
    const sm = await st(); if (sm.left !== 4) fail('drag does not count as a tap', sm);
  }
  if (PAD) { await pr(2); } else if (MOBILE) await p.tap('#zoomBtn'); else await p.click('#zoomBtn');
  await sleep(1200);
  s = await st();
  if (s.zoom !== 1) fail('zoom out', s);

  // hint (costs a star, never solves it)
  if (PAD) { await pr(3); } else if (MOBILE) await p.tap('#hintBtn'); else await p.click('#hintBtn');
  await sleep(300);
  s = await st();
  if (s.hints !== 1 || !s.hintOn || s.left !== 4) fail('hint', s);
  // keyboard cursor (desktop) finds a pal too
  if (!PAD && !MOBILE) {
    await p.evaluate(() => PPApp.reveal(2));
    const pos = await p.evaluate(() => PPApp.clientPos(2));
    await p.evaluate(([x, y]) => PPApp.setCursorClient(x, y), [pos.x, pos.y]);
    await p.keyboard.press('Enter'); await sleep(150);
    s = await st(); if (s.left !== 3) fail('keyboard cursor finds a pal', s);
  } else await findPal(2);
  await findPal(3); await findPal(4);
  s = await st();
  if (s.left !== 1) fail('five found', s);

  // ---- Overlap at all sizes (play, zoomed, help, menu, result)
  const overlapAt = async (name, setup) => {
    for (const sz of SIZES) {
      await p.setViewportSize({ width: sz.w, height: sz.h });
      await sleep(250);
      if (setup) await setup();
      await sleep(120);
      const hits = await p.evaluate(overlapFn);
      if (hits.length) fail('overlap ' + name + ' ' + sz.tag, hits);
      const bad = await p.evaluate(() => {
        const bad = [];
        document.querySelectorAll('.modal.open .box').forEach(bx => { const r = bx.getBoundingClientRect(); if (r.bottom > innerHeight + 1 || r.top < -1 || r.right > innerWidth + 1) bad.push('box ' + Math.round(r.top) + '..' + Math.round(r.bottom)); });
        const hd = document.querySelector('header'); if (hd.scrollWidth > hd.clientWidth + 1) bad.push('header scrolls ' + hd.scrollWidth + '>' + hd.clientWidth);
        const bar = document.getElementById('bar'); if (bar.scrollWidth > bar.clientWidth + 1) bad.push('bar scrolls ' + bar.scrollWidth + '>' + bar.clientWidth);
        if (bar.getBoundingClientRect().bottom > innerHeight + 1) bad.push('bar off screen');
        const stage = document.getElementById('stage').getBoundingClientRect();
        if (stage.height < 140) bad.push('stage too short ' + stage.height);
        return bad;
      });
      if (bad.length) fail('layout ' + name + ' ' + sz.tag, bad);
    }
  };
  await overlapAt('play');
  await p.evaluate(() => PPApp.setZoom(2));
  await overlapAt('play-zoom');
  await p.evaluate(() => PPApp.setZoom(1));
  await p.evaluate(() => PPApp.openHelp());
  await overlapAt('help');
  await p.evaluate(() => PPApp.closeHelp());
  s = await st(); if (s.mode !== 'play') fail('help closes back to play', s);
  await p.setViewportSize(MOBILE ? { width: 390, height: 844 } : { width: 1280, height: 800 });
  await sleep(300);

  // ---- last pal → result (1 hint = 2 stars), saved
  await findPal(5);
  await sleep(1700);
  s = await st();
  if (s.mode !== 'result' || !s.done) fail('result screen', s);
  const shown = await p.evaluate(() => ({ stars: document.getElementById('resultStars').textContent, open: document.getElementById('resultPop').classList.contains('open') }));
  if (!shown.open || shown.stars.indexOf('⭐⭐☆') < 0) fail('result popup (1 hint = 2 stars)', shown);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-result.png') });
  await overlapAt('result');
  let store = await p.evaluate(() => JSON.parse(localStorage.getItem('peekabooPalsV1')));
  if (!store || store.best.garden !== 2 || store.plays !== 1) fail('saved best', store);
  // replay with no hints → 3 stars; replay with hints → best stays
  await p.evaluate(() => { PPApp.start('garden', 12); PPApp.findAll(false); });
  await sleep(1700);
  store = await p.evaluate(() => JSON.parse(localStorage.getItem('peekabooPalsV1')));
  if (store.best.garden !== 3 || store.plays !== 2) fail('no-hint replay earns 3', store);
  await p.evaluate(() => { PPApp.start('garden', 13); PPApp.hint(); PPApp.hint(); PPApp.findAll(false); });
  await sleep(1700);
  store = await p.evaluate(() => JSON.parse(localStorage.getItem('peekabooPalsV1')));
  if (store.best.garden !== 3 || Object.keys(store.best).length !== 1 || store.plays !== 3) fail('worse replay keeps best only (no farming)', store);
  // pick-a-place from result
  if (PAD) { await pr(15); await pr(0); } else if (MOBILE) await p.tap('#songsBtn'); else await p.click('#songsBtn');
  await sleep(300); s = await st();
  if (s.mode !== 'menu') fail('result → menu', s);
  // mute persists across reload
  await p.evaluate(() => PPApp.mute(true));
  await p.reload(); await p.waitForFunction(() => window.PPApp);
  store = await p.evaluate(() => PPApp.getStore());
  if (!store.muted || store.best.garden !== 3) fail('settings persist', store);
  // home link
  if (PAD) { await p.evaluate(() => window.__pad && window.__pad.connect()); await pr(1).catch(() => {}); }
  else { if (MOBILE) await p.tap('a.rubloxBack'); else await p.click('a.rubloxBack'); }
  await p.waitForURL(u => !/peekaboo-pals/.test(u.toString()), { timeout: 15000 });
  if (errs.length) fail('page errors', errs);
  console.log('PASS peekaboo-pals', tag);
  await b.close(); server.close();
})().catch(e => { console.error('FAIL exception', e && e.stack || e); process.exit(1); });
