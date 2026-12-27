import * as THREE from 'three'

// Opaline green glass, with a rolled lower rim and rounded shoulders.
function shadeGeometry() {
  const positions = [], indices = [], uv = []
  const sections = [[-.464,0],[-.462,.72],[-.45,.88],[-.412,.97],[-.36,1],
    [.36,1],[.412,.97],[.45,.88],[.462,.72],[.464,0]]
  const steps = 32
  for (const [x,r] of sections) {
    for (let i=0;i<=steps;i++) {
      const a = i/steps * Math.PI
      const y = .34 * Math.sin(a)**.68
      const z = .27 * Math.cos(a)
      positions.push(x,.84+.16+(y-.16)*r,z*r)
      uv.push(x+.5,y/.34)
      const p = positions.length/3-1
      if (p > steps && i > 0) indices.push(p-steps-2,p-1,p,p-steps-2,p,p-steps-1)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function bankersLamp(material, texture, halo, isLit) {
  const g = new THREE.Group()
  const brass = material({color:0xd6a24c,metalness:.91,roughness:.24,envMapIntensity:1.25})
  const bronze = material({color:0x63401e,metalness:.78,roughness:.36})
  const part = (shape, finish, x=0,y=0,z=0) => {
    const mesh = new THREE.Mesh(shape,finish)
    mesh.position.set(x,y,z)
    mesh.castShadow = true
    g.add(mesh)
    return mesh
  }
  const turned = (profile,finish) => part(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),40),finish)
  turned([[0,0],[.31,0],[.322,.016],[.317,.044],[.3,.05],[.294,.072],[.277,.078],
    [.258,.101],[.148,.124],[.098,.16],[.088,.19],[.066,.202],[.049,.233],[.037,.24],
    [.033,.777],[.056,.79],[.055,.82],[.096,.848],[0,.85]],brass)
  for (const [r,y] of [[.304,.052],[.087,.192],[.04,.268],[.04,.742]]) {
    part(new THREE.TorusGeometry(r,.008,8,40),bronze,0,y).rotation.x = Math.PI/2
  }
  const tint = texture(128,128,(c,w,h)=>{
    const color = c.createLinearGradient(0,0,0,h)
    color.addColorStop(0,'#073729')
    color.addColorStop(.42,'#075438')
    color.addColorStop(.9,'#17a363')
    color.addColorStop(1,'#84edac')
    c.fillStyle = color
    c.fillRect(0,0,w,h)
  })
  const emerald = material({map:tint,color:0x99c4bb,roughness:.17,envMapIntensity:.9,emissiveMap:tint,emissive:0x9affaf})
  const opal = material({color:0xe3d5ad,roughness:.27,emissive:0xffca70})
  part(shadeGeometry(),emerald)
  part(new THREE.SphereGeometry(1,32,12),opal,0,.841).scale.set(.45,.036,.268)
  for (const side of [-1,1]) {
    part(new THREE.CylinderGeometry(.013,.013,.87,12),brass,0,.837,side*.267).rotation.z = Math.PI/2
    part(new THREE.SphereGeometry(.048,16,10),brass,side*.464,.977).scale.x = .75
    const arc = new THREE.CatmullRomCurve3([[0,.78],[.39,.78],[.487,.84],[.49,.98]]
      .map(([x,y]) => new THREE.Vector3(side*x,y,-.035)))
    part(new THREE.TubeGeometry(arc,18,.016,8),brass)
  }
  const chain = new THREE.Group()
  chain.position.set(.34,.83,.12)
  g.add(chain)
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.24,6),bronze)
  cord.position.y = -.12
  const pull = new THREE.Mesh(new THREE.SphereGeometry(.022,12,8),brass)
  pull.position.y = -.24
  chain.add(cord,pull)

  // A narrow bloom at the luminous lip, plus its much softer scattering halo.
  // No full-screen render target, bright-pass threshold or blur over lettering.
  const glow = (w,h,color) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map:halo,color,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false
    }))
    sprite.position.set(0,.815,.31)
    sprite.scale.set(w,h,1)
    sprite.renderOrder = 2
    g.add(sprite)
    return sprite
  }
  const lip = glow(1.34,.24,0xffd47f), haloLight = glow(1.9,1.2,0xffb153)
  return {g,upd(t,dt,hover,px,fade,light) {
    chain.rotation.z = Math.sin(t*1.4)*(.04+hover*.12)
    const power = isLit() ? light : 0
    emerald.emissiveIntensity = power*1.65
    opal.emissiveIntensity = power*5.5
    lip.visible = haloLight.visible = power > .5
    lip.material.opacity = .55*fade*power
    haloLight.material.opacity = .25*fade*power
  }}
}
