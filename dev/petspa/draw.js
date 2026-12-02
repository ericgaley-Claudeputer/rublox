function drawPetSpa(ctx){
  if (!ctx) return;
  if (typeof sky === 'function') sky(ctx, '#ffd6ea', '#fff6fb');
  else { ctx.fillStyle = '#ffd6ea'; ctx.fillRect(0, 0, 320, 200); }
  ctx.fillStyle = '#c9a0ff'; ctx.fillRect(40, 70, 240, 90);
  ctx.fillStyle = '#7fd6ff'; ctx.beginPath(); ctx.ellipse(90, 130, 36, 22, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe08a'; ctx.fillRect(200, 100, 28, 50);
  ctx.fillStyle = '#ff8fab'; ctx.beginPath(); ctx.arc(160, 110, 22, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a3518'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Pet Spa', 160, 44);
}
