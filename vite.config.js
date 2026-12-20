export default {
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
