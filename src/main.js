import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/fraunces/wght-italic.css'
import '@fontsource-variable/jetbrains-mono'
import './style.css'
import { BOOKS, html } from './data.js'

const $ = (s) => document.querySelector(s)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const SERIF = '"Fraunces Variable", Georgia, serif', MONO = '"JetBrains Mono Variable", monospace'
const PAGES = { projects: 4, certs: 3 }
const D = 2, GAP = 0.04, CT = 0.05, TH = [0.34, 0.5, 0.44, 0.38, 0.52, 0.36, 0.46, 0.3], HS = [3, 2.9, 3, 2.95, 3, 2.88, 2.96, 2.9]
let focus = 0, open = false, quick = false, openT = 0, hover = -1, dist = 10, aspect = 1, pj = 0, vh = 5, pg = 0

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
$('#app').appendChild(renderer.domElement)
const scene = new THREE.Scene()
const cam = new THREE.PerspectiveCamera(11, 1, 5, 160)
renderer.toneMapping = THREE.NeutralToneMapping
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
scene.environmentIntensity = 0.55
scene.add(new THREE.AmbientLight(0xffffff, 0.3))
const glint = new THREE.PointLight(0xfff1d6, 28, 0, 2)
scene.add(glint)
const sun = new THREE.DirectionalLight(0xffffff, 1.7)
sun.castShadow = true
sun.shadow.mapSize.set(1024, 1024)
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 7, bottom: -7, near: 1, far: 30 })
sun.shadow.radius = 6
sun.shadow.bias = -0.0005
scene.add(sun, sun.target)
const wall = new THREE.Mesh(new THREE.PlaneGeometry(160, 40), new THREE.ShadowMaterial({ opacity: 0.16, transparent: true }))
wall.position.z = -D - 0.25
wall.receiveShadow = true
scene.add(wall)

const tex = (w, h, draw, q = 2) => {
  const c = document.createElement('canvas'); c.width = Math.round(w * q); c.height = Math.round(h * q)
  const g = c.getContext('2d'); g.scale(q, q); draw(g, w, h)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.userData = { g, w, h, draw }
  return t
}
const S = Math.sin, TAU = Math.PI * 2
const FOILS = { gold: ['#9c7430', '#f3e0a0', '#b98a3e'], silver: ['#848b95', '#f6f8fb', '#a3aab4'], copper: ['#84481f', '#f2b88c', '#b26a38'], black: ['#0d0b09', '#5c5044', '#14100c'] }
const LOOK = [
  { c: '#1c4a38', f: 'gold' }, { c: '#7a1f27', f: 'gold' }, { c: '#18284a', f: 'silver' }, { c: '#c28a22', f: 'black' },
  { c: '#4a1f45', f: 'gold' }, { c: '#1b5260', f: 'silver' }, { c: '#7d4521', f: 'gold' }, { c: '#26262b', f: 'copper' },
]
const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke() }
const star = (g, x, y, R, r, n = 5) => { g.beginPath(); for (let k = 0; k < n * 2; k++) { const a = -Math.PI / 2 + (k * Math.PI) / n, q = k % 2 ? r : R; g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)) } g.closePath(); g.fill() }
const EMB = [
  (g, x, y) => { circ(g, x, y, 92); circ(g, x, y, 82); circ(g, x, y - 22, 26); g.beginPath(); g.arc(x, y + 80, 52, Math.PI * 1.15, Math.PI * 1.85); g.stroke() },
  (g, x, y) => { circ(g, x, y, 92); circ(g, x, y, 84); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, r = k % 2 ? 46 : 82; g.beginPath(); g.moveTo(x + 14 * Math.cos(a - 0.28), y + 14 * Math.sin(a - 0.28)); g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); g.lineTo(x + 14 * Math.cos(a + 0.28), y + 14 * Math.sin(a + 0.28)); g.closePath(); k % 2 ? g.stroke() : g.fill() } },
  (g, x, y) => { const R = 88; g.beginPath(); for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 3; g.lineTo(x + R * Math.cos(a), y + R * Math.sin(a)) } g.closePath(); g.stroke(); g.beginPath(); for (const d of [90, 210, 330]) { const a = (d * Math.PI) / 180; g.moveTo(x, y); g.lineTo(x + R * Math.cos(a), y + R * Math.sin(a)) } g.stroke() },
  (g, x, y) => { g.beginPath(); for (let k = 0; k < 48; k++) { const a = (k / 48) * TAU, r = Math.floor(k / 2) % 2 ? 66 : 84; g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)) } g.closePath(); g.stroke(); circ(g, x, y, 44); circ(g, x, y, 14) },
  (g, x, y) => { for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const a = Math.PI / 2 + s * (0.35 + k * 0.26), r = 80 + (k % 2 ? 9 : -9); g.save(); g.translate(x + r * Math.cos(a), y + r * Math.sin(a)); g.rotate(a + (s * Math.PI) / 2 + (k % 2 ? 0.5 : -0.5) * s); g.beginPath(); g.ellipse(0, 0, 15, 6, 0, 0, TAU); g.fill(); g.restore() } star(g, x, y, 32, 13) },
  (g, x, y) => { g.beginPath(); g.moveTo(x - 90, y - 38); g.lineTo(x, y - 92); g.lineTo(x + 90, y - 38); g.closePath(); g.stroke(); g.strokeRect(x - 84, y - 30, 168, 8); for (let k = 0; k < 5; k++) g.fillRect(x - 76 + k * 38, y - 18, 16, 74); g.strokeRect(x - 94, y + 56, 188, 10); g.strokeRect(x - 104, y + 66, 208, 10); circ(g, x, y - 52, 9) },
  (g, x, y) => { g.beginPath(); for (let k = 0; k < 120; k++) { const a = (k / 120) * TAU, r = 78 + 9 * Math.cos(a * 16); g.lineTo(x + r * Math.cos(a), y - 14 + r * Math.sin(a)) } g.closePath(); g.stroke(); circ(g, x, y - 14, 62); circ(g, x, y - 14, 54); star(g, x, y - 14, 36, 15); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * 40, y + 56); g.lineTo(x + s * 58, y + 120); g.lineTo(x + s * 36, y + 106); g.lineTo(x + s * 22, y + 124); g.lineTo(x + s * 14, y + 66); g.stroke() } },
  (g, x, y) => { g.strokeRect(x - 88, y - 56, 176, 112); g.beginPath(); g.moveTo(x - 88, y - 56); g.lineTo(x, y + 14); g.lineTo(x + 88, y - 56); g.moveTo(x - 88, y + 56); g.lineTo(x - 30, y - 4); g.moveTo(x + 88, y + 56); g.lineTo(x + 30, y - 4); g.stroke(); g.beginPath(); g.arc(x, y + 14, 15, 0, TAU); g.fill() },
]
const cloth = (g, w, h, col) => {
  g.fillStyle = col; g.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y += 2) { g.fillStyle = y % 4 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.04)'; g.fillRect(0, y, w, 1) }
  for (let x = 0; x < w; x += 2) { g.fillStyle = x % 4 ? 'rgba(0,0,0,.04)' : 'rgba(255,255,255,.035)'; g.fillRect(x, 0, 1, h) }
  for (let k = 0; k < (w * h) / 40; k++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)'; g.fillRect(Math.random() * w, Math.random() * h, 1, 1) }
  const v = g.createRadialGradient(w * 0.4, h * 0.35, h * 0.1, w / 2, h / 2, h * 0.8)
  v.addColorStop(0, 'rgba(255,255,255,.08)'); v.addColorStop(1, 'rgba(0,0,0,.28)')
  g.fillStyle = v; g.fillRect(0, 0, w, h)
}
const foilStyle = (g, f, m, w, h) => {
  if (m) return '#ff46ff'
  const gr = g.createLinearGradient(0, 0, w, h); FOILS[f].forEach((c, i) => gr.addColorStop(i / 2, c)); return gr
}
const dual = (w, h, design, q, qm) => {
  const col = tex(w, h, (g, w2, h2) => design(g, w2, h2, false), q)
  const msk = tex(w, h, (g, w2, h2) => { g.fillStyle = '#ffdc00'; g.fillRect(0, 0, w2, h2); design(g, w2, h2, true) }, qm)
  msk.colorSpace = THREE.NoColorSpace
  return [col, msk]
}
const cover = (L, b, i) => dual(512, 768, (g, w, h, m) => {
  if (!m) cloth(g, w, h, L.c)
  const F = foilStyle(g, L.f, m, w, h)
  g.strokeStyle = g.fillStyle = F; g.lineJoin = g.lineCap = 'round'
  g.lineWidth = 2.5; g.strokeRect(26, 26, w - 52, h - 52); g.lineWidth = 1; g.strokeRect(36, 36, w - 72, h - 72)
  g.save(); g.translate(w / 2, h * 0.36); g.scale(1.2, 1.2); g.lineWidth = 2.2; EMB[i](g, 0, 0); g.restore()
  g.textAlign = 'center'
  const txt = (t, y) => { if (!m) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillText(t, w / 2, y - 1.5); g.fillStyle = F } g.fillText(t, w / 2, y) }
  g.font = `500 54px ${SERIF}`; txt(b.title, h * 0.7)
  g.font = `italic 24px ${SERIF}`; txt(b.sub, h * 0.76)
  g.fillRect(w / 2 - 30, h * 0.795, 60, 2)
  g.font = `600 15px ${MONO}`; txt('SAKTHIVEL V', h - 62)
}, 1.75, 0.75)
const spine = (L, b, i, w, h) => dual(w, h, (g, w, h, m) => {
  if (!m) {
    cloth(g, w, h, L.c)
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(w * 0.06, 0, 2, h); g.fillRect(w * 0.94 - 2, 0, 2, h)
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(w * 0.06 + 2, 0, 1.5, h); g.fillRect(w * 0.94, 0, 1.5, h)
  }
  const F = foilStyle(g, L.f, m, w, h)
  g.fillStyle = g.strokeStyle = F
  for (const y of [h * 0.04, h * 0.055, h * 0.945, h * 0.96]) g.fillRect(w * 0.14, y, w * 0.72, 2)
  g.font = `500 ${Math.min(w * 0.5, 40)}px ${SERIF}`; g.textBaseline = 'middle'; g.textAlign = 'left'
  g.save(); g.translate(w / 2, h * 0.11); g.rotate(Math.PI / 2)
  if (!m) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillText(b.title, -1.2, 0); g.fillStyle = F }
  g.fillText(b.title, 0, 0); g.restore()
  g.lineWidth = 1.5; circ(g, w / 2, h * 0.885, w * 0.27)
  g.font = `600 ${w * 0.2}px ${MONO}`; g.textAlign = 'center'; g.fillText('SV', w / 2, h * 0.885)
}, 2, 1)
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
    g.fillStyle = '#d6d2c4'; g.fillRect(0, 0, w, h); g.fillStyle = b.c; g.globalAlpha = 0.55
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
const clothBump = tex(128, 128, (g, w, h) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y += 2) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y, w, 1) }
  for (let x = 0; x < w; x += 2) { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x, 0, 1, h) }
}, 1)
clothBump.wrapS = clothBump.wrapT = THREE.RepeatWrapping; clothBump.repeat.set(12, 18); clothBump.colorSpace = THREE.NoColorSpace
const edge = tex(128, 128, (g, w, h) => {
  g.fillStyle = '#efe8d6'; g.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(80,60,30,${0.05 + Math.random() * 0.1})`; g.fillRect(0, y, w, 1) }
}, 1)
const edgeMat = () => mat(edge)
const cmat = (map, orm, bump = true) => new THREE.MeshPhysicalMaterial({ map, roughnessMap: orm || null, metalnessMap: orm || null, roughness: orm ? 1 : 0.85, metalness: orm ? 1 : 0, bumpMap: bump ? clothBump : null, bumpScale: 1.5, sheen: 0.6, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xffffff), transparent: true })
const books = BOOKS.map((b, i) => {
  const L = LOOK[i], t = TH[i], h = HS[i], N = PAGES[b.id] || 0, g = new THREE.Group(), c = new THREE.Color(L.c)
  const [sp, spM] = spine(L, b, i, Math.round(t * 250), 750), [cv, cvM] = cover(L, b, i)
  const back = tex(256, 384, (g2, w, h2) => cloth(g2, w, h2, L.c), 1)
  const body = new THREE.Mesh(new THREE.BoxGeometry(t, h, D), [mat(N ? pageTex(2 * N + 1, b.title) : titlePage(b, i)), cmat(back), edgeMat(), edgeMat(), cmat(sp, spM, false), edgeMat()])
  const pivot = new THREE.Group(); pivot.position.set(t / 2 + N * 0.014 + CT / 2, 0, D / 2)
  const plate = new THREE.Mesh(new THREE.BoxGeometry(CT, h, D), [cmat(cv, cvM), mat(endpaper(L)), mat(null, c), mat(null, c), mat(null, c), mat(null, c)])
  plate.position.z = -D / 2
  pivot.add(plate); g.add(body, pivot)
  const sheets = []
  for (let k = 0; k < N; k++) {
    const sq = new THREE.Group(); sq.position.set(0, 0, D / 2)
    const sm = new THREE.Mesh(new THREE.BoxGeometry(0.01, h - 0.08, D - 0.06), [mat(k ? pageTex(2 * k + 1, b.title) : titlePage(b, i)), mat(pageTex(2 * k + 2, b.title)), mat(null, PAGE), mat(null, PAGE), mat(null, c), mat(null, PAGE)])
    sm.position.z = -(D - 0.06) / 2; sq.add(sm); g.add(sq); sheets.push({ sp: sq, a: 0 })
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true })
  const mats = []; g.traverse((o) => o.isMesh && mats.push(...o.material))
  scene.add(g)
  return { g, pivot, mats, t, h, N, sheets, w: t + GAP, x: 0, ry: 0, z: -D / 2 }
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

let last = performance.now()
function frame(now) {
  const k = reduce ? 1 : 1 - Math.exp(-Math.min((now - last) / 1000, 0.05) * 6.5)
  last = now
  openT += ((open ? 1 : 0) - openT) * k
  let x = 0
  books.forEach((o, i) => { const tw = i === focus ? D + 0.4 : o.t + GAP; o.w += (tw - o.w) * k; o.x = x + o.w / 2; x += o.w })
  books.forEach((o, i) => {
    const f = i === focus
    o.ry += ((f ? -Math.PI / 2 : 0) - o.ry) * k
    const tz = f ? 0.5 + openT * 0.5 - (o.t + CT) / 2 : -D / 2 + (hover === i && !open ? 0.18 : 0)
    o.z += (tz - o.z) * k
    const fl = f ? openT : 0
    o.g.position.set(o.x, o.h / 2 - 1.5 + Math.sin(now / 900) * 0.07 * fl + fl * 0.15, o.z)
    o.g.rotation.set(-0.24 * fl, o.ry + 0.34 * fl + (f ? S(now / 2400) * 0.05 * (1 - openT) : 0), Math.sin(now / 1300) * 0.025 * fl)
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
  sun.position.set(cx - 3, 7, 9); sun.target.position.set(cx, 0, -1)
  glint.position.set(cx + S(now / 1700) * 3.2, 1.4 + S(now / 2300) * 1.2, 6)
  wall.position.x = cx; wall.material.opacity = 0.16 * (1 - openT * 0.45)
  renderer.render(scene, cam)
  requestAnimationFrame(frame)
}
const go = () => { size(); requestAnimationFrame(frame) }
Promise.all([document.fonts.load(`500 40px ${SERIF}`), document.fonts.load(`italic 40px ${SERIF}`), document.fonts.load(`20px ${MONO}`)]).then(go, go)