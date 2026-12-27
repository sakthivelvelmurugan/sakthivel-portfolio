import { BOOKS, html, P, profile } from './data.js'
import { mark } from './marks.js'
import { photoLink, portrait } from './photos.js'

const quick = document.querySelector('#quick')
const number = i => String(i + 1).padStart(2, '0')
const shortTitle = book => book.id === 'competitive' ? 'Coding' : book.title

function introduction() {
  return `<h2>Hi, I’m <em>Sakthi.</em></h2>
    <p>I build backend services with Java and Spring Boot. At Litz Tech India, I built and deployed CommentBox, a tool that documents code.</p>
    <div class="cv-stats">
      <a href="#cv-competitive"><b>1,300+</b>Problems solved</a>
      <a href="#cv-arena"><b>1st</b>RRR Coding Contest</a>
      <a href="#cv-education"><b>8.26</b>CGPA at KIT</a>
    </div>
    <h3>Selected work</h3>
    <a class="cv-work" href="#cv-projects" data-project="0"><strong>RepoDNA</strong><span>Trace dependencies across a repository</span><i aria-hidden="true">↗</i></a>
    <a class="cv-work" href="#cv-projects" data-project="1"><strong>CommentBox</strong><span>Document Java, Python and C++ code</span><i aria-hidden="true">↗</i></a>
    <details><summary>More about me</summary>
      <p>I study Computer Science and Business Systems at KIT in Coimbatore. I graduate in 2028. I’m especially interested in how AI can help developers understand code.</p>
      <p>I learned Rust in about 20 days to build ErrorLens, a command-line tool that explains compiler errors. For the Amazon ML Challenge, I matched 1.7 million business records across three sources.</p>
      <p>My team placed 36th out of 270 teams in the first round of Buildathon 2026 and reached the Grand Finale. I also worked on privacy middleware for Smart India Hackathon and hold MongoDB certifications in Vector Search, RAG and AI Agents.</p>
      <p>${profile.availability}</p>
    </details>`
}

export function quickView() {
  return `<div class="cv-spread" style="--binding:${BOOKS[0].color}">
    <aside class="overview">
      <div class="cv-bio">${photoLink(portrait)}
        <div><h2>Sakthivel <em>V</em></h2><p>Full-stack developer</p><small>Coimbatore, India</small></div>
      </div>
      <div class="cv-links">
        <a href="mailto:${P.email}">Email me ↗</a>
        <a href="${P.github}">${mark('GitHub')}GitHub</a>
        <a href="${P.linkedin}">${mark('LinkedIn')}LinkedIn</a>
      </div>
      <nav aria-label="Portfolio sections">
        ${BOOKS.map((book,i) => `<a href="#cv-${book.id}" aria-controls="cv-${book.id}" ${i ? '' : 'aria-current="location"'}><span aria-hidden="true">${number(i)}</span>${book.title}</a>`).join('')}
      </nav>
    </aside>
    <div class="cv-paper">
      ${BOOKS.map((book,i) => `<section id="cv-${book.id}" aria-label="${book.title}" tabindex="0" ${i ? 'hidden' : ''}>
        <div class="cv-folio"><span>${number(i)} / ${number(BOOKS.length-1)}</span> ${book.title}</div>
        ${i ? '<h2>' + book.title + '</h2>' + (book.id === 'projects' ? html.projects(true) : html[book.id]()) : introduction()}
      </section>`).join('')}
      <div class="cv-turn"><button data-step="-1">← Contact</button><span aria-hidden="true">✦</span><button data-step="1">Experience →</button></div>
    </div>
  </div>`
}

function selectProject(index) {
  const articles = quick.querySelectorAll('#cv-projects article')
  articles.forEach((article, i) => { article.hidden = i !== index })
  return articles[index]
}

quick.addEventListener('click', event => {
  const project = event.target.closest('[data-p]')
  if (project) {
    const current = quick.querySelector('#cv-projects article:not([hidden]) [aria-current="true"]')
    quick.style.setProperty('--turn', Number(project.dataset.p) < Number(current?.dataset.p) ? '-16px' : '16px')
    const article = selectProject(Number(project.dataset.p))
    article.closest('section').scrollTop = 0
    article.querySelector('[aria-current="true"]').focus({preventScroll:true})
    return
  }
  const link = event.target.closest('a[href^="#cv-"], [data-step]')
  if (!link) return
  event.preventDefault()
  const links = [...quick.querySelectorAll('.overview nav a')]
  const current = links.findIndex(a => a.hasAttribute('aria-current'))
  const offset = step => (step + links.length) % links.length
  const next = link.hash ? links.findIndex(a => a.hash === link.hash) : offset(current + Number(link.dataset.step))
  if (next < 0) return
  const backwards = link.dataset.step ? Number(link.dataset.step) < 0 : next < current
  quick.style.setProperty('--turn', backwards ? '-16px' : '16px')
  links[current].removeAttribute('aria-current')
  links[next].setAttribute('aria-current','location')
  quick.querySelector('.cv-spread').style.setProperty('--binding',BOOKS[next].color)
  const section = quick.querySelector(links[next].hash)
  quick.querySelector('section:not([hidden])').hidden = true
  section.hidden = false
  if (link.dataset.project) selectProject(Number(link.dataset.project))
  section.scrollTop = 0
  quick.querySelector('[data-step="-1"]').textContent = '← ' + shortTitle(BOOKS[offset(next-1)])
  quick.querySelector('[data-step="1"]').textContent = shortTitle(BOOKS[offset(next+1)]) + ' →'
  if (link.closest('nav')) link.scrollIntoView({block:'nearest',inline:'nearest'})
  section.focus({preventScroll:true})
})
