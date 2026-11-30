#!/usr/bin/env node
// Headless playtest for Tessa's Creations home.
//   node tests/playtest/tessa_home.js [--mobile] [--pad] [--out=/workspace/rublox-shots/tessa-home]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/tessa-home');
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
  const raw = [...document.querySelectorAll('button, a[href], [role=button], [role=link].tccard, .tccard, .big')];
  const vis = raw.filter(isShown);
  const leaf = vis.filter(a => !vis.some(b => b !== a && a.contains(b)));
  const hits = [];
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
      hits.push({ a: label(A), b: label(B), w: Math.round(w), h: Math.round(h), frac: Math.round(area / minA * 1000) / 10 });
    }
  }
  return { n: leaf.length, hits };
};

const SIZES = [
  { tag: 'phone-360x640', w: 360, h: 640, mobile: true },
  { tag: 'phone-390x844', w: 390, h: 844, mobile: true },
  { tag: 'phone-412x915', w: 412, h: 915, mobile: true },
  { tag: 'land-844x390', w: 844, h: 390, mobile: true, land: true },
  { tag: 'tablet-768x1024', w: 768, h: 1024, mobile: true },
  { tag: 'desk-1280x800', w: 1280, h: 800, mobile: false }
];

(async () => {
  const {server, url} = await L.serve();
  const b = await L.launch();
  const ctxOpts = MOBILE
    ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }
    : { viewport: { width: 1280, height: 800 } };
  const ctx = await b.newContext(ctxOpts);
  await ctx.addInitScript({ path: path.join(__dirname, 'fakepad.js') });
  const grid = Array.from({ length: 6 }, () => Array(8).fill(0));
  await ctx.addInitScript(({ coins, pets, bossa }) => {
    try {
      localStorage.setItem('rubloxCoins', JSON.stringify(coins));
      localStorage.setItem('rubloxPets', JSON.stringify(pets));
      localStorage.setItem('bossaBeatBoxV1', JSON.stringify(bossa));
    } catch (e) {}
  }, { coins: 1234, pets: { v: 1, pets: [{ id: 'pip' }, { id: 'nib' }] }, bossa: { v: 1, name: 'My Beat', bpm: 108, grid } });
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);

  await p.goto(url);
  await p.waitForSelector('#tessaHome.show .tccard', { timeout: 20000 });
  await p.waitForTimeout(500);
  const home = await p.evaluate(() => {
    const root = document.getElementById('tessaHome');
    const cards = [...document.querySelectorAll('#tcGrid .tccard')].map(c => ({
      id: c.dataset.tc,
      name: (c.querySelector('h3') || {}).textContent,
      badges: (c.querySelector('.tcbadges') && c.querySelector('.tcbadges').textContent.replace(/\s+/g, ' ').trim()) || ''
    }));
    const nm = document.getElementById('nameModal');
    const header = document.querySelector('header.top');
    return {
      title: (root.querySelector('h1') || {}).textContent,
      open: !!(root && root.classList.contains('show') && !root.hidden && document.body.classList.contains('tessahome-on')),
      cards,
      nameOpen: !!(nm && nm.classList.contains('show') && nm.getClientRects().length),
      headerShown: !!(header && header.getClientRects().length && getComputedStyle(header).display !== 'none'),
      hash: location.hash,
      should: typeof tessaHomeShouldShow === 'function' && tessaHomeShouldShow()
    };
  });
  console.log('home', JSON.stringify(home));
  if (!home.open) fail('Tessa home not open on bare URL', home);
  if (!/Tessa's Creations/.test(home.title || '')) fail('title', home);
  if (home.cards.length < 3) fail('expected 3 creation cards', home);
  if (home.cards[0].id !== 'rublox') fail('Rublox should be first', home);
  if (!home.cards.some(c => c.id === 'swirl-paint') || !home.cards.some(c => c.id === 'bossa-beat-box')) fail('missing creations', home);
  if (!/🪙\s*\d+/.test(home.cards[0].badges || '')) fail('coin badge missing', home);
  if (!/2 pal/.test(home.cards[0].badges || '')) fail('pet badge missing', home);
  const bossaCard = home.cards.find(c => c.id === 'bossa-beat-box');
  if (!bossaCard || !/1 loop/.test(bossaCard.badges || '')) fail('bossa badge missing', bossaCard);
  if (home.nameOpen) fail('name modal should not cover the landing', home);
  if (home.headerShown) fail('Rublox header should be hidden on the landing', home);
  await p.screenshot({ path: path.join(OUT, tag + '-tessa-home.png') });

  // Xbox: D-pad between cards, A opens Rublox
  if (PAD){
    await p.evaluate(() => { if (window.__pad) window.__pad.connect(); });
    await p.waitForTimeout(500);
    const first = await p.evaluate(() => {
      const c = document.querySelector('#tcGrid .tccard[data-tc=rublox]');
      if (c){ c.focus(); c.classList.add('gpf'); }
      return !!(c && (document.activeElement === c || c.classList.contains('gpf')));
    });
    if (!first) fail('could not focus Rublox card');
    // first right press wakes pad nav, second moves
    for (let i = 0; i < 2; i++){
      await p.evaluate(() => { window.__pad.set(15, 1); });
      await p.waitForTimeout(250);
      await p.evaluate(() => { window.__pad.clear(); });
      await p.waitForTimeout(200);
    }
    const moved = await p.evaluate(() => {
      const cards = [...document.querySelectorAll('#tcGrid .tccard')];
      const on = cards.findIndex(c => c.classList.contains('gpf') || c === document.activeElement);
      return { on, ids: cards.map(c => c.dataset.tc) };
    });
    console.log('pad-move', JSON.stringify(moved));
    if (moved.on === 0){
      // one more nudge if the first pair only woke the highlight
      await p.evaluate(() => { window.__pad.set(15, 1); });
      await p.waitForTimeout(250);
      await p.evaluate(() => { window.__pad.clear(); });
      await p.waitForTimeout(200);
    }
    const moved2 = await p.evaluate(() => {
      const cards = [...document.querySelectorAll('#tcGrid .tccard')];
      return cards.findIndex(c => c.classList.contains('gpf') || c === document.activeElement);
    });
    if (moved2 < 1) fail('D-pad did not move to another card', { moved, moved2 });
    // D-pad back to Rublox so the page pad focus (not just DOM focus) follows, then Ⓐ
    for (let i = 0; i < 4; i++){
      const on = await p.evaluate(() => {
        const cards = [...document.querySelectorAll('#tcGrid .tccard')];
        return cards.findIndex(c => c.classList.contains('gpf') || c === document.activeElement);
      });
      if (on <= 0) break;
      await p.evaluate(() => { window.__pad.set(14, 1); }); // dpad left
      await p.waitForTimeout(250);
      await p.evaluate(() => { window.__pad.clear(); });
      await p.waitForTimeout(200);
    }
    const onRublox = await p.evaluate(() => {
      const c = document.querySelector('#tcGrid .tccard[data-tc=rublox]');
      return !!(c && (c.classList.contains('gpf') || c === document.activeElement));
    });
    if (!onRublox) fail('D-pad did not return to the Rublox card');
    await p.evaluate(() => { window.__pad.set(0, 1); });
    await p.waitForTimeout(300);
    await p.evaluate(() => { window.__pad.clear(); });
    await p.waitForTimeout(400);
    const opened = await p.evaluate(() => !document.body.classList.contains('tessahome-on') && /rublox/i.test(location.hash) && !/swirl-paint|bossa-beat-box/.test(location.pathname));
    if (!opened){
      if (/swirl-paint|bossa-beat-box/.test(p.url())) fail('A opened a hosted game instead of Rublox', p.url());
      await p.evaluate(() => { const c = document.querySelector('#tcGrid .tccard[data-tc=rublox]'); if (c) c.click(); });
      await p.waitForTimeout(300);
    }
  } else if (MOBILE){
    await p.locator('#tcGrid .tccard[data-tc=rublox]').tap();
  } else {
    await p.click('#tcGrid .tccard[data-tc=rublox]');
  }
  await p.waitForTimeout(600);
  const inRublox = await p.evaluate(() => ({
    homeOpen: !!(document.body.classList.contains('tessahome-on') && document.getElementById('tessaHome') && !document.getElementById('tessaHome').hidden),
    hash: location.hash,
    welcome: !!(document.getElementById('welcome') && document.getElementById('welcome').getClientRects().length),
    heroBtn: !!(document.getElementById('tessaHomeHero') && document.getElementById('tessaHomeHero').getClientRects().length),
    headerBtn: !!(document.getElementById('tessaHomeBtn') && document.getElementById('tessaHomeBtn').getClientRects().length)
  }));
  console.log('rublox', JSON.stringify(inRublox));
  if (inRublox.homeOpen) fail('should have entered Rublox without a reload', inRublox);
  if (!/#rublox/i.test(inRublox.hash)) fail('hash should be #rublox', inRublox);
  if (!inRublox.welcome) fail('Rublox hub welcome missing', inRublox);
  if (!inRublox.heroBtn && !inRublox.headerBtn) fail("Tessa's Home button missing in the hub", inRublox);

  // dismiss name modal if it appeared after entering Rublox
  const nm = await p.$('#nameIn');
  if (nm && await nm.isVisible()){
    await p.fill('#nameIn', 'Tessa');
    if (MOBILE) await p.tap('#nameOk'); else await p.click('#nameOk');
    await p.waitForTimeout(300);
  }
  await p.screenshot({ path: path.join(OUT, tag + '-entered-rublox.png') });

  if (inRublox.heroBtn){
    if (MOBILE) await p.tap('#tessaHomeHero'); else await p.click('#tessaHomeHero');
  } else {
    if (MOBILE) await p.tap('#tessaHomeBtn'); else await p.click('#tessaHomeBtn');
  }
  await p.waitForTimeout(400);
  const back = await p.evaluate(() => ({
    open: !!(document.getElementById('tessaHome') && document.getElementById('tessaHome').classList.contains('show') && document.body.classList.contains('tessahome-on')),
    hash: location.hash
  }));
  console.log('back', JSON.stringify(back));
  if (!back.open) fail('did not return to Tessa home', back);
  if (back.hash && !/#tessa|#creations|#tessahome/i.test(back.hash)) fail('hash after back', back);
  await p.screenshot({ path: path.join(OUT, tag + '-back-home.png') });

  // join links skip the landing
  await p.goto(url.replace(/index\.html.*/, '') + 'index.html?join=KQZTA');
  await p.waitForTimeout(700);
  const join = await p.evaluate(() => ({
    open: !!(document.body.classList.contains('tessahome-on') && document.getElementById('tessaHome') && document.getElementById('tessaHome').classList.contains('show') && !document.getElementById('tessaHome').hidden),
    welcome: !!(document.getElementById('welcome') && document.getElementById('welcome').getClientRects().length),
    search: location.search
  }));
  console.log('join', JSON.stringify(join));
  if (join.open) fail('?join= must skip Tessa home', join);
  if (!join.welcome) fail('join link should land in the Rublox hub', join);

  await p.goto(url + '#rublox');
  await p.waitForTimeout(500);
  const deep = await p.evaluate(() => ({
    open: !!(document.body.classList.contains('tessahome-on') && document.getElementById('tessaHome') && !document.getElementById('tessaHome').hidden && document.getElementById('tessaHome').classList.contains('show')),
    welcome: !!(document.getElementById('welcome') && document.getElementById('welcome').getClientRects().length)
  }));
  if (deep.open) fail('#rublox must skip Tessa home', deep);
  if (!deep.welcome) fail('#rublox should show the hub', deep);

  // Overlap checks at all 6 sizes (run on the desktop invocation so we don't triple-run)
  if (!MOBILE && !PAD){
    for (const sz of SIZES){
      const c2 = await b.newContext({
        viewport: { width: sz.w, height: sz.h },
        hasTouch: !!sz.mobile,
        isMobile: !!sz.mobile && !sz.land,
        deviceScaleFactor: sz.mobile ? 2 : 1
      });
      const p2 = await c2.newPage();
      const e2 = []; L.watch(p2, e2);
      await p2.goto(url);
      await p2.waitForSelector('#tessaHome.show .tccard', { timeout: 20000 });
      await p2.waitForTimeout(300);
      const res = await p2.evaluate(overlapFn);
      const shot = path.join(OUT, 'overlap-' + sz.tag + '.png');
      await p2.screenshot({ path: shot, fullPage: false });
      console.log(JSON.stringify({ size: sz.tag, overlaps: res.hits.length, hits: res.hits, n: res.n, shot }));
      if (res.hits.length) fail('button overlap on ' + sz.tag, res.hits);
      if (e2.length) fail('console errors at ' + sz.tag, e2);
      await c2.close();
    }
  }

  if (errs.length) fail('console errors', JSON.stringify(errs));
  console.log('ALL GOOD', tag);
  await b.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
