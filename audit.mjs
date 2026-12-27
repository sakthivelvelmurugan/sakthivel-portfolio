import { mockRecords, withTestPlaylist } from './mock-records.mjs'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const server = await preview({ preview: { host: '127.0.0.1', port: 4292 } })
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } })
const errors = new Set()
const review = new Set()
const sizes = [[320,568],[360,640],[390,844],[412,915],[732,635],[568,320],[667,375],[844,390],[768,1024],[820,1180],[1024,768],[1280,720],[1366,768],[1440,900],[1920,1080]]
mkdirSync('qa',{ recursive:true })
page.on('pageerror', e => errors.add(e.message))
page.on('console', message => {
  if (message.type() === 'error' && /WebGL|shader/i.test(message.text())) errors.add(message.text())
})
let scans = 0
async function axe(state) {
  const report = await page.evaluate(() => window.axe.run(document,{resultTypes:['violations']}))
  for (const issue of report.violations) {
    for (const node of issue.nodes) {
      const id = issue.id + ' ' + node.target + ' ' + node.failureSummary
      if (![...errors].some(e => e.endsWith(id))) errors.add(state + ' ' + id)
    }
  }
  for (const item of report.incomplete) {
    if (item.id === 'label-content-name-mismatch') {
      for (const node of item.nodes) review.add(item.id + ' ' + node.target)
    } else review.add(item.id)
  }
  scans++
}
async function layout(state) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  const findings = await page.evaluate(() => {
    const results = [], boxes = []
    for (const selector of ['.top','.sub','.mast','#tabs','#panel','#pills','#flip','#quick','#read[open]','#record-controls.docked']) {
      const node = document.querySelector(selector)
      if (!node || !node.checkVisibility({opacityProperty:true,visibilityProperty:true})) continue
      const r = node.getBoundingClientRect()
      if (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight+1 || r.top < -1) results.push(selector+' outside viewport')
      if (selector !== '#tabs' && node.scrollWidth > node.clientWidth + 2) results.push(selector+' overflow '+(node.scrollWidth-node.clientWidth))
      if (selector === '#quick' && innerWidth > 820) {
        const rows = [...node.querySelectorAll('.overview nav a')].map(a => a.getBoundingClientRect())
        if (rows.some((row,i) => row.left !== rows[0].left || row.width !== rows[0].width ||
          (i && row.top < rows[i-1].bottom-1))) results.push('Chapters are not in a single column')
      }
      if (selector === '#record-controls.docked') {
        const prop = document.querySelector('#gramophone').getBoundingClientRect()
        const plate = node.querySelector('.plate').getBoundingClientRect()
        const title = node.querySelector('.plate span').getBoundingClientRect()
        if (r.left < prop.left || r.right > prop.right || Math.abs(prop.bottom-r.top) > 1) results.push('controls outside cabinet')
        if (title.left < plate.left || title.right > plate.right) results.push('title outside brass plate')
      }
      if (selector === '#pills') {
        const bounds = getComputedStyle(document.documentElement)
        if (parseFloat(bounds.getPropertyValue('--shelf-bottom')) >= r.top) results.push('button covers the shelf')
        const mast = document.querySelector('.mast').getBoundingClientRect()
        if (mast.bottom >= parseFloat(bounds.getPropertyValue('--shelf-top'))) results.push('heading covers the shelf')
      }
      if (selector === '#panel' && r.height < 120) results.push('panel too short '+r.height)
      for (const [name,b] of boxes) {
        if (Math.min(r.right,b.right)-Math.max(r.left,b.left)>2 && Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>2) results.push(selector+' overlaps '+name)
      }
      boxes.push([selector,r])
    }
    return results.map(e=>innerWidth+'x'+innerHeight+' '+e)
  })
  for (const finding of findings) errors.add(state+' '+finding)
}
const key = k => page.keyboard.press(k)
try {
  await withTestPlaylist(page)
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForSelector('#tabs .on')
  await page.addScriptTag({path:createRequire(import.meta.url).resolve('axe-core/axe.min.js')})
  await axe('home')
  await page.setViewportSize({width:1280,height:760})
  await key('4')
  await layout('skills cover')
  await page.screenshot({path:'qa/skills-cover.jpg'})
  await page.locator('#ob').click()
  await page.waitForSelector('#panel.show')
  await page.screenshot({path:'qa/skills-open.jpg'})
  await key('Escape')
  await page.setViewportSize({width:390,height:844})
  await page.locator('#record-switch').click()
  await mockRecords(page)
  await page.click('#record-play')
  await page.waitForSelector('#record-switch.playing')
  await axe('gramophone controls')
  await key('Escape')
  await page.click('#ob')
  await page.waitForSelector('#panel.show')
  for(let i=1;i<=9;i++) {
    await key(String(i))
    await layout('section '+i)
    await axe('section '+i)
  }
  await page.locator('#fl').click()
  await axe('dialog')
  await key('Escape')
  await key('q')
  await axe('quick')
  await page.screenshot({path:'qa/quick-mobile-light.jpg'})
  await key('d')
  await axe('quick dark')
  await page.screenshot({path:'qa/quick-mobile-dark.jpg'})
  await key('q')
  await axe('home dark')
  await page.screenshot({path:'qa/shelf-mobile-dark.jpg'})
  await page.setViewportSize({width:1440,height:900})
  await layout('desktop dark')
  const lamp = page.getByRole('button',{name:'Toggle the lamp'})
  if (await lamp.getAttribute('aria-pressed') !== 'true') errors.add('Dark mode lamp is off')
  await page.mouse.move(1314,550)
  await page.waitForFunction(() => document.querySelector('#tip').textContent === 'Toggle the lamp')
  await axe('desktop dark')
  await key('Escape')
  if (await page.locator('#tip').evaluate(el=>el.style.opacity !== '0')) errors.add('Tooltip did not dismiss')
  await page.screenshot({path:'qa/shelf-desktop-dark.jpg'})
  await key('q')
  await axe('desktop quick dark')
  await page.screenshot({path:'qa/quick-desktop-dark.jpg'})
  await page.setViewportSize({width:1280,height:566})
  await layout('short desktop quick dark')
  await page.screenshot({path:'qa/quick-short-dark.jpg'})
  await key('d')
  await layout('short desktop quick light')
  await page.setViewportSize({width:1440,height:900})
  await axe('desktop quick light')
  await page.screenshot({path:'qa/quick-desktop-light.jpg'})
  await key('q')
  await layout('desktop light')
  await axe('desktop light')
  await page.screenshot({path:'qa/shelf-desktop-light.jpg'})
  for(const [width,height] of sizes) {
    await page.setViewportSize({width,height})
    await key('8')
    await layout('shelf')
    if (width === 1366) await axe('docked gramophone')
    if (width === 390) {
      await page.click('#record-switch')
      await page.screenshot({path:'qa/record-phone.jpg'})
      await key('Escape')
    }
    if ([320,568,667,732,844,1024,1280,1366,1920].includes(width)) await page.screenshot({path:'qa/shelf-'+width+'.jpg'})
    await page.locator('#ob').evaluate(el=>el.click())
    await page.waitForSelector('#panel.show')
    await layout('certificates')
    if ([390,1366].includes(width)) await page.screenshot({path:'qa/cert-'+width+'.jpg'})
    await key('3')
    await layout('projects')
    if ([320,568,1024,1366].includes(width)) await page.screenshot({path:'qa/projects-'+width+'.jpg'})
    await key('q')
    await layout('quick')
    await key('q')
  }
  console.log(scans, 'axe scans,', sizes.length, 'viewports. Manual checks:', [...review])
  console.log([...errors].slice(0,22))
  if(errors.size) process.exitCode = 1
} finally {
  writeFileSync('qa/audit.json',JSON.stringify({ scans, errors:[...errors], review:[...review] },null,2))
  await browser.close()
  server.httpServer.close()
}
