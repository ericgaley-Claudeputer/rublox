#!/usr/bin/env node
// Playtest: Rublox Advent Calendar.  node tests/playtest/advent.js [--mobile|--pad]
// Uses ?adventDate=YYYY-MM-DD so it works on any real date: Dec 11 (mixed), Dec 25 (all open), Dec 26 (gone).
const path = require('path');
const fs = require('fs');
const L = require('./lib');
const how = process.argv.includes('--mobile') ? 'mobile' : process.argv.includes('--pad') ? 'pad' : 'desktop';
const SHOTS = process.env.SHOTS || '/workspace/rublox-shots/advent';
fs.mkdirSync(SHOTS, {recursive: true});
const results = [];
const chk = (name, ok, info) => { results.push({name, ok: !!ok, info}); console.log((ok ? '✅ ' : '❌ ') + name + (ok ? '' : ' ' + JSON.stringify(info || {}))); };
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const {server, url} = await L.serve();
  const browser = await L.launch();
  const mk = async (vp) => {
    const opts = how === 'mobile'
      ? {viewport: vp || {width: 390, height: 844}, hasTouch: true, isMobile: !(vp && vp.width > vp.height), userAgent: L.devices['iPhone 12'].userAgent}
      : {viewport: {width: 1280, height: 800}};
    const ctx = await browser.newContext(opts);
    if (how === 'pad') await ctx.addInitScript({path: path.join(__dirname, 'fakepad.js')});
    const page = await ctx.newPage();
    const errs = []; L.watch(page, errs);
    return {ctx, page, errs};
  };
  const hub = async (page, date, keep) => {
    await page.goto(url + '?adventDate=' + date + '#rublox');
    await page.waitForSelector('#grid .card');
    const nm = await page.$('#nameIn'); if (nm && await nm.isVisible()){ await page.fill('#nameIn', 'Tessa'); await page.click('#nameOk'); }
    if (how === 'pad') await page.evaluate(() => __pad.connect());
    await wait(500);
  };
  const tapOrClick = async (page, sel) => { if (how === 'mobile') await page.locator(sel).tap(); else await page.locator(sel).click(); };
  const padPress = async (page, i) => { await page.evaluate(i => __pad.set(i, 1), i); await wait(150); await page.evaluate(i => __pad.set(i, 0), i); await wait(350); };
  const state = page => page.evaluate(() => JSON.parse(JSON.stringify(advDebug.state())));
  const coinsOf = page => page.evaluate(() => coins);
  const prefix = how === 'mobile' ? 'mobile' : how === 'pad' ? 'pad' : 'desktop';

  // ---------- Dec 11: mixed ----------
  let {ctx, page, errs} = await mk();
  await hub(page, '2026-12-11');
  await page.evaluate(() => { advDebug.reset(); localStorage.removeItem('rubloxClosetV1'); advDebug.refresh(); });
  await wait(300);
  const btn = await page.evaluate(() => { const b = document.getElementById('hubAdventBtn'); return b ? {text: b.textContent, badge: (b.querySelector('.advbadge') || {}).textContent, hidden: b.hidden || b.offsetParent === null} : null; });
  chk('Dec 11: the Advent button is on the home screen with a "11 ready" badge', btn && !btn.hidden && btn.badge === '11', btn);

  if (how === 'pad'){
    await padPress(page, 3);   // the first touch only wakes the controller highlight (same as every menu)
    await padPress(page, 3);   // Y opens the calendar
  } else {
    await tapOrClick(page, '#hubAdventBtn');
  }
  await wait(500);
  const cal = await page.evaluate(() => ({open: document.getElementById('advModal').classList.contains('show'),
    ready: document.querySelectorAll('#advGrid .advdoor.adv-ready').length, locked: document.querySelectorAll('#advGrid .advdoor.adv-locked').length,
    opened: document.querySelectorAll('#advGrid .advdoor.adv-opened').length, doors: document.querySelectorAll('#advGrid .advdoor').length,
    lockedText: (document.querySelector('[data-adv-day="12"] small') || {}).textContent, over: document.getElementById('advModal').querySelector('.advbox').scrollWidth > document.getElementById('advModal').querySelector('.advbox').clientWidth + 1,
    smallest: Math.min(...[...document.querySelectorAll('#advGrid .advdoor')].map(d => Math.min(d.getBoundingClientRect().width, d.getBoundingClientRect().height)))}));
  chk(how === 'pad' ? 'controller: Ⓨ on the home screen opens the calendar' : 'the calendar opens from the home button', cal.open, cal);
  chk('Dec 11: 25 doors, 11 ready to open, 14 locked showing their date', cal.doors === 25 && cal.ready === 11 && cal.locked === 14 && cal.lockedText === 'Dec 12', cal);
  chk('no sideways overflow and every door is big enough to tap', !cal.over && cal.smallest >= 40, cal);
  await page.screenshot({path: path.join(SHOTS, prefix + '-calendar-dec11.png')});

  if (how === 'pad'){
    const foc = await page.evaluate(() => { const f = document.querySelector('.gpf'); return f ? f.getAttribute('data-adv-day') : null; });
    chk('controller: focus starts on the first ready door', foc === '1', {foc});
    await padPress(page, 15);   // right
    await padPress(page, 13);   // down
    const foc2 = await page.evaluate(() => { const f = document.querySelector('.gpf'); return f ? f.getAttribute('data-adv-day') : null; });
    chk('controller: D-pad moves across the doors (1 → right → down = 7)', foc2 === '7', {foc2});
    await padPress(page, 14);   // left
    await padPress(page, 12);   // up
  }
  // a locked door says so and stays shut
  const before = await state(page);
  await page.evaluate(() => document.querySelector('[data-adv-day="12"]').click());
  await wait(300);
  const afterLocked = await state(page);
  const revShown = await page.evaluate(() => advDebug.revealOpen());
  chk('a locked door stays shut (no reveal, nothing saved)', !revShown && JSON.stringify(before) === JSON.stringify(afterLocked), {revShown});

  // open door 1 (Closet hat)
  const sparkBefore = await coinsOf(page);
  if (how === 'pad'){ await padPress(page, 0); }
  else await tapOrClick(page, '[data-adv-day="1"]');
  await wait(900);
  const rev = await page.evaluate(() => { const r = document.getElementById('advReveal'); return {open: r.classList.contains('show'), text: r.textContent, flakes: r.querySelectorAll('.advflake').length, sparks: r.querySelectorAll('.advspark').length}; });
  chk('opening a door shows a reveal popup saying what you unlocked and where to use it', rev.open && /Snowflake Pom Beanie/.test(rev.text) && /Closet/.test(rev.text) && rev.flakes > 5, rev);
  await page.screenshot({path: path.join(SHOTS, prefix + '-reveal-door1.png')});
  const st1 = await state(page);
  const owned = await page.evaluate(() => closetState().owned);
  chk('the closet hat is in the Closet save right away', st1.opened['2026'].includes(1) && owned.includes('advbeanie') && st1.closet.includes('advbeanie'), {st1, owned});
  if (how === 'pad') await padPress(page, 1); else await tapOrClick(page, '#advRevOk');   // B / tap = close reveal
  await wait(300);
  chk('the reveal closes and the door shows as opened with a badge of 10', await page.evaluate(() => !document.getElementById('advReveal').classList.contains('show') && document.querySelector('[data-adv-day="1"]').classList.contains('adv-opened') && document.querySelector('#hubAdventBtn .advbadge').textContent === '10'));

  // coin door pays exactly once
  const c0 = await coinsOf(page);
  await page.evaluate(() => document.querySelector('[data-adv-day="3"]').click()); await wait(500);
  const c1 = await coinsOf(page);
  await page.evaluate(() => document.getElementById('advRevOk').click()); await wait(200);
  for (let i = 0; i < 3; i++){ await page.evaluate(() => { document.querySelector('[data-adv-day="3"]').click(); }); await wait(120); await page.evaluate(() => { const o = document.getElementById('advRevOk'); if (o) o.click(); }); }
  const c2 = await coinsOf(page);
  chk('a coin door pays +25 once and never again (even when tapped over and over)', c1 - c0 === 25 && c2 === c1, {c0, c1, c2});
  const savedCoins = await page.evaluate(() => JSON.parse(localStorage.getItem('rubloxCoins')));
  chk('coins are saved through setCoins', savedCoins === c2, {savedCoins, c2});

  // furniture door unlocks the Dream House store item
  await page.evaluate(() => document.querySelector('[data-adv-day="2"]').click()); await wait(500);
  await page.evaluate(() => document.getElementById('advRevOk').click()); await wait(200);
  const persisted = await page.evaluate(() => JSON.parse(localStorage.getItem('rubloxAdventV1')));
  chk('progress is saved in the new rubloxAdventV1 key', persisted && persisted.opened['2026'].join() === '1,2,3' && persisted.furn.includes('advtree') && persisted.coins['2026'] === 25, persisted);
  await page.screenshot({path: path.join(SHOTS, prefix + '-calendar-opened.png')});
  // close with Esc / B
  if (how === 'pad') await padPress(page, 1); else await page.keyboard.press('Escape');
  await wait(300);
  chk('the calendar closes (Esc / controller Ⓑ)', await page.evaluate(() => !document.getElementById('advModal').classList.contains('show')));

  // Closet shows the gift
  await page.evaluate(() => closetOpen()); await wait(500);
  await page.evaluate(() => clsSetTab('hat'));
  const hats = await page.evaluate(() => [...document.querySelectorAll('[data-cls-item]')].map(b => b.getAttribute('data-cls-item')));
  chk('Closet lists only opened gifts (beanie yes, jester hat not yet)', hats.includes('advbeanie') && !hats.includes('advjester') && !hats.includes('advcrown'), hats);
  await page.evaluate(() => closetClose());

  // reload: still there
  await page.reload(); await page.waitForSelector('#grid .card'); await wait(600);
  const rl = await page.evaluate(() => ({st: advDebug.state(), badge: (document.querySelector('#hubAdventBtn .advbadge') || {}).textContent}));
  chk('after a reload the opened doors are remembered', rl.st.opened['2026'].join() === '1,2,3' && rl.badge === '8', rl);

  // Dream House store
  await page.evaluate(() => Obby.play('dreamhouse')); await wait(1500);
  await page.evaluate(() => obbyDebug.skipDhIntro()); await wait(500);
  await page.evaluate(() => document.getElementById('dhShopBtn').click()); await wait(400);
  const shop = await page.evaluate(() => [...document.querySelectorAll('#dhShop [data-dhbuy]')].map(b => b.dataset.dhbuy));
  chk('Dream House Furniture Store lists the Twinkle Tree (opened) but not the Gingerbread House (not opened)', shop.includes('advtree') && !shop.includes('advginger') && shop.includes('jukebox'), shop);
  await page.evaluate(() => document.querySelector('#dhShop [data-dhbuy="advtree"]').click()); await wait(300);
  chk('the tree is free and goes into your stock / hands', await page.evaluate(() => (dh.stock.advtree | 0) + (dh.carry && dh.carry.id === 'advtree' ? (dh.carry.n | 0 || 1) : 0) >= 1 && dh.bank >= 0), await page.evaluate(() => ({stock: dh.stock.advtree, carry: dh.carry})));
  await page.screenshot({path: path.join(SHOTS, prefix + '-dh-store.png')});
  errs = errs.filter(e => !/WebGL|swiftshader/i.test(e.text));
  chk('no page errors on Dec 11', errs.length === 0, errs.slice(0, 3));
  await ctx.close();

  // ---------- Dec 25: everything opens ----------
  ({ctx, page, errs} = await mk());
  await hub(page, '2026-12-25');
  await page.evaluate(() => { advDebug.reset(); localStorage.removeItem('rubloxClosetV1'); advDebug.refresh(); });
  await page.evaluate(() => { window.__advPays = []; const orig = window.setCoins; let depth = 0; window.setCoins = function(n){ const first = depth === 0; try { if (first && /advOpenDoor/.test(new Error().stack)) window.__advPays.push(n - coins); } catch (e){} depth++; try { return orig.apply(this, arguments); } finally { depth--; } }; });
  const startCoins = await coinsOf(page);
  const ready25 = await page.evaluate(() => { advDebug.openUI(); return document.querySelectorAll('#advGrid .advdoor.adv-ready').length; });
  chk('Dec 25: all 25 doors are ready', ready25 === 25, {ready25});
  if (how === 'pad'){
    // controller opens the Day 25 finale: go to it with the D-pad (press down 4 times from door 1 reaches 21, right 4 = 25)
    await padPress(page, 12);   // wakes the controller highlight
    for (let i = 0; i < 4; i++) await padPress(page, 13);
    for (let i = 0; i < 4; i++) await padPress(page, 15);
    const f = await page.evaluate(() => { const g = document.querySelector('.gpf'); return g && g.getAttribute('data-adv-day'); });
    chk('controller: D-pad reaches door 25', f === '25', {f});
    await padPress(page, 0); await wait(700);
  } else {
    await page.evaluate(() => document.querySelector('[data-adv-day="25"]').scrollIntoView({block: 'center'}));
    await tapOrClick(page, '[data-adv-day="25"]'); await wait(900);
  }
  const fin = await page.evaluate(() => ({text: document.getElementById('advReveal').textContent, open: document.getElementById('advReveal').classList.contains('show')}));
  chk('Day 25 Christmas Finale: crown + Wishing Star + coins', fin.open && /Finale/.test(fin.text) && /Wishing Star Crown/.test(fin.text) && /Wishing Star/.test(fin.text) && /75/.test(fin.text), fin);
  await page.screenshot({path: path.join(SHOTS, prefix + '-finale-reveal.png')});
  await page.evaluate(() => document.getElementById('advRevOk').click()); await wait(200);
  await page.evaluate(() => { for (let r = 0; r < 3; r++) for (let d = 1; d <= 25; d++) advDebug.open(d); document.getElementById('advReveal').classList.remove('show'); });
  const end = await coinsOf(page), st25 = await state(page);
  const pays = await page.evaluate(() => window.__advPays);
  chk('all 25 doors opened; the calendar paid 295 coins in total through setCoins, once per coin door', st25.opened['2026'].length === 25 && pays.reduce((a, b) => a + b, 0) === 295 && pays.length === 7 /* 6 coin doors + the finale */ && st25.coins['2026'] === 295 && end - startCoins >= 295, {pays, gain: end - startCoins, coins: st25.coins});
  chk('every closet gift + furniture gift is unlocked', st25.closet.length === 9 && st25.furn.length === 11, st25);
  errs = errs.filter(e => !/WebGL|swiftshader/i.test(e.text));
  chk('no page errors on Dec 25', errs.length === 0, errs.slice(0, 3));
  await ctx.close();

  // ---------- Dec 26: gone, rewards stay ----------
  ({ctx, page, errs} = await mk());
  // build a finished calendar save + the wallet, then visit on Dec 26 (a cold start, like the next morning)
  await hub(page, '2026-12-25');
  await page.evaluate(() => { advDebug.reset(); localStorage.removeItem('rubloxClosetV1'); advDebug.refresh(); for (let d = 1; d <= 25; d++) advDebug.open(d); });
  const coinsBeforeBoxing = await coinsOf(page);
  await page.goto(url + '?adventDate=2026-12-26#rublox'); await page.waitForSelector('#grid .card'); await wait(900);
  const gone = await page.evaluate(() => ({btn: !!document.getElementById('hubAdventBtn'), modal: !!document.getElementById('advModal'), reveal: !!document.getElementById('advReveal'), any: advDebug.hasUI(), text: /Advent Calendar/.test(document.querySelector('main').innerText), badge: !!document.querySelector('.advbadge')}));
  chk('Dec 26: the Advent button, badge, calendar and popup are all gone', !gone.btn && !gone.modal && !gone.reveal && !gone.any && !gone.text && !gone.badge, gone);
  await page.screenshot({path: path.join(SHOTS, prefix + '-dec26-hub-no-advent.png')});
  const keep = await page.evaluate(() => ({owned: closetState().owned, adv: JSON.parse(localStorage.getItem('rubloxAdventV1')), coins}));
  chk('Dec 26: every unlocked closet gift is still in the Closet', ['advbeanie', 'advsweater', 'advboots', 'advhair', 'advscarf', 'advleggings', 'advjester', 'advcape', 'advcrown'].every(id => keep.owned.includes(id)), keep.owned);
  chk('Dec 26: the Advent save and the coins are kept', keep.adv.opened['2026'].length === 25 && keep.coins === coinsBeforeBoxing, {coins: keep.coins, before: coinsBeforeBoxing});
  const pressY = await (async () => { if (how === 'pad'){ await padPress(page, 3); await wait(300); } return page.evaluate(() => !!document.getElementById('advModal')); })();
  chk('Dec 26: nothing opens, not even with the controller Ⓨ', !pressY);
  await page.evaluate(() => Obby.play('dreamhouse')); await wait(1500);
  await page.evaluate(() => obbyDebug.skipDhIntro()); await wait(500);
  await page.evaluate(() => document.getElementById('dhShopBtn').click()); await wait(400);
  const shop26 = await page.evaluate(() => [...document.querySelectorAll('#dhShop [data-dhbuy]')].map(b => b.dataset.dhbuy));
  chk('Dec 26: Dream House still sells (gives free) all 11 Advent furniture gifts', ['advtree', 'advwreath', 'advcocoa', 'advginger', 'advstocking', 'advpresents', 'advnutcracker', 'advsnowman', 'advlanterns', 'advfireplace', 'advstar'].every(id => shop26.includes(id)), shop26);
  await page.evaluate(() => { window.dhPut(dh.mine, ['advtree', 1, 0, 1, 0, 0], true); window.dhPut(dh.mine, ['advfireplace', 4, 0, 1, 0, 0], true); });
  const placed = await page.evaluate(() => dh.pieces[dh.mine].filter(a => a[0].startsWith('adv')).length);
  chk('Dec 26: gifts can still be placed in the house', placed === 2, {placed});
  errs = errs.filter(e => !/WebGL|swiftshader/i.test(e.text));
  chk('no page errors on Dec 26', errs.length === 0, errs.slice(0, 3));
  await ctx.close();

  // ---------- the calendar notices midnight by itself ----------
  ({ctx, page, errs} = await mk());
  await hub(page, '2026-12-25');
  await page.evaluate(() => { advDebug.reset(); advDebug.refresh(); advDebug.openUI(); advDebug.open(25); });
  await wait(300);
  const mid = await page.evaluate(async () => {
    const o = {before: advDebug.hasUI(), open: advDebug.isOpen() || advDebug.revealOpen()};
    window.__adventDateOverride = '2026-12-26';   // the clock passes midnight
    advDebug.refresh();
    o.after = advDebug.hasUI(); o.stillShown = !!document.querySelector('#advModal.show, #advReveal.show');
    return o;
  });
  chk('crossing midnight into Dec 26 removes the open calendar and button with no action', mid.before && mid.open && !mid.after && !mid.stillShown, mid);
  const back = await page.evaluate(() => { window.__adventDateOverride = '2026-12-24'; advDebug.refresh(); return !!document.getElementById('hubAdventBtn'); });
  chk('and it would come back on an in-window date (Dec 24)', back);
  await ctx.close();

  // ---------- mobile landscape ----------
  if (how === 'mobile'){
    ({ctx, page, errs} = await mk({width: 844, height: 390}));
    await hub(page, '2026-12-11');
    await page.evaluate(() => { advDebug.reset(); advDebug.refresh(); advDebug.openUI(); });
    await wait(500);
    const land = await page.evaluate(() => { const b = document.querySelector('#advModal .advbox'); const r = b.getBoundingClientRect(); const closeR = document.getElementById('advX').getBoundingClientRect(); return {w: r.width, h: r.height, vh: innerHeight, vw: innerWidth, sw: b.scrollWidth, cw: b.clientWidth, closeBottom: closeR.bottom}; });
    chk('landscape phone: calendar fits (no sideways scroll, Close button on screen)', land.sw <= land.cw + 1 && land.closeBottom <= land.vh + 1, land);
    await page.screenshot({path: path.join(SHOTS, 'mobile-calendar-landscape.png')});
    await page.evaluate(() => advDebug.open(1)); await wait(700);
    const rl2 = await page.evaluate(() => { const b = document.getElementById('advRevBox').getBoundingClientRect(); const ok = document.getElementById('advRevOk').getBoundingClientRect(); return {top: b.top, bottom: b.bottom, vh: innerHeight, okBottom: ok.bottom}; });
    chk('landscape phone: reveal popup fits on screen', rl2.top >= -1 && rl2.okBottom <= rl2.vh + 1, rl2);
    await page.screenshot({path: path.join(SHOTS, 'mobile-reveal-landscape.png')});
    await ctx.close();
  }

  await browser.close(); server.close();
  const bad = results.filter(r => !r.ok);
  console.log(how + ': ' + (results.length - bad.length) + '/' + results.length + ' passed');
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2); });
