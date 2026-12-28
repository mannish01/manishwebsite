(() => {
  const { name, bio, resume, socials } = window.profile
  const about = document.querySelector('#about')
  const cv = document.querySelector('#resume')
  const footer = document.querySelector('#socials')

  about.innerHTML = `
    <div class="wave-crest" aria-hidden="true"></div>
    <div class="bio-panel">
      <div class="paper-inner">
        <div class="section-index" data-reveal><span>[ 01 / ABOUT ]</span><span>PROFILE &amp; PHILOSOPHY</span></div>
        <h2 class="split-heading" data-reveal>
          <span class="mask"><em style="--d:0s">About</em></span>
          <span class="mask"><span class="sans" style="--d:.08s">me</span></span>
        </h2>
        <div class="bio-frame" data-reveal>
          <i aria-hidden="true"></i><i aria-hidden="true"></i>
          <div class="about-grid">
            <div class="about-copy-col">
              <p></p>
              <div class="about-facts" aria-label="Quick details">
                <span><em>BASE</em>Samastipur, IN</span>
                <span><em>STUDY</em>CS (AI/ML) &middot; &rsquo;27</span>
              </div>
            </div>
            <div class="card-hand-wrap">
              <div class="card-hand" role="group" aria-label="Three styled portrait cards — click to cycle">
                <button type="button" class="hand-card" data-card="0" data-cursor="FLIP" aria-label="Show card 1: Night">
                  <img src="assets/cards/card-1-night.webp" alt="Manish in acid-lime duotone foggy night style" decoding="async">
                  <span class="card-chip">01 / NIGHT</span>
                </button>
                <button type="button" class="hand-card is-front" data-card="1" data-cursor="FLIP" aria-label="Show card 2: Film">
                  <img src="assets/cards/card-2-portrait.webp" alt="Manish portrait in warm amber halftone motion-trail style" decoding="async">
                  <span class="card-chip">02 / FILM</span>
                </button>
                <button type="button" class="hand-card" data-card="2" data-cursor="FLIP" aria-label="Show card 3: Y2K">
                  <img src="assets/cards/card-3-cam.webp" alt="Y2K cobalt and orange camcorder shot" decoding="async">
                  <span class="card-chip">03 / Y2K</span>
                </button>
              </div>
              <div class="hand-meta"><span data-hand-count>[ 02 / 03 ]</span><span data-hand-label>FILM</span><span class="hand-hint">CLICK TO SHUFFLE</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`

  // Interactive fanned "holding cards" shuffle + subtle 3D hover tilt
  const hand = about.querySelector('.card-hand')
  const handCards = [...about.querySelectorAll('.hand-card')]
  const handCount = about.querySelector('[data-hand-count]')
  const handLabel = about.querySelector('[data-hand-label]')
  const cardTitles = ['NIGHT', 'FILM', 'Y2K']
  let order = [0, 1, 2] // left, center(front), right

  function layoutHand() {
    order.forEach((cardIdx, slot) => {
      const card = handCards[cardIdx]
      card.dataset.slot = String(slot)
      card.classList.toggle('is-front', slot === 1)
    })
    if (handCount) handCount.textContent = `[ 0${order[1] + 1} / 03 ]`
    if (handLabel) handLabel.textContent = cardTitles[order[1]]
  }
  layoutHand()

  // Shared SiteAudio engine so card hover SFX work right away without clicking a card first
  function playCardFlick(kind = 'flip') {
    window.SiteAudio?.ensure(false)
    window.SiteAudio?.playCardFlick(kind)
  }

  let lastCardHover = 0
  handCards.forEach((card, idx) => {
    card.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse') return
      const now = performance.now()
      if (now - lastCardHover > 90) {
        lastCardHover = now
        playCardFlick('hover')
      }
    })

    card.addEventListener('click', () => {
      playCardFlick('flip')
      const slot = order.indexOf(idx)
      if (slot === 1) {
        // Clicking front card deals it smoothly to the back and reveals the next
        order = [order[1], order[2], order[0]]
      } else {
        // Clicking a side card pulls it straight to center front
        const rest = order.filter(i => i !== idx)
        order = [rest[0], idx, rest[1]]
      }
      layoutHand()
    })

    let handRect = null
    card.addEventListener('pointerenter', () => { handRect = hand.getBoundingClientRect() })
    card.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || window.Motion.reduced.matches || !handRect) return
      const px = Math.max(-0.5, Math.min(0.5, (e.clientX - handRect.left) / handRect.width - 0.5))
      const py = Math.max(-0.5, Math.min(0.5, (e.clientY - handRect.top) / handRect.height - 0.5))
      card.style.setProperty('--tx', (px * 12).toFixed(2) + 'deg')
      card.style.setProperty('--ty', (-py * 10).toFixed(2) + 'deg')
    })

    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tx', '0deg')
      card.style.setProperty('--ty', '0deg')
    })
  })

  const copy = about.querySelector('p')
  copy.setAttribute('aria-label', bio)
  const hlMatches = new Set(['full-stack', 'web', 'apps,', 'AI/ML', 'tools.'])
  const rawWords = bio.trim().split(/\s+/)
  const words = []
  for (let i = 0; i < rawWords.length; i++) {
    const word = rawWords[i]
    const next = rawWords[i + 1]
    if (word === 'web' && next === 'apps,') {
      const span = document.createElement('span')
      span.className = 'w hl'
      span.textContent = 'web\u00a0apps,'
      span.setAttribute('aria-hidden', 'true')
      copy.append(span, ' ')
      words.push(span)
      i++
      continue
    }
    const span = document.createElement('span')
    span.className = 'w' + (hlMatches.has(word) ? ' hl' : '')
    span.textContent = word
    span.setAttribute('aria-hidden', 'true')
    copy.append(span, ' ')
    words.push(span)
  }  // Fancy Interactive Archival Dossier Résumé (100% real data from Manish's résumé & GitHub)
  const fullName = window.profile.fullName || name
  const emailAddr = window.profile.email || ''
  const stackGroups = [
    ['Languages', ['JavaScript', 'TypeScript', 'Python', 'Java', 'C', 'PHP']],
    ['Frontend', ['React.js', 'Next.js', 'Tailwind CSS', 'HTML5', 'CSS3', 'QML']],
    ['Backend', ['Node.js', 'Express.js', 'REST APIs', 'Prisma ORM', 'CodeIgniter']],
    ['Data & AI', ['PostgreSQL', 'MongoDB', 'OpenCV', 'YOLOv8', 'Git', 'GitHub']]
  ]
  const shipped = [
    ['GitWrapped Retro', 'Retro GitHub Wrapped with 3D Code City & analytics', 'https://gitwrapped-retro.mannish01.workers.dev/', 'LIVE'],
    ['TaskFlow', 'Production MERN + TypeScript terminal task manager', 'https://taskflow-lac5.onrender.com', 'LIVE'],
    ['ApplyLens', 'AI-powered opportunity intelligence platform', 'https://github.com/mannish01/ApplyLens', 'GITHUB'],
    ['Focus Assistance', 'OpenCV, MediaPipe & YOLOv8 desk focus monitor', 'https://github.com/mannish01/focus-assistance', 'GITHUB'],
    ['Travel Explorer', 'Travel discovery site with PHP backend & booking', 'https://github.com/mannish01/Travel-Explorer', 'GITHUB']
  ]

  cv.innerHTML = `
    <div class="wave-crest" aria-hidden="true"></div>
    <div class="paper-inner">
      <div class="section-index" data-reveal><span>[ 03 / RÉSUMÉ ]</span><span>FULL-STACK · AI &amp; ML · SYSTEMS</span></div>
      <h2 class="split-heading" data-reveal>
        <span class="mask"><em style="--d:0s">Résumé</em></span>
      </h2>

      <div class="dossier" data-reveal>
        <aside class="resume-paper">
          <button class="resume-page" type="button" aria-haspopup="dialog" aria-label="Enlarge résumé" data-cursor="ZOOM">
            <img src="assets/resume.webp" alt="Manish Kumar’s résumé">
          </button>
        </aside>

        <div class="ledger">
          <div class="ledger-tabs" role="tablist" aria-label="Résumé sections">
            <span class="tab-pill" data-tab-pill aria-hidden="true"></span>
            <button type="button" role="tab" aria-selected="true" data-cv-tab="stack">01 Skills</button>
            <button type="button" role="tab" aria-selected="false" data-cv-tab="shipped">02 Shipped</button>
            <button type="button" role="tab" aria-selected="false" data-cv-tab="focus">03 Profile</button>
          </div>

          <div class="ledger-panel is-active" role="tabpanel" data-cv-panel="stack">
            ${stackGroups.map(([group, items]) => `
              <div class="stack-row">
                <span class="stack-label">${group}</span>
                <div class="stack-chips">${items.map(t => `<span>${t}</span>`).join('')}</div>
              </div>`).join('')}
          </div>

          <div class="ledger-panel" role="tabpanel" data-cv-panel="shipped" hidden>
            ${shipped.map(([title, note, url, tag], i) => `
              <a class="ship-row" href="${url}" target="_blank" rel="noopener noreferrer">
                <span class="ship-idx">0${i + 1}</span>
                <span class="ship-main"><strong>${title}</strong><small>${note}</small></span>
                <span class="ship-tag">${tag} <svg class="ico-ur" viewBox="0 0 12 12" width=".82em" height=".82em" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8"/></svg></span>
              </a>`).join('')}
          </div>

          <div class="ledger-panel" role="tabpanel" data-cv-panel="focus" hidden>
            <div class="cv-line">
              <span class="cv-meta"><em>01</em><strong>Status</strong></span>
              <span class="cv-val">B.Tech CS (AI &amp; ML) — Sitamarhi Institute of Technology (2023–2027, CGPA 8.51/10)</span>
            </div>
            <div class="cv-line">
              <span class="cv-meta"><em>02</em><strong>Focus</strong></span>
              <span class="cv-val">ML Intern @ NIELIT &middot; Full-Stack Intern @ Androwebstech &middot; MERN, TypeScript &amp; Computer Vision.</span>
            </div>
            <div class="cv-line">
              <span class="cv-meta"><em>03</em><strong>GitHub</strong></span>
              <span class="cv-val"><a href="https://github.com/mannish01" target="_blank" rel="noopener noreferrer">github.com/mannish01 <svg class="ico-ur" viewBox="0 0 12 12" width=".82em" height=".82em" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8"/></svg></a></span>
            </div>
            <div class="cv-line">
              <span class="cv-meta"><em>04</em><strong>Email</strong></span>
              <span class="cv-val"><a href="mailto:${emailAddr}">${emailAddr} <svg class="ico-ur" viewBox="0 0 12 12" width=".82em" height=".82em" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8"/></svg></a></span>
            </div>
          </div>
        </div>
      </div>
    </div>`

  // Holographic 3D tilt on ID pass card
  const card=cv.querySelector('.resume-page')
  const reader=document.createElement('dialog')
  reader.className='cv-reader'
  reader.setAttribute('aria-label','Résumé preview')
  reader.innerHTML=`
    <div class="reader-sheet">
      <button type="button" aria-label="Close résumé" autofocus><svg viewBox="0 0 14 14" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2 2 12"/></svg></button>
      <img src="assets/resume.webp" alt="Manish Kumar’s résumé">
      <div class="resume-controls">
            <a href="${resume}" target="_blank" rel="noopener">Open PDF <svg class="ico-ur" viewBox="0 0 12 12" width=".82em" height=".82em" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8"/></svg></a>
            <a href="${resume}" download>Download ↓</a>
          </div>
        
    </div>`
  document.body.append(reader)
  const paperTurn=new Audio('shots/page-turn.mp3')
  paperTurn.volume=.5
  function playPaper(gain, rate){
    if(window.SiteAudio?.isMuted()||document.hidden)return
    if(window.SiteAudio?.hasBuffer('page-turn') && window.SiteAudio.isUnlocked()){
      window.SiteAudio.playBuffer('page-turn',{gain,rate})
      return
    }
    paperTurn.volume=gain
    paperTurn.playbackRate=rate
    paperTurn.currentTime=0
    paperTurn.play().catch(()=>{})
  }
  const stillSheet=matchMedia('(prefers-reduced-motion: reduce)')
  let flight, closing=false
  function flySheet(origin,back=false){
    flight?.cancel()
    const dest=reader.getBoundingClientRect()
    const dx=origin.left+origin.width/2-dest.left-dest.width/2
    const dy=origin.top+origin.height/2-dest.top-dest.height/2
    const small='translate('+dx+'px,'+dy+'px) scale('+origin.width/dest.width+','+origin.height/dest.height+')'
    const timing={duration:stillSheet.matches?0:back?340:500,easing:'cubic-bezier(.22,.75,.2,1)'}
    flight=reader.animate(back?[{transform:'none'},{transform:small}]:[{transform:small},{transform:'none'}],timing)
    reader.querySelectorAll('button,.resume-controls').forEach(el=>el.animate(
      back?[{opacity:1},{opacity:0,offset:.25},{opacity:0}]:[{opacity:0},{opacity:0,offset:.5},{opacity:1}],timing))
    return flight
  }
  card.onclick=()=>{
    if(reader.open)return
    const origin=card.getBoundingClientRect()
    playPaper(.5,1)
    reader.showModal()
    reader.scrollTop=0
    card.style.visibility='hidden'
    flySheet(origin)
  }
  function dismiss(){
    if(closing||!reader.open)return
    closing=true
    reader.classList.add('closing')
    flySheet(card.getBoundingClientRect(),true).onfinish=()=>{
      card.style.visibility=''
      reader.close()
      reader.classList.remove('closing')
      closing=false
    }
  }
  reader.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
  reader.querySelector('button').onclick=dismiss
  reader.onclick=e=>{if(e.target===reader)dismiss()}
  let lastBrush=-Infinity
  card.addEventListener('pointerenter',e=>{
    if(e.pointerType!=='mouse'||reader.open||closing||document.hidden)return
    const now=performance.now()
    if(now-lastBrush<650)return
    lastBrush=now
    playPaper(.24,1.35)
  })
  const frame=card.parentElement
  let frameRect=null
  frame.addEventListener('pointerenter',()=>{frameRect=frame.getBoundingClientRect()})
  frame.onpointermove=e=>{
    if(e.pointerType!=='mouse'||window.Motion.reduced.matches)return
    if(!frameRect)frameRect=frame.getBoundingClientRect()
    card.style.setProperty('--pitch',((.5-(e.clientY-frameRect.top)/frameRect.height)*12).toFixed(2)+'deg')
    card.style.setProperty('--yaw',(((e.clientX-frameRect.left)/frameRect.width-.5)*14).toFixed(2)+'deg')
  }
  frame.addEventListener('pointerleave',()=>{
    frameRect=null
    card.style.setProperty('--pitch','0deg')
    card.style.setProperty('--yaw','0deg')
  })
  const tabBtns = [...cv.querySelectorAll('[data-cv-tab]')]
  const tabPanels = [...cv.querySelectorAll('[data-cv-panel]')]
  const tabPill = cv.querySelector('[data-tab-pill]')
  function movePill(btn) {
    if (!tabPill || !btn) return
    const bar = btn.parentElement
    if (!bar) return
    const total = bar.clientWidth
    const left = btn.offsetLeft
    const right = Math.max(0, total - left - btn.offsetWidth)
    tabPill.style.clipPath = `inset(0 ${right.toFixed(1)}px 0 ${left.toFixed(1)}px round 999px)`
  }
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.cvTab
      tabBtns.forEach(b => b.setAttribute('aria-selected', String(b === btn)))
      tabPanels.forEach(p => {
        const active = p.dataset.cvPanel === key
        p.hidden = !active
        p.classList.toggle('is-active', active)
      })
      movePill(btn)
      playCardFlick('hover')
    })
  })
  requestAnimationFrame(() => movePill(tabBtns[0]))
  document.fonts?.ready.then(() => { const a = tabBtns.find(b => b.getAttribute('aria-selected') === 'true') || tabBtns[0]; movePill(a) })
  window.addEventListener('resize', () => {
    const active = tabBtns.find(b => b.getAttribute('aria-selected') === 'true') || tabBtns[0]
    movePill(active)
  })

  footer.innerHTML = `
    <div class="wave-crest" aria-hidden="true"></div>
    <div class="section-index light" data-reveal>
      <span>[ 04 / CONTACT ]</span>
      <span class="status-pill"><i aria-hidden="true"></i> OPEN TO WORK</span>
    </div>
    <h2 class="split-heading" data-reveal>
      <span class="mask"><em style="--d:0s">Let’s</em></span>
      <span class="mask"><span class="sans" style="--d:.08s">talk</span></span>
    </h2>
    <div class="networks" data-reveal></div>
    <div class="signoff" data-reveal>
      <span class="copy-mark"></span>
      
      <a href="#home" data-magnetic>Back to top <span>↑</span></a>
    </div>`
  footer.querySelector('.copy-mark').textContent = '© ' + new Date().getFullYear() + ' ' + name + ' · All rights reserved'

  const networks = footer.querySelector('.networks')
  let idx = 1
  for (const [label, url] of Object.entries(socials)) {
    const item = document.createElement(url ? 'a' : 'span')
    item.className = 'net-item' + (url ? '' : ' is-placeholder')
    const num = String(idx++).padStart(2, '0')
    item.innerHTML = `<small>${num}</small><span>${label}${url ? ' <b aria-hidden="true"><svg class="ico-ur" viewBox="0 0 12 12" width=".82em" height=".82em" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8"/></svg></b>' : ''}</span>`
    if (url) {
      item.href = url
      if (!url.startsWith('mailto:')) {
        item.target = '_blank'
        item.rel = 'noopener noreferrer'
      } else {
        item.setAttribute('aria-label', 'Email manishkumar383904@gmail.com')
      }
    }
    networks.append(item)
  }

  window.Motion.observeReveals()

  // FastDOM two-phase wave crests, bio ink-word reveal, and #about -> #work curtain recess
  const workSection = document.querySelector('#work')
  const bioPanel = about.querySelector('.bio-panel')
  const reelEl = workSection?.querySelector('.reel') || null
  const panels = [...document.querySelectorAll('#about, #work, #resume, #socials')]
  const crests = panels.map(p => p.querySelector('.wave-crest'))
  const samples = Array.from({ length: 33 }, (_, i) => ({
    x: i / 32,
    crest: 0.85 * Math.sin(Math.PI * i / 32) ** 2
  }))
  const clamp = v => Math.min(1, Math.max(0, v))

  let lastScroll = -1, layoutDirty = true, lastInk = -1, lastCover = -1
  let tops = panels.map(() => 0)
  const observer = new ResizeObserver(() => { layoutDirty = true })
  panels.forEach(panel => observer.observe(panel))
  window.addEventListener('resize', () => { layoutDirty = true }, { passive: true })
  window.Motion.reduced.addEventListener('change', () => { layoutDirty = true })

  // Phase 1: Pure DOM reads before any style writes
  window.Motion.onRead(({ smoothY }) => {
    if (!layoutDirty && smoothY === lastScroll) return
    tops = panels.map(panel => panel.getBoundingClientRect().top)
  })

  // Phase 2: Pure GPU-composited style writes
  window.Motion.onTick(({ reduced, smoothY }) => {
    if (!layoutDirty && smoothY === lastScroll) return
    lastScroll = smoothY
    layoutDirty = false
    const vh = window.innerHeight

    // Bio reading effect: silver graphite (0.36) -> deep ink (1.0) word-by-word
    const rawProgress = reduced ? 1 : clamp(1 - tops[0] / (vh * 0.56))
    if (Math.abs(rawProgress - lastInk) > 0.001 || rawProgress === 0 || rawProgress === 1) {
      lastInk = rawProgress
      const total = words.length
      for (let i = 0; i < total; i++) {
        const amount = clamp(rawProgress * (total + 3.2) / 3.2 - i / 3.2)
        const eased = amount * amount * (3 - 2 * amount)
        const w = words[i]
        w.style.opacity = (0.36 + eased * 0.64).toFixed(3)
        if (w.classList.contains('hl')) w.style.setProperty('--p', eased.toFixed(3))
        w.style.transform = reduced ? '' : `translate3d(0, ${((1 - eased) * 5).toFixed(2)}px, 0)`
      }
    }

    // Seamless stacked-curtain depth handoff between #about and #work (both directions!)
    if (workSection && bioPanel) {
      const cover = reduced ? 0 : clamp((vh - tops[1]) / vh)
      if (Math.abs(cover - lastCover) > 0.0008 || cover === 0 || cover === 1) {
        lastCover = cover
        const eased = cover * cover * (3 - 2 * cover)
        if (cover <= 0.001) {
          bioPanel.style.transform = ''
          bioPanel.style.opacity = ''
          if (reelEl) reelEl.style.transform = ''
        } else {
          bioPanel.style.transform = `translate3d(0, ${(-eased * 26).toFixed(1)}px, 0) scale(${(1 - eased * 0.045).toFixed(4)})`
          bioPanel.style.opacity = (1 - eased * 0.34).toFixed(3)
          if (reelEl) {
            reelEl.style.transform = reduced || cover >= 0.999 ? '' : `translate3d(0, 0, 0) scale(${(0.972 + eased * 0.028).toFixed(4)})`
          }
        }
      }
    }

    // Damped traveling wave wipes on dedicated leaf .wave-crest nodes (zero descendant recalc!)
    for (let i = 0; i < panels.length; i++) {
      const crest = crests[i]
      if (!crest) continue
      const top = tops[i] / vh
      if (reduced || top <= 0.14 || top >= 1.38) {
        if (crest.style.clipPath !== 'inset(100% 0 0)') crest.style.clipPath = 'inset(100% 0 0)'
        continue
      }
      const p = clamp((1.38 - top) / 1.24)
      const amplitude = Math.sin(p * Math.PI) ** 2
      if (amplitude < 0.004) {
        if (crest.style.clipPath !== 'inset(100% 0 0)') crest.style.clipPath = 'inset(100% 0 0)'
        continue
      }
      const curve = samples.map(({ x, crest: c }) => {
        const u = i % 2 ? 1 - x : x
        const wave = 0.12 + c * (0.9 + 0.1 * Math.cos(5 * (u - p)))
        return `${(x * 100).toFixed(1)}% ${(100 - 96 * amplitude * wave).toFixed(1)}%`
      })
      crest.style.clipPath = `polygon(0 100%, ${curve.join(',')}, 100% 100%)`
    }
  })
})()




;(() => {
  const enabled = matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference) and (forced-colors:none)')
  document.addEventListener('DOMContentLoaded', () => {
    if (!enabled.matches) return
    const activeTitles = new Set()
    window.addEventListener('scroll', () => {
      if (!activeTitles.size) return
      activeTitles.forEach(reset => reset())
    }, { passive: true })

    for (const title of document.querySelectorAll('.split-heading,#work-heading')) {
      const words = [...title.querySelectorAll('em,.sans,i,:scope > span:not(.mask)')]
      words.forEach(word => word.classList.add('glass-word'))

      let bounds = []
      let x = -300, y = -300, tx = -300, ty = -300, frame = 0, last = 0

      function cacheBounds() {
        bounds = words.map(word => word.getBoundingClientRect())
      }

      function paint(now) {
        const dt = Math.max(8, Math.min(48, now - last))
        last = now
        const follow = 1 - Math.exp(-dt / 60)
        x += (tx - x) * follow
        y += (ty - y) * follow
        for (let i = 0; i < words.length; i++) {
          const b = bounds[i]
          if (!b) continue
          words[i].style.setProperty('--lx', (x - b.left).toFixed(1) + 'px')
          words[i].style.setProperty('--ly', (y - b.top).toFixed(1) + 'px')
        }
        frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.35 ? requestAnimationFrame(paint) : 0
      }

      function reset() {
        cancelAnimationFrame(frame)
        frame = 0
        title.classList.remove('lens-on')
        activeTitles.delete(reset)
      }

      title.addEventListener('pointerenter', cacheBounds, { passive: true })
      title.addEventListener('pointermove', e => {
        if (!enabled.matches || e.pointerType !== 'mouse') return
        tx = e.clientX
        ty = e.clientY
        if (!title.classList.contains('lens-on')) {
          cacheBounds()
          x = tx; y = ty
          title.classList.add('lens-on')
          activeTitles.add(reset)
        }
        if (!frame) { last = performance.now(); frame = requestAnimationFrame(paint) }
      })
      title.addEventListener('pointerleave', reset)
      title.addEventListener('pointercancel', reset)
    }
  })
})()

