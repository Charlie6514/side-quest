// Visual juice: coin bursts and confetti.
const FX = (() => {

  // ---- coin burst (DOM particles) ----
  function coinBurst(x, y, count = 10) {
    const layer = document.getElementById('coin-burst-layer');
    for (let i = 0; i < count; i++) {
      const c = document.createElement('canvas');
      c.className = 'fx-coin';
      c.width = 12; c.height = 12;
      Sprites.drawCoin(c.getContext('2d'));
      c.style.left = x + 'px';
      c.style.top = y + 'px';
      layer.appendChild(c);
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 5;
      let vx = Math.cos(angle) * speed;
      let vy = Math.sin(angle) * speed - 4;
      let px = 0, py = 0, life = 0;
      const tick = () => {
        life++;
        vy += 0.35;
        px += vx; py += vy;
        c.style.transform = `translate(${px}px, ${py}px) rotate(${life * 14}deg)`;
        c.style.opacity = Math.max(0, 1 - life / 45);
        if (life < 45) requestAnimationFrame(tick);
        else c.remove();
      };
      requestAnimationFrame(tick);
    }
  }

  function coinBurstAt(el, count) {
    const r = el.getBoundingClientRect();
    coinBurst(r.left + r.width / 2, r.top + r.height / 2, count);
  }

  // ---- confetti (canvas) ----
  let confettiRunning = false;
  function confetti(canvas, durationMs = 4000) {
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    const colors = ['#ffcc33', '#ff6b9d', '#5cc9ff', '#5df086', '#c792ff', '#ff9d5c'];
    const parts = [];
    for (let i = 0; i < 120; i++) {
      parts.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height * 0.5,
        w: 6 + Math.random() * 6,
        h: 6 + Math.random() * 6,
        vx: (Math.random() - 0.5) * 2,
        vy: 2 + Math.random() * 3,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.2,
        color: colors[(Math.random() * colors.length) | 0],
      });
    }
    const start = performance.now();
    confettiRunning = true;
    function tick(now) {
      if (!confettiRunning) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const elapsed = now - start;
      for (const p of parts) {
        p.x += p.vx + Math.sin((now / 300) + p.y / 40);
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > canvas.height + 20 && elapsed < durationMs) { p.y = -20; p.x = Math.random() * canvas.width; }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (elapsed < durationMs + 2500) requestAnimationFrame(tick);
      else { confettiRunning = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
    }
    requestAnimationFrame(tick);
  }
  function stopConfetti() { confettiRunning = false; }

  // ---- toast ----
  let toastTimer = null;
  function toast(msg, ms = 2200) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), ms);
  }

  return { coinBurst, coinBurstAt, confetti, stopConfetti, toast };
})();
