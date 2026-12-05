import * as THREE from 'three'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/fraunces/wght-italic.css'
import '@fontsource-variable/jetbrains-mono'
import './style.css'
import { BOOKS, html } from './data.js'

const $ = (s) => document.querySelector(s)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const SERIF = '"Fraunces Variable", Georgia, serif', MONO = '"JetBrains Mono Variable", monospace'
const H = 3, D = 2, GAP = 0.14, CT = 0.05, TH = [0.55, 0.7, 0.85, 0.6, 0.7, 0.55, 0.75, 0.5]
let focus = 0, open = false, quick = false, openT = 0, hover = -1, dist = 10, aspect = 1

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
$('#app').appendChild(renderer.domElement)
const scene = new THREE.Scene()
const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 100)
scene.add(new THREE.AmbientLight(0xffffff, 0.95))
const sun = new THREE.DirectionalLight(0xffffff, 1.7)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 7, bottom: -7, near: 1, far: 30 })
sun.shadow.radius = 7
sun.shadow.bias = -0.0005
scene.add(sun, sun.target)
const wall = new THREE.Mesh(new THREE.PlaneGeometry(160, 40), new THREE.ShadowMaterial({ opacity: 0.2, transparent: true }))
wall.position.z = -D - 0.25
wall.receiveShadow = true
scene.add(wall)

const tex = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return t
}
const spine = (b, i, w, h) => tex(w, h, (g) => {
  g.fillStyle = b.color; g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h)
  g.fillStyle = '#f3efe4'; g.textBaseline = 'middle'; g.font = `500 ${w * 0.44}px ${SERIF}`
  g.save(); g.translate(w / 2, h * 0.06); g.rotate(Math.PI / 2); g.fillText(b.title, 0, 0); g.restore()
  g.font = `${w * 0.2}px ${MONO}`; g.textAlign = 'center'; g.fillText(String(i + 1), w / 2, h * 0.95)
})
const cover = (b, i) => tex(512, 768, (g, w, h) => {
  g.fillStyle = b.color; g.fillRect(0, 0, w, h)
  g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = 2
  for (let k = 0; k < 22; k++) { g.beginPath(); g.arc(w / 2 + Math.sin(k * 0.5 + i) * 40, h * 0.36, 16 + k * 11, 0, 7); g.stroke() }
  g.fillStyle = '#f3efe4'; g.font = `500 56px ${SERIF}`; g.fillText(b.title, 44, h - 150)
  g.font = `26px ${SERIF}`; g.globalAlpha = 0.75; g.fillText(b.sub, 44, h - 104); g.globalAlpha = 1
  g.font = `20px ${MONO}`; g.fillText(`[ ${String(i + 1).padStart(2, '0')} ]`, 44, 60); g.fillText('SAKTHIVEL V', 44, h - 48)
})

const mat = (map, color) => new THREE.MeshStandardMaterial({ map, color: map ? 0xffffff : color, roughness: 0.78, transparent: true })
const PAGE = 0xf1ede2
const books = BOOKS.map((b, i) => {
  const t = TH[i], g = new THREE.Group(), c = new THREE.Color(b.color)
  const body = new THREE.Mesh(new THREE.BoxGeometry(t, H, D), [mat(null, PAGE), mat(null, c), mat(null, PAGE), mat(null, PAGE), mat(spine(b, i, Math.round(t * 250), 750)), mat(null, PAGE)])
  const pivot = new THREE.Group(); pivot.position.set(t / 2 + CT / 2, 0, D / 2)
  const plate = new THREE.Mesh(new THREE.BoxGeometry(CT, H, D), [mat(cover(b, i)), mat(null, 0x9a9c95), mat(null, c), mat(null, c), mat(null, c), mat(null, c)])
  plate.position.z = -D / 2
  pivot.add(plate); g.add(body, pivot)
  g.traverse((o) => { if (o.isMesh) o.castShadow = true })
  const mats = []; g.traverse((o) => o.isMesh && mats.push(...o.material))
  scene.add(g)
  return { g, pivot, mats, t, w: t + GAP, x: 0, ry: 0, z: -D / 2 }
})

const MQ = $('#mq')
MQ.innerHTML = BOOKS.map((b) => `<span>${b.title}</span>`).join('')
function fit() {
  const s = MQ.children[focus]
  MQ.style.transform = `translateX(${innerWidth / 2 - (s.offsetLeft + s.offsetWidth / 2)}px)`
  ;[...MQ.children].forEach((e, i) => e.classList.toggle('on', i === focus))
  $('#cur').textContent = `[+] ${BOOKS[focus].title.toUpperCase()}`
}
const setFocus = (i) => { focus = Math.max(0, Math.min(BOOKS.length - 1, i)); fit() }
const step = (d) => setFocus(focus + d)

function openBook() {
  if (open) return
  const b = BOOKS[focus]
  $('#panel').innerHTML = `<p class="lbl">[ ${b.title.toUpperCase()} ]</p><h2>${b.title}</h2>${html[b.id]()}`
  $('#panel').scrollTop = 0
  open = true; document.body.classList.add('dark'); $('#back').hidden = false
  setTimeout(() => open && $('#panel').classList.add('show'), reduce ? 0 : 650)
}
function closeBook() {
  open = false; document.body.classList.remove('dark'); $('#back').hidden = true; $('#panel').classList.remove('show')
}
function toggleQuick() {
  quick = !quick
  if (quick) { closeBook(); $('#quick').innerHTML = BOOKS.map((b) => `<section><h2>${b.title}</h2>${html[b.id]()}</section>`).join('') }
  $('#quick').hidden = !quick
  document.body.classList.toggle('qv', quick)
  $('#qv').textContent = quick ? '[ Q ] BACK TO SHELF' : '[ Q ] QUICK VIEW'
}
$('#ob').onclick = $('#ob2').onclick = openBook
$('#back').onclick = closeBook
$('#qv').onclick = toggleQuick

const ray = new THREE.Raycaster(), v2 = new THREE.Vector2()
const pick = (e) => {
  v2.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1)
  ray.setFromCamera(v2, cam)
  const hit = ray.intersectObjects(books.map((b) => b.g), true)[0]
  return hit ? books.findIndex((b) => { let o = hit.object; while (o) { if (o === b.g) return true; o = o.parent } return false }) : -1
}
const cv = renderer.domElement
cv.style.touchAction = 'none'
let down = null, acc = 0, lastW = 0
cv.addEventListener('pointerdown', (e) => { down = { x: e.clientX, fx: e.clientX, moved: false } })
addEventListener('pointermove', (e) => {
  if (down) {
    if (Math.abs(e.clientX - down.x) > 6) down.moved = true
    if (!open && Math.abs(e.clientX - down.fx) > 70) { step(e.clientX < down.fx ? 1 : -1); down.fx = e.clientX }
  } else if (!open && e.target === cv) { hover = pick(e); cv.style.cursor = hover >= 0 ? 'pointer' : 'default' }
})
addEventListener('pointerup', (e) => {
  if (down && !down.moved && !open && !quick) { const i = pick(e); if (i === focus) openBook(); else if (i >= 0) setFocus(i) }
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
  if (open || quick) return
  if (k === 'ArrowRight') step(1)
  else if (k === 'ArrowLeft') step(-1)
  else if (k === 'Enter' && document.activeElement === document.body) openBook()
  else if (+k >= 1 && +k <= BOOKS.length) setFocus(+k - 1)
})

function size() {
  renderer.setSize(innerWidth, innerHeight)
  aspect = innerWidth / innerHeight
  cam.aspect = aspect; cam.updateProjectionMatrix()
  dist = Math.max(4.4, 5.6 / aspect) / (2 * Math.tan((cam.fov * Math.PI) / 360))
  fit()
}
addEventListener('resize', size)

const k = reduce ? 1 : 0.085
function frame() {
  openT += ((open ? 1 : 0) - openT) * k
  let x = 0
  books.forEach((o, i) => { const tw = i === focus ? D + 0.5 : o.t + GAP; o.w += (tw - o.w) * k; o.x = x + o.w / 2; x += o.w })
  books.forEach((o, i) => {
    const f = i === focus
    o.ry += ((f ? -Math.PI / 2 : 0) - o.ry) * k
    const tz = f ? 0.5 - (o.t + CT) / 2 : -D / 2 + (hover === i && !open ? 0.18 : 0)
    o.z += (tz - o.z) * k
    o.g.position.set(o.x, 0, o.z); o.g.rotation.y = o.ry
    o.pivot.rotation.y = f ? -openT * Math.PI * 0.93 : 0
    const op = f ? 1 : 1 - openT
    o.mats.forEach((m) => (m.opacity = op)); o.g.visible = op > 0.01
  })
  const fx = books[focus].x
  const wide = aspect > 0.9, visH = 2 * dist * Math.tan((cam.fov * Math.PI) / 360)
  const cx = fx - openT * D * 0.5 + (wide ? openT * visH * aspect * 0.2 : 0)
  const cy = wide ? 0 : -openT * visH * 0.22
  cam.position.set(cx, cy, dist * (1 - 0.22 * openT)); cam.lookAt(cx, cy, 0)
  sun.position.set(cx - 5, 7, 8); sun.target.position.set(cx, 0, -1)
  wall.position.x = cx; wall.material.opacity = 0.2 * (1 - openT)
  renderer.render(scene, cam)
  requestAnimationFrame(frame)
}
const go = () => { size(); frame() }
Promise.all([document.fonts.load(`500 40px ${SERIF}`), document.fonts.load(`italic 40px ${SERIF}`), document.fonts.load(`20px ${MONO}`)]).then(go, go)
