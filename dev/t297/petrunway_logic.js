/* GB-26: 🐾 Pet Fashion Runway — style a pal, hit three pose spots, and
   collect scorecards from Judges Hazel, Otto, and Juniper.
   Coins pay once per walk, and only the first PRW_DAILY_PAID walks each day
   pay coins (all through setCoins). Save key: rubloxPetRunway (optional). */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.PetRunwayRules = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const PRW_KEY = 'rubloxPetRunway';
  const PRW_VER = 1;
  const PRW_DAILY_PAID = 3;
  const PRW_SPOTS = [
    {id:'sparkle', name:'Sparkle Pose', emoji:'✨'},
    {id:'twirl',   name:'Twirl Pose',   emoji:'💫'},
    {id:'finale',  name:'Finale Pose',  emoji:'🌟'}
  ];
  const PRW_ACCESSORIES = [
    {id:'crown',   name:'Star Crown',      emoji:'👑', likes:'hazel'},
    {id:'wings',   name:'Butterfly Wings', emoji:'🦋', likes:'juniper'},
    {id:'bowtie',  name:'Bow Tie',         emoji:'🎀', likes:'otto'},
    {id:'shades',  name:'Cool Shades',     emoji:'😎', likes:'otto'},
    {id:'garland', name:'Flower Garland',  emoji:'🌸', likes:'juniper'},
    {id:'cape',    name:'Sparkle Cape',    emoji:'✨', likes:'hazel'}
  ];
  const PRW_JUDGES = [
    {id:'hazel',   name:'Judge Hazel',    emoji:'🦉', likes:['crown', 'cape']},
    {id:'otto',    name:'Judge Otto',     emoji:'🐧', likes:['bowtie', 'shades']},
    {id:'juniper', name:'Judge Juniper',  emoji:'🦌', likes:['wings', 'garland']}
  ];
  const PRW_RIBBON = [
    {id:'part',   min:0,   name:'Participant Ribbon', emoji:'🎀'},
    {id:'bronze', min:6,   name:'Bronze Ribbon',      emoji:'🥉'},
    {id:'silver', min:7.5, name:'Silver Ribbon',      emoji:'🥈'},
    {id:'gold',   min:9,   name:'Gold Trophy',        emoji:'🥇'}
  ];
  const PRW_LINES = {
    hazel: {
      high: 'Hazel hoots, "That sparkle cape stopped the show!"',
      mid:  'Hazel smiles, "A lovely, twinkly walk."',
      low:  'Hazel nods kindly, "A little more sparkle next time!"'
    },
    otto: {
      high: 'Otto flaps, "Those cool shades are a knockout!"',
      mid:  'Otto claps, "Sharp and cheerful looks!"',
      low:  'Otto cheers, "Try a bow tie or shades for extra flair."'
    },
    juniper: {
      high: 'Juniper beams, "Wings and flowers — so graceful!"',
      mid:  'Juniper whispers, "A sweet and gentle stroll."',
      low:  'Juniper smiles, "A flower garland would bloom on you."'
    }
  };

  function prwFresh(){ return {ver: PRW_VER, shows: 0, earned: 0, best: 0, ribbons: {}, day: '', paidToday: 0}; }
  function prwLoad(raw){
    const s = prwFresh();
    const o = raw && typeof raw === 'object' ? raw : {};
    s.shows = Math.max(0, o.shows | 0);
    s.earned = Math.max(0, o.earned | 0);
    s.best = Math.max(0, Math.min(10, +o.best || 0));
    if (o.ribbons && typeof o.ribbons === 'object') PRW_RIBBON.forEach(r => { if ((o.ribbons[r.id] | 0) > 0) s.ribbons[r.id] = o.ribbons[r.id] | 0; });
    s.day = typeof o.day === 'string' ? o.day.slice(0, 10) : '';
    s.paidToday = Math.max(0, Math.min(PRW_DAILY_PAID, o.paidToday | 0));
    return s;
  }
  function prwDay(t){
    const d = new Date(+t || Date.now());
    const z = n => ('0' + n).slice(-2);
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
  }
  function prwAcc(id){ return PRW_ACCESSORIES.find(a => a.id === id) || null; }
  function prwSpot(id){ return PRW_SPOTS.find(s => s.id === id) || null; }
  function prwStarter(){ return {id:'stage-pal', n:'Stage Pal', name:'Stage Pal', k:'bunny', kind:'bunny', emoji:'🐰', pal:true}; }
  function prwPetId(pet){
    if (!pet || typeof pet !== 'object') return 'stage-pal';
    return String(pet.id || pet.key || pet.n || pet.name || 'stage-pal').slice(0, 40);
  }
  function prwPetName(pet){ return String((pet && (pet.n || pet.name)) || 'Stage Pal').slice(0, 24); }
  function prwPickPets(pets){
    const list = (Array.isArray(pets) ? pets : []).filter(p => p && typeof p === 'object').slice(0, 16);
    return list.length ? list : [prwStarter()];
  }
  function prwNewRun(){
    return {on:false, paid:false, done:false, phase:'pick', pet:null, petName:'', wear:{}, poses:[], poseT:0, poseId:'', flash:0};
  }
  function prwWearList(run){
    const wear = (run && run.wear) || {};
    return PRW_ACCESSORIES.filter(a => !!wear[a.id]).map(a => a.id);
  }
  function prwToggleWear(run, id){
    if (!run || run.done) return {ok:false, why:'run'};
    if (run.phase === 'walk' && run.on) return {ok:false, why:'walk'};
    if (!prwAcc(id)) return {ok:false, why:'acc'};
    run.wear = run.wear || {};
    run.wear[id] = !run.wear[id];
    if (run.phase === 'pick') run.phase = 'style';
    return {ok:true, on: !!run.wear[id], wear: prwWearList(run)};
  }
  function prwStart(run, pet){
    if (!run) return {ok:false, why:'run'};
    if (run.on && !run.done) return {ok:false, why:'show'};
    const pal = pet && typeof pet === 'object' ? pet : prwStarter();
    run.on = true; run.paid = false; run.done = false;
    run.phase = 'style';
    run.pet = prwPetId(pal); run.petName = prwPetName(pal);
    run.wear = run.wear || {};
    run.poses = []; run.poseT = 0; run.poseId = ''; run.flash = 0;
    return {ok:true, pet: pal, wear: prwWearList(run)};
  }
  function prwBeginWalk(run){
    if (!run || !run.on || run.done) return {ok:false, why:'run'};
    run.phase = 'walk';
    run.poses = [];
    return {ok:true, next: PRW_SPOTS[0]};
  }
  function prwNextSpot(run){
    if (!run || !run.on || run.done) return null;
    const done = run.poses || [];
    return PRW_SPOTS.find(s => done.indexOf(s.id) < 0) || null;
  }
  function prwPose(run, spotId){
    if (!run || !run.on || run.done) return {ok:false, why:'run'};
    if (run.phase !== 'walk') return {ok:false, why:'phase'};
    const spot = prwSpot(spotId) || prwNextSpot(run);
    if (!spot) return {ok:false, why:'spot'};
    if ((run.poses || []).indexOf(spot.id) >= 0) return {ok:false, why:'posed'};
    run.poses = (run.poses || []).concat([spot.id]);
    run.poseId = spot.id;
    run.poseT = 0;
    run.flash = 0.45;
    const next = prwNextSpot(run);
    const finished = !next;
    if (finished) run.phase = 'score';
    return {ok:true, spot, poses: run.poses.slice(), next, finished, flash:true};
  }
  function prwTick(run, dt){
    if (!run || !run.on) return run;
    run.poseT = (run.poseT || 0) + (dt || 0);
    if (run.flash > 0) run.flash = Math.max(0, run.flash - (dt || 0));
    return run;
  }
  function half(n){ return Math.round(Math.max(1, Math.min(10, n)) * 2) / 2; }
  function prwJudge(run){
    if (!run || !run.on) return {ok:false, why:'run'};
    const poses = run.poses || [];
    if (poses.length < PRW_SPOTS.length) return {ok:false, why:'poses'};
    const worn = prwWearList(run);
    const variety = worn.length;
    const poseBonus = poses.length >= 3 ? 1 : 0;
    const setBonus = variety >= 6 ? 0.8 : variety >= 4 ? 0.3 : 0;
    const judges = PRW_JUDGES.map(j => {
      const liked = worn.filter(id => j.likes.indexOf(id) >= 0).length;
      const score = half(3.2 + variety * 0.7 + liked * 1.2 + poseBonus + setBonus);
      const band = score >= 9 ? 'high' : score >= 7 ? 'mid' : 'low';
      return Object.assign({}, j, {score, line: PRW_LINES[j.id][band]});
    });
    const score = Math.round(judges.reduce((a, j) => a + j.score, 0) / judges.length * 10) / 10;
    let ribbon = PRW_RIBBON[0];
    PRW_RIBBON.forEach(r => { if (score >= r.min) ribbon = r; });
    return {ok:true, score, judges, ribbon, wear: worn, poses: poses.slice()};
  }
  function prwRecord(state, run, judged, now){
    state = prwLoad(state);
    if (!run || run.paid) return {ok:false, why:'paid', state, coins:0};
    if (!judged || !judged.ok) return {ok:false, why:'score', state, coins:0};
    run.paid = true; run.on = false; run.done = true; run.phase = 'done';
    const day = prwDay(now);
    if (state.day !== day){ state.day = day; state.paidToday = 0; }
    const coins = state.paidToday < PRW_DAILY_PAID ? 4 + Math.round(judged.score) : 0;
    if (coins) state.paidToday += 1;
    state.shows += 1; state.earned += coins;
    state.best = Math.max(state.best, judged.score);
    state.ribbons[judged.ribbon.id] = (state.ribbons[judged.ribbon.id] | 0) + 1;
    return {ok:true, state, coins, capped: !coins, ribbon: judged.ribbon, score: judged.score, left: PRW_DAILY_PAID - state.paidToday};
  }
  function prwPoseAnim(id, t, dur){
    const d = dur > 0 ? dur : 1.05;
    const u = Math.max(0, Math.min(1, (+t || 0) / d));
    if (id === 'sparkle') return {act:5, yaw: Math.sin(u * Math.PI * 4) * 0.25, hop: Math.sin(u * Math.PI) * 0.28, flash: u < 0.4};
    if (id === 'twirl')   return {act:4, yaw: u * Math.PI * 2, hop: Math.abs(Math.sin(u * Math.PI * 2)) * 0.2, flash:false};
    if (id === 'finale')  return {act:5, yaw: Math.sin(u * Math.PI) * 0.4, hop: Math.sin(u * Math.PI) * 0.7, flash:true};
    return {act:4, yaw:0, hop:0, flash:false};
  }

  return {
    PRW_KEY, PRW_VER, PRW_DAILY_PAID, PRW_SPOTS, PRW_ACCESSORIES, PRW_JUDGES, PRW_RIBBON,
    prwFresh, prwLoad, prwDay, prwAcc, prwSpot, prwStarter, prwPetId, prwPetName, prwPickPets,
    prwNewRun, prwWearList, prwToggleWear, prwStart, prwBeginWalk, prwNextSpot, prwPose,
    prwTick, prwJudge, prwRecord, prwPoseAnim
  };
});
