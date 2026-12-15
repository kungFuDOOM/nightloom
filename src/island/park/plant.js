// Where things go in a park, by rule: trees on a jittered grid clear of
// the paths, the water, the buildings and the open meadows; lamps along
// the paths; outcrops of rock in the woods. Pure arithmetic over the
// park's shapes, the same every time.
import {random} from '../style.js'
import {inside} from '../polygon.js'
import {features,cleared} from './features.js'
import {lifted} from './lifted.js'
import {addWalks,WALK} from './walks.js'

// Path segments in coarse cells, to ask how far a point is from a path.
export class Paths {
  constructor(paths,cell=32) {
    this.cell = cell
    this.cells = new Map()
    this.segments = []
    for (const p of paths) {
      const pts = p.points
      for (let i = 2; i < pts.length; i += 2) {
        const s = [pts[i-2],pts[i-1],pts[i],pts[i+1],p.width/2,p.kind]
        const k = this.segments.push(s)-1
        const x0 = Math.min(s[0],s[2])-s[4], x1 = Math.max(s[0],s[2])+s[4]
        const z0 = Math.min(s[1],s[3])-s[4], z1 = Math.max(s[1],s[3])+s[4]
        for (let a = Math.floor(x0/cell); a <= Math.floor(x1/cell); a++)
          for (let b = Math.floor(z0/cell); b <= Math.floor(z1/cell); b++) {
            const key = a*65536+b
            let list = this.cells.get(key)
            if (!list) this.cells.set(key,list = [])
            list.push(k)
          }
      }
    }
  }
  // Distance from the point to the nearest path's edge (negative on it).
  edge(x,z) {
    const list = this.cells.get(Math.floor(x/this.cell)*65536+Math.floor(z/this.cell))
    let best = Infinity
    if (list) for (const k of list) {
      const [ax,az,bx,bz,half] = this.segments[k]
      const dx = bx-ax, dz = bz-az, len = dx*dx+dz*dz
      const t = len ? Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/len)) : 0
      best = Math.min(best,Math.hypot(x-ax-t*dx,z-az-t*dz)-half)
    }
    return best
  }
}

export {meadows,streetX,across} from './shapes.js'
import {meadows,streetX,across,parks} from './shapes.js'

// The home map's park trees: one of its four open-grown studies (8 to
// 11), the crown as wide as .56 to .7 of the tree's height. The studies'
// widest spans in metres, as grown (trees/specimens.js), to scale by.
export const SPANS = [14.58,15.09,12.39,15.75]
export function openGrown(rnd,height) {
  const k = Math.floor(rnd()*4), crown = height*(.56+rnd()*.14)
  return {form:8+k,width:crown/SPANS[k],crown}
}

// The meadows as outlines, for their lighter lawn.
export function meadowRings(park) {
  const out = []
  for (const [a,b,f0,f1] of meadows) {
    const west = [], east = []
    for (let k = 0; k <= 8; k++) {
      const x = streetX(a)+(streetX(b)-streetX(a))*k/8
      const [lo,hi] = across(park.rings[0],x)
      if (!isFinite(lo)) continue
      west.push(x,lo+(hi-lo)*f0)
      east.unshift(x,lo+(hi-lo)*f1)
    }
    // Counter-clockwise seen from above: along x on the east, back on the west.
    const ring = []
    for (let i = 0; i < west.length; i += 2) ring.push(west[i],west[i+1])
    for (let i = 0; i < east.length; i += 2) ring.push(east[i],east[i+1])
    if (ring.length >= 6) out.push(ring)
  }
  return out
}

export function meadowAt(park,x,z,central) {
  if (!central) return false
  for (const [a,b,f0,f1] of meadows) {
    if (x < streetX(a) || x > streetX(b)) continue
    const [lo,hi] = across(park.rings[0],x)
    const f = (z-lo)/(hi-lo)
    if (f > f0 && f < f1) return true
  }
  return false
}

// Each park's paths index and rocks, worked out once.
const kept = new Map()
function keep(park,low,central) {
  const key = park.index+(low ? 'l' : '')
  // (the walks the data leaves out first: see walks.js)
  addWalks(park,central ?? park === parks().central)
  if (!kept.has(key)) kept.set(key,{paths:new Paths(park.paths),rocks:null,lamps:null})
  return kept.get(key)
}

// park: from shapes.js; central: whether it is the big park; box: only
// what stands in [x0,z0,x1,z1] (a tile), the same wherever it is asked
// from. Returns trees [{x,z,form,hue,height,yaw,width,light}], lamps
// [{x,z,yaw}], rocks [{x,z,w,d,h,yaw}] and the paths index.
export function plantPark(park,{central = false,low = false,box = null,thin = 1} = {}) {
  const k = keep(park,low,central)
  const paths = k.paths
  // The big park's woods as close as the home map's park groves (five to
  // seven metres between trees), thinned below in patches for clearings.
  const spacing = (central ? 7 : park.area > 40000 ? 12 : 10)*(low ? 1.5 : 1)*thin
  const [x0,z0,x1,z1] = box ? [Math.max(box[0],park.box[0]),Math.max(box[1],park.box[1]),
    Math.min(box[2],park.box[2]),Math.min(box[3],park.box[3])] : park.box
  const within = (x,z) => !box || (x >= box[0] && x < box[2] && z >= box[1] && z < box[3])
  const trees = []
  const wet = (x,z,pad) => park.water.some(w => {
    const [a,b,c,d] = w.box
    if (x < a-pad || x > c+pad || z < b-pad || z > d+pad) return false
    if (inside(w.rings,x,z)) return true
    for (let k = 0; k < 6; k++) if (inside(w.rings,x+pad*Math.cos(k*1.05),z+pad*Math.sin(k*1.05))) return true
    return false
  })
  const standing = park.built.filter(r => !lifted(r))
  const builtOn = (x,z) => standing.some(r => inside([r],x,z))
  const edgeClear = (x,z,pad) => inside(park.rings,x,z) &&
    [0,1,2,3].every(k => inside(park.rings,x+pad*Math.cos(k*1.571),z+pad*Math.sin(k*1.571)))
  // In the city's autumn mix: honey, persimmon, red maple and saffron
  // among the olive, jade and celadon that haven't turned.
  const hues = central ? [0,1,2,7,4,5,8,5,4,8] : [0,1,2,7,4,1,5,0]
  // The big park's woods in the home map's park mixes, a different one
  // every few hundred metres (its dense wood; its open grove; its south
  // lawns; its mixed north), and willows and alders at the water.
  const woods = [[1,2,6,0,5,2,9],[0,7,4,1,5],[0,1,7,2,4],[5,8,0,4,2]], shore = [5,8,8,4]
  const woodAt = (x,z) => woods[(((Math.floor(x/320)*7919)^(Math.floor(z/320)*104729))>>>0)%woods.length]
  // One tree a cell of a grid fixed to the ground, each from its own seed,
  // wandering a cell and a half so no rows show from any side; a tree too
  // close to one of an earlier cell gives way, which leaves gaps and
  // clumps as the home map's park, planted at random a few metres apart.
  const seat = (a,b) => {
    const rnd = random(((a*73856093)^(b*19349663)^(park.index*83492791)^0x7f4a7c15)>>>0)
    return [rnd,(a+.5+(rnd()-.5)*1.5)*spacing,(b+.5+(rnd()-.5)*1.5)*spacing]
  }
  const crowded = (a,b,px,pz,place,gap) => {
    for (const [da,db] of [[-1,-1],[0,-1],[1,-1],[-1,0]]) {
      const [,qx,qz] = place(a+da,b+db)
      if (Math.hypot(qx-px,qz-pz) < gap) return true
    }
    return false
  }
  for (let a = Math.floor(x0/spacing)-1; (a-1)*spacing < x1; a++) for (let b = Math.floor(z0/spacing)-1; (b-1)*spacing < z1; b++) {
    const [rnd,px,pz] = seat(a,b)
    if (!within(px,pz) || crowded(a,b,px,pz,seat,4.6)) continue
    // Thin the woods in patches so clearings and clumps appear; the rim of
    // a meadow (its ball fields) is planted all round.
    const patch = Math.sin(px*.013+park.index)*Math.cos(pz*.017)+Math.sin(px*.004-pz*.006)
    const rim = central && !meadowAt(park,px,pz,true) && [0,1,2,3].some(k => meadowAt(park,px+16*Math.cos(k*1.571),pz+16*Math.sin(k*1.571),true))
    if (rnd() < .25-.3*patch && !rim) continue
    // Glades: open lawn in the big park's woods where the slow wave is
    // lowest (about one part in five), so from above it reads as wood,
    // clearing and path, as the home map's park does.
    if (central && patch < -.75 && !rim) continue
    if (!edgeClear(px,pz,3) || paths.edge(px,pz) < 2.6 || wet(px,pz,3) || builtOn(px,pz)) continue
    // A meadow is open but for the trees along its edge.
    if (meadowAt(park,px,pz,central) && ![0,1,2,3].some(k => !meadowAt(park,px+12*Math.cos(k*1.571),pz+12*Math.sin(k*1.571),central))) continue
    if (cleared(px,pz)) continue
    // Bryant Park: its planes stand in rows (below), round an open lawn.
    if (features().allee.has(park.index)) continue
    const mix = central ? (wet(px,pz,10) ? shore : woodAt(px,pz)) : hues
    const hue = mix[Math.floor(rnd()*mix.length)], height = 13+rnd()*(central ? 10 : 8), grown = openGrown(rnd,height)
    trees.push({x:px,z:pz,form:grown.form,hue,height,yaw:rnd()*6.283,width:grown.width,crown:grown.crown,light:.9+rnd()*.2})
  }
  // An understorey of younger trees among the woods, lower and in the
  // wood's other colours, so the canopy stands at several heights as the
  // home map's park's does (its trees from ten metres): on its own grid,
  // so a tile sees the same.
  if (!features().allee.has(park.index)) {
    const us = spacing*1.75
    for (let a = Math.floor(x0/us); a*us < x1; a++) for (let b = Math.floor(z0/us); b*us < z1; b++) {
      const rnd = random(((a*2654435761)^(b*40503)^(park.index*97)^0x165667b1)>>>0)
      const px = (a+rnd())*us, pz = (b+rnd())*us
      const height = 7.5+rnd()*4, grown = openGrown(rnd,height), yaw = rnd()*6.283, light = .9+rnd()*.2, pick = rnd()
      if (rnd() > .55 || !within(px,pz)) continue
      const patch = Math.sin(px*.013+park.index)*Math.cos(pz*.017)+Math.sin(px*.004-pz*.006)
      if (patch < (central ? -.75 : -.6) || !edgeClear(px,pz,3) || paths.edge(px,pz) < 2.6 || wet(px,pz,3) || builtOn(px,pz) || cleared(px,pz) || meadowAt(park,px,pz,central)) continue
      // (none low at a lawn's rim, where the view across it opens)
      if (central && [0,1,2,3,4,5,6,7].some(k => meadowAt(park,px+20*Math.cos(k*.785),pz+20*Math.sin(k*.785),true))) continue
      const mix = central ? (wet(px,pz,10) ? shore : woodAt(px,pz)) : hues
      trees.push({x:px,z:pz,form:grown.form,hue:mix[Math.floor(pick*mix.length)],height,yaw,width:grown.width,crown:grown.crown,light})
    }
  }
  // The open lawns' tree lines: a close grove, taller and further turned,
  // in a band round each meadow's edge, as the great lawn and the sheep
  // meadow are walled in by canopy.
  // (the home map's maples round its meadow, with a little honey, saffron,
  // olive and jade; out on the lawns persimmon leading its maples, a honey
  // locust and a little saffron, as the home map's park reads orange first)
  const grove = [2,6,1,0,2,6,1,7,4,5]
  const lone = [1,1,2,6,0,1,7]
  if (central) for (const [a,b,f0,f1] of meadows) {
    const band = 30, step = 7.5
    const xa = Math.max(x0,streetX(a)-band), xb = Math.min(x1,streetX(b)+band)
    const spot = (i,j) => {
      const rnd = random(((i*1597334677)^(j*3812015801)^0x3c6ef372)>>>0)
      return [rnd,(i+.5+(rnd()-.5)*1.5)*step,(j+.5+(rnd()-.5)*1.5)*step]
    }
    for (let i = Math.floor(xa/step)-1; (i-1)*step < xb; i++) for (let j = Math.floor(z0/step)-1; (j-1)*step < z1; j++) {
      const [rnd,px,pz] = spot(i,j)
      if (!within(px,pz) || rnd() < .3 || crowded(i,j,px,pz,spot,4.2)) continue
      // Within the band: outside the meadow but near it, or just inside its rim.
      const near = d => [0,1,2,3,4,5,6,7].some(k => meadowAt(park,px+d*Math.cos(k*.785),pz+d*Math.sin(k*.785),true))
      const on = meadowAt(park,px,pz,true)
      if (on ? !near(0) || [0,1,2,3].every(k => meadowAt(park,px+8*Math.cos(k*1.571),pz+8*Math.sin(k*1.571),true)) : !near(band)) continue
      if (!edgeClear(px,pz,3) || paths.edge(px,pz) < 2.6 || wet(px,pz,3) || builtOn(px,pz) || cleared(px,pz)) continue
      const hue = grove[Math.floor(rnd()*grove.length)], height = 15+rnd()*9, grown = openGrown(rnd,height)
      trees.push({x:px,z:pz,form:grown.form,hue,height,yaw:rnd()*6.283,width:grown.width,crown:grown.crown,light:.92+rnd()*.18})
    }
  }
  // Out on the lawns: specimen trees between the ball fields, singly and
  // in twos and threes (one a 24 m cell on three cells in five), turned
  // like the tree lines.
  if (central) for (const [a,b,f0,f1] of meadows.slice(0,3)) {
    // (cells a little past the box, as a clump may reach over its edge)
    const cell = 24, xa = Math.max(x0,streetX(a))-10, xb = Math.min(x1,streetX(b))+10
    for (let i = Math.floor(xa/cell); i*cell < xb; i++) for (let j = Math.floor((z0-10)/cell); j*cell < z1+10; j++) {
      const rnd = random(((i*2246822519)^(j*3266489917)^0x1b873593)>>>0)
      if (rnd() > .6) continue
      const cx = (i+.5+(rnd()-.5)*.7)*cell, cz = (j+.5+(rnd()-.5)*.7)*cell
      const many = rnd() < .4 ? 1+Math.floor(rnd()*2.5) : 0
      for (let n = 0; n <= many; n++) {
        // (every draw made before any test, so a tile sees the same clump)
        const turn = rnd()*6.283, r = 5+rnd()*3
        const px = cx+(n ? r : 0)*Math.cos(turn), pz = cz+(n ? r : 0)*Math.sin(turn)
        const hue = lone[Math.floor(rnd()*lone.length)], height = 13+rnd()*7, grown = openGrown(rnd,height)
        const tree = {x:px,z:pz,form:grown.form,hue,height,yaw:rnd()*6.283,width:grown.width,crown:grown.crown,light:.92+rnd()*.16}
        if (!within(px,pz) || px < streetX(a) || px > streetX(b)) continue
        const [lo,hi] = across(park.rings[0],px), f = (pz-lo)/(hi-lo)
        if (!(f > f0 && f < f1) || cleared(px,pz) || paths.edge(px,pz) < 4 || wet(px,pz,3)) continue
        trees.push(tree)
      }
    }
  }
  // Bryant Park: a double row of planes on the terrace down each long side
  // of the lawn and two across its far end, eight metres apart, in the city's
  // autumn mix: red maple, scarlet, honey, persimmon and saffron among jade,
  // olive and celadon.
  if (features().allee.has(park.index)) {
    const [a0,b0,a1,b1] = park.box, warm = [2,0,5,1,6,7,4,8]
    const rows = []
    for (const x of [a0+19,a0+27,a1-27,a1-19]) for (let z = b0+8; z <= b1-6; z += 8) rows.push([x,z])
    for (const z of [b0+12,b0+20]) for (let x = a0+35; x <= a1-35; x += 8) rows.push([x,z])
    for (const [px,pz] of rows) {
      if (!within(px,pz) || !edgeClear(px,pz,2) || builtOn(px,pz) || wet(px,pz,2)) continue
      const rnd = random(((Math.round(px)*73856093)^(Math.round(pz)*19349663)^0x2b3d)>>>0)
      const x = px+(rnd()-.5)*.6, z = pz+(rnd()-.5)*.6, hue = warm[Math.floor(rnd()*warm.length)], height = 16+rnd()*5, grown = openGrown(rnd,height)
      trees.push({x,z,form:grown.form,hue,height,yaw:rnd()*6.283,width:grown.width,crown:grown.crown,light:.95+rnd()*.15})
    }
  }
  // The home map's fittings along every footpath, at its rhythm: a place
  // every thirteen metres, on alternate sides, a metre off the edge; of
  // every three a lamp (the wider walks' the taller one) and a bench facing
  // the path, and a litter bin one place in nine.
  if (!k.lamps) {
    k.lamps = []
    k.benches = []
    k.bins = []
    k.walkers = []
    const stroll = random((park.index*2246822519 ^ 0x27d4eb2f) >>> 0)
    let n = 0
    for (const p of park.paths) {
      if (p.kind !== 0 && p.kind !== WALK) continue
      const pts = p.points, w = p.width, out = w/2+1
      // (the Mall's own clearing is no bar to its fittings)
      const clear = p.formal ? () => false : cleared
      // People out walking: along chords of the path thirty-odd metres
      // long, on two in five, one to every forty metres or so (the Mall
      // busier).
      for (let i = 0; i+2 < pts.length;) {
        let j = i+2, len = 0
        while (j+2 < pts.length && Math.hypot(pts[j]-pts[i],pts[j+1]-pts[i+1]) < 30) j += 2
        const dx = pts[j]-pts[i], dz = pts[j+1]-pts[i+1]
        len = Math.hypot(dx,dz)
        if (len >= 18 && stroll() < (p.formal || !central ? .9 : .5))
          k.walkers.push({x:pts[i],z:pts[i+1],yaw:Math.atan2(-dz/len,dx/len),length:len,
            count:Math.max(1,Math.round(len/(p.formal ? 6 : central ? 30 : 12)*(.6+.8*stroll()))),seed:stroll()})
        i = j
      }
      let carried = 9
      for (let i = 2; i < pts.length; i += 2) {
        const ax = pts[i-2], az = pts[i-1], dx = pts[i]-ax, dz = pts[i+1]-az, len = Math.hypot(dx,dz)
        if (len < .01) continue
        const ux = dx/len, uz = dz/len

        for (let at = carried; at < len; at += p.formal ? 6.5 : 13) {
          // (the Mall's fittings on both sides, a place each side every 13 m)
          const side = n%2 ? 1 : -1
          const x = ax+ux*at+uz*side*out, z = az+uz*at-ux*side*out
          n++
          if (paths.edge(x,z) < .3 || wet(x,z,.6) || clear(x,z) || builtOn(x,z) || !edgeClear(x,z,.8)) continue
          const yaw = Math.atan2(-uz*side,ux*side)
          if (n%3 === 0) k.lamps.push({x,z,yaw,tall:w > 5})
          else if (n%3 === 1) k.benches.push({x,z,yaw,tone:n%2 ? .25 : .75})
          else if (n%9 === 2) k.bins.push({x,z,yaw})
        }
        carried = 13-(len-carried)%13
        if (carried > 13 || carried < 0) carried = ((carried%13)+13)%13
      }
    }
  }
  // Shrubs in loose clumps along the path edges, more in the small parks.
  if (!k.shrubs) {
    const rnd = random((park.index*2246822519 ^ 0x6b43a9b5) >>> 0)
    k.shrubs = []
    const chance = central ? .28 : .42
    for (const p of park.paths) {
      if (p.kind !== 0 && p.kind !== WALK) continue
      const pts = p.points
      let next = 4+rnd()*8, run = 0
      for (let i = 2; i < pts.length; i += 2) {
        const ax = pts[i-2], az = pts[i-1], dx = pts[i]-ax, dz = pts[i+1]-az, len = Math.hypot(dx,dz)
        if (len < .01) continue
        while (next <= run+len) {
          const t = (next-run)/len
          if (rnd() < chance) {
            const side = rnd() < .5 ? 1 : -1, nx = -dz/len*side, nz = dx/len*side
            for (let c = 0, n = 1+Math.floor(rnd()*3); c < n; c++) {
              const off = p.width/2+1.6+rnd()*2.2, along = (rnd()-.5)*4
              const x = ax+dx*t+nx*off+dx/len*along, z = az+dz*t+nz*off+dz/len*along
              if (paths.edge(x,z) > 1 && !wet(x,z,1) && edgeClear(x,z,1.5) && !builtOn(x,z) && !cleared(x,z))
                k.shrubs.push({x,z,yaw:rnd()*6.283,size:.8+rnd()*.7,tone:rnd()})
            }
          }
          next += 9+rnd()*6
        }
        run += len
      }
    }
  }
  // Drifts of flowers where the mown grass gives way to the wood, as many
  // to the hectare of open ground as the home map's park has (sixteen), and
  // twice as many round the rim of a meadow, so its lawn is edged by them.
  // Each a patch of green with its blooms and clumps of plants: [x, z, yaw,
  // rx, rz, green tone, bloom tone].
  if (!k.drifts) {
    k.drifts = []
    const cell = 25
    const [X0,Z0,X1,Z1] = park.box
    for (let i = Math.floor(X0/cell); i*cell < X1; i++) for (let j = Math.floor(Z0/cell); j*cell < Z1; j++) {
      const rnd = random(((i*2654435761)^(j*1597334677)^(park.index*374761393)^0x5bd1e995)>>>0)
      for (let c = 0; c < 2; c++) {
        const x = (i+rnd())*cell, z = (j+rnd())*cell
        const rx = 2+rnd()*4.5, rz = 1.5+rnd()*3, yaw = rnd()*6.283, green = rnd(), bloom = rnd()
        if (!edgeClear(x,z,Math.max(rx,rz)+1) || paths.edge(x,z) < Math.max(rx,rz)*.7+.5 || wet(x,z,rx+1) || builtOn(x,z) || cleared(x,z)) continue
        const rim = central && !meadowAt(park,x,z,true) && [0,1,2,3,4,5,6,7].some(q => meadowAt(park,x+14*Math.cos(q*.785),z+14*Math.sin(q*.785),true))
        if (c && !rim) continue
        if (meadowAt(park,x,z,central) && ![0,1,2,3].some(q => !meadowAt(park,x+10*Math.cos(q*1.571),z+10*Math.sin(q*1.571),central))) continue
        k.drifts.push({x,z,yaw,rx,rz,green,bloom})
      }
    }
  }
  // Under-planting among the trees: clumps of shrubs on a 12 m grid, on
  // one cell in three, kept off the paths, the water and the lawns.
  if (!k.under) {
    k.under = true
    const cell = 12, [X0,Z0,X1,Z1] = park.box
    for (let i = Math.floor(X0/cell); i*cell < X1; i++) for (let j = Math.floor(Z0/cell); j*cell < Z1; j++) {
      const rnd = random(((i*3266489917)^(j*668265263)^(park.index*2246822519)^0x27d4eb2f)>>>0)
      if (rnd() > .33) continue
      const cx = (i+rnd())*cell, cz = (j+rnd())*cell
      for (let c = 0, n = 1+Math.floor(rnd()*3); c < n; c++) {
        const x = cx+(rnd()-.5)*3, z = cz+(rnd()-.5)*3, yaw = rnd()*6.283, size = .7+rnd()*.7, tone = rnd()
        if (paths.edge(x,z) < 1.5 || wet(x,z,1.5) || !edgeClear(x,z,1.5) || builtOn(x,z) || cleared(x,z) || meadowAt(park,x,z,central)) continue
        k.shrubs.push({x,z,yaw,size,tone})
      }
    }
  }
  // Outcrops of the island's old rock, in the big park's woods.
  if (!k.rocks) {
    k.rocks = []
    if (central) {
      const rnd = random((park.index*40503 ^ 0x3c6ef372) >>> 0)
      const [X0,Z0,X1,Z1] = park.box
      const count = Math.round(park.area/18000)
      for (let n = 0, tries = 0; n < count && tries < count*20; tries++) {
        const x = X0+rnd()*(X1-X0), z = Z0+rnd()*(Z1-Z0)
        const w = 4+rnd()*9, d = 3+rnd()*6, h = 1+rnd()*2.6
        const r = Math.max(w,d)/2
        if (!edgeClear(x,z,r+2) || paths.edge(x,z) < r+1 || wet(x,z,r+1) || builtOn(x,z) || meadowAt(park,x,z,true) || cleared(x,z)) continue
        k.rocks.push({x,z,w,d,h,yaw:rnd()*6.283})
        n++
      }
    }
  }
  return {trees,lamps:k.lamps.filter(l => within(l.x,l.z)),benches:k.benches.filter(b => within(b.x,b.z)),bins:k.bins.filter(b => within(b.x,b.z)),walkers:k.walkers.filter(w => within(w.x,w.z)),drifts:k.drifts.filter(d => within(d.x,d.z)),shrubs:k.shrubs.filter(b => within(b.x,b.z)),rocks:k.rocks.filter(r => within(r.x,r.z)),paths}
}

// The low stone wall round the big park, in stretches broken where a
// path or drive comes in: [x0,z0,x1,z1,ix,iz] each, (ix,iz) the step from
// the outer face to the inner. Height WALL.
export const WALL = .95, WALL_THICK = .5
export function wallStretches(park) {
  const k = keep(park,false)
  if (k.wall) return k.wall
  const ring = park.rings[0], n = ring.length/2, out = []
  for (let e = 0; e < n; e++) {
    const ax = ring[2*e], az = ring[2*e+1], bx = ring[2*((e+1)%n)], bz = ring[2*((e+1)%n)+1]
    const len = Math.hypot(bx-ax,bz-az)
    if (len < .2) continue
    const ux = (bx-ax)/len, uz = (bz-az)/len
    // Step inwards: towards whichever side is in the park.
    let ix = -uz*WALL_THICK, iz = ux*WALL_THICK
    const mx = (ax+bx)/2, mz = (az+bz)/2
    if (!inside(park.rings,mx+ix*4,mz+iz*4)) { ix = -ix; iz = -iz }
    const pieces = Math.max(1,Math.ceil(len/4))
    let run = null
    for (let p = 0; p < pieces; p++) {
      const t = (p+.5)/pieces, open = k.paths.edge(ax+ux*len*t,az+uz*len*t) < 2
      if (!open && run == null) run = p
      if ((open || p === pieces-1) && run != null) {
        const t0 = run/pieces, t1 = (open ? p : p+1)/pieces
        out.push([ax+ux*len*t0,az+uz*len*t0,ax+ux*len*t1,az+uz*len*t1,ix,iz])
        run = null
      }
    }
  }
  return k.wall = out
}

// The arch at the foot of Fifth Avenue, facing up it: its blocks as
// [x,y,z,w,h,d] boxes (y their middle above the street), the same for
// the drawing and the collision.
export const ARCH = {W:18.6,D:9,open:9.4,rise:14.6,top:23.5,back:14}
export function archBlocks([ax,az]) {
  const {W,D,open,rise,top,back} = ARCH
  const x = ax-back, pier = (W-open)/2
  return [
    [x,rise/2,az-(open/2+pier/2),D,rise,pier],
    [x,rise/2,az+(open/2+pier/2),D,rise,pier],
    [x,(rise+top)/2,az,D,top-rise,W]
  ]
}
