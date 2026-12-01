#!/usr/bin/env node
// Headless playtest for Cozy Bakery & Boba Shop.
//   node tests/playtest/boba_bakery.js [--mobile] [--pad] [--out=/workspace/rublox-shots/boba-bakery]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/boba-bakery');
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
    return { n: cards.length, ids: cards.map(c => c.id), cafe: cards.find(c => c.id === 'boba-bakery') };
  });
  console.log('tessa-home', JSON.stringify(home));
  if (!home.cafe) fail('boba bakery card missing on Tessa\'s Creations', home);
  if (!/Open your cafe/.test(home.cafe.badge || '')) fail('empty badge', home);
  await p.screenshot({ path: path.join(OUT, tag + '-tessa-home.png') });

  const gameUrl = url.replace(/\/index\.html.*/, '/boba-bakery/');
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
    hasApp: !!window.BBApp,
    key: window.BB && window.BB.STORAGE_KEY,
    teas: (window.BB && window.BB.TEAS || []).map(t => t.name),
    pals: (window.BB && window.BB.CUSTOMERS || []).map(c => c.id)
  }));
  console.log('game', JSON.stringify(info));
  if (info.title !== 'Boba & Bakery') fail('title', info);
  if (!info.back.length || info.back.some(b => b.href !== '../' || !/Tessa's Home/.test(b.text))) fail('back links', info);
  if (!/width=device-width/.test(info.viewport || '') || !/viewport-fit=cover/.test(info.viewport || '')) fail('viewport', info);
  if (!info.hasApp) fail('BBApp missing', info);
  if (info.key !== 'bobaBakeryV1') fail('storage key', info);
  for (const name of ['Milk Tea', 'Matcha', 'Strawberry Milk', 'Taro', 'Mango']) {
    if (!info.teas.includes(name)) fail('missing tea ' + name, info);
  }
  for (const id of ['pip', 'mochi', 'boba', 'sunny', 'zuzu', 'coco', 'pudding', 'cloudhop']) {
    if (!info.pals.includes(id)) fail('missing pal ' + id, info);
  }
  await p.screenshot({ path: path.join(OUT, tag + '-open.png') });

  // Fulfill a boba order
  await p.evaluate(() => {
    window.BBApp.setOrder({ kind: 'boba', tea: 'milk-tea', topping: 'pearls' }, 'pip');
    window.BBApp.setTab('boba');
    window.BBApp.pick('tea', 'milk-tea');
    window.BBApp.pick('topping', 'pearls');
    window.BBApp.shake();
    window.BBApp.serve();
  });
  await p.waitForTimeout(200);
  const afterBoba = await p.evaluate(() => window.BBApp.getState());
  console.log('boba serve', JSON.stringify({ orders: afterBoba.ordersServed, stars: afterBoba.stars, last: afterBoba.lastResult }));
  if (afterBoba.ordersServed !== 1 || afterBoba.stars !== 1 || afterBoba.lastResult !== 'ok') fail('boba order', afterBoba);
  await p.screenshot({ path: path.join(OUT, tag + '-boba.png') });

  // Fulfill a pastry order
  await p.evaluate(() => {
    window.BBApp.setOrder({ kind: 'pastry', treat: 'cupcake', frosting: 'strawberry', topper: 'cherry' }, 'mochi');
    window.BBApp.setTab('pastry');
    window.BBApp.pick('treat', 'cupcake');
    window.BBApp.pick('frosting', 'strawberry');
    window.BBApp.pick('topper', 'cherry');
    window.BBApp.serve();
  });
  await p.waitForTimeout(200);
  const afterPastry = await p.evaluate(() => window.BBApp.getState());
  if (afterPastry.ordersServed !== 2 || afterPastry.stars !== 2) fail('pastry order', afterPastry);
  await p.screenshot({ path: path.join(OUT, tag + '-pastry.png') });

  // Unlock decor
  await p.evaluate(() => {
    window.BBApp.setTab('decor');
    window.BBApp.unlock('lights');
  });
  await p.waitForTimeout(200);
  const unlocked = await p.evaluate(() => window.BBApp.getState());
  if (!unlocked.unlocked.includes('lights')) fail('unlock lights', unlocked);
  if (unlocked.stars !== 0) fail('stars spent', unlocked);
  if (unlocked.starsEarned !== 2) fail('lifetime stars', unlocked);
  await p.screenshot({ path: path.join(OUT, tag + '-decor.png') });

  if (PAD) {
    await p.evaluate(() => { if (window.__pad) window.__pad.connect(); });
    await p.waitForTimeout(150);
    // D-pad right should move focus, A activates, Y mutes
    const muteBefore = await p.evaluate(() => window.BBApp.getState().muted);
    await p.evaluate(() => { window.__pad.set(15, 1); });
    await p.waitForTimeout(200);
    await p.evaluate(() => { window.__pad.set(15, 0); });
    await p.waitForTimeout(120);
    await p.evaluate(() => { window.__pad.set(3, 1); }); // Y mute
    await p.waitForTimeout(120);
    await p.evaluate(() => { window.__pad.set(3, 0); });
    await p.waitForTimeout(150);
    const muted = await p.evaluate(() => window.BBApp.getState().muted);
    console.log('pad mute', muteBefore, '->', muted);
    if (muted === muteBefore) fail('Y did not toggle sound', { muteBefore, muted });
    // A should click the focused control without throwing
    await p.evaluate(() => { window.__pad.set(0, 1); });
    await p.waitForTimeout(120);
    await p.evaluate(() => { window.__pad.set(0, 0); });
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(OUT, tag + '-playing.png') });
  } else if (MOBILE) {
    const box = await p.evaluate(() => {
      const el = document.getElementById('serveBtn');
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    await p.touchscreen.tap(box.x, box.y);
    await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(OUT, tag + '-playing.png') });
  } else {
    await p.click('#nextBtn');
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(OUT, tag + '-playing.png') });
  }

  // Persistence: reload and verify
  const saved = await p.evaluate(() => {
    window.BBApp.save();
    return { raw: localStorage.getItem('bobaBakeryV1'), state: window.BBApp.getState() };
  });
  console.log('save', saved.raw);
  if (!saved.raw || !/ordersServed/.test(saved.raw)) fail('localStorage missing', saved);
  await p.reload();
  await p.waitForSelector('#stage, #dock');
  await p.waitForTimeout(400);
  const reloaded = await p.evaluate(() => {
    const loaded = window.BBApp.load();
    const st = window.BBApp.getState();
    return { loaded, orders: st.ordersServed, stars: st.stars, earned: st.starsEarned, unlocked: st.unlocked };
  });
  console.log('reload', JSON.stringify(reloaded));
  if (reloaded.orders !== 2) fail('reload orders', reloaded);
  if (reloaded.earned !== 2) fail('reload stars earned', reloaded);
  if (!reloaded.unlocked.includes('lights')) fail('reload decor', reloaded);
  await p.screenshot({ path: path.join(OUT, tag + '-reloaded.png') });

  // Badge on Tessa's Creations
  await p.goto(url);
  await p.waitForSelector('#tessaHome.show .tccard, #tcGrid .tccard', { timeout: 20000 });
  await p.waitForTimeout(400);
  const badge = await p.evaluate(() => {
    const c = document.querySelector('#tcGrid .tccard[data-tc="boba-bakery"]');
    return c && ((c.querySelector('.tcbadges') || {}).textContent || '').replace(/\s+/g, ' ').trim();
  });
  console.log('badge after save', badge);
  if (!/2 orders/.test(badge || '')) fail('saved badge', badge);
  await p.screenshot({ path: path.join(OUT, tag + '-tessa-badge.png') });

  if (errs.length) fail('page errors', JSON.stringify(errs));
  console.log('ok', tag);
  await b.close();
  server.close();
})().catch(e => { console.error(e); process.exit(1); });
