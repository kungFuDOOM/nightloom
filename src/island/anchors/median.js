// The data's low structures standing in the avenue's median under the rail
// viaduct through East Harlem (the market sheds and the old station's
// pieces). Lifted like the buildings, they would swallow the viaduct; they
// are left out, near and far. A footprint goes when its centre lies within
// 9 m of the viaduct's line. Read by the tile workers too: plain data only,
// the page's work inside build.
//
// On the page this entry also raises the island's three lines (the viaduct
// and the two stretches of elevated subway) as the city's own elevated line
// (world/el.js): its bays, barns and trains, laid along each line.
import {LINES} from './lines-data.js'
import {el} from '../../world/el.js'
import {paint} from '../../world/rail/paint.js'

const V = LINES.find(l => l.name === 'avenue viaduct').points
let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
for (let k = 0; k < V.length; k += 2) {
  x0 = Math.min(x0,V[k]); x1 = Math.max(x1,V[k]); z0 = Math.min(z0,V[k+1]); z1 = Math.max(z1,V[k+1])
}
const NEAR = 9

export function underViaduct(x,z) {
  if (x < x0-NEAR || x > x1+NEAR || z < z0-NEAR || z > z1+NEAR) return false
  for (let k = 0; k+3 < V.length; k += 2) {
    const ax = V[k], az = V[k+1], dx = V[k+2]-ax, dz = V[k+3]-az
    const f = Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)))
    if (Math.hypot(x-ax-dx*f,z-az-dz*f) < NEAR) return true
  }
  return false
}

// A line as the trains run it: the data's points every 30 m, straightened
// where they wander less than a couple of metres from a straight run.
export function straighten(points,tolerance = 2.5) {
  const keep = new Uint8Array(points.length/2)
  keep[0] = keep[keep.length-1] = 1
  const split = (a,b) => {
    const ax = points[2*a], az = points[2*a+1], dx = points[2*b]-ax, dz = points[2*b+1]-az, l = Math.hypot(dx,dz) || 1
    let far = -1, worst = tolerance
    for (let k = a+1; k < b; k++) {
      const d = Math.abs((points[2*k]-ax)*dz-(points[2*k+1]-az)*dx)/l
      if (d > worst) { worst = d; far = k }
    }
    if (far < 0) return
    keep[far] = 1
    split(a,far)
    split(far,b)
  }
  split(0,keep.length-1)
  return points.filter((_,i) => keep[i >> 1])
}

export const entry = {id:'viaduct-median',name:'Under the avenue viaduct',at:[V[0],V[1]],contains:underViaduct,suppress:true,
  build({ctx}) {
    // The lines' trains are bodies to ride, as the city's are.
    ;(ctx.islandMovers ??= []).push(t => ctx.inlandTrains(t))
    ctx.carriagePaint ??= paint(ctx.low)
    el(ctx,LINES.map(l => straighten(l.points)))
    return {}
  }}
