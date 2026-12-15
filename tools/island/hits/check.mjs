// The parity check for one tile: what is drawn against what collides, in
// both directions (see measure.mjs), counted in square metres by owner and
// by the way a surface faces, and the worst places listed.
import {Colliders,Drawn,sampleDrawn,sampleCollider,facing} from './measure.mjs'
import {tile,globalsNear,STREET,WATER,TILE} from './gather.mjs'

// Dressing kinds a player is not meant to touch (markings, light, steam,
// people, flowers, the thin things), and drawn layers
// that stand off a wall by less than the tolerance or are cloth.
export const LOOSE = new Set(['dress:stripe','dress:walk','dress:pool','dress:steam','dress:flag','dress:bloom','dress:bed',
  'dress:antenna','dress:hydrant','dress:mailbox','dress:newsbox','dress:bin',
  'dress:rack','dress:shopfront','dress:shrub','dress:rock','dress:tree','dress:cafe','dress:barrier','dress:bench','dress:fountain',
  'facade:posters',
  // The island's quay is the edge of its land: the movement's own step
  // from the river to the street, with a rail drawn as a line along it.
  'water:Island edge'])
// Kinds whose drawing is made in the shader (the tree's trunk and crown):
// their colliders cannot be compared with triangles.
export const SHADER = new Set(['dress:tree','dress:pool','dress:walk','dress:steam'])

export const TOLERANCE = .5

// opts: {per: m² a sample, tol, low, look: {x, z, r}: keep the failing
// samples within r of x, z in the result's samples}
export function checkTile(isle,i,j,neighbours = [],{per = 1,tol = TOLERANCE,low = false,look = null} = {}) {
  const samples = []
  const keep = (kind,owner,face,x,y,z,extra) => {
    if (look && Math.hypot(x-look.x,z-look.z) <= look.r) samples.push({kind,owner,face,x:+x.toFixed(2),y:+y.toFixed(2),z:+z.toFixed(2),...extra})
  }
  // Off the data's tiles (the rivers, the harbour) only the pieces stand.
  const t = tile(isle,i,j,{low}) ?? {i,j,drawn:[],colliders:[],box:[i*TILE,j*TILE,(i+1)*TILE,(j+1)*TILE],water:true}
  const near = globalsNear(isle,i,j)
  const [X0,Z0,X1,Z1] = t.box
  const inTile = (x,z) => x >= X0 && x < X1 && z >= Z0 && z < Z1
  // The colliders live here: the tile's, its neighbours' near the edge, the pieces'.
  const list = [...t.colliders]
  for (const n of neighbours) for (const c of n) if (c.maxX > X0-4 && c.minX < X1+4 && c.maxZ > Z0-4 && c.minZ < Z1+4) list.push(c)
  for (const g of near) for (const c of g.colliders) list.push(c)
  const colliders = new Colliders(list)
  // What is drawn: the tile's and the pieces' parts near it.
  const owners = [], ownerIndex = new Map()
  const own = name => {
    if (!ownerIndex.has(name)) { ownerIndex.set(name,owners.length); owners.push(name) }
    return ownerIndex.get(name)
  }
  const drawn = new Drawn()
  const objects = []
  for (const d of t.drawn) {
    const o = own(d.owner)
    drawn.add(d.pos,d.index,o,d.matrix)
    objects.push([drawn.count,d.object ?? -1])
  }
  const tileTris = drawn.count
  for (const g of near) {
    const o = own(g.owner)
    for (const p of g.tris) drawn.add(p.pos,p.index,o,p.matrix)
    for (const [a,b,r] of g.cables) drawn.cable(a,b,r,o)
  }
  drawn.index([X0-96,Z0-96,X1+96,Z1+96])
  // (The island's land, and what is drawn at the street past it, as the
  // island's waterAt.)
  const water = (x,z) => !isle.onLand(x,z)
  // The floor the movement code stands on without any collider.
  const floor = (x,z) => water(x,z) ? WATER : STREET
  const tally = {}
  const add = (kind,owner,face,area) => {
    const key = kind+'|'+owner+'|'+face
    tally[key] = (tally[key] ?? 0)+area
  }
  // Places: 4 m cells with what failed in them, for the worst list.
  const places = new Map()
  const mark = (kind,owner,x,y,z,area) => {
    const key = kind+'|'+owner+'|'+Math.floor(x/4)+'|'+Math.floor(z/4)
    const p = places.get(key)
    if (p) { p.area += area; if (y > p.y) p.y = y }
    else places.set(key,{kind,owner,x:Math.floor(x/4)*4+2,y,z:Math.floor(z/4)*4+2,area})
  }
  const landCache = new Map()
  const floorAt = (x,z) => {
    const key = Math.floor(x/4)*65536+Math.floor(z/4)
    let f = landCache.get(key)
    if (f === undefined) landCache.set(key,f = floor(Math.floor(x/4)*4+2,Math.floor(z/4)*4+2))
    return f
  }
  // (a) Drawn surfaces against the colliders.
  sampleDrawn(drawn,per,(x,y,z,nx,ny,nz,area,k) => {
    const o = k >= 0 ? drawn.owner[k] : drawn.segOwner[-1-k]
    const owner = owners[o]
    // Each part is counted once: the tile's own wherever they stand, the
    // pieces' inside this tile.
    if (k >= tileTris || k < 0) { if (!inTile(x,z)) return }
    if (y < floorAt(x,z)+.3) return
    if (LOOSE.has(owner)) return
    const face = k < 0 ? 'cable' : facing(ny)
    add('drawn',owner,face,area)
    const d = colliders.sdf(x,y,z,tol+1.5)
    if (d > 2*tol) add('uncovered2',owner,face,area)
    if (d > tol) { add('uncovered',owner,face,area); mark('uncovered',owner,x,y,z,area); keep('uncovered',owner,face,x,y,z,{d:+d.toFixed(2)}) }
    else if (d < -tol) {
      // Buried: only if the surface faces open air (a point just out along
      // its normal is still inside a collider).
      const out = colliders.sdf(x+nx*.3,y+ny*.3,z+nz*.3,tol+1.5)
      if (out < -tol) { add('buried',owner,face,area); mark('buried',owner,x,y,z,area) }
    }
  })
  // (b) Colliders against what is drawn: exposed faces only, above the floor.
  const mine = new Set(t.colliders)
  for (const g of near) for (const c of g.colliders) mine.add(c)
  list.forEach((s,k) => {
    if (!mine.has(s)) return
    const shader = SHADER.has(s.owner)
    sampleCollider(s,per*2,(x,y,z,nx,ny,nz,area,face) => {
      if (s.owner.startsWith('tile:') ? false : !inTile(x,z)) return
      if (y < floorAt(x,z)+.3) return
      // A face inside another collider is not there to touch.
      // (Faces shared with a neighbouring box, or a hair from one, are inside
      // it a step out.)
      if (colliders.sdf(x+nx*.05,y+ny*.05,z+nz*.05,.2,k) < -.02 || colliders.sdf(x+nx*.3,y+ny*.3,z+nz*.3,.4,k) < -.05) return
      add('collider',s.owner,face,area)
      if (shader) return
      // The far shores leave out the walls turned square from the island
      // (no one there sees them); their blocks are solid all the same.
      if (s.owner === 'water:Far shores' && nz*Math.sign(z) > .72) return
      if (!drawn.within(x,y,z,tol)) {
        // Inside a drawn shell (a drum's walls and roof round its boxes) it
        // cannot be met.
        if (drawn.enclosed(x+nx*.05,y+ny*.05,z+nz*.05)) { add('enclosed',s.owner,face,area); return }
        add('phantom',s.owner,face,area)
        if (!drawn.within(x,y,z,2*tol)) add('phantom2',s.owner,face,area)
        mark('phantom',s.owner,x,y,z,area)
        keep('phantom',s.owner,face,x,y,z,{collider:k,shape:[s.x,s.y,s.z,s.w,s.h,s.d,s.yaw,s.r].map(v => +v.toFixed(2))})
      }
    })
  })
  return {i,j,tally,samples,places:[...places.values()],colliders:t.colliders,count:{drawn:drawn.count,colliders:list.length}}
}

// A dressing collider that stands where a tree is planted: its drawing is
// the shader's.
function shaderMade(t,s) {
  const r = t.build.dress
  const k = r.kinds.indexOf('tree')
  if (k < 0) return false
  const m = r.matrices[k]
  for (let n = 0; n < m.length; n += 16) if (Math.abs(m[n+12]-s.x) < .05 && Math.abs(m[n+14]-s.z) < .05) return true
  return false
}
