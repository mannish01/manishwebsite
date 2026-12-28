import * as T from './three.module.min.js'
import { RoundedBoxGeometry } from './rounded.js'

const host = document.querySelector('#intro .intro-enter')
if (host && document.createElement('canvas').getContext('webgl2')) build()

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function easeInExpo(t) {
  return t === 0 ? 0 : Math.pow(2, 10 * t - 10)
}

function build() {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const renderSize = Math.round(Math.min(1100, 740 * dpr))
  renderer.setSize(renderSize, renderSize, false)

  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(31, 1, 0.1, 40)
  const body = new T.Group()
  scene.add(body, new T.HemisphereLight(0xfffcf4, 0x625a50, 1.85))

  const sun = new T.DirectionalLight(0xfff6e2, 2.35)
  sun.position.set(-3.2, 5.2, 3.6)
  scene.add(sun)

  const rim = new T.DirectionalLight(0xd5e5ff, 2.05)
  rim.position.set(4.2, 2.2, -3.2)
  scene.add(rim)

  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  sun.castShadow = true
  sun.shadow.mapSize.set(512, 512)
  sun.shadow.normalBias = 0.012
  sun.shadow.bias = -0.0002

  // Procedural matte plastic grain matching vintage 1984 beige ABS shell
  const grain = document.createElement('canvas')
  grain.width = grain.height = 512
  const brush = grain.getContext('2d')
  const noise = brush.createImageData(512, 512)
  for (let i = 0; i < noise.data.length; i += 4) {
    const v = 152 + Math.random() * 98
    noise.data.set([v, v, v, 255], i)
  }
  brush.putImageData(noise, 0, 0)
  const texture = new T.CanvasTexture(grain)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.repeat.set(2, 2)

  function part(geometry, x, y, z, color, metalness = 0.06, roughness = 0.44) {
    const m = new T.Mesh(geometry, new T.MeshStandardMaterial({ color, metalness, roughness }))
    m.castShadow = m.receiveShadow = true
    m.position.set(x, y, z)
    body.add(m)
    return m
  }

  const box = (x, y, z, w, h, d, r, color, rough = 0.44) =>
    part(new RoundedBoxGeometry(w, h, d, 4, r), x, y, z, color, 0.06, rough)


  const beige=0xe6e4db, beigeDark=0xb3b3ac, recess=0x343639
  function housing(...args){
    const m=box(...args)
    m.material.bumpMap=texture
    m.material.bumpScale=.009
    return m
  }
  // CRT cabinet, tilt pedestal and pressed front bezel.
  housing(0,.79,-.7,3.32,2.99,2.55,.26,beigeDark)
  housing(0,.79,.13,3.54,3.12,1.22,.16,beige)
  housing(0,.79,.73,3.58,3.16,.29,.14,beige)
  box(0,.92,.8,2.98,2.41,.24,.18,0x858681)
  box(0,.92,.89,2.75,2.19,.18,.2,0x191b1f)
  box(0,-1.09,-.22,1.4,.82,1.36,.22,beigeDark)
  part(new T.CylinderGeometry(1.13,1.27,.27,64),0,-1.57,-.18,beige)
  part(new T.CylinderGeometry(1.27,1.32,.11,64),0,-1.76,-.18,beigeDark)
  for(let i=0;i<5;i++)box(.43+i*.145,-.51,.886,.104,.065,.049,.018,0x979995)
  const key=part(new T.CylinderGeometry(.11,.11,.055,40),1.42,-.5,.89,0x676d73)
  key.rotation.x=Math.PI/2
  const pwrLed=box(1.23,-.51,.89,.056,.04,.04,.01,0x5896fb)
  pwrLed.material.emissive.setHex(0x559cff)
  // ATX case, optical drive, floppy bay, USB and air slots.
  housing(2.77,.04,-.78,1.43,3.77,3.05,.105,beigeDark)
  housing(2.77,.04,.69,1.47,3.79,.31,.09,beige)
  for(const y of [1.54,1.15,.76]){
    box(2.77,y,.85,1.32,.36,.05,.024,0x777971)
    box(2.77,y,.879,1.285,.327,.035,.017,0xd5d5cc)
  }
  box(2.77,1.59,.90,1.14,.146,.02,.01,0xa7a7a1)
  box(2.77,1.59,.914,1.10,.117,.02,.01,beige)
  box(3.25,1.435,.91,.14,.055,.025,.01,0x777975)
  box(2.77,.77,.91,1.08,.055,.024,.01,0x222327)
  const floppyLed=box(2.29,.663,.92,.075,.035,.01,.004,0xff9722)
  floppyLed.material.emissive.setHex(0xff6900)
  box(2.77,-.62,.84,1.27,2.02,.09,.045,0xa1a7ac)
  const power=part(new T.CylinderGeometry(.18,.18,.055,48),2.77,.077,.91,0x434852)
  power.rotation.x=Math.PI/2
  for(let i=0;i<2;i++)box(2.64+.26*i,-.29,.9,.19,.069,.035,.008,0x212327)
  for(let i=0;i<14;i++)box(2.77,-.6-i*.065,.891,.96,.029,.02,.008,recess)
  for(let i=0;i<12;i++)box(3.485,1.49-i*.091,-1.43,.02,.036,1.07,.006,recess)
  const mouse=part(new T.SphereGeometry(1,32,18),2.51,-1.69,1.95,beige)
  mouse.scale.set(.3,.2,.49)
  box(2.51,-1.5,1.83,.055,.065,.16,.022,0x535353)
  const wire=new T.CatmullRomCurve3([[2.51,-1.7,1.55],[2.3,-1.72,1.18],[1.74,-1.75,.94],[1.6,-1.79,-.92],[2.3,-1.71,-1.45]].map(p=>new T.Vector3(...p)))
  part(new T.TubeGeometry(wire,48,.023,8,false),0,0,0,0x595952)
  const label = document.createElement('canvas')
  label.width = 512; label.height = 96
  const ink = label.getContext('2d')
  ink.fillStyle = '#1b1a16'; ink.fillRect(0, 0, 512, 96)
  // Tiny classic color stripe accent
  const bars = ['#61bb46', '#fdb827', '#f5821f', '#e03a3e', '#963d97', '#009ddc']
  bars.forEach((c, i) => { ink.fillStyle = c; ink.fillRect(18, 16 + i * 10, 14, 10) })
  ink.fillStyle = '#ebe2c9'
  ink.font = '600 44px "JetBrains Mono", monospace'
  ink.textBaseline = 'middle'
  ink.fillText('MNK  2026', 52, 48)
  const badge = new T.CanvasTexture(label)
  badge.colorSpace = T.SRGBColorSpace
  const plate = part(new T.PlaneGeometry(0.92, 0.17), -0.92, -0.51, 0.881, 0xffffff, 0, 0.4)
  plate.material.map = badge

  // === Classic Stepped Mechanical Keyboard in Front ===
  const kbGroup = new T.Group()
  kbGroup.position.set(0, -1.78, 2.02)
  kbGroup.rotation.x = 0.16
  body.add(kbGroup)

  function kbPart(geom, x, y, z, color) {
    const m = new T.Mesh(geom, new T.MeshStandardMaterial({ color, metalness: 0.04, roughness: 0.45 }))
    m.castShadow = m.receiveShadow = true
    m.position.set(x, y, z)
    kbGroup.add(m)
    return m
  }
  kbPart(new RoundedBoxGeometry(3.86, 0.24, 1.34, 3, 0.07), 0, 0, 0, beigeDark)
  kbPart(new RoundedBoxGeometry(3.64, 0.10, 1.12, 2, 0.03), 0, 0.10, 0.02, 0xbab096)

  // Keycap rows
  const keyMatColors = [0xf6f5ed, 0xe7e6df]
  for (let row = 0; row < 4; row++) {
    const z = -0.36 + row * 0.23
    const cols = row === 3 ? 9 : 13
    for (let c = 0; c < cols; c++) {
      let kw = 0.22
      let kx = -1.62 + c * 0.27
      let kColor = keyMatColors[(row + c) % 2]
      if (row === 3 && c === 4) { kw = 1.18; kx = 0 }
      else if (row === 3 && c > 4) kx = -1.62 + (c + 3.4) * 0.27
      if (row === 2 && c === 12) { kw = 0.32; kColor = 0x888d94 } // tactile orange RETURN key!
      if (row === 0 && c === 0) kColor = 0x888d94                 // ESC accent key!
      kbPart(new RoundedBoxGeometry(kw, 0.11, 0.19, 2, 0.025), kx, 0.17, z, kColor)
    }
  }

  // Extract SVG handwritten "hello" path
  const svgPath = host.querySelector('path')
  const pathStr = svgPath.getAttribute('d')
  const pathLen = svgPath.getTotalLength()
  const path2D = new Path2D(pathStr)

  // Pre-bake static CRT layers
  const W = 800, H = 620
  const baseCanvas = document.createElement('canvas')
  baseCanvas.width = W; baseCanvas.height = H
  const bctx = baseCanvas.getContext('2d')
  const grad = bctx.createRadialGradient(350, 250, 20, 400, 310, 490)
  grad.addColorStop(0, '#27382e')
  grad.addColorStop(0.7, '#0d1410')
  grad.addColorStop(1, '#040605')
  bctx.fillStyle = grad
  bctx.fillRect(0, 0, W, H)

  const overlayCanvas = document.createElement('canvas')
  overlayCanvas.width = W; overlayCanvas.height = H
  const octx = overlayCanvas.getContext('2d')
  octx.fillStyle = 'rgba(0,0,0,0.22)'
  for (let y = 0; y < H; y += 5) octx.fillRect(0, y, W, 2)
  octx.fillStyle = 'rgba(255,255,255,0.06)'
  octx.beginPath()
  octx.ellipse(180, 56, 260, 54, -0.15, 0, Math.PI * 2)
  octx.fill()
  octx.save(); octx.globalAlpha = 0.048; octx.drawImage(grain, 0, 0, W, H); octx.restore()
  const glare = octx.createLinearGradient(0, 0, 290, 490)
  glare.addColorStop(0, 'rgba(225,255,235,0.20)')
  glare.addColorStop(0.55, 'rgba(255,255,255,0)')
  octx.fillStyle = glare
  octx.beginPath(); octx.moveTo(0, 0); octx.lineTo(720, 0); octx.quadraticCurveTo(440, 100, 0, 460); octx.fill()

  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const ctx = c.getContext('2d')
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  const glass = box(0, 0.92, 0.96, 2.58, 2.02, 0.24, 0.16, 0xffffff, 0.2)
  const oldGlassMat = glass.material
  glass.material = new T.MeshBasicMaterial({ map: tex })
  oldGlassMat.dispose()

  function drawScreen(t) {
    ctx.drawImage(baseCanvas, 0, 0)

    // Brief terminal boot line & cursor flash
    if (t < 0.42) {
      const p = t / 0.42
      const beamH = p < 0.45 ? 5 : 5 + Math.pow((p - 0.45) / 0.55, 2) * H
      const beamW = Math.min(1, p * 2.4) * W
      ctx.fillStyle = `rgba(218, 255, 200, ${(Math.max(0, 1 - Math.pow(p, 1.8)) * 0.85).toFixed(3)})`
      ctx.fillRect((W - beamW) / 2, (H - beamH) / 2, beamW, beamH)
    }

    // Terminal header line inside retro monitor
    if (t > 0.22) {
      const a = Math.min(0.68, (t - 0.22) * 2)
      ctx.save()
      ctx.font = '500 18px "JetBrains Mono", monospace'
      ctx.fillStyle = `rgba(210,255,0,${a.toFixed(2)})`
      ctx.fillText('> BOOT MNK.OS v2.6 ... OK', 34, 48)
      ctx.fillStyle = `rgba(244,243,236,${(a * 0.7).toFixed(2)})`
      ctx.fillText('64KB RAM', W - 122, 48)
      ctx.restore()
    }

    // Smooth eased phosphor "hello" write (starts briskly after boot flash)
    const writeRaw = Math.max(0, Math.min(1, (t - 0.22) / 1.28))
    if (writeRaw > 0) {
      const writeP = easeInOutCubic(writeRaw)
      const dash = Math.max(0.01, pathLen * writeP)
      ctx.save()
      ctx.translate(105, 165)
      ctx.scale(1.96, 1.96)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      ctx.strokeStyle = 'rgba(210, 255, 0, 0.22)'
      ctx.lineWidth = 14
      ctx.setLineDash([dash, pathLen + 40])
      ctx.stroke(path2D)

      ctx.strokeStyle = '#f3fff6'
      ctx.lineWidth = 6.5
      ctx.stroke(path2D)

      if (writeRaw < 0.995) {
        const pt = svgPath.getPointAtLength(dash)
        const spark = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, 14)
        spark.addColorStop(0, 'rgba(255,255,255,1)')
        spark.addColorStop(0.35, 'rgba(210,255,0,0.85)')
        spark.addColorStop(1, 'rgba(210,255,0,0)')
        ctx.fillStyle = spark
        ctx.beginPath()
        ctx.arc(pt.x, pt.y, 14, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }

    ctx.drawImage(overlayCanvas, 0, 0)
    tex.needsUpdate = true
  }

  const intro = host.parentNode
  const bits = document.getElementById('bits') || document.getElementById('hero-cutout')
  let start = performance.now()
  let lastWritten = false
  let lastZoom = -1, settled = false
  let cachedCanvasW = 740
  const sizeObserver = new ResizeObserver(entries => {
    const w = entries[0]?.contentRect?.width
    if (w > 0) cachedCanvasW = w
    settled = false
  })
  sizeObserver.observe(renderer.domElement)

  let stopTick = null
  function cleanup() {
    stopTick?.()
    sizeObserver.disconnect()
    body.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose() })
    texture.dispose(); badge.dispose(); sun.shadow.dispose(); tex.dispose()
    renderer.forceContextLoss?.()
    renderer.dispose()
  }

  function render({ now }) {
    if (!host.isConnected) {
      cleanup()
      return
    }
    if (intro.inert) return
    const t = (now - start) / 1000
    const zoomRaw = intro.zoom || 0
    if (settled && Math.abs(zoomRaw - lastZoom) < 0.0004 && zoomRaw <= 0.36) return
    lastZoom = zoomRaw
    settled = t > 2.25
    const zoom = zoomRaw * zoomRaw * (3 - 2 * zoomRaw)
    if (t < 1.78 || !lastWritten || zoomRaw > 0.36) {
      drawScreen(Math.max(t, zoomRaw * 5))
      if (zoomRaw > 0.36) {
        ctx.save()
        ctx.globalAlpha = Math.min(1, (zoomRaw - 0.36) / 0.24)
        ctx.fillStyle = '#050505'
        ctx.fillRect(0, 0, W, H)
        const size = W * (1 - 0.22 * zoom)
        if (bits && (bits.tagName === 'CANVAS' || (bits.complete && bits.naturalWidth > 0))) ctx.drawImage(bits, (W - size) / 2, H * 0.55 - size * 5 / 12, size, size * 5 / 6)
        ctx.restore()
      }
      if (t >= 1.78 && zoomRaw <= 0.36) lastWritten = true
    }

    floppyLed.material.emissiveIntensity = Math.sin(t * 14) > 0.2 && t < 1.7 ? 1.3 : 0.15
    pwrLed.material.emissiveIntensity = 0.85 + 0.15 * Math.sin(t * 4)

    const turn = Math.max(0, 1 - t / 2.25) * (1 - zoom)
    body.rotation.y = -0.44 * Math.pow(turn, 1.35)
    body.rotation.x = 0.07 * (1 - zoom)
    camera.position.set(0.83 * (1 - zoom), 1.7 * (1 - zoom) + 0.92 * zoom, 1.08 + 12.72 * Math.pow(0.135, zoom))
    camera.lookAt(0.83 * (1 - zoom), -0.04 * (1 - zoom) + 0.92 * zoom, 0.72)
    const scale = 1 + zoom * Math.max(1.4, window.innerWidth / Math.max(1, cachedCanvasW) - 1)
    camera.zoom = (1 + Math.max(0, zoomRaw - 0.72) * 1.2) / scale
    camera.updateProjectionMatrix()
    renderer.domElement.style.transform = `scale3d(${scale.toFixed(4)}, ${scale.toFixed(4)}, 1)`
    renderer.render(scene, camera)
  }

  host.querySelector('.tv').replaceWith(renderer.domElement)
  cachedCanvasW = renderer.domElement.clientWidth || 740
  renderer.shadowMap.autoUpdate = false
  render({ now: start })
  start = performance.now()
  // Shared Motion rAF keeps tv.js and hero.js locked on identical frame phase
  stopTick = window.Motion.onTick(render)
  host.parentNode.dispatchEvent(new Event('ready'))
  host.parentNode.classList.add('rendered')
}
