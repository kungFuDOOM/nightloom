// Fetches, unpacks and builds the island's pieces away from the page:
// a tile, regions of the far outlines, or the land. What it makes travels
// back in the same parcels the district workers use, its arrays moved
// rather than copied.
import {packer} from '../world/parcel.js'
import {decodeTile,decodeFar,decodeBase,TILE} from './format.js'
import {buildTile,buildBase} from './build.js'
import {wallFeet} from './far.js'
import {buildFarCity} from './farCity.js'
import {farSolids} from './perf/solid.js'
import {heightAt} from './scale.js'
import {dressers} from './dress/index.js'
import {landmarks} from './landmarks/index.js'
import {suppressor} from './seams.js'
import {grounds} from './ground/index.js'
import {area,reverse} from './polygon.js'
import {readPlan} from './plan.js'
import {planIndex} from './facade/blocks.js'
import {byTile} from './road/page.js'
import {waterfront} from './water/walk.js'

async function bytes(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(response.status+' '+url)
  return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}

let far = null, feet = null, parks = null, plan = null
// The island's street plan, beside the land file: fetched once a worker.
// The waterfront laid from the plan's shore and pier rows (water/walk.js),
// once a worker.
let shore = null
async function shoreOf(base) {
  shore ??= planOf(base).then(p => p ? waterfront(p) : null).catch(error => { console.error('Island waterfront:',error); return null })
  return shore
}
async function planOf(base) {
  if (!base) return null
  plan ??= fetch(new URL('plan.json',base)).then(r => r.ok ? r.json() : null).then(json => {
    if (!json) return null
    const p = readPlan(json)
    p.byTile = byTile(p)
    // Its traced blocks are the block engine's (facade/blocks.js).
    p.index = planIndex(p)
    return p
  }).catch(error => { console.error('Island plan:',error); return null })
  return plan
}
// The parks, with their bounds, for the dressers: fetched once a worker.
async function parksNear(url,i,j) {
  if (!dressers.length || !url) return []
  parks ??= decodeBase(await bytes(url)).filter(s => s.kind === 1).map(s => {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
    const r = s.rings[0]
    for (let k = 0; k < r.length; k += 2) { x0 = Math.min(x0,r[k]); x1 = Math.max(x1,r[k]); z0 = Math.min(z0,r[k+1]); z1 = Math.max(z1,r[k+1]) }
    return {rings:s.rings,box:[x0,z0,x1,z1]}
  })
  const X0 = i*TILE, Z0 = j*TILE
  return parks.filter(p => p.box[0] < X0+TILE && p.box[2] > X0 && p.box[1] < Z0+TILE && p.box[3] > Z0).map(p => p.rings)
}
const towers = f => {
  // The tall ones, for the darker light down in the canyons.
  const out = []
  for (let b = 0; b < f.count; b++) {
    const r = f.rings[b], h = heightAt(f.height[b]/10,r[0],r[1],f.id[b])
    if (h < 63) continue
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
    for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0,r[i]); x1 = Math.max(x1,r[i]); z0 = Math.min(z0,r[i+1]); z1 = Math.max(z1,r[i+1]) }
    if ((x1-x0)*(z1-z0) < 180) continue
    out.push((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,h)
  }
  return new Float32Array(out)
}

function send(id,result,extra={}) {
  const {pack,transfer} = packer()
  const parcel = pack(result,'island')
  self.postMessage({id,parcel,...extra},transfer())
}

self.onmessage = async ({data}) => {
  const {id,kind} = data, began = performance.now()
  try {
    if (kind === 'tile') {
      const tile = decodeTile(await bytes(data.url))
      const fetched = performance.now()
      // The plan on every part: the block engine draws each part of the
      // same blocks (the roadway is laid only with the base).
      const result = buildTile(tile,data.bands,{parks:data.detail === 'fine' ? [] : await parksNear(data.base,tile.i,tile.j),low:!!data.low,detail:data.detail,
        plan:await planOf(data.base),water:data.detail === 'mid' || data.detail === 'fine' ? null : (await shoreOf(data.base))?.near(tile.i,tile.j) ?? null})
      send(id,result,{ms:performance.now()-began,fetch:fetched-began})
    } else if (kind === 'far') {
      far ??= decodeFar(await bytes(data.url))
      if (data.towers) send(id,{towers:towers(far)},{part:true})
      // Walls no eye can reach are left out: found once for the island.
      feet ??= wallFeet(far,suppressor())
      for (const region of data.regions) send(id,{region,...buildFarCity(far,data.grid,data.bands,region,feet,!!data.simple)},{part:true})
      self.postMessage({id,done:true,ms:performance.now()-began})
    } else if (kind === 'solid') {
      // A tile that could not be built: the far tier's boxes for its buildings.
      far ??= decodeFar(await bytes(data.url))
      send(id,{shapes:farSolids(far,data.grid,data.bands,data.i,data.j)},{ms:performance.now()-began})
    } else if (kind === 'shores') {
      // The buildings across the rivers, loaded only by the worker that builds them.
      const [{shoreBlocks},{buildFarBlocks}] = await Promise.all([import('./water/shores.js'),import('./farCity.js')])
      send(id,buildFarBlocks(shoreBlocks(),{cell:data.cell,solid:true}),{ms:performance.now()-began})
    } else if (kind === 'base') {
      const shapes = decodeBase(await bytes(data.url))
      // Holes the registries cut in the land, wound against its outline.
      const land = shapes.find(s => s.kind === 0), sign = Math.sign(area(land.rings[0]))
      for (const r of [...landmarks,...grounds]) for (const hole of r.holes ?? [])
        land.rings.push(Math.sign(area(hole)) === sign ? reverse(hole) : hole)
      send(id,{...buildBase(shapes),land:shapes.filter(s => s.kind === 0).flatMap(s => s.rings)},{ms:performance.now()-began})
    }
  } catch (error) {
    self.postMessage({id,error:String(error?.stack || error)})
  }
}
self.postMessage({ready:true})
