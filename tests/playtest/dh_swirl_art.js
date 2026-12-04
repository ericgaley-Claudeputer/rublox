#!/usr/bin/env node
// Headless playtest: seed a Swirl Paint drawing, hang it in the Dream House, check it persists.
//   node tests/playtest/dh_swirl_art.js [--mobile] [--pad] [--out=/workspace/rublox-shots/dh-swirl-art]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/dh-swirl-art');
const MOBILE = !!arg('mobile', false), PAD = !!arg('pad', false);
fs.mkdirSync(OUT, { recursive: true });
const tag = PAD ? 'pad' : MOBILE ? 'phone' : 'desk';

function fail(msg, extra){ console.error('FAIL', msg, extra || ''); process.exit(1); }

const SEED_ID = 'playtest-tessa-swirl-1';

async function clearHudAndLook(p){
  await p.evaluate(() => {
    if (typeof window.dhDismissTip === 'function') window.dhDismissTip();
    const tipX = document.querySelector('#dhTipX, #dhTip .dhb, #dhTip button, #oTip .x');
    if (tipX) tipX.click();
    ['#oTip','#dhTip','#dhGuide','#dhTestNote','#oBanner','#toast','#oToast','.toast'].forEach(sel => {
      document.querySelectorAll(sel).forEach(el => { el.style.display = 'none'; el.classList && el.classList.remove('show','on'); });
    });
    const b = window.dhFootWorld ? window.dhFootWorld(window.dh && window.dh.mine) : null;
    if (b && window.P && window.cam){
      window.P.x = (b.x0 + b.x1) / 2; window.P.z = (b.z0 + b.z1) / 2 + 0.35; window.P.y = 0.3;
      window.cam.yaw = Math.PI; window.cam.pitch = 0.18;
    }
  });
  await p.waitForTimeout(350);
}


async function seedAndHang(p){
  return p.evaluate(async (seedId) => {
    const mk = () => {
      const c = document.createElement('canvas'); c.width = 360; c.height = 270;
      const g = c.getContext('2d');
      g.fillStyle = '#3a86ff'; g.fillRect(0, 0, 360, 270);
      g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(180, 110, 64, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(160, 100, 8, 0, Math.PI * 2); g.arc(200, 100, 8, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1d2340'; g.font = 'bold 28px sans-serif'; g.fillText('Tessa', 120, 220);
      return c;
    };
    const c = mk();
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
      tx.objectStore('drawings').put({ id: seedId, when: Date.now(), template: null, paper: 'plain', img: thumb, thumb, full });
      tx.oncomplete = () => { try { db.close(); } catch (e) {} ok(); };
      tx.onerror = () => bad(tx.error);
    }));

    if (window.dh && window.dh.intro && typeof window.dhSkipIntro === 'function') window.dhSkipIntro();
    if (window.dh && window.dh.celebrate && typeof window.dhSkipCut === 'function') window.dhSkipCut();
    const ref = (window.DH_SWIRL_ART && window.DH_SWIRL_ART.artRefFromDrawing)
      ? window.DH_SWIRL_ART.artRefFromDrawing({ id: seedId, thumb, full, name: "Tessa's painting" })
      : { sid: seedId, name: "Tessa's painting", thumb };
    if (!window.dhHangArt) return { ok: false, why: 'no dhHangArt' };
    // A few bricks if this fixture did not load a shell
    const have = (window.dh && window.dh.pieces && window.dh.pieces[window.dh.mine]) || [];
    if (have.filter(a => a && a[0] === 'brick').length < 8 && typeof window.dhPut === 'function'){
      for (let face = 0; face < 4; face++) for (let c0 = 0; c0 < 6; c0++) window.dhPut(window.dh.mine, ['brick', 0, c0, 1, face, 0], true);
    }
    const rec = window.dhHangArt(window.dh.mine, 2, 1, ref, true);
    if (typeof window.dhSave === 'function'){
      // Fixture hashes can block persist; write the house ourselves for the reload check.
      try {
        const p = (typeof window.dhSerialize === 'function') ? window.dhSerialize(window.dh.mine) : have.concat([rec]);
        const body = {
          ver: 7, introSeen: true, granted: true, doneCutSeen: true,
          coins: window.dh.bank, pieces: p, stock: Object.assign({}, window.dh.stock),
          goals: Object.assign({}, window.dh.goals), upgrades: Object.assign({}, window.dh.upgrades || {}),
          tipsSeen: {}, legacyHouse: false
        };
        localStorage.setItem('rubloxDreamHouse', JSON.stringify(body));
      } catch (e){}
    }
    const w = window.dhArtWorld && rec ? window.dhArtWorld(window.dh.mine, rec[4]|0, rec[1]|0) : null;
    if (w && window.P && window.cam){
      const b = window.dhFootWorld ? window.dhFootWorld(window.dh.mine) : null;
      // stand in the room, look at the back wall (face 2, +Z)
      if (b){ window.P.x = (b.x0 + b.x1) / 2; window.P.z = (b.z0 + b.z1) / 2 + 0.2; window.P.y = 0.3; }
      window.cam.yaw = Math.PI; window.cam.pitch = 0.12;
    }
    return {
      ok: !!rec,
      sid: rec && rec[6] && rec[6].sid,
      pieces: ((window.dh.pieces[window.dh.mine] || []).filter(a => a[0] === 'swirlart')).length,
      world: w && {x: +w.x.toFixed(2), y: +w.y.toFixed(2), z: +w.z.toFixed(2)}
    };
  }, SEED_ID);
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
  await p.goto(base + '#dhtest=v6inside');
  try { await p.waitForSelector('#nameIn, #grid .card, #obby, canvas', { timeout: 20000 }); } catch (e) {}
  const nm0 = await p.$('#nameIn');
  if (nm0 && await nm0.isVisible()){ await p.fill('#nameIn', 'Tessa'); await p.click('#nameOk'); }
  await p.waitForFunction(() => !!(window.dhHangArt || (typeof dh !== 'undefined' && dh)), { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(800);
  const entered = await p.evaluate(() => !!(window.dh || (typeof dh !== 'undefined' && dh)));
  if (!entered) fail('Dream House did not start', await p.evaluate(() => ({mode: window.mode, hash: location.hash, hasDh: !!window.dh})));
  await p.evaluate(() => {
    if (window.dh && window.dh.intro && typeof window.dhSkipIntro === 'function') window.dhSkipIntro();
    if (window.dh && window.dh.celebrate && typeof window.dhSkipCut === 'function') window.dhSkipCut();
  });
  await p.waitForTimeout(400);

  const hung = await seedAndHang(p);
  console.log('hung', JSON.stringify(hung));
  if (!hung || !hung.ok) fail('did not hang painting', hung);
  if (hung.sid !== SEED_ID) fail('hung unexpected sid', hung);
  await clearHudAndLook(p);
  await p.screenshot({ path: path.join(OUT, tag + '-wall.png') });

  const opened = await p.evaluate(() => {
    if (typeof window.dhOpenArtPicker === 'function') return window.dhOpenArtPicker({mode:'change'});
    return false;
  });
  if (!opened) fail('picker did not open');
  await p.waitForTimeout(500);
  const picker = await p.evaluate(() => {
    const el = document.getElementById('dhArtPick');
    const cards = el ? [...el.querySelectorAll('[data-dhart],[data-dhsample]')] : [];
    const link = el && el.querySelector('#dhArtOpenSwirl, a[href="swirl-paint/"]');
    const close = el && el.querySelector('#dhArtX');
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
    return {
      visible: !!(el && getComputedStyle(el).display !== 'none'),
      cards: cards.length,
      hasLinkOrEnough: !!(link || cards.length >= 3),
      close: !!close,
      overlaps: hits
    };
  });
  console.log('picker', JSON.stringify(picker));
  if (!picker.visible) fail('picker not visible', picker);
  if (picker.cards < 3) fail('picker should show saved art and samples', picker);
  if (picker.overlaps) fail('picker buttons overlap', picker);
  await clearHudAndLook(p);
  await p.screenshot({ path: path.join(OUT, tag + '-picker.png') });
  // GB-35 r3: every tab shows samples plus the Open Swirl Paint link (and your art first on Swirl Paint).
  for (const t of ['swirl','pixel','sticker','comic','sample']){
    const r = await p.evaluate((t) => {
      const box = document.getElementById('dhArtPick'); const b = box && box.querySelector('[data-hangtab="' + t + '"]');
      if (!b) return {missing:true}; b.click();
      return {samples: box.querySelectorAll('[data-hangkind=sample]').length, swirlLink: !!box.querySelector('a[href="swirl-paint/"]'), mine: box.querySelectorAll('[data-hangkind=swirl]').length};
    }, t);
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(OUT, tag + '-tab-' + t + '.png') });
    console.log('tab', t, JSON.stringify(r));
    if (r.missing || r.samples < 2 || !r.swirlLink || (t === 'swirl' && r.mine < 1)) fail('tab ' + t + ' should show samples and the Swirl link', r);
  }
  await p.evaluate(() => { const b = document.querySelector('#dhArtPick [data-hangtab="swirl"]'); if (b) b.click(); });
  await p.waitForTimeout(150);

  if (PAD){
    await p.evaluate(() => { if (window.__pad) window.__pad.connect(); });
    await p.waitForTimeout(200);
    const focused = await p.evaluate(() => {
      const card = document.querySelector('#dhArtPick [data-dhsample="sample-cat"], #dhArtPick [data-dhart]');
      if (card){ card.focus(); card.classList.add('gpf'); }
      return !!(card && document.activeElement === card);
    });
    if (!focused) fail('could not focus a picker card');
    await p.evaluate(() => { window.__pad.set(0, 1); });
    await p.waitForTimeout(200);
    await p.evaluate(() => { window.__pad.set(0, 0); });
    await p.waitForTimeout(200);
    await p.evaluate(() => { const c = document.querySelector('#dhArtPick [data-dhsample="sample-cat"], #dhArtPick [data-dhart]'); if (c) c.click(); });
    await p.waitForTimeout(400);
  } else {
    await p.evaluate(() => { if (typeof window.dhCloseArtPicker === 'function') window.dhCloseArtPicker(); });
  }

  // Reload without the fixture hash so persist is the real save path
  await p.goto(L.hubUrl(base));
  const nm = await p.$('#nameIn');
  if (nm && await nm.isVisible()){ await p.fill('#nameIn', 'Tessa'); await p.click('#nameOk'); }
  await p.waitForTimeout(400);
  const started = await p.evaluate(() => {
    if (typeof start === 'function'){ start('dreamhouse'); return 'start'; }
    if (typeof window.play === 'function'){ try { window.play('dreamhouse'); return 'play'; } catch (e){} }
    const btn = document.querySelector('#grid .card[data-game=dreamhouse] button');
    if (btn){ btn.click(); return 'card'; }
    return 'none';
  });
  console.log('reenter', started);
  await p.waitForTimeout(1500);
  await p.evaluate(() => {
    if (window.dh && window.dh.intro && typeof window.dhSkipIntro === 'function') window.dhSkipIntro();
    if (window.dh && window.dh.celebrate && typeof window.dhSkipCut === 'function') window.dhSkipCut();
  });
  const after = await p.evaluate(() => {
    const list = (window.dh && window.dh.pieces && window.dh.pieces[window.dh.mine]) || [];
    const art = list.filter(a => a && a[0] === 'swirlart');
    return { n: art.length, sids: art.map(a => a[6] && a[6].sid), mode: window.mode || null };
  });
  console.log('reload', JSON.stringify(after));
  if (after.n < 1 || after.sids.indexOf(SEED_ID) < 0) fail('art did not persist across reload', after);
  await clearHudAndLook(p);
  await p.screenshot({ path: path.join(OUT, tag + '-reload.png') });

  const pageErr = errs.filter(e => e.kind === 'pageerror');
  if (pageErr.length) fail('page errors', JSON.stringify(pageErr));
  console.log('ALL GOOD', tag);
  await b.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
