#!/usr/bin/env node
// Playtest: Snow Globe Shelf in Dream House Builders.  node tests/playtest/globeshelf.js [--mobile|--pad]
const path = require('path');
const fs = require('fs');
const L = require('./lib');
const how = process.argv.includes('--mobile') ? 'mobile' : process.argv.includes('--pad') ? 'pad' : 'desktop';
const SHOTS = process.env.SHOTS || '/workspace/rublox-shots/globeshelf';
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
  const nm = await page.$('#nameIn'); if (nm && await nm.isVisible()){ await page.fill('#nameIn', 'Tessa'); await page.click('#nameOk'); }
  if (how === 'pad') await page.evaluate(() => __pad.connect());
  const tapOrClick = async sel => { if (how === 'mobile') await page.locator(sel).tap(); else await page.locator(sel).click(); };
  const padPress = async i => { await page.evaluate(i => __pad.set(i, 1), i); await wait(150); await page.evaluate(i => __pad.set(i, 0), i); await wait(350); };
  const hideHints = () => page.evaluate(() => { [...document.querySelectorAll('body *')].forEach(e => { if (/Click the view to look around/.test(e.textContent || '') && ![...e.children].some(c => /Click the view/.test(c.textContent || ''))) e.style.visibility = 'hidden'; }); });

  await page.evaluate(() => {
    localStorage.removeItem('rubloxDreamHouse');
    localStorage.setItem('snowGlobeMakerV1', JSON.stringify({v: 1, globes: [
      {id: 'g1', name: 'Snowy Cabin', base: 'wood', backdrop: 'night', items: [{kind: 'cabin', x: 400, y: 470, s: 1.2}, {kind: 'pine', x: 250, y: 490, s: 1}], snow: {type: 'classic', color: 'white', amount: 160}},
      {id: 'g2', name: 'Penguin Party', base: 'candy', backdrop: 'aurora', items: [{kind: 'penguin', x: 400, y: 480, s: 1.3}], snow: {type: 'stars', color: 'rainbow', amount: 160}}
    ]}));
  });
  await page.evaluate(() => Obby.play('dreamhouse')); await wait(1500);
  await page.evaluate(() => obbyDebug.skipDhIntro()); await wait(600);
  for (let i = 0; i < 4; i++){ await page.evaluate(() => { const b = document.querySelector('#dhTipX'); if (b && b.offsetParent) b.click(); }); await wait(200); }

  // the shelf is in the Furniture Store and free
  chk('Snow Globe Shelf is a free furniture item in the Furniture Store', await page.evaluate(() => /\{id: 'globeshelf', e: '🔮', name: 'Snow Globe Shelf', cost: 0,[^}]*furn: true, free: true\}/.test([...document.scripts].map(s => s.textContent).join('\n'))));

  // place a shelf and stand in front of it (front faces +z; the camera looks toward -z when yaw is 0)
  const placed = await page.evaluate(async () => {
    const plot = dh.mine;
    window.dhPut(plot, ['globeshelf', 3, 0, 3, 0, 0], true);
    const rec = dh.pieces[plot].find(a => a[0] === 'globeshelf');
    const mesh = dh.meshes[plot][dh.pieces[plot].indexOf(rec)];
    obbyDebug.dhTo(mesh.position.x, mesh.position.z + 2.6);
    return {ok: !!rec, holder: !!(mesh && mesh.userData.gsHolder), near: !!dhGlobeShelf.near()};
  });
  await wait(300);
  if (how !== 'pad') await page.keyboard.down('ArrowLeft');
  await wait(how !== 'pad' ? 2400 : 0);
  if (how !== 'pad') await page.keyboard.up('ArrowLeft');
  await wait(300);
  chk('shelf placed in the house, with 6 slots', placed.ok && placed.holder && placed.near, placed);
  await hideHints();
  await page.screenshot({path: `${SHOTS}/${how}-shelf-empty.png`});

  // open the picker: E / action button / pad X
  if (how === 'pad') await padPress(2);
  else if (how === 'mobile') await page.evaluate(() => document.querySelector('#dhAct').click());
  else await page.keyboard.press('KeyE');
  await wait(400);
  const open = await page.evaluate(() => { const el = document.querySelector('#dhGlobePick'); return {show: el.classList.contains('show'), slots: el.querySelectorAll('.dhgs-slot').length, lib: [...el.querySelectorAll('.dhgs-lib .dhgs-nm')].map(n => n.textContent.trim())}; });
  chk('action opens the Snow Globe Shelf panel (6 slots, saved globes + samples)', open.show && open.slots === 6 && open.lib.some(n => /Snowy Cabin/.test(n)) && open.lib.some(n => /sample/.test(n)), open);
  await page.screenshot({path: `${SHOTS}/${how}-picker.png`});

  // pick slot 2, then a saved globe
  await tapOrClick('#dhGlobePick .dhgs-slot[data-slot="1"]'); await wait(250);
  const libIdx = await page.evaluate(() => [...document.querySelectorAll('#dhGlobePick .dhgs-lib .dhgs-nm')].findIndex(n => /Snowy Cabin/.test(n.textContent)));
  await tapOrClick(`#dhGlobePick .dhgs-lib[data-lib="${libIdx}"]`); await wait(400);
  const placedGlobe = await page.evaluate(() => {
    const rec = dh.pieces[dh.mine].find(a => a[0] === 'globeshelf');
    const mesh = dh.meshes[dh.mine][dh.pieces[dh.mine].indexOf(rec)];
    let globes = 0, snow = 0; mesh.userData.gsHolder.children.forEach(c => { if (c.userData && c.userData.gs){ globes++; snow += c.userData.gs.n; } });
    const saved = JSON.parse(localStorage.getItem('rubloxDreamHouse') || '{}');
    const srec = (saved.pieces || []).find(a => a[0] === 'globeshelf');
    return {slots: dhGlobeShelf.slots(rec).map(s => s && s.name), globes, snow, savedSlots: srec && srec[6] && srec[6].slots.map(s => s && s.name), maker: JSON.parse(localStorage.getItem('snowGlobeMakerV1')).globes.length};
  });
  chk('picked globe goes into the chosen slot and is drawn in 3D with snow', placedGlobe.slots[1] === 'Snowy Cabin' && placedGlobe.globes === 1 && placedGlobe.snow > 0, placedGlobe);
  chk('placement is saved with the house; the Snow Globe Maker save is untouched', placedGlobe.savedSlots && placedGlobe.savedSlots[1] === 'Snowy Cabin' && placedGlobe.maker === 2, placedGlobe);

  // put a second one in slot 5
  await tapOrClick('#dhGlobePick .dhgs-slot[data-slot="4"]'); await wait(250);
  const lib2 = await page.evaluate(() => [...document.querySelectorAll('#dhGlobePick .dhgs-lib .dhgs-nm')].findIndex(n => /Penguin Party/.test(n.textContent)));
  await tapOrClick(`#dhGlobePick .dhgs-lib[data-lib="${lib2}"]`); await wait(300);
  // remove slot 2
  await tapOrClick('#dhGlobePick .dhgs-slot[data-slot="1"]'); await wait(250);
  await tapOrClick('#dhGsRemove'); await wait(300);
  const after = await page.evaluate(() => { const rec = dh.pieces[dh.mine].find(a => a[0] === 'globeshelf'); return dhGlobeShelf.slots(rec).map(s => s && s.name); });
  chk('remove takes a globe off its slot, others stay', after[1] === null && after[4] === 'Penguin Party', after);

  // shake
  const shake = await page.evaluate(() => { const rec = dh.pieces[dh.mine].find(a => a[0] === 'globeshelf'); return dhGlobeShelf.shake(dh.mine, rec); });
  chk('shake swirls the snow in the globes', shake === 1, shake);

  // close
  if (how === 'pad') await padPress(1); else await tapOrClick('#dhGsX');
  await wait(300);
  chk('panel closes', await page.evaluate(() => !document.querySelector('#dhGlobePick').classList.contains('show')));
  await page.evaluate(() => { const b = document.querySelector('#dhTipX'); if (b && b.offsetParent) b.click(); }); await wait(200);
  await hideHints();
  await page.screenshot({path: `${SHOTS}/${how}-shelf-globes.png`});

  // reload: placement persists
  await page.reload(); await page.waitForSelector('#grid .card');
  await page.evaluate(() => Obby.play('dreamhouse')); await wait(1500);
  await page.evaluate(() => obbyDebug.skipDhIntro()); await wait(500);
  const re = await page.evaluate(() => { const rec = dh.pieces[dh.mine].find(a => a[0] === 'globeshelf'); return rec ? dhGlobeShelf.slots(rec).map(s => s && s.name) : null; });
  chk('after reload the shelf still holds the globe', re && re[4] === 'Penguin Party' && re[1] === null, re);

  // visiting friend: sees the globes (house snapshot carries the shelf record), cannot change them
  const visit = await page.evaluate(() => {
    const rec = dh.pieces[dh.mine].find(a => a[0] === 'globeshelf');
    const wire = JSON.parse(JSON.stringify(obbyDebug.dhWire()));
    const wired = Object.values(wire.plots).flat().find(a => a[0] === 'globeshelf');
    dh.visiting = true;
    const edit = dhGlobeShelf.setSlot(dh.mine, rec, 0, dhGlobeShelf.library()[0]);
    const near = dhGsNearSafe();
    function dhGsNearSafe(){ try { return dhGlobeShelf.near(); } catch (e){ return null; } }
    dhGlobeShelf.open({plot: dh.mine, rec});
    const el = document.querySelector('#dhGlobePick');
    const visitorUi = {lib: el.querySelectorAll('.dhgs-lib').length, remove: !!el.querySelector('#dhGsRemove'), hint: /visiting/.test(el.textContent)};
    dhGlobeShelf.close(); dh.visiting = false;
    return {wired: wired && wired[6] && wired[6].slots.map(s => s && s.name), edit, visitorUi};
  });
  chk('multiplayer snapshot carries the globes on the shelf (friends see them)', visit.wired && visit.wired[4] === 'Penguin Party', visit);
  chk('visitors can look and shake but not change the shelf', visit.edit === false && visit.visitorUi.lib === 0 && !visit.visitorUi.remove && visit.visitorUi.hint, visit);

  chk('no page errors', errs.length === 0, errs.slice(0, 3));
  const pass = results.filter(r => r.ok).length;
  console.log(`${how}: ${pass}/${results.length} passed`);
  await browser.close(); if (server && server.close) server.close();
  process.exit(pass === results.length ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
