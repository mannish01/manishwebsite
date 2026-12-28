(() => {
  const EMAIL = window.profile?.email || 'manishkumar383904@gmail.com'
  const GITHUB_USER = 'mannish01'
  const RESUME = window.profile?.resume || 'assets/resume.pdf'

  const CASE_STUDIES = {
    gitwrapped: {
      title: 'GitWrapped Retro',
      category: 'Developer Tools',
      ink: '#22c55e',
      stack: ['JavaScript', 'Cloudflare Workers', '3D Isometric Canvas', 'GitHub API', 'HTML/CSS'],
      problem: 'Developers wanted a fun, shareable year-in-review for GitHub activity without waiting for slow third-party servers or giving up private tokens.',
      challenge: 'Rendering an interactive 3D isometric Code City skyline and Time Machine replay at 60 fps in plain JS while handling GitHub API rate limits gracefully on Cloudflare Workers.',
      outcome: 'Shipped a live edge-hosted Workers app with Matrix/Home modes, PR analytics, contribution streaks, and instant snapshot previews.',
      repo: 'https://github.com/mannish01/gitwrapped-retro',
      demo: 'https://gitwrapped-retro.mannish01.workers.dev/'
    },
    taskflow: {
      title: 'TaskFlow',
      category: 'Full-Stack MERN',
      ink: '#d2ff00',
      stack: ['MongoDB', 'Express', 'React', 'Node.js', 'TypeScript', 'Docker', 'Vitest'],
      problem: 'Most portfolio to-do apps skip typing, tests, and deployment hygiene — making them feel like toy demos rather than production software.',
      challenge: 'Keeping end-to-end TypeScript contracts consistent across React and Express while adding automated Vitest test suites, CI checks, and containerized builds.',
      outcome: 'Delivered a brutalist terminal-styled task manager with status filtering, optimistic updates, Docker setup, and a live deployed instance on Render.',
      repo: 'https://github.com/mannish01/TaskFlow',
      demo: 'https://taskflow-lac5.onrender.com'
    },
    applylens: {
      title: 'ApplyLens',
      category: 'AI SaaS Platform',
      ink: '#8b7cff',
      stack: ['React', 'TypeScript', 'Express', 'Prisma ORM', 'PostgreSQL', 'Tailwind CSS'],
      problem: 'Students juggle internships across dozens of portals with no central place to track fit scores, deadlines, and application status.',
      challenge: 'Designing a normalized PostgreSQL schema with Prisma ORM that supports fast filtering by fit score, role tags, and pipeline stage without N+1 queries.',
      outcome: 'Built a clean dark-mode opportunity intelligence dashboard uniting discovery, saved roles, match analysis, and application tracking.',
      repo: 'https://github.com/mannish01/ApplyLens',
      demo: ''
    },
    'focus-assistance': {
      title: 'Focus Assistance',
      category: 'Computer Vision',
      ink: '#ff7747',
      stack: ['Python', 'OpenCV', 'MediaPipe', 'YOLOv8', 'Text-to-Speech'],
      problem: 'Long solo study sessions lose momentum quickly to phone checks and drifting posture without immediate, non-intrusive feedback.',
      challenge: 'Balancing real-time frame rate (30 fps) on laptop CPUs while running both MediaPipe face/gaze landmarks and YOLOv8 phone detection without false alarms.',
      outcome: 'Implemented debounced distraction scoring, spoken voice alerts, live HUD telemetry bars, and timestamped session logs.',
      repo: 'https://github.com/mannish01/focus-assistance',
      demo: ''
    },
    'travel-explorer': {
      title: 'Travel Explorer',
      category: 'Web & PHP App',
      ink: '#ff9e42',
      stack: ['HTML5', 'CSS3', 'JavaScript', 'PHP', 'Responsive Layout'],
      problem: 'Discovering regional Indian hill-station trips often means digging through cluttered booking portals with heavy page loads.',
      challenge: 'Structuring responsive destination cards and booking inquiry forms backed by lightweight PHP handlers while keeping image payloads fast.',
      outcome: 'Shipped a visual travel guide featuring Manali, Ooty, and Tawang with inquiry handling and compressed WebP photography.',
      repo: 'https://github.com/mannish01/Travel-Explorer',
      demo: 'https://travel-explorer-web-production.up.railway.app/'
    }
  }

  // Toast helper
  const toast = document.createElement('div')
  toast.className = 'site-toast'
  toast.setAttribute('role', 'status')
  toast.setAttribute('aria-live', 'polite')
  document.body.append(toast)
  let toastTimer = null
  function showToast(msg) {
    toast.textContent = msg
    toast.classList.add('is-open')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => toast.classList.remove('is-open'), 2200)
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL)
      showToast('Email copied ✓')
    } catch {
      const ta = document.createElement('textarea')
      ta.value = EMAIL
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.append(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
      showToast('Email copied ✓')
    }
  }

  // PWA beforeinstallprompt capture
  let deferredPrompt = null
  let installBtn = null
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferredPrompt = e
    if (installBtn) installBtn.hidden = false
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    if (installBtn) installBtn.hidden = true
    showToast('App installed ✓')
  })

  async function triggerInstall() {
    if (!deferredPrompt) {
      showToast('Use browser menu → Install app')
      return
    }
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') showToast('Installing app…')
    deferredPrompt = null
    if (installBtn) installBtn.hidden = true
  }

  // Official Devicon SVG mapping for crisp tech stack badges
  const TECH_ICONS = {
    JavaScript: { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg' },
    TypeScript: { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg' },
    React: { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
    'Node.js': { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg' },
    Express: { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/express/express-original.svg', inv: true },
    MongoDB: { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg' },
    PostgreSQL: { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg' },
    'Prisma ORM': { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/prisma/prisma-original.svg', inv: true },
    'Tailwind CSS': { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg' },
    Docker: { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg' },
    Vitest: { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitejs/vitejs-original.svg' },
    Python: { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg' },
    OpenCV: { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/opencv/opencv-original.svg' },
    'Cloudflare Workers': { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cloudflareworkers/cloudflareworkers-original.svg' },
    'GitHub API': { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg', inv: true },
    'HTML/CSS': { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg' },
    HTML5: { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg' },
    CSS3: { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg' },
    PHP: { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/php/php-original.svg' }
  }

  function renderTechChip(name) {
    const ic = TECH_ICONS[name]
    if (!ic) return ''
    return `<span class="cs-tech" title="${name}" aria-label="${name}"><img src="${ic.src}" alt="${name}" loading="lazy"${ic.inv ? ' class="inv"' : ''}></span>`
  }

  // Case-study dialog
  const csDialog = document.createElement('dialog')
  csDialog.id = 'case-study'
  csDialog.setAttribute('aria-labelledby', 'cs-title')
  csDialog.innerHTML = `<img class="cs-corner-logo" src="assets/hero-portrait.png" alt="Manish logo"><div class="cs-inner"></div>`
  document.body.append(csDialog)
  const csInner = csDialog.querySelector('.cs-inner')
  let lastTrigger = null

  function openCaseStudy(id, trigger = null) {
    const item = CASE_STUDIES[id]
    if (!item) return
    lastTrigger = trigger || document.activeElement
    csDialog.style.setProperty('--cs-ink', item.ink)
    csInner.innerHTML = `
      <div class="cs-head">
        <div>
          <div class="cs-kicker">[ CASE STUDY / ${item.category} ]</div>
          <h3 id="cs-title">${item.title}</h3>
        </div>
        <button class="cs-close" type="button" aria-label="Close case study">✕</button>
      </div>
      <div class="cs-stack-row" aria-label="Tech stack">${item.stack.map(renderTechChip).join('')}</div>
      <div class="cs-grid">
        <div class="cs-block"><h4>Problem</h4><p>${item.problem}</p></div>
        <div class="cs-block"><h4>Key Technical Challenge</h4><p>${item.challenge}</p></div>
        <div class="cs-block"><h4>Outcome</h4><p>${item.outcome}</p></div>
      </div>
      <div class="cs-actions">
        ${item.demo ? `<a class="proj-link primary" href="${item.demo}" target="_blank" rel="noopener noreferrer">Live App ↗</a>` : ''}
        <a class="proj-link${item.demo ? '' : ' primary'}" href="${item.repo}" target="_blank" rel="noopener noreferrer">GitHub Repo ↗</a>
      </div>`
    csInner.querySelector('.cs-close').addEventListener('click', () => csDialog.close())
    if (!csDialog.open) csDialog.showModal()
  }

  csDialog.addEventListener('click', (e) => {
    if (e.target === csDialog) csDialog.close()
  })
  csDialog.addEventListener('close', () => {
    lastTrigger?.focus?.()
  })

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-case]')
    if (btn) {
      e.preventDefault()
      e.stopPropagation()
      openCaseStudy(btn.dataset.case, btn)
    }
  })

  // Command palette (Ctrl+K / Cmd+K)
  const cmdDialog = document.createElement('dialog')
  cmdDialog.id = 'cmd-palette'
  cmdDialog.setAttribute('aria-label', 'Command palette')
  cmdDialog.innerHTML = `
    <div class="cmd-input-wrap">
      <span>&gt;_</span>
      <input id="cmd-input" type="text" placeholder="Jump to section, project, or action…" autocomplete="off">
      <button class="cmd-esc" type="button">ESC</button>
    </div>
    <div class="cmd-list" role="listbox"></div>`
  document.body.append(cmdDialog)
  const cmdInput = cmdDialog.querySelector('#cmd-input')
  const cmdList = cmdDialog.querySelector('.cmd-list')
  cmdDialog.querySelector('.cmd-esc').addEventListener('click', () => cmdDialog.close())
  cmdDialog.addEventListener('click', (e) => { if (e.target === cmdDialog) cmdDialog.close() })

  function jumpTo(selector) {
    const el = document.querySelector(selector)
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth' })
  }

  const ACTIONS = [
    { label: 'Go to Home', meta: 'Section', run: () => jumpTo('#home') },
    { label: 'Go to About', meta: 'Section', run: () => jumpTo('#about') },
    { label: 'Go to Work', meta: 'Section', run: () => jumpTo('#work') },
    { label: 'Go to Résumé', meta: 'Section', run: () => jumpTo('#resume') },
    { label: 'Go to Socials', meta: 'Section', run: () => jumpTo('#socials') },
    ...Object.entries(CASE_STUDIES).map(([id, s]) => ({
      label: `${s.title} — Case Study`,
      meta: 'Project',
      run: () => openCaseStudy(id)
    })),
    { label: 'Copy Email Address', meta: EMAIL, run: copyEmail },
    { label: 'Download Résumé (PDF)', meta: 'File', run: () => window.open(RESUME, '_blank', 'noopener') },
    { label: 'Open GitHub Profile', meta: 'External', run: () => window.open(`https://github.com/${GITHUB_USER}`, '_blank', 'noopener') },
    { label: 'Open LinkedIn Profile', meta: 'External', run: () => window.open(window.profile?.socials?.LinkedIn || 'https://www.linkedin.com/in/mannish01/', '_blank', 'noopener') },
    { label: 'Toggle Radio Tuner', meta: 'Audio', run: () => { const d = document.querySelector('.tuner'); if (d) d.open = !d.open } },
    { label: 'Open Guestbook Wall', meta: 'Notes', run: () => window.PortfolioExtras?.openGuestbook?.() },
    { label: 'Toggle CRT Scanline Mode', meta: 'FX', run: () => window.PortfolioExtras?.toggleCrt?.() },
    { label: 'Install Portfolio App', meta: 'PWA', run: triggerInstall }
  ]

  let filtered = [...ACTIONS]
  let activeIdx = 0

  function renderCmdList() {
    if (!filtered.length) {
      cmdList.innerHTML = `<div class="cmd-empty">No matching command.</div>`
      return
    }
    cmdList.innerHTML = filtered.map((a, i) => `
      <button type="button" class="cmd-item${i === activeIdx ? ' is-active' : ''}" role="option" data-cmd="${i}">
        <span>${a.label}</span>
        <small>${a.meta}</small>
      </button>`).join('')
  }

  function openPalette() {
    cmdInput.value = ''
    filtered = [...ACTIONS]
    activeIdx = 0
    renderCmdList()
    if (!cmdDialog.open) cmdDialog.showModal()
    setTimeout(() => cmdInput.focus(), 10)
  }

  cmdInput.addEventListener('input', () => {
    const q = cmdInput.value.trim().toLowerCase()
    filtered = q ? ACTIONS.filter(a => `${a.label} ${a.meta}`.toLowerCase().includes(q)) : [...ACTIONS]
    activeIdx = 0
    renderCmdList()
  })

  cmdInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      cmdDialog.close()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      activeIdx = (activeIdx + 1) % Math.max(1, filtered.length)
      renderCmdList()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      activeIdx = (activeIdx - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length)
      renderCmdList()
    } else if (e.key === 'Enter' && filtered[activeIdx]) {
      e.preventDefault()
      const fn = filtered[activeIdx].run
      cmdDialog.close()
      fn()
    }
  })

  cmdList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cmd]')
    if (!btn) return
    const item = filtered[Number(btn.dataset.cmd)]
    if (!item) return
    cmdDialog.close()
    item.run()
  })

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      if (cmdDialog.open) cmdDialog.close()
      else openPalette()
    }
  })

  // Inject utility pills into footer + upgrade Email link to one-click copy
  const footer = document.querySelector('#socials')
  if (footer) {
    const signoff = footer.querySelector('.signoff')
    if (signoff) {
      const wrap = document.createElement('div')
      wrap.className = 'footer-utils'
      const copyIcon = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5V3.5a1.5 1.5 0 0 0-1.5-1.5H3.5A1.5 1.5 0 0 0 2 3.5V9a1.5 1.5 0 0 0 1.5 1.5h2"/></svg>'
      const checkIcon = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5"/></svg>'
      wrap.innerHTML = `
        <button type="button" class="util-pill" data-open-cmd aria-label="Open command palette">⌘K Palette</button>
        <button type="button" class="util-pill is-icon" data-copy-email aria-label="Copy email address" title="Copy email">${copyIcon}</button>
        <button type="button" class="util-pill is-accent" data-install-app hidden>Install App ↓</button>`
      const backTop = signoff.querySelector('a')
      signoff.insertBefore(wrap, backTop || null)
      wrap.querySelector('[data-open-cmd]').addEventListener('click', openPalette)
      const copyBtn = wrap.querySelector('[data-copy-email]')
      copyBtn.addEventListener('click', () => {
        copyEmail()
        copyBtn.innerHTML = checkIcon
        setTimeout(() => { copyBtn.innerHTML = copyIcon }, 1800)
      })
      installBtn = wrap.querySelector('[data-install-app]')
      installBtn.addEventListener('click', triggerInstall)
      if (deferredPrompt) installBtn.hidden = false
    }
  }

  // Live GitHub Activity Strip inside #work (its own row below header so mobile controls never overflow)
  const workHeader = document.querySelector('#work .reel > header')
  if (workHeader) {
    const strip = document.createElement('div')
    strip.className = 'gh-strip'
    strip.setAttribute('aria-label', 'Live GitHub stats')
    strip.innerHTML = `<span class="gh-live"><i aria-hidden="true"></i>@${GITHUB_USER}</span><span>REPOS <strong data-gh="repos">—</strong></span><span>STARS <strong data-gh="stars">—</strong></span><span>FOLLOWERS <strong data-gh="followers">—</strong></span>`
    workHeader.after(strip)

    const CACHE_KEY = 'mnk_gh_stats_v1'
    function paintStats(s) {
      strip.querySelector('[data-gh="repos"]').textContent = String(s.repos)
      strip.querySelector('[data-gh="stars"]').textContent = String(s.stars)
      strip.querySelector('[data-gh="followers"]').textContent = String(s.followers)
    }
    try {
      const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null')
      if (cached && Date.now() - cached.ts < 15 * 60 * 1000) {
        paintStats(cached)
      } else {
        Promise.all([
          fetch(`https://api.github.com/users/${GITHUB_USER}`).then(r => r.ok ? r.json() : null),
          fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100`).then(r => r.ok ? r.json() : null)
        ]).then(([user, repos]) => {
          if (!user) return
          const stars = Array.isArray(repos) ? repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0) : 0
          const data = { repos: user.public_repos ?? 0, stars, followers: user.followers ?? 0, ts: Date.now() }
          sessionStorage.setItem(CACHE_KEY, JSON.stringify(data))
          paintStats(data)
        }).catch(() => {})
      }
    } catch {}
  }
})()
