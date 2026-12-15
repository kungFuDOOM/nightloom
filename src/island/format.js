// The island's binary files: a tile of full-detail footprints, the far
// outline of every building, and the base (land and parks). All little
// endian, laid out as runs of one field for every record (which compress
// well), each run padded to four bytes. Coordinates are in the game's
// metres, quantised, and delta coded along each ring.

export const TILE = 256
// A tile's points, in sixteenths of a metre from the tile's corner.
export const STEP = 1/16
// The far outlines and the base, in half metres from the island's corner.
export const FAR_STEP = .5
const MAGIC = {tile:0x31544c49,far:0x31464c49,base:0x31424c49}
export const VERSION = 3

// Edge flags, one byte per point for the edge that starts there.
export const PARTY = 1
// How far across a street its building fronts are looked for, in metres.
export const FACES = 60

class Writer {
  constructor() { this.parts = []; this.size = 0 }
  run(Type,values) {
    const array = values instanceof Type ? values : Type.from(values)
    const bytes = new Uint8Array(array.buffer,array.byteOffset,array.byteLength)
    this.parts.push(bytes)
    this.size += bytes.length
    const pad = (4-this.size%4)%4
    if (pad) { this.parts.push(new Uint8Array(pad)); this.size += pad }
  }
  bytes() {
    const out = new Uint8Array(this.size)
    let at = 0
    for (const p of this.parts) { out.set(p,at); at += p.length }
    return out
  }
}

class Reader {
  constructor(buffer) { this.buffer = buffer; this.at = 0 }
  run(Type,count) {
    const out = new Type(this.buffer,this.at,count)
    this.at += out.byteLength
    this.at += (4-this.at%4)%4
    return out
  }
}

function header(kind,buffer) {
  const head = new Uint32Array(buffer,0,2)
  if (head[0] !== MAGIC[kind]) throw new Error('Not an island '+kind+' file')
  if (head[1] !== VERSION) throw new Error('Island '+kind+' file version '+head[1])
}

// Quantise one ring, deltas from the previous point (the first from 0,0).
function quantise(ring,ox,oz,step,xs,zs) {
  let px = 0, pz = 0
  for (let i = 0; i < ring.length; i += 2) {
    const x = Math.round((ring[i]-ox)/step), z = Math.round((ring[i+1]-oz)/step)
    if (Math.abs(x-px) > 32767 || Math.abs(z-pz) > 32767) throw new Error('A point too far from the last to store')
    xs.push(x-px)
    zs.push(z-pz)
    px = x
    pz = z
  }
}

function restore(dx,dz,start,count,ox,oz,step) {
  const ring = new Float32Array(2*count)
  let x = 0, z = 0
  for (let k = 0; k < count; k++) {
    x += dx[start+k]
    z += dz[start+k]
    ring[2*k] = ox+x*step
    ring[2*k+1] = oz+z*step
  }
  return ring
}

const code = text => text ? (text.charCodeAt(0) << 8) | (text.charCodeAt(1) || 32) : 0
const letters = value => value ? String.fromCharCode(value >> 8, value & 255).trim() : ''

// buildings: [{id,bin,height,ground,floors,year,family,landuse,cls,flags,rings:[[x,z,...]],edges:[[flags...]]}]
// streets: [{kind,width,points:[x,z,...],own,faces:[left,right]}]: own is false
// for a street that belongs to a neighbour and only passes near; faces are the
// metres from the centreline to the building fronts on each side (left of
// the direction of its points first), 0 where none stands within FACES m.
export function encodeTile(i,j,buildings,streets=[]) {
  const ox = i*TILE, oz = j*TILE
  const w = new Writer(), counts = [], xs = [], zs = [], edges = []
  for (const b of buildings) for (let r = 0; r < b.rings.length; r++) {
    counts.push(b.rings[r].length/2)
    quantise(b.rings[r],ox,oz,STEP,xs,zs)
    for (let k = 0; k < b.rings[r].length/2; k++) edges.push(b.edges?.[r]?.[k] ?? 0)
  }
  const sx = [], sz = []
  for (const s of streets) quantise(s.points,ox,oz,STEP,sx,sz)
  w.run(Uint32Array,[MAGIC.tile,VERSION,buildings.length,counts.length,xs.length,streets.length,sx.length])
  w.run(Int16Array,[i,j])
  w.run(Uint32Array,buildings.map(b => b.id >>> 0))
  w.run(Uint32Array,buildings.map(b => (b.bin || 0) >>> 0))
  w.run(Uint16Array,buildings.map(b => Math.min(65535,Math.round(b.height*10))))
  w.run(Int16Array,buildings.map(b => Math.round((b.ground || 0)*10)))
  w.run(Uint8Array,buildings.map(b => Math.min(255,b.floors || 0)))
  w.run(Uint16Array,buildings.map(b => b.year || 0))
  w.run(Uint8Array,buildings.map(b => b.family))
  w.run(Uint8Array,buildings.map(b => b.landuse || 0))
  w.run(Uint16Array,buildings.map(b => code(b.cls)))
  w.run(Uint8Array,buildings.map(b => b.flags || 0))
  w.run(Uint8Array,buildings.map(b => b.rings.length))
  w.run(Uint16Array,counts)
  w.run(Int16Array,xs)
  w.run(Int16Array,zs)
  w.run(Uint8Array,edges)
  w.run(Uint8Array,streets.map(s => s.kind | (s.own === false ? 128 : 0)))
  w.run(Uint8Array,streets.map(s => Math.min(255,Math.round(s.width || 0))))
  w.run(Uint16Array,streets.map(s => s.points.length/2))
  w.run(Uint8Array,streets.flatMap(s => [0,1].map(k => Math.min(255,Math.round((s.faces?.[k] || 0)*4)))))
  w.run(Int16Array,sx)
  w.run(Int16Array,sz)
  return w.bytes()
}

export function decodeTile(buffer) {
  header('tile',buffer)
  const r = new Reader(buffer)
  const [, ,n,rings,points,streets,streetPoints] = r.run(Uint32Array,7)
  const [i,j] = r.run(Int16Array,2)
  const ox = i*TILE, oz = j*TILE
  const t = {i,j,count:n,
    id:r.run(Uint32Array,n),bin:r.run(Uint32Array,n),height:r.run(Uint16Array,n),ground:r.run(Int16Array,n),floors:r.run(Uint8Array,n),
    year:r.run(Uint16Array,n),family:r.run(Uint8Array,n),landuse:r.run(Uint8Array,n),cls:r.run(Uint16Array,n),
    flags:r.run(Uint8Array,n),ringCount:r.run(Uint8Array,n)}
  const counts = r.run(Uint16Array,rings), dx = r.run(Int16Array,points), dz = r.run(Int16Array,points)
  const edgeFlags = r.run(Uint8Array,points)
  const kinds = r.run(Uint8Array,streets), widths = r.run(Uint8Array,streets), lengths = r.run(Uint16Array,streets)
  const faces = r.run(Uint8Array,2*streets)
  const sx = r.run(Int16Array,streetPoints), sz = r.run(Int16Array,streetPoints)
  // Each building's rings as metres, and the edge flags beside them.
  t.rings = []
  t.edges = []
  let ring = 0, point = 0
  for (let b = 0; b < n; b++) {
    const list = [], flags = []
    for (let k = 0; k < t.ringCount[b]; k++, ring++) {
      list.push(restore(dx,dz,point,counts[ring],ox,oz,STEP))
      flags.push(edgeFlags.subarray(point,point+counts[ring]))
      point += counts[ring]
    }
    t.rings.push(list)
    t.edges.push(flags)
  }
  t.streets = []
  for (let s = 0, at = 0; s < streets; at += lengths[s++])
    t.streets.push({kind:kinds[s] & 127,own:!(kinds[s] & 128),width:widths[s],faces:[faces[2*s]/4,faces[2*s+1]/4],
      points:restore(sx,sz,at,lengths[s],ox,oz,STEP)})
  t.cls = Array.from(t.cls,letters)
  return t
}

// Every building's simplified outline, for the far view, with its
// building identification number (BIN) so a landmark can stand in for it. tile is the index
// of the tile that holds the building in full (see index.json grid).
export function encodeFar(origin,buildings) {
  const [ox,oz] = origin
  const w = new Writer(), xs = [], zs = []
  for (const b of buildings) quantise(b.ring,ox,oz,FAR_STEP,xs,zs)
  w.run(Uint32Array,[MAGIC.far,VERSION,buildings.length,xs.length])
  w.run(Float32Array,[ox,oz])
  w.run(Uint32Array,buildings.map(b => b.id >>> 0))
  w.run(Uint32Array,buildings.map(b => (b.bin || 0) >>> 0))
  w.run(Uint16Array,buildings.map(b => Math.min(65535,Math.round(b.height*10))))
  w.run(Uint8Array,buildings.map(b => b.family))
  w.run(Uint8Array,buildings.map(b => b.ring.length/2))
  w.run(Uint16Array,buildings.map(b => b.tile))
  w.run(Uint8Array,buildings.map(b => Math.min(255,b.floors || 0)))
  w.run(Int16Array,xs)
  w.run(Int16Array,zs)
  return w.bytes()
}

export function decodeFar(buffer) {
  header('far',buffer)
  const r = new Reader(buffer)
  const [, ,n,points] = r.run(Uint32Array,4)
  const [ox,oz] = r.run(Float32Array,2)
  const f = {count:n,id:r.run(Uint32Array,n),bin:r.run(Uint32Array,n),height:r.run(Uint16Array,n),family:r.run(Uint8Array,n),
    length:r.run(Uint8Array,n),tile:r.run(Uint16Array,n),floors:r.run(Uint8Array,n)}
  const dx = r.run(Int16Array,points), dz = r.run(Int16Array,points)
  f.rings = []
  for (let b = 0, at = 0; b < n; at += f.length[b++]) f.rings.push(restore(dx,dz,at,f.length[b],ox,oz,FAR_STEP))
  return f
}

// The land and the parks: [{kind,rings:[[x,z,...]]}] where kind 0 is land.
export function encodeBase(origin,shapes) {
  const [ox,oz] = origin
  const w = new Writer(), counts = [], ringCounts = [], xs = [], zs = []
  for (const s of shapes) {
    ringCounts.push(s.rings.length)
    for (const ring of s.rings) {
      counts.push(ring.length/2)
      quantise(ring,ox,oz,FAR_STEP,xs,zs)
    }
  }
  w.run(Uint32Array,[MAGIC.base,VERSION,shapes.length,counts.length,xs.length])
  w.run(Float32Array,[ox,oz])
  w.run(Uint8Array,shapes.map(s => s.kind))
  w.run(Uint16Array,ringCounts)
  w.run(Uint32Array,counts)
  w.run(Int16Array,xs)
  w.run(Int16Array,zs)
  return w.bytes()
}

export function decodeBase(buffer) {
  header('base',buffer)
  const r = new Reader(buffer)
  const [, ,n,rings,points] = r.run(Uint32Array,5)
  const [ox,oz] = r.run(Float32Array,2)
  const kinds = r.run(Uint8Array,n), ringCounts = r.run(Uint16Array,n), counts = r.run(Uint32Array,rings)
  const dx = r.run(Int16Array,points), dz = r.run(Int16Array,points)
  const shapes = []
  let ring = 0, at = 0
  for (let s = 0; s < n; s++) {
    const list = []
    for (let k = 0; k < ringCounts[s]; k++, ring++) {
      list.push(restore(dx,dz,at,counts[ring],ox,oz,FAR_STEP))
      at += counts[ring]
    }
    shapes.push({kind:kinds[s],rings:list})
  }
  return shapes
}
