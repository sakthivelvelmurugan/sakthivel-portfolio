import './polish.css'
import './responsive.css'

// titles: split into letters so they can rise through a mask
const mq = document.querySelector('#mq')
if (mq) {
  ;[...mq.children].forEach((s) => {
    const t = s.textContent
    if (s.querySelector('i')) return
    s.setAttribute('aria-label', t)
    s.innerHTML = [...t].map((c, i) => `<i aria-hidden="true" style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</i>`).join('')
  })
}

// tab bar: one pill slides to the active tab (drawn by #tabs::before, so the tab list is untouched)
const tabs = document.querySelector('#tabs')
if (tabs) {
  const place = () => {
    const on = tabs.querySelector('button.on')
    if (!on) return
    tabs.style.setProperty('--x', on.offsetLeft + 'px')
    tabs.style.setProperty('--w', on.offsetWidth + 'px')
  }
  new MutationObserver(place).observe(tabs, { subtree: true, attributes: true, attributeFilter: ['class'] })
  new ResizeObserver(place).observe(tabs)
  addEventListener('resize', place)
  document.fonts?.ready.then(place)
  place()
}