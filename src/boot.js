import '@fontsource-variable/fraunces'
import '@fontsource-variable/fraunces/wght-italic.css'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource/instrument-serif'
import '@fontsource/instrument-serif/400-italic.css'
import './style.css'
import { quickView } from './quick.js'
import { placePlayer } from './music.js'
import { setShelfThemeHandler } from './theme.js'

import './a11y.js'
import './library.css'
import './reader.css'
import './sound.js'
import './access.css'
import './music.css'
import './quick.css'
import './header.css'



function showReader() {
  placePlayer(null)
  document.querySelector('#keyboard').hidden = true
  document.querySelector('#read').close()
  document.body.classList.remove('open', 'pages')
  document.body.classList.add('qv', 'reader')
  const quick = document.querySelector('#quick')
  quick.innerHTML = quickView()
  quick.hidden = false
  setShelfThemeHandler(null)
}

async function start() {
  const canvas = document.createElement('canvas')
  try {
    const context = canvas.getContext('webgl2', { alpha: true, antialias: false })
    if (context) {
      const { init } = await import('./main.js')
      await init(canvas, context)
      canvas.addEventListener('webglcontextlost', showReader, { once: true })
      return
    }
  } catch (error) {
    console.warn('Opening the text portfolio', error)
  }
  showReader()
}

start()
