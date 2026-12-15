#!/usr/bin/env node
// Headless playtest for Snowy Pairs.
//   node tests/playtest/snowy_pairs.js [--mobile | --pad] [--out=/workspace/rublox-shots/surprise7]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/surprise7');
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
  const game = url.replace(/\/index\.html.*/, '/snowy-pairs/');
  const b = await L.launch();
  const ctx = await b.newContext(MOBILE ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript({ path: path.join(__dirname, 'fakepad.js') });
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);
  const pr = async (i, ms) => p.evaluate(async ([i, ms]) => { window.__pad.set(i, 1); await new Promise(r => setTimeout(r, ms)); window.__pad.set(i, 0); await new Promise(r => setTimeout(r, 150)); }, [i, ms || 230]);
  const st = () => p.evaluate(() => SPApp.getState());
  const sleep = ms => p.waitForTimeout(ms);
  const tap = async sel => { if (MOBILE) await p.tap(sel); else await p.click(sel); };
  const padUntil = async (btn, check) => { for (let k = 0; k < 3; k++) { await pr(btn); if (await check()) return true; } return false; };
  // Flip card i with the input device under test.
  const flipCard = async (i, expectNoChange) => {
    if (PAD) {
      const before = await p.evaluate(() => JSON.stringify([SPApp.getState().moves, SPApp.cards().map(c => c.up)]));
      for (let k = 0; k < 4; k++) {
        // steer the cursor to card i
        for (let g = 0; g < 30; g++) {
          const cur = await p.evaluate(() => SPApp.getState().cursor);
          if (cur === i) break;
          const info = await p.evaluate(() => SPApp.layoutInfo());
          const cols = info.cols, c = await p.evaluate(() => SPApp.getState().cursor);
          if (Math.floor(c / cols) !== Math.floor(i / cols)) await pr(Math.floor(i / cols) > Math.floor(c / cols) ? 13 : 12);
          else await pr(i > c ? 15 : 14);
        }
        await pr(0);
        const after = await p.evaluate(() => JSON.stringify([SPApp.getState().moves, SPApp.cards().map(c => c.up)]));
        if (after !== before || expectNoChange) return;
      }
      fail('pad flip did not register for card ' + i);
    } else {
      const pos = await p.evaluate(i => SPApp.clientPos(i), i);
      if (MOBILE) await p.touchscreen.tap(pos.x, pos.y); else await p.mouse.click(pos.x, pos.y);
    }
    await sleep(120);
  };
  const focusEl = () => p.evaluate(() => { const e = document.querySelector('.modal.open .navfocus'); return e ? { deck: e.dataset.deck, level: e.dataset.level, id: e.id } : null; });
  const padTo = async pred => { for (let k = 0; k < 16; k++) { if (pred(await focusEl())) return; await pr(15); } fail("pad could not reach target menu button", [await focusEl(), await p.evaluate(() => ({ mode: SPApp.getState().mode, open: [...document.querySelectorAll(".modal.open")].map(m => m.id), nf: [...document.querySelectorAll(".navfocus")].map(e => e.outerHTML.slice(0, 120)), nav: [...document.querySelectorAll(".modal.open [data-nav]")].length }))]); };
  const pairOf = async () => {
    const cards = await p.evaluate(() => SPApp.cards());
    const byFace = {};
    cards.forEach((c, i) => { if (!c.matched) (byFace[c.face] = byFace[c.face] || []).push(i); });
    return Object.values(byFace);
  };

  // ---- Home card + badge
  await p.goto(url);
  await p.waitForSelector('#tessaHome .tccard', { timeout: 20000 });
  await sleep(600);
  const cardText = () => p.evaluate(() => { const c = document.querySelector('#tcGrid .tccard[data-tc="snowy-pairs"]'); return c ? c.textContent.replace(/\s+/g, ' ').trim() : null; });
  let card = await cardText();
  if (!card) fail('Snowy Pairs card missing on Tessa home');
  if (!/Find the pairs!/.test(card)) fail('empty badge', card);
  await p.evaluate(() => localStorage.setItem('snowyPairsV1', JSON.stringify({ v: 1, best: { small: { stars: 3, moves: 6 }, big: { stars: 2, moves: 30 } } })));
  await p.reload();
  await p.waitForSelector('#tessaHome .tccard', { timeout: 20000 });
  await sleep(600);
  card = await cardText();
  if (!/5 pair stars/.test(card)) fail('saved badge', card);
  await p.evaluate(() => { document.querySelector('#tcGrid .tccard[data-tc="snowy-pairs"]').scrollIntoView({ block: 'center' }); });
  await sleep(300);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-tessa-home.png') });
  await p.evaluate(() => localStorage.removeItem('snowyPairsV1'));

  // ---- Page basics + menu
  await p.goto(game);
  await p.waitForFunction(() => window.SPApp);
  if (PAD) await p.evaluate(() => window.__pad && window.__pad.connect());
  await sleep(300);
  const info = await p.evaluate(() => ({ title: document.title, fav: !!document.querySelector('link[rel=icon]'), back: document.querySelector('a.rubloxBack').getAttribute('href'), levels: document.querySelectorAll('#levelRow .levelBtn').length, decks: document.querySelectorAll('#deckRow .deckBtn').length }));
  if (info.title !== 'Snowy Pairs' || !info.fav || info.back !== '../' || info.levels !== 5 || info.decks !== 4) fail('page basics', info);
  let s = await st();
  if (s.mode !== 'menu') fail('starts at menu', s);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-menu.png') });
  if (PAD) { await padTo(e => e && e.level === 'medium'); await pr(0); } else await tap('#levelRow [data-level="medium"]');
  await sleep(400);
  s = await st();
  if (s.mode !== 'play' || s.level !== 'medium' || s.pairs !== 8) fail('board starts', s);

  // ---- Matching logic via real input
  await p.evaluate(() => SPApp.start('small', 3));
  await sleep(300);
  const others = () => p.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => k !== 'snowyPairsV1').sort().map(k => [k, localStorage.getItem(k)])));
  const othersBefore = await others();
  let groups = await pairOf();
  const [a, bb] = groups[0];
  await flipCard(a);
  let cards = await p.evaluate(() => SPApp.cards());
  if (!cards[a].up) fail('first card flips up', cards);
  await flipCard(a, true);
  s = await st(); if (s.moves !== 0) fail('same card twice is ignored', s);
  await flipCard(bb);
  s = await st();
  if (s.matched !== 1 || s.moves !== 1) fail('matching pair stays', s);
  // a miss flips back
  groups = await pairOf();
  const x = groups[0][0], y = groups[1][0];
  await flipCard(x); await flipCard(y);
  s = await st();
  if (!s.lock || s.moves !== 2) fail('miss locks briefly', s);
  await sleep(1300);
  await p.waitForFunction(() => !SPApp.getState().lock, null, { timeout: 15000 }).catch(() => {});   // tolerate heavy CPU load
  cards = await p.evaluate(() => SPApp.cards());
  s = await st();
  if (s.lock || cards[x].up || cards[y].up) fail('missed cards flip back', { s, cards });
  await sleep(300);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-play.png') });

  // ---- Overlap + layout at 6 sizes
  const overlapAt = async (name, setup) => {
    for (const sz of SIZES) {
      await p.setViewportSize({ width: sz.w, height: sz.h });
      await sleep(250);
      // under heavy CPU load the canvas resize can lag; wait until the board is laid out inside the stage
      for (let k = 0; k < 20; k++) {
        const settled = await p.evaluate(() => {
          if (SPApp.getState().mode !== 'play') return true;
          const st = document.getElementById('stage').getBoundingClientRect();
          return SPApp.layoutInfo().cells.every(c => c.x >= -1 && c.y >= -1 && c.x + c.w <= st.width + 1 && c.y + c.h <= st.height + 1);
        });
        if (settled) break;
        await sleep(250);
      }
      if (setup) await setup();
      await sleep(150);
      const hits = await p.evaluate(overlapFn);
      if (hits.length) fail('overlap ' + name + ' ' + sz.tag, hits);
      const bad = await p.evaluate(() => {
        const bad = [];
        document.querySelectorAll('.modal.open .box').forEach(bx => { const r = bx.getBoundingClientRect(); if (r.bottom > innerHeight + 1 || r.top < -1 || r.right > innerWidth + 1) bad.push('box ' + Math.round(r.top) + '..' + Math.round(r.bottom)); });
        const hd = document.querySelector('header'); if (hd.scrollWidth > hd.clientWidth + 1) bad.push('header scrolls ' + hd.scrollWidth + '>' + hd.clientWidth);
        const ft = document.getElementById('foot').getBoundingClientRect(); if (ft.bottom > innerHeight + 1) bad.push('footer off screen');
        const li = SPApp.getState().mode === 'play' ? SPApp.layoutInfo() : { cells: [] };
        li.cells.forEach((c, i) => { if (c.x < -1 || c.y < -1 || c.x + c.w > innerWidth + 1) bad.push('card ' + i + ' off screen'); });
        const stage = document.getElementById('stage').getBoundingClientRect();
        li.cells.forEach((c, i) => { if (c.y + c.h > stage.height + 1) bad.push('card ' + i + ' below stage'); });
        if (li.cells.length && li.cells[0].w < 40) bad.push('cards too small ' + li.cells[0].w);
        return bad;
      });
      if (bad.length) fail('layout ' + name + ' ' + sz.tag, bad);
    }
  };
  await p.evaluate(() => SPApp.start('big', 8));
  await overlapAt('play-big');
  await p.evaluate(() => SPApp.start('small', 8));
  await overlapAt('play-small');
  for (const id of ['huge', 'mega']) {
    await p.evaluate(id => SPApp.start(id, 8), id);
    await overlapAt('play-' + id);
    for (const sz of [{ w: 360, h: 640 }, { w: 390, h: 844 }]) {
      await p.setViewportSize({ width: sz.w, height: sz.h }); await sleep(300);
      await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-' + id + '-' + sz.w + 'x' + sz.h + '.png') });
    }
  }
  // card packs: pick New pals from the menu (tap/click or controller), saved as optional key, used by the next board
  await p.evaluate(() => SPApp.menu());
  await sleep(200);
  if (PAD) { await padTo(e => e && e.deck === 'new'); await pr(0); } else await tap('#deckRow [data-deck="new"]');
  await sleep(300);
  let dk = await p.evaluate(() => ({ deck: SPApp.getStore().deck, active: (document.querySelector('#deckRow .deckBtn.active') || {}).dataset?.deck, saved: JSON.parse(localStorage.getItem('snowyPairsV1') || '{}').deck, alts: document.querySelectorAll('#levelRow .levelBtn.alt').length, mode: SPApp.getState().mode }));
  if (dk.deck !== 'new' || dk.active !== 'new' || dk.saved !== 'new' || dk.alts !== 3 || dk.mode !== 'menu') fail('deck pick', dk);
  await overlapAt('menu-new-pals');
  await p.setViewportSize(MOBILE ? { width: 390, height: 844 } : { width: 1280, height: 800 });
  await sleep(300);
  await p.evaluate(() => SPApp.menu());
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-menu-new-pals.png') });
  if (PAD) { await padTo(e => e && e.level === 'medium'); await pr(0); } else await tap('#levelRow [data-level="medium"]');
  await sleep(400);
  let fc = await p.evaluate(() => SPApp.cards().map(c => c.face));
  if (fc.length !== 16 || !fc.every(f => ['willow', 'dash', 'prickle', 'shelly', 'biscuit', 'sunny', 'beanie', 'skates'].includes(f))) fail('new pals deck used', fc);
  // from play, go to menu first for the next pick
  await p.evaluate(() => SPApp.menu()); await sleep(200);
  if (PAD) { await padTo(e => e && e.level === 'mega'); await pr(0); } else await tap('#levelRow [data-level="mega"]');
  await sleep(400);
  s = await st();
  fc = await p.evaluate(() => SPApp.cards().map(c => c.face));
  if (s.level !== 'mega' || s.pairs !== 20 || new Set(fc).size !== 20) fail('mega board falls back to all buddies', { s, fc });
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-mega-fallback.png') });
  await p.evaluate(() => { SPApp.menu(); });
  await sleep(200);
  await p.evaluate(() => localStorage.setItem('snowyPairsV1', JSON.stringify({ v: 1, best: { small: { stars: 3, moves: 6 } } })));
  await p.reload(); await p.waitForFunction(() => window.SPApp);
  if (PAD) await p.evaluate(() => window.__pad && window.__pad.connect());
  dk = await p.evaluate(() => SPApp.getStore().deck);
  if (dk !== 'mix') fail('old save without deck loads as All buddies', dk);
  await p.evaluate(() => localStorage.removeItem('snowyPairsV1'));
  await p.reload(); await p.waitForFunction(() => window.SPApp);
  if (PAD) await p.evaluate(() => window.__pad && window.__pad.connect());
  await p.evaluate(() => SPApp.start('small', 8)); await sleep(200);
  await p.evaluate(() => SPApp.openHelp());
  await overlapAt('help');
  await p.evaluate(() => SPApp.closeHelp());
  s = await st(); if (s.mode !== 'play') fail('help closes back to play', s);
  await p.evaluate(() => SPApp.menu());
  await overlapAt('menu');
  await p.setViewportSize(MOBILE ? { width: 390, height: 844 } : { width: 1280, height: 800 });
  await sleep(300);

  // ---- Finish a board with real input → result, stars saved, best kept
  await p.evaluate(() => SPApp.start('small', 4));
  await sleep(300);
  for (let n = 0; n < 6; n++) {
    groups = await pairOf();
    await flipCard(groups[0][0]); await flipCard(groups[0][1]);
  }
  await sleep(1600);
  await p.waitForFunction(() => SPApp.getState().mode === 'result', null, { timeout: 15000 }).catch(() => {});   // tolerate heavy CPU load
  s = await st();
  if (s.mode !== 'result' || !s.done || s.moves !== 6) fail('result screen', s);
  const shown = await p.evaluate(() => ({ stars: document.getElementById('resultStars').textContent, open: document.getElementById('resultPop').classList.contains('open') }));
  if (!shown.open || shown.stars.indexOf('⭐⭐⭐') < 0) fail('perfect board is 3 stars', shown);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-result.png') });
  await overlapAt('result');
  let store = await p.evaluate(() => JSON.parse(localStorage.getItem('snowyPairsV1')));
  if (!store || store.best.small.stars !== 3 || store.best.small.moves !== 6 || store.plays !== 1) fail('saved best', store);
  // a worse replay keeps the best (no farming)
  const worse = await p.evaluate(() => {
    SPApp.start('small', 6);
    const cards = SPApp.cards(), by = {};
    cards.forEach((c, i) => { (by[c.face] = by[c.face] || []).push(i); });
    const g = Object.values(by);
    // three deliberate misses first
    for (let k = 0; k < 4; k++) { SPApp.flip(g[k][0]); SPApp.flip(g[k + 1][0]); SPApp.resolveNow(); }
    g.forEach(([a, b]) => { SPApp.flip(a); SPApp.flip(b); });
    return SPApp.getState();
  });
  await sleep(1600);
  await p.waitForFunction(() => SPApp.getState().mode === 'result', null, { timeout: 15000 }).catch(() => {});   // tolerate heavy CPU load
  store = await p.evaluate(() => JSON.parse(localStorage.getItem('snowyPairsV1')));
  if (worse.moves !== 10) fail('worse run setup', worse);
  if (store.best.small.stars !== 3 || store.best.small.moves !== 6 || store.plays !== 2 || Object.keys(store.best).length !== 1) fail('worse replay keeps best', store);
  if ((await others()) !== othersBefore) fail('other saves untouched');
  if (PAD) { for (let k = 0; k < 4 && !((await focusEl()) || {}).id?.includes('levelsBtn'); k++) await pr(15); await pr(0); } else await tap('#levelsBtn');
  await sleep(300); s = await st();
  if (s.mode !== 'menu') fail('result → menu', s);
  await p.reload(); await p.waitForFunction(() => window.SPApp);
  store = await p.evaluate(() => SPApp.getStore());
  if (store.best.small.stars !== 3) fail('save persists', store);
  if (PAD) { await p.evaluate(() => window.__pad && window.__pad.connect()); await pr(1).catch(() => {}); }
  else await tap('a.rubloxBack');
  await p.waitForURL(u => !/snowy-pairs/.test(u.toString()), { timeout: 15000 });
  if (errs.length) fail('page errors', errs);
  console.log('PASS snowy-pairs', tag);
  await b.close(); server.close();
})().catch(e => { console.error('FAIL exception', e && e.stack || e); process.exit(1); });
