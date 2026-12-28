(() => {
  const tuner = document.querySelector('details.tuner')
  if (!tuner) return

  const stations = [
    { freq: '91.5', name: 'RP Mellow', desc: 'Chill · Indie · Warm', url: 'https://stream.radioparadise.com/mellow-128', live: true, meta: 'https://api.radioparadise.com/api/now_playing?chan=1' },
    { freq: '96.3', name: 'Nightride FM', desc: 'Synthwave · Late Night', url: 'https://stream.nightride.fm/nightride.mp3', live: true },
    { freq: '101.7', name: 'RP Main', desc: 'Eclectic · Alternative', url: 'https://stream.radioparadise.com/mp3-128', live: true, meta: 'https://api.radioparadise.com/api/now_playing?chan=0' },
    { freq: '104.9', name: 'Chillsynth FM', desc: 'Ambient · Coding Beats', url: 'https://stream.nightride.fm/chillsynth.mp3', live: true }
  ]

  const audio = document.querySelector('#track') || document.createElement('audio')
  audio.removeAttribute('crossorigin')
  audio.referrerPolicy = 'no-referrer'
  audio.preload = 'none'
  audio.volume = 0.34

  const tuneSfx = new Audio('shots/tuning.mp3')
  tuneSfx.volume = 0.25

  const iconCaret = '<svg class="tuner-caret" viewBox="0 0 10 6" width="8" height="5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 1l4 4 4-4"/></svg>'
  const iconPlay = '<svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M2.5 1.5 10.5 6l-8 4.5v-9Z"/></svg>'
  const iconPause = '<svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor" aria-hidden="true"><rect x="2.2" y="1.8" width="2.6" height="8.4" rx=".6"/><rect x="7.2" y="1.8" width="2.6" height="8.4" rx=".6"/></svg>'

  tuner.innerHTML = `
    <summary class="tuner-trigger" aria-label="Open live radio tuner">
      <span class="eq-mini" aria-hidden="true"><i></i><i></i><i></i></span>
      <span data-tuner-pill>RADIO</span>
      ${iconCaret}
    </summary>
    <div class="tuner-panel" role="region" aria-label="Live FM radio tuner">
      <div class="tuner-head">
        <div class="tuner-freq-wrap">
          <span class="tuner-live-badge" data-radio-status><i></i> STANDBY</span>
          <div class="tuner-freq"><strong data-radio-freq>91.5</strong><span>FM</span></div>
          <div class="tuner-now" data-radio-now>RP Mellow — Chill · Indie · Warm</div>
        </div>
        <button type="button" class="tuner-play" data-radio-play aria-label="Play radio" aria-pressed="false">${iconPlay}</button>
      </div>
      <div class="tuner-dial" aria-hidden="true">
        <div class="tuner-needle" data-radio-needle></div>
      </div>
      <div class="tuner-stations" role="listbox" aria-label="Radio stations">
        ${stations.map((s, i) => `
          <button type="button" class="tuner-row${i === 0 ? ' is-selected' : ''}" role="option" aria-selected="${i === 0}" data-station="${i}">
            <span class="st-freq">${s.freq}</span>
            <span class="st-name">${s.name}<small>${s.desc}</small></span>
            <span class="st-tag">${s.live ? 'LIVE' : 'LOCAL'}</span>
          </button>`).join('')}
      </div>
      <label class="tuner-vol">
        <span>VOL</span>
        <input type="range" min="0" max="1" step="0.02" value="0.34" data-radio-vol aria-label="Radio volume">
        <span data-radio-vol-pct>34%</span>
      </label>
    </div>`

  const playBtn = tuner.querySelector('[data-radio-play]')
  const statusEl = tuner.querySelector('[data-radio-status]')
  const freqEl = tuner.querySelector('[data-radio-freq]')
  const nowEl = tuner.querySelector('[data-radio-now]')
  const pillEl = tuner.querySelector('[data-tuner-pill]')
  const needleEl = tuner.querySelector('[data-radio-needle]')
  const volInput = tuner.querySelector('[data-radio-vol]')
  const volPct = tuner.querySelector('[data-radio-vol-pct]')
  const rows = [...tuner.querySelectorAll('[data-station]')]

  let currentIdx = 0
  let wantPlaying = false
  let metaTimer = null
  let liveTrackText = ''

  async function fetchMeta(idx) {
    const st = stations[idx]
    if (!st.meta) { liveTrackText = ''; return }
    try {
      const resp = await fetch(st.meta)
      if (!resp.ok) return
      const data = await resp.json()
      if (idx !== currentIdx) return
      if (data.artist && data.title) {
        liveTrackText = `♫ ${data.artist} — ${data.title}`
        if (!audio.paused) nowEl.textContent = liveTrackText
      }
    } catch { /* ignore CORS/offline silently */ }
  }

  function startMetaPolling(idx) {
    clearInterval(metaTimer)
    liveTrackText = ''
    if (!stations[idx].meta) return
    fetchMeta(idx)
    metaTimer = setInterval(() => { if (!audio.paused && !document.hidden) fetchMeta(currentIdx) }, 30000)
  }

  function updateUI(mode, customText) {
    const st = stations[currentIdx]
    const playing = mode === 'playing'
    const buffering = mode === 'loading'
    tuner.classList.toggle('is-playing', playing)
    tuner.classList.toggle('is-loading', buffering)
    playBtn.innerHTML = playing || buffering ? iconPause : iconPlay
    playBtn.setAttribute('aria-pressed', String(playing || buffering))
    playBtn.setAttribute('aria-label', playing || buffering ? 'Pause radio' : 'Play radio')
    freqEl.textContent = st.freq
    nowEl.textContent = customText || (playing && liveTrackText ? liveTrackText : `${st.name} — ${st.desc}`)
    pillEl.textContent = playing ? st.freq : buffering ? 'TUNING' : 'RADIO'

    if (playing) {
      statusEl.innerHTML = `<i></i> ${st.live ? 'ON AIR · LIVE' : 'PLAYING · LOCAL'}`
      statusEl.dataset.state = 'live'
    } else if (buffering) {
      statusEl.innerHTML = '<i></i> TUNING...'
      statusEl.dataset.state = 'wait'
    } else if (mode === 'error') {
      statusEl.innerHTML = '<i></i> STREAM ERROR'
      statusEl.dataset.state = 'err'
    } else {
      statusEl.innerHTML = '<i></i> STANDBY'
      statusEl.dataset.state = ''
    }

    const needlePct = 8 + (currentIdx / Math.max(1, stations.length - 1)) * 84
    needleEl.style.left = needlePct + '%'

    rows.forEach((btn, i) => {
      const sel = i === currentIdx
      btn.classList.toggle('is-selected', sel)
      btn.setAttribute('aria-selected', String(sel))
    })
  }

  function playTuneBlip() {
    if (window.SiteAudio?.hasBuffer('tuning') && window.SiteAudio.isUnlocked()) {
      window.SiteAudio.playBuffer('tuning', { gain: 0.25, rate: 1 })
      return
    }
    tuneSfx.currentTime = 0
    tuneSfx.play().catch(() => {})
  }

  function loadAndPlay(idx) {
    currentIdx = idx
    const st = stations[idx]
    wantPlaying = true
    updateUI('loading')
    playTuneBlip()
    startMetaPolling(idx)
    audio.pause()
    audio.loop = !st.live
    audio.src = st.url
    audio.load()
    audio.play().catch(() => {
      if (st.live && wantPlaying) {
        updateUI('error', `${st.name} unavailable — try Local Mix`)
      } else {
        updateUI('paused')
      }
    })
  }

  playBtn.addEventListener('click', () => {
    if (!audio.paused || wantPlaying) {
      wantPlaying = false
      audio.pause()
      updateUI('paused')
    } else {
      if (!audio.src) {
        loadAndPlay(currentIdx)
      } else {
        wantPlaying = true
        updateUI('loading')
        audio.play().catch(() => loadAndPlay(currentIdx))
      }
    }
  })

  rows.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      if (i === currentIdx && !audio.paused) {
        wantPlaying = false
        audio.pause()
        updateUI('paused')
      } else {
        loadAndPlay(i)
      }
    })
  })

  volInput.addEventListener('input', () => {
    const v = Number(volInput.value)
    audio.volume = v
    volPct.textContent = Math.round(v * 100) + '%'
  })

  audio.addEventListener('playing', () => updateUI('playing'))
  audio.addEventListener('waiting', () => { if (wantPlaying) updateUI('loading') })
  audio.addEventListener('pause', () => { if (!wantPlaying) updateUI('paused') })
  audio.addEventListener('error', () => {
    if (!wantPlaying) return
    const st = stations[currentIdx]
    updateUI('error', st.live ? 'Stream blocked — click Local Mix (88.4)' : 'Audio failed to load')
  })

  document.addEventListener('click', e => {
    if (!tuner.contains(e.target)) tuner.open = false
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') tuner.open = false
  })

  updateUI('paused')
})()
