/* Rublox Advent Calendar — 25 doors, Dec 1-25 only, then it removes itself (rewards stay forever).
   Pure rules: dates, doors, claiming. The UI and the save wiring live in dev/advent/runtime.js.
   Everything here (names, art ideas, rewards) is original to Rublox.
   Save key: rubloxAdventV1 = {v:1, opened:{"2026":[1,2,...]}, coins:{"2026":N}, closet:[ids], furn:[ids]}
   - opened: which doors were opened, per year (a door pays once per year, never twice)
   - coins:  coins paid out per year (hard cap COIN_CAP a year)
   - closet / furn: every reward ever unlocked. These are never removed, even after Dec 25. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AdventRules = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const KEY = 'rubloxAdventV1';
  const FIRST_DAY = 1, LAST_DAY = 25, MONTH = 11;      // December (JS months are 0-based)
  const COIN_CAP = 300;                                // most coins the calendar can ever pay in one year
  const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // kind: closet (a Closet item, id = closet item id) | furn (Dream House furniture id) | coins | finale (everything at once)
  const DOORS = [
    {day: 1,  kind: 'closet', id: 'advbeanie',   emoji: '❄️', name: 'Snowflake Pom Beanie'},
    {day: 2,  kind: 'furn',   id: 'advtree',     emoji: '🎄', name: 'Twinkle Tree'},
    {day: 3,  kind: 'coins',  coins: 25,          emoji: '🪙', name: 'Little Bag of Coins'},
    {day: 4,  kind: 'closet', id: 'advsweater',  emoji: '🎿', name: 'Snowflake Sweater'},
    {day: 5,  kind: 'furn',   id: 'advwreath',   emoji: '💚', name: 'Cozy Wreath'},
    {day: 6,  kind: 'coins',  coins: 30,          emoji: '🪙', name: 'Jingle Jar of Coins'},
    {day: 7,  kind: 'closet', id: 'advboots',    emoji: '🥾', name: 'Fluffy Snow Boots'},
    {day: 8,  kind: 'furn',   id: 'advcocoa',    emoji: '☕', name: 'Hot Cocoa Mug'},
    {day: 9,  kind: 'closet', id: 'advhair',     emoji: '🧊', name: 'Frosty Side Pony'},
    {day: 10, kind: 'coins',  coins: 40,          emoji: '🪙', name: 'Shiny Coin Stocking'},
    {day: 11, kind: 'furn',   id: 'advginger',   emoji: '🍪', name: 'Gingerbread House'},
    {day: 12, kind: 'closet', id: 'advscarf',    emoji: '🧣', name: 'Candy Stripe Scarf'},
    {day: 13, kind: 'furn',   id: 'advstocking', emoji: '🧦', name: 'Stocking Hanger'},
    {day: 14, kind: 'coins',  coins: 35,          emoji: '🪙', name: 'Pocketful of Coins'},
    {day: 15, kind: 'closet', id: 'advleggings', emoji: '🍬', name: 'Peppermint Leggings'},
    {day: 16, kind: 'furn',   id: 'advpresents', emoji: '🎁', name: 'Present Stack'},
    {day: 17, kind: 'closet', id: 'advjester',   emoji: '🔔', name: 'Jingle Jester Hat'},
    {day: 18, kind: 'coins',  coins: 40,          emoji: '🪙', name: 'Golden Bell Coins'},
    {day: 19, kind: 'furn',   id: 'advnutcracker', emoji: '💂', name: 'Nutty Nutcracker Pal'},
    {day: 20, kind: 'closet', id: 'advcape',     emoji: '🌌', name: 'Aurora Cape'},
    {day: 21, kind: 'furn',   id: 'advsnowman',  emoji: '⛄', name: 'Snow Pal'},
    {day: 22, kind: 'coins',  coins: 50,          emoji: '🪙', name: 'Sleigh Bag of Coins'},
    {day: 23, kind: 'furn',   id: 'advlanterns', emoji: '🏮', name: 'Starlight Lantern Trio'},
    {day: 24, kind: 'furn',   id: 'advfireplace',emoji: '🔥', name: 'Crackly Fireplace'},
    {day: 25, kind: 'finale', id: 'advcrown', furn: 'advstar', coins: 75, emoji: '🌟', name: 'Christmas Finale: Wishing Star'}
  ];
  const WHERE = {
    closet: 'Open 👗 Closet on the home screen to wear it.',
    furn: 'Open 🏠 Dream House Builders, then the 🛋️ Furniture Store: it is free there. Place it in your house!',
    coins: 'It was added to your 🪙 coins.',
    finale: 'Wear the 🌟 crown in 👗 Closet, and place the Wishing Star from the 🛋️ Furniture Store in your Dream House.'
  };

  const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const int = (n, d) => { n = Number(n); return Number.isFinite(n) ? Math.floor(n) : d; };

  /* ----- dates ----- */
  // parse 'YYYY-MM-DD' (a test/preview override); anything else = null
  function parseISO(str){
    if (str instanceof Date && !isNaN(str)) return {y: str.getFullYear(), m: str.getMonth(), d: str.getDate()};
    if (typeof str !== 'string') return null;
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(str.trim());
    if (!m) return null;
    const y = +m[1], mo = +m[2] - 1, d = +m[3];
    const t = new Date(y, mo, d);
    if (t.getFullYear() !== y || t.getMonth() !== mo || t.getDate() !== d) return null;
    return {y, m: mo, d};
  }
  function fromDate(dt){ return parseISO(dt instanceof Date ? dt : new Date()); }
  // the date the calendar uses: override (string/Date) when given and valid, else the real local date
  function today(override, now){ return parseISO(override) || fromDate(now instanceof Date ? now : new Date()); }
  function isActive(dt){ return !!dt && dt.m === MONTH && dt.d >= FIRST_DAY && dt.d <= LAST_DAY; }   // month === 11 && 1 <= day <= 25
  function dateLabel(day){ return MONTH_NAMES[MONTH] + ' ' + day; }

  /* ----- save ----- */
  function fresh(){ return {v: 1, opened: {}, coins: {}, closet: [], furn: []}; }
  function doorOf(day){ return DOORS.find(d => d.day === day) || null; }
  const CLOSET_IDS = DOORS.filter(d => d.kind === 'closet' || d.kind === 'finale').map(d => d.id);
  const FURN_IDS = DOORS.filter(d => d.kind === 'furn').map(d => d.id).concat(DOORS.filter(d => d.kind === 'finale').map(d => d.furn));
  function clean(raw){
    const st = fresh();
    if (!isObj(raw)) return st;
    if (isObj(raw.opened)) Object.keys(raw.opened).forEach(y => {
      if (!/^\d{4}$/.test(y) || !Array.isArray(raw.opened[y])) return;
      const days = [...new Set(raw.opened[y].map(n => int(n, 0)).filter(n => n >= FIRST_DAY && n <= LAST_DAY))].sort((a, b) => a - b);
      if (days.length) st.opened[y] = days;
    });
    if (isObj(raw.coins)) Object.keys(raw.coins).forEach(y => { if (/^\d{4}$/.test(y)) st.coins[y] = Math.max(0, Math.min(COIN_CAP, int(raw.coins[y], 0))); });
    if (Array.isArray(raw.closet)) st.closet = [...new Set(raw.closet.filter(id => CLOSET_IDS.includes(id)))];
    if (Array.isArray(raw.furn)) st.furn = [...new Set(raw.furn.filter(id => FURN_IDS.includes(id)))];
    return st;
  }
  function openedIn(st, y){ const S = clean(st); return S.opened[String(y)] || []; }
  function isOpened(st, y, day){ return openedIn(st, y).includes(day); }
  function hasClosetItem(st, id){ return clean(st).closet.includes(id); }
  function hasFurn(st, id){ return clean(st).furn.includes(id); }
  function coinsPaid(st, y){ return clean(st).coins[String(y)] || 0; }

  /* ----- doors ----- */
  // 'opened' | 'ready' | 'locked' | 'gone' (the whole calendar is gone outside Dec 1-25)
  function doorState(st, dt, day){
    if (!isActive(dt) || !doorOf(day)) return 'gone';
    if (isOpened(st, dt.y, day)) return 'opened';
    return day <= dt.d ? 'ready' : 'locked';
  }
  function readyCount(st, dt){ if (!isActive(dt)) return 0; let n = 0; for (let d = FIRST_DAY; d <= LAST_DAY; d++) if (doorState(st, dt, d) === 'ready') n++; return n; }
  function nextReady(st, dt){ if (!isActive(dt)) return 0; for (let d = FIRST_DAY; d <= LAST_DAY; d++) if (doorState(st, dt, d) === 'ready') return d; return 0; }
  function summary(st, dt){
    const o = {opened: 0, ready: 0, locked: 0};
    if (!isActive(dt)) return o;
    for (let d = FIRST_DAY; d <= LAST_DAY; d++){ const s = doorState(st, dt, d); o[s] = (o[s] || 0) + 1; }
    return o;
  }

  // Open a door. Marks it opened in the returned state FIRST, so a crash can never pay twice.
  // result.pay = coins the caller must add (through setCoins); closet/furn lists what was unlocked.
  function open(st, dt, day){
    const S = clean(st);
    day = int(day, 0);
    const door = doorOf(day);
    if (!isActive(dt)) return {ok: false, reason: 'gone', state: S};
    if (!door) return {ok: false, reason: 'nodoor', state: S};
    if (day > dt.d) return {ok: false, reason: 'locked', state: S};
    const y = String(dt.y);
    if ((S.opened[y] || []).includes(day)) return {ok: false, reason: 'opened', state: S};
    S.opened[y] = (S.opened[y] || []).concat(day).sort((a, b) => a - b);
    const out = {ok: true, door, day, pay: 0, closet: [], furn: [], state: S};
    const give = door.kind === 'closet' || door.kind === 'finale' ? door.id : null;
    if (give){ if (!S.closet.includes(give)) S.closet.push(give); out.closet.push(give); }
    const fu = door.kind === 'furn' ? door.id : door.kind === 'finale' ? door.furn : null;
    if (fu){ if (!S.furn.includes(fu)) S.furn.push(fu); out.furn.push(fu); }
    if (door.kind === 'coins' || door.kind === 'finale'){
      const have = S.coins[y] || 0;
      const pay = Math.max(0, Math.min(int(door.coins, 0), COIN_CAP - have));
      S.coins[y] = have + pay; out.pay = pay;
    }
    return out;
  }
  function describe(door){
    if (!door) return '';
    if (door.kind === 'coins') return '+' + door.coins + ' 🪙 coins';
    if (door.kind === 'finale') return door.name + ' + 👑 crown + ' + door.coins + ' 🪙';
    return door.name;
  }

  return {KEY, FIRST_DAY, LAST_DAY, MONTH, COIN_CAP, DOORS, WHERE, CLOSET_IDS, FURN_IDS,
    parseISO, fromDate, today, isActive, dateLabel, fresh, clean, doorOf, openedIn, isOpened, hasClosetItem, hasFurn, coinsPaid,
    doorState, readyCount, nextReady, summary, open, describe};
});
