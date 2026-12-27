import * as THREE from 'three'

// Only the colour of the wood is sRGB. Heights, normals and light masks are data.
export async function loadFinishes() {
  const loader = new THREE.TextureLoader()
  const [wood, woodNormal, leather, paper, paint, brass, windowLight] = await Promise.all(
    ['walnut','walnut-n','hide','vellum','limewash','brushed-n','casement']
      .map(file => loader.loadAsync('/materials/' + file + '.webp'))
  )
  wood.colorSpace = THREE.SRGBColorSpace
  for (const tile of [wood, woodNormal, brass, paint, paper]) {
    tile.wrapS = tile.wrapT = THREE.RepeatWrapping
  }

  // Take central differences in image coordinates, where positive Y points down.
  // These small static maps never need a GPU readback or an update during animation.
  function relief(width, height, draw, depth, crown = 0) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d', {willReadFrequently:true})
    draw(ctx)
    const pixels = ctx.getImageData(0, 0, width, height).data
    const data = new Uint8ClampedArray(pixels.length)
    const row = width * 4
    for (let p = 0; p < pixels.length; p += 4) {
      const x = ((pixels[p - 4] - pixels[p + 4]) * depth || 0) + crown * ((p % row) / row - .5)
      const y = (pixels[p + row] - pixels[p - row]) * depth || 0
      const scale = 127 / Math.sqrt(1 + x*x + y*y)
      data[p] = 128 + x * scale
      data[p+1] = 128 + y * scale
      data[p+2] = 128 + scale
      data[p+3] = 255
    }
    const map = new THREE.DataTexture(new Uint8Array(data.buffer), width, height)
    map.flipY = map.generateMipmaps = true
    map.magFilter = THREE.LinearFilter
    map.minFilter = THREE.LinearMipmapLinearFilter
    map.needsUpdate = true
    return map
  }
  const fiber = relief(256, 256, g => g.drawImage(paper.image,0,0,256,256), .009)
  const vellum = { normalMap:fiber, roughnessMap:paper, roughness:.97 }
  const walnut = { map:wood, normalMap:woodNormal, normalScale:new THREE.Vector2(.55,.55), roughness:.4 }
  const brushed = { normalMap:brass, normalScale:new THREE.Vector2(.29,.29) }

  function binding(width, height, stamp, scale = 1) {
    const normalMap = relief(Math.round(width*scale), Math.round(height*scale), g => {
      g.fillStyle = g.createPattern(leather.image, 'repeat')
      g.fillRect(0,0,g.canvas.width,g.canvas.height)
      g.scale(scale,scale)
      stamp(g, width, height)
    }, .0044, width < 200 ? .52 : 0)
    return { normalMap, roughness:.57 }
  }
  const grain = (g,w,h) => {
    g.save()
    g.globalCompositeOperation = 'overlay'
    g.globalAlpha = .29
    g.fillStyle = g.createPattern(leather.image,'repeat')
    g.fillRect(0,0,w,h)
    g.restore()
  }
  return { walnut, brushed, vellum, paint, windowLight, binding, grain }
}

// A small HDR reflection probe. Window mullions, books and a warm strip of
// reflected light break up polished metal without rendering a live cube camera.
export function roomProbe(renderer, compact) {
  const width = compact ? 256 : 512, height = width / 2
  const data = new Uint16Array(width * height * 4)
  const half = THREE.DataUtils.toHalfFloat
  for (let y = 0; y < height; y++) {
    const v = y / height
    for (let x = 0; x < width; x++) {
      const u = x / width, i = (y*width+x)*4
      let level = v > .68 ? .52 : v < .39 ? .14 : .045 + .17 * Math.sin(136*u)**2
      const window = u > .185 && u < .34 && v > .39 && v < .76
      if (window && (u-.185) % .052 > .005 && Math.abs(v-.58) > .009) level = 7
      if (u > .77 && u < .795 && v > .38 && v < .82) level = 4.4
      if (u > .47 && u < .64 && v > .49 && v < .55) level = 1.6
      if (v > .84) level = 1.35
      data[i] = half(level)
      data[i+1] = half(level * (window ? .94 : .76))
      data[i+2] = half(level * (window ? .81 : .55))
      data[i+3] = half(1)
    }
  }
  const panorama = new THREE.DataTexture(data,width,height,THREE.RGBAFormat,THREE.HalfFloatType)
  panorama.mapping = THREE.EquirectangularReflectionMapping
  panorama.needsUpdate = true
  const generator = new THREE.PMREMGenerator(renderer)
  const env = generator.fromEquirectangular(panorama).texture
  generator.dispose()
  panorama.dispose()
  return env
}
