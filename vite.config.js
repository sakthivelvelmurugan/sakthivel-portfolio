import { statSync } from 'node:fs'
import { playlist } from './src/playlist.js'

export default {
  plugins: [{
    name: 'local-recordings',
    transformIndexHtml() {
      const files = playlist.map(track => track.file).filter(file => {
        const info = statSync(new URL('./public/music/' + file, import.meta.url), { throwIfNoEntry:false })
        return info?.isFile() && info.size > 0
      })
      return [{ tag:'meta', attrs:{ name:'portfolio-records', content:files.join(',') } }]
    }
  }],
  resolve: { alias: [{ find: /^three$/, replacement: 'three/src/Three.js' }] },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/three/src/renderers/shaders/ShaderChunk/')) return 'shaders'
          if (id.includes('/three/')) return 'three'
        }
      }
    }
  }
}
