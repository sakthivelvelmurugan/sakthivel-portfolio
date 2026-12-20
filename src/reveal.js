const panel = document.querySelector('#panel')

if (panel && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const EASE = 'cubic-bezier(.2,.8,.2,1)'
  const GROUP = '.cards,.flow,.line,.score,.board,.facts,.chips'
  const idx = () => +(document.querySelector('#tabs .on')?.dataset.i ?? 0)
  let prev = idx()

  // everything that should animate in: each card / step / row separately
  const collect = (el, out = []) => {
    for (const c of el.children) {
      if (c.hidden || c.matches('canvas')) continue
      if (c.tagName === 'ARTICLE') collect(c, out)
      else if (c.matches(GROUP)) out.push(...c.children)
      else out.push(c)
    }
    return out
  }

  const play = (els, dx, base) => els.slice(0, 24).forEach((el, i) => {
    el.animate(
      still ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translate(${dx}px, 24px)` }, { opacity: 1, transform: 'none' }],
      { duration: still ? 160 : 560, delay: base + Math.min(i, 14) * 55, easing: EASE, fill: 'backwards' }
    )
  })

  // the whole page was re-rendered: first open, or a switch to another section
  new MutationObserver((recs) => {
    const now = idx(), switching = panel.classList.contains('show'), dir = Math.sign(now - prev) || 1
    prev = now
    const pg = panel.querySelector('#pg')
    if (!pg) return

    if (switching) {
      const old = recs.flatMap((r) => [...r.removedNodes])
      if (old.length) {
        const r = panel.getBoundingClientRect(), cs = getComputedStyle(panel), g = document.createElement('div')
        Object.assign(g.style, {
          position: 'fixed', zIndex: 4, left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px',
          overflow: 'hidden', pointerEvents: 'none', boxSizing: 'border-box', padding: cs.padding, background: cs.backgroundColor,
          color: cs.color, borderRadius: cs.borderRadius, fontSize: cs.fontSize, fontFamily: cs.fontFamily, lineHeight: cs.lineHeight,
        })
        g.style.setProperty('--hi', cs.getPropertyValue('--hi'))
        g.setAttribute('aria-hidden', 'true')
        g.inert = true
        g.append(...old)
        document.body.append(g)
        g.animate(
          [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: still ? 'none' : `translateX(${-dir * 30}px)` }],
          { duration: still ? 120 : 260, easing: 'ease-in', fill: 'forwards' }
        ).onfinish = () => g.remove()
      }
    }
    play(collect(pg), switching && !still ? dir * 44 : 0, switching ? 40 : 320)
  }).observe(panel, { childList: true })

  // switching between projects inside the Projects book
  new MutationObserver((recs) => {
    const seen = new Set()
    recs.forEach((r) => { const a = r.target; if (a.tagName === 'ARTICLE' && !a.hidden && r.oldValue !== null) seen.add(a) })
    seen.forEach((a) => play(collect(a), still ? 0 : 40, 0))
  }).observe(panel, { subtree: true, attributes: true, attributeFilter: ['hidden'], attributeOldValue: true })
}