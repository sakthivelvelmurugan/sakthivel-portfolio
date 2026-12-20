import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function gramophone(material, texture, reduce, cabinet) {
  const g = new THREE.Group()
  const gold = material({color:0xc78b36, roughness:.3, metalness:.82, envMapIntensity:1})
  const gilt = material({color:0xffce70, roughness:.23, metalness:.88, envMapIntensity:1.2})
  const ebony = material({color:0x1e1111, roughness:.38})
  const wood = material({map:texture(512,128,(c,w,h)=>{
    c.fillStyle='#662f19'
    c.fillRect(0,0,w,h)
    for(let i=0;i<140;i++) {
      c.strokeStyle = i%3 ? '#e494552b' : '#290e0b7a'
      c.beginPath()
      for(let x=0;x<w;x+=4) c.lineTo(x,i+Math.sin(i*.18+x*.029)*2)
      c.stroke()
    }
  }), roughness:.45})
  const mesh = (shape, finish, x,y,z, parent=g) => {
    const m = new THREE.Mesh(shape, finish)
    m.position.set(x,y,z)
    m.castShadow = true
    parent.add(m)
    return m
  }
  const casework = new THREE.Group(), deck = new THREE.Group()
  g.add(casework, deck)
  const layer = (width, height, depth,y, finish) =>
    mesh(new RoundedBoxGeometry(width,height,depth,2,.018),finish,0,y,0,casework)
  const tube = (points,radius,finish) => {
    const path = new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)))
    return mesh(new THREE.TubeGeometry(path,22,radius,10,false),finish,0,0,0,deck)
  }
  for(const x of [-.46,.46]) for (const z of [-.26,.26]) {
    mesh(new THREE.SphereGeometry(.064,16,8),ebony,x,.06,z,casework)
  }
  layer(1.14,.072,.78,.115,wood)
  layer(1.1,.021,.74,.158,gold)
  const face = layer(1.04,.205,.68,.266,wood)
  const trim = layer(1.1,.018,.74,.37,gold)
  const lid = layer(1.14,.056,.78,.406,wood)
  const posts = [-.49,.49].map(x => mesh(new THREE.CylinderGeometry(.016,.016,.192,12),gold,x,.262,.34,casework))
  const grille = mesh(new RoundedBoxGeometry(.49,.145,.03,2,.014),ebony,0,.263,.341,casework)
  for(let i=-5;i<=5;i++) mesh(new THREE.BoxGeometry(.015,.108,.009),gold,i*.04,0,.018,grille)
  for (const x of [-.34,.34]) mesh(new THREE.SphereGeometry(.04,16,10),gilt,x,.002,.009,grille)
  mesh(new THREE.CylinderGeometry(.327,.327,.034,64),gold,-.08,.453,0,deck)
  const record = mesh(new THREE.CylinderGeometry(.323,.323,.015,64),ebony,-.08,.478,0,deck)
  mesh(new THREE.CylinderGeometry(.115,.115,.009,48),material({color:0xac3526}),0,.013,0,record)
  mesh(new THREE.CylinderGeometry(.021,.021,.045,16),gilt,0,.023,0,record)
  mesh(new THREE.SphereGeometry(.014,8,8),gilt,.074,.015,0,record)
  tube([[.41,.425,-.13],[.41,.60,-.12],[.29,.62,.1],[.105,.55,.16],[.094,.497,.16]],.019,gilt)
  const neck = tube([[.38,.43,-.28],[.38,.84,-.28],[.32,.89,-.32],[.19,.76,-.25],[.132,.73,-.14]],.048,gold)
  // Fluted bell with a continuous rolled lip and deep, shaded throat.
  const bell = new THREE.Group()
  bell.position.set(.19,.76,-.25)
  bell.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(-.45,.52,.78).normalize())
  deck.add(bell)
  const positions=[], colors=[], indices=[], lip=[]
  const steps=96, rings=22
  for(let j=0;j<=rings;j++){
    const t=j/rings
    for(let i=0;i<=steps;i++){
      const a=i*Math.PI*2/steps
      const fold=Math.cos(a*12)
      const radius=(.045+.06*t+.355*t**3.4)*(1+.045*fold*t)
      const x=Math.cos(a)*radius, y=Math.sin(a)*radius, z=t*.66
      positions.push(x,y,z)
      const tone=new THREE.Color('#391705').lerp(new THREE.Color('#f7af42'),t**2)
      tone.multiplyScalar(.89+.16*fold)
      colors.push(tone.r,tone.g,tone.b)
      if(j===rings && i<steps) lip.push(new THREE.Vector3(x,y,z))
      if(i<steps && j<rings){
        const n=j*(steps+1)+i
        indices.push(n,n+1,n+steps+1,n+1,n+steps+2,n+steps+1)
      }
    }
  }
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  mesh(geo,material({vertexColors:true,side:THREE.DoubleSide,metalness:.58,roughness:.36}),0,0,0,bell)
  mesh(new THREE.CircleGeometry(.046,32),ebony,0,0,0,bell)
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lip,true),144,.013,8,true),gilt,0,0,0,bell)
  const player = document.querySelector('#gramophone')
  g.rotation.y = .15
  return {g, upd(time, dt, hover){
    // Keep the feet on the shelf and the horn below the certificate frame.
    const { active, lift, width } = cabinet
    const rise = active ? lift : 0
    casework.scale.x = active ? width : 1
    grille.visible = !active
    face.scale.y = 1 + rise / .205
    face.position.y = .266 + rise/2
    for (const post of posts) {
      post.scale.y = face.scale.y
      post.position.y = face.position.y
    }
    trim.position.y = .37 + rise
    lid.position.y = .406 + rise
    deck.position.y = rise
    // Shorten the riser first, then reduce the bell on the smallest cabinets.
    const shorten = Math.min(.14, Math.max(0, rise - .21))
    bell.scale.setScalar(1 - .85 * Math.max(0, rise - .32))
    neck.scale.y = 1 - shorten / .46
    neck.position.y = .43 * (1 - neck.scale.y)
    bell.position.y = .76 - shorten * (.76 - .43) / .46
    // The active cabinet faces the camera so its buttons stay in register.
    g.rotation.y = active ? 0 : .15 + (reduce ? 0 : hover*.1)
    if(reduce) return
    if(player.classList.contains('playing')) record.rotation.y-=dt*Math.PI*10/9
    if(!active) g.position.y+=hover*.03
  }}
}
