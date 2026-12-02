#!/usr/bin/env node
// Headless GB-30 playtest (desktop, phone, and Xbox pad — run separately):
//  Hang a seeded Comic Strip in the Dream House and Museum,
//  snap and pin a Talent Show photo on the Photo Wall,
//  and complete a Pet Spa session (checking the 3-paid-sessions-a-day cap).
//   node tests/playtest/gb30_batch.js --only=desk --out=/workspace/rublox-shots/gb30-batch
//   node tests/playtest/gb30_batch.js --only=phone --out=/workspace/rublox-shots/gb30-batch
//   node tests/playtest/gb30_batch.js --only=pad --out=/workspace/rublox-shots/gb30-batch
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/gb30-batch');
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

function seedComic(){
  const panel = (bg, text) => ({
    bg,
    strokes: [{color:'#111111', size:8, eraser:false, points:[{x:0.2,y:0.4},{x:0.8,y:0.55}]}],
    stickers: [{id:'cat', x:0.5, y:0.55, s:0.3}],
    bubbles: [{type:'speech', x:0.5, y:0.22, w:0.5, h:0.22, text}]
  });
  const comic = {v:1, comics:[{id:'seed-comic-1', title:'Paws on Parade', layout:'3', panels:[panel('sky','Hi!'), panel('meadow','Wow!'), panel('sunset','Yay!')], when: Date.now()}]};
  try { localStorage.setItem('comicMakerV1', JSON.stringify(comic)); } catch (e){}
  return comic;
}

async function hangComics(how){
  console.log('— Hang Comic Strips (' + how + ')');
  const {server, browser, page, errs} = await boot(how);
  try {
    await page.evaluate(() => Obby.play('dreamhouse'));
    await wait(page, 2000);
    await page.evaluate(() => {
      if (window.dh && window.dh.intro && typeof window.dhSkipIntro === 'function') window.dhSkipIntro();
      if (window.dh && window.dh.celebrate && typeof window.dhSkipCut === 'function') window.dhSkipCut();
    });
    await page.evaluate(seedComic);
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
    check(tabs.includes('comic') && tabs.includes('swirl') && tabs.includes('pixel') && tabs.includes('sticker') && tabs.includes('sample'), how + ': Hang Art tabs include Comic Strips (' + tabs.join(', ') + ')');
    await page.screenshot({path: path.join(OUT, how + '-hang-tabs.png')});
    if (how === 'phone'){
      const tab = page.locator('#dhArtPick [data-hangtab="comic"]');
      if (await tab.count()) try { await tab.tap({force:true, timeout:2000}); } catch (e){}
    } else if (how === 'pad'){
      await page.evaluate(() => { const t = document.querySelector('#dhArtPick [data-hangtab="comic"]'); if (t) t.click(); });
    } else {
      const tab = page.locator('#dhArtPick [data-hangtab="comic"]');
      if (await tab.count()) await tab.click();
    }
    await wait(page, 300);
    const comicCards = await page.evaluate(() => document.querySelectorAll('#dhArtPick [data-hangkind="comic"]').length);
    check(comicCards >= 1, how + ': Comic Strips tab shows the seeded comic (' + comicCards + ')');
    await page.screenshot({path: path.join(OUT, how + '-hang-comic.png')});
    const hung = await page.evaluate(() => {
      const hang = window.DH_HANG_ART;
      const cref = hang.artRef('comic', hang.listComics()[0]);
      const rec = window.dhHangArt(window.dh.mine, 2, 1, cref, true);
      if (typeof window.dhCloseArtPicker === 'function') window.dhCloseArtPicker();
      const list = (window.dh.pieces[window.dh.mine] || []).filter(a => a && a[0] === 'swirlart');
      return {ok: !!rec, kinds: list.map(a => (a[6] && (a[6].kind || (window.DH_HANG_ART && window.DH_HANG_ART.kindOf(a[6]))))), names: list.map(a => a[6] && a[6].name), coins: rec && rec.coins};
    });
    check(hung.ok, how + ': hung a Comic Strip in a Dream House frame');
    check(hung.kinds.includes('comic'), how + ': hung ref keeps comic kind (' + hung.kinds.join(', ') + ')');
    await wait(page, 400);
    await page.screenshot({path: path.join(OUT, how + '-hang-house.png')});
    await page.evaluate(() => {
      if (typeof window.dhDismissTip === 'function') window.dhDismissTip();
      const tipX = document.querySelector('#dhTipX, #dhTip .dhb, #dhTip button, #oTip .x');
      if (tipX) tipX.click();
      ['#oTip','#dhTip','#dhGuide','#dhTestNote','#oBanner','#toast','#oToast','.toast'].forEach(sel => {
        document.querySelectorAll(sel).forEach(el => { el.style.display = 'none'; el.classList && el.classList.remove('show','on'); });
      });
      if (window.P){ P.x = (P.x || 0) + 6; P.z = (P.z || 0) + 8; P.vx = P.vz = 0; }
      const act = document.getElementById('dhAct');
      if (act){ act.classList.remove('show','dhnear'); }
    });
    await wait(page, 200);
    await overlapSizes(page, how, 'after hanging a comic in Dream House');

    await page.evaluate(() => Obby.play('museum'));
    await wait(page, 2200);
    await page.evaluate(seedComic);
    const museum = await page.evaluate(() => {
      const hang = window.DH_HANG_ART;
      const list = hang.listComics();
      const ref = hang.artRef('comic', list[0]);
      const frame = (window.MuseumRules && window.MuseumRules.MU_GALLERY && window.MuseumRules.MU_GALLERY[0]) || {id:'gal-a'};
      const rec = window.muHangArt ? window.muHangArt(frame.id, ref, true) : (window.muDebug && window.muDebug.hang(frame.id, ref, true));
      return {ok: !!(rec && (rec.ok || rec === true)), kind: ref.kind, name: ref.name, coins: rec && rec.coins};
    });
    check(museum.ok && museum.kind === 'comic', how + ': hung the seeded Comic Strip in Brightwhistle Museum');
    await wait(page, 400);
    await page.screenshot({path: path.join(OUT, how + '-hang-museum.png')});
    await page.evaluate(() => {
      ['#oTip','#oBanner','#toast','#muArtPick'].forEach(sel => {
        document.querySelectorAll(sel).forEach(el => { el.style.display = 'none'; el.classList && el.classList.remove('show','on'); });
      });
    });
    await overlapSizes(page, how, 'after hanging a comic in the Museum');
    const pageErrs = errs.filter(e => e.kind === 'pageerror');
    check(pageErrs.length === 0, how + ': no page errors hanging comics' + (pageErrs.length ? ' (' + pageErrs.map(e => e.text).join(' | ') + ')' : ''));
  } finally {
    await browser.close(); server.close();
  }
}

async function photoWall(how){
  console.log('— Talent Show Photo Wall (' + how + ')');
  const {server, browser, page, errs} = await boot(how);
  try {
    await page.evaluate(() => Obby.play('petshow'));
    await wait(page, 2200);
    const before = await coinsOf(page);
    const snapped = await page.evaluate(() => {
      if (!window.__spwDebug) return {ok:false, why:'debug'};
      window.__spwDebug.arm('Talent Show', 'Playtest moment');
      const rec = window.__spwDebug.snap();
      return {ok: !!(rec && rec.ok), coins: rec && rec.coins, id: rec && rec.photo && rec.photo.id, n: rec && rec.state && rec.state.photos && rec.state.photos.length, title: rec && rec.photo && rec.photo.title, thumb: !!(rec && rec.photo && rec.photo.thumb && rec.photo.thumb.indexOf('data:image') === 0)};
    });
    check(snapped.ok && snapped.thumb, how + ': Snap Moment saved a real stage thumbnail (' + (snapped.title || '') + ')');
    check(snapped.coins === 0, how + ': snapping pays 0 coins');
    await page.screenshot({path: path.join(OUT, how + '-photo-snap.png')});
    const browsed = await page.evaluate(() => {
      const rec = window.__spwDebug.open();
      const id = (window.__spwDebug.state().photos || []).slice(-1)[0];
      const pin = id ? window.__spwDebug.pin(0, id.id) : null;
      return {open: !!(document.getElementById('psPhotoWall') && document.getElementById('psPhotoWall').classList.contains('show')), pinned: !!(pin && pin.ok), cards: document.querySelectorAll('#psPhotoList .spwcard').length};
    });
    check(browsed.open && browsed.cards >= 1, how + ': Photo Wall opens fullscreen with the saved snap');
    check(browsed.pinned, how + ': pinned a favorite snap to a wall frame');
    await page.screenshot({path: path.join(OUT, how + '-photo-wall.png')});
    await page.evaluate(() => { if (window.__spwDebug) window.__spwDebug.close(); });
    const after = await coinsOf(page);
    check(after === before, how + ': Photo Wall does not change the wallet (' + before + ' → ' + after + ')');
    await page.evaluate(() => {
      ['#oTip','#oBanner','#toast','#psPhotoWall','#t297Act'].forEach(sel => {
        document.querySelectorAll(sel).forEach(el => { el.style.display = sel === '#t297Act' ? el.style.display : 'none'; el.classList && el.classList.remove('show','on','ready'); });
      });
      const snap = document.getElementById('psSnapBtn'); if (snap){ snap.classList.remove('ready','show'); snap.style.display = 'none'; }
    });
    await overlapSizes(page, how, 'at the Photo Wall');
    const pageErrs = errs.filter(e => e.kind === 'pageerror');
    check(pageErrs.length === 0, how + ': no page errors on the Photo Wall' + (pageErrs.length ? ' (' + pageErrs.map(e => e.text).join(' | ') + ')' : ''));
  } finally {
    await browser.close(); server.close();
  }
}

async function petSpa(how){
  console.log('— Pet Spa & Grooming Salon (' + how + ')');
  const {server, browser, page, errs} = await boot(how);
  try {
    const hasCard = await page.evaluate(() => !![...document.querySelectorAll('#grid .card')].find(c => /Pet Spa/.test(c.textContent || '')));
    check(hasCard, how + ': Games hub shows a Pet Spa & Grooming Salon card');
    await page.evaluate(() => Obby.play('petspa'));
    await wait(page, 2200);
    await page.screenshot({path: path.join(OUT, how + '-spa-hub.png')});
    const startCoins = await coinsOf(page);
    const first = await page.evaluate(() => {
      if (!window.__spaDebug) return {ok:false, why:'debug'};
      const rec = window.__spaDebug.all();
      return {ok: !!(rec && rec.ok), coins: rec && rec.coins, capped: rec && rec.capped, sessions: rec && rec.state && rec.state.sessions, paidToday: rec && rec.state && rec.state.paidToday};
    });
    check(first.ok && first.coins === 10 && first.paidToday === 1, how + ': first full spa session pays 10 coins via setCoins');
    await wait(page, 400);
    await page.screenshot({path: path.join(OUT, how + '-spa-done.png')});
    const mid = await coinsOf(page);
    check(mid === startCoins + 10, how + ': wallet rose by 10 after the first session (' + startCoins + ' → ' + mid + ')');
    const cap = await page.evaluate(() => {
      const out = [];
      for (let i = 0; i < 4; i++) out.push(window.__spaDebug.all());
      const last = out[out.length - 1];
      return {n: out.length, coins: out.map(r => r && r.coins), paidToday: last && last.state && last.state.paidToday, sessions: last && last.state && last.state.sessions, lastCoins: last && last.coins, capped: last && last.capped};
    });
    check(cap.paidToday === 3 && cap.lastCoins === 0 && cap.capped, how + ': spa coin cap holds after 3 paid sessions (later sessions pay 0, still complete)');
    const end = await coinsOf(page);
    check(end === startCoins + 30, how + ': wallet gained 30 coins total for the day (' + startCoins + ' → ' + end + ')');
    await page.evaluate(() => {
      ['#spaPick','#spaBows','#oTip','#oBanner','#toast'].forEach(sel => {
        document.querySelectorAll(sel).forEach(el => { el.classList && el.classList.remove('show','on'); });
      });
      const act = document.getElementById('spaAct'); if (act) act.classList.remove('show');
    });
    await overlapSizes(page, how, 'in the Pet Spa');
    const pageErrs = errs.filter(e => e.kind === 'pageerror');
    check(pageErrs.length === 0, how + ': no page errors in the Pet Spa' + (pageErrs.length ? ' (' + pageErrs.map(e => e.text).join(' | ') + ')' : ''));
  } finally {
    await browser.close(); server.close();
  }
}

async function main(){
  let hows = ['desk', 'phone', 'pad'];
  if (ONLY === 'desk' || ONLY === 'desktop') hows = ['desk'];
  else if (ONLY === 'phone' || ONLY === 'mobile' || MOBILE) hows = ['phone'];
  else if (ONLY === 'pad') hows = ['pad'];
  else if (MOBILE) hows = ['phone'];
  else if (PAD) hows = ['pad'];
  for (const how of hows){
    await hangComics(how);
    await photoWall(how);
    await petSpa(how);
  }
  if (fails.length){
    console.log('\nFAILED ' + fails.length + ' check(s):');
    fails.forEach(f => console.log('  - ' + f));
    process.exit(1);
  }
  console.log('\nAll GB-30 playtests passed.');
}

main().catch(err => { console.error(err); process.exit(1); });
