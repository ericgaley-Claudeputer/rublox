#!/usr/bin/env node
// Headless playtest for Puddle Pals Fishing.
//   node tests/playtest/puddle_pals.js [--mobile | --pad] [--out=/workspace/rublox-shots/surprise8]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/surprise8');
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
    const t = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    return (el.tagName.toLowerCase() + id + (t ? (' "' + t + '"') : ''));
  };
  const raw = [...document.querySelectorAll('button, a[href], [role=button]')];
  const vis = raw.filter(isShown);
  const controlAt = (x, y) => {
    let el = document.elementFromPoint(x, y);
    while (el) { if (vis.includes(el)) return el; el = el.parentElement; }
    return null;
  };
  const leaf = vis.filter(el => { const r = el.getBoundingClientRect(); return controlAt(r.left + r.width / 2, r.top + r.height / 2) === el; });
  const hits = [];
  for (let i = 0; i < leaf.length; i++) for (let j = i + 1; j < leaf.length; j++) {
    const A = leaf[i], B = leaf[j];
    const a = A.getBoundingClientRect(), b = B.getBoundingClientRect();
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (w <= 2 || h <= 2) continue;
    hits.push({ a: label(A), b: label(B), w: Math.round(w), h: Math.round(h) });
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
  const game = url.replace(/\/index\.html.*/, '/puddle-pals/');
  const b = await L.launch();
  const ctx = await b.newContext(MOBILE ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript({ path: path.join(__dirname, 'fakepad.js') });
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);
  const pr = async (i, ms) => p.evaluate(async ([i, ms]) => { window.__pad.set(i, 1); await new Promise(r => setTimeout(r, ms)); window.__pad.set(i, 0); await new Promise(r => setTimeout(r, 150)); }, [i, ms || 230]);
  const st = () => p.evaluate(() => PUApp.getState());
  const sleep = ms => p.waitForTimeout(ms);
  const tap = async sel => { if (MOBILE) await p.tap(sel); else await p.click(sel); };
  const shot = name => p.screenshot({ timeout: 90000, path: path.join(OUT, tag + '-' + name + '.png') });
  const waitPhase = async (ph, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 8000)) { const s = await st(); if ((Array.isArray(ph) ? ph : [ph]).includes(s.phase)) return s; await sleep(60); } return st(); };
  // Press the main action (Cast / Reel!) with the device under test.
  const act = async () => {
    if (PAD) { for (let k = 0; k < 3; k++) { const before = await st(); await pr(0, 200); const after = await st(); if (after.phase !== before.phase) return; } }
    else await tap('#actionBtn');
    await sleep(100);
  };
  const holdDown = async () => { if (PAD) await p.evaluate(() => window.__pad.set(0, 1)); else if (MOBILE) { /* touch hold via CDP below */ } };
  let cdp = null;
  const pressHold = async () => {
    const r = await p.evaluate(() => { const b = document.getElementById('actionBtn').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
    if (PAD) await p.evaluate(() => window.__pad.set(0, 1));
    else if (MOBILE) { if (!cdp) cdp = await ctx.newCDPSession(p); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x, y: r.y }] }); }
    else { await p.mouse.move(r.x, r.y); await p.mouse.down(); }
  };
  const releaseHold = async () => {
    if (PAD) await p.evaluate(() => window.__pad.set(0, 0));
    else if (MOBILE) { if (cdp) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else await p.mouse.up();
  };
  // Reel with real hold/release: lift while the fish is above the bar.
  const reelIn = async () => {
    let holding = false; const t0 = Date.now();
    while (Date.now() - t0 < 150000) {
      const s = await st();
      if (s.phase !== 'reel') { if (holding) await releaseHold(); return s; }
      const want = s.reel.fish > s.reel.bar + (holding ? 0.03 : -0.03);
      if (want && !holding) { await pressHold(); holding = true; }
      else if (!want && holding) { await releaseHold(); holding = false; }
      await sleep(30);
    }
    if (holding) await releaseHold();
    return st();
  };

  // ---- Home card + badge
  await p.goto(url);
  await p.waitForSelector('#tessaHome .tccard', { timeout: 20000 });
  await sleep(600);
  const cardText = () => p.evaluate(() => { const c = document.querySelector('#tcGrid .tccard[data-tc="puddle-pals"]'); return c ? c.textContent.replace(/\s+/g, ' ').trim() : null; });
  let card = await cardText();
  if (!card) fail('Puddle Pals card missing on Tessa home');
  if (!/Go fishing!/.test(card)) fail('empty badge', card);
  await p.evaluate(() => localStorage.setItem('puddlePalsV1', JSON.stringify({ v: 1, caught: { koi: 2, boot: 1, rosy: 1 }, total: 4 })));
  await p.reload();
  await p.waitForSelector('#tessaHome .tccard', { timeout: 20000 });
  await sleep(600);
  card = await cardText();
  if (!/3\/16 in the Fish Book/.test(card)) fail('saved badge', card);
  await p.evaluate(() => { document.querySelector('#tcGrid .tccard[data-tc="puddle-pals"]').scrollIntoView({ block: 'center' }); });
  await sleep(300);
  await shot('tessa-home');
  await p.evaluate(() => localStorage.removeItem('puddlePalsV1'));

  // ---- Page basics + menu
  await p.goto(game);
  await p.waitForFunction(() => window.PUApp);
  if (PAD) await p.evaluate(() => window.__pad && window.__pad.connect());
  await sleep(300);
  const info = await p.evaluate(() => ({ title: document.title, fav: !!document.querySelector('link[rel=icon]'), back: document.querySelector('a.rubloxBack').getAttribute('href'), ponds: document.querySelectorAll('#pondRow [data-pond]').length, pals: document.querySelectorAll('#palRow button').length }));
  if (info.title !== 'Puddle Pals Fishing' || !info.fav || info.back !== '../' || info.ponds !== 2 || info.pals !== 4) fail('page basics', info);
  let s = await st();
  if (s.mode !== 'menu') fail('starts at menu', s);
  await shot('menu');
  // pick Frosty Pond + Coco, then go fishing
  if (PAD) {
    const navTxt = () => p.evaluate(() => [...document.querySelectorAll('.modal.open .navfocus')].map(e => e.textContent.trim()).join('|'));
    const padNavTo = async (re) => { for (let k = 0; k < 14; k++) { if (re.test(await navTxt())) return true; await pr(15, 350); } return re.test(await navTxt()); };
    const padPick = async (re, ok) => { if (!(await padNavTo(re))) fail('pad nav to ' + re, await navTxt()); for (let k = 0; k < 4; k++) { await pr(0, 350); if (await ok()) return true; } return ok(); };
    let store;
    if (!(await padPick(/Frosty/, async () => (await p.evaluate(() => PUApp.getStore())).pond === 'frost'))) fail('pad picks Frosty Pond', await p.evaluate(() => PUApp.getStore()));
    if (!(await padPick(/Coco/, async () => (await p.evaluate(() => PUApp.getStore())).pal === 'coco'))) fail('pad picks Coco', await p.evaluate(() => PUApp.getStore()));
    if (!(await padNavTo(/Go fishing/))) fail('pad nav to Go', await navTxt());
    for (let k = 0; k < 4 && (await st()).mode !== 'play'; k++) await pr(0, 350);
    store = await p.evaluate(() => PUApp.getStore());
    // nav order: sunny, frost, pals..., go
  } else {
    await tap('#pondRow [data-pond="frost"]');
    await p.evaluate(() => {});
    const coco = await p.$('#palRow [data-pal="coco"]');
    if (coco) await tap('#palRow [data-pal="coco"]');
    await tap('#goBtn');
  }
  await sleep(400);
  s = await st();
  if (s.mode !== 'play') fail('go fishing starts play', s);
  if (!PAD && (s.pond !== 'frost' || s.pal !== 'coco')) fail('pond/pal choice', s);
  if (PAD && s.pond !== 'frost') fail('pad pond choice', s);
  await shot('idle');

  // ---- Cast with real input, bite, hook, reel, catch
  const others = () => p.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => k !== 'puddlePalsV1').sort().map(k => [k, localStorage.getItem(k)])));
  const othersBefore = await others();
  if (PAD) { for (let k = 0; k < 5 && !(await st()).cursor.on; k++) await pr(15, 400); s = await st(); if (!s.cursor.on) fail('pad moves bobber cursor', s); }
  else {
    const r = await p.evaluate(() => { const b = document.getElementById('stage').getBoundingClientRect(); return { x: b.left + b.width * 0.65, y: b.top + b.height * 0.65 }; });
    if (MOBILE) await p.touchscreen.tap(r.x, r.y); else await p.mouse.click(r.x, r.y);
  }
  if (PAD) await act();
  s = await waitPhase(['cast', 'wait', 'bite'], 3000);
  if (!['cast', 'wait', 'bite'].includes(s.phase)) fail('cast starts', s);
  s = await waitPhase('wait', 3000);
  await p.evaluate(() => PUApp.forceBite('bubble'));
  await sleep(150);
  s = await st();
  if (s.phase !== 'bite') fail('bite', s);
  await shot('bite');
  await act();
  s = await waitPhase('reel', 3000);
  if (s.phase !== 'reel') fail('hook starts reel', s);
  await sleep(300);
  await shot('reel');
  s = await reelIn();
  if (s.phase !== 'caught' || s.caught !== 'bubble') fail('reel in the fish', s);
  await sleep(400);
  await shot('caught');
  let store = await p.evaluate(() => JSON.parse(localStorage.getItem('puddlePalsV1')));
  if (!store || store.caught.bubble !== 1 || store.total !== 1) fail('catch saved', store);

  // ---- Missed bite escapes; a second catch of the same fish does not add a book entry
  await act();
  s = await waitPhase('wait', 3000);
  await p.evaluate(() => PUApp.forceBite('boot'));
  s = await waitPhase('escape', 20000);
  if (s.phase !== 'escape') fail('missed bite escapes', s);
  await act();
  s = await waitPhase('wait', 3000);
  await p.evaluate(() => PUApp.forceBite('bubble'));
  await sleep(100); await act();
  s = await waitPhase('reel', 3000);
  s = await reelIn();
  if (s.phase !== 'caught') fail('second catch', s);
  store = await p.evaluate(() => JSON.parse(localStorage.getItem('puddlePalsV1')));
  s = await st();
  if (store.caught.bubble !== 2 || store.total !== 2 || s.dex !== 1) fail('repeat catch keeps book count', { store, s });

  // ---- Fish book + help
  if (PAD) await pr(3); else await tap('#dexBtn');
  await sleep(300); s = await st();
  if (s.mode !== 'dex') fail('fish book opens', s);
  const dexN = await p.evaluate(() => document.querySelectorAll('#dexGrid .dexItem').length);
  if (dexN !== 16) fail('fish book lists 16', dexN);
  await shot('dex');
  if (PAD) { for (let k = 0; k < 4 && (await st()).mode === 'dex'; k++) await pr(1, 400); } else await tap('#dexClose');
  await sleep(300); s = await st();
  if (s.mode !== 'play') fail('fish book closes back to play', s);
  await tap('#helpBtn');
  await sleep(300); s = await st();
  if (s.mode !== 'help') fail('help opens', s);
  await shot('help');
  await tap('#helpClose');
  await sleep(300); s = await st();
  if (s.mode !== 'play') fail('help closes back to play', s);

  // ---- Overlap + layout at 6 sizes
  const overlapAt = async (name) => {
    for (const sz of SIZES) {
      await p.setViewportSize({ width: sz.w, height: sz.h });
      await sleep(300);
      const hits = await p.evaluate(overlapFn);
      if (hits.length) fail('overlap ' + name + ' ' + sz.tag, hits);
      const bad = await p.evaluate(() => {
        const bad = [];
        document.querySelectorAll('.modal.open .box').forEach(bx => { const r = bx.getBoundingClientRect(); if (r.right > innerWidth + 1 || r.left < -1) bad.push('box sideways'); });
        const hd = document.querySelector('header'); if (hd.scrollWidth > hd.clientWidth + 1) bad.push('header scrolls ' + hd.scrollWidth + '>' + hd.clientWidth);
        const ft = document.getElementById('foot').getBoundingClientRect(); if (ft.bottom > innerHeight + 1) bad.push('footer off screen');
        if (document.documentElement.scrollWidth > innerWidth + 1) bad.push('page scrolls sideways');
        return bad;
      });
      if (bad.length) fail('layout ' + name + ' ' + sz.tag, bad);
      if (MOBILE || PAD) await p.screenshot({ timeout: 90000, path: path.join(OUT, tag + '-' + sz.tag + '-' + name + '.png') });
    }
  };
  await overlapAt('play');
  await p.evaluate(() => PUApp.openDex()); await overlapAt('dex');
  await p.evaluate(() => PUApp.closeModal());
  await p.evaluate(() => PUApp.openHelp()); await overlapAt('help');
  await p.evaluate(() => PUApp.closeModal());
  await p.evaluate(() => PUApp.menu()); await overlapAt('menu');
  // header Home link stays clickable while a modal is open
  await p.setViewportSize(MOBILE ? { width: 390, height: 844 } : { width: 1280, height: 800 });
  await sleep(300);
  const homeOk = await p.evaluate(() => { const a = document.getElementById('homeLink').getBoundingClientRect(); const el = document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2); return !!(el && el.closest('a.rubloxBack')); });
  if (!homeOk) fail('Home link covered by modal');

  // ---- Persistence + other saves untouched
  if ((await others()) !== othersBefore) fail('other saves untouched');
  await p.reload(); await p.waitForFunction(() => window.PUApp);
  store = await p.evaluate(() => PUApp.getStore());
  if (store.caught.bubble !== 2 || store.total !== 2) fail('save persists', store);
  if (PAD) { await p.evaluate(() => window.__pad && window.__pad.connect()); await pr(1).catch(() => {}); }
  else await tap('a.rubloxBack');
  await p.waitForURL(u => !/puddle-pals/.test(u.toString()), { timeout: 15000 });
  if (errs.length) fail('page errors', errs);
  console.log('PASS puddle-pals', tag);
  await b.close(); server.close();
})().catch(e => { console.error('FAIL exception', e && e.stack || e); process.exit(1); });
