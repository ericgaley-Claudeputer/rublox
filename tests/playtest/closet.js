#!/usr/bin/env node
// GB-38 playtest: Tessa's Closet. Opens it from the hub, tries on / colors / buys / wears / saves / loads outfits,
// checks the spinning 3D preview, the controls map, that the outfit shows in a regular game, and that plain stays default.
//   node tests/playtest/closet.js [--mobile | --pad] [--out=/workspace/rublox-shots/closet]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const MOBILE = !!arg('mobile', false), PAD = !!arg('pad', false);
const OUT = arg('out', '/workspace/rublox-shots/closet');
fs.mkdirSync(OUT, { recursive: true });
const TAG = MOBILE ? 'm' : PAD ? 'p' : 'd';
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? '  ✔ ' : '  ✘ ') + m); };
(async () => {
  const { server, url } = await L.serve(); const b = await L.launch();
  const ctx = await b.newContext(MOBILE ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript({ path: path.join(__dirname, 'fakepad.js') });
  const p = await ctx.newPage(); const errs = []; L.watch(p, errs);
  const tap = async sel => { const l = p.locator(sel).first(); await l.scrollIntoViewIfNeeded(); if (MOBILE) await l.tap(); else await l.click(); await p.waitForTimeout(150); };
  const dbg = () => p.evaluate(() => window.__closetDebug());
  const press = async (i, ms = 300) => { await p.evaluate(i => window.__pad.set(i, 1), i); await p.waitForTimeout(ms); await p.evaluate(i => window.__pad.set(i, 0), i); await p.waitForTimeout(220); };
  await p.goto(L.hubUrl(url)); await p.waitForSelector('#grid .card');
  await p.fill('#nameIn', 'Tessa'); await (MOBILE ? p.tap('#nameOk') : p.click('#nameOk'));
  await p.waitForTimeout(400);
  const av0 = await p.evaluate(() => localStorage.getItem('rubloxAvatar'));
  await p.evaluate(() => { setCoins(300); });
  ok((await p.evaluate(() => ClosetRules.isPlain(closetState().worn))), 'starts plain (no closet outfit)');
  // open from the hub
  if (PAD){
    await p.evaluate(() => { window.__pad.connect(); window.scrollTo(0, 0); });
    await p.waitForTimeout(300);
    await p.evaluate(() => { document.getElementById('hubClosetBtn').focus(); });
    // walk the highlight to the Closet button with the D-pad, then press A
    let found = false;
    await press(15, 120);
    for (let i = 0; i < 14 && !found; i++){
      found = await p.evaluate(() => { const f = document.querySelector('.gpf'); return !!(f && f.id === 'hubClosetBtn'); });
      if (!found) await press(i < 7 ? 15 : 14, 120);
    }
    ok(found, 'pad highlight reaches 👗 Closet');
    await press(0);
  } else await tap('#hubClosetBtn');
  await p.waitForTimeout(900);
  let d = await dbg();
  ok(d.open, 'closet opens from the hub button');
  ok(d.three, '3D preview running');
  await p.waitForTimeout(1200);
  d = await dbg(); ok(d.spun > 0.02, 'character spins on its own (' + d.spun.toFixed(2) + ')');
  const tabs = await p.locator('#clsTabs .clstab').count(); ok(tabs === 6, '6 sections (GB-39: new Hair tab)');
  let items = 0; for (const t of ['hair', 'hat', 'top', 'bottom', 'shoes', 'extra']){ await p.evaluate(t => clsSetTab(t), t); items += await p.locator('#clsItems .clsitem').count(); }
  ok(items >= 30, items + ' items across the sections');
  await p.evaluate(() => clsSetTab('hat'));
  if (PAD){
    // A on the first item (Big Hair Bow), RB to Tops, pick by highlight, X wears, Y map, B closes map, B closes
    await press(0);
    d = await dbg(); ok(/^01/.test(d.draft || ''), 'A tries on the highlighted hat (' + d.draft + ')');
    await press(5); d = await dbg(); ok(d.tab === 'top', 'RB → Tops');
    await press(4); d = await dbg(); ok(d.tab === 'hat', 'LB → back to Hats');
    await press(5);
    await p.evaluate(() => window.__pad.axis(2, 1)); await p.waitForTimeout(500); await p.evaluate(() => window.__pad.axis(2, 0));
    const y0 = d.yaw; d = await dbg(); ok(Math.abs(d.yaw - y0) > .2, 'right stick spins the model');
    await p.evaluate(() => { const f = document.querySelector('#clsItems .clsitem[data-cls-item="hoodie"]'); f && f.focus(); });
    await p.evaluate(() => clsPick('hoodie'));
    await press(2);
    d = await dbg(); ok(d.worn && d.worn === d.draft, 'X = Buy & wear (' + d.worn + ')');
    ok(d.coins === 240, 'hoodie cost 60 coins (' + d.coins + ')');
    await press(3); ok(await p.evaluate(() => !document.getElementById('clsCtrl').hidden), 'Y shows the controls map');
    await p.screenshot({ path: path.join(OUT, TAG + '-closet-controls.png') });
    await press(1); ok(await p.evaluate(() => document.getElementById('clsCtrl').hidden), 'B hides the map first');
    await press(1); d = await dbg(); ok(!d.open, 'B closes the closet');
  } else {
    await tap('#clsItems .clsitem[data-cls-item="flowercrown"]');
    d = await dbg(); ok(/^05/.test(d.draft || ''), 'tap tries on Flower Crown');
    ok(/Buy & wear/.test(await p.textContent('#clsWear')), 'wear button asks to buy');
    await tap('#clsColors [data-cls-color="9"]');
    d = await dbg(); ok((d.draft || '').slice(2, 3) === '9', 'color swatch paints it Lilac');
    await tap('#clsTabs [data-cls-tab="top"]'); await tap('#clsItems .clsitem[data-cls-item="sparkletop"]');
    await tap('#clsTabs [data-cls-tab="bottom"]'); await tap('#clsItems .clsitem[data-cls-item="tutu"]');
    await tap('#clsTabs [data-cls-tab="shoes"]'); await tap('#clsItems .clsitem[data-cls-item="sneakers"]');
    await tap('#clsTabs [data-cls-tab="extra"]'); await tap('#clsItems .clsitem[data-cls-item="butterfly"]'); await tap('#clsItems .clsitem[data-cls-item="roundglasses"]');
    await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(OUT, TAG + '-closet-tryon.png') });
    // too expensive at first? 80+100+60+150 = 390 > 300
    await tap('#clsWear'); d = await dbg();
    ok(!d.worn && d.coins === 300, 'cannot buy past your coins (no spend)');
    ok(/more coins/.test(await p.textContent('#clsMsg')), 'friendly "need more coins" note');
    await tap('#clsItems .clsitem[data-cls-item="butterfly"]');   // take the wings off → 240
    await tap('#clsWear'); d = await dbg();
    ok(!!d.worn && d.coins === 60, 'Buy & wear spends exactly 240 (' + d.coins + ')');
    await tap('[data-cls-save="0"]'); ok(await p.evaluate(() => !!closetState().slots[0]), 'saved as Outfit 1');
    await tap('#clsPlain'); await tap('#clsWear'); d = await dbg(); ok(!d.worn, 'plain clothes again');
    await tap('[data-cls-load="0"]'); await tap('#clsWear'); d = await dbg(); ok(!!d.worn && d.coins === 60, 'Outfit 1 back on, no re-charge');
    await tap('#clsCtrlBtn'); ok(await p.evaluate(() => !document.getElementById('clsCtrl').hidden), 'controls map opens');
    await p.screenshot({ path: path.join(OUT, TAG + '-closet-controls.png') });
    await tap('#clsCtrlBtn');
    // drag spin
    const bb = await p.locator('#clsPrev3').boundingBox();
    if (!MOBILE && bb){ const y0 = (await dbg()).yaw; await p.mouse.move(bb.x + 60, bb.y + 120); await p.mouse.down(); await p.mouse.move(bb.x + 200, bb.y + 120, { steps: 6 }); await p.mouse.up(); ok(Math.abs((await dbg()).yaw - y0) > .5, 'drag spins the model'); }
    if (!MOBILE){ await p.keyboard.press('e'); ok((await dbg()).tab !== 'extra', 'E changes section'); await p.keyboard.press('Escape'); ok(!(await dbg()).open, 'Esc closes'); }
    else { await tap('#clsX'); ok(!(await dbg()).open, 'Close button closes'); }
  }
  ok(await p.evaluate(() => localStorage.getItem('rubloxAvatar')) === av0, 'rubloxAvatar save untouched');
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('rubloxClosetV1') || 'null'));
  ok(saved && saved.v === 1 && saved.worn, 'closet saved under rubloxClosetV1');
  ok(await p.evaluate(() => { const lk = window.Obby && window.Obby.myLook && window.Obby.myLook(); return !!(lk && lk.av && typeof lk.av.closet === 'string' && lk.av.closet.length === 18); }), 'multiplayer look carries the closet code');
  // another player's look (plain avatar + code, the way multiplayer sends it) builds dressed; junk codes build plain
  const remote = await p.evaluate(() => { const cnt = av => { let n = 0; window.rubloxBuildPlayer(av).g.traverse(o => { if (o.userData && o.userData.closet) n++; }); return n; };
    return {dressed: cnt({shirt: '#3a86ff', closet: ClosetRules.encode(ClosetRules.setPiece(ClosetRules.setPiece(null, 'tiara', 3), 'skates', 5))}), junk: cnt({closet: '<b>hi</b>'}), plain: cnt({}) }; });
  ok(remote.dressed > 0 && remote.junk === 0 && remote.plain === 0, 'other players: code → dressed, junk/plain → plain ' + JSON.stringify(remote));
  // damaged save → safe
  const dmg = await p.evaluate(() => { const st = ClosetRules.cleanState({owned: 'x', worn: {hat: {id: 'nope'}}, slots: 7}); return ClosetRules.isPlain(st.worn) && st.slots.length === 3; });
  ok(dmg, 'damaged save loads as plain');
  // GB-39: hairstyles (separate optional closethair code), new items, old saves
  const g39 = await p.evaluate(() => {
    const R = ClosetRules;
    const nw = R.ITEMS.filter(i => i.n >= 38), hair = nw.filter(i => i.slot === 'hair');
    const old = R.cleanState({v: 1, owned: ['hoodie'], worn: {hat: null, top: {id: 'hoodie', c: 2}, bottom: null, shoes: null, back: null, face: null}, slots: [null, null, null]});
    let o = R.setPiece(R.setPiece(R.emptyOutfit(), 'hairspace', 0), 'flannel', 1);
    const av = R.applyOutfit({shirt: '#fff'}, o);
    const cnt = av => { let n = 0; window.rubloxBuildPlayer(av).g.traverse(x => { if (x.userData && x.userData.closet) n++; }); return n; };
    return {newItems: nw.length, hair: hair.length, oldWornTop: old.worn && old.worn.top && old.worn.top.id,
      hairCode: R.encodeHair(o), clothes: R.encode(o), avHair: av.hair, avClosetHair: av.closethair,
      hairOnly3d: cnt({closethair: R.encodeHair(R.setPiece(R.emptyOutfit(), 'haircurly', 8))}),
      tabs: R.TABS.map(t => t.id).join(',')};
  });
  ok(g39.newItems >= 20 && g39.hair >= 8, 'GB-39: ' + g39.newItems + ' new items, ' + g39.hair + ' hairstyles');
  ok(g39.oldWornTop === 'hoodie', 'GB-39: an old save (no hair) still loads its outfit');
  ok(g39.clothes && g39.clothes.length === 18 && g39.hairCode && g39.hairCode.length === 3 && g39.avHair === 'spacebuns' && g39.avClosetHair === g39.hairCode,
    'GB-39: 18-char clothes code unchanged, 3-char hair code ' + JSON.stringify([g39.clothes, g39.hairCode, g39.avHair]));
  ok(g39.hairOnly3d > 0, 'GB-39: a hair-only look builds its 3D hair (' + g39.hairOnly3d + ')');
  ok(g39.tabs.split(',')[0] === 'hair', 'GB-39: Hair tab first (' + g39.tabs + ')');
  // the outfit in a regular game
  await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); });
  await p.evaluate(() => document.querySelector('nav [data-go=games], [data-go=games]').click());
  const card = p.locator('#grid .card[data-game="build"] button').first();
  await card.scrollIntoViewIfNeeded(); if (MOBILE) await card.tap(); else await card.click();
  await p.waitForTimeout(2600);
  const parts = await p.evaluate(() => window.obbyDebug && window.obbyDebug.closetParts());
  ok(parts > 0, 'outfit shows on your character in a game (' + parts + ' closet pieces)');
  await p.screenshot({ path: path.join(OUT, TAG + '-closet-ingame.png') });
  ok(!errs.length, 'no page errors ' + (errs.length ? JSON.stringify(errs.slice(0, 3)) : ''));
  console.log(fails.length ? 'FAIL ' + fails.length : 'ALL GOOD');
  await b.close(); server.close(); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
