import { html } from './data.js'
import './sections.css'

const REPO = 'https://github.com/'
const list = (a) => a.map((s) => `<span>${s}</span>`).join('')
const PROJECTS = [
  { name: 'RepoDNA', tag: 'Repository analysis platform', date: 'Sep 2026', color: '#2b3a55', repo: 'rohitkumarsundararajan/Repo-DNA',
    summary: 'Scores the architecture and code quality of a repository without executing its code.',
    flow: ['GitHub, GitLab or ZIP', 'Isolated analysis', 'Dependency map', 'Quality score'],
    points: [['Safe by design', 'Code is analyzed in an isolated environment and never executed.'], ['Finds structural problems', 'Circular references, layer violations and complexity hotspots.']],
    stack: ['Java', 'Spring Boot', 'Python', 'React', 'TypeScript', 'PostgreSQL', 'Redis', 'Docker'] },
  { name: 'CommentBox', tag: 'AI-powered code documentation', date: 'May 2026', color: '#1f5c4a', repo: 'sakthivelvelmurugan/COMMENT-BOX',
    summary: 'Turns Java, Python and C++ code into documented code, in a split-panel web UI.',
    flow: ['Source code', 'Spring WebFlux API', 'OpenRouter LLM', 'Documented code'],
    points: [['Keys stay with the user', 'API keys live in client-side storage, with no server persistence.'], ['Defensive API', 'Validation and error handling on every API layer.']],
    stack: ['Java', 'Spring Boot', 'Maven', 'HTML/CSS/JS'] },
  { name: 'AI Expense Analyzer', tag: 'Expense tracking and forecasting', date: 'Nov 2026', color: '#7a4a1d', repo: 'sakthivelvelmurugan/ai-expense-analyzer',
    summary: 'Imports spending data, categorizes it, forecasts what comes next and flags anomalies.',
    flow: ['CSV import', 'Auto-categorize', 'Forecast', 'Alerts and budgets'],
    points: [['Tested forecasts', 'Linear Regression, Random Forest and moving average compared with walk-forward validation.'], ['Useful output', 'Interactive dashboard, anomaly alerts and budget suggestions.']],
    stack: ['Python', 'Streamlit', 'SQLite', 'scikit-learn'] },
  { name: 'Entity Resolution Pipeline', tag: 'Amazon ML Challenge', date: 'Sep 2026', color: '#4a2a5c', repo: 'sakthivelvelmurugan/amazon-ml-entity-resolution',
    summary: 'Matches about 1.73M business records across 3 sources.',
    flow: ['3 data sources', 'Text normalization', 'BM25 retrieval', 'LightGBM matching'],
    points: [['Hybrid retrieval', 'BM25 and inverted-index retrieval narrow down candidate matches.'], ['Validated model', 'GroupKFold and threshold tuning, validation Macro F0.5 of 0.563.']],
    stack: ['Python', 'LightGBM', 'scikit-learn', 'RapidFuzz', 'BM25S', 'Pandas'] },
]

html.projects = () => PROJECTS.map((p, i) => `<article>
  <div class="pnav">${PROJECTS.map((q, j) => `<button data-p="${j}" aria-current="${i === j}">${q.name}</button>`).join('')}</div>
  <header class="banner" style="--pc:${p.color}"><small>${p.tag} | ${p.date}</small><p class="hero">${p.name}</p><p>${p.summary}</p></header>
  <h3>How it works</h3><ol class="flow">${p.flow.map((s) => `<li>${s}</li>`).join('')}</ol>
  <div class="cards">${p.points.map(([t, d]) => `<div class="card"><strong>${t}</strong><small>${d}</small></div>`).join('')}</div>
  <div class="chips">${list(p.stack)}</div>
  <div class="row"><a class="btn solid" href="${REPO}${p.repo}" target="_blank" rel="noreferrer">View on GitHub</a><span class="btn off">Live demo coming soon</span></div>
  <div class="shot">Screenshot goes here</div>
</article>`).join('')

const WORK = [
  ['Built', 'REST APIs for CommentBox', 'Java 21 and Spring Boot 3.4.5, with Gemini 2.5 Flash through OpenRouter powering the AI features.'],
  ['Deployed', 'Owned the release end to end', 'Docker, with the backend on Railway and the frontend on Vercel.'],
  ['Debugged', 'Fixed a production cold start', 'Diagnosed the issue and solved it with a scheduled health-check ping.'],
  ['Learned', 'Picked up Spring WebFlux on the job', 'Shipped a non-blocking integration with an external LLM API.'],
]

html.experience = () => `
  <header class="banner" style="--pc:#7a3b2e"><small>Litz Tech India Pvt. Limited, Coimbatore | May to Jun 2026</small><p class="hero">Software Engineer Intern</p><p>Worked full-stack on my own and shipped CommentBox, a production AI code documentation tool.</p></header>
  <h3>What I shipped</h3><ol class="flow"><li>Web frontend on Vercel</li><li>Spring Boot API on Railway</li><li>Gemini 2.5 Flash via OpenRouter</li></ol>
  <h3>My contribution</h3><ol class="line">${WORK.map(([k, t, d]) => `<li><span>${k}</span><strong>${t}</strong><p>${d}</p></li>`).join('')}</ol>
  <div class="chips">${list(['Java 21', 'Spring Boot', 'Apache Tika', 'OpenRouter', 'Docker', 'Railway', 'Vercel'])}</div>`

document.addEventListener('click', (e) => {
  const b = e.target.closest('#panel .pnav button')
  if (!b) return
  const arts = [...document.querySelectorAll('#panel article')]
  const next = document.querySelector('#panel .pager button:last-child')
  const to = +b.dataset.p, from = arts.findIndex((a) => !a.hidden)
  for (let n = (to - from + arts.length) % arts.length; n > 0; n--) next.click()
  arts[to].querySelector(`[data-p="${to}"]`).focus({ preventScroll: true })
  document.querySelector('#panel').scrollTop = 0
})