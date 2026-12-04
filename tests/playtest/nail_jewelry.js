#!/usr/bin/env node
// Headless playtest for Nail Art & Jewelry Studio.
//   node tests/playtest/nail_jewelry.js [--mobile] [--pad] [--out=/workspace/rublox-shots/nail-jewelry]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/nail-jewelry');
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

  await p.goto(url);
  await p.waitForSelector('#tessaHome.show .tccard, #tcGrid .tccard', { timeout: 20000 });
  await p.waitForTimeout(400);
  const home = await p.evaluate(() => {
    const cards = [...document.querySelectorAll('#tcGrid .tccard')].map(c => ({
      id: c.dataset.tc,
      name: (c.querySelector('h3') || {}).textContent,
      badge: ((c.querySelector('.tcbadges') || {}).textContent || '').replace(/\s+/g, ' ').trim()
    }));
    return { n: cards.length, ids: cards.map(c => c.id), studio: cards.find(c => c.id === 'nail-jewelry-studio') };
  });
  console.log('tessa-home', JSON.stringify(home));
  if (!home.studio) fail('nail studio card missing on Tessa\'s Creations', home);
  if (!/Get glam/.test(home.studio.badge || '')) fail('empty badge', home);
  await p.evaluate(() => { const c = document.querySelector('#tcGrid .tccard[data-tc="nail-jewelry-studio"]'); if (c) c.scrollIntoView({ block: 'center' }); });
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(OUT, tag + '-tessa-home.png') });

  const gameUrl = url.replace(/\/index\.html.*/, '/nail-jewelry-studio/');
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
    hasApp: !!window.NJApp,
    key: window.NJ && window.NJ.STORAGE_KEY,
    shapes: (window.NJ && window.NJ.SHAPES || []).map(f => f.id),
    charms: (window.NJ && window.NJ.CHARMS || []).map(c => c.id)
  }));
  console.log('game', JSON.stringify(info));
  if (info.title !== 'Nail Art & Jewelry Studio') fail('title', info);
  if (!info.back.length || info.back.some(b => b.href !== '../' || !/Tessa's Home/.test(b.text))) fail('back links', info);
  if (!/width=device-width/.test(info.viewport || '') || !/viewport-fit=cover/.test(info.viewport || '')) fail('viewport', info);
  if (!info.hasApp) fail('NJApp missing', info);
  if (info.key !== 'nailJewelryV1') fail('storage key', info);
  for (const id of ['round', 'square', 'almond', 'stiletto']) if (!info.shapes.includes(id)) fail('missing shape ' + id, info);
  for (const id of ['heart', 'star', 'boba', 'unicorn', 'paw', 'flower']) if (!info.charms.includes(id)) fail('missing charm ' + id, info);
  await p.screenshot({ path: path.join(OUT, tag + '-open.png') });

  await p.evaluate(() => {
    window.NJApp.setMode('nails');
    window.NJApp.setColor('#c77dff');
    window.NJApp.setShape('almond');
    window.NJApp.setFinish('glitter');
    window.NJApp.setPattern('french');
    window.NJApp.selectNail(2);
    window.NJApp.apply();
    window.NJApp.setApplyAll(true);
    window.NJApp.setShape('square');
    window.NJApp.setFinish('chrome');
    window.NJApp.setPattern('polka');
    window.NJApp.setColor('#ff8fab');
    window.NJApp.apply();
    window.NJApp.setApplyAll(false);
    window.NJApp.setSticker('heart');
    window.NJApp.placeSticker(2, 0.5, 0.35);
  });
  await p.waitForTimeout(200);
  const painted = await p.evaluate(() => window.NJApp.getState());
  if (!painted.nails.every(n => n.shape === 'square' && n.finish === 'chrome')) fail('all nails polish', painted.nails);
  if (!painted.nails[2].stickers.length || painted.nails[2].stickers[0].id !== 'heart') fail('sticker', painted.nails[2]);
  await p.screenshot({ path: path.join(OUT, tag + '-nails.png') });

  await p.evaluate(() => {
    window.NJApp.undo();
  });
  const undid = await p.evaluate(() => window.NJApp.getState());
  if (undid.nails[2].stickers.length !== 0) fail('undo sticker', undid.nails[2]);

  await p.evaluate(() => {
    window.NJApp.setMode('jewelry');
    window.NJApp.setJewelryKind('bracelet');
    window.NJApp.addColorBead('pink');
    window.NJApp.addLetter('T');
    window.NJApp.addCharm('boba');
    window.NJApp.addLetter('E');
    window.NJApp.selectBead(1);
    window.NJApp.moveBead(1, 1);
  });
  await p.waitForTimeout(200);
  const jewels = await p.evaluate(() => window.NJApp.getState());
  console.log('beads', JSON.stringify(jewels.beads));
  if (jewels.beads.length !== 4) fail('bead count', jewels.beads);
  if (jewels.beads[2].value !== 'T') fail('moved letter', jewels.beads);
  await p.screenshot({ path: path.join(OUT, tag + '-bracelet.png') });

  await p.evaluate(() => {
    window.NJApp.setJewelryKind('ring');
    window.NJApp.setRingBand('rose');
    window.NJApp.setRingGem('amethyst');
  });
  await p.waitForTimeout(200);
  const ring = await p.evaluate(() => window.NJApp.getState());
  if (ring.ring.band !== 'rose' || ring.ring.gem !== 'amethyst') fail('ring', ring.ring);
  await p.screenshot({ path: path.join(OUT, tag + '-ring.png') });

  await p.evaluate(() => window.NJApp.saveLook('Tessa Sparkle'));
  await p.waitForTimeout(150);
  const savedLook = await p.evaluate(() => window.NJApp.getState());
  if (!savedLook.gallery.some(l => l.name === 'Tessa Sparkle')) fail('save look', savedLook.gallery);
  const png = await p.evaluate(() => window.NJApp.getPNG());
  if (!png || !/^data:image\/png;base64,/.test(png) || png.length < 100) fail('png', (png || '').slice(0, 40));
  await p.screenshot({ path: path.join(OUT, tag + '-gallery.png') });

  if (PAD) {
    await p.evaluate(() => { if (window.__pad) window.__pad.connect(); });
    await p.waitForTimeout(150);
    const modeBefore = await p.evaluate(() => window.NJApp.getState().mode);
    // X = button 2, switch Nails/Jewelry
    await p.evaluate(() => { window.__pad.set(2, 1); });
    await p.waitForTimeout(160);
    await p.evaluate(() => { window.__pad.set(2, 0); });
    await p.waitForTimeout(160);
    const modeAfter = await p.evaluate(() => window.NJApp.getState().mode);
    console.log('pad X mode', modeBefore, '->', modeAfter);
    if (modeAfter === modeBefore) fail('X did not switch mode', { modeBefore, modeAfter });
    const undoBefore = await p.evaluate(() => (window.NJApp.getState().undo || []).length);
    // Y = button 3, undo
    await p.evaluate(() => { window.__pad.set(3, 1); });
    await p.waitForTimeout(120);
    await p.evaluate(() => { window.__pad.set(3, 0); });
    await p.waitForTimeout(150);
    const mutedOrUndo = await p.evaluate(() => ({ muted: window.NJApp.getState().muted, undo: (window.NJApp.getState().undo || []).length }));
    console.log('pad Y', mutedOrUndo, 'undoBefore', undoBefore);
    // Y is undo; stack may shrink or message changes. If ring/gem was last, undo should change gem or band possibly.
    await p.screenshot({ path: path.join(OUT, tag + '-playing.png') });
  } else if (MOBILE) {
    const box = await p.evaluate(() => {
      const el = document.querySelector('#applyBtn, #saveBtn, #tabs button');
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    await p.touchscreen.tap(box.x, box.y);
    await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(OUT, tag + '-playing.png') });
  } else {
    await p.click('#undoBtn');
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(OUT, tag + '-playing.png') });
  }

  const saved = await p.evaluate(() => {
    window.NJApp.save();
    return { raw: localStorage.getItem('nailJewelryV1'), state: window.NJApp.getState() };
  });
  console.log('save looks', saved.state.gallery && saved.state.gallery.length);
  if (!saved.raw || !/gallery/.test(saved.raw)) fail('localStorage missing', saved.raw);
  await p.reload();
  await p.waitForSelector('#stage, #dock, #tray');
  await p.waitForTimeout(400);
  const reloaded = await p.evaluate(() => {
    window.NJApp.load();
    const st = window.NJApp.getState();
    const look = (st.gallery || [])[0] || {};
    if (look.id) window.NJApp.loadLook(look.id);
    const after = window.NJApp.getState();
    return { looks: (st.gallery || []).length, name: look.name, ring: after.ring, beads: after.beads.length, lookRing: look.ring };
  });
  console.log('reload', JSON.stringify(reloaded));
  if (reloaded.looks < 1) fail('reload gallery', reloaded);
  if (reloaded.name !== 'Tessa Sparkle') fail('reload name', reloaded);
  if (!reloaded.lookRing || reloaded.lookRing.gem !== 'amethyst' || reloaded.lookRing.band !== 'rose') fail('reload look ring', reloaded);
  if (reloaded.ring.gem !== 'amethyst') fail('reload ring after loadLook', reloaded);
  await p.screenshot({ path: path.join(OUT, tag + '-reloaded.png') });

  await p.goto(url);
  await p.waitForSelector('#tessaHome.show .tccard, #tcGrid .tccard', { timeout: 20000 });
  await p.waitForTimeout(400);
  const badge = await p.evaluate(() => {
    const c = document.querySelector('#tcGrid .tccard[data-tc="nail-jewelry-studio"]');
    if (c) c.scrollIntoView({ block: 'center' });
    return c && ((c.querySelector('.tcbadges') || {}).textContent || '').replace(/\s+/g, ' ').trim();
  });
  console.log('badge after save', badge);
  if (!/1 look/.test(badge || '')) fail('saved badge', badge);
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(OUT, tag + '-tessa-badge.png') });

  if (errs.length) fail('page errors', JSON.stringify(errs));
  console.log('ok', tag);
  await b.close();
  server.close();
})().catch(e => { console.error(e); process.exit(1); });
