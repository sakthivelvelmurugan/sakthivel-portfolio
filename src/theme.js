import { BOOKS } from './data.js'
import './theme.css'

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