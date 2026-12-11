import * as THREE from 'three'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/fraunces/wght-italic.css'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource/instrument-serif'
import '@fontsource/instrument-serif/400-italic.css'
import './style.css'
import { BOOKS, html } from './data.js'

if (window.__nogl) { document.body.innerHTML = '<main style="max-width:560px;margin:12vh auto;padding:0 20px;font:16px/1.6 Georgia,serif"><h1>Sakthivel V</h1><p>Full-stack developer. Your browser cannot show the 3D portfolio, so here are the essentials.</p><p><a href="/Sakthivel_Resume.pdf">Resume</a> · <a href="mailto:sakthivelvelmurugan2328@gmail.com">Email</a> · <a href="https://github.com/sakthivelvelmurugan">GitHub</a> · <a href="https://www.linkedin.com/in/sakthivelvelmurugan/">LinkedIn</a></p></main>'; throw new Error('WebGL unavailable') }
const $ = (s) => document.querySelector(s)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const SERIF = '"Fraunces Variable", Georgia, serif', MONO = '"JetBrains Mono Variable", monospace'
const PAGES = { projects: 4, certs: 3 }
const D = 2, GAP = 0.04, CT = 0.05, TH = [0.34, 0.5, 0.44, 0.38, 0.52, 0.36, 0.46, 0.3], HS = [3, 3, 3, 3, 3, 3, 3, 3]
let focus = 0, open = false, quick = false, openT = 0, hover = -1, dist = 10, aspect = 1, pj = 0, vh = 5, pg = 0, mqC = []

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.VSMShadowMap
$('#app').appendChild(renderer.domElement)
const scene = new THREE.Scene()
const cam = new THREE.PerspectiveCamera(26, 1, 6, 120)
const amb = new THREE.AmbientLight(0xffffff, 0.95); scene.add(amb)
const sun = new THREE.DirectionalLight(0xffffff, 1.7)
sun.castShadow = true
sun.shadow.mapSize.set(1024, 1024)
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 7, bottom: -7, near: 1, far: 30 })
sun.shadow.radius = 8; sun.shadow.blurSamples = 16
sun.shadow.bias = -0.0005
scene.add(sun, sun.target)
const wall = new THREE.Mesh(new THREE.PlaneGeometry(160, 40), new THREE.ShadowMaterial({ opacity: 0.16, transparent: true }))
wall.position.z = -D - 0.25
wall.position.y = 18.5
wall.receiveShadow = true
scene.add(wall)
const ledge = new THREE.Mesh(new THREE.BoxGeometry(160, 0.14, 2.6), new THREE.MeshStandardMaterial({ color: 0xe0e0d6, roughness: 0.9 }))
ledge.position.set(0, -1.57, -1.1); ledge.receiveShadow = true; scene.add(ledge)

const tex = (w, h, draw, q = 2) => {
  const c = document.createElement('canvas'); c.width = Math.round(w * q); c.height = Math.round(h * q)
  const g = c.getContext('2d'); g.scale(q, q); draw(g, w, h)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.userData = { g, w, h, draw }
  return t
}
const S = Math.sin, C = Math.cos, TAU = Math.PI * 2
let TM = 0
const r = (k) => { const v = S(k * 91.7) * 43758.5; return v - Math.floor(v) }
const FOILS = { gold: ['#a98235', '#f6e4a6', '#c9a04a'], copper: ['#a85a2c', '#f6bd92', '#c47a42'] }
const LOOK = [
  { c: '#2f5f4a', ink: '#f3ead2' }, { c: '#7a1f27', ink: '#fbe6c8' }, { c: '#18284a', ink: '#eef3ff' }, { c: '#c28a22', ink: '#fff4d6' },
  { c: '#4a1f45', f: 'gold' }, { c: '#1b5260', ink: '#f3ead2' }, { c: '#7d4521', f: 'gold' }, { c: '#26262b', f: 'copper' },
]
const foil = (g, key, w, h, m) => { const sx = ((m * 140) % (w * 2.4)) - w * 0.7, gr = g.createLinearGradient(sx - 160, 0, sx + 160, h * 0.5), f = FOILS[key]; gr.addColorStop(0, f[0]); gr.addColorStop(0.5, f[1]); gr.addColorStop(1, f[0]); return gr }
const circ = (g, x, y, q) => { g.beginPath(); g.arc(x, y, q, 0, TAU); g.stroke() }
const star = (g, x, y, R, q, n = 5) => { g.beginPath(); for (let k = 0; k < n * 2; k++) { const a = -Math.PI / 2 + (k * Math.PI) / n, d = k % 2 ? q : R; g.lineTo(x + d * C(a), y + d * S(a)) } g.closePath(); g.fill() }
const LAUREL = (g, x, y) => { for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const a = Math.PI / 2 + s * (0.35 + k * 0.26), d = 80 + (k % 2 ? 9 : -9); g.save(); g.translate(x + d * C(a), y + d * S(a)); g.rotate(a + (s * Math.PI) / 2 + (k % 2 ? 0.5 : -0.5) * s); g.beginPath(); g.ellipse(0, 0, 15, 6, 0, 0, TAU); g.fill(); g.restore() } star(g, x, y, 32, 13) }
const MARBLE = (g, w, h, m) => {
  const P = ['#c28a22', '#e9c46a', '#1b5260', '#7a1f27', '#f4e9d2']; g.fillStyle = '#c28a22'; g.fillRect(0, 0, w, h); g.lineCap = 'round'; g.lineWidth = w / 36
  for (let k = 0; k < 48; k++) { g.strokeStyle = P[k % 5]; g.beginPath(); for (let y = -10; y <= h + 10; y += 12) g.lineTo(w / 2 + (k - 24) * (w / 38) + w * 0.07 * S(y * 0.018 + k * 0.2 + m * 0.5) + w * 0.04 * S(y * 0.041 - m * 0.35 + k * 0.5), y); g.stroke() }
}
const lin = (g, y0, y1, a, b) => { const k = g.createLinearGradient(0, y0, 0, y1); k.addColorStop(0, a); k.addColorStop(1, b); return k }
const SCENES = [
  (g, w, h, m) => {
    g.fillStyle = lin(g, 0, h * 0.62, '#262b5a', '#f6d49a'); g.fillRect(0, 0, w, h)
    const dg = g.createLinearGradient(0, 0, 0, h * 0.62); dg.addColorStop(0, '#2b2f66'); dg.addColorStop(0.45, '#c9708a'); dg.addColorStop(0.8, '#f4a574'); dg.addColorStop(1, '#fbe0a6'); g.fillStyle = dg; g.fillRect(0, 0, w, h * 0.7)
    for (let j = 0; j < 46; j++) { g.fillStyle = `rgba(255,255,255,${(0.25 + 0.6 * Math.abs(S(m * 0.9 + j * 1.7))) * (1 - (r(j + 40) * h * 0.3) / (h * 0.3))})`; g.fillRect(r(j) * w, r(j + 40) * h * 0.3, 2, 2) }
    const sx = w * 0.66, sy = h * 0.37 + 5 * S(m * 0.4)
    const gl = g.createRadialGradient(sx, sy, 10, sx, sy, 190); gl.addColorStop(0, 'rgba(255,236,170,.75)'); gl.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = gl; g.fillRect(0, 0, w, h)
    g.fillStyle = 'rgba(255,240,190,.13)'; for (let j = 0; j < 14; j++) { const a = (j / 14) * TAU + m * 0.05; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 460 * C(a - 0.06), sy + 460 * S(a - 0.06)); g.lineTo(sx + 460 * C(a + 0.06), sy + 460 * S(a + 0.06)); g.fill() }
    g.fillStyle = '#fff4cf'; g.beginPath(); g.arc(sx, sy, 50, 0, TAU); g.fill()
    g.fillStyle = 'rgba(255,255,255,.7)'; for (let j = 0; j < 5; j++) { const bx = ((m * 20 + j * 130) % (w + 160)) - 80, by = 120 + j * 22 + 8 * S(m + j), f = S(m * 6 + j * 2) * 5; g.beginPath(); g.moveTo(bx - 9, by - f); g.quadraticCurveTo(bx - 4, by - 6, bx, by); g.quadraticCurveTo(bx + 4, by - 6, bx + 9, by - f); g.lineTo(bx + 4, by - 2); g.lineTo(bx, by + 1); g.lineTo(bx - 4, by - 2); g.fill() }
    const sp = [0.1, 0.07, 0.05, 0, 0], col = ['#8c7fb0', '#5f6f9a', '#3b5a6e', '#24493d', '#12291f'], ry = (x, j) => h * (0.47 + 0.075 * j) + (j > 2 ? 16 : 26) * S(x * 0.011 + j * 1.9 + m * sp[j])
    col.forEach((c, j) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, ry(x, j)); g.lineTo(w, h); g.fill(); if (j < 3) { g.fillStyle = `rgba(255,235,220,${0.16 - j * 0.03})`; g.fillRect(0, h * (0.5 + 0.075 * j) + 10 * S(m * 0.3 + j), w, 16) } })
    for (let k = 0; k < 16; k++) { const x = r(k + 5) * w, y = ry(x, 4), q = 34 + 34 * r(k + 9), sw = 2 * S(m * 0.8 + k); g.fillStyle = '#0a1c14'; for (let t = 0; t < 3; t++) { g.beginPath(); g.moveTo(x + sw * (t + 1) * 0.3, y - q * (0.45 + 0.28 * t)); g.lineTo(x - q * (0.3 - 0.07 * t), y - q * 0.2 * t); g.lineTo(x + q * (0.3 - 0.07 * t), y - q * 0.2 * t); g.fill() } }
    const hx = w * 0.3, hy = ry(hx, 3)
    g.save(); g.translate(hx, hy); g.scale(1.7, 1.7); g.fillStyle = '#0c1a14'
    g.beginPath(); g.moveTo(-6, 0); g.lineTo(-4, -26); g.lineTo(4, -26); g.lineTo(6, 0); g.fill(); g.beginPath(); g.arc(0, -32, 5.5, 0, TAU); g.fill(); g.fillRect(-9, -25, 5, 14)
    g.strokeStyle = '#0c1a14'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(9, -24); g.lineTo(13, 0); g.stroke()
    const lg = g.createRadialGradient(10, -14, 1, 10, -14, 22 + 4 * S(m * 3)); lg.addColorStop(0, 'rgba(255,190,90,.95)'); lg.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = lg; g.fillRect(-14, -40, 50, 50); g.restore()
  },
  (g, w, h, m) => {
    g.fillStyle = lin(g, 0, h * 0.5, '#f6cd92', '#cf6a43'); g.fillRect(0, 0, w, h)
    g.fillStyle = '#ffe7ae'; g.beginPath(); g.arc(w / 2, h * 0.36 + 10 * S(m * 0.3), 74, 0, TAU); g.fill()
    for (let j = 0; j < 16; j++) { g.fillStyle = `hsl(${10 - j * 0.6}, ${62 - j}%, ${52 - j * 2.2}%)`; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * 0.42 + j * 17 + (3 + j * 0.5) * S(x * 0.03 + j * 0.9 + m * (0.9 + j * 0.05))); g.lineTo(w, h); g.fill() }
  },
  (g, w, h, m) => {
    g.fillStyle = '#18284a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 3
    for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke() } for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke() }
    const R = 104, cx = w / 2, cy = h * 0.37, P = [[0, -R], [R * 0.866, -R / 2], [R * 0.866, R / 2], [0, R], [-R * 0.866, R / 2], [-R * 0.866, -R / 2], [0, 0]]
    const E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [6, 5], [6, 1], [6, 3]], u = (m * 1.1) % 13
    g.strokeStyle = '#eef3ff'; g.lineWidth = 4; g.lineCap = 'round'
    E.forEach(([a, b], k) => { const f = Math.max(0, Math.min(1, u - k)); if (f > 0) { g.beginPath(); g.moveTo(cx + P[a][0], cy + P[a][1]); g.lineTo(cx + P[a][0] + (P[b][0] - P[a][0]) * f, cy + P[a][1] + (P[b][1] - P[a][1]) * f); g.stroke() } })
    g.fillStyle = `rgba(255,255,255,${0.16 * Math.max(0, Math.min(1, u - 9))})`; g.beginPath(); [5, 0, 1, 6].forEach((p) => g.lineTo(cx + P[p][0], cy + P[p][1])); g.fill()
    g.fillStyle = '#ffd36b'; P.forEach((p, k) => { if (u > k) { g.beginPath(); g.arc(cx + p[0], cy + p[1], 5, 0, TAU); g.fill() } })
  },
  (g, w, h, m) => MARBLE(g, w, h, m),
  (g, w, h, m) => {
    const k = g.createRadialGradient(w / 2, h * 0.36, 20, w / 2, h * 0.36, h * 0.7); k.addColorStop(0, '#7a3470'); k.addColorStop(1, '#2d1029'); g.fillStyle = k; g.fillRect(0, 0, w, h)
    const F = foil(g, 'gold', w, h, m); g.fillStyle = F; g.globalAlpha = 0.2
    for (let j = 0; j < 24; j++) { const a = (j / 24) * TAU + m * 0.07; g.beginPath(); g.moveTo(w / 2, h * 0.36); g.lineTo(w / 2 + 520 * C(a - 0.05), h * 0.36 + 520 * S(a - 0.05)); g.lineTo(w / 2 + 520 * C(a + 0.05), h * 0.36 + 520 * S(a + 0.05)); g.fill() }
    g.globalAlpha = 1; g.strokeStyle = F; g.save(); g.translate(w / 2, h * 0.36); g.scale(1.55, 1.55); g.lineWidth = 2; LAUREL(g, 0, 0); g.restore()
  },
  (g, w, h, m) => {
    g.fillStyle = lin(g, 0, h, '#2b7585', '#0f343c'); g.fillRect(0, 0, w, h)
    ;[0.2, 0.5, 0.8].forEach((f, j) => {
      const x = w * f; g.fillStyle = `rgba(255,236,180,${0.1 + 0.05 * S(m * 0.8 + j)})`; g.beginPath(); g.moveTo(x - 46, h * 0.6); g.lineTo(x + 46, h * 0.6); g.lineTo(x + 150 + 20 * S(m * 0.3 + j), h * 0.8); g.lineTo(x + 40, h * 0.8); g.fill()
      g.fillStyle = `rgba(247,230,186,${0.8 + 0.15 * S(m * 0.8 + j)})`; g.beginPath(); g.moveTo(x - 46, h * 0.6); g.lineTo(x - 46, h * 0.3); g.arc(x, h * 0.3, 46, Math.PI, 0); g.lineTo(x + 46, h * 0.6); g.fill()
    })
    g.fillStyle = 'rgba(255,240,200,.7)'; for (let j = 0; j < 36; j++) { const y = h * 0.74 - ((m * 7 * (0.5 + r(j + 9)) + r(j + 3) * h * 0.5) % (h * 0.5)); g.beginPath(); g.arc(r(j) * w, y, 1 + 1.8 * r(j + 5), 0, TAU); g.fill() }
  },
  (g, w, h, m) => {
    const k = g.createRadialGradient(w / 2, h * 0.36, 10, w / 2, h * 0.36, h * 0.7); k.addColorStop(0, '#a0612f'); k.addColorStop(1, '#43240f'); g.fillStyle = k; g.fillRect(0, 0, w, h)
    const F = foil(g, 'gold', w, h, m); g.strokeStyle = F; g.lineWidth = 1.2
    g.save(); g.translate(w / 2, h * 0.36); g.rotate(m * 0.1); g.beginPath(); for (let i = 0; i <= 1800; i++) { const t = (i / 1800) * TAU * 47; g.lineTo(128 * C(t) + 106 * C((103 / 47) * t), 128 * S(t) - 106 * S((103 / 47) * t)) } g.stroke(); g.restore()
    g.lineWidth = 3; circ(g, w / 2, h * 0.36, 244); g.lineWidth = 1.5; circ(g, w / 2, h * 0.36, 252)
  },
  (g, w, h, m) => {
    g.fillStyle = lin(g, 0, h, '#34343a', '#101013'); g.fillRect(0, 0, w, h)
    for (let j = 0; j < 50; j++) { g.fillStyle = `rgba(255,255,255,${0.2 + 0.5 * Math.abs(S(m * 1.2 + j))})`; g.fillRect(r(j) * w, r(j + 70) * h * 0.6, 2, 2) }
    const Y = (x) => h * 0.38 + 70 * S(x * 0.011 + 0.6), t = (m * 0.1) % 1, px = -50 + t * (w + 100), py = Y(px), a = Math.atan2(Y(px + 4) - py, 4)
    for (let j = 1; j < 40; j++) { const x = px - j * 9; g.fillStyle = `rgba(255,190,140,${0.6 - j * 0.015})`; g.fillRect(x, Y(x), 3, 3) }
    g.save(); g.translate(px, py); g.rotate(a); g.fillStyle = '#f4efe2'; g.beginPath(); g.moveTo(36, 0); g.lineTo(-26, -20); g.lineTo(-10, 0); g.closePath(); g.fill(); g.fillStyle = '#bdb6a4'; g.beginPath(); g.moveTo(36, 0); g.lineTo(-26, 20); g.lineTo(-10, 0); g.closePath(); g.fill(); g.restore()
  },
]
const grain = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 768; const g = c.getContext('2d'); for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; g.fillRect(Math.random() * 512, Math.random() * 768, 1.4, 1.4) } return c })()
const IT = '"Instrument Serif", Georgia, serif'
const cover = (L, b, i) => tex(512, 768, (g, w, h) => {
  SCENES[i](g, w, h, TM)
  g.fillStyle = lin(g, h * 0.58, h, 'rgba(0,0,0,0)', 'rgba(0,0,0,.55)'); g.fillRect(0, 0, w, h)
  g.globalAlpha = 0.7; g.drawImage(grain, 0, 0, w, h); g.globalAlpha = 1
  const ink = L.f ? foil(g, L.f, w, h, TM) : L.ink
  g.textAlign = 'left'; g.fillStyle = ink; g.font = `400 70px ${IT}`; g.fillText(b.title, 40, h - 112)
  g.fillStyle = L.f ? '#efe2c6' : L.ink; g.font = `italic 28px ${IT}`; g.fillText(b.sub, 40, h - 72)
  g.font = `15px ${MONO}`; g.fillText(`No. ${String(i + 1).padStart(2, '0')}`, 40, 56); g.fillText('SAKTHIVEL V', 40, h - 34)
}, 1.5)
const vt = (g, t, x, y, font, fill) => { g.save(); g.translate(x, y); g.rotate(Math.PI / 2); g.font = font; g.fillStyle = fill; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(t, 0, 0); g.restore() }
const SPINE = [
  (g, w, h, L, b) => { ['#4f7a62', '#2f5f4a', '#183a2c'].forEach((c, j) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 4) g.lineTo(x, h * (0.8 + 0.05 * j) + 10 * S(x * 0.1 + j * 2)); g.lineTo(w, h); g.fill() }); g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(w / 2, h * 0.74, w * 0.16, 0, TAU); g.fill(); vt(g, b.title, w / 2, h * 0.06, `400 ${w * 0.72}px ${IT}`, L.ink) },
  (g, w, h, L, b) => { for (let j = 0; j < 9; j++) { g.strokeStyle = `rgba(255,220,170,${0.5 - j * 0.04})`; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= w; x += 3) g.lineTo(x, h * 0.82 + j * 12 + 4 * S(x * 0.18 + j)); g.stroke() } vt(g, b.title, w / 2, h * 0.06, `italic 400 ${w * 0.68}px ${IT}`, L.ink) },
  (g, w, h, L, b) => { g.strokeStyle = 'rgba(255,255,255,.1)'; for (let y = 0; y < h; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke() } g.strokeStyle = '#eef3ff'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(w / 2 + w * 0.3 * C(k * 1.0472 - 1.5708), h * 0.88 + w * 0.3 * S(k * 1.0472 - 1.5708)); g.closePath(); g.stroke(); vt(g, b.title.toUpperCase(), w / 2, h * 0.06, `600 ${w * 0.3}px ${MONO}`, L.ink) },
  (g, w, h, L, b) => { MARBLE(g, w, h, 3); g.fillStyle = 'rgba(247,238,214,.96)'; g.fillRect(w * 0.1, h * 0.03, w * 0.8, h * 0.34); g.strokeStyle = '#2a1a05'; g.lineWidth = 1.5; g.strokeRect(w * 0.14, h * 0.04, w * 0.72, h * 0.32); vt(g, b.title, w / 2, h * 0.055, `600 ${w * 0.52}px ${SERIF}`, '#2a1a05') },
  (g, w, h, L, b) => { const F = foil(g, 'gold', w, h, 0.9); g.fillStyle = F; g.globalAlpha = 0.5; for (let j = 0; j < 14; j++) { const a = Math.PI + (j / 13) * Math.PI; g.beginPath(); g.moveTo(w / 2, h * 0.92); g.lineTo(w / 2 + w * 1.2 * C(a - 0.08), h * 0.92 + w * 1.2 * S(a - 0.08)); g.lineTo(w / 2 + w * 1.2 * C(a + 0.08), h * 0.92 + w * 1.2 * S(a + 0.08)); g.fill() } g.globalAlpha = 1; vt(g, b.title, w / 2, h * 0.06, `400 ${w * 0.7}px ${IT}`, F) },
  (g, w, h, L, b) => { g.fillStyle = 'rgba(243,227,184,.8)'; for (let j = 0; j < 3; j++) { const y = h * 0.62 + j * w * 0.9; g.beginPath(); g.moveTo(w * 0.25, y + w * 0.7); g.lineTo(w * 0.25, y + w * 0.3); g.arc(w / 2, y + w * 0.3, w * 0.25, Math.PI, 0); g.lineTo(w * 0.75, y + w * 0.7); g.fill() } vt(g, b.title, w / 2, h * 0.06, `500 ${w * 0.5}px ${SERIF}`, L.ink) },
  (g, w, h, L, b) => { const F = foil(g, 'gold', w, h, 0.9); g.strokeStyle = g.fillStyle = F; g.lineWidth = 2; circ(g, w / 2, h * 0.88, w * 0.3); circ(g, w / 2, h * 0.88, w * 0.2); star(g, w / 2, h * 0.88, w * 0.14, w * 0.06); vt(g, b.title, w / 2, h * 0.06, `500 ${w * 0.46}px ${SERIF}`, F) },
  (g, w, h, L, b) => { const F = foil(g, 'copper', w, h, 0.9); g.fillStyle = F; g.beginPath(); g.moveTo(w * 0.15, h * 0.9); g.lineTo(w * 0.85, h * 0.86); g.lineTo(w * 0.35, h * 0.94); g.closePath(); g.fill(); vt(g, b.title.toUpperCase(), w / 2, h * 0.06, `600 ${w * 0.36}px ${MONO}`, F) },
]
const spine = (L, b, i, w, h) => tex(w, h, (g, w, h) => {
  g.fillStyle = L.c; g.fillRect(0, 0, w, h); g.drawImage(grain, 0, 0, w, h)
  SPINE[i](g, w, h, L, b)
  const v = g.createLinearGradient(0, 0, w, 0); v.addColorStop(0, 'rgba(0,0,0,.38)'); v.addColorStop(0.14, 'rgba(0,0,0,0)'); v.addColorStop(0.86, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.38)'); g.fillStyle = v; g.fillRect(0, 0, w, h)
}, 2)
const tex15 = (w, h, d) => tex(w, h, d, 1.25)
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
    g.fillStyle = '#d6d2c4'; g.fillRect(0, 0, w, h); g.fillStyle = b.c; g.globalAlpha = 0.07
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
const edge = tex(128, 128, (g, w, h) => {
  g.fillStyle = '#efe8d6'; g.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(80,60,30,${0.05 + Math.random() * 0.1})`; g.fillRect(0, y, w, 1) }
}, 1)
const edgeMat = () => mat(edge)
const books = BOOKS.map((b, i) => {
  const L = LOOK[i], t = TH[i], h = HS[i], N = PAGES[b.id] || 0, g = new THREE.Group(), c = new THREE.Color(L.c)
  const sp = spine(L, b, i, Math.round(t * 250), 750), cv = cover(L, b, i)
  cv.generateMipmaps = false; cv.minFilter = THREE.LinearFilter
  const body = new THREE.Mesh(new THREE.BoxGeometry(t, h, D), [mat(N ? pageTex(2 * N + 1, b.title) : titlePage(b, i)), mat(null, c), edgeMat(), edgeMat(), mat(sp), edgeMat()])
  const pivot = new THREE.Group(); pivot.position.set(t / 2 + N * 0.014 + CT / 2, 0, D / 2)
  const plate = new THREE.Mesh(new THREE.BoxGeometry(CT, h, D), [mat(cv), mat(endpaper(L)), mat(null, c), mat(null, c), mat(null, c), mat(null, c)])
  plate.position.z = -D / 2
  pivot.add(plate); g.add(body, pivot)
  const sheets = []
  for (let k = 0; k < N; k++) {
    const sq = new THREE.Group(); sq.position.set(0, 0, D / 2)
    const sg = new THREE.BoxGeometry(0.01, h - 0.08, D - 0.06, 1, 1, 16); sg.translate(0, 0, -(D - 0.06) / 2); sg.userData.base = sg.attributes.position.array.slice(); const sm = new THREE.Mesh(sg, [mat(k ? pageTex(2 * k + 1, b.title) : titlePage(b, i)), mat(pageTex(2 * k + 2, b.title)), mat(null, PAGE), mat(null, PAGE), mat(null, c), mat(null, PAGE)])
    sm.frustumCulled = false; sq.add(sm); g.add(sq); sheets.push({ sp: sq, a: 0, sm, ra: -9 })
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true })
  const mats = []; g.traverse((o) => o.isMesh && mats.push(...o.material))
  scene.add(g)
  return { g, pivot, mats, t, h, N, sheets, covT: cv, w: t + GAP, x: 0, ry: 0, z: -D / 2 }
})

let lampOn = false
const PR = []
const tip = document.createElement('div'); tip.id = 'tip'; document.body.append(tip)
const prop = (o, draw, w, h) => {
  const t = tex(256, Math.round((256 * h) / w), (g, a, b) => { g.clearRect(0, 0, a, b); draw(g, a, b) }, 2.5)
  t.generateMipmaps = false; t.minFilter = THREE.LinearFilter
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }))
  scene.add(m); PR.push(Object.assign(o, { m, t, last: 0 }))
}
const shade = (g, x, y, w) => { g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x, y, w, 6, 0, 0, TAU); g.fill() }
const lg = (g, x0, y0, x1, y1, ...c) => { const q = g.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q }
const WALLH = ['#cfe3d3', '#ecc9c2', '#c9d4ea', '#ecdcae', '#d9c4de', '#bddbe0', '#e0c7b0', '#cfcfd4']
const WALLC = WALLH.map((c) => new THREE.Color(c))
const wallTex = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h)
  for (let k = 0; k < 14; k++) { const x = r(k) * w, y = r(k + 30) * h, q = g.createRadialGradient(x, y, 10, x, y, 260); q.addColorStop(0, 'rgba(0,0,0,.05)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h) }
  for (let k = 0; k < 5000; k++) { g.fillStyle = `rgba(${k % 2 ? '0,0,0' : '255,255,255'},${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2) }
  for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(0,0,0,.035)'; g.fillRect(x, 0, 2, 698); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x + 2, 0, 1.5, 698) }
  g.fillStyle = lg(g, 0, 235, 0, 290, 'rgba(0,0,0,.14)', 'rgba(0,0,0,0)'); g.fillRect(0, 235, w, 55); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, 230, w, 5); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(0, 224, w, 4)
  g.fillStyle = lg(g, 0, 704, 0, 790, 'rgba(0,0,0,.3)', 'rgba(0,0,0,0)'); g.fillRect(0, 704, w, 86)
  g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(0, 770, w, 14); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(0, 766, w, 4)
  for (let k = 0; k < 4; k++) { const x = k * 256 + 28; g.fillStyle = 'rgba(0,0,0,.03)'; g.fillRect(x, 804, 200, 190); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 3; g.strokeRect(x, 804, 200, 190); g.strokeStyle = 'rgba(255,255,255,.8)'; g.strokeRect(x + 4, 808, 200, 190) }
}, 1)
wallTex.wrapS = THREE.RepeatWrapping; wallTex.repeat.set(12, 1)
const wallMat = new THREE.MeshBasicMaterial({ map: wallTex, color: WALLC[0].clone(), transparent: true })
const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(96, 8), wallMat); wallMesh.position.set(3, 0, -2.4); scene.add(wallMesh)
const BR = []
;[0.4, 2.6, 4.8].forEach((x) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 1.4), new THREE.MeshStandardMaterial({ color: 0x2b2b2f, roughness: 0.6 })); b.position.set(x, -1.89, -1.5); b.castShadow = true; scene.add(b); BR.push(b) })
const frameDraw = (t1, t2, t3) => (g, w, h) => {
  const cx = (w - 6) / 2; g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(7, 11, w - 6, h - 6)
  g.fillStyle = lg(g, 0, 0, w, h, '#e0bd66', '#8f6a2a', '#edd085'); g.fillRect(0, 0, w - 6, h - 8); g.fillStyle = '#6e4f1c'; g.fillRect(10, 10, w - 26, h - 28)
  g.fillStyle = '#f7f2e4'; g.fillRect(15, 15, w - 36, h - 38); g.strokeStyle = '#b08a3e'; g.lineWidth = 2; g.strokeRect(24, 24, w - 54, h - 56); g.lineWidth = 0.8; g.strokeRect(28, 28, w - 62, h - 64)
  g.fillStyle = '#17171a'; g.textAlign = 'center'; g.font = `${w * 0.034}px ${MONO}`; g.fillText('CERTIFICATE OF ACHIEVEMENT', cx, h * 0.24)
  g.font = `italic ${w * 0.1}px ${IT}`; g.fillText('Sakthivel V', cx, h * 0.4); g.font = `${w * 0.03}px ${MONO}`; g.fillText('has successfully completed', cx, h * 0.5)
  g.font = `600 ${w * 0.06}px ${SERIF}`; g.fillText(t1, cx, h * 0.6); g.font = `${w * 0.032}px ${MONO}`; g.fillText(t2 + ' · ' + t3, cx, h * 0.68)
  g.strokeStyle = '#17171a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(w * 0.2, h * 0.84); g.bezierCurveTo(w * 0.28, h * 0.74, w * 0.3, h * 0.9, w * 0.4, h * 0.8); g.stroke()
  g.fillStyle = '#a3282c'; g.beginPath(); g.moveTo(w * 0.64, h * 0.8); g.lineTo(w * 0.6, h * 0.93); g.lineTo(w * 0.65, h * 0.9); g.lineTo(w * 0.68, h * 0.93); g.lineTo(w * 0.7, h * 0.8); g.fill(); g.fillStyle = lg(g, w * 0.6, h * 0.7, w * 0.72, h * 0.85, '#f0d68c', '#a9822f'); g.beginPath(); g.arc(w * 0.67, h * 0.77, w * 0.055, 0, TAU); g.fill()
}
const B0 = -1.5
prop({ side: 0, ax: -1.2, y: B0 + 0.74, z: -0.5, anim: 1, go: () => setFocus(0), tip: 'About me' }, (g, w, h) => {
  shade(g, w / 2, h - 8, w * 0.34)
  for (let k = 0; k < 11; k++) {
    const L = h * (0.34 + 0.12 * r(k + 2)), wd = w * 0.09
    g.save(); g.translate(w / 2, h * 0.62); g.rotate((k - 5) * 0.27 + 0.05 * S(TM * 1.1 + k)); g.fillStyle = lg(g, 0, 0, 0, -L, '#1d5436', '#58a46a')
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-wd, -L * 0.4, -wd * 0.6, -L * 0.8, 0, -L); g.bezierCurveTo(wd * 0.6, -L * 0.8, wd, -L * 0.4, 0, 0); g.fill()
    g.fillStyle = 'rgba(255,255,255,.15)'; g.beginPath(); g.moveTo(0, -L); g.bezierCurveTo(wd * 0.6, -L * 0.8, wd, -L * 0.4, 0, 0); g.fill()
    g.strokeStyle = 'rgba(8,40,24,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L * 0.92); g.stroke(); g.restore()
  }
  g.fillStyle = lg(g, w * 0.3, 0, w * 0.7, 0, '#8a4627', '#dc8d60', '#8a4627'); g.beginPath(); g.moveTo(w * 0.3, h * 0.71); g.lineTo(w * 0.7, h * 0.71); g.lineTo(w * 0.63, h - 12); g.lineTo(w * 0.37, h - 12); g.fill()
  g.beginPath(); g.roundRect(w * 0.26, h * 0.62, w * 0.48, h * 0.09, 6); g.fill(); g.fillStyle = '#3b2a1f'; g.beginPath(); g.ellipse(w / 2, h * 0.625, w * 0.22, 4, 0, 0, TAU); g.fill()
  g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(w * 0.27, h * 0.7, w * 0.46, 3); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(w * 0.33, h * 0.73, 4, h * 0.2); g.fillStyle = 'rgba(255,235,210,.35)'; g.fillRect(w * 0.285, h * 0.655, w * 0.43, 3); g.fillStyle = 'rgba(0,0,0,.2)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(w * (0.34 + k * 0.065), h * 0.628, 2.2, 0, TAU); g.fill() }
}, 1, 1.45)
prop({ side: 0, ax: -1.25, y: B0 + 0.48, z: -0.5, anim: 1, go: () => { setFocus(4); openBook() }, tip: '1st place, RRR Contest: open Arena' }, (g, w, h) => {
  shade(g, w / 2, h - 7, w * 0.38); const F = foil(g, 'gold', w, h, TM * 0.5); g.fillStyle = g.strokeStyle = F; g.lineWidth = w * 0.05
  g.beginPath(); g.moveTo(w * 0.24, h * 0.1); g.lineTo(w * 0.76, h * 0.1); g.bezierCurveTo(w * 0.76, h * 0.42, w * 0.6, h * 0.5, w * 0.56, h * 0.52); g.lineTo(w * 0.44, h * 0.52); g.bezierCurveTo(w * 0.4, h * 0.5, w * 0.24, h * 0.42, w * 0.24, h * 0.1); g.fill()
  g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(w * 0.36, h * 0.25, w * 0.03, h * 0.11, 0.12, 0, TAU); g.fill()
  g.strokeStyle = F; g.beginPath(); g.arc(w * 0.2, h * 0.2, w * 0.1, Math.PI * 0.5, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(w * 0.8, h * 0.2, w * 0.1, -Math.PI * 0.5, Math.PI * 0.5); g.stroke()
  g.fillStyle = F; g.fillRect(w * 0.45, h * 0.52, w * 0.1, h * 0.12); g.beginPath(); g.ellipse(w / 2, h * 0.58, w * 0.09, h * 0.02, 0, 0, TAU); g.fill(); g.fillRect(w * 0.3, h * 0.64, w * 0.4, h * 0.06)
  g.fillStyle = lg(g, 0, h * 0.7, 0, h * 0.86, '#4c3b2b', '#251c14'); g.fillRect(w * 0.2, h * 0.7, w * 0.6, h * 0.15); g.fillStyle = F; g.fillRect(w * 0.31, h * 0.74, w * 0.38, h * 0.07)
  g.fillStyle = '#3a2a10'; g.font = `700 ${w * 0.075}px ${MONO}`; g.textAlign = 'center'; g.fillText('1ST', w / 2, h * 0.79); g.fillStyle = 'rgba(255,240,190,.6)'; g.fillRect(w * 0.36, h * 0.825, w * 0.28, 1.5); g.fillStyle = 'rgba(255,255,255,.85)'; star(g, w * 0.7, h * 0.16, 5 + 3 * S(TM * 2.4), 1.4, 4)
  g.strokeStyle = 'rgba(60,40,10,.55)'; g.lineWidth = 1.5; circ(g, w / 2, h * 0.26, w * 0.13); g.fillStyle = '#fff3cf'; star(g, w / 2, h * 0.26, w * 0.09, w * 0.04)
}, 0.62, 0.92)
prop({ side: 1, ax: 0.45, y: B0 + 0.38, z: -0.5, anim: 1, go: () => setFocus(7), tip: 'Chai? Say hello' }, (g, w, h) => {
  shade(g, w * 0.45, h - 6, w * 0.4); g.fillStyle = lg(g, 0, h - 20, 0, h - 6, '#e4dccb', '#b9b09b'); g.beginPath(); g.ellipse(w * 0.45, h - 12, w * 0.42, 7, 0, 0, TAU); g.fill()
  g.strokeStyle = '#e9e1cf'; g.lineWidth = w * 0.08; g.beginPath(); g.arc(w * 0.78, h * 0.62, w * 0.14, -Math.PI / 2, Math.PI / 2); g.stroke()
  g.fillStyle = lg(g, w * 0.14, 0, w * 0.76, 0, '#cbc2ae', '#f8f1e2', '#c3baa6'); g.beginPath(); g.roundRect(w * 0.14, h * 0.38, w * 0.62, h * 0.5, 12); g.fill()
  g.fillStyle = '#c0553c'; g.fillRect(w * 0.14, h * 0.6, w * 0.62, h * 0.05); for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(w * (0.22 + k * 0.08), h * 0.74, 3, 0, TAU); g.fill() }
  g.fillStyle = '#4a2c1a'; g.beginPath(); g.ellipse(w * 0.45, h * 0.4, w * 0.31, 6, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,230,190,.3)'; g.beginPath(); g.ellipse(w * 0.38, h * 0.395, w * 0.12, 2, 0, 0, TAU); g.fill()
  g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(w * 0.2, h * 0.45, 4, h * 0.3); g.strokeStyle = '#cfc7b4'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * 0.62, h - 14); g.lineTo(w * 0.94, h - 20); g.stroke(); g.fillStyle = '#cfc7b4'; g.beginPath(); g.ellipse(w * 0.96, h - 21, 5, 3, -0.2, 0, TAU); g.fill()
  g.lineWidth = 3; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.strokeStyle = `rgba(110,100,90,${0.5 - k * 0.08})`; g.beginPath(); for (let y = h * 0.34; y > h * 0.02; y -= 5) g.lineTo(w * (0.3 + k * 0.15) + 7 * S(y * 0.09 + TM * 2.2 + k * 1.7), y); g.stroke() }
}, 0.6, 0.72)
prop({ side: 1, ax: 1.3, y: B0 + 0.9, z: -0.5, anim: 1, go: () => { lampOn = !lampOn; document.body.classList.toggle('night', lampOn) }, tip: 'Toggle the lamp' }, (g, w, h) => {
  shade(g, w * 0.3, h - 8, w * 0.24); const br = lg(g, 0, 0, w, 0, '#7e5f2e', '#e2c27a', '#7e5f2e')
  const gr = g.createLinearGradient(w * 0.5, h * 0.3, w * 0.15, h); gr.addColorStop(0, `rgba(255,222,150,${lampOn ? 0.55 + 0.06 * S(TM * 3) : 0.06})`); gr.addColorStop(1, 'rgba(255,222,150,0)')
  g.fillStyle = gr; g.beginPath(); g.moveTo(w * 0.5, h * 0.3); g.lineTo(w * 0.8, h * 0.32); g.lineTo(w * 0.1, h); g.lineTo(-w * 0.15, h); g.fill()
  if (lampOn) { g.fillStyle = 'rgba(255,240,200,.8)'; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(w * (0.2 + 0.45 * r(k)) + 4 * S(TM + k), h * (0.4 + 0.5 * ((r(k + 9) + TM * 0.03) % 1)), 1.4, 0, TAU); g.fill() } }
  g.fillStyle = lg(g, w * 0.1, 0, w * 0.5, 0, '#6f5326', '#e2c27a', '#6f5326'); g.beginPath(); g.ellipse(w * 0.3, h - 10, w * 0.22, 8, 0, 0, TAU); g.fill()
  g.lineCap = 'round'; g.strokeStyle = br; g.lineWidth = 8; g.beginPath(); g.moveTo(w * 0.3, h - 14); g.lineTo(w * 0.42, h * 0.52); g.lineTo(w * 0.66, h * 0.26); g.stroke()
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(w * 0.34, h * 0.7); g.lineTo(w * 0.4, h * 0.56); g.stroke(); g.fillStyle = '#c9a85e'; for (const [a, b] of [[0.3, h - 14], [0.42, h * 0.52], [0.66, h * 0.26]]) { g.beginPath(); g.arc(w * a, b, 7, 0, TAU); g.fill() }
  g.fillStyle = lg(g, w * 0.5, 0, w * 0.9, 0, '#e8d9b2', '#b6a273'); g.beginPath(); g.moveTo(w * 0.52, h * 0.2); g.lineTo(w * 0.8, h * 0.12); g.lineTo(w * 0.9, h * 0.31); g.lineTo(w * 0.54, h * 0.35); g.closePath(); g.fill()
  const bg = g.createRadialGradient(w * 0.7, h * 0.33, 2, w * 0.7, h * 0.33, w * 0.2); bg.addColorStop(0, lampOn ? 'rgba(255,248,210,1)' : 'rgba(190,175,140,1)'); bg.addColorStop(1, lampOn ? 'rgba(255,220,140,0)' : 'rgba(190,175,140,0)'); g.fillStyle = bg; g.beginPath(); g.ellipse(w * 0.7, h * 0.33, w * 0.2, 9, 0.1, 0, TAU); g.fill()
}, 1.1, 1.8)
prop({ side: 1, ax: 1.45, y: 0.6, z: -2.2, anim: 1, go: () => setFocus(7), tip: 'Coimbatore time (IST)' }, (g, w) => {
  const c = w / 2, R = w * 0.46; g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(c + 5, c + 8, R + 4, 0, TAU); g.fill()
  g.fillStyle = lg(g, 0, 0, w, w, '#e2c27a', '#7e5f2e', '#d8b866'); g.beginPath(); g.arc(c, c, R + 4, 0, TAU); g.fill(); g.fillStyle = '#f6f1e3'; g.beginPath(); g.arc(c, c, R - 8, 0, TAU); g.fill()
  g.strokeStyle = '#17171a'; g.fillStyle = '#17171a'; g.textAlign = 'center'; g.font = `600 ${w * 0.075}px ${SERIF}`
  for (let k = 0; k < 60; k++) { const a = (k * TAU) / 60, big = k % 5 === 0; g.lineWidth = big ? 3 : 1.2; g.beginPath(); g.moveTo(c + (R - 12) * C(a), c + (R - 12) * S(a)); g.lineTo(c + (R - (big ? 26 : 19)) * C(a), c + (R - (big ? 26 : 19)) * S(a)); g.stroke() }
  for (let k = 1; k <= 12; k++) { const a = (k * TAU) / 12 - Math.PI / 2; g.fillText(String(k), c + R * 0.66 * C(a), c + R * 0.66 * S(a) + w * 0.026) }
  g.font = `${w * 0.032}px ${MONO}`; g.fillText('SAKTHIVEL & CO.', c, c - R * 0.3); g.fillText('COIMBATORE · IST', c, c + R * 0.38)
  const n = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })), sc = n.getSeconds() + (Date.now() % 1000) / 1000, mi = n.getMinutes() + sc / 60, hr = (n.getHours() % 12) + mi / 60
  const hand = (a, l, wd, col, t = 0) => { g.save(); g.translate(c + 3, c + 4); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = wd; g.lineCap = 'round'; g.beginPath(); g.moveTo(-t * S(a), t * C(a)); g.lineTo(l * S(a), -l * C(a)); g.stroke(); g.restore(); g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); g.moveTo(c - t * S(a), c + t * C(a)); g.lineTo(c + l * S(a), c - l * C(a)); g.stroke() }
  hand((hr * TAU) / 12, R * 0.48, 8, '#17171a', 10); hand((mi * TAU) / 60, R * 0.72, 5.5, '#17171a', 12); hand((sc * TAU) / 60, R * 0.8, 2.4, '#c0392b', 22)
  g.fillStyle = '#c0392b'; g.beginPath(); g.arc(c, c, 7, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.beginPath(); g.arc(c, c, R - 12, -2.6, -1.6); g.stroke()
}, 1.1, 1.1)
prop({ side: 0, ax: -1.2, y: 0.78, z: -2.2, go: () => setFocus(6), tip: 'Certifications' }, frameDraw('Programming in Java', 'NPTEL Gold Elite · 90%', '2025'), 1.25, 0.92)
prop({ side: 1, ax: 0.65, y: 0.95, z: -2.2, go: () => setFocus(6), tip: 'Certifications' }, frameDraw('Deep Learning', 'NVIDIA', '2026'), 0.78, 1.02)
;[[0, -3.6], [0, -2.3], [1, 1.4], [1, 3.0], [1, 4.3], [0, -3.7], [0, -2.4]].forEach(([sd, ax], i) => { if (PR[i]) { PR[i].side = sd; PR[i].ax = ax } })
const pn = document.createElement('nav'); pn.className = 'sr-only'; pn.setAttribute('aria-label', 'Shelf objects')
PR.forEach((o) => { const b = document.createElement('button'); b.textContent = o.tip; b.onclick = () => o.go(); pn.append(b) }); document.body.append(pn)
const bgc = $('#bgc'), bgx = bgc.getContext('2d')
let lastBg = 0
const TINT = ['#17261f', '#3b1015', '#0e1730', '#3d2a0c', '#2a1027', '#0c2a31', '#3a2010', '#131316']
const applyTint = () => { document.body.style.setProperty('--tint', TINT[focus]); document.body.style.setProperty('--wallc', (dark ? WALLD : WALLH)[focus]) }
const MQ = $('#mq'), TABS = $('#tabs')
const LAB = ['(Intro)', '(Intern)', '(4 builds)', '(Stack)', '(1814)', '(8.26)', '(4)', '(Open)']
MQ.innerHTML = BOOKS.map((b, i) => `<span data-l="${LAB[i]}">${b.title}</span>`).join('')
TABS.innerHTML = BOOKS.map((b, i) => `<button data-i="${i}">${b.title}</button>`).join('')
TABS.onclick = (e) => { const i = e.target.dataset.i; if (i !== undefined) setFocus(+i) }
function fit() {
  ;[...MQ.children].forEach((e, i) => { e.classList.toggle('on', i === focus); e.classList.toggle('past', i < focus) })
  ;[...TABS.children].forEach((e, i) => { e.classList.toggle('on', i === focus); e.setAttribute('aria-current', i === focus ? 'true' : 'false') })
  TABS.children[focus].scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
  mqC = [...MQ.children].map((e) => e.offsetWidth)
}
const setFocus = (i) => { focus = Math.max(0, Math.min(BOOKS.length - 1, i)); pg = 0; applyTint(); fit(); updateFlip(); if (open) renderPanel() }
function updateFlip() {
  const n = books[focus].N
  document.body.classList.toggle('pages', open && n > 0)
  $('#fl').textContent = `Page ${pg + 1} of ${n + 1}`
}
const turn = (d) => { pg = Math.max(0, Math.min(books[focus].N, pg + d)); updateFlip() }
const step = (d) => setFocus(focus + d)

function renderPanel() {
  const b = BOOKS[focus], P = $('#panel')
  P.innerHTML = `<div class="run"><span>${b.sub}</span><span>${focus + 1} / ${BOOKS.length}</span></div><h2 class="sr-only">${b.title}</h2><div id="pg">${html[b.id]()}</div>`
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
  tip.style.opacity = 0; renderPanel(); open = true; document.body.classList.add('open'); $('#back').hidden = false; pg = 0; updateFlip()
  setTimeout(() => open && $('#panel').classList.add('show'), reduce ? 0 : 600)
}
function closeBook() {
  open = false; spin.tx = spin.ty = 0; document.body.classList.remove('open'); $('#back').hidden = true; $('#panel').classList.remove('show'); pg = 0; updateFlip()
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
const propAt = (e) => {
  v2.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(v2, cam)
  const vis = PR.filter((o) => o.m.visible), h = ray.intersectObjects(vis.map((o) => o.m))[0]
  return h ? PR.indexOf(vis.find((o) => o.m === h.object)) : -1
}
const tipShow = (pi, e) => { if (pi < 0) { tip.style.opacity = 0; return } tip.textContent = PR[pi].tip; tip.style.left = e.clientX + 14 + 'px'; tip.style.top = e.clientY + 14 + 'px'; tip.style.opacity = 1 }
const cv = renderer.domElement
cv.style.touchAction = 'none'
let down = null, acc = 0, lastW = 0
cv.addEventListener('pointerdown', (e) => { down = { x: e.clientX, fx: e.clientX, lx: e.clientX, ly: e.clientY, moved: false } })
addEventListener('pointermove', (e) => {
  if (down) {
    if (Math.abs(e.clientX - down.x) > 6) down.moved = true
    if (open && down.moved) { spin.ty = Math.max(-0.8, Math.min(0.8, spin.ty + (e.clientX - down.lx) * 0.008)); spin.tx = Math.max(-0.45, Math.min(0.45, spin.tx + (e.clientY - down.ly) * 0.006)) }
    down.lx = e.clientX; down.ly = e.clientY
    if (!open && Math.abs(e.clientX - down.fx) > 70) { step(e.clientX < down.fx ? 1 : -1); down.fx = e.clientX }
  } else if (e.target === cv) { if (open) cv.style.cursor = books[focus].N && pickFocus(e) ? 'pointer' : 'default'; else { const pi = propAt(e); hover = pi >= 0 ? -1 : pick(e); cv.style.cursor = hover >= 0 || pi >= 0 ? 'pointer' : 'default'; tipShow(pi, e) } }
})
addEventListener('pointerup', (e) => {
  if (down && !down.moved && !quick) {
    if (open) { if (books[focus].N && pickFocus(e)) turn(e.clientX > spineX() ? 1 : -1) }
    else { const pi = propAt(e); if (pi >= 0) PR[pi].go(); else { const i = pick(e); if (i === focus) openBook(); else if (i >= 0) setFocus(i) } }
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
  if (k.toLowerCase() === 'd') return setDark(!dark)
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
  const Hh = innerHeight; vh = Math.max(((3 * Hh) / Math.max(Hh - 340, 220)) * 1.04, (aspect < 0.9 ? 3.9 : 5.4) / aspect)
  dist = vh / (2 * Math.tan((cam.fov * Math.PI) / 360))
  fit()
}
addEventListener('resize', size)

const cs = {}, spin = { x: 0, y: 0, tx: 0, ty: 0 }
let last = performance.now(), lastCov = 0
function bendSheet(sh, A) {
  if (Math.abs(sh.a - sh.ra) < 0.0004) return
  sh.ra = sh.a
  const g = sh.sm.geometry, p = g.attributes.position, b = g.userData.base, L = D - 0.06
  const lag = 0.45 * Math.sin(Math.PI * Math.min(1, Math.max(0, sh.a)))
  for (let i = 0; i < p.count; i++) {
    const x0 = b[i * 3], y0 = b[i * 3 + 1], r = -b[i * 3 + 2], th = A * sh.a * (1 - lag * (r / L)), c = Math.cos(th), n = Math.sin(th)
    p.setXYZ(i, x0 * c - r * n, y0, -x0 * n - r * c)
  }
  p.needsUpdate = true; g.computeVertexNormals()
}
function frame(now) {
  const k = reduce ? 1 : 1 - Math.exp(-Math.min((now - last) / 1000, 0.05) * 6.5)
  last = now
  TM = now / 1000
  if (!reduce && !quick && now - lastCov > 33) { lastCov = now; const T = books[focus].covT, U = T.userData; U.draw(U.g, U.w, U.h); T.needsUpdate = true }
  if (open && !quick && now - lastBg > 42) {
    lastBg = now
    const rc = bgc.getBoundingClientRect(), W = Math.max(2, Math.round(rc.width * 0.7)), V = Math.max(2, Math.round(rc.height * 0.7))
    if (bgc.width !== W || bgc.height !== V) { bgc.width = W; bgc.height = V }
    SCENES[focus](bgx, W, V, reduce ? 0 : now / 1000)
    bgx.fillStyle = 'rgba(0,0,0,.4)'; bgx.fillRect(0, 0, W, V)
    const vg = bgx.createRadialGradient(W / 2, V / 2, V * 0.3, W / 2, V / 2, V * 0.95); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); bgx.fillStyle = vg; bgx.fillRect(0, 0, W, V)
  }
  openT += ((open ? 1 : 0) - openT) * k
  spin.x += (spin.tx - spin.x) * k * 0.5; spin.y += (spin.ty - spin.y) * k * 0.5
  let x = 0
  books.forEach((o, i) => { const tw = i === focus ? D + 0.1 : o.t + GAP; o.w += (tw - o.w) * k; o.x = x + o.w / 2; x += o.w })
  books.forEach((o, i) => {
    const f = i === focus
    o.ry += ((f ? -Math.PI / 2 : 0) - o.ry) * k
    const tz = f ? 0.1 + openT * 0.5 - (o.t + CT) / 2 : -D / 2 + (hover === i && !open ? 0.18 : 0)
    o.z += (tz - o.z) * k
    const fl = f ? openT : 0
    o.g.position.set(o.x, o.h / 2 - 1.5 + fl * 0.15, o.z)
    o.g.rotation.set(-0.24 * fl + spin.x * fl, o.ry + 0.34 * fl + spin.y * fl + (f && !reduce ? S(now / 2400) * 0.05 * (1 - openT) : 0), 0)
    const A = -Math.PI * 0.93, base = o.t / 2, stk = o.N * 0.014
    o.pivot.rotation.y = A * fl
    o.pivot.position.x = base + stk + CT / 2 - stk * fl
    o.sheets.forEach((sh, j) => {
      sh.a += ((f && open && j < pg ? 1 : 0) - sh.a) * k
      bendSheet(sh, A)
      sh.sp.position.x = base + 0.014 * (o.N - j) - 0.011 + (CT + 0.014 * (2 * j + 1) - 0.014 * o.N) * sh.a
    })
    const op = f ? 1 : Math.max(0, 1 - openT * 2.2)
    o.mats.forEach((m) => (m.opacity = op)); o.g.visible = op > 0.01
  })
  const fx = books[focus].x, wide = aspect > 0.9, visW = vh * aspect, H0 = innerHeight, zf = 1 + (aspect > 0.9 ? 0.4 : 0.8) * openT
  const free = x <= visW * 0.94 ? x / 2 + (fx - x / 2) * 0.15 : Math.max(visW / 2, Math.min(x - visW / 2, fx))
  const pw = Math.min(innerWidth * 0.46, 600) + Math.min(Math.max(12, innerWidth * 0.03), 40)
  const spreadX = fx - D / 2 + (wide ? visW * zf * (0.5 - (innerWidth - pw) / 2 / innerWidth) : 0)
  const cx = free + (spreadX - free) * openT
  const cy = ((40 + openT * 25) / H0) * vh * zf - (wide ? 0 : ((openT * Math.max(0, H0 * 0.37 - 150)) / H0) * vh * zf)
  if (!cs.i) { cs.i = 1; cs.x = cx; cs.y = cy; cs.z = dist * zf }
  cs.x += (cx - cs.x) * k * 0.55; cs.y += (cy - cs.y) * k * 0.55; cs.z += (dist * zf - cs.z) * k * 0.55
  cam.position.set(cs.x, cs.y, cs.z); cam.lookAt(cs.x, cs.y, 0)
  if (mqC[focus]) { pv.copy(books[focus].g.position).project(cam); const hw = mqC[focus] / 2 + 12; MQ.style.transform = `translateX(${Math.round(Math.max(hw, Math.min(innerWidth - hw, (pv.x * 0.5 + 0.5) * innerWidth)))}px)` }
  wallMat.color.lerp((dark ? WALLDC : WALLC)[focus], k * 0.5); amb.intensity += ((dark ? 0.5 : 0.95) - amb.intensity) * k * 0.5; sun.intensity += ((dark ? 1.15 : 1.7) - sun.intensity) * k * 0.5; ledge.material.color.lerp(dark ? LEDGE_D : LEDGE_L, k * 0.5); wallMat.opacity = 1 - openT; wallMesh.visible = openT < 0.99; BR.forEach((b) => (b.visible = openT < 0.3))
  PR.forEach((o) => {
    const sc = Math.min(1, (visW * 0.96) / 9.4), shelf = o.z > -1
    o.m.scale.setScalar(sc); o.m.position.set((o.side ? x : 0) + o.ax * sc, shelf ? B0 + (o.y - B0) * sc : o.y * sc, o.z)
    o.m.visible = aspect > 1.1 && !quick && openT < 0.99; o.m.material.opacity = 1 - openT; { const pc = o.m.material.color, tv = dark ? 0.6 : 1; pc.setScalar(pc.r + (tv - pc.r) * k * 0.5) }
    if (!reduce && o.anim && o.m.visible && now - o.last > 50) { o.last = now; const U = o.t.userData; U.draw(U.g, U.w, U.h); o.t.needsUpdate = true }
  })
  sun.position.set(cs.x - 3, 5, 10); sun.target.position.set(cs.x, 0, -1)
  ledge.position.x = cs.x; ledge.visible = openT < 0.3
  wall.position.x = cs.x; wall.position.y = 17; wall.position.z = -D - 0.25 + 1.55 * openT; wall.material.opacity = 0.16 + 0.24 * openT
  renderer.render(scene, cam)
  requestAnimationFrame(frame)
}
const SHELF_W = books.reduce((a, o) => a + o.t + GAP, 0) + D - 0.4, SHELF_C = SHELF_W / 2
const WALLD = ['#1b2a25', '#2a1a1d', '#171e30', '#2b2416', '#241a2a', '#14262b', '#2a1f17', '#1d1d22']
const WALLDC = WALLD.map((c) => new THREE.Color(c))
const LEDGE_L = new THREE.Color(0xe0e0d6), LEDGE_D = new THREE.Color(0x3b3c46)
let dark = false
const setDark = (v) => {
  dark = v; document.body.classList.toggle('dark', v)
  lampOn = v; document.body.classList.toggle('night', v)
  const b = $('#dm'); if (b) { b.textContent = v ? 'Light' : 'Dark'; b.setAttribute('aria-pressed', String(v)) }
  try { localStorage.setItem('theme', v ? 'dark' : 'light') } catch (e) {}
  applyTint()
}
let initDark = matchMedia('(prefers-color-scheme: dark)').matches
try { const t = localStorage.getItem('theme'); if (t) initDark = t === 'dark' } catch (e) {}
const dm = $('#dm'); if (dm) dm.onclick = () => setDark(!dark)
const go = () => { setDark(initDark); if (initDark) { wallMat.color.copy(WALLDC[focus]); ledge.material.color.copy(LEDGE_D); amb.intensity = 0.5; sun.intensity = 1.15 } size(); applyTint(); requestAnimationFrame(frame) }
Promise.all([document.fonts.load(`500 40px ${SERIF}`), document.fonts.load(`italic 40px ${SERIF}`), document.fonts.load(`20px ${MONO}`), document.fonts.load('400 40px "Instrument Serif"'), document.fonts.load('italic 40px "Instrument Serif"')]).then(go, go)