// Steam from the street vents, drawn by the city's own steam: the same
// ray-marched plume, fed the vents nearest the player from the dressed
// tiles' 'steam' instances. Page only.
import {BackSide,BoxGeometry,InstancedBufferAttribute,InstancedBufferGeometry,Mesh,ShaderMaterial,Vector3} from 'three'
import {eddies,vertex,fragment} from '../../world/vapor/steam.js'

export function steam(ctx,find,{capacity = 24,reach = 260} = {}) {
  const box = new BoxGeometry()
  const geometry = new InstancedBufferGeometry()
  geometry.setAttribute('position',box.attributes.position)
  geometry.setIndex(box.index)
  const opening = new InstancedBufferAttribute(new Float32Array(4*capacity),4)
  const shape = new InstancedBufferAttribute(new Float32Array(3*capacity),3)
  geometry.setAttribute('opening',opening)
  geometry.setAttribute('shape',shape)
  geometry.instanceCount = 0
  const material = new ShaderMaterial({
    defines:{ROOFLIGHT:!!ctx.u.solar_active,STEPS:ctx.low ? 8 : 12},
    uniforms:{...ctx.u,flowField:{value:eddies()}},
    vertexShader:vertex,fragmentShader:fragment,
    side:BackSide,transparent:true,depthWrite:false
  })
  const mesh = new Mesh(geometry,material)
  mesh.name = 'Island street steam'
  mesh.frustumCulled = false
  mesh.userData.dynamic = true
  ctx.scene.add(mesh)
  const seen = new Vector3(Infinity,0,0), list = []
  let wait = 0
  ctx.tick((t,dt,camera,p) => {
    wait -= dt
    if (!p || (wait > 0 && seen.distanceToSquared(p) < 100)) return
    wait = .5
    seen.copy(p)
    list.length = 0
    for (const m of find()) {
      const a = m.instanceMatrix.array
      for (let k = 0; k < m.count; k++) {
        const x = a[16*k+12], y = a[16*k+13], z = a[16*k+14]
        const d = Math.hypot(x-p.x,z-p.z)
        if (d < reach) list.push([d,x,y,z,a[16*k],a[16*k+5],(x*.37+z*.11) % 1])
      }
    }
    list.sort((a,b) => a[0]-b[0])
    const n = Math.min(capacity,list.length)
    for (let k = 0; k < n; k++) {
      const [,x,y,z,r,h,seed] = list[k]
      opening.array.set([x,y,z,h],4*k)
      shape.array.set([r/h,Math.abs(seed),Math.abs(seed*7.3) % 1],3*k)
    }
    opening.needsUpdate = shape.needsUpdate = true
    geometry.instanceCount = n
  })
  return mesh
}
