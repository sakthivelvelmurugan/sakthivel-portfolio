import { BOOKS } from './data.js'
import './stage.css'

// a layered backdrop for the open book: soft colour fields, a faint grid, grain and a huge outlined title
const stage = document.createElement('div')
stage.id = 'stage'
stage.setAttribute('aria-hidden', 'true')
stage.innerHTML = '<i class="b1"></i><i class="b2"></i><i class="grid"></i><i class="grain"></i><b class="mark"></b>'
document.body.prepend(stage)

const mark = stage.querySelector('.mark')
const tabs = document.querySelector('#tabs')
let cur = -1
const sync = () => {
  const on = tabs && tabs.querySelector('button.on')
  if (!on) return
  const i = +on.dataset.i
  if (i === cur) return
  cur = i
  const t = BOOKS[i].title
  mark.textContent = t
  stage.style.setProperty('--n', t.length)
  if (document.body.classList.contains('open') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    mark.getAnimations().forEach(animation => animation.cancel())
    mark.animate([{opacity:0, transform:'translateX(-2vw)'}, {opacity:1, transform:'none'}],
      {duration:420, easing:'cubic-bezier(.2,.8,.2,1)'})
  }
}
if (tabs) {
  new MutationObserver(sync).observe(tabs, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] })
  sync()
}
