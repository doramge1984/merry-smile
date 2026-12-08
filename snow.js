// 조용히 내리는 눈 (캔버스 하나)
export function snow(canvas, { count = 70, speed = 1 } = {}) {
  const ctx = canvas.getContext('2d'); let W, H, flakes = [];
  const fit = () => { const d = Math.min(2, devicePixelRatio || 1); W = canvas.width = innerWidth * d; H = canvas.height = innerHeight * d; canvas.style.width = innerWidth + 'px'; canvas.style.height = innerHeight + 'px'; };
  fit(); addEventListener('resize', fit);
  const mk = (top) => ({ x: Math.random() * W, y: top ? -10 : Math.random() * H, r: (Math.random() * 1.8 + .6) * (W / innerWidth), v: (Math.random() * .4 + .25) * speed, ph: Math.random() * 6.28, a: Math.random() * .5 + .25 });
  for (let i = 0; i < count; i++) flakes.push(mk(false));
  (function tick(t) {
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.v * (W / innerWidth); f.x += Math.sin(t / 2400 + f.ph) * .25;
      if (f.y > H + 10) Object.assign(f, mk(true));
      ctx.globalAlpha = f.a; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(tick);
  })(0);
}
