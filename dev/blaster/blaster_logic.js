/* Blockshot Arena — original kid-friendly first-person blocky-gun arena (rules, saves, unlocks). No blood: a tag is a poof. */
(function (root) {
  const BL_KEY = 'rubloxBlasterV1';
  const BL_VER = 1;
  const BL_MAX_LEVEL = 20;
  const BL_TARGET = 15;          // first to 15 tags wins
  const BL_TIME = 180;           // or the most tags after 3 minutes
  const BL_HP = 100;
  const BL_RESPAWN = 2.4;        // seconds poofed out
  const BL_SHIELD = 1.6;         // bubble shield after you pop back in
  const BL_REGEN_WAIT = 4, BL_REGEN = 25;
  const BL_COIN_MATCH_CAP = 25;  // coins one match can pay
  const BL_COIN_DAY_CAP = 120;   // coins all matches can pay in one day
  const BL_XP = {tag: 15, finish: 20, top3: 30, win: 60};

  // Arenas are 60 x 60 (half size S). Cover = [x, z, w, d, h, colorIndex]. Spawns sit at the edges, away from cover.
  const BL_MAPS = [
    {id:'toybox', name:'Toybox Town', emoji:'🧸', blurb:'Giant alphabet blocks, a toy train and two ramps.',
      sky:'#9fdcff', fog:'#cdeeff', floor:'#ffe9a8', floor2:'#ffd77a', wall:'#ff7aa8', cols:['#ff595e','#ffca3a','#8ac926','#1982c4','#6a4c93','#ff924c'], S:30,
      cover:[[0,0,6,6,3,3],[-12,-10,4,4,4,0],[12,10,4,4,4,1],[-12,12,8,2,2.4,2],[12,-12,8,2,2.4,4],[-22,0,2,8,3,5],[22,0,2,8,3,5],[0,-20,10,2,2.2,1],[0,20,10,2,2.2,0],[-6,8,2,2,5,4],[6,-8,2,2,5,2],[-20,-20,4,4,2,3],[20,20,4,4,2,3]],
      ramps:[[0,3,3,'z',6,'#ffca3a'],[0,-3,3,'-z',6,'#ffca3a']], hill:[-8,0]},
    {id:'gumdrop', name:'Gumdrop Factory', emoji:'🍬', blurb:'Candy machines, conveyor crates and gumdrop towers.',
      sky:'#ffd1f0', fog:'#ffe6f6', floor:'#fff0f7', floor2:'#ffd6ea', wall:'#c77dff', cols:['#ff70a6','#ff9770','#ffd670','#70d6ff','#e9ff70','#b8f2e6'], S:30,
      cover:[[-8,0,4,14,3,0],[8,0,4,14,3,3],[0,-14,12,3,2.4,1],[0,14,12,3,2.4,2],[-20,-14,5,5,5,4],[20,14,5,5,5,4],[-20,14,3,3,3,5],[20,-14,3,3,3,5],[0,0,3,3,6,1],[-14,-24,6,2,2,3],[14,24,6,2,2,0]],
      ramps:[], hill:[0,8]},
    {id:'frosty', name:'Frostbite Fort Yard', emoji:'❄️', blurb:'Snow fort walls, igloos and a frozen pond.',
      sky:'#d8f1ff', fog:'#eef9ff', floor:'#f7fbff', floor2:'#e4f3ff', wall:'#9ed8ff', cols:['#ffffff','#cfe9ff','#a7d8ff','#e8f6ff','#bde0fe','#ffffff'], S:30,
      cover:[[-14,-14,10,1.6,1.8,0],[14,14,10,1.6,1.8,0],[-14,14,1.6,10,1.8,1],[14,-14,1.6,10,1.8,1],[0,0,5,5,2.6,2],[-22,0,4,4,3,3],[22,0,4,4,3,3],[0,-22,4,4,3,4],[0,22,4,4,3,4],[-6,-6,2,2,1.4,5],[6,6,2,2,1.4,5],[6,-6,2,2,1.4,5],[-6,6,2,2,1.4,5]],
      ramps:[], hill:[-7,0]},
    {id:'starhop', name:'Starhop Station', emoji:'🚀', blurb:'A space station with glowing crates and a sky deck.',
      sky:'#2b2f72', fog:'#3a3f8f', floor:'#c9d3ff', floor2:'#aab8ff', wall:'#7b61ff', cols:['#7ae7ff','#ff6bd6','#ffe66d','#9bff8a','#b388ff','#ff9e5e'], S:30,
      cover:[[0,0,10,10,4,4],[-16,-16,4,8,3,0],[16,16,4,8,3,1],[-16,16,8,4,3,2],[16,-16,8,4,3,3],[-24,-6,2,6,4,5],[24,6,2,6,4,5],[-6,-24,6,2,2,0],[6,24,6,2,2,1]],
      ramps:[[0,5,4,'z',8,'#7ae7ff'],[0,-5,4,'-z',8,'#7ae7ff']], hill:[-9,0]},
    {id:'jungle', name:'Jungle Jumble Temple', emoji:'🌴', blurb:'Mossy temple steps, stone blocks and leafy hideouts.',
      sky:'#bff3d0', fog:'#dcf9e6', floor:'#8fd18a', floor2:'#7bc275', wall:'#5e8c4a', cols:['#b5a27a','#9c8a62','#6cbf5b','#d9c89b','#4fa34a','#c2b07f'], S:30,
      cover:[[0,0,12,12,1.5,0],[0,0,8,8,3,3],[0,0,4,4,4.5,0],[-18,-8,4,4,3,1],[18,8,4,4,3,1],[-10,18,6,3,2.2,2],[10,-18,6,3,2.2,2],[-22,20,3,3,4,4],[22,-20,3,3,4,4],[-20,-22,5,2,2,5],[20,22,5,2,2,5]],
      ramps:[], hill:[-8,0]},
    {id:'bubble', name:'Bubblebath Bay', emoji:'🛁', blurb:'Giant soap bars, rubber-duck rocks and a bath-tub wall.',
      sky:'#c6f2ff', fog:'#e3faff', floor:'#e8fbff', floor2:'#cdf3ff', wall:'#ffd166', cols:['#ffd166','#ff8fab','#90e0ef','#caffbf','#ffc6ff','#fdffb6'], S:30,
      cover:[[-10,-6,7,3,2,1],[10,6,7,3,2,1],[0,-16,3,7,2.6,2],[0,16,3,7,2.6,2],[-20,10,4,4,3.5,0],[20,-10,4,4,3.5,0],[-18,-20,6,2,2,3],[18,20,6,2,2,3],[0,0,4,4,1.2,4],[-24,-4,2,6,3,5],[24,4,2,6,3,5]],
      ramps:[], hill:[0,0]},
    {id:'pizza', name:'Pepperoni Plaza', emoji:'🍕', blurb:'Stacks of pizza boxes, a big oven and a cheesy fountain.',
      sky:'#ffe3b3', fog:'#fff1d9', floor:'#f6d7a7', floor2:'#eec48a', wall:'#d62828', cols:['#d62828','#f6bd60','#ffffff','#84a59d','#f28482','#9c6644'], S:30,
      cover:[[0,0,6,6,1.6,1],[-12,-12,6,4,3,0],[12,12,6,4,3,0],[-12,12,3,6,2.4,2],[12,-12,3,6,2.4,2],[-22,-2,4,10,3.4,5],[22,2,4,10,3.4,5],[0,-21,8,3,2.2,3],[0,21,8,3,2.2,3],[-6,14,2,2,4,4],[6,-14,2,2,4,4],[-20,22,4,3,2,1],[20,-22,4,3,2,1]],
      ramps:[], hill:[0,0]},
    {id:'dino', name:'Dino Dig Site', emoji:'🦕', blurb:'Giant fossil bones, dusty rocks and a dig pit lookout.',
      sky:'#ffd8a8', fog:'#ffe8cc', floor:'#e9c46a', floor2:'#dfb456', wall:'#a0522d', cols:['#f4f1de','#8d6e63','#e07a5f','#81b29a','#b08968','#ddb892'], S:30,
      cover:[[0,0,8,2,2.6,0],[0,6,2,6,2.2,0],[0,-6,2,6,2.2,0],[-14,-10,6,6,3.4,1],[14,10,6,6,3.4,1],[-16,14,2,10,2,4],[16,-14,2,10,2,4],[-24,-16,4,4,4.5,5],[24,16,4,4,4.5,5],[8,18,5,3,2.4,2],[-8,-18,5,3,2.4,2],[22,-4,3,3,1.6,3],[-22,4,3,3,1.6,3]],
      ramps:[], hill:[0,-14]},
    {id:'castle', name:'Cloudtop Castle', emoji:'☁️', blurb:'Castle walls on the clouds with towers in every corner.',
      sky:'#cfe8ff', fog:'#e8f3ff', floor:'#f4f7ff', floor2:'#e3ebff', wall:'#9aa5c4', cols:['#c9d1e8','#8e9ac0','#ffd6e0','#ffe9a8','#b8e0d2','#f6f6f6'], S:30,
      cover:[[-20,-20,6,6,6,1],[20,20,6,6,6,1],[-20,20,6,6,6,1],[20,-20,6,6,6,1],[0,-12,14,2,2.6,0],[0,12,14,2,2.6,0],[-12,0,2,10,2.6,0],[12,0,2,10,2.6,0],[0,0,4,4,1.4,2],[-6,-22,3,3,2.2,3],[6,22,3,3,2.2,3],[22,0,3,4,2,4],[-22,0,3,4,2,4]],
      ramps:[], hill:[0,0]},
    {id:'arcade', name:'Neon Arcade', emoji:'🕹️', blurb:'Glowing game cabinets, prize counters and a bumper-car pit.',
      sky:'#2a1b4f', fog:'#3b2a6b', floor:'#3d2e70', floor2:'#2f2360', wall:'#ff4fd8', cols:['#ff4fd8','#3df5ff','#fff04d','#7cff6b','#ff8a3d','#b18cff'], S:30,
      cover:[[-10,-16,2,6,3.6,0],[-6,-16,2,6,3.6,1],[6,16,2,6,3.6,2],[10,16,2,6,3.6,3],[-18,6,8,3,2.2,4],[18,-6,8,3,2.2,4],[0,0,10,1.4,1.4,5],[-22,-22,5,5,2.8,1],[22,22,5,5,2.8,0],[16,12,3,3,4,2],[-16,-12,3,3,4,3],[0,-24,6,2,2,5],[0,24,6,2,2,5]],
      ramps:[], hill:[0,0]},
    // GB-40: three new maps. Same 60 x 60 arena and the shared edge spawns; each has its own layout, cover and theme.
    {id:'snowglow', name:'Snowglow Village', emoji:'🎄', blurb:'A cozy holiday village: gingerbread cottages, a twinkle tree, wrapped presents and snow walls.',
      sky:'#1f2a5a', fog:'#3a4678', floor:'#eef5ff', floor2:'#dbe8fb', wall:'#b5484f', cols:['#b5764a','#2f8f4e','#d6404e','#3f7fd6','#f2c14e','#ffffff'], S:30,
      cover:[[0,0,5,5,2.4,1],[0,0,3.4,3.4,4.2,1],[0,0,1.8,1.8,6,4],[-16,-14,7,5,3.6,0],[16,14,7,5,3.6,0],[-16,14,5,7,3.2,0],[16,-14,5,7,3.2,0],[-8,-6,2.4,2.4,1.8,2],[8,6,2.4,2.4,1.8,3],[8,-6,2.4,2.4,1.8,4],[-8,6,2.4,2.4,1.8,2],[-24,0,2,6,1.6,5],[24,0,2,6,1.6,5],[0,-24,6,2,1.6,5],[0,24,6,2,1.6,5],[-22,22,3,3,2.2,3],[22,-22,3,3,2.2,4]],
      ramps:[], hill:[-12,0],
      deco:[['snowman',-22,0,5],['snowman',22,0,5],['lamp',-11,11,'#ffe08a'],['lamp',11,-11,'#ffe08a'],['lamp',11,11,'#ffe08a'],['lamp',-11,-11,'#ffe08a'],['gift',-6,-5,2],['gift',6,5,3],['gift',7,-5,4],['stars',0,0,4]]},
    {id:'toyland', name:'Toyland Bedroom', emoji:'🪀', blurb:'A giant kid\'s bedroom: a toy-block bed, a toy chest, book stacks and building-block towers.',
      sky:'#ffd9ec', fog:'#ffe9f4', floor:'#d9a066', floor2:'#cf9458', wall:'#8fd3ff', cols:['#ff6b6b','#4dabf7','#ffd43b','#69db7c','#b197fc','#ffa94d'], S:30,
      cover:[[-6,20,18,8,2.2,3],[-13,20,5,7,1.2,5],[8,-18,8,6,3.2,0],[-20,-4,3,12,4.5,2],[20,4,3,12,4.5,1],[0,-2,6,4,2.6,4],[-10,6,3,3,3.4,0],[10,-4,3,3,3.4,3],[-18,-20,4,4,2,1],[18,20,4,4,2,2],[2,12,5,3,1.8,5],[-2,-12,5,3,1.8,2],[22,-20,3,3,3.8,4],[-22,12,3,3,3.8,0]],
      ramps:[], hill:[12,12],
      deco:[['ball',-4,-20,0],['ball',16,-8,2],['ball',-14,-12,3],['rug',2,-8,5],['rug',-8,-2,4]]},
    {id:'starfloat', name:'Starfloat Isles', emoji:'🌟', blurb:'Floating sky islands above the sunset clouds, with a star temple you can climb and cloud puff hideouts.',
      sky:'#ffb98a', fog:'#ffd2b0', floor:'#a7e08a', floor2:'#98d47c', wall:'#f7fbff', cols:['#f4f7ff','#ffffff','#ffd166','#b8c6ff','#e0c3fc','#cdeac0'], S:30,
      cover:[[0,0,10,10,1.5,0],[0,0,6,6,3,3],[-14,-14,5,5,2.4,1],[14,14,5,5,2.4,1],[-14,14,6,2.4,2.2,5],[14,-14,6,2.4,2.2,5],[-22,0,2.4,7,3.4,4],[22,0,2.4,7,3.4,4],[0,-22,7,2.4,2,1],[0,22,7,2.4,2,1],[-7,-7,2.4,2.4,1.6,2],[7,7,2.4,2.4,1.6,2],[20,20,3,3,4,3],[-20,-20,3,3,4,3]],
      ramps:[[0,5,3,'z',3,'#ffd166'],[0,-5,3,'-z',3,'#ffd166'],[5,0,3,'x',3,'#ffd166'],[-5,0,3,'-x',3,'#ffd166']], hill:[0,14],
      deco:[['star',0,0,3],['cloud',-28.4,-13,1],['cloud',28.4,13,1],['cloud',13,-28.4,1],['cloud',-13,28.4,1],['cloud',-28.4,13,1],['cloud',28.4,-13,1]]},
    // GB-41: three more maps (coral reef, desert ruins, moonlit mushroom grove), same shared edge spawns.
    {id:'coralcove', name:'Coral Cove', emoji:'🐠', blurb:'An underwater cove with a giant clam, coral walls, treasure chests and a sunken shipwreck.',
      sky:'#1f8fc4', fog:'#3aa6d0', floor:'#f3e3b0', floor2:'#ecd79c', wall:'#2a6f97', cols:['#ff7f6e','#ff9fbe','#9b6bd6','#f6c453','#7a4b2a','#e8dcc0'], S:30,
      cover:[[0,0,5,5,2,5],[0,0,3.6,2.6,1.1,4],[-15,-9,2,12,3,0],[15,9,2,12,3,1],[9,-15,12,2,3,2],[-9,15,12,2,3,3],[-20,8,5,5,3.6,4],[20,-8,5,5,3.6,4],[-8,-20,4,3,2.2,5],[8,20,4,3,2.2,5],[20,20,3,3,2.6,0],[-20,-20,3,3,2.6,1],[6,6,2.4,2.4,1.8,3],[-6,-6,2.4,2.4,1.8,2],[22,2,2,4,2,1],[-22,-2,2,4,2,0]],
      ramps:[], hill:[0,11],
      deco:[['pearl',0,0,5],['seaweed',-25,12,1],['seaweed',25,-12,1],['seaweed',12,25,1],['seaweed',-12,-25,1],['bubcol',-27,-14,1],['bubcol',27,14,1],['bubcol',14,-27,1],['bubcol',-14,27,1],['starfish',-3,4,0],['starfish',4,-3,2]]},
    {id:'sunstone', name:'Sunstone Ruins', emoji:'🏜️', blurb:'Sunny desert ruins with a stepped pyramid you can climb, broken columns, sandstone walls and friendly cacti.',
      sky:'#8fd0f2', fog:'#f6dfb0', floor:'#eecb86', floor2:'#e3bd74', wall:'#c98b4a', cols:['#d9a45b','#c68a45','#e8c27a','#b5763a','#f0d9a0','#a8643a'], S:30,
      cover:[[0,0,12,12,1.2,0],[0,0,8,8,2.4,2],[0,0,4,4,3.6,0],[-16,-16,2.6,2.6,5,1],[16,16,2.6,2.6,5,1],[-16,16,2.6,2.6,3.4,3],[16,-16,2.6,2.6,3.4,3],[-10,8,2,8,2.8,4],[10,-8,2,8,2.8,4],[8,12,8,2,2.8,4],[-8,-12,8,2,2.8,4],[-23,4,3,3,2,5],[23,-4,3,3,2,5],[4,23,3,3,2,5],[-4,-23,3,3,2,5]],
      ramps:[[0,6,3,'z',2,'#e8c27a'],[0,-6,3,'-z',2,'#e8c27a'],[6,0,3,'x',2,'#e8c27a'],[-6,0,3,'-x',2,'#e8c27a'],[0,4,2.4,'z',2,'#f0d9a0'],[0,-4,2.4,'-z',2,'#f0d9a0']], hill:[0,16],
      deco:[['cactus',-24,-8,1],['cactus',24,8,1],['cactus',8,24,1],['cactus',-8,-24,1],['sun',0,0,2],['pot',-21,21,5],['pot',21,-21,5]]},
    {id:'moongrove', name:'Moonlight Mushroom Grove', emoji:'🍄', blurb:'A moonlit forest grove with giant glowing mushrooms, mossy logs, fairy rings and twinkly fireflies.',
      sky:'#1b2450', fog:'#2c3768', floor:'#4f7d4a', floor2:'#477343', wall:'#3b2f5e', cols:['#e0506a','#f3e6c8','#7b5a3a','#8f6bd6','#5fae6a','#ffd166'], S:30,
      cover:[[-9,-9,4,4,2.2,0],[9,9,4,4,2.2,3],[-9,9,4,4,2.2,3],[9,-9,4,4,2.2,0],[0,-18,10,2.4,2,2],[0,18,10,2.4,2,2],[-18,0,2.4,10,2,2],[18,0,2.4,10,2,2],[0,0,4,4,3.2,1],[-22,-14,3,3,1.6,4],[22,14,3,3,1.6,4],[-14,22,3,3,1.6,4],[14,-22,3,3,1.6,4],[22,-22,4,4,3,3],[-22,22,4,4,3,0]],
      ramps:[], hill:[0,10],
      deco:[['shroom',-9,-9,0],['shroom',9,9,3],['shroom',-9,9,3],['shroom',9,-9,0],['firefly',-4,4,1],['firefly',4,-4,1],['firefly',-14,-2,1],['firefly',14,2,1],['moon',0,-29.2,1]]}
  ];
  const BL_SPAWNS = [[-26,-26],[26,26],[-26,26],[26,-26],[0,-27],[0,27],[-27,0],[27,0]];

  // Blocky, cartoon versions of real gun TYPES (generic names only, no brands or models).
  // kinds: semi, auto, burst, spread, lob, sniper, spin (wind-up), pierce. look = which blocky model to build.
  const BL_BLASTERS = [
    {id:'handgun', name:'Handgun', emoji:'🔫', unlock:1, kind:'semi', look:'pistol', dmg:24, rate:0.22, mag:12, reload:1.1, speed:160, spread:0.012, kick:0.025, color:'#4a4f5c', blurb:'Quick and steady. Tap, tap, tap!'},
    {id:'shotgun', name:'Shotgun', emoji:'💥', unlock:2, kind:'spread', look:'shotgun', dmg:12, pellets:8, rate:0.85, mag:6, reload:1.8, speed:120, spread:0.085, life:0.32, kick:0.09, color:'#6b4a2f', blurb:'Huge power up close. Pump and blast!'},
    {id:'smg', name:'SMG', emoji:'⚡', unlock:3, kind:'auto', look:'smg', dmg:10, rate:0.075, mag:30, reload:1.5, speed:150, spread:0.035, kick:0.012, color:'#3b3f4a', blurb:'Hold to spray. Super fast, a bit wild.'},
    {id:'revolver', name:'Revolver', emoji:'🤠', unlock:4, kind:'semi', look:'revolver', dmg:55, rate:0.6, mag:6, reload:2.0, speed:180, spread:0.006, kick:0.07, color:'#8a8f99', blurb:'Six big shots. Make each one count.'},
    {id:'burst', name:'Burst Rifle', emoji:'🎯', unlock:5, kind:'burst', look:'rifle', dmg:20, burst:3, burstGap:0.07, rate:0.45, mag:24, reload:1.7, speed:170, spread:0.014, kick:0.02, color:'#2f3a33', blurb:'Fires three quick shots every pull.'},
    {id:'rifle', name:'Assault Rifle', emoji:'🪖', unlock:6, kind:'auto', look:'rifle', dmg:15, rate:0.105, mag:30, reload:1.8, speed:175, spread:0.02, kick:0.018, color:'#353a40', blurb:'Strong all-rounder. Hold to fire.'},
    {id:'sniper', name:'Sniper Rifle', emoji:'🔭', unlock:7, kind:'sniper', look:'sniper', dmg:95, rate:1.3, mag:5, reload:2.2, speed:260, spread:0, kick:0.12, color:'#3d4a3a', blurb:'Zoom in from far away. One big hit.'},
    {id:'lmg', name:'LMG', emoji:'🧱', unlock:8, kind:'spin', look:'lmg', dmg:11, rate:0.08, spin:0.4, mag:60, reload:3.0, speed:160, spread:0.045, kick:0.014, color:'#40444c', blurb:'Huge box of ammo. Winds up, then keeps going.'},
    {id:'launcher', name:'Grenade Launcher', emoji:'🎆', unlock:9, kind:'lob', look:'launcher', dmg:70, splash:3.6, rate:1.0, mag:4, reload:2.2, speed:32, grav:22, kick:0.1, color:'#4b5a3a', blurb:'Lobs a confetti grenade that poofs everyone nearby.'},
    {id:'marksman', name:'Marksman Rifle', emoji:'🎖️', unlock:10, kind:'pierce', look:'dmr', dmg:45, pierce:1, rate:0.4, mag:10, reload:1.9, speed:220, spread:0.004, kick:0.05, color:'#5a4a3a', blurb:'Long and strong. Shots zip through two players.'}
  ];

  const BL_PATTERNS = {
    classic: {id:'classic', name:'Classic', emoji:'🎨'},
    candy:   {id:'candy', name:'Candy Stripe', emoji:'🍬'},
    camo:    {id:'camo', name:'Pastel Camo', emoji:'🌸'},
    galaxy:  {id:'galaxy', name:'Galaxy', emoji:'🌌'},
    rainbow: {id:'rainbow', name:'Rainbow Swirl', emoji:'🌈'},
    glitter: {id:'glitter', name:'Gold Glitter', emoji:'✨'}
  };
  // Every blaster: Classic (free), Candy Stripe (level), Pastel Camo (coins), Galaxy (coins), plus Rainbow or Glitter (high level).
  function blSkinsFor(id){
    const i = BL_BLASTERS.findIndex(b => b.id === id); if (i < 0) return [];
    const b = BL_BLASTERS[i];
    const list = [
      {id:'classic', free:true},
      {id:'candy', level:Math.min(BL_MAX_LEVEL, b.unlock + 2)},
      {id:'camo', price:60 + i * 5},
      {id:'galaxy', price:120 + i * 10},
      i % 2 === 0 ? {id:'rainbow', level:12} : {id:'glitter', level:15}
    ];
    return list.map(s => Object.assign({}, BL_PATTERNS[s.id], s, {key: id + ':' + s.id}));
  }

  const BL_DIFFS = {
    easy:   {id:'easy', name:'Easy', emoji:'🙂', bots:3, aim:0.16, react:0.9, rateMul:1.7, speed:0.72, hp:80, sight:30},
    normal: {id:'normal', name:'Normal', emoji:'😎', bots:4, aim:0.085, react:0.55, rateMul:1.25, speed:0.88, hp:100, sight:38},
    hard:   {id:'hard', name:'Hard', emoji:'🔥', bots:5, aim:0.045, react:0.3, rateMul:1.0, speed:1.0, hp:100, sight:46}
  };
  const BL_BOTS = [
    {name:'Sprocket', emoji:'🤖', av:{head:'#c0c8d8', shirt:'#3a86ff', pants:'#1d2340', hat:'cap', face:'grin', anim:'robot'}},
    {name:'Jellybean Jo', emoji:'🫘', av:{head:'#ffcf99', shirt:'#ff70a6', pants:'#6a4c93', hair:'bun', hairColor:'#7a3e1f', face:'wink', anim:'bouncy'}},
    {name:'Captain Crumble', emoji:'🍪', av:{head:'#8d5524', shirt:'#ff9f1c', pants:'#2d2d2d', hair:'short', hairColor:'#1d1d1d', hat:'party', face:'grin', anim:'ninja'}},
    {name:'Pixel Pip', emoji:'👾', av:{head:'#7bd389', shirt:'#8b5cf6', pants:'#2f6b3a', hair:'spiky', hairColor:'#ffd23f', face:'shades', anim:'robot'}},
    {name:'Mango Max', emoji:'🥭', av:{head:'#f1c27d', shirt:'#ffca3a', pants:'#1982c4', hair:'spiky', hairColor:'#ff595e', face:'tongue', anim:'bouncy'}},
    {name:'Bubbles McGee', emoji:'🫧', av:{head:'#ffe0bd', shirt:'#70d6ff', pants:'#3a86ff', hair:'bun', hairColor:'#ff70a6', face:'grin', anim:'ninja'}},
    {name:'Ziggy Zoom', emoji:'⚡', av:{head:'#ffe0bd', shirt:'#fff04d', pants:'#3a0ca3', hair:'curly', hairColor:'#3df5ff', hat:'propeller', face:'grin', anim:'bouncy'}},
    {name:'Pudding Pete', emoji:'🍮', av:{head:'#c68642', shirt:'#f6bd60', pants:'#9c6644', hat:'backcap', face:'smile', anim:'robot'}}
  ];

  const num = (v, lo, hi, d) => { v = +v; return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  function blBlaster(id){ return BL_BLASTERS.find(b => b.id === id) || null; }
  function blMap(id){ return BL_MAPS.find(m => m.id === id) || null; }
  function blDiff(id){ return BL_DIFFS[id] || BL_DIFFS.normal; }

  function blNeed(level){ return 100 + 50 * (Math.max(1, level) - 1); }
  function blLevelInfo(xp){
    xp = Math.max(0, Math.floor(+xp || 0));
    let level = 1, left = xp;
    while (level < BL_MAX_LEVEL && left >= blNeed(level)){ left -= blNeed(level); level++; }
    return {level, into: level >= BL_MAX_LEVEL ? 0 : left, need: level >= BL_MAX_LEVEL ? 0 : blNeed(level), max: level >= BL_MAX_LEVEL};
  }
  function blUnlockedBlasters(level){ return BL_BLASTERS.filter(b => b.unlock <= level).map(b => b.id); }
  function blUnlocksAt(level){
    const blasters = BL_BLASTERS.filter(b => b.unlock === level).map(b => b.id);
    const skins = [];
    BL_BLASTERS.forEach(b => blSkinsFor(b.id).forEach(s => { if (s.level === level && b.unlock <= level) skins.push(s.key); else if (s.level && s.level < level && b.unlock === level) skins.push(s.key); }));
    return {level, blasters, skins};
  }
  function blFresh(){
    return {v:BL_VER, xp:0, cur:'handgun', equip:{handgun:'classic'}, bought:[], map:'toybox', diff:'normal', day:'', coinsDay:0, matches:0, wins:0, tags:0, best:0, seenLevel:1, mode:'ffa', outfit:'me', emote:'dance', ownOut:[], ownEmo:[], look:'blockshot', rp:0, peak:0, streak:0, bestStreak:0, modeWins:{}, tl:[]};
  }
  function blLoad(raw){
    const s = blFresh();
    if (typeof raw === 'string'){ try { raw = JSON.parse(raw); } catch (e){ raw = null; } }
    if (!isObj(raw)) return s;
    s.xp = Math.floor(num(raw.xp, 0, 1e7, 0));
    const lv = blLevelInfo(s.xp).level;
    const keys = {}; BL_BLASTERS.forEach(b => blSkinsFor(b.id).forEach(k => keys[k.key] = k));
    s.bought = Array.isArray(raw.bought) ? raw.bought.filter((k, i, a) => typeof k === 'string' && keys[k] && keys[k].price && a.indexOf(k) === i).slice(0, 200) : [];
    if (isObj(raw.equip)) Object.keys(raw.equip).forEach(b => {
      if (!blBlaster(b)) return; const k = b + ':' + raw.equip[b];
      if (keys[k] && blSkinOwned(s, b, raw.equip[b], lv)) s.equip[b] = String(raw.equip[b]);
    });
    s.cur = typeof raw.cur === 'string' && blBlaster(raw.cur) && blBlaster(raw.cur).unlock <= lv ? raw.cur : 'handgun';
    s.map = typeof raw.map === 'string' && blMap(raw.map) ? raw.map : 'toybox';
    s.diff = typeof raw.diff === 'string' && BL_DIFFS[raw.diff] ? raw.diff : 'normal';
    s.day = typeof raw.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.day) ? raw.day : '';
    s.coinsDay = Math.floor(num(raw.coinsDay, 0, BL_COIN_DAY_CAP, 0));
    s.matches = Math.floor(num(raw.matches, 0, 1e6, 0)); s.wins = Math.floor(num(raw.wins, 0, 1e6, 0));
    s.tags = Math.floor(num(raw.tags, 0, 1e7, 0)); s.best = Math.floor(num(raw.best, 0, 999, 0));
    s.seenLevel = Math.floor(num(raw.seenLevel, 1, BL_MAX_LEVEL, 1));
    // v2 fields (optional; older saves simply do not have them)
    s.mode = typeof raw.mode === 'string' && BL_MODES.some(m => m.id === raw.mode) ? raw.mode : 'ffa';
    const pick = (arr, list) => Array.isArray(arr) ? arr.filter((k, i, a) => typeof k === 'string' && list.some(c => c.id === k && c.price) && a.indexOf(k) === i).slice(0, 50) : [];
    s.ownOut = pick(raw.ownOut, BL_OUTFITS); s.ownEmo = pick(raw.ownEmo, BL_EMOTES);
    s.outfit = typeof raw.outfit === 'string' && blCosOwned(s, 'outfit', raw.outfit, lv) ? raw.outfit : 'me';
    s.emote = typeof raw.emote === 'string' && blCosOwned(s, 'emote', raw.emote, lv) ? raw.emote : 'dance';
    // v3 fields: which look to wear (my Closet outfit or a Blockshot outfit), rank points and trophy stats
    s.look = raw.look === 'closet' ? 'closet' : 'blockshot';
    s.rp = Math.floor(num(raw.rp, 0, BL_RP_MAX, 0)); s.peak = Math.max(s.rp, Math.floor(num(raw.peak, 0, BL_RP_MAX, 0)));
    s.streak = Math.floor(num(raw.streak, 0, 999, 0)); s.bestStreak = Math.max(s.streak, Math.floor(num(raw.bestStreak, 0, 999, 0)));
    s.modeWins = {}; if (isObj(raw.modeWins)) BL_MODES.forEach(m => { const v = Math.floor(num(raw.modeWins[m.id], 0, 1e6, 0)); if (v) s.modeWins[m.id] = v; });
    s.tl = Array.isArray(raw.tl) ? raw.tl.filter((k, i, a) => typeof k === 'string' && BL_TROPHIES.some(t => t.id === k) && a.indexOf(k) === i) : [];
    return s;
  }
  function blSkinOwned(s, blasterId, skinId, level){
    const b = blBlaster(blasterId); if (!b) return false;
    const sk = blSkinsFor(blasterId).find(k => k.id === skinId); if (!sk) return false;
    const lv = level == null ? blLevelInfo(s && s.xp).level : level;
    if (b.unlock > lv) return false;
    if (sk.free) return true;
    if (sk.level) return lv >= sk.level;
    return !!(s && Array.isArray(s.bought) && s.bought.indexOf(sk.key) >= 0);
  }
  // 'owned' | 'level' (needs a higher level) | 'buy' (costs coins) | 'locked' (blaster not unlocked yet)
  function blSkinState(s, blasterId, skinId){
    const b = blBlaster(blasterId), sk = blSkinsFor(blasterId).find(k => k.id === skinId);
    if (!b || !sk) return {state:'none'};
    const lv = blLevelInfo(s.xp).level;
    if (blSkinOwned(s, blasterId, skinId, lv)) return {state:'owned', skin:sk};
    if (b.unlock > lv) return {state:'locked', level:b.unlock, skin:sk};
    if (sk.level) return {state:'level', level:sk.level, skin:sk};
    return {state:'buy', price:sk.price, skin:sk};
  }
  function blBuySkin(s, coins, blasterId, skinId){
    const st = blSkinState(s, blasterId, skinId);
    if (st.state !== 'buy') return {ok:false, why:st.state, state:s, coins};
    const c = Math.max(0, Math.floor(+coins || 0));
    if (c < st.price) return {ok:false, why:'coins', need:st.price - c, state:s, coins:c};
    const n = blLoad(s); n.bought = n.bought.concat([st.skin.key]); n.equip[blasterId] = skinId;
    return {ok:true, state:n, coins:c - st.price, price:st.price};
  }
  function blEquip(s, blasterId, skinId){
    if (!blSkinOwned(s, blasterId, skinId)) return {ok:false, state:s};
    const n = blLoad(s); n.equip[blasterId] = skinId; return {ok:true, state:n};
  }
  function blSkinOf(s, blasterId){ const id = s && s.equip && s.equip[blasterId]; return id && blSkinOwned(s, blasterId, id) ? id : 'classic'; }
  function blDayStr(t){ const d = new Date(t == null ? Date.now() : t); const p = n => (n < 10 ? '0' : '') + n; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }

  // result: {tags, place (1 = winner), players, finished}. Pays capped coins, adds XP, reports level-ups and unlocks.
  function blMatchReward(s, result, now){
    const n = blLoad(s), r = result || {};
    const tags = Math.floor(num(r.tags, 0, 200, 0)), place = Math.floor(num(r.place, 1, 99, 99)), players = Math.floor(num(r.players, 1, 99, 1));
    const finished = r.finished !== false, won = finished && place === 1 && players > 1;
    let xp = tags * BL_XP.tag + (finished ? BL_XP.finish : 0) + (won ? BL_XP.win : (finished && place <= 3 && players > 3 ? BL_XP.top3 : 0));
    xp = Math.min(xp, 600);
    // ranked ladder (finished rounds with at least one opponent): a promotion adds a small bonus INSIDE the coin caps below
    const ctx = {mp: !!r.mp, diff: r.diff || 'normal'};
    const rk = finished && players > 1 ? blRankApply(n.rp, blRankDelta(place, players, ctx), ctx) : {rp: n.rp, delta: 0, promoted: false, tierUp: null, capped: false, before: blRankInfo(n.rp), after: blRankInfo(n.rp)};
    const wantCoins = tags * 2 + (finished ? 3 : 0) + (won ? 10 : 0) + (rk.promoted ? BL_PROMO_COINS : 0);
    let coins = Math.min(BL_COIN_MATCH_CAP, wantCoins);
    const day = blDayStr(now);
    if (n.day !== day){ n.day = day; n.coinsDay = 0; }
    coins = Math.max(0, Math.min(coins, BL_COIN_DAY_CAP - n.coinsDay));
    n.coinsDay += coins;
    const before = blLevelInfo(n.xp).level;
    n.xp = Math.min(1e7, n.xp + xp);
    const after = blLevelInfo(n.xp).level;
    n.rp = rk.rp; n.peak = Math.max(n.peak, n.rp);
    if (finished && players > 1){ n.streak = won ? Math.min(999, n.streak + 1) : 0; n.bestStreak = Math.max(n.bestStreak, n.streak); if (won && typeof r.mode === 'string' && BL_MODES.some(m => m.id === r.mode)) n.modeWins[r.mode] = Math.min(1e6, (n.modeWins[r.mode] || 0) + 1); }
    n.matches += finished ? 1 : 0; n.wins += won ? 1 : 0; n.tags = Math.min(1e7, n.tags + tags); n.best = Math.max(n.best, tags);
    const unlocks = [];
    for (let L = before + 1; L <= after; L++) unlocks.push(blUnlocksAt(L));
    const had = new Set(n.tl); const fresh = blTrophies(n).filter(t => t.have && !had.has(t.id));
    n.tl = n.tl.concat(fresh.map(t => t.id));
    return {state:n, xp, coins, won, before, after, unlocks, capped: coins < Math.min(BL_COIN_MATCH_CAP, wantCoins), rank: rk, newTrophies: fresh};
  }

  // ---- combat helpers (pure) ----
  function blCanFire(w, now, b){
    if (!w || !b) return false;
    if (w.reloading) return false;
    if ((w.ammo | 0) <= 0) return false;
    return now >= (w.next || 0);
  }
  function blNewWeapon(b){ return {id:b.id, ammo:b.mag, next:0, reloading:false, reloadEnd:0, charge:0, spin:0}; }
  function blStartReload(w, now, b){ if (!w || !b || w.reloading || w.ammo >= b.mag) return false; w.reloading = true; w.reloadEnd = now + b.reload; return true; }
  function blTickReload(w, now, b){ if (w && w.reloading && now >= w.reloadEnd){ w.reloading = false; w.ammo = b.mag; return true; } return false; }
  function blChargeDmg(b, charge){ if (!b || b.kind !== 'charge') return b ? b.dmg : 0; const k = Math.max(0, Math.min(1, (charge || 0) / b.charge)); return Math.round(b.dmg + (b.dmgMax - b.dmg) * k); }
  function blNorm(v){ const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function blSpreadDir(dir, spread, rnd){
    rnd = rnd || Math.random; const d = blNorm(dir); if (!spread) return d;
    const up = Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
    const rx = blNorm([up[1] * d[2] - up[2] * d[1], up[2] * d[0] - up[0] * d[2], up[0] * d[1] - up[1] * d[0]]);
    const ry = [d[1] * rx[2] - d[2] * rx[1], d[2] * rx[0] - d[0] * rx[2], d[0] * rx[1] - d[1] * rx[0]];
    const a = rnd() * Math.PI * 2, m = Math.sqrt(rnd()) * spread;
    return blNorm([d[0] + (rx[0] * Math.cos(a) + ry[0] * Math.sin(a)) * m, d[1] + (rx[1] * Math.cos(a) + ry[1] * Math.sin(a)) * m, d[2] + (rx[2] * Math.cos(a) + ry[2] * Math.sin(a)) * m]);
  }
  // segment p0->p1 against an axis-aligned box {x,y,z,hw,hh,hd}; returns {t, n} for the first hit or null
  function blSegBox(p0, p1, b){
    let t0 = 0, t1 = 1, nAxis = -1, nSign = 0;
    const c = [b.x, b.y, b.z], h = [b.hw, b.hh, b.hd];
    for (let i = 0; i < 3; i++){
      const d = p1[i] - p0[i], lo = c[i] - h[i], hi = c[i] + h[i];
      if (Math.abs(d) < 1e-9){ if (p0[i] < lo || p0[i] > hi) return null; continue; }
      let a = (lo - p0[i]) / d, z = (hi - p0[i]) / d, s = -1;
      if (a > z){ const tmp = a; a = z; z = tmp; s = 1; }
      if (a > t0){ t0 = a; nAxis = i; nSign = d > 0 ? -1 : 1; }
      if (z < t1) t1 = z;
      if (t0 > t1) return null;
    }
    if (nAxis < 0) return {t:0, n:[0, 1, 0], inside:true};
    const n = [0, 0, 0]; n[nAxis] = nSign;
    return {t:t0, n};
  }
  // segment against a sphere; returns t in [0,1] or null
  function blSegSphere(p0, p1, c, r){
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], f = [p0[0] - c[0], p0[1] - c[1], p0[2] - c[2]];
    const a = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], bb = 2 * (f[0] * d[0] + f[1] * d[1] + f[2] * d[2]), cc = f[0] * f[0] + f[1] * f[1] + f[2] * f[2] - r * r;
    if (cc <= 0) return 0;
    if (a < 1e-12) return null;
    const disc = bb * bb - 4 * a * cc; if (disc < 0) return null;
    const t = (-bb - Math.sqrt(disc)) / (2 * a);
    return t >= 0 && t <= 1 ? t : null;
  }
  // a body is two stacked spheres (legs + chest/head), feet at y
  function blSegBody(p0, p1, x, y, z){
    const a = blSegSphere(p0, p1, [x, y + 0.9, z], 0.62), b = blSegSphere(p0, p1, [x, y + 2.05, z], 0.62);
    if (a == null) return b; if (b == null) return a; return Math.min(a, b);
  }
  function blReflect(v, n, keep){ const d = v[0] * n[0] + v[1] * n[1] + v[2] * n[2]; const k = keep == null ? 0.75 : keep; return [(v[0] - 2 * d * n[0]) * k, (v[1] - 2 * d * n[1]) * k, (v[2] - 2 * d * n[2]) * k]; }
  function blSplashDmg(b, dist){ if (!b || !b.splash) return 0; if (dist >= b.splash) return 0; return Math.round(b.dmg * (1 - 0.6 * dist / b.splash)); }
  function blAimError(diff, rnd){ rnd = rnd || Math.random; const d = blDiff(diff); return (rnd() - 0.5) * 2 * d.aim; }
  function blBotCount(diff, mpOn){ return mpOn ? 0 : blDiff(diff).bots; }
  function blPickSpawn(spawns, enemies, rnd){
    rnd = rnd || Math.random; const list = spawns && spawns.length ? spawns : BL_SPAWNS;
    let best = null, bestD = -1;
    list.forEach((s, i) => {
      let d = 1e9; (enemies || []).forEach(e => { d = Math.min(d, Math.hypot(e.x - s[0], e.z - s[1])); });
      d += rnd() * 6;
      if (d > bestD){ bestD = d; best = i; }
    });
    return list[best == null ? 0 : best];
  }
  function blRank(scores){
    // scores: [{id, tags}] -> sorted copy with place (ties share the place)
    const arr = (scores || []).map(s => ({id:s.id, name:s.name, tags:Math.max(0, s.tags | 0)})).sort((a, b) => b.tags - a.tags);
    arr.forEach((s, i) => { s.place = i > 0 && arr[i - 1].tags === s.tags ? arr[i - 1].place : i + 1; });
    return arr;
  }
  function blMatchOver(scores, t, target, time){
    target = target || BL_TARGET; time = time || BL_TIME;
    if ((scores || []).some(s => (s.tags | 0) >= target)) return 'target';
    if (t >= time) return 'time';
    return '';
  }


  // ---------- v2: modes, teams, outfits, emotes ----------
  const BL_MODES = [
    {id:'ffa', name:'Free-for-All', emoji:'🎯', blurb:'Everyone for themselves. First to 15 tags wins.', target:15},
    {id:'team', name:'Team Battle', emoji:'🔴', blurb:'Red vs Blue. First team to 25 tags wins.', target:25, teams:true},
    {id:'gungame', name:'Gun Game', emoji:'🔫', blurb:'Every tag moves you to the next gun. Finish the ladder to win!', target:10},
    {id:'koth', name:'King of the Hill', emoji:'👑', blurb:'Stand alone in the glowing circle to score. First to 45.', target:45},
    {id:'lms', name:'Last One Standing', emoji:'❤️', blurb:'3 lives each. Be the last one still in!', target:3}
  ];
  const BL_GG_LADDER = ['smg', 'rifle', 'burst', 'shotgun', 'lmg', 'marksman', 'sniper', 'launcher', 'revolver', 'handgun'];
  const BL_HILL_R = 4.5;
  const BL_TEAMS = {red:{id:'red', name:'Red', emoji:'🔴', color:'#ff4d5e'}, blue:{id:'blue', name:'Blue', emoji:'🔵', color:'#3d8bff'}};
  // Character outfits: 'me' keeps your own Rublox avatar. Others swap colors / hats / ears on top of it.
  const BL_OUTFITS = [
    {id:'me', name:'Just Me', emoji:'🙂', free:true, av:{}},
    {id:'ranger', name:'Space Ranger', emoji:'🚀', level:3, av:{shirt:'#e9ecf5', pants:'#5b6cff', hat:'cap', shirtPat:null}},
    {id:'ninja', name:'Midnight Ninja', emoji:'🥷', level:5, av:{shirt:'#1d1f2b', pants:'#1d1f2b', shirtPat:'hoodie', hat:'none'}},
    {id:'bunny', name:'Bunny Bounce', emoji:'🐰', level:7, av:{shirt:'#ffb3c6', pants:'#ffffff', ears:'bunny', tail:'bunny', hat:'none'}},
    {id:'royal', name:'Royal Captain', emoji:'👑', level:10, av:{shirt:'#6a4c93', pants:'#ffd23f', hat:'crown'}},
    {id:'fox', name:'Fox Racer', emoji:'🦊', level:12, av:{shirt:'#ff7f11', pants:'#3a3a3a', ears:'fox', tail:'fox', hat:'none'}},
    {id:'chef', name:'Pizza Chef', emoji:'🍕', price:80, av:{shirt:'#ffffff', pants:'#d62828', hat:'toque'}},
    {id:'dino', name:'Dino Hoodie', emoji:'🦖', price:100, av:{shirt:'#4caf50', pants:'#2e7d32', shirtPat:'hoodie', tail:'bear', hat:'none'}},
    {id:'party', name:'Party Starter', emoji:'🎉', price:120, av:{shirt:'#ff70a6', pants:'#3a86ff', shirtPat:'rainbow', hat:'party'}},
    {id:'batwing', name:'Bat Wing Hero', emoji:'🦇', price:150, av:{shirt:'#3a0ca3', pants:'#14213d', back:'bat', hat:'none'}}
  ];
  const BL_EMOTES = [
    {id:'wave', name:'Big Wave', emoji:'👋', free:true},
    {id:'dance', name:'Victory Dance', emoji:'💃', free:true},
    {id:'flex', name:'Mega Flex', emoji:'💪', level:2},
    {id:'spin', name:'Spin Jump', emoji:'🌀', level:4},
    {id:'robot', name:'Robot Moves', emoji:'🤖', level:6},
    {id:'noodle', name:'Noodle Arms', emoji:'🍝', level:9},
    {id:'confetti', name:'Confetti Cannon', emoji:'🎉', price:60},
    {id:'backflip', name:'Backflip', emoji:'🤸', price:90}
  ];
  function blMode(id){ return BL_MODES.find(m => m.id === id) || BL_MODES[0]; }
  function blCosList(kind){ return kind === 'emote' ? BL_EMOTES : BL_OUTFITS; }
  function blCos(kind, id){ return blCosList(kind).find(c => c.id === id) || null; }
  function blCosOwned(s, kind, id, level){
    const c = blCos(kind, id); if (!c) return false;
    if (c.free) return true;
    const lv = level == null ? blLevelInfo(s && s.xp).level : level;
    if (c.level) return lv >= c.level;
    const list = s && (kind === 'emote' ? s.ownEmo : s.ownOut);
    return Array.isArray(list) && list.indexOf(id) >= 0;
  }
  function blCosState(s, kind, id){
    const c = blCos(kind, id); if (!c) return {state:'none'};
    if (blCosOwned(s, kind, id)) return {state:'owned', item:c};
    if (c.level) return {state:'level', level:c.level, item:c};
    return {state:'buy', price:c.price, item:c};
  }
  function blBuyCos(s, coins, kind, id){
    const st = blCosState(s, kind, id);
    if (st.state !== 'buy') return {ok:false, why:st.state, state:s, coins};
    const c = Math.max(0, Math.floor(+coins || 0));
    if (c < st.price) return {ok:false, why:'coins', need:st.price - c, state:s, coins:c};
    const n = blLoad(s);
    if (kind === 'emote'){ n.ownEmo = n.ownEmo.concat([id]); n.emote = id; } else { n.ownOut = n.ownOut.concat([id]); n.outfit = id; }
    return {ok:true, state:n, coins:c - st.price, price:st.price};
  }
  function blWearCos(s, kind, id){
    if (!blCosOwned(s, kind, id)) return {ok:false, state:s};
    const n = blLoad(s); if (kind === 'emote') n.emote = id; else n.outfit = id; return {ok:true, state:n};
  }
  function blCosUnlocksAt(level){ return {outfits: BL_OUTFITS.filter(o => o.level === level).map(o => o.id), emotes: BL_EMOTES.filter(e => e.level === level).map(e => e.id)}; }
  // teams: deterministic and balanced (sorted ids, alternating), so every player computes the same split
  function blTeamSplit(uids){
    const t = {}; (uids || []).slice().sort().forEach((u, i) => { t[u] = i % 2 ? 'blue' : 'red'; }); return t;
  }
  function blTeamBalanced(teams){ let r = 0, b = 0; Object.keys(teams || {}).forEach(k => { if (teams[k] === 'red') r++; else if (teams[k] === 'blue') b++; }); return Math.abs(r - b) <= 1; }
  // single player: how many bots for each mode (team mode fills BOTH teams: you + bots = an even split)
  function blModeBots(mode, diff, mpOn){
    if (mpOn) return 0;
    const d = blDiff(diff);
    if (mode === 'team') return {easy:3, normal:5, hard:7}[d.id] || 5;
    return d.bots;
  }
  function blGgGun(level){ return BL_GG_LADDER[Math.max(0, Math.min(BL_GG_LADDER.length - 1, level | 0))]; }
  function blGgAdvance(level){ return Math.min(BL_GG_LADDER.length, (level | 0) + 1); }
  // King of the Hill: who scores this tick? bodies: [{id, x, z, team?}], returns the scorer id (or team in team play) or ''.
  function blHillScorer(bodies, hill, r, teamPlay){
    r = r || BL_HILL_R; const h = hill || [0, 0];
    const inside = (bodies || []).filter(b => Math.hypot(b.x - h[0], b.z - h[1]) <= r);
    if (!inside.length) return '';
    if (teamPlay){ const ts = new Set(inside.map(b => b.team)); return ts.size === 1 ? inside[0].team : ''; }
    return inside.length === 1 ? inside[0].id : '';
  }
  // one ranking for every mode. st: {mode, scores:{id:n}, teams:{id:team}, teamScores, lives:{id:n}, outAt:{id:t}, gg:{id:level}}
  function blRankMode(st, ids){
    const m = st.mode || 'ffa', sc = st.scores || {};
    const rows = (ids || []).map(id => {
      let v = sc[id] || 0;
      if (m === 'gungame') v = (st.gg || {})[id] || 0;
      if (m === 'koth') v = (st.hill || {})[id] || 0;
      if (m === 'lms') v = ((st.lives || {})[id] || 0) * 1000 + ((st.outAt || {})[id] || 0);
      if (m === 'team'){ const t = (st.teams || {})[id]; v = ((st.teamScores || {})[t] || 0) * 1000 + (sc[id] || 0); }
      return {id, v, tags: sc[id] || 0, team: (st.teams || {})[id]};
    }).sort((a, b) => b.v - a.v);
    rows.forEach((r, i) => { r.place = i > 0 && rows[i - 1].v === r.v ? rows[i - 1].place : i + 1; });
    if (m === 'team' && rows.length){ const win = blTeamWinner(st.teamScores); rows.forEach(r => { r.place = !win ? 1 : r.team === win ? 1 : 2; }); }
    return rows;
  }
  function blTeamWinner(ts){ ts = ts || {}; const r = ts.red || 0, b = ts.blue || 0; return r === b ? '' : r > b ? 'red' : 'blue'; }
  // is the match over? returns '' or a reason
  function blModeOver(st, elapsed){
    const m = blMode(st.mode), time = st.time || BL_TIME;
    if (m.id === 'ffa' && Object.keys(st.scores || {}).some(k => st.scores[k] >= m.target)) return 'target';
    if (m.id === 'team' && ['red', 'blue'].some(t => ((st.teamScores || {})[t] || 0) >= m.target)) return 'target';
    if (m.id === 'gungame' && Object.keys(st.gg || {}).some(k => st.gg[k] >= BL_GG_LADDER.length)) return 'target';
    if (m.id === 'koth' && Object.keys(st.hill || {}).some(k => st.hill[k] >= m.target)) return 'target';
    if (m.id === 'lms'){ const ids = Object.keys(st.lives || {}); const alive = ids.filter(k => st.lives[k] > 0); if (ids.length > 1 && alive.length <= 1) return 'last'; }
    if (elapsed >= time) return 'time';
    return '';
  }


  // ---------- v3: ranked ladder + trophies ----------
  // Rank points (RP) climb with wins and slide down a little with losses. Nothing here pays coins by itself:
  // a promotion adds a small bonus that goes through the SAME per-match and per-day coin caps as everything else.
  const BL_TIERS = [
    {id:'bronze',   name:'Bronze',   emoji:'🥉', min:0,   color:'#c98a4b'},
    {id:'silver',   name:'Silver',   emoji:'🥈', min:150, color:'#b8c2d4'},
    {id:'gold',     name:'Gold',     emoji:'🥇', min:350, color:'#ffc933'},
    {id:'diamond',  name:'Diamond',  emoji:'💎', min:600, color:'#5fd4ff'},
    {id:'champion', name:'Champion', emoji:'👑', min:900, color:'#ff6fb5'}
  ];
  const BL_RP_MAX = 2000, BL_PROMO_COINS = 5;
  // when you only play bots, the ladder tops out sooner (real players never have a cap)
  const BL_BOT_RP_CAP = {easy: 349, normal: 599, hard: BL_RP_MAX};
  const BL_ROMAN = ['', 'I', 'II', 'III'];
  function blRankInfo(rp){
    rp = Math.floor(num(rp, 0, BL_RP_MAX, 0));
    let ti = 0; BL_TIERS.forEach((t, i) => { if (rp >= t.min) ti = i; });
    const tier = BL_TIERS[ti], next = BL_TIERS[ti + 1] || null;
    const top = ti === BL_TIERS.length - 1;
    const width = next ? next.min - tier.min : 0, step = width / 3;
    const div = top ? 0 : 3 - Math.min(2, Math.floor((rp - tier.min) / step));
    const into = rp - tier.min, need = next ? width : 0;
    const label = top ? tier.name : tier.name + ' ' + BL_ROMAN[div];
    return {rp, tier, tierIndex: ti, next, div, label, emoji: tier.emoji, into, need, pct: next ? Math.round(into / width * 100) : 100, max: top, toNext: next ? next.min - rp : 0};
  }
  // points for one finished match. place 1 = best; ctx: {mp, diff}
  function blRankDelta(place, players, ctx){
    place = Math.floor(num(place, 1, 99, 99)); players = Math.floor(num(players, 1, 99, 1)); ctx = ctx || {};
    if (players < 2) return 0;
    let d;
    if (place === 1) d = 24;
    else if (place === 2 && players >= 4) d = 12;
    else if (place <= Math.ceil(players / 2)) d = 4;
    else d = -10;
    if (!ctx.mp){
      const k = {easy: [.5, .5], normal: [1, 1], hard: [1.3, .8]}[ctx.diff] || [1, 1];
      d = Math.round(d * (d > 0 ? k[0] : k[1]));
    }
    return d;
  }
  // apply a delta: never below 0, never out of your current tier, and the bot cap when playing alone
  function blRankApply(rp, delta, ctx){
    rp = Math.floor(num(rp, 0, BL_RP_MAX, 0)); ctx = ctx || {};
    const cur = blRankInfo(rp);
    let n = rp + delta;
    if (delta > 0 && !ctx.mp){ const cap = BL_BOT_RP_CAP[ctx.diff] != null ? BL_BOT_RP_CAP[ctx.diff] : BL_BOT_RP_CAP.normal; n = Math.min(n, Math.max(rp, cap)); }
    if (delta < 0) n = Math.max(n, cur.tier.min);
    n = Math.max(0, Math.min(BL_RP_MAX, n));
    const after = blRankInfo(n);
    return {rp: n, delta: n - rp, promoted: after.tierIndex > cur.tierIndex, tierUp: after.tierIndex > cur.tierIndex ? after.tier : null, capped: delta > 0 && n - rp < delta, before: cur, after};
  }
  // trophies are computed from your stats, so they can never be lost or faked by one odd save
  const BL_TROPHIES = [
    {id:'t-first-win', emoji:'🏆', name:'First Win',        desc:'Win a round.',                     goal:1,   stat:s => s.wins},
    {id:'t-wins-5',    emoji:'🥇', name:'Five Wins',        desc:'Win 5 rounds.',                    goal:5,   stat:s => s.wins},
    {id:'t-wins-25',   emoji:'🌟', name:'Arena Legend',     desc:'Win 25 rounds.',                   goal:25,  stat:s => s.wins},
    {id:'t-tags-10',   emoji:'🎯', name:'10 Tag-Outs',      desc:'Poof 10 players or bots.',         goal:10,  stat:s => s.tags},
    {id:'t-tags-100',  emoji:'💥', name:'100 Tag-Outs',     desc:'Poof 100 players or bots.',        goal:100, stat:s => s.tags},
    {id:'t-tags-500',  emoji:'🎆', name:'Poof Master',      desc:'Poof 500 players or bots.',        goal:500, stat:s => s.tags},
    {id:'t-matches-10',emoji:'🎮', name:'Regular',          desc:'Finish 10 rounds.',                goal:10,  stat:s => s.matches},
    {id:'t-streak-3',  emoji:'🔥', name:'Hot Streak',       desc:'Win 3 rounds in a row.',           goal:3,   stat:s => s.bestStreak},
    {id:'t-team',      emoji:'🔴', name:'Team Player',      desc:'Win a Team Battle.',               goal:1,   stat:s => s.modeWins.team || 0},
    {id:'t-gungame',   emoji:'🔫', name:'Gun Master',       desc:'Win a Gun Game.',                  goal:1,   stat:s => s.modeWins.gungame || 0},
    {id:'t-koth',      emoji:'👑', name:'Hill King',        desc:'Win King of the Hill.',            goal:1,   stat:s => s.modeWins.koth || 0},
    {id:'t-lms',       emoji:'❤️', name:'Last Standing',    desc:'Win Last One Standing.',           goal:1,   stat:s => s.modeWins.lms || 0},
    {id:'t-silver',    emoji:'🥈', name:'Silver Rank',      desc:'Reach Silver.',                    goal:150, stat:s => s.peak},
    {id:'t-gold',      emoji:'🥇', name:'Gold Rank',        desc:'Reach Gold.',                      goal:350, stat:s => s.peak},
    {id:'t-diamond',   emoji:'💎', name:'Diamond Rank',     desc:'Reach Diamond.',                   goal:600, stat:s => s.peak},
    {id:'t-champion',  emoji:'👑', name:'Champion!',        desc:'Reach Champion.',                  goal:900, stat:s => s.peak},
    {id:'t-level-10',  emoji:'⭐', name:'Level 10',         desc:'Reach level 10.',                  goal:10,  stat:s => blLevelInfo(s.xp).level}
  ];
  function blTrophies(s){
    s = s || blFresh();
    const st = {wins: s.wins | 0, tags: s.tags | 0, matches: s.matches | 0, bestStreak: s.bestStreak | 0, modeWins: s.modeWins || {}, peak: Math.max(s.peak | 0, s.rp | 0), xp: s.xp | 0};
    return BL_TROPHIES.map(t => { const v = Math.max(0, Math.floor(t.stat(st))); return {id: t.id, emoji: t.emoji, name: t.name, desc: t.desc, goal: t.goal, value: Math.min(v, t.goal), have: v >= t.goal}; });
  }

  const api = {
    BL_KEY, BL_VER, BL_MAX_LEVEL, BL_TARGET, BL_TIME, BL_HP, BL_RESPAWN, BL_SHIELD, BL_REGEN_WAIT, BL_REGEN, BL_COIN_MATCH_CAP, BL_COIN_DAY_CAP, BL_XP,
    BL_MAPS, BL_SPAWNS, BL_BLASTERS, BL_PATTERNS, BL_DIFFS, BL_BOTS,
    blBlaster, blMap, blDiff, blNeed, blLevelInfo, blUnlockedBlasters, blUnlocksAt, blSkinsFor, blFresh, blLoad, blSkinOwned, blSkinState, blBuySkin, blEquip, blSkinOf, blDayStr,
    blMatchReward, blCanFire, blNewWeapon, blStartReload, blTickReload, blChargeDmg, blNorm, blSpreadDir, blSegBox, blSegSphere, blSegBody, blReflect, blSplashDmg, blAimError, blBotCount, blPickSpawn, blRank, blMatchOver,
    BL_MODES, BL_GG_LADDER, BL_HILL_R, BL_TEAMS, BL_OUTFITS, BL_EMOTES, blMode, blCosList, blCos, blCosOwned, blCosState, blBuyCos, blWearCos, blCosUnlocksAt,
    blTeamSplit, blTeamBalanced, blModeBots, blGgGun, blGgAdvance, blHillScorer, blRankMode, blTeamWinner, blModeOver,
    BL_TIERS, BL_RP_MAX, BL_PROMO_COINS, BL_BOT_RP_CAP, BL_TROPHIES, blRankInfo, blRankDelta, blRankApply, blTrophies
  };
  root.BlasterRules = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
