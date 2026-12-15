#!/usr/bin/env node
// Headless playtest for Cozy Sweater Studio.
//   node tests/playtest/sweater_studio.js [--mobile | --pad] [--out=/workspace/rublox-shots/surprise6]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/surprise6');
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
  const game = url.replace(/\/index\.html.*/, '/sweater-studio/');
  const b = await L.launch();
  const ctx = await b.newContext(MOBILE ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript({ path: path.join(__dirname, 'fakepad.js') });
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);
  const pr = async (i, ms) => p.evaluate(async ([i, ms]) => { window.__pad.set(i, 1); await new Promise(r => setTimeout(r, ms)); window.__pad.set(i, 0); await new Promise(r => setTimeout(r, 150)); }, [i, ms || 230]);
  const st = () => p.evaluate(() => SSApp.getState());
  const sleep = ms => p.waitForTimeout(ms);
  const tap = async sel => { if (MOBILE) await p.tap(sel); else await p.click(sel); };
  // retry a pad press until the state changes (slow headless frames can swallow one press)
  const padUntil = async (btn, check) => { for (let k = 0; k < 3; k++) { await pr(btn); if (await check()) return true; } return false; };

  // ---- Home card + badge
  await p.goto(url);
  await p.waitForSelector('#tessaHome .tccard', { timeout: 20000 });
  await sleep(600);
  const cardText = () => p.evaluate(() => { const c = document.querySelector('#tcGrid .tccard[data-tc="sweater-studio"]'); return c ? c.textContent.replace(/\s+/g, ' ').trim() : null; });
  let card = await cardText();
  if (!card) fail('Cozy Sweater Studio card missing on Tessa home');
  if (!/Knit one!/.test(card)) fail('empty badge', card);
  await p.evaluate(() => localStorage.setItem('cozySweaterV1', JSON.stringify({ v: 1, saved: [{ pal: 'fox' }, { pal: 'bear' }] })));
  await p.reload();
  await p.waitForSelector('#tessaHome .tccard', { timeout: 20000 });
  await sleep(600);
  card = await cardText();
  if (!/2 sweaters/.test(card)) fail('saved badge', card);
  await p.evaluate(() => { document.querySelector('#tcGrid .tccard[data-tc="sweater-studio"]').scrollIntoView({ block: 'center' }); });
  await sleep(300);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, tag + '-tessa-home.png') });
  await p.evaluate(() => localStorage.removeItem('cozySweaterV1'));

  // ---- Page basics
  await p.goto(game);
  await p.waitForFunction(() => window.SSApp);
  if (PAD) await p.evaluate(() => window.__pad && window.__pad.connect());
  await sleep(300);
  const info = await p.evaluate(() => ({ title: document.title, fav: !!document.querySelector('link[rel=icon]'), back: document.querySelector('a.rubloxBack').getAttribute('href'), tabs: document.querySelectorAll('#tabs .tabBtn').length, opts: document.querySelectorAll('#opts .opt').length }));
  if (info.title !== 'Cozy Sweater Studio' || !info.fav || info.back !== '../' || info.tabs !== 5 || info.opts !== 12) fail('page basics', info);
  let s = await st();
  if (s.mode !== 'make' || s.tab !== 'pal') fail('starts making', s);
  const othersBefore = await p.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => k !== 'cozySweaterV1').sort().map(k => [k, localStorage.getItem(k)])));
  const counts = await p.evaluate(() => ['color', 'pattern', 'hat'].map(t => { SSApp.setTab(t); return document.querySelectorAll('#opts .opt').length; }));
  if (counts.join() !== '12,12,10') fail('new yarn, patterns and hats listed', counts);
  await p.evaluate(() => SSApp.setTab('pal'));
  // old save (original pals only) still loads
  await p.evaluate(() => localStorage.setItem('cozySweaterV1', JSON.stringify({ v: 1, saved: [{ pal: 'fox', color: 'pine', accent: 'snow', pattern: 'trees', hat: 'festive' }], current: { pal: 'penguin', color: 'berry', accent: 'honey', pattern: 'hearts', hat: 'bow' } })));
  await p.reload(); await p.waitForFunction(() => window.SSApp);
  if (PAD) await p.evaluate(() => window.__pad && window.__pad.connect());
  { const o = await p.evaluate(() => SSApp.getStore()); if (o.saved.length !== 1 || o.saved[0].pal !== 'fox' || o.current.pal !== 'penguin' || o.current.hat !== 'bow') fail('old cozySweaterV1 save loads', o); }
  await p.evaluate(() => localStorage.removeItem('cozySweaterV1'));
  await p.reload(); await p.waitForFunction(() => window.SSApp);
  if (PAD) await p.evaluate(() => window.__pad && window.__pad.connect());
  await sleep(300);
  // pick each new pal, pattern and hat
  for (const [tb, id] of [['pal', 'owl'], ['pal', 'hedgehog'], ['pal', 'seal'], ['pal', 'lamb'], ['pattern', 'zigzag'], ['pattern', 'diamonds'], ['pattern', 'moons'], ['pattern', 'flowers'], ['pattern', 'checks'], ['hat', 'nightcap'], ['hat', 'flowercrown'], ['hat', 'tophat'], ['color', 'mint'], ['accent', 'lavender']]) {
    await tap('#tabs [data-tab="' + tb + '"]');
    const o = p.locator('#opts [data-opt="' + id + '"]'); await o.scrollIntoViewIfNeeded(); await tap('#opts [data-opt="' + id + '"]');
    s = await st(); if (s.design[tb] !== id) fail('pick new ' + tb + ' ' + id, s);
  }
  await p.evaluate(() => SSApp.setTab('pal'));

  // ---- Change things with the input under test
  if (PAD) {
    const before = s.design.pal;
    if (!await padUntil(15, async () => (await st()).design.pal !== before)) fail('pad right changes pal');
    if (!await padUntil(13, async () => (await st()).tab === 'color')) fail('pad down changes tab');
    const c0 = (await st()).design.color;
    if (!await padUntil(14, async () => (await st()).design.color !== c0)) fail('pad left changes yarn');
    if (!await padUntil(0, async () => (await st()).twirl > 0)) fail('A shows off');
    if (!await padUntil(2, async () => (await st()).saved === 1)) fail('X saves');
    const d0 = JSON.stringify((await st()).design);
    if (!await padUntil(3, async () => JSON.stringify((await st()).design) !== d0)) fail('Y surprise');
  } else {
    await tap('#tabs [data-tab="pattern"]');
    await tap('#opts [data-opt="hearts"]');
    await tap('#tabs [data-tab="hat"]');
    await tap('#opts [data-opt="antlers"]');
    await tap('#tabs [data-tab="pal"]');
    await tap('#opts [data-opt="penguin"]');
    s = await st();
    if (s.design.pattern !== 'hearts' || s.design.hat !== 'antlers' || s.design.pal !== 'penguin') fail('tap/click picks', s);
    if (!MOBILE) {
      await p.keyboard.press('ArrowRight'); s = await st(); if (s.design.pal !== 'fox') fail('arrow right picks next pal', s);
      await p.keyboard.press('ArrowDown'); s = await st(); if (s.tab !== 'color') fail('arrow down next tab', s);
      await p.keyboard.press('ArrowUp');
    }
    const box = await p.evaluate(() => { const r = document.getElementById('stage').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.6 }; });
    if (MOBILE) await p.touchscreen.tap(box.x, box.y); else await p.mouse.click(box.x, box.y);
    s = await st(); if (!(s.twirl > 0)) fail('tapping the pal shows off', s);
    await tap('#saveBtn');
    s = await st(); if (s.saved !== 1) fail('save', s);
    await tap('#saveBtn');
    s = await st(); if (s.saved !== 1) fail('same sweater not saved twice', s);
    const d0 = JSON.stringify(s.design);
    await tap('#randBtn');
    s = await st(); if (JSON.stringify(s.design) === d0) fail('surprise changes the sweater', s);
  }
  await sleep(1500);
  await p.evaluate(() => { SSApp.setDesign({ pal: 'fox', color: 'pine', accent: 'snow', pattern: 'trees', hat: 'festive' }); SSApp.setTab('pal'); document.getElementById('toast').style.display = 'none'; });
  await sleep(400);
  await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, MOBILE ? 'mobile.png' : tag + '-make.png') });

  // ---- Closet: wear and remove
  const saved = await p.evaluate(() => SSApp.getStore().saved[0]);
  await p.evaluate(() => SSApp.save());
  if (PAD) { if (!await padUntil(9, async () => (await st()).mode === 'closet')) fail('Start opens closet'); }
  else await tap('#closetBtn');
  await sleep(200);
  s = await st(); if (s.mode !== 'closet' || s.saved !== 2) fail('closet opens', s);
  const items = await p.evaluate(() => document.querySelectorAll('#closetGrid .closetItem').length);
  if (items !== 2) fail('closet shows saved sweaters', items);
  if (PAD) { if (!await padUntil(0, async () => (await st()).mode === 'make')) fail('A wears a sweater'); }
  else await tap('#closetGrid .closetItem .wear');
  s = await st();
  if (s.mode !== 'make' || JSON.stringify(s.design) !== JSON.stringify(saved)) fail('wear loads the sweater', { s, saved });
  await p.evaluate(() => SSApp.openCloset());
  if (PAD) { await pr(15); if (!await padUntil(0, async () => (await st()).saved === 1)) fail('pad removes a sweater'); }
  else await tap('#closetGrid .closetItem .del');
  s = await st(); if (s.saved !== 1) fail('remove', s);
  if (PAD) { await padUntil(1, async () => (await st()).mode === 'make'); } else await tap('#closetClose');
  s = await st(); if (s.mode !== 'make') fail('closet closes', s);

  // ---- Cap: never more than 12
  const cap = await p.evaluate(() => { const r = []; ['chick', 'bunny', 'kitty', 'bear', 'mouse', 'frog', 'penguin', 'fox'].forEach(pal => ['berry', 'sky'].forEach(color => { SSApp.setDesign({ pal, color, accent: 'honey', pattern: 'dots', hat: 'bow' }); r.push(SSApp.save()); })); return { r, n: SSApp.getState().saved, stored: JSON.parse(localStorage.getItem('cozySweaterV1')).saved.length }; });
  if (cap.n !== 12 || cap.stored !== 12 || cap.r[cap.r.length - 1] !== 'full') fail('closet caps at 12', cap);
  const othersAfter = await p.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => k !== 'cozySweaterV1').sort().map(k => [k, localStorage.getItem(k)])));
  if (othersAfter !== othersBefore) fail('other saves untouched', { othersBefore, othersAfter });

  // ---- Overlap + layout at all sizes
  const overlapAt = async (name, setup) => {
    for (const sz of SIZES) {
      await p.setViewportSize({ width: sz.w, height: sz.h });
      await sleep(250);
      if (setup) await setup();
      await sleep(120);
      const hits = await p.evaluate(overlapFn);
      if (hits.length) fail('overlap ' + name + ' ' + sz.tag, hits);
      const bad = await p.evaluate(() => {
        const bad = [];
        document.querySelectorAll('.modal.open .box').forEach(bx => { const r = bx.getBoundingClientRect(); if (r.bottom > innerHeight + 1 || r.top < -1 || r.right > innerWidth + 1) bad.push('box ' + Math.round(r.top) + '..' + Math.round(r.bottom)); });
        const hd = document.querySelector('header'); if (hd.scrollWidth > hd.clientWidth + 1) bad.push('header scrolls ' + hd.scrollWidth + '>' + hd.clientWidth);
        const tabs = document.getElementById('tabs'); if (tabs.scrollWidth > tabs.clientWidth + 1) bad.push('tabs scroll');
        const pn = document.getElementById('panel').getBoundingClientRect(); if (pn.bottom > innerHeight + 1) bad.push('panel off screen');
        const stage = document.getElementById('stage').getBoundingClientRect(); if (stage.height < 140) bad.push('stage too short ' + stage.height);
        return bad;
      });
      if (bad.length) fail('layout ' + name + ' ' + sz.tag, bad);
    }
  };
  await p.evaluate(() => SSApp.close());
  await overlapAt('make');
  await p.evaluate(() => SSApp.setTab('color'));
  await overlapAt('make-colors');
  await p.evaluate(() => SSApp.openCloset());
  await overlapAt('closet');
  await p.setViewportSize(MOBILE ? { width: 390, height: 844 } : { width: 1280, height: 800 });
  await sleep(300);
  if (!MOBILE && !PAD) await p.screenshot({ timeout: 90000, animations: 'disabled', path: path.join(OUT, 'desk-closet.png') });
  await p.evaluate(() => SSApp.openHelp());
  await overlapAt('help');
  await p.setViewportSize(MOBILE ? { width: 390, height: 844 } : { width: 1280, height: 800 });
  await p.evaluate(() => SSApp.close());
  // reload keeps the current sweater
  const cur = await p.evaluate(() => JSON.stringify(SSApp.getState().design));
  await p.reload(); await p.waitForFunction(() => window.SSApp);
  if (await p.evaluate(() => JSON.stringify(SSApp.getState().design)) !== cur) fail('current sweater persists');
  if (PAD) { await p.evaluate(() => window.__pad && window.__pad.connect()); await pr(1).catch(() => {}); }
  else await tap('a.rubloxBack');
  await p.waitForURL(u => !/sweater-studio/.test(u.toString()), { timeout: 15000 });
  if (errs.length) fail('page errors', errs);
  console.log('PASS sweater-studio', tag);
  await b.close(); server.close();
})().catch(e => { console.error('FAIL exception', e && e.stack || e); process.exit(1); });
