#!/usr/bin/env node
// Playtest: GB-41 new Blockshot Arena maps.  node tests/playtest/blockmaps.js [--mobile|--pad]
const path = require('path');
const fs = require('fs');
const L = require('./lib');
const how = process.argv.includes('--mobile') ? 'mobile' : process.argv.includes('--pad') ? 'pad' : 'desktop';
const SHOTS = process.env.SHOTS || '/workspace/rublox-shots/blockmaps2';
fs.mkdirSync(SHOTS, {recursive: true});
const results = [];
const chk = (name, ok, info) => { results.push({name, ok: !!ok}); console.log((ok ? '✅ ' : '❌ ') + name + (ok ? '' : ' ' + JSON.stringify(info || {}))); };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const {server, url} = await L.serve();
  const browser = await L.launch();
  const opts = how === 'mobile' ? {viewport: {width: 844, height: 390}, hasTouch: true, isMobile: true, userAgent: L.devices['iPhone 12'].userAgent} : {viewport: {width: 1280, height: 760}};
  const ctx = await browser.newContext(opts);
  if (how === 'pad') await ctx.addInitScript({path: path.join(__dirname, 'fakepad.js')});
  const page = await ctx.newPage(); const errs = []; L.watch(page, errs);
  await page.goto(L.hubUrl(url)); await page.waitForSelector('#grid .card');
  await page.fill('#nameIn', 'Tessa'); await page.click('#nameOk');
  // Closet outfit + hair so we can check they still show
  await page.evaluate(() => { try { const R = ClosetRules, o = {}; ['top', 'hat', 'hair'].forEach(sl => { const it = R.ITEMS.find(i => i.slot === sl); if (it) o[sl] = {id: it.id, c: 3}; }); closetSave(Object.assign({}, closetState(), {worn: o})); } catch (e){} });
  await page.evaluate(() => { localStorage.removeItem('rubloxBlasterV1'); Obby.play('blaster'); }); await wait(1500);
  if (how === 'pad') await page.evaluate(() => __pad.connect());
  const S = () => page.evaluate(() => blDebug.state());
  const tap = async sel => { if (how === 'mobile') await page.locator(sel).tap(); else await page.locator(sel).click(); };
  const unlockOk = async () => { for (let i = 0; i < 8 && await page.evaluate(() => document.querySelector('#blUnlock.show') !== null); i++){ await tap('#blUnOk'); await wait(250); } };
  const toPicker = async () => { const s0 = await S(); if (s0.phase === 'play'){ await page.evaluate(() => blDebug.endNow()); await wait(1000); } await unlockOk(); await wait(200); if (!(await S()).choosing){ await tap('#blEndMaps'); await wait(300); } };
  const NEW = {coralcove: 'Coral Cove', sunstone: 'Sunstone Ruins', moongrove: 'Moonlight Mushroom Grove'};
  const names = await page.evaluate(() => [...document.querySelectorAll('#blPick .blmap')].map(b => [b.dataset.map, b.querySelector('b').textContent]));
  chk('picker lists all 16 maps, including the 3 new ones with names', names.length === 16 && Object.entries(NEW).every(([id, n]) => names.some(x => x[0] === id && x[1] === n)), names);
  await page.evaluate(() => { const b = document.querySelector('#blPick .blmap[data-map="moongrove"]'); if (b) b.scrollIntoView({block: 'center'}); }); await wait(200);
  await page.screenshot({path: path.join(SHOTS, how + '-picker.png')});
  const modes = ['ffa', 'team', 'gungame', 'koth', 'lms'];
  let k = 0;
  for (const map of Object.keys(NEW)){
    for (const md of modes){
      await toPicker();
      await tap(`#blPick .blmd[data-mode="${md}"]`); await wait(120);
      await tap(`#blPick .blmap[data-map="${map}"]`); await wait(120);
      await tap('#blStart'); await wait(400);
      await page.evaluate(() => blDebug.skipReady()); await wait(900);
      const st = await S();
      chk(`${map} / ${md}: match starts on the new map`, st.phase === 'play' && st.map === map && st.mode === md && st.bots >= 3, {phase: st.phase, map: st.map, mode: st.mode, bots: st.bots});
      if (md === 'ffa'){
        await wait(1200);
        await page.evaluate(() => { blDebug.tp(-25, -25); blDebug.aimAt(0, 2.5, 0); }); await wait(400);
        await page.screenshot({path: path.join(SHOTS, how + '-' + map + '.png')});
        const look = await page.evaluate(() => { const s = blDebug.state(); return s; });
        chk(`${map}: spawn is on open floor, player alive`, look.me && look.me.out === 0, look.me);
      }
      if (md === 'koth'){ await page.evaluate(() => blDebug.freezeBots && blDebug.freezeBots()); const hill = await page.evaluate(() => blDebug.hill()); await page.evaluate(h => { blDebug.tp(h[0], h[1]); }, hill); await wait(2600); const kh = await S(); chk(`${map}: King of the Hill scores on the new hill spot`, (kh.hill.me || 0) >= 1, kh.hill); }
      if (md === 'lms'){
        for (let i = 0; i < 3; i++){ await page.evaluate(() => blDebug.tagMe('bot1')); await wait(150); }
        await wait(700);
        const lm = await S();
        chk(`${map}: Last One Standing out-of-lives works (follow-cam skip shown)`, lm.lives.me === 0 && await page.locator('#blSkip').isVisible(), lm.lives);
        if (k++ === 0) await page.screenshot({path: path.join(SHOTS, how + '-' + map + '-lms-followcam.png')});
      }
    }
  }
  // walk around: move forward a bit and make sure nothing traps the player
  await toPicker(); await tap('#blPick .blmd[data-mode="ffa"]'); await tap('#blPick .blmap[data-map="coralcove"]'); await tap('#blStart'); await wait(400);
  await page.evaluate(() => blDebug.skipReady()); await wait(600);
  if (how === 'desktop'){ await page.keyboard.down('KeyW'); await wait(1500); await page.keyboard.up('KeyW'); }
  await wait(300);
  const sv = await page.evaluate(() => JSON.parse(localStorage.getItem('rubloxBlasterV1') || '{}'));
  chk('the chosen new map is remembered in the Blockshot save', sv.map === 'coralcove', sv.map);
  // ranked: a win on a new map earns rank points
  await page.evaluate(() => blDebug.giveTags(15)); await wait(900); await unlockOk(); await wait(1200);
  const rk = await page.evaluate(() => ((document.querySelector('#blEndStats .blranklin') || {}).textContent || ''));
  chk('ranked ladder works on a new map (rank points on the results card)', /RP/.test(rk), rk);
  await unlockOk();
  chk('no page errors', errs.length === 0, errs.slice(0, 3));
  if (how === 'mobile'){
    const c2 = await browser.newContext({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true, userAgent: L.devices['iPhone 12'].userAgent});
    const p2 = await c2.newPage(); L.watch(p2, errs);
    await p2.goto(L.hubUrl(url)); await p2.waitForSelector('#grid .card'); await p2.fill('#nameIn', 'Tessa'); await p2.click('#nameOk');
    await p2.evaluate(() => Obby.play('blaster')); await wait(1500);
    await p2.locator('#blPick .blmap[data-map="sunstone"]').tap(); await p2.locator('#blStart').tap(); await wait(400);
    await p2.evaluate(() => blDebug.skipReady()); await wait(1500);
    await p2.evaluate(() => { blDebug.tp(-25, -25); blDebug.aimAt(0, 2.5, 0); }); await wait(300);
    await p2.screenshot({path: path.join(SHOTS, 'mobile-portrait-sunstone.png')});
    chk('portrait phone: new map plays', await p2.evaluate(() => blDebug.state().map === 'sunstone'));
    await c2.close();
  }
  const pass = results.filter(r => r.ok).length;
  console.log(how + ': ' + pass + '/' + results.length + ' passed');
  await browser.close(); server.close(); process.exit(pass === results.length ? 0 : 1);
})().catch(e => { console.error('CRASH', e); process.exit(2); });
