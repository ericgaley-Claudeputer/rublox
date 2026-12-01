#!/usr/bin/env node
// Headless playtest: play a saved Bossa Beat Box loop in the Swirl Paint slideshow.
//   node tests/playtest/swirl_bossa_music.js [--mobile] [--out=/workspace/rublox-shots/swirl-bossa-music]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/swirl-bossa-music');
const MOBILE = !!arg('mobile', false);
fs.mkdirSync(OUT, { recursive: true });
const tag = MOBILE ? 'phone' : 'desk';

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

async function seedDrawings(p) {
  const items = await p.evaluate(() => {
    function pic(color, letter) {
      const c = document.createElement('canvas'); c.width = 240; c.height = 180;
      const g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, 240, 180);
      g.fillStyle = '#fff'; g.font = 'bold 72px sans-serif'; g.fillText(letter, 90, 115);
      const url = c.toDataURL('image/png');
      return { thumb: url, full: url, img: url };
    }
    const now = 1700000000000;
    return [
      Object.assign({ id: 'red', when: now + 3000, template: null, paper: 'plain' }, pic('#e03131', 'A')),
      Object.assign({ id: 'green', when: now + 2000, template: null, paper: 'plain' }, pic('#2f9e44', 'B'))
    ];
  });
  await p.evaluate(async (drawings) => {
    const db = await new Promise((ok, bad) => {
      const r = indexedDB.open('swirlPaintLibrary', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('drawings', { keyPath: 'id' });
      r.onsuccess = () => ok(r.result);
      r.onerror = () => bad(r.error);
    });
    await new Promise((ok, bad) => {
      const tx = db.transaction('drawings', 'readwrite');
      const st = tx.objectStore('drawings');
      st.clear();
      drawings.forEach(d => st.put(d));
      tx.oncomplete = ok; tx.onerror = () => bad(tx.error);
    });
    if (typeof showLibrary === 'function') showLibrary();
  }, items);
  await p.waitForTimeout(200);
}

(async () => {
  const {server, url} = await L.serve();
  const swirl = url.replace(/\/index\.html$/, '/swirl-paint/');
  const b = await L.launch();
  const ctxOpts = MOBILE
    ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }
    : { viewport: { width: 1280, height: 800 } };
  const ctx = await b.newContext(ctxOpts);
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);

  await ctx.addInitScript(save => {
    localStorage.setItem('bossaBeatBoxV1', JSON.stringify(save));
  }, BOSSA_SAVE);

  await p.goto(swirl);
  await p.waitForSelector('#ssBtn');
  await seedDrawings(p);

  await p.click('#ssBtn');
  await p.waitForSelector('#slideshow.open');
  await p.waitForTimeout(300);
  await p.click('#ssMusicBtn');
  await p.waitForSelector('#ssMusicTray.open');
  const tray = await p.evaluate(() => ({
    tracks: [...document.querySelectorAll('#ssMusicTray [data-track]')].map(b => b.dataset.track),
    labels: [...document.querySelectorAll('#ssMusicTray [data-track], #ssMusicTray [data-bossa-link]')].map(b => (b.textContent || '').replace(/\s+/g, ' ').trim()),
    mine: !!document.querySelector('#ssMusicTray [data-track="mybossa"]'),
    link: !!document.querySelector('#ssMakeBossa'),
    home: [...document.querySelectorAll('a')].filter(a => /Tessa.s Home/.test(a.textContent || '')).map(a => a.getAttribute('href'))
  }));
  console.log('tray', tray);
  if (tray.tracks.slice(0, 5).join() !== 'off,bossa,lullaby,arcade,piano') fail('built-in tracks', tray);
  if (!tray.tracks.includes('mybossa') || !tray.mine) fail('missing My Bossa Beat', tray);
  if (tray.link) fail('make-a-beat link should hide when a loop is saved', tray);
  if (!tray.labels.some(s => /Star Jam|My Bossa Beat/.test(s))) fail('bossa label', tray);
  await p.screenshot({ path: path.join(OUT, tag + '-music-tray.png') });

  await p.click('#ssMusicTray [data-track="mybossa"]');
  await p.waitForTimeout(400);
  const playing = await p.evaluate(() => {
    const pr = JSON.parse(localStorage.getItem('swirlPrefs') || '{}');
    return {
      music: pr.ssMusic,
      muted: pr.ssMuted,
      ac: !!(window.AC && AC.state && AC.state !== 'closed'),
      acState: window.AC && AC.state,
      nodes: (typeof musicNodes !== 'undefined') ? musicNodes.length : -1,
      timer: typeof musicTimer !== 'undefined' && !!musicTimer,
      state: typeof ssMusicState === 'undefined' ? null : ssMusicState
    };
  });
  console.log('playing', playing);
  if (playing.music !== 'mybossa' || playing.muted) fail('did not persist My Bossa Beat', playing);
  if (!playing.state || playing.state.kind !== 'mybossa' || playing.state.bpm !== 118 || !playing.state.playing) fail('bossa loop did not start', playing);
  if (!playing.timer) fail('scheduler did not start', playing);
  if (errs.length) fail('page errors while playing', errs);

  // reopen tray so the active My Bossa Beat button is visible in the shot
  await p.click('#ssMusicBtn');
  await p.waitForSelector('#ssMusicTray.open');
  await p.screenshot({ path: path.join(OUT, tag + '-playing.png') });
  await p.keyboard.press('Escape');
  await p.waitForTimeout(120);

  // Persist across reload
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForSelector('#ssBtn');
  await seedDrawings(p);
  const kept = await p.evaluate(() => JSON.parse(localStorage.getItem('swirlPrefs') || '{}').ssMusic);
  if (kept !== 'mybossa') fail('ssMusic did not survive reload', kept);
  await p.click('#ssBtn');
  await p.waitForSelector('#slideshow.open');
  await p.waitForTimeout(400);
  const again = await p.evaluate(() => ({
    music: JSON.parse(localStorage.getItem('swirlPrefs') || '{}').ssMusic,
    state: typeof ssMusicState === 'undefined' ? null : ssMusicState,
    timer: typeof musicTimer !== 'undefined' && !!musicTimer
  }));
  console.log('reload', again);
  if (again.music !== 'mybossa' || !again.state || again.state.kind !== 'mybossa' || !again.timer) fail('did not resume My Bossa Beat after reload', again);

  await p.click('#ssMuteBtn');
  await p.waitForTimeout(200);
  const muted = await p.evaluate(() => ({
    muted: JSON.parse(localStorage.getItem('swirlPrefs') || '{}').ssMuted,
    state: ssMusicState,
    timer: !!musicTimer,
    nodes: musicNodes.length
  }));
  console.log('muted', muted);
  if (!muted.muted || muted.timer || muted.state.playing) fail('mute did not stop the loop', muted);

  await p.click('#ssMuteBtn');
  await p.waitForTimeout(300);
  const unmuted = await p.evaluate(() => ssMusicState);
  if (!unmuted || unmuted.kind !== 'mybossa' || !unmuted.playing) fail('unmute did not restart the loop', unmuted);

  await p.click('#ssClose');
  await p.waitForTimeout(200);
  const closed = await p.evaluate(() => ({
    open: document.getElementById('slideshow').classList.contains('open'),
    timer: !!musicTimer,
    playing: ssMusicState && ssMusicState.playing
  }));
  if (closed.open || closed.timer || closed.playing) fail('close did not stop music', closed);

  // Empty save falls back to Chill Bossa and offers a link to Bossa Beat Box
  await p.evaluate(() => { localStorage.removeItem('bossaBeatBoxV1'); });
  await p.click('#ssBtn');
  await p.waitForSelector('#slideshow.open');
  await p.waitForTimeout(350);
  const fallback = await p.evaluate(() => {
    ssBuildMusicTray();
    const pr = JSON.parse(localStorage.getItem('swirlPrefs') || '{}');
    return {
      music: pr.ssMusic,
      state: ssMusicState,
      link: (document.getElementById('ssMakeBossa') || {}).href || '',
      mine: !!document.querySelector('#ssMusicTray [data-track="mybossa"]')
    };
  });
  // startSlideshowMusic already ran on open, so prefs should already have fallen back
  console.log('fallback', fallback);
  if (fallback.music !== 'bossa') fail('cleared loop did not fall back to Chill Bossa', fallback);
  if (fallback.mine) fail('mybossa button stayed after the save was cleared', fallback);
  await p.click('#ssMusicBtn');
  await p.waitForSelector('#ssMusicTray.open');
  const emptyTray = await p.evaluate(() => ({
    link: (document.getElementById('ssMakeBossa') || {}).getAttribute('href'),
    text: (document.getElementById('ssMakeBossa') || {}).textContent
  }));
  if (emptyTray.link !== '../bossa-beat-box/') fail('missing Bossa Beat Box link', emptyTray);
  await p.screenshot({ path: path.join(OUT, tag + '-empty-link.png') });

  const sizeList = MOBILE
    ? SIZES.filter(s => s.tag !== '1280x800')
    : SIZES.filter(s => s.tag === '1280x800' || s.tag === '844x390' || s.tag === '412x915');
  // Always cover every required size at least once across desk+phone runs,
  // and check all six in the non-mobile run too so one script can certify them.
  const checkSizes = MOBILE ? SIZES.filter(s => s.w <= 844 || s.tag === '768x1024') : SIZES;

  for (const sz of checkSizes) {
    await p.setViewportSize({ width: sz.w, height: sz.h });
    await p.waitForTimeout(200);
    if (!(await p.evaluate(() => document.getElementById('slideshow').classList.contains('open')))) {
      await p.click('#ssBtn');
      await p.waitForSelector('#slideshow.open');
    }
    if (!(await p.evaluate(() => document.getElementById('ssMusicTray').classList.contains('open')))) {
      await p.click('#ssMusicBtn');
      await p.waitForSelector('#ssMusicTray.open');
    }
    await p.evaluate(() => { if (typeof placeSsTrays === 'function') placeSsTrays(); });
    await p.waitForTimeout(150);
    const hits = await p.evaluate(overlapFn);
    if (hits.length) {
      await p.screenshot({ path: path.join(OUT, 'FAIL-' + tag + '-' + sz.tag + '.png') });
      fail('overlap at ' + sz.tag, hits);
    }
    await p.screenshot({ path: path.join(OUT, tag + '-overlap-' + sz.tag + '.png') });
  }

  if (errs.length) fail('page errors', errs);
  console.log('PASS', tag);
  await b.close();
  server.close();
})().catch(err => { console.error(err); process.exit(1); });
