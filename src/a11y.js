import './fixes.css'
import './open.css'

const $ = (s) => document.querySelector(s)
const panel = $('#panel'), quick = $('#quick'), qv = $('#qv'), tabs = $('#tabs'), fl = $('#fl')
const watch = (el, opts, fn) => new MutationObserver(fn).observe(el, opts)

if (panel && quick && qv && tabs && fl) {
  const live = document.createElement('div')
  live.className = 'sr-only'
  live.setAttribute('aria-live', 'polite')
  document.body.append(live)
  const say = (t) => { live.textContent = t }
  let section = 'About', shown = false, back = null
  panel.tabIndex = -1
  quick.tabIndex = -1

  watch(tabs, { subtree: true, attributes: true, attributeFilter: ['class'] }, () => {
    const t = tabs.querySelector('.on')?.textContent
    if (t && t !== section) { section = t; say(t + ' section') }
  })
  watch(fl, { childList: true }, () => {
    if (document.body.classList.contains('pages')) say(section + ', ' + fl.textContent)
  })
  watch(panel, { subtree: true, attributes: true, attributeFilter: ['hidden'] }, () => {
    const t = panel.querySelector('.pager span')?.textContent
    if (t) say(section + ', ' + t)
  })
  watch(panel, { attributes: true, attributeFilter: ['class'] }, () => {
    const now = panel.classList.contains('show')
    if (now === shown) return
    shown = now
    if (now) { back = document.activeElement; panel.focus({ preventScroll: true }) }
    else if (panel.contains(document.activeElement)) { document.activeElement.blur(); back?.focus({ preventScroll: true }) }
  })
  watch(quick, { attributes: true, attributeFilter: ['hidden'] }, () => (quick.hidden ? qv : quick).focus({ preventScroll: true }))
}
import './sections.js'

import './covers.js'

import './motion.css'

import './reveal.js'

import './polish.js'

import './theme.js'

import './finish.css'

import './stage.js'

import './final.css'
