import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Keep the painted wall in the same colour space as the selected CSS swatch.
// All falloff, trim and window light are evaluated in the wall's single pass.
export function plasterWall(scene, finishes, centre) {
  const uniforms = {
    paint:{value:finishes.paint}, panes:{value:finishes.windowLight},
    pigment:{value:new THREE.Color()}, night:{value:0}, opacity:{value:1},
    lamp:{value:new THREE.Vector2()}, power:{value:0}, spill:{value:0}, centre:{value:centre},
    backdrop:{value:null}, tint:{value:new THREE.Color()}, cached:{value:false}
  }
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec2 wall, screen;
      void main() {
        wall = (modelMatrix * vec4(position, 1.)).xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        screen = gl_Position.xy / gl_Position.w * .5 + .5;
      }
    `,
    fragmentShader:`
      uniform sampler2D paint, panes, backdrop;
      uniform vec3 pigment, tint;
      uniform bool cached;
      uniform float night, power, spill, opacity, centre;
      uniform vec2 lamp;
      varying vec2 wall, screen;
      void main() {
        if (cached) {
          // The capture is already tone mapped. Alpha masks off the furniture.
          vec4 room = texture2D(backdrop,screen);
          gl_FragColor = vec4(room.rgb * mix(tint,vec3(1.),room.a),opacity);
          return;
        }
        float wash = texture2D(paint, wall * .25).r;
        float window = texture2D(panes, screen * .92 + .04).r;
        float reach = 1. - smoothstep(.08, .95, screen.x - .23 * screen.y);
        float pool = window * reach;
        vec2 p = screen - vec2(.5,.65);
        float edge = dot(p,p);
        vec3 day = vec3(.80,.79,.78) + pool * vec3(.43,.33,.18) - .54 * edge;
        vec3 dusk = vec3(.79,.85,1.08) + pool * vec3(.09,.15,.33) - 1.1 * edge;
        vec3 colour = pigment * mix(day,dusk,night) * (1. + (wash - .86) * .96);

        // Occlusion follows the book row, the wall joint and the underside of the ledge.
        vec2 corner = max(abs(wall - vec2(centre,.0)) - vec2(centre,1.42),0.);
        float joint = wall.y + 1.56;
        colour *= 1. - .51 * exp(-3.7 * length(corner));
        colour *= 1. - .78 * exp(-abs(joint) * (joint > 0. ? 5. : 1.72));
        if (joint < 0.) {
          float brace = abs(mod(wall.x + .7 + .38*joint, 2.2) - 1.1);
          float fade = smoothstep(-.98,-.3,joint) * (1. - smoothstep(2.25,2.8,abs(wall.x-2.6)));
          colour *= 1. - .42 * fade * exp(-10.*brace);
        }
        if (joint < -.25) {
          float rail = min(abs(fract((wall.x - centre) * .5) - .5) * 2., -(joint+.25));
          float trim = smoothstep(.075,.105,rail) - smoothstep(.105,.135,rail);
          float recess = smoothstep(.135,.17,rail) - smoothstep(.17,.21,rail);
          colour *= .91 + .19 * trim - .21 * recess;
        }
        vec2 d = (wall - lamp) * vec2(.62,.83);
        float lampPool = power * exp(-dot(d,d)) * smoothstep(-.4,.38,joint);
        colour += lampPool * vec3(.43,.182,.058);
        // In portrait the lamp is beyond the right edge of the composition.
        vec2 offscreen = (screen - vec2(1.1,.38)) * vec2(2.8,4.5);
        float glow = spill * exp(-dot(offscreen,offscreen));
        colour += glow * vec3(.14,.054,.014);
        float mask = smoothstep(.0,.24,lampPool+.3*glow);
        gl_FragColor = vec4(colour,opacity < 0. ? mask : opacity);
        #include <colorspace_fragment>
      }
    `
  })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(160,96),material)
  mesh.layers.enable(1)
  // Opaque bindings can reject covered wall pixels before the fragment shader.
  mesh.renderOrder = 1
  mesh.position.set(centre,0,-2.4)
  scene.add(mesh)
  return {
    color:uniforms.pigment.value,
    uniforms,
    update(open, dark, source, power, spill) {
      mesh.visible = open < .99
      material.transparent = open > .003
      uniforms.opacity.value = 1-open
      uniforms.night.value = +dark
      uniforms.lamp.value.set(source.x,source.y+.08)
      uniforms.power.value = power
      uniforms.spill.value = +spill
    }
  }
}

// Retain the room on the GPU while the bindings turn. Layer 1
// contains the books, their moving contacts, the lights and the tinted wall.
export function shelfRenderer(renderer, scene, camera, plaster, volumes) {
  const { backdrop, cached, pigment, tint, opacity } = plaster.uniforms
  const original = new THREE.Color()
  let key, captured = 0
  return function render(cacheKey, moving, now, resting, open) {
    if (open === 1) {
      renderer.render(scene,camera)
      return
    }
    // Fade the last room behind the opening book. This avoids compiling
    // translucent versions of the brass, glass and wood during the turn.
    if (!cacheKey || (open && key !== cacheKey)) {
      key = null
      renderer.render(scene,camera)
      return
    }
    // Prepare the backdrop between gestures so the first drag frame only
    // needs to draw books. Keep the clock and other props live while idle.
    if (!open && !moving && !resting && key === cacheKey && now-captured < 500) {
      renderer.render(scene,camera)
      return
    }
    if (key !== cacheKey || (!open && !moving && (!resting || now-captured >= 100))) {
      const {width,height} = renderer.domElement
      const image = backdrop.value?.image
      if (image?.width !== width || image.height !== height) {
        backdrop.value?.dispose()
        backdrop.value = new THREE.FramebufferTexture(width,height)
      }
      // Use alpha to distinguish the wall from the warm lamp glow and props.
      // Keep the previous shadow map until the books land.
      volumes.visible = false
      opacity.value = -1
      renderer.render(scene,camera)
      renderer.copyFramebufferToTexture(backdrop.value)
      original.copy(pigment.value).convertLinearToSRGB()
      volumes.visible = true
      opacity.value = 1
      key = cacheKey
      captured = now
    }
    const ratio = tint.value.copy(pigment.value).convertLinearToSRGB()
    ratio.r /= original.r
    ratio.g /= original.g
    ratio.b /= original.b
    cached.value = true
    camera.layers.set(1)
    renderer.render(scene,camera)
    camera.layers.set(0)
    cached.value = false
  }
}

export function casework(scene, finishes) {
  const furniture = new THREE.Group()
  scene.add(furniture)
  const timber = new THREE.MeshStandardMaterial({...finishes.walnut,vertexColors:true})
  const brass = new THREE.MeshStandardMaterial({color:0xf0bf76,metalness:.53,roughness:.31,...finishes.brushed})
  const iron = new THREE.MeshStandardMaterial({color:0x39312a,metalness:.65,roughness:.46})
  const part = (geometry, material, x,y,z) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(x,y,z)
    furniture.add(mesh)
    return mesh
  }
  const slab = new RoundedBoxGeometry(96,.14,2.6,2,.024)
  // Continue the grain over the rounded front moulding at a constant world scale.
  const {position,uv} = slab.attributes
  const stain = []
  for (let i=0;i<position.count;i++) {
    uv.setXY(i,position.getX(i)/5.6,(position.getY(i)-position.getZ(i))/2.8)
    const tone = .35 + .65 * THREE.MathUtils.smoothstep(position.getY(i),-.05,.07)
    stain.push(tone,tone,tone)
  }
  slab.setAttribute('color',new THREE.Float32BufferAttribute(stain,3))
  const ledge = part(slab,timber,0,-1.57,-1.1)
  ledge.receiveShadow = true
  part(new THREE.BoxGeometry(96,.012,.009),brass,0,-1.593,.2)
  for (const x of [.4,2.6,4.8]) {
    const brace = new THREE.Shape()
    brace.moveTo(-.68,0)
    brace.lineTo(.68,0)
    brace.lineTo(.68,-.09)
    brace.quadraticCurveTo(-.35,-.08,-.54,-.58)
    brace.lineTo(-.68,-.58)
    const metal = part(new THREE.ExtrudeGeometry(brace,{depth:.09,bevelThickness:.014,bevelSize:.014,bevelSegments:2}),
      iron,x+.045,-1.65,-1.64)
    metal.rotation.y = -Math.PI/2
    metal.castShadow = true
    part(new THREE.SphereGeometry(.031,12,8),brass,x,-2.07,-2.01)
  }
  return { ledge, fade(amount) {
    furniture.visible = amount > .01
    for (const m of [timber,brass,iron]) {
      m.transparent = amount < 1
      m.opacity = amount
    }
  } }
}

// Local soft occlusion is independent of shadow-map resolution. These footprints
// move with the bindings and props, even when the directional map is cached.
export function contactShadows(scene) {
  const geometry = new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2)
  const maps = [false,true].map(square => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 64
    const g = canvas.getContext('2d'), image = g.createImageData(64,64)
    for (let y=0;y<64;y++) for (let x=0;x<64;x++) {
      const dx = Math.abs(x-31.5)/32, dy = Math.abs(y-31.5)/32
      const d = square ? Math.max(dx,dy) : Math.hypot(dx,dy)
      image.data[(y*64+x)*4+3] = 255 * (1-THREE.MathUtils.smoothstep(d,.45,1))
    }
    g.putImageData(image,0,0)
    return new THREE.CanvasTexture(canvas)
  })
  return (square = false, parent = scene) => {
    const contact = new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({
      color:0x140801, transparent:true, toneMapped:false, depthWrite:false, map:maps[+square]
    }))
    contact.visible = false
    parent.add(contact)
    return (x,z,w,d,opacity) => {
      contact.visible = opacity > .01
      contact.position.set(x,-1.497,z)
      contact.scale.set(w,1,d)
      contact.material.opacity = opacity
    }
  }
}
