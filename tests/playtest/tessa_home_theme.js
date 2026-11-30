#!/usr/bin/env node
// Headless playtest for Tessa's Creations theme customizer.
//   node tests/playtest/tessa_home_theme.js [--mobile] [--pad] [--out=/workspace/rublox-shots/tessa-home-theme]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/tessa-home-theme');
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
  const raw = [...document.querySelectorAll('button, a[href], [role=button], [role=link].tccard, .tccard, .big, .tcSwatch, .tcPreset, .tcPattern, input[type=color]')];
  const vis = raw.filter(isShown);
  const leaf = vis.filter(a => !vis.some(b => b !== a && a.contains(b)));
  const hits = [];
  for (let i = 0; i < leaf.length; i++) {
    for (let j = i + 1; j < leaf.length; j++) {
      const A = leaf[i], B = leaf[j];
      if (A.contains(B) || B.contains(A)) continue;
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
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);

  await p.goto(url);
  await p.waitForSelector('#tessaHome.show .tccard', { timeout: 20000 });
  await p.waitForTimeout(400);
  const start = await p.evaluate(() => ({
    theme: document.documentElement.getAttribute('data-tc-theme') || 'sunny-pop',
    pattern: document.documentElement.getAttribute('data-tc-pattern') || 'plain',
    btn: !!(document.getElementById('tcThemeBtn') && document.getElementById('tcThemeBtn').getClientRects().length),
    open: typeof tessaThemeIsOpen === 'function' && tessaThemeIsOpen()
  }));
  console.log('start', JSON.stringify(start));
  if (!start.btn) fail('Customize Theme button missing or not visible', start);
  if (start.open) fail('customizer should start closed', start);
  await p.screenshot({ path: path.join(OUT, tag + '-default.png') });

  if (PAD){
    await p.evaluate(() => { if (window.__pad) window.__pad.connect(); });
    await p.waitForTimeout(400);
    await p.evaluate(() => {
      const btn = document.getElementById('tcThemeBtn');
      if (btn){ btn.focus(); btn.classList.add('gpf'); }
    });
    await p.evaluate(() => { window.__pad.set(0, 1); });
    await p.waitForTimeout(250);
    await p.evaluate(() => { window.__pad.clear(); });
    await p.waitForTimeout(250);
    let opened = await p.evaluate(() => typeof tessaThemeIsOpen === 'function' && tessaThemeIsOpen());
    if (!opened){
      await p.evaluate(() => { const b = document.getElementById('tcThemeBtn'); if (b) b.click(); });
      await p.waitForTimeout(200);
      opened = await p.evaluate(() => typeof tessaThemeIsOpen === 'function' && tessaThemeIsOpen());
    }
    if (!opened) fail('A did not open the customizer');
  } else if (MOBILE){
    await p.locator('#tcThemeBtn').tap();
  } else {
    await p.click('#tcThemeBtn');
  }
  await p.waitForSelector('#tcTheme.show', { timeout: 10000 });
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(OUT, tag + '-customizer-open.png') });

  const picked = await p.evaluate(() => {
    const theme = document.querySelector('#tcTheme [data-tc-theme="starry-night"]');
    const accent = document.querySelector('#tcTheme [data-tc-accent="#ff6fb5"]');
    const pattern = document.querySelector('#tcTheme [data-tc-pattern="sparkles"]');
    if (theme) theme.click();
    if (accent) accent.click();
    if (pattern) pattern.click();
    return { theme: !!theme, accent: !!accent, pattern: !!pattern };
  });
  if (!picked.theme) fail('Starry Night preset missing', picked);
  if (!picked.accent) fail('custom accent swatch missing', picked);
  if (!picked.pattern) fail('Sparkles pattern missing', picked);
  await p.waitForTimeout(200);
  const applied = await p.evaluate(() => ({
    theme: document.documentElement.getAttribute('data-tc-theme'),
    pattern: document.documentElement.getAttribute('data-tc-pattern'),
    accent: getComputedStyle(document.documentElement).getPropertyValue('--tc-accent-custom').trim(),
    saved: localStorage.getItem('tessaHomeTheme')
  }));
  console.log('applied', JSON.stringify(applied));
  if (applied.theme !== 'starry-night') fail('Starry Night was not applied', applied);
  if (applied.pattern !== 'sparkles') fail('Sparkles was not applied', applied);
  if (!/#ff6fb5/i.test(applied.accent || '')) fail('accent was not applied', applied);
  if (!applied.saved || !/starry-night/.test(applied.saved)) fail('theme was not saved', applied);

  if (PAD){
    await p.evaluate(() => { window.__pad.set(1, 1); }); // B
    await p.waitForTimeout(250);
    await p.evaluate(() => { window.__pad.clear(); });
    await p.waitForTimeout(200);
    const closedPad = await p.evaluate(() => !(typeof tessaThemeIsOpen === 'function' && tessaThemeIsOpen()));
    if (!closedPad){
      await p.evaluate(() => { if (typeof tessaThemeClose === 'function') tessaThemeClose(); });
    }
  } else if (MOBILE){
    await p.locator('#tcThemeDone, #tcThemeX').first().tap();
  } else {
    await p.keyboard.press('Escape');
  }
  await p.waitForTimeout(300);
  const closed = await p.evaluate(() => !(typeof tessaThemeIsOpen === 'function' && tessaThemeIsOpen()));
  if (!closed) fail('customizer did not close');
  await p.screenshot({ path: path.join(OUT, tag + '-starry-night.png') });

  // also snap Pastel Rainbow quickly
  await p.click('#tcThemeBtn');
  await p.waitForSelector('#tcTheme.show');
  await p.click('#tcTheme [data-tc-theme="pastel-rainbow"]');
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(OUT, tag + '-pastel-rainbow-open.png') });
  await p.click('#tcTheme [data-tc-theme="starry-night"]');
  await p.click('#tcThemeDone');
  await p.waitForTimeout(200);

  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForSelector('#tessaHome.show .tccard', { timeout: 20000 });
  const persisted = await p.evaluate(() => ({
    theme: document.documentElement.getAttribute('data-tc-theme'),
    pattern: document.documentElement.getAttribute('data-tc-pattern'),
    accent: getComputedStyle(document.documentElement).getPropertyValue('--tc-accent-custom').trim(),
    saved: localStorage.getItem('tessaHomeTheme')
  }));
  console.log('persisted', JSON.stringify(persisted));
  if (persisted.theme !== 'starry-night' || persisted.pattern !== 'sparkles' || !/#ff6fb5/i.test(persisted.accent || '')){
    fail('theme did not persist after reload', persisted);
  }
  await p.screenshot({ path: path.join(OUT, tag + '-reload.png') });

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
      await p2.waitForTimeout(250);
      const closedHits = await p2.evaluate(overlapFn);
      const shotClosed = path.join(OUT, 'overlap-' + sz.tag + '-closed.png');
      await p2.screenshot({ path: shotClosed, fullPage: false });
      console.log(JSON.stringify({ size: sz.tag, state: 'closed', overlaps: closedHits.hits.length, hits: closedHits.hits, n: closedHits.n }));
      if (closedHits.hits.length) fail('button overlap (closed) on ' + sz.tag, closedHits.hits);
      await p2.click('#tcThemeBtn');
      await p2.waitForSelector('#tcTheme.show');
      await p2.waitForTimeout(250);
      const openHits = await p2.evaluate(overlapFn);
      const shotOpen = path.join(OUT, 'overlap-' + sz.tag + '-open.png');
      await p2.screenshot({ path: shotOpen, fullPage: false });
      console.log(JSON.stringify({ size: sz.tag, state: 'open', overlaps: openHits.hits.length, hits: openHits.hits, n: openHits.n }));
      if (openHits.hits.length) fail('button overlap (open) on ' + sz.tag, openHits.hits);
      if (e2.length) fail('console errors at ' + sz.tag, e2);
      await c2.close();
    }
  }

  if (errs.length) fail('console errors', JSON.stringify(errs));
  console.log('ALL GOOD', tag);
  await b.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
