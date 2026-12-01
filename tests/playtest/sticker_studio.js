#!/usr/bin/env node
// Headless playtest for Sticker Studio.
//   node tests/playtest/sticker_studio.js [--mobile] [--pad] [--out=/workspace/rublox-shots/sticker-studio]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/sticker-studio');
const MOBILE = !!arg('mobile', false), PAD = !!arg('pad', false);
fs.mkdirSync(OUT, { recursive: true });
const tag = PAD ? 'pad' : MOBILE ? 'phone' : 'desk';

function fail(msg, extra){ console.error('FAIL', msg, extra || ''); process.exit(1); }

(async () => {
  const {server, url} = await L.serve();
  const b = await L.launch();
  const ctxOpts = MOBILE
    ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }
    : { viewport: { width: 1280, height: 800 } };
  const ctx = await b.newContext(ctxOpts);
  await ctx.addInitScript({ path: path.join(__dirname, 'fakepad.js') });
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);

  // Tessa's Creations card + empty badge
  await p.goto(url);
  await p.waitForSelector('#tessaHome.show .tccard, #tcGrid .tccard', { timeout: 20000 });
  await p.waitForTimeout(400);
  const home = await p.evaluate(() => {
    const cards = [...document.querySelectorAll('#tcGrid .tccard')].map(c => ({
      id: c.dataset.tc,
      name: (c.querySelector('h3') || {}).textContent,
      badge: ((c.querySelector('.tcbadges') || {}).textContent || '').replace(/\s+/g, ' ').trim()
    }));
    const sticker = cards.find(c => c.id === 'sticker-studio');
    return { n: cards.length, ids: cards.map(c => c.id), sticker };
  });
  console.log('tessa-home', JSON.stringify(home));
  if (!home.sticker) fail('sticker studio card missing on Tessa\'s Creations', home);
  if (!/Make a scene/.test(home.sticker.badge || '')) fail('empty badge', home);
  await p.screenshot({ path: path.join(OUT, tag + '-tessa-home.png') });

  const gameUrl = url.replace(/\/index\.html.*/, '/sticker-studio/');
  if (PAD) {
    await p.evaluate(() => { if (window.__pad) window.__pad.connect(); });
    await p.waitForTimeout(200);
  }
  await p.goto(gameUrl);
  await p.waitForSelector('#stage, #dock, #tray');
  await p.waitForTimeout(400);
  const info = await p.evaluate(() => ({
    title: document.title,
    back: [...document.querySelectorAll('a.rubloxBack')].map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') })),
    viewport: document.querySelector('meta[name=viewport]') && document.querySelector('meta[name=viewport]').content,
    tabs: [...document.querySelectorAll('#tabs button')].map(b => b.textContent.trim()),
    hasApp: !!window.SSApp,
    key: window.SS && window.SS.STORAGE_KEY,
    bgs: (window.SS && window.SS.BACKGROUNDS || []).map(b => b.name),
    pals: (window.SS && window.SS.CHARACTERS || []).map(c => c.id)
  }));
  console.log('game', JSON.stringify(info));
  if (info.title !== 'Sticker Studio') fail('title', info);
  if (!info.back.length || info.back.some(b => b.href !== '../' || !/Tessa's Home/.test(b.text))) fail('back links', info);
  if (!/width=device-width/.test(info.viewport || '') || !/viewport-fit=cover/.test(info.viewport || '')) fail('viewport', info);
  if (!info.hasApp) fail('SSApp missing', info);
  if (info.key !== 'stickerStudioV1') fail('storage key', info);
  for (const name of ['Sunny Meadow', 'Starry Bedroom', 'Beach Boardwalk', 'Cozy Cafe', 'Magical Castle', 'Winter Snow Park', 'Pastel Rainbow']) {
    if (!info.bgs.includes(name)) fail('missing bg ' + name, info);
  }
  if (JSON.stringify(info.pals) !== JSON.stringify(['lila', 'pudding', 'cloudhop'])) fail('pals', info);
  await p.screenshot({ path: path.join(OUT, tag + '-open.png') });

  // Build a scene: background, character + outfit, sticker, drag, flip, save, reload
  await p.evaluate(() => {
    window.SSApp.setBg('castle');
    window.SSApp.addCharacter('lila', 240, 320);
    window.SSApp.applyWear('hat', 'crown');
    window.SSApp.applyWear('outfit', 'starlight');
    window.SSApp.addSticker('rainbow', 500, 160);
  });
  await p.waitForTimeout(150);
  const built = await p.evaluate(() => window.SSApp.getState());
  if (built.bg !== 'castle') fail('bg', built);
  if (built.items.length !== 2) fail('items after place', built);
  const lila = built.items.find(it => it.catalog === 'lila');
  const rainbow = built.items.find(it => it.catalog === 'rainbow');
  if (!lila || lila.wear.hat !== 'crown' || lila.wear.outfit !== 'starlight') fail('outfit', built);
  if (!rainbow) fail('sticker missing', built);

  const beforeX = rainbow.x, beforeY = rainbow.y;
  await p.evaluate(() => {
    const st = window.SSApp.getState();
    const r = st.items.find(it => it.catalog === 'rainbow');
    window.SSApp.select(r.id);
    window.SSApp.moveBy(40, -20);
    window.SSApp.flip();
  });
  const moved = await p.evaluate(() => window.SSApp.getState());
  const rainbow2 = moved.items.find(it => it.catalog === 'rainbow');
  if (rainbow2.x === beforeX && rainbow2.y === beforeY) fail('drag/move did not change position', rainbow2);
  if (rainbow2.flip !== -1) fail('flip', rainbow2);
  await p.screenshot({ path: path.join(OUT, tag + '-dressed.png') });

  if (PAD) {
    await p.evaluate(() => { if (window.__pad) window.__pad.connect(); });
    await p.waitForTimeout(150);
    const before = await p.evaluate(() => {
      const st = window.SSApp.getState();
      const it = st.items.find(i => i.id === st.selectedId) || st.items[st.items.length - 1];
      if (it) window.SSApp.select(it.id);
      return window.SSApp.getState();
    });
    const sel = before.items.find(i => i.id === before.selectedId);
    await p.evaluate(() => { window.__pad.set(15, 1); }); // D-pad right
    await p.waitForTimeout(200);
    await p.evaluate(() => { window.__pad.set(15, 0); });
    await p.waitForTimeout(150);
    const afterMove = await p.evaluate(() => window.SSApp.getState());
    const sel2 = afterMove.items.find(i => i.id === afterMove.selectedId);
    console.log('pad move', JSON.stringify({ before: sel && { x: sel.x, y: sel.y, id: sel.id }, after: sel2 && { x: sel2.x, y: sel2.y, id: sel2.id } }));
    if (!sel2 || sel2.x === (sel && sel.x)) fail('pad did not move selected sticker', { sel, sel2 });
    const flipBefore = sel2.flip;
    await p.evaluate(() => { window.__pad.set(2, 1); }); // X flip
    await p.waitForTimeout(120);
    await p.evaluate(() => { window.__pad.set(2, 0); });
    await p.waitForTimeout(150);
    const flipped = await p.evaluate(() => {
      const st = window.SSApp.getState();
      return (st.items.find(i => i.id === st.selectedId) || {}).flip;
    });
    if (flipped === flipBefore) fail('X did not flip', { flipBefore, flipped });
    const cycleBefore = afterMove.selectedId;
    await p.evaluate(() => { window.__pad.set(5, 1); }); // RB cycle
    await p.waitForTimeout(120);
    await p.evaluate(() => { window.__pad.set(5, 0); });
    await p.waitForTimeout(150);
    const cycled = await p.evaluate(() => window.SSApp.getState().selectedId);
    if (cycled === cycleBefore) fail('RB did not cycle stickers', { cycleBefore, cycled });
    await p.screenshot({ path: path.join(OUT, tag + '-playing.png') });
  } else if (MOBILE) {
    const box = await p.evaluate(() => {
      const el = document.getElementById('stage');
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width * 0.3, y: r.top + r.height * 0.6, w: r.width, h: r.height };
    });
    await p.touchscreen.tap(box.x, box.y);
    await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(OUT, tag + '-playing.png') });
  } else {
    await p.click('#stage');
    await p.waitForTimeout(150);
    await p.click('#flipBtn');
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(OUT, tag + '-playing.png') });
  }

  await p.click('#saveBtn');
  await p.waitForTimeout(200);
  const saved = await p.evaluate(() => ({
    list: window.SSApp.listSaves(),
    raw: localStorage.getItem('stickerStudioV1'),
    state: window.SSApp.getState()
  }));
  console.log('save', JSON.stringify({ n: saved.list.length, names: saved.list.map(s => s.name), bg: saved.state.bg }));
  if (!saved.list.length) fail('save did not write a scene', saved);
  if (!saved.raw || !/scenes/.test(saved.raw)) fail('localStorage key missing', saved);

  // Clear and reload
  await p.click('#clearBtn');
  await p.waitForTimeout(150);
  const cleared = await p.evaluate(() => window.SSApp.getState());
  if (cleared.items.length !== 0) fail('clear', cleared);
  const loadId = saved.list[0].id;
  const ok = await p.evaluate(id => window.SSApp.load(id), loadId);
  const reloaded = await p.evaluate(() => window.SSApp.getState());
  if (!ok) fail('load returned false');
  if (reloaded.bg !== 'castle') fail('reload bg', reloaded);
  if (reloaded.items.length !== 2) fail('reload items', reloaded);
  const lila2 = reloaded.items.find(it => it.catalog === 'lila');
  if (!lila2 || lila2.wear.hat !== 'crown') fail('reload wear', reloaded);
  await p.screenshot({ path: path.join(OUT, tag + '-reloaded.png') });

  // Badge on Tessa's Creations after save
  await p.goto(url);
  await p.waitForSelector('#tessaHome.show .tccard, #tcGrid .tccard', { timeout: 20000 });
  await p.waitForTimeout(400);
  const badge = await p.evaluate(() => {
    const c = document.querySelector('#tcGrid .tccard[data-tc="sticker-studio"]');
    return c && ((c.querySelector('.tcbadges') || {}).textContent || '').replace(/\s+/g, ' ').trim();
  });
  console.log('badge after save', badge);
  if (!/1 scene/.test(badge || '')) fail('saved badge', badge);
  await p.screenshot({ path: path.join(OUT, tag + '-tessa-badge.png') });

  if (errs.length) fail('page errors', JSON.stringify(errs));
  console.log('ok', tag);
  await b.close();
  server.close();
})().catch(e => { console.error(e); process.exit(1); });
