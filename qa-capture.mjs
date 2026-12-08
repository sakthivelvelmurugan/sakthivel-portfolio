// Run:  node qa-capture.mjs   (with `npm run dev` already running in another terminal)
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const URL = process.argv[2] || 'http://localhost:5173/'
const VPS = [[1920, 1080], [1366, 768], [768, 1024], [390, 844]]
const NAMES = ['About', 'Experience', 'Projects', 'Skills', 'Arena', 'Education', 'Certifications', 'Contact']
const OUT = 'qa'
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT)
const report = []
const SEL = ['.top', '.sub', '#qv', '#back', '.marquee', '#pills', '#tabs', '#panel', '#flip', '#bgc']

const probe = (sels) => {
  const els = sels.map((s) => {
    const e = document.querySelector(s); if (!e) return null
    const cs = getComputedStyle(e), r = e.getBoundingClientRect()
    const on = r.width > 2 && r.height > 2 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05
    return on ? { s, x: r.left, y: r.top, r: r.right, b: r.bottom } : null
  }).filter(Boolean)
  const out = []
  els.forEach((a) => { if (a.r > innerWidth + 1 || a.b > innerHeight + 1 || a.x < -1) out.push(`${a.s} extends outside the screen (${Math.round(a.x)},${Math.round(a.y)} to ${Math.round(a.r)},${Math.round(a.b)})`) })
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    const a = els[i], b = els[j]
    if ((a.s === '#bgc' && b.s === '#flip') || (a.s === '#flip' && b.s === '#bgc')) continue
    const w = Math.min(a.r, b.r) - Math.max(a.x, b.x), h = Math.min(a.b, b.b) - Math.max(a.y, b.y)
    if (w > 6 && h > 6) out.push(`${a.s} overlaps ${b.s} by ${Math.round(w)}x${Math.round(h)}px`)
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push('page scrolls sideways: width ' + document.documentElement.scrollWidth)
  return out
}

const browser = await chromium.launch({ headless: false, args: ['--ignore-gpu-blocklist', '--enable-webgl'] })
for (const [w, h] of VPS) {
  const tag = `${w}x${h}`
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && report.push(`[${tag}] console ${m.type()}: ${m.text()}`))
  page.on('pageerror', (e) => report.push(`[${tag}] page error: ${e.message}`))
  await page.goto(URL); await page.waitForTimeout(3000)
  const shots = { home: [], open: [], trans: [] }
  const snap = async (grp, name) => { const f = `${OUT}/${tag}-${name}.png`; await page.screenshot({ path: f }); shots[grp].push([name, f]) }
  const audit = async (state) => (await page.evaluate(probe, SEL)).forEach((m) => report.push(`[${tag}] ${state}: ${m}`))
  const click = (s) => page.evaluate((q) => document.querySelector(q)?.click(), s)
  const wait = (ms) => page.waitForTimeout(ms)

  for (let i = 0; i < 8; i++) { await page.keyboard.press(String(i + 1)); await wait(1500); await snap('home', `home-${i + 1}-${NAMES[i]}`); await audit(`home ${NAMES[i]}`) }
  await page.keyboard.press('5'); await wait(900)
  await page.evaluate(() => [...document.querySelectorAll('.sr-only button')].find((b) => /lamp/i.test(b.textContent))?.click()); await wait(1200)
  await snap('home', 'home-lamp-on'); await page.evaluate(() => [...document.querySelectorAll('.sr-only button')].find((b) => /lamp/i.test(b.textContent))?.click()); await wait(600)

  for (let i = 0; i < 8; i++) {
    await page.keyboard.press(String(i + 1)); await wait(900); await click('#ob'); await wait(2300)
    await snap('open', `open-${i + 1}-${NAMES[i]}`); await audit(`open ${NAMES[i]}`)
    if (i === 2 || i === 6) { await click('#fn'); await wait(300); await click('#fn'); await wait(1500); await snap('open', `open-${NAMES[i]}-page3`); await audit(`open ${NAMES[i]} page 3`) }
    await page.keyboard.press('Escape'); await wait(1300)
  }
  await click('#qv'); await wait(900); await snap('open', 'quick-view'); await audit('quick view'); await click('#qv'); await wait(900)

  await page.keyboard.press('1'); await wait(1500)
  await page.keyboard.press('ArrowRight'); for (let k = 0; k < 5; k++) { await snap('trans', `switch-${k}`); await wait(90) }
  await wait(1200); await click('#ob'); for (let k = 0; k < 8; k++) { await snap('trans', `open-${k}`); await wait(100) }
  await wait(1500); await page.keyboard.press('Escape'); for (let k = 0; k < 6; k++) { await snap('trans', `close-${k}`); await wait(100) }

  for (const grp of ['home', 'open', 'trans']) {
    const cols = grp === 'trans' ? (w >= 1366 ? 3 : w >= 768 ? 4 : 8) : (w >= 1366 ? 2 : w >= 768 ? 3 : 6)
    const html = `<body style="margin:0;background:#111;color:#ddd;font:12px monospace"><div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:8px;padding:8px">` + shots[grp].map(([n, f]) => `<figure style="margin:0"><img style="width:100%;display:block" src="${pathToFileURL(path.resolve(f)).href}"><figcaption>${tag} ${n}</figcaption></figure>`).join('') + '</div></body>'
    const hf = path.resolve(OUT, `_${tag}-${grp}.html`); fs.writeFileSync(hf, html)
    const sp = await ctx.newPage(); await sp.setViewportSize({ width: 1900, height: 900 }); await sp.goto(pathToFileURL(hf).href); await sp.waitForTimeout(900)
    await sp.screenshot({ path: `${OUT}/SHEET-${tag}-${grp}.png`, fullPage: true }); await sp.close()
  }
  await ctx.close()
}
await browser.close()
fs.writeFileSync(`${OUT}/report.txt`, report.length ? [...new Set(report)].join('\n') : 'No automatic issues found.')
console.log(`Done. Upload the SHEET-*.png files from the "${OUT}" folder and paste ${OUT}/report.txt`)
