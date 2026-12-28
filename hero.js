// Interactive pixel-particle animation built directly from assets/hero-portrait.png
// Preserves full ivory halftone portrait + electric yellow-lime crown, eye slash & signature!
(() => {
  const canvas = document.getElementById('bits');
  const stage = document.querySelector('.stage');
  const clock = document.querySelector('#mast time');

  // Indian Standard Time (Asia/Kolkata)
  const istFmt = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  function tickClock() {
    if (clock && !document.hidden) clock.textContent = istFmt.format(new Date()) + ' IST';
  }
  tickClock();
  setInterval(tickClock, 1000);

  if (!canvas || !stage) return;
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const W = 1200, H = 1200;
  canvas.width = W;
  canvas.height = H;

  const title = stage.querySelector('h1.hero-title');
  const outline = title ? title.cloneNode(true) : null;
  if (outline) {
    outline.className = 'outline';
    outline.setAttribute('aria-hidden', 'true');
    canvas.after(outline);
  }
  const lower = stage.querySelector('.lower');
  let particles = [];
  let ready = false;
  let entered = !document.getElementById('intro');
  let enterTime = entered ? performance.now() : 0;

  window.addEventListener('portfolio:entered', () => {
    entered = true;
    enterTime = performance.now();
  });

  // Load transparent hero PNG and sample into colored halftone particles
  const img = new Image();
  img.src = 'assets/hero-portrait.png';
  img.onload = () => {
    const sampleH = 196;
    const sampleW = Math.round(sampleH * (img.naturalWidth / img.naturalHeight));
    const off = document.createElement('canvas');
    off.width = sampleW;
    off.height = sampleH;
    const octx = off.getContext('2d', { willReadFrequently: true });
    octx.drawImage(img, 0, 0, sampleW, sampleH);
    const data = octx.getImageData(0, 0, sampleW, sampleH).data;

    // Fit nicely centered in canvas
    const drawH = H * 0.90;
    const drawW = drawH * (sampleW / sampleH);
    const offsetX = (W - drawW) / 2;
    const offsetY = (H - drawH) * 0.72;
    const cellW = drawW / sampleW;
    const cellH = drawH / sampleH;

    const list = [];
    for (let y = 0; y < sampleH; y++) {
      for (let x = 0; x < sampleW; x++) {
        const idx = (y * sampleW + x) * 4;
        const r = data[idx], g = data[idx + 1], b = data[idx + 2], a = data[idx + 3];
        if (a < 45) continue;
        // Skip very dark interior dots so the dark face shadow stays crisp & lightweight
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const isYellow = g > 180 && r > 150 && b < 130;
        if (!isYellow && lum < 55) continue;

        const ox = offsetX + (x + 0.5) * cellW;
        const oy = offsetY + (y + 0.5) * cellH;
        const ang = Math.random() * Math.PI * 2;
        const dist = 140 + Math.random() * 340;
        const size = isYellow ? Math.max(4.4, cellW * 0.96) : Math.max(3.6, cellW * (0.72 + (lum / 255) * 0.34));
        list.push({
          ox, oy,
          x: ox, y: oy,
          vx: 0, vy: 0,
          sx: ox + Math.cos(ang) * dist,
          sy: oy + Math.sin(ang) * dist - 60,
          color: `rgb(${r},${g},${b})`,
          size,
          phase: Math.random() * Math.PI * 2,
          speed: 0.7 + Math.random() * 1.4,
          delay: Math.min(0.45, Math.hypot((ox - W / 2) / 500, (oy - H / 2) / 500) * 0.25 + Math.random() * 0.12),
          yellow: isYellow
        });
      }
    }
    particles = list;
    ready = true;
    if (reduced) drawFrame(performance.now());
  };

  // Interactive pointer repulsion + click shockwave ripples
  const pointer = { x: -9999, y: -9999 };
  const pulses = [];

  function toCanvas(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (W / r.width),
      y: (e.clientY - r.top) * (H / r.height)
    };
  }

  canvas.addEventListener('pointermove', e => {
    const p = toCanvas(e);
    pointer.x = p.x;
    pointer.y = p.y;
  });
  canvas.addEventListener('pointerleave', () => { pointer.x = -9999; pointer.y = -9999; });
  canvas.addEventListener('pointerdown', e => {
    const p = toCanvas(e);
    pulses.push({ x: p.x, y: p.y, r: 0, life: 1 });
    if (pulses.length > 4) pulses.shift();
    window.Mascot?.wave('YO!', 950);
    const ctxAudio = window.SiteAudio?.getContext?.();
    if (ctxAudio && !window.SiteAudio?.isMuted?.() && ctxAudio.state === 'running') {
      try {
        const t = ctxAudio.currentTime;
        const osc = ctxAudio.createOscillator();
        const gain = ctxAudio.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(190, t);
        osc.frequency.exponentialRampToValueAtTime(52, t + 0.28);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.09, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
        osc.connect(gain).connect(ctxAudio.destination);
        osc.start(t);
        osc.stop(t + 0.36);
      } catch {}
    }
  });

  function drawFrame(now) {
    if (!ready) return;
    ctx.clearRect(0, 0, W, H);

    // Update shockwave ripples
    for (let i = pulses.length - 1; i >= 0; i--) {
      pulses[i].r += 18;
      pulses[i].life -= 0.026;
      if (pulses[i].life <= 0) pulses.splice(i, 1);
    }

    const elapsed = entered ? (now - enterTime) / 1000 : 0;
    const tSec = now * 0.001;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      let tx = p.ox;
      let ty = p.oy;

      if (!reduced && entered) {
        const prog = Math.max(0, Math.min(1, (elapsed - p.delay) / 0.85));
        const ease = 1 - Math.pow(1 - prog, 3);
        tx = p.sx + (p.ox - p.sx) * ease;
        ty = p.sy + (p.oy - p.sy) * ease;
        // Gentle breathing shimmer once settled
        if (prog >= 1) {
          tx += Math.sin(tSec * p.speed + p.phase) * (p.yellow ? 1.1 : 0.85);
          ty += Math.cos(tSec * p.speed * 0.9 + p.phase) * (p.yellow ? 1.1 : 0.85);
        }
      }

      // Hover dispersion spring
      if (!reduced && pointer.x > -900) {
        const dx = p.ox - pointer.x;
        const dy = p.oy - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 24000) {
          const d = Math.sqrt(d2) || 1;
          const force = (1 - d / 155) * 44;
          tx += (dx / d) * force;
          ty += (dy / d) * force;
        }
      }

      // Click shockwave ripple push
      for (let k = 0; k < pulses.length; k++) {
        const pl = pulses[k];
        const px = p.ox - pl.x;
        const py = p.oy - pl.y;
        const pd = Math.sqrt(px * px + py * py) || 1;
        const band = Math.abs(pd - pl.r);
        if (band < 60) {
          const push = (1 - band / 60) * pl.life * 32;
          tx += (px / pd) * push;
          ty += (py / pd) * push;
        }
      }

      // Smooth velocity lerp for velvety spring feel
      p.x += (tx - p.x) * 0.24;
      p.y += (ty - p.y) * 0.24;

      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
    }
  }

  function loop(now) {
    if (!document.hidden && ready) drawFrame(now);
    if (!reduced) requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // Subtle scroll handoff matching original hero without fighting entrance animation
  window.Motion?.onTick?.(({ smoothY }) => {
    if (reduced) return;
    const h = window.innerHeight || 720;
    const p = Math.min(1, Math.max(0, smoothY / (h * 0.95)));
    stage.classList.toggle('is-scrolling', smoothY > 8);
    if (smoothY > 4) {
      if (title) title.style.transform = `translate3d(-50%, ${(-p * 34).toFixed(1)}px, 0) rotate(-2.5deg)`;
      if (outline) outline.style.transform = `translate3d(-50%, ${(-p * 34).toFixed(1)}px, 0) rotate(-2.5deg)`;
      if (lower) lower.style.opacity = (1 - p * 1.4).toFixed(3);
    } else {
      if (title && title.style.transform) title.style.transform = '';
      if (outline && outline.style.transform) outline.style.transform = '';
      if (lower && lower.style.opacity) lower.style.opacity = '';
    }
  });
})();
