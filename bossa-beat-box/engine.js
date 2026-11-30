/* Bossa Beat Box — original sequencer logic (also inlined in index.html). */
(function (root) {
  const STEPS = 8;
  const TEMPO_MIN = 60;
  const TEMPO_MAX = 160;
  const DEFAULT_BPM = 108;
  const STORAGE_KEY = 'bossaBeatBoxV1';
  const AUTO_KEY = 'bossaBeatBoxAuto';

  const TRACKS = [
    { id: 'drums',   name: 'Soft Drums',          short: 'Drums',   color: '#ff6b6b', emoji: '🥁', critter: 'pip' },
    { id: 'shaker',  name: 'Shaker',              short: 'Shaker',  color: '#ffd93d', emoji: '✨', critter: 'nib' },
    { id: 'guitar',  name: 'Chill Bossa Guitar',  short: 'Guitar',  color: '#6bcb77', emoji: '🎸', critter: 'luma' },
    { id: 'piano',   name: 'Cozy Piano',          short: 'Piano',   color: '#4d96ff', emoji: '🎹', critter: 'coco' },
    { id: 'marimba', name: 'Marimba',             short: 'Marimba', color: '#ff9f1c', emoji: '🎵', critter: 'dot' },
    { id: 'sparkle', name: 'Sparkle Synth',       short: 'Sparkle', color: '#c77dff', emoji: '💫', critter: 'glow' },
    { id: 'kalimba', name: 'Kalimba',             short: 'Kalimba', color: '#ff86c8', emoji: '🌟', critter: 'mochi' },
    { id: 'bass',    name: 'Warm Bass',           short: 'Bass',    color: '#c0894f', emoji: '🌰', critter: 'boba' },
    { id: 'steel',   name: 'Steel Drum',          short: 'Steel',   color: '#ffbe0b', emoji: '☀️', critter: 'sunny' },
    { id: 'flute',   name: 'Bell Flute',          short: 'Flute',   color: '#7bdff2', emoji: '🎐', critter: 'zuzu' }
  ];

  const CRITTERS = [
    { id: 'pip',  name: 'Pip',  kind: 'chick',  color: '#ffd93d', track: 'drums' },
    { id: 'nib',  name: 'Nib',  kind: 'bunny',  color: '#ffc2d1', track: 'shaker' },
    { id: 'luma', name: 'Luma', kind: 'bird',   color: '#2ec4b6', track: 'guitar' },
    { id: 'coco', name: 'Coco', kind: 'kitty',  color: '#ff8fab', track: 'piano' },
    { id: 'dot',  name: 'Dot',  kind: 'frog',   color: '#8ac926', track: 'marimba' },
    { id: 'glow',  name: 'Glow',  kind: 'owl',     color: '#c77dff', track: 'sparkle' },
    { id: 'mochi', name: 'Mochi', kind: 'hamster', color: '#ffb3c6', track: 'kalimba' },
    { id: 'boba',  name: 'Boba',  kind: 'bear',    color: '#d4a373', track: 'bass' },
    { id: 'sunny', name: 'Sunny', kind: 'fox',     color: '#ffb703', track: 'steel' },
    { id: 'zuzu',  name: 'Zuzu',  kind: 'otter',   color: '#4cc9f0', track: 'flute' }
  ];

  // MIDI notes for each melodic step (C-major / cozy bossa voicings).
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
      name: 'Bossa Breeze',
      bpm: 108,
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
    'starry-lullaby': {
      name: 'Starry Lullaby',
      bpm: 76,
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
    },
    'arcade-hop': {
      name: 'Arcade Hop',
      bpm: 128,
      grid: [
        [1, 0, 1, 0, 1, 0, 1, 0],
        [0, 1, 0, 1, 0, 1, 0, 1],
        [1, 0, 0, 1, 1, 0, 0, 1],
        [0, 0, 1, 0, 0, 0, 1, 0],
        [0, 1, 0, 0, 0, 1, 0, 0],
        [0, 0, 0, 1, 0, 0, 0, 1],
        [0, 0, 1, 0, 0, 0, 1, 0],
        [1, 0, 0, 1, 1, 0, 0, 1],
        [0, 1, 0, 0, 0, 1, 0, 0],
        [0, 0, 0, 1, 0, 0, 0, 0]
      ]
    },
    'tropical-sunset': {
      name: 'Tropical Sunset',
      bpm: 100,
      grid: [
        [1, 0, 0, 1, 1, 0, 0, 0],
        [1, 0, 1, 0, 1, 0, 1, 1],
        [1, 0, 0, 0, 1, 0, 0, 0],
        [0, 0, 0, 1, 0, 0, 1, 0],
        [0, 1, 0, 0, 0, 0, 0, 1],
        [0, 0, 0, 0, 0, 1, 0, 0],
        [0, 0, 1, 0, 0, 0, 1, 0],
        [1, 0, 0, 0, 1, 0, 0, 1],
        [1, 0, 1, 0, 1, 0, 0, 1],
        [0, 0, 0, 1, 0, 0, 1, 0]
      ]
    },
    'cozy-cafe': {
      name: 'Cozy Cafe',
      bpm: 92,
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
    'critter-party': {
      name: 'Critter Party',
      bpm: 120,
      grid: [
        [1, 0, 1, 0, 1, 0, 1, 0],
        [0, 1, 0, 1, 0, 1, 0, 1],
        [1, 0, 0, 1, 0, 0, 1, 0],
        [0, 0, 1, 0, 0, 1, 0, 0],
        [0, 1, 0, 0, 1, 0, 0, 1],
        [1, 0, 0, 1, 0, 0, 1, 0],
        [0, 0, 1, 0, 0, 1, 0, 0],
        [1, 0, 0, 0, 1, 0, 0, 1],
        [0, 1, 0, 1, 0, 0, 0, 1],
        [0, 0, 0, 0, 1, 0, 1, 0]
      ]
    }
  };

  function emptyGrid() {
    return TRACKS.map(() => Array(STEPS).fill(0));
  }

  function cloneGrid(grid) {
    return normalizeGrid(grid);
  }

  // Pad a short (legacy 6-row) grid with empty new-instrument rows, and trim extras.
  function normalizeGrid(grid) {
    const next = emptyGrid();
    if (!Array.isArray(grid)) return next;
    const n = Math.min(grid.length, TRACKS.length);
    for (let t = 0; t < n; t++) {
      const row = grid[t];
      if (!Array.isArray(row)) continue;
      for (let s = 0; s < STEPS; s++) next[t][s] = row[s] ? 1 : 0;
    }
    return next;
  }

  function inBounds(track, step) {
    return track >= 0 && track < TRACKS.length && step >= 0 && step < STEPS;
  }

  function isOn(grid, track, step) {
    if (!inBounds(track, step) || !grid || !grid[track]) return false;
    return !!grid[track][step];
  }

  function toggleCell(grid, track, step) {
    const next = cloneGrid(grid);
    if (!inBounds(track, step)) return next;
    next[track][step] = next[track][step] ? 0 : 1;
    return next;
  }

  function clearGrid() {
    return emptyGrid();
  }

  function clampTempo(bpm) {
    const n = Number(bpm);
    if (!Number.isFinite(n)) return DEFAULT_BPM;
    return Math.max(TEMPO_MIN, Math.min(TEMPO_MAX, Math.round(n)));
  }

  function stepDuration(bpm) {
    // 8 steps as eighth notes: one loop is a bar of 4/4.
    return 60 / clampTempo(bpm) / 2;
  }

  function nextStep(step) {
    const s = ((Number(step) || 0) % STEPS + STEPS) % STEPS;
    return (s + 1) % STEPS;
  }

  function moveCursor(track, step, dTrack, dStep) {
    const t = ((Number(track) || 0) + (Number(dTrack) || 0)) % TRACKS.length;
    const s = ((Number(step) || 0) + (Number(dStep) || 0)) % STEPS;
    return {
      track: (t + TRACKS.length) % TRACKS.length,
      step: (s + STEPS) % STEPS
    };
  }

  function listPresetNames() {
    return Object.keys(PRESETS).map(id => ({ id, name: PRESETS[id].name, bpm: PRESETS[id].bpm }));
  }

  function applyPreset(id) {
    const p = PRESETS[id];
    if (!p) return null;
    return { id, name: p.name, bpm: p.bpm, grid: normalizeGrid(p.grid) };
  }

  function randomize(grid, rng) {
    const rand = typeof rng === 'function' ? rng : Math.random;
    const next = emptyGrid();
    for (let t = 0; t < TRACKS.length; t++) {
      const chance = t < 2 ? 0.45 : 0.32;
      for (let s = 0; s < STEPS; s++) next[t][s] = rand() < chance ? 1 : 0;
    }
    // Guarantee a little pulse so a random beat is never silent.
    if (!next[0].some(Boolean)) next[0][0] = 1;
    return next;
  }

  function noteFreq(midi) {
    return 440 * Math.pow(2, (Number(midi) - 69) / 12);
  }

  function pitchesFor(trackId, step) {
    const row = PITCHES[trackId];
    if (!row) return [];
    const s = ((Number(step) || 0) % STEPS + STEPS) % STEPS;
    return (row[s] || []).slice();
  }

  function freqsFor(trackId, step) {
    return pitchesFor(trackId, step).map(noteFreq);
  }

  function serialize(state) {
    const grid = cloneGrid(state && state.grid);
    return JSON.stringify({
      v: 1,
      name: String((state && state.name) || 'My Beat').slice(0, 40),
      bpm: clampTempo(state && state.bpm),
      grid
    });
  }

  function parseSave(raw) {
    if (raw == null || raw === '') return null;
    let data = raw;
    if (typeof raw === 'string') {
      try { data = JSON.parse(raw); } catch (e) { return null; }
    }
    if (!data || data.v !== 1 || !Array.isArray(data.grid) || data.grid.length < 1) return null;
    const limit = Math.min(data.grid.length, TRACKS.length);
    for (let t = 0; t < limit; t++) {
      const row = data.grid[t];
      if (!Array.isArray(row) || row.length !== STEPS) return null;
    }
    return { v: 1, name: String(data.name || 'My Beat').slice(0, 40), bpm: clampTempo(data.bpm), grid: normalizeGrid(data.grid) };
  }

  const BBB = {
    STEPS, TEMPO_MIN, TEMPO_MAX, DEFAULT_BPM, STORAGE_KEY, AUTO_KEY,
    TRACKS, CRITTERS, PRESETS, PITCHES,
    emptyGrid, cloneGrid, normalizeGrid, isOn, toggleCell, clearGrid,
    clampTempo, stepDuration, nextStep, moveCursor,
    listPresetNames, applyPreset, randomize,
    noteFreq, pitchesFor, freqsFor, serialize, parseSave
  };

  if (typeof module === 'object' && module.exports) module.exports = BBB;
  root.BBB = BBB;
})(typeof globalThis !== 'undefined' ? globalThis : this);
