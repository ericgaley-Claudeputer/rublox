#!/usr/bin/env node
// Headless playtest for Snow Globe Maker.
//   node tests/playtest/snow_globe_maker.js [--mobile] [--pad] [--out=/workspace/rublox-shots/snow-globe]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/snow-globe');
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
  const {server, url} = await L.serve();
  const hub = url;
  const game = url.replace(/\/index\.html.*/, '/snow-globe-maker/');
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
  const home = await p.evaluate(() => [...document.querySelectorAll('#tcGrid .tccard')].map(c => ({
    id: c.dataset.tc, badges: (c.querySelector('.tcbadges') && c.querySelector('.tcbadges').textContent.replace(/\s+/g, ' ').trim()) || '' })));
  console.log('home', JSON.stringify(home.map(c => c.id)));
  const card = home.find(c => c.id === 'snow-globe-maker');
  if (!card) fail('Snow Globe Maker card missing', home);
  if (!/Make a snow globe/.test(card.badges)) fail('empty badge', card);
  await p.evaluate(() => localStorage.setItem('snowGlobeMakerV1', JSON.stringify({ v: 1, globes: [
    { id: 'g1', name: 'Cozy', message: 'hi', base: 'wood', backdrop: 'night', items: [{ kind: 'pine', x: 300, y: 560, s: 1, flip: false }], snow: { type: 'classic', color: 'white', amount: 100 } },
    { id: 'g2', name: 'Pink', message: '', base: 'candy', backdrop: 'sunset', items: [], snow: { type: 'hearts', color: 'pink', amount: 80 } }] })));
  await p.reload();
  await p.waitForSelector('#tessaHome.show .tccard', { timeout: 20000 });
  await p.waitForTimeout(400);
  const badged = await p.evaluate(() => { const c = document.querySelector('#tcGrid .tccard[data-tc="snow-globe-maker"]'); return c && c.querySelector('.tcbadges').textContent.replace(/\s+/g, ' ').trim(); });
  console.log('badge', badged);
  if (!/2 globes/.test(badged || '')) fail('saved badge', badged);
  await p.screenshot({ path: path.join(OUT, tag + '-tessa-home.png') });
  if (tag === 'desk') await p.screenshot({ path: path.join(OUT, 'live-tessa-home.png') });
  await p.evaluate(() => localStorage.removeItem('snowGlobeMakerV1'));

  await p.goto(game);
  await p.waitForSelector('#page');
  await p.waitForFunction(() => window.SGApp && document.getElementById('page').width > 10);
  if (PAD) await p.evaluate(() => { if (window.__pad) window.__pad.connect(); });
  await p.waitForTimeout(200);
  const info = await p.evaluate(() => ({
    title: document.title,
    back: [...document.querySelectorAll('a.rubloxBack')].map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') })),
    viewport: document.querySelector('meta[name=viewport]').content, st: SGApp.getState() }));
  if (info.title !== 'Snow Globe Maker') fail('title', info);
  if (!info.back.length || info.back.some(x => x.href !== '../' || !/Tessa's Home/.test(x.text))) fail('back link', info);
  if (!/viewport-fit=cover/.test(info.viewport)) fail('viewport', info);
  if (info.st.particles.settled !== info.st.particles.count) fail('flakes start settled', info.st.particles);

  if (PAD) {
    const pr = async (i, ms) => p.evaluate(async ([i, ms]) => { window.__pad.set(i, 1); await new Promise(r => setTimeout(r, ms)); window.__pad.set(i, 0); await new Promise(r => setTimeout(r, 90)); }, [i, ms || 90]);
    await p.evaluate(() => { window.__pad.clear(); SGApp.setCursor(400, 520); });
    const n0 = await p.evaluate(() => SGApp.getState().globe.items.length);
    await pr(0);
    let st = await p.evaluate(() => SGApp.getState());
    if (st.globe.items.length !== n0 + 1) fail('pad A did not place', st.globe.items);
    await pr(4); // LB next item
    const armed = await p.evaluate(() => SGApp.getState().armed);
    console.log('armed after LB', armed);
    await p.evaluate(() => SGApp.setCursor(250, 500));
    await pr(0);
    st = await p.evaluate(() => SGApp.getState());
    if (st.globe.items.length !== n0 + 2) fail('second pad place', st.globe.items);
    await pr(3); // Y undo
    st = await p.evaluate(() => SGApp.getState());
    if (st.globe.items.length !== n0 + 1) fail('pad Y undo', st.globe.items);
    await pr(2); // X -> shake mode
    st = await p.evaluate(() => SGApp.getState());
    if (st.mode !== 'shake') fail('pad X did not switch to shake', st.mode);
    await pr(5); // RB shake
    st = await p.evaluate(() => SGApp.getState());
    if (st.shakes < 1 || st.particles.settled === st.particles.count) fail('pad RB shake', st);
    await p.waitForTimeout(250);
    await p.screenshot({ path: path.join(OUT, tag + '-pad-shake.png') });
    await pr(2);
    st = await p.evaluate(() => SGApp.getState());
    if (st.mode !== 'build') fail('pad X back to build', st.mode);
    await p.screenshot({ path: path.join(OUT, tag + '-pad.png') });
  } else {
    // build a scene through the real UI
    await p.click('.tabBtn[data-tab="base"]'); await p.click('#gBase [data-base="gold"]');
    await p.click('.tabBtn[data-tab="backdrop"]'); await p.click('#gBackdrop [data-backdrop="aurora"]');
    await p.click('.tabBtn[data-tab="items"]');
    for (const k of ['cabin', 'pine', 'snowman', 'penguin', 'frostbuck', 'lantern', 'present', 'star']) await p.click('#gItems [data-item="' + k + '"]');
    let st = await p.evaluate(() => SGApp.getState());
    if (st.globe.items.length !== 8) fail('items via buttons', st.globe.items.length);
    // tap to place another one on the globe, then drag it
    const box = await p.locator('#page').boundingBox();
    const at = (x, y) => ({ x: box.x + x / 800 * box.width, y: box.y + y / 800 * box.height });
    await p.click('#gItems [data-item="cat"]');
    st = await p.evaluate(() => SGApp.getState());
    if (st.globe.items.length !== 9) fail('cat button adds', st.globe.items.length);
    // tap an empty spot of the glass -> places the armed item (cat); tap on item selects instead
    const empty = await p.evaluate(() => { for (let y = 300; y < 560; y += 20) for (let x = 200; x < 620; x += 20) { if (Math.hypot(x - 400, y - 340) < 250 && SGApp.getState().globe.items.every(it => Math.hypot(it.x - x, it.y - y) > 110)) return { x, y }; } return null; });
    if (!empty) fail('no empty spot');
    const pt = at(empty.x, empty.y);
    await p.mouse.click(pt.x, pt.y);
    st = await p.evaluate(() => SGApp.getState());
    if (st.globe.items.length !== 10) fail('tap place', st.globe.items.length);
    const before = st.globe.items[9];
    const to0 = at(before.x, before.y);
    await p.mouse.move(to0.x, to0.y); await p.mouse.down();
    const tx = before.x < 400 ? before.x + 120 : before.x - 120;
    const to = at(tx, before.y); await p.mouse.move(to.x, to.y, { steps: 6 }); await p.mouse.up();
    st = await p.evaluate(() => SGApp.getState());
    const after = st.globe.items[st.globe.items.length - 1];
    console.log('drag', before.x, '->', after.x);
    if (Math.abs(after.x - before.x) < 20) fail('drag item', { before, after });
    await p.click('#flipBtn'); await p.click('#bigBtn'); await p.click('#smallBtn');
    await p.click('#undoBtn');
    await p.click('.tabBtn[data-tab="snow"]'); await p.click('#snowTypes [data-type="glitter"]'); await p.click('#snowColors [data-color="rainbow"]');
    await p.evaluate(() => SGApp.setSnow({ amount: 260 }));
    await p.click('.tabBtn[data-tab="plaque"]');
    await p.fill('#nameInput', 'Tessa Town'); await p.fill('#msgInput', 'Happy winter!');
    st = await p.evaluate(() => SGApp.getState());
    console.log('built', { items: st.globe.items.length, base: st.globe.base, bd: st.globe.backdrop, snow: st.globe.snow, name: st.globe.name, particles: st.particles.count });
    if (st.globe.base !== 'gold' || st.globe.backdrop !== 'aurora' || st.globe.snow.type !== 'glitter' || st.particles.count !== 260) fail('settings', st.globe);
    if (st.globe.name !== 'Tessa Town') fail('plaque name', st.globe.name);
    await p.screenshot({ path: path.join(OUT, tag + '-build.png') });

    // shake: mid-shake screenshot, then settle
    await p.click('#shakeBtn');
    await p.waitForTimeout(350);
    st = await p.evaluate(() => SGApp.getState());
    if (st.shakes < 1 || st.particles.settled > st.particles.count * 0.5) fail('mid-shake flakes airborne', st.particles);
    await p.screenshot({ path: path.join(OUT, tag + '-mid-shake.png') });
    await p.evaluate(() => SGApp.stepSim(2400));
    st = await p.evaluate(() => SGApp.getState());
    console.log('after settle', st.particles);
    if (st.particles.settled !== st.particles.count) fail('flakes settle', st.particles);
    await p.keyboard.press('Space');
    st = await p.evaluate(() => SGApp.getState());
    if (st.shakes < 2) fail('space shake', st.shakes);
    await p.evaluate(() => SGApp.stepSim(2400));
    await p.click('#muteBtn');
    const muted = await p.evaluate(() => SGApp.getState().muted);
    if (!muted) fail('mute');
    await p.click('#muteBtn');

    await p.click('#saveBtn'); await p.waitForTimeout(150);
    const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('snowGlobeMakerV1') || '{}'));
    console.log('save', (saved.globes || []).map(g => g.name));
    if (!(saved.globes || []).some(g => g.name === 'Tessa Town' && g.message === 'Happy winter!' && g.items.length >= 8)) fail('save', saved);
    await p.reload();
    await p.waitForSelector('#page'); await p.waitForFunction(() => window.SGApp);
    const loaded = await p.evaluate(() => { const s = SGApp.loadStore(); const rec = s.globes[0]; SGApp.load(rec.id); const st = SGApp.getState(); return { n: s.globes.length, name: st.globe.name, items: st.globe.items.length, base: st.globe.base, snow: st.globe.snow.type }; });
    console.log('reload', loaded);
    if (loaded.name !== 'Tessa Town' || loaded.base !== 'gold' || loaded.snow !== 'glitter') fail('persist/load', loaded);
    const png = await p.evaluate(() => { const u = SGApp.downloadDataURL(); return { ok: /^data:image\/png/.test(u), bytes: u.length }; });
    if (!png.ok || png.bytes < 2000) fail('png', png);
    await p.screenshot({ path: path.join(OUT, tag + '-saved.png') });
  }

  const sizes = MOBILE ? SIZES.filter(s => s.tag !== 'desk-1280x800') : (PAD ? [{ tag: 'desk-1280x800', w: 1280, h: 800 }] : SIZES);
  for (const sz of sizes) {
    await p.setViewportSize({ width: sz.w, height: sz.h });
    await p.waitForTimeout(250);
    await p.evaluate(() => { SGApp.closeModals(); SGApp.setMode('build'); SGApp.fit(); });
    for (const t of ['base', 'backdrop', 'items', 'snow', 'plaque']) {
      await p.evaluate(tb => SGApp.setTab(tb), t);
      await p.waitForTimeout(80);
      const hits = await p.evaluate(overlapFn);
      if (hits.length) fail('overlap build/' + t + ' ' + sz.tag, hits);
      if (t === 'items') await p.screenshot({ path: path.join(OUT, sz.tag + '-build.png') });
    }
    await p.evaluate(() => SGApp.setMode('shake')); await p.waitForTimeout(120);
    let hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap shake ' + sz.tag, hits);
    await p.evaluate(() => SGApp.shake(1)); await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(OUT, sz.tag + '-shake.png') });
    await p.evaluate(() => SGApp.setMode('build'));
    await p.click('#galleryBtn'); await p.waitForSelector('#gallery.open'); await p.waitForTimeout(120);
    hits = await p.evaluate(overlapFn);
    if (hits.length) fail('overlap gallery ' + sz.tag, hits);
    await p.screenshot({ path: path.join(OUT, sz.tag + '-gallery.png') });
    await p.click('#galleryClose'); await p.waitForTimeout(60);
  }
  if (errs.length) fail('page errors', errs);
  console.log('ok', tag);
  await b.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
