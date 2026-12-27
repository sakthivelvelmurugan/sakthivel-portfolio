import { cabinet, hasRecords, placePlayer } from './music.js'
import { gramophone } from './gramophone.js'
import { quickView } from './quick.js'
import { setShelfThemeHandler, syncThemeColor, toggleTheme } from './theme.js'
import { loadFinishes, roomProbe } from './finishes.js'
import { casework, contactShadows, plasterWall, shelfRenderer } from './room.js'
import { bankersLamp } from './lamp.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import * as THREE from 'three'
import { BOOKS, html, certificates, certificateLink, platforms, logoPath } from './data.js'
import { pages, printPage, enlarge } from './pages.js'
import { play } from './sound.js'

export async function init(canvas, context) {
// Stamp the books only after fonts have settled, loading textures in parallel.
const [finishes] = await Promise.all([
  loadFinishes(),
  Promise.allSettled([
    document.fonts.load('600 40px "Fraunces Variable"'),
    document.fonts.load('italic 40px "Fraunces Variable"'),
    document.fonts.load('600 30px "JetBrains Mono Variable"'),
    document.fonts.load('40px "Instrument Serif"'),
    document.fonts.load('italic 40px "Instrument Serif"')
  ])
])
const compactGPU = matchMedia('(pointer:coarse)').matches || navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4
const $ = (s) => document.querySelector(s)
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let reduce = motion.matches
const flatReader = matchMedia('(max-width:850px), (orientation:portrait), (max-height:540px)')
const SERIF = '"Fraunces Variable", Georgia, serif', MONO = '"JetBrains Mono Variable", monospace'
const D = 2, GAP = 0.04, CT = 0.05, TH = [0.34, 0.5, 0.44, 0.38, 0.52, 0.47, 0.36, 0.46, 0.3], HS = [3, 2.9, 3.06, 2.94, 3.02, 3.05, 2.9, 3.08, 2.96]
let focus = 0, open = false, quick = false, openT = 0, hover = -1, dist = 10, aspect = 1, vh = 5, pg = 0
let dark = false, lampOn = false
const spin = { x: 0, y: 0, tx: 0, ty: 0 }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

/* ---------- renderer: capped resolution, cheap shadows that only refresh when something moves ---------- */
const renderer = new THREE.WebGLRenderer({ canvas, context, alpha:true })
renderer.toneMapping = THREE.ACESFilmicToneMapping
const maxBuffer = context.getParameter(context.MAX_RENDERBUFFER_SIZE)
const maxViewport = context.getParameter(context.MAX_VIEWPORT_DIMS)
const maxAnisotropy = Math.min(compactGPU ? 2 : 4, renderer.capabilities.getMaxAnisotropy())
let uiScale = 1
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.shadowMap.autoUpdate = false
$('#app').appendChild(renderer.domElement)
const scene = new THREE.Scene()
const cam = new THREE.PerspectiveCamera(26, 1, 6, 120)
const skylight = new THREE.HemisphereLight(0xfff5e5,0xc39977,1.85)
const sun = new THREE.DirectionalLight(0xffdfad,2.25)
sun.castShadow = true
sun.shadow.mapSize.set(compactGPU ? 512 : 1024, compactGPU ? 256 : 512)
Object.assign(sun.shadow.camera, { left:-10, right:10, top:5, bottom:-5, near:1, far:32 })
sun.shadow.bias = -.00045
sun.shadow.normalBias = .018
scene.add(sun,sun.target,skylight)
sun.layers.enable(1)
skylight.layers.enable(1)
const wall = new THREE.Mesh(new THREE.PlaneGeometry(25,3.5),new THREE.ShadowMaterial({color:0x251407,opacity:.2,depthWrite:false}))
// Stop the projected shadows at the ledge. Its underside has its own soft penumbra.
wall.position.set(0,.25,-2.38)
wall.receiveShadow = true
scene.add(wall)
const furniture = casework(scene, finishes)
const { ledge } = furniture
const footprint = contactShadows(scene)

const tex = (w, h, draw, q = 2) => {
  const c = document.createElement('canvas'); c.width = Math.round(w * q); c.height = Math.round(h * q)
  const g = c.getContext('2d')
  if (q) { g.scale(q, q); draw(g, w, h) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAnisotropy; t.userData = { g, w, h, draw, resize(scale) {
    if (scale === q) return
    // Reallocate only the visible print, avoiding an 8K texture for every hidden leaf.
    t.dispose()
    q = scale
    c.width = Math.round(w * scale)
    c.height = Math.round(h * scale)
    if (!scale) return
    g.scale(scale, scale)
    draw(g, w, h)
    t.needsUpdate = true
  } }
  return t
}
const S = Math.sin, C = Math.cos, TAU = Math.PI * 2
let TM = 0
const r = (k) => { const v = S(k * 91.7) * 43758.5; return v - Math.floor(v) }
const FOILS = { gold: ['#a98235', '#f6e4a6', '#c9a04a'], copper: ['#a85a2c', '#f6bd92', '#c47a42'] }
const LOOK = [
  { c: '#2f5f4a', ink: '#f3ead2' }, { c: '#7a1f27', ink: '#fbe6c8' }, { c: '#18284a', ink: '#eef3ff' }, { c: '#c28a22', ink: '#fff4d6' },
  { c: '#4a1f45', f: 'gold' }, { c: '#174b46', ink: '#ffebbd' }, { c: '#1b5260', ink: '#f3ead2' }, { c: '#7d4521', f: 'gold' }, { c: '#26262b', f: 'copper' },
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
    const lg2 = g.createRadialGradient(10, -14, 1, 10, -14, 22 + 4 * S(m * 3)); lg2.addColorStop(0, 'rgba(255,190,90,.95)'); lg2.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = lg2; g.fillRect(-14, -40, 50, 50); g.restore()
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
    const edges = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[6,5],[6,1],[6,3]]
    g.save()
    g.translate(cx,cy)
    g.scale(1.45,1.45)
    g.fillStyle = '#496fa1'
    g.beginPath()
    for (const i of [5,0,1,6]) g.lineTo(...P[i])
    g.fill()
    g.lineWidth = 2.6
    for (const [a,b] of edges) {
      g.beginPath()
      g.moveTo(...P[a])
      g.lineTo(...P[b])
      g.strokeStyle = '#edf5ff'
      g.stroke()
      g.save()
      g.setLineDash([26,200])
      g.lineDashOffset = 26 - ((m*58 + a*36)%226)
      g.strokeStyle = '#ffb843'
      g.lineWidth = 5
      g.stroke()
      g.restore()
    }
    for (const [x,y] of P) {
      g.fillStyle = '#fcd281'
      g.beginPath()
      g.arc(x,y,5,0,TAU)
      g.fill()
    }
    g.restore()
  },
  (g, w, h, m) => {
    // A marbled binding surrounds a foil-stamped pair of code brackets.
    MARBLE(g,w,h,m)
    g.fillStyle = '#173e42'
    g.fillRect(32,0,w-64,h)
    g.strokeStyle = foil(g,'gold',w,h,m)
    g.lineWidth = 3
    g.strokeRect(46,16,w-92,h-32)
    g.save()
    g.translate(w/2,h*.36)
    g.lineWidth = 2
    circ(g,0,0,172)
    circ(g,0,0,164)
    for (let j=0;j<36;j++) {
      g.save()
      g.rotate(j*TAU/36+m*.13)
      g.fillStyle = '#e0bb73'
      g.fillRect(-1,139,2,j%3 ? 7 : 14)
      g.restore()
    }
    g.lineWidth = 14
    g.lineJoin = 'round'
    const gap = 50 + 6*S(m*1.2)
    g.beginPath()
    for (const sign of [-1,1]) {
      g.moveTo(sign*gap,-51)
      g.lineTo(sign*(gap+51),0)
      g.lineTo(sign*gap,51)
    }
    g.moveTo(23,-77)
    g.lineTo(-23,77)
    g.stroke()
    g.restore()
  },
  (g, w, h, m) => {
    const k = g.createRadialGradient(w / 2, h * 0.36, 20, w / 2, h * 0.36, h * 0.7); k.addColorStop(0, '#7a3470'); k.addColorStop(1, '#2d1029'); g.fillStyle = k; g.fillRect(0, 0, w, h)
    const F = foil(g, 'gold', w, h, m); g.fillStyle = F; g.globalAlpha = 0.2
    for (let j = 0; j < 24; j++) { const a = (j / 24) * TAU + m * 0.07; g.beginPath(); g.moveTo(w / 2, h * 0.36); g.lineTo(w / 2 + 520 * C(a - 0.05), h * 0.36 + 520 * S(a - 0.05)); g.lineTo(w / 2 + 520 * C(a + 0.05), h * 0.36 + 520 * S(a + 0.05)); g.fill() }
    g.globalAlpha = 1; g.strokeStyle = F; g.save(); g.translate(w / 2, h * 0.36); g.scale(1.55, 1.55); g.lineWidth = 2; LAUREL(g, 0, 0); g.restore()
  },
  (g, w, h, m) => {
    g.fillStyle = lin(g, 0, h, '#24695d', '#072523')
    g.fillRect(0, 0, w, h)
    const nodes = [[66,335],[132,153],[182,284],[259,410],[332,178],[378,319],[446,231]]
    const route = [0,2,3,5,6]
    g.lineWidth = 4
    for (const [a,b] of [[0,1],[1,2],[1,4],[2,4],[4,5],[4,6],[0,3],[0,2],[2,3],[3,5],[5,6]]) {
      g.strokeStyle = route.includes(a) && route[route.indexOf(a)+1] === b ? '#fbd27c' : '#82b9a6'
      g.beginPath(); g.moveTo(...nodes[a]); g.lineTo(...nodes[b]); g.stroke()
    }
    nodes.forEach(([x,y], j) => {
      g.fillStyle = route.includes(j) ? '#ffe0a0' : '#123d36'
      g.strokeStyle = '#fff1c4'
      g.beginPath(); g.arc(x,y,15,0,TAU); g.fill(); g.stroke()
    })
    const progress = m % 5, i = Math.min(3, Math.floor(progress)), t = Math.min(1, progress - i)
    const [x,y] = nodes[route[i]], [u,v] = nodes[route[i+1]]
    g.strokeStyle = '#fff1c4'
    circ(g, x+(u-x)*t, y+(v-y)*t, 26)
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
// The print can animate while the tooling and embossed lettering stay put.
const gilt = (g,w,h) => {
  const gradient = g.createLinearGradient(0,0,w,h)
  ;['#bf8439','#ffe5a1','#c7914b','#fff1ba','#ad7439'].forEach((color,i)=>gradient.addColorStop(i/4,color))
  return gradient
}
const tooling = (g,w,h,b,i,mask = false) => {
  g.save()
  const gold = mask ? '#fff' : gilt(g,w,h)
  g.strokeStyle = gold
  g.lineWidth = 2.2
  g.strokeRect(23,16,w-39,h-32)
  for (const x of [23,w-16]) for (const y of [16,h-16]) {
    g.save()
    g.translate(x,y)
    g.rotate(Math.PI/4)
    g.fillStyle = gold
    g.fillRect(-4,-4,8,8)
    g.restore()
  }
  g.fillStyle = mask ? '#666' : 'rgba(12,15,17,.85)'
  g.fillRect(40,35,75,46)
  g.lineWidth = 1.8
  g.strokeRect(40,35,75,46)
  g.font = '600 28px ' + MONO
  g.fillStyle = gold
  g.fillText(String(i+1).padStart(2,'0'),60,68)
  if (!mask) {
    g.shadowColor = 'rgba(0,0,0,.85)'
    g.shadowOffsetY = 2
    g.shadowBlur = 3
  }
  g.textAlign = 'left'
  g.fillStyle = '#fffbee'
  const lines = b.id === 'competitive' ? b.title.split(' ') : [b.title]
  g.font = '600 76px ' + SERIF
  const size = Math.min(76, 76 * (w - 76) / Math.max(...lines.map(line => g.measureText(line).width)))
  g.font = '600 ' + size + 'px ' + SERIF
  lines.forEach((line, j) => g.fillText(line, 36, h - 58 - (lines.length - 1 - j) * size * 1.1))
  g.restore()
}
// Reuse the foil, edge highlights and lettering while the illustration moves.
// Only the selected cover needs a separate overlay canvas.
const overlay = document.createElement('canvas')
let stamped = -1
function stampCover(g,w,h,b,i) {
  g.fillStyle = lin(g, h*.47, h*.91, 'rgba(4,9,15,0)', 'rgba(6,11,16,.94)')
  g.fillRect(0,0,w,h)
  const edge = g.createLinearGradient(0,0,w,0)
  for (const [pos,shade] of [[0,'#ffffff21'],[.016,'#09020088'],[.028,'#fff3cc33'],[.057,'#0000'],[.94,'#0000'],[1,'#0006']]) edge.addColorStop(pos,shade)
  g.fillStyle = edge
  g.fillRect(0,0,w,h)
  tooling(g,w,h,b,i)
}
const cover = (b, i) => tex(512, 768, (g, w, h) => {
  g.save()
  SCENES[i](g, w, h, TM)
  finishes.grain(g,w,h)
  if (stamped !== i || overlay.width !== g.canvas.width) {
    overlay.width = g.canvas.width
    overlay.height = g.canvas.height
    const ink = overlay.getContext('2d')
    ink.setTransform(g.getTransform())
    stampCover(ink,w,h,b,i)
    stamped = i
  }
  g.drawImage(overlay,0,0,w,h)
  g.restore()
}, 1)
const vt = (g, t, x, y, font, fill) => { g.save(); g.translate(x, y); g.rotate(Math.PI / 2); g.font = font; g.fillStyle = fill; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(t, 0, 0, 515); g.restore() }
const SPINE = [
  (g, w, h, L, b) => { ['#4f7a62', '#2f5f4a', '#183a2c'].forEach((c, j) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 4) g.lineTo(x, h * (0.8 + 0.05 * j) + 10 * S(x * 0.1 + j * 2)); g.lineTo(w, h); g.fill() }); g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(w / 2, h * 0.74, w * 0.16, 0, TAU); g.fill(); vt(g, b.title, w / 2, h * 0.06, `600 ${w * 0.68}px ${SERIF}`, L.ink) },
  (g, w, h, L, b) => { for (let j = 0; j < 9; j++) { g.strokeStyle = `rgba(255,220,170,${0.5 - j * 0.04})`; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= w; x += 3) g.lineTo(x, h * 0.82 + j * 12 + 4 * S(x * 0.18 + j)); g.stroke() } vt(g, b.title, w / 2, h * 0.06, `600 ${w * 0.60}px ${SERIF}`, L.ink) },
  (g, w, h, L, b) => { g.strokeStyle = 'rgba(255,255,255,.1)'; for (let y = 0; y < h; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke() } g.strokeStyle = '#eef3ff'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(w / 2 + w * 0.3 * C(k * 1.0472 - 1.5708), h * 0.88 + w * 0.3 * S(k * 1.0472 - 1.5708)); g.closePath(); g.stroke(); vt(g, b.title.toUpperCase(), w / 2, h * 0.06, `700 ${w * 0.51}px ${MONO}`, L.ink) },
  (g, w, h, L, b) => { MARBLE(g, w, h, 3); g.fillStyle = 'rgba(247,238,214,.96)'; g.fillRect(w * 0.1, h * 0.03, w * 0.8, h * 0.34); g.strokeStyle = '#2a1a05'; g.lineWidth = 1.5; g.strokeRect(w * 0.14, h * 0.04, w * 0.72, h * 0.32); vt(g, b.title, w / 2, h * 0.055, `600 ${w * 0.52}px ${SERIF}`, '#2a1a05') },
  (g, w, h, L, b) => { const F = foil(g, 'gold', w, h, 0.9); g.fillStyle = F; g.globalAlpha = 0.5; for (let j = 0; j < 14; j++) { const a = Math.PI + (j / 13) * Math.PI; g.beginPath(); g.moveTo(w / 2, h * 0.92); g.lineTo(w / 2 + w * 1.2 * C(a - 0.08), h * 0.92 + w * 1.2 * S(a - 0.08)); g.lineTo(w / 2 + w * 1.2 * C(a + 0.08), h * 0.92 + w * 1.2 * S(a + 0.08)); g.fill() } g.globalAlpha = 1; vt(g, b.title, w / 2, h * 0.06, `600 ${w * 0.62}px ${SERIF}`, "#fff2c6") },
  (g, w, h, L, b) => {
    b.title.split(' ').forEach((word, i) => vt(g, word, w * (.71 - .42*i), h * .06, '600 44px ' + SERIF, L.ink))
    g.lineWidth = 3
    g.strokeStyle = L.ink
    for (const x of [.24,.5,.76]) circ(g, x*w, h*.87, 7)
  },
  (g, w, h, L, b) => { g.fillStyle = 'rgba(243,227,184,.8)'; for (let j = 0; j < 3; j++) { const y = h * 0.62 + j * w * 0.9; g.beginPath(); g.moveTo(w * 0.25, y + w * 0.7); g.lineTo(w * 0.25, y + w * 0.3); g.arc(w / 2, y + w * 0.3, w * 0.25, Math.PI, 0); g.lineTo(w * 0.75, y + w * 0.7); g.fill() } vt(g, b.title, w / 2, h * 0.06, `600 ${w * 0.57}px ${SERIF}`, L.ink) },
  (g, w, h, L, b) => { const F = foil(g, 'gold', w, h, 0.9); g.strokeStyle = g.fillStyle = F; g.lineWidth = 2; circ(g, w / 2, h * 0.88, w * 0.3); circ(g, w / 2, h * 0.88, w * 0.2); star(g, w / 2, h * 0.88, w * 0.14, w * 0.06); vt(g, b.title, w / 2, h * 0.06, `650 ${w * 0.46}px ${SERIF}`, "#ffedbb") },
  (g, w, h, L, b) => { const F = foil(g, 'copper', w, h, 0.9); g.fillStyle = F; g.beginPath(); g.moveTo(w * 0.15, h * 0.9); g.lineTo(w * 0.85, h * 0.86); g.lineTo(w * 0.35, h * 0.94); g.closePath(); g.fill(); vt(g, b.title.toUpperCase(), w / 2, h * 0.06, `700 ${w * 0.59}px ${MONO}`, "#ffedbb") },
]
const spineStamp = (g,w,h,L,b,i,mask) => {
  SPINE[i](g, w, h, L, b)
  const gold = mask ? '#fff' : gilt(g,w,h)
  for (const y of [h*.029,h*.953]) {
    g.fillStyle = mask ? '#353535' : '#0c03088f'
    g.fillRect(0,y-2,w,13)
    g.fillStyle = gold
    g.fillRect(0,y,w,4)
    g.fillRect(0,y+8,w,1.75)
  }
}
const spine = (L, b, i, w, h) => tex(w, h, (g, w, h) => {
  g.fillStyle = L.c
  g.fillRect(0,0,w,h)
  finishes.grain(g,w,h)
  spineStamp(g,w,h,L,b,i,false)
  g.fillStyle = lin(g,h*.87,h,'#0c040000','#0c040080')
  g.fillRect(0,h*.87,w,h*.13)
  const sh = g.createLinearGradient(0, 0, w, 0); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.32, 'rgba(255,255,255,.08)'); sh.addColorStop(0.62, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(0, 0, w, h)
  const v = g.createLinearGradient(0, 0, w, 0); v.addColorStop(0, 'rgba(0,0,0,.38)'); v.addColorStop(0.14, 'rgba(0,0,0,0)'); v.addColorStop(0.86, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.38)'); g.fillStyle = v; g.fillRect(0, 0, w, h)
}, 2)
const endpaper = book => tex(512, 768, g => {
  g.fillStyle = book.color
  g.fillRect(0, 0, 512, 768)
  g.strokeStyle = '#dbbd84'
  g.lineWidth = 3
  g.strokeRect(24, 24, 464, 720)
  g.fillStyle = '#fff3d9'
  g.font = '600 52px ' + SERIF
  g.fillText('Contents', 52, 134)
  pages[book.id].forEach(([title, sub], i) => {
    const y = 224 + i * Math.min(106, 398 / (pages[book.id].length - 1))
    g.font = '600 24px ' + MONO
    g.fillStyle = '#ffda91'
    g.fillText('0' + (i + 1), 52, y)
    g.font = '500 34px ' + SERIF
    g.fillStyle = '#fff3d9'
    g.fillText(['arena','certs'].includes(book.id) ? sub : title, 108, y, 350)
    g.fillRect(52, y + 29, 406, 1)
  })
  g.font = '600 24px ' + MONO
  g.fillText('SAKTHIVEL V', 52, 686)
}, 1)
const pageTex = (n, book) => {
  const index = Math.floor(n / 2)
  const imagePath = pages[book.id][index][4]?.src
  let image
  const logos = []
  // Allocate the printed leaves and fetch their media only when this book is opened.
  const texture = tex(512, 768, g => printPage(g, book, index, n % 2 === 0, image, logos), 0)
  function load(src, assign) {
    const media = new Image()
    media.decoding = 'async'
    media.onload = () => {
      assign(media)
      if (!texture.image.width) return
      imageRevision++
      texture.userData.draw(texture.userData.g)
      texture.needsUpdate = true
      wake()
    }
    media.src = src
  }
  texture.userData.prepare = () => {
    texture.userData.prepare = null
    if (n % 2 === 0) return
    if (book.id === 'competitive') {
      const names = index ? [pages.competitive[index][0]] : platforms
      names.forEach((name, i) => load(logoPath(name), icon => { logos[i] = icon }))
    }
    if (imagePath) load(imagePath, photo => { image = photo })
  }
  return texture
}
const mat = (map, color, surface = finishes.vellum) =>
  new THREE.MeshStandardMaterial({ map, color:map ? 0xffffff : color, ...surface })
const PAGE = 0xf1ede2
const edge = tex(128, 128, (g, w, h) => {
  g.fillStyle = '#efe8d6'; g.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(80,60,30,${0.05 + r(y) * 0.1})`; g.fillRect(0, y, w, 1) }
}, 1)
const edgeMat = () => mat(edge)
const SL = D - 0.06
const volumes = new THREE.Group()
scene.add(volumes)
const books = BOOKS.map((b, i) => {
  const L = LOOK[i], t = TH[i], h = HS[i], N = pages[b.id].length - 1, g = new THREE.Group(), c = new THREE.Color(L.c)
  const sp = spine(L, b, i, Math.round(t * 250), 750), cv = cover(b, i)
  // Trilinear sampling keeps type stable as a cover rolls out of view.
  sp.minFilter = cv.minFilter = THREE.LinearMipmapLinearFilter
  const spineRelief = finishes.binding(sp.userData.w,750,(g,w,h)=>spineStamp(g,w,h,L,b,i,true))
  const coverRelief = finishes.binding(512,768,(g,w,h)=>tooling(g,w,h,b,i,true),.625)
  const paper = endpaper(b)
  const leaves = Array.from({length: 2*N+1}, (_,j) => pageTex(j+1,b))
  const body = new THREE.Mesh(new RoundedBoxGeometry(t, h, D, 2, .05), [mat(leaves[2 * N]), mat(null, c), edgeMat(), mat(sp,null,spineRelief), edgeMat()])
  const faces = body.geometry.groups
  faces[2].count += faces[3].count
  faces.splice(3,1)
  faces[3].materialIndex = 3
  faces[4].materialIndex = 4
  const pivot = new THREE.Group(); pivot.position.set(t / 2 + N * 0.014 + CT / 2, 0, D / 2)
  const plate = new THREE.Mesh(new RoundedBoxGeometry(CT, h + 0.06, D + 0.04, 2, 0.02), [mat(cv,null,coverRelief), mat(paper), mat(null, c)])
  // The four narrow faces have the same finish. Submit them as one draw.
  const groups = plate.geometry.groups
  groups[2].count += groups.splice(3).reduce((count, face) => count + face.count, 0)
  plate.position.set(0, 0, -(D + 0.04) / 2)
  pivot.add(plate); g.add(body, pivot)
  // A closed book needs just one solid page block behind the cover.
  const block = new THREE.Mesh(new THREE.BoxGeometry(.014 * N + .004, h - .08, SL), mat(null,c))
  block.position.x = t / 2 + .007 * N
  g.add(block)
  const sheets = []
  for (let k = 0; k < N; k++) {
    const sq = new THREE.Group(); sq.position.set(0, 0, D / 2)
    const sg = new THREE.BoxGeometry(0.01, h - 0.08, SL, 1, 1, 16); sg.translate(0, 0, -SL / 2); sg.userData.base = sg.attributes.position.array.slice()
    const sm = new THREE.Mesh(sg, [mat(leaves[2 * k]), mat(leaves[2 * k + 1]), mat(null, PAGE), mat(null, PAGE), mat(null, c), mat(null, PAGE)])
    sm.frustumCulled = false; sq.add(sm); g.add(sq); sheets.push({ sp: sq, a: 0, sm, ra: -9 })
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true })
  const mats = []; g.traverse((o) => o.isMesh && mats.push(...[o.material].flat()))
  volumes.add(g)
  return { g, pivot, block, contact:footprint(true,volumes), mats, t, h, N, sheets, sp, print: [paper,...leaves], inside: [plate.material[1], body.material[0]], covT: cv,
    x:0, weight:+(i === focus), velocity:0, f:+(i === focus) }
})
volumes.traverse(part => part.layers.enable(1))
// pages bend while turning: the free edge trails the spine, then catches up
function bendSheet(sh, A) {
  if (Math.abs(sh.a - sh.ra) < 0.0004) return
  sh.ra = sh.a
  const g = sh.sm.geometry, p = g.attributes.position, b = g.userData.base
  const lag = 0.45 * Math.sin(Math.PI * clamp(sh.a, 0, 1))
  for (let i = 0; i < p.count; i++) {
    const x0 = b[i * 3], y0 = b[i * 3 + 1], rr = -b[i * 3 + 2], th = A * (sh.a - lag * (rr / SL) * .42), c = Math.cos(th), n = Math.sin(th)
    p.setXYZ(i, x0 * c - rr * n, y0, -x0 * n - rr * c)
  }
  p.needsUpdate = true; g.computeVertexNormals()
}
const SHELF_W = books.reduce((a, o) => a + o.t + GAP, 0) + D - 0.4, SHELF_C = SHELF_W / 2

/* ---------- room: wall, lamp light, switch, props ---------- */
const PR = []
// The equivalent keyboard buttons below provide the names for the canvas targets.
const tip = document.createElement('div')
tip.id = 'tip'
$('#app').append(tip)
const prop = (o, draw, w, h, q = 1.75) => {
  const t = tex(256, Math.round((256 * h) / w), (g, a, b) => { g.clearRect(0, 0, a, b); draw(g, a, b) }, q)
  t.generateMipmaps = false; t.minFilter = THREE.LinearFilter
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }))
  scene.add(m)
  const p = { ...o, m, t, dirty:false }
  PR.push(p)
  return p
}
// Simple pick planes keep small or articulated objects easy to activate.
const objectTarget = (options,w,h) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({visible:false}))
  scene.add(m)
  const target = {...options,m}
  PR.push(target)
  return target
}
const lg = (g, x0, y0, x1, y1, ...c) => { const q = g.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q }
const WALLH = ['#fff3db', '#ecc9c2', '#c9d4ea', '#ecdcae', '#d9c4de', '#c6ded1', '#bddbe0', '#e0c7b0', '#cfcfd4']
const WALLC = WALLH.map((c) => new THREE.Color(c))
// Keep each book's hue subdued so the light shelf text stays legible.
const WALL_DARK = ['#403629', '#492b32', '#273754', '#443818', '#412c49', '#203e33', '#193d47', '#483020', '#34343c']
const WALLD_C = WALL_DARK.map((c) => new THREE.Color(c))
const plaster = plasterWall(scene,finishes,SHELF_C)
const renderShelf = shelfRenderer(renderer,scene,cam,plaster,volumes)

const frameDraw = (page) => {
  const photo = new Image()
  photo.onload = () => {
    const frame = page === 0 ? javaFrame : nvidiaFrame
    frame.dirty = true
    imageRevision++
    wake()
  }
  photo.src = certificates[page][3]
  return (g, w, h) => {
    g.save()
    g.shadowOffsetX = 5
    g.shadowOffsetY = 8
    g.shadowBlur = 11
    g.shadowColor = '#110800b0'
    g.fillStyle = lg(g, 0, 0, w, h, '#65401e','#ebb968','#916227','#523014','#c19550')
    g.fillRect(0, 0, w - 8, h - 10)
    g.restore()
    g.strokeStyle = '#edc77a'
    g.lineWidth = 2
    g.strokeRect(5,5,w-18,h-20)
    g.fillStyle = '#4e2f12'
    g.fillRect(9, 9, w - 26, h - 28)
    g.fillStyle = '#fffcf4'; g.fillRect(15,15,w-36,h-38)
    if (photo.naturalWidth) {
      const scale = Math.min((w-42)/photo.naturalWidth, (h-44)/photo.naturalHeight)
      const width = photo.naturalWidth * scale, height = photo.naturalHeight * scale
      g.drawImage(photo, (w-6-width)/2, (h-8-height)/2, width, height)
    }
  }
}
const B0 = -1.5

const musicProp = objectTarget({side:0, y:B0+.65, z:-.5, tip:'Gramophone', go:() => $('#gramophone').click()}, 1.36,1.38)
const plantProp = objectTarget({ side: 0, y: B0 + 0.74, z: -0.5, go: () => setFocus(0), tip: 'About me' }, 1,1.45)
const trophyProp = objectTarget({ side: 0, y: B0 + 0.48, z: -0.5, go: () => { setFocus(4); openBook() }, tip: '1st place, RRR Contest: open Arena' }, .75,.92)
const cupProp = objectTarget({ side: 1, y: B0 + 0.38, z: -0.5, go: () => setFocus(BOOKS.findIndex(book => book.id === 'contact')), tip: 'Chai? Say hello' }, .84,.72)
const LAMP = objectTarget({ side: 1, y: B0 + 0.67, z: -0.5, go: () => setLamp(!lampOn), tip: 'Toggle the lamp' }, 1.1,1.34)
const clockProp = objectTarget({ side: 1, y: 1.12, z: -2.2, clock: true, go: () => setFocus(BOOKS.findIndex(book => book.id === 'contact')), tip: 'Coimbatore time (IST)' }, 1.1,1.1)
const setLamp = v => {
  lampOn = v
  LAMP.button.setAttribute('aria-pressed',String(v))
  wake()
}
// certificates
const javaFrame = prop({ side: 0, y: 0.88, z: -2.2, go: () => { setFocus(BOOKS.findIndex(book => book.id === 'certs')); openBook() }, tip: 'Certifications' }, frameDraw(0), 1.25, .96, 3)
const nvidiaFrame = prop({ side: 0, y: 0.88, z: -2.2, go: () => { setFocus(BOOKS.findIndex(book => book.id === 'certs')); openBook(); turn(1) }, tip: 'Certifications' }, frameDraw(1), 1.02, .91, 3)
// the wall switch: lights off = dark mode
const SW = { t: 0 }
const SWP = prop({ side: 1, y: 0.67, z: -2.3, go: toggleTheme, label: 'Room lights switch (toggles dark mode)', tip: 'Turn the lights off' }, (g, w, h) => {
  const p = SW.t, cx = w / 2, x = 12, y = 10, W = w - 24, H = h - 26
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.roundRect(x + 4, y + 8, W, H, 20); g.fill()
  g.fillStyle = lg(g, x, y, x + W, y + H, '#fffdf4', '#e6e0cf'); g.beginPath(); g.roundRect(x, y, W, H, 20); g.fill()
  g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3; g.beginPath(); g.roundRect(x + 3, y + 3, W - 6, H - 6, 17); g.stroke()
  g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x, y, W, H, 20); g.stroke()
  for (const [sy, a] of [[y + 34, 0.5], [y + H - 34, -0.35]]) {
    const q = g.createRadialGradient(cx - 3, sy - 3, 1, cx, sy, 11); q.addColorStop(0, '#ffffff'); q.addColorStop(1, '#a9a595')
    g.fillStyle = q; g.beginPath(); g.arc(cx, sy, 10, 0, TAU); g.fill()
    g.strokeStyle = 'rgba(60,55,45,.75)'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - 7 * C(a), sy - 7 * S(a)); g.lineTo(cx + 7 * C(a), sy + 7 * S(a)); g.stroke()
  }
  const rw = W * 0.5, rh = H * 0.42, rx = cx - rw / 2, ry = y + H / 2 - rh / 2
  g.fillStyle = '#c4bda8'; g.beginPath(); g.roundRect(rx - 6, ry - 6, rw + 12, rh + 12, 14); g.fill()
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.roundRect(rx, ry, rw, rh, 10); g.fill()
  const piv = ry + rh / 2 + (p - 0.5) * 10
  g.save(); g.beginPath(); g.roundRect(rx + 2, ry + 2, rw - 4, rh - 4, 9); g.clip()
  g.fillStyle = lg(g, rx, 0, rx + rw, 0, '#e5dfce', '#fffef8', '#ded7c5'); g.fillRect(rx, ry, rw, rh)
  g.fillStyle = `rgba(255,255,255,${0.7 * (1 - p)})`; g.fillRect(rx, ry, rw, piv - ry)
  g.fillStyle = `rgba(0,0,0,${0.22 * p})`; g.fillRect(rx, ry, rw, piv - ry)
  g.fillStyle = `rgba(255,255,255,${0.7 * p})`; g.fillRect(rx, piv, rw, ry + rh - piv)
  g.fillStyle = `rgba(0,0,0,${0.22 * (1 - p)})`; g.fillRect(rx, piv, rw, ry + rh - piv)
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(rx, piv - 1, rw, 2)
  g.restore()
  g.fillStyle = 'rgba(60,55,45,.55)'; g.font = `11px ${MONO}`; g.textAlign = 'center'; g.fillText('LIGHTS', cx, y + H - 66)
}, 0.52, 0.8, 2)

const pn = document.createElement('nav'); pn.className = 'sr-only'; pn.setAttribute('aria-label', 'Shelf objects')
PR.forEach(o => {
  const action = o.go
  const cue = o.clock ? 'clock' : /Chai/.test(o.tip) ? 'cup' : /Contest|Certifications/.test(o.tip) ? 'award' : /About/.test(o.tip) ? 'plant' : 'click'
  o.go = () => { play(cue); action() }
})
for (const o of PR) {
  if (o === musicProp) continue
  const button = document.createElement('button')
  button.textContent = o.label || (o.tip === 'Certifications' ? 'Certificate frame ' + (o === javaFrame ? 'Java' : 'Deep Learning') : o.tip)
  button.onclick = o.go
  o.button = button
  pn.append(button)
}
document.body.append(pn)

/* ---------- 2D overlay pieces ---------- */
const TINT = ['#17261f', '#3b1015', '#0e1730', '#3d2a0c', '#2a1027', '#0a2723', '#0c2a31', '#3a2010', '#131316']
const applyTint = () => {
  const wallColor = dark ? WALL_DARK[focus] : WALLH[focus]
  document.body.style.setProperty('--tint', TINT[focus])
  document.body.style.setProperty('--wallc', wallColor)
  syncThemeColor()
}
const TABS = $('#tabs')
TABS.innerHTML = BOOKS.map((b, i) => `<button data-i="${i}">${b.title}</button>`).join('')
TABS.onclick = (e) => { const i = e.target.dataset.i; if (i !== undefined) setFocus(+i) }
function fit() {
  ;[...TABS.children].forEach((e, i) => { e.classList.toggle('on', i === focus); e.setAttribute('aria-current', i === focus ? 'true' : 'false') })
  TABS.children[focus].scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduce || !previousFrame ? 'instant' : 'smooth' })
  const selected = BOOKS[focus]
  $('#ob').textContent = selected.id === 'competitive' ? 'Open book' : 'Open ' + selected.title
  $('#ob').setAttribute('aria-label', selected.id === 'competitive' ? 'Open book, ' + selected.title : $('#ob').textContent)
}
const setFocus = (i) => {
  const next = clamp(i, 0, BOOKS.length - 1)
  if (next === focus && pg === 0) return
  if (next !== focus) play('slide')
  focus = next
  pg = 0
  hover = -1
  pm = null
  tip.style.opacity = 0
  spin.tx = 0
  spin.ty = Math.round(spin.y / TAU) * TAU
  applyTint()
  fit()
  updateFlip()
  if (open) renderPanel()
}
function updateFlip() {
  wake()
  refreshPrint()
  const n = books[focus].N
  document.body.classList.toggle('pages', open && n > 0)
  $('#fp').disabled = pg === 0
  $('#fn').disabled = pg === n
  $('#fl').textContent = `${BOOKS[focus].id === 'projects' ? 'Project' : 'Page'} ${pg + 1} of ${n + 1}`
}
const reader = $('#read')
$('#fl').onclick = () => enlarge(reader, BOOKS[focus], pg)
reader.onclick = e => {
  if (e.target.hasAttribute('data-close')) reader.close()
  if (e.target.dataset.step) turn(Number(e.target.dataset.step))
}
function turn(d) {
  const next = clamp(pg + d, 0, books[focus].N)
  if (pg === next) return
  pg = next
  $('#panel').style.setProperty('--turn', d < 0 ? '-16px' : '16px')
  play('page')
  updateFlip()
  const id = BOOKS[focus].id
  if (id === 'projects') showProject()
  else if (id === 'arena') {
    const panel = $('#panel')
    const result = panel.querySelectorAll('.result')[pg - 1]
    const top = result ? panel.scrollTop + result.getBoundingClientRect().top - panel.getBoundingClientRect().top - 16 : 0
    panel.scrollTo({top,behavior:reduce ? 'instant' : 'smooth'})
  } else {
    const summary = $('#summary')
    const [title, sub, detail, note, media] = pages[BOOKS[focus].id][pg]
    summary.hidden = pg === 0
    summary.innerHTML = `<strong>${title}</strong><p>${sub}</p><p>${detail}</p><p>${note}</p>${media && id === 'certs' ? certificateLink(media.src, sub) : ''}`
    if (flatReader.matches) $('#panel').scrollTop = 0
  }
  if (!reduce && flatReader.matches && id !== 'arena' && id !== 'projects') {
    $('#pg').animate([{opacity:.55, transform:'perspective(900px) rotateY(' + (d < 0 ? -7 : 7) + 'deg) translateX(var(--turn))'},
      {opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.22,.65,.24,1)'})
  }
  if (reader.open) enlarge(reader, BOOKS[focus], pg)
}
const step = (d) => setFocus(focus + d)

let preparedPanel = -1
function renderPanel() {
  const b = BOOKS[focus], P = $('#panel')
  P.style.setProperty('--turn', focus < Number(P.dataset.book) ? '-16px' : '16px')
  P.dataset.book = focus
  P.innerHTML = `<div class="run"><span>Book</span><span>${focus + 1} / ${BOOKS.length}</span></div><h2 class="head">${b.title}</h2>${['projects', 'arena'].includes(b.id) ? "" : '<section id="summary" hidden></section>'}<div id="pg">${html[b.id]()}</div>`
  P.scrollTo({top:0, behavior:'instant'})
  if (b.id === 'projects') showProject()
}
function showProject() {
  const panel = $('#panel')
  panel.querySelectorAll('article').forEach((article, i) => { article.hidden = i !== pg })
  panel.scrollTo({top:0, behavior:'instant'})
}
$('#panel').addEventListener('click', e => {
  const button = e.target.closest('[data-p]')
  if (!button) return
  turn(Number(button.dataset.p) - pg)
  $('#panel article:not([hidden]) [aria-current="true"]').focus({ preventScroll: true })
})
$('#prev').onclick = () => setFocus((focus + BOOKS.length - 1) % BOOKS.length)
$('#next').onclick = () => setFocus((focus + 1) % BOOKS.length)
let closingPanel
function openBook() {
  if (open || quick) return
  closingPanel?.cancel()
  $('#panel').inert = false
  play('open')
  tip.style.opacity = 0
  pg = 0
  if (preparedPanel !== focus) renderPanel()
  preparedPanel = -1
  open = true
  document.body.classList.add('open')
  $('#back').hidden = false
  updateFlip()
  $('#panel').classList.add('show')
  playerLayout = 'toolbar'
  placePlayer(null)
  
}
function closeBook() {
  const restoreFocus = open && !quick
  const panel = $('#panel')
  panel.inert = true
  closingPanel?.cancel()
  if (restoreFocus && !reduce) {
    // Keep the reading panel's bounds and palette through the exit, even as
    // the toolbar changes back to its shelf layout. Focus returns immediately.
    const css = getComputedStyle(panel)
    const bounds = {visibility:'visible',width:css.width,height:css.height,top:css.top,left:css.left,
      color:css.color,backgroundColor:css.backgroundColor,padding:css.padding}
    closingPanel = panel.animate([
      {...bounds,opacity:1,transform:'none'},
      {...bounds,opacity:0,transform:'translate3d(0,14px,0) scale(.97)'}
    ],{duration:230,easing:'cubic-bezier(.4,0,.6,1)'})
  }
  if (open) play('close')
  open = false; spin.tx = 0; spin.ty = Math.round(spin.y / TAU) * TAU; document.body.classList.remove('open'); $('#back').hidden = true; $('#panel').classList.remove('show'); pg = 0; updateFlip()
  if (restoreFocus) $('#ob').focus({ preventScroll:true })
}
function toggleQuick() {
  play('page')
  tip.style.opacity = 0
  pm = null
  quick = !quick
  if (quick) {
    spin.p = openT = 0
    playerLayout = 'toolbar'
    placePlayer(null)
    closeBook()
    if (!$('#quick').firstElementChild) $('#quick').innerHTML = quickView()
  }
  $('#quick').hidden = !quick
  if (quick) $('#quick').scrollTop = 0
  document.body.classList.toggle('qv', quick)
  syncThemeColor()
  $('#qv span').textContent = quick ? 'Back to shelf' : 'Quick view'
}
$('#ob').onclick = openBook
$('#back').onclick = closeBook
$('#qv').onclick = toggleQuick
$('#fp').onclick = () => turn(-1)
$('#fn').onclick = () => turn(1)

/* ---------- theme: the wall switch, the header button and the D key all do the same thing ---------- */
const setShelfTheme = (v) => {
  dark = v
  // Match the wall to the foreground immediately, even when Quick View pauses the renderer.
  plaster.color.copy(dark ? WALLD_C[focus] : WALLC[focus])
  sun.color.set(dark ? 0xc4d6ff : 0xffdfb0)
  skylight.color.set(dark ? 0xffe2c2 : 0xfff3de)
  skylight.groundColor.set(dark ? 0x865d51 : 0xb68765)
  for (const prop of [SWP,javaFrame,nvidiaFrame]) prop.m.material.color.set(dark ? 0xa9a2a1 : 0xfff7ec)
  setLamp(v)
  SWP.button.setAttribute('aria-pressed',String(v))
  SWP.tip = v ? 'Turn the lights on' : 'Turn the lights off'
  applyTint()
}

/* ---------- input ---------- */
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
const tipShow = (pi, e) => { if (pi < 0) { tip.style.opacity = 0; return } tip.textContent = PR[pi].tip; tip.style.left = Math.max(8, Math.min(e.clientX / uiScale + 14, innerWidth / uiScale - tip.offsetWidth - 8)) + 'px'; tip.style.top = e.clientY / uiScale + 14 + 'px'; tip.style.opacity = 1 }
const cv = renderer.domElement
cv.style.touchAction = 'none'
let down = null, acc = 0, lastW = 0, lastWheelEvent = 0, pm = null
let sliding = false
function dragShelf(e) {
  const dx = down.x - e.clientX
  if (!down.horizontal && (Math.abs(dx) < 6 || Math.abs(dx) <= Math.abs(e.clientY-down.y))) return
  down.horizontal = true
  down.moved = true
  hover = -1
  pm = null
  tip.style.opacity = 0
  const elapsed = e.timeStamp - down.time
  if (elapsed > 0) {
    const speed = (down.lx - e.clientX) / elapsed
    down.velocity += (speed - down.velocity) * Math.min(1,elapsed/32)
  }
  down.time = e.timeStamp
  down.position = clamp(down.origin + dx / down.stride,0,books.length-1)
  const nearest = Math.round(down.position)
  if (nearest !== focus) setFocus(nearest)
}
cv.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0 || quick) return
  cv.setPointerCapture(e.pointerId)
  down = { id:e.pointerId, x:e.clientX, y:e.clientY, lx:e.clientX, ly:e.clientY, moved:false,
    origin:focus, time:e.timeStamp, velocity:0, stride:clamp(innerWidth*.15,110,174) }
  spin.v = 0
  wake()
})
cv.addEventListener('pointerleave', () => { pm = null; hover = -1; tip.style.opacity = 0; wake() })
cv.addEventListener('lostpointercapture', e => {
  if (down?.id !== e.pointerId) return
  down = null; pm = null; hover = -1; wake()
})
addEventListener('pointermove', (e) => {
  if (!e.isPrimary || (down && down.id !== e.pointerId)) return
  if (down || (!open && e.target === cv)) wake()
  if (down) {
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) down.moved = true
    if (open && down.moved) { spin.ty += (spin.v = (e.clientX - down.lx) * 0.01); spin.tx = clamp(spin.tx + (e.clientY - down.ly) * 0.006, -0.45, 0.45) }
    if (!open && !quick) dragShelf(e)
    down.lx = e.clientX; down.ly = e.clientY
  } else if (e.target === cv && !sliding) pm = e
})
addEventListener('pointerup', (e) => {
  if (!down || down.id !== e.pointerId) return
  wake()
  if (!open && !quick) {
    if (e.clientX !== down.lx) dragShelf(e)
    // A short flick can finish a turn. A slow drag settles on the closest book.
    if (down.horizontal && e.timeStamp-down.time < 90 && Math.abs(e.clientX-down.x) > 18) {
      const travel = clamp(down.velocity*95/down.stride,-.38,.38)
      setFocus(Math.round(down.position+travel))
    }
  }
  if (down.moved && open && !reduce) spin.ty += (spin.v || 0) * 12
  if (!down.moved && !quick) {
    if (open) { if (books[focus].N && C(spin.y) > 0.5 && pickFocus(e)) turn(e.clientX > spineX() ? 1 : -1) }
    else { const pi = propAt(e); if (pi >= 0) PR[pi].go(); else { const i = pick(e); if (i === focus) openBook(); else if (i >= 0) setFocus(i) } }
  }
  down = null
})
addEventListener('wheel', (e) => {
  if (open || quick || document.body.classList.contains('reader') || e.target.closest?.('#record-controls, #tabs')) return
  const now = e.timeStamp
  const delta = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 18 : 1)
  if (now-lastWheelEvent > 160 || acc*delta < 0) acc = 0
  lastWheelEvent = now
  acc += delta
  if (Math.abs(acc) >= 50 && (!lastW || now-lastW > 160)) {
    step(Math.sign(acc))
    acc = 0
    lastW = now
  }
}, { passive: true })
addEventListener('keydown', (e) => {
  if (document.body.classList.contains('reader') || e.metaKey || e.ctrlKey || e.altKey) return
  const k = e.key
  if (k === 'Escape') {
    tip.style.opacity = 0
    pm = null
  }
  if (reader.open) {
    if (k === 'ArrowRight') turn(1)
    if (k === 'ArrowLeft') turn(-1)
    return
  }
  if (k === 'Escape') return open ? closeBook() : quick && toggleQuick()
  if (window.singleKeyShortcuts === false && k.length === 1) return
  if (e.repeat && ['q','d'].includes(k.toLowerCase())) return
  if (k.toLowerCase() === 'q') return toggleQuick()
  if (k.toLowerCase() === 'd') return toggleTheme()
  if (quick) return
  if (open && books[focus].N && (k === 'ArrowRight' || k === 'ArrowLeft')) { const d = k === 'ArrowRight' ? 1 : -1, n = pg + d; if (n < 0 || n > books[focus].N) return step(d); return turn(d) }
  if (k === 'ArrowRight') step(1)
  else if (k === 'ArrowLeft') step(-1)
  else if (k === 'Enter' && !open && document.activeElement === document.body) openBook()
  else if (+k >= 1 && +k <= BOOKS.length) setFocus(+k - 1)
})

let readingBuffer = false
function sizeBuffer(reading = open && !flatReader.matches) {
  readingBuffer = reading
  const w = innerWidth, h = innerHeight
  // Bound fill rate independently of CSS size, especially on high-DPI phones.
  const pixels = reading ? (compactGPU ? 3_200_000 : 6_200_000) : (compactGPU ? 1_600_000 : 3_600_000)
  const target = clamp(devicePixelRatio, reading ? 2 : compactGPU ? 1.25 : 1.65, 2.25)
  const ratio = Math.min(Math.min(target, Math.sqrt(pixels / (w*h))) * (reading ? 1 : quality),
    Math.min(maxBuffer,maxViewport[0],7680)/w, Math.min(maxBuffer,maxViewport[1],7680)/h)
  if (cv.width !== Math.floor(w * ratio) || cv.height !== Math.floor(h * ratio)) renderer.setDrawingBufferSize(w, h, ratio)
  uiScale = Math.max(1, Math.min(w/1760, h/990))
  document.documentElement.style.setProperty('--ui-scale', uiScale)
}

// Print the current spread first. Prepare its neighbours one face per idle
// callback, retaining both sides of a turning leaf until it has settled.
let printJob = 0
function refreshPrint() {
  const job = ++printJob
  if (!open && !quick) {
    // Lay out the selected chapter offscreen after the shelf settles. Avoid
    // parsing the article gallery and decoding its first image on the tap.
    setTimeout(() => {
      if (job !== printJob || document.hidden || quick || open || down || sliding) return
      renderPanel()
      preparedPanel = focus
      const first = $('#pg article:not([hidden]) .capture img')
      if (first) {
        first.loading = 'eager'
        first.decode().catch(() => {})
      }
    },700)
  }
  if (flatReader.matches || quick) return
  const book = books[focus], page = open ? pg : 0
  const scale = clamp(Math.ceil(innerHeight * 3.12 / vh / 384), 2, 3)
  const prepare = texture => {
    texture.userData.prepare?.()
    texture.userData.resize(scale)
  }
  const queue = []
  for (const index of [page,page+1,page-1]) {
    if (index < 0 || index > book.N) continue
    for (const texture of book.print.slice(index*2,index*2+2)) {
      if (open && index === page) prepare(texture)
      else queue.push(texture)
    }
  }
  function warm() {
    if (job !== printJob || books[focus] !== book || quick || document.hidden) return
    const texture = queue.shift()
    if (texture) {
      prepare(texture)
      renderer.initTexture(texture)
      schedulePrint()
      return
    }
    for (const other of books) other.print.forEach((t,j) => {
      if (t.image.width && (other !== book || Math.abs((j >> 1)-page) > 1)) t.userData.resize(0)
    })
  }
  function schedulePrint() {
    if (window.requestIdleCallback) window.requestIdleCallback(warm,{timeout:250})
    else setTimeout(warm,32)
  }
  setTimeout(() => { if (job === printJob) schedulePrint() },open ? 520 : 660)
}
let shelfOffset = 24
function size() {
  previousFrame = ''
  sizeBuffer()
  aspect = innerWidth / innerHeight
  cam.aspect = aspect; cam.updateProjectionMatrix()
  const Hh = innerHeight / uiScale
  // Keep the book cover between the fixed header and the controls in landscape.
  const compact = Hh <= 540
  shelfOffset = compact ? -32 : 24
  const reserved = compact ? 204 : Math.max(396, Hh * .4 + 100)
  const minWidth = innerWidth >= 1100 && aspect > 1.4 ? 11.45 : 6.1
  vh = Math.max(3.12 * Hh / Math.max(Hh - reserved, 64), minWidth / aspect)
  document.documentElement.style.setProperty('--shelf-bottom', Hh / 2 + shelfOffset + 1.64 * Hh / vh + 'px')
  const shelfTop = Hh / 2 + shelfOffset - 1.6 * Hh / vh
  document.documentElement.style.setProperty('--shelf-top', shelfTop + 'px')
  dist = vh / (2 * Math.tan((cam.fov * Math.PI) / 360))
  fit()
  // Allocate shelf prints on viewport changes, never while selecting a book.
  const printHeight = cv.height * 3.12 / vh
  for (const book of books) {
    book.sp.userData.resize(printHeight > 1536 ? 3 : 2)
    book.covT.userData.resize(printHeight > 768 ? 1.5 : 1)
  }
  refreshPrint()
}
let resizing = false
addEventListener('resize', () => {
  if (resizing) return
  resizing = true
  requestAnimationFrame(() => { resizing = false; size(); wake() })
})

/* ---------- main loop ---------- */
const cs = { i: 0, x: 0, y: 0, z: 0 }
const _e = new THREE.Vector3()
const edgeX = (ndc, z) => { _e.set(ndc, 0, 0.5).unproject(cam).sub(cam.position).normalize(); return cam.position.x + _e.x * ((z - cam.position.z) / _e.z) }
// Place each row from the book edge outwards with equal clear gaps.
function arrange(row, available) {
  const room = Math.min(available, 6.5)
  let used = 0, count = 0
  for (const [prop, width] of row) {
    prop.placed = used + width + (count + 2) * .24 <= room
    if (prop.placed) { used += width; count++ }
  }
  const gap = (room - used) / (count + 1)
  let offset = gap
  for (const [prop, width] of row) {
    if (!prop.placed) continue
    prop.offset = offset + width / 2
    offset += width + gap
  }
}
const leftShelf = [[musicProp,1.34],[trophyProp,.86],[plantProp,1.28]]
const rightShelf = [[cupProp,1.03],[LAMP,1.14]]
const leftWall = [[javaFrame,1.25],[nvidiaFrame,1.02]]
const rightWall = [[clockProp,1.14],[SWP,.52]]
function arrangeProps() {
  const space = z => Math.min(-edgeX(-1,z), edgeX(1,z) - SHELF_W)
  musicProp.placed = false
  arrange(hasRecords && innerWidth >= 568 && innerHeight >= 300 ? leftShelf : leftShelf.slice(1), space(-.1))
  arrange(rightShelf, space(-.1))
  // The back wall is further from the camera. Reserve the projected book width.
  const inset = SHELF_C * 2.2 / cam.position.z
  const room = space(-2.2) - inset
  arrange(leftWall, room)
  arrange(rightWall, room)
  for (const [prop] of [...leftWall, ...rightWall]) {
    if (prop.placed) prop.offset += inset
  }
}
// Match the native button to the wooden base and bell in screen coordinates.
let playerLayout = ''
function positionPlayer() {
  const onShelf = !open && !quick && openT < .02 && musicProp.m.visible
  const key = onShelf ? [innerWidth, innerHeight, musicProp.offset, cs.x.toFixed(3)].join('/') : 'toolbar'
  if (key === playerLayout) return
  playerLayout = key
  if (!onShelf) return placePlayer(null)
  const base = new THREE.Vector3(musicProp.m.position.x, ledge.position.y + .07, -.16).project(cam)
  const unit = innerHeight / uiScale / vh * dist / (dist + .16)
  placePlayer({
    x: (1 + base.x) * innerWidth / uiScale / 2,
    y: (1 - base.y) * innerHeight / uiScale / 2,
    unit
  })
}
let previousFrame = '', imageRevision = 0
let last = 0, lastCov = 0, sig0 = -1, frames = 0
let glowA = 0
let pendingFrame = 0, idleTimer = 0, activeUntil = 0
let slowFrames = 0, limited = false, quality = 1
// All bindings share the space of one exposed cover. The weights sum to one,
// even when a second swipe retargets the row halfway through the first turn.
function arrangeBooks(dt) {
  const drag = down?.horizontal && !open && !reduce
  const target = drag ? down.position : focus
  const elapsed = Math.min(dt,drag ? .05 : 1/30)
  const rate = drag ? 85 : 16
  const decay = Math.exp(-rate*elapsed)
  let x = 0
  sliding = false
  for (let i = 0; i < books.length; i++) {
    const o = books[i]
    const goal = Math.max(0,1-Math.abs(i-target))
    const gap = o.weight-goal
    // Exact critically damped response, independent of the display refresh rate.
    const impulse = (drag ? 0 : o.velocity) + rate*gap
    const weight = goal + (gap + elapsed*impulse)*decay
    const speed = (o.velocity-rate*elapsed*impulse)*decay
    if (reduce || (Math.abs(weight-goal) < .001 && Math.abs(speed) < .018)) {
      o.weight = goal
      o.velocity = 0
    } else {
      o.weight = clamp(weight,0,1)
      o.velocity = drag ? 0 : speed
      sliding = true
    }
    o.w = THREE.MathUtils.lerp(o.t+GAP,D+.1,o.weight)
    o.x = x + o.w/2
    x += o.w
    // The projected width of a rotating cover grows faster than its angle.
    o.ry = -Math.PI/2 * o.weight * (.52 + .48*o.weight**3)
  }
  // Different spine thicknesses must not trigger a camera shift mid-swipe.
  for (const book of books) book.x += (SHELF_W-x)/2
  return x
}
function schedule() {
  clearTimeout(idleTimer)
  if (!pendingFrame && !document.hidden && !quick) pendingFrame = requestAnimationFrame(frame)
}
function wake() {
  activeUntil = performance.now() + 1200
  schedule()
}
document.addEventListener('visibilitychange', () => { last = 0; wake() })
motion.addEventListener('change', () => { reduce = motion.matches; previousFrame = ''; wake() })
new MutationObserver(wake).observe($('#record-controls'), {attributes:true, attributeFilter:['hidden']})
// Pause behind Quick view, and resume after the click changes its visibility.
new MutationObserver(wake).observe($('#quick'), {attributes:true,attributeFilter:['hidden']})

function frame(now) {
  pendingFrame = 0
  if (document.body.classList.contains('reader')) return
  if (quick || (open && flatReader.matches)) {
    previousFrame = ''
    spin.p = openT = 0
    last = 0
    playerLayout = 'toolbar'
    placePlayer(null)
    return
  }
  const dt = last ? Math.min((now - last) / 1000, .35) : 1 / 60
  // Avoid queuing expensive transparent passes when the GPU cannot keep up.
  // Ignore initial shader compilation and intentional gaps between idle frames.
  if (last && frames > 2 && !reduce && !sliding && !down?.horizontal) {
    // Only measure full renders. The faster cached frames must not toggle
    // quality back and forth partway through a gesture.
    const budget = now > activeUntil ? .083 : .033
    slowFrames = clamp(slowFrames + (dt > .1 ? 3 : dt > budget ? 1 : -1), 0, 12)
    if (slowFrames >= 6 && quality > .65 && !down && !open && !openT) {
      // Keep the drawing buffer stable during book turns and direct manipulation.
      quality = quality === 1 ? .8 : .65
      sizeBuffer()
      slowFrames = 0
    }
    if (slowFrames > 7) limited = true
    else if (!slowFrames) limited = false
  }
  const k = reduce ? 1 : 1 - Math.exp(-dt * 9)
  last = now
  TM = now / 1000

  frames++
  const wasSliding = sliding
  const x = arrangeBooks(dt)
  const inMotion = sliding || wasSliding || down?.horizontal
  if (inMotion) lastCov = now
  const coverInterval = limited ? 32 : 15
  if (!reduce && !inMotion && !open && openT === 0 && now - lastCov >= coverInterval) {
    lastCov = now
    const texture = books[focus].covT
    const {draw,g,w,h} = texture.userData
    draw(g,w,h)
    texture.needsUpdate = true
  }


  const elapsed = Math.min(dt,.05)
  spin.p = reduce ? +open : clamp((spin.p || 0) + (open ? elapsed / .56 : -elapsed / .46), 0, 1)
  const p = spin.p
  openT = p*p*p*(10+p*(6*p-15))
  if ((p === 1 && !readingBuffer) || (p === 0 && readingBuffer)) sizeBuffer(p === 1)
  const follow = reduce ? 1 : 1 - Math.exp(-dt * 8)
  spin.x += (spin.tx - spin.x) * follow
  spin.y += (spin.ty - spin.y) * follow
  const velocity = clamp((spin.y - (spin.py ?? spin.y)) / Math.max(dt,.001) * .65, -1.5, 1.5)
  spin.w = reduce ? 0 : THREE.MathUtils.damp(spin.w || 0, velocity, 16, dt)
  spin.py = spin.y
  let sig = openT * 7 + spin.x * 3 + spin.y * 5 + x
  if (pm) {
    const e = pm; pm = null
    if (open) cv.style.cursor = books[focus].N && pickFocus(e) ? 'pointer' : 'default'
    else { const pi = propAt(e); hover = pi >= 0 ? -1 : pick(e); cv.style.cursor = hover >= 0 || pi >= 0 ? 'pointer' : 'default'; tipShow(pi, e) }
  }
  books.forEach((o, i) => {
    const f = i === focus
    o.hv = (o.hv || 0) + ((hover === i && !open && !inMotion ? 1 : 0) - (o.hv || 0)) * Math.min(1, k * 1.4)
    o.z = THREE.MathUtils.lerp(-D/2 + o.hv*.42 + (r(i+3)-.5)*.1, .1-(o.t+CT)/2 + o.hv*.12, o.weight)
    o.f = openT ? o.f + ((f ? 1 : 0) - o.f) * k : +f; const fl = openT * o.f
    o.g.position.set(o.x, o.h / 2 - 1.5 + fl * 0.15 + o.hv * 0.16, o.z + fl * 0.5)
    o.contact(o.x, -.92 + .24*o.hv, o.w+.25, 2.34, (1-openT)*(.78-.47*o.hv))
    const sway = reduce || limited ? 0 : S(now/2400)*.05*o.weight*(1-openT)
    o.g.rotation.set(-0.24 * fl + spin.x * fl + o.hv * 0.08, o.ry + 0.34 * fl + spin.y * fl + sway, 0)
    const A = -Math.PI * 0.93, base = o.t / 2, stk = o.N * 0.014
    o.pivot.rotation.y = A * fl - (!open ? o.hv * o.weight * 0.32 : 0) + (f ? (spin.w || 0) * 0.12 * fl : 0)
    o.pivot.position.x = base + stk + CT / 2 - stk * fl
    const showPages = fl > .001
    o.block.visible = !showPages
    for (const side of o.inside) side.visible = showPages && !!side.map.image.width
    o.sheets.forEach((sh, j) => {
      sh.sp.visible = showPages
      if (!showPages) { sh.a = sh.progress = 0; return }
      const turned = f && j < pg
      if (open) sh.progress = reduce ? +turned : clamp((sh.progress || 0) + (turned ? 1 : -1)*elapsed/.46,0,1)
      const t = sh.progress || 0
      sh.a = t*t*(3-2*t)*fl
      for (let side = 0; side < 2; side++) {
        const face = sh.sm.material[side]
        face.visible = !!face.map.image.width
      }
      sh.sp.position.x = base + 0.014 * (o.N - j) - 0.011 + (CT + 0.014 * (2 * j + 1) - 0.014 * o.N) * sh.a
      const b4 = sh.sp.rotation.y; bendSheet(sh, A); { const r0 = sh.sp.rotation.y === b4 ? b4 - (sh.fo || 0) : sh.sp.rotation.y; sh.fo = f && open ? (spin.w || 0) * 0.18 * S(TM * 15 + j * 1.1) * (0.4 + j / (o.N + 1)) : 0; sh.sp.rotation.y = r0 + sh.fo }
      sig += sh.a * (j + 2)
    })
    sig += o.ry * 1.3 + o.z * 2.1 + o.x * 0.7 + o.hv * 4
    const op = o.f + (1 - o.f) * Math.max(0, 1 - openT * 2.2), tr = op < 0.995
    if (o.opacity !== op) {
      o.mats.forEach(m => { m.transparent = tr; m.opacity = op })
      o.opacity = op
    }
    o.g.visible = op > 0.01
  })

  // camera: fixed on the shelf, so the wall and shelf stay perfectly still while books move
  const fx = books[focus].x, wide = aspect > 0.9, visW = vh * aspect, H0 = innerHeight / uiScale, zf = 1 + (wide ? Math.max(0.28, 12 / (vh * aspect) - 1) : 0.5) * openT
  const pw = innerWidth * 0.59
  const spreadX = fx - D / 2 + (wide ? visW * zf * (0.5 - (innerWidth - pw) / 2 / innerWidth) : 0)
  const cy = ((shelfOffset + openT * (65 - shelfOffset)) / H0) * vh * zf - (wide ? 0 : ((openT * Math.max(0, H0 * 0.37 - 40)) / H0) * vh * zf)
  if (!cs.i) { cs.i = 1; cs.b = spreadX }
  const pan = reduce ? 1 : 1 - Math.exp(-dt * 7)
  cs.b += (spreadX - cs.b) * pan
  cs.x = THREE.MathUtils.lerp(SHELF_C,cs.b,openT)
  cs.y = cy
  cs.z = dist * zf
  cam.position.set(cs.x, cs.y, cs.z); cam.lookAt(cs.x, cs.y, 0); cam.updateMatrixWorld()
  sig += cs.x * 3 + cs.y * 2 + cs.z

  // Keep a neutral reading light on the open pages in either theme.
  const palette = dark ? WALLD_C : WALLC
  plaster.color.setRGB(0,0,0)
  books.forEach((o,i) => {
    plaster.color.r += palette[i].r*o.weight
    plaster.color.g += palette[i].g*o.weight
    plaster.color.b += palette[i].b*o.weight
  })
  const midnight = dark ? 1-openT : 0
  sun.intensity = 2.52 - midnight*1.48
  skylight.intensity = 1.92 - midnight*.64
  renderer.toneMappingExposure = 1.06 - midnight*.14
  wall.material.opacity = (.20 + midnight*.04) * (1-openT)
  wall.visible = openT < .99
  furniture.fade(Math.max(0,1-openT*2.5))
  if (openT < .02) arrangeProps()

  // wall switch flips
  const swT = dark ? 1 : 0
  if (Math.abs(SW.t - swT) > 0.003) { SW.t += (swT - SW.t) * Math.max(k, 0.2); SWP.dirty = true } else if (SW.t !== swT) { SW.t = swT; SWP.dirty = true }

  // props: placed relative to the shelf, only repainted when they actually change
  const showP = aspect > 1.1 && !quick && openT < 0.99
  for (const o of PR) {
    const px = o.side ? SHELF_W + (o.offset || 0) : -(o.offset || 0)
    o.m.position.set(px, o.y, o.z)
    const vis = showP && o.placed
    o.m.visible = vis; o.m.material.opacity = 1 - openT
    if (vis && o.dirty) {
      o.dirty = false
      const {draw,g,w,h} = o.t.userData
      draw(g,w,h)
      o.t.needsUpdate = true
    }
  }
  positionPlayer()
  if (cabinet.active) sig += .25
  const power = lampOn && LAMP.m.visible ? (dark ? 1 : .38) : 0
  glowA += (power-glowA) * (reduce ? 1 : k*.45)
  plaster.update(openT,dark,LAMP.m.position,glowA,dark && lampOn && !LAMP.m.visible)

  // shadows are only recomputed while something is actually moving
  if (openT === 0 && (!previousFrame || (!inMotion && Math.abs(sig-sig0) > 1e-4))) {
    renderer.shadowMap.needsUpdate = true
    sig0 = sig
  }
  sun.position.set(cs.x-6.4,6.2,9)
  sun.target.position.set(cs.x,0,-1)
  ledge.position.x = cs.x
  wall.position.x = cs.x
  // A motion-reduced shelf only needs to redraw on input, a loaded page or a clock tick.
  const state = reduce ? [focus, pg, open, dark, lampOn, hover, cabinet.active, cv.width, cv.height, imageRevision,
    Math.round(spin.x*1000), Math.round(spin.y*1000), open ? 0 : Math.floor(Date.now()/1000)].join('/') : ''
  if (!reduce || state !== previousFrame) {
    pfTick(now)
    syncProps(now)
    const cache = !reduce && previousFrame && !renderer.shadowMap.needsUpdate
    const key = cache ? [innerWidth,innerHeight,dark,lampOn,cabinet.active].join('/') : null
    renderShelf(key,inMotion,now,now > activeUntil && !down && !cabinet.active,openT)
    previousFrame = state || 'painted'
  }
  if (reduce || (openT === 1 && !inMotion && now > activeUntil && !down && Math.abs(spin.ty - spin.y) < .001)) {
    last = 0
    if (!open && clockProp.m.visible) idleTimer = setTimeout(schedule, 1000 - Date.now() % 1000)
  } else if (!open && !inMotion && !down && now > activeUntil) {
    // Pace ambient motion separately from direct manipulation on high-refresh screens.
    if (limited) idleTimer = setTimeout(schedule, Math.max(0, 25 - (performance.now() - now)))
    else schedule()
  } else schedule()
}
setShelfThemeHandler(setShelfTheme)
size()
wake()

window.__scenes = SCENES


/* ---------- loose pages that flap when the open book is spun ---------- */
const PF = 8
const pfLeaves = books.map((o) => {
  const paper = new THREE.MeshStandardMaterial({ color:PAGE, ...finishes.vellum })
  const mat = [o.mats[0], paper, paper, paper, paper, paper]
  const out = []
  for (let j = 0; j < PF; j++) {
    const hg = new THREE.Group()
    hg.position.set(o.t / 2 + o.N * 0.014 + 0.012 + j * 0.0035, 0, D / 2)
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.005, o.h - 0.08, D - 0.06), mat)
    leaf.position.z = -(D - 0.06) / 2
    leaf.rotation.z = (j % 2 ? 1 : -1) * 0.004 * j
    hg.add(leaf); hg.visible = false; o.g.add(hg)
    out.push({ hg, a: 0, v: 0 })
  }
  return out
})
let pfPrev = 0, pfTime = performance.now()
const pfTick = (now) => {
  if (document.body.classList.contains('reader')) return
  const dt = Math.min((now - pfTime) / 1000, 0.05) || 0.016
  pfTime = now
  const w = Math.abs(spin.y - pfPrev) / dt
  pfPrev = spin.y
  pfLeaves.forEach((list, i) => {
    const live = i === focus && open && openT > 0.9 && !reduce
    list.forEach((L, j) => {
      if (reduce) { L.a = L.v = 0; L.hg.visible = false; return }
      const f = 0.35 + (0.65 * j) / (PF - 1)
      const tgt = live ? Math.min(2.7, w * 0.16 * f + 0.05 * Math.sin(now * 0.02 + j * 1.7) * Math.min(w, 3)) : 0
      const acc = (45 + j * 9) * (tgt - L.a) - 6.5 * L.v
      L.v += acc * dt; L.a += L.v * dt
      if (L.a < 0) { L.a = 0; if (L.v < 0) L.v = 0 }
      if (L.a > 2.7) { L.a = 2.7; if (L.v > 0) L.v = 0 }
      L.hg.visible = i === focus && L.a > 0.015
      L.hg.rotation.y = -L.a
    })
  })
}

/* ---------- 3D shelf objects, built only when the viewport can display them ---------- */
let syncProps = now => {
  if (PR.some(prop=>prop.m.visible)) {
    syncProps = buildProps()
    syncProps(now)
  }
}
function buildProps() {
  const items = []
  const TWO = Math.PI * 2
  const maxA = maxAnisotropy
  const env = roomProbe(renderer,compactGPU)
  const mats = []
  const M = p => {
    const metal = p.metalness > .6
    const m = new THREE.MeshStandardMaterial({envMap:env,...(metal ? finishes.brushed : {}),...p})
    m.userData.b = m.opacity
    m.userData.reflection = m.envMapIntensity
    mats.push(m)
    return m
  }
  const mkTex = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxA
    const go = () => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true }
    go(); return t
  }
  const glowTex = mkTex(128, 128, (g, w, h) => { const q = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.35, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h) })
  const starTex = mkTex(128, 128, (g, w) => {
    g.translate(w / 2, w / 2)
    for (const an of [0, Math.PI / 2]) { g.save(); g.rotate(an); const q = g.createLinearGradient(-w / 2, 0, w / 2, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(-w / 2, -2, w, 4); g.restore() }
    const q = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.16); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(-w / 2, -w / 2, w, w)
  })
  const spr = (tex, color, add) => new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, opacity: 0, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }))
  const lathe = (pts, mat, seg = 48) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg), mat); m.castShadow = true; return m }

  /* ----- plant ----- */
  const leafGeo = (len, wid, curl) => {
    const n = 10, pos = [], col = [], idx = []
    let y = 0, z = 0
    for (let i = 0; i <= n; i++) {
      const t = i / n, th = curl * t * t, w = wid * Math.sin(Math.PI * Math.pow(t, 0.75)) * (1 - 0.3 * t)
      if (i) { y += Math.cos(th) * len / n; z += Math.sin(th) * len / n }
      const ny = -Math.sin(th), nz = Math.cos(th)
      for (const s of [-1, 0, 1]) {
        const f = s ? w * 0.4 : 0
        pos.push(s * w, y + ny * f, z + nz * f)
        const c = new THREE.Color(0x1d5436).lerp(new THREE.Color(0x66b872), t * 0.9 + (s ? 0 : 0.1)); col.push(c.r, c.g, c.b)
      }
    }
    for (let i = 0; i < n; i++) { const q = i * 3; for (const j of [0, 1]) idx.push(q + j, q + j + 3, q + j + 1, q + j + 1, q + j + 3, q + j + 4) }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    geo.setIndex(idx); geo.computeVertexNormals(); return geo
  }
  const plant = () => {
    const g = new THREE.Group(), leaves = []
    g.add(lathe([[0, 0], [0.17, 0], [0.2, 0.03], [0.3, 0.4], [0.335, 0.43], [0.335, 0.49], [0.29, 0.49], [0.27, 0.44], [0, 0.44]], M({ color: 0xb8643a, roughness: 0.85, side: THREE.DoubleSide })))
    const soil = new THREE.Mesh(new THREE.CircleGeometry(0.27, 32), M({ color: 0x3b2a1f, roughness: 1 })); soil.rotation.x = -Math.PI / 2; soil.position.y = 0.445; g.add(soil)
    const lm = M({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide })
    for (let k = 0; k < 15; k++) {
      const u = k / 14, mesh = new THREE.Mesh(leafGeo(0.86 - 0.24 * u + 0.1 * r(k + 3), 0.1 + 0.025 * r(k + 9), 0.35 + 0.9 * u), lm)
      const pv = new THREE.Group(), tl = new THREE.Group(), lean = 0.08 + 0.85 * u + 0.08 * r(k + 5)
      pv.position.y = 0.44; pv.rotation.y = k * 2.4; tl.rotation.x = lean; tl.add(mesh); pv.add(tl); g.add(pv); leaves.push({ tl, lean })
    }
    return { g, upd(T, dt, h, px) {
      const w = 0.025 + h * 0.08
      leaves.forEach((L, i) => { L.tl.rotation.x = L.lean + w * Math.sin(T * (1 + h * 2.5) + i * 1.3); L.tl.rotation.z = px * 0.04 + w * 0.5 * Math.sin(T * 0.8 + i) })
      g.rotation.y = px * 0.12
    } }
  }

  /* ----- trophy ----- */
  const trophy = () => {
    const g = new THREE.Group(), st = { a: 0 }
    const gold = M({ color: 0xe0b040, metalness: 1, roughness: 0.25, envMapIntensity: 1.3, side: THREE.DoubleSide })
    const base = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.13, 0.3, 3, 0.02), M({ ...finishes.walnut, color:0xbca78c })); base.position.y = 0.065; base.castShadow = true; g.add(base)
    const plateTex = mkTex(256, 54, (c, w, h) => { const k = c.createLinearGradient(0, 0, w, 0); k.addColorStop(0, '#b08a35'); k.addColorStop(0.5, '#f3dc8e'); k.addColorStop(1, '#b08a35'); c.fillStyle = k; c.fillRect(0, 0, w, h); c.fillStyle = '#3a2a10'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${h * 0.6}px ${MONO}`; c.fillText('1ST PLACE', w / 2, h / 2 + 2) })
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.07), M({ map: plateTex, roughness: 0.4, metalness: 0.5 })); plate.position.set(0, 0.065, 0.152); g.add(plate)
    g.add(lathe([[0, 0.13], [0.13, 0.13], [0.13, 0.15], [0.055, 0.2], [0.045, 0.3], [0.08, 0.34], [0.2, 0.4], [0.265, 0.55], [0.275, 0.72], [0.255, 0.85], [0.235, 0.85], [0.235, 0.76], [0.15, 0.52], [0.06, 0.45], [0, 0.44]], gold))
    for (const s of [1, -1]) { const hd = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 12, 24, Math.PI), gold); hd.position.set(0.27 * s, 0.62, 0); hd.rotation.z = -s * Math.PI / 2; hd.castShadow = true; g.add(hd) }
    const sh = new THREE.Shape()
    for (let i = 0; i < 10; i++) { const an = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 0.03 : 0.07; if (i) sh.lineTo(q * Math.cos(an), q * Math.sin(an)); else sh.moveTo(q * Math.cos(an), q * Math.sin(an)) }
    const star = new THREE.Mesh(new THREE.ShapeGeometry(sh), M({ color: 0xfff0b0, metalness: 0.5, roughness: 0.3 })); star.position.set(0, 0.62, 0.282); g.add(star)
    const s1 = spr(starTex, 0xfff2c0, true), s2 = spr(starTex, 0xfff2c0, true); s1.position.set(-0.13, 0.72, 0.2); s2.position.set(0.22, 0.48, 0.12); g.add(s1, s2)
    return { g, upd(T, dt, h, px, fade) {
      st.a += h * 3.4 * dt
      if (h < 0.05) st.a += (Math.round(st.a / TWO) * TWO - st.a) * Math.min(1, dt * 3)
      g.rotation.y = Math.sin(T * 0.6) * 0.3 + px * 0.25 + st.a
      const p = Math.pow(Math.max(0, Math.sin(T * 1.4)), 14), q = Math.pow(Math.max(0, Math.sin(T * 1.1 + 2)), 14)
      s1.scale.setScalar(0.1 + 0.22 * p + 0.08 * h); s1.material.opacity = Math.min(1, p + h * 0.5) * fade
      s2.scale.setScalar(0.08 + 0.2 * q); s2.material.opacity = q * fade
    } }
  }

  /* ----- tea cup ----- */
  const mug = () => {
    const g = new THREE.Group(), steam = []
    const china = M({ color: 0xfff4dd, roughness: .19, envMapIntensity: .55, side: THREE.DoubleSide })
    const gilding = M({ color: 0xe6ac49, metalness: .77, roughness: .24 })
    const cobalt = M({ color: 0x142d5a, roughness: .22, side: THREE.DoubleSide })
    const ring = (radius, y, thickness, material = gilding) => {
      const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, thickness, 10, 64), material)
      mesh.rotation.x = Math.PI / 2
      mesh.position.y = y
      g.add(mesh)
    }
    g.add(lathe([[0,0],[.22,0],[.35,.04],[.39,.078],[.36,.084],[.23,.044],[0,.04]], china))
    ring(.38,.08,.009)
    ring(.337,.077,.014,cobalt)
    ring(.276,.063,.005)
    g.add(lathe([[0,.04],[.147,.04],[.15,.068],[.12,.09],[.128,.12],[.175,.135],[.226,.21],[.245,.29],[.254,.43],[.266,.47],[.251,.47],[.23,.39],[.18,.17],[0,.13]], china))
    ring(.145,.063,.011)
    ring(.128,.112,.012,cobalt)
    ring(.261,.47,.01)
    ring(.252,.421,.007)
    ring(.237,.265,.006)
    const enamel = mkTex(1024, 128, c => {
      c.fillStyle = '#0f3262'
      c.fillRect(0,0,1024,128)
      for (let j = 0; j < 8; j++) {
        c.save()
        c.translate(64 + j * 128, 64)
        for (let i = 0; i < 8; i++) {
          c.rotate(Math.PI / 4)
          c.fillStyle = i % 2 ? '#e6b452' : '#fff4d2'
          c.beginPath()
          c.ellipse(0, 30, 9, 21, 0, 0, TWO)
          c.fill()
        }
        c.fillStyle = '#f2bd61'
        c.beginPath(); c.arc(0,0,10,0,TWO); c.fill()
        c.restore()
      }
    })
    const band = new THREE.Mesh(new THREE.CylinderGeometry(.255,.243,.147,64,1,true), M({ map:enamel, roughness:.23 }))
    band.position.y = .343
    g.add(band)
    const tea = new THREE.Mesh(new THREE.CircleGeometry(.24,64), M({ color:0x8b411c, roughness:.12 }))
    tea.rotation.x = -Math.PI / 2
    tea.position.y = .44
    g.add(tea)
    const handle = new THREE.CatmullRomCurve3([[.24,.403],[.38,.444],[.417,.37],[.362,.279],[.237,.207]].map(p => new THREE.Vector3(...p,0)))
    g.add(new THREE.Mesh(new THREE.TubeGeometry(handle,36,.024,12,false), gilding))
    for (const y of [.206,.406]) {
      const join = new THREE.Mesh(new THREE.SphereGeometry(.038,18,12), cobalt)
      join.position.set(.234,y,0)
      g.add(join)
    }
    for (let k = 0; k < 15; k++) { const s = spr(glowTex, 0xffffff, false); steam.push(s); g.add(s) }
    return { g, upd(T, dt, h, px, fade, gl) {
      g.rotation.y = -0.23 + px * 0.15
      steam.forEach((s, k) => {
        const u = (T * 0.2 + k / steam.length) % 1, sc = 0.1 + u * 0.32
        s.position.set((k % 3 - 1) * 0.07 + Math.sin(u * 6 + k) * 0.05 * u, 0.46 + u * 0.86, Math.cos(u * 5 + k) * 0.03)
        s.scale.set(sc, sc, 1); s.material.opacity = Math.sin(Math.PI * u) * (0.2 + h * 0.22) * fade
        s.material.color.setRGB(1, 1 - 0.08 * gl, 1 - 0.28 * gl)
      })
    } }
  }

  /* ----- wall clock ----- */
  const clock = () => {
    const g = new THREE.Group()
    const gold = M({ color: 0xab8049, metalness: .7, roughness: .48, envMapIntensity: .8 })
    const walnut = M({...finishes.walnut,color:0xc4ada2,envMapIntensity:.55})
    const shadowMap = mkTex(256,256,c => {
      const gradient = c.createRadialGradient(128,128,78,128,128,128)
      gradient.addColorStop(0,'rgba(32,15,3,.58)')
      gradient.addColorStop(.63,'rgba(32,15,3,.16)')
      gradient.addColorStop(1,'rgba(32,15,3,0)')
      c.fillStyle = gradient
      c.fillRect(0,0,256,256)
    })
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.68,1.68), M({map:shadowMap,opacity:.8,depthWrite:false}))
    shadow.position.set(.064,-.084,-.218)
    g.add(shadow)
    const casing = new THREE.Mesh(new THREE.CylinderGeometry(.59,.61,.18,80),walnut)
    casing.rotation.x = Math.PI/2
    casing.position.z = -.104
    g.add(casing)
    const bezel = (r, width, z, material) => {
      const part = new THREE.Mesh(new THREE.TorusGeometry(r,width,16,80), material)
      part.position.z = z
      g.add(part)
    }
    bezel(.575,.076,-.012,walnut)
    bezel(.552,.024,.062,walnut)
    const pendulum = new THREE.Group()
    g.add(pendulum)
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,.65,12),gold)
    rod.position.set(0,-.75,-.04)
    pendulum.add(rod)
    const bob = new THREE.Mesh(new THREE.SphereGeometry(.105,32,24),gold)
    bob.scale.z = .4
    bob.position.set(0,-1.06,-.04)
    pendulum.add(bob)
    const shadowBob = new THREE.Mesh(new THREE.PlaneGeometry(.38,.38),M({map:shadowMap,opacity:.5,depthWrite:false}))
    shadowBob.position.set(.055,-1.12,-.22)
    pendulum.add(shadowBob)
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.011, 24, 64), gold); rim.castShadow = true; g.add(rim)
    const back = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 48), M({ color: 0x2a2a30, roughness: 0.6 })); back.rotation.x = Math.PI / 2; back.position.z = -0.01; g.add(back)
    const faceTex = mkTex(1024, 1024, (c, n) => {
      const cx = n / 2
      const dial = c.createRadialGradient(cx,cx,0,cx,cx,cx)
      dial.addColorStop(0,'#ffffff')
      dial.addColorStop(.86,'#ffffff')
      dial.addColorStop(1,'#dedbd3')
      c.fillStyle = dial; c.fillRect(0,0,n,n)
      c.strokeStyle = c.fillStyle = '#171c20'; c.textAlign = 'center'
      const numerals = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII']
      for (let k = 0; k < 60; k++) {
        const an = k * TWO / 60, big = k % 5 === 0, r2 = n * (big ? .4 : .43)
        c.lineWidth = n * (big ? .013 : .006)
        c.beginPath()
        c.moveTo(cx + n * .46 * Math.cos(an), cx + n * .46 * Math.sin(an))
        c.lineTo(cx + r2 * Math.cos(an), cx + r2 * Math.sin(an))
        c.stroke()
      }
      c.font = `700 ${n * 0.085}px ${SERIF}`
      for (let k = 1; k <= 12; k++) { const an = k * TWO / 12 - Math.PI / 2; c.fillText(numerals[k-1], cx + n * 0.33 * Math.cos(an), cx + n * 0.33 * Math.sin(an) + n * 0.028) }
    })
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.49, 64), M({
      map: faceTex, roughness: .82, envMapIntensity: .15,
      emissiveMap: faceTex, emissive: 0xffffff, emissiveIntensity: .27
    }))
    face.position.z = .03
    g.add(face)
    const ink = M({ color: 0x10171e, roughness: .65, envMapIntensity: .12 }), red = M({ color: 0xb52619, roughness: .5 })
    const hand = (len, tail, wd, z, mt) => {
      const shape = new THREE.Shape()
      shape.moveTo(0,len)
      shape.lineTo(wd*.8,len*.72)
      shape.lineTo(wd*.33,len*.51)
      shape.lineTo(wd*.4,-tail)
      shape.lineTo(-wd*.4,-tail)
      shape.lineTo(-wd*.33,len*.51)
      shape.lineTo(-wd*.8,len*.72)
      shape.closePath()
      const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.006,bevelEnabled:false}),mt)
      mesh.position.z = z
      g.add(mesh)
      return mesh
    }
    const hh = hand(0.25, 0.04, 0.035, 0.05, ink), mh = hand(0.37, 0.05, 0.026, 0.06, ink), sh = hand(0.41, 0.09, 0.01, 0.07, red)
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), red); hub.position.z = 0.075; g.add(hub)
    const reflection = mkTex(512,512,c => {
      const gradient = c.createLinearGradient(68,0,330,470)
      gradient.addColorStop(0,'rgba(245,250,255,.6)')
      gradient.addColorStop(.32,'rgba(241,246,255,.12)')
      gradient.addColorStop(.33,'rgba(241,246,255,0)')
      gradient.addColorStop(1,'rgba(255,218,169,.1)')
      c.fillStyle = gradient
      c.fillRect(0,0,512,512)
    })
    const glass = new THREE.Mesh(new THREE.SphereGeometry(.479,64,16,0,TWO,0,Math.PI/2),
      M({map:reflection,opacity:.37,roughness:.095,depthWrite:false,envMapIntensity:1.3}))
    glass.rotation.x = Math.PI/2
    glass.scale.y = .13
    glass.position.z = .081
    g.add(glass)
    const eb = (x) => { const c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2) }
    return { g, upd() {
      const s = ((Date.now() + 19800000) / 1000) % 43200, sc = s % 60
      pendulum.rotation.z = reduce ? 0 : Math.sin(s * Math.PI) * .1
      g.scale.multiplyScalar(.83)
      hh.rotation.z = -(s / 43200) * TWO; mh.rotation.z = -((s / 60) % 60) / 60 * TWO
      sh.rotation.z = -(Math.floor(sc) + eb(Math.min(1, (sc % 1) / 0.2))) * TWO / 60
      g.rotation.set(0, 0, 0)
    } }
  }

  const add = (src,model,width,depth,wall = false) => {
    scene.add(model.g)
    items.push({...model,src,wall,width,depth,hv:0,contact:wall ? null : footprint(src === musicProp)})
  }
  if (hasRecords) add(musicProp,gramophone(M,finishes.walnut,()=>reduce,cabinet),1.62,1.06)
  add(plantProp,plant(),.72,.62)
  add(trophyProp,trophy(),.94,.64)
  add(cupProp,mug(),1.08,.95)
  add(clockProp,clock(),0,0,true)
  add(LAMP,bankersLamp(M,mkTex,glowTex,()=>lampOn),1.14,.97)
  const light = new THREE.PointLight(0xffb75b,0,6,2)
  light.layers.enable(1)
  scene.add(light)

  /* ----- per-frame sync, run just before every render ----- */
  let mx = 0, my = 0, last = performance.now(), lastFade = -1, night
  addEventListener('pointermove', e => {
    mx = (e.clientX/innerWidth)*2-1
    my = -(e.clientY/innerHeight)*2+1
  })
  const rc = new THREE.Raycaster(), v2b = new THREE.Vector2()
  return now => {
    const dt = Math.min((now-last)/1000,.05)
    last = now
    const T = reduce ? 0 : now / 1000, fade = 1-openT
    if (Math.abs(fade-lastFade) > .001 || night !== dark) {
      lastFade = fade
      night = dark
      for (const mt of mats) {
        mt.opacity = mt.userData.b * fade
        mt.transparent = mt.opacity < .999
        mt.envMapIntensity = mt.userData.reflection * (dark ? .58 : 1)
      }
    }
    v2b.set(mx, my); rc.setFromCamera(v2b, cam)
    const live = open || quick ? [] : items.filter((it) => it.src.m.visible)
    const hit = live.length ? rc.intersectObjects(live.map((it) => it.src.m))[0] : null
    const hovI = hit && !reduce ? items.findIndex((it) => it.src.m === hit.object) : -1
    const shelfY = ledge.position.y + 0.07
    items.forEach((it, i) => {
      const m = it.src.m, on = m.visible && !quick && fade > 0.02
      it.g.visible = on
      it.contact?.(m.position.x,m.position.z,it.width,it.depth,on ? .76*fade : 0)
      if (!on) return
      it.hv += ((i === hovI ? 1 : 0) - it.hv) * (reduce ? 1 : Math.min(1,dt*6))
      it.g.position.set(m.position.x, it.wall ? m.position.y : shelfY, m.position.z + (it.wall ? 0.06 : 0))
      const locked = it.src === musicProp && cabinet.active
      it.g.scale.setScalar(locked ? 1 : (0.8 + 0.2 * fade) * (1 + it.hv * 0.05))
      it.upd(T,dt,it.hv,reduce ? 0 : mx,fade,glowA)
    })
    const lp = LAMP.m.position
    light.position.set(lp.x-.11,lp.y+.08,lp.z+.2)
    light.intensity = glowA*fade*2.45
  }
}
}
