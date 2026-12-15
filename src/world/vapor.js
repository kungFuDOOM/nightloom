import {
  BackSide, BoxGeometry, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial
} from 'three'
import { rng } from './batch.js'
import { eddies, vertex, fragment } from './vapor/steam.js'
import { motes } from './vapor/motes.js'

// x, y, z at the lip, clear radius and nominal height. The rest of the
// openings are registered when the chimneys and manhole covers are placed.
const vents = [
  [-8.33, .89, 14.21, .118, 2.25],
  [6.15, .72, -13.28, .15, 2.8],
  [-8.56, 1.1, -20.25, .168, 3.25]
]

export function vapor(ctx) {
  const sources = vents.concat(ctx.plumes ?? [])
  const random = rng(91823)
  const opening = [], shape = []
  for (const [x, y, z, r, h] of sources) {
    opening.push(x, y, z, h)
    shape.push(r / h, random(), random())
  }

  const box = new BoxGeometry()
  const geometry = new InstancedBufferGeometry()
  geometry.setAttribute('position', box.attributes.position)
  geometry.setIndex(box.index)
  geometry.setAttribute('opening', new InstancedBufferAttribute(new Float32Array(opening), 4))
  geometry.setAttribute('shape', new InstancedBufferAttribute(new Float32Array(shape), 3))
  geometry.instanceCount = sources.length

  const material = new ShaderMaterial({
    defines: { ROOFLIGHT: !!ctx.u.solar_active, STEPS: ctx.low ? 8 : 12 },
    uniforms: { ...ctx.u, flowField: { value: eddies() } },
    vertexShader: vertex, fragmentShader: fragment,
    side: BackSide, transparent: true, depthWrite: false
  })
  const steam = new Mesh(geometry, material)
  steam.name = 'Chimney, vent and street steam'
  steam.frustumCulled = false
  steam.userData.dynamic = true
  ctx.scene.add(steam)
  motes(ctx)
}
