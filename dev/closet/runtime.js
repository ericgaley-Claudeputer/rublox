/* GB-38: Closet runtime — hub modal with tabs, try-on, colours, 3 outfit slots, a spinning 3D preview, keyboard + controller.
   Your look everywhere else = closetWorn(avatar). Nothing is saved or spent until you press Wear it / Buy & wear / Save. */
var closetSt = null, clsDraft = null, clsTab = 'hat', clsSel = null, cls3 = null, clsOpenNow = false;
function closetState(){
  if (!closetSt){ let raw = null; try { raw = load(ClosetRules.KEY, null); } catch (e){ raw = null; } closetSt = ClosetRules.cleanState(raw); }
  return closetSt;
}
function closetSave(st){ closetSt = ClosetRules.cleanState(st); try { save(ClosetRules.KEY, closetSt); } catch (e){} return closetSt; }
function closetWorn(base){
  try { if (typeof ClosetRules === 'undefined') return Object.assign({}, base || {}); return ClosetRules.applyOutfit(base, closetState().worn); }
  catch (e){ return Object.assign({}, base || {}); }
}
// The short code other players get with your look (null = plain). Your base avatar is sent as-is, so older pages see you plain.
function closetCode(){ try { return typeof ClosetRules === 'undefined' ? null : ClosetRules.encode(closetState().worn); } catch (e){ return null; } }
function closetHairCode(){ try { return typeof ClosetRules === 'undefined' ? null : ClosetRules.encodeHair(closetState().worn); } catch (e){ return null; } }
function closetLayer(ctx, av, layer){ if (av && (av.closet || av.closethair) && typeof ClosetRules !== 'undefined') try { ClosetRules.draw2d(ctx, av, layer); } catch (e){} }
function closetIsOpen(){ return clsOpenNow; }
function clsEl(id){ return document.getElementById(id); }
function clsMsg(t){ const m = clsEl('clsMsg'); if (m) m.textContent = t; }
function clsPreviewAv(){ return ClosetRules.applyOutfit(typeof avatar !== 'undefined' ? avatar : {}, clsDraft); }
function clsCoins(){ return typeof coins === 'number' ? coins : 0; }

/* ----- spinning preview ----- */
function cls3Stop(){
  try { if (cls3 && cls3.raf) cancelAnimationFrame(cls3.raf); if (cls3 && cls3.unbind) cls3.unbind(); if (cls3 && cls3.renderer) cls3.renderer.dispose(); } catch (e){}
  cls3 = null;
}
function cls3Start(){
  const host = clsEl('clsPrev3'), stage = clsEl('clsStage');
  if (!host || typeof THREE === 'undefined' || typeof window.rubloxBuildPlayer !== 'function') return false;
  try {
    const cssW = Math.max(160, host.clientWidth || 280), cssH = Math.max(160, host.clientHeight || 330);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    host.width = Math.round(cssW * dpr); host.height = Math.round(cssH * dpr);
    const renderer = new THREE.WebGLRenderer({canvas: host, antialias: true, alpha: true});
    renderer.setPixelRatio(1); renderer.setSize(host.width, host.height, false); renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, cssW / cssH, .1, 40);
    camera.position.set(0, 2.1, 7.4); camera.lookAt(0, 1.45, 0);
    scene.add(new THREE.AmbientLight(0xffffff, 1.05));
    const sun = new THREE.DirectionalLight(0xfff4e0, .9); sun.position.set(3, 6, 4); scene.add(sun);
    const fill = new THREE.DirectionalLight(0xcfe8ff, .4); fill.position.set(-4, 2, -2); scene.add(fill);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(1.2, 32), new THREE.MeshLambertMaterial({color: 0xffffff, transparent: true, opacity: .45}));
    floor.rotation.x = -Math.PI / 2; scene.add(floor);
    let dragging = false, lastX = 0, lastUser = 0;
    const down = ev => { dragging = true; lastX = ev.clientX; lastUser = performance.now(); try { host.setPointerCapture(ev.pointerId); } catch (e){} ev.preventDefault(); };
    const move = ev => { if (!dragging || !cls3) return; cls3.yaw += (ev.clientX - lastX) * .012; lastX = ev.clientX; lastUser = performance.now(); ev.preventDefault(); };
    const up = ev => { dragging = false; try { host.releasePointerCapture(ev.pointerId); } catch (e){} };
    host.addEventListener('pointerdown', down); host.addEventListener('pointermove', move); host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
    cls3 = {renderer, scene, camera, root: null, yaw: .5, raf: 0, spun: 0,
      unbind(){ host.removeEventListener('pointerdown', down); host.removeEventListener('pointermove', move); host.removeEventListener('pointerup', up); host.removeEventListener('pointercancel', up); },
      user(){ lastUser = performance.now(); }};
    const tick = () => {
      if (!cls3 || !clsOpenNow) return;
      if (!dragging && performance.now() - lastUser > 600){ cls3.yaw += .012; cls3.spun += .012; }
      if (cls3.root) cls3.root.rotation.y = cls3.yaw;
      renderer.render(scene, camera);
      cls3.raf = requestAnimationFrame(tick);
    };
    if (stage) stage.classList.remove('cls2d');
    cls3Model();
    tick();
    return true;
  } catch (e){ cls3Stop(); return false; }
}
function cls3Model(){
  if (!cls3) return false;
  try {
    if (cls3.root){ cls3.scene.remove(cls3.root); cls3.root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    const m = window.rubloxBuildPlayer(clsPreviewAv());
    cls3.root = m && (m.g || m); if (!cls3.root) return false;
    cls3.root.rotation.y = cls3.yaw; cls3.scene.add(cls3.root);
    return true;
  } catch (e){ return false; }
}
function clsPaintPreview(){
  const c2 = clsEl('clsPrev2');
  if (c2 && typeof drawAvatar === 'function') try { drawAvatar(c2.getContext('2d'), clsPreviewAv()); } catch (e){}
  if (cls3) cls3Model();
}
function closetStick(rx){ if (cls3 && Math.abs(rx) > .12){ cls3.yaw += rx * .07; cls3.user(); } }

/* ----- the panel ----- */
function clsTabDef(){ return ClosetRules.TABS.find(t => t.id === clsTab) || ClosetRules.TABS[0]; }
function clsRender(){
  const st = closetState(), R = ClosetRules, tab = clsTabDef();
  const tabs = clsEl('clsTabs');
  if (tabs) tabs.innerHTML = R.TABS.map(t => `<button type="button" class="clstab${t.id === tab.id ? ' on' : ''}" role="tab" aria-selected="${t.id === tab.id}" data-cls-tab="${t.id}">${t.emoji} ${t.name}</button>`).join('');
  const box = clsEl('clsItems');
  if (box){
    const list = R.ITEMS.filter(it => tab.slots.includes(it.slot) && (!it.adv || R.owns(st, it.id)));   // Advent gifts only show once opened
    box.innerHTML = list.map(it => {
      const on = clsDraft[it.slot] && clsDraft[it.slot].id === it.id;
      const own = R.owns(st, it.id);
      const tag = R.isFree(it) ? '<small class="yours">Free</small>' : own ? '<small class="yours">✔ Yours</small>' : `<small>🪙 ${R.priceOf(it)}</small>`;
      return `<button type="button" class="clsitem${on ? ' on' : ''}" data-cls-item="${it.id}" aria-pressed="${on ? 'true' : 'false'}" title="${it.name}"><canvas width="112" height="112" data-cls-icon="${it.id}"></canvas><span>${it.emoji} ${it.name}</span>${tag}</button>`;
    }).join('');
    box.querySelectorAll('canvas[data-cls-icon]').forEach(cv => { const id = cv.getAttribute('data-cls-icon'), s = R.itemOf(id); const cur = clsDraft[s.slot] && clsDraft[s.slot].id === id ? clsDraft[s.slot].c : s.c; try { R.drawIcon(cv.getContext('2d'), id, cur); } catch (e){} });
  }
  if (!clsSel || !tab.slots.includes(clsSel) || !clsDraft[clsSel]) clsSel = tab.slots.find(s => clsDraft[s]) || null;
  const cb = clsEl('clsColors');
  if (cb){
    if (!clsSel) cb.innerHTML = '<span class="clshint">🎨 Pick something to color it!</span>';
    else {
      const cur = clsDraft[clsSel].c, it = R.itemOf(clsDraft[clsSel].id);
      cb.innerHTML = `<span class="clshint">🎨 ${it.name}:</span>` + R.COLORS.map((c, i) => `<button type="button" class="clssw${i === cur ? ' on' : ''}" data-cls-color="${i}" style="background:${c.hex}" aria-label="${c.name}" title="${c.name}" aria-pressed="${i === cur}"></button>`).join('');
    }
  }
  const sl = clsEl('clsSlots');
  if (sl){
    sl.innerHTML = st.slots.map((o, i) => `<div class="clsslot"><canvas width="88" height="104" data-cls-slotcv="${i}"></canvas><b>Outfit ${i + 1}</b><button type="button" class="clssave" data-cls-save="${i}">💾 Save</button><button type="button" class="clsload" data-cls-load="${i}"${o ? '' : ' disabled'}>👕 Try</button></div>`).join('');
    sl.querySelectorAll('canvas[data-cls-slotcv]').forEach(cv => { const o = st.slots[+cv.getAttribute('data-cls-slotcv')]; const ctx = cv.getContext('2d'); try { if (o) drawAvatar(ctx, ClosetRules.applyOutfit(avatar, o), {noShadow: true}); else { ctx.clearRect(0, 0, cv.width, cv.height); ctx.font = '40px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('➕', cv.width / 2, cv.height / 2 + 14); } } catch (e){} });
  }
  const cost = R.costOf(st, clsDraft), wear = clsEl('clsWear');
  if (wear){
    const same = R.sameOutfit(clsDraft, st.worn);
    wear.textContent = cost ? `🛒 Buy & wear · 🪙 ${cost}` : same ? '✅ Wearing it!' : '✅ Wear it';
  }
  const cn = clsEl('clsCoins'); if (cn) cn.textContent = clsCoins();
  clsPaintPreview();
}
function clsPick(id){
  const it = ClosetRules.itemOf(id); if (!it) return;
  clsDraft = ClosetRules.togglePiece(clsDraft, id);
  clsSel = clsDraft[it.slot] ? it.slot : null;
  const st = closetState();
  if (clsDraft[it.slot]) clsMsg(ClosetRules.owns(st, id) ? `Trying on ${it.emoji} ${it.name}!` : `Trying on ${it.emoji} ${it.name} — 🪙 ${ClosetRules.priceOf(it)} to keep it.`);
  else clsMsg(`Took off ${it.emoji} ${it.name}.`);
  if (typeof SND !== 'undefined' && SND.click) try { SND.click(); } catch (e){}
  clsRender();
}
function clsColor(i){ if (!clsSel) return; clsDraft = ClosetRules.setColor(clsDraft, clsSel, i); clsMsg('🎨 ' + ClosetRules.COLORS[ClosetRules.cleanOutfit(clsDraft)[clsSel].c].name + '!'); clsRender(); }
function clsSetTab(id, dir){
  const T = ClosetRules.TABS; let i = T.findIndex(t => t.id === (id || clsTab));
  if (dir) i = (i + dir + T.length) % T.length;
  if (i < 0) i = 0;
  clsTab = T[i].id; clsSel = null; clsRender();
}
function closetWearDraft(){
  let st = closetState();
  const cost = ClosetRules.costOf(st, clsDraft);
  if (cost){
    const r = ClosetRules.buy(st, clsDraft, clsCoins());
    if (!r.ok){ clsMsg(`🪙 You need ${r.need} more coins for that outfit. Play games to earn more!`); const b = document.querySelector('#closetModal .mbox'); if (b){ b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); } return false; }
    st = closetSave(r.state);
    if (typeof setCoins === 'function') setCoins(Math.max(0, Math.min(clsCoins(), r.coins)));
  }
  const w = ClosetRules.wear(st, clsDraft);
  if (!w.ok){ clsMsg('Buy it first!'); return false; }
  closetSave(w.state);
  clsMsg(ClosetRules.isPlain(clsDraft) ? '🧺 Back to your plain clothes!' : (cost ? `🛍️ Bought and wearing it! (−🪙 ${cost})` : '👗 Outfit on! You will wear it in the games too.'));
  if (typeof refreshLook === 'function') try { refreshLook(); } catch (e){}
  clsAvNote();
  clsRender();
  if (!ClosetRules.isPlain(clsDraft) && typeof confetti === 'function') try { confetti(); } catch (e){}
  closetLookChanged();
  return true;
}
// GB-39: tell the room about a new look right away (mid-room outfit changes used to need a rejoin), and
// redress your own character if you are in a regular game.
function closetLookChanged(){
  try { if (typeof window !== 'undefined' && typeof window.rubloxLookChanged === 'function') window.rubloxLookChanged(); } catch (e){}
}
function clsSaveSlot(i){
  const r = ClosetRules.saveSlot(closetState(), i, clsDraft);
  if (!r.ok){ clsMsg(r.reason === 'unowned' ? '🛒 Buy the new pieces first, then save the outfit.' : 'Hmm, that slot did not work.'); return false; }
  closetSave(r.state); clsMsg(ClosetRules.isPlain(clsDraft) ? `🧺 Outfit ${i + 1} cleared.` : `💾 Saved as Outfit ${i + 1}!`); clsRender(); return true;
}
function clsLoadSlot(i){ const o = ClosetRules.loadSlot(closetState(), i); if (!o) return false; clsDraft = o; clsSel = null; clsMsg(`👕 Trying on Outfit ${i + 1} — press Wear it to keep it on.`); clsRender(); return true; }
function clsPlain(){ clsDraft = ClosetRules.emptyOutfit(); clsSel = null; clsMsg('🧺 Plain clothes — press Wear it to go plain.'); clsRender(); }
function clsCtrlToggle(force){
  const m = clsEl('clsCtrl'), b = clsEl('clsCtrlBtn'); if (!m) return;
  const show = force == null ? m.hidden : !!force;
  m.hidden = !show; if (b) b.setAttribute('aria-expanded', show ? 'true' : 'false');
  if (show) try { m.scrollIntoView({block: 'nearest'}); } catch (e){}
}
function closetOpen(){
  if (typeof ClosetRules === 'undefined') return false;
  const modal = clsEl('closetModal'); if (!modal) return false;
  clsDraft = ClosetRules.cleanOutfit(closetState().worn); clsSel = null;
  clsOpenNow = true;
  modal.classList.add('show'); modal.setAttribute('aria-hidden', 'false');
  clsCtrlToggle(false);
  clsMsg('Tap clothes to try them on — nothing changes until you wear it.');
  const stage = clsEl('clsStage');
  clsRender();
  if (!cls3Start() && stage) stage.classList.add('cls2d');
  return true;
}
function closetClose(){
  const modal = clsEl('closetModal');
  clsOpenNow = false; cls3Stop();
  if (modal){ modal.classList.remove('show'); modal.setAttribute('aria-hidden', 'true'); }
  clsDraft = null;
  return true;
}
function clsAvNote(){ const n = clsEl('clsAvNote'); if (n) n.hidden = !closetState().worn; }
// Controller extras while the closet is open (menus already move the highlight / press A / B).
function closetPad(s){
  if (!clsOpenNow) return false;
  if (s.jp[1] && clsEl('clsCtrl') && !clsEl('clsCtrl').hidden){ clsCtrlToggle(false); return true; }
  closetStick(s.rx || 0);
  if (s.jp[4]){ clsSetTab(null, -1); return true; }
  if (s.jp[5]){ clsSetTab(null, 1); return true; }
  if (s.jp[2]){ closetWearDraft(); return true; }
  if (s.jp[3]){ clsCtrlToggle(); return true; }
  return false;
}
function closetBind(){
  if (window.__closetBound) return; window.__closetBound = true;
  document.addEventListener('click', e => {
    const t = e.target && e.target.closest ? e.target : null; if (!t) return;
    const opener = t.closest('#hubClosetBtn, #avClosetBtn, #clsAvOpen');
    if (opener){ closetOpen(); return; }
    if (!clsOpenNow || !t.closest('#closetModal')) return;
    let b;
    if ((b = t.closest('[data-cls-tab]'))) return clsSetTab(b.getAttribute('data-cls-tab'));
    if ((b = t.closest('[data-cls-item]'))) return clsPick(b.getAttribute('data-cls-item'));
    if ((b = t.closest('[data-cls-color]'))) return clsColor(+b.getAttribute('data-cls-color'));
    if ((b = t.closest('[data-cls-save]'))) return clsSaveSlot(+b.getAttribute('data-cls-save'));
    if ((b = t.closest('[data-cls-load]'))) return clsLoadSlot(+b.getAttribute('data-cls-load'));
    if (t.closest('#clsWear')) return closetWearDraft();
    if (t.closest('#clsPlain')) return clsPlain();
    if (t.closest('#clsCtrlBtn')) return clsCtrlToggle();
    if (t.closest('#clsX')) return closetClose();
    if (t.id === 'closetModal') return closetClose();
  });
  document.addEventListener('keydown', e => {
    if (!clsOpenNow) return;
    const k = e.key;
    if (k === 'Escape'){ if (clsEl('clsCtrl') && !clsEl('clsCtrl').hidden) clsCtrlToggle(false); else closetClose(); e.preventDefault(); e.stopPropagation(); return; }
    if (e.target && e.target.matches && e.target.matches('input, textarea')) return;
    if (k === 'q' || k === 'Q'){ clsSetTab(null, -1); e.preventDefault(); e.stopPropagation(); }
    else if (k === 'e' || k === 'E'){ clsSetTab(null, 1); e.preventDefault(); e.stopPropagation(); }
    else if (k === 'Enter' && !(e.target && e.target.closest && e.target.closest('#closetModal button'))){ closetWearDraft(); e.preventDefault(); }
  }, true);
  clsAvNote();
}
if (typeof window !== 'undefined'){
  window.closetOpen = closetOpen; window.closetClose = closetClose; window.closetIsOpen = closetIsOpen; window.closetPad = closetPad;
  window.closetWorn = closetWorn; window.closetState = closetState; window.closetWearDraft = closetWearDraft;
  window.__closetFace = yaw => { if (cls3){ cls3.yaw = yaw == null ? .35 : +yaw; cls3.user(); if (cls3.root) cls3.root.rotation.y = cls3.yaw; } return !!cls3; };
  window.__closetDebug = () => ({open: clsOpenNow, tab: clsTab, sel: clsSel, draft: clsDraft && ClosetRules.encode(clsDraft), draftHair: clsDraft && ClosetRules.encodeHair(clsDraft), wornHair: closetState().worn && ClosetRules.encodeHair(closetState().worn), worn: closetState().worn && ClosetRules.encode(closetState().worn), coins: clsCoins(), three: !!cls3, spun: cls3 ? cls3.spun : 0, yaw: cls3 ? cls3.yaw : 0});
}
if (typeof document !== 'undefined'){
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', closetBind);
  else closetBind();
}
