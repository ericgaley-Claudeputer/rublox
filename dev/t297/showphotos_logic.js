/* GB-30: Talent Show Photo Wall — snap a stage moment (pet + ribbon/judges)
   and pin favorites on a wall near the rings. Pays 0 coins. Optional save
   key: rubloxShowPhotos. Caps stored photos so localStorage stays tiny. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ShowPhotosRules = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const SPW_KEY = 'rubloxShowPhotos';
  const SPW_VER = 1;
  const SPW_MAX = 12;
  const SPW_SLOTS = 6;
  const SPW_COINS = 0;
  const SPW_THUMB_MAX = 60000;

  function spwFresh(){
    return {ver: SPW_VER, photos: [], wall: [null, null, null, null, null, null]};
  }
  function spwClone(state){
    const s = spwFresh();
    if (!state || typeof state !== 'object') return s;
    const photos = [];
    (Array.isArray(state.photos) ? state.photos : []).forEach(p => {
      const rec = spwCleanPhoto(p);
      if (rec) photos.push(rec);
    });
    const wall = [];
    const ids = {};
    photos.forEach(p => { ids[p.id] = true; });
    const rawWall = Array.isArray(state.wall) ? state.wall : [];
    for (let i = 0; i < SPW_SLOTS; i++){
      const id = rawWall[i] != null ? String(rawWall[i]) : '';
      wall[i] = (id && ids[id]) ? id : null;
    }
    s.photos = photos;
    s.wall = wall;
    return s;
  }
  function spwLoad(raw){ return spwClone(raw && raw.ver === SPW_VER ? raw : spwFresh()); }
  function spwCleanPhoto(p){
    if (!p || typeof p !== 'object') return null;
    const id = p.id != null ? String(p.id).slice(0, 40) : '';
    if (!id) return null;
    const title = String(p.title || 'Show Moment').slice(0, 80) || 'Show Moment';
    let thumb = (typeof p.thumb === 'string' && p.thumb.indexOf('data:image') === 0) ? p.thumb : '';
    if (thumb.length > SPW_THUMB_MAX) thumb = thumb.slice(0, SPW_THUMB_MAX);
    const when = +p.when || 0;
    const ring = String(p.ring || '').slice(0, 40);
    return {id, title, thumb, when, ring};
  }
  function spwGet(state, id){
    const s = spwLoad(state);
    return s.photos.find(p => p.id === String(id)) || null;
  }
  function spwIsPinned(state, id){
    const s = spwLoad(state);
    return s.wall.some(w => w === String(id));
  }
  function spwAdd(state, rec, now){
    const s = spwLoad(state);
    const photo = spwCleanPhoto(Object.assign({}, rec, {when: rec && rec.when ? rec.when : (now || Date.now())}));
    if (!photo) return {ok:false, why:'photo', state:s, coins:0};
    if (!photo.id) photo.id = 'snap-' + (now || Date.now());
    // Replace same id if re-snapped.
    s.photos = s.photos.filter(p => p.id !== photo.id);
    s.photos.push(photo);
    while (s.photos.length > SPW_MAX){
      let dropI = -1;
      for (let i = 0; i < s.photos.length; i++){
        if (!s.wall.includes(s.photos[i].id)){ dropI = i; break; }
      }
      if (dropI < 0) dropI = 0;
      const gone = s.photos.splice(dropI, 1)[0];
      if (gone) s.wall = s.wall.map(id => id === gone.id ? null : id);
    }
    return {ok:true, why:'saved', state:s, photo, coins:0};
  }
  function spwDelete(state, id){
    const s = spwLoad(state);
    const sid = String(id || '');
    const before = s.photos.length;
    s.photos = s.photos.filter(p => p.id !== sid);
    s.wall = s.wall.map(w => w === sid ? null : w);
    if (s.photos.length === before) return {ok:false, why:'missing', state:s, coins:0};
    return {ok:true, why:'deleted', state:s, coins:0};
  }
  function spwPin(state, slot, photoId){
    const s = spwLoad(state);
    const i = slot | 0;
    if (i < 0 || i >= SPW_SLOTS) return {ok:false, why:'slot', state:s, coins:0};
    const id = photoId == null || photoId === '' ? null : String(photoId);
    if (id && !spwGet(s, id)) return {ok:false, why:'missing', state:s, coins:0};
    s.wall = s.wall.slice();
    s.wall[i] = id;
    return {ok:true, why: id ? 'pinned' : 'cleared', state:s, coins:0};
  }
  function spwUnpin(state, slot){ return spwPin(state, slot, null); }
  function spwWall(state){
    const s = spwLoad(state);
    return s.wall.map(id => id ? spwGet(s, id) : null);
  }
  function spwCanSnap(flags){
    const f = flags || {};
    if (f.show || f.farmShow || f.trickOn || f.runwayOn) return true;
    if (f.scored || f.scorecards || f.after) return true;
    return false;
  }
  function spwTitle(ring, petName, ribbon){
    const pet = String(petName || 'Pet Pal').slice(0, 40);
    const r = String(ring || 'Talent Show').slice(0, 40);
    const hon = ribbon ? String(ribbon).slice(0, 40) : '';
    return hon ? (r + ' · ' + pet + ' · ' + hon) : (r + ' · ' + pet);
  }

  return {
    SPW_KEY, SPW_VER, SPW_MAX, SPW_SLOTS, SPW_COINS, SPW_THUMB_MAX,
    spwFresh, spwLoad, spwCleanPhoto, spwGet, spwIsPinned, spwAdd,
    spwDelete, spwPin, spwUnpin, spwWall, spwCanSnap, spwTitle
  };
});
