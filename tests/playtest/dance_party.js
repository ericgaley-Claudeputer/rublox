#!/usr/bin/env node
// Headless playtest for Critter Dance Party.
//   node tests/playtest/dance_party.js [--mobile | --pad] [--out=/workspace/rublox-shots/surprise4]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/surprise4');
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
  const { server, url } = await L.serve();
  const game = url.replace(/\/index\.html.*/, '/dance-party/');
  const b = await L.launch();
  const ctx = await b.newContext(MOBILE ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript({ path: path.join(__dirname, 'fakepad.js') });
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);
  const pr = async (i, ms) => p.evaluate(async ([i, ms]) => { window.__pad.set(i, 1); await new Promise(r => setTimeout(r, ms)); window.__pad.set(i, 0); await new Promise(r => setTimeout(r, 120)); }, [i, ms || 230]);
  const st = () => p.evaluate(() => DCApp.getState());
  const sleep = ms => p.waitForTimeout(ms);
  const laneKeys = ['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight'];
  const padLane = [[14, 2], [13, 0], [12, 3], [15, 1]];
  // Hit one lane with the input device under test, at the exact manual-clock time of its next note.
  const hitLane = async (lane, how) => {
    const note = await p.evaluate(l => { const s = DCApp.getState(); const n = DCApp.notes().find(n => n.lane === l && n.state === 0 && n.t >= s.t - 0.01); DCApp.stepTo(n.t); return n; }, lane);
    if (PAD) await pr(padLane[lane][how ? 1 : 0], 300);
    else if (MOBILE) {
      if (how) {
        const pt = await p.evaluate(l => { const r = document.getElementById('stage').getBoundingClientRect(); const w = r.width, h = r.height; const portrait = h > w * 1.05; const hw = portrait ? Math.min(w * 0.94, 440) : Math.min(w * 0.5, 460, h * 1.15); return { x: r.left + (w - hw) / 2 + (l + 0.5) * hw / 4, y: r.top + h * 0.7 }; }, lane);
        await p.touchscreen.tap(pt.x, pt.y);
      } else {
        const pt = await p.evaluate(l => { const r = document.querySelector('.padBtn[data-lane="' + l + '"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, lane);
        await p.touchscreen.tap(pt.x, pt.y);
      }
    } else {
      if (how) {
        const pt = await p.evaluate(l => { const r = document.querySelector('.padBtn[data-lane="' + l + '"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, lane);
        await p.mouse.click(pt.x, pt.y);
      } else await p.keyboard.press(laneKeys[lane]);
    }
    return note;
  };

  // ---- Home card + badge
  await p.goto(url);
  await p.waitForSelector('#tessaHome .tccard', { timeout: 20000 });
  await sleep(600);
  const cardText = () => p.evaluate(() => { const c = document.querySelector('#tcGrid .tccard[data-tc="dance-party"]'); return c ? c.textContent.replace(/\s+/g, ' ').trim() : null; });
  let card = await cardText();
  if (!card) fail('Critter Dance Party card missing on Tessa home');
  if (!/Dance!/.test(card)) fail('empty badge', card);
  await p.evaluate(() => localStorage.setItem('critterDanceV1', JSON.stringify({ v: 1, best: { 'sunny:easy': { stars: 3, score: 1, combo: 1 }, 'moon:fancy': { stars: 2, score: 1, combo: 1 } } })));
  await p.reload();
  await p.waitForSelector('#tessaHome .tccard', { timeout: 20000 });
  await sleep(600);
  card = await cardText();
  if (!/5 dance stars/.test(card)) fail('saved badge', card);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-tessa-home.png') });
  await p.evaluate(() => localStorage.removeItem('critterDanceV1'));

  // ---- Page basics
  await p.goto(game);
  await p.waitForFunction(() => window.DCApp);
  if (PAD) await p.evaluate(() => window.__pad && window.__pad.connect());
  await sleep(300);
  const info = await p.evaluate(() => ({ title: document.title, fav: !!document.querySelector('link[rel=icon]'), back: document.querySelector('a.rubloxBack').getAttribute('href'), songs: document.querySelectorAll('#songRow .songBtn').length, leads: document.querySelectorAll('#leadRow button').length }));
  if (info.title !== 'Critter Dance Party' || !info.fav || info.back !== '../' || info.songs !== 3 || info.leads !== 4) fail('page basics', info);
  let s = await st();
  if (s.mode !== 'menu') fail('starts at menu', s);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-menu.png') });

  // ---- Menu choices with the input under test
  if (PAD) {
    await pr(15); await pr(0);                    // right → moon, A
    let store = await p.evaluate(() => DCApp.getStore());
    if (store.song !== 'moon') fail('pad picks song', store);
    await pr(15); await pr(15); await pr(15); await pr(0);  // → diff fancy? (index 1 song + 3 -> diff index 1 = fancy)
    store = await p.evaluate(() => DCApp.getStore());
    if (store.diff !== 'fancy') fail('pad picks fancy', store);
    await pr(14); await pr(14); await pr(14); await pr(0);   // back to song index... then A re-picks moon (harmless)
    await pr(9);                                  // Start begins the song
  } else {
    const tap = async sel => { if (MOBILE) await p.tap(sel); else await p.click(sel); };
    await tap('#songRow [data-song="moon"]');
    await tap('#diffRow [data-diff="fancy"]');
    await tap('#leadRow [data-lead="coco"]');
    const store = await p.evaluate(() => DCApp.getStore());
    if (store.song !== 'moon' || store.diff !== 'fancy' || store.lead !== 'coco') fail('menu picks', store);
    await tap('#diffRow [data-diff="easy"]');
    await tap('#songRow [data-song="sunny"]');
    await tap('#goBtn');
  }
  await sleep(500);
  s = await st();
  if (s.mode !== 'play') fail('song starts', s);
  // real clock + real audio nodes
  const t0 = s.t; await sleep(1300); s = await st();
  if (!(s.t > t0 + 0.8)) fail('real clock advances', { t0, t: s.t });
  if (!s.audio || s.audioNodes < 50) fail('music scheduled', s);
  // count-in is not interactive: no notes are judged yet
  // pause freezes the song
  if (PAD) await pr(9); else await p.click('#pauseBtn');
  await sleep(200); s = await st();
  if (s.mode !== 'pause') fail('pause opens', s);
  const tp = s.t; await sleep(900); s = await st();
  if (Math.abs(s.t - tp) > 0.05) fail('pause freezes the song', { tp, t: s.t });
  if (PAD) await pr(9); else await p.click('#resumeBtn');
  await sleep(300); s = await st();
  if (s.mode !== 'play') fail('resume plays', s);
  // bot plays by real time (uses the same press path) to prove the real clock lines up with notes
  await p.evaluate(() => { window.__bot = setInterval(() => { const now = DCApp.now(); DCApp.notes().forEach(n => { if (n.state === 0 && Math.abs(n.t - now) < 0.04) DCApp.press(n.lane); }); }, 8); });
  await sleep(6500);
  await p.evaluate(() => clearInterval(window.__bot));
  s = await st();
  const judged = s.counts.perfect + s.counts.great + s.counts.ok;
  if (judged < 2) fail('real-time bot catches hearts', s);
  // back to the menu through the UI
  if (PAD) { await pr(9); await sleep(200); await pr(13); await pr(13); await pr(0); } else { await p.click('#pauseBtn'); await sleep(200); await p.click('#quitBtn'); }
  await sleep(300); s = await st();
  if (s.mode !== 'menu') fail('quit to menu', s);

  // ---- Deterministic input check on every lane (manual clock)
  await p.evaluate(() => DCApp.start('sunny', 'fancy', true));
  await sleep(200);
  for (let lane = 0; lane < 4; lane++) {
    for (const how of [0, 1]) {
      const before = (await st()).counts.perfect;
      await hitLane(lane, how);
      const after = (await st()).counts.perfect;
      if (after !== before + 1) fail('lane ' + lane + ' input ' + how + ' hits a heart', { before, after });
    }
  }
  // a stray tap with nothing to hit is harmless
  const lenient = await p.evaluate(() => { const s0 = DCApp.getState(); const r = DCApp.press(0); return { r, c: DCApp.getState().counts.miss - s0.counts.miss }; });
  if (lenient.c !== 0) fail('stray tap is harmless', lenient);

  // ---- Screenshot mid-song
  await p.evaluate(() => { DCApp.start('candy', 'fancy', true); });
  await p.evaluate(() => { const n = DCApp.notes(); DCApp.stepTo(n[14].t - 0.7); for (let i = 0; i < 13; i++) { DCApp.stepTo(n[i].t); DCApp.press(n[i].lane); } DCApp.stepTo(n[13].t - 0.02); DCApp.press(n[13].lane); DCApp.stepTo(n[14].t - 0.7); document.getElementById('toast').style.display = 'none'; });
  await sleep(700);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-play.png') });

  // ---- Overlap at all sizes: play, pause, help, menu, result
  const overlapAt = async (name, setup) => {
    for (const sz of SIZES) {
      await p.setViewportSize({ width: sz.w, height: sz.h });
      await sleep(250);
      if (setup) await setup();
      await sleep(120);
      const hits = await p.evaluate(overlapFn);
      if (hits.length) fail('overlap ' + name + ' ' + sz.tag, hits);
      const clip = await p.evaluate(() => {
        const bad = [];
        document.querySelectorAll('.modal.open .box').forEach(bx => { const r = bx.getBoundingClientRect(); if (r.bottom > innerHeight + 1 || r.top < -1 || r.right > innerWidth + 1) bad.push('box ' + Math.round(r.top) + '..' + Math.round(r.bottom)); });
        const hd = document.querySelector('header'); if (hd.scrollWidth > hd.clientWidth + 1) bad.push('header scrolls ' + hd.scrollWidth + '>' + hd.clientWidth);
        const pads = document.getElementById('pads').getBoundingClientRect();
        if (pads.bottom > innerHeight + 1) bad.push('pads off screen');
        const stage = document.getElementById('stage').getBoundingClientRect();
        if (stage.height < 140) bad.push('stage too short ' + stage.height);
        return bad;
      });
      if (clip.length) fail('layout ' + name + ' ' + sz.tag, clip);
    }
  };
  await overlapAt('play');
  await p.evaluate(() => DCApp.pause());
  await overlapAt('pause');
  await p.evaluate(() => { DCApp.resume(); DCApp.openHelp(); });
  await overlapAt('help');
  await p.evaluate(() => { DCApp.closeHelp(); DCApp.menu(); });
  await overlapAt('menu');
  await p.setViewportSize(MOBILE ? { width: 390, height: 844 } : { width: 1280, height: 800 });

  // ---- Full song (manual autoplay) → result, saved, no farming
  await p.evaluate(() => DCApp.start('sunny', 'easy', true));
  const res = await p.evaluate(() => DCApp.autoplay(0));
  if (!res || res.stars !== 3) fail('perfect run is 3 stars', res);
  await sleep(500);
  s = await st();
  if (s.mode !== 'result') fail('result screen', s);
  const shown = await p.evaluate(() => ({ stars: document.getElementById('resultStars').textContent, title: document.getElementById('resultTitle').textContent, open: document.getElementById('resultPop').classList.contains('open') }));
  if (!shown.open || shown.stars.indexOf('⭐⭐⭐') < 0) fail('result popup', shown);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-result.png') });
  await overlapAt('result');
  let store = await p.evaluate(() => JSON.parse(localStorage.getItem('critterDanceV1')));
  if (!store || store.best['sunny:easy'].stars !== 3 || store.plays !== 1) fail('saved best', store);
  const again = await p.evaluate(() => { DCApp.start('sunny', 'easy', true); DCApp.autoplay(0); return JSON.parse(localStorage.getItem('critterDanceV1')); });
  if (again.plays !== 2 || Object.keys(again.best).length !== 1 || again.best['sunny:easy'].stars !== 3) fail('replay keeps only best', again);
  // result buttons work
  if (PAD) { await pr(15); await pr(0); } else await p.click('#songsBtn');
  await sleep(300); s = await st();
  if (s.mode !== 'menu') fail('result → menu', s);
  // reload keeps choices + mute persists
  await p.evaluate(() => DCApp.mute(true));
  await p.reload(); await p.waitForFunction(() => window.DCApp);
  store = await p.evaluate(() => DCApp.getStore());
  if (!store.muted || store.song !== 'sunny') fail('settings persist', store);
  // home link
  if (PAD) { await p.evaluate(() => window.__pad && window.__pad.connect()); await pr(1).catch(() => {}); }
  else { if (MOBILE) await p.tap('a.rubloxBack'); else await p.click('a.rubloxBack'); }
  await p.waitForURL(u => !/dance-party/.test(u.toString()), { timeout: 15000 });
  if (errs.length) fail('page errors', errs);
  console.log('PASS dance-party', tag);
  await b.close(); server.close();
})().catch(e => { console.error('FAIL exception', e && e.stack || e); process.exit(1); });
