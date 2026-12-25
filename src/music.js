import { playlist } from './playlist.js'

const available = document.querySelector('meta[name="portfolio-records"]')?.content.split(',') || []
const records = playlist.filter(record => available.includes(record.file))
export let hasRecords = records.length > 0

const player = document.querySelector('#gramophone')
const trigger = document.querySelector('#record-switch')
const controls = document.querySelector('#record-controls')
const plate = controls.querySelector('.plate')
const label = plate.querySelector('span')
const playButton = controls.querySelector('#record-play')
const mute = controls.querySelector('#record-mute')
const volume = controls.querySelector('#record-volume')
let current = 0, playing = false, pending = false, audio, endTimer, loadTimer, docked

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
  if (!hasRecords) return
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
  const scale = Math.min(1, (plate.clientWidth - (docked ? 6 : 0)) / label.offsetWidth)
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
  controls.querySelector('.record-number').textContent = '0' + (current + 1) + ' / 0' + records.length
  label.textContent = message
}

const volumeKey = 'portfolio-music-volume'
try {
  const saved = localStorage.getItem(volumeKey)
  if (saved !== null && /^\d{1,3}$/.test(saved)) volume.value = saved
} catch {}
let lastAudible = volume.valueAsNumber || 32

function applyVolume() {
  if (audio) audio.volume = volume.valueAsNumber * records[current].gain / 100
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
function syncPlaylist() {
  hasRecords = records.length > 0
  for (const button of controls.querySelectorAll('#record-prev, #record-next')) button.hidden = records.length < 2
  const help = document.querySelector('#record-help')
  help.hidden = !hasRecords
  if (records.length < 2) {
    player.removeAttribute('aria-keyshortcuts')
    help.textContent = 'Click to play or pause.'
  }
  if (!hasRecords) {
    reveal(false)
    trigger.hidden = player.hidden = true
  }
}
syncPlaylist()
if (hasRecords) display()

function reset() {
  clearTimeout(loadTimer)
  clearTimeout(endTimer)
  if (audio) {
    const old = audio
    audio = null
    old.pause()
    old.removeAttribute('src')
    old.load()
  }
  playing = pending = false
}

function start(track, direction = 1) {
  pending = true
  display()
  function failed(error) {
    if (audio !== track) return
    if (error?.name === 'NotAllowedError') {
      reset()
      display('Tap to play')
      return
    }
    reset()
    // Drop broken files for this visit so navigation cannot retry them forever.
    records.splice(current, 1)
    syncPlaylist()
    if (hasRecords) load(direction < 0 ? current - 1 : current, direction)
  }
  track.onerror = failed
  loadTimer = setTimeout(failed, 6000)
  track.play().catch(failed)
}

function load(index, direction = index < current ? -1 : 1) {
  if (!hasRecords) return
  reset()
  current = (index + records.length) % records.length
  const { file, endMs } = records[current]
  const track = audio = new Audio()
  track.src = '/music/' + file
  applyVolume()
  const next = () => { if (audio === track) load(current + 1) }
  function checkEnd() {
    if (track !== audio || track.paused || !endMs) return
    clearTimeout(endTimer)
    const left = endMs - track.currentTime * 1000
    if (left <= 0) next()
    else if (left < 1000) endTimer = setTimeout(checkEnd, Math.max(20, left))
  }
  track.ontimeupdate = checkEnd
  track.onended = next
  track.onplaying = () => {
    if (track !== audio || track.paused) return
    clearTimeout(loadTimer)
    pending = false
    playing = true
    display()
    checkEnd()
  }
  start(track, direction)
}

function toggle() {
  if (pending) { reset(); display(); return }
  if (!audio) { load(current); return }
  if (playing) {
    clearTimeout(endTimer)
    audio.pause()
    playing = false
    display()
  } else start(audio)
}
player.onclick = () => {
  if (docked) reveal(true)
  toggle()
}
playButton.onclick = toggle
controls.querySelector('#record-prev').onclick = () => load(current - 1)
controls.querySelector('#record-next').onclick = () => load(current + 1)
player.onkeydown = event => {
  if (records.length < 2 || !['ArrowLeft','ArrowRight'].includes(event.key)) return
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
