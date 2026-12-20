import { labels, mark } from './marks.js'
import { campus, photoLink } from './photos.js'
export const profile = {
  intro: 'I build backend systems with Java and Spring Boot. I’m especially interested in how AI can help developers understand code. As a software engineering intern at Litz Tech, I built and deployed CommentBox, an AI tool that generates code documentation.',
  availability: 'I’m looking for a software engineering internship at a product company.'
}
export const P = { email: 'sakthivelvelmurugan2328@gmail.com', linkedin: 'https://www.linkedin.com/in/sakthivelvelmurugan/', github: 'https://github.com/sakthivelvelmurugan', certs: 'https://www.linkedin.com/in/sakthivelvelmurugan/details/certifications/' }
export const BOOKS = [
  { id: 'about', title: 'About', color: '#2f4a3e' },
  { id: 'experience', title: 'Experience', color: '#7a3b2e' },
  { id: 'projects', title: 'Projects', color: '#2b3a55' },
  { id: 'skills', title: 'Skills', color: '#8a6d3b' },
  { id: 'arena', title: 'Arena', color: '#4b3b5c' },
  { id: 'competitive', title: 'Competitive Programming', color: '#174b46' },
  { id: 'education', title: 'Education', color: '#3d5a5a' },
  { id: 'certs', title: 'Certifications', color: '#6b4a3a' },
  { id: 'contact', title: 'Contact', color: '#26262b' },
]
export const ratings = [
  ['LeetCode', 1814, '600+ solved', 'Top 7.89% globally, 4 badges'],
  ['CodeChef', 1524, '960+ problems', '2 star, best rank 472'],
  ['Codeforces', 1045, '37 solved', 'Newbie']
]
export const platforms = [...ratings.map(([name]) => name), 'AtCoder']
export const logoPath = name => '/' + name.toLowerCase() + '.png'
export const platformLogos = (names = platforms) => `<div class="platform-logos">${names.map(name =>
  `<span><img src="${logoPath(name)}" width="32" height="32" alt="">${name}</span>`).join('')}</div>`
const A = (h, t, c = '') => `<a class="btn ${c}" href="${h}" target="_blank" rel="noreferrer">${mark(t)}${t}</a>`
const chips = (a) => `<div class="chips">${labels(a)}</div>`
export const certificates = [
  ['90%', 'Programming in Java', 'NPTEL Gold Elite, 2025', '/certificates/java.jpg'],
  ['NVIDIA', 'Fundamentals of Deep Learning', 'April 2026', '/certificates/nvidia.jpg'],
  ['81%', 'Cloud Computing', 'NPTEL Silver Elite, 2026'],
  ['C++', 'C++ Programming Course', 'Microsoft / Coursera, 2025']
]
export const certificateLink = (image, course) => `<a href="${image}" target="_blank" rel="noopener" class="credential"><img src="${image}" alt="${course} certificate awarded to Sakthivel V"><span>View certificate ↗</span></a>`
const cards = (a) => `<div class="cards">${a.map(([n, t, s = '', image]) => `<div class="card"><b class="num">${n}</b><strong>${t}</strong><small>${s}</small>${image ? certificateLink(image,t) : ''}</div>`).join('')}</div>`
const hero = (t, s) => `<p class="hero">${t}</p><p class="lbl">${s}</p>`

export const skills = [
  ['Backend engineering', ['Java 21', 'Spring Boot', 'Spring WebFlux', 'OpenRouter API', 'Apache Tika', 'Maven'], 'I built a non-blocking API that turns Java, Python and C++ code into documentation.', 'CommentBox'],
  ['Full-stack development', ['React', 'TypeScript', 'Python', 'PostgreSQL', 'Redis', 'Docker'], 'I mapped dependencies and flagged circular references without running the uploaded code.', 'RepoDNA'],
  ['Machine learning', ['Python', 'LightGBM', 'scikit-learn', 'Pandas', 'RapidFuzz', 'BM25S'], 'I matched 1.73 million business records across three sources using text search and a ranking model.', 'Amazon ML Challenge'],
  ['Deployment', ['Docker', 'Railway', 'Vercel', 'Git', 'GitHub'], 'I deployed the API on Railway and the web app on Vercel, then fixed a cold start with scheduled health checks.', 'Litz Tech India']
]
export const html = {
  skills: () => '<div class="toolkit">' + skills.map(([title,tools,description,context],i) =>
    `<div class="specialty"><small>0${i+1} &nbsp; / &nbsp; ${context}</small><h3>${title}</h3><p>${description}</p>${chips(tools)}</div>`).join('') + '</div><h3>Other languages and tools</h3>' + chips(['C','C++','JavaScript','HTML','CSS','JDBC','MySQL','VS Code','Streamlit','SQLite']),
  education: () => `${hero('B.Tech, Computer Science and Business Systems', 'KIT - Kalaignar Karunanidhi Institute of Technology, Coimbatore')}${photoLink(campus)}${cards([['8.26', 'CGPA out of 10', '2024 to 2028']])}${chips(['Data Structures and Algorithms', 'Operating Systems', 'DBMS', 'OOP', 'Full Stack Development'])}`,
  certs: () => `${cards(certificates)}<div class="row">${A(P.certs, 'See all certificates', 'solid')}</div>`,
  contact: () => `${hero('Email me', 'I’m open to internships and full-time roles.')}<div class="row"><a class="btn solid" href="mailto:${P.email}">${P.email}</a>${A(P.linkedin, 'LinkedIn')}${A(P.github, 'GitHub')}</div>`,
}
