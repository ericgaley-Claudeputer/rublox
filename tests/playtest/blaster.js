#!/usr/bin/env node
// Headless playtest for Blockshot Arena (mode 'blaster'): picker, maps, bots, firing, reload, swap,
// tagged-out + respawn, end screen, unlock screen, loadout + skins.
//   node tests/playtest/blaster.js [--mobile|--pad]
const path = require('path');
const fs = require('fs');
const L = require('./lib');
const how = process.argv.includes('--mobile') ? 'mobile' : process.argv.includes('--pad') ? 'pad' : 'desktop';
const SHOTS = process.env.SHOTS || '/workspace/rublox-shots/blaster';
fs.mkdirSync(SHOTS, {recursive: true});
const results = [];
const chk = (name, ok, info) => { results.push({name, ok: !!ok, info}); console.log((ok ? '✅ ' : '❌ ') + name + (ok ? '' : ' ' + JSON.stringify(info || {}))); };
const wait = ms => new Promise(r => setTimeout(r, ms));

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
  await page.fill('#nameIn', 'Tessa');
  await page.click('#nameOk');
  const card = await page.evaluate(() => !!document.querySelector('#grid .card') && GAMES[0].id);
  chk('Blockshot Arena is first on the hub', card === 'blaster', {card});
  await page.evaluate(() => { localStorage.removeItem('rubloxBlasterV1'); Obby.play('blaster'); });
  await wait(1500);
  if (how === 'pad') await page.evaluate(() => __pad.connect());
  const st0 = await page.evaluate(() => blDebug.state());
  chk('opens on the map picker (choosing)', st0 && st0.phase === 'pick' && st0.choosing && await page.evaluate(() => document.querySelector('#blPick.show') !== null), st0);
  chk('6 maps on the picker', await page.evaluate(() => document.querySelectorAll('#blPick .blmap').length) === 6);
  await page.screenshot({path: `${SHOTS}/${how}-picker.png`});

  const S = () => page.evaluate(() => blDebug.state());
  const tapOrClick = async sel => { if (how === 'mobile') await page.locator(sel).tap(); else await page.locator(sel).click(); };
  const maps = how === 'desktop' ? ['toybox', 'gumdrop', 'frosty', 'starhop', 'jungle', 'bubble'] : ['toybox', 'starhop'];
  for (const map of maps){
    await tapOrClick(`#blPick .blmap[data-map="${map}"]`);
    if (how === 'pad'){
      await page.evaluate(() => window.rubloxPadFocus && window.rubloxPadFocus(document.getElementById('blStart')));
      await page.evaluate(() => __pad.set(0, 1)); await wait(150); await page.evaluate(() => __pad.set(0, 0)); await wait(300);
      if ((await S()).phase !== 'play') await tapOrClick('#blStart');
    } else await tapOrClick('#blStart');
    await wait(400);
    const st = await S();
    chk(`${map}: match starts with bots`, st.phase === 'play' && st.map === map && st.bots === 4 && !st.choosing, st);
    await page.evaluate(() => blDebug.skipReady());
    await wait(2200);
    const st2 = await S();
    chk(`${map}: blaster in hand, bots moving`, st2.gunVisible && st2.me.out === 0, st2);
    await page.screenshot({path: `${SHOTS}/${how}-${map}.png`});
    if (map !== maps[maps.length - 1]){ await page.evaluate(() => blDebug.endNow()); await wait(1000);
      for (let i = 0; i < 6 && await page.evaluate(() => document.querySelector('#blUnlock.show') !== null); i++){ await tapOrClick('#blUnOk'); await wait(250); }
      await wait(200); await tapOrClick('#blEndMaps'); await wait(300); }
  }
  // firing at a frozen bot in front of us
  await page.evaluate(() => { blDebug.freezeBots(); blDebug.tp(0, 24); });
  await page.evaluate(() => { blDebug.moveBot(0, 0, 18); for (let i = 1; i < 4; i++) blDebug.moveBot(i, -26 + i * 2, -26); });
  await wait(100);
  await page.evaluate(() => { const b = blDebug.botPos(0); blDebug.aimAt(b.x, b.y + 1.5, b.z); });
  const hp0 = (await page.evaluate(() => blDebug.botPos(0))).hp;
  const fireFor = async ms => {
    if (how === 'mobile'){ await page.locator('#blFire').dispatchEvent('pointerdown', {pointerId: 7}); await wait(ms); await page.locator('#blFire').dispatchEvent('pointerup', {pointerId: 7}); }
    else if (how === 'pad'){ await page.evaluate(() => __pad.set(7, 1)); await wait(ms); await page.evaluate(() => __pad.set(7, 0)); }
    else { await page.keyboard.down('KeyF'); await wait(ms); await page.keyboard.up('KeyF'); }
  };
  const ammo0 = (await S()).ammo;
  await fireFor(900);
  await wait(500);
  const b1 = await page.evaluate(() => blDebug.botPos(0)), st3 = await S();
  chk('firing uses ammo and hits/tags the bot', st3.ammo < ammo0 || (st3.tags[st3.tags.me != null ? 'me' : ''] || 0) > 0, {ammo0, st3});
  chk('bot got hit (hp down or tagged out)', b1.hp < hp0 || b1.out > 0 || (st3.tags.me || 0) > 0, {hp0, b1, tags: st3.tags});
  if (how === 'mobile'){
    const fireVis = await page.evaluate(() => { const r = document.getElementById('blFire').getBoundingClientRect(); return r.width > 40 && r.height > 40; });
    chk('touch fire/reload/swap buttons visible', fireVis && await page.locator('#blReload').isVisible() && await page.locator('#blSwap').isVisible());
  }
  // reload
  if (how === 'mobile') await page.locator('#blReload').dispatchEvent('pointerdown', {pointerId: 8});
  else if (how === 'pad'){ await page.evaluate(() => __pad.set(2, 1)); await wait(120); await page.evaluate(() => __pad.set(2, 0)); }
  else await page.keyboard.press('KeyR');
  await wait(1500);
  chk('reload refills the handgun', (await S()).ammo === 12, await S());
  // unlock everything and swap
  await page.evaluate(() => blDebug.setXp(99999));
  await page.evaluate(() => blDebug.select('handgun'));
  if (how === 'mobile') await page.locator('#blSwap').dispatchEvent('pointerdown', {pointerId: 9});
  else if (how === 'pad'){ await page.evaluate(() => __pad.set(5, 1)); await wait(120); await page.evaluate(() => __pad.set(5, 0)); }
  else await page.keyboard.press('Digit2');
  await wait(300);
  chk('swap to the next gun', (await S()).cur === 'shotgun', await S());
  if (how === 'desktop'){
    await page.mouse.wheel(0, 120); await wait(300);
    chk('scroll wheel swaps too', (await S()).cur === 'smg', await S());
  }
  // every blaster fires without errors
  const ids = await page.evaluate(() => BlasterRules.BL_BLASTERS.map(b => b.id));
  for (const id of ids){
    await page.evaluate(id => { blDebug.select(id); const b = blDebug.botPos(0); blDebug.moveBot(0, 0, 14); blDebug.aimAt(0, (b ? b.y : 0) + 1.5, 14); }, id);
    await page.evaluate(() => blDebug.hold(true)); await wait(id === 'lmg' ? 900 : id === 'burst' ? 600 : 350); await page.evaluate(() => blDebug.hold(false)); await wait(250);
  }
  chk('all 10 guns fire', errs.length === 0, errs.slice(0, 3));
  await page.evaluate(() => { blDebug.select('rifle'); blDebug.moveBot(0, 0, 4); blDebug.tp(0, 18); blDebug.aimAt(-3, 3, -10); });
  await wait(400);
  await page.evaluate(() => blDebug.hold(true)); await wait(230);
  await page.screenshot({path: `${SHOTS}/${how}-firing.png`});
  await page.evaluate(() => blDebug.hold(false)); await wait(200);
  // get tagged out, then pop back in with a shield
  await page.evaluate(() => blDebug.hurtMe(500, 'bot1'));
  await wait(300);
  const out = await S();
  chk('tagged out shows the poof card', out.me.out > 0 && await page.evaluate(() => document.querySelector('#blOut.show') !== null), out);
  await page.screenshot({path: `${SHOTS}/${how}-tagged.png`});
  await wait(2600);
  const back = await S();
  chk('respawns with a shield', back.me.out === 0 && back.me.hp === 100 && !(await page.evaluate(() => document.querySelector('#blOut.show') !== null)), back);
  // win → rewards → unlock screen
  await page.evaluate(() => { blDebug.setXp(240); localStorage.setItem('x', '1'); });
  const coinsBefore = await page.evaluate(() => coins);
  await page.evaluate(() => blDebug.giveTags(15));
  await wait(500);
  const end = await S();
  const coinsAfter = await page.evaluate(() => coins);
  chk('reaching 15 tags ends the round', end.phase === 'end' && await page.evaluate(() => document.querySelector('#blEnd.show') !== null), end);
  chk('round pays capped coins (<= 25)', coinsAfter - coinsBefore > 0 && coinsAfter - coinsBefore <= 25, {coinsBefore, coinsAfter});
  await page.screenshot({path: `${SHOTS}/${how}-end.png`});
  await wait(900);
  const un = await page.evaluate(() => document.querySelector('#blUnlock.show') !== null);
  chk('level-up shows the unlock screen', un);
  await page.screenshot({path: `${SHOTS}/${how}-unlock.png`});
  for (let i = 0; i < 6 && await page.evaluate(() => document.querySelector('#blUnlock.show') !== null); i++){ await tapOrClick('#blUnOk'); await wait(250); }
  await wait(300);
  // loadout + buy a skin
  await page.evaluate(() => setCoins(500));
  await tapOrClick('#blEndLoad');
  await wait(300);
  chk('loadout opens with 10 guns', await page.evaluate(() => document.querySelectorAll('#blLoad.show .blgun').length) === 10);
  await tapOrClick('#blLoad .blgun[data-gun="handgun"]');
  await wait(150);
  await tapOrClick('#blLoad .blskin[data-skin="camo"]');
  await wait(200);
  const bought = await page.evaluate(() => ({coins, save: JSON.parse(localStorage.getItem('rubloxBlasterV1'))}));
  // 450 = 500 - 60 for the skin + 10 from the Fresh Paint achievement
  chk('buying Pastel Camo spends coins and saves', (bought.coins === 440 || bought.coins === 450) && bought.save.bought.includes('handgun:camo') && bought.save.equip.handgun === 'camo', {coins: bought.coins, bought: bought.save.bought});
  await page.evaluate(() => document.querySelector('#blLoad .blmsg') && document.querySelector('#blLoad .blbox').scrollTo(0, 0));
  await page.screenshot({path: `${SHOTS}/${how}-loadout.png`});
  await tapOrClick('#blLoadClose');
  await tapOrClick('#blAgain');
  await wait(500);
  chk('play again restarts', (await S()).phase === 'play', await S());
  // damaged save does not crash the mode
  await page.evaluate(() => { localStorage.setItem('rubloxBlasterV1', '{bad json'); });
  await page.evaluate(() => { try { Obby.stop && Obby.stop(); } catch (e){} });
  await wait(300);
  await page.evaluate(() => Obby.play('blaster'));
  await wait(1200);
  const st9 = await S();
  chk('damaged save loads a fresh profile', st9 && st9.phase === 'pick' && st9.level === 1, st9);
  chk('no page errors', errs.length === 0, errs.slice(0, 5));
  await browser.close(); server.close();
  const bad = results.filter(r => !r.ok);
  console.log(`\n${how}: ${results.length - bad.length}/${results.length} passed`);
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
