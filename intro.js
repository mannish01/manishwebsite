(() => {
  // Always start reloads at the top so the 3D CRT "hello" intro plays every time
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  window.scrollTo({ top: 0, behavior: 'instant' })
  const intro=document.getElementById('intro')
  const home=document.getElementById('home')
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  function enter(){
    if(document.body.classList.contains('entered'))return
    document.body.classList.add('entered')
    window.dispatchEvent(new Event('portfolio:entered'))
  }
  if(still.matches){intro.remove();enter();return}
  intro.innerHTML = `
    <div class="intro-hud" aria-hidden="true">
      <div class="hud-top">
        <span>[ CH 00 / BOOT ]</span>
        <span class="hud-right">
          <span><i class="hud-dot"></i> SIGNAL · READY</span>
        </span>
      </div>
      <div class="hud-bottom">
        <span>MNK.OS · 2026</span>
      </div>
    </div>
    <button type="button" class="intro-audio-toggle" aria-label="Toggle intro music and sound effects" aria-pressed="true"><svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 12.5V4l7-1.5V11"/><circle cx="4.5" cy="12.5" r="1.5"/><circle cx="11.5" cy="11" r="1.5"/></svg> <span>AUDIO [ON]</span></button>
    <button type="button" class="intro-enter" aria-label="Enter portfolio">
      <span class="tv" aria-hidden="true">
        
        <span class="tube">
          <span class="glass">
            <svg viewBox="0 0 300 150" fill="none" stroke="currentColor" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round">
              <path pathLength="1" d="M14 113 C45 111 98 29 77 23 C60 18 48 92 39 120 C45 100 65 67 77 73 C89 78 61 119 82 118 C101 118 139 78 123 72 C108 65 87 115 110 118 C137 122 204 24 176 21 C154 19 128 121 154 118 C178 116 237 23 212 21 C193 17 161 119 189 118 Q204 117 222 85 C205 114 226 131 244 109 C261 86 248 60 225 79 Q246 105 285 83"/>
            </svg>
          </span>
        </span>
        
      </span>
      <span class="skip">Scroll to enter ↓</span>
    </button>`



  const cue = { loop: false, preload: 'none', volume: 0, paused: true, currentTime: 0, play: () => Promise.reject(), pause: () => {}, addEventListener: () => {}, removeEventListener: () => {} }
  cue.loop = false
  cue.preload = 'auto'
  cue.volume = 0
  let started = false, fadeRaf = 0, revealPlayed = false, cueTargetVol = 0.44
  let fadingOut = false, autoFadeTimer = 0
  const REVEAL_HOLD_MS = 1400 // fade out cleanly so total cue lasts ~2.2s just for the reveal

  function rampCue(target, ms = 1100, stopAfter = false) {
    cancelAnimationFrame(fadeRaf)
    const from = cue.volume
    const t0 = performance.now()
    function step(now) {
      const p = Math.min(1, (now - t0) / Math.max(40, ms))
      const eased = p * p * (3 - 2 * p)
      cue.volume = Math.max(0, Math.min(1, from + (target - from) * eased))
      if (p < 1) {
        fadeRaf = requestAnimationFrame(step)
      } else if (stopAfter && target === 0) {
        cue.pause()
        started = false
      }
    }
    fadeRaf = requestAnimationFrame(step)
  }

  function finishScore(ms = 900) {
    if (fadingOut) return
    fadingOut = true
    clearTimeout(autoFadeTimer)
    if (started && !cue.paused) rampCue(0, ms, true)
    else cue.pause()
  }

  const audioBtn = intro.querySelector('.intro-audio-toggle')
  const audioLabel = audioBtn?.querySelector('span')
  function syncAudioBtn() {
    if (!audioBtn || !audioLabel) return
    const muted = window.SiteAudio?.isMuted()
    const running = started && !cue.paused && !muted
    audioBtn.setAttribute('aria-pressed', String(!muted))
    audioLabel.textContent = muted ? 'AUDIO [OFF]' : running ? 'AUDIO [ON]' : 'PLAY SCORE'
  }

  function playCue() {
    if (fadingOut || document.hidden || still.matches || window.SiteAudio?.isMuted()) return
    if (document.querySelector('details.tuner.is-playing')) return
    if (started && !cue.paused) return
    cue.play().then(() => {
      started = true
      rampCue(cueTargetVol, 320)
      clearTimeout(autoFadeTimer)
      autoFadeTimer = setTimeout(() => finishScore(800), REVEAL_HOLD_MS)
      syncAudioBtn()
    }).catch(() => {
      started = false
      syncAudioBtn()
    })
  }

    if (audioBtn) {
    audioBtn.onclick = e => {
      e.stopPropagation()
      if (window.SiteAudio?.isMuted()) {
        fadingOut = false
        cue.currentTime = 0
        window.SiteAudio.setMuted(false)
        window.SiteAudio.ensure(true)
        playCue()
      } else if (!started || cue.paused) {
        fadingOut = false
        cue.currentTime = 0
        window.SiteAudio?.ensure(true)
        playCue()
      } else {
        window.SiteAudio?.setMuted(true)
        rampCue(0, 320, false)
      }
      syncAudioBtn()
    }
  }

  // Try starting cinematic score immediately on load (succeeds if browser allows autoplay)
  // and automatically on the very first gesture anywhere on the page.
  playCue()
  const kickIntroAudio = () => {
    window.SiteAudio?.ensure(true)
    if (!fadingOut) playCue()
  }
  for (const ev of ['pointerdown', 'touchstart', 'keydown', 'click']) {
    window.addEventListener(ev, kickIntroAudio, { capture: true, passive: true })
  }
  window.SiteAudio?.onMute(muted => {
    if (muted) rampCue(0, 260, false)
    else if (!fadingOut && !cue.paused) rampCue(cueTargetVol, 450)
    else if (!fadingOut) playCue()
    syncAudioBtn()
  })
  window.SiteAudio?.onUnlock(() => {
    if (!fadingOut) playCue()
    syncAudioBtn()
  })
  syncAudioBtn()

  let lastWidth = window.innerWidth
  function measure(force = false){
    if (!force && intro.distance && Math.abs(window.innerWidth - lastWidth) < 2) return
    lastWidth = window.innerWidth
    intro.distance = still.matches ? 0 : Math.round(innerHeight * 1.15)
    home.style.setProperty('--approach', intro.distance + 'px')
  }
  measure(true)
  const onResize = () => measure(false)
  const onStillChange = () => measure(true)
  addEventListener('resize', onResize, { passive: true })
  still.addEventListener('change', onStillChange)

  let radioObs = null
  let fadeWatcher = null
  let idleCompleteTimer = 0
  let dismissed = false

  function cleanupIntroListeners() {
    stop()
    clearTimeout(idleCompleteTimer)
    removeEventListener('resize', onResize)
    still.removeEventListener('change', onStillChange)
    removeEventListener('keydown', onIntroKey)
    for (const ev of ['pointerdown', 'touchstart', 'keydown', 'click']) {
      window.removeEventListener(ev, kickIntroAudio, { capture: true })
    }
  }

  function dismissIntro(instantFade = false) {
    if (dismissed) return
    dismissed = true
    enter()
    cleanupIntroListeners()
    window.Motion.removeIntroSpace(intro.distance)
    intro.remove()
    if (instantFade || window.scrollY > innerHeight * 0.42) {
      finishScore(650)
      return
    }
    fadeWatcher = () => {
      if (window.scrollY > innerHeight * 0.42 || document.querySelector('details.tuner.is-playing')) {
        window.removeEventListener('scroll', fadeWatcher)
        radioObs?.disconnect()
        finishScore(700)
      }
    }
    window.addEventListener('scroll', fadeWatcher, { passive: true })
    const tuner = document.querySelector('details.tuner')
    if (tuner) {
      radioObs = new MutationObserver(() => {
        if (tuner.classList.contains('is-playing')) {
          radioObs.disconnect()
          window.removeEventListener('scroll', fadeWatcher)
          finishScore(420)
        }
      })
      radioObs.observe(tuner, { attributes: true, attributeFilter: ['class'] })
    }
    cue.addEventListener('pause', () => {
      window.removeEventListener('scroll', fadeWatcher)
      radioObs?.disconnect()
    }, { once: true })
  }

  function update(y){
    if (dismissed) return
    const p = intro.distance ? Math.min(1, Math.max(0, y / intro.distance)) : 1
    if (p === intro.zoom) return
    if (p > 0.001 && !fadingOut) playCue()
    if (p > 0.36 && !revealPlayed && !window.SiteAudio?.isMuted()) {
      revealPlayed = true
      window.SiteAudio?.playBuffer('reveal', { gain: 0.42 })
    }
    intro.zoom = p
    intro.style.setProperty('--zoom', p.toFixed(4))
    intro.classList.toggle('is-exiting', p >= 0.96)
    intro.inert = p >= 0.96
    if (p > 0.42) enter()
    clearTimeout(idleCompleteTimer)
    if (p >= 0.999) {
      dismissIntro(false)
    } else if (p >= 0.96) {
      // Prevent stranded invisible #intro if user stops between 0.96 and 0.999
      idleCompleteTimer = setTimeout(() => dismissIntro(false), 320)
    }
  }
  window.Motion?.snapTo?.(0)
  const stop = window.Motion.onTick(({ smoothY }) => update(smoothY))
  update(0)

  // Only explicit activation or the skip shortcut jumps to the portrait.
  intro.querySelector('.intro-enter').onclick = () => {
    window.SiteAudio?.ensure(true)
    playCue()
    window.Motion.scrollToY(intro.distance, 1080)
  }
  function onIntroKey(e) {
    if (intro.isConnected && !intro.inert && (e.key === 'Escape' || e.key === 'Tab')) {
      window.SiteAudio?.ensure(true)
      window.Motion.snapTo(intro.distance)
      dismissIntro(false)
    }
  }
  addEventListener('keydown', onIntroKey)
})()
