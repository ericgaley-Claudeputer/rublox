#!/usr/bin/env node
// Headless playtest for the Blockshot Arena follow-cam (watch another player while you are tagged out).
//   node tests/playtest/followcam.js [--mobile|--pad]
const path = require('path');
const fs = require('fs');
const L = require('./lib');
const how = process.argv.includes('--mobile') ? 'mobile' : process.argv.includes('--pad') ? 'pad' : 'desktop';
const SHOTS = process.env.SHOTS || '/workspace/rublox-shots/followcam';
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
  await page.evaluate(() => { localStorage.removeItem('rubloxBlasterV1'); Obby.play('blaster'); });
  await page.waitForFunction(() => document.querySelector('#blPick.show'), null, {timeout: 20000}); await wait(600);
  if (how === 'pad') await page.evaluate(() => __pad.connect());
  const tapOrClick = async sel => { if (how === 'mobile') await page.locator(sel).tap(); else await page.locator(sel).click(); };
  const padPress = async i => { await page.evaluate(i => __pad.set(i, 1), i); await wait(160); await page.evaluate(i => __pad.set(i, 0), i); await wait(500); };
  const SP = () => page.evaluate(() => blDebug.spec());
  const ST = () => page.evaluate(() => blDebug.state());
  const startMode = async (md, map) => {
    await tapOrClick(`#blPick .blmd[data-mode="${md}"]`); await wait(120);
    await tapOrClick(`#blPick .blmap[data-map="${map}"]`); await wait(120);
    await tapOrClick('#blStart'); await wait(400);
    await page.evaluate(() => blDebug.skipReady()); await wait(300);
  };
  const cycle = async dir => {
    if (how === 'pad') await padPress(dir > 0 ? 5 : 4);
    else if (how === 'mobile') await tapOrClick(dir > 0 ? '#blSpecNext' : '#blSpecPrev');
    else await page.keyboard.press(dir > 0 ? 'KeyE' : 'KeyQ');
    await wait(400);
  };

  await startMode('lms', 'toybox');
  const s0 = await SP();
  chk('no follow-cam while you are still in', !s0.on && !s0.row, s0);
  for (let i = 0; i < 3; i++){ await page.evaluate(() => blDebug.tagMe('bot1')); await wait(150); }
  await wait(900);
  const s1 = await SP();
  chk('Last One Standing: out of lives starts the follow-cam on a bot that is still in', s1.on && s1.list.includes(s1.uid) && s1.row, s1);
  chk('follow-cam bar shows who you are watching', /👀 Watching .+/.test(s1.name) && !/Watching You$/.test(s1.name), s1.name);
  const near = await page.evaluate(() => { const sp = blDebug.spec(), t = blDebug.botPos(+sp.uid.replace('bot', '')); return t ? Math.hypot(sp.cam.x - t.x, sp.cam.z - t.z) : 99; });
  chk('camera sits in third person near the followed player (2–11 m)', near > 2 && near < 11, {near});
  await page.screenshot({path: `${SHOTS}/${how}-followcam.png`});

  const a = (await SP()).uid;
  const dis = await page.evaluate(() => ({p: document.getElementById('blSpecPrev').disabled, n: document.getElementById('blSpecNext').disabled, list: blDebug.spec().list}));
  await page.evaluate(() => { window.__spLog = []; const o = blDebug.specCycle; });
  await cycle(1);
  const b = (await SP()).uid;
  chk(`next player (${how === 'pad' ? 'RB' : how === 'mobile' ? 'on-screen ▶' : 'E'})`, b !== a && (await SP()).list.includes(b), {a, b, dis});
  await page.screenshot({path: `${SHOTS}/${how}-followcam-next.png`});
  await cycle(-1);
  const c = (await SP()).uid;
  chk(`previous player (${how === 'pad' ? 'LB' : how === 'mobile' ? 'on-screen ◀' : 'Q'})`, c === a, {a, c});
  if (how === 'desktop'){ await page.keyboard.press('ArrowRight'); await wait(400); chk('arrow key → goes to the next player', (await SP()).uid !== a); await page.keyboard.press('ArrowLeft'); await wait(400); }
  if (how === 'pad'){ await padPress(15); chk('D-pad right goes to the next player', (await SP()).uid !== a); await padPress(14); await wait(300); chk('D-pad left goes back', (await SP()).uid === a); }

  // the followed player is tagged out (loses all lives) -> switch to another one
  const cur = (await SP()).uid, idx = +cur.replace('bot', '');
  for (let i = 0; i < 3; i++){ await page.evaluate(i => { const B = blDebug.botPos(i); if (B && B.out > 0) return; blDebug.tagBot(i, 'bot5'); }, idx); await wait(2700); }
  await wait(700);
  const s2 = await SP(), st2 = await ST();
  chk('when the followed player is out of lives, the camera switches to another one still in', st2.lives[cur] === 0 && s2.on && s2.uid !== cur && s2.list.includes(s2.uid), {cur, s2, lives: st2.lives});

  // multiplayer: a real friend's avatar can be followed too
  await page.evaluate(() => blDebug.fakeRemoteAt('gN', 4, 4, 0));
  await wait(300);
  const list = (await SP()).list;
  chk('multiplayer: real players still in are on the watch list', list.includes('gN'), list);
  let guard = 0; while ((await SP()).uid !== 'gN' && guard++ < 8) await cycle(1);
  await wait(600);
  const s3 = await SP();
  chk('multiplayer: you can cycle to a real friend and the bar shows their name', s3.uid === 'gN' && /Nora/.test(s3.name), s3);
  await page.evaluate(() => blDebug.fakeRemoteAt('gN', 4, 4, 0, true)); await wait(600);
  chk('multiplayer: when that friend leaves, the camera goes back to a bot', (await SP()).uid !== 'gN' && (await SP()).on, await SP());

  // match end -> normal
  await page.evaluate(() => blDebug.endNow()); await wait(1200);
  const s4 = await SP(), st4 = await ST();
  chk('match end returns to the normal camera (follow-cam off, bar hidden)', st4.phase === 'end' && !s4.on && !s4.row, {s4, phase: st4.phase});

  // other modes: the short respawn wait also gets the follow-cam
  await page.evaluate(() => { document.querySelectorAll('#blUnlock.show').forEach(e => e.classList.remove('show')); });
  await tapOrClick('#blEndMaps'); await wait(300);
  await startMode('ffa', 'toybox');
  await page.evaluate(() => blDebug.tagMe('bot1')); await wait(500);
  const s5 = await SP();
  chk('Free-for-All: the respawn wait uses the follow-cam too', s5.on, s5);
  await wait(3200);
  const s6 = await SP();
  chk('Free-for-All: back in after respawn = normal first-person view', !s6.on && !s6.row, s6);

  chk('no page errors', errs.length === 0, errs.slice(0, 5));
  await browser.close(); server.close();
  const bad = results.filter(r => !r.ok);
  console.log(`\n${how}: ${results.length - bad.length}/${results.length} passed`);
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
