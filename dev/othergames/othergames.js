/* ---------- Other Games (GB-9): standalone games hosted next to Rublox. Push a new entry onto OTHER_GAMES to add one. ---------- */
  const OTHER_GAMES = [
    {
      id: 'swirl-paint',
      name: 'Swirl Paint',
      emoji: '🌀',
      tag: 'A kids paint app with a Swirl Smudge tool — press and hold to swirl the colors!',
      href: 'swirl-paint/'
    },
    {
      id: 'bossa-beat-box',
      name: 'Bossa Beat Box',
      emoji: '🎵',
      tag: 'Make cozy bossa beats with cute dancing critters — tap the pads and jam!',
      href: 'bossa-beat-box/'
    },
    {
      id: 'pixel-art-maker',
      name: 'Pixel Art Maker',
      emoji: '🟪',
      tag: 'Draw tiny pictures and flip-book animations, one colorful pixel at a time!',
      href: 'pixel-art-maker/'
    },
    {
      id: 'sticker-studio',
      name: 'Sticker Studio',
      emoji: '🎀',
      tag: 'Dress up cute pals and build a sticker scene — save it and download a PNG!',
      href: 'sticker-studio/'
    },
    {
      id: 'comic-maker',
      name: 'Comic Strip Maker',
      emoji: '💬',
      tag: 'Tell a story in pictures — draw, sticker, and add speech bubbles in every panel!',
      href: 'comic-maker/'
    },
    {
      id: 'boba-bakery',
      name: 'Boba & Bakery',
      emoji: '🧋',
      tag: 'Serve cute pals cozy boba and baked treats — play chill or rush for a high score!',
      href: 'boba-bakery/'
    },
    {
      id: 'slime-lab',
      name: 'Slime & Potion Lab',
      emoji: '🧪',
      tag: 'Mix squishy slimes and brew silly potions — poke, glitter, and discover new recipes!',
      href: 'slime-lab/'
    },
    {
      id: 'flower-shop',
      name: 'Flower Shop',
      emoji: '🌸',
      tag: 'Grow cozy flowers, harvest a basket, and wrap custom bouquets for visiting pals!',
      href: 'flower-shop/'
    },
    {
      id: 'star-maker',
      name: 'Star Maker',
      emoji: '⭐',
      tag: 'Stargaze, wish on shooting stars, and draw your own glowing constellations!',
      href: 'star-maker/'
    },
    {
      id: 'nail-jewelry-studio',
      name: 'Nail & Jewelry Studio',
      emoji: '💅',
      tag: 'Paint cute nails, add gems and stickers, then string beads, letters, and charms!',
      href: 'nail-jewelry-studio/'
    },
    {
      id: 'snow-globe-maker',
      name: 'Snow Globe Maker',
      emoji: '❄️',
      tag: 'Build a tiny world inside a glass globe, then shake it and watch the snow swirl!',
      href: 'snow-globe-maker/'
    },
    {
      id: 'critter-courier',
      name: 'Critter Courier',
      emoji: '✉️',
      tag: 'Build a cute paper plane with a critter pilot, then fly the mail route through floating rings!',
      href: 'critter-courier/'
    },
    {
      id: 'marble-run',
      name: 'Marble Run Maker',
      emoji: '🔵',
      tag: 'Build a bouncy track of ramps, mushrooms and loops, then drop a marble and watch it roll into the basket!',
      href: 'marble-run/'
    },
    {
      id: 'dance-party',
      name: 'Critter Dance Party',
      emoji: '💃',
      tag: 'Tap the arrows to the beat and boogie with Pip, Nib, Luma and Coco to three happy little songs!',
      href: 'dance-party/'
    },
    {
      id: 'peekaboo-pals',
      name: 'Peekaboo Pals',
      emoji: '🔍',
      tag: 'Little critter pals are playing hide-and-seek! Look behind bushes, barrels and rocks to find them all.',
      href: 'peekaboo-pals/'
    },
    {
      id: 'sweater-studio',
      name: 'Cozy Sweater Studio',
      emoji: '🧶',
      tag: 'Knit cozy holiday sweaters and hats for twelve cute critter pals, then save your favorites in the closet!',
      href: 'sweater-studio/'
    },
    {
      id: 'snowy-pairs',
      name: 'Snowy Pairs',
      emoji: '🃏',
      tag: 'Flip the snowy cards and find the matching pairs of winter critter buddies. How few tries can you do it in?',
      href: 'snowy-pairs/'
    },
    {
      id: 'puddle-pals',
      name: 'Puddle Pals Fishing',
      emoji: '🎣',
      tag: 'Cast your line into a sunny or frosty pond, wait for a nibble, then reel in friendly fish for your Fish Book!',
      href: 'puddle-pals/'
    }
  ];
  function otherGameHref(g){
    if (!g) return '';
    if (g.href) return g.href;
    return g.id ? (String(g.id).replace(/[^a-z0-9-]/gi, '') + '/') : '';
  }
  function drawSwirlPaintThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const sky = ctx.createLinearGradient(0, 0, w, h);
    sky.addColorStop(0, '#7ad7ff'); sky.addColorStop(1, '#c9a8ff');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // paper
    ctx.fillStyle = '#fffef8';
    ctx.fillRect(28, 22, w - 56, h - 44);
    ctx.strokeStyle = '#d7c7ff'; ctx.lineWidth = 3;
    ctx.strokeRect(28, 22, w - 56, h - 44);
    // original swirl strokes in the paint-app colors
    const cols = ['#ff4d6d','#ff9f1c','#ffd60a','#70e000','#00b4d8','#4361ee','#7b2ff7','#f72585'];
    const cx = w * 0.48, cy = h * 0.52;
    cols.forEach((c, i) => {
      ctx.strokeStyle = c; ctx.lineWidth = 7 - i * 0.4; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let t = 0; t < 6.2; t += 0.12){
        const r = 12 + t * (14 + i * 1.1);
        const a = t + i * 0.55;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.72;
        if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
    // soft brush tip
    ctx.fillStyle = '#5d6788';
    ctx.beginPath(); ctx.arc(w - 70, 48, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff9f1c';
    ctx.fillRect(w - 74, 54, 8, 36);
    ctx.fillStyle = '#ff4d6d';
    ctx.beginPath(); ctx.moveTo(w - 74, 90); ctx.lineTo(w - 66, 90); ctx.lineTo(w - 70, 108); ctx.closePath(); ctx.fill();
  }

  function drawBossaBeatThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#1b3a4b'); sky.addColorStop(0.55, '#3d2a5c'); sky.addColorStop(1, '#e07a5f');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // moon
    ctx.fillStyle = '#ffe0a3';
    ctx.beginPath(); ctx.arc(w - 44, 36, 18, 0, 7); ctx.fill();
    // stage
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.78, w * 0.42, 16, 0, 0, 7); ctx.fill();
    // dancing chick, bunny, bird
    const pals = ['#ffd93d','#ffc2d1','#2ec4b6','#ff8fab','#8ac926','#c77dff'];
    pals.forEach((c, i) => {
      const x = 36 + i * ((w - 72) / 5), y = h * 0.62 - (i % 2) * 8;
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill();
      ctx.fillStyle = '#333';
      ctx.beginPath(); ctx.arc(x - 4, y - 3, 2, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 4, y - 3, 2, 0, 7); ctx.fill();
    });
    // mini beat grid
    const cols = ['#ff6b6b','#ffd93d','#6bcb77','#4d96ff'];
    const gx = 28, gy = h - 44, cw = w - 56, ch = 28;
    cols.forEach((c, r) => {
      for (let s = 0; s < 8; s++){
        ctx.fillStyle = ((s + r) % 3 === 0) ? c : 'rgba(255,255,255,0.35)';
        const pw = cw / 8 - 3, ph = ch / 4 - 2;
        ctx.fillRect(gx + s * (cw / 8), gy + r * (ch / 4), pw, ph);
      }
    });
    // floating notes
    ctx.fillStyle = '#ffd60a';
    ctx.font = '18px serif';
    ctx.fillText('♪', w * 0.3, 34);
    ctx.fillText('♫', w * 0.52, 28);
  }
  function drawRubloxThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#7ad7ff'); sky.addColorStop(0.55, '#b8e6ff'); sky.addColorStop(1, '#7dcf6b');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // sun
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath(); ctx.arc(w - 46, 36, 22, 0, 7); ctx.fill();
    // blocky hills
    ctx.fillStyle = '#5fd068';
    ctx.fillRect(0, h * 0.62, w, h * 0.38);
    ctx.fillStyle = '#49b85a';
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
    // house
    ctx.fillStyle = '#ffb3c7';
    ctx.fillRect(42, h * 0.42, 78, 62);
    ctx.fillStyle = '#ff4d5e';
    ctx.beginPath();
    ctx.moveTo(36, h * 0.42); ctx.lineTo(81, h * 0.28); ctx.lineTo(126, h * 0.42); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8d5524';
    ctx.fillRect(70, h * 0.58, 18, 28);
    ctx.fillStyle = '#7cc6ff';
    ctx.fillRect(52, h * 0.5, 16, 16);
    // tree
    ctx.fillStyle = '#8d5524';
    ctx.fillRect(150, h * 0.52, 12, 36);
    ctx.fillStyle = '#2ec27e';
    ctx.beginPath(); ctx.arc(156, h * 0.5, 22, 0, 7); ctx.fill();
    // museum columns
    ctx.fillStyle = '#f2efe6';
    ctx.fillRect(200, h * 0.4, 70, 70);
    ctx.fillStyle = '#3a86ff';
    ctx.fillRect(194, h * 0.36, 82, 12);
    ctx.fillStyle = '#c9ced8';
    ctx.fillRect(210, h * 0.46, 10, 50);
    ctx.fillRect(250, h * 0.46, 10, 50);
    // pal + player
    ctx.fillStyle = '#ff9f1c';
    ctx.beginPath(); ctx.arc(168, h * 0.74, 14, 0, 7); ctx.fill();
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(164, h * 0.72, 2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(172, h * 0.72, 2, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff6fb5';
    ctx.fillRect(230, h * 0.66, 16, 28);
    ctx.beginPath(); ctx.arc(238, h * 0.64, 10, 0, 7); ctx.fill();
  }

  function drawPixelArtThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const sky = ctx.createLinearGradient(0, 0, w, h);
    sky.addColorStop(0, '#7ad7ff'); sky.addColorStop(1, '#ffc2e0');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // pixel canvas card
    const gx = 46, gy = 22, gw = w - 92, gh = h - 44;
    ctx.fillStyle = '#fffef8';
    ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeStyle = '#7b2ff7'; ctx.lineWidth = 3;
    ctx.strokeRect(gx, gy, gw, gh);
    const cols = 12, rows = 8, cw = gw / cols, ch = gh / rows;
    const pix = [
      [0,0,0,0,1,1,1,1,0,0,0,0],
      [0,0,1,1,1,2,2,1,1,1,0,0],
      [0,1,1,2,2,2,2,2,2,1,1,0],
      [1,1,2,2,3,2,2,3,2,2,1,1],
      [1,2,2,2,2,2,2,2,2,2,2,1],
      [0,1,4,2,2,2,2,2,2,4,1,0],
      [0,0,1,1,4,4,4,4,1,1,0,0],
      [0,0,0,1,1,1,1,1,1,0,0,0]
    ];
    const pal = [null, '#7b2ff7', '#ff8fab', '#22223b', '#70e000'];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++){
      const c = pal[pix[y][x]];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(gx + x * cw, gy + y * ch, cw, ch);
    }
    // faint grid
    ctx.strokeStyle = 'rgba(40,40,60,0.15)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= cols; i++){ ctx.moveTo(gx + i * cw, gy); ctx.lineTo(gx + i * cw, gy + gh); }
    for (let i = 0; i <= rows; i++){ ctx.moveTo(gx, gy + i * ch); ctx.lineTo(gx + gw, gy + i * ch); }
    ctx.stroke();
    // little pencil
    ctx.fillStyle = '#ff9f1c';
    ctx.fillRect(w - 58, 36, 8, 28);
    ctx.fillStyle = '#ff4d6d';
    ctx.beginPath(); ctx.moveTo(w - 58, 64); ctx.lineTo(w - 50, 64); ctx.lineTo(w - 54, 78); ctx.closePath(); ctx.fill();
  }
  function drawStickerStudioThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#9be7ff'); sky.addColorStop(0.55, '#ffe6f0'); sky.addColorStop(1, '#b8f2c0');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // sun
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath(); ctx.arc(w - 40, 32, 18, 0, 7); ctx.fill();
    // rainbow
    const cols = ['#ff6b6b','#ffd93d','#6bcb77','#4d96ff','#c77dff'];
    cols.forEach((c, i) => {
      ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(w * 0.28, h * 0.72, 54 - i * 6, Math.PI, 0);
      ctx.stroke();
    });
    // meadow
    ctx.fillStyle = '#7dcf6b';
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
    // girl pal
    ctx.fillStyle = '#ffb4d0';
    ctx.beginPath(); ctx.arc(w * 0.62, h * 0.5, 16, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff8fab';
    ctx.fillRect(w * 0.62 - 12, h * 0.58, 24, 28);
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath(); ctx.moveTo(w * 0.62 - 10, h * 0.38); ctx.lineTo(w * 0.62, h * 0.28); ctx.lineTo(w * 0.62 + 10, h * 0.38); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(w * 0.62 - 5, h * 0.48, 2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.62 + 5, h * 0.48, 2, 0, 7); ctx.fill();
    // cat pal
    ctx.fillStyle = '#ffc2a8';
    ctx.beginPath(); ctx.arc(w * 0.78, h * 0.66, 12, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(w * 0.78 - 10, h * 0.58); ctx.lineTo(w * 0.78 - 4, h * 0.62); ctx.lineTo(w * 0.78 - 8, h * 0.68); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(w * 0.78 + 10, h * 0.58); ctx.lineTo(w * 0.78 + 4, h * 0.62); ctx.lineTo(w * 0.78 + 8, h * 0.68); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(w * 0.78 - 4, h * 0.64, 1.6, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.78 + 4, h * 0.64, 1.6, 0, 7); ctx.fill();
    // stickers
    ctx.fillStyle = '#ff4d6d';
    ctx.beginPath(); ctx.arc(w * 0.18, h * 0.28, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath();
    const sx = w * 0.46, sy = 28;
    ctx.moveTo(sx, sy - 8);
    for (let i = 1; i < 5; i++){
      const a = -Math.PI / 2 + i * Math.PI * 0.8;
      ctx.lineTo(sx + Math.cos(a) * 8, sy + Math.sin(a) * 8);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(w * 0.34, 34, 10, 0, 7); ctx.arc(w * 0.34 + 10, 36, 8, 0, 7); ctx.fill();
  }

  function drawComicMakerThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    ctx.fillStyle = '#f4efe4'; ctx.fillRect(0, 0, w, h);
    // title banner
    ctx.fillStyle = '#111'; ctx.fillRect(10, 8, w - 20, 28);
    ctx.fillStyle = '#ffd60a'; ctx.fillRect(13, 11, w - 26, 22);
    ctx.fillStyle = '#111'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('MY COMIC', w / 2, 22);
    const gap = 8, cols = 3, pw = (w - 20 - gap * 2) / 3, ph = h - 48;
    const bgs = ['#7ad7ff', '#ffd3e8', '#141a3a'];
    for (let i = 0; i < 3; i++){
      const x = 10 + i * (pw + gap), y = 42;
      ctx.fillStyle = bgs[i]; ctx.fillRect(x, y, pw, ph);
      ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.strokeRect(x, y, pw, ph);
    }
    // girl
    ctx.fillStyle = '#ffe0c2'; ctx.beginPath(); ctx.arc(10 + pw * 0.5, 42 + ph * 0.45, 12, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff6fb5'; ctx.fillRect(10 + pw * 0.5 - 8, 42 + ph * 0.52, 16, 16);
    // cat
    const cx = 10 + pw + gap + pw * 0.5, cy = 42 + ph * 0.48;
    ctx.fillStyle = '#ff9f1c'; ctx.beginPath(); ctx.arc(cx, cy, 11, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - 10, cy - 6); ctx.lineTo(cx - 5, cy - 16); ctx.lineTo(cx - 1, cy - 5); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 10, cy - 6); ctx.lineTo(cx + 5, cy - 16); ctx.lineTo(cx + 1, cy - 5); ctx.fill();
    // speech
    const sx = 10 + 2 * (pw + gap) + pw * 0.5, sy = 42 + ph * 0.38;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(sx, sy, 22, 12, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#111'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#111'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('POW!', sx, sy);
  }
  function drawBobaBakeryThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#ffd6e8'); sky.addColorStop(0.5, '#fff0c9'); sky.addColorStop(1, '#c9f0ff');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // wall + counter
    ctx.fillStyle = '#ffe5d9'; ctx.fillRect(0, 0, w, h * 0.62);
    ctx.fillStyle = '#d4a373'; ctx.fillRect(0, h * 0.68, w, h * 0.32);
    ctx.fillStyle = '#b08968'; ctx.fillRect(0, h * 0.68, w, 10);
    // window
    ctx.fillStyle = '#bde0fe'; ctx.fillRect(16, 16, 56, 44);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeRect(16, 16, 56, 44);
    // fairy lights
    ctx.strokeStyle = '#5d3a4a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(10, 12); ctx.quadraticCurveTo(w / 2, 28, w - 10, 12); ctx.stroke();
    ['#ff6b6b','#ffd60a','#6bcb77','#4d96ff','#c77dff'].forEach((c, i) => {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(20 + i * (w - 40) / 4, 16 + (i % 2) * 6, 4, 0, 7); ctx.fill();
    });
    // customer chick
    ctx.fillStyle = '#ffd93d';
    ctx.beginPath(); ctx.arc(w * 0.28, h * 0.58, 18, 0, 7); ctx.fill();
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(w * 0.28 - 6, h * 0.56, 2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.28 + 6, h * 0.56, 2, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff9f1c';
    ctx.beginPath(); ctx.moveTo(w * 0.28 + 16, h * 0.58); ctx.lineTo(w * 0.28 + 26, h * 0.6); ctx.lineTo(w * 0.28 + 16, h * 0.64); ctx.closePath(); ctx.fill();
    // boba cup
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.beginPath(); ctx.moveTo(w * 0.62 - 14, h * 0.42); ctx.lineTo(w * 0.62 + 14, h * 0.42); ctx.lineTo(w * 0.62 + 11, h * 0.68); ctx.lineTo(w * 0.62 - 11, h * 0.68); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c0894f';
    ctx.beginPath(); ctx.moveTo(w * 0.62 - 12, h * 0.5); ctx.lineTo(w * 0.62 + 12, h * 0.5); ctx.lineTo(w * 0.62 + 10, h * 0.66); ctx.lineTo(w * 0.62 - 10, h * 0.66); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3d2a1f';
    ctx.beginPath(); ctx.arc(w * 0.62 - 4, h * 0.6, 3, 0, 7); ctx.arc(w * 0.62 + 4, h * 0.62, 3, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(w * 0.62 + 6, h * 0.34, 3, 22);
    // cupcake
    ctx.fillStyle = '#c0894f';
    ctx.beginPath(); ctx.moveTo(w * 0.82 - 12, h * 0.56); ctx.lineTo(w * 0.82 + 12, h * 0.56); ctx.lineTo(w * 0.82 + 8, h * 0.7); ctx.lineTo(w * 0.82 - 8, h * 0.7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff8fab';
    ctx.beginPath(); ctx.arc(w * 0.82 - 6, h * 0.52, 7, 0, 7); ctx.arc(w * 0.82, h * 0.48, 8, 0, 7); ctx.arc(w * 0.82 + 6, h * 0.52, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff4d6d';
    ctx.beginPath(); ctx.arc(w * 0.82, h * 0.42, 4, 0, 7); ctx.fill();
  }

  function drawSlimeLabThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#d4f8e8'); sky.addColorStop(0.55, '#c9b6ff'); sky.addColorStop(1, '#ffc2e2');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // shelf
    ctx.fillStyle = '#8d5524'; ctx.fillRect(0, h * 0.78, w, 14);
    ctx.fillStyle = '#6b3f1a'; ctx.fillRect(0, h * 0.86, w, h * 0.14);
    // cauldron
    const cx = w * 0.38, cy = h * 0.62, rw = 46, rh = 30;
    ctx.fillStyle = '#1b1b22';
    ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7ae582';
    ctx.beginPath(); ctx.ellipse(cx, cy - 16, 34, 12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx - 10, cy - 28, 5, 0, 7); ctx.arc(cx + 6, cy - 36, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff6b9d';
    ctx.beginPath(); ctx.arc(cx + 14, cy - 22, 4, 0, 7); ctx.fill();
    // slime jar
    const jx = w * 0.74, jy = h * 0.52;
    ctx.fillStyle = 'rgba(180,230,255,.5)';
    ctx.beginPath();
    ctx.moveTo(jx - 28, jy);
    ctx.lineTo(jx + 28, jy);
    ctx.lineTo(jx + 22, jy + 46);
    ctx.lineTo(jx - 22, jy + 46);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(80,120,160,.5)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ff6b9d';
    ctx.beginPath(); ctx.ellipse(jx, jy + 8, 26, 20, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath(); ctx.ellipse(jx - 8, jy, 8, 4, -0.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd6ef'; ctx.fillRect(jx - 32, jy - 10, 64, 10);
    ctx.fillStyle = '#ff9f1c'; ctx.fillRect(jx - 20, jy - 16, 40, 8);
    // sparkles
    ctx.fillStyle = '#ffe066';
    ctx.beginPath(); ctx.arc(w * 0.18, h * 0.22, 3, 0, 7); ctx.arc(w * 0.88, h * 0.28, 3, 0, 7); ctx.fill();
  }
  function drawFlowerShopThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#c9f0ff'); sky.addColorStop(0.5, '#fff0c9'); sky.addColorStop(1, '#d8f3dc');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // shop wall
    ctx.fillStyle = '#ffe5d9'; ctx.fillRect(0, 0, w, h * 0.62);
    ctx.fillStyle = '#d4a373'; ctx.fillRect(0, h * 0.68, w, h * 0.32);
    ctx.fillStyle = '#b08968'; ctx.fillRect(0, h * 0.68, w, 10);
    // awning
    const cols = ['#ff8fab','#fff0c9','#bde0fe','#ff8fab','#fff0c9'];
    cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(12 + i * 22, 10, 22, 28); });
    // fairy lights
    ctx.strokeStyle = '#5d3a4a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(10, 44); ctx.quadraticCurveTo(w / 2, 58, w - 10, 44); ctx.stroke();
    ['#ff6b6b','#ffd60a','#6bcb77','#4d96ff','#c77dff'].forEach((c, i) => {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(24 + i * (w - 48) / 4, 48 + (i % 2) * 5, 4, 0, 7); ctx.fill();
    });
    // chick pal
    ctx.fillStyle = '#ffd93d';
    ctx.beginPath(); ctx.arc(w * 0.26, h * 0.6, 16, 0, 7); ctx.fill();
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(w * 0.26 - 5, h * 0.58, 2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.26 + 5, h * 0.58, 2, 0, 7); ctx.fill();
    // pots + blooms
    function pot(x, col){
      ctx.fillStyle = '#d4a373';
      ctx.beginPath(); ctx.moveTo(x - 12, h * 0.78); ctx.lineTo(x + 12, h * 0.78); ctx.lineTo(x + 8, h * 0.92); ctx.lineTo(x - 8, h * 0.92); ctx.closePath(); ctx.fill();
      ctx.fillStyle = col;
      for (let i = 0; i < 6; i++){
        const a = i * Math.PI / 3;
        ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 7, h * 0.7 + Math.sin(a) * 7, 4, 6, a, 0, 7); ctx.fill();
      }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, h * 0.7, 3, 0, 7); ctx.fill();
    }
    pot(w * 0.55, '#ffd60a');
    pot(w * 0.72, '#ff6b9d');
    pot(w * 0.88, '#c77dff');
  }

  function drawStarMakerThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#05071a'); sky.addColorStop(0.55, '#1a1340'); sky.addColorStop(1, '#2a1b6b');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // moon
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(w * 0.82, h * 0.22, 18, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a1340';
    ctx.beginPath(); ctx.arc(w * 0.76, h * 0.20, 14, 0, 7); ctx.fill();
    // constellation lines
    const pts = [[0.18,0.62],[0.32,0.4],[0.48,0.5],[0.62,0.28],[0.78,0.46]];
    ctx.strokeStyle = 'rgba(255,224,102,.85)'; ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach((p, i) => { const x=p[0]*w, y=p[1]*h; i ? ctx.lineTo(x,y) : ctx.moveTo(x,y); });
    ctx.stroke();
    ctx.fillStyle = '#fff8e7';
    pts.forEach(p => { ctx.beginPath(); ctx.arc(p[0]*w, p[1]*h, 4, 0, 7); ctx.fill(); });
    // shooting star
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(w*0.22, h*0.18); ctx.lineTo(w*0.38, h*0.28); ctx.stroke();
    ctx.beginPath(); ctx.arc(w*0.38, h*0.28, 3, 0, 7); ctx.fill();
  }
  function drawNailJewelryThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#ffe5f1'); sky.addColorStop(1, '#e0f0ff');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // vanity
    ctx.fillStyle = '#f7d6c8'; ctx.fillRect(0, h * 0.78, w, h * 0.22);
    ctx.fillStyle = '#e8c4b8'; ctx.fillRect(0, h * 0.78, w, 8);
    // hand / nails
    ctx.fillStyle = '#f6c7b6';
    ctx.beginPath(); ctx.ellipse(w * 0.34, h * 0.72, 54, 28, 0, 0, 7); ctx.fill();
    const cols = ['#ff8fab', '#c77dff', '#ffd60a', '#7ad7ff', '#ff4d6d'];
    function nail(x, y, c, ang){
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang || 0);
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(0, 0, 8, 14, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.ellipse(-2, -5, 2, 4, -0.3, 0, 7); ctx.fill();
      ctx.restore();
    }
    nail(w * 0.18, h * 0.42, cols[0], -0.2);
    nail(w * 0.28, h * 0.32, cols[1], -0.08);
    nail(w * 0.39, h * 0.28, cols[2], 0);
    nail(w * 0.5, h * 0.34, cols[3], 0.1);
    nail(w * 0.62, h * 0.52, cols[4], 0.7);
    // fingers hint
    ctx.strokeStyle = '#f0b09a'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    [[w*0.18,h*0.62,w*0.18,h*0.48],[w*0.28,h*0.6,w*0.28,h*0.38],[w*0.39,h*0.6,w*0.39,h*0.34],[w*0.5,h*0.62,w*0.5,h*0.4]].forEach(p => {
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); ctx.stroke();
    });
    // bracelet + ring
    ctx.strokeStyle = '#f4d35e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(w * 0.84, h * 0.42, 28, 16, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = '#7b2ff7';
    ctx.beginPath(); ctx.moveTo(w * 0.84, h * 0.22); ctx.lineTo(w * 0.9, h * 0.34); ctx.lineTo(w * 0.84, h * 0.4); ctx.lineTo(w * 0.78, h * 0.34); ctx.closePath(); ctx.fill();
    const beads = ['#ff8fab','#ffd60a','#7ad7ff','#fffef8','#c77dff'];
    beads.forEach((c, i) => {
      const t = i / 4;
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(w * 0.7 + t * 50, h * 0.78 - Math.sin(t * Math.PI) * 18, 6, 0, 7); ctx.fill();
    });
  }

  function drawSnowGlobeThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#dff0ff'); bg.addColorStop(1, '#f3e6ff');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.44, r = Math.min(w, h) * 0.36;
    // base
    ctx.fillStyle = '#9a6234';
    ctx.beginPath(); ctx.moveTo(cx - r * 0.7, cy + r * 0.86); ctx.lineTo(cx + r * 0.7, cy + r * 0.86); ctx.lineTo(cx + r * 0.9, h * 0.96); ctx.lineTo(cx - r * 0.9, h * 0.96); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff8e0'; ctx.fillRect(cx - r * 0.45, h * 0.88, r * 0.9, h * 0.06);
    // globe interior
    const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
    sky.addColorStop(0, '#0a1240'); sky.addColorStop(1, '#4660b8');
    ctx.fillStyle = sky; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    // mound
    ctx.fillStyle = '#f4f9ff';
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.82, r * 0.92, r * 0.34, 0, Math.PI, 0, true); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0.12 * Math.PI, 0.88 * Math.PI); ctx.lineTo(cx - r * 0.8, cy + r * 0.45); ctx.lineTo(cx + r * 0.8, cy + r * 0.45); ctx.closePath(); ctx.fill();
    // pine trees
    function pine(x, y, s){
      ctx.fillStyle = '#2a9a60';
      ctx.beginPath(); ctx.moveTo(x - 12 * s, y); ctx.lineTo(x + 12 * s, y); ctx.lineTo(x, y - 26 * s); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 9 * s, y - 16 * s); ctx.lineTo(x + 9 * s, y - 16 * s); ctx.lineTo(x, y - 38 * s); ctx.closePath(); ctx.fill();
    }
    pine(cx - r * 0.5, cy + r * 0.5, 1.1); pine(cx + r * 0.52, cy + r * 0.52, 0.9);
    // snowman
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx, cy + r * 0.42, 15, 0, 7); ctx.arc(cx, cy + r * 0.12, 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff8c42'; ctx.fillRect(cx, cy + r * 0.1, 8, 3);
    ctx.fillStyle = '#25305a'; ctx.fillRect(cx - 8, cy - r * 0.06, 16, 6);
    // flakes
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 18; i++){
      const a = i * 2.4, d = (0.15 + (i * 37 % 70) / 100) * r * 0.9;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7 - r * 0.1, 1.6 + (i % 3) * 0.6, 0, 7); ctx.fill();
    }
    // glass
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, r - 10, Math.PI * 1.1, Math.PI * 1.34); ctx.stroke();
  }
  function drawCritterCourierThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#7ec8ff'); sky.addColorStop(1, '#fff1d6');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // sun
    ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(w * 0.84, h * 0.2, h * 0.11, 0, 7); ctx.fill();
    // clouds
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    [[0.18, 0.22], [0.62, 0.12]].forEach(c => {
      const x = w * c[0], y = h * c[1];
      ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.arc(x + 16, y - 8, 18, 0, 7); ctx.arc(x + 36, y, 13, 0, 7); ctx.fill();
    });
    // hills
    ctx.fillStyle = '#8fd694';
    ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, h * 0.86);
    ctx.quadraticCurveTo(w * 0.3, h * 0.72, w * 0.55, h * 0.86); ctx.quadraticCurveTo(w * 0.8, h * 0.96, w, h * 0.8); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
    // rings
    [[0.72, 0.5, 1], [0.9, 0.3, 0.7]].forEach(r => {
      const x = w * r[0], y = h * r[1], rad = h * 0.2 * r[2];
      ctx.strokeStyle = '#ff7a59'; ctx.lineWidth = 7 * r[2];
      ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5 * r[2];
      ctx.beginPath(); ctx.arc(x, y, rad, 0.2, 2.4); ctx.stroke();
    });
    // sparkle trail
    ctx.fillStyle = '#fff7b0';
    for (let i = 0; i < 7; i++){
      const x = w * (0.16 + i * 0.045), y = h * (0.7 - i * 0.02);
      ctx.beginPath(); ctx.arc(x, y, 3.2 - i * 0.25, 0, 7); ctx.fill();
    }
    // paper plane
    const px = w * 0.43, py = h * 0.58;
    ctx.fillStyle = '#7cc8ff';
    ctx.beginPath(); ctx.moveTo(px + 52, py); ctx.lineTo(px - 38, py - 22); ctx.lineTo(px - 22, py); ctx.lineTo(px - 38, py + 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe066';
    ctx.beginPath(); ctx.moveTo(px + 52, py); ctx.lineTo(px - 22, py); ctx.lineTo(px - 38, py + 20); ctx.lineTo(px - 10, py + 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,60,.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(px + 52, py); ctx.lineTo(px - 38, py - 22); ctx.lineTo(px - 22, py); ctx.lineTo(px - 38, py + 20); ctx.closePath(); ctx.stroke();
    // bear pilot
    ctx.fillStyle = '#b57a4b';
    ctx.beginPath(); ctx.arc(px - 8, py - 20, 11, 0, 7); ctx.arc(px - 17, py - 29, 4.5, 0, 7); ctx.arc(px + 1, py - 29, 4.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a5a3b'; ctx.beginPath(); ctx.arc(px - 8, py - 23, 11, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#bfe9ff'; ctx.beginPath(); ctx.arc(px - 13, py - 21, 4, 0, 7); ctx.arc(px - 3, py - 21, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(px - 13, py - 21, 1.5, 0, 7); ctx.arc(px - 3, py - 21, 1.5, 0, 7); ctx.fill();
    // scarf
    ctx.strokeStyle = '#ff5d73'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(px - 16, py - 10); ctx.quadraticCurveTo(px - 32, py - 16, px - 44, py - 8); ctx.stroke();
  }
  function drawMarbleRunThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#d9f7f1'); bg.addColorStop(1, '#efe3ff');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    // peg holes
    ctx.fillStyle = 'rgba(80,70,120,.16)';
    for (let y = 12; y < h; y += 22) for (let x = 12 + ((y / 22) % 2) * 11; x < w; x += 22){ ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 7); ctx.fill(); }
    // ramps (zig-zag staircase)
    const ramps = [[0.08, 0.14, 0.34, 0.34], [0.34, 0.36, 0.14, 0.54], [0.14, 0.56, 0.4, 0.74]];
    ctx.lineCap = 'round';
    ramps.forEach(r => {
      ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(w * r[0], h * r[1] + 4); ctx.lineTo(w * r[2], h * r[3] + 4); ctx.stroke();
      ctx.strokeStyle = '#ffa24d'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(w * r[0], h * r[1]); ctx.lineTo(w * r[2], h * r[3]); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(w * r[0], h * r[1] - 2); ctx.lineTo(w * r[2], h * r[3] - 2); ctx.stroke();
    });
    // rainbow loop
    const lx = w * 0.7, ly = h * 0.32, lr = h * 0.17;
    ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#b197fc'].forEach((c, i) => {
      ctx.strokeStyle = c; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(lx, ly, lr, (i / 6) * Math.PI * 2, ((i + 0.85) / 6) * Math.PI * 2); ctx.stroke();
    });
    // mushroom
    const mx = w * 0.68, my = h * 0.68;
    ctx.fillStyle = '#fff4dc'; ctx.fillRect(mx - 5, my, 10, 15);
    ctx.fillStyle = '#ff5d73'; ctx.beginPath(); ctx.arc(mx, my, 17, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    [[-7, -5, 3], [4, -9, 3.4], [9, -3, 2.4]].forEach(d => { ctx.beginPath(); ctx.arc(mx + d[0], my + d[1], d[2], 0, 7); ctx.fill(); });
    // stars
    ctx.fillStyle = '#ffd23f';
    [[0.5, 0.2, 9], [0.28, 0.46, 8]].forEach(st => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? st[2] * 0.45 : st[2]; ctx.lineTo(w * st[0] + Math.cos(a) * q, h * st[1] + Math.sin(a) * q); }
      ctx.closePath(); ctx.fill();
    });
    // basket
    const bx = w * 0.42, by = h * 0.86;
    ctx.fillStyle = '#c98a52';
    ctx.beginPath(); ctx.moveTo(bx - 34, by); ctx.lineTo(bx + 34, by); ctx.lineTo(bx + 27, h); ctx.lineTo(bx - 27, h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e0a86a'; ctx.fillRect(bx - 38, by - 4, 76, 7);
    // marble
    const px = w * 0.2, py = h * 0.37;
    const mg = ctx.createRadialGradient(px - 3, py - 3, 1, px, py, 11);
    mg.addColorStop(0, '#8fd0ff'); mg.addColorStop(1, '#2b6fe0');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(px, py, 11, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(px - 8, py + 2); ctx.quadraticCurveTo(px, py - 8, px + 8, py - 1); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(px - 4, py - 5, 2.6, 0, 7); ctx.fill();
  }
  function drawDanceThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#3a1c71'); bg.addColorStop(0.65, '#8a3ee0'); bg.addColorStop(1, '#ff7ac0');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    // spotlight beams
    ['#ff8fc7', '#7ae0ff', '#ffe27a'].forEach((c, i) => {
      ctx.globalAlpha = 0.2; ctx.fillStyle = c;
      const x = w * (0.2 + i * 0.3);
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - 26 + (i - 1) * 14, h); ctx.lineTo(x + 26 + (i - 1) * 14, h); ctx.closePath(); ctx.fill();
    });
    ctx.globalAlpha = 1;
    // disco floor
    const fy = h * 0.66, cols = 10, tw = w / cols, th = (h - fy) / 3;
    for (let r = 0; r < 3; r++) for (let q = 0; q < cols; q++){
      ctx.fillStyle = (q + r) % 3 === 0 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.12)';
      ctx.fillRect(q * tw + 1, fy + r * th + 1, tw - 2, th - 2);
    }
    // mirror ball
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, h * 0.1); ctx.stroke();
    const mg = ctx.createRadialGradient(w * 0.5 - 3, h * 0.17 - 3, 1, w * 0.5, h * 0.17, 14);
    mg.addColorStop(0, '#fff'); mg.addColorStop(1, '#9db4ff');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.17, 14, 0, 7); ctx.fill();
    // falling hearts in lanes
    const lc = ['#ff5d9e', '#34c7ee', '#f2c230', '#46d36b'];
    [[0, 0.3], [1, 0.46], [2, 0.36], [3, 0.52]].forEach(n => {
      const x = w * (0.32 + n[0] * 0.12), y = h * n[1];
      ctx.fillStyle = lc[n[0]]; ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x + 5, y); ctx.lineTo(x - 2, y - 5); ctx.lineTo(x - 2, y + 5); ctx.closePath(); ctx.fill();
    });
    // dancing critters
    function critter(cx, cy, s, col, ear, arm){
      ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(cx, cy + 2, s * 0.5, s * 0.12, 0, 0, 7); ctx.fill();
      ctx.fillStyle = col;
      if (ear === 'bunny'){ ctx.beginPath(); ctx.ellipse(cx - s * 0.2, cy - s * 1.35, s * 0.11, s * 0.3, -0.15, 0, 7); ctx.ellipse(cx + s * 0.2, cy - s * 1.35, s * 0.11, s * 0.3, 0.15, 0, 7); ctx.fill(); }
      if (ear === 'kitty'){ ctx.beginPath(); ctx.moveTo(cx - s * 0.4, cy - s * 1); ctx.lineTo(cx - s * 0.1, cy - s * 1.02); ctx.lineTo(cx - s * 0.36, cy - s * 1.4); ctx.moveTo(cx + s * 0.4, cy - s * 1); ctx.lineTo(cx + s * 0.1, cy - s * 1.02); ctx.lineTo(cx + s * 0.36, cy - s * 1.4); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(cx, cy - s * 0.55, s * 0.5, s * 0.52, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx - s * 0.52, cy - s * (0.62 + arm), s * 0.1, s * 0.22, -0.5, 0, 7); ctx.ellipse(cx + s * 0.52, cy - s * (0.62 + (0.3 - arm)), s * 0.1, s * 0.22, 0.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#3a2d4a'; ctx.beginPath(); ctx.arc(cx - s * 0.17, cy - s * 0.66, s * 0.055, 0, 7); ctx.arc(cx + s * 0.17, cy - s * 0.66, s * 0.055, 0, 7); ctx.fill();
      ctx.strokeStyle = '#3a2d4a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx, cy - s * 0.5, s * 0.1, 0.1, Math.PI - 0.1); ctx.stroke();
      ctx.fillStyle = 'rgba(255,111,181,.55)'; ctx.beginPath(); ctx.ellipse(cx - s * 0.3, cy - s * 0.54, s * 0.07, s * 0.045, 0, 0, 7); ctx.ellipse(cx + s * 0.3, cy - s * 0.54, s * 0.07, s * 0.045, 0, 0, 7); ctx.fill();
    }
    critter(w * 0.16, h * 0.92, h * 0.3, '#ffd93d', 'chick', 0.25);
    critter(w * 0.84, h * 0.92, h * 0.3, '#ffc2d1', 'bunny', 0.05);
    critter(w * 0.3, h * 0.82, h * 0.2, '#ff8fab', 'kitty', 0.15);
    critter(w * 0.7, h * 0.82, h * 0.2, '#2ec4b6', 'bird', 0.2);
    // sparkle notes
    ctx.fillStyle = '#fff27a'; ctx.font = 'bold ' + Math.round(h * 0.13) + 'px sans-serif';
    ctx.fillText('♪', w * 0.06, h * 0.3); ctx.fillText('♫', w * 0.9, h * 0.26);
  }
  function drawPeekabooThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#8fdcff'); sky.addColorStop(0.5, '#e8f9ff'); sky.addColorStop(0.5, '#7ed957'); sky.addColorStop(1, '#4fb840');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // sun + cloud
    ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(w * 0.85, h * 0.18, h * 0.1, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(w * 0.22, h * 0.18, h * 0.07, 0, 7); ctx.arc(w * 0.29, h * 0.15, h * 0.09, 0, 7); ctx.arc(w * 0.37, h * 0.19, h * 0.065, 0, 7); ctx.fill();
    // fence
    ctx.fillStyle = '#fffaf0';
    for (let x = 4; x < w; x += 22){ ctx.fillRect(x, h * 0.4, 16, h * 0.18); }
    // peeking pals behind bushes / barrel
    function pal(cx, cy, r, col, ear){
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
      if (ear === 'bunny'){ ctx.beginPath(); ctx.ellipse(cx - r * 0.5, cy - r * 1.3, r * 0.25, r * 0.7, 0, 0, 7); ctx.ellipse(cx + r * 0.5, cy - r * 1.3, r * 0.25, r * 0.7, 0, 0, 7); ctx.fill(); }
      if (ear === 'cat'){ ctx.beginPath(); ctx.moveTo(cx - r, cy - r * 0.3); ctx.lineTo(cx - r * 0.6, cy - r * 1.3); ctx.lineTo(cx - r * 0.1, cy - r * 0.8); ctx.moveTo(cx + r, cy - r * 0.3); ctx.lineTo(cx + r * 0.6, cy - r * 1.3); ctx.lineTo(cx + r * 0.1, cy - r * 0.8); ctx.fill(); }
      ctx.fillStyle = '#3a2d4a'; ctx.beginPath(); ctx.arc(cx - r * 0.35, cy - r * 0.05, r * 0.14, 0, 7); ctx.arc(cx + r * 0.35, cy - r * 0.05, r * 0.14, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,111,181,.55)'; ctx.beginPath(); ctx.arc(cx - r * 0.62, cy + r * 0.25, r * 0.16, 0, 7); ctx.arc(cx + r * 0.62, cy + r * 0.25, r * 0.16, 0, 7); ctx.fill();
    }
    pal(w * 0.2, h * 0.58, h * 0.1, '#ffd93d', '');
    pal(w * 0.52, h * 0.52, h * 0.09, '#ffc2d1', 'bunny');
    pal(w * 0.83, h * 0.66, h * 0.09, '#ff9f68', 'cat');
    // bushes and a barrel in front
    function bush(cx, cy, r){
      ctx.fillStyle = '#2f8f3f'; ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.3, r * 1.3, r * 0.7, 0, 0, 7); ctx.fill();
      ['#44b84f', '#52c85c', '#44b84f'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx + (i - 1) * r * 0.8, cy - (i === 1 ? r * 0.25 : 0), r * (i === 1 ? 0.95 : 0.75), 0, 7); ctx.fill(); });
      ctx.fillStyle = '#ff6f91'; ctx.beginPath(); ctx.arc(cx - r * 0.5, cy, 3, 0, 7); ctx.arc(cx + r * 0.6, cy - r * 0.2, 3, 0, 7); ctx.fill();
    }
    bush(w * 0.2, h * 0.8, h * 0.17);
    ctx.fillStyle = '#b5733a'; ctx.fillRect(w * 0.45, h * 0.62, w * 0.14, h * 0.3);
    ctx.fillStyle = '#7d8695'; ctx.fillRect(w * 0.45, h * 0.7, w * 0.14, 5); ctx.fillRect(w * 0.45, h * 0.84, w * 0.14, 5);
    bush(w * 0.83, h * 0.86, h * 0.16);
    // magnifier
    const mx = w * 0.66, my = h * 0.4, mr = h * 0.15;
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ff7eb3'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#8b5a33'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(mx + mr * 0.72, my + mr * 0.72); ctx.lineTo(mx + mr * 1.5, my + mr * 1.5); ctx.stroke();
  }
  function drawSweaterThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#2b4c8c'); bg.addColorStop(1, '#5b7fd1');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    // twinkly lights
    ['#ff5d73', '#ffe066', '#6fe3a0', '#7ac7ff', '#ff9ff3'].forEach((c, i) => { for (let x = 16 + i * 30; x < w; x += 150){ ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, 14, 5, 7, 0, 0, 7); ctx.fill(); } });
    ctx.fillStyle = '#c98b5b'; ctx.fillRect(0, h * 0.8, w, h * 0.2);
    // three sweaters on a line
    ctx.strokeStyle = '#ffe9c7'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, h * 0.24); ctx.quadraticCurveTo(w / 2, h * 0.34, w, h * 0.24); ctx.stroke();
    const sweater = (cx, cy, s, col, acc, pat) => {
      ctx.fillStyle = col; ctx.beginPath();
      ctx.moveTo(cx - s * 0.3, cy); ctx.lineTo(cx - s * 0.1, cy - s * 0.08); ctx.lineTo(cx + s * 0.1, cy - s * 0.08); ctx.lineTo(cx + s * 0.3, cy);
      ctx.lineTo(cx + s * 0.48, cy + s * 0.35); ctx.lineTo(cx + s * 0.34, cy + s * 0.42); ctx.lineTo(cx + s * 0.27, cy + s * 0.22); ctx.lineTo(cx + s * 0.27, cy + s * 0.7);
      ctx.lineTo(cx - s * 0.27, cy + s * 0.7); ctx.lineTo(cx - s * 0.27, cy + s * 0.22); ctx.lineTo(cx - s * 0.34, cy + s * 0.42); ctx.lineTo(cx - s * 0.48, cy + s * 0.35); ctx.closePath(); ctx.fill();
      ctx.fillStyle = acc; ctx.fillRect(cx - s * 0.27, cy + s * 0.62, s * 0.54, s * 0.08);
      for (let r = 0; r < 2; r++) for (let q = -1; q <= 1; q++){
        const x = cx + q * s * 0.15, y = cy + s * (0.2 + r * 0.2);
        ctx.fillStyle = acc; ctx.beginPath();
        if (pat === 'dot') ctx.arc(x, y, s * 0.035, 0, 7); else { ctx.moveTo(x, y - s * 0.06); ctx.lineTo(x + s * 0.05, y + s * 0.04); ctx.lineTo(x - s * 0.05, y + s * 0.04); ctx.closePath(); }
        ctx.fill();
      }
    };
    sweater(w * 0.2, h * 0.3, h * 0.5, '#e94b5b', '#fff', 'dot');
    sweater(w * 0.8, h * 0.3, h * 0.5, '#9b6bd6', '#ffe066', 'dot');
    // bunny in a green sweater
    const bx = w * 0.5, by = h * 0.92, s = h * 0.3;
    ctx.fillStyle = '#3f9e6a'; ctx.beginPath(); ctx.ellipse(bx, by - s * 0.5, s * 0.5, s * 0.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; for (let q = -1; q <= 1; q++){ ctx.beginPath(); ctx.moveTo(bx + q * s * 0.22, by - s * 0.7); ctx.lineTo(bx + q * s * 0.22 + s * 0.08, by - s * 0.55); ctx.lineTo(bx + q * s * 0.22 - s * 0.08, by - s * 0.55); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#ffd6e0';
    ctx.beginPath(); ctx.ellipse(bx - s * 0.18, by - s * 1.75, s * 0.11, s * 0.34, -0.15, 0, 7); ctx.ellipse(bx + s * 0.18, by - s * 1.75, s * 0.11, s * 0.34, 0.15, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(bx, by - s * 1.25, s * 0.42, 0, 7); ctx.fill();
    ctx.fillStyle = '#e94b5b'; ctx.beginPath(); ctx.ellipse(bx, by - s * 1.42, s * 0.42, s * 0.3, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(bx - s * 0.43, by - s * 1.47, s * 0.86, s * 0.1); ctx.beginPath(); ctx.arc(bx, by - s * 1.75, s * 0.09, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a2d4a'; ctx.beginPath(); ctx.arc(bx - s * 0.15, by - s * 1.22, s * 0.05, 0, 7); ctx.arc(bx + s * 0.15, by - s * 1.22, s * 0.05, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,111,181,.6)'; ctx.beginPath(); ctx.arc(bx - s * 0.26, by - s * 1.1, s * 0.06, 0, 7); ctx.arc(bx + s * 0.26, by - s * 1.1, s * 0.06, 0, 7); ctx.fill();
    // snowflakes
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    [[0.08, 0.6], [0.92, 0.62], [0.35, 0.12], [0.66, 0.1]].forEach(p => { const x = w * p[0], y = h * p[1]; for (let i = 0; i < 3; i++){ const a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 6, y - Math.sin(a) * 6); ctx.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6); ctx.stroke(); } });
  }
  function drawPairsThumb(ctx, w, h){
    w = w || 320; h = h || 200;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#1f3f7a'); bg.addColorStop(1, '#5f86cf');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (let i = 0; i < 26; i++){ ctx.beginPath(); ctx.arc((i * 97) % w, (i * 53) % h, 1.5 + (i % 3), 0, 7); ctx.fill(); }
    function card(cx, cy, cw, ch, rot, face){
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
      ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.roundRect(-cw / 2 + 3, -ch / 2 + 4, cw, ch, 10); ctx.fill();
      if (!face){
        ctx.fillStyle = '#ff8fab'; ctx.beginPath(); ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 10); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(-cw / 2 + 5, -ch / 2 + 5, cw - 10, ch - 10, 7); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++){ const a = i * Math.PI / 3, r = cw * 0.2; ctx.beginPath(); ctx.moveTo(-Math.cos(a) * r, -Math.sin(a) * r); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); }
      } else {
        ctx.fillStyle = '#fff6c9'; ctx.beginPath(); ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 10); ctx.fill();
        ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.stroke();
        const s = cw * 0.62;
        if (face === 'penguin'){
          ctx.fillStyle = '#3c4660'; ctx.beginPath(); ctx.ellipse(0, 2, s * 0.6, s * 0.64, 0, 0, 7); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 8, s * 0.42, s * 0.44, 0, 0, 7); ctx.fill();
          ctx.fillStyle = '#ff9f1c'; ctx.beginPath(); ctx.moveTo(-5, 2); ctx.lineTo(5, 2); ctx.lineTo(0, 9); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#3a2d4a'; ctx.beginPath(); ctx.arc(-s * 0.18, -4, 2.6, 0, 7); ctx.arc(s * 0.18, -4, 2.6, 0, 7); ctx.fill();
        } else {
          ctx.fillStyle = face === 'bunny' ? '#ffd6e0' : '#ff8a3d';
          if (face === 'bunny'){ ctx.beginPath(); ctx.ellipse(-s * 0.18, -s * 0.75, s * 0.11, s * 0.34, -0.15, 0, 7); ctx.ellipse(s * 0.18, -s * 0.75, s * 0.11, s * 0.34, 0.15, 0, 7); ctx.fill(); }
          else { ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.35); ctx.lineTo(-s * 0.36, -s * 0.95); ctx.lineTo(-s * 0.1, -s * 0.5); ctx.moveTo(s * 0.5, -s * 0.35); ctx.lineTo(s * 0.36, -s * 0.95); ctx.lineTo(s * 0.1, -s * 0.5); ctx.fill(); }
          ctx.beginPath(); ctx.ellipse(0, 4, s * 0.6, s * 0.62, 0, 0, 7); ctx.fill();
          ctx.fillStyle = '#3a2d4a'; ctx.beginPath(); ctx.arc(-s * 0.2, 0, 2.8, 0, 7); ctx.arc(s * 0.2, 0, 2.8, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(255,111,181,.6)'; ctx.beginPath(); ctx.arc(-s * 0.34, 9, 3.5, 0, 7); ctx.arc(s * 0.34, 9, 3.5, 0, 7); ctx.fill();
        }
        ctx.fillStyle = '#e94b5b'; ctx.beginPath(); ctx.ellipse(0, s * 0.5, s * 0.5, s * 0.1, 0, 0, 7); ctx.fill();
      }
      ctx.restore();
    }
    const cw = w * 0.2, ch = h * 0.62;
    card(w * 0.17, h * 0.55, cw, ch, -0.14, null);
    card(w * 0.39, h * 0.5, cw, ch, -0.05, 'penguin');
    card(w * 0.61, h * 0.5, cw, ch, 0.05, 'penguin');
    card(w * 0.83, h * 0.55, cw, ch, 0.14, 'bunny');
  }
  function drawPuddleThumb(ctx, w, h){
    ctx.save();
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#a8dcff'); sky.addColorStop(0.45, '#d9f1ff'); sky.addColorStop(0.46, '#5fb6e6'); sky.addColorStop(1, '#3a8fc9');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(w * 0.86, h * 0.2, h * 0.11, 0, 7); ctx.fill();
    ctx.fillStyle = '#8fd17a'; ctx.fillRect(0, h * 0.4, w, h * 0.07);
    // dock
    ctx.fillStyle = '#b5793f'; ctx.fillRect(0, h * 0.62, w * 0.34, h * 0.2);
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 1.5;
    for (let i = 1; i < 4; i++){ ctx.beginPath(); ctx.moveTo(w * 0.085 * i, h * 0.62); ctx.lineTo(w * 0.085 * i, h * 0.82); ctx.stroke(); }
    // bunny fisher
    const bx = w * 0.2, by = h * 0.56, r = h * 0.17;
    ctx.fillStyle = '#ffd6e0';
    ctx.beginPath(); ctx.ellipse(bx - r * 0.4, by - r * 1.3, r * 0.22, r * 0.62, -0.1, 0, 7); ctx.ellipse(bx + r * 0.4, by - r * 1.3, r * 0.22, r * 0.62, 0.1, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2b632'; ctx.beginPath(); ctx.ellipse(bx, by - r * 0.72, r * 1.35, r * 0.26, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(bx, by - r * 0.9, r * 0.7, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#3a2d4a'; ctx.beginPath(); ctx.arc(bx - r * 0.35, by - r * 0.05, r * 0.11, 0, 7); ctx.arc(bx + r * 0.35, by - r * 0.05, r * 0.11, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3a2d4a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(bx, by + r * 0.2, r * 0.28, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
    // rod and line
    const tx = w * 0.5, ty = h * 0.2;
    ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx + r * 0.8, by + r * 0.6); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = '#ffffffcc'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(w * 0.64, h * 0.35, w * 0.62, h * 0.62); ctx.stroke();
    // bobber
    ctx.fillStyle = '#e94b5b'; ctx.beginPath(); ctx.arc(w * 0.62, h * 0.62, h * 0.045, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(w * 0.62, h * 0.62, h * 0.045, 0, Math.PI); ctx.fill();
    // fish jumping
    const fx = w * 0.8, fy = h * 0.66, fs = h * 0.15;
    ctx.fillStyle = '#ff9f43';
    ctx.beginPath(); ctx.moveTo(fx - fs, fy); ctx.lineTo(fx - fs * 1.5, fy - fs * 0.6); ctx.lineTo(fx - fs * 1.5, fy + fs * 0.6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(fx, fy, fs * 1.2, fs * 0.75, -0.25, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(fx + fs * 0.55, fy - fs * 0.3, fs * 0.28, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a2d4a'; ctx.beginPath(); ctx.arc(fx + fs * 0.6, fy - fs * 0.3, fs * 0.14, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffffffaa'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(w * 0.62, h * 0.66, h * 0.12, h * 0.035, 0, 0, 7); ctx.stroke();
    ctx.restore();
  }
  function drawOtherGameThumb(g, ctx, w, h){
    if (g && g.id === 'bossa-beat-box') return drawBossaBeatThumb(ctx, w, h);
    if (g && g.id === 'sticker-studio') return drawStickerStudioThumb(ctx, w, h);
    if (g && g.id === 'pixel-art-maker') return drawPixelArtThumb(ctx, w, h);
    if (g && g.id === 'boba-bakery') return drawBobaBakeryThumb(ctx, w, h);
    if (g && g.id === 'flower-shop') return drawFlowerShopThumb(ctx, w, h);
    if (g && g.id === 'nail-jewelry-studio') return drawNailJewelryThumb(ctx, w, h);
    if (g && g.id === 'snow-globe-maker') return drawSnowGlobeThumb(ctx, w, h);
    if (g && g.id === 'critter-courier') return drawCritterCourierThumb(ctx, w, h);
    if (g && g.id === 'marble-run') return drawMarbleRunThumb(ctx, w, h);
    if (g && g.id === 'dance-party') return drawDanceThumb(ctx, w, h);
    if (g && g.id === 'peekaboo-pals') return drawPeekabooThumb(ctx, w, h);
    if (g && g.id === 'sweater-studio') return drawSweaterThumb(ctx, w, h);
    if (g && g.id === 'snowy-pairs') return drawPairsThumb(ctx, w, h);
    if (g && g.id === 'puddle-pals') return drawPuddleThumb(ctx, w, h);
    if (g && g.id === 'star-maker') return drawStarMakerThumb(ctx, w, h);
    if (g && g.id === 'slime-lab') return drawSlimeLabThumb(ctx, w, h);
    if (g && g.id === 'comic-maker') return drawComicMakerThumb(ctx, w, h);
    if (g && g.id === 'rublox') return drawRubloxThumb(ctx, w, h);
    return drawSwirlPaintThumb(ctx, w, h);
  }
  function buildOtherGames(){
    const grid = (typeof $ === 'function' ? $('#ogGrid') : document.getElementById('ogGrid'));
    if (!grid) return;
    grid.innerHTML = '';
    (OTHER_GAMES || []).forEach((g, i) => {
      const href = otherGameHref(g);
      const card = document.createElement('div');
      card.className = 'card ogcard';
      card.dataset.ogame = g.id;
      card.setAttribute('data-gp', '');
      card.tabIndex = 0;
      card.setAttribute('role', 'link');
      card.setAttribute('aria-label', 'Play ' + g.name);
      card.style.animationDelay = (i * 0.08) + 's';
      const name = String(g.name || '').replace(/[<>]/g, '');
      const tag = String(g.tag || '').replace(/[<>]/g, '');
      const emoji = String(g.emoji || '🎮');
      card.innerHTML = '<canvas width="320" height="200"></canvas>' +
        '<div class="cinfo"><div><h3>' + emoji + ' ' + name + '</h3><small>' + tag + '</small></div>' +
        '<a class="big green" href="' + href + '">▶ Play</a></div>';
      try { drawOtherGameThumb(g, card.querySelector('canvas').getContext('2d'), 320, 200); } catch (err) {}
      const open = ev => {
        if (ev && ev.target && ev.target.closest && ev.target.closest('a')) return;
        if (href) location.href = href;
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', ev => {
        if (ev.key === 'Enter' || ev.key === ' ' || ev.code === 'KeyA'){ ev.preventDefault(); open(); }
      });
      grid.appendChild(card);
    });
  }

  /* ---------- Tessa's Creations (GB-16): unified home at /rublox/. New OTHER_GAMES entries show up here automatically. ---------- */
  const TESSA_HOME_HASHES = { tessa: 1, creations: 1, tessahome: 1 };
  function tessaCreations(){
    return [{
      id: 'rublox',
      name: 'Rublox',
      emoji: '🧱',
      tag: 'A 3D blocky world with games, pets, a Dream House, Brightwhistle Museum, and multiplayer!',
      href: '#rublox',
      open: 'rublox'
    }].concat(OTHER_GAMES || []);
  }
  function tessaParseParts(href){
    let search = '', hash = '';
    if (href != null && href !== ''){
      try {
        const u = new URL(String(href), 'https://example.com/rublox/');
        search = u.search || '';
        hash = u.hash || '';
      } catch (e){
        const s = String(href);
        const qi = s.indexOf('?'), hi = s.indexOf('#');
        if (qi >= 0) search = s.slice(qi, hi >= 0 ? hi : undefined);
        if (hi >= 0) hash = s.slice(hi);
      }
    } else if (typeof location !== 'undefined'){
      try { search = location.search || ''; hash = location.hash || ''; } catch (e){}
    }
    return { search: search || '', hash: hash || '' };
  }
  function tessaHomeShouldShow(href){
    const parts = tessaParseParts(href);
    try {
      const q = new URLSearchParams(parts.search);
      if (q.has('join')) return false;
      if (String(q.get('app') || '').toLowerCase() === 'rublox') return false;
    } catch (e){}
    const h = String(parts.hash || '').replace(/^#/, '').split('&')[0];
    const key = h.split('=')[0].toLowerCase();
    if (!key || TESSA_HOME_HASHES[key]) return true;
    return false;
  }
  function tessaReadJson(raw){
    if (raw == null || raw === '') return null;
    if (typeof raw === 'string'){
      try { return JSON.parse(raw); } catch (e){ return null; }
    }
    return raw;
  }
  function tessaStorageGet(store, key){
    if (store && Object.prototype.hasOwnProperty.call(store, key)) return store[key];
    if (store) return undefined;
    try {
      if (typeof load === 'function') return load(key, undefined);
    } catch (e){}
    try {
      if (typeof localStorage !== 'undefined') return localStorage.getItem(key);
    } catch (e){}
    return undefined;
  }
  function tessaCoinCount(store){
    try {
      let raw = tessaStorageGet(store, 'rubloxCoins');
      if (raw === undefined || raw === null || raw === '') return store ? 0 : 500;
      if (typeof raw === 'string' && raw !== '' && raw[0] !== '{' && raw[0] !== '['){
        const n = +raw;
        return Number.isFinite(n) ? n : 0;
      }
      raw = tessaReadJson(raw);
      const n = +(raw);
      return Number.isFinite(n) ? n : 0;
    } catch (e){ return 0; }
  }
  function tessaPetCount(store){
    try {
      let raw = tessaStorageGet(store, 'rubloxPets');
      raw = tessaReadJson(raw);
      if (raw && Array.isArray(raw.pets)) return raw.pets.length;
    } catch (e){}
    return 0;
  }
  function tessaBossaLoopCount(store){
    try {
      let raw = tessaStorageGet(store, 'bossaBeatBoxV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1 || !Array.isArray(raw.grid)) return 0;
      return 1;
    } catch (e){}
    return 0;
  }
  function tessaPixelArtCount(store){
    try {
      let raw = tessaStorageGet(store, 'pixelArtMakerV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1 || !Array.isArray(raw.arts)) return 0;
      return raw.arts.length;
    } catch (e){}
    return 0;
  }
  function tessaStickerSceneCount(store){
    try {
      let raw = tessaStorageGet(store, 'stickerStudioV1');
      raw = tessaReadJson(raw);
      if (!raw) return 0;
      if (Array.isArray(raw.scenes)) return raw.scenes.length;
      if (raw.bg && Array.isArray(raw.items)) return 1;
      return 0;
    } catch (e){}
    return 0;
  }
  function tessaComicCount(store){
    try {
      let raw = tessaStorageGet(store, 'comicMakerV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1 || !Array.isArray(raw.comics)) return 0;
      return raw.comics.length;
    } catch (e){}
    return 0;
  }
  function tessaBobaOrderCount(store){
    try {
      let raw = tessaStorageGet(store, 'bobaBakeryV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1) return 0;
      const n = +raw.ordersServed;
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch (e){}
    return 0;
  }
  function tessaBobaStarCount(store){
    try {
      let raw = tessaStorageGet(store, 'bobaBakeryV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1) return 0;
      const n = +raw.starsEarned || +raw.stars;
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch (e){}
    return 0;
  }
  function tessaSlimeCount(store){
    try {
      let raw = tessaStorageGet(store, 'slimeLabV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1 || !Array.isArray(raw.slimes)) return 0;
      return raw.slimes.length;
    } catch (e){}
    return 0;
  }
  function tessaSlimePotionCount(store){
    try {
      let raw = tessaStorageGet(store, 'slimeLabV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1 || !Array.isArray(raw.discovered)) return 0;
      return raw.discovered.length;
    } catch (e){}
    return 0;
  }
  function tessaFlowerBouquetCount(store){
    try {
      let raw = tessaStorageGet(store, 'flowerShopV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1) return 0;
      const n = +raw.bouquetsServed;
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch (e){}
    return 0;
  }
  function tessaFlowerStarCount(store){
    try {
      let raw = tessaStorageGet(store, 'flowerShopV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1) return 0;
      const n = +raw.starsEarned || +raw.stars;
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch (e){}
    return 0;
  }
  function tessaStarCount(store){
    try {
      let raw = tessaStorageGet(store, 'starMakerV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1 || !Array.isArray(raw.skies)) return 0;
      return raw.skies.length;
    } catch (e){}
    return 0;
  }
  function tessaNailLookCount(store){
    try {
      let raw = tessaStorageGet(store, 'nailJewelryV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1) return 0;
      const n = Array.isArray(raw.gallery) ? raw.gallery.length : +raw.looks;
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch (e){}
    return 0;
  }
  function tessaSnowGlobeCount(store){
    try {
      let raw = tessaStorageGet(store, 'snowGlobeMakerV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1 || !Array.isArray(raw.globes)) return 0;
      return raw.globes.length;
    } catch (e){}
    return 0;
  }
  function tessaCritterCourierCount(store){
    try {
      let raw = tessaStorageGet(store, 'critterCourierV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1 || !Array.isArray(raw.designs)) return 0;
      return raw.designs.length;
    } catch (e){}
    return 0;
  }
  function tessaCritterCourierStars(store){
    try {
      let raw = tessaStorageGet(store, 'critterCourierV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1 || !raw.best || !Array.isArray(raw.best.stars)) return 0;
      return raw.best.stars.reduce((a, n) => a + (Number.isFinite(+n) && +n > 0 ? Math.min(3, +n) : 0), 0);
    } catch (e){}
    return 0;
  }
  function tessaMarbleRunCount(store){
    try {
      let raw = tessaStorageGet(store, 'marbleRunMakerV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1 || !Array.isArray(raw.runs)) return 0;
      return raw.runs.length;
    } catch (e){}
    return 0;
  }
  function tessaMarbleRunStars(store){
    try {
      let raw = tessaStorageGet(store, 'marbleRunMakerV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1 || !Number.isFinite(+raw.best)) return 0;
      return Math.max(0, Math.min(3, Math.round(+raw.best)));
    } catch (e){}
    return 0;
  }
  function tessaDanceStars(store){
    try {
      let raw = tessaStorageGet(store, 'critterDanceV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1 || !raw.best || typeof raw.best !== 'object') return 0;
      let total = 0;
      ['sunny', 'moon', 'candy'].forEach(id => {
        let m = 0;
        ['easy', 'fancy'].forEach(d => {
          const b = raw.best[id + ':' + d];
          const n = b && Number.isFinite(+b.stars) ? Math.max(0, Math.min(3, Math.round(+b.stars))) : 0;
          if (n > m) m = n;
        });
        total += m;
      });
      return total;
    } catch (e){}
    return 0;
  }
  function tessaPeekabooStars(store){
    try {
      let raw = tessaStorageGet(store, 'peekabooPalsV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1 || !raw.best || typeof raw.best !== 'object') return 0;
      let total = 0;
      ['garden', 'bakery', 'pond'].forEach(id => {
        const n = Number(raw.best[id]);
        if (Number.isFinite(n) && n > 0) total += Math.max(1, Math.min(3, Math.round(n)));
      });
      return total;
    } catch (e){}
    return 0;
  }
  function tessaSweaterCount(store){
    try {
      let raw = tessaStorageGet(store, 'cozySweaterV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1 || !Array.isArray(raw.saved)) return 0;
      return Math.min(12, raw.saved.length);
    } catch (e){}
    return 0;
  }
  function tessaPairsStars(store){
    try {
      let raw = tessaStorageGet(store, 'snowyPairsV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1 || !raw.best || typeof raw.best !== 'object') return 0;
      let total = 0;
      ['small', 'medium', 'big', 'huge', 'mega'].forEach(id => {
        const b = raw.best[id];
        const n = b && Number.isFinite(+b.stars) ? Math.max(0, Math.min(3, Math.round(+b.stars))) : 0;
        total += n;
      });
      return total;
    } catch (e){}
    return 0;
  }
  function tessaPuddleDex(store){
    try {
      let raw = tessaStorageGet(store, 'puddlePalsV1');
      raw = tessaReadJson(raw);
      if (!raw || raw.v !== 1 || !raw.caught || typeof raw.caught !== 'object') return 0;
      return ['sunnyfin', 'bubble', 'puddling', 'rosy', 'stripe', 'jelly', 'koi', 'frostfin', 'snowcap', 'iceshard', 'moonkoi', 'rainbow', 'starlight', 'golden', 'mitten', 'boot']
        .filter(id => Number(raw.caught[id]) > 0).length;
    } catch (e){}
    return 0;
  }
  function tessaCountsFromStore(store){
    const counts = {
      coins: tessaCoinCount(store),
      pets: tessaPetCount(store),
      bossa: tessaBossaLoopCount(store),
      pixel: tessaPixelArtCount(store),
      sticker: tessaStickerSceneCount(store),
      comic: tessaComicCount(store),
      bobaOrders: tessaBobaOrderCount(store),
      bobaStars: tessaBobaStarCount(store),
      slime: tessaSlimeCount(store),
      slimePotions: tessaSlimePotionCount(store),
      flowerBouquets: tessaFlowerBouquetCount(store),
      flowerStars: tessaFlowerStarCount(store),
      stars: tessaStarCount(store),
      nailLooks: tessaNailLookCount(store),
      globes: tessaSnowGlobeCount(store),
      planes: tessaCritterCourierCount(store),
      courierStars: tessaCritterCourierStars(store),
      marbleRuns: tessaMarbleRunCount(store),
      marbleStars: tessaMarbleRunStars(store),
      danceStars: tessaDanceStars(store),
      peekStars: tessaPeekabooStars(store),
      sweaters: tessaSweaterCount(store),
      pairsStars: tessaPairsStars(store),
      puddleDex: tessaPuddleDex(store),
      swirl: null
    };
    if (store && Number.isFinite(+store.swirlCount)) counts.swirl = +store.swirlCount;
    return counts;
  }
  function tessaCountSwirlDrawings(){
    return new Promise(resolve => {
      try {
        if (typeof indexedDB === 'undefined') return resolve(0);
        const req = indexedDB.open('swirlPaintLibrary');
        // A brand-new library gets the same "drawings" shelf Swirl Paint makes, so peeking never leaves an empty one behind.
        req.onupgradeneeded = ev => {
          try {
            const db = ev && ev.target && ev.target.result;
            if (db && db.objectStoreNames && !db.objectStoreNames.contains('drawings')) db.createObjectStore('drawings', { keyPath: 'id' });
          } catch (e){}
        };
        req.onerror = () => resolve(0);
        req.onsuccess = ev => {
          const db = ev && ev.target && ev.target.result;
          if (!db) return resolve(0);
          try {
            if (!db.objectStoreNames || !db.objectStoreNames.contains('drawings')){
              try { db.close(); } catch (e){}
              return resolve(0);
            }
            const tx = db.transaction('drawings', 'readonly');
            const st = tx.objectStore('drawings');
            const q = typeof st.count === 'function' ? st.count() : st.getAll();
            q.onerror = () => { try { db.close(); } catch (e){} resolve(0); };
            q.onsuccess = () => {
              let n = 0;
              if (typeof q.result === 'number') n = q.result;
              else if (Array.isArray(q.result)) n = q.result.length;
              try { db.close(); } catch (e){}
              resolve(n);
            };
          } catch (e){ try { db.close(); } catch (e2){} resolve(0); }
        };
      } catch (e){ resolve(0); }
    });
  }
  function tessaBadgeHtml(g, counts){
    counts = counts || {};
    const bits = [];
    if (g && g.id === 'rublox'){
      if (counts.coins != null) bits.push('<span class="tcbadge">🪙 ' + counts.coins + '</span>');
      if (counts.pets) bits.push('<span class="tcbadge">🐾 ' + counts.pets + ' pal' + (counts.pets === 1 ? '' : 's') + '</span>');
    } else if (g && g.id === 'swirl-paint'){
      if (counts.swirl > 0) bits.push('<span class="tcbadge">🎨 ' + counts.swirl + ' painting' + (counts.swirl === 1 ? '' : 's') + '</span>');
      else if (counts.swirl === 0) bits.push('<span class="tcbadge tcbadge-empty">🎨 Paint something!</span>');
    } else if (g && g.id === 'bossa-beat-box'){
      if (counts.bossa > 0) bits.push('<span class="tcbadge">🎶 ' + counts.bossa + ' loop' + (counts.bossa === 1 ? '' : 's') + ' saved</span>');
      else if (counts.bossa === 0) bits.push('<span class="tcbadge tcbadge-empty">🎶 Make a beat!</span>');
    } else if (g && g.id === 'pixel-art-maker'){
      if (counts.pixel > 0) bits.push('<span class="tcbadge">🟪 ' + counts.pixel + ' pixel art' + (counts.pixel === 1 ? '' : 's') + '</span>');
      else if (counts.pixel === 0) bits.push('<span class="tcbadge tcbadge-empty">🟪 Draw pixel art!</span>');
    } else if (g && g.id === 'sticker-studio'){
      if (counts.sticker > 0) bits.push('<span class="tcbadge">🎀 ' + counts.sticker + ' scene' + (counts.sticker === 1 ? '' : 's') + '</span>');
      else if (counts.sticker === 0) bits.push('<span class="tcbadge tcbadge-empty">🎀 Make a scene!</span>');
    } else if (g && g.id === 'comic-maker'){
      if (counts.comic > 0) bits.push('<span class="tcbadge">💬 ' + counts.comic + ' comic' + (counts.comic === 1 ? '' : 's') + '</span>');
      else if (counts.comic === 0) bits.push('<span class="tcbadge tcbadge-empty">💬 Make a comic!</span>');
    } else if (g && g.id === 'boba-bakery'){
      if (counts.bobaOrders > 0) bits.push('<span class="tcbadge">🧋 ' + counts.bobaOrders + ' order' + (counts.bobaOrders === 1 ? '' : 's') + '</span>');
      else if (counts.bobaStars > 0) bits.push('<span class="tcbadge">⭐ ' + counts.bobaStars + ' star' + (counts.bobaStars === 1 ? '' : 's') + '</span>');
      else bits.push('<span class="tcbadge tcbadge-empty">🧋 Open your cafe!</span>');
    } else if (g && g.id === 'slime-lab'){
      if (counts.slime > 0) bits.push('<span class="tcbadge">🧪 ' + counts.slime + ' slime' + (counts.slime === 1 ? '' : 's') + '</span>');
      if (counts.slimePotions > 0) bits.push('<span class="tcbadge">✨ ' + counts.slimePotions + ' potion' + (counts.slimePotions === 1 ? '' : 's') + '</span>');
      if (!counts.slime && !counts.slimePotions) bits.push('<span class="tcbadge tcbadge-empty">🧪 Mix & brew!</span>');
    } else if (g && g.id === 'flower-shop'){
      if (counts.flowerBouquets > 0) bits.push('<span class="tcbadge">💐 ' + counts.flowerBouquets + ' bouquet' + (counts.flowerBouquets === 1 ? '' : 's') + '</span>');
      else if (counts.flowerStars > 0) bits.push('<span class="tcbadge">⭐ ' + counts.flowerStars + ' star' + (counts.flowerStars === 1 ? '' : 's') + '</span>');
      else bits.push('<span class="tcbadge tcbadge-empty">🌸 Grow flowers!</span>');
    } else if (g && g.id === 'star-maker'){
      if (counts.stars > 0) bits.push('<span class="tcbadge">⭐ ' + counts.stars + ' constellation' + (counts.stars === 1 ? '' : 's') + '</span>');
      else bits.push('<span class="tcbadge tcbadge-empty">⭐ Make a constellation!</span>');
    } else if (g && g.id === 'nail-jewelry-studio'){
      if (counts.nailLooks > 0) bits.push('<span class="tcbadge">💅 ' + counts.nailLooks + ' look' + (counts.nailLooks === 1 ? '' : 's') + '</span>');
      else bits.push('<span class="tcbadge tcbadge-empty">💅 Get glam!</span>');
    } else if (g && g.id === 'snow-globe-maker'){
      if (counts.globes > 0) bits.push('<span class="tcbadge">❄️ ' + counts.globes + ' globe' + (counts.globes === 1 ? '' : 's') + '</span>');
      else bits.push('<span class="tcbadge tcbadge-empty">❄️ Make a snow globe!</span>');
    } else if (g && g.id === 'critter-courier'){
      if (counts.courierStars > 0) bits.push('<span class="tcbadge">⭐ ' + counts.courierStars + ' star' + (counts.courierStars === 1 ? '' : 's') + '</span>');
      if (counts.planes > 0) bits.push('<span class="tcbadge">✉️ ' + counts.planes + ' plane' + (counts.planes === 1 ? '' : 's') + '</span>');
      if (!counts.courierStars && !counts.planes) bits.push('<span class="tcbadge tcbadge-empty">✉️ Fly the mail!</span>');
    } else if (g && g.id === 'marble-run'){
      if (counts.marbleStars > 0) bits.push('<span class="tcbadge">⭐ ' + counts.marbleStars + ' best</span>');
      if (counts.marbleRuns > 0) bits.push('<span class="tcbadge">🔵 ' + counts.marbleRuns + ' run' + (counts.marbleRuns === 1 ? '' : 's') + '</span>');
      if (!counts.marbleStars && !counts.marbleRuns) bits.push('<span class="tcbadge tcbadge-empty">🔵 Build a run!</span>');
    } else if (g && g.id === 'dance-party'){
      if (counts.danceStars > 0) bits.push('<span class="tcbadge">⭐ ' + counts.danceStars + ' dance star' + (counts.danceStars === 1 ? '' : 's') + '</span>');
      else bits.push('<span class="tcbadge tcbadge-empty">💃 Dance!</span>');
    } else if (g && g.id === 'peekaboo-pals'){
      if (counts.peekStars > 0) bits.push('<span class="tcbadge">⭐ ' + counts.peekStars + ' pal star' + (counts.peekStars === 1 ? '' : 's') + '</span>');
      else bits.push('<span class="tcbadge tcbadge-empty">🔍 Find them!</span>');
    } else if (g && g.id === 'sweater-studio'){
      if (counts.sweaters > 0) bits.push('<span class="tcbadge">🧶 ' + counts.sweaters + ' sweater' + (counts.sweaters === 1 ? '' : 's') + '</span>');
      else bits.push('<span class="tcbadge tcbadge-empty">🧶 Knit one!</span>');
    } else if (g && g.id === 'snowy-pairs'){
      if (counts.pairsStars > 0) bits.push('<span class="tcbadge">⭐ ' + counts.pairsStars + ' pair star' + (counts.pairsStars === 1 ? '' : 's') + '</span>');
      else bits.push('<span class="tcbadge tcbadge-empty">🃏 Find the pairs!</span>');
    } else if (g && g.id === 'puddle-pals'){
      if (counts.puddleDex > 0) bits.push('<span class="tcbadge">🐟 ' + counts.puddleDex + '/16 in the Fish Book</span>');
      else bits.push('<span class="tcbadge tcbadge-empty">🎣 Go fishing!</span>');
    }
    return bits.length ? '<div class="tcbadges">' + bits.join('') + '</div>' : '';
  }
  function tessaHomeSetHash(hash, mode){
    if (typeof location === 'undefined') return;
    try {
      const path = (location.pathname || '') + (location.search || '') + (hash || '');
      if (mode === 'push' && history && history.pushState) history.pushState({ tessa: 1 }, '', path);
      else if (history && history.replaceState) history.replaceState({ tessa: 1 }, '', path);
      else location.hash = String(hash || '').replace(/^#/, '');
    } catch (e){}
  }
  function tessaHomeIsOpen(){
    if (typeof document === 'undefined') return false;
    const home = document.getElementById('tessaHome');
    return !!(home && !home.hidden && home.classList.contains('show'));
  }
  function showTessaHome(opts){
    opts = opts || {};
    if (typeof document === 'undefined') return;
    const home = document.getElementById('tessaHome');
    if (!home) return;
    home.hidden = false;
    home.classList.add('show');
    if (document.body && document.body.classList) document.body.classList.add('tessahome-on');
    if (!opts.keepHash) tessaHomeSetHash('#tessa', opts.push ? 'push' : 'replace');
    try {
      const nm = document.getElementById('nameModal');
      if (nm) nm.classList.remove('show');
    } catch (e){}
    try { home.scrollTop = 0; } catch (e){}
    try { tessaRefreshBadges(); } catch (e){}
    try {
      const first = home.querySelector('.tccard');
      if (first) first.focus();
    } catch (e){}
  }
  function enterRublox(opts){
    opts = opts || {};
    if (typeof document !== 'undefined'){
      const home = document.getElementById('tessaHome');
      if (home){ home.hidden = true; home.classList.remove('show'); }
      if (document.body && document.body.classList) document.body.classList.remove('tessahome-on');
    }
    if (!opts.keepHash) tessaHomeSetHash('#rublox', opts.push ? 'push' : 'replace');
    try { if (typeof goPageTop === 'function') goPageTop(); } catch (e){}
    try { if (typeof player !== 'undefined' && !player && typeof askName === 'function') askName(); } catch (e){}
  }
  function hideTessaHomeChrome(){
    if (typeof document === 'undefined') return;
    const home = document.getElementById('tessaHome');
    if (home){ home.hidden = true; home.classList.remove('show'); }
    if (document.body && document.body.classList) document.body.classList.remove('tessahome-on');
  }
  function syncTessaHomeFromLocation(){
    if (tessaHomeShouldShow()) showTessaHome({ keepHash: true });
    else hideTessaHomeChrome();
  }
  function tessaHomeBind(){
    if (typeof document === 'undefined' || tessaHomeBind._on) return;
    tessaHomeBind._on = true;
    const goHome = ev => { if (ev && ev.preventDefault) ev.preventDefault(); showTessaHome({ push: true }); };
    ['tessaHomeBtn', 'tessaHomeHero', 'ogTessaHome'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', goHome);
    });
    const themeBtn = document.getElementById('tcThemeBtn');
    if (themeBtn) themeBtn.addEventListener('click', ev => { if (ev && ev.preventDefault) ev.preventDefault(); tessaThemeOpen(); });
    const themeX = document.getElementById('tcThemeX');
    if (themeX) themeX.addEventListener('click', ev => { if (ev && ev.preventDefault) ev.preventDefault(); tessaThemeClose(); });
    const theme = document.getElementById('tcTheme');
    if (theme) theme.addEventListener('click', ev => { if (ev.target === theme) tessaThemeClose(); });
    document.addEventListener('keydown', ev => {
      if (!tessaThemeIsOpen()) return;
      if (ev.key === 'Escape' || ev.code === 'Escape' || ev.key === 'Esc'){
        if (ev.preventDefault) ev.preventDefault();
        if (ev.stopPropagation) ev.stopPropagation();
        tessaThemeClose();
      }
    }, true);
    if (typeof window !== 'undefined'){
      window.addEventListener('hashchange', () => { try { syncTessaHomeFromLocation(); } catch (e){} });
      window.addEventListener('popstate', () => { try { syncTessaHomeFromLocation(); } catch (e){} });
    }
  }
  /* GB-36: friendly time-of-day hello + a running total of everything made. */
  function tessaGreeting(hour){
    const h = Number.isFinite(+hour) ? +hour : 12;
    if (h >= 5 && h < 12) return '☀️ Good morning, Tessa! ☀️';
    if (h >= 12 && h < 17) return '🌤️ Good afternoon, Tessa! 🌤️';
    if (h >= 17 && h < 21) return '🌇 Good evening, Tessa! 🌇';
    return '🌙 Hi night owl Tessa! 🌙';
  }
  function tessaCreationTotal(counts){
    counts = counts || {};
    const keys = ['swirl', 'bossa', 'pixel', 'sticker', 'comic', 'bobaOrders', 'slime', 'slimePotions', 'flowerBouquets', 'stars', 'nailLooks', 'globes', 'planes', 'marbleRuns'];
    let n = 0;
    keys.forEach(k => { const v = +counts[k]; if (Number.isFinite(v) && v > 0) n += v; });
    return n;
  }
  function tessaLeadText(counts){
    const n = tessaCreationTotal(counts);
    if (n <= 0) return 'Everything you made, all in one joyful home.';
    return 'You have made ' + n + ' creation' + (n === 1 ? '' : 's') + ' so far! Keep going! 🌟';
  }
  function tessaSyncHero(counts){
    if (typeof document === 'undefined') return;
    try {
      const hi = document.querySelector('#tessaHome .tessaHi');
      if (hi) hi.textContent = tessaGreeting(new Date().getHours());
      const lead = document.querySelector('#tessaHome .tessaLead');
      if (lead) lead.textContent = tessaLeadText(counts);
    } catch (e){}
  }
  function tessaRefreshBadges(extra){
    if (typeof document === 'undefined') return;
    const counts = Object.assign(tessaCountsFromStore(extra && extra.store), extra || {});
    delete counts.store;
    tessaSyncHero(counts);
    const grid = document.getElementById('tcGrid');
    if (!grid) return;
    tessaCreations().forEach(g => {
      const card = grid.querySelector('.tccard[data-tc="' + g.id + '"]');
      if (!card) return;
      const info = card.querySelector('.tcinfo');
      if (!info) return;
      const html = tessaBadgeHtml(g, counts);
      const badges = info.querySelector('.tcbadges');
      if (badges){
        if (html) badges.outerHTML = html;
        else badges.remove();
      } else if (html){
        const play = info.querySelector('.big');
        if (play) play.insertAdjacentHTML('beforebegin', html);
        else info.insertAdjacentHTML('beforeend', html);
      }
    });
  }
  function buildTessaHome(store){
    tessaHomeBind();
    try { tessaThemeApply(tessaThemeLoad(store)); } catch (e){}
    try { tessaThemeBuild(); } catch (e){}
    if (typeof document === 'undefined') return;
    const grid = document.getElementById('tcGrid');
    if (!grid) return;
    const counts = tessaCountsFromStore(store);
    tessaSyncHero(counts);
    grid.innerHTML = '';
    tessaCreations().forEach((g, i) => {
      const href = otherGameHref(g);
      const card = document.createElement('div');
      card.className = 'tccard';
      card.dataset.tc = g.id;
      card.setAttribute('data-gp', '');
      card.tabIndex = 0;
      card.setAttribute('role', 'link');
      card.setAttribute('aria-label', 'Open ' + g.name);
      card.style.animationDelay = (i * 0.08) + 's';
      const name = String(g.name || '').replace(/[<>]/g, '');
      const tag = String(g.tag || '').replace(/[<>]/g, '');
      const emoji = String(g.emoji || '✨');
      card.innerHTML = '<canvas width="320" height="200"></canvas>' +
        '<div class="tcinfo"><div><h3>' + emoji + ' ' + name + '</h3><small>' + tag + '</small></div>' +
        tessaBadgeHtml(g, counts) +
        '<span class="big green">▶ Play</span></div>';
      try {
        const ctx = card.querySelector('canvas').getContext('2d');
        if (g.id === 'rublox') drawRubloxThumb(ctx, 320, 200);
        else drawOtherGameThumb(g, ctx, 320, 200);
      } catch (err) {}
      const open = ev => {
        if (ev && ev.preventDefault) ev.preventDefault();
        if (typeof tessaThemeIsOpen === 'function' && tessaThemeIsOpen()) return;
        if (g.open === 'rublox' || g.id === 'rublox'){ enterRublox({ push: true }); return; }
        if (href) location.href = href;
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', ev => {
        if (ev.key === 'Enter' || ev.key === ' ' || ev.code === 'KeyA'){ ev.preventDefault(); open(); }
      });
      grid.appendChild(card);
    });
    if (counts.swirl == null && typeof indexedDB !== 'undefined'){
      tessaCountSwirlDrawings().then(n => { try { tessaRefreshBadges({ swirl: n, store: store }); } catch (e){} });
    }
  }

  /* ---------- Tessa's Creations theme customizer (GB-17). Optional key: tessaHomeTheme. ---------- */
  const TESSA_THEME_KEY = 'tessaHomeTheme';
  const TESSA_THEMES = [
    { id: 'sunny-pop', name: 'Sunny Pop', emoji: '☀️' },
    { id: 'pastel-rainbow', name: 'Pastel Rainbow', emoji: '🌈' },
    { id: 'starry-night', name: 'Starry Night', emoji: '🌟' },
    { id: 'cotton-candy', name: 'Cotton Candy', emoji: '🍬' },
    { id: 'ocean-breeze', name: 'Ocean Breeze', emoji: '🌊' },
    { id: 'cozy-sunset', name: 'Cozy Sunset', emoji: '🌅' },
    { id: 'mint-forest', name: 'Mint Forest', emoji: '🌿' }
  ];
  const TESSA_ACCENTS = ['#ff4d5e', '#ff9f1c', '#ffd23f', '#2ec27e', '#3a86ff', '#8b5cf6', '#ff6fb5', '#111827'];
  const TESSA_PATTERNS = [
    { id: 'plain', name: 'Clean / Plain', emoji: '◻️' },
    { id: 'sparkles', name: 'Sparkles', emoji: '✨' },
    { id: 'polka', name: 'Polka Dots', emoji: '🟣' },
    { id: 'waves', name: 'Waves', emoji: '〰️' },
    { id: 'hearts', name: 'Hearts & Stars', emoji: '💖' }
  ];
  const TESSA_THEME_DEFAULT = { v: 1, theme: 'sunny-pop', accent: '', pattern: 'plain' };
  function tessaThemeIds(list){
    const out = {};
    (list || []).forEach(item => { out[item.id] = item; });
    return out;
  }
  function tessaThemeHex(raw){
    const s = String(raw || '').trim();
    if (/^#[0-9a-fA-F]{3}$/.test(s)){
      return '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
    }
    if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toLowerCase();
    return '';
  }
  function tessaThemeParse(raw){
    let data = raw;
    if (data == null || data === '') return Object.assign({}, TESSA_THEME_DEFAULT);
    if (typeof data === 'string'){
      try { data = JSON.parse(data); } catch (e){ return Object.assign({}, TESSA_THEME_DEFAULT); }
    }
    if (!data || typeof data !== 'object') return Object.assign({}, TESSA_THEME_DEFAULT);
    const themes = tessaThemeIds(TESSA_THEMES);
    const pats = tessaThemeIds(TESSA_PATTERNS);
    const theme = themes[data.theme] ? data.theme : TESSA_THEME_DEFAULT.theme;
    const pattern = pats[data.pattern] ? data.pattern : TESSA_THEME_DEFAULT.pattern;
    const accent = tessaThemeHex(data.accent);
    return { v: 1, theme: theme, accent: accent, pattern: pattern };
  }
  function tessaThemeLoad(store){
    try {
      let raw;
      if (store && Object.prototype.hasOwnProperty.call(store, TESSA_THEME_KEY)) raw = store[TESSA_THEME_KEY];
      else if (typeof localStorage !== 'undefined') raw = localStorage.getItem(TESSA_THEME_KEY);
      return tessaThemeParse(raw);
    } catch (e){ return Object.assign({}, TESSA_THEME_DEFAULT); }
  }
  function tessaThemeSave(state, store){
    const next = tessaThemeParse(state);
    const sameDefault = next.theme === TESSA_THEME_DEFAULT.theme && !next.accent && next.pattern === TESSA_THEME_DEFAULT.pattern;
    try {
      if (store){
        if (sameDefault) delete store[TESSA_THEME_KEY];
        else store[TESSA_THEME_KEY] = next;
      } else if (typeof localStorage !== 'undefined'){
        if (sameDefault) localStorage.removeItem(TESSA_THEME_KEY);
        else localStorage.setItem(TESSA_THEME_KEY, JSON.stringify(next));
      }
    } catch (e){}
    tessaThemeApply(next);
    return next;
  }
  function tessaThemeApply(state){
    const next = tessaThemeParse(state);
    if (typeof document === 'undefined') return next;
    const root = document.documentElement;
    if (!root) return next;
    if (!next.theme || next.theme === TESSA_THEME_DEFAULT.theme){
      if (next.accent || next.pattern !== TESSA_THEME_DEFAULT.pattern) root.setAttribute('data-tc-theme', next.theme);
      else root.removeAttribute('data-tc-theme');
    } else root.setAttribute('data-tc-theme', next.theme);
    if (!next.pattern || next.pattern === TESSA_THEME_DEFAULT.pattern) root.removeAttribute('data-tc-pattern');
    else root.setAttribute('data-tc-pattern', next.pattern);
    try {
      if (next.accent) root.style.setProperty('--tc-accent-custom', next.accent);
      else root.style.removeProperty('--tc-accent-custom');
    } catch (e){}
    tessaThemeSyncUI(next);
    return next;
  }
  function tessaThemeReset(store){
    return tessaThemeSave(Object.assign({}, TESSA_THEME_DEFAULT), store);
  }
  function tessaThemeIsOpen(){
    if (typeof document === 'undefined') return false;
    const el = document.getElementById('tcTheme');
    return !!(el && !el.hidden && el.classList.contains('show'));
  }
  function tessaThemeSyncUI(state){
    if (typeof document === 'undefined') return;
    const next = state || tessaThemeLoad();
    document.querySelectorAll('#tcTheme [data-tc-theme]').forEach(btn => {
      const on = btn.getAttribute('data-tc-theme') === next.theme;
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    document.querySelectorAll('#tcTheme [data-tc-pattern]').forEach(btn => {
      const on = btn.getAttribute('data-tc-pattern') === next.pattern;
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    document.querySelectorAll('#tcTheme [data-tc-accent]').forEach(btn => {
      const val = (btn.getAttribute('data-tc-accent') || '').toLowerCase();
      const on = !!next.accent && tessaThemeHex(val) === next.accent;
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const pick = document.getElementById('tcAccentPick');
    if (pick){
      pick.value = next.accent || '#2ec27e';
    }
  }
  function tessaThemeOpen(){
    if (typeof document === 'undefined') return;
    tessaThemeBuild();
    const el = document.getElementById('tcTheme');
    if (!el) return;
    el.hidden = false;
    el.classList.add('show');
    try { tessaThemeSyncUI(); } catch (e){}
    try {
      const pick = el.querySelector('.tcPreset.on, .tcPreset, #tcThemeX');
      if (pick) pick.focus();
    } catch (e){}
  }
  function tessaThemeClose(){
    if (typeof document === 'undefined') return;
    const el = document.getElementById('tcTheme');
    if (el){ el.hidden = true; el.classList.remove('show'); }
    try {
      const btn = document.getElementById('tcThemeBtn');
      if (btn) btn.focus();
    } catch (e){}
  }
  function tessaThemeBuild(){
    if (typeof document === 'undefined') return;
    const body = document.getElementById('tcThemeBody');
    if (!body) return;
    if (body.getAttribute('data-built') === '1'){ tessaThemeSyncUI(); return; }
    const esc = s => String(s || '').replace(/[<>]/g, '');
    let html = '<p class="tcThemeLead">Pick a look for your home. Your games and saves stay just the way they are.</p>';
    html += '<h3>Theme presets</h3><div class="tcThemeGrid" id="tcThemePresets">';
    TESSA_THEMES.forEach(t => {
      html += '<button type="button" class="tcPreset" data-gp data-tc-theme="' + t.id + '" aria-pressed="false">' +
        '<span class="tcPresetSwatch" data-theme="' + t.id + '"></span>' +
        '<span>' + t.emoji + ' ' + esc(t.name) + '</span></button>';
    });
    html += '</div><h3>Accent color</h3><div class="tcAccentRow" id="tcThemeAccents">';
    TESSA_ACCENTS.forEach(c => {
      html += '<button type="button" class="tcSwatch" data-gp data-tc-accent="' + c + '" aria-label="Accent ' + c + '" aria-pressed="false" style="background:' + c + '"></button>';
    });
    html += '<label class="tcAccentPickLab">🎨 <input id="tcAccentPick" type="color" value="#2ec27e" aria-label="Custom accent color"></label>';
    html += '</div><h3>Background pattern</h3><div class="tcThemeGrid tcPatternGrid" id="tcThemePatterns">';
    TESSA_PATTERNS.forEach(t => {
      html += '<button type="button" class="tcPattern" data-gp data-tc-pattern="' + t.id + '" aria-pressed="false">' + t.emoji + ' ' + esc(t.name) + '</button>';
    });
    html += '</div><div class="tcThemeActions">' +
      '<button type="button" class="big" id="tcThemeReset" data-gp>↩️ Reset to Default</button>' +
      '<button type="button" class="big green" id="tcThemeDone" data-gp>✅ Done</button>' +
      '</div>';
    body.innerHTML = html;
    body.setAttribute('data-built', '1');
    const pickAndSave = (patch) => {
      const cur = tessaThemeLoad();
      Object.assign(cur, patch);
      tessaThemeSave(cur);
    };
    body.querySelectorAll('[data-tc-theme]').forEach(btn => {
      btn.addEventListener('click', ev => { if (ev && ev.preventDefault) ev.preventDefault(); pickAndSave({ theme: btn.getAttribute('data-tc-theme') }); });
    });
    body.querySelectorAll('[data-tc-pattern]').forEach(btn => {
      btn.addEventListener('click', ev => { if (ev && ev.preventDefault) ev.preventDefault(); pickAndSave({ pattern: btn.getAttribute('data-tc-pattern') }); });
    });
    body.querySelectorAll('[data-tc-accent]').forEach(btn => {
      btn.addEventListener('click', ev => { if (ev && ev.preventDefault) ev.preventDefault(); pickAndSave({ accent: btn.getAttribute('data-tc-accent') }); });
    });
    const pick = document.getElementById('tcAccentPick');
    if (pick){
      const commit = () => {
        const cur = tessaThemeLoad();
        cur.accent = pick.value;
        tessaThemeSave(cur);
      };
      pick.addEventListener('input', commit);
      pick.addEventListener('change', commit);
    }
    const reset = document.getElementById('tcThemeReset');
    if (reset) reset.addEventListener('click', ev => { if (ev && ev.preventDefault) ev.preventDefault(); tessaThemeReset(); });
    const done = document.getElementById('tcThemeDone');
    if (done) done.addEventListener('click', ev => { if (ev && ev.preventDefault) ev.preventDefault(); tessaThemeClose(); });
    tessaThemeSyncUI();
  }
  if (typeof window !== 'undefined'){
    window.tessaCreations = tessaCreations;
    window.tessaHomeShouldShow = tessaHomeShouldShow;
    window.tessaHomeIsOpen = tessaHomeIsOpen;
    window.showTessaHome = showTessaHome;
    window.enterRublox = enterRublox;
    window.syncTessaHomeFromLocation = syncTessaHomeFromLocation;
    window.buildTessaHome = buildTessaHome;
    window.tessaThemeLoad = tessaThemeLoad;
    window.tessaThemeSave = tessaThemeSave;
    window.tessaThemeApply = tessaThemeApply;
    window.tessaThemeReset = tessaThemeReset;
    window.tessaThemeOpen = tessaThemeOpen;
    window.tessaThemeClose = tessaThemeClose;
    window.tessaThemeIsOpen = tessaThemeIsOpen;
    window.TESSA_THEMES = TESSA_THEMES;
    window.TESSA_THEME_KEY = TESSA_THEME_KEY;
  }
  if (typeof module === 'object' && module.exports){
    module.exports = {
      OTHER_GAMES, otherGameHref, drawSwirlPaintThumb, drawBossaBeatThumb, drawPixelArtThumb, drawStickerStudioThumb, drawComicMakerThumb, drawBobaBakeryThumb, drawSlimeLabThumb, drawFlowerShopThumb, drawStarMakerThumb, drawNailJewelryThumb, drawSnowGlobeThumb, drawCritterCourierThumb, drawMarbleRunThumb, drawDanceThumb, drawPeekabooThumb, drawSweaterThumb, drawPairsThumb, drawPuddleThumb, drawRubloxThumb, drawOtherGameThumb, buildOtherGames,
      tessaCreations, tessaHomeShouldShow, tessaCoinCount, tessaPetCount, tessaBossaLoopCount, tessaPixelArtCount, tessaStickerSceneCount, tessaComicCount, tessaBobaOrderCount, tessaBobaStarCount, tessaSlimeCount, tessaSlimePotionCount, tessaFlowerBouquetCount, tessaFlowerStarCount, tessaStarCount, tessaNailLookCount, tessaSnowGlobeCount, tessaCritterCourierCount, tessaCritterCourierStars, tessaMarbleRunCount, tessaMarbleRunStars, tessaDanceStars, tessaPeekabooStars, tessaSweaterCount, tessaPairsStars, tessaPuddleDex, tessaBadgeHtml, tessaCountsFromStore, tessaGreeting, tessaCreationTotal, tessaLeadText,
      tessaCountSwirlDrawings, showTessaHome, enterRublox, tessaHomeIsOpen, syncTessaHomeFromLocation, buildTessaHome,
      TESSA_THEME_KEY, TESSA_THEMES, TESSA_ACCENTS, TESSA_PATTERNS, TESSA_THEME_DEFAULT,
      tessaThemeParse, tessaThemeHex, tessaThemeLoad, tessaThemeSave, tessaThemeApply, tessaThemeReset, tessaThemeIsOpen, tessaThemeOpen, tessaThemeClose, tessaThemeBuild
    };
  }
