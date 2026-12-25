import { certificates, P, ratings, skills, platformLogos } from './data.js'
import { PROJECTS, WORK } from './sections.js'
import { results, album } from './arena.js'
import { campus, photoLink, portrait, printPhoto } from './photos.js'

export const pages = {
  about: [
    ['Sakthivel V', 'Backend development', 'KIT, Coimbatore · Class of 2028', 'I build Java and Spring Boot services and AI tools for developers.', portrait],
    ['How I work', 'Building ErrorLens', 'I spent about 20 days learning Rust to write a tool that explains compiler errors.', '1,300+ problems solved across four platforms. Buildathon 2026 Grand Finalist.']
  ],
  experience: WORK.map(([verb, title, text]) => [verb, title, text, 'Litz Tech India, May to June 2026']),
  projects: PROJECTS.map(p => [p.name, p.caption, p.summary, p.flow.join('  /  '), { src: p.image, alt: p.caption }]),
  skills: skills.map(([title, tools, description, context]) => [context, title, description, tools.join(' · ')]),
  arena: results.map(({ rank, event, detail, note, images }) => [rank, event, detail, note, images[0]]),
  competitive: [
    ['Contest record', '150+ rated contests', 'LeetCode, CodeChef, Codeforces and AtCoder', '1,300+ problems solved across four platforms.'],
    ...ratings.map(([site, rating, solved, detail]) => [site, 'Peak rating ' + rating, solved, detail])
  ],
  education: [
    ['B.Tech', 'Computer Science and Business Systems', 'KIT, Coimbatore', '2024 to 2028', campus],
    ['8.26 / 10', 'Cumulative GPA', 'Algorithms, operating systems and databases', 'Full-stack development']
  ],
  certs: certificates.map(([score, course, issuer, src]) => [score, course, issuer, 'Awarded to Sakthivel V', src && { src, alt: course + ' certificate awarded to Sakthivel V' }]),
  contact: [
    ['Get in touch', 'Open to internships and full-time roles', 'Email me at', P.email],
    ['Find me online', 'GitHub and LinkedIn', 'I use the same handle on both.', '@sakthivelvelmurugan']
  ]
}

function paragraph(g, text, y, size, weight) {
  g.font = weight + ' ' + size + 'px "Fraunces Variable", Georgia'
  let line = ''
  for (const word of text.split(' ')) {
    if (line && g.measureText(line + ' ' + word).width > 416) {
      g.fillText(line, 48, y)
      y += size * 1.16
      line = ''
    }
    line += (line ? ' ' : '') + word
  }
  g.fillText(line, 48, y, 416)
  return y + size * 1.16 + 16
}

export function printPage(g, book, index, reverse, image, logos = []) {
  g.imageSmoothingQuality = 'high'
  const [title, sub, detail, note, media] = pages[book.id][index]
  g.fillStyle = '#fff6e2'
  g.fillRect(0, 0, 512, 768)
  g.fillStyle = book.color
  g.textAlign = 'left'
  g.font = '600 26px "JetBrains Mono Variable", monospace'
  g.fillText(book.title.toUpperCase(), 48, 72, 416)
  g.fillRect(48, 98, 416, 3)
  if (reverse) {
    paragraph(g, book.id === 'projects' ? 'Workflow' : title, 184, 46, 600)
    g.fillStyle = '#211d18'
    paragraph(g, note, 330, 35, 500)
  } else {
    const y = paragraph(g, title, 176, book.id === 'skills' ? 37 : 47, 600)
    g.fillStyle = '#211d18'
    if (image && book.id !== 'projects') {
      const bottom = paragraph(g, sub, y - 10, 31, 600)
      const top = paragraph(g, detail, bottom - 6, 25, 450) - 14
      printPhoto(g, image, media, top)
    } else if (book.id === 'projects') {
      if (image) g.drawImage(image, 36, y - 26, 440, 293)
      paragraph(g, sub, y + 314, 32, 500)
    } else {
      const bottom = paragraph(g, sub, y, 36, 600)
      const end = paragraph(g, detail, bottom + 10, 32, 450)
      if (index === 0) {
        if (book.id === 'skills') {
          g.fillStyle = '#594025'
          paragraph(g, note, end + 16, 26, 600)
        } else paragraph(g, note, end + 6, 30, 500)
      }
    }
  }
  logos.forEach((logo, i) => {
    const size = index ? 88 : 64
    g.drawImage(logo, index ? 48 : 56 + i * 112, 650 - size, size, size)
  })
  g.fillStyle = book.color
  g.fillRect(48, 684, 416, 2)
  g.font = '600 24px "JetBrains Mono Variable", monospace'
  g.fillText('0' + (index + 1) + '  /  0' + pages[book.id].length, 48, 730)
}

export function enlarge(dialog, book, index) {
  const [title, sub, detail, note, media] = pages[book.id][index]
  dialog.innerHTML = `<div class="reader-actions"><span>${book.title} &nbsp; ${index + 1} / ${pages[book.id].length}</span><button data-close>Close &times;</button></div>
    <h2 id="pageTitle">${title}</h2><strong>${sub}</strong>
    ${book.id === 'competitive' ? platformLogos(index ? [title] : undefined) : ''}
    ${book.id === 'arena' ? album(results[index]) : media ? photoLink(media) : ''}
    <p>${detail}</p><p>${note}</p>
    <div class="reader-actions"><button data-step="-1" ${index ? '' : 'disabled'}>&larr; Previous</button>
    <button data-step="1" ${index === pages[book.id].length - 1 ? 'disabled' : ''}>Next &rarr;</button></div>`
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}
