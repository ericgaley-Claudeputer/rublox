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
  function drawOtherGameThumb(g, ctx, w, h){
    if (g && g.id === 'bossa-beat-box') return drawBossaBeatThumb(ctx, w, h);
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
  if (typeof module === 'object' && module.exports){
    module.exports = { OTHER_GAMES, otherGameHref, drawSwirlPaintThumb, drawBossaBeatThumb, drawOtherGameThumb, buildOtherGames };
  }
