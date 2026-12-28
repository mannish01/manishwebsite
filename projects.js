(() => {
  const work = document.querySelector('#work')
  const projects = [
    ['gitwrapped', 'GitWrapped Retro', 'Developer tools', 'Retro Monkeytype-themed GitHub Wrapped with 3D isometric Code City, Time Machine, and deep PR analytics.', '#22c55e', 'gitwrapped-retro.webp', 'Matrix dashboard · Live Workers app', 'landscape', 'https://github.com/mannish01/gitwrapped-retro', 'https://gitwrapped-retro.mannish01.workers.dev/'],
    ['taskflow', 'TaskFlow', 'Full-stack MERN', 'Production MERN + TypeScript task manager styled like a brutalist terminal with CI, Docker, and Vitest tests.', '#d2ff00', '', 'Interactive terminal tasks · Live UI', 'landscape', 'https://github.com/mannish01/TaskFlow', 'https://taskflow-lac5.onrender.com'],
    ['applylens', 'ApplyLens', 'AI SaaS platform', 'AI-powered opportunity intelligence platform built with React, TypeScript, Express, Prisma ORM, and PostgreSQL.', '#8b7cff', '', 'Opportunity dashboard · Live UI', 'landscape', 'https://github.com/mannish01/ApplyLens', ''],
    ['focus-assistance', 'Focus Assistance', 'Computer vision', 'Real-time desk focus monitor using OpenCV, MediaPipe, and YOLOv8 with spoken distraction alerts and session logs.', '#ff7747', '', 'Animated CV/HUD · MediaPipe + YOLOv8', 'landscape', 'https://github.com/mannish01/focus-assistance', ''],
    ['travel-explorer', 'Travel Explorer', 'Web & PHP app', 'Full-stack travel discovery website with Indian hill-station guides, trip booking forms, and PHP backend.', '#ff9e42', '', 'Destination photography · WebP', 'landscape', 'https://github.com/mannish01/Travel-Explorer', 'https://travel-explorer-web-production.up.railway.app/']
  ]

  const arrowUR = '<svg class="ico-ur" viewBox="0 0 12 12" width=".85em" height=".85em" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8"/></svg>'
  const iconPrev = '<svg viewBox="0 0 16 12" width="14" height="10" fill="currentColor" aria-hidden="true"><path d="M7.5 1 1 6l6.5 5V1Zm7 0L8 6l6.5 5V1Z"/></svg>'
  const iconNext = '<svg viewBox="0 0 16 12" width="14" height="10" fill="currentColor" aria-hidden="true"><path d="M8.5 1 15 6l-6.5 5V1Zm-7 0L8 6 1.5 11V1Z"/></svg>'
  const iconClose = '<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2 2 12"/></svg>'

  work.setAttribute('aria-labelledby', 'work-heading')
  work.innerHTML = `
    <div class="wave-crest" aria-hidden="true"></div>
    <div class="reel">
      <canvas id="crt-static" width="256" height="144" aria-hidden="true"></canvas>
      <header>
        <div class="reel-left">
          <div class="reel-title-group">
            <span class="work-index">[ 02 / WORK ]</span>
            <h2 id="work-heading"><span>Selected</span> <i>work</i></h2>
          </div>
          <span class="tape"><b class="rec-dot" aria-hidden="true"></b> <span data-tape-mode>PLAY</span> &nbsp; SP &nbsp; <time>00:00:00</time></span>
        </div>
        <div class="work-controls">
          <button class="hw-btn bw-toggle" type="button" aria-label="Toggle black and white broadcast mode" aria-pressed="false">B&amp;W [OFF]</button>
          <button class="hw-btn sound" type="button" aria-label="Toggle sliding and TV static sound effects" aria-pressed="true">SFX [ON]</button>
          <span class="counter">01 / 05</span>
          <button class="step-btn" type="button" aria-label="Previous project" data-magnetic>${iconPrev}</button>
          <button class="step-btn" type="button" aria-label="Next project" data-magnetic>${iconNext}</button>
        </div>
      </header>
      <div class="film" data-cursor="DRAG">
        ${projects.map(([id, title, category, description, color, file, label, orient, repo, demo], i) => `
          <article style="--ink:${color}">
            <div class="work-copy">
              <small>[ CH 0${i + 1} / ${category} ]</small>
              <h3>${title}</h3>
              <p>${description}</p>
              <div class="work-actions">
                ${demo ? `<a class="proj-link primary" href="${demo}" target="_blank" rel="noopener noreferrer" data-magnetic>Live ${arrowUR}</a>` : `<button class="proj-link primary" type="button" data-zoom="${i}" aria-label="Live terminal preview" data-magnetic>Live ${arrowUR}</button>`}
                ${repo ? `<a class="proj-link${demo ? '' : ' primary'}" href="${repo}" target="_blank" rel="noopener noreferrer" data-magnetic>GitHub ${arrowUR}</a>` : ''}
                <button class="proj-link" type="button" data-case="${id}" data-magnetic>Details</button>
              </div>
            </div>
            <figure>
              <div class="screen ${orient}" role="button" tabindex="0" data-zoom="${i}" data-cursor="ZOOM" aria-label="Zoom ${title} preview">
                ${window.ProjectPreviews.createPreviewMarkup(id, file, label)}
              </div>
              <figcaption><span>${label}</span><span>[ 0${i + 1} ]</span></figcaption>
            </figure>
          </article>`).join('')}
      </div>
      <div class="tape-index" role="tablist" aria-label="Project chapters">
        ${projects.map(([, title], i) => `<button type="button" role="tab" data-track="${i}">0${i + 1} <span>${title}</span></button>`).join('')}
      </div>
      <div class="timeline" aria-hidden="true"><div></div></div>
    </div>`

  // Initialize live animated screens inside each CRT frame
  window.ProjectPreviews.initPreviews(work)

  // Preserve the running canvas, terminal and video when switching view.
  const lightbox = document.createElement('dialog')
  lightbox.id = 'lightbox'
  lightbox.hidden = true
  lightbox.innerHTML = `<button class="lb-close" aria-label="Close preview">${iconClose}</button><div class="lb-frame"></div>`
  document.body.append(lightbox)
  const frame = lightbox.querySelector('.lb-frame')
  let expanded = null
  function transfer(parent, node, anchor = null) {
    if (parent.moveBefore) parent.moveBefore(node, anchor)
    else parent.insertBefore(node, anchor)
    const clip = node.querySelector('video')
    if (clip && !matchMedia('(prefers-reduced-motion: reduce)').matches) clip.play().catch(() => {})
  }
  function fly(back) {
    const { screen, slot } = expanded
    const a = slot.getBoundingClientRect(), b = screen.getBoundingClientRect()
    const x = a.left + a.width / 2 - b.left - b.width / 2
    const y = a.top + a.height / 2 - b.top - b.height / 2
    const small = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(a.width / b.width).toFixed(4)}, ${(a.height / b.height).toFixed(4)})`
    // Explicit forward easing on BOTH open and close (zero harsh reverse-curve slam!)
    return screen.animate(
      back ? [{ transform: 'none' }, { transform: small }] : [{ transform: small }, { transform: 'none' }],
      {
        duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : back ? 340 : 480,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
      }
    )
  }
  function openLightbox(index) {
    if (expanded) return
    const screen = slides[index].querySelector('.screen')
    const slot = document.createElement('div')
    slot.style.height = screen.offsetHeight + 'px'
    screen.before(slot)
    expanded = { screen, slot }
    lightbox.setAttribute('aria-label', projects[index][1] + ' preview')
    lightbox.hidden = false
    lightbox.classList.toggle('mono', reel.classList.contains('is-bw'))
    lightbox.showModal()
    requestAnimationFrame(() => lightbox.classList.add('is-open'))
    screen.dataset.cursor = 'CLOSE'
    screen.setAttribute('aria-label', 'Close ' + projects[index][1] + ' preview')
    transfer(frame, screen)
    expanded.animation = fly(false)
  }
  function closeLightbox() {
    if (!expanded || expanded.closing) return
    const { screen, slot, animation } = expanded
    expanded.closing = true
    lightbox.classList.add('leaving')
    const elapsed = Number(animation.currentTime || 0)
    animation.cancel()
    const back = fly(true)
    if (elapsed > 0 && elapsed < 480) back.currentTime = 340 * (1 - elapsed / 480)
    back.onfinish = () => {
      transfer(slot.parentNode, screen, slot)
      slot.remove()
      screen.dataset.cursor = 'ZOOM'
      screen.setAttribute('aria-label', 'Zoom ' + projects[screen.dataset.zoom][1] + ' preview')
      lightbox.close()
      lightbox.hidden = true
      lightbox.classList.remove('is-open', 'leaving')
      expanded = null
      work.dispatchEvent(new Event('previewchange'))
      window.Motion?.refreshCursor()
    }
  }
  lightbox.onclick = closeLightbox
  lightbox.oncancel = e => { e.preventDefault(); closeLightbox() }

  const reel = work.querySelector('.reel')
  const staticCanvas = work.querySelector('#crt-static')
  const sctx = staticCanvas.getContext('2d')
  const sW = staticCanvas.width, sH = staticCanvas.height
  // Pre-bake 8 noise frames once at boot (~50x faster than 100k Math.random() + putImageData per frame!)
  const noiseFrames = Array.from({ length: 8 }, () => {
    const c = document.createElement('canvas')
    c.width = sW; c.height = sH
    const cctx = c.getContext('2d')
    const img = cctx.createImageData(sW, sH)
    const buf = img.data
    for (let i = 0; i < buf.length; i += 4) {
      const n = (Math.random() * 255) | 0
      const spike = Math.random() > 0.992 ? 32 : 0
      buf[i] = Math.min(255, n + spike)
      buf[i + 1] = n
      buf[i + 2] = Math.max(0, n - (spike ? 20 : 0))
      buf[i + 3] = 175
    }
    cctx.putImageData(img, 0, 0)
    return c
  })
  const tapeMode = work.querySelector('[data-tape-mode]')
  const stamp = work.querySelector('time')
  const film = work.querySelector('.film')
  const counter = work.querySelector('.counter')
  const progress = work.querySelector('.timeline div')
  const bwBtn = work.querySelector('.bw-toggle')
  const soundBtn = work.querySelector('.sound')
  const [previous, next] = work.querySelectorAll('.step-btn')
  const chapters = [...work.querySelectorAll('[data-track]')]
  const slides = [...film.children]
  const last = projects.length - 1

  let current = -1
  let targetIdx = 0
  let distance = 1
  let smoothFraction = 0
  let lastPosition = 0
  let staticAmt = 0
  let lastBuzz = -Infinity, travelSinceBuzz = 0, lastMotion = -Infinity
  let pendingChapterScroll = false

  function buzz(now) {
    if (window.SiteAudio?.isMuted() || document.hidden || now - lastBuzz < 490) return
    if (!window.SiteAudio?.ensure(false) || !window.SiteAudio.isUnlocked()) return
    lastBuzz = now
    travelSinceBuzz = 0
    window.SiteAudio.playBuffer('tuning', { gain: 0.46, rate: 0.95 + Math.random() * 0.1 })
  }

  // B&W broadcast hardware toggle
  bwBtn.onclick = () => {
    const on = bwBtn.getAttribute('aria-pressed') !== 'true'
    bwBtn.setAttribute('aria-pressed', String(on))
    bwBtn.textContent = on ? 'B&W [ON]' : 'B&W [OFF]'
    reel.classList.toggle('is-bw', on)
  }

  // Vintage CRT TV sound engine running on the shared unlocked SiteAudio context:
  // 1) Continuous speed-mapped analog TV snow static while sliding (silent at rest)
  // 2) Tactile rotary channel-switch click/thump + shots/tuning.mp3 chirp
  let snowGain = null
  let snowFilter = null
  let snowBuilt = false

  function ensureSnowGraph() {
    if (snowBuilt) return true
    const ctx = window.SiteAudio?.getContext()
    if (!ctx) return false
    try {
      const snowLen = Math.round(ctx.sampleRate * 1.4)
      const snowBuf = ctx.createBuffer(1, snowLen, ctx.sampleRate)
      const sd = snowBuf.getChannelData(0)
      for (let i = 0; i < snowLen; i++) {
        const white = Math.random() * 2 - 1
        const crackle = Math.random() > 0.996 ? (Math.random() * 2 - 1) * 1.8 : 0
        sd[i] = Math.max(-1, Math.min(1, white * 0.42 + crackle))
      }
      const snowSrc = ctx.createBufferSource()
      snowSrc.buffer = snowBuf
      snowSrc.loop = true

      snowFilter = ctx.createBiquadFilter()
      snowFilter.type = 'bandpass'
      snowFilter.frequency.value = 1950
      snowFilter.Q.value = 0.9

      snowGain = ctx.createGain()
      snowGain.gain.value = 0
      snowSrc.connect(snowFilter).connect(snowGain).connect(ctx.destination)
      snowSrc.start()
      snowBuilt = true
      return true
    } catch {
      return false
    }
  }

  window.SiteAudio?.onUnlock(() => ensureSnowGraph())
  window.SiteAudio?.onMute(muted => {
    soundBtn.textContent = muted ? 'SFX [OFF]' : 'SFX [ON]'
    soundBtn.setAttribute('aria-pressed', String(!muted))
    if (muted) updateSnowAudio(0, 0)
  })

  function updateSnowAudio(amount, speed) {
    const ctx = window.SiteAudio?.getContext()
    if (!ctx || ctx.state !== 'running') return
    if (!ensureSnowGraph() || !snowGain || !snowFilter) return
    const t = ctx.currentTime
    const active = !window.SiteAudio.isMuted() && !document.hidden && lightbox.hidden && speed > 0.03 ? amount : 0
    snowGain.gain.setTargetAtTime(active * 0.14, t, active > 0 ? 0.025 : 0.045)
    snowFilter.frequency.setTargetAtTime(1450 + Math.min(2400, speed * 900), t, 0.035)
  }

  // Old CRT TV rotary knob detent + subtle tube thump when switching channels
  function playChannelSwitch() {
    const ctx = window.SiteAudio?.getContext()
    if (!ctx || window.SiteAudio.isMuted() || document.hidden) return
    if (!window.SiteAudio.ensure(false) || ctx.state !== 'running') return
    const t = ctx.currentTime
    const clickBuffer = window.SiteAudio.getClickBuffer()

    // 1. Crisp mechanical rotary switch snap
    if (clickBuffer) {
      const snap = ctx.createBufferSource()
      snap.buffer = clickBuffer
      const hp = ctx.createBiquadFilter()
      hp.type = 'bandpass'
      hp.frequency.setValueAtTime(2200, t)
      hp.Q.value = 1.6
      const sg = ctx.createGain()
      sg.gain.setValueAtTime(0.14, t)
      sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.022)
      snap.connect(hp).connect(sg).connect(ctx.destination)
      snap.start(t)
    }

    // 2. Heavy plastic knob detent / cathode spring thump
    const thump = ctx.createOscillator()
    thump.type = 'triangle'
    thump.frequency.setValueAtTime(165, t)
    thump.frequency.exponentialRampToValueAtTime(52, t + 0.055)
    const tg = ctx.createGain()
    tg.gain.setValueAtTime(0.11, t)
    tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.062)
    thump.connect(tg).connect(ctx.destination)
    thump.start(t)
    thump.stop(t + 0.068)

    // 3. Subtle secondary detent settle click ~26ms later
    const tick = ctx.createOscillator()
    tick.type = 'sine'
    tick.frequency.setValueAtTime(980, t + 0.024)
    tick.frequency.exponentialRampToValueAtTime(340, t + 0.036)
    const kg = ctx.createGain()
    kg.gain.setValueAtTime(0.0001, t)
    kg.gain.setValueAtTime(0.032, t + 0.024)
    kg.gain.exponentialRampToValueAtTime(0.0001, t + 0.04)
    tick.connect(kg).connect(ctx.destination)
    tick.start(t)
    tick.stop(t + 0.044)
  }

  soundBtn.onclick = () => {
    const nextMuted = !window.SiteAudio?.isMuted()
    window.SiteAudio?.setMuted(nextMuted)
    if (!nextMuted) {
      window.SiteAudio?.ensure(true)
      ensureSnowGraph()
      lastBuzz = -Infinity
      playChannelSwitch()
      buzz(performance.now())
    }
  }

  // Click-to-zoom delegation (ignore clicks on interactive controls inside live previews)
  work.addEventListener('click', e => {
    if (e.target.closest('.pv-switch, .tf-tabs, .tf-check, .tf-action, a')) return
    const trigger = e.target.closest('[data-zoom]')
    if (!trigger || dragMoved) return
    openLightbox(Number(trigger.dataset.zoom))
  })

  // Measure sticky vertical travel
  let filmWidth = 1000
  function measure() {
    distance = Math.max(1, last * Math.max(work.clientWidth * 0.72, innerHeight * 0.68))
    work.style.setProperty('--travel', distance + 'px')
    filmWidth = Math.max(320, film.clientWidth * 0.9)
    previousFraction = -1
    if (expanded?.slot) expanded.slot.style.height = slides[expanded.screen.dataset.zoom]?.querySelector('figure')?.offsetHeight ? '' : expanded.slot.style.height
  }

  window.Motion?.onCancelScroll(() => { pendingChapterScroll = false })

  function applyProjectState(active) {
    current = active
    targetIdx = active
    chapters.forEach((el, i) => {
      el.setAttribute('aria-current', String(i === active))
      el.setAttribute('aria-selected', String(i === active))
    })
    counter.textContent = String(current + 1).padStart(2, '0') + ' / 05'
    previous.disabled = current === 0
    next.disabled = current === last
    work.style.setProperty('--active', projects[current][4])
    progress.style.transform = `scaleX(${((1 + active) / projects.length).toFixed(4)})`
    film.style.transform = `translate3d(${(-100 * active).toFixed(3)}%, 0, 0)`
    for (let i = 0; i < slides.length; i++) {
      const shift = Math.min(1, Math.max(-1, i - active))
      const cut = Math.abs(shift)
      if (window.Motion?.slideCuts) window.Motion.slideCuts[i] = cut
      if (copies[i]) {
        copies[i].style.transform = `translate3d(0, ${(shift * 9).toFixed(2)}svh, 0)`
        copies[i].style.opacity = Math.max(0, 1 - cut * 0.92).toFixed(3)
      }
      if (figures[i]) {
        figures[i].style.transform = `perspective(1100px) rotateY(${(shift * -14).toFixed(2)}deg) scale(${(1 - cut * 0.18).toFixed(4)})`
        figures[i].style.opacity = Math.max(0, 1 - cut * 0.72).toFixed(3)
      }
    }
  }

  function goToProject(index) {
    targetIdx = Math.max(0, Math.min(last, index))
    pendingChapterScroll = true
    if (!window.SiteAudio?.isMuted()) window.SiteAudio?.ensure(true)
    if (window.Motion?.reduced?.matches) {
      applyProjectState(targetIdx)
      return
    }
    const top = window.scrollY + work.getBoundingClientRect().top
    const scrollTarget = top + (targetIdx * distance) / last
    applyProjectState(targetIdx)
    window.Motion.scrollToY(scrollTarget, 620)
  }

  chapters.forEach((btn, i) => { btn.onclick = () => goToProject(i) })
  previous.onclick = () => goToProject((pendingChapterScroll ? targetIdx : current) - 1)
  next.onclick = () => goToProject((pendingChapterScroll ? targetIdx : current) + 1)

  // Keyboard arrow stepping when #work is in view (ignore inputs like volume slider!)
  window.addEventListener('keydown', e => {
    if (!lightbox.hidden || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return
    if (e.target.closest('input, textarea, select, [contenteditable]')) return
    const rect = work.getBoundingClientRect()
    if (rect.top > innerHeight * 0.2 || rect.bottom < innerHeight * 0.8) return
    goToProject((pendingChapterScroll ? targetIdx : current) + (e.key === 'ArrowRight' ? 1 : -1))
  })

  // Drag-to-scrub horizontal track with proper capture & pointercancel cleanup
  let dragging = false
  let dragStartX = 0
  let dragStartScroll = 0
  let dragMoved = false
  let dragPointerId = null

  film.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.target.closest('.proj-link')) return
    dragging = true
    dragMoved = false
    dragPointerId = e.pointerId
    dragStartX = e.clientX
    dragStartScroll = window.scrollY
    // Keep taps on the preview button. Drag events still bubble up to the film.
    const captureTarget = e.target.closest('.screen') || film
    captureTarget.setPointerCapture?.(e.pointerId)
    film.classList.add('is-dragging')
  })

  film.addEventListener('pointermove', e => {
    if (!dragging || e.pointerId !== dragPointerId) return
    const dx = e.clientX - dragStartX
    if (Math.abs(dx) > 6) dragMoved = true
    if (dragMoved) {
      const scrollDelta = -dx * (distance / filmWidth)
      window.Motion.snapTo(dragStartScroll + scrollDelta)
    }
  })

  function endDrag() {
    if (!dragging) return
    dragging = false
    dragPointerId = null
    film.classList.remove('is-dragging')
    setTimeout(() => { dragMoved = false }, 40)
  }
  film.addEventListener('pointerup', endDrag)
  film.addEventListener('pointercancel', endDrag)

  // Fast pre-baked noise composite (~50x faster than 100k Math.random() pixel loop!)
  let noiseIdx = 0
  function renderStatic(amount) {
    if (amount < 0.025) {
      if (staticCanvas.style.opacity !== '0') {
        staticCanvas.style.opacity = '0'
        sctx.clearRect(0, 0, sW, sH)
      }
      return
    }
    staticCanvas.style.opacity = Math.min(0.68, amount * 0.72).toFixed(3)
    noiseIdx = (noiseIdx + 1 + ((Math.random() * 3) | 0)) % noiseFrames.length
    sctx.clearRect(0, 0, sW, sH)
    sctx.drawImage(noiseFrames[noiseIdx], 0, 0)
    if (amount > 0.22) {
      const bandY = Math.floor(Math.random() * sH)
      sctx.fillStyle = `rgba(244,243,236,${(amount * 0.42).toFixed(2)})`
      sctx.fillRect(0, bandY, sW, 2)
      sctx.fillStyle = `rgba(210,255,0,${(amount * 0.24).toFixed(2)})`
      sctx.fillRect(0, (bandY + 42) % sH, sW, 1.5)
    }
  }

  // Unified FastDOM read -> write reel update loop
  let reelVisible = false
  new IntersectionObserver(([entry]) => { reelVisible = entry.isIntersecting }).observe(work)
  let previousFraction = -1
  let workRectTop = 0, workRectBottom = 0
  let lastSec = -1
  let lastMode = ''
  let tuningClass = false
  const copies = slides.map(s => s.querySelector('.work-copy'))
  const figures = slides.map(s => s.querySelector('figure'))

  window.Motion.onRead(({ reduced }) => {
    if (reduced || (!reelVisible && !staticAmt && current >= 0)) return
    const rect = work.getBoundingClientRect()
    workRectTop = rect.top
    workRectBottom = rect.bottom
  })

  window.Motion.onTick(({ dt, reduced }) => {
    if (reduced) {
      renderStatic(0)
      updateSnowAudio(0, 0)
      if (current < 0) applyProjectState(0)
      return
    }

    if (!reelVisible && !staticAmt && current >= 0) return
    const inView = workRectTop <= innerHeight * 0.35 && workRectBottom >= innerHeight * 0.45
    const rawFraction = Math.min(1, Math.max(0, -workRectTop / distance))

    if (previousFraction === rawFraction && smoothFraction === rawFraction && !staticAmt && lastPosition === smoothFraction * last && current === Math.round(lastPosition)) return
    previousFraction = rawFraction

    // Snappier follow when dragging directly, velvety smooth inertia on wheel
    const follow = dragging ? 1 : 1 - Math.exp(-dt * 0.026)
    smoothFraction += (rawFraction - smoothFraction) * follow
    if (Math.abs(rawFraction - smoothFraction) < 0.0003) smoothFraction = rawFraction

    const posNorm = smoothFraction * last
    film.style.transform = `translate3d(${(-100 * posNorm).toFixed(3)}%, 0, 0)`
    progress.style.transform = `scaleX(${((1 + posNorm) / projects.length).toFixed(4)})`

    const totalSec = Math.floor(posNorm * 15)
    if (totalSec !== lastSec) {
      lastSec = totalSec
      const m = String(Math.floor(totalSec / 60)).padStart(2, '0')
      const s = String(totalSec % 60).padStart(2, '0')
      stamp.textContent = `00:${m}:${s}`
    }

    const delta = posNorm - lastPosition
    const speed = Math.abs(delta) / (dt / 1000)
    lastPosition = posNorm

    const midTune = Math.sin((posNorm - Math.floor(posNorm)) * Math.PI)
    const speedTune = Math.min(1, speed * 0.42)
    const targetStatic = inView ? Math.min(1, Math.max(speedTune * 0.88, midTune > 0.18 && speed > 0.08 ? midTune * 0.78 : 0)) : 0
    staticAmt += (targetStatic - staticAmt) * (1 - Math.exp(-dt * (targetStatic > staticAmt ? 0.032 : 0.015)))
    if (staticAmt < 0.01) staticAmt = 0

    const isTuning = staticAmt > 0.02
    if (isTuning !== tuningClass) {
      tuningClass = isTuning
      reel.classList.toggle('is-tuning', isTuning)
    }
    if (isTuning) staticCanvas.style.setProperty('--static', staticAmt.toFixed(2))
    updateSnowAudio(staticAmt, speed)

    const clock = performance.now()
    if (inView && speed > 0.06 && lightbox.hidden) {
      if (clock - lastMotion > 250) travelSinceBuzz = 0
      lastMotion = clock
      travelSinceBuzz += Math.abs(delta)
      if (travelSinceBuzz > (clock - lastBuzz > 850 ? 0.025 : 0.45)) buzz(clock)
    }
    renderStatic(staticAmt)

    if (tapeMode) {
      const mode = staticAmt > 0.16 ? (delta >= 0 ? 'FFW' : 'REW') : 'PLAY'
      if (mode !== lastMode) { lastMode = mode; tapeMode.textContent = mode }
    }

    for (let i = 0; i < slides.length; i++) {
      const shift = Math.min(1, Math.max(-1, i - posNorm))
      const cut = Math.abs(shift)
      window.Motion.slideCuts[i] = cut
      if (copies[i]) {
        copies[i].style.transform = `translate3d(0, ${(shift * 9).toFixed(2)}svh, 0)`
        copies[i].style.opacity = Math.max(0, 1 - cut * 0.92).toFixed(3)
      }
      if (figures[i]) {
        figures[i].style.transform = `perspective(1100px) rotateY(${(shift * -14).toFixed(2)}deg) scale(${(1 - cut * 0.18).toFixed(4)})`
        figures[i].style.opacity = Math.max(0, 1 - cut * 0.72).toFixed(3)
      }
    }

    const active = Math.round(posNorm)
    if (active === current) return
    const prev = current
    current = active
    if (prev !== -1 && inView) playChannelSwitch()
    if (!pendingChapterScroll) targetIdx = active
    chapters.forEach((el, i) => {
      el.setAttribute('aria-current', String(i === active))
      el.setAttribute('aria-selected', String(i === active))
    })
    counter.textContent = String(current + 1).padStart(2, '0') + ' / 05'
    previous.disabled = current === 0
    next.disabled = current === last
    work.style.setProperty('--active', projects[current][4])
  })

  window.addEventListener('resize', measure, { passive: true })
  measure()
})()


