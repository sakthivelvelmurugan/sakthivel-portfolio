import { html, BOOKS, P } from './data.js'
import './covers.css'

const link = (h, t, c = '') => `<a class="btn ${c}" href="${h}" target="_blank" rel="noreferrer">${t}</a>`
const banner = (color, small, title, text) => `<header class="banner" style="--pc:${color}"><small>${small}</small><p class="hero">${title}</p><p>${text}</p></header>`

html.about = () => `
  ${banner('#2f5f4a', 'Coimbatore | CSBS at KIT, 2024 to 2028', 'Full-stack developer who ships.', 'I build REST APIs in Java and Spring Boot, and like problems that take a few tries to crack.')}
  <div class="facts"><div><b>600+</b><span>LeetCode solves</span></div><div><b>1814</b><span>LeetCode max rating</span></div><div><b>8.26</b><span>CGPA out of 10</span></div></div>
  <h3>How I work</h3>
  <ol class="flow"><li>Build REST APIs in Java and Spring Boot</li><li>Ship with Docker, Railway and Vercel</li><li>Sharpen problem solving in rated contests</li></ol>
  <div class="intro"><div class="photo">Photo</div><div><p class="lead">Open to internships and full-time roles.</p><div class="row"><a class="btn solid" href="/Sakthivel_Resume.pdf" download>Download resume</a>${link(P.github, 'GitHub')}${link(P.linkedin, 'LinkedIn')}</div></div></div>`

const RATINGS = [['LeetCode', 1814, '600+ solved', 'Top 7.89% globally, 4 badges'], ['CodeChef', 1524, '960+ problems', '2 star, best rank 472'], ['Codeforces', 1045, '37 solved', 'Newbie']]
const RESULTS = [['1st', 'RRR Coding Contest', 'Intellina 2026 at CIT'], ['5th', 'STRUCTX DSA Hackathon', '150+ participants'], ['30th', 'CODEXTREME 24-hour DSA Hackathon', '200+ participants'], ['1219th', 'Amazon ML Challenge 2026', 'Business Entity Resolution']]

html.arena = () => `
  ${banner('#4a1f45', 'Contests and wins', '1st place', 'RRR Coding Contest, Intellina 2026 at CIT')}
  <h3>Max ratings</h3>
  <div class="score">${RATINGS.map(([s, n, a, b]) => `<div><span>${s}</span><b>${n}</b><strong>${a}</strong><small>${b}</small></div>`).join('')}</div>
  <h3>Results</h3>
  <ol class="board">${RESULTS.map(([r, t, d]) => `<li><b>${r}</b><div><strong>${t}</strong><small>${d}</small></div></li>`).join('')}</ol>
  <p class="lead">150+ rated contests across four platforms, under timed conditions.</p>`

const panel = document.querySelector('#panel')
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

const draw = (c, t) => {
  const g = c.getContext('2d')
  g.save()
  g.scale(1.5, 1.5); g.translate(0, -36)
  window.__scenes[+c.dataset.i](g, 512, 768, t)
  g.restore()
}

const decorate = () => {
  const body = panel.querySelector('#pg'), on = document.querySelector('#tabs .on')
  if (!body || !on || !window.__scenes) return
  const i = +on.dataset.i, book = BOOKS[i]
  if (!body.querySelector('.banner')) {
    const head = document.createElement('header')
    head.className = 'banner'
    head.style.setProperty('--pc', book.color)
    const hero = body.querySelector(':scope > .hero')
    if (hero) {
      const label = hero.nextElementSibling
      head.append(hero)
      if (label && label.matches('.lbl')) head.append(label)
    } else head.innerHTML = `<small>${book.sub}</small><p class="hero">${book.title}</p>`
    body.prepend(head)
  }
  body.querySelectorAll('.banner').forEach((b) => {
    const c = document.createElement('canvas')
    c.className = 'art'
    c.width = c.height = 768
    c.dataset.i = i
    c.setAttribute('aria-hidden', 'true')
    b.prepend(c)
    draw(c, performance.now() / 1000)
  })
}

if (panel) {
  new MutationObserver(decorate).observe(panel, { childList: true })
  let last = 0
  const tick = (now) => {
    if (!still && now - last > 100 && panel.classList.contains('show')) {
      last = now
      panel.querySelectorAll('canvas.art').forEach((c) => { if (c.offsetParent) draw(c, now / 1000) })
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}