$ErrorActionPreference='Stop'
if(-not (Test-Path package.json)){ throw 'Run this inside your sakthivel-portfolio folder (where package.json is).' }
function W($p,$t){ $d=Split-Path $p; if($d){ New-Item -ItemType Directory -Force $d | Out-Null }; [IO.File]::WriteAllText((Join-Path (Get-Location).Path $p),$t,(New-Object Text.UTF8Encoding $false)) }
W 'src/main.js' @'
import * as THREE from 'three'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/fraunces/wght-italic.css'
import '@fontsource-variable/jetbrains-mono'
import './style.css'
import { BOOKS, html } from './data.js'

const $ = (s) => document.querySelector(s)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const SERIF = '"Fraunces Variable", Georgia, serif', MONO = '"JetBrains Mono Variable", monospace'
const PAGES = { projects: 4, certs: 3 }
const D = 2, GAP = 0.14, CT = 0.05, TH = [0.63, 0.8, 0.95, 0.7, 0.8, 0.63, 0.85, 0.58], HS = [3, 2.85, 3, 2.9, 3, 2.8, 2.95, 2.85]
let focus = 0, open = false, quick = false, openT = 0, hover = -1, dist = 10, aspect = 1, pj = 0, vh = 5, pg = 0

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
$('#app').appendChild(renderer.domElement)
const scene = new THREE.Scene()
const cam = new THREE.PerspectiveCamera(16, 1, 5, 120)
scene.add(new THREE.AmbientLight(0xffffff, 0.95))
const sun = new THREE.DirectionalLight(0xffffff, 1.7)
sun.castShadow = true
sun.shadow.mapSize.set(1024, 1024)
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 7, bottom: -7, near: 1, far: 30 })
sun.shadow.radius = 6
sun.shadow.bias = -0.0005
scene.add(sun, sun.target)
const wall = new THREE.Mesh(new THREE.PlaneGeometry(160, 40), new THREE.ShadowMaterial({ opacity: 0.2, transparent: true }))
wall.position.z = -D - 0.25
wall.receiveShadow = true
scene.add(wall)

const tex = (w, h, draw, q = 2) => {
  const c = document.createElement('canvas'); c.width = Math.round(w * q); c.height = Math.round(h * q)
  const g = c.getContext('2d'); g.scale(q, q); draw(g, w, h)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.userData = { g, w, h, draw }
  return t
}
const hexa = (g, x, y, r) => { g.beginPath(); for (let a = 0; a < 6; a++) g.lineTo(x + r * Math.cos(a * 1.0472), y + r * Math.sin(a * 1.0472)); g.closePath() }
const S = Math.sin
let TM = 0
const MOTIF = {
  about: (g, w, h, m) => { for (let k = 0; k < 26; k++) { g.beginPath(); for (let a = 0; a <= 72; a++) { const t = (a / 72) * 6.2832, r = 26 + k * 10 + S(t * 3 + k * 0.35 + m * 0.7) * (8 + 3 * S(m + k * 0.2)); g.lineTo(w / 2 + Math.cos(t) * r * 1.15, h * 0.36 + S(t) * r) } g.closePath(); g.stroke() } },
  experience: (g, w, h, m) => { for (let k = 0; k < 6; k++) { const q = k * 54 * (0.82 + 0.18 * S(m * 1.6 - k * 0.7)); g.fillRect(56 + k * 66, h * 0.6 - q, 60, q + 70) } },
  projects: (g, w, h, m) => {
    for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(40 + k * 54, 70); g.lineTo(40 + k * 54, h * 0.62); g.moveTo(40, 70 + k * 54); g.lineTo(w - 40, 70 + k * 54); g.stroke() }
    const n = [[94, 124], [256, 178], [364, 124], [202, 340], [418, 286]]
    g.beginPath(); n.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke()
    n.forEach(([x, y], i) => { g.beginPath(); g.arc(x, y, 13 + 4 * S(m * 2 + i), 0, 7); g.fill() })
    const u = ((m * 0.35) % 1) * (n.length - 1), i = Math.floor(u), f = u - i, p = n[i], q = n[i + 1]
    g.fillStyle = '#ffd36b'; g.beginPath(); g.arc(p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, 9, 0, 7); g.fill()
  },
  skills: (g, w, h, m) => { for (let r = 0; r < 7; r++) for (let c = 0; c < 8; c++) { hexa(g, 50 + c * 58 + (r % 2) * 29, 90 + r * 50, 31); S(m * 1.3 + (r + c) * 0.8) > 0.55 ? g.fill() : g.stroke() } },
  arena: (g, w, h, m) => {
    [[110, 200], [210, 290], [310, 160]].forEach(([x, v], i) => { const q = v * (0.8 + 0.2 * S(m * 1.4 + i * 1.7)); g.fillRect(x, h * 0.62 - q, 90, q) })
    for (let k = 0; k < 4; k++) { const p = (m * 0.35 + k / 4) % 1; g.globalAlpha = 1 - p; g.beginPath(); g.arc(w / 2, 120, 14 + p * 80, 0, 7); g.stroke() }
    g.globalAlpha = 1
  },
  education: (g, w, h, m) => { for (let k = 0; k < 5; k++) { const x = 44 + k * 84; g.globalAlpha = 0.55 + 0.45 * S(m * 1.8 - k * 0.9); g.fillRect(x, h * 0.34, 52, h * 0.28); g.beginPath(); g.arc(x + 26, h * 0.34, 26, Math.PI, 0); g.fill() } g.globalAlpha = 1; g.fillRect(30, h * 0.62, w - 60, 16) },
  certs: (g, w, h, m) => { g.save(); g.translate(w / 2, h * 0.36); g.rotate(m * 0.12); g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 1600; i++) { const t = (i / 1600) * 6.2832 * 47; g.lineTo(103 * Math.cos(t) + 85 * Math.cos((103 / 47) * t), 103 * S(t) - 85 * S((103 / 47) * t)) } g.stroke(); g.restore() },
  contact: (g, w, h, m) => { for (let k = 0; k < 12; k++) { const p = (m * 0.25 + k / 12) % 1; g.globalAlpha = 1 - p * 0.85; g.beginPath(); g.arc(70, h * 0.58, 30 + p * 312, -1.25, 0.25); g.stroke() } g.globalAlpha = 1; g.fillStyle = '#ff7a3d'; g.beginPath(); g.arc(70, h * 0.58, 16 + 3 * S(m * 3), 0, 7); g.fill() },
}
const grain = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 768; const g = c.getContext('2d'); for (let k = 0; k < 2600; k++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; g.fillRect(Math.random() * 512, Math.random() * 768, 1.4, 1.4) } return c })()
const cover = (b, i) => tex(512, 768, (g, w, h) => {
  g.globalAlpha = 1; g.fillStyle = b.color; g.fillRect(0, 0, w, h); g.drawImage(grain, 0, 0)
  g.strokeStyle = 'rgba(255,255,255,.42)'; g.fillStyle = 'rgba(255,255,255,.26)'; g.lineWidth = 3
  MOTIF[b.id](g, w, h, TM)
  g.globalAlpha = 1
  const sx = ((TM * 0.25) % 1.6 - 0.3) * w, f = g.createLinearGradient(sx - 140, 0, sx + 140, 0)
  f.addColorStop(0, '#c9a15a'); f.addColorStop(0.5, '#fff3c4'); f.addColorStop(1, '#c9a15a')
  g.fillStyle = f; g.font = `500 56px ${SERIF}`; g.fillText(b.title, 44, h - 150)
  g.fillStyle = '#f3efe4'; g.font = `26px ${SERIF}`; g.globalAlpha = 0.75; g.fillText(b.sub, 44, h - 104); g.globalAlpha = 1
  g.font = `20px ${MONO}`; g.fillText(`No. ${String(i + 1).padStart(2, '0')}`, 44, 60); g.fillText('SAKTHIVEL V', 44, h - 48)
})
const spine = (b, i, w, h) => tex(w, h, (g) => {
  g.fillStyle = b.color; g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h)
  g.fillStyle = '#f3efe4'; g.textBaseline = 'middle'; g.font = `500 ${w * 0.44}px ${SERIF}`
  g.save(); g.translate(w / 2, h * 0.06); g.rotate(Math.PI / 2); g.fillText(b.title, 0, 0); g.restore()
  g.font = `${w * 0.2}px ${MONO}`; g.textAlign = 'center'; g.fillText(String(i + 1), w / 2, h * 0.95)
})

const tex15 = (w, h, d) => tex(w, h, d, 1.5)
const titlePage = (b, i) => tex15(512, 768, (g, w, h) => {
  g.fillStyle = '#f4efe2'; g.fillRect(0, 0, w, h)
  for (let k = 0; k < 1800; k++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.035})`; g.fillRect(Math.random() * w, Math.random() * h, 1.4, 1.4) }
  g.fillStyle = '#17171a'; g.textAlign = 'center'
  g.font = `18px ${MONO}`; g.fillText(`No. ${String(i + 1).padStart(2, '0')}`, w / 2, 150); g.fillRect(w / 2 - 40, 175, 80, 2)
  g.font = `500 56px ${SERIF}`; g.fillText(b.title, w / 2, 300)
  g.font = `italic 28px ${SERIF}`; g.fillText(b.sub, w / 2, 350); g.fillRect(w / 2 - 40, 400, 80, 2)
  g.font = `18px ${MONO}`; g.fillText('SAKTHIVEL V', w / 2, h - 90)
})
const endpaper = (b) => {
  const t = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#d6d2c4'; g.fillRect(0, 0, w, h); g.fillStyle = b.color; g.globalAlpha = 0.55
    for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x + 16, y + 6); g.lineTo(x + 26, y + 16); g.lineTo(x + 16, y + 26); g.lineTo(x + 6, y + 16); g.fill() }
  })
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 7)
  return t
}
const pageTex = (n, label) => tex15(384, 576, (g, w, h) => {
  g.fillStyle = '#f4efe2'; g.fillRect(0, 0, w, h)
  for (let k = 0; k < 1200; k++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.035})`; g.fillRect(Math.random() * w, Math.random() * h, 1.4, 1.4) }
  g.fillStyle = '#17171a'; g.globalAlpha = 0.55; g.font = `13px ${MONO}`; g.textAlign = n % 2 ? 'right' : 'left'
  g.fillText(label.toUpperCase(), n % 2 ? w - 32 : 32, 36)
  g.setLineDash([6, 6]); g.strokeStyle = '#17171a'; g.lineWidth = 1; g.strokeRect(32, 70, w - 64, h - 160)
  g.setLineDash([]); g.textAlign = 'center'; g.font = `italic 20px ${SERIF}`; g.fillText('Content and images go here', w / 2, h / 2 - 10)
  g.font = `13px ${MONO}`; g.fillText(String(n), w / 2, h - 36)
})
const mat = (map, color) => new THREE.MeshStandardMaterial({ map, color: map ? 0xffffff : color, roughness: 0.78, transparent: true })
const PAGE = 0xf1ede2
const books = BOOKS.map((b, i) => {
  const t = TH[i], h = HS[i], N = PAGES[b.id] || 0, covT = cover(b, i), g = new THREE.Group(), c = new THREE.Color(b.color)
  const body = new THREE.Mesh(new THREE.BoxGeometry(t, h, D), [mat(N ? pageTex(2 * N + 1, b.title) : titlePage(b, i)), mat(null, c), mat(null, PAGE), mat(null, PAGE), mat(spine(b, i, Math.round(t * 250), 750)), mat(null, PAGE)])
  const pivot = new THREE.Group(); pivot.position.set(t / 2 + N * 0.014 + CT / 2, 0, D / 2)
  const plate = new THREE.Mesh(new THREE.BoxGeometry(CT, h, D), [mat(covT), mat(endpaper(b)), mat(null, c), mat(null, c), mat(null, c), mat(null, c)])
  plate.position.z = -D / 2
  pivot.add(plate); g.add(body, pivot)
  covT.generateMipmaps = false; covT.minFilter = THREE.LinearFilter
  const sheets = []
  for (let k = 0; k < N; k++) {
    const sp = new THREE.Group(); sp.position.set(0, 0, D / 2)
    const sm = new THREE.Mesh(new THREE.BoxGeometry(0.01, h - 0.08, D - 0.06), [mat(k ? pageTex(2 * k + 1, b.title) : titlePage(b, i)), mat(pageTex(2 * k + 2, b.title)), mat(null, PAGE), mat(null, PAGE), mat(null, PAGE), mat(null, PAGE)])
    sm.position.z = -(D - 0.06) / 2; sp.add(sm); g.add(sp); sheets.push({ sp, a: 0 })
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true })
  const mats = []; g.traverse((o) => o.isMesh && mats.push(...o.material))
  scene.add(g)
  return { g, pivot, mats, t, h, N, sheets, covT, w: t + GAP, x: 0, ry: 0, z: -D / 2 }
})

const MQ = $('#mq'), TABS = $('#tabs')
MQ.innerHTML = BOOKS.map((b) => `<span>${b.title}</span>`).join('')
TABS.innerHTML = BOOKS.map((b, i) => `<button data-i="${i}">${b.title}</button>`).join('')
TABS.onclick = (e) => { const i = e.target.dataset.i; if (i !== undefined) setFocus(+i) }
function fit() {
  const s = MQ.children[focus]
  MQ.style.transform = `translateX(${innerWidth / 2 - (s.offsetLeft + s.offsetWidth / 2)}px)`
  ;[...MQ.children].forEach((e, i) => e.classList.toggle('on', i === focus))
  ;[...TABS.children].forEach((e, i) => e.classList.toggle('on', i === focus))
  TABS.children[focus].scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
}
const setFocus = (i) => { focus = Math.max(0, Math.min(BOOKS.length - 1, i)); pg = 0; fit(); updateFlip(); if (open) renderPanel() }
function updateFlip() {
  const n = books[focus].N
  document.body.classList.toggle('pages', open && n > 0)
  $('#fl').textContent = `Page ${pg + 1} of ${n + 1}`
}
const turn = (d) => { pg = Math.max(0, Math.min(books[focus].N, pg + d)); updateFlip() }
const step = (d) => setFocus(focus + d)

function renderPanel() {
  const b = BOOKS[focus], P = $('#panel')
  P.innerHTML = `<div class="run"><span>${b.title}</span><span>${focus + 1} / ${BOOKS.length}</span></div><h2>${b.title}</h2><div id="pg">${html[b.id]()}</div>`
  P.scrollTop = 0; pj = 0
  if (b.id === 'projects') {
    const a = [...P.querySelectorAll('article')], pg = document.createElement('div')
    pg.className = 'pager'; pg.innerHTML = '<button>‹ Previous</button><span></span><button>Next ›</button>'
    const show = () => { a.forEach((x, j) => (x.hidden = j !== pj)); pg.children[1].textContent = `Project ${pj + 1} of ${a.length}` }
    pg.children[0].onclick = () => { pj = (pj + a.length - 1) % a.length; show() }
    pg.children[2].onclick = () => { pj = (pj + 1) % a.length; show() }
    $('#pg').append(pg); show()
  }
}
function openBook() {
  if (open) return
  renderPanel(); open = true; document.body.classList.add('open'); $('#back').hidden = false; pg = 0; updateFlip()
  setTimeout(() => open && $('#panel').classList.add('show'), reduce ? 0 : 600)
}
function closeBook() {
  open = false; document.body.classList.remove('open'); $('#back').hidden = true; $('#panel').classList.remove('show'); pg = 0; updateFlip()
}
function toggleQuick() {
  quick = !quick
  if (quick) { closeBook(); $('#quick').innerHTML = BOOKS.map((b) => `<section><h2>${b.title}</h2>${html[b.id]()}</section>`).join('') }
  $('#quick').hidden = !quick
  document.body.classList.toggle('qv', quick)
  $('#qv').textContent = quick ? 'Back to shelf' : 'Quick view'
}
$('#ob').onclick = openBook
$('#back').onclick = closeBook
$('#qv').onclick = toggleQuick
$('#fp').onclick = () => turn(-1)
$('#fn').onclick = () => turn(1)

const ray = new THREE.Raycaster(), v2 = new THREE.Vector2()
const pick = (e) => {
  v2.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1)
  ray.setFromCamera(v2, cam)
  const hit = ray.intersectObjects(books.map((b) => b.g), true)[0]
  return hit ? books.findIndex((b) => { let o = hit.object; while (o) { if (o === b.g) return true; o = o.parent } return false }) : -1
}
const pv = new THREE.Vector3()
const pickFocus = (e) => {
  v2.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1)
  ray.setFromCamera(v2, cam)
  return ray.intersectObject(books[focus].g, true).length > 0
}
const spineX = () => { pv.set(books[focus].g.position.x - D * 0.5, books[focus].g.position.y, books[focus].g.position.z).project(cam); return (pv.x * 0.5 + 0.5) * innerWidth }
const cv = renderer.domElement
cv.style.touchAction = 'none'
let down = null, acc = 0, lastW = 0
cv.addEventListener('pointerdown', (e) => { down = { x: e.clientX, fx: e.clientX, moved: false } })
addEventListener('pointermove', (e) => {
  if (down) {
    if (Math.abs(e.clientX - down.x) > 6) down.moved = true
    if (!open && Math.abs(e.clientX - down.fx) > 70) { step(e.clientX < down.fx ? 1 : -1); down.fx = e.clientX }
  } else if (e.target === cv) { if (open) cv.style.cursor = books[focus].N && pickFocus(e) ? 'pointer' : 'default'; else { hover = pick(e); cv.style.cursor = hover >= 0 ? 'pointer' : 'default' } }
})
addEventListener('pointerup', (e) => {
  if (down && !down.moved && !quick) {
    if (open) { if (books[focus].N && pickFocus(e)) turn(e.clientX > spineX() ? 1 : -1) }
    else { const i = pick(e); if (i === focus) openBook(); else if (i >= 0) setFocus(i) }
  }
  down = null
})
addEventListener('wheel', (e) => {
  if (open || quick) return
  acc += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
  const now = Date.now()
  if (Math.abs(acc) > 50 && now - lastW > 140) { step(acc > 0 ? 1 : -1); acc = 0; lastW = now }
}, { passive: true })
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  const k = e.key
  if (k === 'Escape') return open ? closeBook() : quick && toggleQuick()
  if (k.toLowerCase() === 'q') return toggleQuick()
  if (quick) return
  if (open && books[focus].N && (k === 'ArrowRight' || k === 'ArrowLeft')) return turn(k === 'ArrowRight' ? 1 : -1)
  if (k === 'ArrowRight') step(1)
  else if (k === 'ArrowLeft') step(-1)
  else if (k === 'Enter' && !open && document.activeElement === document.body) openBook()
  else if (+k >= 1 && +k <= BOOKS.length) setFocus(+k - 1)
})

function size() {
  renderer.setSize(innerWidth, innerHeight)
  aspect = innerWidth / innerHeight
  cam.aspect = aspect; cam.updateProjectionMatrix()
  const Hh = innerHeight; vh = Math.max(((3 * Hh) / Math.max(Hh - 300, 220)) * 1.04, 5.4 / aspect)
  dist = vh / (2 * Math.tan((cam.fov * Math.PI) / 360))
  fit()
}
addEventListener('resize', size)

let last = performance.now(), lastCov = 0
function frame(now) {
  const k = reduce ? 1 : 1 - Math.exp(-Math.min((now - last) / 1000, 0.05) * 6.5)
  last = now
  TM = now / 1000
  if (!reduce && !quick && now - lastCov > 33) { lastCov = now; const T = books[focus].covT, U = T.userData; U.draw(U.g, U.w, U.h); T.needsUpdate = true }
  openT += ((open ? 1 : 0) - openT) * k
  let x = 0
  books.forEach((o, i) => { const tw = i === focus ? D + 0.5 : o.t + GAP; o.w += (tw - o.w) * k; o.x = x + o.w / 2; x += o.w })
  books.forEach((o, i) => {
    const f = i === focus
    o.ry += ((f ? -Math.PI / 2 : 0) - o.ry) * k
    const tz = f ? 0.5 + openT * 0.5 - (o.t + CT) / 2 : -D / 2 + (hover === i && !open ? 0.18 : 0)
    o.z += (tz - o.z) * k
    const fl = f ? openT : 0
    o.g.position.set(o.x, o.h / 2 - 1.5 + Math.sin(now / 900) * 0.07 * fl + fl * 0.15, o.z)
    o.g.rotation.set(-0.24 * fl, o.ry + 0.34 * fl, Math.sin(now / 1300) * 0.025 * fl)
    const A = -Math.PI * 0.93, base = o.t / 2, stk = o.N * 0.014
    o.pivot.rotation.y = A * fl
    o.pivot.position.x = base + stk + CT / 2 - stk * fl
    o.sheets.forEach((sh, j) => {
      sh.a += ((f && open && j < pg ? 1 : 0) - sh.a) * k
      sh.sp.rotation.y = A * sh.a
      sh.sp.position.x = base + 0.014 * (o.N - j) - 0.007 + (CT + 0.014 * (2 * j + 1) - 0.014 * o.N) * sh.a
    })
    const op = f ? 1 : Math.max(0, 1 - openT * 2.2)
    o.mats.forEach((m) => (m.opacity = op)); o.g.visible = op > 0.01
  })
  const fx = books[focus].x, wide = aspect > 0.9, visW = vh * aspect, H0 = innerHeight
  const free = x <= visW * 0.94 ? x / 2 : Math.max(visW / 2, Math.min(x - visW / 2, fx))
  const pw = Math.min(innerWidth * 0.46, 600) + Math.min(Math.max(12, innerWidth * 0.03), 40)
  const spreadX = fx - D / 2 + (wide ? visW * (0.5 - (innerWidth - pw) / 2 / innerWidth) : 0)
  const cx = free + (spreadX - free) * openT
  const cy = (15 / H0) * vh - (wide ? 0 : ((openT * Math.max(0, H0 * 0.5 - (160 + 0.48 * H0) / 2)) / H0) * vh)
  cam.position.set(cx, cy, dist); cam.lookAt(cx, cy, 0)
  sun.position.set(cx - 5, 7, 8); sun.target.position.set(cx, 0, -1)
  wall.position.x = cx; wall.material.opacity = 0.2 * (1 - openT * 0.45)
  renderer.render(scene, cam)
  requestAnimationFrame(frame)
}
const go = () => { size(); requestAnimationFrame(frame) }
Promise.all([document.fonts.load(`500 40px ${SERIF}`), document.fonts.load(`italic 40px ${SERIF}`), document.fonts.load(`20px ${MONO}`)]).then(go, go)
'@
npm run dev