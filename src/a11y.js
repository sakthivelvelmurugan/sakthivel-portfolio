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
  let section = 'About', shown = false
  panel.tabIndex = 0
  quick.tabIndex = -1

  watch(tabs, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }, () => {
    const t = tabs.querySelector('.on')?.textContent
    if (t && t !== section) { section = t; say(t + ' section') }
  })
  watch(fl, { childList: true }, () => {
    if (document.body.classList.contains('pages')) say(section + ', ' + fl.textContent)
  })
  watch(panel, { attributes: true, attributeFilter: ['class'] }, () => {
    const now = panel.classList.contains('show')
    if (now === shown) return
    shown = now
    if (now) panel.focus({ preventScroll: true })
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

const keyboard = $('#keyboard')
function shortcuts(enabled) {
  window.singleKeyShortcuts = enabled
  keyboard.textContent = 'Single-key shortcuts ' + (enabled ? 'on' : 'off')
  keyboard.setAttribute('aria-pressed', String(enabled))
}
keyboard.onclick = () => {
  shortcuts(!window.singleKeyShortcuts)
  try { localStorage.setItem('shortcuts', String(window.singleKeyShortcuts)) } catch {}
}
try { shortcuts(localStorage.getItem('shortcuts') !== 'false') } catch { shortcuts(true) }
