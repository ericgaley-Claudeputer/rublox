/* GB-22: 🌟 Pet Trick Contest — a rhythm/combo spotlight show for Hazel, Otto and Juniper.
   Pick a pal (or cute Stage Pal), hit the prompted tricks in time, and collect a ribbon.
   Coins pay once per contest, and only the first PTC_DAILY_PAID contests each day pay coins.
   Save key: rubloxPetTrick (optional; existing Pet Talent Show saves are left alone). */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.TrickContestRules = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const PTC_KEY = 'rubloxPetTrick';
  const PTC_VER = 1;
  const PTC_DAILY_PAID = 3;
  const PTC_BEAT = 1.2;
  const PTC_STEPS = 5;
  const PTC_TRICKS = [
    {id:'spin',     name:'Spin',         emoji:'💫', key:'Digit1', likes:'hazel'},
    {id:'backflip', name:'Backflip',     emoji:'🔄', key:'Digit2', likes:'juniper'},
    {id:'highjump', name:'High Jump',    emoji:'⬆️', key:'Digit3', likes:'otto'},
    {id:'bow',      name:'Bow',          emoji:'🙇', key:'Digit4', likes:'juniper'},
    {id:'sparkle',  name:'Sparkle Pose', emoji:'✨', key:'Digit5', likes:'hazel'},
    {id:'zoomies',  name:'Zoomies',      emoji:'💨', key:'Digit6', likes:'otto'}
  ];
  const PTC_JUDGES = [
    {id:'hazel',    name:'Judge Hazel',    emoji:'🦉', likes:['spin', 'sparkle'],   style:'sparkle'},
    {id:'otto',     name:'Judge Otto',     emoji:'🐧', likes:['highjump', 'zoomies'], style:'zoom'},
    {id:'juniper',  name:'Judge Juniper',  emoji:'🦌', likes:['bow', 'backflip'],  style:'grace'}
  ];
  const PTC_RIBBON = [
    {id:'part',   min:0,   name:'Participant Ribbon', emoji:'🎀'},
    {id:'bronze', min:6,   name:'Bronze Ribbon',      emoji:'🥉'},
    {id:'silver', min:7.5, name:'Silver Ribbon',      emoji:'🥈'},
    {id:'gold',   min:9,   name:'Gold Trophy',        emoji:'🥇'}
  ];
  const PTC_LINES = {
    hazel: {
      high: 'Hazel hoots, "What a sparkly show!"',
      mid:  'Hazel smiles, "Lovely timing, little pal."',
      low:  'Hazel nods kindly, "Keep practicing those sparkles!"'
    },
    otto: {
      high: 'Otto flaps, "Those zoomies made me giggle!"',
      mid:  'Otto claps, "Bouncy and brave!"',
      low:  'Otto cheers, "Almost! I believe in your next try."'
    },
    juniper: {
      high: 'Juniper beams, "Such graceful tricks!"',
      mid:  'Juniper whispers, "A sweet and careful routine."',
      low:  'Juniper smiles, "Take a bow and try again soon."'
    }
  };

  function ptcFresh(){ return {ver: PTC_VER, shows: 0, earned: 0, best: 0, ribbons: {}, day: '', paidToday: 0}; }
  function ptcLoad(raw){
    const s = ptcFresh();
    const o = raw && typeof raw === 'object' ? raw : {};
    s.shows = Math.max(0, o.shows | 0);
    s.earned = Math.max(0, o.earned | 0);
    s.best = Math.max(0, Math.min(10, +o.best || 0));
    if (o.ribbons && typeof o.ribbons === 'object') PTC_RIBBON.forEach(r => { if ((o.ribbons[r.id] | 0) > 0) s.ribbons[r.id] = o.ribbons[r.id] | 0; });
    s.day = typeof o.day === 'string' ? o.day.slice(0, 10) : '';
    s.paidToday = Math.max(0, Math.min(PTC_DAILY_PAID, o.paidToday | 0));
    return s;
  }
  function ptcDay(t){
    const d = new Date(+t || Date.now());
    const z = n => ('0' + n).slice(-2);
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
  }
  function ptcTrick(id){ return PTC_TRICKS.find(t => t.id === id) || null; }
  function ptcStarter(){ return {id:'stage-pal', n:'Stage Pal', name:'Stage Pal', k:'bunny', kind:'bunny', emoji:'🐰', pal:true}; }
  function ptcPetId(pet){
    if (!pet || typeof pet !== 'object') return 'stage-pal';
    return String(pet.id || pet.key || pet.n || pet.name || 'stage-pal').slice(0, 40);
  }
  function ptcPetName(pet){ return String((pet && (pet.n || pet.name)) || 'Stage Pal').slice(0, 24); }
  function ptcPickPets(pets){
    const list = (Array.isArray(pets) ? pets : []).filter(p => p && typeof p === 'object').slice(0, 16);
    return list.length ? list : [ptcStarter()];
  }
  function ptcNewRun(){ return {on:false, paid:false, pet:null, seq:[], step:0, beat:0, hits:[], combo:0, bestCombo:0, done:false}; }
  function ptcSeq(seed){
    const ids = PTC_TRICKS.map(t => t.id);
    const out = [];
    let n = (seed == null ? (Date.now() % 997) : (seed | 0)) >>> 0;
    const rand = () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
    // Always open with Spin so the first prompt is easy to read, then a mix of the rest.
    out.push('spin');
    const rest = ids.filter(id => id !== 'spin');
    while (out.length < PTC_STEPS && rest.length){
      const i = Math.floor(rand() * rest.length);
      out.push(rest.splice(i, 1)[0]);
    }
    return out.slice(0, PTC_STEPS);
  }
  function ptcStart(run, pet, seed){
    if (!run) return {ok:false, why:'run'};
    if (run.on && !run.done) return {ok:false, why:'show'};
    const pal = pet && typeof pet === 'object' ? pet : ptcStarter();
    run.on = true; run.paid = false; run.done = false;
    run.pet = ptcPetId(pal); run.petName = ptcPetName(pal);
    run.seq = ptcSeq(seed); run.step = 0; run.beat = 0;
    run.hits = []; run.combo = 0; run.bestCombo = 0;
    return {ok:true, seq: run.seq.slice(), pet: pal, trick: ptcTrick(run.seq[0])};
  }
  function ptcPrompt(run){
    if (!run || !run.on || run.done) return null;
    const id = run.seq[run.step];
    const trick = ptcTrick(id);
    if (!trick) return null;
    const u = Math.max(0, Math.min(1, (run.beat || 0) / PTC_BEAT));
    return {trick, step: run.step, total: run.seq.length, u, combo: run.combo | 0};
  }
  function ptcGrade(u){
    const err = Math.abs((+u || 0) - 0.5);
    if (err <= 0.08) return {tag:'perfect', quality:1,   pts:3};
    if (err <= 0.18) return {tag:'great',    quality:0.85, pts:2};
    if (err <= 0.35) return {tag:'good',     quality:0.6,  pts:1};
    return {tag:'early', quality:0.3, pts:0};
  }
  function ptcAdvance(run, hit){
    run.hits = (run.hits || []).concat([hit]);
    run.step = (run.step | 0) + 1;
    run.beat = 0;
    if (run.step >= (run.seq || []).length){
      run.done = true;
      run.on = false;
    }
    return hit;
  }
  function ptcHit(run, trickId){
    if (!run || !run.on || run.done) return {ok:false, why:'show'};
    const expect = run.seq[run.step];
    if (!expect) return {ok:false, why:'done'};
    const trick = ptcTrick(expect);
    const g = ptcGrade((run.beat || 0) / PTC_BEAT);
    const match = !trickId || trickId === expect;
    const quality = match ? g.quality : Math.min(0.3, g.quality * 0.4);
    const tag = match ? g.tag : 'oops';
    if (tag === 'perfect' || tag === 'great') run.combo = (run.combo | 0) + 1;
    else run.combo = 0;
    run.bestCombo = Math.max(run.bestCombo | 0, run.combo | 0);
    const hit = {id: expect, tried: trickId || expect, quality, tag, match: !!match, combo: run.combo | 0};
    ptcAdvance(run, hit);
    return {ok:true, why:'ok', hit, trick, next: run.done ? null : ptcTrick(run.seq[run.step]), done: !!run.done, combo: run.combo | 0};
  }
  function ptcTick(run, dt){
    if (!run || !run.on || run.done) return run;
    dt = Math.max(0, Math.min(0.12, +dt || 0));
    run.beat = (run.beat || 0) + dt;
    if (run.beat >= PTC_BEAT){
      run.combo = 0;
      ptcAdvance(run, {id: run.seq[run.step], tried: null, quality:0, tag:'miss', match:false, combo:0});
    }
    return run;
  }
  const half = v => Math.round(Math.max(1, Math.min(10, v)) * 2) / 2;
  function ptcJudge(run){
    const hits = (run && run.hits) || [];
    if (!hits.length) return {ok:false, why:'empty', score:0, judges:[], ribbon: PTC_RIBBON[0]};
    const avg = hits.reduce((a, h) => a + (+h.quality || 0), 0) / hits.length;
    const combo = Math.min(5, run.bestCombo | 0);
    const variety = new Set(hits.map(h => h.id)).size;
    const judges = PTC_JUDGES.map(j => {
      const liked = hits.filter(h => j.likes.indexOf(h.id) >= 0);
      const likeQ = liked.length ? liked.reduce((a, h) => a + h.quality, 0) / liked.length : avg;
      const score = half(3.6 + avg * 4.2 + likeQ * 1.1 + combo * 0.25 + (variety >= 4 ? 0.4 : 0));
      const band = score >= 9 ? 'high' : score >= 7 ? 'mid' : 'low';
      return Object.assign({}, j, {score, line: PTC_LINES[j.id][band]});
    });
    const score = Math.round(judges.reduce((a, j) => a + j.score, 0) / judges.length * 10) / 10;
    let ribbon = PTC_RIBBON[0];
    PTC_RIBBON.forEach(r => { if (score >= r.min) ribbon = r; });
    return {ok:true, score, judges, ribbon, combo: run.bestCombo | 0, hits: hits.length};
  }
  function ptcRecord(state, run, judged, now){
    state = ptcLoad(state);
    if (!run || run.paid) return {ok:false, why:'paid', state, coins:0};
    if (!run.done && !(run.hits && run.hits.length >= PTC_STEPS)) return {ok:false, why:'show', state, coins:0};
    if (!judged || !judged.ok) return {ok:false, why:'score', state, coins:0};
    run.paid = true; run.on = false; run.done = true;
    const day = ptcDay(now);
    if (state.day !== day){ state.day = day; state.paidToday = 0; }
    const coins = state.paidToday < PTC_DAILY_PAID ? 5 + Math.round(judged.score) : 0;
    if (coins) state.paidToday += 1;
    state.shows += 1; state.earned += coins;
    state.best = Math.max(state.best, judged.score);
    state.ribbons[judged.ribbon.id] = (state.ribbons[judged.ribbon.id] | 0) + 1;
    return {ok:true, state, coins, capped: !coins, ribbon: judged.ribbon, score: judged.score, left: PTC_DAILY_PAID - state.paidToday};
  }
  function ptcPose(id, t, dur){
    const d = dur > 0 ? dur : 1.1;
    const u = Math.max(0, Math.min(1, (+t || 0) / d));
    if (id === 'spin')     return {act:4, yaw: u * Math.PI * 2, roll:0, pitch:0, hop:0};
    if (id === 'backflip') return {act:4, yaw:0, roll:0, pitch: u * Math.PI * 2, hop: Math.sin(u * Math.PI) * 0.85};
    if (id === 'highjump') return {act:4, yaw:0, roll:0, pitch:0, hop: Math.sin(u * Math.PI) * 1.15};
    if (id === 'bow')      return {act:3, yaw:0, roll:0, pitch: Math.sin(u * Math.PI) * 0.7, hop:0};
    if (id === 'sparkle')  return {act:5, yaw: Math.sin(u * Math.PI * 4) * 0.2, roll:0, pitch:0, hop: Math.sin(u * Math.PI) * 0.25};
    if (id === 'zoomies')  return {act:4, yaw: u * Math.PI * 4, roll: Math.sin(u * Math.PI * 6) * 0.15, pitch:0, hop: Math.abs(Math.sin(u * Math.PI * 4)) * 0.35};
    return {act:4, yaw:0, roll:0, pitch:0, hop:0};
  }

  return {
    PTC_KEY, PTC_VER, PTC_DAILY_PAID, PTC_BEAT, PTC_STEPS, PTC_TRICKS, PTC_JUDGES, PTC_RIBBON,
    ptcFresh, ptcLoad, ptcDay, ptcTrick, ptcStarter, ptcPetId, ptcPetName, ptcPickPets,
    ptcNewRun, ptcSeq, ptcStart, ptcPrompt, ptcGrade, ptcHit, ptcTick, ptcJudge, ptcRecord, ptcPose
  };
});
