import '@fontsource-variable/fraunces'
import '@fontsource-variable/fraunces/wght-italic.css'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource/instrument-serif'
import '@fontsource/instrument-serif/400-italic.css'
import './style.css'
import { quickView } from './quick.js'
import { placePlayer } from './music.js'

import './a11y.js'
import './library.css'
import './reader.css'
import './sound.js'
import './access.css'
import './music.css'



function showReader() {
  placePlayer(null)
  document.querySelector('#keyboard').hidden = true
  document.querySelector('#read').close()
  document.body.classList.remove('open', 'pages')
  document.body.classList.add('qv', 'reader')
  const quick = document.querySelector('#quick')
  quick.innerHTML = quickView()
  quick.hidden = false
  const theme = document.querySelector('#dm')
  theme.onclick = () => {
    const dark = document.body.classList.toggle('dark')
    theme.textContent = dark ? 'Light' : 'Dark'
    theme.setAttribute('aria-pressed', String(dark))
  }
}

async function start() {
  const canvas = document.createElement('canvas')
  try {
    const context = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' })
    if (context) {
      const { init } = await import('./main.js')
      await Promise.allSettled([
        document.fonts.load('600 40px "Fraunces Variable"'),
        document.fonts.load('italic 40px "Fraunces Variable"'),
        document.fonts.load('600 30px "JetBrains Mono Variable"'),
        document.fonts.load('40px "Instrument Serif"'),
        document.fonts.load('italic 40px "Instrument Serif"')
      ])
      init(canvas, context)
      canvas.addEventListener('webglcontextlost', showReader, { once: true })
      return
    }
  } catch (error) {
    console.warn('Opening the text portfolio', error)
  }
  showReader()
}

start()
