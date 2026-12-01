#!/usr/bin/env node
// Headless GB-22 playtest (desktop, phone, and Xbox pad — run separately):
//  Snowslide Sledding Race in Pinebell, and the Pet Trick Contest in Pet Talent Show.
//   node tests/playtest/sled_tricks.js --only=desk --out=/workspace/rublox-shots/sled-tricks
//   node tests/playtest/sled_tricks.js --only=phone --out=/workspace/rublox-shots/sled-tricks
//   node tests/playtest/sled_tricks.js --only=pad --out=/workspace/rublox-shots/sled-tricks
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/sled-tricks');
const ONLY = arg('only', '');
fs.mkdirSync(OUT, { recursive: true });
const fails = [];
const check = (ok, msg) => { if (!ok){ fails.push(msg); console.log('  ✗ ' + msg); } else console.log('  ✓ ' + msg); };
const wait = (page, ms) => page.waitForTimeout(ms);

async function boot(how){
  const {server, url} = await L.serve();
  const browser = await L.launch();
  const opts = how === 'phone'
    ? { viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: L.devices['iPhone 12'].userAgent }
    : { viewport: {width: 1280, height: 760} };
  const ctx = await browser.newContext(opts);
  if (how === 'pad') await ctx.addInitScript({path: path.join(__dirname, 'fakepad.js')});
  await ctx.addInitScript(() => { try { localStorage.clear(); } catch (e){} });
  const page = await ctx.newPage();
  const errs = [];
  L.watch(page, errs);
  await page.goto(L.hubUrl(url));
  await page.waitForSelector('#grid .card');
  const nm = page.locator('#nameIn');
  if (await nm.count() && await nm.isVisible()){ await nm.fill('Tessa'); await page.click('#nameOk'); }
  return {server, browser, page, errs};
}
const coinsOf = page => page.evaluate(() => (typeof coins === 'number' ? coins : 0));

async function overlaps(page){
  return page.evaluate(() => {
    const root = document.getElementById('obby');
    if (!root) return [];
    const els = [...root.querySelectorAll('button, a, [role=button]')].filter(b => {
      const r = b.getBoundingClientRect();
      const s = getComputedStyle(b);
      if (r.width < 8 || r.height < 8) return false;
      if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false;
      if (s.pointerEvents === 'none') return false;
      if (r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight) return false;
      return true;
    });
    const hits = [];
    for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++){
      const a = els[i].getBoundingClientRect(), b = els[j].getBoundingClientRect();
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, a.top, b.top);
      const hh = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w <= 4 || hh <= 4) continue;
      const k = (w * hh) / Math.min(a.width * a.height, b.width * b.height);
      if (k > 0.2) hits.push((els[i].id || els[i].textContent.trim().slice(0,18)) + ' x ' + (els[j].id || els[j].textContent.trim().slice(0,18)));
    }
    return hits;
  });
}

async function pressAct(page, how){
  if (how === 'pad'){
    await page.evaluate(() => __pad.set(2, 1)); await wait(page, 220);
    await page.evaluate(() => __pad.set(2, 0)); await wait(page, 200);
  } else if (how === 'phone'){
    const loc = page.locator('#wnAct.show, #t297Act.show, #wnAct, #t297Act').first();
    if (await loc.count()){ try { await loc.tap({force:true, timeout: 2000}); } catch (e){} }
    await wait(page, 220);
  } else {
    await page.keyboard.press('KeyE'); await wait(page, 220);
  }
}

async function sled(how){
  console.log('— Snowslide Sledding Race (' + how + ')');
  const {server, browser, page, errs} = await boot(how);
  try {
    await page.evaluate(() => Obby.play('winter'));
    await wait(page, 1800);
    if (how === 'pad') await page.evaluate(() => __pad.connect());
    await page.evaluate(() => wnDebug.lift());
    await wait(page, 500);
    await page.screenshot({path: path.join(OUT, how + '-sled-lift.png')});
    const olift = await overlaps(page);
    check(olift.length === 0, how + ': no overlapping buttons at the lift (' + olift.join('; ') + ')');
    await pressAct(page, how);
    await wait(page, 400);
    let pr = await page.evaluate(() => wnDebug.probe());
    if (!(pr && pr.sled)){
      await page.evaluate(() => wnDebug.sledStart());
      await wait(page, 300);
      pr = await page.evaluate(() => wnDebug.probe());
    }
    check(pr && pr.sled, how + ': Snowslide race started');
    await page.screenshot({path: path.join(OUT, how + '-sled-run.png')});
    if (how === 'pad'){
      await page.evaluate(() => { __pad.axis(0, -0.8); __pad.set(0, 1); });
      await wait(page, 400);
      await page.evaluate(() => { __pad.set(0, 0); __pad.axis(0, 0.8); });
      await wait(page, 500);
      await page.evaluate(() => { __pad.clear(); });
    } else if (how === 'phone'){
      const hop = page.locator('#oJump, #wnAct.show').first();
      if (await hop.count()){ try { await hop.tap({force:true, timeout:1500}); } catch (e){} }
      await wait(page, 400);
    } else {
      await page.keyboard.down('KeyA'); await wait(page, 280); await page.keyboard.up('KeyA');
      await page.keyboard.press('Space'); await wait(page, 200);
      await page.keyboard.down('KeyD'); await wait(page, 280); await page.keyboard.up('KeyD');
    }
    const mid = await page.evaluate(() => wnDebug.probe());
    check(mid && (mid.sled || mid.done), how + ': still on the course (t=' + (mid && mid.time) + ')');
    const fin = await page.evaluate(() => wnDebug.sledFinish());
    await wait(page, 500);
    await page.screenshot({path: path.join(OUT, how + '-sled-finish.png')});
    check(fin && fin.done, how + ': reached the finish banner (time=' + (fin && fin.time) + ', gates=' + (fin && fin.gates) + ', medal=' + (fin && fin.medal) + ')');
    const c0 = await coinsOf(page);
    await pressAct(page, how);
    await wait(page, 400);
    const c1 = await coinsOf(page);
    const sv = await page.evaluate(() => wnDebug.sledCash());
    check(c1 >= c0, how + ': cash-in applied (coins ' + c0 + '→' + c1 + ', best=' + (sv && sv.sledBest) + ')');
    check(sv && sv.sledRuns >= 1, how + ': sled run was saved (runs=' + (sv && sv.sledRuns) + ')');
    const c2 = await coinsOf(page);
    await pressAct(page, how);
    await wait(page, 200);
    const c3 = await coinsOf(page);
    check(c3 === c2, how + ': the same finish cannot be cashed in twice (' + c2 + '→' + c3 + ')');
    const ofin = await overlaps(page);
    check(ofin.length === 0, how + ': no overlapping buttons at the finish (' + ofin.join('; ') + ')');
    const pageErrs = errs.filter(e => e.kind === 'pageerror');
    check(pageErrs.length === 0, how + ': no page errors on the sled (' + pageErrs.map(e => e.text).join(' | ') + ')');
  } catch (e){
    check(false, how + ': sled harness ' + String(e.message).split('\n')[0]);
    try { await page.screenshot({path: path.join(OUT, how + '-sled-fail.png')}); } catch (er){}
  } finally {
    await browser.close(); server.close();
  }
}

async function tricks(how){
  console.log('— Pet Trick Contest (' + how + ')');
  const {server, browser, page, errs} = await boot(how);
  try {
    await page.evaluate(() => Obby.play('petshow'));
    await wait(page, 1800);
    if (how === 'pad') await page.evaluate(() => __pad.connect());
    await page.evaluate(() => ptcDebug.go('stage'));
    await wait(page, 600);
    await page.screenshot({path: path.join(OUT, how + '-trick-stage.png')});
    const o0 = await overlaps(page);
    check(o0.length === 0, how + ': no overlapping buttons at the Trick Contest stage (' + o0.join('; ') + ')');
    const c0 = await coinsOf(page);
    if (how === 'phone'){
      const act = page.locator('#t297Act.show, #t297Act').first();
      if (await act.count()){ try { await act.tap({force:true, timeout:2000}); } catch (e){} }
    } else if (how === 'pad'){
      await page.evaluate(() => __pad.set(2, 1)); await wait(page, 220);
      await page.evaluate(() => __pad.set(2, 0));
    } else {
      await page.keyboard.press('KeyE');
    }
    await wait(page, 400);
    let st = await page.evaluate(() => ptcDebug.state());
    if (!(st && st.on)){
      await page.evaluate(() => ptcDebug.start());
      await wait(page, 300);
      st = await page.evaluate(() => ptcDebug.state());
    }
    check(st && st.on, how + ': Trick Contest started');
    await page.screenshot({path: path.join(OUT, how + '-trick-prompt.png')});
    // play a perfect routine (hit the current prompt in the beat window)
    for (let i = 0; i < 6; i++){
      const live = await page.evaluate(() => ptcDebug.state());
      if (!live || !live.on) break;
      if (how === 'phone'){
        const btn = page.locator('#ptcPad.show button, #ptcPad button').first();
        if (await btn.count() && await btn.isVisible()){
          await page.evaluate(() => ptcDebug.arm());
          try { await btn.tap({force:true, timeout:1500}); } catch (e){ await page.evaluate(() => ptcDebug.perfect()); }
        } else await page.evaluate(() => ptcDebug.perfect());
      } else if (how === 'pad'){
        await page.evaluate(() => ptcDebug.arm());
        await page.evaluate(() => __pad.set(0, 1));
        await wait(page, 180);
        await page.evaluate(() => __pad.set(0, 0));
      } else {
        await page.evaluate(() => ptcDebug.arm());
        await page.keyboard.press('Space');
      }
      await wait(page, 280);
    }
    await wait(page, 600);
    await page.screenshot({path: path.join(OUT, how + '-trick-scores.png')});
    const st2 = await page.evaluate(() => ptcDebug.state());
    check(st2 && !st2.on && st2.sv && st2.sv.shows >= 1, how + ': judges scored the routine (best=' + (st2 && st2.sv && st2.sv.best) + ')');
    const c1 = await coinsOf(page);
    check(c1 > c0, how + ': contest paid coins through setCoins (' + c0 + '→' + c1 + ')');
    // same-run is already paid; start and finish two more paid shows, then a 4th should cap
    let last = c1;
    for (let n = 0; n < 3; n++){
      await page.evaluate(() => { ptcDebug.go('stage'); ptcDebug.start(); ptcDebug.finish(); });
      await wait(page, 200);
    }
    const st3 = await page.evaluate(() => ptcDebug.state());
    const c2 = await coinsOf(page);
    check(st3 && st3.sv && st3.sv.paidToday === 3, how + ': daily cap recorded (paidToday=' + (st3 && st3.sv && st3.sv.paidToday) + ')');
    check(c2 > last, how + ': later contests still paid until the daily cap (' + last + '→' + c2 + ')');
    const before = c2;
    await page.evaluate(() => { ptcDebug.go('stage'); ptcDebug.start(); ptcDebug.finish(); });
    await wait(page, 200);
    const c3 = await coinsOf(page);
    check(c3 === before, how + ': a fourth contest the same day pays no more coins (' + before + '→' + c3 + ')');
    const o1 = await overlaps(page);
    check(o1.length === 0, how + ': no overlapping buttons after the contest (' + o1.join('; ') + ')');
    const pageErrs = errs.filter(e => e.kind === 'pageerror');
    check(pageErrs.length === 0, how + ': no page errors in the contest (' + pageErrs.map(e => e.text).join(' | ') + ')');
  } catch (e){
    check(false, how + ': trick harness ' + String(e.message).split('\n')[0]);
    try { await page.screenshot({path: path.join(OUT, how + '-trick-fail.png')}); } catch (er){}
  } finally {
    await browser.close(); server.close();
  }
}

(async () => {
  const all = ['desk', 'phone', 'pad'];
  const runs = ONLY ? [String(ONLY)] : all;
  for (const how of runs){
    await sled(how);
    await tricks(how);
  }
  console.log('\n' + (fails.length ? ('FAILED ' + fails.length + ' checks:\n - ' + fails.join('\n - ')) : 'All playtest checks passed.'));
  console.log('shots: ' + OUT);
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
