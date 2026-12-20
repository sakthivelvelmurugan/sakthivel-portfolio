// Retain the preferred lower level for the first recording.
const records = [
  { name: 'It’s Been a Long, Long Time', id: 1095518509, gain: .5 },
  { name: 'Old Enough to Understand', id: 1703381490, gain: 1 },
  // Amna · Golden Brown (Slowed + Instrumental)
  { name: 'Golden Brown', id: 2457758025, gain: 1, endMs: 60_000 }
]

const player = document.querySelector('#gramophone')
const trigger = document.querySelector('#record-switch')
const controls = document.querySelector('#record-controls')
const plate = controls.querySelector('.plate')
const label = plate.querySelector('span')
const playButton = controls.querySelector('#record-play')
const mute = controls.querySelector('#record-mute')
const volume = controls.querySelector('#record-volume')
const mount = document.querySelector('.stream')
let current = 0, playing = false, widget, pending = false, ready = false
let api, version = 0, timeout, endTimer, docked

// The brass trim and native controls share one set of dimensions.
// On very small shelves the horn still plays, with controls in the toolbar.
export const cabinet = { active:false, lift:0, width:1 }
function reveal(show) {
  controls.hidden = !show
  cabinet.active = show && docked
  trigger.setAttribute('aria-expanded', String(show && !docked))
  player.setAttribute('aria-expanded', String(cabinet.active))
}

export function placePlayer(box) {
  const fits = !!box && box.unit >= 70
  player.hidden = !box
  player.classList.toggle('shelf-player', !!box)
  if (docked !== fits) {
    docked = fits
    trigger.hidden = fits
    controls.classList.toggle('docked', fits)
    reveal(fits && (playing || pending))
  }
  if (!box) return
  const { x, y, unit } = box
  const width = Math.max(96, unit * .94)
  const faceHeight = 56
  cabinet.width = width / (.94 * unit)
  cabinet.lift = Math.max(0, faceHeight / unit - .205)
  const style = player.parentElement.style
  style.setProperty('--player-x', x + 'px')
  style.setProperty('--player-y', y + 'px')
  style.setProperty('--unit', unit + 'px')
  style.setProperty('--face-width', width + 'px')
  style.setProperty('--face-height', faceHeight + 'px')
}

// Fit the printed name to the inner rim, including after fonts load or the view changes.
const fitLabel = new ResizeObserver(() => {
  if (!label.offsetWidth) return
  const scale = Math.min(1, (plate.clientWidth - (docked ? 6 : 28)) / label.offsetWidth)
  label.style.transform = 'scaleX(' + scale + ')'
})
fitLabel.observe(plate)
fitLabel.observe(label)

function display(message = records[current].name) {
  const action = pending ? 'Cancel loading' : playing ? 'Pause' : 'Play'
  player.title = action + ' gramophone'
  player.setAttribute('aria-label', player.title)
  player.classList.toggle('playing', playing)
  trigger.classList.toggle('playing', playing)
  playButton.setAttribute('aria-label', action)
  playButton.title = action
  playButton.classList.toggle('loading', pending)
  playButton.querySelector('path').setAttribute('d', pending ? 'M4 4h12v12H4z'
    : playing ? 'M4 3h4v14H4zm8 0h4v14h-4z' : 'M5 2.5v15L17.5 10z')
  label.textContent = message
}

const volumeKey = 'portfolio-music-volume'
try {
  const saved = localStorage.getItem(volumeKey)
  if (saved !== null && /^\d{1,3}$/.test(saved)) volume.value = saved
} catch {}
let lastAudible = volume.valueAsNumber || 32

function applyVolume() {
  if (ready) widget.setVolume(Math.round(volume.valueAsNumber * records[current].gain))
}
function updateVolume() {
  const level = volume.valueAsNumber
  if (level > 0) lastAudible = level
  volume.style.setProperty('--level', level + '%')
  volume.setAttribute('aria-valuetext', level + '%')
  volume.title = 'Music volume ' + level + '%'
  mute.title = level ? 'Mute music' : 'Unmute music'
  mute.setAttribute('aria-label', mute.title)
  mute.querySelector('.waves').setAttribute('d', level
    ? 'M15.5 8.5a5 5 0 0 1 0 7M18.6 5.5a9 9 0 0 1 0 13'
    : 'M16 9l6 6m-6 0 6-6')
  applyVolume()
}
function saveVolume() {
  try { localStorage.setItem(volumeKey, volume.value) } catch {}
}
volume.oninput = updateVolume
volume.onchange = saveVolume
mute.onclick = () => {
  volume.value = volume.valueAsNumber ? 0 : lastAudible
  updateVolume()
  saveVolume()
}
updateVolume()
display()

function library() {
  if (window.SC?.Widget) return Promise.resolve(window.SC.Widget)
  if (!api) {
    api = new Promise((resolve,reject) => {
      const script = document.createElement('script')
      script.src = 'https://w.soundcloud.com/player/api.js'
      script.onload = () => window.SC?.Widget ? resolve(window.SC.Widget) : script.onerror()
      script.onerror = () => { script.remove(); api = null; reject(new Error('Player unavailable')) }
      document.head.append(script)
    })
  }
  return api
}

function reset() {
  version++
  clearTimeout(timeout)
  clearTimeout(endTimer)
  widget?.pause()
  mount.replaceChildren()
  widget = null
  playing = pending = ready = false
}
function fail() {
  reset()
  display('Unavailable · Retry or skip')
}

async function load(index) {
  reset()
  current = (index + records.length) % records.length
  const token = version
  pending = true
  display()
  timeout = setTimeout(fail, 22000)
  try {
    const Widget = await library()
    if (token !== version) return
    const frame = document.createElement('iframe')
    frame.title = 'SoundCloud audio'
    frame.tabIndex = -1
    frame.allow = 'autoplay; encrypted-media'
    frame.src = 'https://w.soundcloud.com/player/?' + new URLSearchParams({
      url: 'https://api.soundcloud.com/tracks/' + records[current].id,
      color: '#945022', auto_play: false, show_comments: false, show_artwork: true
    })
    mount.append(frame)
    widget = Widget(frame)
    const bind = (event, fn) => widget.bind(event, data => { if (version === token) fn(data) })
    const { endMs } = records[current]
    if (endMs) {
      // Follow the stream clock so loading, buffering and pauses do not consume the minute.
      const checkEnd = position => {
        if (version !== token || !playing) return
        clearTimeout(endTimer)
        const remaining = endMs - position
        if (remaining <= 0) load(current + 1)
        else if (remaining <= 1000) {
          endTimer = setTimeout(() => widget.getPosition(checkEnd), Math.max(10, remaining))
        }
      }
      bind(Widget.Events.PLAY_PROGRESS, event => checkEnd(event.currentPosition))
    }
    bind(Widget.Events.READY, () => {
      if (ready) return
      ready = true
      clearTimeout(timeout)
      applyVolume()
      timeout = setTimeout(() => {
        pending = false
        display('Tap to play')
      }, 6500)
      widget.play()
    })
    bind(Widget.Events.PLAY, () => {
      clearTimeout(timeout)
      pending = false
      playing = true
      applyVolume()
      display()
    })
    bind(Widget.Events.PAUSE, () => {
      if (!playing) return
      clearTimeout(endTimer)
      playing = false
      display()
    })
    bind(Widget.Events.FINISH, () => load(current + 1))
    bind(Widget.Events.ERROR, fail)
  } catch {
    if (version === token) fail()
  }
}

function toggle() {
  if (pending) { reset(); display(); return }
  if (!ready) { load(current); return }
  if (playing) widget.pause()
  else widget.play()
}
player.onclick = () => {
  if (docked) reveal(true)
  toggle()
}
playButton.onclick = toggle
controls.querySelector('#record-prev').onclick = () => load(current - 1)
controls.querySelector('#record-next').onclick = () => load(current + 1)
player.onkeydown = event => {
  if (!['ArrowLeft','ArrowRight'].includes(event.key)) return
  event.stopPropagation()
  event.preventDefault()
  if (docked) reveal(true)
  if (!event.repeat) load(current + (event.key === 'ArrowRight' ? 1 : -1))
}

trigger.onclick = () => {
  reveal(controls.hidden)
  if (!controls.hidden) playButton.focus({ preventScroll:true })
}
function dismiss(event) {
  if (controls.hidden || (docked && (playing || pending))) return
  if (!event.target.closest('#gramophone, #record-controls, #record-switch')) reveal(false)
}
document.addEventListener('pointerdown', dismiss)
document.addEventListener('focusin', dismiss)
document.addEventListener('keydown', event => {
  if (controls.hidden) return
  if (event.key === 'Escape' && (!docked || controls.contains(event.target) || event.target === player)) {
    event.stopPropagation()
    reveal(false)
    const button = docked ? player : trigger
    button.focus({ preventScroll:true })
  } else if (controls.contains(event.target) && event.key.startsWith('Arrow')) {
    // Native range keys must never turn a page or switch books.
    event.stopPropagation()
  }
})
