// The walks the open data leaves out. The city's records hold the big
// park's drives and main paths but few of the footpaths that wind through
// its woods, and none at all in most of the other parks, so they are laid
// here by rule, as close together as the home map's park has them (a walk
// every seventy-odd metres each way):
// - woods: two crossing families of wandering lines, cut wherever they
//   would run into water, a building, a meadow, a drive, a set piece or
//   the edge, and joined onto a path they meet;
// - a square: a walk round it inside its railings and two across it;
// - Bryant Park: gravel under its double rows of planes, round the lawn.
// Pure and the same everywhere it is asked (page and workers): kind 2.
import {random} from '../style.js'
import {inside} from '../polygon.js'
import {lifted} from './lifted.js'
import {features,cleared} from './features.js'
import {meadows,streetX,across} from './shapes.js'

export const WALK = 2

const meadowAt = (park,x,z) => meadows.some(([a,b,f0,f1]) => {
  if (x < streetX(a) || x > streetX(b)) return false
  const [lo,hi] = across(park.rings[0],x), f = (z-lo)/(hi-lo)
  return f > f0 && f < f1
})

// Distance from a point to the nearest of a list of [ax,az,bx,bz,half] segments.
// Read by index: it is asked of every point of every wood's walks, and
// destructuring each segment cost the page a gigabyte of garbage at load.
function reach(list,x,z) {
  let best = Infinity
  for (let k = 0; k < list.length; k++) {
    const s = list[k], ax = s[0], az = s[1], bx = s[2], bz = s[3], half = s[4]
    if (x < Math.min(ax,bx)-half-20 || x > Math.max(ax,bx)+half+20 || z < Math.min(az,bz)-half-20 || z > Math.max(az,bz)+half+20) continue
    const dx = bx-ax, dz = bz-az, len = dx*dx+dz*dz
    const t = len ? Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/len)) : 0
    best = Math.min(best,Math.hypot(x-ax-t*dx,z-az-t*dz)-half)
  }
  return best
}

// Lines of points into runs that keep to open ground; a run that ends on
// a path is carried onto it, so the walks join.
function runs(points,test,width,out,least = 24) {
  let run = []
  const flush = () => {
    let len = 0
    for (let i = 2; i < run.length; i += 2) len += Math.hypot(run[i]-run[i-2],run[i+1]-run[i-1])
    if (len >= least) out.push({kind:WALK,width,points:Float32Array.from(run)})
    run = []
  }
  for (let i = 0; i < points.length; i += 2) {
    const x = points[i], z = points[i+1], why = test(x,z)
    if (!why) { run.push(x,z); continue }
    // Onto the path it meets (once), then stop.
    if (why === 'path' && run.length) run.push(x,z)
    flush()
    if (why === 'path') run.push(x,z)
  }
  flush()
}

// A line's points every six metres or so.
function fine(list) {
  const pts = []
  for (let i = 2; i < list.length; i += 2) {
    const len = Math.hypot(list[i]-list[i-2],list[i+1]-list[i-1]), m = Math.max(1,Math.ceil(len/6))
    for (let s = 0; s < m; s++) pts.push(list[i-2]+(list[i]-list[i-2])*s/m,list[i-1]+(list[i+1]-list[i-1])*s/m)
  }
  pts.push(list[list.length-2],list[list.length-1])
  return pts
}

const made = new WeakSet()
// Adds the walks to park.paths, once.
export function addWalks(park,central) {
  if (made.has(park)) return
  made.add(park)
  const f = features()
  const [x0,z0,x1,z1] = park.box
  const rnd = random((park.index*2654435761 ^ 0x9e3779b9) >>> 0)
  const standing = park.built.filter(r => !lifted(r))
  const segs = kind => park.paths.filter(p => kind(p.kind)).flatMap(p => {
    const q = p.points, out = []
    for (let i = 2; i < q.length; i += 2) out.push([q[i-2],q[i-1],q[i],q[i+1],p.width/2])
    return out
  })
  const drives = segs(k => k === 1), foot = segs(k => k === 0)
  const wet = (x,z,pad) => park.water.some(w => {
    const [a,b,c,d] = w.box
    if (x < a-pad || x > c+pad || z < b-pad || z > d+pad) return false
    for (let k = 0; k < 5; k++) if (inside(w.rings,x+(k ? pad*Math.cos(k*1.571) : 0),z+(k ? pad*Math.sin(k*1.571) : 0))) return true
    return false
  })
  const built = (x,z,pad) => standing.some(r => {
    for (let k = 0; k < 5; k++) if (inside([r],x+(k ? pad*Math.cos(k*1.571) : 0),z+(k ? pad*Math.sin(k*1.571) : 0))) return true
    return false
  })
  const edge = (x,z,pad) => inside(park.rings,x,z) && [0,1,2,3].every(k => inside(park.rings,x+pad*Math.cos(k*1.571),z+pad*Math.sin(k*1.571)))
  const out = []
  // Why a point is no place for a walk (or '' if it is).
  const test = (x,z) => {
    if (!edge(x,z,7)) return 'edge'
    if (reach(foot,x,z) < 1) return 'path'
    if (reach(drives,x,z) < 3) return 'drive'
    if (wet(x,z,4)) return 'water'
    if (built(x,z,3)) return 'built'
    if (central && meadowAt(park,x,z)) return 'meadow'
    if (cleared(x,z)) return 'clear'
    return ''
  }

  if (f.allee.has(park.index)) {
    // Bryant Park: a terrace walk between each pair of rows, one across the
    // lawn's far end, and one round the lawn inside the rows.
    const lane = [x0+23,x1-23], far = z0+16
    const free = (x,z) => built(x,z,2) ? 'built' : ''
    runs(fine([lane[0],z0+8,lane[0],z1-4]),free,5,out,10)
    runs(fine([lane[1],z0+8,lane[1],z1-4]),free,5,out,10)
    runs(fine([x0+30,far,x1-30,far]),free,5,out,10)
    runs(fine([x0+34,z0+30,x1-34,z0+30,x1-34,z0+150,x0+34,z0+150,x0+34,z0+30]),free,3,out,10)
    for (const w of out) park.paths.push(w)
    return
  }
  if (park.area < 5000) return
  if (central) {
    // The Mall: its paved walk, as a walk for its lamps, benches and people
    // (drawn under the paving).
    const a = streetX(66.2), b = streetX(71.4), pts = []
    for (let x = a; x <= b+.1; x += (b-a)/24) { const [lo,hi] = across(park.rings[0],x); pts.push(x,lo+(hi-lo)*.452) }
    park.paths.push({kind:WALK,width:12,formal:true,points:Float32Array.from(pts)})
  }
  const hasFoot = foot.length > 0
  if (!hasFoot && park.area < 60000) {
    // A square: round it inside the edge and corner to corner, cut at
    // whatever stands in the way.
    const w = 3.6, ring = park.rings[0], n = ring.length/2
    let cx = 0, cz = 0
    for (let i = 0; i < n; i++) { cx += ring[2*i]/n; cz += ring[2*i+1]/n }
    const loop = []
    for (let i = 0; i <= n; i++) {
      const x = ring[2*(i%n)], z = ring[2*(i%n)+1], d = Math.hypot(cx-x,cz-z)
      const k = Math.max(0,(d-9)/d)
      loop.push(cx+(x-cx)*k,cz+(z-cz)*k)
    }
    const free = (x,z) => !inside(park.rings,x,z) ? 'edge' : built(x,z,2) ? 'built' : wet(x,z,3) ? 'water' : ''
    runs(fine(loop),free,w,out)
    // Corner to corner: the two longest diagonals of the outline.
    const corners = []
    for (let i = 0; i < n; i++) corners.push([ring[2*i],ring[2*i+1]])
    corners.sort((a,b) => Math.atan2(a[1]-cz,a[0]-cx)-Math.atan2(b[1]-cz,b[0]-cx))
    const far = corners.map(([x,z]) => [x,z,Math.hypot(x-cx,z-cz)])
    const pick = (a0,a1) => far.filter(([x,z]) => { const a = Math.atan2(z-cz,x-cx); return a >= a0 && a < a1 })
      .reduce((b,c) => !b || c[2] > b[2] ? c : b,null)
    const q = [pick(-Math.PI,-Math.PI/2),pick(-Math.PI/2,0),pick(0,Math.PI/2),pick(Math.PI/2,Math.PI+.01)]
    for (const [a,b] of [[q[0],q[2]],[q[1],q[3]]]) if (a && b) {
      const s = (p,k) => [cx+(p[0]-cx)*k,cz+(p[1]-cz)*k]
      const [ax,az] = s(a,Math.max(0,(a[2]-9)/a[2])), [bx,bz] = s(b,Math.max(0,(b[2]-9)/b[2]))
      runs(fine([ax,az,bx,bz]),free,w,out)
    }
    for (const w of out) park.paths.push(w)
    return
  }
  // Woods: two families of wandering lines, about every S metres.
  const S = central ? 74 : 66, step = 7
  const line = (along,from,to,at,phase) => {
    // along 'x' or 'z': the direction of travel; at the line's place across.
    const a1 = 9+rnd()*9, l1 = 38+rnd()*30, a2 = 3+rnd()*4, l2 = 13+rnd()*8, p1 = rnd()*6.283, p2 = rnd()*6.283
    const pts = []
    for (let t = from; t <= to; t += step) {
      const off = a1*Math.sin(t/l1+p1)+a2*Math.sin(t/l2+p2)
      if (along === 'z') pts.push(at+off,t)
      else pts.push(t,at+off)
    }
    return pts
  }
  // (a line now and then left out, and each broken here and there where a
  // slow wave across the park says so, so the network is not a grid)
  const gap = (x,z) => Math.sin(x*.011+park.index)*Math.cos(z*.013)+.6*Math.sin(x*.0047-z*.0061+1.3) < -1.05
  const keep = (x,z) => gap(x,z) ? 'gap' : test(x,z)
  for (let i = Math.floor(x0/S); i*S < x1; i++) {
    if (rnd() < .12) { rnd(); continue }
    const at = (i+.5+(rnd()-.5)*.5)*S
    runs(line('z',z0,z1,at),keep,3.2+rnd()*1.2,out)
  }
  for (let j = Math.floor(z0/S); j*S < z1; j++) {
    if (rnd() < .12) { rnd(); continue }
    const at = (j+.5+(rnd()-.5)*.5)*S
    runs(line('x',x0,x1,at),keep,3.2+rnd()*1.2,out)
  }
  for (const w of out) park.paths.push(w)
}
