#!/usr/bin/env node
// Headless playtest for Cozy Gardening & Flower Shop.
//   node tests/playtest/flower_shop.js [--mobile] [--pad] [--out=/workspace/rublox-shots/flower-shop]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/flower-shop');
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
    return { n: cards.length, ids: cards.map(c => c.id), shop: cards.find(c => c.id === 'flower-shop') };
  });
  console.log('tessa-home', JSON.stringify(home));
  if (!home.shop) fail('flower shop card missing on Tessa\'s Creations', home);
  if (!/Grow flowers/.test(home.shop.badge || '')) fail('empty badge', home);
  await p.evaluate(() => { const c = document.querySelector('#tcGrid .tccard[data-tc="flower-shop"]'); if (c) c.scrollIntoView({ block: 'center' }); });
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(OUT, tag + '-tessa-home.png') });

  const gameUrl = url.replace(/\/index\.html.*/, '/flower-shop/');
  if (PAD) {
    await p.evaluate(() => { if (window.__pad) window.__pad.connect(); });
    await p.waitForTimeout(200);
  }
  await p.goto(gameUrl);
  await p.waitForSelector('#stage, #dock, #garden, #tray');
  await p.waitForTimeout(400);
  const info = await p.evaluate(() => ({
    title: document.title,
    back: [...document.querySelectorAll('a.rubloxBack')].map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') })),
    viewport: document.querySelector('meta[name=viewport]') && document.querySelector('meta[name=viewport]').content,
    pots: document.querySelectorAll('#garden button').length,
    tabs: [...document.querySelectorAll('#tabs button')].map(b => b.textContent.trim()),
    hasApp: !!window.FSApp,
    key: window.FS && window.FS.STORAGE_KEY,
    flowers: (window.FS && window.FS.FLOWERS || []).map(f => f.name),
    pals: (window.FS && window.FS.CUSTOMERS || []).map(c => c.id)
  }));
  console.log('game', JSON.stringify(info));
  if (info.title !== 'Flower Shop') fail('title', info);
  if (!info.back.length || info.back.some(b => b.href !== '../' || !/Tessa's Home/.test(b.text))) fail('back links', info);
  if (!/width=device-width/.test(info.viewport || '') || !/viewport-fit=cover/.test(info.viewport || '')) fail('viewport', info);
  if (!info.hasApp) fail('FSApp missing', info);
  if (info.key !== 'flowerShopV1') fail('storage key', info);
  if (info.pots !== 8) fail('pot count', info);
  for (const name of ['Sunbeam Daisy', 'Berry Tulip', 'Starlight Lily', 'Cloud Hydrangea', 'Cotton Rose', 'Moonbell Lavender']) {
    if (!info.flowers.includes(name)) fail('missing flower ' + name, info);
  }
  for (const id of ['pip', 'mochi', 'boba', 'sunny', 'zuzu', 'coco', 'pudding', 'cloudhop']) {
    if (!info.pals.includes(id)) fail('missing pal ' + id, info);
  }
  await p.screenshot({ path: path.join(OUT, tag + '-open.png') });

  // Plant, water to bloom, harvest three flowers
  await p.evaluate(() => {
    window.FSApp.plant(0, 'sunbeam');
    window.FSApp.water(0); window.FSApp.water(0); window.FSApp.water(0);
    window.FSApp.harvest(0);
    window.FSApp.plant(1, 'berry');
    window.FSApp.water(1); window.FSApp.water(1); window.FSApp.water(1);
    window.FSApp.harvest(1);
    window.FSApp.plant(2, 'cloud');
    window.FSApp.water(2); window.FSApp.water(2); window.FSApp.water(2);
  });
  await p.waitForTimeout(200);
  const grown = await p.evaluate(() => window.FSApp.getState());
  if (grown.beds[2].stage !== 'bloom') fail('bloom stage', grown.beds[2]);
  if (grown.basket.sunbeam !== 1 || grown.basket.berry !== 1) fail('basket after harvest', grown.basket);
  await p.screenshot({ path: path.join(OUT, tag + '-garden.png') });

  await p.evaluate(() => window.FSApp.harvest(2));
  const harvested = await p.evaluate(() => window.FSApp.getState());
  if (harvested.basket.cloud !== 1 || harvested.beds[2].stage !== 'empty') fail('final harvest', harvested);

  // Fulfill a bouquet
  await p.evaluate(() => {
    window.FSApp.setTab('bouquet');
    window.FSApp.setOrder({ flowers: ['sunbeam', 'berry', 'cloud'], wrap: 'blush', charm: 'ribbon' }, 'pip');
    window.FSApp.pickFlower('sunbeam');
    window.FSApp.pickFlower('berry');
    window.FSApp.pickFlower('cloud');
    window.FSApp.pickWrap('blush');
    window.FSApp.pickCharm('ribbon');
    window.FSApp.serve();
  });
  await p.waitForTimeout(200);
  const served = await p.evaluate(() => window.FSApp.getState());
  console.log('bouquet', JSON.stringify({ bouquets: served.bouquetsServed, stars: served.stars, last: served.lastResult }));
  if (served.bouquetsServed !== 1 || served.stars !== 2 || served.lastResult !== 'ok') fail('bouquet serve', served);
  await p.screenshot({ path: path.join(OUT, tag + '-bouquet.png') });

  // Unlock decor
  await p.evaluate(() => {
    window.FSApp.setTab('decor');
    window.FSApp.unlock('lights');
  });
  await p.waitForTimeout(200);
  const unlocked = await p.evaluate(() => window.FSApp.getState());
  if (!unlocked.unlocked.includes('lights')) fail('unlock lights', unlocked);
  if (unlocked.stars !== 0) fail('stars spent', unlocked);
  if (unlocked.starsEarned !== 2) fail('lifetime stars', unlocked);
  await p.screenshot({ path: path.join(OUT, tag + '-decor.png') });

  if (PAD) {
    await p.evaluate(() => { if (window.__pad) window.__pad.connect(); });
    await p.waitForTimeout(150);
    const muteBefore = await p.evaluate(() => window.FSApp.getState().muted);
    await p.evaluate(() => { window.__pad.set(15, 1); });
    await p.waitForTimeout(200);
    await p.evaluate(() => { window.__pad.set(15, 0); });
    await p.waitForTimeout(120);
    await p.evaluate(() => { window.__pad.set(3, 1); });
    await p.waitForTimeout(120);
    await p.evaluate(() => { window.__pad.set(3, 0); });
    await p.waitForTimeout(150);
    const muted = await p.evaluate(() => window.FSApp.getState().muted);
    console.log('pad mute', muteBefore, '->', muted);
    if (muted === muteBefore) fail('Y did not toggle sound', { muteBefore, muted });
    await p.evaluate(() => { window.__pad.set(0, 1); });
    await p.waitForTimeout(120);
    await p.evaluate(() => { window.__pad.set(0, 0); });
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(OUT, tag + '-playing.png') });
  } else if (MOBILE) {
    const box = await p.evaluate(() => {
      const el = document.querySelector('#garden button');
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

  const saved = await p.evaluate(() => {
    window.FSApp.save();
    return { raw: localStorage.getItem('flowerShopV1'), state: window.FSApp.getState() };
  });
  console.log('save', saved.raw);
  if (!saved.raw || !/bouquetsServed/.test(saved.raw)) fail('localStorage missing', saved);
  await p.reload();
  await p.waitForSelector('#stage, #dock, #garden');
  await p.waitForTimeout(400);
  const reloaded = await p.evaluate(() => {
    const loaded = window.FSApp.load();
    const st = window.FSApp.getState();
    return { loaded, bouquets: st.bouquetsServed, stars: st.stars, earned: st.starsEarned, unlocked: st.unlocked, beds: st.beds.length };
  });
  console.log('reload', JSON.stringify(reloaded));
  if (reloaded.bouquets !== 1) fail('reload bouquets', reloaded);
  if (reloaded.earned !== 2) fail('reload stars earned', reloaded);
  if (!reloaded.unlocked.includes('lights')) fail('reload decor', reloaded);
  if (reloaded.beds !== 8) fail('reload beds', reloaded);
  await p.screenshot({ path: path.join(OUT, tag + '-reloaded.png') });

  await p.goto(url);
  await p.waitForSelector('#tessaHome.show .tccard, #tcGrid .tccard', { timeout: 20000 });
  await p.waitForTimeout(400);
  const badge = await p.evaluate(() => {
    const c = document.querySelector('#tcGrid .tccard[data-tc="flower-shop"]');
    return c && ((c.querySelector('.tcbadges') || {}).textContent || '').replace(/\s+/g, ' ').trim();
  });
  console.log('badge after save', badge);
  if (!/1 bouquet/.test(badge || '')) fail('saved badge', badge);
  await p.evaluate(() => { const c = document.querySelector('#tcGrid .tccard[data-tc="flower-shop"]'); if (c) c.scrollIntoView({ block: 'center' }); });
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(OUT, tag + '-tessa-badge.png') });

  if (errs.length) fail('page errors', JSON.stringify(errs));
  console.log('ok', tag);
  await b.close();
  server.close();
})().catch(e => { console.error(e); process.exit(1); });
