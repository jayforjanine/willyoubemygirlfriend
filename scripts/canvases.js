/**
 * Atmospheric visual canvases:
 * - #celestial-canvas: twinkling starfield + occasional shooting stars
 * - #stardust-canvas: gentle cursor/touch stardust trail
 * - #celebration-canvas: fireworks + falling rose petals + golden sparkles
 */
(function () {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setupCanvas(id) {
    const canvas = document.getElementById(id);
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    const state = { canvas, ctx, w: 0, h: 0, dpr: Math.min(window.devicePixelRatio || 1, 2) };

    function resize() {
      state.w = window.innerWidth;
      state.h = window.innerHeight;
      canvas.width = state.w * state.dpr;
      canvas.height = state.h * state.dpr;
      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);
    return state;
  }

  /* 1. Celestial Starfield + Shooting Stars */
  const sky = setupCanvas("celestial-canvas");
  if (sky) {
    const stars = Array.from({ length: 135 }, () => ({
      x: Math.random() * sky.w,
      y: Math.random() * sky.h,
      r: 0.6 + Math.random() * 1.7,
      alpha: 0.25 + Math.random() * 0.75,
      speed: 0.008 + Math.random() * 0.022,
      phase: Math.random() * Math.PI * 2,
      tint: Math.random() > 0.75 ? "#f5d393" : Math.random() > 0.6 ? "#f7bfd0" : "#fff9f2"
    }));

    const shootingStars = [];
    let nextShoot = Date.now() + 2600;

    function renderSky() {
      const { ctx, w, h } = sky;
      ctx.clearRect(0, 0, w, h);

      stars.forEach((s) => {
        s.phase += s.speed;
        const glow = prefersReducedMotion ? s.alpha : 0.3 + (Math.sin(s.phase) * 0.5 + 0.5) * 0.7;
        ctx.globalAlpha = glow;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x % w, s.y % h, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      if (!prefersReducedMotion && Date.now() > nextShoot) {
        shootingStars.push({
          x: Math.random() * w * 0.8,
          y: Math.random() * h * 0.35,
          vx: 8 + Math.random() * 5,
          vy: 3.5 + Math.random() * 2.5,
          life: 1
        });
        nextShoot = Date.now() + 4500 + Math.random() * 5500;
      }

      for (let i = shootingStars.length - 1; i >= 0; i -= 1) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life -= 0.024;
        if (st.life <= 0) {
          shootingStars.splice(i, 1);
          continue;
        }
        const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 8, st.y - st.vy * 8);
        grad.addColorStop(0, `rgba(255, 244, 214, ${st.life})`);
        grad.addColorStop(1, "rgba(244, 164, 184, 0)");
        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * 8, st.y - st.vy * 8);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      if (!prefersReducedMotion) {
        window.requestAnimationFrame(renderSky);
      }
    }

    renderSky();
  }

  /* 2. Interactive Stardust Trail */
  const dust = setupCanvas("stardust-canvas");
  const dustMotes = [];

  function spawnMotes(x, y, count) {
    if (!dust || prefersReducedMotion) return;
    for (let i = 0; i < count; i += 1) {
      if (dustMotes.length > 90) dustMotes.shift();
      dustMotes.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -0.35 - Math.random() * 0.9,
        r: 1.2 + Math.random() * 2.1,
        life: 1,
        color: Math.random() > 0.45 ? "#f5d393" : "#f7b5c8"
      });
    }
  }

  if (dust && !prefersReducedMotion) {
    let lastEmit = 0;
    window.addEventListener("pointermove", (e) => {
      const now = performance.now();
      if (now - lastEmit < 26) return;
      lastEmit = now;
      spawnMotes(e.clientX, e.clientY, 2);
    }, { passive: true });

    function renderDust() {
      const { ctx, w, h } = dust;
      ctx.clearRect(0, 0, w, h);

      for (let i = dustMotes.length - 1; i >= 0; i -= 1) {
        const m = dustMotes[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life -= 0.025;
        if (m.life <= 0) {
          dustMotes.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = m.life * 0.85;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * m.life, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      window.requestAnimationFrame(renderDust);
    }

    renderDust();
  }

  /* 3. Grand Celebration Finale (Fireworks + Rose Petals) */
  const party = setupCanvas("celebration-canvas");
  const bursts = [];
  const petals = [];
  let partyActive = false;

  const PARTY_COLORS = ["#f5d393", "#f4a4b8", "#fff6ea", "#ff9ebb", "#ffd97d", "#e3829c"];

  function createFirework(cx, cy) {
    const count = 44;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
      const speed = 1.8 + Math.random() * 4.8;
      bursts.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.012 + Math.random() * 0.008,
        size: 1.8 + Math.random() * 2.4,
        color: PARTY_COLORS[i % PARTY_COLORS.length]
      });
    }
  }

  function spawnPetals(amount) {
    if (!party) return;
    for (let i = 0; i < amount; i += 1) {
      petals.push({
        x: Math.random() * party.w,
        y: -20 - Math.random() * party.h * 0.4,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 1.3 + Math.random() * 1.8,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.06,
        size: 7 + Math.random() * 7,
        color: Math.random() > 0.35 ? "#f497b2" : "#f7d494",
        alpha: 0.78 + Math.random() * 0.22
      });
    }
  }

  function renderCelebration() {
    if (!party) return;
    const { ctx, w, h } = party;
    ctx.clearRect(0, 0, w, h);

    for (let i = bursts.length - 1; i >= 0; i -= 1) {
      const b = bursts[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.055; // soft gravity
      b.vx *= 0.985;
      b.life -= b.decay;
      if (b.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = b.life;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = petals.length - 1; i >= 0; i -= 1) {
      const p = petals[i];
      p.x += p.vx + Math.sin(p.y * 0.02) * 0.55;
      p.y += p.vy;
      p.rot += p.vRot;
      if (p.y > h + 40) {
        petals.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    if (bursts.length > 0 || petals.length > 0) {
      window.requestAnimationFrame(renderCelebration);
    } else {
      partyActive = false;
    }
  }

  function launchCelebration() {
    if (!party) return;
    const positions = [
      [0.25, 0.3],
      [0.75, 0.28],
      [0.5, 0.22],
      [0.35, 0.42],
      [0.65, 0.4]
    ];
    positions.forEach(([px, py], idx) => {
      window.setTimeout(() => {
        createFirework(party.w * px, party.h * py);
        if (!partyActive) {
          partyActive = true;
          renderCelebration();
        }
      }, idx * 240);
    });
    spawnPetals(65);
    if (!partyActive) {
      partyActive = true;
      renderCelebration();
    }
  }

  window.LoveCanvases = {
    spawnMotes,
    launchCelebration
  };
})();
