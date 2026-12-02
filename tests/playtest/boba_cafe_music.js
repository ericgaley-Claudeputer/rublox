#!/usr/bin/env node
// Headless playtest: play a saved Bossa Beat Box loop on the Boba & Bakery cafe radio.
//   node tests/playtest/boba_cafe_music.js [--mobile] [--pad] [--out=/workspace/rublox-shots/boba-bossa-music]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/boba-bossa-music');
const MOBILE = !!arg('mobile', false), PAD = !!arg('pad', false);
if (MOBILE && PAD) { console.error('Do not pass --mobile and --pad together'); process.exit(1); }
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

const BOSSA_SAVE = {
  v: 1,
  name: 'Star Jam',
  bpm: 118,
  grid: [
    [1, 0, 0, 1, 1, 0, 0, 1],
    [1, 0, 1, 1, 1, 0, 1, 1],
    [1, 0, 1, 0, 1, 0, 0, 1],
    [0, 0, 1, 0, 0, 1, 0, 0],
    [0, 1, 0, 0, 0, 0, 1, 0],
    [0, 0, 0, 1, 0, 0, 0, 1],
    [0, 0, 0, 1, 0, 0, 1, 0],
    [1, 0, 0, 0, 1, 0, 0, 0],
    [0, 0, 1, 0, 0, 0, 0, 1],
    [0, 1, 0, 0, 0, 0, 0, 0]
  ]
};

const SIZES = [
  { tag: '360x640', w: 360, h: 640 },
  { tag: '390x844', w: 390, h: 844 },
  { tag: '412x915', w: 412, h: 915 },
  { tag: '844x390', w: 844, h: 390 },
  { tag: '768x1024', w: 768, h: 1024 },
  { tag: '1280x800', w: 1280, h: 800 }
];

(async () => {
  const {server, url} = await L.serve();
  const cafe = url.replace(/\/index\.html$/, '/boba-bakery/');
  const b = await L.launch();
  const ctxOpts = MOBILE
    ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }
    : { viewport: { width: 1280, height: 800 } };
  const ctx = await b.newContext(ctxOpts);
  await ctx.addInitScript({ path: path.join(__dirname, 'fakepad.js') });
  await ctx.addInitScript(save => {
    localStorage.setItem('bossaBeatBoxV1', JSON.stringify(save));
  }, BOSSA_SAVE);
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);

  await p.goto(cafe);
  await p.waitForSelector('#radioBtn');
  await p.waitForTimeout(250);
  if (PAD) {
    await p.evaluate(() => { if (window.__pad) window.__pad.connect(); });
    await p.waitForTimeout(150);
  }

  const home = await p.evaluate(() => {
    const a = [...document.querySelectorAll('a')].find(el => /Tessa.s Home/.test(el.textContent || ''));
    return { href: a && a.getAttribute('href'), radio: !!document.getElementById('radioBtn'), mute: !!document.getElementById('muteBtn') };
  });
  if (home.href !== '../' || !home.radio || !home.mute) fail('top bar', home);

  await p.click('#radioBtn');
  await p.waitForSelector('#cafeRadioTray.open');
  const tray = await p.evaluate(() => ({
    tracks: [...document.querySelectorAll('#cafeRadioTray [data-track]')].map(b => b.dataset.track),
    labels: [...document.querySelectorAll('#cafeRadioTray [data-track], #cafeRadioTray [data-bossa-link]')].map(b => (b.textContent || '').replace(/\s+/g, ' ').trim()),
    mine: !!document.querySelector('#cafeRadioTray [data-track="mybossa"]'),
    link: !!document.getElementById('cafeMakeBossa')
  }));
  console.log('tray', tray);
  if (tray.tracks.slice(0, 4).join() !== 'off,cozy-cafe,bossa-breeze,starry-lullaby') fail('built-in tracks', tray);
  if (!tray.mine) fail('missing My Bossa Beat', tray);
  if (tray.link) fail('make-a-beat link should hide when a loop is saved', tray);
  if (!tray.labels.some(s => /Star Jam|My Bossa Beat/.test(s))) fail('bossa label', tray);
  await p.screenshot({ path: path.join(OUT, tag + '-radio-tray.png') });

  await p.click('#cafeRadioTray [data-track="mybossa"]');
  await p.waitForTimeout(400);
  const playing = await p.evaluate(() => window.BBApp.getCafeMusic());
  console.log('playing', playing);
  if (playing.id !== 'mybossa' || playing.muted) fail('did not persist My Bossa Beat', playing);
  if (!playing.state || playing.state.kind !== 'mybossa' || playing.state.bpm !== 118 || !playing.state.playing) fail('bossa loop did not start', playing);
  if (!playing.timer) fail('scheduler did not start', playing);
  if (errs.length) fail('page errors while playing', errs);

  const saved = await p.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem('bobaBakeryV1') || '{}');
    return { music: raw.music, v: raw.v };
  });
  if (saved.music !== 'mybossa') fail('music was not stored in bobaBakeryV1', saved);

  await p.evaluate(() => window.BBApp.openRadio());
  await p.waitForSelector('#cafeRadioTray.open');
  await p.screenshot({ path: path.join(OUT, tag + '-playing.png') });
  await p.keyboard.press('Escape');
  await p.waitForTimeout(120);
  const closed = await p.evaluate(() => window.BBApp.getCafeMusic().radioOpen);
  if (closed) fail('Escape did not close the radio tray');

  if (PAD) {
    const before = await p.evaluate(() => window.BBApp.getCafeMusic());
    await p.evaluate(() => { window.__pad.set(3, 1); });
    await p.waitForTimeout(80);
    await p.evaluate(() => { window.__pad.set(3, 0); });
    await p.waitForTimeout(250);
    const afterY = await p.evaluate(() => window.BBApp.getCafeMusic());
    console.log('pad Y mute', before.muted, '->', afterY);
    if (!afterY.muted || afterY.timer || afterY.state.playing) fail('Y did not mute and stop the radio', afterY);
    await p.evaluate(() => { window.__pad.set(3, 1); });
    await p.waitForTimeout(80);
    await p.evaluate(() => { window.__pad.set(3, 0); });
    await p.waitForTimeout(350);
    const afterOn = await p.evaluate(() => window.BBApp.getCafeMusic());
    if (afterOn.muted || !afterOn.state.playing || afterOn.state.kind !== 'mybossa') fail('Y did not unmute the radio', afterOn);
  } else {
    await p.click('#muteBtn');
    await p.waitForTimeout(250);
    const muted = await p.evaluate(() => window.BBApp.getCafeMusic());
    console.log('muted', muted);
    if (!muted.muted || muted.timer || muted.state.playing) fail('mute did not stop the loop', muted);
    await p.click('#muteBtn');
    await p.waitForTimeout(350);
    const unmuted = await p.evaluate(() => window.BBApp.getCafeMusic());
    if (unmuted.muted || !unmuted.state.playing || unmuted.state.kind !== 'mybossa') fail('unmute did not restart the loop', unmuted);
  }

  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForSelector('#radioBtn');
  if (PAD) {
    await p.evaluate(() => { if (window.__pad) window.__pad.connect(); });
  }
  await p.waitForTimeout(350);
  const kept = await p.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem('bobaBakeryV1') || '{}');
    return { raw: raw.music, live: window.BBApp.getCafeMusic() };
  });
  console.log('reload', kept);
  if (kept.raw !== 'mybossa' || kept.live.id !== 'mybossa') fail('ss music did not survive reload', kept);
  // click once to unlock audio after reload, then confirm playback
  await p.click('#radioBtn');
  await p.waitForTimeout(350);
  const again = await p.evaluate(() => window.BBApp.getCafeMusic());
  if (again.id !== 'mybossa' || !again.state.playing || !again.timer) fail('did not resume My Bossa Beat after reload', again);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(100);

  await p.evaluate(() => { localStorage.removeItem('bossaBeatBoxV1'); window.BBApp.openRadio(); });
  await p.waitForSelector('#cafeRadioTray.open');
  await p.waitForTimeout(200);
  const empty = await p.evaluate(() => {
    const mus = window.BBApp.getCafeMusic();
    const a = document.getElementById('cafeMakeBossa');
    return {
      id: mus.id,
      state: mus.state,
      link: a && a.getAttribute('href'),
      text: a && a.textContent,
      mine: !!document.querySelector('#cafeRadioTray [data-track="mybossa"]')
    };
  });
  console.log('fallback', empty);
  if (empty.id !== 'cozy-cafe') fail('cleared loop did not fall back to Cozy Cafe', empty);
  if (empty.mine) fail('mybossa button stayed after the save was cleared', empty);
  if (empty.link !== '../bossa-beat-box/') fail('missing Bossa Beat Box link', empty);
  await p.screenshot({ path: path.join(OUT, tag + '-empty-link.png') });

  // Overlaps: tray closed and open, at every required size
  const checkSizes = SIZES;
  for (const sz of checkSizes) {
    await p.setViewportSize({ width: sz.w, height: sz.h });
    await p.waitForTimeout(200);
    await p.evaluate(() => window.BBApp.closeRadio());
    await p.waitForTimeout(80);
    let hits = await p.evaluate(overlapFn);
    if (hits.length) {
      await p.screenshot({ path: path.join(OUT, 'FAIL-' + tag + '-closed-' + sz.tag + '.png') });
      fail('overlap with tray closed at ' + sz.tag, hits);
    }
    await p.evaluate(() => { window.BBApp.openRadio(); if (typeof placeRadioTray === 'function') placeRadioTray(); });
    await p.waitForSelector('#cafeRadioTray.open');
    await p.waitForTimeout(120);
    hits = await p.evaluate(overlapFn);
    if (hits.length) {
      await p.screenshot({ path: path.join(OUT, 'FAIL-' + tag + '-open-' + sz.tag + '.png') });
      fail('overlap with tray open at ' + sz.tag, hits);
    }
    await p.screenshot({ path: path.join(OUT, tag + '-overlap-' + sz.tag + '.png') });
  }

  if (errs.length) fail('page errors', errs);
  console.log('PASS', tag);
  await b.close();
  server.close();
})().catch(err => { console.error(err); process.exit(1); });
