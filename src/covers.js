import { mark } from './marks.js'
import { html, BOOKS, P, profile, ratings, platformLogos } from './data.js'
import { photoLink, portrait } from './photos.js'
import { results, resultCard } from './arena.js'
import './covers.css'

const link = (h, t, c = '') => `<a class="btn ${c}" href="${h}" target="_blank" rel="noreferrer">${mark(t)}${t}</a>`
const banner = (color, small, title, text, photo) => `<header class="banner featured" style="--pc:${color}">
  <div><small>${small}</small><p class="hero">${title}</p><p>${text}</p></div>
  ${photoLink(photo)}
</header>`

html.about = () => `
  ${banner('#2f5f4a', 'KIT, Coimbatore · Class of 2028', 'Hi, I’m Sakthi.', profile.intro, portrait)}
  <p>I study Computer Science and Business Systems at Kalaignar Karunanidhi Institute of Technology in Coimbatore.</p>
  <div class="facts"><div><b>1,300+</b><span>Coding problems solved</span></div><div><b>Top 60</b><span>Buildathon 2026 Grand Finalist</span></div><div><b>8.26</b><span>CGPA out of 10</span></div></div>
  <h3>What I’ve built</h3>
  <ol class="flow">
    <li>RepoDNA can spot circular dependencies without running the code you upload.</li>
    <li>I spent about 20 days learning Rust to write ErrorLens. It explains compiler errors in the terminal.</li>
    <li>For the Amazon ML Challenge, I built a pipeline to match 1.7 million business records across three sources.</li>
  </ol>
  <p>I also worked on middleware to protect data privacy for Smart India Hackathon. I hold MongoDB certifications in Vector Search, RAG and AI Agents.</p>
  <h3>Competitive programming</h3>
  <p>I compete on LeetCode, CodeChef, Codeforces and AtCoder. At Buildathon 2026, my team placed 36th out of 270 teams in the first round and advanced to the Grand Finale.</p>
  <div class="intro"><div><p class="lead">${profile.availability}</p><div class="row"><a class="btn solid" href="/Sakthivel_Resume.pdf" download>Download resume</a>${link(P.github, 'GitHub')}${link(P.linkedin, 'LinkedIn')}</div></div></div>`

const [winner, ...otherResults] = results

html.arena = () => `
  ${banner('#4a1f45', winner.detail, winner.rank + ' place', winner.event, winner.images[0])}
  <h3>More results</h3>
  <ol class="board">${otherResults.map(resultCard).join('')}</ol>
  <div class="row">${link(P.linkedin + 'recent-activity/all/', 'View LinkedIn posts')}</div>`

html.competitive = () => `
  <header class="banner" style="--pc:#174b46"><p class="hero">150+ rated contests</p><p>I’ve solved over 1,300 problems across LeetCode, CodeChef, Codeforces and AtCoder.</p></header>
  ${platformLogos()}
  <h3>Peak ratings</h3>
  <div class="score">${ratings.map(([s, n, a, b]) => `<div><span>${s}</span><b>${n}</b><strong>${a}</strong><small>${b}</small></div>`).join('')}</div>
`

const panel = document.querySelector('#panel')
const still = matchMedia('(prefers-reduced-motion: reduce)')

const draw = (c, t) => {
  const g = c.getContext('2d')
  g.save()
  g.scale(c.width / 512, c.width / 512); g.translate(0, -36)
  window.__scenes[+c.dataset.i](g, 512, 768, t)
  g.restore()
}

const decorate = () => {
  const body = panel.querySelector('#pg'), on = document.querySelector('#tabs .on')
  if (!body || !on || !window.__scenes) return
  const i = +on.dataset.i, book = BOOKS[i]
  if (book.id === 'certs' || book.id === 'skills') return
  if (!body.querySelector('.banner')) {
    const head = document.createElement('header')
    head.className = 'banner'
    head.style.setProperty('--pc', book.color)
    const hero = body.querySelector(':scope > .hero')
    if (hero) {
      const label = hero.nextElementSibling
      head.append(hero)
      if (label && label.matches('.lbl')) head.append(label)
    } else head.innerHTML = `<p class="hero">${book.title}</p>`
    body.prepend(head)
  }
  body.querySelectorAll('.banner:not(.featured)').forEach((b) => {
    const c = document.createElement('canvas')
    c.className = 'art'
    c.width = c.height = 768
    c.dataset.i = i
    c.setAttribute('aria-hidden', 'true')
    b.prepend(c)
  })
}

if (panel) {
  const visible = new Set()
  let frame, lastDraw = 0
  function refresh(now = performance.now()) {
    cancelAnimationFrame(frame)
    if (document.hidden || !panel.classList.contains('show') || !visible.size) return
    if (still.matches || now - lastDraw >= 32) {
      for (const c of visible) draw(c, now / 1000)
      lastDraw = now
    }
    if (!still.matches) frame = requestAnimationFrame(refresh)
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting && entry.target.isConnected) visible.add(entry.target)
      else visible.delete(entry.target)
    }
    refresh()
  }, { root:panel })
  new MutationObserver(records => {
    if (records.some(r => r.type === 'childList')) {
      observer.disconnect()
      visible.clear()
      decorate()
      panel.querySelectorAll('canvas.art').forEach(c => observer.observe(c))
    }
    refresh()
  }).observe(panel, {childList:true, attributes:true, attributeFilter:['class']})
  document.addEventListener('visibilitychange', () => refresh())
  still.addEventListener('change', () => refresh())
}
