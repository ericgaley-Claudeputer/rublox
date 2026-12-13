#!/usr/bin/env node
// Playtest: Adopt a Pet 2 (Starbright Sanctuary).  node tests/playtest/adopt2.js [--mobile|--pad]
const path = require('path');
const fs = require('fs');
const L = require('./lib');
const how = process.argv.includes('--mobile') ? 'mobile' : process.argv.includes('--pad') ? 'pad' : 'desktop';
const SHOTS = process.env.SHOTS || '/workspace/rublox-shots/adopt2';
fs.mkdirSync(SHOTS, {recursive: true});
const results = [];
const chk = (name, ok, info) => { results.push({name, ok: !!ok}); console.log((ok ? '✅ ' : '❌ ') + name + (ok ? '' : ' ' + JSON.stringify(info || {}))); };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const {server, url} = await L.serve();
  const browser = await L.launch();
  const mk = async vp => {
    const opts = how === 'mobile' ? {viewport: vp || {width: 390, height: 844}, hasTouch: true, isMobile: !(vp && vp.width > vp.height), userAgent: L.devices['iPhone 12'].userAgent} : {viewport: {width: 1280, height: 800}};
    const ctx = await browser.newContext(opts);
    await ctx.addInitScript(() => { window.__ap2NoAuto = true; });   // headless GL is slow: keep the chosen quality steady
    if (how === 'pad') await ctx.addInitScript({path: path.join(__dirname, 'fakepad.js')});
    const page = await ctx.newPage(); const errs = []; L.watch(page, errs); return {ctx, page, errs};
  };
  const hub = async page => {
    await page.goto(url + '#rublox'); await page.waitForSelector('#grid .card');
    const nm = await page.$('#nameIn'); if (nm && await nm.isVisible()){ await page.fill('#nameIn', 'Tessa'); await page.click('#nameOk'); }
    if (how === 'pad') await page.evaluate(() => __pad.connect());
    await wait(400);
  };
  const tap = async (page, sel) => { if (how === 'mobile') await page.locator(sel).first().tap(); else await page.locator(sel).first().click(); };
  const padPress = async (page, i) => { await page.evaluate(i => __pad.set(i, 1), i); await wait(500); await page.evaluate(i => __pad.set(i, 0), i); await wait(500); };   // held longer: headless WebGL frames are slow
  const P = how;
  const {page, errs} = await mk();
  await hub(page);
  const card = page.locator('#grid .card[data-game="adopt2"]');
  chk('Adopt a Pet 2 card is on the Rublox games grid next to Adopt a Pet', await card.count() === 1 && await page.evaluate(() => { const c = [...document.querySelectorAll('#grid .card')].map(x => x.dataset.game); return c.indexOf('adopt2') === c.indexOf('pets') - 1; }));
  const before = await page.evaluate(() => ({coins, keys: Object.keys(localStorage).sort()}));
  if (how === 'pad'){ await page.evaluate(() => localStorage.setItem('adoptAPet2V1', JSON.stringify({settings: {q: 'smooth', auto: false}}))); await page.evaluate(() => Obby.play('adopt2')); } else await tap(page, '#grid .card[data-game="adopt2"] button');
  await page.waitForSelector('#ap2.show'); await wait(2500);
  const info = await page.evaluate(() => { const A = AP2.debug(), r = A.renderer; return {q: A.q, tm: r.toneMapping, sm: r.shadowMap.enabled, st: r.shadowMap.type, frames: r.info.render.frame, fog: !!A.scene.fog, lights: A.scene.children.filter(o => o.isLight).length}; });
  chk('own renderer: ACES filmic + shadows + fog + lights, rendering frames', info.tm === 4 && info.sm && info.fog && info.lights >= 3 && info.frames > 5, info);
  chk('quality: ' + (how === 'mobile' ? 'Smooth by default on phones' : how === 'pad' ? 'saved Smooth choice is used' : 'High/Ultra by default on desktop'), how === 'desktop' ? info.q !== 'smooth' : info.q === 'smooth', info);
  await page.screenshot({path: path.join(SHOTS, P + '-adopt2-meadow.png')});
  // adopt
  if (how === 'pad'){
    await padPress(page, 12); await padPress(page, 2);   // wake, then X = main action (meet the pets)
    chk('controller: X opens the adoption pens', await page.evaluate(() => document.getElementById('ap2Adopt').classList.contains('show')));
    await padPress(page, 0);
    chk('controller: A picks a pet', await page.evaluate(() => !!document.getElementById('ap2AdoptOk')));
    for (let i = 0; i < 8 && await page.evaluate(() => GP.focus) !== 'ap2AdoptOk'; i++) await padPress(page, 13);
    await padPress(page, 0);
  } else {
    await tap(page, '[data-act="adopt"]'); await wait(300);
    chk('adoption panel shows 3 pets with tiers', await page.locator('#ap2Adopt.show .ap2pc').count() === 3);
    await page.screenshot({path: path.join(SHOTS, P + '-adopt-panel.png')});
    await tap(page, '.ap2pc[data-pick]'); await wait(200);
    await tap(page, '.ap2chip'); await tap(page, '#ap2AdoptOk');
  }
  await wait(1800);
  let st = await page.evaluate(() => JSON.parse(localStorage.getItem('adoptAPet2V1')));
  chk('adopted a pet and saved it to adoptAPet2V1', st && st.pets.length === 1 && st.active === 0, st);
  chk('the new pet is in the 3D world', await page.evaluate(() => AP2.debug().pets.filter(Boolean).length === 1));
  await page.screenshot({path: path.join(SHOTS, P + '-adopted.png')});
  // care in each zone
  if (how === 'pad'){ await padPress(page, 5); await wait(1200); chk('controller: RB moves to the Grooming Spa', await page.evaluate(() => AP2.debug().zone === 'spa')); await padPress(page, 2); await wait(2400); }
  else { await tap(page, '.ap2zone[data-zone="spa"]'); await wait(1400); await tap(page, '[data-act="bath"]'); await wait(1000); await page.screenshot({path: path.join(SHOTS, P + '-pet-care.png')}); await wait(1800); }
  st = await page.evaluate(() => JSON.parse(localStorage.getItem('adoptAPet2V1')));
  chk('spa care adds friendship', st.pets[0].xp > 0, st.pets[0]);
  // force growth for the test (xp near Sprout) and feed in the cottage
  await page.evaluate(() => { const s = AP2.debug().s; s.pets[0].xp = 29; s.pets[0].needs.h = 20; });
  const c0 = await page.evaluate(() => coins);
  if (how === 'pad'){ for (let i = 0; i < 4 && await page.evaluate(() => AP2.debug().zone) !== 'cottage'; i++) await padPress(page, 5); await wait(1000); await padPress(page, 2); }
  else { await tap(page, '.ap2zone[data-zone="cottage"]'); await wait(1200); await tap(page, '[data-act="feed"]'); }
  await wait(2600);
  const c1 = await page.evaluate(() => coins);
  st = await page.evaluate(() => JSON.parse(localStorage.getItem('adoptAPet2V1')));
  chk('feeding grows Baby → Sprout and pays the stage coins via setCoins', st.pets[0].paid === 1 && c1 - c0 >= 10, {paid: st.pets[0].paid, d: c1 - c0, zone: await page.evaluate(() => AP2.debug().zone)});
  await page.screenshot({path: path.join(SHOTS, P + '-cottage-grow.png')});
  // dress up
  if (how === 'pad'){ await padPress(page, 3); chk('controller: Y opens Dress Up', await page.evaluate(() => document.getElementById('ap2Dress').classList.contains('show'))); await padPress(page, 0); await wait(400); }
  else { await tap(page, '[data-act="dress"]'); await wait(500); await tap(page, '.ap2acc[data-acc="bow"]'); await wait(300); await tap(page, '.ap2acc[data-acc="specs"]'); await wait(900); }
  st = await page.evaluate(() => JSON.parse(localStorage.getItem('adoptAPet2V1')));
  chk('dress-up puts an accessory on the pet', Object.keys(st.pets[0].acc).length >= 1, st.pets[0].acc);
  await page.screenshot({path: path.join(SHOTS, P + '-dress-up.png')});
  if (how === 'pad'){ await padPress(page, 1); chk('controller: B closes Dress Up', await page.evaluate(() => !document.getElementById('ap2Dress').classList.contains('show'))); }
  else await tap(page, '#ap2DressX');
  await wait(400);
  // fetch mini-game
  await page.evaluate(() => { AP2.zone('park'); AP2.debug().s.pets[0].needs.f = 20; });
  await wait(1200);
  if (how === 'pad'){ await padPress(page, 2); await wait(600); await padPress(page, 0); }
  else { await tap(page, '[data-act="fetch"]'); await wait(700); await tap(page, '#ap2GameGo'); }
  await wait(1400); await page.screenshot({path: path.join(SHOTS, P + '-fetch.png')}); await wait(1600);
  st = await page.evaluate(() => JSON.parse(localStorage.getItem('adoptAPet2V1')));
  chk('fetch mini-game fills Fun', st.pets[0].needs.f > 40, st.pets[0].needs);
  // lighting moods + quality
  for (const m of ['sunny', 'twilight', 'golden']){
    await page.evaluate(m => AP2.mood(m), m); await wait(900);
    await page.screenshot({path: path.join(SHOTS, P + '-mood-' + m + '.png')});
  }
  if (how !== 'pad'){ await tap(page, '#ap2SetBtn'); await wait(300); await tap(page, '[data-q="high"]'); await wait(1500); }
  else await page.evaluate(() => AP2.quality('high'));
  await wait(800);
  st = await page.evaluate(() => JSON.parse(localStorage.getItem('adoptAPet2V1')));
  chk('quality choice is saved and the renderer rebuilt', st.settings.q === 'high' && st.settings.auto === false && await page.evaluate(() => AP2.debug().q === 'high'));
  if (how !== 'pad'){ await page.screenshot({path: path.join(SHOTS, P + '-settings.png')}); await tap(page, '#ap2SetX'); }
  // other saves untouched
  const after = await page.evaluate(() => Object.keys(localStorage).sort());
  chk('only adds the new adoptAPet2V1 key (rubloxPets untouched)', after.filter(k => !before.keys.includes(k)).every(k => k === 'adoptAPet2V1' || /^rublox(Coins|Ach|Quest|Recent|Daily)/.test(k)) && !after.includes('rubloxPets'), after.filter(k => !before.keys.includes(k)));
  // close goes back to Rublox, lighting/renderer freed
  if (how === 'pad'){ for (let i = 0; i < 3 && await page.evaluate(() => AP2.isOpen); i++) await padPress(page, 1); } else await tap(page, '#ap2X');
  await wait(600);
  chk('✖ / B returns to Rublox and frees the renderer', await page.evaluate(() => !AP2.isOpen && !document.getElementById('ap2').classList.contains('show') && document.querySelector('#grid .card') && getComputedStyle(document.getElementById('ap2')).display === 'none'));
  // reopen keeps the pet
  await page.evaluate(() => Obby.play('adopt2')); await wait(1500);
  chk('reopening loads the saved pet', await page.evaluate(() => AP2.debug().s.pets.length === 1 && AP2.debug().pets.filter(Boolean).length === 1));
  await page.evaluate(() => AP2.close());
  chk('no page errors', errs.length === 0, errs.slice(0, 3));
  if (how === 'mobile'){
    const m2 = await mk({width: 844, height: 390});
    await hub(m2.page); await m2.page.evaluate(() => { localStorage.setItem('adoptAPet2V1', JSON.stringify({pets: [{k: 'fox', n: 'Nova', xp: 200}], active: 0})); Obby.play('adopt2'); }); await wait(2200);
    const clip = await m2.page.evaluate(() => [...document.querySelectorAll('#ap2 .ap2ui button')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect()).filter(r => r.left < 0 || r.top < 0 || r.right > innerWidth + .5 || r.bottom > innerHeight + .5).length);
    chk('landscape phone: no HUD button is clipped', clip === 0, {clip});
    await m2.page.screenshot({path: path.join(SHOTS, 'mobile-landscape-adopt2.png')});
    await m2.ctx.close();
  }
  const pass = results.filter(r => r.ok).length;
  console.log(how + ': ' + pass + '/' + results.length + ' passed');
  await browser.close(); server.close(); process.exit(pass === results.length ? 0 : 1);
})().catch(e => { console.error('CRASH', e); process.exit(2); });
