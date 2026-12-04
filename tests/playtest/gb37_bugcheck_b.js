#!/usr/bin/env node
// GB-37 playtest: bug fixes + new goodies in Boba Bakery, Slime Lab, Flower Shop, Nail & Jewelry Studio, Star Maker, Snow Globe Maker.
//   node tests/playtest/gb37_bugcheck_b.js [--mobile] [--pad] [--out=/workspace/rublox-shots/bugcheck-b]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/bugcheck-b');
const MOBILE = !!arg('mobile', false), PAD = !!arg('pad', false);
const tag = PAD ? 'pad' : MOBILE ? 'phone' : 'desk';
fs.mkdirSync(OUT, { recursive: true });
function fail(msg, extra){ console.error('FAIL', msg, extra === undefined ? '' : JSON.stringify(extra)); process.exit(1); }

(async () => {
  const { server, url } = await L.serve();
  const b = await L.launch();
  const ctx = await b.newContext(MOBILE ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript({ path: path.join(__dirname, 'fakepad.js') });
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);
  const bad = [];
  p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
  const open = async (g, ready) => {
    await p.goto(url.replace(/\/index\.html.*/, '/' + g + '/'));
    await p.waitForFunction(ready, null, { timeout: 20000 });
    await p.waitForTimeout(300);
  };
  const press = async (i) => { await p.evaluate(i => window.__pad.set(i, 1), i); await p.waitForTimeout(320); await p.evaluate(i => window.__pad.set(i, 0), i); await p.waitForTimeout(200); };
  const still = async (g) => { if (!p.url().includes('/' + g + '/')) fail(g + ': controller left the game', p.url()); };

  // ---- Boba Bakery
  await open('boba-bakery', () => window.BBApp);
  if (PAD) {
    await p.evaluate(() => window.__pad.connect());
    await press(0); await still('boba-bakery');
    await p.evaluate(() => BBApp.openRadio()); await p.waitForTimeout(150);
    if (!(await p.evaluate(() => document.getElementById('cafeRadioTray').classList.contains('open')))) fail('boba radio did not open');
    await press(1); await still('boba-bakery');
    const open2 = await p.evaluate(() => document.getElementById('cafeRadioTray').classList.contains('open'));
    console.log('boba radio open after B', open2);
    if (open2) fail('boba B did not close the radio');
  } else {
    await p.evaluate(() => { BBApp.setTab('boba'); BBApp.pick('tea', 'cocoa'); BBApp.pick('topping', 'marshmallow'); });
    const d = await p.evaluate(() => BBApp.getState().draft);
    if (d.tea !== 'cocoa' || d.topping !== 'marshmallow') fail('boba cocoa + marshmallow', d);
    await p.screenshot({ path: path.join(OUT, tag + '-boba-cocoa.png') });
  }

  // ---- Flower Shop
  await open('flower-shop', () => window.FSApp);
  if (PAD) {
    await p.evaluate(() => window.__pad.connect());
    await press(0); await still('flower-shop');
  } else {
    await p.evaluate(() => { [0, 1, 2].forEach(i => { FSApp.plant(i, 'snowdrop'); for (let k = 0; k < 6; k++) FSApp.water(i); }); FSApp.harvest(1); FSApp.harvest(2); FSApp.setTab('bouquet'); FSApp.pickFlower('snowdrop'); FSApp.pickFlower('snowdrop'); FSApp.pickWrap('sky'); FSApp.pickCharm('heart'); });
    const st = await p.evaluate(() => FSApp.getState());
    console.log('flower bed0', st.beds[0], 'draft', st.draft);
    if (!st.beds[0] || st.beds[0].flower !== 'snowdrop') fail('snowdrop planted', st.beds[0]);
    if (!st.draft.flowers.includes('snowdrop') || st.draft.charm !== 'heart') fail('snowdrop bouquet with heart charm', st.draft);
    await p.screenshot({ path: path.join(OUT, tag + '-flower-snowdrop.png') });
  }

  // ---- Nail & Jewelry Studio
  await open('nail-jewelry-studio', () => window.NJApp);
  if (PAD) {
    await p.evaluate(() => window.__pad.connect());
    await p.waitForTimeout(150);
    await press(0); await still('nail-jewelry-studio');
  } else {
    await p.evaluate(() => { NJApp.setColor('#7ad7ff'); NJApp.setApplyAll(true); NJApp.apply(); NJApp.setSticker('snowflake'); NJApp.placeSticker(2, 0.5, 0.4); NJApp.placeSticker(1, 0.5, 0.5); });
    const st = await p.evaluate(() => NJApp.getState().nails.map(n => (n.stickers || []).map(s => s.id)));
    if (!st[2].includes('snowflake')) fail('nail snowflake sticker', st);
    await p.screenshot({ path: path.join(OUT, tag + '-nail-snowflake.png') });
  }

  // ---- Slime Lab
  await open('slime-lab', () => window.SLIMEApp);
  const hiddenOk = await p.evaluate(() => getComputedStyle(document.getElementById('potionTools')).display === 'none');
  if (!hiddenOk) fail('potion tools visible in slime mode');
  if (PAD) {
    await p.evaluate(() => window.__pad.connect());
    await press(0); await still('slime-lab');
    await p.click('#bookBtn'); await p.waitForTimeout(150);
    await press(1); await still('slime-lab');
    if (await p.evaluate(() => document.getElementById('book').classList.contains('open'))) fail('slime B did not close the recipe book');
    await press(0); await still('slime-lab');
  } else {
    await p.click('#colors .sw[data-color="sky"]'); await p.click('#colors .sw[data-color="white"]');
    await p.click('#mixins .mixBtn[data-mix="snowflakes"]');
    await p.screenshot({ path: path.join(OUT, tag + '-slime-snowflakes.png') });
    await p.evaluate(() => SLIMEApp.setMode('potion')); await p.waitForTimeout(100);
    if (await p.evaluate(() => getComputedStyle(document.getElementById('tools')).display !== 'none')) fail('slime tools visible in potion mode');
    await p.click('#ings .ingBtn[data-ing="berry"]'); await p.click('#ings .ingBtn[data-ing="snow"]'); await p.click('#brewBtn');
    const brew = await p.evaluate(() => SLIMEApp.getState().pot.lastBrew);
    console.log('brew', brew && brew.name);
    if (!brew || brew.id !== 'snowcone') fail('snow cone potion', brew);
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(OUT, tag + '-slime-snowcone.png') });
  }

  // ---- Star Maker
  await open('star-maker', () => window.STARApp);
  if (PAD) {
    await p.evaluate(() => { localStorage.removeItem('starMakerV1'); STARApp.loadStore(); window.__pad.connect(); });
    const f0 = await p.evaluate(() => STARApp.getState().sky.figure);
    await press(4);
    const f1 = await p.evaluate(() => STARApp.getState().sky.figure);
    if (f0 === f1) fail('star LB figure', [f0, f1]);
    await press(5);
    const n0 = await p.evaluate(() => STARApp.getState().store.skies);
    await press(9);
    const n1 = await p.evaluate(() => { STARApp.loadStore(); return STARApp.getState().store.skies; });
    console.log('star figure', f0, '->', f1, 'saves', n0, '->', n1);
    if (n1 !== n0 + 1) fail('star Start save', [n0, n1]);
    await press(8);
    if (!(await p.evaluate(() => document.getElementById('gallery').classList.contains('open')))) fail('star View journal');
    await press(1); await still('star-maker');
    if (await p.evaluate(() => document.getElementById('gallery').classList.contains('open'))) fail('star B did not close the journal');
  } else {
    await p.evaluate(() => { STARApp.setMode('maker'); [[0.3,0.7],[0.4,0.3],[0.55,0.25],[0.6,0.6],[0.45,0.75]].forEach(q => STARApp.placeStar(q[0], q[1], { color: 'gold', size: 3 })); STARApp.setFigure('bunny'); STARApp.setTheme('galaxy'); });
    const fig = await p.evaluate(() => STARApp.getState().sky.figure);
    if (fig !== 'bunny') fail('star bunny figure', fig);
    await p.screenshot({ path: path.join(OUT, tag + '-star-bunny.png') });
  }

  // ---- Snow Globe Maker
  await open('snow-globe-maker', () => window.SGApp);
  if (PAD) {
    await p.evaluate(() => { localStorage.removeItem('snowGlobeMakerV1'); SGApp.loadStore(); window.__pad.connect(); SGApp.addItem('sled', 330, 560, 1); });
    await press(9);
    const n = await p.evaluate(() => SGApp.loadStore().globes.length);
    if (n !== 1) fail('globe Start save', n);
    await p.evaluate(() => SGApp.clear());
    await press(8);
    if (!(await p.evaluate(() => document.getElementById('gallery').classList.contains('open')))) fail('globe View gallery');
    if (!(await p.evaluate(() => !!document.querySelector('#galleryList .card.padSel')))) fail('globe gallery pad highlight');
    await p.screenshot({ path: path.join(OUT, 'pad-globe-gallery.png') });
    await press(0);
    const st = await p.evaluate(() => SGApp.getState());
    if (await p.evaluate(() => document.getElementById('gallery').classList.contains('open'))) fail('globe A did not load + close');
    if (st.globe.items.length < 1) fail('globe A loaded the saved globe', st.globe.items.length);
    await press(8); await press(1); await still('snow-globe-maker');
    if (await p.evaluate(() => document.getElementById('gallery').classList.contains('open'))) fail('globe B did not close gallery');
    await press(2); // shake mode
    const t0 = await p.evaluate(() => SGApp.getState().globe.snow.type);
    await press(4);
    const t1 = await p.evaluate(() => SGApp.getState().globe.snow.type);
    console.log('globe snow LB', t0, '->', t1);
    if (t0 === t1) fail('globe LB snow type in shake mode');
  } else {
    await p.evaluate(() => { SGApp.setBackdrop('village'); SGApp.addItem('pine', 260, 560, 1); SGApp.addItem('sled', 360, 575, 1); SGApp.addItem('cocoa', 480, 560, 1); SGApp.addItem('snowman', 560, 550, 0.9); SGApp.setPlaque && SGApp.setPlaque('Cozy Cocoa', 'Sled day!'); });
    const items = await p.evaluate(() => SGApp.getState().globe.items.map(i => i.kind));
    if (!items.includes('sled') || !items.includes('cocoa')) fail('globe sled + cocoa', items);
    await p.evaluate(() => SGApp.setTab('items')); await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(OUT, tag + '-globe-sled-cocoa.png') });
  }

  const real404 = bad.filter(x => !/favicon/.test(x));
  if (bad.length) console.log('http errors', bad);
  if (real404.length || bad.length) fail('HTTP errors', bad);
  if (errs.length) fail('page errors', errs);
  console.log('ok', tag);
  await b.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
