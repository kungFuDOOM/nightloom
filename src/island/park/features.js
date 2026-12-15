// The set pieces of the parks, placed by rule from each park's outline
// and water: in the big park the Mall's double avenue of elms, the
// terrace and its fountain at the Lake's south shore, the cast-iron bow
// bridge over the Lake's neck, the skating rink by the Pond and ball
// fields round the great lawn; in the squares a fountain in the middle
// (Washington Square), a paved plaza (Union Square) or a lawn ringed by
// an allée of planes (Bryant Park). Pure and worker-safe.
import {inside,centroid} from '../polygon.js'
import {parks} from './shapes.js'
import {streetX,across} from './plant.js'
import {meadows} from './shapes.js'
import {random} from '../style.js'
import * as MADISON from './madison.js'

const at = (park,x,f) => { const [lo,hi] = across(park.rings[0],x); return lo+(hi-lo)*f }
// A tone in [0, 1) from any number.
const frac = v => v-Math.floor(v)
const wet = (park,x,z) => park.water.some(w => inside(w.rings,x,z))

let cache = null
export function features() {
  if (cache) return cache
  const {list,central} = parks()
  const f = {tables:[],stands:[],picnics:[],strolls:[],elms:[],plazas:[],fountains:[],bridges:[],rinks:[],fields:[],allee:new Set(),clear:[],beds:[],arches:[],promenade:[],stairs:[]}
  const bed = (x,z,w,d,yaw = 0) => { f.beds.push({x,z,w,d,yaw}); f.clear.push({x,z,w:Math.max(w,d)+3,d:Math.max(w,d)+3}) }
  if (central) {
    // The Mall: 66th to 71st Street, a promenade 12 m wide between two
    // double rows of elms.
    const x0 = streetX(66.2), x1 = streetX(71.4)
    for (let x = x0; x < x1; x += 8.5) {
      const z = at(central,x,.452)
      for (const o of [-13,-8.5,8.5,13]) f.elms.push({x,z:z+o,height:21+((x*13+o) % 4),yaw:(x*.7+o) % 6.28})
    }
    f.plazas.push({x:(x0+x1)/2,z:at(central,(x0+x1)/2,.452),w:x1-x0,d:12,color:[.62,.56,.53],mall:true})
    f.clear.push({x:(x0+x1)/2,z:at(central,(x0+x1)/2,.452),w:x1-x0+6,d:34})
    for (const side of [-1,1]) bed(x0-9,at(central,x0,.452)+side*10,7,6)
    // The terrace: where the Mall meets the Lake, a paved court down to the
    // water with the fountain in the middle.
    const lake = central.water.find(w => w.name === 'THE LAKE')
    if (lake) {
      const z = at(central,streetX(72),.452)
      let x = streetX(71.6)
      while (x < streetX(75) && !wet(central,x+22,z)) x += 2
      f.plazas.push({x,z,w:44,d:60,color:[.66,.58,.54]})
      f.fountains.push({x:x+6,z,r:9,tall:true})
      for (const side of [-1,1]) bed(x-14,z+side*24,10,5)
      f.clear.push({x,z,w:52,d:68})
      // The bow bridge: the narrowest crossing of the water up the park
      // from the terrace, west of it.
      let best = null
      for (let zz = z-160; zz < z-20; zz += 3) {
        let inWater = false, start = 0
        for (let xx = x+20; xx < x+260; xx += 1.5) {
          const w = wet(central,xx,zz)
          if (w && !inWater) { inWater = true; start = xx }
          else if (!w && inWater) {
            const span = xx-start
            if (span > 14 && span < 40 && (!best || span < best.span)) best = {x:(start+xx)/2,z:zz,span}
            break
          }
        }
      }
      if (best) f.bridges.push({x:best.x,z:best.z,length:best.span+8,yaw:0})
    }
    // The rink by the Pond, near 62nd Street on the east side.
    const rx = streetX(62.6), rz = at(central,rx,.64)
    if (!wet(central,rx,rz)) { f.rinks.push({x:rx,z:rz,w:58,d:36}); f.clear.push({x:rx,z:rz,w:68,d:46}) }
    // Ball fields round the great lawn (79th to 85th): home plates near
    // its rim, each infield fanning toward the middle.
    const gx = streetX(81.6), gz = at(central,gx,.52)
    for (const [dx,dz] of [[-95,-60],[-95,60],[95,-60],[95,60],[0,-85],[0,85]]) {
      const x = gx+dx, z = gz+dz
      if (wet(central,x,z)) continue
      f.fields.push({x,z,yaw:Math.atan2(gx-x,gz-z)})
      f.clear.push({x:x+(gx-x)*.15,z:z+(gz-z)*.15,w:44,d:44})
    }
  }
  if (central) {
    // The formal garden on the park's east side at 105th Street: three
    // gardens, each a grid of beds.
    for (const n of [104.5,105.2,105.9]) {
      const x = streetX(n), z = at(central,x,.93)
      if (wet(central,x,z)) continue
      for (const u of [-14,0,14]) for (const v of [-9,9]) bed(x+u,z+v,10,6)
    }
    arches(central,f)
    // The home map's bandstand: one at the Mall's north end, east of it,
    // and one at the far side of each of the open lawns.
    const stand = (x,z) => { f.stands.push({x,z,yaw:0}); f.clear.push({x,z,w:28,d:28}) }
    const mx = streetX(70.6)
    stand(mx,at(central,mx,.452)+30)
    // (on the sheep meadow near its west rim; on the others at the far side,
    // clear of the ball fields)
    meadows.slice(0,3).forEach(([a,b,f0,f1],k) => {
      const x = (streetX(a)+streetX(b))/2, [lo,hi] = across(central.rings[0],x)
      stand(x,k ? lo+(hi-lo)*f1-16 : lo+(hi-lo)*f0+45)
    })
    // Picnics out on the lawns (as the home map's meadow has them, a cloth
    // and a basket), and people crossing the grass.
    const rnd = random(0x71c0)
    for (const [a,b,f0,f1] of meadows.slice(0,3)) {
      for (let x = streetX(a)+12; x < streetX(b)-12; x += 26) {
        const [lo,hi] = across(central.rings[0],x)
        for (let g = f0+.03; g < f1-.03; g += 26/(hi-lo)) {
          const u = x+(rnd()-.5)*20, v = lo+(hi-lo)*g+(rnd()-.5)*20, take = rnd(), yaw = rnd()*6.283, tone = rnd()
          const [l2,h2] = across(central.rings[0],u), q = (v-l2)/(h2-l2)
          if (q < f0+.02 || q > f1-.02 || wet(central,u,v)) continue
          if (take < .45) f.picnics.push({x:u,z:v,yaw,tone})
          if (take > .4) f.strolls.push({x:u,z:v,yaw,length:30+tone*30,count:2+Math.floor(tone*3.5),seed:tone})
        }
      }
    }
  }
  riverside(list,f)
  for (const p of list) {
    if (/^Washington Square/.test(p.name)) {
      const [x,z] = centroid(p.rings[0])
      f.fountains.push({x,z,r:15,tall:false})
      f.plazas.push({x,z,w:62,d:62,color:[.6,.55,.53],round:true})
      f.clear.push({x,z,w:66,d:66})
      for (const [u,v] of [[1,1],[1,-1],[-1,1],[-1,-1]]) bed(x+u*40,z+v*40,8,8)
    } else if (/^Union Square/.test(p.name)) {
      const [x,z] = centroid(p.rings[0])
      f.plazas.push({x,z,w:70,d:44,color:[.6,.56,.55]})
      f.clear.push({x,z,w:60,d:34})
      for (const u of [-1,1]) bed(x+u*41,z,6,16)
    } else if (/^Madison Square/.test(p.name)) {
      // The fountain where the walks cross, beds round it, the set pieces
      // kept clear (park/madison.js), tables by the kiosk, people strolling.
      const [x,z] = centroid(p.rings[0])
      f.fountains.push({x,z,r:7,tall:false})
      f.plazas.push({x,z,w:30,d:30,color:[.6,.56,.55],round:true})
      f.clear.push({x,z,w:32,d:32})
      for (const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]) bed(x+u*30,z+v*30,8,8)
      for (const [k,c] of Object.entries(MADISON.CLEAR)) f.clear.push({x:MADISON.PIECES[k].x,z:MADISON.PIECES[k].z,w:c,d:c})
      const {x:kx,z:kz} = MADISON.PIECES.kiosk
      for (const v of [-11,-8.5,8.5,11]) for (const u of [-1.5,1.5]) f.tables.push({x:kx+u,z:kz+v,yaw:frac(v*.37+u)*6.283})
      for (const [u,v,yaw,length,count] of [[x-60,z-30,0,110,4],[x+50,z+40,Math.PI,100,4],[x-20,z+45,-Math.PI/2,70,3],[x+10,z-40,Math.PI/2,60,3],[x-30,z,0,50,3]])
        f.strolls.push({x:u,z:v,yaw,length,count,seed:frac(u*.13+v*.07)})
    } else if (/^Bryant Park/.test(p.name)) {
      f.allee.add(p.index)
      const [x,z] = centroid(p.rings[0])
      for (const u of [-1,1]) bed(x+u*36,z,5,30)
      // Borders down both long sides of the lawn, between the rows of
      // planes and the walk round it, in lengths with gaps to cross.
      const [a0,b0,a1] = p.box
      for (const u of [a0+30.5,a1-30.5]) for (let v = b0+38; v < b0+140; v += 21) {
        f.beds.push({x:u,z:v+8,w:2.4,d:16,yaw:0})
      }
      // People crossing the lawn and strolling under the planes.
      for (let v = b0+34; v < b0+150; v += 12) f.strolls.push({x:a0+36+frac(v*.175)*40,z:v,yaw:frac(v*.21)*6.283,length:24,count:2,seed:frac(v*.37)})
      // Cafe tables and chairs out on the gravel under the planes.
      const free = (x,z) => !p.built.some(r => [[0,0],[2.5,0],[-2.5,0],[0,2.5],[0,-2.5]].some(([u,v]) => inside([r],x+u,z+v)))
      let n = 0
      for (const u of [a0+23,a1-23]) for (let v = b0+12; v < p.box[3]-6; v += 4.6) {
        const x = u+(n%2 ? 1.1 : -1.1), z = v+((n*7)%3-1)*.4
        n++
        if (n%5 === 0 || !free(x,z)) continue
        f.tables.push({x,z,yaw:(n*1.7)%6.283})
      }
    }
  }
  return cache = f
}

// The arches that carry the big park's drives over its footpaths: where a
// path crosses a drive square enough, no two within 140 m, clear of water.
function arches(park,f) {
  const drives = park.paths.filter(p => p.kind === 1).flatMap(p => {
    const out = [], q = p.points
    for (let i = 2; i < q.length; i += 2) out.push([q[i-2],q[i-1],q[i],q[i+1],p.width])
    return out
  })
  const walks = park.paths.filter(p => p.kind === 0 && p.width < 8).map(p => {
    const q = p.points
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity
    for (let i = 0; i < q.length; i += 2) { x0 = Math.min(x0,q[i]); x1 = Math.max(x1,q[i]); z0 = Math.min(z0,q[i+1]); z1 = Math.max(z1,q[i+1]) }
    return {points:q,box:[x0-14,z0-14,x1+14,z1+14]}
  })
  const found = []
  const add = (x,z,ux,uz,dw) => {
    if (found.some(a => Math.hypot(a.x-x,a.z-z) < 140) || wet(park,x,z) || wet(park,x+ux*20,z+uz*20) || wet(park,x-ux*20,z-uz*20)) return
    found.push({x,z,yaw:Math.atan2(-uz,ux),width:Math.max(8,dw+3)})
  }
  for (const [ax,az,bx,bz,dw] of drives) {
    const dx = bx-ax, dz = bz-az, dl = Math.hypot(dx,dz)
    if (dl < 4) continue
    const ux = dx/dl, uz = dz/dl
    // Each path's run near the drive: where along it, which side, how far.
    const touches = []
    const bx0 = Math.min(ax,bx), bx1 = Math.max(ax,bx), bz0 = Math.min(az,bz), bz1 = Math.max(az,bz)
    for (const w of walks) {
      if (w.box[2] < bx0 || w.box[0] > bx1 || w.box[3] < bz0 || w.box[1] > bz1) continue
      const q = w.points, n = q.length/2
      // A path that runs on across the drive line, or that ends at it.
      for (let i = 1; i < n; i++) {
        const cx = q[2*i-2], cz = q[2*i-1], ex = q[2*i], ez = q[2*i+1]
        const s0 = (cx-ax)*-uz+(cz-az)*ux, s1 = (ex-ax)*-uz+(ez-az)*ux
        const t0 = (cx-ax)*ux+(cz-az)*uz, t1 = (ex-ax)*ux+(ez-az)*uz
        if (s0*s1 < 0) {
          const k = s0/(s0-s1), t = t0+(t1-t0)*k
          const before = i > 1 || Math.abs(s0) > 6, after = i < n-1 || Math.abs(s1) > 6
          if (t > 0 && t < dl && before && after && Math.abs(s1-s0) > .8*Math.hypot(ex-cx,ez-cz)) add(ax+ux*t,az+uz*t,ux,uz,dw)
        }
      }
      for (const end of [0,n-1]) {
        const cx = q[2*end], cz = q[2*end+1], sd = (cx-ax)*-uz+(cz-az)*ux, t = (cx-ax)*ux+(cz-az)*uz
        if (t > 0 && t < dl && Math.abs(sd) < dw/2+4) touches.push([t,Math.sign(sd)])
      }
    }
    for (const [t,side] of touches) if (touches.some(([u,o]) => o === -side && Math.abs(u-t) < 6)) add(ax+ux*t,az+uz*t,ux,uz,dw)
  }
  for (const a of found) { f.arches.push(a); f.clear.push({x:a.x,z:a.z,w:44,d:44}) }
}

// Riverside Park: a terraced promenade raised above the lawns along the
// Drive side of the park, its balustrade looking over the slope to the
// highway and the river, with stairs down to the Drive.
export const PROMENADE = {rise:2.6,width:9,in:15}
function riverside(list,f) {
  const pieces = list.filter(p => /^Riverside Park/.test(p.name) && p.area > 20000)
  if (!pieces.length) return
  const inAny = (x,z) => pieces.some(p => { const [a,b,c,d] = p.box
    return x >= a && x <= c && z >= b && z <= d && inside(p.rings,x,z) })
  const x0 = Math.min(...pieces.map(p => p.box[0])), x1 = Math.max(...pieces.map(p => p.box[2]))
  const samples = []
  for (let x = x0+12; x < x1-12; x += 10) {
    // Coarse steps to the park's Drive-side edge, then fine.
    let edge = null
    for (let z = -1700; z > -2020; z -= 6) if (inAny(x,z)) {
      edge = z
      for (let f = z+6; f > z; f -= 1.5) if (inAny(x,f)) { edge = f; break }
      break
    }
    const z = edge === null ? null : edge-PROMENADE.in
    samples.push({x,z,ok:z !== null && inAny(x,z-PROMENADE.width/2-6) && inAny(x,z+PROMENADE.width/2)})
  }
  // Smooth the line over its neighbours so the walls run without jogs.
  const smooth = samples.map((p,k) => {
    if (!p.ok) return p
    let sum = 0, n = 0
    for (let j = k-3; j <= k+3; j++) if (samples[j]?.ok && Math.abs(samples[j].z-p.z) < 12) { sum += samples[j].z; n++ }
    return {...p,z:sum/n}
  })
  let n = 0
  for (let k = 1; k < smooth.length; k++) {
    const last = smooth[k-1], {x,z,ok} = smooth[k]
    if (!ok || !last.ok || Math.abs(z-last.z) > 6) continue
    const mx = (x+last.x)/2, mz = (z+last.z)/2, yaw = Math.atan2(-(z-last.z),x-last.x)
    f.promenade.push({x:mx,z:mz,yaw,length:Math.hypot(x-last.x,z-last.z)+.4})
    f.clear.push({x:mx,z:mz,w:12,d:PROMENADE.width+6})
    if (++n % 14 === 7) {
      f.stairs.push({x:mx,z:mz+PROMENADE.width/2+2.6,yaw})
      f.clear.push({x:mx,z:mz+PROMENADE.width/2+2.6,w:8,d:8})
    }
  }
}

// Whether a point is kept clear of trees by a set piece (a grid of the
// clearings, 64 m cells, built once).
let grid = null
export function cleared(x,z) {
  if (!grid) {
    grid = new Map()
    for (const c of features().clear)
      for (let i = Math.floor((c.x-c.w/2)/64); i <= Math.floor((c.x+c.w/2)/64); i++)
        for (let j = Math.floor((c.z-c.d/2)/64); j <= Math.floor((c.z+c.d/2)/64); j++) {
          const key = i*65536+j
          if (!grid.has(key)) grid.set(key,[])
          grid.get(key).push(c)
        }
  }
  const list = grid.get(Math.floor(x/64)*65536+Math.floor(z/64))
  if (list) for (const c of list) if (Math.abs(x-c.x) < c.w/2 && Math.abs(z-c.z) < c.d/2) return true
  return false
}
