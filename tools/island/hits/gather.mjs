// What the island draws and what it collides with, gathered as the page
// would have them, without a renderer: the near tiles as the tile workers
// build them (buildings, facades, the street and roof dressing), and the
// registries' pieces (landmarks, the crossings and harbour, the parks).
// Each triangle and each collider keeps an owner, 'area:name', so the
// check can count by who made it.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {decodeTile,decodeBase,TILE} from '../../../src/island/format.js'
import {buildTile,paint,STREET,WATER} from '../../../src/island/build.js'
import {readPlan} from '../../../src/island/plan.js'
import {planIndex} from '../../../src/island/facade/blocks.js'
import {byTile} from '../../../src/island/road/page.js'
import {heightAt} from '../../../src/island/scale.js'
import {landmarks} from '../../../src/island/landmarks/index.js'
import {grounds} from '../../../src/island/ground/index.js'
import {kinds} from '../../../src/island/dress/index.js'
import {pieces} from '../../../src/island/water/index.js'
import {isles} from '../../../src/island/water/isles.js'
import {liberty} from '../../../src/island/water/liberty.js'
import {shores,shoreBlocks} from '../../../src/island/water/shores.js'
import {buildFarBlocks} from '../../../src/island/farCity.js'
import {parkPiers} from '../../../src/island/water/parks.js'
import {inside} from '../../../src/island/polygon.js'
import {collider} from './measure.mjs'

export {STREET,WATER,TILE}

const here = new URL('../../../',import.meta.url)
export const read = name => {
  const b = gunzipSync(readFileSync(new URL('data/island/'+name,here)))
  return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
}

// A page stand-in for the registries' build(api): nothing is drawn.
function fakeContext() {
  const material = () => new T.MeshBasicMaterial()
  const u = new Proxy({},{get:(o,k) => o[k] ??= {value:k === 'night' || k === 'time' ? 0 : new T.Vector3()}})
  return {low:false,u,scene:{add() {}},tick() {},material,solid() {},finish() {}}
}

// Every triangle of an item (an Object3D or {geometry}) into fn(pos, index, matrix, name).
function triangles(item,fn,name = '') {
  if (item.isObject3D) {
    item.updateMatrixWorld(true)
    item.traverse(o => {
      if (!o.isMesh || !o.geometry?.attributes?.position) return
      if (o.material?.type === 'ShaderMaterial' && o.geometry.attributes.other) return // strokes
      const g = o.geometry, pos = g.attributes.position.array, index = g.index?.array ?? null
      if (o.isInstancedMesh) {
        const m = new T.Matrix4()
        for (let k = 0; k < o.count; k++) {
          o.getMatrixAt(k,m)
          m.premultiply(o.matrixWorld)
          fn(pos,index,m.elements.slice(),o.name || name)
        }
      } else fn(pos,index,o.matrixWorld.elements.slice(),o.name || name)
    })
  } else if (item.geometry?.attributes?.position) {
    fn(item.geometry.attributes.position.array,item.geometry.index?.array ?? null,null,name)
  }
}

// The island's street and block plan, as the tile workers read it.
let plan = null
function planOf() {
  if (!plan) {
    const p = readPlan(JSON.parse(readFileSync(new URL('data/island/plan.json',here))))
    p.byTile = byTile(p)
    p.index = planIndex(p)
    plan = p
  }
  return plan
}

// The island: its index, the land, and the pieces the registries build once.
export function island() {
  const index = JSON.parse(readFileSync(new URL('data/island/index.json',here)))
  const base = decodeBase(read(index.files.base))
  const land = base.filter(s => s.kind === 0).flatMap(s => s.rings)
  const parks = base.filter(s => s.kind === 1).map(s => {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
    const r = s.rings[0]
    for (let k = 0; k < r.length; k += 2) { x0 = Math.min(x0,r[k]); x1 = Math.max(x1,r[k]); z0 = Math.min(z0,r[k+1]); z1 = Math.max(z1,r[k+1]) }
    return {rings:s.rings,box:[x0,z0,x1,z1]}
  })
  // Global pieces: {owner, tris:[{pos,index,matrix}], cables:[[a,b,r]], colliders:[], at:[x,z] (the tile they live with) or null (always)}
  const globals = []
  const ctx = fakeContext()
  const api = {T,ctx,STREET,WATER,heightAt,materials:{walls:'walls',decks:'decks',trim:'trim',ground:'ground'},paint}
  for (const l of landmarks) {
    if (l.id === 'east-river-crossings') continue
    const r = l.build?.(api) ?? {}
    const g = {owner:'landmark:'+l.id,tris:[],cables:[],colliders:(r.colliders ?? []).map(c => collider(c,'landmark:'+l.id)),at:l.at}
    for (const item of r.near ?? []) triangles(item,(pos,index,matrix) => g.tris.push({pos,index,matrix}))
    for (const c of r.live ?? []) g.colliders.push(collider(c,'landmark:'+l.id))
    globals.push(g)
  }
  // The crossings and harbour, as down-bridges.js mounts them.
  // Areas drawn at the street past the island's outline, stood on as land.
  const beyond = []
  for (const p of [...pieces(),isles(),liberty(),shores(),parkPiers()]) {
    const owner = 'water:'+p.name
    const g = {owner,tris:[],cables:[],colliders:p.solids.map(s => collider(s,owner)),at:null}
    const geometry = p.near.geometry()
    if (geometry) triangles({geometry},(pos,index) => g.tris.push({pos,index,matrix:null}))
    for (const m of p.meshes?.(ctx) ?? []) triangles(m,(pos,index,matrix) => g.tris.push({pos,index,matrix,far:true}))
    // The far shores' buildings come from a worker in the game, with their
    // colliders: built here the same way.
    if (p.name === 'Far shores') {
      const r = buildFarBlocks(shoreBlocks(),{cell:0,solid:true})
      for (const geometry of [r.walls,r.decks]) if (geometry) triangles({geometry},(pos,index) => g.tris.push({pos,index,matrix:null,far:true}))
      for (let k = 0; k+6 < r.shapes.length; k += 7) g.colliders.push(collider(Array.from(r.shapes.subarray(k,k+7)),owner))
    }
    for (const s of p.strokes ?? []) if (s.spec[2] < 2 && s.a && s.b) g.cables.push([s.a,s.b,s.spec[0]])
    for (const rings of p.land ?? []) beyond.push(rings)
    globals.push(g)
  }
  for (const gr of grounds) {
    const r = gr.build?.(api) ?? {}
    const g = {owner:'park:'+gr.id,tris:[],cables:[],colliders:(r.colliders ?? []).map(c => collider(c,'park:'+gr.id)),at:null}
    for (const rings of r.land ?? []) beyond.push(rings)
    // The crowns stand in for far trees only.
    for (const item of r.items ?? []) triangles(item,(pos,index,matrix,name) => {
      if (!/crowns/.test(name)) g.tris.push({pos,index,matrix,name})
    })
    globals.push(g)
  }
  // Bounds of each global piece's parts, so a tile takes only what is near it.
  for (const g of globals) {
    for (const t of g.tris) t.box = bounds(t.pos,t.index,t.matrix)
    // A part spanning kilometres (the far shores, the island's edge) is cut
    // into one part a tile cell, so each cell takes only its own triangles.
    g.tris = g.tris.flatMap(t => t.box[2]-t.box[0] > 512 || t.box[3]-t.box[1] > 512 ? split(t) : [t])
    g.box = [Infinity,Infinity,-Infinity,-Infinity]
    for (const t of g.tris) grow(g.box,t.box)
    for (const c of g.colliders) grow(g.box,[c.minX,c.minZ,c.maxX,c.maxZ])
    for (const [a,b] of g.cables) grow(g.box,[Math.min(a[0],b[0]),Math.min(a[2],b[2]),Math.max(a[0],b[0]),Math.max(a[2],b[2])])
  }
  const extra = beyond.map(rings => ({rings,box:bounds(new Float32Array(rings.flatMap(r => Array.from(r)).flatMap((v,k) => k%2 ? [0,v] : [v])),null,null)}))
  // The island's water test: its own land, and what the grounds and
  // pieces draw past it.
  const onLand = (x,z) => {
    let n = 0
    for (const r of land) if (inside([r],x,z)) n++
    if (n%2 === 1) return true
    for (const e of extra) if (x >= e.box[0] && x <= e.box[2] && z >= e.box[1] && z <= e.box[3] && inside(e.rings,x,z)) return true
    return false
  }
  // Only where the player can go: the island's bounds and the margins the
  // wind allows past them.
  const [bx0,bz0,bx1,bz1] = index.bounds
  const reach = (i,j) => (i+1)*TILE > bx0-500 && i*TILE < bx1+500 && (j+1)*TILE > bz0-700 && j*TILE < bz1+700
  // Cells off the data's tiles that the pieces reach into (the rivers,
  // the harbour, the far shores), to check them there too.
  const have = new Set(index.tiles.map(e => e[0]+','+e[1])), open = new Set()
  for (const g of globals) for (const part of [...g.tris.map(t => t.box),...g.colliders.map(c => [c.minX,c.minZ,c.maxX,c.maxZ])]) {
    if (part[2]-part[0] > 1024 || part[3]-part[1] > 1024) continue
    for (let i = Math.floor(part[0]/TILE); i <= Math.floor(part[2]/TILE); i++)
      for (let j = Math.floor(part[1]/TILE); j <= Math.floor(part[3]/TILE); j++) if (!have.has(i+','+j) && reach(i,j)) open.add(i+','+j)
  }
  return {index,land,onLand,parks,globals,open:[...open].map(k => k.split(',').map(Number)),
    tiles:index.tiles.map(e => ({i:e[0],j:e[1],file:e[2]}))}
}

function split({pos,index,matrix:m}) {
  const cells = new Map(), n = index ? index.length : pos.length/3
  const v = k => {
    const x = pos[3*k], y = pos[3*k+1], z = pos[3*k+2]
    return m ? [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]] : [x,y,z]
  }
  for (let t = 0; t+2 < n; t += 3) {
    const a = v(index ? index[t] : t), b = v(index ? index[t+1] : t+1), c = v(index ? index[t+2] : t+2)
    const i0 = Math.floor(Math.min(a[0],b[0],c[0])/TILE), i1 = Math.floor(Math.max(a[0],b[0],c[0])/TILE)
    const j0 = Math.floor(Math.min(a[2],b[2],c[2])/TILE), j1 = Math.floor(Math.max(a[2],b[2],c[2])/TILE)
    if ((i1-i0+1)*(j1-j0+1) > 40000) continue
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const key = i+','+j
      if (!cells.has(key)) cells.set(key,[])
      cells.get(key).push(...a,...b,...c)
    }
  }
  return [...cells].map(([key,list]) => {
    const [i,j] = key.split(',').map(Number)
    return {pos:new Float32Array(list),index:null,matrix:null,box:[i*TILE,j*TILE,(i+1)*TILE,(j+1)*TILE]}
  })
}

function bounds(pos,index,m) {
  const b = [Infinity,Infinity,-Infinity,-Infinity]
  const n = pos.length/3
  for (let k = 0; k < n; k++) {
    let x = pos[3*k], y = pos[3*k+1], z = pos[3*k+2]
    if (m) { const X = m[0]*x+m[4]*y+m[8]*z+m[12], Z = m[2]*x+m[6]*y+m[10]*z+m[14]; x = X; z = Z }
    if (x < b[0]) b[0] = x; if (z < b[1]) b[1] = z; if (x > b[2]) b[2] = x; if (z > b[3]) b[3] = z
  }
  return b
}
function grow(b,c) { b[0] = Math.min(b[0],c[0]); b[1] = Math.min(b[1],c[1]); b[2] = Math.max(b[2],c[2]); b[3] = Math.max(b[3],c[3]) }
const meets = (b,x0,z0,x1,z1) => b[0] <= x1 && b[2] >= x0 && b[1] <= z1 && b[3] >= z0

// One tile as the page shows it near: drawn parts and colliders, each
// with an owner. low: the light graphics setting.
export function tile(isle,i,j,{low = false} = {}) {
  const e = isle.tiles.find(t => t.i === i && t.j === j)
  if (!e) return null
  const t = decodeTile(read(e.file))
  const X0 = i*TILE, Z0 = j*TILE
  const parks = isle.parks.filter(p => p.box[0] < X0+TILE && p.box[2] > X0 && p.box[1] < Z0+TILE && p.box[3] > Z0).map(p => p.rings)
  const r = buildTile(t,isle.index.bands,{parks,low,detail:low ? 'base' : 'all',plan:planOf()})
  const drawn = []   // {owner, pos, index, matrix}
  const colliders = []
  for (const [name,g] of [['walls',r.walls],['roofs',r.decks],['trim',r.solid]]) if (g)
    drawn.push({owner:'tile:'+name,pos:g.attributes.position.array,index:g.index.array,matrix:null})
  for (const l of r.layers ?? []) drawn.push({owner:'facade:'+l.name,pos:l.geometry.attributes.position.array,index:l.geometry.index?.array ?? null,matrix:null})
  // The dressing: each instance its own owner object, for counting.
  const models = new Map()
  r.dress?.kinds.forEach((kind,k) => {
    const def = kinds[kind]
    if (!def) return
    if (!models.has(kind)) models.set(kind,def.geometry())
    const g = models.get(kind), m = r.dress.matrices[k]
    for (let n = 0; n < m.length/16; n++)
      drawn.push({owner:'dress:'+kind,pos:g.attributes.position.array,index:g.index?.array ?? null,matrix:m.subarray(16*n,16*n+16),object:n})
  })
  // Colliders in the order the tile sends them: buildings, facade solids,
  // dressing; a dressing collider is named for the kind it stands in.
  const owners = r.owners
  const boxes = []
  for (const d of drawn) if (d.owner.startsWith('dress:')) {
    const g = models.get(d.owner.slice(6))
    g.boundingBox ?? g.computeBoundingBox()
    const b = g.boundingBox.clone().applyMatrix4(new T.Matrix4().fromArray(d.matrix))
    boxes.push([b,d.owner,d.matrix[12],d.matrix[14]])
  }
  for (let k = 0; k < r.shapes.length; k += 8) {
    const code = owners ? owners[k/8] : 0
    let owner = ['tile:?','tile:building','tile:facade','tile:dress'][code] ?? 'tile:?'
    const c = collider(r.shapes.subarray(k,k+8),owner,k/8)
    if (code === 3) {
      const p = new T.Vector3(c.x,c.y,c.z)
      let best = Infinity
      for (const [b,name,ox,oz] of boxes) {
        // A tree's model is drawn in its shader: its collider stands at its foot.
        const d = Math.hypot(ox-c.x,oz-c.z) < .05 ? 0 : b.distanceToPoint(p)
        if (d < best) { best = d; owner = name }
      }
      c.owner = best < 1 ? owner : 'dress:?'
    }
    colliders.push(c)
  }
  return {i,j,tile:t,drawn,colliders,box:[X0,Z0,X0+TILE,Z0+TILE],build:r}
}

// The registries' pieces near a box: landmarks whose tile is (i, j), and
// the always-present pieces that reach into the box.
export function globalsNear(isle,i,j,margin = 8) {
  const X0 = i*TILE-margin, Z0 = j*TILE-margin, X1 = (i+1)*TILE+margin, Z1 = (j+1)*TILE+margin
  const out = []
  for (const g of isle.globals) {
    if (g.at) {
      // A landmark lives with the tile holding `at`, but its parts can reach the next.
      if (!meets(g.box,X0,Z0,X1,Z1)) continue
    } else if (!meets(g.box,X0,Z0,X1,Z1)) continue
    out.push({owner:g.owner,home:g.at ? Math.floor(g.at[0]/TILE) === i && Math.floor(g.at[1]/TILE) === j : true,
      tris:g.tris.filter(t => meets(t.box,X0,Z0,X1,Z1)),cables:g.cables,
      colliders:g.colliders.filter(c => meets([c.minX,c.minZ,c.maxX,c.maxZ],X0,Z0,X1,Z1))})
  }
  return out
}
