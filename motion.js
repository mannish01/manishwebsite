(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)')

  const readListeners = new Set()
  const listeners = new Set()
  const cancelCallbacks = new Set()
  const layoutCallbacks = new Set()
  let rafId = 0
  let lastNow = performance.now()
  let targetY = window.scrollY
  let smoothY = window.scrollY
  let prevSmoothY = smoothY
  let velocity = 0
  let scrollTween = null
  let wheelActive = false
  let lastWrittenY = window.scrollY
  let layoutDirty = true

  function easeAgency(t) {
    // Quintic smootherstep — zero jerk at start & end, velvety S-curve glide
    return t * t * t * (10 + t * (6 * t - 15))
  }

  function maxScroll() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  }

  function cancelScrollTween() {
    if (scrollTween) {
      scrollTween = null
      cancelCallbacks.forEach(fn => fn())
    }
  }

  function invalidateLayout() {
    layoutDirty = true
    layoutCallbacks.forEach(fn => fn())
  }

  function scrollToY(target, duration = 820) {
    const clamped = Math.max(0, Math.min(maxScroll(), target))
    wheelActive = false
    targetY = clamped
    if (reduced.matches || Math.abs(clamped - window.scrollY) < 2) {
      cancelScrollTween()
      window.scrollTo({ top: clamped, behavior: 'instant' })
      lastWrittenY = smoothY = prevSmoothY = targetY = clamped
      velocity = 0
      return
    }
    scrollTween = {
      startY: window.scrollY,
      targetY: clamped,
      startTime: performance.now(),
      duration: Math.max(320, Math.min(1250, duration))
    }
  }

  function canSmoothWheel(e) {
    if (reduced.matches || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return false
    if (document.querySelector('dialog[open]')) return false
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return false
    let node = e.target
    while (node && node !== document.body && node !== document.documentElement) {
      if (node.scrollHeight > node.clientHeight + 2) {
        const oy = getComputedStyle(node).overflowY
        if ((oy === 'auto' || oy === 'scroll') && node !== document.scrollingElement) return false
      }
      node = node.parentElement
    }
    return true
  }

  function tick(now) {
    rafId = requestAnimationFrame(tick)
    if (document.hidden) {
      lastNow = now
      return
    }
    const dt = Math.min(48, Math.max(1, now - lastNow))
    lastNow = now

    if (scrollTween) {
      const p = Math.max(0, Math.min(1, (now - scrollTween.startTime) / scrollTween.duration))
      const eased = easeAgency(p)
      const nextY = scrollTween.startY + (scrollTween.targetY - scrollTween.startY) * eased
      lastWrittenY = nextY
      targetY = nextY
      window.scrollTo({ top: nextY, behavior: 'instant' })
      if (p >= 1) scrollTween = null
    } else if (wheelActive && !reduced.matches) {
      // Lenis-grade exponential inertia damping driven by a single authoritative scrollY
      const damp = 1 - Math.exp(-dt * 0.0115)
      const nextY = smoothY + (targetY - smoothY) * damp
      if (Math.abs(targetY - nextY) < 0.25) {
        lastWrittenY = targetY
        window.scrollTo({ top: targetY, behavior: 'instant' })
        smoothY = targetY
        wheelActive = false
      } else {
        lastWrittenY = nextY
        window.scrollTo({ top: nextY, behavior: 'instant' })
        smoothY = nextY
      }
    }

    const rawY = window.scrollY
    if (reduced.matches) {
      smoothY = targetY = rawY
      velocity = 0
      wheelActive = false
    } else {
      // Keep virtual target synced if user dragged scrollbar / jumped externally
      if (!scrollTween && !wheelActive) {
        targetY = rawY
        const lerp = 1 - Math.exp(-dt * 0.018)
        smoothY += (rawY - smoothY) * lerp
        if (Math.abs(rawY - smoothY) < 0.12) smoothY = rawY
      } else if (scrollTween) {
        smoothY = rawY
      }
      const instantV = (smoothY - prevSmoothY) / (dt / 1000)
      velocity += (instantV - velocity) * (1 - Math.exp(-dt * 0.014))
      if (Math.abs(velocity) < 0.4) velocity = 0
    }
    prevSmoothY = smoothY

    const frame = { now, dt, scrollY: rawY, smoothY, velocity, reduced: reduced.matches, layoutDirty }
    layoutDirty = false
    // FastDOM strict two-phase pass: ALL layout reads before ANY style writes
    for (const fn of readListeners) fn(frame)
    for (const fn of listeners) fn(frame)
  }

  window.addEventListener('wheel', e => {
    cancelScrollTween()
    if (!canSmoothWheel(e)) {
      wheelActive = false
      targetY = window.scrollY
      return
    }
    const modeScale = e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? window.innerHeight * 0.9 : 1
    const delta = e.deltaY * modeScale
    e.preventDefault()
    if (!wheelActive) {
      targetY = window.scrollY
      smoothY = window.scrollY
      wheelActive = true
    }
    targetY = Math.max(0, Math.min(maxScroll(), targetY + delta * 0.94))
  }, { passive: false })

  window.addEventListener('touchstart', () => {
    cancelScrollTween()
    wheelActive = false
  }, { passive: true })

  window.addEventListener('mousedown', e => {
    // Cancel active smooth scroll if user grabs the native scrollbar thumb
    if (e.clientX >= document.documentElement.clientWidth - 2) {
      cancelScrollTween()
      wheelActive = false
    }
  }, { passive: true })

  window.addEventListener('keydown', e => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
      cancelScrollTween()
      wheelActive = false
    }
  }, { passive: true })

  function onRead(fn) {
    readListeners.add(fn)
    if (!rafId) rafId = requestAnimationFrame(tick)
    return () => readListeners.delete(fn)
  }

  function onTick(fn) {
    listeners.add(fn)
    if (!rafId) rafId = requestAnimationFrame(tick)
    return () => listeners.delete(fn)
  }

  // Smooth anchor navigation using our cancelable agency tween
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.target.closest('a[href^="#"]')
    if (!link) return
    const id = link.getAttribute('href')
    if (!id || id === '#') return
    const target = document.querySelector(id)
    if (!target) return
    event.preventDefault()
    const y = id === '#home' ? 0 : target.getBoundingClientRect().top + window.scrollY
    history.replaceState(null, '', id)
    if (event.detail > 0) link.blur()
    const screens = Math.abs(y - window.scrollY) / Math.max(1, window.innerHeight)
    scrollToY(y, 460 + Math.min(680, Math.sqrt(screens) * 218))
  })

  // Header polarity inversion & scroll progress hairline
  const progressBar = document.createElement('div')
  progressBar.id = 'scroll-rail'
  progressBar.setAttribute('aria-hidden', 'true')
  document.body.append(progressBar)

  const mast = document.querySelector('#mast')
  const themeSections = [
    { el: document.querySelector('#home'), theme: 'dark', nav: 'home' },
    { el: document.querySelector('#about'), theme: 'light', nav: 'about' },
    { el: document.querySelector('#work'), theme: 'dark', nav: 'work' },
    { el: document.querySelector('#resume'), theme: 'light', nav: 'resume' },
    { el: document.querySelector('#socials'), theme: 'dark', nav: 'socials' }
  ].filter(s => s.el)
  const navLinks = [...document.querySelectorAll('#mast nav a')]

  let currentTheme = ''
  let currentNav = ''
  let lastProgress = -1
  let cachedMaxY = 1
  let cachedSectionTops = []
  let navDirty = true
  let lastNavY = -1

  function measureNav() {
    cachedMaxY = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const sy = window.scrollY
    cachedSectionTops = themeSections.map(s => s.el.getBoundingClientRect().top + sy)
    navDirty = false
    lastNavY = -1
  }
  layoutCallbacks.add(() => { navDirty = true })
  const navSize = new ResizeObserver(() => { navDirty = true })
  themeSections.forEach(section => navSize.observe(section.el))
  window.addEventListener('resize', () => { invalidateLayout(); navDirty = true }, { passive: true })

  onRead(() => {
    if (navDirty) measureNav()
  })

  onTick(({ scrollY: rawY, smoothY: sy }) => {
    if (lastNavY === rawY && !navDirty) return
    lastNavY = rawY
    const prog = Math.max(0, Math.min(1, sy / cachedMaxY))
    if (Math.abs(prog - lastProgress) > 0.0004) {
      lastProgress = prog
      progressBar.style.transform = `scaleX(${prog.toFixed(4)})`
    }

    if (mast) {
      mast.classList.toggle('is-scrolled', rawY > 48)
    }

    // Probe against true viewport scrollY so #mast polarity flips lock to the exact pixel under the header
    const probeY = rawY + 66
    let activeThemeSection = themeSections[0]
    let activeNavSection = themeSections[0]
    for (let i = 0; i < themeSections.length; i++) {
      if (cachedSectionTops[i] <= probeY) {
        activeThemeSection = themeSections[i]
        activeNavSection = themeSections[i]
      }
    }
    if (rawY >= cachedMaxY - 24) {
      activeNavSection = themeSections[themeSections.length - 1]
    }
    if (activeThemeSection && activeThemeSection.theme !== currentTheme) {
      currentTheme = activeThemeSection.theme
      document.body.dataset.theme = currentTheme
    }
    if (activeNavSection && activeNavSection.nav !== currentNav) {
      currentNav = activeNavSection.nav
      for (const a of navLinks) {
        const match = a.getAttribute('href') === '#' + currentNav
        a.classList.toggle('is-active', match)
        if (match) a.setAttribute('aria-current', 'true')
        else a.removeAttribute('aria-current')
      }
    }
  })

  // Guaranteed-visible IntersectionObserver reveals (replaces clipped view() timeline)
  let revealObserver = null
  function observeReveals(root = document) {
    const targets = [...root.querySelectorAll('[data-reveal]:not(.is-visible)')]
    if (!targets.length) return
    if (reduced.matches || !('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('is-visible'))
      return
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            revealObserver.unobserve(entry.target)
          }
        }
      }, { threshold: 0.02, rootMargin: '0px 0px -2% 0px' })
    }
    for (const el of targets) {
      const rect = el.getBoundingClientRect()
      if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
        el.classList.add('is-visible')
      } else {
        revealObserver.observe(el)
      }
    }
  }

  // Fallback sweep so elements at page bottom never get stuck hidden (self-removes when done)
  let revealsDone = false
  function checkBottomReveals() {
    if (revealsDone) return
    const pending = document.querySelectorAll('[data-reveal]:not(.is-visible)')
    if (!pending.length) {
      revealsDone = true
      window.removeEventListener('scroll', checkBottomReveals)
      return
    }
    if (window.scrollY + window.innerHeight < cachedMaxY + window.innerHeight - 60) return
    pending.forEach(el => {
      el.classList.add('is-visible')
      revealObserver?.unobserve(el)
    })
  }
  window.addEventListener('scroll', checkBottomReveals, { passive: true })
  window.addEventListener('resize', () => observeReveals(), { passive: true })
  window.addEventListener('load', () => {
    invalidateLayout()
    observeReveals()
    checkBottomReveals()
  })

  // Custom agency cursor + magnetic micro-pull (fine pointer desktop only)
  function initCursor() {
    if (!finePointer.matches || reduced.matches) return
    const dot = document.createElement('div')
    dot.className = 'cursor-dot'
    dot.setAttribute('aria-hidden', 'true')

    const ring = document.createElement('div')
    ring.className = 'cursor-ring'
    ring.setAttribute('aria-hidden', 'true')
    const label = document.createElement('span')
    ring.append(label)

    document.body.append(ring, dot)
    document.body.classList.add('has-cursor')

    let tx = -100, ty = -100
    let rx = -100, ry = -100
    let active = false
    let hoveredText = ''
    let hoveredMode = ''

    function applyCursorFromTarget(target) {
      if (!target || !document.body.contains(target)) {
        hoveredText = ''
        hoveredMode = ''
        label.textContent = ''
        ring.dataset.state = ''
        dot.dataset.state = ''
        return
      }
      const inLightbox = target.closest('#lightbox')
      const btnOrLink = target.closest('button, a, summary, [role="button"]')
      let nextText = ''
      let nextMode = ''

      if (inLightbox) {
        nextMode = btnOrLink ? 'hover' : ''
      } else if (btnOrLink?.dataset?.cursor) {
        nextText = btnOrLink.dataset.cursor
        nextMode = 'label'
      } else if (btnOrLink) {
        nextMode = 'hover'
      } else {
        const labeled = target.closest('[data-cursor]')
        if (labeled?.dataset?.cursor) {
          nextText = labeled.dataset.cursor
          nextMode = 'label'
        }
      }

      if (nextText !== hoveredText || nextMode !== hoveredMode) {
        hoveredText = nextText
        hoveredMode = nextMode
        label.textContent = nextText
        ring.dataset.state = nextMode
        dot.dataset.state = nextMode
      }
    }

    let scrollRefreshTimer = 0
    function refreshCursor() {
      if (!active || tx < 0 || ty < 0) return
      applyCursorFromTarget(document.elementFromPoint(tx, ty))
    }

    // Unified single pointermove listener for cursor tracking + magnetic pull (cached rect!)
    let activeMag = null
    let magRect = null
    window.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return
      tx = e.clientX
      ty = e.clientY
      if (!active) {
        rx = tx
        ry = ty
        active = true
        dot.classList.add('is-on')
        ring.classList.add('is-on')
      }
      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`
      applyCursorFromTarget(e.target)

      if (!reduced.matches) {
        const el = e.target.closest('[data-magnetic]')
        if (el !== activeMag) {
          if (activeMag) {
            activeMag.style.setProperty('--mag-x', '0px')
            activeMag.style.setProperty('--mag-y', '0px')
          }
          activeMag = el
          magRect = el ? el.getBoundingClientRect() : null
        }
        if (activeMag && magRect && magRect.width > 0 && magRect.height > 0) {
          const mx = Math.max(-1, Math.min(1, (e.clientX - (magRect.left + magRect.width / 2)) / (magRect.width / 2)))
          const my = Math.max(-1, Math.min(1, (e.clientY - (magRect.top + magRect.height / 2)) / (magRect.height / 2)))
          activeMag.style.setProperty('--mag-x', (mx * 6).toFixed(2) + 'px')
          activeMag.style.setProperty('--mag-y', (my * 4).toFixed(2) + 'px')
        }
      }
    }, { passive: true })

    window.addEventListener('scroll', () => {
      activeMag = null
      magRect = null
      clearTimeout(scrollRefreshTimer)
      scrollRefreshTimer = setTimeout(refreshCursor, 110)
    }, { passive: true })
    window.Motion._refreshCursor = refreshCursor

    window.addEventListener('pointerdown', () => ring.classList.add('is-down'), { passive: true })
    window.addEventListener('pointerup', () => ring.classList.remove('is-down'), { passive: true })
    document.addEventListener('pointerleave', () => {
      active = false
      if (activeMag) {
        activeMag.style.setProperty('--mag-x', '0px')
        activeMag.style.setProperty('--mag-y', '0px')
        activeMag = null
        magRect = null
      }
      dot.classList.remove('is-on')
      ring.classList.remove('is-on')
    })

    document.addEventListener('pointerout', e => {
      const el = e.target.closest('[data-magnetic]')
      if (el && !el.contains(e.relatedTarget)) {
        el.style.setProperty('--mag-x', '0px')
        el.style.setProperty('--mag-y', '0px')
        if (el === activeMag) { activeMag = null; magRect = null }
      }
    })

    onTick(({ dt }) => {
      if (!active) return
      const dx = tx - rx
      const dy = ty - ry
      if (Math.abs(dx) < 0.08 && Math.abs(dy) < 0.08) return
      const follow = 1 - Math.exp(-dt * 0.02)
      rx += dx * follow
      ry += dy * follow
      ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`
    })
  }

  // Unified global audio engine: ONE shared AudioContext unlocked eagerly on load
  // and on any first user gesture across the entire page so cards, TV scrolling,
  // intro score, mascot, and paper sounds work without separate per-widget clicks.
  const SiteAudio = (() => {
    const AC = window.AudioContext || window.webkitAudioContext
    let ctx = null
    let noiseBuf = null
    let clickBuf = null
    let muted = false
    let unlockedFired = false
    let lastRetryAt = 0
    const buffers = new Map()
    const loadingBuffers = new Map()
    const unlockListeners = new Set()
    const muteListeners = new Set()

    function initCtx() {
      if (ctx || !AC) return ctx
      try {
        ctx = new AC()
        const nLen = Math.round(ctx.sampleRate * 0.2)
        noiseBuf = ctx.createBuffer(1, nLen, ctx.sampleRate)
        const nd = noiseBuf.getChannelData(0)
        for (let i = 0; i < nLen; i++) nd[i] = Math.random() * 2 - 1

        const cLen = Math.round(ctx.sampleRate * 0.025)
        clickBuf = ctx.createBuffer(1, cLen, ctx.sampleRate)
        const cd = clickBuf.getChannelData(0)
        for (let i = 0; i < cLen; i++) {
          cd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.0045))
        }

        ctx.addEventListener('statechange', () => {
          if (ctx.state === 'running' && !unlockedFired) {
            unlockedFired = true
            unlockListeners.forEach(fn => fn(ctx))
          }
        })
      } catch {
        return null
      }
      return ctx
    }

    function loadBuffer(name, url) {
      if (buffers.has(name) || loadingBuffers.has(name)) return loadingBuffers.get(name)
      const p = fetch(url)
        .then(r => r.ok ? r.arrayBuffer() : Promise.reject())
        .then(ab => {
          const c = initCtx()
          return c ? c.decodeAudioData(ab) : null
        })
        .then(buf => { if (buf) buffers.set(name, buf); return buf })
        .catch(() => null)
      loadingBuffers.set(name, p)
      return p
    }

    function ensure(fromGesture = true) {
      const c = initCtx()
      if (!c) return false
      if (c.state === 'running') {
        if (!unlockedFired) {
          unlockedFired = true
          unlockListeners.forEach(fn => fn(c))
        }
        return true
      }
      const now = performance.now()
      if (!fromGesture && now - lastRetryAt < 380) return false
      lastRetryAt = now
      c.resume().then(() => {
        if (c.state === 'running' && !unlockedFired) {
          unlockedFired = true
          unlockListeners.forEach(fn => fn(c))
        }
      }).catch(() => {})
      return c.state === 'running'
    }

    function playBuffer(name, { gain = 0.45, rate = 1 } = {}) {
      if (muted || document.hidden || !ensure(false)) return null
      const buf = buffers.get(name)
      if (!buf || !ctx || ctx.state !== 'running') return null
      try {
        const src = ctx.createBufferSource()
        src.buffer = buf
        src.playbackRate.value = rate
        const g = ctx.createGain()
        g.gain.value = gain
        src.connect(g).connect(ctx.destination)
        src.start()
        return { src, gain: g }
      } catch { return null }
    }

    function playCardFlick(kind = 'flip') {
      if (muted || document.hidden || !ensure(false) || !ctx || !noiseBuf || ctx.state !== 'running') return
      const t = ctx.currentTime
      const src = ctx.createBufferSource()
      src.buffer = noiseBuf
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      const g = ctx.createGain()
      if (kind === 'hover') {
        filter.frequency.setValueAtTime(1600, t)
        filter.frequency.exponentialRampToValueAtTime(3400, t + 0.045)
        filter.Q.value = 2.2
        g.gain.setValueAtTime(0.0001, t)
        g.gain.exponentialRampToValueAtTime(0.036, t + 0.011)
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.052)
        src.connect(filter).connect(g).connect(ctx.destination)
        src.start(t)
        src.stop(t + 0.058)
      } else {
        filter.frequency.setValueAtTime(1400, t)
        filter.frequency.exponentialRampToValueAtTime(4600, t + 0.055)
        filter.Q.value = 1.4
        g.gain.setValueAtTime(0.0001, t)
        g.gain.exponentialRampToValueAtTime(0.11, t + 0.008)
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085)
        src.connect(filter).connect(g).connect(ctx.destination)
        src.start(t)
        src.stop(t + 0.09)

        const tap = ctx.createOscillator()
        tap.type = 'triangle'
        tap.frequency.setValueAtTime(240, t + 0.015)
        tap.frequency.exponentialRampToValueAtTime(95, t + 0.05)
        const tg = ctx.createGain()
        tg.gain.setValueAtTime(0.06, t + 0.015)
        tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.055)
        tap.connect(tg).connect(ctx.destination)
        tap.start(t + 0.015)
        tap.stop(t + 0.06)
      }
    }

    // Eagerly initialize & try unlocking immediately on load (succeeds where browser permits autoplay)
    initCtx()
    ensure(false)
    loadBuffer('tuning', 'shots/tuning.mp3')
    loadBuffer('page-turn', 'shots/page-turn.mp3')
    loadBuffer('reveal', 'shots/reveal.mp3')

    const gestureEvents = ['pointerdown', 'mousedown', 'touchstart', 'touchend', 'click', 'keydown', 'keyup']
    const onGesture = () => ensure(true)
    const onPassiveTry = () => ensure(false)
    for (const ev of gestureEvents) {
      window.addEventListener(ev, onGesture, { capture: true, passive: true })
    }
    window.addEventListener('wheel', onPassiveTry, { capture: true, passive: true })
    window.addEventListener('pointermove', onPassiveTry, { capture: true, passive: true })

    function cleanupUnlockListeners() {
      for (const ev of gestureEvents) window.removeEventListener(ev, onGesture, { capture: true })
      window.removeEventListener('wheel', onPassiveTry, { capture: true })
      window.removeEventListener('pointermove', onPassiveTry, { capture: true })
    }
    unlockListeners.add(cleanupUnlockListeners)

    return {
      getContext: () => initCtx(),
      getNoiseBuffer: () => noiseBuf,
      getClickBuffer: () => clickBuf,
      hasBuffer: name => buffers.has(name),
      isUnlocked: () => Boolean(ctx && ctx.state === 'running'),
      isMuted: () => muted,
      setMuted(v) {
        muted = Boolean(v)
        muteListeners.forEach(fn => fn(muted))
      },
      ensure,
      loadBuffer,
      playBuffer,
      playCardFlick,
      onUnlock(fn) {
        unlockListeners.add(fn)
        if (ctx && ctx.state === 'running') fn(ctx)
        return () => unlockListeners.delete(fn)
      },
      onMute(fn) {
        muteListeners.add(fn)
        return () => muteListeners.delete(fn)
      }
    }
  })()
  window.SiteAudio = SiteAudio

  function initMascot() {
    const svg = document.querySelector('#mast .orbit')
    const brand = document.querySelector('#mast .brand')
    if (!svg || !brand) return

    const ant = svg.querySelector('.m-ant')
    const armL = svg.querySelector('.m-arm-l')
    const armR = svg.querySelector('.m-arm-r')
    const eyes = svg.querySelector('.m-eyes')
    const blinkGroup = svg.querySelector('.blink')
    const mouth = svg.querySelector('.m-mouth')
    const ring = svg.querySelector('.m-ring')
    const tuner = document.querySelector('details.tuner')
    if (!ant || !armL || !armR || !eyes || !blinkGroup || !mouth) return

    const bubble = document.createElement('span')
    bubble.className = 'mascot-bubble'
    bubble.setAttribute('aria-hidden', 'true')
    brand.append(bubble)

    if (reduced.matches) {
      svg.addEventListener('click', e => {
        e.preventDefault()
        e.stopPropagation()
        bubble.textContent = 'HI!'
        bubble.classList.add('is-open')
        setTimeout(() => bubble.classList.remove('is-open'), 1500)
      })
      return
    }

    svg.classList.add('is-live')
    svg.dataset.cursor = 'BOOP'

    let px = innerWidth * 0.5, py = innerHeight * 0.35
    let mascotCX = 80, mascotCY = 40, mascotW = 48, mascotH = 44
    function cacheMascotAnchor() {
      const r = brand.getBoundingClientRect()
      mascotW = svg.clientWidth || 48
      mascotH = svg.clientHeight || 44
      mascotCX = r.right - mascotW * 0.5
      mascotCY = r.top + r.height * 0.5
    }
    cacheMascotAnchor()
    window.addEventListener('resize', cacheMascotAnchor, { passive: true })
    window.addEventListener('load', cacheMascotAnchor, { once: true })

    let lookX = 0, lookY = 0
    let bodyTilt = 0
    let curArmL = 0, curArmR = 0, curEyeY = 1
    let fastScrollState = false
    let lastSvgTf = '', lastAntTf = '', lastArmLTf = '', lastArmRTf = ''
    let lastEyeTf = '', lastBlinkTf = '', lastRingTf = '', lastLit = false
    let lastActiveAt = performance.now()
    let bubbleTimer = 0
    let boopIdx = 0
    let hopTime = -1
    let spinDir = 1
    let waveTimer = 0
    let blinkTimer = 0
    let nextBlink = 2800
    let sectionSeen = ''
    let wasRadioPlaying = false
    let litUntil = 0

    const boopWords = ['BOOP!', 'HI!', 'YO!', 'WEE!', 'SHIP IT', 'NICE!']
    const mouthSmile = 'M36 55q6 8 13 0'
    const mouthGrin = 'M34 54q8 11 16 0'
    const mouthOh = 'M40 56a3.5 4.2 0 1 0 7 0a3.5 4.2 0 1 0 -7 0'
    const mouthFlat = 'M37 57q5.5 1 11 0'
    let currentMouth = mouthSmile

    function setMouth(d) {
      if (d === currentMouth) return
      currentMouth = d
      mouth.setAttribute('d', d)
    }

    function showBubble(text, ms = 1650, mood = '') {
      clearTimeout(bubbleTimer)
      bubble.textContent = text
      bubble.dataset.mood = mood
      bubble.classList.add('is-open')
      if (ms > 0) {
        bubbleTimer = setTimeout(() => {
          bubble.classList.remove('is-open')
        }, ms)
      }
    }

    function chirp(kind = 'boop') {
      const ctx = window.SiteAudio?.getContext()
      if (!ctx || window.SiteAudio.isMuted() || document.hidden) return
      if (!window.SiteAudio.ensure(false) || ctx.state !== 'running') return
      try {
        const now = ctx.currentTime
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'triangle'
        const startF = kind === 'boop' ? 420 + (boopIdx % 3) * 70 : 520
        const endF = kind === 'boop' ? startF * 1.48 : 660
        osc.frequency.setValueAtTime(startF, now)
        osc.frequency.exponentialRampToValueAtTime(endF, now + 0.085)
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.linearRampToValueAtTime(0.06, now + 0.015)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(now)
        osc.stop(now + 0.17)
      } catch {}
    }

    function triggerHop(withBubble = true) {
      hopTime = 0
      spinDir = Math.random() > 0.25 ? 1 : -1
      waveTimer = 1400
      litUntil = performance.now() + 1400
      lastActiveAt = performance.now()
      if (withBubble) {
        showBubble(boopWords[boopIdx % boopWords.length], 1500)
        boopIdx++
      }
      chirp('boop')
    }

    svg.addEventListener('click', e => {
      e.preventDefault()
      e.stopPropagation()
      triggerHop(true)
    })

    svg.addEventListener('pointerenter', () => {
      waveTimer = Math.max(waveTimer, 1100)
      litUntil = performance.now() + 900
      lastActiveAt = performance.now()
    })

    window.addEventListener('pointermove', e => {
      px = e.clientX
      py = e.clientY
      lastActiveAt = performance.now()
      if (bubble.dataset.mood === 'sleep' && bubble.classList.contains('is-open')) {
        bubble.classList.remove('is-open')
        bubble.dataset.mood = ''
      }
    }, { passive: true })

    window.addEventListener('scroll', () => {
      lastActiveAt = performance.now()
      if (bubble.dataset.mood === 'sleep' && bubble.classList.contains('is-open')) {
        bubble.classList.remove('is-open')
        bubble.dataset.mood = ''
      }
    }, { passive: true })

    window.addEventListener('pointerdown', e => {
      if (e.target.closest('.hand-card')) {
        waveTimer = Math.max(waveTimer, 800)
        litUntil = performance.now() + 850
        showBubble('NICE!', 1100)
      } else if (e.target.closest('[data-magnetic]')) {
        litUntil = performance.now() + 550
      }
    }, { passive: true })

    window.addEventListener('portfolio:entered', () => {
      waveTimer = 1800
      litUntil = performance.now() + 1800
      showBubble('HI!', 1900)
    })

    window.Mascot = {
      say: (text, ms = 1500) => showBubble(text, ms),
      hop: () => triggerHop(false),
      wave: (ms = 1200) => { waveTimer = Math.max(waveTimer, ms); litUntil = performance.now() + ms }
    }

    onTick(({ now, dt, velocity: scrollVel }) => {
      if(!document.body.classList.contains("entered"))return
      const t = now * 0.001
      const radioPlaying = Boolean(tuner?.classList.contains('is-playing'))
      const idleMs = now - lastActiveAt
      const sleepy = !radioPlaying && idleMs > 12000 && Math.abs(scrollVel) < 40 && hopTime < 0

      if (radioPlaying && !wasRadioPlaying) {
        showBubble('VIBE ♪', 1700)
        litUntil = now + 2000
      }
      wasRadioPlaying = radioPlaying

      if (currentNav && currentNav !== sectionSeen) {
        sectionSeen = currentNav
        if (document.body.classList.contains('entered')) {
          if (currentNav === 'work') { waveTimer = Math.max(waveTimer, 900); showBubble('BUILD', 1200) }
          else if (currentNav === 'resume') { showBubble('HIRE?', 1350); litUntil = now + 1350 }
          else if (currentNav === 'socials') { waveTimer = Math.max(waveTimer, 1100); showBubble('SAY HI', 1350) }
        }
      }

      if (sleepy && bubble.dataset.mood !== 'sleep') {
        showBubble('zZz', 0, 'sleep')
      }

      // Cache fixed mascot center (avoid forced getBoundingClientRect() every rAF frame!)
      const rawDX = mascotW > 0 ? Math.max(-1, Math.min(1, (px - mascotCX) / 280)) : 0
      const rawDY = mascotH > 0 ? Math.max(-1, Math.min(1, (py - mascotCY) / 240)) : 0
      const follow = 1 - Math.exp(-dt * 0.012)
      lookX += ((sleepy ? 0 : rawDX) - lookX) * follow
      lookY += ((sleepy ? 0.35 : rawDY) - lookY) * follow

      // Smooth C1/C2 scroll momentum tilt & hermite hop physics (zero jerk discontinuities)
      const scrollTiltTarget = Math.max(-14, Math.min(14, scrollVel * 0.0085))
      bodyTilt += (scrollTiltTarget - bodyTilt) * (1 - Math.exp(-dt * 0.011))

      let hopY = 0, hopRot = 0, hopScaleX = 1, hopScaleY = 1
      if (hopTime >= 0) {
        hopTime += dt
        const p = hopTime / 820
        if (p >= 1) {
          hopTime = -1
        } else {
          // Smooth anticipation dip -> airborne arc -> gentle cushioned settle
          const ss = v => v * v * (3 - 2 * v)
          hopY = p < 0.16 ? 4.5 * Math.sin((p / 0.16) * Math.PI) : -Math.sin(((p - 0.16) / 0.84) * Math.PI) * 7.5
          const spinP = ss(Math.max(0, Math.min(1, (p - 0.06) / 0.88)))
          hopRot = spinP * 360 * spinDir
          const stretch = Math.sin(p * Math.PI * 2) * (1 - p) * -0.095
          hopScaleY = 1 + stretch
          hopScaleX = 1 - stretch * 0.72
        }
      }

      if (waveTimer > 0) waveTimer = Math.max(0, waveTimer - dt)

      // Hysteresis prevents abrupt fastScroll arm/mouth flicker near threshold
      const absV = Math.abs(scrollVel)
      if (!fastScrollState && absV > 700) fastScrollState = true
      else if (fastScrollState && absV < 420) fastScrollState = false

      const beatY = radioPlaying ? -Math.abs(Math.sin(t * 6.8)) * 5 : Math.sin(t * 1.9) * 3.2
      const beatRot = radioPlaying ? Math.sin(t * 3.4) * 10 : Math.sin(t * 1.35) * 6
      const leanRot = lookX * 6.5 + bodyTilt
      const finalY = beatY + hopY + (sleepy ? 2.4 : 0)
      const finalRot = beatRot + leanRot + hopRot

      const svgTf = `translate3d(0, ${finalY.toFixed(1)}px, 0) rotate(${finalRot.toFixed(1)}deg) scale(${hopScaleX.toFixed(3)}, ${hopScaleY.toFixed(3)})`
      if (svgTf !== lastSvgTf) { lastSvgTf = svgTf; svg.style.transform = svgTf }

      const antRot = Math.sin(t * (radioPlaying ? 6.8 : 2.3) - 0.5) * (radioPlaying ? 8.5 : 3.8) - bodyTilt * 0.65
      const antTf = `rotate(${antRot.toFixed(1)}deg)`
      if (antTf !== lastAntTf) { lastAntTf = antTf; ant.style.transform = antTf }

      const waving = waveTimer > 0 || hopTime >= 0
      const targetArmL = radioPlaying
        ? Math.sin(t * 6.8) * 26 - 10
        : fastScrollState ? -28 : waving ? Math.sin(t * 14) * 18 - 15 : Math.sin(t * 1.9 + 0.8) * 6.5
      const targetArmR = radioPlaying
        ? Math.sin(t * 6.8 + Math.PI) * 26 + 10
        : fastScrollState ? 28 : waving ? -Math.sin(t * 14) * 32 - 26 : -Math.sin(t * 1.9 + 0.8) * 6.5
      const armLerp = 1 - Math.exp(-dt * 0.015)
      curArmL += (targetArmL - curArmL) * armLerp
      curArmR += (targetArmR - curArmR) * armLerp
      const armLTf = `rotate(${curArmL.toFixed(1)}deg)`
      const armRTf = `rotate(${curArmR.toFixed(1)}deg)`
      if (armLTf !== lastArmLTf) { lastArmLTf = armLTf; armL.style.transform = armLTf }
      if (armRTf !== lastArmRTf) { lastArmRTf = armRTf; armR.style.transform = armRTf }

      const eyeTf = `translate(${(lookX * 4.2).toFixed(1)}px, ${(lookY * 3).toFixed(1)}px)`
      if (eyeTf !== lastEyeTf) { lastEyeTf = eyeTf; eyes.style.transform = eyeTf }

      blinkTimer += dt
      let targetEyeY = 1
      if (sleepy) {
        targetEyeY = 0.14
      } else if (fastScrollState || hopTime >= 0) {
        targetEyeY = 1.15
      } else if (blinkTimer >= nextBlink) {
        const bp = (blinkTimer - nextBlink) / 160
        if (bp >= 1) {
          blinkTimer = 0
          nextBlink = 2400 + Math.random() * 2800
        } else {
          targetEyeY = Math.max(0.08, Math.abs(Math.cos(bp * Math.PI)))
        }
      }
      curEyeY += (targetEyeY - curEyeY) * (1 - Math.exp(-dt * 0.028))
      const blinkTf = `scaleY(${curEyeY.toFixed(3)})`
      if (blinkTf !== lastBlinkTf) { lastBlinkTf = blinkTf; blinkGroup.style.transform = blinkTf }

      if (sleepy) setMouth(mouthFlat)
      else if (fastScrollState || (hopTime >= 0 && hopTime < 440)) setMouth(mouthOh)
      else if (radioPlaying || waving) setMouth(mouthGrin)
      else setMouth(mouthSmile)

      if (ring) {
        const ringTf = `translateY(${(Math.sin(t * 2.4) * 1.3).toFixed(2)}px)`
        if (ringTf !== lastRingTf) { lastRingTf = ringTf; ring.style.transform = ringTf }
      }

      const lit = radioPlaying || fastScrollState || now < litUntil
      if (lit !== lastLit) { lastLit = lit; svg.classList.toggle('is-lit', lit) }
    })
  }

  // Expose API before other modules execute
  window.Motion = {
    reduced,
    onRead,
    onTick,
    onCancelScroll(fn) {
      cancelCallbacks.add(fn)
      return () => cancelCallbacks.delete(fn)
    },
    invalidateLayout,
    scrollToY,
    slideCuts: [0, 1, 1, 1, 1],
    snapTo(y) {
      cancelScrollTween()
      wheelActive = false
      const clamped = Math.max(0, Math.min(maxScroll(), y))
      window.scrollTo({ top: clamped, behavior: 'instant' })
      lastWrittenY = targetY = smoothY = prevSmoothY = clamped
      velocity = 0
    },
    removeIntroSpace(distance){
      if (scrollTween) {
        scrollTween.startY -= distance
        scrollTween.targetY = Math.max(0, scrollTween.targetY - distance)
      }
      const top = Math.max(0, window.scrollY - distance)
      document.querySelector('#home').style.setProperty('--approach', '0px')
      window.scrollTo({ top, behavior: 'instant' })
      lastWrittenY = targetY = smoothY = prevSmoothY = top
      velocity = 0
      invalidateLayout()
    },
    observeReveals,
    setCursorLabel(el, text) {
      if (!el) return
      if (text) el.dataset.cursor = text
      else delete el.dataset.cursor
      if (window.Motion._refreshCursor) window.Motion._refreshCursor()
    },
    refreshCursor() {
      if (window.Motion._refreshCursor) window.Motion._refreshCursor()
    },
    get smoothY() { return smoothY },
    get velocity() { return velocity }
  }

  let initialized = false
  function bootUI() {
    if (initialized) return
    initialized = true
    observeReveals()
    initCursor()
    initMascot()
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootUI, { once: true })
  } else {
    bootUI()
  }
})()
