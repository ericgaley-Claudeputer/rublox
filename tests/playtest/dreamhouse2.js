#!/usr/bin/env node
// Playtest: new Dream House furniture pack.  node tests/playtest/dreamhouse2.js [--mobile|--pad]
const path = require('path');
const fs = require('fs');
const L = require('./lib');
const how = process.argv.includes('--mobile') ? 'mobile' : process.argv.includes('--pad') ? 'pad' : 'desktop';
const SHOTS = process.env.SHOTS || '/workspace/rublox-shots/dreamhouse2';
fs.mkdirSync(SHOTS, {recursive: true});
const results = [];
const chk = (name, ok, info) => { results.push({name, ok: !!ok, info}); console.log((ok ? '✅ ' : '❌ ') + name + (ok ? '' : ' ' + JSON.stringify(info || {}))); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const NEW = ['nfcanopybed','nfmoonlamp','nfflakerug','nfminitree','nffern','nfcubby','nfbeanbag','nfarmchair','nfnightstand','nfchest','nfbasket','nfbench','nfdesk'];

(async () => {
  const {server, url} = await L.serve();
  const browser = await L.launch();
  const opts = how === 'mobile'
    ? {viewport: {width: 844, height: 390}, hasTouch: true, isMobile: true, userAgent: L.devices['iPhone 12'].userAgent}
    : {viewport: {width: 1280, height: 760}};
  const ctx = await browser.newContext(opts);
  if (how === 'pad') await ctx.addInitScript({path: path.join(__dirname, 'fakepad.js')});
  const page = await ctx.newPage();
  const errs = [];
  L.watch(page, errs);
  await page.goto(L.hubUrl(url));
  await page.waitForSelector('#grid .card');
  await page.evaluate(() => {
    localStorage.setItem('rubloxDreamHouse', JSON.stringify({"ver": 7, "introSeen": true, "granted": true, "coins": 200, "likes": 0, "pieces": [["slab", 2, 0, 2, 0, 0], ["slab", 2, 0, 3, 0, 0], ["slab", 2, 0, 4, 0, 0], ["slab", 2, 0, 5, 0, 0], ["slab", 3, 0, 2, 0, 0], ["slab", 3, 0, 3, 0, 0], ["slab", 3, 0, 4, 0, 0], ["slab", 3, 0, 5, 0, 0], ["slab", 4, 0, 2, 0, 0], ["slab", 4, 0, 3, 0, 0], ["slab", 4, 0, 4, 0, 0], ["slab", 4, 0, 5, 0, 0], ["slab", 5, 0, 2, 0, 0], ["slab", 5, 0, 3, 0, 0], ["slab", 5, 0, 4, 0, 0], ["slab", 5, 0, 5, 0, 0], ["brick", 0, 0, 0, 0, 0], ["brick", 0, 0, 1, 0, 0], ["brick", 0, 0, 2, 0, 0], ["brick", 0, 0, 3, 0, 0], ["brick", 0, 0, 6, 0, 0], ["brick", 0, 0, 7, 0, 0], ["brick", 0, 0, 8, 0, 0], ["brick", 0, 0, 9, 0, 0], ["brick", 0, 1, 0, 0, 0], ["brick", 0, 1, 1, 0, 0], ["brick", 0, 1, 2, 0, 0], ["brick", 0, 1, 3, 0, 0], ["brick", 0, 1, 6, 0, 0], ["brick", 0, 1, 7, 0, 0], ["brick", 0, 1, 8, 0, 0], ["brick", 0, 1, 9, 0, 0], ["brick", 0, 2, 0, 0, 0], ["brick", 0, 2, 1, 0, 0], ["brick", 0, 2, 2, 0, 0], ["brick", 0, 2, 3, 0, 0], ["brick", 0, 2, 6, 0, 0], ["brick", 0, 2, 9, 0, 0], ["brick", 0, 3, 0, 0, 0], ["brick", 0, 3, 1, 0, 0], ["brick", 0, 3, 2, 0, 0], ["brick", 0, 3, 3, 0, 0], ["brick", 0, 3, 6, 0, 0], ["brick", 0, 3, 9, 0, 0], ["brick", 0, 4, 0, 0, 0], ["brick", 0, 4, 1, 0, 0], ["brick", 0, 4, 2, 0, 0], ["brick", 0, 4, 3, 0, 0], ["brick", 0, 4, 6, 0, 0], ["brick", 0, 4, 9, 0, 0], ["brick", 0, 5, 0, 0, 0], ["brick", 0, 5, 1, 0, 0], ["brick", 0, 5, 2, 0, 0], ["brick", 0, 5, 3, 0, 0], ["brick", 0, 5, 4, 0, 0], ["brick", 0, 5, 5, 0, 0], ["brick", 0, 5, 6, 0, 0], ["brick", 0, 5, 7, 0, 0], ["brick", 0, 5, 8, 0, 0], ["brick", 0, 5, 9, 0, 0], ["brick", 0, 0, 0, 1, 0], ["brick", 0, 0, 1, 1, 0], ["brick", 0, 0, 2, 1, 0], ["brick", 0, 0, 3, 1, 0], ["brick", 0, 0, 4, 1, 0], ["brick", 0, 0, 5, 1, 0], ["brick", 0, 0, 6, 1, 0], ["brick", 0, 0, 7, 1, 0], ["brick", 0, 1, 0, 1, 0], ["brick", 0, 1, 1, 1, 0], ["brick", 0, 1, 2, 1, 0], ["brick", 0, 1, 3, 1, 0], ["brick", 0, 1, 4, 1, 0], ["brick", 0, 1, 5, 1, 0], ["brick", 0, 1, 6, 1, 0], ["brick", 0, 1, 7, 1, 0], ["brick", 0, 2, 0, 1, 0], ["brick", 0, 2, 1, 1, 0], ["brick", 0, 2, 2, 1, 0], ["brick", 0, 2, 5, 1, 0], ["brick", 0, 2, 6, 1, 0], ["brick", 0, 2, 7, 1, 0], ["brick", 0, 3, 0, 1, 0], ["brick", 0, 3, 1, 1, 0], ["brick", 0, 3, 2, 1, 0], ["brick", 0, 3, 5, 1, 0], ["brick", 0, 3, 6, 1, 0], ["brick", 0, 3, 7, 1, 0], ["brick", 0, 4, 0, 1, 0], ["brick", 0, 4, 1, 1, 0], ["brick", 0, 4, 2, 1, 0], ["brick", 0, 4, 5, 1, 0], ["brick", 0, 4, 6, 1, 0], ["brick", 0, 4, 7, 1, 0], ["brick", 0, 5, 0, 1, 0], ["brick", 0, 5, 1, 1, 0], ["brick", 0, 5, 2, 1, 0], ["brick", 0, 5, 3, 1, 0], ["brick", 0, 5, 4, 1, 0], ["brick", 0, 5, 5, 1, 0], ["brick", 0, 5, 6, 1, 0], ["brick", 0, 5, 7, 1, 0], ["brick", 0, 0, 0, 2, 0], ["brick", 0, 0, 1, 2, 0], ["brick", 0, 0, 2, 2, 0], ["brick", 0, 0, 3, 2, 0], ["brick", 0, 0, 4, 2, 0], ["brick", 0, 0, 5, 2, 0], ["brick", 0, 0, 6, 2, 0], ["brick", 0, 0, 7, 2, 0], ["brick", 0, 0, 8, 2, 0], ["brick", 0, 0, 9, 2, 0], ["brick", 0, 1, 0, 2, 0], ["brick", 0, 1, 1, 2, 0], ["brick", 0, 1, 2, 2, 0], ["brick", 0, 1, 3, 2, 0], ["brick", 0, 1, 4, 2, 0], ["brick", 0, 1, 5, 2, 0], ["brick", 0, 1, 6, 2, 0], ["brick", 0, 1, 7, 2, 0], ["brick", 0, 1, 8, 2, 0], ["brick", 0, 1, 9, 2, 0], ["brick", 0, 2, 0, 2, 0], ["brick", 0, 2, 1, 2, 0], ["brick", 0, 2, 2, 2, 0], ["brick", 0, 2, 3, 2, 0], ["brick", 0, 2, 4, 2, 0], ["brick", 0, 2, 5, 2, 0], ["brick", 0, 2, 6, 2, 0], ["brick", 0, 2, 7, 2, 0], ["brick", 0, 2, 8, 2, 0], ["brick", 0, 2, 9, 2, 0], ["brick", 0, 3, 0, 2, 0], ["brick", 0, 3, 1, 2, 0], ["brick", 0, 3, 2, 2, 0], ["brick", 0, 3, 3, 2, 0], ["brick", 0, 3, 4, 2, 0], ["brick", 0, 3, 5, 2, 0], ["brick", 0, 3, 6, 2, 0], ["brick", 0, 3, 7, 2, 0], ["brick", 0, 3, 8, 2, 0], ["brick", 0, 3, 9, 2, 0], ["brick", 0, 4, 0, 2, 0], ["brick", 0, 4, 1, 2, 0], ["brick", 0, 4, 2, 2, 0], ["brick", 0, 4, 3, 2, 0], ["brick", 0, 4, 4, 2, 0], ["brick", 0, 4, 5, 2, 0], ["brick", 0, 4, 6, 2, 0], ["brick", 0, 4, 7, 2, 0], ["brick", 0, 4, 8, 2, 0], ["brick", 0, 4, 9, 2, 0], ["brick", 0, 5, 0, 2, 0], ["brick", 0, 5, 1, 2, 0], ["brick", 0, 5, 2, 2, 0], ["brick", 0, 5, 3, 2, 0], ["brick", 0, 5, 4, 2, 0], ["brick", 0, 5, 5, 2, 0], ["brick", 0, 5, 6, 2, 0], ["brick", 0, 5, 7, 2, 0], ["brick", 0, 5, 8, 2, 0], ["brick", 0, 5, 9, 2, 0], ["brick", 0, 0, 0, 3, 0], ["brick", 0, 0, 1, 3, 0], ["brick", 0, 0, 2, 3, 0], ["brick", 0, 0, 3, 3, 0], ["brick", 0, 0, 4, 3, 0], ["brick", 0, 0, 5, 3, 0], ["brick", 0, 0, 6, 3, 0], ["brick", 0, 0, 7, 3, 0], ["brick", 0, 1, 0, 3, 0], ["brick", 0, 1, 1, 3, 0], ["brick", 0, 1, 2, 3, 0], ["brick", 0, 1, 3, 3, 0], ["brick", 0, 1, 4, 3, 0], ["brick", 0, 1, 5, 3, 0], ["brick", 0, 1, 6, 3, 0], ["brick", 0, 1, 7, 3, 0], ["brick", 0, 2, 0, 3, 0], ["brick", 0, 2, 1, 3, 0], ["brick", 0, 2, 2, 3, 0], ["brick", 0, 2, 5, 3, 0], ["brick", 0, 2, 6, 3, 0], ["brick", 0, 2, 7, 3, 0], ["brick", 0, 3, 0, 3, 0], ["brick", 0, 3, 1, 3, 0], ["brick", 0, 3, 2, 3, 0], ["brick", 0, 3, 5, 3, 0], ["brick", 0, 3, 6, 3, 0], ["brick", 0, 3, 7, 3, 0], ["brick", 0, 4, 0, 3, 0], ["brick", 0, 4, 1, 3, 0], ["brick", 0, 4, 2, 3, 0], ["brick", 0, 4, 5, 3, 0], ["brick", 0, 4, 6, 3, 0], ["brick", 0, 4, 7, 3, 0], ["brick", 0, 5, 0, 3, 0], ["brick", 0, 5, 1, 3, 0], ["brick", 0, 5, 2, 3, 0], ["brick", 0, 5, 3, 3, 0], ["brick", 0, 5, 4, 3, 0], ["brick", 0, 5, 5, 3, 0], ["brick", 0, 5, 6, 3, 0], ["brick", 0, 5, 7, 3, 0], ["stud", 0, 0, 0, 0, 0], ["stud", 0, 0, 1, 0, 0], ["stud", 0, 0, 2, 0, 0], ["stud", 0, 0, 3, 0, 0], ["stud", 0, 0, 4, 0, 0], ["stud", 0, 0, 5, 0, 0], ["stud", 0, 0, 6, 0, 0], ["stud", 0, 0, 7, 0, 0], ["rafter", 0, 0, 0, 0, 0], ["rafter", 0, 0, 1, 0, 0], ["rafter", 0, 0, 2, 1, 0], ["rafter", 0, 0, 3, 1, 0], ["shingle", 0, 0, 0, 0, 0], ["shingle", 1, 0, 0, 0, 0], ["shingle", 2, 0, 0, 0, 0], ["shingle", 3, 0, 0, 0, 0], ["shingle", 0, 1, 0, 0, 0], ["shingle", 1, 1, 0, 0, 0], ["shingle", 2, 1, 0, 0, 0], ["shingle", 3, 1, 0, 0, 0], ["shingle", 0, 0, 0, 1, 0], ["shingle", 1, 0, 0, 1, 0], ["shingle", 2, 0, 0, 1, 0], ["shingle", 3, 0, 0, 1, 0], ["shingle", 0, 1, 0, 1, 0], ["shingle", 1, 1, 0, 1, 0], ["shingle", 2, 1, 0, 1, 0], ["shingle", 3, 1, 0, 1, 0], ["doorframe", 0, 0, 0, 0, 0], ["door", 0, 0, 0, 0, 0], ["winframe", 0, 0, 0, 1, 0], ["winframe", 0, 0, 0, 3, 0], ["pane", 0, 0, 0, 1, 0], ["pane", 0, 0, 0, 3, 0], ["paint", 0, 0, 0, 0, 1], ["paint", 0, 0, 0, 1, 1], ["paint", 0, 0, 0, 2, 1], ["paint", 0, 0, 0, 3, 1], ["sofa", 3, 0, 3, 0, 0], ["table", 4, 0, 4, 0, 0], ["plant", 2, 0, 4, 0, 0], ["winframe", 0, 0, 0, 0, 0], ["pane", 0, 0, 0, 0, 0]], "stock": {}, "goals": {"marked": 1, "slab": 1, "course": 1, "walls": 1, "rafters": 1, "roof": 1, "openings": 1, "glaze": 1, "paint": 1}, "upgrades": {}, "tipsSeen": {}, "legacyHouse": false, "doneCutSeen": true}));
    localStorage.setItem('rubloxAdventV1', JSON.stringify({v: 1, opened: {'2026': [2, 5, 25]}, coins: {}, closet: [], furn: ['advtree', 'advwreath', 'advstar']}));
  });
  await page.reload(); await page.waitForSelector('#grid .card');
  const nm = await page.$('#nameIn'); if (nm && await nm.isVisible()){ await page.fill('#nameIn', 'Tessa'); await page.click('#nameOk'); }
  if (how === 'pad') await page.evaluate(() => __pad.connect());
  const tapOrClick = async sel => { if (how === 'mobile') await page.locator(sel).tap(); else await page.locator(sel).click(); };
  const padPress = async i => { await page.evaluate(i => __pad.set(i, 1), i); await wait(150); await page.evaluate(i => __pad.set(i, 0), i); await wait(350); };
  const hideHints = () => page.evaluate(() => { if (!document.getElementById('dh2Hide')){ const st = document.createElement('style'); st.id = 'dh2Hide'; st.textContent = '#oTip,#oBanner,#dhGuide,#dhBar,#dhAct,.dhguide{display:none !important}'; document.head.appendChild(st); } ['#oTip', '#oBanner', '#dhGuide', '#dhBar', '#dhAct'].forEach(q => { const e = document.querySelector(q); if (e) e.style.setProperty('display', 'none', 'important'); }); [...document.querySelectorAll('body *')].forEach(e => { if (/Click the view to look around/.test(e.textContent || '') && ![...e.children].some(c => /Click the view/.test(c.textContent || ''))) e.style.visibility = 'hidden'; }); });

  // old save: a finished house with the classic furniture + an Advent Twinkle Tree and unlocked advent gifts
  await page.evaluate(() => {
    localStorage.setItem('rubloxDreamHouse', JSON.stringify({"ver": 7, "introSeen": true, "granted": true, "coins": 200, "likes": 0, "pieces": [["slab", 2, 0, 2, 0, 0], ["slab", 2, 0, 3, 0, 0], ["slab", 2, 0, 4, 0, 0], ["slab", 2, 0, 5, 0, 0], ["slab", 3, 0, 2, 0, 0], ["slab", 3, 0, 3, 0, 0], ["slab", 3, 0, 4, 0, 0], ["slab", 3, 0, 5, 0, 0], ["slab", 4, 0, 2, 0, 0], ["slab", 4, 0, 3, 0, 0], ["slab", 4, 0, 4, 0, 0], ["slab", 4, 0, 5, 0, 0], ["slab", 5, 0, 2, 0, 0], ["slab", 5, 0, 3, 0, 0], ["slab", 5, 0, 4, 0, 0], ["slab", 5, 0, 5, 0, 0], ["brick", 0, 0, 0, 0, 0], ["brick", 0, 0, 1, 0, 0], ["brick", 0, 0, 2, 0, 0], ["brick", 0, 0, 3, 0, 0], ["brick", 0, 0, 6, 0, 0], ["brick", 0, 0, 7, 0, 0], ["brick", 0, 0, 8, 0, 0], ["brick", 0, 0, 9, 0, 0], ["brick", 0, 1, 0, 0, 0], ["brick", 0, 1, 1, 0, 0], ["brick", 0, 1, 2, 0, 0], ["brick", 0, 1, 3, 0, 0], ["brick", 0, 1, 6, 0, 0], ["brick", 0, 1, 7, 0, 0], ["brick", 0, 1, 8, 0, 0], ["brick", 0, 1, 9, 0, 0], ["brick", 0, 2, 0, 0, 0], ["brick", 0, 2, 1, 0, 0], ["brick", 0, 2, 2, 0, 0], ["brick", 0, 2, 3, 0, 0], ["brick", 0, 2, 6, 0, 0], ["brick", 0, 2, 9, 0, 0], ["brick", 0, 3, 0, 0, 0], ["brick", 0, 3, 1, 0, 0], ["brick", 0, 3, 2, 0, 0], ["brick", 0, 3, 3, 0, 0], ["brick", 0, 3, 6, 0, 0], ["brick", 0, 3, 9, 0, 0], ["brick", 0, 4, 0, 0, 0], ["brick", 0, 4, 1, 0, 0], ["brick", 0, 4, 2, 0, 0], ["brick", 0, 4, 3, 0, 0], ["brick", 0, 4, 6, 0, 0], ["brick", 0, 4, 9, 0, 0], ["brick", 0, 5, 0, 0, 0], ["brick", 0, 5, 1, 0, 0], ["brick", 0, 5, 2, 0, 0], ["brick", 0, 5, 3, 0, 0], ["brick", 0, 5, 4, 0, 0], ["brick", 0, 5, 5, 0, 0], ["brick", 0, 5, 6, 0, 0], ["brick", 0, 5, 7, 0, 0], ["brick", 0, 5, 8, 0, 0], ["brick", 0, 5, 9, 0, 0], ["brick", 0, 0, 0, 1, 0], ["brick", 0, 0, 1, 1, 0], ["brick", 0, 0, 2, 1, 0], ["brick", 0, 0, 3, 1, 0], ["brick", 0, 0, 4, 1, 0], ["brick", 0, 0, 5, 1, 0], ["brick", 0, 0, 6, 1, 0], ["brick", 0, 0, 7, 1, 0], ["brick", 0, 1, 0, 1, 0], ["brick", 0, 1, 1, 1, 0], ["brick", 0, 1, 2, 1, 0], ["brick", 0, 1, 3, 1, 0], ["brick", 0, 1, 4, 1, 0], ["brick", 0, 1, 5, 1, 0], ["brick", 0, 1, 6, 1, 0], ["brick", 0, 1, 7, 1, 0], ["brick", 0, 2, 0, 1, 0], ["brick", 0, 2, 1, 1, 0], ["brick", 0, 2, 2, 1, 0], ["brick", 0, 2, 5, 1, 0], ["brick", 0, 2, 6, 1, 0], ["brick", 0, 2, 7, 1, 0], ["brick", 0, 3, 0, 1, 0], ["brick", 0, 3, 1, 1, 0], ["brick", 0, 3, 2, 1, 0], ["brick", 0, 3, 5, 1, 0], ["brick", 0, 3, 6, 1, 0], ["brick", 0, 3, 7, 1, 0], ["brick", 0, 4, 0, 1, 0], ["brick", 0, 4, 1, 1, 0], ["brick", 0, 4, 2, 1, 0], ["brick", 0, 4, 5, 1, 0], ["brick", 0, 4, 6, 1, 0], ["brick", 0, 4, 7, 1, 0], ["brick", 0, 5, 0, 1, 0], ["brick", 0, 5, 1, 1, 0], ["brick", 0, 5, 2, 1, 0], ["brick", 0, 5, 3, 1, 0], ["brick", 0, 5, 4, 1, 0], ["brick", 0, 5, 5, 1, 0], ["brick", 0, 5, 6, 1, 0], ["brick", 0, 5, 7, 1, 0], ["brick", 0, 0, 0, 2, 0], ["brick", 0, 0, 1, 2, 0], ["brick", 0, 0, 2, 2, 0], ["brick", 0, 0, 3, 2, 0], ["brick", 0, 0, 4, 2, 0], ["brick", 0, 0, 5, 2, 0], ["brick", 0, 0, 6, 2, 0], ["brick", 0, 0, 7, 2, 0], ["brick", 0, 0, 8, 2, 0], ["brick", 0, 0, 9, 2, 0], ["brick", 0, 1, 0, 2, 0], ["brick", 0, 1, 1, 2, 0], ["brick", 0, 1, 2, 2, 0], ["brick", 0, 1, 3, 2, 0], ["brick", 0, 1, 4, 2, 0], ["brick", 0, 1, 5, 2, 0], ["brick", 0, 1, 6, 2, 0], ["brick", 0, 1, 7, 2, 0], ["brick", 0, 1, 8, 2, 0], ["brick", 0, 1, 9, 2, 0], ["brick", 0, 2, 0, 2, 0], ["brick", 0, 2, 1, 2, 0], ["brick", 0, 2, 2, 2, 0], ["brick", 0, 2, 3, 2, 0], ["brick", 0, 2, 4, 2, 0], ["brick", 0, 2, 5, 2, 0], ["brick", 0, 2, 6, 2, 0], ["brick", 0, 2, 7, 2, 0], ["brick", 0, 2, 8, 2, 0], ["brick", 0, 2, 9, 2, 0], ["brick", 0, 3, 0, 2, 0], ["brick", 0, 3, 1, 2, 0], ["brick", 0, 3, 2, 2, 0], ["brick", 0, 3, 3, 2, 0], ["brick", 0, 3, 4, 2, 0], ["brick", 0, 3, 5, 2, 0], ["brick", 0, 3, 6, 2, 0], ["brick", 0, 3, 7, 2, 0], ["brick", 0, 3, 8, 2, 0], ["brick", 0, 3, 9, 2, 0], ["brick", 0, 4, 0, 2, 0], ["brick", 0, 4, 1, 2, 0], ["brick", 0, 4, 2, 2, 0], ["brick", 0, 4, 3, 2, 0], ["brick", 0, 4, 4, 2, 0], ["brick", 0, 4, 5, 2, 0], ["brick", 0, 4, 6, 2, 0], ["brick", 0, 4, 7, 2, 0], ["brick", 0, 4, 8, 2, 0], ["brick", 0, 4, 9, 2, 0], ["brick", 0, 5, 0, 2, 0], ["brick", 0, 5, 1, 2, 0], ["brick", 0, 5, 2, 2, 0], ["brick", 0, 5, 3, 2, 0], ["brick", 0, 5, 4, 2, 0], ["brick", 0, 5, 5, 2, 0], ["brick", 0, 5, 6, 2, 0], ["brick", 0, 5, 7, 2, 0], ["brick", 0, 5, 8, 2, 0], ["brick", 0, 5, 9, 2, 0], ["brick", 0, 0, 0, 3, 0], ["brick", 0, 0, 1, 3, 0], ["brick", 0, 0, 2, 3, 0], ["brick", 0, 0, 3, 3, 0], ["brick", 0, 0, 4, 3, 0], ["brick", 0, 0, 5, 3, 0], ["brick", 0, 0, 6, 3, 0], ["brick", 0, 0, 7, 3, 0], ["brick", 0, 1, 0, 3, 0], ["brick", 0, 1, 1, 3, 0], ["brick", 0, 1, 2, 3, 0], ["brick", 0, 1, 3, 3, 0], ["brick", 0, 1, 4, 3, 0], ["brick", 0, 1, 5, 3, 0], ["brick", 0, 1, 6, 3, 0], ["brick", 0, 1, 7, 3, 0], ["brick", 0, 2, 0, 3, 0], ["brick", 0, 2, 1, 3, 0], ["brick", 0, 2, 2, 3, 0], ["brick", 0, 2, 5, 3, 0], ["brick", 0, 2, 6, 3, 0], ["brick", 0, 2, 7, 3, 0], ["brick", 0, 3, 0, 3, 0], ["brick", 0, 3, 1, 3, 0], ["brick", 0, 3, 2, 3, 0], ["brick", 0, 3, 5, 3, 0], ["brick", 0, 3, 6, 3, 0], ["brick", 0, 3, 7, 3, 0], ["brick", 0, 4, 0, 3, 0], ["brick", 0, 4, 1, 3, 0], ["brick", 0, 4, 2, 3, 0], ["brick", 0, 4, 5, 3, 0], ["brick", 0, 4, 6, 3, 0], ["brick", 0, 4, 7, 3, 0], ["brick", 0, 5, 0, 3, 0], ["brick", 0, 5, 1, 3, 0], ["brick", 0, 5, 2, 3, 0], ["brick", 0, 5, 3, 3, 0], ["brick", 0, 5, 4, 3, 0], ["brick", 0, 5, 5, 3, 0], ["brick", 0, 5, 6, 3, 0], ["brick", 0, 5, 7, 3, 0], ["stud", 0, 0, 0, 0, 0], ["stud", 0, 0, 1, 0, 0], ["stud", 0, 0, 2, 0, 0], ["stud", 0, 0, 3, 0, 0], ["stud", 0, 0, 4, 0, 0], ["stud", 0, 0, 5, 0, 0], ["stud", 0, 0, 6, 0, 0], ["stud", 0, 0, 7, 0, 0], ["rafter", 0, 0, 0, 0, 0], ["rafter", 0, 0, 1, 0, 0], ["rafter", 0, 0, 2, 1, 0], ["rafter", 0, 0, 3, 1, 0], ["shingle", 0, 0, 0, 0, 0], ["shingle", 1, 0, 0, 0, 0], ["shingle", 2, 0, 0, 0, 0], ["shingle", 3, 0, 0, 0, 0], ["shingle", 0, 1, 0, 0, 0], ["shingle", 1, 1, 0, 0, 0], ["shingle", 2, 1, 0, 0, 0], ["shingle", 3, 1, 0, 0, 0], ["shingle", 0, 0, 0, 1, 0], ["shingle", 1, 0, 0, 1, 0], ["shingle", 2, 0, 0, 1, 0], ["shingle", 3, 0, 0, 1, 0], ["shingle", 0, 1, 0, 1, 0], ["shingle", 1, 1, 0, 1, 0], ["shingle", 2, 1, 0, 1, 0], ["shingle", 3, 1, 0, 1, 0], ["doorframe", 0, 0, 0, 0, 0], ["door", 0, 0, 0, 0, 0], ["winframe", 0, 0, 0, 1, 0], ["winframe", 0, 0, 0, 3, 0], ["pane", 0, 0, 0, 1, 0], ["pane", 0, 0, 0, 3, 0], ["paint", 0, 0, 0, 0, 1], ["paint", 0, 0, 0, 1, 1], ["paint", 0, 0, 0, 2, 1], ["paint", 0, 0, 0, 3, 1], ["sofa", 3, 0, 3, 0, 0], ["table", 4, 0, 4, 0, 0], ["plant", 2, 0, 4, 0, 0], ["winframe", 0, 0, 0, 0, 0], ["pane", 0, 0, 0, 0, 0]], "stock": {}, "goals": {"marked": 1, "slab": 1, "course": 1, "walls": 1, "rafters": 1, "roof": 1, "openings": 1, "glaze": 1, "paint": 1}, "upgrades": {}, "tipsSeen": {}, "legacyHouse": false, "doneCutSeen": true}));
    localStorage.setItem('rubloxAdventV1', JSON.stringify({v: 1, opened: {'2026': [2, 5, 25]}, coins: {}, closet: [], furn: ['advtree', 'advwreath', 'advstar']}));
  });
  await page.evaluate(() => Obby.play('dreamhouse')); await wait(1500);
  await page.evaluate(() => obbyDebug.skipDhIntro()); await wait(600);
  for (let i = 0; i < 4; i++){ await page.evaluate(() => { const b = document.querySelector('#dhTipX'); if (b && b.offsetParent) b.click(); }); await wait(200); }

  // open the Furniture Store (shop button from the build bar)
  await page.evaluate(() => document.getElementById('dhShopBtn').click()); await wait(500);
  const shop = await page.evaluate(() => [...document.querySelectorAll('#dhShop [data-dhbuy]')].map(b => ({id: b.dataset.dhbuy, t: b.textContent.trim()})));
  const ids = shop.map(s => s.id);
  chk('Furniture Store lists all 13 new pieces', NEW.every(id => ids.includes(id)), ids);
  chk('old furniture still listed (sofa, bed, jukebox, globe shelf)', ['sofa','bed','jukebox','globeshelf'].every(id => ids.includes(id)), ids);
  chk('Advent gifts still follow the calendar: opened tree/wreath/star listed, unopened gingerbread hidden', ids.includes('advtree') && ids.includes('advwreath') && ids.includes('advstar') && !ids.includes('advginger'), ids);
  chk('new pieces show coin prices', NEW.every(id => /\d+🪙/.test((shop.find(s => s.id === id) || {}).t || '')), shop.filter(s => NEW.includes(s.id)));
  await page.locator('#dhShop .dhsbox').evaluate(el => { el.scrollTop = 0; });
  await page.screenshot({path: SHOTS + '/' + how + '-store-top.png'});
  await hideHints(); await page.locator('#dhShop .dhsbox').evaluate(el => { const it = el.querySelector('[data-dhbuy="nfcanopybed"]'); el.scrollTop = it.offsetTop - el.offsetTop - 60; }); await wait(300);
  await page.screenshot({path: SHOTS + '/' + how + '-store-new.png'});

  // not enough coins -> cannot buy
  const poor = await page.evaluate(() => { dh.bank = 3; return null; });
  await tapOrClick('#dhShop [data-dhbuy="nfcanopybed"]'); await wait(300);
  chk('cannot buy the 14-coin canopy bed with only 3 coins', await page.evaluate(() => ((dh.stock.nfcanopybed|0) + (dh.carry && dh.carry.id === 'nfcanopybed' ? 1 : 0)) === 0 && dh.bank === 3), await page.evaluate(() => ({bank: dh.bank, stock: dh.stock.nfcanopybed, carry: dh.carry})));

  // give bank coins and buy every new piece
  await page.evaluate(() => { dh.bank = 200; });
  const bank0 = await page.evaluate(() => dh.bank);
  for (const id of NEW){ await page.locator('#dhShop [data-dhbuy="' + id + '"]').scrollIntoViewIfNeeded(); await tapOrClick('#dhShop [data-dhbuy="' + id + '"]'); await wait(150); }
  const bought = await page.evaluate(NEW => { const have = id => (dh.stock[id]|0) + (dh.carry && dh.carry.id === id ? (dh.carry.n|0 || 1) : 0) + (dh.bag && dh.bag.id === id ? (dh.bag.n|0) : 0); return {counts: NEW.map(have), bank: dh.bank}; }, NEW);
  const totalCost = 14+7+5+6+4+10+8+9+6+8+4+9+10;
  chk('buying all 13 new pieces puts one of each in stock and charges exactly their prices (' + totalCost + ')', bought.counts.every(n => n === 1) && bought.bank === bank0 - totalCost, bought);

  // close store
  if (how === 'pad'){ await padPress(1); if (await page.evaluate(() => dh.shopOpen)) await padPress(1); } else await tapOrClick('#dhShopX');
  await wait(300);
  chk('store closes', await page.evaluate(() => !dh.shopOpen));

  // place the pieces through the real placement path: hold each from stock, aim at a free floor tile inside, place
  const placed = [];
  for (let i = 0; i < NEW.length; i++){
    const id = NEW[i];
    const res = await page.evaluate(async ({id, i}) => {
      const plot = dh.mine;
      if (dh.carry && dh.carry.id !== id){ dh.stock[dh.carry.id] = (dh.stock[dh.carry.id]|0) + (dh.carry.n|0 || 1); dh.carry = null; }
      if (dh.bag && dh.bag.id !== id){ dh.stock[dh.bag.id] = (dh.stock[dh.bag.id]|0) + (dh.bag.n|0); dh.bag = null; }
      if (!dh.carry || dh.carry.id !== id){ dh.stock[id] = (dh.stock[id]|0) - 1; dh.carry = {id, n: 1}; }
      const before = (dh.stock[id]|0) + (dh.carry && dh.carry.id === id ? 1 : 0);
      // interior floor cells of the 4x4 house
      const cand = []; for (let ix = 2; ix <= 5; ix++) for (let iz = 2; iz <= 5; iz++) cand.push([ix, iz]);
      const free = cand.filter(([ix, iz]) => !(dh.pieces[plot] || []).some(a => (a[1]|0) === ix && (a[3]|0) === iz && !['slab','mark','trench','wet'].includes(a[0])));
      const [ix, iz] = free[0];
      // stand just outside the cell, look at it
      const si = dh.pieces[plot].findIndex(a => a[0] === 'slab' && (a[1]|0) === ix && (a[3]|0) === iz); const w = si >= 0 ? dh.meshes[plot][si].position : dh.meshes[plot][0].position;
      let ok = false;
      outer: for (const [cx, cz] of free){
        const si2 = dh.pieces[plot].findIndex(a => a[0] === 'slab' && (a[1]|0) === cx && (a[3]|0) === cz);
        const c = dh.meshes[plot][si2].position;
        for (const [dx, dz] of [[0, 1.3], [0, -1.3], [1.3, 0], [-1.3, 0], [0, 2.2], [0, -2.2]]){
          obbyDebug.dhTo(c.x + dx, c.z + dz);
          await new Promise(r => setTimeout(r, 200));
          try { ok = obbyDebug.dhPlace(); } catch (e){ return {id, err: String(e)}; }
          if (dh.pieces[plot].some(a => a[0] === id)) break outer;
        }
      }
      const rec = dh.pieces[plot].find(a => a[0] === id);
      const mesh = rec && dh.meshes[plot][dh.pieces[plot].indexOf(rec)];
      let n = 0; if (mesh) mesh.traverse(o => { if (o.isMesh && o.visible) n++; });
      const after = (dh.stock[id]|0) + (dh.carry && dh.carry.id === id ? 1 : 0);
      return {id, ok: !!rec, placedOk: ok, meshes: n, before, after, cell: rec && [rec[1], rec[3]]};
    }, {id, i});
    placed.push(res);
    if (i === 0) console.log('DBG', JSON.stringify(await page.evaluate(() => ({carry: dh.carry, bag: dh.bag, stock: dh.stock.nfcanopybed, tool: dh.tool, job: dh.job, intro: !!dh.intro, shop: dh.shopOpen, banner: [...document.querySelectorAll('[id*=anner],[class*=anner],[class*=toast]')].map(e => e.id + '.' + e.className + ':' + e.textContent.trim().slice(0,120))}))));
  }
  chk('every new piece builds a visible 3D model', placed.every(p => p.ok && p.meshes >= 2), placed);
  chk('placing a new piece uses it up from your hands/stock (no free duplicates)', placed.every(p => p.ok && p.after === p.before - 1), placed.map(p => [p.id, p.before, p.after, p.placedOk]));
  const ys = await page.evaluate(() => { const plot = dh.mine; const m = id => { const i = dh.pieces[plot].findIndex(a => a[0] === id); return i < 0 ? null : dh.meshes[plot][i].position.y; }; return {sofa: m('sofa'), bed: m('nfcanopybed'), rug: m('nfflakerug')}; });
  chk('new pieces sit on the slab like the existing furniture', ys.bed != null && ys.bed === ys.sofa && ys.rug === ys.sofa, ys);

  // arrange a cozy room for screenshots: move the new pieces onto a tidy grid inside the house
  await page.evaluate(NEW => {
    const plot = dh.mine;
    const spots = [[2,2],[3,2],[4,2],[5,2],[2,3],[5,3],[2,5],[3,5],[4,5],[5,5],[3,4],[4,3],[2,4]];
    NEW.forEach((id, i) => {
      const idx = dh.pieces[plot].findIndex(a => a[0] === id); if (idx < 0) return;
      const key = dh.pieces[plot][idx];
      const m = dh.meshes[plot][idx]; if (m && m.parent) m.parent.remove(m);
      dh.pieces[plot].splice(idx, 1); dh.meshes[plot].splice(idx, 1);
    });
    // clear old furniture that would overlap the grid
    for (let k = dh.pieces[plot].length - 1; k >= 0; k--){ if (['sofa','table','plant'].includes(dh.pieces[plot][k][0])){ const m = dh.meshes[plot][k]; if (m && m.parent) m.parent.remove(m); dh.pieces[plot].splice(k, 1); dh.meshes[plot].splice(k, 1); } }
    NEW.forEach((id, i) => { const [ix, iz] = spots[i]; window.dhPut(plot, [id, ix, 0, iz, iz <= 2 ? 0 : 2, 0], true); });
    window.dhSave();
  }, NEW);
  const room = async (tag) => {
    for (const [name, pos, yaw, pitch] of [['look-negz', [0, 2.2], 0, -0.45], ['look-posz', [0, -2.2], Math.PI, -0.45], ['look-negx', [2.2, 0], Math.PI / 2, -0.45], ['look-posx', [-2.2, 0], -Math.PI / 2, -0.45]]){
      await page.evaluate(([pos, yaw, pitch]) => { obbyDebug.dhTo(pos[0], pos[1]); if (window.cam){ window.cam.yaw = yaw; window.cam.pitch = pitch; } }, [pos, yaw, pitch]);
      await wait(500); await hideHints();
      await page.screenshot({path: SHOTS + '/' + how + '-' + tag + '-' + name + '.png'});
    }
  };
  await room('arranged');
  // close-ups: a few pieces at a time in the middle of the room
  const groups = [['nfcanopybed', 'nfmoonlamp', 'nffern', 'nfminitree'], ['nfcubby', 'nfdesk', 'nfbench', 'nfbasket'], ['nfflakerug', 'nfchest', 'nfnightstand', 'nfbeanbag']];
  for (let gi = 0; gi < groups.length; gi++){
    await page.evaluate(({NEW, g}) => {
      const plot = dh.mine;
      for (let k = dh.pieces[plot].length - 1; k >= 0; k--){ if (NEW.includes(dh.pieces[plot][k][0])){ const m = dh.meshes[plot][k]; if (m && m.parent) m.parent.remove(m); dh.pieces[plot].splice(k, 1); dh.meshes[plot].splice(k, 1); } }
      const spots = [[3,3],[4,3],[3,4],[4,4]];
      g.forEach((id, i) => window.dhPut(plot, [id, spots[i][0], 0, spots[i][1], 2, 0], true));
    }, {NEW, g: groups[gi]});
    await page.evaluate(() => { obbyDebug.dhTo(0, -2.9); if (window.cam){ window.cam.yaw = Math.PI; window.cam.pitch = -0.38; } });
    await wait(500); await hideHints();
    await page.screenshot({path: SHOTS + '/' + how + '-closeup-' + (gi + 1) + '.png'});
  }
  // put them all back for the save/reload check
  await page.evaluate(NEW => {
    const plot = dh.mine;
    for (let k = dh.pieces[plot].length - 1; k >= 0; k--){ if (NEW.includes(dh.pieces[plot][k][0])){ const m = dh.meshes[plot][k]; if (m && m.parent) m.parent.remove(m); dh.pieces[plot].splice(k, 1); dh.meshes[plot].splice(k, 1); } }
    const spots = [[2,2],[3,2],[4,2],[5,2],[2,3],[5,3],[2,5],[3,5],[4,5],[5,5],[3,4],[4,3],[2,4]];
    NEW.forEach((id, i) => window.dhPut(plot, [id, spots[i][0], 0, spots[i][1], 2, 0], true));
    window.dhSave();
  }, NEW);


  await page.evaluate(() => window.dhSave());
  const saved = await page.evaluate(() => (JSON.parse(localStorage.getItem('rubloxDreamHouse') || '{}').pieces || []).map(a => a[0]));
  chk('placed new pieces are saved in the Dream House save', NEW.every(id => saved.includes(id)), saved.filter(x => /^nf/.test(x)));
  await page.screenshot({path: SHOTS + '/' + how + '-placed-debug.png'});
  await page.reload(); await page.waitForSelector('#grid .card');
  await page.evaluate(() => Obby.play('dreamhouse')); await wait(1500);
  await page.evaluate(() => obbyDebug.skipDhIntro()); await wait(500);
  const re = await page.evaluate(() => dh.pieces[dh.mine].map(a => a[0]));
  chk('after reload all new pieces are still in the house', NEW.every(id => re.includes(id)), re.filter(x => /^nf/.test(x)));

  // nice screenshot: arrange a cozy room shot
  const view = await page.evaluate(() => {
    const plot = dh.mine;
    const recs = dh.pieces[plot].filter(a => /^nf/.test(a[0]) || a[0] === 'advtree');
    const i0 = dh.pieces[plot].indexOf(recs[0]);
    const m = dh.meshes[plot][i0];
    return m ? {x: m.position.x, z: m.position.z} : null;
  });
  await hideHints();
  await page.screenshot({path: SHOTS + '/' + how + '-house-after-reload.png'});

  // multiplayer snapshot carries new furniture
  const wire = await page.evaluate(() => Object.values(JSON.parse(JSON.stringify(obbyDebug.dhWire())).plots).flat().map(a => a[0]));
  chk('friends visiting see the new furniture (snapshot carries it)', NEW.every(id => wire.includes(id)), wire.filter(x => /^nf/.test(x)));

  chk('no page errors', errs.length === 0, errs.slice(0, 3));
  const pass = results.filter(r => r.ok).length;
  console.log(how + ': ' + pass + '/' + results.length + ' passed');
  await browser.close(); if (server && server.close) server.close();
  process.exit(pass === results.length ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
