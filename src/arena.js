import { intellina, photoLink } from './photos.js'

const photo = (name, alt) => ({ src: '/photos/' + name + '.jpg', alt })

export const results = [
  {
    rank: '1st', event: 'RRR Coding Contest', detail: 'Intellina 2K26 at CIT',
    note: 'Coimbatore Institute of Technology',
    images: [intellina]
  },
  {
    rank: '5th', event: 'STRUCTX DSA Hackathon', detail: '150+ participants',
    note: 'I scored 638 points in the data structures competition at KIT.',
    post: 'https://www.linkedin.com/posts/sakthivelvelmurugan_hackathon-datastructures-problemsolving-activity-7428487050695344129-NiGj',
    images: [
      photo('structx-2', 'STRUCTX Hack poster from the Department of AI and DS at KIT'),
      photo('structx-1', 'STRUCTX leaderboard with fifth place highlighted at 638 points')
    ]
  },
  {
    rank: '30th', event: 'CODEXTREME', detail: '24-hour DSA hackathon · 200+ participants',
    note: 'I solved 73 problems in 24 hours.',
    post: 'https://www.linkedin.com/posts/sakthivelvelmurugan_codextreme-hackathon-problemsolving-activity-7380122580701163520-RkF_',
    images: [
      photo('codextreme-1', 'CODEXTREME 24-hour coding hackathon poster at KIT'),
      photo('codextreme-2', 'CODEXTREME leaderboard snapshot showing rank 39'),
      photo('codextreme-3', 'Coding dashboard showing 73 problems solved and rank 38')
    ]
  },
  {
    rank: '1st', event: 'Connections', detail: 'Dhruva 2025 · Karpagam College of Engineering',
    note: 'My teammate and I won Connections. I also competed in Codeverse.',
    post: 'https://www.linkedin.com/posts/sakthivelvelmurugan_dhruva2025-kalaignarkarunanidhiinstituteoftechnology-activity-7306714653886205952-8XD8',
    images: [
      photo('dhruva-4', 'Receiving the Connections prize with my teammate at Dhruva 2025'),
      photo('dhruva-1', 'First-place certificate for Connections'),
      photo('dhruva-2', 'Certificate of participation in the Dhruva technical event'),
      photo('dhruva-3', 'Both team certificates and the first-prize note for Connections')
    ]
  },
  {
    rank: 'Finalist', event: 'Buildathon 2026', detail: 'Team Quantum Quill',
    note: 'We qualified with Karka, a learning platform, and built Quantum-Q for the final.',
    post: 'https://www.linkedin.com/posts/sakthivelvelmurugan_buildathon-hackathonexperience-java-activity-7509473085151096832---mt',
    images: [
      photo('buildathon-1', 'Quantum Quill team sign at table B2 at Buildathon 2026'),
      photo('buildathon-2', 'Quantum-Q dashboard showing skills and staffing gaps'),
      photo('buildathon-3', 'Karka education management platform home page'),
      photo('buildathon-4', 'Quantum-Q TypeScript interfaces in VS Code'),
      photo('buildathon-5', 'Karka server setup in VS Code')
    ]
  },
  {
    rank: '1219th', event: 'Amazon ML Challenge 2026', detail: 'Business Entity Resolution',
    note: 'I matched 1.73 million business records across three sources.',
    caption: 'Project notebook on GitHub',
    images: [{ src: '/projects/entity.jpg', alt: 'Entity resolution notebook for the Amazon ML Challenge on GitHub' }]
  }
]

export function album({ images, event, post }) {
  if (!post) return photoLink(images[0])
  return `<div class="album album-${images.length}" data-album="${event}">
    ${images.map(({ src, alt }) => `<button type="button" aria-haspopup="dialog"><img loading="lazy" src="${src}" alt="${alt}"></button>`).join('')}
  </div><a class="event-post" href="${post}" target="_blank" rel="noreferrer">View on LinkedIn ↗<span class="sr-only"> ${event}</span></a>`
}

export function resultCard(result) {
  return `<li class="result">
    <div class="placing"><b>${result.rank}</b><div><strong>${result.event}</strong><small>${result.detail}</small></div></div>
    ${album(result)}
    ${result.caption ? `<small>${result.caption}</small>` : ''}
  </li>`
}

const viewer = document.querySelector('#viewer')
const stage = viewer.querySelector('.viewer-image')
let photos, current

function showPhoto(index) {
  current = (index + photos.length) % photos.length
  const preview = photos[current].cloneNode(true)
  const image = preview.querySelector('img') || preview
  image.loading = 'eager'
  stage.replaceChildren(preview)
  const original = viewer.querySelector('a')
  original.href = image.src
  original.textContent = photos.length === 1 ? 'Original photo ↗' : 'Full size ↗'
  const count = photos.length > 1 ? `${current + 1} / ${photos.length} · ` : ''
  viewer.querySelector('figcaption').textContent = count + image.alt
}

document.addEventListener('click', e => {
  const button = e.target.closest('[data-album] button, [data-crop]')
  if (!button) return
  const group = button.closest('[data-album]')
  photos = group ? [...group.querySelectorAll('img')] : [button.querySelector('.photo-frame')]
  viewer.querySelector('h2').textContent = group ? group.dataset.album : results[0].detail
  viewer.querySelectorAll('[data-move]').forEach(control => { control.hidden = photos.length === 1 })
  showPhoto(group ? photos.indexOf(button.querySelector('img')) : 0)
  viewer.showModal()
})

viewer.onclose = () => {
  photos = []
  stage.replaceChildren()
}
viewer.onclick = e => {
  if (e.target === viewer || e.target.hasAttribute('data-close')) viewer.close()
  if (e.target.dataset.move) showPhoto(current + Number(e.target.dataset.move))
}
viewer.onkeydown = e => {
  e.stopPropagation()
  if (photos.length === 1) return
  if (e.key === 'ArrowLeft') showPhoto(current - 1)
  if (e.key === 'ArrowRight') showPhoto(current + 1)
}
