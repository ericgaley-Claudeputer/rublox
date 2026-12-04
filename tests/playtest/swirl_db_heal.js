#!/usr/bin/env node
// GB-36: visiting Tessa's Home before ever opening Swirl Paint must not break Swirl's library.
//   node tests/playtest/swirl_db_heal.js [--mobile] [--out=/workspace/rublox-shots/bugcheck-a]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/bugcheck-a');
const MOBILE = !!arg('mobile', false);
fs.mkdirSync(OUT, { recursive: true });
function fail(msg, extra){ console.error('FAIL', msg, extra || ''); process.exit(1); }
(async () => {
  const { server, url } = await L.serve();
  const base = url.replace(/index\.html$/, '');
  const b = await L.launch();
  const ctx = await b.newContext(MOBILE ? Object.assign({}, L.devices['Pixel 7']) : { viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);
  // 1) old-style broken DB: version 1 with no "drawings" store (what the home badge counter used to create)
  await p.goto(base + 'index.html');
  await p.waitForTimeout(1500);
  const homeStores = await p.evaluate(async () => {
    const dbs = indexedDB.databases ? await indexedDB.databases() : [];
    if (!dbs.some(d => d.name === 'swirlPaintLibrary')) return 'absent';
    return new Promise(res => { const r = indexedDB.open('swirlPaintLibrary'); r.onsuccess = () => { const n = [...r.result.objectStoreNames]; r.result.close(); res(n); }; r.onerror = () => res(null); });
  });
  console.log('stores after home visit:', JSON.stringify(homeStores));
  if (homeStores !== 'absent' && !(Array.isArray(homeStores) && homeStores.includes('drawings'))) fail('home visit left swirlPaintLibrary without a drawings store', homeStores);
  // 2) simulate an already-broken device and make sure Swirl heals it
  await p.evaluate(() => new Promise(res => { const d = indexedDB.deleteDatabase('swirlPaintLibrary'); d.onsuccess = d.onerror = d.onblocked = () => res(); }));
  await p.evaluate(() => new Promise(res => { const r = indexedDB.open('swirlPaintLibrary', 1); r.onupgradeneeded = () => {}; r.onsuccess = () => { r.result.close(); res(); }; }));
  await p.goto(base + 'swirl-paint/');
  await p.waitForTimeout(800);
  await p.click('#freeBtn');
  await p.waitForTimeout(400);
  await p.evaluate(() => document.getElementById('saveLib').click());
  await p.waitForTimeout(1500);
  const n = await p.evaluate(() => new Promise(res => { const r = indexedDB.open('swirlPaintLibrary'); r.onsuccess = () => { const db = r.result; if (!db.objectStoreNames.contains('drawings')) { db.close(); return res(-1); } const q = db.transaction('drawings').objectStore('drawings').count(); q.onsuccess = () => { db.close(); res(q.result); }; }; r.onerror = () => res(-2); }));
  console.log('drawings after save on healed DB:', n);
  if (n !== 1) fail('Swirl could not save into a broken library', n);
  await p.screenshot({ path: path.join(OUT, 'swirl-db-heal-' + (MOBILE ? 'phone' : 'desk') + '.png') });
  if (errs.length) fail('console errors', JSON.stringify(errs.slice(0, 3)));
  console.log('PASS swirl_db_heal');
  await b.close(); server.close();
})().catch(e => fail(e && e.stack || e));
