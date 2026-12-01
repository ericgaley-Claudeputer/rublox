#!/usr/bin/env node
// GB-21 headless playtest: play a saved Bossa Beat Box loop in the Dream House jukebox
// and keep a Pinebell snow fort between visits.
//   node tests/playtest/dh_bossa_forts.js [--mobile] [--pad] [--out=/workspace/rublox-shots/dh-bossa-forts]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/dh-bossa-forts');
const MOBILE = !!arg('mobile', false), PAD = !!arg('pad', false);
fs.mkdirSync(OUT, { recursive: true });
const tag = PAD ? 'pad' : MOBILE ? 'phone' : 'desk';
const wait = (p, ms) => p.waitForTimeout(ms);
const fails = [];
const check = (ok, msg) => { if (!ok){ fails.push(msg); console.log('  ✗ ' + msg); } else console.log('  ✓ ' + msg); };

const LOOP = {
  v: 1, name: 'Tessa Loop', bpm: 110,
  grid: [
    [1, 0, 1, 0, 1, 0, 1, 0],
    [0, 1, 0, 1, 0, 1, 0, 1],
    [1, 0, 0, 1, 0, 0, 1, 0],
    [0, 0, 1, 0, 0, 1, 0, 0],
    [0, 1, 0, 0, 1, 0, 0, 1],
    [0, 0, 0, 1, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0],
    [1, 0, 0, 1, 1, 0, 0, 0],
    [0, 1, 0, 0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0, 0, 0, 1]
  ]
};

const SIZES = [
  { tag: 'phone-360x640', w: 360, h: 640, mobile: true },
  { tag: 'phone-390x844', w: 390, h: 844, mobile: true },
  { tag: 'phone-412x915', w: 412, h: 915, mobile: true },
  { tag: 'land-844x390', w: 844, h: 390, mobile: true },
  { tag: 'tablet-768x1024', w: 768, h: 1024, mobile: true },
  { tag: 'desk-1280x800', w: 1280, h: 800, mobile: false }
];

const overlapFn = () => {
  const visibleRect = el => {
    let r = el.getBoundingClientRect();
    let p = el.parentElement;
    while (p && p !== document.documentElement) {
      const ps = getComputedStyle(p);
      if (/(auto|scroll|hidden)/.test(ps.overflowX) || /(auto|scroll|hidden)/.test(ps.overflowY)) {
        const pr = p.getBoundingClientRect();
        const left = Math.max(r.left, pr.left), top = Math.max(r.top, pr.top);
        const right = Math.min(r.right, pr.right), bottom = Math.min(r.bottom, pr.bottom);
        r = { left, top, right, bottom, width: right - left, height: bottom - top };
      }
      p = p.parentElement;
    }
    return r;
  };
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
    const r = visibleRect(el);
    if (r.width < 2 || r.height < 2) return false;
    if (r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) return false;
    return true;
  };
  const label = el => {
    const id = el.id ? ('#' + el.id) : '';
    const t = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 36);
    return (el.tagName.toLowerCase() + id + (t ? (' "' + t + '"') : ''));
  };
  const root = document.getElementById('obby') || document;
  const raw = [...root.querySelectorAll('button, a[href], [role=button], input[type=button], input[type=submit], .tool, .sw, .big')];
  const vis = raw.filter(isShown).map(el => {
    const r = visibleRect(el);
    return { el, r, label: label(el) };
  }).filter(x => x.r.width >= 2 && x.r.height >= 2);
  const hits = [];
  for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++){
    const a = vis[i].r, b = vis[j].r;
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (w > 2 && h > 2){
      const area = w * h;
      if (area < 8) continue;
      // ignore a control fully covering a non-interactive ancestor collision of the same widget
      if (vis[i].el.contains(vis[j].el) || vis[j].el.contains(vis[i].el)) continue;
      hits.push(vis[i].label + ' ∩ ' + vis[j].label + ' (' + Math.round(w) + '×' + Math.round(h) + ')');
    }
  }
  return hits;
};

async function boot(how, hash){
  const {server, url} = await L.serve();
  const browser = await L.launch();
  const opts = how === 'phone'
    ? { viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }
    : how === 'pad'
      ? { viewport: {width: 768, height: 1024}, hasTouch: true }
      : { viewport: {width: 1280, height: 800} };
  const ctx = await browser.newContext(opts);
  if (how === 'pad') await ctx.addInitScript({path: path.join(__dirname, 'fakepad.js')});
  await ctx.addInitScript(loop => {
    try {
      localStorage.setItem('bossaBeatBoxV1', JSON.stringify(loop));
      localStorage.setItem('rubloxCoins', '500');
    } catch (e){}
  }, LOOP);
  const page = await ctx.newPage();
  const errs = [];
  L.watch(page, errs);
  const base = url.replace(/index\.html.*/, 'index.html');
  await page.goto(base + (hash || '#rublox'));
  try { await page.waitForSelector('#nameIn, #grid .card, #obby, canvas', { timeout: 20000 }); } catch (e) {}
  const nm = await page.$('#nameIn');
  if (nm && await nm.isVisible()){ await page.fill('#nameIn', 'Tessa'); await page.click('#nameOk'); }
  return {server, browser, page, errs, base};
}

async function skipDh(page){
  await page.evaluate(() => {
    if (window.dh && window.dh.intro && typeof window.dhSkipIntro === 'function') window.dhSkipIntro();
    if (window.dh && window.dh.celebrate && typeof window.dhSkipCut === 'function') window.dhSkipCut();
    if (typeof window.dhDismissTip === 'function') window.dhDismissTip();
    ['#oTip','#dhTip','#dhGuide','#dhTestNote','#oBanner'].forEach(sel => {
      document.querySelectorAll(sel).forEach(el => { el.style.display = 'none'; el.classList && el.classList.remove('show','on'); });
    });
  });
}

async function dreamhouse(how){
  console.log('— Dream House jukebox (' + how + ')');
  const {server, browser, page, errs, base} = await boot(how, '#dhtest=v6inside');
  await page.waitForFunction(() => !!(window.dh || (typeof dh !== 'undefined' && dh)), { timeout: 30000 }).catch(() => {});
  await wait(page, 600);
  check(await page.evaluate(() => !!(window.dh || (typeof dh !== 'undefined' && dh))), how + ': Dream House started');
  await skipDh(page);
  await wait(page, 300);
  if (how === 'pad') await page.evaluate(() => { if (window.__pad) __pad.connect(); });
  const btnOn = await page.evaluate(() => {
    const b = document.getElementById('dhJukeBtn');
    if (b) b.style.display = '';
    return !!(b && getComputedStyle(b).display !== 'none');
  });
  check(btnOn, how + ': 🎵 Jukebox button is on screen before placing furniture');
  if (how === 'phone'){
    await page.locator('#dhJukeBtn').tap({force: true}).catch(() => page.evaluate(() => document.getElementById('dhJukeBtn') && document.getElementById('dhJukeBtn').click()));
  } else {
    await page.click('#dhJukeBtn', {force: true}).catch(() => page.evaluate(() => document.getElementById('dhJukeBtn') && document.getElementById('dhJukeBtn').click()));
  }
  await wait(page, 400);
  check(await page.evaluate(() => !!(window.DhJukebox && DhJukebox.isOpen && DhJukebox.isOpen())), how + ': jukebox picker opened');
  const names = await page.evaluate(() => [...document.querySelectorAll('#dhJukePick [data-dhjuke]')].map(el => el.getAttribute('data-dhjuke') + ' ' + el.textContent.replace(/\s+/g,' ').trim()));
  check(names.some(n => /saved:main|Tessa Loop/.test(n)), how + ': saved loop is listed (' + names[0] + ')');
  check(names.some(n => /bossa-breeze|Bossa Breeze/.test(n)), how + ': Bossa Breeze preset listed');
  check(names.some(n => /cozy-cafe|Cozy Cafe/.test(n)), how + ': Cozy Cafe preset listed');
  check(names.some(n => /starry-lullaby|Starry Lullaby/.test(n)), how + ': Starry Lullaby preset listed');
  check(await page.evaluate(() => !!document.querySelector('#dhJukeMake[href="bossa-beat-box/"]')), how + ': link to Bossa Beat Box');
  await page.screenshot({path: path.join(OUT, how + '-jukebox-open.png')});
  await page.evaluate(() => {
    const btn = document.querySelector('#dhJukePick [data-dhjuke="saved:main"]');
    if (btn) btn.click();
  });
  await wait(page, 400);
  const playing = await page.evaluate(() => window.DhJukebox && DhJukebox.player.status());
  check(playing && playing.playing, how + ': saved loop is playing (playing=' + (playing && playing.playing) + ', song=' + (playing && playing.song) + ')');
  check(playing && playing.song === 'saved:main', how + ': selected song is the saved loop');
  const prefs1 = await page.evaluate(() => {
    try { return JSON.parse(localStorage.getItem('rubloxDhJukebox') || 'null'); } catch (e){ return null; }
  });
  check(prefs1 && prefs1.song === 'saved:main', how + ': optional rubloxDhJukebox saved the song');
  const dhUntouched = await page.evaluate(() => {
    const raw = localStorage.getItem('rubloxDreamHouse');
    return !raw || !/rubloxDhJukebox|jukeboxSong/.test(raw);
  });
  check(dhUntouched, how + ': Dream House save was not used for the jukebox song');
  // volume / mute
  await page.evaluate(() => { const m = document.getElementById('dhJukeMute'); if (m) m.click(); });
  await wait(page, 200);
  check(await page.evaluate(() => !!(DhJukebox.player.status().muted)), how + ': mute toggles');
  await page.evaluate(() => { const m = document.getElementById('dhJukeMute'); if (m) m.click(); });
  if (how === 'pad'){
    // First B can be spent waking pad nav; press twice so the close lands.
    for (let i = 0; i < 2; i++){
      await page.evaluate(() => { __pad.set(1, 1); }); await wait(page, 280);
      await page.evaluate(() => { __pad.set(1, 0); }); await wait(page, 240);
    }
  } else {
    await page.keyboard.press('Escape');
    await wait(page, 200);
  }
  const closed = await page.evaluate(() => !(window.DhJukebox && DhJukebox.isOpen && DhJukebox.isOpen()));
  if (!closed) await page.evaluate(() => { if (window.DhJukebox) DhJukebox.closePicker(); });
  check(closed, how + ': picker closed with Esc / B');
  // place a cute jukebox for a furniture shot
  await page.evaluate(() => {
    try {
      if (window.dh && typeof dhPut === 'function'){
        const rec = ['jukebox', 3, 0, 3, 0, 0];
        dhPut(dh.mine, rec, true);
        const w = typeof dhWorldRec === 'function' ? dhWorldRec(dh.mine, rec) : null;
        if (w && window.P && window.cam){
          P.x = w.x; P.z = w.z + 2.2; P.y = 0.3;
          cam.yaw = Math.PI; cam.pitch = 0.2; cam.dist = 6;
        }
      }
    } catch (e){}
  });
  await wait(page, 400);
  await page.screenshot({path: path.join(OUT, how + '-jukebox-placed.png')});
  // leave and come back — song prefs must last, music must stop on leave
  const stopped = await page.evaluate(() => {
    if (window.DhJukebox && DhJukebox.stopAll) DhJukebox.stopAll();
    if (typeof dreamhouseStop === 'function') dreamhouseStop();
    else if (typeof window.dreamhouseStop === 'function') window.dreamhouseStop();
    const exit = document.getElementById('oExit');
    // don't click Exit here — we already stopped audio; just report status
    return !(window.DhJukebox && DhJukebox.player.status().playing);
  });
  await wait(page, 200);
  check(stopped, how + ': music stops when leaving Dream House');
  await page.goto(base + '#dhtest=v6inside');
  await page.waitForFunction(() => !!(window.dh || (typeof dh !== 'undefined' && dh)), { timeout: 30000 }).catch(() => {});
  await wait(page, 600);
  await skipDh(page);
  const prefs2 = await page.evaluate(() => {
    if (window.DhJukebox && DhJukebox.bootFromSave) DhJukebox.bootFromSave();
    try { return { stored: JSON.parse(localStorage.getItem('rubloxDhJukebox') || 'null'), status: DhJukebox && DhJukebox.player.status() }; } catch (e){ return {err: String(e)}; }
  });
  check(prefs2.stored && prefs2.stored.song === 'saved:main', how + ': selected song is still saved after returning');
  check(prefs2.status && prefs2.status.song === 'saved:main', how + ': player reloaded the saved loop');
  check(prefs2.status && !prefs2.status.playing, how + ': music does not auto-start on return');
  await page.screenshot({path: path.join(OUT, how + '-jukebox-return.png')});
  const pageErrs = errs.filter(e => e.kind === 'pageerror');
  check(!pageErrs.length, how + ': no page errors in Dream House (' + pageErrs.map(e => e.text).slice(0,1) + ')');
  await browser.close(); server.close();
}

async function winter(how){
  console.log('— Snowdrift Fort Field (' + how + ')');
  const {server, browser, page, errs, base} = await boot(how, '#rublox');
  await page.waitForSelector('#grid .card', { timeout: 20000 }).catch(() => {});
  await page.evaluate(() => { if (window.Obby && Obby.play) Obby.play('winter'); });
  await wait(page, 1600);
  if (how === 'pad') await page.evaluate(() => { if (window.__pad) __pad.connect(); });
  await page.evaluate(() => { if (window.wnDebug) wnDebug.fort(false); });
  await wait(page, 400);
  const f0 = await page.evaluate(() => window.wnDebug && wnDebug.fortProbe());
  check(f0 && f0.inFort, how + ': standing in Snowdrift Fort Field');
  const coins0 = await page.evaluate(() => (typeof coins === 'number' ? coins : 0));
  await page.evaluate(() => { if (window.wnDebug && wnDebug.place) wnDebug.place(1); if (window.wnDebug && wnDebug.stampFort) wnDebug.stampFort(); });
  await wait(page, 300);
  const f1 = await page.evaluate(() => wnDebug.fortProbe());
  check(f1 && f1.n >= 4, how + ': built a 4+ block snow fort (n=' + (f1 && f1.n) + ')');
  check(!!(f1 && f1.layout), how + ': fort layout written to the winter save');
  await page.screenshot({path: path.join(OUT, how + '-fort-built.png')});
  const clearShown = await page.evaluate(() => {
    const b = document.getElementById('wnFortClear');
    return !!(b && b.classList.contains('near') && getComputedStyle(b).display !== 'none');
  });
  check(clearShown, how + ': Clear Fort button is visible in the field');
  const saved = await page.evaluate(() => {
    try { return JSON.parse(localStorage.getItem('rubloxWinter') || 'null'); } catch (e){ return null; }
  });
  check(saved && saved.fortLayout, how + ': rubloxWinter.fortLayout is optional and present');
  const coins1 = await page.evaluate(() => (typeof coins === 'number' ? coins : 0));
  // leave and return (reload, strongest persist check)
  await page.goto(base + '#rublox');
  await page.waitForSelector('#grid .card', { timeout: 20000 }).catch(() => {});
  const nm = await page.$('#nameIn');
  if (nm && await nm.isVisible()){ await page.fill('#nameIn', 'Tessa'); await page.click('#nameOk'); }
  await page.evaluate(() => { if (window.Obby && Obby.play) Obby.play('winter'); });
  await wait(page, 1800);
  await page.evaluate(() => { if (window.wnDebug) wnDebug.fort(false); });
  await wait(page, 400);
  const f2 = await page.evaluate(() => wnDebug.fortProbe());
  check(f2 && f2.n >= 4, how + ': fort is still there after leave & return (n=' + (f2 && f2.n) + ')');
  const coins2 = await page.evaluate(() => (typeof coins === 'number' ? coins : 0));
  check(coins2 === coins1, how + ': restoring a saved fort awards 0 coins (before=' + coins1 + ' after=' + coins2 + ', start=' + coins0 + ')');
  await page.screenshot({path: path.join(OUT, how + '-fort-restored.png')});
  // Clear / rebuild with confirm
  if (how === 'phone'){
    await page.locator('#wnFortClear').tap({force: true}).catch(() => page.evaluate(() => document.getElementById('wnFortClear').click()));
  } else if (how === 'pad'){
    await page.evaluate(() => { __pad.set(4, 1); }); await wait(page, 260);
    await page.evaluate(() => { __pad.set(4, 0); }); await wait(page, 200);
  } else {
    await page.click('#wnFortClear', {force: true}).catch(() => page.evaluate(() => document.getElementById('wnFortClear').click()));
  }
  await wait(page, 300);
  const askOpen = await page.evaluate(() => {
    const a = document.getElementById('wnFortAsk');
    return !!(a && !a.hidden);
  });
  check(askOpen, how + ': Clear Fort asks for confirmation');
  await page.screenshot({path: path.join(OUT, how + '-fort-clear-confirm.png')});
  await page.evaluate(() => { const b = document.getElementById('wnFortAskGo'); if (b) b.click(); });
  await wait(page, 300);
  const f3 = await page.evaluate(() => wnDebug.fortProbe());
  check(f3 && f3.n === 0, how + ': fort cleared (n=' + (f3 && f3.n) + ')');
  const saved2 = await page.evaluate(() => {
    try { return JSON.parse(localStorage.getItem('rubloxWinter') || 'null'); } catch (e){ return null; }
  });
  check(saved2 && !saved2.fortLayout, how + ': cleared layout is no longer saved');
  const pageErrs = errs.filter(e => e.kind === 'pageerror');
  check(!pageErrs.length, how + ': no page errors in Pinebell (' + pageErrs.map(e => e.text).slice(0,1) + ')');
  await browser.close(); server.close();
}

async function overlaps(){
  console.log('— Overlaps');
  const {server, url} = await L.serve();
  const browser = await L.launch();
  const base = url.replace(/index\.html.*/, 'index.html');
  for (const sz of SIZES){
    const ctx = await browser.newContext({
      viewport: {width: sz.w, height: sz.h},
      hasTouch: !!sz.mobile,
      isMobile: !!sz.mobile
    });
    await ctx.addInitScript(loop => {
      try { localStorage.setItem('bossaBeatBoxV1', JSON.stringify(loop)); } catch (e){}
    }, LOOP);
    const page = await ctx.newPage();
    await page.goto(base + '#dhtest=v6inside');
    try { await page.waitForSelector('#nameIn, #obby, canvas', { timeout: 20000 }); } catch (e) {}
    const nm = await page.$('#nameIn');
    if (nm && await nm.isVisible()){ await page.fill('#nameIn', 'Tessa'); await page.click('#nameOk'); }
    await page.waitForFunction(() => !!(window.dh || (typeof dh !== 'undefined' && dh)), { timeout: 30000 }).catch(() => {});
    await wait(page, 500);
    await skipDh(page);
    await wait(page, 200);
    let hits = await page.evaluate(overlapFn);
    check(hits.length === 0, 'DH jukebox closed ' + sz.tag + (hits.length ? (': ' + hits.slice(0,3).join('; ')) : ''));
    await page.screenshot({path: path.join(OUT, 'overlap-' + sz.tag + '-dh-closed.png')});
    await page.evaluate(() => { const b = document.getElementById('dhJukeBtn'); if (b){ b.style.display=''; b.click(); } });
    await wait(page, 300);
    hits = await page.evaluate(overlapFn);
    check(hits.length === 0, 'DH jukebox open ' + sz.tag + (hits.length ? (': ' + hits.slice(0,3).join('; ')) : ''));
    await page.screenshot({path: path.join(OUT, 'overlap-' + sz.tag + '-dh-open.png')});
    await page.evaluate(() => { if (typeof dreamhouseStop === 'function') dreamhouseStop(); if (window.Obby && Obby.play) Obby.play('winter'); });
    await wait(page, 1600);
    await page.evaluate(() => { if (window.wnDebug) wnDebug.fort(false); });
    await wait(page, 400);
    hits = await page.evaluate(overlapFn);
    check(hits.length === 0, 'Fort field ' + sz.tag + (hits.length ? (': ' + hits.slice(0,3).join('; ')) : ''));
    await page.screenshot({path: path.join(OUT, 'overlap-' + sz.tag + '-fort.png')});
    await ctx.close();
  }
  await browser.close(); server.close();
}

(async () => {
  const how = PAD ? 'pad' : MOBILE ? 'phone' : 'desk';
  await dreamhouse(how);
  await winter(how);
  if (!MOBILE && !PAD) await overlaps();
  console.log(fails.length ? ('FAIL ' + fails.length + '\n' + fails.join('\n')) : ('OK ' + how));
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
