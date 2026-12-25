import { playlist } from './src/playlist.js'

export async function withTestPlaylist(page, files = playlist.map(track => track.file)) {
  await page.route('**/', async route => {
    const response = await route.fetch()
    const html = await response.text()
    const body = html.replace(/<meta name="portfolio-records"[^>]*>/, '<meta name="portfolio-records" content="' + files.join(',') + '">')
    await route.fulfill({ response, body })
  })
}

// Control the playback clock for deterministic pause, cutoff and stale-event tests.
export async function mockRecords(page) {
  await page.evaluate(() => {
    globalThis.Audio = class {
      paused = true
      currentTime = 0
      set volume(value) { globalThis.level = Math.round(value * 100) }
      async play() {
        this.paused = false
        globalThis.recordSource = this.src
        globalThis.progress = ms => {
          this.currentTime = ms / 1000
          this.ontimeupdate()
        }
        this.onplaying()
      }
      pause() { this.paused = true }
      removeAttribute() {}
      load() {}
    }
  })
}
