/* GB-21: Dream House Bossa Jukebox — optional song prefs + a lightweight Web Audio player matching Bossa Beat Box voices. */
(function (root) {
  const KEY = 'rubloxDhJukebox';
  const BOSSA_KEY = 'bossaBeatBoxV1';
  const AUTO_KEY = 'bossaBeatBoxAuto';
  const STEPS = 8;
  const TEMPO_MIN = 60;
  const TEMPO_MAX = 160;
  const DEFAULT_BPM = 108;
  const PRESET_IDS = ['bossa-breeze', 'cozy-cafe', 'starry-lullaby'];
  const TRACKS = [
    { id: 'drums' }, { id: 'shaker' }, { id: 'guitar' }, { id: 'piano' }, { id: 'marimba' },
    { id: 'sparkle' }, { id: 'kalimba' }, { id: 'bass' }, { id: 'steel' }, { id: 'flute' }
  ];
  const PITCHES = {
    drums:   [[], [], [], [], [], [], [], []],
    shaker:  [[], [], [], [], [], [], [], []],
    guitar:  [[48, 55], [52, 59], [50, 57], [53, 60], [43, 50], [47, 53], [48, 55], [52, 59]],
    piano:   [[72], [71], [69], [67], [69], [71], [72], [76]],
    marimba: [[64], [67], [69], [72], [67], [64], [62], [60]],
    sparkle: [[79], [81], [83], [84], [83], [81], [79], [76]],
    kalimba: [[76], [79], [81], [84], [83], [79], [76], [72]],
    bass:    [[36], [36], [38], [38], [31], [31], [36], [43]],
    steel:   [[72], [67], [64], [60], [67], [72], [76], [67]],
    flute:   [[84], [83], [81], [79], [81], [83], [84], [88]]
  };
  const PRESETS = {
    'bossa-breeze': {
      name: 'Bossa Breeze', bpm: 108,
      grid: [
        [1, 0, 0, 1, 1, 0, 0, 1],
        [1, 0, 1, 1, 1, 0, 1, 1],
        [1, 0, 1, 0, 1, 0, 0, 1],
        [0, 0, 1, 0, 0, 1, 0, 0],
        [0, 1, 0, 0, 0, 0, 1, 0],
        [0, 0, 0, 1, 0, 0, 0, 1],
        [0, 0, 0, 1, 0, 0, 1, 0],
        [1, 0, 0, 0, 1, 0, 0, 0],
        [0, 0, 1, 0, 0, 0, 0, 1],
        [0, 1, 0, 0, 0, 0, 0, 0]
      ]
    },
    'cozy-cafe': {
      name: 'Cozy Cafe', bpm: 92,
      grid: [
        [1, 0, 0, 0, 1, 0, 0, 0],
        [0, 0, 1, 0, 0, 0, 1, 0],
        [1, 0, 1, 0, 0, 1, 0, 0],
        [0, 1, 0, 1, 0, 0, 1, 0],
        [0, 0, 0, 0, 1, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 1, 0, 0, 0, 0],
        [1, 0, 0, 1, 1, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 1, 0, 0, 1, 0, 1]
      ]
    },
    'starry-lullaby': {
      name: 'Starry Lullaby', bpm: 76,
      grid: [
        [1, 0, 0, 0, 1, 0, 0, 0],
        [0, 0, 1, 0, 0, 0, 1, 0],
        [1, 0, 0, 0, 0, 1, 0, 0],
        [0, 1, 0, 1, 0, 0, 1, 0],
        [0, 0, 0, 0, 1, 0, 0, 1],
        [1, 0, 0, 1, 0, 0, 1, 0],
        [0, 1, 0, 0, 0, 1, 0, 0],
        [1, 0, 0, 0, 0, 0, 1, 0],
        [0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 1, 0, 0, 0, 0, 1]
      ]
    }
  };

  function emptyGrid(){ return TRACKS.map(() => Array(STEPS).fill(0)); }
  function clampTempo(bpm){
    const n = +bpm;
    if (!isFinite(n)) return DEFAULT_BPM;
    return Math.max(TEMPO_MIN, Math.min(TEMPO_MAX, Math.round(n)));
  }
  function normalizeGrid(grid){
    const next = emptyGrid();
    if (!Array.isArray(grid)) return next;
    const n = Math.min(grid.length, TRACKS.length);
    for (let t = 0; t < n; t++){
      const row = grid[t];
      if (!Array.isArray(row)) continue;
      for (let s = 0; s < STEPS; s++) next[t][s] = row[s] ? 1 : 0;
    }
    return next;
  }
  function parseSave(raw){
    if (raw == null || raw === '') return null;
    let data = raw;
    if (typeof raw === 'string'){
      try { data = JSON.parse(raw); } catch (e){ return null; }
    }
    if (!data || data.v !== 1 || !Array.isArray(data.grid) || data.grid.length < 1) return null;
    const limit = Math.min(data.grid.length, TRACKS.length);
    for (let t = 0; t < limit; t++){
      const row = data.grid[t];
      if (!Array.isArray(row) || row.length !== STEPS) return null;
    }
    return { v: 1, name: String(data.name || 'My Beat').slice(0, 40), bpm: clampTempo(data.bpm), grid: normalizeGrid(data.grid) };
  }
  function noteFreq(midi){ return 440 * Math.pow(2, (Number(midi) - 69) / 12); }
  function pitchesFor(trackId, step){
    const row = PITCHES[trackId];
    if (!row) return [];
    const s = ((Number(step) || 0) % STEPS + STEPS) % STEPS;
    return (row[s] || []).slice();
  }
  function freqsFor(trackId, step){ return pitchesFor(trackId, step).map(noteFreq); }
  function stepDuration(bpm){ return 60 / clampTempo(bpm) / 2; }
  function storageGet(store, key){
    if (!store) return null;
    if (typeof store.getItem === 'function'){
      try { return store.getItem(key); } catch (e){ return null; }
    }
    if (typeof store === 'object') return store[key];
    return null;
  }
  function storageSet(store, key, val){
    if (!store) return false;
    if (typeof store.setItem === 'function'){
      try { store.setItem(key, val); return true; } catch (e){ return false; }
    }
    if (typeof store === 'object'){ store[key] = val; return true; }
    return false;
  }
  function storageRemove(store, key){
    if (!store) return;
    if (typeof store.removeItem === 'function'){ try { store.removeItem(key); } catch (e){} return; }
    if (typeof store === 'object') delete store[key];
  }
  function defaultStore(){
    try { if (typeof localStorage !== 'undefined') return localStorage; } catch (e){}
    return null;
  }
  function gridsEqual(a, b){
    if (!a || !b) return false;
    return JSON.stringify(normalizeGrid(a)) === JSON.stringify(normalizeGrid(b));
  }
  function listSongs(store){
    store = store || defaultStore();
    const out = [];
    const saved = parseSave(storageGet(store, BOSSA_KEY));
    if (saved) out.push({ id: 'saved:main', kind: 'saved', name: saved.name || 'My Beat', bpm: saved.bpm, grid: saved.grid });
    const auto = parseSave(storageGet(store, AUTO_KEY));
    if (auto && (!saved || !gridsEqual(auto.grid, saved.grid))){
      const nm = (auto.name && auto.name !== 'Auto') ? auto.name : 'Autosave';
      out.push({ id: 'saved:auto', kind: 'saved', name: nm, bpm: auto.bpm, grid: auto.grid });
    }
    PRESET_IDS.forEach(id => {
      const p = PRESETS[id];
      out.push({ id: 'preset:' + id, kind: 'preset', name: p.name, bpm: p.bpm, grid: normalizeGrid(p.grid) });
    });
    return out;
  }
  function findSong(id, store){
    const list = listSongs(store);
    return list.find(s => s.id === id) || list.find(s => s.id === 'preset:bossa-breeze') || list[0] || null;
  }
  function clampVol(v){
    const n = +v;
    if (!isFinite(n)) return 0.85;
    return Math.max(0, Math.min(1, n));
  }
  function parsePrefs(raw){
    let data = raw;
    if (typeof raw === 'string'){
      try { data = JSON.parse(raw); } catch (e){ data = null; }
    }
    if (!data || typeof data !== 'object' || (data.v !== 1 && data.v != null && data.v !== 1)) {
      if (!data || typeof data !== 'object') data = {};
    }
    const song = typeof data.song === 'string' ? String(data.song).slice(0, 48) : 'preset:bossa-breeze';
    return { v: 1, song, vol: clampVol(data.vol == null ? 0.85 : data.vol), muted: !!data.muted };
  }
  function loadPrefs(store){
    store = store || defaultStore();
    return parsePrefs(storageGet(store, KEY));
  }
  function savePrefs(prefs, store){
    store = store || defaultStore();
    const next = parsePrefs(prefs);
    try { storageSet(store, KEY, JSON.stringify(next)); } catch (e){}
    return next;
  }

  function hitsAt(song, step){
    if (!song || !song.grid) return [];
    const s = ((Number(step) || 0) % STEPS + STEPS) % STEPS;
    const out = [];
    TRACKS.forEach((tr, t) => { if (song.grid[t] && song.grid[t][s]) out.push(tr.id); });
    return out;
  }

  function createPlayer(){
    let audio = null, master = null, delay = null, noiseBuf = null;
    let playing = false, timerID = 0, nextNoteTime = 0, playhead = 0;
    let song = findSong('preset:bossa-breeze', null);
    let vol = 0.85, muted = false;

    function setupAudio(){
      const AC = (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext));
      if (!AC) return false;
      if (!audio){
        audio = new AC();
        master = audio.createGain();
        master.gain.value = muted ? 0 : vol;
        const comp = audio.createDynamicsCompressor();
        comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 3;
        master.connect(comp); comp.connect(audio.destination);
        delay = audio.createDelay(0.5);
        delay.delayTime.value = 0.22;
        const fb = audio.createGain(); fb.gain.value = 0.22;
        const wet = audio.createGain(); wet.gain.value = 0.18;
        delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
        noiseBuf = audio.createBuffer(1, audio.sampleRate * 0.2, audio.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (audio.state === 'suspended' && audio.resume) audio.resume();
      applyGain();
      return true;
    }
    function applyGain(){
      if (master && audio){
        const g = muted ? 0 : vol * 0.85;
        try { master.gain.setTargetAtTime(g, audio.currentTime, 0.03); } catch (e){ master.gain.value = g; }
      }
    }
    function playKick(t){
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      g.gain.setValueAtTime(0.9, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + 0.3);
    }
    function playShaker(t){
      const src = audio.createBufferSource();
      src.buffer = noiseBuf;
      const bp = audio.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 6200; bp.Q.value = 0.85;
      const g = audio.createGain();
      g.gain.setValueAtTime(0.28, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      src.connect(bp); bp.connect(g); g.connect(master);
      src.start(t); src.stop(t + 0.1);
    }
    function playPitched(t, freqs, kind){
      freqs.forEach((freq, i) => {
        const o1 = audio.createOscillator();
        const o2 = audio.createOscillator();
        const f = audio.createBiquadFilter();
        const g = audio.createGain();
        let dur = 0.6, peak = 0.22;
        if (kind === 'guitar'){
          o1.type = 'triangle'; o2.type = 'triangle';
          o1.frequency.value = freq; o2.frequency.value = freq * 1.004;
          f.type = 'lowpass';
          f.frequency.setValueAtTime(1900, t);
          f.frequency.exponentialRampToValueAtTime(520, t + 0.45);
          peak = 0.18; dur = 0.75;
        } else if (kind === 'piano'){
          o1.type = 'sine'; o2.type = 'sine';
          o1.frequency.value = freq; o2.frequency.value = freq * 2;
          f.type = 'lowpass'; f.frequency.value = 2400;
          peak = 0.24; dur = 1.05;
        } else if (kind === 'marimba'){
          o1.type = 'sine'; o2.type = 'sine';
          o1.frequency.value = freq; o2.frequency.value = freq * 3.05;
          f.type = 'lowpass'; f.frequency.value = 3200;
          peak = 0.26; dur = 0.55;
        } else if (kind === 'kalimba'){
          o1.type = 'sine'; o2.type = 'sine';
          o1.frequency.value = freq; o2.frequency.value = freq * 4.02;
          f.type = 'lowpass'; f.frequency.value = 4200;
          peak = 0.2; dur = 0.7;
        } else if (kind === 'bass'){
          o1.type = 'sine'; o2.type = 'triangle';
          o1.frequency.value = freq; o2.frequency.value = freq * 2;
          f.type = 'lowpass';
          f.frequency.setValueAtTime(520, t);
          f.frequency.exponentialRampToValueAtTime(180, t + 0.4);
          peak = 0.34; dur = 0.55;
        } else if (kind === 'steel'){
          o1.type = 'sine'; o2.type = 'sine';
          o1.frequency.value = freq; o2.frequency.value = freq * 2.99;
          f.type = 'lowpass'; f.frequency.value = 3800;
          peak = 0.22; dur = 0.68;
        } else if (kind === 'flute'){
          o1.type = 'sine'; o2.type = 'sine';
          o1.frequency.value = freq; o2.frequency.value = freq * 2;
          const lfo = audio.createOscillator();
          const lfoG = audio.createGain();
          lfo.frequency.value = 5;
          lfoG.gain.value = freq * 0.012;
          lfo.connect(lfoG); lfoG.connect(o1.frequency);
          lfo.start(t); lfo.stop(t + 1);
          f.type = 'lowpass'; f.frequency.value = 2200;
          peak = 0.16; dur = 0.9;
        } else {
          o1.type = 'sine'; o2.type = 'triangle';
          o1.frequency.value = freq; o2.frequency.value = freq * 2;
          f.type = 'highpass'; f.frequency.value = 400;
          peak = 0.14; dur = 0.9;
        }
        if (kind === 'flute'){
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(peak / (i + 1), t + 0.05);
          g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        } else {
          g.gain.setValueAtTime(peak / (i + 1), t);
          g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        }
        o1.connect(f); o2.connect(f); f.connect(g); g.connect(master);
        if (kind === 'sparkle' || kind === 'flute' || kind === 'kalimba') g.connect(delay);
        o1.start(t); o2.start(t); o1.stop(t + dur + 0.02); o2.stop(t + dur + 0.02);
      });
    }
    function voice(trackId, step, time){
      if (trackId === 'drums') playKick(time);
      else if (trackId === 'shaker') playShaker(time);
      else playPitched(time, freqsFor(trackId, step), trackId);
    }
    function scheduleStep(step, time){
      if (!song || !song.grid) return;
      TRACKS.forEach((tr, t) => {
        if (song.grid[t] && song.grid[t][step]) voice(tr.id, step, time);
      });
    }
    function scheduler(){
      if (!playing || !audio) return;
      const ahead = 0.12;
      while (nextNoteTime < audio.currentTime + ahead){
        scheduleStep(playhead, nextNoteTime);
        nextNoteTime += stepDuration(song && song.bpm);
        playhead = (playhead + 1) % STEPS;
      }
      timerID = setTimeout(scheduler, 25);
    }
    function load(next){ if (next) song = next; }
    function play(){
      if (!setupAudio() || !audio || !song) return false;
      if (playing) return true;
      playing = true;
      playhead = 0;
      nextNoteTime = audio.currentTime + 0.06;
      scheduler();
      return true;
    }
    function stop(){
      playing = false;
      if (timerID){ try { clearTimeout(timerID); } catch (e){} timerID = 0; }
      playhead = 0;
      return true;
    }
    function setVolume(v){ vol = clampVol(v); applyGain(); return vol; }
    function setMuted(on){ muted = !!on; applyGain(); return muted; }
    function status(){
      return {
        playing: !!playing,
        song: song ? song.id : null,
        name: song ? song.name : '',
        bpm: song ? song.bpm : DEFAULT_BPM,
        vol, muted,
        step: playhead
      };
    }
    return { load, play, stop, setVolume, setMuted, status, hitsAt: (step) => hitsAt(song, step) };
  }

  const player = createPlayer();
  let open = false;
  let bound = false;
  let liveStore = null;

  function isOpen(){ return !!open; }
  function currentPrefs(){
    const st = player.status();
    return { v: 1, song: st.song || 'preset:bossa-breeze', vol: st.vol, muted: st.muted };
  }
  function persist(store){
    savePrefs(currentPrefs(), store || liveStore || defaultStore());
  }
  function applySong(id, store, andPlay){
    store = store || liveStore || defaultStore();
    const song = findSong(id, store);
    if (!song) return null;
    player.load(song);
    const prefs = loadPrefs(store);
    prefs.song = song.id;
    savePrefs(prefs, store);
    if (andPlay) player.play();
    paint();
    return song;
  }
  function paint(){
    if (typeof document === 'undefined') return;
    const el = document.getElementById('dhJukePick');
    if (!el || !open) {
      const btn = document.getElementById('dhJukeBtn');
      const st = player.status();
      if (btn) btn.textContent = st.playing ? '🎵 Playing' : '🎵 Jukebox';
      return;
    }
    const store = liveStore || defaultStore();
    const songs = listSongs(store);
    const st = player.status();
    const prefs = loadPrefs(store);
    const cur = st.song || prefs.song;
    const list = songs.map(s => {
      const on = s.id === cur ? ' on' : '';
      const tag = s.kind === 'saved' ? 'Saved' : 'Preset';
      return '<button type="button" class="dhjukeSong' + on + '" data-dhjuke="' + s.id + '"><b>' + escapeHtml(s.name) + '</b><span>' + tag + ' · ' + s.bpm + ' BPM</span></button>';
    }).join('');
    el.innerHTML = '<div class="dhjukeCard" role="dialog" aria-label="Bossa Jukebox">'
      + '<div class="dhjukeH"><h2 id="dhJukeTitle">🎵 Bossa Jukebox</h2><button type="button" id="dhJukeX" aria-label="Close">✕</button></div>'
      + '<p class="dhjukeLead">Play a saved Bossa Beat Box loop while you hang out in your Dream House.</p>'
      + '<div class="dhjukeList" id="dhJukeList">' + (list || '<p>No songs yet.</p>') + '</div>'
      + '<div class="dhjukeCtrls">'
      + '<button type="button" id="dhJukePlay">' + (st.playing ? '⏹ Stop' : '▶ Play') + '</button>'
      + '<button type="button" id="dhJukeMute">' + (st.muted ? '🔇 Muted' : '🔊 Volume') + '</button>'
      + '<label class="dhjukeVol">Vol <input id="dhJukeVol" type="range" min="0" max="100" value="' + Math.round((st.muted ? 0 : st.vol) * 100) + '"></label>'
      + '</div>'
      + '<a class="dhjukeMake" id="dhJukeMake" href="bossa-beat-box/">🎹 Make a new beat in Bossa Beat Box</a>'
      + '</div>';
    const btn = document.getElementById('dhJukeBtn');
    if (btn) btn.textContent = st.playing ? '🎵 Playing' : '🎵 Jukebox';
  }
  function escapeHtml(s){
    return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function openPicker(store){
    if (typeof document === 'undefined') { open = true; return true; }
    const el = document.getElementById('dhJukePick');
    if (!el) return false;
    liveStore = store || defaultStore();
    const prefs = loadPrefs(liveStore);
    const song = findSong(prefs.song, liveStore);
    if (song) player.load(song);
    player.setVolume(prefs.vol);
    player.setMuted(prefs.muted);
    open = true;
    el.classList.add('show');
    el.style.display = '';
    el.removeAttribute('hidden');
    paint();
    const first = el.querySelector('.dhjukeSong.on, .dhjukeSong, #dhJukePlay');
    if (first && first.focus) try { first.focus({ preventScroll: true }); } catch (e){ try { first.focus(); } catch (e2){} }
    return true;
  }
  function closePicker(){
    open = false;
    if (typeof document === 'undefined') return;
    const el = document.getElementById('dhJukePick');
    if (el){
      el.classList.remove('show');
      el.style.display = 'none';
    }
    paint();
  }
  function togglePicker(force, store){
    if (force === false || (force == null && open)) { closePicker(); return false; }
    openPicker(store);
    return true;
  }
  function stopAll(){
    player.stop();
    closePicker();
    paint();
  }
  function onClick(ev){
    const t = ev.target && ev.target.closest && ev.target.closest('#dhJukeX, #dhJukePlay, #dhJukeMute, #dhJukeMake, [data-dhjuke], #dhJukeBtn');
    if (!t){
      const pick = document.getElementById('dhJukePick');
      if (open && pick && ev.target === pick) closePicker();
      return;
    }
    if (t.id === 'dhJukeBtn'){ ev.preventDefault(); togglePicker(); return; }
    if (t.id === 'dhJukeX'){ ev.preventDefault(); closePicker(); return; }
    if (t.id === 'dhJukePlay'){
      ev.preventDefault();
      if (player.status().playing) player.stop();
      else {
        const store = liveStore || defaultStore();
        const prefs = loadPrefs(store);
        applySong(prefs.song, store, true);
      }
      persist();
      paint();
      return;
    }
    if (t.id === 'dhJukeMute'){
      ev.preventDefault();
      player.setMuted(!player.status().muted);
      persist();
      paint();
      return;
    }
    if (t.id === 'dhJukeMake'){ player.stop(); return; }
    const id = t.getAttribute && t.getAttribute('data-dhjuke');
    if (id){
      ev.preventDefault();
      applySong(id, liveStore || defaultStore(), true);
      persist();
      paint();
    }
  }
  function onInput(ev){
    if (!ev.target || ev.target.id !== 'dhJukeVol') return;
    const v = clampVol((+ev.target.value || 0) / 100);
    player.setVolume(v);
    if (v > 0) player.setMuted(false);
    persist();
  }
  function onKey(ev){
    if (!open) return;
    const k = ev.code || ev.key;
    if (k === 'Escape' || k === 'Esc' || ev.key === 'Escape'){
      ev.preventDefault();
      ev.stopPropagation();
      closePicker();
    }
  }
  function bind(){
    if (bound || typeof document === 'undefined') return;
    bound = true;
    document.addEventListener('click', onClick);
    document.addEventListener('input', onInput);
    document.addEventListener('keydown', onKey, true);
    const btn = document.getElementById('dhJukeBtn');
    if (btn && !btn.__dhjuke){ btn.__dhjuke = true; btn.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); togglePicker(); }); }
  }
  function bootFromSave(store){
    liveStore = store || defaultStore();
    const prefs = loadPrefs(liveStore);
    const song = findSong(prefs.song, liveStore);
    if (song) player.load(song);
    player.setVolume(prefs.vol);
    player.setMuted(prefs.muted);
    player.stop();
    const btn = (typeof document !== 'undefined') ? document.getElementById('dhJukeBtn') : null;
    if (btn) btn.style.display = '';
    paint();
    bind();
  }

  const api = {
    KEY, BOSSA_KEY, AUTO_KEY, PRESET_IDS, PRESETS, TRACKS, STEPS,
    parseSave, normalizeGrid, listSongs, findSong, parsePrefs, loadPrefs, savePrefs,
    hitsAt, createPlayer, player,
    openPicker, closePicker, togglePicker, isOpen, stopAll, applySong, persist, paint, bind, bootFromSave,
    bossaHref: 'bossa-beat-box/'
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.DhJukebox = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
