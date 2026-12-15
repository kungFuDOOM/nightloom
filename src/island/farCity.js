// The far tier drawn as the near tiles are: each building in its own
// style (style.js), stepped back as the facades step it (massing), its
// walls carrying the same window grid for the city's lit-window shader and
// its roofs the same tar and gravel, so a block keeps its colour, its
// windows and its lit rooms when its near tile takes over. The tall ones
// wear a crown on the skyline. Runs in the workers.
import {Layer,lid,bandAt} from './build.js'
import {style} from './style.js'
import {heightAt} from './scale.js'
import {suppressor} from './seams.js'
import {TILE} from './format.js'
import {area,grain,simplify} from './polygon.js'
import {cover} from './cover.js'
import {massing,frame,rectangle} from './facade/massing.js'
import {crownSite} from './facade/crowns.js'
import {SMALL} from './classify.js'

export const STREET = -19.2
const FOOT = STREET-.35

// The walls of one ring from y0 to top. feet: where each wall starts above
// the street (wallFeet in far.js; Infinity: never seen), its window rows
// kept where they are on the whole wall.
function sides(L,ring,y0,top,st,windows,cell,feet = null,street = STREET,away = null) {
  const n = ring.length/2, h = top-y0
  if (h < .3) return
  for (let k = 0; k < n; k++) {
    const ax = ring[2*k], az = ring[2*k+1], bx = ring[2*((k+1)%n)], bz = ring[2*((k+1)%n)+1]
    const len = Math.hypot(bx-ax,bz-az)
    if (len < .3) continue
    const lift = feet ? feet[k] : 0
    if (lift === Infinity) continue
    const start = lift ? Math.min(top,street+lift) : y0, v0 = (start-y0)/h
    if (top-start < .3) continue
    const nx = (bz-az)/len, nz = -(bx-ax)/len
    if (away && away[0]*nx+away[1]*nz > .72) continue
    const cols = Math.max(1,Math.round(len/st.pitch)), rows = Math.max(1,Math.round(h/st.floor))
    const blank = !windows || len < st.pitch*.55 || st.atlas < 0
    L.quad([ax,start,az],[bx,start,bz],[bx,top,bz],[ax,top,az],[nx,0,nz],{color:st.wall,kind:st.kind},
      with_(L,{bay:[cols,rows,st.xFill,st.yFill],house:[blank ? -1 : st.atlas,st.seed,len,h]},cell),[1,v0,0,v0,0,1,1,1])
  }
}

// The tile cell a vertex hides with, where the layer keeps one.
const with_ = (L,extra,cell) => L.more.cell ? {...extra,cell:[cell]} : extra
const cells = (D,cell,before) => D.more.cell?.fill(cell,before,D.n)

function roof(D,rings,top,st,cell) {
  const before = D.n
  lid(D,rings,top,{color:st.roof,kind:st.roofKind})
  cells(D,cell,before)
}

// A plain box of trim (no windows) with its lid.
function cap(L,D,ring,y0,top,st,cell,glow = 0) {
  const trim = {...st,wall:st.trim,kind:'stone',atlas:-1}
  sides(L,ring,y0,top,trim,false,cell)
  const before = D.n
  lid(D,[ring],top,{color:st.trim,kind:'stone',glow})
  cells(D,cell,before)
}

// A needle from y0 up h metres, w metres thick.
function needle(L,D,x,z,y0,h,w,st,cell) {
  const r = w/2
  cap(L,D,[x-r,z-r,x+r,z-r,x+r,z+r,x-r,z+r],y0,y0+h,st,cell)
}

// What crowns a tall roof seen from far off: a lantern and a needle, a
// stepped top, or a pyramid; chosen by the building, as the near crowns are.
function crown(L,D,ring,top,height,st,cell,key) {
  const f = frame(ring), w = f.u1-f.u0, d = f.v1-f.v0
  if (Math.min(w,d) < 10) return
  const [x,z] = f.toWorld((f.u0+f.u1)/2,(f.v0+f.v1)/2)
  const kind = key%3
  if (kind === 0) {
    // Two narrowing stages, lit, and a needle.
    const a = rectangle(f,w*.2,d*.2), b = rectangle(f,w*.33,d*.33)
    const h1 = Math.max(4,height*.04), h2 = Math.max(3,height*.035)
    cap(L,D,a,top,top+h1,st,cell,.35)
    cap(L,D,b,top+h1,top+h1+h2,st,cell,.5)
    needle(L,D,x,z,top+h1+h2,height*.09,1.4,st,cell)
  } else if (kind === 1) {
    // Three setbacks of trim, each narrower.
    let y = top
    for (let k = 1; k <= 3; k++) {
      const h = Math.max(3,height*.025)
      cap(L,D,rectangle(f,w*.12*k,d*.12*k),y,y+h,st,cell,k === 3 ? .4 : 0)
      y += h
    }
  } else {
    // A pyramid of zinc to a point, and a short mast.
    const r = rectangle(f,w*.08,d*.08), h = Math.min(w,d)*.55, n = r.length/2
    for (let k = 0; k < n; k++) {
      const ax = r[2*k], az = r[2*k+1], bx = r[2*((k+1)%n)], bz = r[2*((k+1)%n)+1]
      const ex = bx-ax, ez = bz-az, len = Math.hypot(ex,ez)
      if (len < .3) continue
      // The face's normal: out from the edge and up the slope.
      const mx = (ax+bx)/2-x, mz = (az+bz)/2-z, run = Math.hypot(mx,mz) || 1
      const ny = run/Math.hypot(run,h), s = h/Math.hypot(run,h)
      L.quad([ax,top,az],[bx,top,bz],[x,top+h,z],[x,top+h,z],[s*ez/len,ny,-s*ex/len],{color:st.trim.map(c => c*.8),kind:'zinc'},
        with_(L,{bay:[1,1,1,1],house:[-1,st.seed,len,h]},cell))
    }
    needle(L,D,x,z,top+h,height*.05,.8,st,cell)
  }
}

// A footprint as drawn kilometres off: its box, unless it fills too little
// of it (then a simplified outline). Returns the ring and whether its sides
// are still the footprint's own (so the wall feet apply).
function boxed(ring) {
  const a = grain(ring), c = Math.cos(a), s = Math.sin(a), n = ring.length/2
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity
  for (let k = 0; k < n; k++) {
    const u = ring[2*k]*c+ring[2*k+1]*s, v = -ring[2*k]*s+ring[2*k+1]*c
    u0 = Math.min(u0,u); u1 = Math.max(u1,u); v0 = Math.min(v0,v); v1 = Math.max(v1,v)
  }
  const box = (u1-u0)*(v1-v0)
  if (n < 4 || box < 1 || Math.abs(area(ring)) < .72*box) {
    const plain = Float32Array.from(simplify(ring,2.5))
    return plain.length >= 6 ? [plain,plain.length === ring.length] : [ring,true]
  }
  const at = (u,v) => [u*c-v*s,u*s+v*c]
  const out = [at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)].flat()
  return [area(out) > 0 ? out : Float32Array.from([at(u0,v0),at(u0,v1),at(u1,v1),at(u1,v0)].flat()),false]
}

// The sides of a box that lie along walls no eye can reach, as feet.
function boxFeet(box,ring,feet) {
  if (!feet) return null
  const n = ring.length/2, out = new Float32Array(box.length/2)
  let any = false
  for (let k = 0; k < box.length/2; k++) {
    const q = (k+1)%(box.length/2), ax = box[2*k], az = box[2*k+1]
    const len = Math.hypot(box[2*q]-ax,box[2*q+1]-az)
    if (len < .3) continue
    const ux = (box[2*q]-ax)/len, uz = (box[2*q+1]-az)/len
    let hidden = 0
    for (let e = 0; e < n; e++) {
      if (feet[e] !== Infinity) continue
      const p = (e+1)%n, ex = ring[2*p]-ring[2*e], ez = ring[2*p+1]-ring[2*e+1], el = Math.hypot(ex,ez)
      if (el < .3 || (ex*ux+ez*uz)/el < .95) continue
      const mx = (ring[2*e]+ring[2*p])/2-ax, mz = (ring[2*e+1]+ring[2*p+1])/2-az
      if (Math.abs(mx*uz-mz*ux) < 1.5) hidden += el
    }
    if (hidden > .7*len) { out[k] = Infinity; any = true }
  }
  return any ? out : null
}

// Far outlines of the buildings whose tiles fall in [i0,i1) x [j0,j1), as
// walls (for the city's facade material) and roofs (its roof material).
// feet: where each wall starts (wallFeet), found once for the island.
// simple: the lighter drawing for regions kilometres from the eye: boxes,
// still stepped back and crowned where they are tall.
// The buildings are drawn tile by tile; spans lists, five numbers a tile,
// its cell in the grid and where its triangles start and end in the walls'
// index and in the roofs', so that a tile's blocks can be left out of the
// drawing while its near tile stands.
export function buildFarCity(far,grid,bands,[i0,i1,j0,j1],feet = null,simple = false) {
  const L = new Layer({bay:4,house:4,cell:1}), D = new Layer({cell:1})
  const skip = suppressor()
  const byCell = new Map()
  for (let b = 0; b < far.count; b++) {
    const cell = far.tile[b], i = grid.i0+cell%grid.cols, j = grid.j0+Math.floor(cell/grid.cols)
    if (i < i0 || i >= i1 || j < j0 || j >= j1) continue
    if (skip?.(far.bin[b],far.rings[b])) continue
    if (!byCell.has(cell)) byCell.set(cell,[])
    byCell.get(cell).push(b)
  }
  // A tile's buildings one after another, so its corners can be left out
  // of the index while a near tile stands there: 5 numbers a tile (cell,
  // walls from, to, roofs from, to).
  const spans = []
  for (const [cell,list] of byCell) {
    const i = grid.i0+cell%grid.cols
    const wallsFrom = L.ni, roofsFrom = D.ni
    for (const b of list) {
      const height = heightAt(far.height[b]/10,far.rings[b][0],far.rings[b][1],far.id[b]), family = far.family[b], id = far.id[b]
      one(L,D,{id,height,real:far.height[b]/10,family,floors:far.floors[b],ring:far.rings[b]},bandAt(bands,(i+.5)*TILE),cell,feet?.[b] ?? null,simple)
    }
    spans.push(cell,wallsFrom,L.ni,roofsFrom,D.ni)
  }
  return {walls:L.geometry(),decks:D.geometry(),spans:Int32Array.from(spans)}
}

// Buildings that are no tile's, all drawn the far way and never hidden:
// [{id, ring (counter-clockwise), height (as built, metres), family,
// floors, base (metres above the street it stands on, default 0), away
// ([x, z], a unit direction: walls turned square that way are left out)}].
// simple: boxes for the low ones, as far regions kilometres off.
// cell: the grid cell they hide with (null: no cell kept).
// With solid, also the blocks' collision boxes, cut from the rings each
// tier is drawn from (see cover.js): shapes, 7 numbers a box (x, y, z, w,
// h, d, yaw), from the street (or the block's own base) to each tier's top.
export function buildFarBlocks(list,{band = 4,simple = true,cell = null,solid = false} = {}) {
  const L = new Layer(cell == null ? {bay:4,house:4} : {bay:4,house:4,cell:1}), D = new Layer(cell == null ? {} : {cell:1})
  const shapes = solid ? [] : null
  for (const r of list) one(L,D,r,band,cell ?? 0,null,simple,shapes)
  return {walls:L.geometry(),decks:D.geometry(),...solid ? {shapes:Float32Array.from(shapes)} : {}}
}

// One building into walls L and roofs D.
function one(L,D,{id,height,real = height,family,floors = 0,ring,base = 0,away = null},band,cell,wallsAt,simple,shapes = null) {
  if (simple && height < 60) {
    const [box,own] = boxed(ring)
    wallsAt = own ? wallsAt : boxFeet(box,ring,wallsAt)
    ring = box
  }
  const record = {id,height,real,floors,year:0,family,cls:'',area:Math.abs(area(ring)),rings:[ring],edges:null}
  const st = style(record,band)
  const tiers = height >= 30 ? massing(record,st) : [{rings:[ring],height}]
  const street = STREET+base
  let y0 = base ? street-.35 : FOOT
  for (const [k,t] of tiers.entries()) {
    const top = street+t.height
    sides(L,t.rings[0],y0,top,st,height > 7 && st.windows,cell,k === 0 ? wallsAt : null,street,away)
    roof(D,t.rings,top,st,cell)
    if (shapes) {
      const lo = Math.max(y0,street-.5)
      for (const b of cover(t.rings,-grain(t.rings[0]),6)) shapes.push(b.x,(lo+top)/2,b.z,b.w,top-lo,b.d,b.yaw)
    }
    y0 = top
  }
  if (height >= 60 && crownSite(record,st)) crown(L,D,tiers.at(-1).rings[0],y0,height,st,cell,(id >>> 5)%1000003+11)
  else if (height >= 40 && st.spire) needle(L,D,...frameCentre(tiers.at(-1).rings[0]),y0,height*.1,1.2,st,cell)
}

function frameCentre(ring) {
  const f = frame(ring)
  return f.toWorld((f.u0+f.u1)/2,(f.v0+f.v1)/2)
}
