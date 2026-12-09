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
  chk('10 maps on the picker', await page.evaluate(() => document.querySelectorAll('#blPick .blmap').length) === 10);
  chk('5 modes on the picker', await page.evaluate(() => document.querySelectorAll('#blPick .blmd').length) === 5);
  await page.screenshot({path: `${SHOTS}/${how}-picker.png`});

  const S = () => page.evaluate(() => blDebug.state());
  const tapOrClick = async sel => { if (how === 'mobile') await page.locator(sel).tap(); else await page.locator(sel).click(); };
  const maps = how === 'desktop' ? ['toybox', 'gumdrop', 'frosty', 'starhop', 'jungle', 'bubble', 'pizza', 'dino', 'castle', 'arcade'] : ['toybox', 'pizza', 'arcade'];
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
  await page.evaluate(() => { blDebug.setXp(240); blDebug.resetDay(); localStorage.setItem('x', '1'); });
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

  // ---------- v2: modes, outfits, emotes ----------
  const unlockOk = async () => { for (let i = 0; i < 8 && await page.evaluate(() => document.querySelector('#blUnlock.show') !== null); i++){ await tapOrClick('#blUnOk'); await wait(250); } };
  const toPicker = async () => { const s0 = await S(); if (s0.phase === 'play'){ await page.evaluate(() => blDebug.endNow()); await wait(1000); } await unlockOk(); await wait(200); await tapOrClick('#blEndMaps'); await wait(300); };
  const startMode = async (md, map) => {
    await tapOrClick(`#blPick .blmd[data-mode="${md}"]`); await wait(120);
    await tapOrClick(`#blPick .blmap[data-map="${map}"]`); await wait(120);
    await tapOrClick('#blStart'); await wait(400);
    await page.evaluate(() => blDebug.skipReady()); await wait(300);
  };
  const shown = sel => page.evaluate(s => document.querySelector(s) !== null, sel);
  // emote in the middle of a match (the selfie cam)
  await tapOrClick('#blEndMaps').catch(() => {});
  await toPicker();
  await startMode('ffa', 'castle');
  await page.evaluate(() => { blDebug.freezeBots(); blDebug.tp(6, 20); blDebug.aimAt(6, 1.5, 0); });
  await wait(300);
  await page.evaluate(() => blDebug.flash()); await wait(120);
  await page.screenshot({path: `${SHOTS}/${how}-flash-bright.png`});
  await wait(5000);
  if (how === 'mobile'){ chk('touch emote button visible', await page.locator('#blEmo').isVisible()); await page.locator('#blEmo').dispatchEvent('pointerdown', {pointerId: 11}); await page.locator('#blEmo').dispatchEvent('pointerup', {pointerId: 11}); }
  else if (how === 'pad'){ await page.evaluate(() => __pad.set(3, 1)); await wait(120); await page.evaluate(() => __pad.set(3, 0)); }
  else await page.keyboard.press('KeyG');
  await wait(700);
  const em = await S();
  chk('emote button plays your emote with the selfie cam', em.emo === 'dance' && em.showcase && !em.gunVisible, em);
  await page.screenshot({path: `${SHOTS}/${how}-emote-match.png`});
  await wait(2300);
  chk('emote ends and the gun comes back', !(await S()).emo && (await S()).gunVisible, await S());
  // Team Battle: bots fill both teams, no friendly fire, team score wins
  await toPicker();
  await startMode('team', 'pizza');
  const tm = await S();
  const bt = await page.evaluate(() => blDebug.botTeams());
  const reds = bt.filter(t => t === 'red').length + 1, blues = bt.filter(t => t === 'blue').length;
  chk('Team Battle: bots fill both teams evenly (3 v 3 on normal)', tm.mode === 'team' && tm.bots === 5 && tm.teams.me === 'red' && reds === 3 && blues === 3, {tm, bt});
  const mate = bt.indexOf('red'), foe = bt.indexOf('blue');
  await page.evaluate(m => { blDebug.freezeBots(); blDebug.tp(0, 24); blDebug.moveBot(m, 0, 18); blDebug.select('handgun'); }, mate);
  for (let i = 0; i < bt.length; i++) if (i !== mate) await page.evaluate(i => blDebug.moveBot(i, -26 + i * 2, -26), i);
  await wait(150);
  await page.evaluate(m => { const b = blDebug.botPos(m); blDebug.aimAt(b.x, b.y + 1.5, b.z); }, mate);
  const mateHp0 = await page.evaluate(m => blDebug.botHp(m), mate);
  await page.evaluate(() => blDebug.hold(true)); await wait(700); await page.evaluate(() => blDebug.hold(false)); await wait(400);
  chk('Team Battle: no friendly fire on a teammate', await page.evaluate(m => blDebug.botHp(m), mate) === mateHp0 && !(await S()).tags.me, {mateHp0});
  await page.screenshot({path: `${SHOTS}/${how}-team.png`});
  await page.evaluate(f => blDebug.tagBot(f), foe); await wait(100);
  chk('Team Battle: tagging the other team scores for Red', (await S()).ts.red === 1, (await S()).ts);
  await page.evaluate(() => blDebug.setTeamScore('red', 25)); await wait(500);
  const te = await S();
  chk('Team Battle: first team to 25 wins', te.phase === 'end' && /Red team wins/.test(await page.evaluate(() => document.getElementById('blEndTitle').textContent)), te);
  await wait(1200);
  chk('results screen shows your outfit doing your emote', (await S()).showcase, await S());
  await page.screenshot({path: `${SHOTS}/${how}-team-win.png`});
  // Gun Game
  await toPicker();
  await startMode('gungame', 'dino');
  chk('Gun Game: starts on the SMG', (await S()).cur === 'smg', await S());
  await page.evaluate(() => blDebug.tagBot(0)); await wait(200);
  chk('Gun Game: a tag moves you to the next gun', (await S()).cur === 'rifle' && (await S()).gg.me === 1, await S());
  if (how === 'desktop'){ await page.keyboard.press('KeyE'); await wait(200); chk('Gun Game: swapping is locked', (await S()).cur === 'rifle', await S()); }
  await page.screenshot({path: `${SHOTS}/${how}-gungame.png`});
  await page.evaluate(() => blDebug.setGun(9)); await wait(100);
  await page.evaluate(() => blDebug.tagBot(1)); await wait(500);
  const gge = await S();
  chk('Gun Game: a tag with the last gun wins', gge.phase === 'end' && /win/.test(await page.evaluate(() => document.getElementById('blEndTitle').textContent)), gge);
  // King of the Hill
  await toPicker();
  await startMode('koth', 'castle');
  const hill = await page.evaluate(() => blDebug.hill());
  await page.evaluate(h => { blDebug.freezeBots(); for (let i = 0; i < 4; i++) blDebug.moveBot(i, -26 + i * 3, -26); blDebug.tp(h[0] + 1.5, h[1] + 1.5); }, hill);
  await wait(2600);
  const kh = await S();
  chk('King of the Hill: standing alone in the circle scores', (kh.hill.me || 0) >= 2 && kh.hillWho === 'me', kh);
  await page.evaluate(h => blDebug.aimAt(h[0] - 6, 1, h[1] - 6), hill); await wait(200);
  await page.screenshot({path: `${SHOTS}/${how}-koth.png`});
  await page.evaluate(h => blDebug.moveBot(0, h[0] - 1, h[1] - 1), hill); await wait(2200);
  const kc = await S();
  chk('King of the Hill: a contested hill scores nobody', kc.hillWho === '' && kc.hill.me <= kh.hill.me + 1, {kh: kh.hill, kc: kc.hill, who: kc.hillWho});
  // Last One Standing
  await toPicker();
  await startMode('lms', 'arcade');
  chk('Last One Standing: everyone starts with 3 lives', (await S()).lives.me === 3 && (await S()).lives.bot0 === 3, await S());
  for (let i = 0; i < 3; i++){ await page.evaluate(() => blDebug.tagMe('bot1')); await wait(150); }
  const lm = await S();
  chk('Last One Standing: out of lives = out for good, with a skip button', lm.lives.me === 0 && lm.me.out > 1000 && await page.locator('#blSkip').isVisible(), lm);
  await page.screenshot({path: `${SHOTS}/${how}-lms-out.png`});
  await tapOrClick('#blSkip'); await wait(500);
  const le = await S();
  chk('Last One Standing: skip goes to results and you rank below the bots still in', le.phase === 'end' && /came/.test(await page.evaluate(() => document.getElementById('blEndTitle').textContent)), le);
  await unlockOk();
  // outfits + emotes in the loadout
  await page.evaluate(() => setCoins(500));
  await tapOrClick('#blEndLoad'); await wait(300);
  await tapOrClick('#blLoad .bltab[data-tab="outfit"]'); await wait(200);
  chk('loadout lists 10 outfits', await page.evaluate(() => document.querySelectorAll('#blLoad .blcos').length) === 10);
  await tapOrClick('#blLoad .blcos[data-cos="chef"]'); await wait(200);
  const oc = await page.evaluate(() => ({coins, save: JSON.parse(localStorage.getItem('rubloxBlasterV1'))}));
  chk('buying the Pizza Chef outfit spends 80 coins and wears it', oc.coins === 420 && oc.save.ownOut.includes('chef') && oc.save.outfit === 'chef', {coins: oc.coins, ownOut: oc.save.ownOut, outfit: oc.save.outfit});
  await page.screenshot({path: `${SHOTS}/${how}-outfits.png`});
  await tapOrClick('#blLoad .bltab[data-tab="emote"]'); await wait(200);
  chk('loadout lists 8 emotes', await page.evaluate(() => document.querySelectorAll('#blLoad .blcos').length) === 8);
  await tapOrClick('#blLoad .blcos[data-cos="confetti"]'); await wait(200);
  const ec = await page.evaluate(() => ({coins, save: JSON.parse(localStorage.getItem('rubloxBlasterV1'))}));
  chk('buying the Confetti Cannon emote spends 60 coins and picks it', ec.coins === 360 && ec.save.ownEmo.includes('confetti') && ec.save.emote === 'confetti', {coins: ec.coins, ownEmo: ec.save.ownEmo});
  await page.screenshot({path: `${SHOTS}/${how}-emotes.png`});
  await tapOrClick('#blLoadClose'); await wait(200);
  await tapOrClick('#blEndMaps'); await wait(300);
  await startMode('ffa', 'gumdrop');
  await page.evaluate(() => blDebug.giveTags(15)); await wait(2000);
  await unlockOk(); await wait(1200);
  await page.screenshot({path: `${SHOTS}/${how}-win-confetti.png`});
  chk('win screen plays the Confetti Cannon in the Pizza Chef outfit', (await S()).showcase && (await S()).emote === 'confetti' && (await S()).outfit === 'chef', await S());

  // ---------- v3: ranked ladder, trophies, Closet look ----------
  await page.evaluate(() => { localStorage.setItem('rubloxBlasterV1', JSON.stringify({v: 1, xp: 99999})); try { Obby.stop && Obby.stop(); } catch (e){} }); await wait(300);
  await page.evaluate(() => Obby.play('blaster')); await wait(1300);
  chk('picker shows the rank chip', await page.locator('#blRankChip').isVisible());
  if (how === 'pad'){ await page.evaluate(() => document.getElementById('blRankChip').focus()); await page.evaluate(() => __pad.set(0, 1)); await wait(150); await page.evaluate(() => __pad.set(0, 0)); await wait(400); if (!(await shown('#blRank.show'))) await tapOrClick('#blRankChip'); }
  else await tapOrClick('#blRankChip');
  await wait(300);
  if (how === 'pad') chk('rank screen gets controller focus', await page.evaluate(() => document.activeElement && document.activeElement.id === 'blRankClose'));
  chk('rank screen: progress bar, 5 tiers and the trophy shelf', await page.evaluate(() => !!document.querySelector('#blRank.show .blbar.big') && document.querySelectorAll('#blRank .bltier').length === 5 && document.querySelectorAll('#blRank .bltrophy').length >= 12));
  await page.screenshot({path: `${SHOTS}/${how}-rank.png`});
  await page.evaluate(() => { const b = document.querySelector('#blRank .mbox .bltrophies'); if (b) b.scrollIntoView({block: 'center'}); }); await wait(150);
  await page.screenshot({path: `${SHOTS}/${how}-trophies.png`});
  await tapOrClick('#blRankClose'); await wait(200);
  chk('rank screen closes back to the picker', await shown('#blPick.show') && !(await shown('#blRank.show')));
  // a win earns rank points + the First Win trophy, and the pop-up does not sit on the results card
  await startMode('ffa', 'pizza');
  await page.evaluate(() => blDebug.giveTags(15)); await wait(900);
  await unlockOk(); await wait(1500);
  const rk = await page.evaluate(() => ({line: (document.querySelector('#blEndStats .blranklin') || {}).textContent, notes: [...document.querySelectorAll('#blEndStats .blranknote')].map(n => n.textContent), rp: blDebug.state().rp, tro: blDebug.state().trophies}));
  chk('winning shows rank points and a new trophy', /RP/.test(rk.line || '') && rk.rp > 0 && rk.tro >= 1 && rk.notes.some(n => /First Win/.test(n)), rk);
  const ov = await page.evaluate(() => { const t = document.getElementById('achToast'), c = document.querySelector('#blEnd .mbox'); if (!t || !c) return {skip: true}; const a = t.getBoundingClientRect(), b = c.getBoundingClientRect(), vis = t.classList.contains('show'); const hit = vis && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; return {vis, hit, a: [a.left, a.top, a.right, a.bottom].map(Math.round), b: [b.left, b.top, b.right, b.bottom].map(Math.round)}; });
  chk('achievement pop-up does not cover the results card', !ov.hit, ov);
  await page.screenshot({path: `${SHOTS}/${how}-rank-end.png`});
  await tapOrClick('#blEndRank'); await wait(300);
  chk('end screen opens the rank screen', await shown('#blRank.show'));
  await tapOrClick('#blRankClose'); await wait(200);
  // Closet outfit: generic read of whatever the Closet has, toggle in the loadout, and it syncs
  const worn = await page.evaluate(() => {
    const R = ClosetRules, pick = slot => R.ITEMS.find(i => i.slot === slot && !i.price);
    const o = {}; ['top', 'hat'].forEach(sl => { const it = pick(sl); if (it) o[sl] = {id: it.id, c: 3}; });
    closetSave(Object.assign({}, closetState(), {worn: o})); return Object.keys(o);
  });
  chk('test closet outfit saved from generic item data', worn.length >= 1, worn);
  await tapOrClick('#blEndLoad'); await wait(300);
  await tapOrClick('#blLoad .bltab[data-tab="outfit"]'); await wait(200);
  chk('outfit tab has the Closet / Blockshot toggle and keeps the Blockshot outfits', await page.evaluate(() => document.querySelectorAll('#blLoad .blsegb').length === 2 && document.querySelectorAll('#blLoad .blcos').length === 10));
  await tapOrClick('#blLoad .blsegb[data-look="closet"]'); await wait(300);
  const cl = await page.evaluate(() => ({look: blDebug.look(), cv: !!document.getElementById('blClosetCv'), av: blDebug.myAv().closet || null, msg: blDebug.lookMsg(), saved: JSON.parse(localStorage.getItem('rubloxBlasterV1')).look, code: closetCode()}));
  chk('toggle to My Closet outfit: saved, previewed and sent to friends', cl.look === 'closet' && cl.cv && cl.av && cl.saved === 'closet' && cl.msg.st === 'closet' && cl.msg.c === cl.code, cl);
  await page.screenshot({path: `${SHOTS}/${how}-closet-toggle.png`});
  const sync = await page.evaluate(msg => { const r = blDebug.fakeRemote('gZ', msg); return r; }, cl.msg);
  chk('a friend sees that Closet outfit (look message applied)', !!sync.closet && sync.key.startsWith('closet'), sync);
  const back3 = await page.evaluate(() => blDebug.fakeRemote('gZ', {st: 'blockshot', o: 'ninja', c: ''}));
  chk('and sees a Blockshot outfit when they switch back', !back3.closet && back3.shirt === '#1d1f2b', back3);
  const junkL = await page.evaluate(() => blDebug.fakeRemote('gZ', {st: 'closet', o: 'me', c: '<script>x</script>'}));
  chk('a junk Closet code from the network is ignored', !junkL.closet, junkL);
  // v4: Closet hairstyle rides in the optional hair code, on your own character and for friends
  const hs = await page.evaluate(() => {
    const R = ClosetRules, hair = R.ITEMS.find(i => i.slot === 'hair');
    const top = R.ITEMS.find(i => i.slot === 'top');
    const bow = R.ITEMS.find(i => i.slot === 'hat' && !/beanie|bucket|sun ?hat/i.test(i.name));
    closetSave({owned: R.ITEMS.map(i => i.id), worn: Object.assign({hair: {id: hair.id, c: 11}, top: {id: top.id, c: 2}}, bow ? {hat: {id: bow.id, c: 0}} : {})});
    blDebug.setLook('closet');
    const msg = blDebug.lookMsg(), my = blDebug.myAv();
    const fr = blDebug.fakeRemote('gH', msg);
    const junk = blDebug.fakeRemote('gJ', {st: 'closet', o: 'me', c: msg.c, h: '<x>'});
    const junk2 = blDebug.fakeRemote('gK', {st: 'closet', o: 'me', c: msg.c, h: 'zzz'});
    const oldMsg = {st: 'closet', o: 'me', c: msg.c};   // an older page sends no hair field
    Obby.mp.players.set('gO', {name: 'Old', av: Object.assign({}, DEF, {closethair: msg.h})});
    const old = blDebug.fakeRemote('gO', oldMsg);
    const bs = blDebug.fakeRemote('gB', {st: 'blockshot', o: 'ranger', c: '', h: msg.h});
    const hairOnly = blDebug.fakeRemote('gY', {st: 'closet', o: 'me', c: '', h: msg.h});
    return {hairId: hair.id, code: msg.h, myHair: my.closethair || null, myStyle: my.hair, fr, junk, junk2, old, bs, hairOnly};
  });
  chk('Closet hairstyle is on your own Arena character and in the look message', !!hs.code && hs.myHair === hs.code && !!hs.myStyle, hs);
  chk('a friend sees that Closet hairstyle', hs.fr.hair === hs.code && !!hs.fr.hairStyle, hs.fr);
  chk('a hair-only Closet look (no clothes) still shows the hair', hs.hairOnly.hair === hs.code, hs.hairOnly);
  chk('junk hair codes from the network are rejected', !hs.junk.hair && !hs.junk2.hair, [hs.junk, hs.junk2]);
  chk('older pages (no hair field) still work: hair comes from their roster look', hs.old.hair === hs.code, hs.old);
  chk('Blockshot outfits do not get the Closet hairstyle on top (no hat clipping)', !hs.bs.hair && hs.bs.hat === 'cap', hs.bs);
  await tapOrClick('#blLoad .blsegb[data-look="blockshot"]'); await wait(200);
  chk('toggle back to Blockshot outfits', (await page.evaluate(() => blDebug.look())) === 'blockshot');
  await tapOrClick('#blLoad .blsegb[data-look="closet"]'); await wait(200);
  await tapOrClick('#blLoadClose'); await wait(200);
  await tapOrClick('#blEndMaps'); await wait(300);
  await startMode('ffa', 'gumdrop');
  await page.evaluate(() => blDebug.giveTags(15)); await wait(900); await unlockOk(); await wait(1500);
  const sc = await page.evaluate(() => ({show: blDebug.state().showcase, parts: blDebug.closetParts()}));
  chk('results screen dresses you in the Closet outfit', sc.show && sc.parts > 0, sc);
  await page.screenshot({path: `${SHOTS}/${how}-closet-win.png`});
  // a friend's look is put back when the arena closes (no Closet / Blockshot outfit leaking into other games)
  const rest = await page.evaluate(() => blDebug.restoreRemotes());
  chk("leaving the arena restores a friend's normal look", rest && !rest.closet, rest);
  await page.evaluate(() => { try { Obby.stop && Obby.stop(); } catch (e){} }); await wait(300);
  await page.evaluate(() => { localStorage.removeItem('rubloxClosetV1'); });
  // an old (v1) save without the new fields still loads
  await page.evaluate(() => { localStorage.setItem('rubloxBlasterV1', JSON.stringify({v: 1, xp: 900, cur: 'smg', equip: {handgun: 'classic'}, bought: [], map: 'jungle', diff: 'hard', wins: 3})); });
  await page.evaluate(() => { try { Obby.stop && Obby.stop(); } catch (e){} }); await wait(300);
  await page.evaluate(() => Obby.play('blaster')); await wait(1200);
  const old = await S();
  chk('an older save loads with the new fields filled in', old.phase === 'pick' && old.xp === 900 && old.outfit === 'me' && old.emote === 'dance' && old.cur === 'smg', old);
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
