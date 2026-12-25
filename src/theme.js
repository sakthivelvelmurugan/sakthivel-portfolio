import { BOOKS } from './data.js'
import './theme.css'

const systemTheme = matchMedia('(prefers-color-scheme: dark)')
const toggle = document.querySelector('#dm')
const themeColor = document.querySelector('meta[name="theme-color"]')
let preference, updateShelf
try { preference = localStorage.getItem('theme') } catch {}

export function syncThemeColor() {
  const body = document.body
  const variable = body.classList.contains('qv') ? '--paper' : '--wallc'
  if (themeColor) themeColor.content = getComputedStyle(body).getPropertyValue(variable).trim() ||
    getComputedStyle(body).getPropertyValue('--paper').trim()
}

function applyTheme() {
  const dark = preference === 'dark' || (preference !== 'light' && systemTheme.matches)
  document.body.classList.toggle('dark', dark)
  toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
  toggle.setAttribute('aria-pressed', String(dark))
  if (updateShelf) updateShelf(dark)
  else syncThemeColor()
}

export function setShelfThemeHandler(handler) {
  updateShelf = handler
  applyTheme()
}

export function toggleTheme() {
  preference = document.body.classList.contains('dark') ? 'light' : 'dark'
  try { localStorage.setItem('theme', preference) } catch {}
  applyTheme()
}

toggle.onclick = toggleTheme
systemTheme.addEventListener('change', () => {
  if (preference !== 'dark' && preference !== 'light') applyTheme()
})
applyTheme()

// every open page takes its colours from the selected book
const tabs = document.querySelector('#tabs')
const paint = () => {
  const on = tabs && tabs.querySelector('button.on')
  if (on) document.body.style.setProperty('--bk', BOOKS[+on.dataset.i].color)
}
if (tabs) {
  new MutationObserver(paint).observe(tabs, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] })
  paint()
}

// rotation hint, gone after the first drag
const hint = document.createElement('div')
hint.className = 'hint'
hint.textContent = 'Drag the book to rotate it 360\u00B0'
hint.setAttribute('aria-hidden', 'true')
document.body.append(hint)
addEventListener('pointerdown', (e) => {
  if (document.body.classList.contains('open') && e.target.tagName === 'CANVAS') hint.classList.add('gone')
})
