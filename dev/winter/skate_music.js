/* GB-26: original Web Audio ice-rink music for Frostlane Free Skate.
   Tracks: Winter Waltz, Starlight Glider, Cozy Bossa Snow, plus Off/Mute.
   Never awards coins. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.SkateMusic = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  const TRACKS = [
    {id:'waltz',    name:'Winter Waltz',       emoji:'🎼', bpm:84,  feel:'waltz'},
    {id:'glider',   name:'Starlight Glider',   emoji:'✨', bpm:110, feel:'glide'},
    {id:'bossa',    name:'Cozy Bossa Snow',    emoji:'☕', bpm:96,  feel:'bossa'},
    {id:'off',      name:'Off / Mute',         emoji:'🔇', bpm:0,   feel:'off'}
  ];
  let ctx = null, master = null, timer = 0, playing = '', step = 0, started = 0;

  function trackOf(id){ return TRACKS.find(t => t.id === id) || TRACKS[TRACKS.length - 1]; }
  function audio(){
    if (ctx) return ctx;
    const AC = (root && (root.AudioContext || root.webkitAudioContext)) || (typeof AudioContext !== 'undefined' ? AudioContext : null);
    if (!AC) return null;
    try { ctx = new AC(); } catch (e){ ctx = null; }
    if (ctx){
      master = ctx.createGain();
      master.gain.value = 0.09;
      master.connect(ctx.destination);
    }
    return ctx;
  }
  function tone(at, freq, dur, type, gain){
    if (!ctx || !master || !freq) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, at);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(gain || 0.16, at + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g); g.connect(master);
    o.start(at); o.stop(at + dur + 0.02);
  }
  function chord(at, freqs, dur, type, gain){
    freqs.forEach((f, i) => tone(at, f, dur, type, (gain || 0.1) * (i ? 0.7 : 1)));
  }
  function schedule(id, from){
    const t = trackOf(id);
    if (!ctx || t.feel === 'off' || !t.bpm) return 0;
    const beat = 60 / t.bpm;
    const t0 = from || ctx.currentTime + 0.04;
    const bars = 4;
    for (let bar = 0; bar < bars; bar++){
      const b0 = t0 + bar * beat * (t.feel === 'waltz' ? 3 : 4);
      if (t.feel === 'waltz'){
        const roots = [392, 329.63, 349.23, 293.66];
        const r = roots[bar % roots.length];
        chord(b0, [r, r * 5/4, r * 3/2], beat * 2.7, 'triangle', 0.11);
        tone(b0, r * 2, beat * 0.7, 'sine', 0.08);
        tone(b0 + beat, r * 5/2, beat * 0.55, 'sine', 0.07);
        tone(b0 + beat * 2, r * 3, beat * 0.5, 'sine', 0.06);
      } else if (t.feel === 'glide'){
        const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 698.46, 659.25];
        for (let i = 0; i < 4; i++){
          const n = melody[(bar * 2 + (i % 2) + i) % melody.length];
          tone(b0 + i * beat, n, beat * 0.85, i % 2 ? 'sine' : 'triangle', 0.1);
        }
        chord(b0, [261.63, 329.63, 392], beat * 3.6, 'sine', 0.06);
      } else if (t.feel === 'bossa'){
        const bass = [196, 246.94, 220, 174.61][bar % 4];
        tone(b0, bass, beat * 0.9, 'triangle', 0.12);
        tone(b0 + beat * 1.5, bass * 1.5, beat * 0.5, 'triangle', 0.07);
        tone(b0 + beat * 3, bass * 2, beat * 0.4, 'sine', 0.06);
        const m = [493.88, 587.33, 659.25, 587.33][bar % 4];
        tone(b0 + beat * 0.75, m, beat * 0.55, 'sine', 0.08);
        tone(b0 + beat * 2.25, m * 5/4, beat * 0.5, 'sine', 0.07);
      }
    }
    return (t.feel === 'waltz' ? 3 : 4) * beat * bars;
  }
  function stop(){
    playing = '';
    if (timer){ try { clearTimeout(timer); } catch (e){} timer = 0; }
    if (master && ctx){
      try {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setTargetAtTime(0.0001, now, 0.04);
      } catch (e){}
    }
  }
  function loop(id){
    if (playing !== id) return;
    const a = audio();
    if (!a) return;
    if (a.state === 'suspended'){ try { a.resume(); } catch (e){} }
    if (master){ try { master.gain.setTargetAtTime(0.09, a.currentTime, 0.05); } catch (e){} }
    const dur = schedule(id, a.currentTime + 0.03);
    if (dur > 0) timer = setTimeout(() => loop(id), Math.max(200, dur * 1000 - 40));
  }
  function playTune(id){
    const t = trackOf(id || 'off');
    if (t.feel === 'off'){ stop(); playing = 'off'; return 'off'; }
    if (playing === t.id) return t.id;
    stop();
    playing = t.id;
    audio();
    loop(t.id);
    return t.id;
  }
  function current(){ return playing || 'off'; }
  function nextId(id){
    const i = Math.max(0, TRACKS.findIndex(t => t.id === (id || playing)));
    return TRACKS[(i + 1) % TRACKS.length].id;
  }

  return {TRACKS, trackOf, playTune, play: playTune, stop, current, nextId, audio};
});
