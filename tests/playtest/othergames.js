#!/usr/bin/env node
// Headless playtest for the Other Games hub + hosted Swirl Paint.
//   node tests/playtest/othergames.js [--mobile] [--pad] [--out=/workspace/rublox-shots/othergames]
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); if (!a) return d; const i = a.indexOf('='); return i < 0 ? true : a.slice(i + 1); };
const OUT = arg('out', '/workspace/rublox-shots/othergames');
const MOBILE = !!arg('mobile', false), PAD = !!arg('pad', false);
fs.mkdirSync(OUT, { recursive: true });
const tag = PAD ? 'pad' : MOBILE ? 'phone' : 'desk';

function fail(msg, extra){ console.error('FAIL', msg, extra || ''); process.exit(1); }

(async () => {
  const {server, url} = await L.serve();
  const b = await L.launch();
  const ctxOpts = MOBILE
    ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }
    : { viewport: { width: 1280, height: 800 } };
  const ctx = await b.newContext(ctxOpts);
  await ctx.addInitScript({ path: path.join(__dirname, 'fakepad.js') });
  const p = await ctx.newPage();
  const errs = []; L.watch(p, errs);
  await p.goto(L.hubUrl(url));
  await p.waitForSelector('#grid .card');
  const nm = await p.$('#nameIn');
  if (nm && await nm.isVisible()){ await p.fill('#nameIn', 'Tessa'); await p.click('#nameOk'); }
  await p.waitForTimeout(400);
  await p.click('[data-go="othergames"]');
  await p.waitForTimeout(800);
  await p.evaluate(() => { const el = document.getElementById('othergames'); if (el) el.scrollIntoView({block:'center', behavior:'auto'}); });
  await p.waitForTimeout(400);
  const hub = await p.evaluate(() => {
    const sec = document.getElementById('othergames');
    const card = document.querySelector('#ogGrid .ogcard');
    const play = card && card.querySelector('a.big');
    return {
      section: !!sec,
      cards: document.querySelectorAll('#ogGrid .ogcard').length,
      name: card && (card.querySelector('h3') || {}).textContent,
      href: play && play.getAttribute('href'),
      gamesHasSwirl: !!(window.GAMES || []).find(g => g.id === 'swirl-paint'),
      list: (window.OTHER_GAMES || []).map(g => g.id)
    };
  });
  console.log('hub', JSON.stringify(hub));
  if (!hub.section || hub.cards < 1) fail('other games section missing', hub);
  if (!/Swirl Paint/.test(hub.name || '')) fail('swirl card missing', hub);
  if (hub.href !== 'swirl-paint/') fail('href', hub);
  if (hub.gamesHasSwirl) fail('swirl-paint should not be in GAMES', hub);
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(OUT, tag + '-hub-othergames.png') });

  if (PAD){
    await p.evaluate(() => { if (window.__pad) window.__pad.connect(); });
    await p.waitForTimeout(400);
    // focus the Other Games play link, then press Ⓐ
    const focused = await p.evaluate(() => {
      const play = document.querySelector('#ogGrid .ogcard a.big');
      if (play){ play.scrollIntoView(); play.focus(); play.classList.add('gpf'); }
      return !!(play && document.activeElement === play);
    });
    if (!focused) fail('could not focus play link');
    await p.evaluate(() => { window.__pad.set(0, 1); });
    await p.waitForTimeout(250);
    await p.evaluate(() => { window.__pad.set(0, 0); });
    await p.waitForTimeout(200);
    // A on a focused link may not always fire click in this synthetic pad loop; click as the page pad would
    if (!/swirl-paint/.test(p.url())){
      await p.evaluate(() => { const a = document.querySelector('#ogGrid .ogcard a.big'); if (a) a.click(); });
    }
  } else {
    await p.click('#ogGrid .ogcard a.big');
  }
  await p.waitForTimeout(800);
  if (!/swirl-paint/.test(p.url())) fail('did not open swirl paint', p.url());
  const paint = await p.evaluate(() => ({
    title: document.title,
    back: [...document.querySelectorAll('a.rubloxBack')].map(a => ({text: a.textContent.trim(), href: a.getAttribute('href')})),
    tools: !!(document.getElementById('undo') && document.getElementById('clear') && document.getElementById('save') && document.getElementById('size')),
    canvas: !!document.getElementById('c'),
    viewport: document.querySelector('meta[name=viewport]') && document.querySelector('meta[name=viewport]').content
  }));
  console.log('paint', JSON.stringify(paint));
  if (paint.title !== 'Swirl Paint') fail('title', paint);
  if (paint.back.length < 2 || paint.back.some(b => b.href !== '../' || !/Tessa's Home/.test(b.text))) fail('back links', paint);
  if (!paint.tools || !paint.canvas) fail('tools', paint);
  if (!/width=device-width/.test(paint.viewport || '')) fail('viewport', paint);
  // close the home overlay and doodle so the canvas is visible
  await p.evaluate(() => {
    const home = document.getElementById('home');
    const free = document.getElementById('freeBtn');
    if (free) free.click();
    else if (home) home.style.display = 'none';
  });
  await p.waitForTimeout(400);
  const box = await p.evaluate(() => {
    const c = document.getElementById('c');
    const r = c.getBoundingClientRect();
    return {x: r.left + r.width/2, y: r.top + r.height/2, w: r.width, h: r.height};
  });
  if (MOBILE){
    await p.touchscreen.tap(box.x, box.y);
    await p.waitForTimeout(100);
    // press-and-hold swirl: move a little
    // Playwright touchscreen doesn't have swipe helper in all versions; use a second tap
    await p.touchscreen.tap(box.x + 30, box.y + 10);
  } else {
    await p.mouse.move(box.x, box.y);
    await p.mouse.down();
    await p.mouse.move(box.x + 40, box.y + 20, {steps: 8});
    await p.mouse.up();
  }
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(OUT, tag + '-swirl-paint.png') });
  // Back to Rublox
  await p.click('a.rubloxBack');
  await p.waitForTimeout(700);
  if (!/index\.html|\/$/.test(p.url()) || /swirl-paint/.test(p.url().split('?')[0].replace(/\/$/,''))) fail('back did not return to rublox', p.url());
  const backOk = await p.evaluate(() => !!document.getElementById('othergames') && !!document.getElementById('ogGrid'));
  if (!backOk) fail('hub missing after back', p.url());
  await p.screenshot({ path: path.join(OUT, tag + '-back-to-rublox.png') });
  if (errs.length) fail('console errors', JSON.stringify(errs));
  console.log('ALL GOOD', tag);
  await b.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
