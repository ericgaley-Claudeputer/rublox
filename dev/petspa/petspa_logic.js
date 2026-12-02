/* GB-30: Pippa's Pet Spa & Grooming Salon — four cozy stations, a sparkle
   aura at the end, and a capped coin tip through setCoins. Optional save
   key: rubloxPetSpa. 10 coins per full session, max 3 paid sessions per day;
   unlimited free pampering after that. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.PetSpaRules = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const SPA_KEY = 'rubloxPetSpa';
  const SPA_VER = 1;
  const SPA_PAY = 10;
  const SPA_DAILY_PAID = 3;
  const SPA_STATIONS = [
    {id:'bath',   name:'Bubble Bath',            emoji:'🛁'},
    {id:'dry',    name:'Warm Blow-Dry & Fluff',  emoji:'💨'},
    {id:'brush',  name:'Brush & Shine',          emoji:'✨'},
    {id:'spritz', name:'Bow & Scent Spritz',     emoji:'🌸'}
  ];
  const SPA_BOWS = [
    {id:'bow',     name:'Satin Bow',      emoji:'🎀'},
    {id:'bandana', name:'Sunny Bandana',  emoji:'☀️'},
    {id:'flower',  name:'Blossom Clip',   emoji:'🌸'}
  ];

  function spaDay(now){
    const d = now ? new Date(now) : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }
  function spaFresh(now){
    return {ver: SPA_VER, day: spaDay(now), paidToday: 0, sessions: 0, earned: 0, lastPet: '', lastBow: ''};
  }
  function spaLoad(raw, now){
    const fresh = spaFresh(now);
    if (!raw || typeof raw !== 'object' || raw.ver !== SPA_VER) return fresh;
    const s = fresh;
    s.sessions = Math.max(0, raw.sessions | 0);
    s.earned = Math.max(0, raw.earned | 0);
    s.lastPet = String(raw.lastPet || '').slice(0, 40);
    s.lastBow = String(raw.lastBow || '').slice(0, 40);
    const day = spaDay(now);
    if (String(raw.day) === day){
      s.day = day;
      s.paidToday = Math.max(0, Math.min(SPA_DAILY_PAID, raw.paidToday | 0));
    }
    return s;
  }
  function spaStarter(){
    return {id:'salon-pal', n:'Salon Pal', name:'Salon Pal', k:'bunny', kind:'bunny', emoji:'🐰', pal:true};
  }
  function spaPetId(pet){
    if (!pet || typeof pet !== 'object') return 'salon-pal';
    return String(pet.id || pet.key || pet.n || pet.name || 'salon-pal').slice(0, 40);
  }
  function spaPetName(pet){
    return String((pet && (pet.n || pet.name)) || 'Salon Pal').slice(0, 40);
  }
  function spaPickPets(pets){
    const list = (Array.isArray(pets) ? pets : []).filter(p => p && typeof p === 'object').slice(0, 16);
    return list.length ? list : [spaStarter()];
  }
  function spaStation(id){ return SPA_STATIONS.find(s => s.id === id) || null; }
  function spaBow(id){ return SPA_BOWS.find(b => b.id === id) || null; }
  function spaNewRun(){
    return {on:false, done:false, paid:false, recorded:false, recordResult:null, phase:'pick', pet:null, petName:'', doneAt:{}, bow:'', aura:false};
  }
  function spaStart(run, pet){
    const r = run || spaNewRun();
    if (!pet) return {ok:false, why:'pet', run:r};
    r.on = true;
    r.done = false;
    r.paid = false;
    r.recorded = false;
    r.recordResult = null;
    r.phase = 'spa';
    r.pet = pet;
    r.petName = spaPetName(pet);
    r.doneAt = {};
    r.bow = '';
    r.aura = false;
    return {ok:true, run:r, pet};
  }
  function spaDo(run, stationId){
    if (!run || !run.on || run.done) return {ok:false, why:'run'};
    const st = spaStation(stationId);
    if (!st) return {ok:false, why:'station'};
    run.doneAt = run.doneAt || {};
    const first = !run.doneAt[st.id];
    run.doneAt[st.id] = true;
    if (st.id === 'spritz' && !run.bow) run.bow = 'bow';
    return {ok:true, station: st, first, all: spaAllDone(run), run};
  }
  function spaPickBow(run, id){
    if (!run || !run.on || run.done) return {ok:false, why:'run'};
    const b = spaBow(id);
    if (!b) return {ok:false, why:'bow'};
    run.bow = b.id;
    return {ok:true, bow:b, run};
  }
  function spaAllDone(run){
    if (!run || !run.on) return false;
    const done = run.doneAt || {};
    return SPA_STATIONS.every(s => !!done[s.id]);
  }
  function spaFinish(run){
    if (!run || !run.on) return {ok:false, why:'run'};
    if (!spaAllDone(run)) return {ok:false, why:'stations', run};
    if (!run.bow) run.bow = 'bow';
    if (run.done) return {ok:true, run, bow: spaBow(run.bow), already:true};
    run.done = true;
    run.aura = true;
    run.phase = 'done';
    return {ok:true, run, bow: spaBow(run.bow)};
  }
  function spaRecord(state, run, now){
    const s = spaLoad(state, now);
    if (!run || !run.done || !spaAllDone(run)) return {ok:false, why:'session', state:s, coins:0};
    if (run.recorded) return {ok:true, why:'recorded', state:s, coins:0, capped: s.paidToday >= SPA_DAILY_PAID, left: Math.max(0, SPA_DAILY_PAID - s.paidToday), already:true};
    s.sessions += 1;
    s.lastPet = spaPetId(run.pet) || run.petName || '';
    s.lastBow = run.bow || '';
    let coins = 0;
    if (s.paidToday < SPA_DAILY_PAID){
      coins = SPA_PAY;
      s.paidToday += 1;
      s.earned += coins;
      run.paid = true;
    } else {
      run.paid = false;
    }
    run.recorded = true;
    return {ok:true, state:s, coins, capped: !coins, left: Math.max(0, SPA_DAILY_PAID - s.paidToday)};
  }

  return {
    SPA_KEY, SPA_VER, SPA_PAY, SPA_DAILY_PAID, SPA_STATIONS, SPA_BOWS,
    spaDay, spaFresh, spaLoad, spaStarter, spaPetId, spaPetName, spaPickPets,
    spaStation, spaBow, spaNewRun, spaStart, spaDo, spaPickBow, spaAllDone,
    spaFinish, spaRecord
  };
});
