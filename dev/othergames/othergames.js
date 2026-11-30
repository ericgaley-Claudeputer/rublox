/* ---------- Other Games (GB-9): standalone games hosted next to Rublox. Push a new entry onto OTHER_GAMES to add one. ---------- */
  const OTHER_GAMES = [
    {
      id: 'swirl-paint',
      name: 'Swirl Paint',
      emoji: '🌀',
      tag: 'A kids paint app with a Swirl Smudge tool — press and hold to swirl the colors!',
      href: 'swirl-paint/'
    },
    {
      id: 'bossa-beat-box',
      name: 'Bossa Beat Box',
      emoji: '🎵',
      tag: 'Make cozy bossa beats with cute dancing critters — tap the pads and jam!',
      href: 'bossa-beat-box/'
    }
  ];
  function otherGameHref(g){
    if (!g) return '';
    if (g.href) return g.href;
    return g.id ? (String(g.id).replace(/[^a-z0-9-]/gi, '') + '/') : '';
  }
  function drawSwirlPaintThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const sky = ctx.createLinearGradient(0, 0, w, h);
    sky.addColorStop(0, '#7ad7ff'); sky.addColorStop(1, '#c9a8ff');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // paper
    ctx.fillStyle = '#fffef8';
    ctx.fillRect(28, 22, w - 56, h - 44);
    ctx.strokeStyle = '#d7c7ff'; ctx.lineWidth = 3;
    ctx.strokeRect(28, 22, w - 56, h - 44);
    // original swirl strokes in the paint-app colors
    const cols = ['#ff4d6d','#ff9f1c','#ffd60a','#70e000','#00b4d8','#4361ee','#7b2ff7','#f72585'];
    const cx = w * 0.48, cy = h * 0.52;
    cols.forEach((c, i) => {
      ctx.strokeStyle = c; ctx.lineWidth = 7 - i * 0.4; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let t = 0; t < 6.2; t += 0.12){
        const r = 12 + t * (14 + i * 1.1);
        const a = t + i * 0.55;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.72;
        if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
    // soft brush tip
    ctx.fillStyle = '#5d6788';
    ctx.beginPath(); ctx.arc(w - 70, 48, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff9f1c';
    ctx.fillRect(w - 74, 54, 8, 36);
    ctx.fillStyle = '#ff4d6d';
    ctx.beginPath(); ctx.moveTo(w - 74, 90); ctx.lineTo(w - 66, 90); ctx.lineTo(w - 70, 108); ctx.closePath(); ctx.fill();
  }

  function drawBossaBeatThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#1b3a4b'); sky.addColorStop(0.55, '#3d2a5c'); sky.addColorStop(1, '#e07a5f');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // moon
    ctx.fillStyle = '#ffe0a3';
    ctx.beginPath(); ctx.arc(w - 44, 36, 18, 0, 7); ctx.fill();
    // stage
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.78, w * 0.42, 16, 0, 0, 7); ctx.fill();
    // dancing chick, bunny, bird
    const pals = ['#ffd93d','#ffc2d1','#2ec4b6','#ff8fab','#8ac926','#c77dff'];
    pals.forEach((c, i) => {
      const x = 36 + i * ((w - 72) / 5), y = h * 0.62 - (i % 2) * 8;
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill();
      ctx.fillStyle = '#333';
      ctx.beginPath(); ctx.arc(x - 4, y - 3, 2, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 4, y - 3, 2, 0, 7); ctx.fill();
    });
    // mini beat grid
    const cols = ['#ff6b6b','#ffd93d','#6bcb77','#4d96ff'];
    const gx = 28, gy = h - 44, cw = w - 56, ch = 28;
    cols.forEach((c, r) => {
      for (let s = 0; s < 8; s++){
        ctx.fillStyle = ((s + r) % 3 === 0) ? c : 'rgba(255,255,255,0.35)';
        const pw = cw / 8 - 3, ph = ch / 4 - 2;
        ctx.fillRect(gx + s * (cw / 8), gy + r * (ch / 4), pw, ph);
      }
    });
    // floating notes
    ctx.fillStyle = '#ffd60a';
    ctx.font = '18px serif';
    ctx.fillText('♪', w * 0.3, 34);
    ctx.fillText('♫', w * 0.52, 28);
  }
  function drawRubloxThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#7ad7ff'); sky.addColorStop(0.55, '#b8e6ff'); sky.addColorStop(1, '#7dcf6b');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // sun
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath(); ctx.arc(w - 46, 36, 22, 0, 7); ctx.fill();
    // blocky hills
    ctx.fillStyle = '#5fd068';
    ctx.fillRect(0, h * 0.62, w, h * 0.38);
    ctx.fillStyle = '#49b85a';
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
    // house
    ctx.fillStyle = '#ffb3c7';
    ctx.fillRect(42, h * 0.42, 78, 62);
    ctx.fillStyle = '#ff4d5e';
    ctx.beginPath();
    ctx.moveTo(36, h * 0.42); ctx.lineTo(81, h * 0.28); ctx.lineTo(126, h * 0.42); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8d5524';
    ctx.fillRect(70, h * 0.58, 18, 28);
    ctx.fillStyle = '#7cc6ff';
    ctx.fillRect(52, h * 0.5, 16, 16);
    // tree
    ctx.fillStyle = '#8d5524';
    ctx.fillRect(150, h * 0.52, 12, 36);
    ctx.fillStyle = '#2ec27e';
    ctx.beginPath(); ctx.arc(156, h * 0.5, 22, 0, 7); ctx.fill();
    // museum columns
    ctx.fillStyle = '#f2efe6';
    ctx.fillRect(200, h * 0.4, 70, 70);
    ctx.fillStyle = '#3a86ff';
    ctx.fillRect(194, h * 0.36, 82, 12);
    ctx.fillStyle = '#c9ced8';
    ctx.fillRect(210, h * 0.46, 10, 50);
    ctx.fillRect(250, h * 0.46, 10, 50);
    // pal + player
    ctx.fillStyle = '#ff9f1c';
    ctx.beginPath(); ctx.arc(168, h * 0.74, 14, 0, 7); ctx.fill();
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(164, h * 0.72, 2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(172, h * 0.72, 2, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff6fb5';
    ctx.fillRect(230, h * 0.66, 16, 28);
    ctx.beginPath(); ctx.arc(238, h * 0.64, 10, 0, 7); ctx.fill();
  }
  function drawOtherGameThumb(g, ctx, w, h){
    if (g && g.id === 'bossa-beat-box') return drawBossaBeatThumb(ctx, w, h);
    if (g && g.id === 'rublox') return drawRubloxThumb(ctx, w, h);
    return drawSwirlPaintThumb(ctx, w, h);
  }
  function buildOtherGames(){
    const grid = (typeof $ === 'function' ? $('#ogGrid') : document.getElementById('ogGrid'));
    if (!grid) return;
    grid.innerHTML = '';
    (OTHER_GAMES || []).forEach((g, i) => {
      const href = otherGameHref(g);
      const card = document.createElement('div');
      card.className = 'card ogcard';
      card.dataset.ogame = g.id;
      card.setAttribute('data-gp', '');
      card.tabIndex = 0;
      card.setAttribute('role', 'link');
      card.setAttribute('aria-label', 'Play ' + g.name);
      card.style.animationDelay = (i * 0.08) + 's';
      const name = String(g.name || '').replace(/[<>]/g, '');
      const tag = String(g.tag || '').replace(/[<>]/g, '');
      const emoji = String(g.emoji || '🎮');
      card.innerHTML = '<canvas width="320" height="200"></canvas>' +
        '<div class="cinfo"><div><h3>' + emoji + ' ' + name + '</h3><small>' + tag + '</small></div>' +
        '<a class="big green" href="' + href + '">▶ Play</a></div>';
      try { drawOtherGameThumb(g, card.querySelector('canvas').getContext('2d'), 320, 200); } catch (err) {}
      const open = ev => {
        if (ev && ev.target && ev.target.closest && ev.target.closest('a')) return;
        if (href) location.href = href;
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', ev => {
        if (ev.key === 'Enter' || ev.key === ' ' || ev.code === 'KeyA'){ ev.preventDefault(); open(); }
      });
      grid.appendChild(card);
    });
  }

  /* ---------- Tessa's Creations (GB-16): unified home at /rublox/. New OTHER_GAMES entries show up here automatically. ---------- */
  const TESSA_HOME_HASHES = { tessa: 1, creations: 1, tessahome: 1 };
  function tessaCreations(){
    return [{
      id: 'rublox',
      name: 'Rublox',
      emoji: '🧱',
      tag: 'A 3D blocky world with games, pets, a Dream House, Brightwhistle Museum, and multiplayer!',
      href: '#rublox',
      open: 'rublox'
    }].concat(OTHER_GAMES || []);
  }
  function tessaParseParts(href){
    let search = '', hash = '';
    if (href != null && href !== ''){
      try {
        const u = new URL(String(href), 'https://example.com/rublox/');
        search = u.search || '';
        hash = u.hash || '';
      } catch (e){
        const s = String(href);
        const qi = s.indexOf('?'), hi = s.indexOf('#');
        if (qi >= 0) search = s.slice(qi, hi >= 0 ? hi : undefined);
        if (hi >= 0) hash = s.slice(hi);
      }
    } else if (typeof location !== 'undefined'){
      try { search = location.search || ''; hash = location.hash || ''; } catch (e){}
    }
    return { search: search || '', hash: hash || '' };
  }
  function tessaHomeShouldShow(href){
    const parts = tessaParseParts(href);
    try {
      const q = new URLSearchParams(parts.search);
      if (q.has('join')) return false;
      if (String(q.get('app') || '').toLowerCase() === 'rublox') return false;
    } catch (e){}
    const h = String(parts.hash || '').replace(/^#/, '').split('&')[0];
    const key = h.split('=')[0].toLowerCase();
    if (!key || TESSA_HOME_HASHES[key]) return true;
    return false;
  }
  function tessaReadJson(raw){
    if (raw == null || raw === '') return null;
    if (typeof raw === 'string'){
      try { return JSON.parse(raw); } catch (e){ return null; }
    }
    return raw;
  }
  function tessaStorageGet(store, key){
    if (store && Object.prototype.hasOwnProperty.call(store, key)) return store[key];
    if (store) return undefined;
    try {
      if (typeof load === 'function') return load(key, undefined);
    } catch (e){}
    try {
      if (typeof localStorage !== 'undefined') return localStorage.getItem(key);
    } catch (e){}
    return undefined;
  }
  function tessaCoinCount(store){
    try {
      let raw = tessaStorageGet(store, 'rubloxCoins');
      if (raw === undefined || raw === null || raw === '') return store ? 0 : 500;
      if (typeof raw === 'string' && raw !== '' && raw[0] !== '{' && raw[0] !== '['){
        const n = +raw;
        return Number.isFinite(n) ? n : 0;
      }
      raw = tessaReadJson(raw);
      const n = +(raw);
      return Number.isFinite(n) ? n : 0;
    } catch (e){ return 0; }
  }
  function tessaPetCount(store){
    try {
      let raw = tessaStorageGet(store, 'rubloxPets');
      raw = tessaReadJson(raw);
      if (raw && Array.isArray(raw.pets)) return raw.pets.length;
    } catch (e){}
    return 0;
  }
  function tessaBossaLoopCount(store){
    try {
      let raw = tessaStorageGet(store, 'bossaBeatBoxV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1 || !Array.isArray(raw.grid)) return 0;
      return 1;
    } catch (e){}
    return 0;
  }
  function tessaCountsFromStore(store){
    const counts = {
      coins: tessaCoinCount(store),
      pets: tessaPetCount(store),
      bossa: tessaBossaLoopCount(store),
      swirl: null
    };
    if (store && Number.isFinite(+store.swirlCount)) counts.swirl = +store.swirlCount;
    return counts;
  }
  function tessaCountSwirlDrawings(){
    return new Promise(resolve => {
      try {
        if (typeof indexedDB === 'undefined') return resolve(0);
        const req = indexedDB.open('swirlPaintLibrary');
        req.onerror = () => resolve(0);
        req.onsuccess = ev => {
          const db = ev && ev.target && ev.target.result;
          if (!db) return resolve(0);
          try {
            if (!db.objectStoreNames || !db.objectStoreNames.contains('drawings')){
              try { db.close(); } catch (e){}
              return resolve(0);
            }
            const tx = db.transaction('drawings', 'readonly');
            const st = tx.objectStore('drawings');
            const q = typeof st.count === 'function' ? st.count() : st.getAll();
            q.onerror = () => { try { db.close(); } catch (e){} resolve(0); };
            q.onsuccess = () => {
              let n = 0;
              if (typeof q.result === 'number') n = q.result;
              else if (Array.isArray(q.result)) n = q.result.length;
              try { db.close(); } catch (e){}
              resolve(n);
            };
          } catch (e){ try { db.close(); } catch (e2){} resolve(0); }
        };
      } catch (e){ resolve(0); }
    });
  }
  function tessaBadgeHtml(g, counts){
    counts = counts || {};
    const bits = [];
    if (g && g.id === 'rublox'){
      if (counts.coins != null) bits.push('<span class="tcbadge">🪙 ' + counts.coins + '</span>');
      if (counts.pets) bits.push('<span class="tcbadge">🐾 ' + counts.pets + ' pal' + (counts.pets === 1 ? '' : 's') + '</span>');
    } else if (g && g.id === 'swirl-paint'){
      if (counts.swirl > 0) bits.push('<span class="tcbadge">🎨 ' + counts.swirl + ' painting' + (counts.swirl === 1 ? '' : 's') + '</span>');
      else if (counts.swirl === 0) bits.push('<span class="tcbadge tcbadge-empty">🎨 Paint something!</span>');
    } else if (g && g.id === 'bossa-beat-box'){
      if (counts.bossa > 0) bits.push('<span class="tcbadge">🎶 ' + counts.bossa + ' loop' + (counts.bossa === 1 ? '' : 's') + ' saved</span>');
      else if (counts.bossa === 0) bits.push('<span class="tcbadge tcbadge-empty">🎶 Make a beat!</span>');
    }
    return bits.length ? '<div class="tcbadges">' + bits.join('') + '</div>' : '';
  }
  function tessaHomeSetHash(hash, mode){
    if (typeof location === 'undefined') return;
    try {
      const path = (location.pathname || '') + (location.search || '') + (hash || '');
      if (mode === 'push' && history && history.pushState) history.pushState({ tessa: 1 }, '', path);
      else if (history && history.replaceState) history.replaceState({ tessa: 1 }, '', path);
      else location.hash = String(hash || '').replace(/^#/, '');
    } catch (e){}
  }
  function tessaHomeIsOpen(){
    if (typeof document === 'undefined') return false;
    const home = document.getElementById('tessaHome');
    return !!(home && !home.hidden && home.classList.contains('show'));
  }
  function showTessaHome(opts){
    opts = opts || {};
    if (typeof document === 'undefined') return;
    const home = document.getElementById('tessaHome');
    if (!home) return;
    home.hidden = false;
    home.classList.add('show');
    if (document.body && document.body.classList) document.body.classList.add('tessahome-on');
    if (!opts.keepHash) tessaHomeSetHash('#tessa', opts.push ? 'push' : 'replace');
    try {
      const nm = document.getElementById('nameModal');
      if (nm) nm.classList.remove('show');
    } catch (e){}
    try { home.scrollTop = 0; } catch (e){}
    try { tessaRefreshBadges(); } catch (e){}
    try {
      const first = home.querySelector('.tccard');
      if (first) first.focus();
    } catch (e){}
  }
  function enterRublox(opts){
    opts = opts || {};
    if (typeof document !== 'undefined'){
      const home = document.getElementById('tessaHome');
      if (home){ home.hidden = true; home.classList.remove('show'); }
      if (document.body && document.body.classList) document.body.classList.remove('tessahome-on');
    }
    if (!opts.keepHash) tessaHomeSetHash('#rublox', opts.push ? 'push' : 'replace');
    try { if (typeof goPageTop === 'function') goPageTop(); } catch (e){}
    try { if (typeof player !== 'undefined' && !player && typeof askName === 'function') askName(); } catch (e){}
  }
  function hideTessaHomeChrome(){
    if (typeof document === 'undefined') return;
    const home = document.getElementById('tessaHome');
    if (home){ home.hidden = true; home.classList.remove('show'); }
    if (document.body && document.body.classList) document.body.classList.remove('tessahome-on');
  }
  function syncTessaHomeFromLocation(){
    if (tessaHomeShouldShow()) showTessaHome({ keepHash: true });
    else hideTessaHomeChrome();
  }
  function tessaHomeBind(){
    if (typeof document === 'undefined' || tessaHomeBind._on) return;
    tessaHomeBind._on = true;
    const goHome = ev => { if (ev && ev.preventDefault) ev.preventDefault(); showTessaHome({ push: true }); };
    ['tessaHomeBtn', 'tessaHomeHero', 'ogTessaHome'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', goHome);
    });
    if (typeof window !== 'undefined'){
      window.addEventListener('hashchange', () => { try { syncTessaHomeFromLocation(); } catch (e){} });
      window.addEventListener('popstate', () => { try { syncTessaHomeFromLocation(); } catch (e){} });
    }
  }
  function tessaRefreshBadges(extra){
    if (typeof document === 'undefined') return;
    const counts = Object.assign(tessaCountsFromStore(extra && extra.store), extra || {});
    delete counts.store;
    const grid = document.getElementById('tcGrid');
    if (!grid) return;
    tessaCreations().forEach(g => {
      const card = grid.querySelector('.tccard[data-tc="' + g.id + '"]');
      if (!card) return;
      const info = card.querySelector('.tcinfo');
      if (!info) return;
      const html = tessaBadgeHtml(g, counts);
      const badges = info.querySelector('.tcbadges');
      if (badges){
        if (html) badges.outerHTML = html;
        else badges.remove();
      } else if (html){
        const play = info.querySelector('.big');
        if (play) play.insertAdjacentHTML('beforebegin', html);
        else info.insertAdjacentHTML('beforeend', html);
      }
    });
  }
  function buildTessaHome(store){
    tessaHomeBind();
    if (typeof document === 'undefined') return;
    const grid = document.getElementById('tcGrid');
    if (!grid) return;
    const counts = tessaCountsFromStore(store);
    grid.innerHTML = '';
    tessaCreations().forEach((g, i) => {
      const href = otherGameHref(g);
      const card = document.createElement('div');
      card.className = 'tccard';
      card.dataset.tc = g.id;
      card.setAttribute('data-gp', '');
      card.tabIndex = 0;
      card.setAttribute('role', 'link');
      card.setAttribute('aria-label', 'Open ' + g.name);
      card.style.animationDelay = (i * 0.08) + 's';
      const name = String(g.name || '').replace(/[<>]/g, '');
      const tag = String(g.tag || '').replace(/[<>]/g, '');
      const emoji = String(g.emoji || '✨');
      card.innerHTML = '<canvas width="320" height="200"></canvas>' +
        '<div class="tcinfo"><div><h3>' + emoji + ' ' + name + '</h3><small>' + tag + '</small></div>' +
        tessaBadgeHtml(g, counts) +
        '<span class="big green">▶ Play</span></div>';
      try {
        const ctx = card.querySelector('canvas').getContext('2d');
        if (g.id === 'rublox') drawRubloxThumb(ctx, 320, 200);
        else drawOtherGameThumb(g, ctx, 320, 200);
      } catch (err) {}
      const open = ev => {
        if (ev && ev.preventDefault) ev.preventDefault();
        if (g.open === 'rublox' || g.id === 'rublox'){ enterRublox({ push: true }); return; }
        if (href) location.href = href;
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', ev => {
        if (ev.key === 'Enter' || ev.key === ' ' || ev.code === 'KeyA'){ ev.preventDefault(); open(); }
      });
      grid.appendChild(card);
    });
    if (counts.swirl == null && typeof indexedDB !== 'undefined'){
      tessaCountSwirlDrawings().then(n => { try { tessaRefreshBadges({ swirl: n, store: store }); } catch (e){} });
    }
  }
  if (typeof window !== 'undefined'){
    window.tessaCreations = tessaCreations;
    window.tessaHomeShouldShow = tessaHomeShouldShow;
    window.tessaHomeIsOpen = tessaHomeIsOpen;
    window.showTessaHome = showTessaHome;
    window.enterRublox = enterRublox;
    window.syncTessaHomeFromLocation = syncTessaHomeFromLocation;
    window.buildTessaHome = buildTessaHome;
  }
  if (typeof module === 'object' && module.exports){
    module.exports = {
      OTHER_GAMES, otherGameHref, drawSwirlPaintThumb, drawBossaBeatThumb, drawRubloxThumb, drawOtherGameThumb, buildOtherGames,
      tessaCreations, tessaHomeShouldShow, tessaCoinCount, tessaPetCount, tessaBossaLoopCount, tessaBadgeHtml, tessaCountsFromStore,
      tessaCountSwirlDrawings, showTessaHome, enterRublox, tessaHomeIsOpen, syncTessaHomeFromLocation, buildTessaHome
    };
  }
