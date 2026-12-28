// Live crisp preview builders & interactivity for Manish Kumar's 7 selected projects
(() => {
  const MARKUPS = {
    'gitwrapped': `
      <div class="pv-frame pv-gitwrapped">
        <img class="pv-shot" src="assets/projects/gitwrapped-retro.webp" alt="GitWrapped Retro dashboard">
        <div class="pv-switch" role="group" aria-label="Switch GitWrapped view">
          <button type="button" class="is-active" data-src="assets/projects/gitwrapped-retro.webp">Matrix</button>
          <button type="button" data-src="assets/projects/gitwrapped-home.webp">Home</button>
        </div>
      </div>`,
    'taskflow': `
      <div class="pv-frame pv-taskflow">
        <div class="tf-top">
          <div class="tf-brand"><i></i>TASKFLOW_</div>
          <div class="tf-tabs" role="tablist" aria-label="Task filters">
            <button type="button" class="is-active" data-filter="all">ALL</button>
            <button type="button" data-filter="todo">TO DO</button>
            <button type="button" data-filter="prog">IN PROG</button>
            <button type="button" data-filter="done">DONE</button>
          </div>
        </div>
        <div class="tf-list"></div>
        <div class="tf-footer"><span>MERN · TYPESCRIPT · VITEST</span><span data-tf-count>1/3 COMPLETE</span></div>
      </div>`,
    'applylens': `
      <div class="pv-frame pv-applylens">
        <aside class="al-side">
          <div class="al-logo"><span>AL</span>ApplyLens</div>
          <nav class="al-nav"><div class="is-active">Dashboard</div><div>Explore</div><div>Saved</div><div>Tracker</div><div>AI Analysis</div></nav>
        </aside>
        <div class="al-main">
          <div class="al-head"><h4>Opportunity Intelligence</h4><span class="al-chip">● AI MATCH ON</span></div>
          <div class="al-stats">
            <div class="al-stat"><small>Tracked</small><strong>24</strong></div>
            <div class="al-stat"><small>High Fit</small><strong>09</strong></div>
            <div class="al-stat"><small>Interviews</small><strong>03</strong></div>
          </div>
          <div class="al-cards">
            <div class="al-opp"><div><strong>Full-Stack Intern · Product Team</strong><span>React · TypeScript · Node.js · Remote</span></div><div class="al-score high"><b>94% FIT</b><div class="al-bar"><i style="width:94%;color:#20c997"></i></div></div></div>
            <div class="al-opp"><div><strong>ML Engineering Intern</strong><span>Python · OpenCV · FastAPI · Hybrid</span></div><div class="al-score"><b>86% FIT</b><div class="al-bar"><i style="width:86%;color:#8b7cff"></i></div></div></div>
            <div class="al-opp"><div><strong>Software Engineer (Frontend)</strong><span>Next.js · Tailwind · REST APIs</span></div><div class="al-score mid"><b>78% FIT</b><div class="al-bar"><i style="width:78%;color:#f5b942"></i></div></div></div>
          </div>
        </div>
      </div>`,
    'focus-assistance': `
      <div class="pv-frame pv-focus">
        <canvas aria-hidden="true"></canvas>
        <div class="fa-hud">
          <div class="fa-top">
            <div class="fa-badge alert"><b><i></i>FOCUS LOST</b><div>Phone detected · 5.2s</div></div>
            <div class="fa-badge"><div><strong>FOCUS ASSISTANCE</strong></div><div style="color:#8b9eb7">YOLOv8 + MediaPipe · 30 fps</div></div>
          </div>
          <div class="fa-bot">
            <div class="fa-signals">
              <div class="fa-sig-row"><span>EYES</span><div class="fa-sig-track"><i data-sig="eyes" style="width:68%;background:#22c55e"></i></div><span data-val="eyes">0.31</span></div>
              <div class="fa-sig-row"><span>GAZE</span><div class="fa-sig-track"><i data-sig="gaze" style="width:24%;background:#38bdf8"></i></div><span data-val="gaze">0.04</span></div>
              <div class="fa-sig-row"><span>PHONE</span><div class="fa-sig-track"><i data-sig="phone" style="width:88%;background:#ff5d5d"></i></div><span data-val="phone">0.88</span></div>
            </div>
            <div class="fa-badge" style="color:#8b9eb7">M mute · P pause · Q quit</div>
          </div>
        </div>
      </div>`,
    'leetcode-pulse': `
      <div class="pv-frame pv-leetcode">
        <div class="lc-tile">
          <div class="lc-bar"><span>LEETCODE / @MANISHX01</span><span>● LIVE</span></div>
          <div class="lc-body">
            <div>
              <div class="lc-count"><strong data-lc-total>37</strong><span>PROBLEMS<br>SOLVED</span></div>
              <div class="lc-rank">GLOBAL RANK 3.37M</div>
              <div class="lc-split"><i class="e" style="width:54%"></i><i class="m" style="width:35%"></i><i class="h" style="width:11%"></i></div>
              <div class="lc-emh"><span data-lc-e>E 20</span><span data-lc-m>M 13</span><span data-lc-h>H 4</span></div>
            </div>
            <div><div style="font:600 9px/1 var(--mono);color:#9ba5c4;margin-bottom:6px;text-align:right">12W ACTIVITY</div><div class="lc-heat"></div></div>
          </div>
          <div class="lc-foot"><span>5 DAY STREAK</span><span>Python · JS · C++</span></div>
        </div>
      </div>`,
    'recent-downloads': `
      <div class="pv-frame pv-downloads">
        <div class="rd-bar"><div class="rd-workspaces"><i class="on"></i><i></i><i></i><i></i></div><div class="rd-trigger">↓ Downloads · 4</div></div>
        <div class="rd-popup">
          <div class="rd-pop-head"><strong>Recent Downloads</strong><span>~/Downloads</span></div>
          <div class="rd-list">
            <div class="rd-item"><div class="rd-ico pdf">PDF</div><div><div class="rd-name">Manish_Kumar_Resume.pdf</div><div class="rd-meta">189 KB · 2 min ago</div></div><div class="rd-open">OPEN ↗</div></div>
            <div class="rd-item"><div class="rd-ico img">IMG</div><div><div class="rd-name">gitwrapped-preview.webp</div><div class="rd-meta">36 KB · 18 min ago</div></div><div class="rd-open">OPEN ↗</div></div>
            <div class="rd-item"><div class="rd-ico zip">ZIP</div><div><div class="rd-name">leetcode-pulse-v1.0.zip</div><div class="rd-meta">412 KB · 1 hr ago</div></div><div class="rd-open">OPEN ↗</div></div>
            <div class="rd-item"><div class="rd-ico">SH</div><div><div class="rd-name">setup-ryoku-plugin.sh</div><div class="rd-meta">4.2 KB · Yesterday</div></div><div class="rd-open">OPEN ↗</div></div>
          </div>
          <div class="rd-pop-foot"><span>RYOKU · QUICKSHELL</span><span>OPEN FOLDER →</span></div>
        </div>
      </div>`,
    'travel-explorer': `
      <div class="pv-frame pv-travel">
        <img class="tr-bg" src="assets/projects/travel/hero.webp" alt="">
        <div class="tr-nav"><div class="tr-brand">Travel Explorer</div><div class="tr-links"><span>Home</span><span>Destinations</span><span>Book</span></div></div>
        <div class="tr-bottom">
          <div class="tr-copy"><h4>Explore the world with us</h4><p>Curated Indian hill-station trips, booking inquiries &amp; support chat.</p></div>
          <div class="tr-cards">
            <div class="tr-dest"><img src="assets/projects/travel/manali.webp" alt="Manali"><span>MANALI</span></div>
            <div class="tr-dest"><img src="assets/projects/travel/ooty.webp" alt="Ooty"><span>OOTY</span></div>
            <div class="tr-dest"><img src="assets/projects/travel/tawang.webp" alt="Tawang"><span>TAWANG</span></div>
          </div>
        </div>
      </div>`
  };

  function createPreviewMarkup(id) {
    return MARKUPS[id] || '';
  }

  function initPreviews(scope = document) {
    // 01. GitWrapped view toggle
    scope.querySelectorAll('.pv-gitwrapped').forEach(root => {
      if (root.dataset.pvInit) return; root.dataset.pvInit = '1';
      const img = root.querySelector('img');
      root.querySelectorAll('.pv-switch button').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation();
          root.querySelectorAll('.pv-switch button').forEach(b => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          img.src = btn.dataset.src;
        });
      });
    });

    // 02. TaskFlow interactive terminal tasks
    scope.querySelectorAll('.pv-taskflow').forEach(root => {
      if (root.dataset.pvInit) return; root.dataset.pvInit = '1';
      const listEl = root.querySelector('.tf-list');
      if (!listEl) return;
      const footEl = root.querySelector('[data-tf-count]');
      let filter = 'all';
      const tasks = [
        { id: 1, title: 'DEPLOY TO RENDER', sub: 'SET MONGODB_URI AND JWT_SECRET', status: 'done' },
        { id: 2, title: 'WRITE API TESTS', sub: 'VITEST AUTH + CRUD COVERAGE (10/10)', status: 'prog' },
        { id: 3, title: 'SHIP TASKFLOW UI', sub: 'BRUTALIST TERMINAL THEME + CI', status: 'todo' }
      ];

      function render() {
        const visible = tasks.filter(t => filter === 'all' || t.status === filter);
        listEl.innerHTML = visible.map(t => `
          <div class="tf-row ${t.status === 'done' ? 'is-done' : ''}">
            <button type="button" class="tf-check" data-toggle="${t.id}" aria-label="Toggle ${t.title}">${t.status === 'done' ? 'x' : ''}</button>
            <div>
              <div class="tf-title-line">
                <span class="tf-title">${t.title}</span>
                <span class="tf-pill ${t.status}">${t.status === 'prog' ? 'IN PROGRESS' : t.status === 'done' ? 'DONE' : 'TO DO'}</span>
              </div>
              <div class="tf-sub">${t.sub}</div>
            </div>
            <button type="button" class="tf-action" data-toggle="${t.id}">${t.status === 'done' ? 'REOPEN' : 'DONE'}</button>
          </div>
        `).join('');
        const done = tasks.filter(t => t.status === 'done').length;
        if (footEl) footEl.textContent = `${done}/${tasks.length} COMPLETE`;
      }

      root.querySelectorAll('.tf-tabs button').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation();
          filter = btn.dataset.filter;
          root.querySelectorAll('.tf-tabs button').forEach(b => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          render();
        });
      });

      listEl.addEventListener('click', e => {
        const btn = e.target.closest('[data-toggle]');
        if (!btn) return;
        e.stopPropagation();
        const t = tasks.find(x => x.id === Number(btn.dataset.toggle));
        if (!t) return;
        t.status = t.status === 'done' ? 'todo' : 'done';
        render();
      });

      render();
    });

    // 04. Focus Assistance animated CV/HUD canvas
    scope.querySelectorAll('.pv-focus').forEach(root => {
      if (root.dataset.pvInit) return; root.dataset.pvInit = '1';
      const canvas = root.querySelector('canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const eyesBar = root.querySelector('[data-sig="eyes"]');
      const gazeBar = root.querySelector('[data-sig="gaze"]');
      const phoneBar = root.querySelector('[data-sig="phone"]');
      const eyesVal = root.querySelector('[data-val="eyes"]');
      const gazeVal = root.querySelector('[data-val="gaze"]');
      const phoneVal = root.querySelector('[data-val="phone"]');
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      let t = 0;

      function draw() {
        const w = canvas.width = 640;
        const h = canvas.height = 400;
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(130, 175, 255, 0.07)';
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        for (let y = 0; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

        const cx = w * 0.48, cy = h * 0.46 + Math.sin(t * 0.03) * 3;
        ctx.strokeStyle = 'rgba(135, 204, 255, 0.35)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(cx, cy, 56, 72, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(135, 204, 255, 0.18)';
        ctx.beginPath(); ctx.moveTo(cx - 56, cy - 8); ctx.lineTo(cx + 56, cy - 8); ctx.moveTo(cx, cy - 72); ctx.lineTo(cx, cy + 72); ctx.stroke();

        for (const ex of [cx - 22, cx + 22]) {
          ctx.strokeStyle = '#38bdf8';
          ctx.beginPath(); ctx.ellipse(ex, cy - 10, 12, 6, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.arc(ex + Math.sin(t * 0.04) * 3, cy - 10, 2.5, 0, Math.PI * 2); ctx.fill();
        }

        const bx = cx - 78, by = cy - 92, bw = 156, bh = 184, c = 14;
        ctx.strokeStyle = 'rgba(210, 255, 0, 0.65)'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx, by + c); ctx.lineTo(bx, by); ctx.lineTo(bx + c, by);
        ctx.moveTo(bx + bw - c, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + c);
        ctx.moveTo(bx, by + bh - c); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + c, by + bh);
        ctx.moveTo(bx + bw - c, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by + bh - c);
        ctx.stroke();

        const px = w * 0.68, py = h * 0.50 + Math.cos(t * 0.035) * 4, pw = 68, ph = 112;
        ctx.fillStyle = 'rgba(255, 93, 93, 0.09)'; ctx.fillRect(px, py, pw, ph);
        ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = 2; ctx.strokeRect(px, py, pw, ph);
        ctx.fillStyle = '#ff5d5d'; ctx.fillRect(px, py - 18, 86, 18);
        ctx.fillStyle = '#090d12'; ctx.font = 'bold 10px monospace'; ctx.fillText('PHONE 0.88', px + 6, py - 6);

        const sy = (t * 2.2) % h;
        const grad = ctx.createLinearGradient(0, sy - 24, 0, sy + 4);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0)'); grad.addColorStop(1, 'rgba(56, 189, 248, 0.16)');
        ctx.fillStyle = grad; ctx.fillRect(0, sy - 24, w, 28);

        const ev = (0.29 + Math.sin(t * 0.04) * 0.05).toFixed(2);
        const gv = (0.04 + Math.abs(Math.sin(t * 0.03)) * 0.05).toFixed(2);
        const pv = (0.86 + Math.sin(t * 0.05) * 0.06).toFixed(2);
        if (eyesBar) eyesBar.style.width = `${Math.min(100, Number(ev) * 230)}%`;
        if (gazeBar) gazeBar.style.width = `${Math.min(100, Number(gv) * 480)}%`;
        if (phoneBar) phoneBar.style.width = `${Math.min(100, Number(pv) * 100)}%`;
        if (eyesVal) eyesVal.textContent = ev;
        if (gazeVal) gazeVal.textContent = gv;
        if (phoneVal) phoneVal.textContent = pv;
        t++;
        if (!reduce) requestAnimationFrame(draw);
      }
      draw();
    });

    // 05. LeetCode Pulse live widget
    scope.querySelectorAll('.pv-leetcode').forEach(root => {
      if (root.dataset.pvInit) return; root.dataset.pvInit = '1';
      const heat = root.querySelector('.lc-heat');
      if (heat) {
        const pattern = [0,1,0,2,0,1,0,1,2,1,0,3,1,0,0,0,1,2,1,0,1,2,3,1,0,1,2,0,0,1,0,1,0,0,2,1,2,3,2,1,0,1,0,1,2,1,3,2,1,1,0,1,2,0,1,2,2,1,0,3,2,1,0,0,1,2,3,1,2,1,1,2,1,0,2,3,2,1,0,2,1,3,2,3];
        heat.innerHTML = pattern.map(lvl => `<i class="${lvl ? 'l' + lvl : ''}"></i>`).join('');
      }
      fetch('https://alfa-leetcode-api.onrender.com/MANISHX01/solved')
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (!data || typeof data.solvedProblem !== 'number') return;
          const total = data.solvedProblem || 1;
          const e = data.easySolved ?? 0, m = data.mediumSolved ?? 0, h = data.hardSolved ?? 0;
          const el = root.querySelector('[data-lc-total]'); if (el) el.textContent = String(total);
          const eEl = root.querySelector('[data-lc-e]'); if (eEl) eEl.textContent = `E ${e}`;
          const mEl = root.querySelector('[data-lc-m]'); if (mEl) mEl.textContent = `M ${m}`;
          const hEl = root.querySelector('[data-lc-h]'); if (hEl) hEl.textContent = `H ${h}`;
          const se = root.querySelector('.lc-split .e'); if (se) se.style.width = `${(e / total) * 100}%`;
          const sm = root.querySelector('.lc-split .m'); if (sm) sm.style.width = `${(m / total) * 100}%`;
          const sh = root.querySelector('.lc-split .h'); if (sh) sh.style.width = `${(h / total) * 100}%`;
        })
        .catch(() => {});
    });
  }

  window.ProjectPreviews = { createPreviewMarkup, initPreviews };
  if (document.querySelector('.lab-grid')) initPreviews(document);
})();
