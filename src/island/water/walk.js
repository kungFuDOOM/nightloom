// The island's waterfront as the city's own modules lay theirs: the river
// walk (world/street/concrete.js riverWalk) along the shore and the piers'
// quays and works (world/river/dock.js berth). Only the data is the
// island's: the shore's runs and the piers from the plan (plan.js), and
// what stands near the water in each tile.
//
//   on the page:  const water = waterfront(plan)          runs and berths, once
//                 water.near(i, j)                         what a tile builds
//   in a worker:  buildWater(tile, near, {low})            its geometry and colliders
import {BufferAttribute,BufferGeometry,Matrix4} from 'three'
import {riverWalk,lamplight} from '../../world/street/concrete.js'
import {berth,framed,moored} from '../../world/river/dock.js'
import {setPrintUV} from '../../world/river/dock/press.js'
import {revetment} from '../../world/river/dock/quay.js'
import {Batch,rng} from '../../world/batch.js'
import {inside} from '../polygon.js'
import {STREET as ROAD,widthOf} from '../dress/streets.js'
import {TILE} from '../format.js'

// A run is cut into pieces this long (a multiple of the walk's 8 m pours
// and twice the lanterns' pitch), each built by the tile holding its middle.
const PIECE = 56, PITCH = 28
// The walk's paving reaches 9 m inland of the water's edge (the kerb at
// z -126 in the quay's frame); its fittings need 2.5 m. Behind the walk,
// up to BAND more metres are paved, to the first building, roadway or park.
const PAVED = 9.5, FITTED = 2.5, BAND = 30
// The city's lantern glass: warm downtown, cold up past the Queensboro.
const glass = x => x < -2400 ? 0xffad7d : x > 6500 ? 0xabe9df : 0xffd092
// What each of the city's piers carries needs this much deck (width, length).
const WORKS = {portal:[38,30],loft:[38,60],taxi:[36,37],park:[56,53],club:[28,68]}

// The shore's straight runs [ax, az, bx, bz], the land to the left of a
// to b, from the plan's shore rows (one ring), leaving out the piers'
// sides and runs too short for a walk.
export function shoreRuns(shore,piers) {
  let area = 0
  for (const [x0,z0,x1,z1] of shore) area += x0*z1-x1*z0
  // Inward is to the left of travel, (-dz, dx): walk the ring that way.
  const rows = area > 0 ? shore : shore.map(([x0,z0,x1,z1]) => [x1,z1,x0,z0]).reverse()
  const onPier = (x,z) => piers.some(([px,pz,length,width,yaw]) => {
    const c = Math.cos(yaw), s = Math.sin(yaw), dx = x-px, dz = z-pz
    return Math.abs(dx*c-dz*s) < width/2+3 && Math.abs(dx*s+dz*c) < length/2+3
  })
  const runs = []
  let run = null
  const close = () => { if (run && Math.hypot(run[2]-run[0],run[3]-run[1]) >= 10) runs.push(run.slice(0,4)); run = null }
  for (const [x0,z0,x1,z1] of rows) {
    const len = Math.hypot(x1-x0,z1-z0)
    if (len < .05) continue
    if (onPier((x0+x1)/2,(z0+z1)/2)) { close(); continue }
    if (run) {
      // Carry on straight while every corner stays within a metre of the
      // chord and the shore turns less than 12 degrees.
      const [ax,az] = run, cx = x1-ax, cz = z1-az, chord = Math.hypot(cx,cz)
      const bent = run[4].some(([px,pz]) => Math.abs((px-ax)*cz-(pz-az)*cx)/chord > 1)
      const turn = Math.abs(Math.atan2((x1-x0)*(run[3]-az)-(z1-z0)*(run[2]-ax),(x1-x0)*(run[2]-ax)+(z1-z0)*(run[3]-az)))
      if (run[2] === x0 && run[3] === z0 && !bent && turn < .21) {
        run[4].push([x0,z0])
        run[2] = x1
        run[3] = z1
        continue
      }
      close()
    }
    run = [x0,z0,x1,z1,[]]
  }
  close()
  return runs
}

// The piers as the city's dock lays another map's: a quay of the pier's
// own size, and on the head of those clear of buildings what one of the
// city's piers carries, by the kind of pier and what fits.
// Yachts lie alongside the open piers, as at the city's marina; tugs, a
// workboat or the maintenance launch at the working ones.
const HULLS = [0x294f6d,0xb94335,0xe2d7ba,0x467678]
const WORKING = new Set(['portal','loft','taxi'])
export function berths(piers) {
  return piers.map(([x,z,length,width,yaw,built],i) => {
    const want = built ? [] : x < -2400 ? ['portal','club'] :
      length >= 150 && width >= 34 && i%3 !== 2 ? ['loft','portal','club','taxi'] : [['park','taxi','club'][i%3],'club','taxi']
    const draw = want.find(k => width >= WORKS[k][0] && length >= WORKS[k][1]+20) ?? null
    const random = rng(4127+i*97), moor = [], craft = []
    if (WORKING.has(draw)) {
      const side = random() < .5 ? -1 : 1
      craft.push(['tug',side*(width/2+5.4),-135-Math.min(length-20,30+length*.4*random()),Math.PI/2])
      if (length > 90) craft.push([random() < .5 ? 'workboat' : 'launch',-side*(width/2+5.4),-135-length*(.3+.4*random()),Math.PI/2])
    } else if (!built) for (let v = 30; v < length-40; v += 45+30*random()) {
      if (random() < .45) continue
      const size = 12+6*random(), side = random() < .5 ? -1 : 1
      moor.push([side*(width/2+3.2),-135-v,size,size*1.55,HULLS[Math.floor(random()*4)]])
    }
    return {x,z,length,width,yaw,draw,built:!!built,print:true,moor,craft,label:String((i*37+11)%89+10)}
  })
}

export function waterfront(plan) {
  const runs = shoreRuns(plan.shore,plan.piers), docks = berths(plan.piers)
  // Pieces by tile, the run's frame and the piece's span along it.
  const pieces = new Map(), add = (x,z,item) => {
    const key = Math.floor(x/TILE)+','+Math.floor(z/TILE)
    if (!pieces.has(key)) pieces.set(key,{runs:[],berths:[]})
    pieces.get(key)[item.at ? 'berths' : 'runs'].push(item)
  }
  runs.forEach(([ax,az,bx,bz],k) => {
    const len = Math.hypot(bx-ax,bz-az), dx = (bx-ax)/len, dz = (bz-az)/len
    for (let left = 0; left < len; left += PIECE) {
      const right = Math.min(left+PIECE,len), mid = (left+right)/2
      if (right-left < 4) continue
      add(ax+dx*mid,az+dz*mid,{run:[ax,az,bx,bz],k,left,right})
    }
  })
  for (const d of docks) {
    const s = Math.sin(d.yaw), c = Math.cos(d.yaw), c0 = -135-d.length/2
    const at = new Matrix4().makeRotationY(d.yaw+Math.PI).setPosition(d.x+c0*s,0,d.z+c0*c)
    add(d.x,d.z,{...d,at:at.elements})
  }
  return {runs,berths:docks,near:(i,j) => pieces.get(i+','+j) ?? null}
}

// The run's frame: the city's quay frame (x along the shore, the water's
// edge at z -135, land toward +z) turned onto the run, the water's edge a
// few centimetres out over the island's own quay wall so the two never
// fight; every other run a hair higher where corners overlap.
function frame([ax,az,bx,bz],k) {
  const len = Math.hypot(bx-ax,bz-az), dx = (bx-ax)/len, dz = (bz-az)/len
  const nx = -dz, nz = dx, out = 135-.04
  return new Matrix4().makeRotationY(Math.atan2(-dz,dx)).setPosition(ax+nx*out,(k%2)*.004,az+nz*out)
}

// How far inland of the water's edge the ground is clear of buildings and
// roadways, at stations along a piece.
function clearance(t,at,left,right,parks) {
  const e = at.elements, world = (x,z) => [e[0]*x+e[8]*z+e[12],e[2]*x+e[10]*z+e[14]]
  const near = [], pad = 14+BAND
  const [x0,z0] = world(left,-135), [x1,z1] = world(right,-135)
  const box = [Math.min(x0,x1)-pad,Math.min(z0,z1)-pad,Math.max(x0,x1)+pad,Math.max(z0,z1)+pad]
  for (let b = 0; b < t.count; b++) {
    const r = t.rings[b][0]
    let hit = false
    for (let k = 0; k < r.length && !hit; k += 2) hit = r[k] > box[0] && r[k] < box[2] && r[k+1] > box[1] && r[k+1] < box[3]
    if (hit) near.push(t.rings[b])
  }
  const roads = (t.streets ?? []).filter(s => s.kind === ROAD)
  const blocked = (x,z) => {
    if (near.some(rings => inside(rings,x,z))) return true
    for (const s of roads) {
      const p = s.points, half = widthOf(s)/2
      for (let k = 0; k+3 < p.length; k += 2) {
        const ux = p[k+2]-p[k], uz = p[k+3]-p[k+1], l2 = ux*ux+uz*uz || 1
        const f = Math.max(0,Math.min(1,((x-p[k])*ux+(z-p[k+1])*uz)/l2))
        if (Math.hypot(x-p[k]-ux*f,z-p[k+1]-uz*f) < half) return true
      }
    }
    return false
  }
  const green = (x,z) => parks.some(rings => inside(rings,x,z))
  const out = []
  for (let x = left+2; x < right; x += 4) {
    let depth = 0
    while (depth < PAVED+.5 && !blocked(...world(x,-135+depth+.5))) depth += 1
    // Then on behind the walk, two metres at a time, short of a park too.
    let band = 0
    if (depth >= PAVED) while (band < BAND) {
      const [wx,wz] = world(x,-126+band+1.5)
      if (blocked(wx,wz) || green(wx,wz)) break
      band += 2
    }
    out.push([x,depth,band])
  }
  return out
}

// A piece into spans of one kind: paved (the walk and its fittings),
// fitted (the fittings on the island's ground) or bare, cut on the
// walk's 8 m pours.
function spans(t,at,left,right,parks) {
  const stations = clearance(t,at,left,right,parks), list = []
  for (let a = left; a < right; a += 8) {
    const b = Math.min(a+8,right)
    const here = stations.filter(([x]) => x >= a && x < b)
    const d = here.length ? Math.min(...here.map(s => s[1])) : 0
    const kind = d >= PAVED ? 'paved' : d >= FITTED ? 'fitted' : d >= 1 ? 'edge' : null
    // The band in steps of 6 m, so the walk splits seldom.
    const band = kind === 'paved' && here.length ? Math.floor(Math.min(...here.map(s => s[2]))/6)*6 : 0
    const last = list.at(-1)
    if (last && last.kind === kind && last.band === band && last.right === a) last.right = b
    else list.push({kind,band,left:a,right:b})
  }
  return list.filter(s => s.kind)
}

// The run as concrete.js reads one (riverRun): lanterns every 28 m, a
// bench most bays, now and then a ladder, a viewer, a tide gauge.
function islandRun(piece,span,at) {
  const e = at.elements, worldX = x => e[0]*x+e[8]*-134+e[12]
  const random = rng(7919*piece.k+11)
  const seats = [], viewers = [], ladders = [], gauges = [], pits = []
  const first = Math.floor(span.left/PITCH)*PITCH
  for (let x = first; x < span.right; x += PITCH) {
    const r = random(), s = random(), u = random()
    // A tree midway between lanterns, in the walk's inner pour.
    if (span.kind === 'paved' && s > .3 && x >= span.left && x < span.right) pits.push(x)
    if (r < .7) seats.push([x+5+9*s,Math.round(x+5+9*s)])
    if (u < .12) viewers.push([x+21,(s-.5)*.6])
    if (u > .8 && span.kind !== 'edge') ladders.push(x+19.5)
    if (r > .97) gauges.push(x+24)
  }
  // On a bare edge (a building near the water) only the wall's face.
  const edge = span.kind === 'edge'
  return {left:span.left,right:span.right,avenues:[],pits,paved:span.kind === 'paved',band:span.band,
    breaks:ladders.map(x => [x-.71,x+.71]),lampStart:PITCH/2,lampStep:PITCH,
    lamp:slot => edge ? Infinity : slot,nearest:x => PITCH/2+PITCH*Math.round((x-PITCH/2)/PITCH),color:x => glass(worldX(x)),
    ladders,gauges,seats:edge ? [] : seats,viewers:edge ? [] : viewers}
}

// Geometries of one layout as one, each turned by its matrix.
function join(parts) {
  parts = parts.filter(([g]) => g?.index?.count)
  if (!parts.length) return null
  let n = 0, m = 0
  for (const [g] of parts) { n += g.attributes.position.count; m += g.index.count }
  const out = new BufferGeometry(), index = new Uint32Array(m)
  const names = Object.keys(parts[0][0].attributes)
  const arrays = Object.fromEntries(names.map(k => {
    const a = parts[0][0].attributes[k]
    return [k,new a.array.constructor(n*a.itemSize)]
  }))
  let at = 0, ix = 0
  for (const [g,matrix] of parts) {
    if (matrix) g.applyMatrix4(matrix)
    for (const k of names) arrays[k].set(g.attributes[k].array,at*g.attributes[k].itemSize)
    const src = g.index.array
    for (let i = 0; i < src.length; i++) index[ix+i] = src[i]+at
    at += g.attributes.position.count
    ix += src.length
  }
  for (const k of names) {
    const a = parts[0][0].attributes[k]
    out.setAttribute(k,new BufferAttribute(arrays[k],a.itemSize,a.normalized))
  }
  out.setIndex(new BufferAttribute(index,1))
  return out
}

// A tile's waterfront: {walk, rails, print} geometries (null where none)
// and {fixtures, detail} as parts [{geometry, x, z}] by place, for the
// page to draw near the viewer as the city ranges its fittings; all in the
// city's materials. Also colliders [x, y, z, w, h, d, yaw, r] from what is
// drawn, trees [x, z, yaw] for the walk's pits, and for the people who
// walk it: paths [x0, z0, x1, z1] along its middle and seats [x, z, yaw]
// (the bench facing the water); and lanterns [x, y, z, colour] for the
// city's lamp light.
export function buildWater(t,near,{low = false,parks = []} = {}) {
  const colliders = []
  const base = {crossing:true,borough:true,low,lanterns:[],
    solid:(x,y,z,w,h,d,{yaw = 0,r = 0} = {}) => colliders.push([x,y,z,w,h,d,yaw,r]),
    contact() {},light() {},tick() {},material:() => null,scene:{add() {}}}
  const walk = [], rails = [], trees = [], paths = [], seats = []
  const fixtures = [], detail = []
  // One place's parts as one, at the middle of where they stand.
  const part = (list,parts,x,z) => { const geometry = join(parts); if (geometry) list.push({geometry,x,z}) }
  const built = b => b.indexCount ? b.geometry() : null
  // The lanterns a run has just set (concrete.js ctx.lanterns), in its frame.
  const lanterns = []
  const lit = m => {
    const e = m.elements
    for (const [x,y,z,color] of base.lanterns.splice(0)) lanterns.push(e[0]*x+e[8]*z+e[12],y+e[13],e[2]*x+e[10]*z+e[14],color)
  }
  for (const piece of near?.runs ?? []) {
    const at = frame(piece.run,piece.k), e = at.elements
    const W = (x,z) => [e[0]*x+e[8]*z+e[12],e[2]*x+e[10]*z+e[14]]
    const fitted = [], face = new Batch()
    for (const span of spans(t,at,piece.left,piece.right,parks)) {
      const run = islandRun(piece,span,at)
      const yaw = Math.atan2(e[8],e[0])
      for (const x of run.pits) trees.push([...W(x,-129),yaw])
      // Where people may stroll and sit: the walk's middle, its benches.
      const last = paths.at(-1), [x0,z0] = W(span.left,-132)
      if (run.paved && last && Math.hypot(last[2]-x0,last[3]-z0) < .01) last.splice(2,2,...W(span.right,-132))
      else if (run.paved) paths.push([x0,z0,...W(span.right,-132)])
      for (const [x] of run.seats) seats.push([...W(x,-133.15),yaw])
      const made = riverWalk(framed(base,at),run,rng(1904+piece.k*31+span.left))
      lit(at)
      const g = built(made.walk)
      if (g) lamplight(g,run)
      walk.push([g,at])
      rails.push([built(made.rails),at])
      fitted.push([built(made.fixtures),at])
      // The wall's face as the city's quays have it: fender piles, rub
      // caps and tide stains, a hair under the walk.
      face.push((span.left+span.right)/2,-.012,-135)
      revetment(face,face,span.right-span.left,rng(5400+piece.k*17+span.left),undefined,0)
      face.pop()
      // Now and then a workboat or the launch tied up along the wall.
      const r = rng(31*piece.k+span.left)
      if (span.kind === 'paved' && span.right-span.left >= 40 && r() < .06)
        moored(framed(base,at),face,r() < .6 ? 'workboat' : 'launch',(span.left+span.right)/2,-140.4,0)
    }
    const [mx,mz] = W((piece.left+piece.right)/2,-134)
    part(fixtures,fitted,mx,mz)
    part(detail,[[built(face),at]],mx,mz)
  }
  const print = new Batch()
  for (const d of near?.berths ?? []) {
    const at = new Matrix4().fromArray(d.at), width = Math.round(d.width), length = Math.round(d.length)
    const own = new Batch(), fitted = []
    berth(base,print,own,{at,width,length,label:d.label,draw:d.draw,print:d.print,moor:d.moor,craft:d.craft})
    part(detail,[[built(own)]],d.x,d.z)
    // An open pier is a promenade too: rails, lanterns and benches down
    // its sides, the walk's run set on each edge.
    if (d.built || d.draw) continue
    for (const side of [-1,1]) {
      const edge = side < 0 ? new Matrix4().set(0,0,1,135+.04-width/2, 0,1,0,0, -1,0,0,-135, 0,0,0,1)
        : new Matrix4().set(0,0,-1,width/2-135-.04, 0,1,0,0, 1,0,0,-135-length, 0,0,0,1)
      const on = at.clone().multiply(edge), o = on.elements, piece = {k:7001+d.label*2+side}
      const run = islandRun(piece,{kind:'fitted',band:0,left:4,right:length-4},on)
      const made = riverWalk(framed(base,on),run,rng(1904+piece.k))
      lit(on)
      walk.push([built(made.walk),on])
      rails.push([built(made.rails),on])
      fitted.push([built(made.fixtures),on])
      for (const [x] of run.seats) seats.push([o[0]*x+o[8]*-133.15+o[12],o[2]*x+o[10]*-133.15+o[14],Math.atan2(o[8],o[0])])
    }
    part(fixtures,fitted,d.x,d.z)
  }
  const printed = built(print)
  if (printed) setPrintUV(printed)
  return {walk:join(walk),rails:join(rails),print:printed,fixtures,detail,colliders,trees,paths,seats,lanterns}
}
