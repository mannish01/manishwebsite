(() => {
  const CRT_KEY = 'mnk_crt_mode_v1'
  const GB_KEY = 'mnk_guestbook_v1'

  const SEED_NOTES = [
    { id: 'seed-1', name: 'Manish', emoji: '⚡', msg: 'Welcome! Leave a short note, feedback, or just say hi.', ts: 'Pinned', seed: true, tone: 1, tilt: '-1.8deg' },
    { id: 'seed-2', name: 'Visitor', emoji: '🔥', msg: 'Love the retro CRT boot and particle portrait!', ts: 'Sample', seed: true, tone: 0, tilt: '1.4deg' },
    { id: 'seed-3', name: 'Dev', emoji: '👾', msg: 'GitWrapped Retro & TaskFlow look super crisp.', ts: 'Sample', seed: true, tone: 2, tilt: '-1deg' }
  ]

  // --- 1. Toggleable Retro CRT Scanline Overlay ---
  const crtLayer = document.createElement('div')
  crtLayer.className = 'crt-overlay'
  crtLayer.setAttribute('aria-hidden', 'true')
  document.body.append(crtLayer)

  let crtBtn = null
  function setCrt(on) {
    document.body.classList.toggle('is-crt', on)
    if (crtBtn) crtBtn.setAttribute('aria-pressed', String(on))
    try { localStorage.setItem(CRT_KEY, on ? '1' : '0') } catch {}
  }
  function toggleCrt() {
    setCrt(!document.body.classList.contains('is-crt'))
  }
  try {
    if (localStorage.getItem(CRT_KEY) === '1') setCrt(true)
  } catch {}

  // --- 2. Click Pixel-Grid Ripple Bursts on Dark Sections ---
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  function spawnRipple(x, y) {
    if (reduced.matches) return
    const host = document.createElement('div')
    host.className = 'px-ripple'
    const ring = document.createElement('b')
    ring.style.left = `${x}px`
    ring.style.top = `${y}px`
    host.append(ring)
    const count = 8
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35
      const dist = 26 + Math.random() * 28
      const px = document.createElement('i')
      px.style.left = `${x - 2.5}px`
      px.style.top = `${y - 2.5}px`
      px.style.setProperty('--dx', `${(Math.cos(ang) * dist).toFixed(1)}px`)
      px.style.setProperty('--dy', `${(Math.sin(ang) * dist).toFixed(1)}px`)
      host.append(px)
    }
    document.body.append(host)
    setTimeout(() => host.remove(), 620)
  }

  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('dialog, a, button, input, textarea, summary, .screen')) return
    const darkSec = e.target.closest('#home, #work, #socials')
    if (!darkSec) return
    spawnRipple(e.clientX, e.clientY)
  }, { passive: true })

  // --- 3. Interactive Guestbook / Leave a Note Wall ---
  const EMOJIS = ['⚡', '🔥', '👾', '🚀', '✨']
  let pickedEmoji = EMOJIS[0]

  function loadNotes() {
    try {
      const saved = JSON.parse(localStorage.getItem(GB_KEY) || 'null')
      if (Array.isArray(saved)) return [...saved, ...SEED_NOTES]
    } catch {}
    return [...SEED_NOTES]
  }
  function saveCustomNotes(notes) {
    try {
      localStorage.setItem(GB_KEY, JSON.stringify(notes.filter(n => !n.seed)))
    } catch {}
  }

  function esc(str) {
    return String(str).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]))
  }

  const gb = document.createElement('dialog')
  gb.id = 'guestbook'
  gb.setAttribute('aria-labelledby', 'gb-title')
  gb.innerHTML = `
    <div class="gb-inner">
      <div class="gb-head">
        <div>
          <div class="gb-kicker">[ 05 / GUESTBOOK ]</div>
          <h3 id="gb-title">Leave a note</h3>
        </div>
        <button class="gb-close" type="button" aria-label="Close guestbook">✕</button>
      </div>
      <form class="gb-form">
        <div class="gb-row">
          <input type="text" name="name" maxlength="28" placeholder="Your name" required autocomplete="off">
          <div class="gb-emojis" role="group" aria-label="Pick an emoji">
            ${EMOJIS.map((em, i) => `<button type="button" class="gb-emoji${i === 0 ? ' is-picked' : ''}" data-emoji="${em}">${em}</button>`).join('')}
          </div>
        </div>
        <textarea name="msg" maxlength="160" placeholder="Drop a note, roast, or feedback…" required></textarea>
        <div class="gb-submit-row">
          <span class="gb-hint">Saved in your browser (local wall)</span>
          <button type="submit" class="gb-submit">Post note →</button>
        </div>
      </form>
      <div class="gb-notes"></div>
    </div>`
  document.body.append(gb)

  const notesEl = gb.querySelector('.gb-notes')
  const form = gb.querySelector('.gb-form')

  function renderNotes() {
    const notes = loadNotes()
    notesEl.innerHTML = notes.map((n) => `
      <article class="gb-note tone-${n.tone || 0}" style="--tilt:${n.tilt || '0deg'}">
        ${n.seed ? '' : `<button type="button" class="gb-del" data-del="${esc(n.id)}" aria-label="Delete note">×</button>`}
        <p>${esc(n.emoji)} ${esc(n.msg)}</p>
        <div class="gb-note-meta"><span>${esc(n.name)}</span><span>${esc(n.ts)}</span></div>
      </article>`).join('')
  }

  function openGuestbook() {
    renderNotes()
    if (!gb.open) gb.showModal()
  }

  gb.querySelector('.gb-close').addEventListener('click', () => gb.close())
  gb.addEventListener('click', (e) => { if (e.target === gb) gb.close() })

  gb.querySelector('.gb-emojis').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-emoji]')
    if (!btn) return
    pickedEmoji = btn.dataset.emoji
    gb.querySelectorAll('.gb-emoji').forEach(b => b.classList.toggle('is-picked', b === btn))
  })

  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const name = form.elements.name.value.trim()
    const msg = form.elements.msg.value.trim()
    if (!name || !msg) return
    const current = loadNotes().filter(n => !n.seed)
    const now = new Date()
    const ts = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
    const tilt = `${((Math.random() - 0.5) * 3.6).toFixed(1)}deg`
    const tone = Math.floor(Math.random() * 4)
    current.unshift({ id: `n-${Date.now()}`, name, emoji: pickedEmoji, msg, ts, seed: false, tone, tilt })
    saveCustomNotes(current)
    form.reset()
    renderNotes()
  })

  notesEl.addEventListener('click', (e) => {
    const del = e.target.closest('[data-del]')
    if (!del) return
    const id = del.dataset.del
    const current = loadNotes().filter(n => !n.seed && n.id !== id)
    saveCustomNotes(current)
    renderNotes()
  })

  // --- 4. Add compact Guestbook & CRT pills to footer .footer-utils ---
  const utils = document.querySelector('#socials .footer-utils')
  if (utils) {
    const gbBtn = document.createElement('button')
    gbBtn.type = 'button'
    gbBtn.className = 'util-pill'
    gbBtn.dataset.openGuestbook = ''
    gbBtn.textContent = 'Notes'
    gbBtn.addEventListener('click', openGuestbook)

    crtBtn = document.createElement('button')
    crtBtn.type = 'button'
    crtBtn.className = 'util-pill'
    crtBtn.dataset.toggleCrt = ''
    crtBtn.setAttribute('aria-pressed', String(document.body.classList.contains('is-crt')))
    crtBtn.textContent = 'CRT'
    crtBtn.addEventListener('click', toggleCrt)

    utils.append(gbBtn, crtBtn)
  }

  window.PortfolioExtras = { openGuestbook, toggleCrt }
})()
