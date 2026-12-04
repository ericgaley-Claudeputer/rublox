#!/usr/bin/env node
// Headless playtest: seed a Swirl Paint drawing, hang it in Brightwhistle Museum, check plaque + persist.
//   node tests/playtest/museum_swirl_art.js [--mobile] [--pad] [--out=/workspace/rublox-shots/museum-swirl-art]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/museum-swirl-art');
const MOBILE = !!arg('mobile', false), PAD = !!arg('pad', false);
fs.mkdirSync(OUT, { recursive: true });
const tag = PAD ? 'pad' : MOBILE ? 'phone' : 'desk';
const SEED_ID = 'playtest-tessa-swirl-1';
function fail(msg, extra){ console.error('FAIL', msg, extra || ''); process.exit(1); }

async function seedDrawing(p){
  return p.evaluate(async (seedId) => {
    const c = document.createElement('canvas'); c.width = 360; c.height = 270;
    const g = c.getContext('2d');
    g.fillStyle = '#3a86ff'; g.fillRect(0, 0, 360, 270);
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(180, 110, 64, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(160, 100, 8, 0, Math.PI * 2); g.arc(200, 100, 8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1d2340'; g.font = 'bold 28px sans-serif'; g.fillText('Tessa', 120, 220);
    const thumb = c.toDataURL();
    const full = c.toDataURL('image/jpeg', 0.92);
    await new Promise((ok, bad) => {
      const r = indexedDB.open('swirlPaintLibrary', 1);
      r.onupgradeneeded = () => {
        const db = r.result;
        if (!db.objectStoreNames.contains('drawings')) db.createObjectStore('drawings', { keyPath: 'id' });
      };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => bad(r.error);
    }).then(db => new Promise((ok, bad) => {
      const tx = db.transaction('drawings', 'readwrite');
      tx.objectStore('drawings').put({ id: seedId, when: Date.now(), template: null, paper: 'plain', img: thumb, thumb, full, name: 'My Swirl Art' });
      tx.oncomplete = () => { try { db.close(); } catch (e) {} ok(); };
      tx.onerror = () => bad(tx.error);
    }));
    return {thumb, full};
  }, SEED_ID);
}

async function enterHall(p){
  await p.evaluate(() => {
    if (window.muDebug && window.muDebug.hall) window.muDebug.hall();
  });
  await p.waitForTimeout(400);
}

async function hangAndLook(p, thumb){
  return p.evaluate(({seedId, thumb}) => {
    const M = window.MuseumRules;
    const frame = (M && M.MU_GALLERY && M.MU_GALLERY[1]) || {id:'gal-b'};
    const api = window.DH_SWIRL_ART;
    const ref = (api && api.artRefFromDrawing)
      ? api.artRefFromDrawing({ id: seedId, thumb, name: 'My Swirl Art' })
      : { sid: seedId, name: 'My Swirl Art', thumb };
    const coins0 = (typeof window.coins !== 'undefined') ? window.coins : 0;
    const r = window.muHangArt ? window.muHangArt(frame.id, ref, true) : (window.muDebug && window.muDebug.hang(frame.id, ref, true));
    if (window.muDebug && window.muDebug.lookGallery) window.muDebug.lookGallery(frame.id);
    const rec = window.mu && window.mu.galleryMeshes && window.mu.galleryMeshes[frame.id];
    return {
      ok: !!(r && r.ok),
      sid: r && r.art && r.art.sid,
      frame: frame.id,
      coins0,
      coins: (typeof window.coins !== 'undefined') ? window.coins : 0,
      muCoins: window.mu && window.mu.sv && window.mu.sv.coins,
      found: (window.mu && window.mu.sv && window.mu.sv.found) || [],
      hasPanel: !!(rec && rec.panel),
      plaque: !!(rec && rec.plaque),
      P: window.P ? {x:+window.P.x.toFixed(2), z:+window.P.z.toFixed(2)} : null
    };
  }, {seedId: SEED_ID, thumb});
}

async function clearHud(p){
  await p.evaluate(() => {
    ['#oTip','#oBanner','#toast','#oToast','.toast','#muBox'].forEach(sel => {
      document.querySelectorAll(sel).forEach(el => { el.style.display = 'none'; el.classList && el.classList.remove('show','on'); });
    });
  });
  await p.waitForTimeout(300);
}

(async () => {
  const {server, url} = await L.serve();
  const b = await L.launch();
  const ctxOpts = MOBILE
    ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }
    : PAD
      ? { viewport: { width: 768, height: 1024 }, hasTouch: true }
      : { viewport: { width: 1280, height: 800 } };
  const ctx = await b.newContext(ctxOpts);
  await ctx.addInitScript({ path: path.join(__dirname, 'fakepad.js') });
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);
  const base = url.replace(/index\.html.*/, 'index.html');
  await p.goto(L.hubUrl(base));
  try { await p.waitForSelector('#nameIn, #grid .card, #obby, canvas', { timeout: 20000 }); } catch (e) {}
  const nm0 = await p.$('#nameIn');
  if (nm0 && await nm0.isVisible()){ await p.fill('#nameIn', 'Tessa'); await p.click('#nameOk'); }
  await p.waitForTimeout(400);
  const started = await p.evaluate(() => {
    if (typeof start === 'function'){ start('museum'); return 'start'; }
    if (typeof window.play === 'function'){ try { window.play('museum'); return 'play'; } catch (e){} }
    const btn = document.querySelector('#grid .card[data-game=museum] button');
    if (btn){ btn.click(); return 'card'; }
    return 'none';
  });
  console.log('enter', started);
  await p.waitForFunction(() => !!(window.MuseumRules && (window.muDebug || window.muHangArt || (typeof mu !== 'undefined' && mu))), { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(600);
  const seeded = await seedDrawing(p);
  await enterHall(p);
  const hung = await hangAndLook(p, seeded.thumb);
  console.log('hung', JSON.stringify(hung));
  if (!hung || !hung.ok) fail('did not hang painting', hung);
  if (hung.sid !== SEED_ID) fail('hung unexpected sid', hung);
  if (hung.coins !== hung.coins0) fail('hanging art awarded coins', hung);
  if ((hung.found || []).length) fail('hanging art should not mark exhibits found', hung);
  await p.waitForTimeout(1100);
  await clearHud(p);
  await p.screenshot({ path: path.join(OUT, tag + '-wall.png') });

  const opened = await p.evaluate(() => {
    if (window.muOpenArtPicker) return window.muOpenArtPicker('gal-b');
    if (window.muDebug && window.muDebug.openArt) return window.muDebug.openArt('gal-b');
    return false;
  });
  if (!opened) fail('picker did not open');
  await p.waitForTimeout(500);
  const picker = await p.evaluate(() => {
    const el = document.getElementById('muArtPick');
    const cards = el ? [...el.querySelectorAll('[data-muart],[data-musample]')] : [];
    const link = el && el.querySelector('#muArtOpenSwirl, a[href="swirl-paint/"]');
    const close = el && el.querySelector('#muArtX');
    const r = (n) => n && n.getBoundingClientRect();
    const overlap = (a, b) => {
      if (!a || !b) return false;
      const ar = r(a), br = r(b);
      return Math.min(ar.right, br.right) - Math.max(ar.left, br.left) > 2
        && Math.min(ar.bottom, br.bottom) - Math.max(ar.top, br.top) > 2;
    };
    let hits = 0;
    const all = [close, link, ...cards].filter(Boolean);
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) if (overlap(all[i], all[j])) hits++;
    return { visible: !!(el && getComputedStyle(el).display !== 'none' && el.classList.contains('show')), cards: cards.length, hasLinkOrEnough: !!(link || cards.length >= 3), close: !!close, overlaps: hits };
  });
  console.log('picker', JSON.stringify(picker));
  if (!picker.visible) fail('picker not visible', picker);
  if (picker.cards < 3) fail('picker should show saved art and samples', picker);
  if (picker.overlaps) fail('picker buttons overlap', picker);
  await clearHud(p);
  await p.screenshot({ path: path.join(OUT, tag + '-picker.png') });
  // GB-35 r3: every tab shows samples plus the Open Swirl Paint link (and your art first on Swirl Paint).
  for (const t of ['swirl','pixel','sticker','comic','sample']){
    const r = await p.evaluate((t) => {
      const box = document.getElementById('muArtPick'); const b = box && box.querySelector('[data-hangtab="' + t + '"]');
      if (!b) return {missing:true}; b.click();
      return {samples: box.querySelectorAll('[data-hangkind=sample]').length, swirlLink: !!box.querySelector('a[href="swirl-paint/"]'), mine: box.querySelectorAll('[data-hangkind=swirl]').length};
    }, t);
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(OUT, tag + '-tab-' + t + '.png') });
    console.log('tab', t, JSON.stringify(r));
    if (r.missing || r.samples < 2 || !r.swirlLink || (t === 'swirl' && r.mine < 1)) fail('tab ' + t + ' should show samples and the Swirl link', r);
  }
  await p.evaluate(() => { const b = document.querySelector('#muArtPick [data-hangtab="swirl"]'); if (b) b.click(); });
  await p.waitForTimeout(150);

  if (PAD){
    await p.evaluate(() => { if (window.__pad) window.__pad.connect(); });
    await p.waitForTimeout(200);
    const focused = await p.evaluate(() => {
      const card = document.querySelector('#muArtPick [data-musample="sample-cat"], #muArtPick [data-muart]');
      if (card){ card.focus(); card.classList.add('gpf'); }
      return !!(card && document.activeElement === card);
    });
    if (!focused) fail('could not focus a picker card');
    await p.evaluate(() => { const c = document.querySelector('#muArtPick [data-muart], #muArtPick [data-musample="sample-cat"]'); if (c) c.click(); });
    await p.waitForTimeout(400);
  } else {
    await p.evaluate(() => { if (typeof window.muCloseArtPicker === 'function') window.muCloseArtPicker(); });
  }

  // Reload and confirm the gallery persists
  await p.goto(L.hubUrl(base));
  const nm = await p.$('#nameIn');
  if (nm && await nm.isVisible()){ await p.fill('#nameIn', 'Tessa'); await p.click('#nameOk'); }
  await p.waitForTimeout(400);
  const started2 = await p.evaluate(() => {
    if (typeof start === 'function'){ start('museum'); return 'start'; }
    if (typeof window.play === 'function'){ try { window.play('museum'); return 'play'; } catch (e){} }
    const btn = document.querySelector('#grid .card[data-game=museum] button');
    if (btn){ btn.click(); return 'card'; }
    return 'none';
  });
  console.log('reenter', started2);
  await p.waitForFunction(() => !!(window.MuseumRules && (window.muDebug || (typeof mu !== 'undefined' && mu))), { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(800);
  await enterHall(p);
  const after = await p.evaluate((seedId) => {
    const st = (window.mu && window.mu.sv) || (window.MuseumRules && window.MuseumRules.muLoad(null));
    const gal = (st && st.gallery) || {};
    const sids = Object.keys(gal).map(k => gal[k] && gal[k].sid);
    const frame = window.MuseumRules && window.MuseumRules.MU_GALLERY && window.MuseumRules.MU_GALLERY[1];
    if (frame && window.muDebug && window.muDebug.lookGallery) window.muDebug.lookGallery(frame.id);
    return { n: sids.filter(Boolean).length, sids, mode: window.mode || null };
  }, SEED_ID);
  console.log('reload', JSON.stringify(after));
  if (after.n < 1 || after.sids.indexOf(SEED_ID) < 0) fail('art did not persist across reload', after);
  await p.waitForTimeout(700);
  await clearHud(p);
  await p.screenshot({ path: path.join(OUT, tag + '-reload.png') });

  const pageErr = errs.filter(e => e.kind === 'pageerror');
  if (pageErr.length) fail('page errors', JSON.stringify(pageErr));
  console.log('ALL GOOD', tag);
  await b.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
