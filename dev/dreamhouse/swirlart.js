/* GB-12: Hang Swirl Paint art in the Dream House.
   Read-only access to Swirl Paint's IndexedDB (same Pages origin).
   Database: swirlPaintLibrary, store: drawings, keyPath: id.
   Record fields: id, when, template, paper, img, wet, img2, wet2, thumb (png dataURL), full (jpeg dataURL). */
(function (root) {
  const SWIRL_DB = 'swirlPaintLibrary';
  const SWIRL_STORE = 'drawings';
  const SWIRL_ART_KIND = 'swirlart';
  const PIXEL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

  const SWIRL_SAMPLES = [
    { id: 'sample-sunny', name: 'Sunny Day', emoji: '☀️' },
    { id: 'sample-cat', name: 'Friendly Cat', emoji: '🐱' },
    { id: 'sample-swirl', name: 'Color Swirl', emoji: '🌀' }
  ];

  let _testList = null;
  function setSwirlDrawingsForTest(list) { _testList = list ? list.slice() : null; }
  function swirlDrawingsForTest() { return _testList; }

  function drawSample(ctx, id, w, h) {
    if (!ctx) return;
    const W = w || ctx.canvas.width, H = h || ctx.canvas.height;
    if (id === 'sample-sunny') {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#7ecbff'); g.addColorStop(0.55, '#c8ecff'); g.addColorStop(0.55, '#8fd96a'); g.addColorStop(1, '#5fbf4a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(W * 0.78, H * 0.2, Math.min(W, H) * 0.14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffb703'; ctx.lineWidth = Math.max(2, W / 80); ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, r0 = Math.min(W, H) * 0.17, r1 = Math.min(W, H) * 0.24;
        ctx.beginPath(); ctx.moveTo(W * 0.78 + Math.cos(a) * r0, H * 0.2 + Math.sin(a) * r0);
        ctx.lineTo(W * 0.78 + Math.cos(a) * r1, H * 0.2 + Math.sin(a) * r1); ctx.stroke();
      }
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(W * 0.2, H * 0.18, W * 0.08, 0, Math.PI * 2); ctx.arc(W * 0.28, H * 0.16, W * 0.07, 0, Math.PI * 2); ctx.arc(W * 0.34, H * 0.2, W * 0.06, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff6fb5';
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(W * (0.18 + i * 0.12), H * 0.72, 6, 0, Math.PI * 2); ctx.fill(); }
      return;
    }
    if (id === 'sample-cat') {
      ctx.fillStyle = '#ffe0b5'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffb3c7'; ctx.beginPath(); ctx.arc(W / 2, H * 0.58, Math.min(W, H) * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(W * 0.28, H * 0.42); ctx.lineTo(W * 0.22, H * 0.18); ctx.lineTo(W * 0.42, H * 0.36); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(W * 0.72, H * 0.42); ctx.lineTo(W * 0.78, H * 0.18); ctx.lineTo(W * 0.58, H * 0.36); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1d2340';
      ctx.beginPath(); ctx.arc(W * 0.4, H * 0.56, 7, 0, Math.PI * 2); ctx.arc(W * 0.6, H * 0.56, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff6fb5'; ctx.beginPath(); ctx.arc(W / 2, H * 0.66, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1d2340'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(W / 2, H * 0.68, 16, 0.15, Math.PI - 0.15); ctx.stroke();
      return;
    }
    // sample-swirl
    ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H);
    const cols = ['#ff4d5e', '#ff9f1c', '#ffd23f', '#2ec27e', '#3a86ff', '#8b5cf6', '#ff6fb5'];
    const cx = W / 2, cy = H / 2;
    for (let i = 0; i < 90; i++) {
      const t = i / 90, a = t * Math.PI * 8, r = 8 + t * Math.min(W, H) * 0.42;
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 7 - t * 3, 0, Math.PI * 2); ctx.fill();
    }
  }

  function sampleDataURL(id, w, h) {
    w = w || 360; h = h || 270;
    try {
      if (typeof document === 'undefined' || !document.createElement) return PIXEL;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext && c.getContext('2d');
      if (!ctx) return PIXEL;
      drawSample(ctx, id, w, h);
      return c.toDataURL('image/jpeg', 0.9);
    } catch (e) { return PIXEL; }
  }

  function compactThumb(dataUrl, max) {
    max = max || 256;
    try {
      if (!dataUrl || dataUrl.indexOf('data:image') !== 0) return dataUrl || PIXEL;
      if (typeof document === 'undefined' || !document.createElement) return dataUrl;
      // already small jpeg? keep if short
      if (dataUrl.length < 24000) return dataUrl;
      const c = document.createElement('canvas');
      const img = (typeof Image !== 'undefined') ? new Image() : null;
      if (!img) return dataUrl;
      // sync path only works if already loaded; callers should prefer async in the page.
      return dataUrl;
    } catch (e) { return dataUrl || PIXEL; }
  }

  function openSwirlDb(indexedDB) {
    const IDB = indexedDB || (typeof root !== 'undefined' && root.indexedDB) || (typeof window !== 'undefined' && window.indexedDB);
    return new Promise(ok => {
      if (!IDB || typeof IDB.open !== 'function') return ok(null);
      // Open whatever version is already on this origin — do not bump or create,
      // so a parallel Swirl Paint change cannot fight us on the schema.
      let r;
      try { r = IDB.open(SWIRL_DB); } catch (e) { return ok(null); }
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ok(null);
      r.onblocked = () => ok(null);
    });
  }

  function listSwirlDrawings(indexedDB) {
    if (_testList) return Promise.resolve(_testList.slice());
    return openSwirlDb(indexedDB).then(db => {
      if (!db) return [];
      try {
        if (!db.objectStoreNames || !db.objectStoreNames.contains(SWIRL_STORE)) { try { db.close(); } catch (e) {} return []; }
        return new Promise(ok => {
          const r = db.transaction(SWIRL_STORE, 'readonly').objectStore(SWIRL_STORE).getAll();
          r.onsuccess = () => {
            const all = (r.result || []).slice().sort((a, b) => (b.when || 0) - (a.when || 0));
            try { db.close(); } catch (e) {}
            ok(all);
          };
          r.onerror = () => { try { db.close(); } catch (e) {} ok([]); };
        });
      } catch (e) { try { db.close(); } catch (err) {} return []; }
    });
  }

  function getSwirlDrawing(id, indexedDB) {
    if (!id) return Promise.resolve(null);
    if (_testList) return Promise.resolve(_testList.find(d => d.id === id) || null);
    return openSwirlDb(indexedDB).then(db => {
      if (!db) return null;
      try {
        if (!db.objectStoreNames || !db.objectStoreNames.contains(SWIRL_STORE)) { try { db.close(); } catch (e) {} return null; }
        return new Promise(ok => {
          const r = db.transaction(SWIRL_STORE, 'readonly').objectStore(SWIRL_STORE).get(id);
          r.onsuccess = () => { const row = r.result || null; try { db.close(); } catch (e) {} ok(row); };
          r.onerror = () => { try { db.close(); } catch (e) {} ok(null); };
        });
      } catch (e) { try { db.close(); } catch (err) {} return null; }
    });
  }

  function artSrcOf(row) {
    if (!row) return PIXEL;
    return row.full || row.thumb || row.img || PIXEL;
  }

  function artRefFromDrawing(d) {
    if (!d || !d.id) return null;
    return { sid: String(d.id), name: d.name || 'My Swirl Art', thumb: d.thumb || d.full || d.img || PIXEL };
  }

  function artRefFromSample(id) {
    const s = SWIRL_SAMPLES.find(x => x.id === id) || SWIRL_SAMPLES[0];
    return { sid: s.id, name: s.name, thumb: sampleDataURL(s.id), sample: true };
  }

  function isSampleId(id) { return !!(id && String(id).indexOf('sample-') === 0); }

  function resolveArtSrc(ref) {
    if (!ref) return Promise.resolve(PIXEL);
    if (isSampleId(ref.sid)) return Promise.resolve(sampleDataURL(ref.sid));
    return getSwirlDrawing(ref.sid).then(row => {
      if (row) return artSrcOf(row);
      return ref.thumb || PIXEL;
    });
  }

  const api = {
    SWIRL_DB, SWIRL_STORE, SWIRL_ART_KIND, SWIRL_SAMPLES, PIXEL,
    drawSample, sampleDataURL, compactThumb, listSwirlDrawings, getSwirlDrawing,
    artSrcOf, artRefFromDrawing, artRefFromSample, isSampleId, resolveArtSrc,
    setSwirlDrawingsForTest, swirlDrawingsForTest, openSwirlDb
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.DH_SWIRL_ART = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
