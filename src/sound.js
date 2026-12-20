// One short performance per gesture, assembled from CC0 foley recordings.
let ctx, bus, enabled = false
const button = document.querySelector('#sound')
const clips = new Map()
const cues = {
  page: [['page', .32]], open: [['paper', .19], ['open', .27, .09]],
  close: [['close', .27]], slide: [['slide', .25, 0, 1.21]],
  cup: [['cup', .23]], clock: [['clock', .21], ['clock', .16, .45, .83]],
  award: [['award', .15]], plant: [['paper', .11, 0, .82]],
  click: [['click', .19]]
}
function label() {
  button.textContent = enabled ? 'Effects on' : 'Effects off'
  button.setAttribute('aria-pressed', String(enabled))
  button.title = enabled ? 'Turn off sound effects' : 'Turn on sound effects'
  button.setAttribute('aria-label', button.textContent + ' (FX)')
}
try { enabled = localStorage.getItem('portfolio-sound') === 'on' } catch {}
label()

function unlock() {
  if (!enabled || !window.AudioContext) return
  if (!ctx) {
    ctx = new AudioContext()
    bus = ctx.createGain()
    bus.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
}
for (const event of ['pointerdown','keydown']) window.addEventListener(event, unlock, true)
button.onclick = () => {
  enabled = !enabled
  label()
  try { localStorage.setItem('portfolio-sound', enabled ? 'on' : 'off') } catch {}
  unlock()
  if (bus) bus.gain.setTargetAtTime(enabled ? 1 : 0, ctx.currentTime, .01)
  if (enabled) play('click')
}

function clip(name) {
  if (!clips.has(name)) {
    clips.set(name, fetch('/foley/' + name + '.wav').then(response => {
      if (!response.ok) throw new Error(name)
      return response.arrayBuffer()
    }).then(data => ctx.decodeAudioData(data)).catch(() => {
      clips.delete(name)
      return null
    }))
  }
  return clips.get(name)
}

let last = '', when = 0
export async function play(kind) {
  if (!enabled || !ctx) return
  const now = performance.now()
  if (last === kind && now - when < 70) return
  last = kind
  when = now
  const cue = cues[kind] || cues.click
  const samples = await Promise.all(cue.map(([name]) => clip(name)))
  if (!enabled || performance.now() - now > 850) return
  const time = ctx.currentTime
  cue.forEach(([, level, delay = 0, speed = 1], i) => {
    if (!samples[i]) return
    const src = ctx.createBufferSource()
    src.buffer = samples[i]
    src.playbackRate.value = speed * (.966 + Math.random() * .068)
    const gain = ctx.createGain()
    gain.gain.value = level
    src.connect(gain).connect(bus)
    src.start(time + delay)
  })
}

document.addEventListener('click', event => {
  if (event.target.closest('a, #dm, #fl, [data-close], #gramophone, #record-controls button')) play('click')
})
