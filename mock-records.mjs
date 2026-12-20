// Exercise the browser controls offline without loading third-party streams.
export async function mockRecords(page) {
  await page.route('https://w.soundcloud.com/**',route=>route.fulfill({contentType:'text/html',body:'<html></html>'}))
  await page.evaluate(()=>{
    const Widget = () => {
      const handlers = {}
      let position = 0
      globalThis.progress = ms => {
        position = ms
        handlers.progress?.({ currentPosition: ms })
      }
      return {
        bind(event,fn) { handlers[event] = fn; if(event==='ready') queueMicrotask(fn) },
        getPosition(callback) { callback(position) },
        play() { handlers.play() }, pause() { handlers.pause() }, setVolume(v) { globalThis.level = v }
      }
    }
    Widget.Events = {READY:'ready', PLAY:'play', PLAY_PROGRESS:'progress', PAUSE:'pause', FINISH:'end',ERROR:'error'}
    globalThis.SC = {Widget}
  })
}
