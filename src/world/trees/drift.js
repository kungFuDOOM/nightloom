import { walkY, asphalt } from '../street/map.js'
import { sprayUV } from './sprays.js'
import { keep } from '../../render/keep.js'

// Each crown sheds one small group of leaves in a long cycle. The timing
// is absolute, so scrubbing back to a moment restores the same gust.
export function scatter(loose,source,x,z,dx,dz) {
  const { tips, random, color } = source
  if (!tips.length) return
  const p = tips[Math.floor(random()*tips.length)]
  const period = 38+24*random(), phase = random()*period
  const count = random()<.38 ? 3 : 1
  for (let i=0;i<count;i++) {
    loose.push({
      color, period, dx, dz, start:phase+i*.67, promenade:z===-129,
      x:x+dz*p.x+dx*p.z, z:z-dx*p.x+dz*p.z, height:p.y, reach:p.z,
      rate:1.71+random()*.94, seed:random()*6.28,
      span:.096+random()*.04
    })
  }
}

// These are the final vertices in the foliage batch. Updating this tiny
// range keeps the litter, branches and drifting leaves in one draw.
export function finishCrown(ctx,leaves,loose,material) {
  for (const {x,height,z,color,span,seed} of loose) {
    const y = walkY+height
    leaves.quad([x-span,y,z],[x+span,y,z],[x+span,y+span,z],[x-span,y+span,z],
      {kind:'leaf',color},sprayUV(5,false,Math.floor(seed)%5))
  }
  const mesh = leaves.build(ctx,material)
  const {position,normal} = mesh.geometry.attributes
  keep(position,normal)
  const first = position.count-4*loose.length
  ctx.tick((t,dt,camera)=>{
    let low = position.count, high = first
    for (let i=0;i<loose.length;i++) {
      const f = loose[i]
      const {seed,rate} = f
      const seconds = (t+f.start)%f.period
      const dx = camera.position.x-f.x, dz = camera.position.z-f.z
      const dy = camera.position.y-walkY-f.height*.5
      const near = Math.min(1,(8100-dx*dx-dy*dy-dz*dz)/3200)
      const visible = near>0 && seconds<2+f.height/rate
      if (!visible && f.visible===false) continue
      f.visible = visible
      let index = first+i*4
      low = Math.min(low,index)
      high = index+4
      // Collapse to the source only once on landing or leaving the block.
      if (!visible) {
        for (let k=0;k<4;k++) {
          position.setXYZ(index,f.x,walkY+f.height,f.z)
          normal.setXYZ(index,0,1,0)
          index++
        }
        continue
      }
      const age = Math.min(seconds,(f.height+.36)/rate+.45)
      const phase = age*3.3 + seed
      const sway = Math.sin(phase)-Math.sin(seed)
      const x = age*.74 + sway*.39, z = age*.26 + Math.sin(age*2)*.43
      const outward = f.reach + x*f.dx + z*f.dz
      const wall = Math.max(0,-1.34-outward)
      const cx = f.x + x + f.dx*wall, cz = f.z + z + f.dz*wall
      const floor = (outward>1 && !f.promenade ? asphalt : walkY)+.014
      const drop = rate*(age-.35*(1-Math.exp(-age/.35)))
      const cy = Math.max(floor,walkY+f.height-drop+sway*.07)
      const spin = seed+age*1.7+Math.cos(phase)
      const tilt = Math.min(1,(cy-floor)*3.6)*Math.sin(phase)*1.4
      const c = Math.cos(spin), s = Math.sin(spin), a = Math.cos(tilt), b = Math.sin(tilt)
      const size = f.span*near*Math.max(0,Math.min(1,seconds*5,2+f.height/rate-seconds))
      for (let k=0;k<4;k++) {
        const u = (k===0||k===3 ? -.76 : .76)*size
        const v = (k<2 ? -1 : 1)*size
        position.setXYZ(index,cx+c*u+s*a*v,cy+b*v,cz+s*u-c*a*v)
        normal.setXYZ(index,-s*b,a,c*b)
        index++
      }
    }
    if (high<=low) return
    for (const attr of [position,normal]) {
      attr.clearUpdateRanges()
      attr.addUpdateRange(3*low,3*(high-low))
      attr.needsUpdate=true
    }
  })
  return mesh
}
