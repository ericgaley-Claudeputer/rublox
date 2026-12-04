/* GB-26/GB-30: Hang Pixel Art, Sticker Studio scenes, Comic Strips, Swirl Paint,
   and sample art in Dream House frames and Brightwhistle Museum. Reads optional
   saves pixelArtMakerV1, stickerStudioV1, and comicMakerV1 (never required).
   Old swirl-only hung-art refs without a kind field still resolve as Swirl Paint. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.DH_HANG_ART = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  const PIXEL_KEY = 'pixelArtMakerV1';
  const STICKER_KEY = 'stickerStudioV1';
  const COMIC_KEY = 'comicMakerV1';
  const PIXEL_SIZES = [16, 24, 32];
  const PIXEL_SCALE = 8;
  const TABS = [
    {id:'swirl',   name:'Swirl Paint',    emoji:'🌀'},
    {id:'pixel',   name:'Pixel Art',      emoji:'🟦'},
    {id:'sticker', name:'Sticker Studio', emoji:'🎀'},
    {id:'comic',   name:'Comic Strips',   emoji:'📚'},
    {id:'sample',  name:'Sample Art',     emoji:'🖼️'}
  ];
  const STICKER_BG = {
    meadow:  ['#8fd96a', '#fff4a8'],
    bedroom: ['#3d2a62', '#7b5ea7'],
    beach:   ['#7ec8ff', '#ffe566'],
    cafe:    ['#c8955a', '#ffe8c8'],
    castle:  ['#c77dff', '#f4e27a'],
    snow:    ['#e8f6ff', '#9fd4ff'],
    rainbow: ['#ffb3c6', '#c77dff']
  };

  function lsGet(key){
    try {
      if (root && root.localStorage) return root.localStorage.getItem(key);
    } catch (e){}
    return null;
  }
  function parseJson(raw){
    if (raw && typeof raw === 'object') return raw;
    if (typeof raw !== 'string' || !raw) return null;
    try { return JSON.parse(raw); } catch (e){ return null; }
  }
  function makeCanvas(w, h){
    if (typeof document !== 'undefined' && document.createElement){
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      return c;
    }
    return null;
  }

  function pixelParseStore(raw){
    const o = parseJson(raw) || {};
    const arts = Array.isArray(o.arts) ? o.arts : [];
    return {v:1, arts: arts.filter(pixelValidArt)};
  }
  function pixelValidArt(a){
    if (!a || typeof a !== 'object') return false;
    if (a.id == null || String(a.id) === '') return false;
    const size = a.size | 0;
    if (PIXEL_SIZES.indexOf(size) < 0) return false;
    if (!Array.isArray(a.frames) || !a.frames.length) return false;
    const fr = a.frames[0];
    return Array.isArray(fr) && fr.length === size * size;
  }
  function pixelDrawPixels(ctx, frame, size, scale){
    ctx.imageSmoothingEnabled = false;
    if (ctx.webkitImageSmoothingEnabled != null) ctx.webkitImageSmoothingEnabled = false;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size * scale, size * scale);
    for (let y = 0; y < size; y++){
      for (let x = 0; x < size; x++){
        const c = frame[y * size + x];
        if (!c || typeof c !== 'string') continue;
        ctx.fillStyle = c;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
  }
  function pixelThumb(art){
    if (!pixelValidArt(art)) return '';
    const size = art.size | 0;
    const frame = art.frames[0];
    const canvas = makeCanvas(size * PIXEL_SCALE, size * PIXEL_SCALE);
    if (!canvas || !canvas.getContext) return '';
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    pixelDrawPixels(ctx, frame, size, PIXEL_SCALE);
    try { return canvas.toDataURL('image/png'); } catch (e){ return ''; }
  }
  function listPixelArts(raw){
    const store = pixelParseStore(raw != null ? raw : lsGet(PIXEL_KEY));
    return store.arts.map(a => {
      const thumb = pixelThumb(a);
      return {
        id: String(a.id),
        name: String(a.name || 'Pixel Art').slice(0, 80) || 'Pixel Art',
        size: a.size | 0,
        when: a.when || 0,
        thumb,
        kind: 'pixel'
      };
    });
  }

  function stickerParseStore(raw){
    const o = parseJson(raw) || {};
    const scenes = Array.isArray(o.scenes) ? o.scenes : [];
    return {v:1, scenes: scenes.filter(s => s && typeof s === 'object' && s.id != null)};
  }
  function stickerDrawBg(ctx, w, h, bg){
    const pair = STICKER_BG[bg] || STICKER_BG.meadow;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, pair[0]);
    g.addColorStop(1, pair[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  function stickerDrawItem(ctx, item, sx, sy){
    if (!item || typeof item !== 'object') return;
    const x = (+item.x || 0) * sx;
    const y = (+item.y || 0) * sy;
    const sc = Math.max(0.3, Math.min(2.4, +item.scale || 1));
    const kind = String(item.kind || item.type || 'sticker');
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(((+item.rot || +item.rotation || 0) * Math.PI) / 180);
    ctx.scale(sc * sx, sc * sy);
    if (kind === 'char' || kind === 'character'){
      ctx.fillStyle = '#f6d2b0';
      ctx.beginPath(); ctx.arc(0, -18, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = (item.color || '#4d96ff');
      ctx.beginPath(); ctx.ellipse(0, 16, 16, 22, 0, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'sticker' && (item.id === 'star' || item.sid === 'star')){
      ctx.fillStyle = '#ffe566';
      ctx.beginPath();
      for (let i = 0; i < 5; i++){
        const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
        const x1 = Math.cos(a) * 14, y1 = Math.sin(a) * 14;
        i ? ctx.lineTo(x1, y1) : ctx.moveTo(x1, y1);
        const b = a + Math.PI / 5;
        ctx.lineTo(Math.cos(b) * 6, Math.sin(b) * 6);
      }
      ctx.closePath(); ctx.fill();
    } else if (kind === 'sticker' && (item.id === 'heart' || item.sid === 'heart')){
      ctx.fillStyle = '#ff6fb5';
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.bezierCurveTo(-16, -2, -10, -16, 0, -8);
      ctx.bezierCurveTo(10, -16, 16, -2, 0, 10);
      ctx.fill();
    } else if (kind === 'sticker' && (item.id === 'cloud' || item.sid === 'cloud')){
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-8, 0, 10, 0, Math.PI * 2); ctx.arc(6, -2, 12, 0, Math.PI * 2); ctx.arc(14, 4, 8, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = item.color || '#ff8fab';
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const label = String(item.text || item.name || item.id || '★').slice(0, 8);
      ctx.fillText(label, 0, 0);
    }
    ctx.restore();
  }
  function stickerThumb(scene){
    if (!scene || typeof scene !== 'object') return '';
    const W = 320, H = 200, SRC_W = 800, SRC_H = 500;
    const canvas = makeCanvas(W, H);
    if (!canvas || !canvas.getContext) return '';
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    if (root && root.SS && typeof root.SS.drawScene === 'function'){
      try {
        const big = makeCanvas(SRC_W, SRC_H);
        if (big){
          root.SS.drawScene(big.getContext('2d'), scene);
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(big, 0, 0, W, H);
          return canvas.toDataURL('image/png');
        }
      } catch (e){}
    }
    stickerDrawBg(ctx, W, H, scene.bg || 'meadow');
    (Array.isArray(scene.items) ? scene.items : []).forEach(it => stickerDrawItem(ctx, it, W / SRC_W, H / SRC_H));
    try { return canvas.toDataURL('image/png'); } catch (e){ return ''; }
  }
  function listStickerScenes(raw){
    const store = stickerParseStore(raw != null ? raw : lsGet(STICKER_KEY));
    return store.scenes.map(s => ({
      id: String(s.id),
      name: String(s.name || 'Sticker Scene').slice(0, 80) || 'Sticker Scene',
      bg: s.bg || 'meadow',
      items: Array.isArray(s.items) ? s.items : [],
      thumb: stickerThumb(s),
      kind: 'sticker'
    }));
  }

  const COMIC_LAYOUTS = [
    { id: '2', count: 2, cols: 2, rows: 1 },
    { id: '3', count: 3, cols: 3, rows: 1 },
    { id: '4', count: 4, cols: 2, rows: 2 },
    { id: '6', count: 6, cols: 2, rows: 3 }
  ];
  const COMIC_PAGE = { '2': [1000, 560], '3': [1100, 500], '4': [900, 920], '6': [800, 1140] };
  function comicLayout(id){ return COMIC_LAYOUTS.find(l => l.id === String(id)) || COMIC_LAYOUTS[1]; }
  function comicValid(c){
    if (!c || !comicLayout(c.layout) || !Array.isArray(c.panels)) return false;
    if (c.panels.length !== comicLayout(c.layout).count) return false;
    return c.panels.every(p => p && typeof p.bg === 'string' && Array.isArray(p.strokes) && Array.isArray(p.stickers) && Array.isArray(p.bubbles));
  }
  function comicParseStore(raw){
    const o = parseJson(raw) || {};
    if (o.v !== 1 || !Array.isArray(o.comics)) return {v:1, comics:[]};
    return {v:1, comics: o.comics.filter(comicValid)};
  }
  function comicPageSize(id){
    const p = COMIC_PAGE[String(id)] || COMIC_PAGE['3'];
    return {w:p[0], h:p[1], titleH:88};
  }
  function comicPanelRects(id, W, H, titleH){
    const lay = comicLayout(id), gap = 12;
    const pw = (W - gap * (lay.cols + 1)) / lay.cols;
    const ph = ((H - titleH) - gap * (lay.rows + 1)) / lay.rows;
    const rects = [];
    for (let r = 0; r < lay.rows; r++) for (let c = 0; c < lay.cols; c++){
      rects.push({x: gap + c * (pw + gap), y: titleH + gap + r * (ph + gap), w: pw, h: ph});
    }
    return rects;
  }
  function comicDrawBg(g, id, w, h){
    if (id === 'sky'){
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#7ad7ff'); gr.addColorStop(1, '#d6f0ff');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffd60a'; g.beginPath(); g.arc(w * 0.82, h * 0.2, Math.min(w, h) * 0.12, 0, 7); g.fill();
      return;
    }
    if (id === 'meadow'){
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#9be7ff'); gr.addColorStop(0.55, '#b8f0a8'); gr.addColorStop(1, '#5fd068');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      return;
    }
    if (id === 'bedroom'){ g.fillStyle = '#ffd3e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#7cc6ff'; g.fillRect(w * 0.12, h * 0.12, w * 0.32, h * 0.32); return; }
    if (id === 'space'){ g.fillStyle = '#1a1230'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe566'; for (let i = 0; i < 12; i++){ g.beginPath(); g.arc((i * 47) % w, (i * 73) % h, 1.6, 0, 7); g.fill(); } return; }
    if (id === 'sunset'){ const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffb347'); gr.addColorStop(1, '#ff6fb5'); g.fillStyle = gr; g.fillRect(0, 0, w, h); return; }
    if (id === 'halftone'){ g.fillStyle = '#fff6c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd6ea'; for (let y = 6; y < h; y += 14) for (let x = 6; x < w; x += 14){ g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); } return; }
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  }
  function comicDrawPageLite(g, comic, W, H){
    const titleH = comicPageSize(comic.layout).titleH;
    const rects = comicPanelRects(comic.layout, W, H, titleH);
    g.fillStyle = '#f4efe4'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#111'; g.fillRect(12, 8, W - 24, titleH - 12);
    g.fillStyle = '#ffd60a'; g.fillRect(16, 12, W - 32, titleH - 20);
    g.fillStyle = '#111';
    g.font = 'bold ' + Math.max(16, (titleH - 20) * 0.45) + 'px sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(comic.title || 'My Comic').slice(0, 40), W / 2, 8 + (titleH - 12) / 2);
    (comic.panels || []).forEach((panel, i) => {
      const r = rects[i]; if (!r) return;
      g.save();
      g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip();
      g.translate(r.x, r.y);
      comicDrawBg(g, panel.bg || 'white', r.w, r.h);
      g.translate(-r.x, -r.y);
      (panel.strokes || []).forEach(s => {
        const pts = s.points || []; if (!pts.length || s.eraser) return;
        g.strokeStyle = s.color || '#000';
        g.lineWidth = Math.max(1.2, (s.size || 6) * r.w / 180);
        g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath();
        pts.forEach((pt, n) => { const x = r.x + pt.x * r.w, y = r.y + pt.y * r.h; n ? g.lineTo(x, y) : g.moveTo(x, y); });
        g.stroke();
      });
      (panel.stickers || []).forEach(st => {
        const x = r.x + (st.x || 0) * r.w, y = r.y + (st.y || 0) * r.h;
        const sz = (st.s || 0.28) * Math.min(r.w, r.h);
        g.fillStyle = ({girl:'#ff6fb5', cat:'#ff9f1c', bunny:'#ffe8f0', dog:'#e0a45a', sparkles:'#ffd60a', pow:'#ff4d5e', yay:'#70e000', whoa:'#4361ee', zap:'#ffd60a', smile:'#ff8fab'}[st.id] || '#4d96ff');
        g.beginPath(); g.arc(x, y, Math.max(6, sz * 0.4), 0, Math.PI * 2); g.fill();
      });
      (panel.bubbles || []).forEach(b => {
        const cx = r.x + b.x * r.w, cy = r.y + b.y * r.h;
        const bw = (b.w || 0.4) * r.w, bh = (b.h || 0.24) * r.h;
        g.fillStyle = b.type === 'caption' ? '#ffe566' : '#fff';
        g.strokeStyle = '#222'; g.lineWidth = 2;
        if (b.type === 'caption'){ g.fillRect(cx - bw / 2, cy - bh / 2, bw, bh); g.strokeRect(cx - bw / 2, cy - bh / 2, bw, bh); }
        else { g.beginPath(); g.ellipse(cx, cy, bw / 2, bh / 2, 0, 0, 7); g.fill(); g.stroke(); }
        g.fillStyle = '#111'; g.font = 'bold ' + Math.max(8, bh * 0.32) + 'px sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(String(b.text || '').slice(0, 24), cx, cy);
      });
      g.restore();
      g.lineWidth = 3; g.strokeStyle = '#111'; g.strokeRect(r.x, r.y, r.w, r.h);
    });
  }
  function comicThumb(comic){
    if (!comicValid(comic)) return '';
    if (root && root.COMIC && typeof root.COMIC.comicDrawPage === 'function'){
      try {
        const sz = (root.COMIC.comicPageSize && root.COMIC.comicPageSize(comic.layout)) || comicPageSize(comic.layout);
        const scale = 320 / sz.w;
        const canvas = makeCanvas(320, Math.max(80, Math.round(sz.h * scale)));
        if (canvas){
          const g = canvas.getContext('2d');
          g.scale(scale, scale);
          root.COMIC.comicDrawPage(g, comic, sz.w, sz.h, {});
          return canvas.toDataURL('image/jpeg', 0.82);
        }
      } catch (e){}
    }
    const sz = comicPageSize(comic.layout);
    const scale = 320 / sz.w;
    const canvas = makeCanvas(320, Math.max(80, Math.round(sz.h * scale)));
    if (!canvas || !canvas.getContext) return '';
    const g = canvas.getContext('2d');
    g.scale(scale, scale);
    comicDrawPageLite(g, comic, sz.w, sz.h);
    try { return canvas.toDataURL('image/jpeg', 0.82); } catch (e){ return ''; }
  }
  function listComics(raw){
    const store = comicParseStore(raw != null ? raw : lsGet(COMIC_KEY));
    return store.comics.map(c => ({
      id: String(c.id || ''),
      name: String(c.title || 'My Comic').slice(0, 80) || 'My Comic',
      layout: c.layout,
      when: c.when || 0,
      thumb: comicThumb(c),
      kind: 'comic'
    })).filter(c => c.id);
  }

  function samples(){
    const api = root && root.DH_SWIRL_ART;
    const list = (api && api.SWIRL_SAMPLES) || [];
    return list.map(s => ({
      id: s.id,
      name: s.name,
      emoji: s.emoji,
      thumb: api && api.sampleDataURL ? api.sampleDataURL(s.id) : '',
      kind: 'sample',
      sample: true
    }));
  }

  function compactThumb(src){
    if (typeof src !== 'string' || src.indexOf('data:image') !== 0) return '';
    if (src.length < 180000) return src;
    const canvas = makeCanvas(240, 160);
    if (!canvas || typeof Image === 'undefined') return src.slice(0, 180000);
    try {
      const img = new Image();
      // sync path only works if already loaded; otherwise keep a shorter original
    } catch (e){}
    return src.length < 199000 ? src : '';
  }

  function artRef(kind, rec, extra){
    if (!rec || rec.id == null) return null;
    const k = kind || rec.kind || 'swirl';
    const name = String(rec.name || (k === 'pixel' ? 'My Pixel Art' : k === 'sticker' ? 'My Sticker Scene' : k === 'comic' ? 'My Comic' : k === 'sample' ? 'Sample painting' : 'My Swirl Art')).slice(0, 80);
    const sid = k === 'sample' ? String(rec.id) : (k === 'swirl' ? String(rec.id) : (k + ':' + rec.id));
    const ref = {sid, name, kind: k === 'sample' ? 'sample' : k};
    if (k === 'sample') ref.sample = true;
    const thumb = rec.thumb || rec.full || rec.img || '';
    if (typeof thumb === 'string' && thumb.indexOf('data:image') === 0){
      const t = compactThumb(thumb);
      if (t) ref.thumb = t;
    }
    if (extra) Object.keys(extra).forEach(key => { if (extra[key] != null) ref[key] = extra[key]; });
    return ref;
  }

  function kindOf(ref){
    if (!ref || typeof ref !== 'object') return '';
    if (ref.kind === 'pixel' || ref.kind === 'sticker' || ref.kind === 'comic' || ref.kind === 'sample' || ref.kind === 'swirl') return ref.kind;
    if (ref.sample) return 'sample';
    const sid = String(ref.sid || '');
    if (sid.indexOf('pixel:') === 0) return 'pixel';
    if (sid.indexOf('sticker:') === 0) return 'sticker';
    if (sid.indexOf('comic:') === 0) return 'comic';
    if (sid.indexOf('sample-') === 0) return 'sample';
    return 'swirl';
  }
  function rawId(ref){
    const sid = String((ref && ref.sid) || '');
    const i = sid.indexOf(':');
    return i >= 0 ? sid.slice(i + 1) : sid;
  }

  function resolveArtSrc(ref){
    if (!ref) return Promise.resolve('');
    const kind = kindOf(ref);
    if (kind === 'pixel'){
      if (ref.thumb && ref.thumb.indexOf('data:image') === 0) return Promise.resolve(ref.thumb);
      const arts = listPixelArts();
      const hit = arts.find(a => a.id === rawId(ref) || ('pixel:' + a.id) === String(ref.sid));
      if (hit && hit.thumb) return Promise.resolve(hit.thumb);
      return Promise.resolve(ref.thumb || '');
    }
    if (kind === 'sticker'){
      if (ref.thumb && ref.thumb.indexOf('data:image') === 0) return Promise.resolve(ref.thumb);
      const scenes = listStickerScenes();
      const hit = scenes.find(s => s.id === rawId(ref) || ('sticker:' + s.id) === String(ref.sid));
      if (hit && hit.thumb) return Promise.resolve(hit.thumb);
      return Promise.resolve(ref.thumb || '');
    }
    if (kind === 'comic'){
      if (ref.thumb && ref.thumb.indexOf('data:image') === 0) return Promise.resolve(ref.thumb);
      const comics = listComics();
      const hit = comics.find(c => c.id === rawId(ref) || ('comic:' + c.id) === String(ref.sid));
      if (hit && hit.thumb) return Promise.resolve(hit.thumb);
      return Promise.resolve(ref.thumb || '');
    }
    const swirl = root && root.DH_SWIRL_ART;
    if (swirl && swirl.resolveArtSrc) return swirl.resolveArtSrc(ref);
    return Promise.resolve(ref.thumb || '');
  }

  function escapeAttr(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'); }
  function cardHtml(ns, kind, rec){
    const src = rec.thumb || rec.full || rec.img || '';
    const when = rec.when ? (function(){ try { return new Date(rec.when).toLocaleDateString(undefined, {month:'short', day:'numeric'}); } catch (e){ return ''; } })() : (rec.sub || '');
    const id = String(rec.id);
    const sampleAttr = kind === 'sample' ? (' data-' + ns + 'sample="' + escapeAttr(id) + '"') : '';
    const artAttr = kind === 'swirl' ? (' data-' + ns + 'art="' + escapeAttr(id) + '"') : '';
    return '<button type="button" class="dhsitem dhartcard" data-hangkind="' + kind + '" data-hangid="' + escapeAttr(id) + '"' + sampleAttr + artAttr + ' data-gp>'
      + (src && String(src).indexOf('data:image') === 0 ? '<img alt="" src="' + src.replace(/"/g, '') + '">' : '<span class="dhe">' + (rec.emoji || (kind === 'pixel' ? '🟦' : kind === 'sticker' ? '🎀' : kind === 'comic' ? '📚' : '🎨')) + '</span>')
      + '<b>' + escapeAttr(rec.name || 'Art') + '</b><small>' + escapeAttr(when) + '</small></button>';
  }

  function renderPicker(box, opts){
    opts = opts || {};
    const ns = opts.ns === 'mu' ? 'mu' : 'dh';
    const closeId = ns === 'mu' ? 'muArtX' : 'dhArtX';
    const tab = opts.tab || 'swirl';
    const swirl = opts.swirl || [];
    const pixel = opts.pixel || listPixelArts();
    const sticker = opts.sticker || listStickerScenes();
    const comic = opts.comic || listComics();
    const sample = opts.sample || samples();
    const groups = {swirl, pixel, sticker, comic, sample};
    const emptyHint = {
      swirl: 'You have not saved a Swirl Paint drawing yet — hang a sample, or open Swirl Paint to make one!',
      pixel: 'No Pixel Art saved yet — open Pixel Art Maker, paint a scene, and it will show up here!',
      sticker: 'No Sticker Studio scenes saved yet — dress a scene and it will show up here!',
      comic: 'No Comic Strips saved yet — open Comic Strip Maker, save a comic, and it will show up here!',
      sample: 'Sample paintings are always ready to hang.'
    };
    const openLink = {
      swirl: '<p class="dhartactions"><a class="big" id="' + (ns === 'mu' ? 'muArtOpenSwirl' : 'dhArtOpenSwirl') + '" href="swirl-paint/" data-gp>🌀 Open Swirl Paint</a></p>',
      pixel: '<p class="dhartactions"><a class="big" href="pixel-art-maker/" data-gp>🟦 Open Pixel Art Maker</a></p>',
      sticker: '<p class="dhartactions"><a class="big" href="sticker-studio/" data-gp>🎀 Open Sticker Studio</a></p>',
      comic: '<p class="dhartactions"><a class="big" href="comic-maker/" data-gp>📚 Open Comic Strip Maker</a></p>',
      sample: ''
    };
    const tabs = TABS.map(t => '<button type="button" class="hangtab' + (t.id === tab ? ' on' : '') + '" data-hangtab="' + t.id + '" data-gp>' + t.emoji + ' ' + t.name + '</button>').join('');
    const list = groups[tab] || [];
    const heading = tab === 'swirl' ? 'Hang Swirl Art' : tab === 'pixel' ? 'Your Pixel Art' : tab === 'sticker' ? 'Your Sticker Studio scenes' : tab === 'comic' ? 'Your Comic Strips' : 'Sample Art';
    const cards = list.map(rec => cardHtml(ns, tab === 'sample' ? 'sample' : tab, rec)).join('');
    // GB-35 r3: saved art used to replace everything else (1 card, no samples, no Swirl link).
    // Every tab now shows your art, then the sample paintings, then the maker link(s) incl. Open Swirl Paint.
    const sampleCards = tab === 'sample' ? '' : sample.map(rec => cardHtml(ns, 'sample', rec)).join('');
    const empty = !list.length ? ('<p class="dhartempty">' + emptyHint[tab] + '</p>') : '';
    const links = (openLink[tab] || '') + (tab === 'swirl' ? '' : openLink.swirl);
    box.innerHTML = '<div class="dhsbox dhartbox hangbox"><div class="dhshead"><h3>🖼️ Hang Art</h3><button class="dhb" id="' + closeId + '" type="button" data-gp>Close</button></div>'
      + '<div class="hangtabs" role="tablist">' + tabs + '</div>'
      + '<div class="dhsbody hangbody" data-hangpanel="' + tab + '"><h4>' + heading + '</h4>'
      + empty
      + (list.length ? '<div class="dhsgrid dhartgrid">' + cards + '</div>' : '')
      + (sampleCards ? '<h4 class="hangsamplesh">🖼️ Sample Art</h4><div class="dhsgrid dhartgrid hangsamples">' + sampleCards + '</div>' : '')
      + links
      + '</div></div>';
    const first = box.querySelector('[data-hangkind], [data-hangtab], a.big, #' + closeId);
    if (first && first.focus) first.focus();
  }

  function refFromCard(el){
    if (!el) return null;
    const kind = el.getAttribute('data-hangkind') || '';
    const id = el.getAttribute('data-hangid') || '';
    if (kind === 'sample'){
      const api = root && root.DH_SWIRL_ART;
      return api && api.artRefFromSample ? api.artRefFromSample(id) : artRef('sample', {id, name:'Sample painting', sample:true});
    }
    if (kind === 'pixel'){
      const rec = listPixelArts().find(a => a.id === id);
      return artRef('pixel', rec || {id, name:'My Pixel Art'});
    }
    if (kind === 'sticker'){
      const rec = listStickerScenes().find(s => s.id === id);
      return artRef('sticker', rec || {id, name:'My Sticker Scene'});
    }
    if (kind === 'comic'){
      const rec = listComics().find(c => c.id === id);
      return artRef('comic', rec || {id, name:'My Comic'});
    }
    if (kind === 'swirl'){
      const api = root && root.DH_SWIRL_ART;
      // caller may pass the drawing via a lookup
      return {sid: id, name:'My Swirl Art', kind:'swirl'};
    }
    return null;
  }

  // Patch swirl resolve so museum/dreamhouse frames load pixel & sticker refs too.
  function install(){
    const swirl = root && root.DH_SWIRL_ART;
    if (!swirl || swirl._hangPatched) return;
    const orig = swirl.resolveArtSrc;
    swirl.resolveArtSrc = function (ref){
      const k = kindOf(ref);
      if (k === 'pixel' || k === 'sticker' || k === 'comic') return resolveArtSrc(ref);
      return orig ? orig(ref) : Promise.resolve(ref && ref.thumb || '');
    };
    swirl._hangPatched = true;
    swirl.listPixelArts = listPixelArts;
    swirl.listStickerScenes = listStickerScenes;
    swirl.listComics = listComics;
  }
  try { install(); } catch (e){}

  return {
    PIXEL_KEY, STICKER_KEY, COMIC_KEY, TABS, PIXEL_SIZES,
    pixelParseStore, pixelValidArt, pixelThumb, pixelDrawPixels, listPixelArts,
    stickerParseStore, stickerThumb, listStickerScenes,
    comicParseStore, comicValid, comicThumb, listComics,
    samples, artRef, kindOf, rawId, resolveArtSrc, renderPicker, refFromCard, cardHtml, install
  };
});
