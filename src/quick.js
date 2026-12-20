import { BOOKS, html, P } from './data.js'
import { mark } from './marks.js'
import { photoLink, portrait } from './photos.js'

export function quickView() {
  return `<div class="overview">
    <div class="overview-heading">${photoLink(portrait)}<h2>Sakthivel V</h2></div>
    <p>Full-stack developer in Coimbatore. I work mainly with Java and Spring Boot.</p>
    <nav class="row" aria-label="Portfolio shortcuts">
      <a class="btn solid" href="mailto:${P.email}">Email me</a>
      <a class="btn" href="#cv-projects">Projects</a>
      <a class="btn" href="#cv-experience">Experience</a>
      <a class="btn" href="#cv-skills">Skills</a>
      <a class="btn" href="#cv-arena">Arena</a>
      <a class="btn" href="#cv-competitive">Competitive Programming</a>
      <a class="btn" href="${P.github}">${mark('GitHub')}GitHub</a>
      <a class="btn" href="${P.linkedin}">${mark('LinkedIn')}LinkedIn</a>
    </nav>
  </div>` + BOOKS.map(b => `<section id="cv-${b.id}" tabindex="-1"><h2>${b.title}</h2>${html[b.id]()}</section>`).join('')
}

document.querySelector('#quick').addEventListener('click', event => {
  const link = event.target.closest('a[href^="#cv-"]')
  if (!link) return
  event.preventDefault()
  const section = document.querySelector(link.hash)
  section.focus({ preventScroll: true })
  section.scrollIntoView({ block: 'start' })
})
