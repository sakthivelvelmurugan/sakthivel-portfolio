import { html } from './data.js'
import './sections.css'

const REPO = 'https://github.com/'
import { labels as list, mark } from './marks.js'
export const PROJECTS = [
  { name: 'RepoDNA', demo: 'https://repo-dna-six.vercel.app', tag: 'Repository analysis', date: 'Sep 2026', color: '#2b3a55', repo: 'sakthivelvelmurugan/Repo-DNA',
    summary: 'Upload a ZIP or link a repository to see which modules depend on each other.',
    flow: ['GitHub, GitLab or ZIP', 'Isolated analysis', 'Dependency map', 'Quality score'],
    points: [['Code inspection', 'RepoDNA reads the files in isolation without running them.'], ['Dependency checks', 'The report flags circular references, calls across layers and complex code.']],
    stack: ['Java', 'Spring Boot', 'Python', 'React', 'TypeScript', 'PostgreSQL', 'Redis', 'Docker'] },
  { name: 'CommentBox', demo: 'https://comment-box-mu.vercel.app', tag: 'Code documentation', date: 'May 2026', color: '#1f5c4a', repo: 'sakthivelvelmurugan/COMMENT-BOX',
    summary: 'Paste Java, Python or C++ on the left and compare the documented version on the right.',
    flow: ['Source code', 'Spring WebFlux API', 'OpenRouter LLM', 'Documented code'],
    points: [['API keys', 'The browser saves your key. The server doesn’t store it.'], ['Request handling', 'The API checks incoming data and reports errors to the editor.']],
    stack: ['Java', 'Spring Boot', 'Maven', 'HTML', 'CSS', 'JavaScript'] },
  { name: 'AI Expense Analyzer', tag: 'Expense tracking and forecasting', date: 'Nov 2026', color: '#7a4a1d', repo: 'sakthivelvelmurugan/ai-expense-analyzer',
    summary: 'Upload a CSV to see where your money went and which expenses look unusual.',
    flow: ['CSV import', 'Auto-categorize', 'Forecast', 'Alerts and budgets'],
    points: [['Forecasts', 'I compared linear regression, random forests and a moving average using walk-forward validation.'], ['Budget review', 'The dashboard flags unusual spending and suggests a budget.']],
    stack: ['Python', 'Streamlit', 'SQLite', 'scikit-learn'] },
  { name: 'Entity Resolution Pipeline', tag: 'Amazon ML Challenge', date: 'Sep 2026', color: '#4a2a5c', repo: 'sakthivelvelmurugan/amazon-ml-entity-resolution',
    summary: 'I compared 1.73 million records from three sources to find entries for the same business.',
    flow: ['3 data sources', 'Text normalization', 'BM25 retrieval', 'LightGBM matching'],
    points: [['Hybrid retrieval', 'BM25 and inverted-index retrieval narrow down candidate matches.'], ['Validation', 'I used GroupKFold to tune the matching threshold. The model scored 0.563 on macro F0.5.']],
    stack: ['Python', 'LightGBM', 'scikit-learn', 'RapidFuzz', 'BM25S', 'Pandas'] },
]

const captures = [
  ['repo', 'RepoDNA sign-in screen'],
  ['comment', 'CommentBox editor'],
  ['expense', 'Streamlit source on GitHub'],
  ['entity', 'Matching notebook on GitHub']
]
PROJECTS.forEach((project, i) => {
  const [file, caption] = captures[i]
  project.image = '/projects/' + file + '.jpg'
  project.caption = caption
})

html.projects = (single = false) => PROJECTS.map((p, i) => `<article${single && i ? ' hidden' : ''}>
  <div class="pnav">${PROJECTS.map((q, j) => `<button data-p="${j}" aria-current="${i === j}">${q.name}</button>`).join('')}</div>
  <header class="banner" style="--pc:${p.color}"><small>${p.tag} | ${p.date}</small><p class="hero">${p.name}</p><p>${p.summary}</p></header>
  <div class="row project-links"><a class="btn solid" href="${REPO}${p.repo}" target="_blank" rel="noreferrer">${mark("GitHub")}View on GitHub</a>${p.demo ? '<a class="btn" href="'+p.demo+'" target="_blank" rel="noreferrer">Live demo &#8599;</a>' : ''}</div>
  <a class="capture" href="${p.image}" target="_blank" rel="noopener"><img src="${p.image}" width="1440" height="960" loading="lazy" alt="${p.caption}"><span>${p.caption} &nbsp; &#8599;</span></a>
  <h3>How it works</h3><ol class="flow">${p.flow.map((s) => `<li>${s}</li>`).join('')}</ol>
  <div class="cards">${p.points.map(([t, d]) => `<div class="card"><strong>${t}</strong><small>${d}</small></div>`).join('')}</div>
  <div class="chips">${list(p.stack)}</div>
</article>`).join('')

export const WORK = [
  ['Built', 'REST APIs for CommentBox', 'I used Java 21 and Spring Boot to send code to Gemini 2.5 Flash through OpenRouter.'],
  ['Deployed', 'CommentBox on Railway and Vercel', 'I packaged the API in Docker and deployed the web app separately.'],
  ['Debugged', 'Slow first requests', 'The API took time to wake up after sitting idle. I scheduled regular health checks.'],
  ['Learned', 'Spring WebFlux', 'I used WebFlux so a request could wait for a response without blocking a server thread.'],
]

html.experience = () => `
  <header class="banner" style="--pc:#7a3b2e"><small>Litz Tech India Pvt. Limited, Coimbatore | May to Jun 2026</small><p class="hero">Software Engineer Intern</p><p>I built and deployed both the editor and the API for CommentBox during my internship.</p></header>
  <h3>How a request travels</h3><ol class="flow"><li>Web frontend on Vercel</li><li>Spring Boot API on Railway</li><li>Gemini 2.5 Flash via OpenRouter</li></ol>
  <h3>My work at Litz Tech</h3><ol class="line">${WORK.map(([k, t, d]) => `<li><span>${k}</span><strong>${t}</strong><p>${d}</p></li>`).join('')}</ol>
  <div class="chips">${list(['Java 21', 'Spring Boot', 'Apache Tika', 'OpenRouter', 'Docker', 'Railway', 'Vercel'])}</div>`
