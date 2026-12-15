// The highway's edge along the Hudson below the riverside park: concrete
// barriers down both sides. Its traffic is the city's fleet (traffic/).
import {HIGHWAY} from './streets.js'

const riverside = (x,z) => x > 3000 && x < 9800 && z < -1820 && z > -2100

export function dressHighway(streets,band,y,rnd,out,shapes) {
  for (const s of streets) {
    if (s.kind !== HIGHWAY) continue
    const p = s.points
    for (let i = 2; i < p.length; i += 2) {
      const ax = p[i-2], az = p[i-1], bx = p[i], bz = p[i+1], len = Math.hypot(bx-ax,bz-az)
      if (len < 4 || !riverside((ax+bx)/2,(az+bz)/2)) continue
      const ux = (bx-ax)/len, uz = (bz-az)/len, yaw = Math.atan2(-uz,ux), half = s.width/2+.4
      for (const side of [1,-1]) {
        const x = (ax+bx)/2-uz*half*side, z = (az+bz)/2+ux*half*side
        out.barrier.push(x,y,z,yaw,len+.3,1,1,0)
        shapes.push(x,y+.42,z,len+.3,.85,.6,yaw,0)
      }
    }
  }
}
