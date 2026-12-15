#!/usr/bin/env node
// Fails if visible, clickable controls overlap on the hub hero, the Play together
// Host/Join bar vs the bottom dock (all 6 sizes, with and without the greeting toast), Other Games,
// or Swirl Paint home / paint screens at the phone, landscape, tablet, and
// desktop sizes Tessa hits. Run:
//   node tests/playtest/button_overlap.js [--out=/workspace/rublox-shots/othergames-fix]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/othergames-fix');
const PREFIX = arg('prefix', 'after');
fs.mkdirSync(OUT, { recursive: true });

const SIZES = [
  { tag: 'phone-360x640', w: 360, h: 640, mobile: true },
  { tag: 'phone-390x844', w: 390, h: 844, mobile: true },
  { tag: 'phone-412x915', w: 412, h: 915, mobile: true },
  { tag: 'land-844x390', w: 844, h: 390, mobile: true, land: true },
  { tag: 'tablet-768x1024', w: 768, h: 1024, mobile: true },
  { tag: 'desk-1280x800', w: 1280, h: 800, mobile: false }
];

// Hit-tested overlap check: skip controls covered by a non-control overlay
// (e.g. Swirl Paint #home), ignore 1px hairlines, and only treat hub nav /
// sticky header collisions as a failure for the CTAs on this screen.
const overlapFn = (screen) => {
  // Visible box after clipping to overflow:auto/scroll/hidden ancestors (a
  // scrolling beat grid should not count pads that have scrolled under the dock).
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
    const cls = (el.className && typeof el.className === 'string') ? ('.' + el.className.trim().split(/\s+/).slice(0, 3).join('.')) : '';
    const t = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    return (el.tagName.toLowerCase() + id + cls + (t ? (' "' + t + '"') : ''));
  };
  const isHubChrome = el => !!(el.closest && el.closest('header.top, nav'));
  const isCritical = el => {
    if (el.closest && (el.closest('.hero-actions') || el.closest('#hero') && el.matches('button, a'))) return true;
    if (el.closest && el.closest('#othergames')) return true;
    if (el.closest && el.closest('#tessaHome')) return true;
    if (el.id === 'mpHost' || el.id === 'mpJoin' || el.id === 'mpCode' || (el.closest && el.closest('#mpIdle, #mp, .mprow, .mpj') && el.matches('button, a, input'))) return true;
    if (el.classList && el.classList.contains('rubloxBack')) return true;
    if (el.closest && (el.closest('#dock') || el.closest('#presets') || el.closest('#board') || el.closest('#tray') || el.closest('#tabs') || el.closest('#shop') || el.closest('#modes') || el.closest('#panel') || el.closest('#garden') || el.closest('#tools')) && el.matches('button, a')) return true;
    if (el.id === 'cotdPop' || (el.closest && el.closest('#cotdPop'))) return true;
    if (el.closest && el.closest('#home') && el.matches('button, a')) return true;
    if (el.closest && el.closest('header') && !el.closest('header.top') && el.matches('button, a, .tool, .sw')) return true;
    if (el.id === 'toast') return true;
    return false;
  };
  // GB-35 round 2: on the long hub pages (hero, Other Games) normal page content scrolls under the fixed
  // bottom dock. That is not a defect, so there only header/dock chrome vs fixed things is checked. Host/Join
  // (hub-playtogether) stays strict because it has to sit clear of the dock.
  const scrollUnderDockOk = (A, B) => {
    if (screen !== 'hub-hero' && screen !== 'hub-othergames') return false;
    const inNav = e => !!(e.closest && e.closest('nav'));
    const fixedish = e => { for (let n = e; n && n !== document.body; n = n.parentElement) { const ps = getComputedStyle(n).position; if (ps === 'fixed' || ps === 'sticky') return true; } return false; };
    const other = inNav(A) ? B : inNav(B) ? A : null;
    return !!other && !inNav(other) && !fixedish(other);
  };
  const raw = [...document.querySelectorAll('button, a[href], [role=button], [role=link].tccard, input[type=button], input[type=submit], .tool, .sw, .big, .tccard, #cotdPop.open, #toast.show')];
  // In-game screens (Blockshot Arena): the hub page stays in the DOM under the full-screen game layer, so
  // only the game's own controls count, and only the top-most open panel (a panel opened over the results
  // card hides the card's buttons).
  const inGame = /^(blaster-|dreamhouse-globe-shelf)/.test(screen);
  const topPanelEl = inGame ? (() => { let best = null, bz = -1e9; document.querySelectorAll('#obby .opanel.show').forEach(el => { const z = parseInt(getComputedStyle(el).zIndex, 10) || 0; if (z >= bz){ bz = z; best = el; } }); return best; })() : null;
  // GB-38: modal screens (the Closet) sit over a backdrop, so only the modal's own controls count.
  const inModal = /^hub-closet/.test(screen) ? document.getElementById('closetModal') : /^hub-advent-calendar/.test(screen) ? document.getElementById('advModal') : /^hub-advent-reveal/.test(screen) ? document.getElementById('advReveal') : /^adopt2-hud/.test(screen) ? document.querySelector('#ap2 .ap2ui') : /^adopt2-adopt/.test(screen) ? document.getElementById('ap2Adopt') : /^adopt2-dress/.test(screen) ? document.getElementById('ap2Dress') : /^adopt2-settings/.test(screen) ? document.getElementById('ap2Set') : null;
  const vis = [];
  for (const el of raw) {
    if (inModal && !inModal.contains(el)) continue;
    if (inGame && !(el.closest && el.closest('#obby'))) continue;
    if (inGame && el.closest('.opanel') && el.closest('.opanel') !== topPanelEl) continue;
    if (!isShown(el)) continue;
    vis.push(el);
  }
  const leaf = vis.filter(a => !vis.some(b => b !== a && a.contains(b)));
  const controlAt = (x, y) => {
    let el = document.elementFromPoint(x, y);
    while (el) {
      if (leaf.includes(el)) return el;
      el = el.parentElement;
    }
    return null;
  };
  const hits = [];
  const seen = new Set();
  const add = (a, b, why, w, h, area, frac) => {
    const key = [label(a), label(b)].sort().join('||') + why;
    if (seen.has(key)) return;
    seen.add(key);
    hits.push({
      a: label(a), b: label(b), why,
      w: Math.round(w), h: Math.round(h), area: Math.round(area),
      frac: Math.round(frac * 1000) / 10
    });
  };
  for (let i = 0; i < leaf.length; i++) {
    const a = leaf[i];
    const ar = visibleRect(a);
    const cx = ar.left + ar.width / 2, cy = ar.top + ar.height / 2;
    const top = controlAt(cx, cy);
    if (top && top !== a) {
      const aChrome = isHubChrome(a), bChrome = isHubChrome(top);
      if (aChrome && bChrome) continue;
      if (scrollUnderDockOk(a, top)) continue;
      if ((aChrome || bChrome) && !isCritical(a) && !isCritical(top)) continue;
      add(a, top, 'covered-center', Math.min(ar.width, visibleRect(top).width), 1, 1, 1);
    }
  }
  for (let i = 0; i < leaf.length; i++) {
    for (let j = i + 1; j < leaf.length; j++) {
      const A = leaf[i], B = leaf[j];
      const a = visibleRect(A), b = visibleRect(B);
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w <= 1 || h <= 1) continue;
      const area = w * h;
      const minA = Math.min(a.width * a.height, b.width * b.height);
      const frac = area / minA;
      if (frac < 0.02 && area < 8) continue;
      const aChrome = isHubChrome(A), bChrome = isHubChrome(B);
      if (aChrome && bChrome) continue;
      if (scrollUnderDockOk(A, B)) continue;
      if ((aChrome || bChrome) && !isCritical(A) && !isCritical(B)) continue;
      // Only count if at least one of the two is actually on top in the overlap.
      const ix = Math.max(a.left, b.left) + w / 2;
      const iy = Math.max(a.top, b.top) + h / 2;
      const top = controlAt(ix, iy);
      if (top !== A && top !== B) continue; // a non-control overlay covers both
      add(A, B, 'rect', w, h, area, frac);
    }
  }
  return { n: leaf.length, screen, hits };
};

function fail(msg, extra) {
  console.error('FAIL', msg, extra || '');
  process.exit(1);
}

(async () => {
  const { server, url } = await L.serve();
  const b = await L.launch();
  const all = [];
  for (const sz of SIZES.filter(z => !process.env.ONLY_SIZE || z.tag === process.env.ONLY_SIZE)) {
    const ctx = await b.newContext({
      viewport: { width: sz.w, height: sz.h },
      hasTouch: !!sz.mobile,
      isMobile: !!sz.mobile && !sz.land,
      deviceScaleFactor: sz.mobile ? 2 : 1
    });
    await ctx.addInitScript(() => { window.__adventDateOverride = '2026-12-11'; window.__ap2NoAuto = true; });   // Advent Calendar: always show the Dec 11 look (button + doors) no matter today's date
    const p = await ctx.newPage();
    const errs = [];
    L.watch(p, errs);

    const screens = [
      { name: 'tessa-home', setup: async () => {
        await p.goto(url);
        await p.waitForSelector('#tessaHome.show .tccard, #tcGrid .tccard', { timeout: 20000 });
        await p.waitForTimeout(400);
      } },
      { name: 'hub-hero', setup: async () => {
        await p.goto(L.hubUrl(url));
        await p.waitForSelector('#grid .card, .hero, #welcome', { timeout: 20000 });
        const nm = await p.$('#nameIn');
        if (nm && await nm.isVisible()) { await p.fill('#nameIn', 'Tessa'); await p.click('#nameOk'); }
        await p.waitForTimeout(500);
        await p.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' }));
        await p.waitForTimeout(200);
      } },
      { name: 'hub-playtogether', setup: async () => {
        await p.evaluate(() => {
          const t = document.getElementById('toast');
          if (t) t.classList.remove('show');
          const mp = document.getElementById('mp') || document.getElementById('games');
          if (!mp) return;
          const headerBottom = document.querySelector('header.top')?.getBoundingClientRect().bottom || 0;
          const top = headerBottom + 16;
          window.scrollTo({ top: Math.max(0, mp.getBoundingClientRect().top + window.scrollY - top), left: 0, behavior: 'instant' });
        });
        await p.waitForTimeout(400);
      } },
      { name: 'hub-playtogether-toast', setup: async () => {
        await p.evaluate(() => {
          const t = document.getElementById('toast');
          if (t) t.classList.remove('show');
          if (typeof toast === 'function') toast('Hi Tessa! 👋');
          else if (t) { t.textContent = 'Hi Tessa! 👋'; t.classList.add('show', 'toast-top'); }
          const mp = document.getElementById('mp') || document.getElementById('games');
          if (!mp) return;
          const headerBottom = document.querySelector('header.top')?.getBoundingClientRect().bottom || 0;
          const toastEl = document.querySelector('#toast.show');
          const toastBottom = toastEl ? toastEl.getBoundingClientRect().bottom : 0;
          const top = Math.max(headerBottom, toastBottom) + 16;
          window.scrollTo({ top: Math.max(0, mp.getBoundingClientRect().top + window.scrollY - top), left: 0, behavior: 'instant' });
        });
        await p.waitForTimeout(300);
      } },
      { name: 'hub-othergames', setup: async () => {
        await p.evaluate(() => {
          const t = document.getElementById('toast');
          if (t) t.classList.remove('show');
          const el = document.getElementById('othergames');
          if (el){ const hb = document.querySelector('header.top')?.getBoundingClientRect().bottom || 0; window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - hb - 16), left: 0, behavior: 'instant' }); }
        });
        await p.waitForTimeout(400);
      } },
      { name: 'blaster-picker', setup: async () => {
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); window.scrollTo(0, 0); localStorage.removeItem('rubloxBlasterV1'); Obby.play('blaster'); });
        await p.waitForFunction(() => document.querySelector('#blPick.show'), null, { timeout: 20000 });
        await p.waitForTimeout(600);
      } },
      { name: 'blaster-play', setup: async () => {
        await p.evaluate(() => { blDebug.start('toybox', 'normal'); blDebug.skipReady(); });
        await p.waitForTimeout(1600);
        await p.evaluate(() => { const r = document.getElementById('oRot'); if (r) r.classList.remove('show'); });
        await p.waitForTimeout(200);
      } },
      { name: 'blaster-team-play', setup: async () => {
        await p.evaluate(() => { blDebug.start('pizza', 'normal', 'team'); blDebug.skipReady(); });
        await p.waitForTimeout(1600);
        await p.evaluate(() => { const r = document.getElementById('oRot'); if (r) r.classList.remove('show'); });
        await p.waitForTimeout(200);
      } },
      { name: 'blaster-lms-followcam', setup: async () => {
        await p.evaluate(() => { blDebug.start('toybox', 'normal', 'lms'); blDebug.skipReady(); });
        await p.waitForTimeout(800);
        for (let i = 0; i < 3; i++){ await p.evaluate(() => blDebug.tagMe('bot1')); await p.waitForTimeout(150); }
        await p.waitForTimeout(900);
        await p.evaluate(() => { const r = document.getElementById('oRot'); if (r) r.classList.remove('show'); });
        await p.waitForTimeout(200);
      } },
      { name: 'blaster-end', setup: async () => {
        await p.evaluate(() => { blDebug.endNow(); });
        await p.waitForTimeout(900);
        await p.evaluate(() => { document.getElementById('blUnlock').classList.remove('show'); });
        await p.waitForTimeout(400);
      } },
      { name: 'blaster-loadout', setup: async () => {
        await p.evaluate(() => { document.getElementById('blUnlock').classList.remove('show'); blDebug.openLoad('handgun'); });
        await p.waitForTimeout(400);
      } },
      { name: 'blaster-outfits', setup: async () => {
        await p.evaluate(() => { blDebug.loadTab('outfit'); blDebug.setLook('closet'); blDebug.loadTab('outfit'); });
        await p.waitForTimeout(400);
      } },
      { name: 'blaster-rank', setup: async () => {
        await p.evaluate(() => { document.getElementById('blLoad').classList.remove('show'); blDebug.setLook('blockshot'); blDebug.openRank(); });
        await p.waitForTimeout(400);
      } },
      { name: 'dreamhouse-globe-shelf', setup: async () => {
        await p.goto('about:blank');
        await p.goto(L.hubUrl(url));
        await p.waitForSelector('#grid .card', { timeout: 20000 });
        const nm = await p.$('#nameIn');
        if (nm && await nm.isVisible()) { await p.fill('#nameIn', 'Tessa'); await p.click('#nameOk'); }
        await p.evaluate(async () => {
          const w = ms => new Promise(r => setTimeout(r, ms));
          Obby.play('dreamhouse'); await w(1500); obbyDebug.skipDhIntro(); await w(500);
          window.dhPut(dh.mine, ['globeshelf', 3, 0, 3, 0, 0], true);
          const rec = dh.pieces[dh.mine].find(a => a[0] === 'globeshelf');
          const mesh = dh.meshes[dh.mine][dh.pieces[dh.mine].indexOf(rec)];
          obbyDebug.dhTo(mesh.position.x, mesh.position.z + 2.2);
          dhGlobeShelf.setSlot(dh.mine, rec, 0, dhGlobeShelf.library()[0]);
          dhGlobeShelf.open();
        });
        await p.waitForTimeout(500);
      } },
      { name: 'hub-advent-calendar', setup: async () => {   // Advent Calendar: the 25 doors (Dec 11: 11 ready, 14 locked)
        await p.goto('about:blank');
        await p.goto(L.hubUrl(url));
        await p.waitForSelector('#grid .card, .hero, #welcome', { timeout: 20000 });
        const nm = await p.$('#nameIn');
        if (nm && await nm.isVisible()) { await p.fill('#nameIn', 'Tessa'); await p.click('#nameOk'); }
        await p.waitForTimeout(500);
        await p.evaluate(() => { advDebug.reset(); advDebug.refresh(); advDebug.openUI(); });
        await p.waitForTimeout(500);
      } },
      { name: 'hub-advent-reveal', setup: async () => {   // Advent Calendar: the "you unlocked" popup
        await p.evaluate(() => { advDebug.open(1); });
        await p.waitForTimeout(700);
      } },
      { name: 'adopt2-hud', setup: async () => {   // GB-39: Adopt a Pet 2 HUD (zones, pet card, actions) over its own 3D canvas
        await p.evaluate(() => { try { advDebug.closeUI(); } catch (e){} document.querySelectorAll('.modal.show').forEach(m => m.classList.remove('show'));
          localStorage.setItem('adoptAPet2V1', JSON.stringify({pets: [{k: 'fox', n: 'Nova', xp: 100}], active: 0, settings: {q: 'smooth', auto: false}, tut: 1})); Obby.play('adopt2'); AP2.zone('cottage', true); });
        await p.waitForTimeout(1500);
      } },
      { name: 'adopt2-adopt', setup: async () => { await p.evaluate(() => AP2.adoptOpen()); await p.waitForTimeout(500); } },
      { name: 'adopt2-dress', setup: async () => { await p.evaluate(() => { document.getElementById('ap2Adopt').classList.remove('show'); AP2.dress(); }); await p.waitForTimeout(500); } },
      { name: 'adopt2-settings', setup: async () => { await p.evaluate(() => { document.getElementById('ap2Dress').classList.remove('show'); AP2.settings(); }); await p.waitForTimeout(500); } },
      { name: 'adopt2-close', setup: async () => { await p.evaluate(() => AP2.close()); await p.waitForTimeout(300); } },
      { name: 'swirl-home', setup: async () => {
        const swirl = url.replace(/\/index\.html.*/, '/swirl-paint/');
        await p.goto(swirl);
        await p.waitForSelector('#home, #freeBtn', { timeout: 20000 });
        await p.waitForTimeout(300);
      } },
      { name: 'swirl-paint', setup: async () => {
        await p.evaluate(() => {
          const f = document.getElementById('freeBtn');
          if (f) f.click();
        });
        await p.waitForTimeout(500);
      } },
      { name: 'bossa-beat-box', setup: async () => {
        const bossa = url.replace(/\/index\.html.*/, '/bossa-beat-box/');
        await p.goto(bossa);
        await p.waitForSelector('#playBtn, #board .pad', { timeout: 20000 });
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); });
        await p.waitForTimeout(300);
      } },
      { name: 'sticker-studio', setup: async () => {
        const studio = url.replace(/\/index\.html.*/, '/sticker-studio/');
        await p.goto(studio);
        await p.waitForSelector('#stage, #dock, #tray', { timeout: 20000 });
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); const pop = document.getElementById('loadPop'); if (pop) pop.classList.remove('open'); });
        await p.waitForTimeout(300);
      } },
      { name: 'pixel-art-maker', setup: async () => {
        const px = url.replace(/\/index\.html.*/, '/pixel-art-maker/');
        await p.goto(px);
        await p.waitForSelector('#tools, #colors, #frames', { timeout: 20000 });
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); });
        await p.waitForTimeout(300);
      } },
      { name: 'comic-maker', setup: async () => {
        const cm = url.replace(/\/index\.html.*/, '/comic-maker/');
        await p.goto(cm);
        await p.waitForSelector('#tools, #saveBtn', { timeout: 20000 });
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); });
        await p.waitForTimeout(300);
      } },
      { name: 'boba-bakery', setup: async () => {
        const cafe = url.replace(/\/index\.html.*/, '/boba-bakery/');
        await p.goto(cafe);
        await p.waitForSelector('#stage, #dock, #tray', { timeout: 20000 });
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); });
        await p.waitForTimeout(300);
      } },
      { name: 'flower-shop', setup: async () => {
        const shop = url.replace(/\/index\.html.*/, '/flower-shop/');
        await p.goto(shop);
        await p.waitForSelector('#stage, #dock, #garden, #tray', { timeout: 20000 });
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); });
        await p.waitForTimeout(300);
      } },
      { name: 'nail-jewelry-studio', setup: async () => {
        const studio = url.replace(/\/index\.html.*/, '/nail-jewelry-studio/');
        await p.goto(studio);
        await p.waitForSelector('#stage, #dock, #tray, #panel', { timeout: 20000 });
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); });
        await p.waitForTimeout(300);
      } },
      { name: 'slime-lab', setup: async () => {
        await p.goto(url.replace(/\/index\.html.*/, '/slime-lab/'));
        await p.waitForFunction(() => window.SLIMEApp, null, { timeout: 20000 });
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); });
        await p.waitForTimeout(300);
      } },
      { name: 'slime-lab-potion', setup: async () => {
        await p.evaluate(() => { SLIMEApp.setMode('potion'); const t = document.getElementById('toast'); if (t) t.classList.remove('show'); });
        await p.waitForTimeout(300);
      } },
      { name: 'star-maker', setup: async () => {
        await p.goto(url.replace(/\/index\.html.*/, '/star-maker/'));
        await p.waitForFunction(() => window.STARApp, null, { timeout: 20000 });
        await p.evaluate(() => { STARApp.setMode('maker'); const t = document.getElementById('toast'); if (t) t.classList.remove('show'); });
        await p.waitForTimeout(300);
      } },
      { name: 'critter-courier', setup: async () => {
        const cc = url.replace(/\/index\.html.*/, '/critter-courier/');
        await p.goto(cc);
        await p.waitForSelector('#page', { timeout: 20000 });
        await p.waitForFunction(() => window.CCApp);
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.style.display = 'none'; });
        await p.waitForTimeout(300);
      } },
      { name: 'critter-courier-fly', setup: async () => {
        const cc = url.replace(/\/index\.html.*/, '/critter-courier/');
        await p.goto(cc);
        await p.waitForFunction(() => window.CCApp);
        await p.evaluate(() => { CCApp.setMode('fly'); CCApp.launch(); CCApp.teleport(1400); const t = document.getElementById('toast'); if (t) t.style.display = 'none'; });
        await p.waitForTimeout(300);
      } },
      { name: 'marble-run', setup: async () => {
        const mr = url.replace(/\/index\.html.*/, '/marble-run/');
        await p.goto(mr);
        await p.waitForFunction(() => window.MRApp);
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.style.display = 'none'; });
        await p.waitForTimeout(300);
      } },
      { name: 'marble-run-roll', setup: async () => {
        const mr = url.replace(/\/index\.html.*/, '/marble-run/');
        await p.goto(mr);
        await p.waitForFunction(() => window.MRApp);
        await p.evaluate(() => { MRApp.drop(); for (let i = 0; i < 60; i++) MRApp.stepSim(1); const t = document.getElementById('toast'); if (t) t.style.display = 'none'; });
        await p.waitForTimeout(300);
      } },
      { name: 'dance-party', setup: async () => {
        const dp = url.replace(/\/index\.html.*/, '/dance-party/');
        await p.goto(dp);
        await p.waitForFunction(() => window.DCApp);
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.style.display = 'none'; });
        await p.waitForTimeout(300);
      } },
      { name: 'dance-party-play', setup: async () => {
        await p.evaluate(() => { DCApp.start('candy', 'fancy', true); DCApp.stepTo(10); DCApp.press(0); const t = document.getElementById('toast'); if (t) t.style.display = 'none'; });
        await p.waitForTimeout(300);
      } },
      { name: 'dance-party-pause', setup: async () => {
        await p.evaluate(() => { DCApp.pause(); });
        await p.waitForTimeout(200);
      } },
      { name: 'dance-party-result', setup: async () => {
        await p.evaluate(() => { DCApp.resume(); DCApp.autoplay(0); const t = document.getElementById('toast'); if (t) t.style.display = 'none'; });
        await p.waitForTimeout(300);
      } },
      { name: 'peekaboo-pals', setup: async () => {
        const pp = url.replace(/\/index\.html.*/, '/peekaboo-pals/');
        await p.goto(pp);
        await p.waitForFunction(() => window.PPApp);
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.style.display = 'none'; });
        await p.waitForTimeout(300);
      } },
      { name: 'peekaboo-pals-play', setup: async () => {
        await p.evaluate(() => { PPApp.start('pond', 3); PPApp.tapWorld(10, 10); const t = document.getElementById('toast'); if (t) t.style.display = 'none'; });
        await p.waitForTimeout(300);
      } },
      { name: 'peekaboo-pals-zoom', setup: async () => {
        await p.evaluate(() => { PPApp.setZoom(2); });
        await p.waitForTimeout(200);
      } },
      { name: 'peekaboo-pals-result', setup: async () => {
        await p.evaluate(() => { PPApp.setZoom(1); PPApp.findAll(false); });
        await p.waitForTimeout(1800);
      } },
      { name: 'sweater-studio', setup: async () => {
        await p.goto(url.replace(/\/index\.html.*/, '/sweater-studio/'));
        await p.waitForFunction(() => window.SSApp);
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.style.display = 'none'; });
        await p.waitForTimeout(300);
      } },
      { name: 'sweater-studio-colors', setup: async () => {
        await p.evaluate(() => { SSApp.setTab('color'); SSApp.save(); });
        await p.waitForTimeout(200);
      } },
      { name: 'sweater-studio-closet', setup: async () => {
        await p.evaluate(() => { SSApp.openCloset(); });
        await p.waitForTimeout(200);
      } },
      { name: 'snowy-pairs', setup: async () => {
        await p.goto(url.replace(/\/index\.html.*/, '/snowy-pairs/'));
        await p.waitForFunction(() => window.SPApp);
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.style.display = 'none'; });
        await p.waitForTimeout(300);
      } },
      { name: 'snowy-pairs-play', setup: async () => {
        await p.evaluate(() => { SPApp.start('big', 3); SPApp.flip(0); const t = document.getElementById('toast'); if (t) t.style.display = 'none'; });
        await p.waitForTimeout(300);
      } },
      { name: 'snowy-pairs-result', setup: async () => {
        await p.evaluate(() => { SPApp.start('small', 3); const c = SPApp.cards(), by = {}; c.forEach((x, i) => { (by[x.face] = by[x.face] || []).push(i); }); Object.values(by).forEach(([a, b]) => { SPApp.flip(a); SPApp.flip(b); }); });
        await p.waitForTimeout(1600);
      } },
      { name: 'puddle-pals', setup: async () => {
        await p.goto(url.replace(/\/index\.html.*/, '/puddle-pals/'));
        await p.waitForFunction(() => window.PUApp);
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.style.display = 'none'; });
        await p.waitForTimeout(300);
      } },
      { name: 'puddle-pals-play', setup: async () => {
        await p.evaluate(() => { PUApp.start(); PUApp.cast(0.62, 0.62); const t = document.getElementById('toast'); if (t) t.style.display = 'none'; });
        await p.waitForTimeout(900);
      } },
      { name: 'puddle-pals-reel', setup: async () => {
        await p.evaluate(() => { PUApp.forceBite('bubble'); PUApp.hook(); const t = document.getElementById('toast'); if (t) t.style.display = 'none'; });
        await p.waitForTimeout(300);
      } },
      { name: 'puddle-pals-dex', setup: async () => {
        await p.evaluate(() => { PUApp.openDex(); });
        await p.waitForTimeout(300);
      } },
      { name: 'puddle-pals-help', setup: async () => {
        await p.evaluate(() => { PUApp.closeModal(); PUApp.openHelp(); });
        await p.waitForTimeout(300);
      } },
      { name: 'snow-globe-maker', setup: async () => {
        const globe = url.replace(/\/index\.html.*/, '/snow-globe-maker/');
        await p.goto(globe);
        await p.waitForSelector('#stage, #panel, #shakeBtn', { timeout: 20000 });
        await p.waitForFunction(() => window.SGApp);
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); SGApp.setTab('items'); });
        await p.waitForTimeout(300);
      } },
      { name: 'hub-closet', setup: async () => {   // GB-38
        await p.goto(L.hubUrl(url));
        await p.waitForSelector('#grid .card, .hero, #welcome', { timeout: 20000 });
        const nm = await p.$('#nameIn');
        if (nm && await nm.isVisible()) { await p.fill('#nameIn', 'Tessa'); await p.click('#nameOk'); }
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); window.scrollTo(0, 0); closetOpen(); });
        await p.waitForTimeout(500);
      } },
      { name: 'hub-closet-extras-controls', setup: async () => {
        await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); clsSetTab('extra'); clsPick('butterfly'); clsPick('starshades'); document.getElementById('clsCtrlBtn').click(); });
        await p.waitForTimeout(400);
      } }
    ];

    for (const sc of screens) {
      await sc.setup();
      const res = await p.evaluate(overlapFn, sc.name);
      const rec = { size: sz.tag, screen: sc.name, n: res.n, hits: res.hits, errs: errs.slice() };
      all.push(rec);
      const shot = path.join(OUT, PREFIX + '-' + sz.tag + '-' + sc.name + '.png');
      await p.screenshot({ path: shot, fullPage: false });
      console.log(JSON.stringify({ size: sz.tag, screen: sc.name, overlaps: res.hits.length, hits: res.hits, shot }));
    }
    await ctx.close();
  }
  const report = path.join(OUT, PREFIX + '-report.json');
  fs.writeFileSync(report, JSON.stringify(all, null, 2));
  const total = all.reduce((n, r) => n + r.hits.length, 0);
  console.log('TOTAL_OVERLAPS', total);
  await b.close();
  server.close();
  if (total) fail('overlapping visible buttons', total + ' hit(s) — see ' + report);
  const pageErr = all.find(r => r.errs && r.errs.length);
  if (pageErr) fail('page errors', JSON.stringify(pageErr.errs));
  console.log('ok, no overlapping visible buttons');
})().catch(e => { console.error(e); process.exit(1); });
