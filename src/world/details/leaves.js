import {surfaceOffset} from '../../render/offset.js'
import {
  Color, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh,
  LinearSRGBColorSpace, Object3D, PlaneGeometry, ShaderMaterial, Sphere, Vector3
} from 'three'
import { Batch, rng } from '../batch.js'

// Plane, ginkgo and elm. Each edge folds back from a low centre rib.
const shapes = [
  [[0,27],[-24,36],[-18,25],[-34,22],[-52,-2],[-37,-3],[-39,-20],[-15,-13],[-19,-36],[-9,-30],[1,-58],
   [12,-28],[19,-32],[15,-12],[44,-21],[37,-5],[49,-1],[31,18],[18,21],[23,32]],
  [[0,31],[-37,1],[-53,-22],[-40,-31],[-30,-28],[-31,-36],[-8,-40],[0,-19],[6,-37],
   [33,-34],[30,-27],[41,-29],[50,-17],[36,4]],
  [[1,32],[-13,29],[-22,15],[-26,-3],[-22,-24],[-13,-31],[1,-54],[17,-30],[23,-17],[20,-15],[24,2],[15,26]]
]
const ochres = [0xc37447, 0x925443, 0xe59342, 0xd85a3c, 0xb99652, 0x9a7648, 0x943e3d, 0xc94a3b]
const choose = (random, list) => list[Math.floor(random() * list.length)]
const TAU = 2 * Math.PI

function leaf(b, type, size, color, rand) {
  const s = size / 100
  const curl = .1 + rand() * .23
  const twist = rand() * .32 - .16
  const edge = shapes[type].map(([x,z]) => [
    s * x, s * (1.6 + curl * Math.abs(x) + twist * x * z / 42 + z*z * .0035 + rand()*4), s * z
  ])
  const base = type === 1 ? 18 : 5
  const o = [0,s * 1.5,s * base]
  const style = { color, kind:'leaf' }
  for (let i = 0; i < edge.length; i++) {
    style.ao = (edge[i][0] < 0 ? .79 : .97) + rand() * .09
    b.tri(o, edge[(i + 1) % edge.length], edge[i], style)
  }
  // Crooked petiole and a hairline of light on the crease.
  const end = [s * 9,s * 4,s * 59]
  b.quad([-s*1.5,s*3,s*24],[s*2,s*3,s*24],end,[s*6,end[1],end[2]],{ color, ao:.65 })
  const tip = edge[type===1 ? 6 : Math.floor(edge.length / 2)]
  b.tri([-1.5*s,s*4,s*base],[1.5*s,s*4,s*base],[tip[0],tip[1]+s,tip[2]],{color,ao:1.17,glow:.045})
  return [o,end,...edge]
}

// Short drifts leave the open tar entirely clear between them.
export function drifts(ctx,b) {
  const rand = rng(79108)
  function drift(x,z,n,rx,rz,angle=0) {
    const y = x>20 ? -2.55 : 0
    ctx.contact(x,y-.004,z,rx*1.3,rz*1.4,.26,angle)
    b.push(x,y,z,angle)
    for (let i=0; i<n; i++) {
      const a = rand()*TAU, d = .08 + .96*rand()
      const size = .075 + .086*rand()**1.4
      const h = .002+.015*(1-d)**2*rand()
      const dx = rx*Math.cos(a)*d, dz = rz*Math.sin(a)*d, yaw = rand()*TAU
      b.push(dx,h,dz,yaw)
      const wx = x+dx*Math.cos(angle)+dz*Math.sin(angle)
      const wz = z+dz*Math.cos(angle)-dx*Math.sin(angle)
      ctx.contact(wx,y-.004,wz,size*.49,size*.61,.37,angle+yaw)
      const shape = choose(rand,[0,0,1,2,2])
      leaf(b,shape,size,shape === 1 && rand() < .7 ? 0xe6ac46 : choose(rand,ochres),rand)
      b.pop()
    }
    b.pop()
  }
  drift(-4.7,8.72,9,.17,.51)
  drift(-3.87,9.58,3,.28,.23)
  drift(3.42,13.65,8,.56,.2,-.3)
  drift(2.28,13.15,2,.29,.22)
  drift(15.37,20.18,18,.18,1.36)
  drift(14.76,19.7,3,.57,.21)
  drift(.9,2.61,6,.31,.12)
  drift(-14.97,24.42,9,.45,.1)
  drift(-1.6,24.44,4,.28,.09)
  drift(-6.21,-18.15,8,.17,.47)
  drift(4.48,-14.31,10,.35,.5)
  drift(-12.1,-28.41,6,.61,.13)
  drift(-6.31,-23.92,3,.28,.23)
  drift(15.33,-9.63,24,.21,.18)
  drift(14.51,-9.62,5,.62,.14)
  drift(-3.94,-9.64,4,.29,.15)
  drift(22.55,14.07,9,.13,.39)
  drift(39.37,-22,13,.2,1.38)
  drift(39.16,23.7,21,.3,.72)
  drift(38.84,22.33,3,.51,.33)
  drift(31,-16.48,2,.2,.05)
  drift(29.51,16.62,5,.24,.14)
  drift(39.32,-14.82,8,.17,.27)
}

// A gust plucks a leaf off the deck. It banks as it rises, autorotates,
// skips over the tar once and slides to rest under the next upstand.
// [from x,z, to x,z, peak height, duration, repeat, phase, tint]
const flights = [
  [-4.76,8.8,3.28,13.57,.88,6.6,22.1,1.84,0xf19f44],
  [-4.62,8.6,3.63,13.59,.34,7,22.1,.76,0xd85d3c],
  [-3.91,9.62,3.5,13.64,1.32,5.4,28.4,15,0xc94832],
  [-6.17,-18.24,4.56,-14.32,1.65,7.1,19.3,3.4,0xe38d39],
  [-6.2,-18.09,4.46,-14.04,.39,7.5,19.3,2.24,0xf0c85d],
  [-12.1,-28.42,-6.33,-23.96,.77,5.5,22.36,13.3,0xd85846],
  [22.6,14.12,29.51,16.62,1.22,5.7,26.21,.32,0xf1af4c],
  [31.1,-16.5,39.27,-14.85,1.04,6.25,24.1,13.3,0xda563b],
  [31,-16.41,39.3,-14.76,.58,5.15,24.1,11.81,0xe59c44],
]
const clamp = v => Math.min(1,Math.max(0,v))
const ease = v => clamp(v)**2 * (3-2*clamp(v))

// Fleeting contact shadow under a skittering leaf. The edge grows softer
// with distance to the deck and disappears when the leaf lifts away.
function contacts(ctx) {
  const geometry = new PlaneGeometry(1,1).rotateX(-Math.PI*.5)
  geometry.setAttribute('weight',new InstancedBufferAttribute(new Float32Array(flights.length),1))
  const mat = new ShaderMaterial({
    transparent:true, depthWrite:false, ...surfaceOffset(ctx),
    vertexShader:`
      varying vec2 spot;
      varying float alpha;
      attribute float weight;
      void main() {
        spot=uv*2.-1.;
        alpha=weight;
        gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 spot;
      varying float alpha;
      void main() {
        float g=1.-smoothstep(.04,1.,dot(spot,spot));
        gl_FragColor=vec4(.048,.02,.099,g*g*alpha);
      }`
  })
  const mesh = new InstancedMesh(geometry,mat,flights.length)
  mesh.name = 'Windfalls • shade'
  return mesh
}

export function gusts(ctx) {
  const geo = new Batch()
  const hull = leaf(geo,0,1,0xffffff,rng(29341))
  const material = ctx.material({side:DoubleSide,dynamic:true})
  const mesh = new InstancedMesh(geo.geometry(),material,flights.length)
  mesh.name = 'Windfalls'
  const shadow = contacts(ctx)
  const weight = shadow.geometry.getAttribute('weight')
  const hues = flights.map(f => new Color().setHex(f[8],LinearSRGBColorSpace))
  for (const layer of [mesh,shadow]) {
    layer.userData.dynamic = true
    layer.instanceMatrix.setUsage(DynamicDrawUsage)
    layer.boundingSphere = new Sphere(new Vector3(12,0,-6),43)
    ctx.scene.add(layer)
  }
  const pose = new Object3D()
  function animate(t) {
    const wind = ctx.u.wind.value
    let count = 0
    for (let i=0; i<flights.length; i++) {
      const [x,z,X,Z,h,d,period,phase] = flights[i]
      const age = ((t+phase)%period+period)%period
      if (age>=d+2.2 && age<=period-1.9) continue
      const u = clamp(age/d)
      const drift = ease(u)
      const a = clamp((u-.05)/.68), hop = clamp((u-.73)/.13), tap = clamp((u-.86)/.055)
      const air = Math.sin(Math.PI*a)
      const bounce = 4*hop*(1-hop)
      const beat = age*(7.6+i%3) + i*1.8
      const arc = air*(1+.07*Math.sin(beat)+.19*Math.sin(TAU*a))
      const lift = (.65 + wind*.47) * h * arc + (.04+.063*h)*bounce + .091*tap*(1-tap)
      const lateral = arc*(.43*Math.sin(TAU*a+i) + .081*Math.sin(beat))
      const reveal = age<d+2.2 ? 1-ease(age-d-1.2) : ease(age-period+1.9)
      const size = (.141 + .011*(i%4))*reveal
      pose.rotation.set(
        .66*air*Math.sin(beat+.6)+bounce*.58,
        i*4.21 + TAU*drift*(i%2 ? -1.7 : 1.25) + arc*.45*Math.sin(beat*.5),
        TAU*(ease((u-.06)*4)+ease((u-.55)*6)) + air*.84*Math.sin(beat) + .56*bounce,
        'YXZ')
      pose.scale.set(size*(.83+.12*(i%3)),size,size)
      pose.position.set(
        x+(X-x)*drift-.35*lateral,
        (x>20 ? -2.55 : 0)+.005,
        z+(Z-z)*drift+lateral)
      pose.updateMatrix()
      // Keep the actual contact point on the deck, even during an edge-on skip.
      const m = pose.matrix.elements
      let low = 0
      for (let j=0;j<hull.length;j++) {
        const v = hull[j]
        low = Math.min(low,m[1]*v[0]+m[5]*v[1]+m[9]*v[2])
      }
      m[13] += Math.max(-low,lift)
      mesh.setMatrixAt(count,pose.matrix)
      mesh.setColorAt(count,hues[i])
      pose.rotation.set(0,pose.rotation.y,0)
      pose.scale.set(size+lift*.37,1,size*1.31+lift*.4)
      pose.updateMatrix()
      shadow.setMatrixAt(count,pose.matrix)
      weight.setX(count,.53*(1-ease(lift*4.5)))
      count++
    }
    mesh.count=shadow.count=count
    if(count) {
      mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
      shadow.instanceMatrix.needsUpdate=weight.needsUpdate=true
    }
  }
  animate(0)
  ctx.tick(animate)
}
