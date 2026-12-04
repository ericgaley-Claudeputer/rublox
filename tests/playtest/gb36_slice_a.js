#!/usr/bin/env node
// GB-36 slice A: controller shortcuts, Bossa undo, full-storage saves, and Tessa's Home greeting.
//   node tests/playtest/gb36_slice_a.js [--mobile | --pad] [--out=/workspace/rublox-shots/bugcheck-a]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/bugcheck-a');
const MOBILE = !!arg('mobile', false), PAD = !!arg('pad', false);
const tag = PAD ? 'pad' : MOBILE ? 'phone' : 'desk';
fs.mkdirSync(OUT, { recursive: true });
function fail(msg, extra){ console.error('FAIL', msg, extra || ''); process.exit(1); }
const press = async (p, b) => { await p.evaluate(i => window.__pad.set(i, 1), b); await p.waitForTimeout(140); await p.evaluate(i => window.__pad.set(i, 0), b); await p.waitForTimeout(140); };
(async () => {
  const { server, url } = await L.serve();
  const base = url.replace(/index\.html$/, '');
  const b = await L.launch();
  const ctx = await b.newContext(MOBILE ? Object.assign({}, L.devices['Pixel 7']) : { viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript({ path: path.join(__dirname, 'fakepad.js') });
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);

  // Tessa's Home greeting + lead
  await p.goto(base + 'index.html');
  await p.waitForSelector('#tessaHome:not([hidden]) .tccard', { timeout: 20000 });
  await p.waitForTimeout(800);
  const hero = await p.evaluate(() => ({ hi: document.querySelector('#tessaHome .tessaHi').textContent, lead: document.querySelector('#tessaHome .tessaLead').textContent }));
  console.log('home hero', JSON.stringify(hero));
  if (!/Tessa!/.test(hero.hi)) fail('home greeting missing', hero);
  await p.screenshot({ path: path.join(OUT, 'gb36-home-' + tag + '.png') });

  // Bossa: undo after Clear / Randomize; pad X mixes, LB/RB tempo, Back undoes
  await p.goto(base + 'bossa-beat-box/');
  await p.waitForFunction(() => window.BBBApp);
  const before = await p.evaluate(() => JSON.stringify(BBBApp.getState().grid));
  await p.click('#clearBtn');
  const cleared = await p.evaluate(() => BBBApp.getState().grid.flat().filter(Boolean).length);
  if (cleared !== 0) fail('clear did not clear', cleared);
  await p.click('#undoBtn');
  const back = await p.evaluate(() => JSON.stringify(BBBApp.getState().grid));
  if (back !== before) fail('bossa undo did not bring the beat back');
  if (PAD) {
    await p.evaluate(() => window.__pad.connect());
    const bpm0 = await p.evaluate(() => BBBApp.getState().bpm);
    await press(p, 5);
    const bpm1 = await p.evaluate(() => BBBApp.getState().bpm);
    if (bpm1 !== Math.min(160, bpm0 + 4)) fail('RB did not speed up', [bpm0, bpm1]);
    await press(p, 4);
    if (await p.evaluate(() => BBBApp.getState().bpm) !== bpm0) fail('LB did not slow down');
    const g0 = await p.evaluate(() => JSON.stringify(BBBApp.getState().grid));
    await press(p, 2);
    const g1 = await p.evaluate(() => JSON.stringify(BBBApp.getState().grid));
    if (g1 === g0) fail('X did not mix a new beat');
    await press(p, 8);
    if (await p.evaluate(() => JSON.stringify(BBBApp.getState().grid)) !== g0) fail('Back did not undo the mix');
  }
  await p.screenshot({ path: path.join(OUT, 'gb36-bossa-' + tag + '.png') });

  // Pixel Art: full storage gives a friendly toast instead of a crash; pad LB/RB colors, Back undo, Start save
  await p.goto(base + 'pixel-art-maker/');
  await p.waitForFunction(() => window.PIXELApp);
  const pxFull = await p.evaluate(() => {
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function(){ throw new DOMException('full', 'QuotaExceededError'); };
    let threw = false;
    try { document.getElementById('saveBtn').click(); } catch (e) { threw = true; }
    Storage.prototype.setItem = orig;
    return { threw, toast: document.getElementById('toast').textContent, saved: PIXELApp.getState().saved };
  });
  console.log('pixel full', JSON.stringify(pxFull));
  if (!/Storage is full/.test(pxFull.toast) || pxFull.saved) fail('pixel full-storage handling', pxFull);
  if (PAD) {
    await p.evaluate(() => window.__pad.connect());
    const c0 = await p.evaluate(() => PIXELApp.getState().color);
    await press(p, 5);
    const c1 = await p.evaluate(() => PIXELApp.getState().color);
    if (c1 === c0) fail('RB did not change color');
    await press(p, 4);
    if (await p.evaluate(() => PIXELApp.getState().color) !== c0) fail('LB did not go back a color');
    await press(p, 0); // A draws
    const u = await p.evaluate(() => PIXELApp.getState().undo);
    await press(p, 8);
    if (await p.evaluate(() => PIXELApp.getState().undo) !== u - 1) fail('Back did not undo');
    await press(p, 9);
    if (!(await p.evaluate(() => PIXELApp.getState().saved))) fail('Start did not save');
  }
  await p.screenshot({ path: path.join(OUT, 'gb36-pixel-' + tag + '.png') });

  // Comic: full storage toast; pad Start saves, Y undoes
  await p.goto(base + 'comic-maker/');
  await p.waitForFunction(() => window.COMICApp);
  const cmFull = await p.evaluate(() => {
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function(){ throw new DOMException('full', 'QuotaExceededError'); };
    document.getElementById('saveBtn').click();
    Storage.prototype.setItem = orig;
    return { toast: document.getElementById('toast').textContent, saved: COMICApp.getState().saved };
  });
  console.log('comic full', JSON.stringify(cmFull));
  if (!/Storage is full/.test(cmFull.toast) || cmFull.saved) fail('comic full-storage handling', cmFull);
  if (PAD) {
    await p.evaluate(() => window.__pad.connect());
    await press(p, 9);
    if (!(await p.evaluate(() => COMICApp.getState().saved))) fail('Start did not save comic');
  }
  await p.screenshot({ path: path.join(OUT, 'gb36-comic-' + tag + '.png') });

  // Sticker Studio: full storage toast; pad Start saves
  await p.goto(base + 'sticker-studio/');
  await p.waitForFunction(() => window.SSApp);
  const ssFull = await p.evaluate(() => {
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function(){ throw new DOMException('full', 'QuotaExceededError'); };
    document.getElementById('saveBtn').click();
    Storage.prototype.setItem = orig;
    return { toast: document.getElementById('toast').textContent };
  });
  if (!/Storage is full/.test(ssFull.toast)) fail('sticker full-storage toast missing', ssFull);
  if (PAD) {
    await p.evaluate(() => window.__pad.connect());
    await press(p, 9);
    const n = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem('stickerStudioV1')).scenes.length; } catch (e) { return 0; } });
    if (n < 1) fail('Start did not save sticker scene', n);
  }
  await p.screenshot({ path: path.join(OUT, 'gb36-sticker-' + tag + '.png') });

  if (errs.length) fail('console errors', JSON.stringify(errs.slice(0, 3)));
  console.log('PASS gb36_slice_a ' + tag);
  await b.close(); server.close();
})().catch(e => fail(e && e.stack || e));
