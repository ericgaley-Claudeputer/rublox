
/* ===== Rublox Advent Calendar (UI + save wiring) =====
   Active on local December 1-25 only. On any other date every bit of it (hub button, badge, calendar, reveal) is removed
   from the page automatically. Rewards already opened stay in the player's saves: Closet items are written into the Closet
   save (rubloxClosetV1), Dream House furniture stays unlocked in rubloxAdventV1 (the Furniture Store keeps listing it), and
   coins were paid once through setCoins.
   Date override for tests/previews: ?adventDate=YYYY-MM-DD (or #adventDate=...) or window.__adventDateOverride. */
let advSt = null, advUiOpen = false, advRevOpen = false, advRevDay = 0, advTimer = 0, advAC = null;
function advDateNow(){
  let ov = null;
  try { ov = window.__adventDateOverride || null; } catch (e){}
  if (!ov){ try { ov = new URLSearchParams(location.search).get('adventDate') || new URLSearchParams(String(location.hash || '').replace(/^#/, '')).get('adventDate'); } catch (e){} }
  return AdventRules.today(ov);
}
function advState(){ if (!advSt) advSt = AdventRules.clean(load(AdventRules.KEY, null)); return advSt; }
function advSave(st){ advSt = AdventRules.clean(st); save(AdventRules.KEY, advSt); return advSt; }
function advHasFurn(id){ try { return AdventRules.hasFurn(advState(), id); } catch (e){ return false; } }
function advIsActive(){ try { return AdventRules.isActive(advDateNow()); } catch (e){ return false; } }
// keep every unlocked Closet gift in the Closet save (safe to repeat; works even after Dec 25)
function advSyncUnlocks(){
  try {
    const mine = advState().closet; if (!mine.length || typeof closetState !== 'function' || typeof closetSave !== 'function') return;
    const cs = closetState(); const miss = mine.filter(id => !cs.owned.includes(id));
    if (miss.length){ miss.forEach(id => cs.owned.push(id)); closetSave(cs); }
  } catch (e){}
}
/* ----- sound: an original little bell jingle (Web Audio, no files) ----- */
function advChime(day, big){
  try {
    if (load('rubloxMute', false)) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    advAC = advAC || new AC(); if (advAC.state === 'suspended') advAC.resume();
    const ac = advAC, t0 = ac.currentTime + .02;
    const roots = [72, 74, 76, 77, 79], root = roots[day % 5];
    const motifs = [[0, 4, 7, 12, 7, 12], [0, 2, 4, 7, 9, 12], [7, 4, 0, 4, 7, 16], [0, 7, 4, 12, 9, 16], [4, 7, 12, 11, 12, 16]];
    const notes = (big ? [0, 4, 7, 12, 7, 12, 16, 19, 16, 24] : motifs[day % 5]);
    const step = big ? .15 : .115;
    const bell = (m, t, v, len) => {
      const f = 440 * Math.pow(2, (m - 69) / 12);
      [[1, v, 'sine'], [2.76, v * .35, 'sine'], [5.4, v * .12, 'sine']].forEach(([mul, vol, ty]) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = ty; o.frequency.value = f * mul; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + len);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len + .05);
      });
    };
    notes.forEach((n, i) => bell(root + n, t0 + i * step, .09, big ? .9 : .6));
    const end = t0 + notes.length * step;
    [0, 4, 7].forEach((n, i) => bell(root + 12 + n, end + .02 + i * .02, .05, big ? 1.6 : 1.0));   // soft twinkle chord
  } catch (e){}
}
/* ----- the hub button ----- */
function advBtn(){ return document.getElementById('hubAdventBtn'); }
function advPaintButton(){
  const b = advBtn(); if (!b) return;
  const dt = advDateNow(), n = AdventRules.readyCount(advState(), dt);
  const bd = b.querySelector('.advbadge');
  if (bd){ bd.textContent = n; bd.hidden = n < 1; }
  b.setAttribute('aria-label', 'Advent Calendar' + (n ? ', ' + n + (n === 1 ? ' door' : ' doors') + ' ready to open' : ''));
  b.title = n ? n + (n === 1 ? ' door is' : ' doors are') + ' ready to open!' : 'Open the Advent Calendar';
}
function advEnsureUI(){
  if (!advBtn()){
    const row = document.querySelector('.hero-actions');
    if (row){
      const b = document.createElement('button');
      b.className = 'big'; b.id = 'hubAdventBtn'; b.type = 'button';
      b.innerHTML = '🎄 Advent Calendar<b class="advbadge" hidden>0</b><span class="advy" aria-hidden="true">Ⓨ</span>';
      const booth = document.getElementById('hubBoothBtn');
      if (booth && booth.parentNode === row) booth.insertAdjacentElement('afterend', b); else row.appendChild(b);
    }
  }
  if (!document.getElementById('advModal')){
    const m = document.createElement('div');
    m.className = 'modal'; m.id = 'advModal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'advTitle'); m.setAttribute('aria-hidden', 'true');
    m.innerHTML = '<div class="mbox advbox"><h2 id="advTitle">🎄 Advent Calendar</h2><p class="advsub" id="advSub"></p><div class="advgrid" id="advGrid" role="group" aria-label="25 doors"></div>'
      + '<p class="advnote" id="advNote"></p><div class="advacts"><button type="button" class="big gray" id="advX">Close</button></div></div>';
    document.body.appendChild(m);
  }
  if (!document.getElementById('advReveal')){
    const r = document.createElement('div');
    r.className = 'modal'; r.id = 'advReveal'; r.setAttribute('role', 'dialog'); r.setAttribute('aria-modal', 'true'); r.setAttribute('aria-labelledby', 'advRevTitle'); r.setAttribute('aria-hidden', 'true');
    r.innerHTML = '<div class="mbox advrbox" id="advRevBox"></div>';
    document.body.appendChild(r);
  }
}
function advRemoveUI(){
  advUiOpen = false; advRevOpen = false;
  ['hubAdventBtn', 'advModal', 'advReveal'].forEach(id => { const el = document.getElementById(id); if (el && el.parentNode) el.parentNode.removeChild(el); });
}
/* ----- the calendar ----- */
function advRender(){
  const grid = document.getElementById('advGrid'); if (!grid) return;
  const R = AdventRules, dt = advDateNow(), st = advState();
  const sm = R.summary(st, dt);
  const sub = document.getElementById('advSub');
  if (sub) sub.textContent = 'Today is ' + R.dateLabel(dt.d) + ' · ' + (sm.ready ? sm.ready + (sm.ready === 1 ? ' door is' : ' doors are') + ' ready!' : (sm.opened >= 25 ? 'You opened every door! 🎉' : 'All ready doors are open!')) + ' · ' + sm.opened + '/25 opened';
  grid.innerHTML = R.DOORS.map(d => {
    const s = R.doorState(st, dt, d.day);
    const icon = s === 'opened' ? d.emoji : s === 'ready' ? '🎁' : '🔒';
    const lab = s === 'opened' ? 'Door ' + d.day + ', opened: ' + R.describe(d) : s === 'ready' ? 'Door ' + d.day + ', ready to open' : 'Door ' + d.day + ', locked until ' + R.dateLabel(d.day);
    return '<button type="button" class="advdoor adv-' + s + '" data-adv-day="' + d.day + '" data-gp aria-label="' + lab + '"' + (s === 'locked' ? ' aria-disabled="true"' : '') + '>'
      + '<span class="advn">' + d.day + '</span><span class="advi" aria-hidden="true">' + icon + '</span>'
      + '<small>' + (s === 'opened' ? '✔ Opened' : s === 'ready' ? 'Open!' : R.dateLabel(d.day)) + '</small></button>';
  }).join('');
  const note = document.getElementById('advNote');
  if (note) note.textContent = 'Doors open on their date. Missed a day? Every earlier door is still open for you! Your gifts stay yours forever.';
}
function advOpenUI(){
  if (!advIsActive()) { advRemoveUI(); return false; }
  advEnsureUI(); advRender();
  const m = document.getElementById('advModal'); if (!m) return false;
  m.classList.add('show'); m.setAttribute('aria-hidden', 'false'); advUiOpen = true;
  setTimeout(() => { try { const first = m.querySelector('.advdoor.adv-ready') || m.querySelector('.advdoor'); if (first && !document.documentElement.classList.contains('gpmode')) first.focus({preventScroll: true}); } catch (e){} }, 30);
  return true;
}
function advCloseUI(){
  const r = document.getElementById('advReveal'); if (r){ r.classList.remove('show'); r.setAttribute('aria-hidden', 'true'); } advRevOpen = false;
  const m = document.getElementById('advModal'); if (m){ m.classList.remove('show'); m.setAttribute('aria-hidden', 'true'); }
  advUiOpen = false;
  const b = advBtn(); if (b) try { b.focus({preventScroll: true}); } catch (e){}
}
/* ----- opening a door ----- */
function advRewardLines(door, r){
  const out = [];
  if (door.kind === 'closet' || door.kind === 'finale'){ const it = ClosetRules.itemOf(door.id); if (it) out.push('👗 New Closet item: ' + it.emoji + ' ' + it.name); }
  if (door.kind === 'furn' || door.kind === 'finale'){ const id = door.kind === 'furn' ? door.id : door.furn; const f = (typeof DH_ADV_NAMES !== 'undefined' && DH_ADV_NAMES[id]) || null; out.push('🏠 New Dream House furniture: ' + (f ? f : id)); }
  if (door.kind === 'coins' || door.kind === 'finale') out.push(r && r.pay != null ? (r.pay ? '🪙 +' + r.pay + ' coins!' : '🪙 The calendar coin limit is reached, so no extra coins this time.') : '🪙 +' + door.coins + ' coins');
  return out;
}
const DH_ADV_NAMES = {advtree: '🎄 Twinkle Tree', advwreath: '💚 Cozy Wreath', advcocoa: '☕ Hot Cocoa Mug', advginger: '🍪 Gingerbread House', advstocking: '🧦 Stocking Hanger', advpresents: '🎁 Present Stack',
  advnutcracker: '💂 Nutty Nutcracker Pal', advsnowman: '⛄ Snow Pal', advlanterns: '🏮 Starlight Lantern Trio', advfireplace: '🔥 Crackly Fireplace', advstar: '🌟 Wishing Star'};
function advShowReveal(day, r, fresh){
  const door = AdventRules.doorOf(day); if (!door) return;
  advEnsureUI();
  const box = document.getElementById('advRevBox'), host = document.getElementById('advReveal'); if (!box || !host) return;
  const next = AdventRules.nextReady(advState(), advDateNow());
  const lines = advRewardLines(door, fresh ? r : null).map(t => '<p>' + t + '</p>').join('');
  const goCloset = door.kind === 'closet' || door.kind === 'finale';
  box.innerHTML = '<div class="advrday">' + (fresh ? '🎉 Door ' + day + ' opened!' : '✔ Door ' + day + ' · ' + AdventRules.dateLabel(day)) + '</div>'
    + '<span class="advrem" aria-hidden="true">' + door.emoji + '</span>'
    + '<h3 id="advRevTitle">' + door.name + '</h3>' + lines
    + '<p class="advrwhere">' + AdventRules.WHERE[door.kind] + '</p>'
    + '<div class="advacts"><button type="button" class="big green" id="advRevOk">' + (fresh ? 'Yay! 🎉' : 'Close') + '</button>'
    + (goCloset ? '<button type="button" class="big" id="advRevGo">👗 Open Closet</button>' : '')
    + (fresh && next ? '<button type="button" class="big" id="advRevNext">Next door ▶</button>' : '') + '</div>';
  host.classList.add('show'); host.setAttribute('aria-hidden', 'false'); advRevOpen = true; advRevDay = day;
  if (fresh) advCelebrate(box, day === 25);
}
function advCelebrate(box, big){
  try {
    for (let i = 0; i < (big ? 36 : 22); i++){
      const f = document.createElement('span'); f.className = 'advflake'; f.textContent = i % 3 ? '❄' : '✦';
      f.style.left = (Math.random() * 100) + '%'; f.style.animationDuration = (1.6 + Math.random() * 1.6) + 's'; f.style.animationDelay = (Math.random() * .7) + 's'; f.style.fontSize = (12 + Math.random() * 14) + 'px';
      box.appendChild(f);
    }
    [[12, 18], [84, 14], [8, 52], [90, 50], [20, 78], [76, 76]].forEach(([x, y], i) => {
      const s = document.createElement('span'); s.className = 'advspark'; s.textContent = ['✨', '⭐', '💫'][i % 3];
      s.style.left = x + '%'; s.style.top = y + '%'; s.style.animationDelay = (i * .18) + 's'; box.appendChild(s);
    });
    if (typeof confetti === 'function') confetti();
  } catch (e){}
}
function advCloseReveal(){
  const r = document.getElementById('advReveal'); if (r){ r.classList.remove('show'); r.setAttribute('aria-hidden', 'true'); }
  advRevOpen = false;
  if (advUiOpen){ advRender(); setTimeout(() => { try { const m = document.getElementById('advModal'); const d = m && (m.querySelector('[data-adv-day="' + advRevDay + '"]') || m.querySelector('.advdoor.adv-ready')); if (d) d.focus({preventScroll: true}); } catch (e){} }, 0); }
}
function advOpenDoor(day){
  day = day | 0;
  const dt = advDateNow(), st = advState();
  const r = AdventRules.open(st, dt, day);
  if (!r.ok){
    if (r.reason === 'locked') toast('🔒 Door ' + day + ' opens on ' + AdventRules.dateLabel(day) + '!');
    else if (r.reason === 'opened') advShowReveal(day, null, false);
    else if (r.reason === 'gone') advRefresh();
    return r;
  }
  advSave(r.state);                                   // saved FIRST, so a door can never pay twice
  try {
    if (r.closet.length){ const cs = closetState(); r.closet.forEach(id => { if (!cs.owned.includes(id)) cs.owned.push(id); }); closetSave(cs); }
    if (r.pay > 0 && typeof setCoins === 'function' && typeof coins === 'number') setCoins(Math.min(999999, coins + r.pay));
  } catch (e){}
  advChime(day, day === 25);
  advRender(); advPaintButton();
  advShowReveal(day, r, true);
  try { if (typeof SND !== 'undefined' && SND.coin && r.pay) SND.coin(); } catch (e){}
  return r;
}
function advRefresh(){
  try { advSyncUnlocks(); } catch (e){}
  if (!advIsActive()){ advRemoveUI(); return false; }
  advEnsureUI(); advPaintButton();
  if (advUiOpen) advRender();
  return true;
}
function advBind(){
  if (window.__advBound) return; window.__advBound = true;
  document.addEventListener('click', e => {
    const t = e.target && e.target.closest ? e.target : null; if (!t) return;
    if (t.closest('#hubAdventBtn')){ advOpenUI(); return; }
    if (advRevOpen && t.closest('#advReveal')){
      if (t.closest('#advRevOk')){ advCloseReveal(); return; }
      if (t.closest('#advRevGo')){ advCloseReveal(); advCloseUI(); if (typeof closetOpen === 'function') closetOpen(); return; }
      if (t.closest('#advRevNext')){ const n = AdventRules.nextReady(advState(), advDateNow()); advCloseReveal(); if (n) advOpenDoor(n); return; }
      if (t.id === 'advReveal') advCloseReveal();
      return;
    }
    if (!advUiOpen || !t.closest('#advModal')) return;
    const d = t.closest('[data-adv-day]'); if (d){ advOpenDoor(+d.getAttribute('data-adv-day')); return; }
    if (t.closest('#advX') || t.id === 'advModal') advCloseUI();
  });
  document.addEventListener('keydown', e => {
    if (!advUiOpen && !advRevOpen) return;
    if (e.key === 'Escape'){ if (advRevOpen) advCloseReveal(); else advCloseUI(); e.preventDefault(); e.stopPropagation(); }
  }, true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) advRefresh(); });
  window.addEventListener('focus', () => advRefresh());
  advRefresh();
  advTimer = setInterval(advRefresh, 30000);   // the calendar notices midnight on its own
}
// controller: Ⓨ on the home screen opens the calendar
window.advPadY = () => { if (!advBtn() || !advIsActive() || advUiOpen || advRevOpen) return false; return advOpenUI(); };
window.advDebug = {
  rules: () => AdventRules, state: () => advState(), date: () => advDateNow(), refresh: advRefresh, open: advOpenDoor, openUI: advOpenUI, closeUI: advCloseUI,
  isOpen: () => advUiOpen, revealOpen: () => advRevOpen, hasUI: () => !!(advBtn() || document.getElementById('advModal') || document.getElementById('advReveal')),
  sync: advSyncUnlocks, reset: () => { advSt = null; try { localStorage.removeItem(AdventRules.KEY); } catch (e){} }
};
if (typeof document !== 'undefined'){
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', advBind);
  else advBind();
}
