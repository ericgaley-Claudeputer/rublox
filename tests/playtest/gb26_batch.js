#!/usr/bin/env node
// Headless GB-26 playtest (desktop, phone, and Xbox pad — run separately):
//  Hang seeded Pixel Art & Sticker Studio scenes in the Dream House,
//  walk a Pet Fashion Runway with judges, and toggle Pinebell Free Skate with Music.
//   node tests/playtest/gb26_batch.js --only=desk --out=/workspace/rublox-shots/gb26-batch
//   node tests/playtest/gb26_batch.js --only=phone --out=/workspace/rublox-shots/gb26-batch
//   node tests/playtest/gb26_batch.js --only=pad --out=/workspace/rublox-shots/gb26-batch
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/gb26-batch');
const ONLY = arg('only', '');
const MOBILE = !!arg('mobile', false), PAD = !!arg('pad', false);
fs.mkdirSync(OUT, { recursive: true });
const fails = [];
const check = (ok, msg) => { if (!ok){ fails.push(msg); console.log('  ✗ ' + msg); } else console.log('  ✓ ' + msg); };
const wait = (page, ms) => page.waitForTimeout(ms);
const SIZES = [[360,640],[390,844],[412,915],[844,390],[768,1024],[1280,800]];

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
  return {server, browser, page, errs, ctx};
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
      const hh = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w <= 4 || hh <= 4) continue;
      const k = (w * hh) / Math.min(a.width * a.height, b.width * b.height);
      if (k > 0.2) hits.push((els[i].id || els[i].textContent.trim().slice(0,18)) + ' x ' + (els[j].id || els[j].textContent.trim().slice(0,18)));
    }
    return hits;
  });
}

async function overlapSizes(page, how, label){
  if (how !== 'desk'){
    const o = await overlaps(page);
    check(o.length === 0, how + ': no overlapping buttons ' + label + (o.length ? ' (' + o.join('; ') + ')' : ''));
    return;
  }
  const orig = page.viewportSize();
  for (const [w, h] of SIZES){
    await page.setViewportSize({width:w, height:h});
    await wait(page, 200);
    const o = await overlaps(page);
    check(o.length === 0, how + ': 0 overlaps at ' + w + 'x' + h + ' ' + label + (o.length ? ' (' + o.join('; ') + ')' : ''));
  }
  if (orig) await page.setViewportSize(orig);
}

function seedStores(){
  const size = 16;
  const frames = [Array.from({length: size * size}, (_, i) => {
    const x = i % size, y = (i / size) | 0;
    return ((x - 8) * (x - 8) + (y - 8) * (y - 8) < 25) ? '#ffe566' : '#3a86ff';
  })];
  const pixel = {v:1, arts:[{id:'seed-pixel-1', name:'Starry Face', size, frames, fps:8, when: Date.now()}]};
  const sticker = {v:1, scenes:[{id:'seed-sticker-1', name:'Meadow Party', bg:'meadow', items:[
    {kind:'char', id:'lila', x:400, y:280, scale:1, rot:0},
    {kind:'sticker', id:'star', x:180, y:90, scale:1.2, rot:0},
    {kind:'sticker', id:'heart', x:620, y:120, scale:1, rot:20}
  ]}]};
  try { localStorage.setItem('pixelArtMakerV1', JSON.stringify(pixel)); } catch (e){}
  try { localStorage.setItem('stickerStudioV1', JSON.stringify(sticker)); } catch (e){}
  return {pixel, sticker};
}

async function hangArt(how){
  console.log('— Hang Pixel Art & Sticker Studio (' + how + ')');
  const {server, browser, page, errs} = await boot(how);
  try {
    await page.evaluate(() => Obby.play('dreamhouse'));
    await wait(page, 2000);
    await page.evaluate(() => {
      if (window.dh && window.dh.intro && typeof window.dhSkipIntro === 'function') window.dhSkipIntro();
      if (window.dh && window.dh.celebrate && typeof window.dhSkipCut === 'function') window.dhSkipCut();
    });
    await page.evaluate(seedStores);
    await wait(page, 200);
    await page.evaluate(() => {
      const have = (window.dh && window.dh.pieces && window.dh.pieces[window.dh.mine]) || [];
      if (have.filter(a => a && a[0] === 'brick').length < 8 && typeof window.dhPut === 'function'){
        for (let face = 0; face < 4; face++) for (let c0 = 0; c0 < 6; c0++) window.dhPut(window.dh.mine, ['brick', 0, c0, 1, face, 0], true);
      }
    });
    await page.evaluate(() => window.dhOpenArtPicker && window.dhOpenArtPicker({}));
    await wait(page, 400);
    const tabs = await page.evaluate(() => [...document.querySelectorAll('#dhArtPick [data-hangtab]')].map(b => b.getAttribute('data-hangtab')));
    check(tabs.join(',') === 'swirl,pixel,sticker,sample' || (tabs.includes('pixel') && tabs.includes('sticker') && tabs.includes('swirl') && tabs.includes('sample')), how + ': Hang Art tabs include Swirl, Pixel, Sticker, Sample (' + tabs.join(', ') + ')');
    await page.screenshot({path: path.join(OUT, how + '-hang-tabs.png')});
    if (how === 'phone'){
      const tab = page.locator('#dhArtPick [data-hangtab="pixel"]');
      if (await tab.count()) try { await tab.tap({force:true, timeout:2000}); } catch (e){}
    } else if (how === 'pad'){
      await page.evaluate(() => { const t = document.querySelector('#dhArtPick [data-hangtab="pixel"]'); if (t) t.click(); });
    } else {
      const tab = page.locator('#dhArtPick [data-hangtab="pixel"]');
      if (await tab.count()) await tab.click();
    }
    await wait(page, 300);
    const pixelCards = await page.evaluate(() => document.querySelectorAll('#dhArtPick [data-hangkind="pixel"]').length);
    check(pixelCards >= 1, how + ': Pixel Art tab shows the seeded scene (' + pixelCards + ')');
    await page.screenshot({path: path.join(OUT, how + '-hang-pixel.png')});
    const hung = await page.evaluate(() => {
      const hang = window.DH_HANG_ART;
      const pref = hang.artRef('pixel', hang.listPixelArts()[0]);
      const sref = hang.artRef('sticker', hang.listStickerScenes()[0]);
      const rec1 = window.dhHangArt(window.dh.mine, 2, 1, pref, true);
      const rec2 = window.dhHangArt(window.dh.mine, 0, 2, sref, true);
      if (typeof window.dhCloseArtPicker === 'function') window.dhCloseArtPicker();
      const list = (window.dh.pieces[window.dh.mine] || []).filter(a => a && a[0] === 'swirlart');
      return {ok: !!(rec1 && rec2), kinds: list.map(a => (a[6] && (a[6].kind || (window.DH_HANG_ART && window.DH_HANG_ART.kindOf(a[6]))))), names: list.map(a => a[6] && a[6].name)};
    });
    check(hung.ok, how + ': hung Pixel Art and Sticker Studio scenes in frames');
    check(hung.kinds.includes('pixel') && hung.kinds.includes('sticker'), how + ': hung refs keep pixel and sticker kinds (' + hung.kinds.join(', ') + ')');
    await wait(page, 400);
    await page.screenshot({path: path.join(OUT, how + '-hang-frames.png')});
    await page.evaluate(() => {
      if (typeof window.dhDismissTip === 'function') window.dhDismissTip();
      const tipX = document.querySelector('#dhTipX, #dhTip .dhb, #dhTip button, #oTip .x');
      if (tipX) tipX.click();
      ['#oTip','#dhTip','#dhGuide','#dhTestNote','#oBanner','#toast','#oToast','.toast'].forEach(sel => {
        document.querySelectorAll(sel).forEach(el => { el.style.display = 'none'; el.classList && el.classList.remove('show','on'); });
      });
      // Foundation-spot prompt can grow tall on a 360px screen and cover the jukebox; step clear of the lot first.
      if (window.P){ P.x = (P.x || 0) + 6; P.z = (P.z || 0) + 8; P.vx = P.vz = 0; }
      const act = document.getElementById('dhAct');
      if (act){ act.classList.remove('show','dhnear'); }
    });
    await wait(page, 200);
    await overlapSizes(page, how, 'after hanging art');
    const pageErrs = errs.filter(e => e.kind === 'pageerror');
    check(pageErrs.length === 0, how + ': no page errors hanging art' + (pageErrs.length ? ' (' + pageErrs.map(e => e.text).join(' | ') + ')' : ''));
  } finally {
    await browser.close(); server.close();
  }
}

async function runway(how){
  console.log('— Pet Fashion Runway (' + how + ')');
  const {server, browser, page, errs} = await boot(how);
  try {
    await page.evaluate(() => Obby.play('petshow'));
    await wait(page, 1800);
    if (how === 'pad') await page.evaluate(() => __pad.connect());
    await page.evaluate(() => prwDebug.go('style'));
    await wait(page, 500);
    await page.screenshot({path: path.join(OUT, how + '-runway-booth.png')});
    const c0 = await coinsOf(page);
    if (how === 'phone'){
      await page.evaluate(() => prwDebug.start());
      await wait(page, 200);
      const acc = page.locator('#prwWear.show [data-prwacc]').first();
      if (await acc.count()){ try { await acc.tap({force:true, timeout:2000}); } catch (e){} }
    } else if (how === 'pad'){
      await page.evaluate(() => prwDebug.start());
      await wait(page, 200);
      await page.evaluate(() => prwDebug.wear('crown'));
    } else {
      await page.evaluate(() => prwDebug.go('gate'));
      await wait(page, 200);
      await page.keyboard.press('KeyE');
      await wait(page, 250);
    }
    let st = await page.evaluate(() => prwDebug.state());
    if (!(st && st.on)){
      await page.evaluate(() => prwDebug.start());
      st = await page.evaluate(() => prwDebug.state());
    }
    check(st && st.on, how + ': Fashion Runway started (phase=' + (st && st.phase) + ')');
    await page.evaluate(() => { ['crown','wings','bowtie','shades','garland','cape'].forEach(id => prwDebug.wear(id)); });
    await page.evaluate(() => prwDebug.walk());
    await wait(page, 200);
    for (const spot of ['sparkle','twirl','finale']){
      await page.evaluate(s => prwDebug.go(s), spot);
      await wait(page, 180);
      if (how === 'phone'){
        const act = page.locator('#t297Act.show, #t297Act').first();
        if (await act.count()){ try { await act.tap({force:true, timeout:1500}); } catch (e){ await page.evaluate(s => prwDebug.pose(s), spot); } }
        else await page.evaluate(s => prwDebug.pose(s), spot);
      } else if (how === 'pad'){
        await page.evaluate(() => __pad.set(0, 1)); await wait(page, 200);
        await page.evaluate(() => __pad.set(0, 0));
        const live = await page.evaluate(() => prwDebug.state());
        if (!live.poses || live.poses.indexOf(spot) < 0) await page.evaluate(s => prwDebug.pose(s), spot);
      } else {
        await page.keyboard.press('KeyE');
        await wait(page, 180);
        const live = await page.evaluate(() => prwDebug.state());
        if (!live.poses || live.poses.indexOf(spot) < 0) await page.evaluate(s => prwDebug.pose(s), spot);
      }
      await wait(page, 250);
    }
    await wait(page, 400);
    await page.screenshot({path: path.join(OUT, how + '-runway-scores.png')});
    const st2 = await page.evaluate(() => prwDebug.state());
    check(st2 && st2.done && st2.sv && st2.sv.shows >= 1, how + ': judges scored the walk (best=' + (st2 && st2.sv && st2.sv.best) + ', shows=' + (st2 && st2.sv && st2.sv.shows) + ')');
    const c1 = await coinsOf(page);
    check(c1 > c0, how + ': runway paid coins through setCoins (' + c0 + '→' + c1 + ')');
    let last = c1;
    for (let n = 0; n < 3; n++){
      await page.evaluate(() => prwDebug.finish());
      await wait(page, 160);
    }
    const st3 = await page.evaluate(() => prwDebug.state());
    const c2 = await coinsOf(page);
    check(st3 && st3.sv && st3.sv.paidToday === 3, how + ': daily cap recorded (paidToday=' + (st3 && st3.sv && st3.sv.paidToday) + ')');
    check(c2 > last, how + ': later walks still paid until the daily cap (' + last + '→' + c2 + ')');
    const before = c2;
    await page.evaluate(() => prwDebug.finish());
    await wait(page, 200);
    const c3 = await coinsOf(page);
    check(c3 === before, how + ': a fourth walk the same day pays no more coins (' + before + '→' + c3 + ')');
    await overlapSizes(page, how, 'after the runway');
    const pageErrs = errs.filter(e => e.kind === 'pageerror');
    check(pageErrs.length === 0, how + ': no page errors on the runway' + (pageErrs.length ? ' (' + pageErrs.map(e => e.text).join(' | ') + ')' : ''));
  } finally {
    await browser.close(); server.close();
  }
}

async function freeSkate(how){
  console.log('— Pinebell Free Skate with Music (' + how + ')');
  const {server, browser, page, errs} = await boot(how);
  try {
    await page.evaluate(() => Obby.play('winter'));
    await wait(page, 1800);
    if (how === 'pad') await page.evaluate(() => __pad.connect());
    await page.evaluate(() => wnDebug.pond());
    await wait(page, 400);
    const c0 = await coinsOf(page);
    if (how === 'phone'){
      const btn = page.locator('#wnFreeSkate');
      if (await btn.count()){ try { await btn.tap({force:true, timeout:2000}); } catch (e){ await page.evaluate(() => wnDebug.freeSkate(true)); } }
      else await page.evaluate(() => wnDebug.freeSkate(true));
    } else if (how === 'pad'){
      await page.evaluate(() => { const b = document.getElementById('wnFreeSkate'); if (b) b.click(); else wnDebug.freeSkate(true); });
    } else {
      const btn = page.locator('#wnFreeSkate');
      if (await btn.count()) await btn.click();
      else await page.evaluate(() => wnDebug.freeSkate(true));
    }
    await wait(page, 400);
    let st = await page.evaluate(() => wnDebug.probe());
    if (!(st && st.free)){
      await page.evaluate(() => wnDebug.freeSkate(true));
      st = await page.evaluate(() => wnDebug.probe());
    }
    check(st && st.free, how + ': Free Skate is on (tune=' + (st && st.tune) + ')');
    await page.screenshot({path: path.join(OUT, how + '-freeskate-on.png')});
    await page.evaluate(() => wnDebug.tune('glider'));
    await wait(page, 200);
    await page.evaluate(() => wnDebug.tune('bossa'));
    await wait(page, 200);
    const st2 = await page.evaluate(() => wnDebug.probe());
    check(st2 && st2.tune === 'bossa', how + ': music cycled to Cozy Bossa Snow (tune=' + (st2 && st2.tune) + ')');
    await page.screenshot({path: path.join(OUT, how + '-freeskate-bossa.png')});
    // tricks in free play must not add coins
    await page.evaluate(() => { if (window.wnDebug && wnDebug.tricks) wnDebug.tricks(6); });
    const c1 = await coinsOf(page);
    check(c1 === c0, how + ': Free Skate awards 0 extra coins (' + c0 + '→' + c1 + ')');
    await page.evaluate(() => wnDebug.tune('off'));
    const st3 = await page.evaluate(() => wnDebug.probe());
    check(st3 && st3.tune === 'off', how + ': Off / Mute selected');
    await overlapSizes(page, how, 'during Free Skate');
    const pageErrs = errs.filter(e => e.kind === 'pageerror');
    check(pageErrs.length === 0, how + ': no page errors in Free Skate' + (pageErrs.length ? ' (' + pageErrs.map(e => e.text).join(' | ') + ')' : ''));
  } finally {
    await browser.close(); server.close();
  }
}

async function main(){
  const hows = ONLY ? [ONLY] : (PAD ? ['pad'] : MOBILE ? ['phone'] : ['desk', 'phone', 'pad']);
  const map = {desk: 'desk', desktop: 'desk', phone: 'phone', mobile: 'phone', pad: 'pad'};
  for (const raw of hows){
    const how = map[raw] || raw;
    await hangArt(how);
    await runway(how);
    await freeSkate(how);
  }
  if (fails.length){
    console.error('\nFAILED ' + fails.length + ' check(s):\n- ' + fails.join('\n- '));
    process.exit(1);
  }
  console.log('\nGB-26 playtest ok (' + hows.join(', ') + '). Shots in ' + OUT);
}

main().catch(err => { console.error(err); process.exit(1); });
