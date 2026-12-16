// The island: a second city built from open city data, streamed around
// the player. The whole island stands as simplified painted blocks; the
// tiles near the player arrive in full, with roofs to land on, walls to
// climb and edges to swing from, and leave again behind. Decoding and
// building run in workers; the page only adds what they send.
import * as T from 'three'
import {unpacker} from '../world/parcel.js'
import {panes} from '../world/uptown/panes.js'
import {figures} from '../world/uptown/life.js'
import {glazing,declarations,membrane} from '../world/uptown/glazing.js'
import {prepare} from '../game/motion/geometry.js'
import {fit} from '../render/shadows.js'
import {aerial} from '../render/aerial.js'
import {perf} from '../perf.js'
import {TILE} from './format.js'
import {perch} from './landmarks/chrysler.js'
import {STREET,WATER} from './build.js'
import {landMask} from './land.js'
import {Layer,lid,paint} from './build.js'
import {heightAt} from './scale.js'
import {landmarks} from './landmarks/index.js'
import {kinds} from './dress/index.js'
import {grounds} from './ground/index.js'
import {facadeMaterials} from './facade/materials.js'
import {pools} from './perf/pool.js'
import {shed,trickle} from '../render/trickle.js'
import {release as letGo} from '../render/release.js'
import {lodsOf,reachOf} from './perf/lods.js'
import {chunk,CHUNK,SQUARE} from './perf/chunks.js'
import {sure,settled} from './perf/sure.js'
import {fading,FADE} from './perf/fade.js'
import {REACH as TIER,LOW as TIER_LOW} from './facade/kit.js'
import {merged} from './perf/merged.js'
import {islandLook} from './look/index.js'
import {islandLights} from './look/lights.js'
import {lawnFinish,ROAD_SHADE} from './look/road.js'
import {sheetMaterial} from '../world/street/paving.js'
import {surfaceOffset} from '../render/offset.js'
import {paveFinish,PAVE_DECL} from './look/paving.js'
import {wallFinish} from './look/walls.js'
import * as course from '../game/routes/manhattan.js'
import {choose} from '../game/routes/chosen.js'
import {loadPlan,needJSON} from './plan.js'
import {islandTraffic} from './traffic/index.js'
import {islandPeople} from './traffic/people.js'
import {pavingAtlas,walkMaterials} from '../world/street/concrete.js'
import {pierMaterials} from '../world/river/dock.js'
import {keepAir} from './look/keep.js'
import {CLEAR,FAR} from './landmarks/down-air.js'
import {dockPrint} from '../world/river/dock/press.js'
import {pack} from '../render/pack.js'

const path = name => new URL(name,location.href.replace(/[?#].*$/,'').replace(/[^/]*$/,'')+'island/')

// Metres around the player within which tiles come in full, and the
// distance past it at which they are let go. The light setting's far ring
// is the shorter, as its near ring is drawn in full (NEAR_RING).
export const REACH = {high:760,low:460}, LINGER = 260
// The near ring: within it the light setting draws what the full one does
// (every prop, every model and tier at the same distance); only the rings
// past it are lighter, and a kind over its triangle budget draws in only
// its distances past it (perf/pool.js).
export const NEAR_RING = 200
// A tile's base job brings what is seen from afar (its massing and the
// facades' coarse tier). The facades' richer tiers are jobs of their own,
// asked for once the tile is shown and within reach, and let go again
// well past: the mid tier (ornament seen to 300 m, or 200 m on the light
// setting) a little before it shows, and the finest layers (window
// hardware, sills, shop interiors) close by, alike on both settings. So a
// tile half a kilometre off costs a quarter of what it did, on the card
// and on its way there.
// Each is asked for before its first pixel can show: its tier's reach and
// the metres it thins out over past it (perf/fade.js), and a little more.
export const FINE = {high:200,low:200}
export const MID = {high:400,low:300}, MID_LINGER = 110
// The lazy jobs of a tile, coarsest first: [detail, distance, linger].
export const EXTRAS = [['mid',MID,MID_LINGER],['fine',FINE,LINGER]]
// What a tile's lazy layers should do at distance d, given the job they
// have (or none): 'ask', 'drop' or nothing. at: {high, low} the distance
// they are asked for within; linger: how far past it they are kept.
export function refine(d,job,low,at = FINE,linger = LINGER) {
  const near = low ? at.low : at.high
  if (!job && d <= near) return 'ask'
  if (job && d > near+linger) return 'drop'
  return null
}
// The planner also looks this many seconds ahead along the player's
// motion (at most AHEAD_MAX metres), so tiles arrive before they are
// needed, and puts the tiles behind the camera last.
export const LOOKAHEAD = 2.5, AHEAD_MAX = 640, BEHIND = 250
// A far region within this of the player is drawn building by building in
// full outline; farther regions as plain boxes, a building each.
export const FAR_FULL = {high:2400,low:1300}, FAR_LINGER = 300
// A tile joins the scene over a few frames: this many milliseconds of its
// colliders a frame, and this many bytes of its buffers sent to the card.
// A tile within URGENT metres of the player takes four times that.
export const ARRIVE_MS = 3, SEND_BYTES = {high:3e6,low:1.2e6}, URGENT = 120
// The close shadow map is a box round the place it was baked at: 90 m
// below it to 60 m above. Once the player is this far below that place, or
// this far above it, the close map alone is baked again at their height
// (not more often than every CLOSE_EVERY seconds): a long dive would else
// leave it at the roof it started from.
export const CLOSE_BELOW = 70, CLOSE_ABOVE = 150, CLOSE_EVERY = 1.5
// The plan (which tiles and layers to ask for, show and let go) is made
// again when the player has moved this far.
// What a phone sends to the card in one frame while loading: bytes, meshes.
const TRICKLE = {bytes:12e6,count:200}
// On a phone, its workers start again this long apart once play has begun.
const GROW_AFTER = 4000
const REPLAN = 24
// Which layers are within reach is looked at again this often (metres).
const RESHOW = 8
// Milliseconds a frame may spend sorting the props into their levels of
// detail (perf/pool.js): the kinds take turns over the frames that follow.
const SORT_MS = 1.2
// Light is baked again for tile changes within this distance of its centre.
const LIGHT_NEAR = 700
const CELL = 32
// The island is far longer than the old city: past a kilometre its air
// thickens more slowly, so the far end of the island still reads.
// The named downtown towers keep clear air against the sun (look/keep.js).
const air = keepAir([
  'mix(100.,190.,deckB)','rgb = mix(rgb,flatB,mix(.9,.6,lateB)*','float depthB=distanceB*','float burnB = mist.x*sunsetB',
  'return mix(washedB,emberB,'
].reduce((text,part) => {
  if (!text.includes(part)) throw new Error('The air changed: '+part)
  return text
},aerial)
  .replace('rayB *= 1./max(.025,reachB);','rayB *= 1./max(.025,reachB);\n  reachB = reachB<900. ? reachB : 900.+(reachB-900.)*.5;')
  // Seen from high over the island, the air is a tint, not a veil, and
  // rows against the sun keep their body instead of burning out.
  .replace('float depthB=distanceB*','float depthB=.45*distanceB*')
  .replace('float burnB = mist.x*sunsetB','float burnB = .3*mist.x*sunsetB')
  // Past half a kilometre the blocks keep deep, saturated bodies, as the
  // far skyline does, instead of fading to pastel.
  .replace('return mix(washedB,emberB,','vec3 outB = mix(washedB,emberB,')
  .replace(/\n}\n?$/,`
  float deepB = smoothstep(500.,1500.,reachB)*(1.-night);
  float greyB = dot(outB,vec3(.3,.55,.15));
  vec3 richB = pow(max(vec3(0.),mix(vec3(greyB),outB,1.3)),vec3(1.3))*1.1;
  return mix(outB,richB,deepB);
}
`)
  // The painted flats start further out and only lean on the blocks, so
  // a district seen from a kilometre up keeps its own colours.
  .replace('mix(100.,190.,deckB)','mix(320.,640.,deckB)')
  .replace('rgb = mix(rgb,flatB,mix(.9,.6,lateB)*','rgb = mix(rgb,flatB,.35*mix(.9,.6,lateB)*'),{clear:CLEAR,far:FAR})

// count workers, of which start begin at once; grow() starts the rest.
function pool(count,start = count) {
  const workers = [], queue = [], waiting = new Map()
  let serial = 0
  function add() {
    const worker = new Worker(new URL('./worker.js',import.meta.url),{type:'module'})
    worker.busy = null
    worker.onmessage = ({data}) => {
      if (data.ready) return
      const job = waiting.get(data.id)
      if (!job) return
      if (data.part) { job.part?.(data); return }
      waiting.delete(data.id)
      worker.busy = null
      if (data.error) job.reject(new Error(data.error))
      else job.resolve(data)
      next()
    }
    worker.onerror = event => {
      event.preventDefault?.()
      const job = worker.busy
      if (job) { waiting.delete(job.message.id); job.reject(new Error(event.message || 'island worker failed')) }
      worker.busy = null
      next()
    }
    workers.push(worker)
  }
  for (let k = 0; k < start; k++) add()
  function next() {
    queue.sort((a,b) => a.priority()-b.priority())
    for (const [k,worker] of workers.entries()) {
      if (worker.busy || !queue.length) continue
      // A pinned job waits for its own worker (which keeps what it needs).
      const at = queue.findIndex(j => j.pin == null || j.pin === k)
      if (at < 0) continue
      const job = queue.splice(at,1)[0]
      worker.busy = job
      waiting.set(job.message.id,job)
      worker.postMessage(job.message)
    }
  }
  return {
    run(message,{priority = () => 0,part,pin = null} = {}) {
      return new Promise((resolve,reject) => {
        queue.push({message:{...message,id:serial++},priority,part,pin,resolve,reject})
        next()
      })
    },
    // Start the rest, or one more (one: true); whether all have started.
    grow(one = false) {
      while (workers.length < count) { add(); if (one) break }
      next()
      return workers.length >= count
    },
    // Let every worker go, if none has work; jobs wait for grow().
    retire() {
      if (queue.length || workers.some(w => w.busy)) return false
      for (const w of workers) w.terminate()
      workers.length = 0
      return true
    },
    get idle() { return !queue.length && workers.every(w => !w.busy) },
    pending:() => queue.length+workers.filter(w => w.busy).length,
    drop(test) {
      for (let k = queue.length-1; k >= 0; k--) if (test(queue[k].message)) {
        queue[k].reject(new Error('dropped'))
        queue.splice(k,1)
      }
    }
  }
}

// Bytes a geometry holds on the graphics card.
const bytesOf = g => {
  if (!g) return 0
  let n = g.index?.array?.byteLength ?? 0
  for (const a of Object.values(g.attributes)) n += a.array?.byteLength ?? 0
  return n
}

const unpack = parcel => {
  const u = unpacker()
  u.prepare(parcel)
  return u(parcel)
}

// A geometry's sources are let go once they are on the graphics card.
function discard() { this.array = null }
function release(geometry) {
  for (const a of Object.values(geometry.attributes)) a.onUpload(discard)
  geometry.index?.onUpload(discard)
}

export async function island(ctx,progress) {
  const began = perf.now()
  // The island's own race, in place of the summit loop, before the race
  // is made.
  choose(course)
  const {scene,u,camera} = ctx
  islandLook(ctx)
  // How far the island has come, for the loading screen. Each stage takes
  // about its share of the time the island takes to build, so the number
  // climbs evenly: the index 7%, the materials 10%, the grounds to 24%, the
  // landmarks to 34%, the far regions to 42%, the tiles round the start to
  // 66%, on a phone what the worker still holds for them to 76%, the
  // streets' traffic and people to 81%, the full outlines round the
  // start to 92%, the rest (on a phone, the island sent to the card a batch
  // at a time) to the end. A long stage hands the page a frame
  // now and then, so the number is seen to move. Not the grounds and the
  // landmarks on a phone: frames between them let the tiles' first answers
  // in beside them, and the two at once raise the most the page holds by
  // tens of megabytes.
  let breath = perf.now()
  const step = async n => {
    if (perf.now()-breath < 150) return
    await progress?.(n)
    breath = perf.now()
  }
  const index = await needJSON(path('index.json'))
  await progress?.(.07)
  // The streets and blocks of the whole island, for its traffic.
  const planning = loadPlan(path('plan.json'))
  const {grid,bands} = index
  const low = !!ctx.low
  const reach = low ? REACH.low : REACH.high
  // The island is long: see it whole from high up.
  camera.far = 26000
  camera.updateProjectionMatrix()

  // Materials: walls with the city's lit rooms, tar roofs, trim and props.
  const rooms = panes(), people = figures()
  const mask = new T.DataTexture(new Uint8Array(grid.cols*grid.rows),grid.cols,grid.rows,T.RedFormat,T.UnsignedByteType)
  mask.needsUpdate = true
  // The tiles whose far blocks the far indices leave out (the mask hides
  // them at once; the indices follow, see cover()).
  const covered = new Uint8Array(grid.cols*grid.rows)
  const hide = `{int c=int(cell+.5);if(texelFetch(nearMask,ivec2(c%${grid.cols},c/${grid.cols}),0).r>.5)wp=vec3(0.,-1e5,0.);}`
  function facade(name,far) {
    const masked = far
    const m = ctx.material({name,side:T.FrontSide,aerial:air,
      bendDecl:'attribute vec4 bay, house, coat; attribute vec2 family; flat out vec4 vBay, vHouse, vCoat; flat out vec2 vFamily;'+
        (masked ? 'attribute float cell; uniform sampler2D nearMask;' : ''),
      bend:'vBay=bay; vHouse=house; vCoat=coat; vFamily=family;'+(masked ? hide : ''),
      uniforms:{rooms:{value:rooms},figures:{value:people},...masked ? {nearMask:{value:mask}} : {}},
      finish:wallFinish()+glazing})
    m.fragmentShader = declarations+m.fragmentShader
    // Lit rooms from all sixteen of the sheet's pictures (uptown/glazing.js),
    // not the city's three: Midtown's walls are seen close and whole.
    m.defines.ROOM_PICTURES = '16.'
    if (far) Object.assign(m.defaultAttributeValues,{coat:[1,1,1,0],family:[0,0]})
    return m
  }
  // The trim's look, shared with the detail layers that end at a reach.
  const trimLook = {aerial:air,finish:lawnFinish()+paveFinish()}
  // The paving's finish reads the evening (look/paving.js).
  const trim = name => { const m = ctx.material({name,...trimLook}); m.fragmentShader = PAVE_DECL+m.fragmentShader; return m }
  const material = {
    walls:facade('Island walls',false),
    decks:ctx.material({name:'Island roofs',side:T.FrontSide,finish:membrane,aerial:air}),
    solid:trim('Island trim'),
    // The far tier is drawn as the near tiles are, hidden under near tiles.
    farWalls:facade('Island far walls',true),
    farDecks:ctx.material({name:'Island far roofs',side:T.FrontSide,finish:membrane,aerial:air,
      bendDecl:'attribute float cell; uniform sampler2D nearMask;',bend:hide,uniforms:{nearMask:{value:mask}}}),
    ground:ctx.material({name:'Island ground',side:T.FrontSide,aerial:air,finish:lawnFinish()}),
    // The roadway: the city's road sheet, its one-way streets without a
    // centre line, in the shade the island's ground keeps.
    road:Object.assign(sheetMaterial(ctx,{oneWay:true,aerial:air,shade:ROAD_SHADE}),surfaceOffset(ctx))
  }
  // Extra tile layers (storefronts, signs, fine relief), each with its own material.
  const extra = facadeMaterials(ctx,{air,low,walls:material.walls,decks:material.decks,solid:material.solid})
  // A layer seen only within a reach wears a material that ends there,
  // pixel by pixel (perf/fade.js): the trim's own for the facades' tiers,
  // one a reach; the shopfronts' and the signs' as they are made.
  const fades = [], detail = new Map(), ends = new Map()
  const fade = (m,far) => {
    const eye = fading(m,far)
    if (eye) { fades.push(eye); ends.set(m,eye) }
    return m
  }
  const tier = low ? TIER_LOW : TIER
  if (extra.market) fade(extra.market,tier.mid)
  if (extra.posters) fade(extra.posters,tier.signs)
  if (extra.iron) fade(extra.iron,tier.near)
  // The street floors' sheets: the shopfronts end with the mid tier, their
  // letters and the cafes with the near one; the painted walls stay.
  if (extra.commerce) fade(extra.commerce,tier.mid)
  if (extra.fixtures) fade(extra.fixtures,tier.near)
  if (extra['borough letter']) fade(extra['borough letter'],tier.near)
  const detailFor = far => {
    if (!Number.isFinite(far)) return material.solid
    if (!detail.has(far)) detail.set(far,fade(trim('Island detail'),far))
    return detail.get(far)
  }
  // What the registries (landmarks, dressing, grounds) are given.
  const shared = {walls:material.walls,decks:material.decks,trim:material.solid,ground:material.ground}
  const pick = m => typeof m === 'string' ? shared[m] ?? material.solid : typeof m === 'function' ? m(ctx,{aerial:air,road:material.road.map}) : m ?? material.solid
  // far: the far tier's materials, for buildings drawn its way that are no
  // tile's, with a cell of the grid that holds no tile (so never hidden);
  // build(message): a job for the island's workers, after the tiles near;
  // collide(shapes): boxes (7 numbers each, x y z w h d yaw) that stay solid
  // for good, as the grounds' own (held until the collision grid is up).
  const tileCells = new Set(index.tiles.map(e => (e[1]-grid.j0)*grid.cols+e[0]-grid.i0))
  let spare = 0
  while (tileCells.has(spare)) spare++
  const held = []
  let collide = shapes => held.push(shapes)
  const api = {T,ctx,STREET,WATER,heightAt,materials:shared,paint,
    far:{walls:material.farWalls,decks:material.farDecks,cell:spare},
    build:message => shop.run(message,{priority:() => REACH.high*3}).then(({parcel}) => unpack(parcel)),
    collide:shapes => collide(shapes)}
  const models = new Map()
  const model3 = kind => {
    if (!models.has(kind)) {
      const k = kinds[kind]
      // A kind's reach may differ by graphics setting: {high, low}; the
      // light one's never short of the full one's within the near ring.
      const keep = NEAR_RING
      const far = reachOf(k?.reach,low,keep)
      const budget = typeof k?.budget === 'object' ? (low ? k.budget.low : k.budget.high) : k?.budget
      models.set(kind,k ? {geometry:k.geometry(),material:pick(k.material),reach:far ?? 400,shadow:!!k.shadow,
        lods:lodsOf(k,low,keep),budget,keep} : null)
    }
    return models.get(kind)
  }
  // The city's street light at the island's lamps.
  const lit = islandLights(ctx)
  // Props are drawn together, a mesh for each kind and level of detail;
  // a kind whose material draws nothing (a marker another system reads)
  // stays with its tile.
  const props = pools({scene,low,model:kind => {
    const m = model3(kind)
    return m && m.reach > 0 && m.material.visible !== false ? m : null
  }})
  // The near tiles' plain walls and their roofs are small: all tiles' are
  // drawn together, one mesh each.
  const one = Object.fromEntries([['walls',material.walls],['roofs',material.decks]].map(([name,m]) =>
    [name,merged({material:m,name:'Island near · '+name,add:o => scene.add(o),remove:o => scene.remove(o)})]))
  one.road = merged({material:material.road,name:'Island near · road',shadow:false,add:o => scene.add(o),remove:o => scene.remove(o)})
  // The waterfront: the city's river walk and piers (water/walk.js, laid
  // by the tile workers from the plan), in the city's atlases painted once
  // here, each layer one draw for all tiles; the fittings and the piers'
  // works place by place, only within QUAY_NEAR of the player, as the
  // city ranges its walk's fittings.
  const walks = walkMaterials(ctx,pavingAtlas(low,true),{aerial:air}), docks = pierMaterials(ctx,dockPrint(low),{aerial:air})
  const quay = Object.fromEntries([['walk',walks.walk,false],['rails',walks.rails,false],['fixtures',walks.fixtures,true],
    ['print',docks.print,true],['detail',docks.detail,true]].map(([name,m,shadow]) =>
    [name,merged({material:m,name:'Island near · '+name,shadow,add:o => scene.add(o),remove:o => scene.remove(o)})]))
  const QUAY_NEAR = low ? 170 : 220
  function quays(tile,p) {
    const q = tile.quays
    if (!q) return
    for (const name of ['walk','rails','print']) if (q[name]) quay[name].add(tile.key,q[name])
    for (const name of ['fixtures','detail']) q[name].forEach(({geometry,x,z},k) => {
      if (Math.hypot(x-p.x,z-p.z) <= QUAY_NEAR) quay[name].add(tile.key+'#'+k,geometry)
      else quay[name].remove(tile.key+'#'+k)
    })
  }
  const dropQuays = tile => {
    for (const name of ['walk','rails','print']) quay[name].remove(tile.key)
    for (const name of ['fixtures','detail']) tile.quays?.[name].forEach((_,k) => quay[name].remove(tile.key+'#'+k))
  }
  // The material of a mesh that is only there to cast a shadow.
  const unseen = new T.MeshBasicMaterial({visible:false})
  unseen.name = 'Island shade'
  const mesh = (geometry,mat,name,shadow=true) => {
    if (!geometry) return null
    const m = new T.Mesh(geometry,mat)
    m.name = name
    m.castShadow = shadow
    // It stands where its vertices are: no matrix to work out each frame
    // (the scene asks every child for one, and there are hundreds).
    m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false
    m.userData.dynamic = false
    scene.add(m)
    return m
  }

  // A registry item: an Object3D as it is, or {geometry, material}.
  const place = (item,name) => {
    const object = item.isObject3D ? item : new T.Mesh(item.geometry,pick(item.material))
    if (!item.isObject3D) {
      object.castShadow = item.shadow ?? true
      object.matrixAutoUpdate = false
      object.userData.dynamic = false
    }
    object.name ||= name
    return object
  }

  const cores = typeof navigator === 'undefined' ? 2 : navigator.hardwareConcurrency || 2
  // A phone (the low tier) builds with two workers, not three: each holds its
  // own plan, far data and building heap, some 160 MB of the page's memory.
  // It loads with one, and lets it go before the traffic is made; both
  // start once play has begun (regrow below).
  const workers = Math.max(1,Math.min(low ? 2 : 3,cores-1))
  const shop = pool(workers,low ? 1 : workers)
  const player = new T.Vector3(), ahead = new T.Vector3(), velocity = new T.Vector3()
  const facing = new T.Vector3(0,0,-1), last = new T.Vector3(Infinity,0,0)
  let lastT = 0

  // The land, the water and the parks.
  const base = shop.run({kind:'base',url:String(path(index.files.base))}).then(({parcel}) => {
    const b = unpack(parcel)
    mesh(b.ground,material.ground,'Island · land')
    mesh(b.parks,material.ground,'Island · parks')
    // A registry that brings its own harbour replaces the island's water.
    if (sea !== undefined) {
      for (const item of sea) scene.add(place(item,'Island · harbour'))
      return landMask(b.land,index.bounds)
    }
    const water = new T.PlaneGeometry(60000,60000,1,1).rotateX(-Math.PI/2)
    const n = water.attributes.position.count
    water.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(0).map((_,k) => [.12,.2,.37][k%3]),3))
    water.setAttribute('surface',new T.BufferAttribute(new Float32Array(n*3).map((_,k) => [8,0,1][k%3]),3))
    const plain = mesh(water,ctx.material({name:'Island water',side:T.FrontSide,aerial:air}),'Island · water',false)
    plain.position.set((index.bounds[0]+index.bounds[2])/2,WATER,(index.bounds[1]+index.bounds[3])/2)
    plain.updateMatrix()
    plain.matrixWorldAutoUpdate = true
    return landMask(b.land,index.bounds)
  })
  // Supplied grounds: always shown, their colliders always live.
  const still = [], beyond = []
  // undefined: the island's own water; else the items that replace it.
  let sea
  const harbour = r => { if (r.sea !== undefined) sea = [...(sea ?? []),...[r.sea].flat().filter(Boolean)] }
  for (const [k,g] of grounds.entries()) {
    if (!low) await step(.1+.14*k/grounds.length)
    const r = g.build?.(api) ?? {}
    harbour(r)
    for (const item of r.items ?? []) scene.add(place(item,'Island ground · '+g.id))
    for (const c of r.colliders ?? []) still.push(c)
    for (const rings of r.land ?? []) beyond.push(rings)
    for (const w of r.water ?? []) {
      const pond = new Layer()
      lid(pond,w.rings,w.y ?? STREET,{color:[.12,.2,.37],kind:'glass'})
      const geometry = pond.geometry()
      if (geometry) scene.add(place({geometry,material:'ground',shadow:false},'Island water · '+g.id))
    }
  }
  // Landmarks: built once; the far silhouette stands until the tile
  // holding the landmark comes near.
  const standing = new Map()
  let start = null
  for (const [k,l] of landmarks.entries()) {
    if (!low) await step(.24+.1*k/landmarks.length)
    const r = l.build?.(api) ?? {}
    harbour(r)
    for (const rings of r.land ?? []) beyond.push(rings)
    for (const c of r.live ?? []) still.push(c)
    const entry = {id:l.id,near:(r.near ?? []).map(i => place(i,'Island landmark · '+l.id)),
      far:(r.far ?? []).map(i => place(i,'Island landmark far · '+l.id)),colliders:r.colliders ?? []}
    for (const o of entry.far) scene.add(o)
    // The near model waits in the scene, hidden: it reaches the card and
    // its programs are compiled while loading, not when its tile arrives.
    for (const o of entry.near) { o.visible = false; scene.add(o) }
    const key = Math.floor(l.at[0]/TILE)+','+Math.floor(l.at[1]/TILE)
    if (!standing.has(key)) standing.set(key,[])
    standing.get(key).push(entry)
    if (r.start) start = r.start
  }
  // On the phone tier, what is made the city's way (its Batch layout: the
  // parks, the bridges, the tram) holds its colours in bytes and its
  // surfaces in half floats, as the city's own does (render/pack.js).
  if (low) pack(ctx,{loose:true})

  // The far outlines, by regions of eight by eight tiles: every region as
  // plain boxes at once, and those round the player in full outline as
  // they come within FAR_FULL. One worker keeps the far data.
  const regions = [], regionRows = Math.ceil(grid.rows/8)
  for (let i = grid.i0; i < grid.i0+grid.cols; i += 8) for (let j = grid.j0; j < grid.j0+grid.rows; j += 8)
    regions.push({cells:[i,i+8,j,j+8],box:[i*TILE,j*TILE,(i+8)*TILE,(j+8)*TILE],simple:null,full:null,state:null})
  const regionOf = cells => regions.find(r => r.cells.every((v,k) => v === cells[k]))
  let regionsDone = 0, farBytes = 0, nearBytes = 0
  const towers = []
  // A far region's walls, its roofs riding along; one thing to show,
  // hide and let go. spans: where each tile's blocks lie in the two
  // indices (farCity.js); given, the indices are kept to be written again
  // as near tiles come and go (uncover).
  const farMesh = (r,name,spans = null) => {
    const m = mesh(r.walls ?? r.decks,r.walls ? material.farWalls : material.farDecks,name,false)
    if (!m) return null
    const parts = [{mesh:m,geometry:m.geometry,at:r.walls ? 1 : 3}]
    if (r.walls && r.decks) {
      const d = new T.Mesh(r.decks,material.farDecks)
      d.name = name+' roofs'
      d.matrixAutoUpdate = d.matrixWorldAutoUpdate = false
      d.userData.dynamic = false
      m.add(d)
      parts.push({mesh:d,geometry:r.decks,at:3})
    }
    m.userData.parts = parts
    m.userData.bytes = bytesOf(r.walls)+bytesOf(r.decks)
    m.userData.dispose = () => { r.walls?.dispose(); r.decks?.dispose() }
    for (const part of parts) {
      const g = part.geometry
      if (!spans) { release(g); continue }
      part.all = g.index.array.slice()
      g.index.setUsage(T.DynamicDrawUsage)
      for (const a of Object.values(g.attributes)) a.onUpload(discard)
    }
    m.userData.spans = spans
    return m
  }
  const farJob = {kind:'far',url:String(path(index.files.far)),grid,bands}
  const far = shop.run({...farJob,regions:regions.map(r => r.cells),simple:true,towers:true},{pin:0,priority:() => -1,part:({parcel}) => {
    const r = unpack(parcel)
    if (r.towers) {
      for (let k = 0; k < r.towers.length; k += 5) {
        const [x,z,w,d,h] = r.towers.subarray(k,k+5)
        towers.push({tag:'building',x,z,w,d,h,y:STREET+h/2})
      }
      return
    }
    // The far tier casts no baked shadow: its blocks under near tiles are
    // hidden only in its own shader, and the bake must stay cheap.
    if (r.walls || r.decks) {
      const region = regionOf(r.region)
      region.simple = farMesh(r,'Island far · boxes')
      farBytes += region.simple.userData.bytes
      region.simple.visible = !region.full
      // To the card at once, so the page does not hold the island's arrays while it loads.
      ctx.send(region.simple.userData.parts.map(part => part.mesh))
    }
    regionsDone++
    progress?.(.34+.08*regionsDone/regions.length)
  }})
  // A full region's index without the blocks of the tiles that stand near:
  // those are hidden in the shader anyway and need not be sent to it.
  function uncover(region) {
    region.stale = region.urgent = false
    region.written = (region.written ?? 0)+1
    const spans = region.full?.userData.spans, held = covered
    if (!spans) return
    for (const {geometry,all,at} of region.full.userData.parts) {
      const index = geometry.index
      let n = 0
      for (let k = 0; k < spans.length; k += 5) {
        if (held[spans[k]]) continue
        const from = spans[k+at], to = spans[k+at+1]
        index.array.set(all.subarray(from,to),n)
        n += to-from
      }
      geometry.setDrawRange(0,n)
      index.clearUpdateRanges()
      index.addUpdateRange(0,n)
      index.needsUpdate = true
    }
  }
  const span = (r,p) => Math.hypot(Math.max(r.box[0]-p.x,0,p.x-r.box[2]),Math.max(r.box[1]-p.z,0,p.z-r.box[3]))
  // Regions near the player in full outline; let go again well past.
  function farPlan(p) {
    const near = low ? FAR_FULL.low : FAR_FULL.high
    for (const region of regions) {
      const d = Math.min(span(region,p),span(region,ahead))
      if (d <= near && !region.state) {
        region.state = 'loading'
        shop.run({...farJob,regions:[region.cells]},{pin:0,priority:() => REACH.high+span(region,player),part:({parcel}) => {
          const r = unpack(parcel)
          if (region.state !== 'loading' || !(r.walls || r.decks)) return
          // The indices stay: they are written again as near tiles come and go.
          region.full = farMesh(r,'Island far · blocks',r.spans)
          uncover(region)
          ctx.send(region.full.userData.parts.map(part => part.mesh))
          farBytes += region.full.userData.bytes
          region.state = 'shown'
          if (region.simple) region.simple.visible = false
        }}).catch(() => { if (region.state === 'loading') region.state = null })
      } else if (d > near+FAR_LINGER && region.state) {
        if (region.full) {
          scene.remove(region.full)
          region.full.userData.dispose()
          farBytes -= region.full.userData.bytes
          region.full = null
        }
        region.state = null
        if (region.simple) region.simple.visible = true
      }
    }
  }

  // Near tiles.
  const entries = new Map(index.tiles.map(e => [e[0]+','+e[1],e]))
  const tiles = new Map(), arrived = [], finer = []
  const cells = new Map()
  const cellKey = (i,j) => (i+32768)*65536+(j+32768)
  let nextId = 1 << 26, version = 0
  // The grounds' colliders never leave.
  const fixed = {shapes:[],cells:[]}
  for (const c of still) admit(fixed,c)
  collide = shapes => { for (let k = 0; k+6 < shapes.length; k += 7) admit(fixed,shapes.subarray(k,k+7)); version++ }
  for (const shapes of held.splice(0)) collide(shapes)
  const distance = (i,j,p) => {
    const x0 = i*TILE, z0 = j*TILE
    const dx = Math.max(x0-p.x,0,p.x-x0-TILE), dz = Math.max(z0-p.z,0,p.z-z0-TILE)
    return Math.hypot(dx,dz)
  }
  // Nearest first, counting the way ahead; behind the camera last.
  function rank(i,j) {
    const d = Math.min(distance(i,j,player),distance(i,j,ahead)*.8)
    const dx = (i+.5)*TILE-player.x, dz = (j+.5)*TILE-player.z
    return d+(d > 150 && dx*facing.x+dz*facing.z < 0 ? BEHIND : 0)
  }
  // A tile's build is asked again once if it fails; failing again, the
  // tile stays drawn by the far tier and takes the far tier's boxes for
  // its buildings as its colliders (perf/sure.js), until it is let go.
  const keep = sure({
    build:tile => shop.run({kind:'tile',url:String(path(entries.get(tile.key)[2])),bands,base:String(path(index.files.base)),low,detail:'base'},
      {priority:() => rank(tile.i,tile.j)}),
    boxes:tile => shop.run({kind:'solid',url:farJob.url,grid,bands,i:tile.i,j:tile.j},{priority:() => rank(tile.i,tile.j)})
      .then(({parcel}) => unpack(parcel).shapes),
    live:tile => tiles.get(tile.key) === tile,
    arrived(tile,data) {
      tile.data = data
      tile.state = 'arrived'
      arrived.push(tile)
    },
    solid(tile,shapes) {
      for (let k = 0; k+6 < shapes.length; k += 7) admit(tile,shapes.subarray(k,k+7))
      // Its landmarks are drawn far too, and take their own colliders.
      for (const l of standing.get(tile.key) ?? []) for (const c of l.colliders) admit(tile,c)
      curb(tile)
      version++
    },
  })
  function request(e) {
    const [i,j] = e, key = i+','+j
    const tile = {i,j,key,state:'loading',meshes:[],shapes:[],cells:[],extra:{},parts:[]}
    tiles.set(key,tile)
    keep.ask(tile)
  }
  // A tile whose arrival threw: what it left half done is taken back, and
  // it is treated as a build that failed.
  function spoiled(tile,error) {
    if (tile.state === 'shown') { console.warn('Island tile '+tile.key+': '+String(error?.message ?? error)); return }
    props.remove(tile.key)
    one.walls.remove(tile.key)
    one.roofs.remove(tile.key)
    one.road.remove(tile.key)
    dropQuays(tile)
    tile.state = 'arriving'
    evict(tile)
    Object.assign(tile,{meshes:[],shapes:[],cells:[],extra:{},parts:[],data:null,curbed:false})
    tiles.set(tile.key,tile)
    keep.failed(tile,error)
  }
  // Send meshes' buffers to the card, a frame's worth at a time: a large
  // mesh goes attribute by attribute. (An index goes with its first draw.)
  const budget = low ? SEND_BYTES.low : SEND_BYTES.high
  function* sendAll(meshes,parts) {
    let part = null, bytes = 0
    const flush = () => {
      // The part is only a list of buffers to send: it is never drawn. It
      // is kept with what it was sent for, and disposed with it: a mesh
      // that was never drawn is not known to the renderer, and disposing
      // it alone would leave its buffers on the card.
      ctx.send([{geometry:part}])
      parts.push(part)
      part = null
      bytes = 0
    }
    // The squares of a layer share their buffers: each is sent once.
    const sent = new Set()
    for (const m of meshes) for (const [name,a] of Object.entries(m.geometry.attributes)) {
      if (!a.array || sent.has(a)) continue
      sent.add(a)
      part ??= new T.BufferGeometry()
      // Two meshes' attributes of one name cannot share a part.
      if (part.attributes[name]) { flush(); yield 'sent'; part = new T.BufferGeometry() }
      part.setAttribute(name,a)
      bytes += a.array.byteLength
      if (bytes < budget) continue
      flush()
      yield 'sent'
    }
    if (part) { flush(); yield 'sent' }
  }
  // A layer's meshes, hidden: one, or one a ground square where the worker
  // sorted it into squares (perf/chunks.js), all on the layer's buffers.
  function layerMeshes(l,name) {
    const g = l.geometry
    if (!g) return []
    const bytes = bytesOf(g), reach = l.reach ?? Infinity, out = []
    const mat = extra[l.name] ?? detailFor(reach)
    // A named layer's material never ends short of what a layer asks.
    const end = ends.get(mat)
    if (end && Number.isFinite(reach) && reach > end.z) end.z = reach
    release(g)
    const add = (geometry,at) => {
      const m = mesh(geometry,mat,name,l.shadow ?? false)
      m.userData.bytes = out.length ? 0 : bytes
      m.userData.reach = reach
      m.userData.fades = !!end
      if (at) m.userData.at = at
      m.visible = false
      out.push(m)
    }
    const c = l.cells
    if (!c) add(g,null)
    else for (let k = 0; k < c.length; k += SQUARE) {
      const square = new T.BufferGeometry()
      square.setIndex(g.index)
      for (const [n,a] of Object.entries(g.attributes)) square.setAttribute(n,a)
      square.setDrawRange(c[k],c[k+1])
      square.boundingSphere = new T.Sphere(new T.Vector3(c[k+2],c[k+3],c[k+4]),c[k+5])
      add(square,[c[k+6],c[k+7],c[k+8],c[k+9]])
    }
    return out
  }
  // Whether a tile's mesh is within its reach of p: by the tile's distance
  // d, and for a square of a layer by the distance to its own ground. Its
  // material thins out over FADE metres past the reach; that and the
  // distance the player moves between two looks are to spare, so a mesh
  // is on before its first pixel shows.
  const within = (m,d,p) => {
    const at = m.userData.at
    const reach = (m.userData.reach ?? Infinity)+(m.userData.fades ? FADE+RESHOW : at ? RESHOW : 0)
    if (d > reach) return false
    return !at || Math.hypot(Math.max(at[0]-p.x,0,p.x-at[2]),Math.max(at[1]-p.z,0,p.z-at[3])) <= reach
  }
  // Which layers and squares are on, looked at again every RESHOW metres.
  const shownFrom = new T.Vector3(Infinity,0,0)
  function reshow(p) {
    shownFrom.copy(p)
    for (const tile of tiles.values()) if (tile.state === 'shown') {
      const d = distance(tile.i,tile.j,p)
      for (const m of tile.meshes) if (m.userData.reach) m.visible = within(m,d,p)
      quays(tile,p)
    }
  }
  // A tile's arrival, in steps: each `yield` is a place to stop for the
  // frame. Its colliders first, then its buffers, hidden, to the card;
  // then everything is shown in one go.
  function* arrive(tile) {
    const r = unpack(tile.data.parcel)
    tile.data = null
    tile.bytes = 0
    yield
    // Collision shapes, prepared once, in a coarse grid shared by all tiles.
    const here = standing.get(tile.key) ?? []
    const s = r.shapes
    for (let k = 0; k < s.length; k += 8) {
      admit(tile,s.subarray(k,k+8))
      if (k%256 === 248) yield
    }
    for (const l of here) for (const c of l.colliders) admit(tile,c)
    curb(tile)
    yield
    const staged = []
    for (const [g,m,name] of [[r.solid,material.solid,'trim'],[r.shade,unseen,'shade']]) {
      if (!g) continue
      const bytes = bytesOf(g)
      tile.bytes += bytes
      release(g)
      // The shade casts the wide shadow map and is never drawn; the rest
      // cast the map close round the player.
      const shade = m === unseen
      const made = mesh(g,m,'Island '+tile.key+' · '+name,!shade)
      made.userData.bytes = bytes
      if (shade) made.userData.shade = true
      made.visible = false
      tile.meshes.push(made)
      staged.push(made)
    }
    // Extra layers, each shown only within its reach of the player.
    for (const l of r.layers ?? []) for (const m of layerMeshes(l,'Island '+tile.key+' · '+l.name)) {
      tile.meshes.push(m)
      staged.push(m)
    }
    yield* sendAll(staged,tile.parts)
    // Shown: the tile's own meshes, its props and landmarks, and the far
    // blocks under it hidden.
    const d = distance(tile.i,tile.j,player)
    for (const m of tile.meshes) m.visible = within(m,d,player)
    tile.shade = tile.meshes.find(m => m.userData.shade) ?? null
    // The shell is only ever seen by the wide shadow map (wideCasters).
    if (tile.shade) tile.shade.visible = false
    tile.casts = tile.meshes.filter(m => m.castShadow)
    for (const [name,g] of [['walls',r.walls],['roofs',r.decks],['road',r.road]]) if (one[name].add(tile.key,g)) tile.bytes += bytesOf(g)
    tile.quays = r.quays
    for (const [name,g] of Object.entries(r.quays ?? {})) for (const part of Array.isArray(g) ? g : [{geometry:g}]) if (part.geometry) tile.bytes += bytesOf(part.geometry)
    quays(tile,player)
    // Props, one instanced mesh a kind.
    r.dress?.kinds.forEach((kind,k) => {
      const model = model3(kind)
      if (!model) return
      if (props.add(tile.key,kind,r.dress.matrices[k],r.dress.colors[k])) return
      const matrices = r.dress.matrices[k], n = matrices.length/16
      const m = new T.InstancedMesh(model.geometry,model.material,n)
      m.instanceMatrix = new T.InstancedBufferAttribute(matrices,16)
      if (r.dress.colors[k]) m.instanceColor = new T.InstancedBufferAttribute(r.dress.colors[k],3)
      m.computeBoundingSphere()
      m.name = 'Island '+tile.key+' · '+kind
      m.castShadow = model.shadow
      m.matrixAutoUpdate = false
      m.userData.dynamic = false
      m.userData.reach = model.reach
      m.userData.shared = true
      m.visible = d <= model.reach
      scene.add(m)
      tile.meshes.push(m)
    })
    // The walk's lanterns light their pools on the full setting only: on
    // the light one, their many lamps cost a phone too much (lanterns are
    // still drawn, glass lit).
    lit.show(tile.key,r.dress,r.shops,r.glows,low ? null : r.lanterns)
    // The resting shade under the street floors (render/light.js), seen
    // as near as their fittings.
    if (r.contacts?.length && ctx.restingShade) {
      const m = ctx.restingShade(r.contacts)
      m.name = 'Island '+tile.key+' · resting shade'
      m.matrixAutoUpdate = false
      m.userData.dynamic = false
      m.userData.reach = tier.near
      m.visible = d <= tier.near
      m.geometry.addEventListener('dispose',() => m.dispose())
      scene.add(m)
      tile.meshes.push(m)
    }
    // Landmarks standing on this tile replace their far silhouettes.
    for (const l of here) {
      for (const o of l.far) o.visible = false
      for (const o of l.near) o.visible = true
    }
    tile.owners = r.owners
    setMask(tile,1)
    tile.state = 'shown'
    nearBytes += tile.bytes
    touched(tile)
    extras(tile,d)
  }
  // The tile on its way in, and its steps; a frame takes as many steps as
  // fit its few milliseconds, and at most one send.
  let arriving = null
  function advance(ms) {
    const until = performance.now()+ms
    for (;;) {
      if (!arriving) {
        let steps = null, tile = null
        if (arrived.length) {
          arrived.sort((a,b) => rank(a.i,a.j)-rank(b.i,b.j))
          tile = arrived.shift()
          // A tile let go while it waited is dropped.
          if (tiles.get(tile.key) !== tile) continue
          tile.state = 'arriving'
          steps = arrive(tile)
        } else if (finer.length) {
          // The mid tier of a nearer tile before the finest of a farther one.
          finer.sort((a,b) => rank(a[0].i,a[0].j)-rank(b[0].i,b[0].j)+(a[1].name === 'fine' ? 200 : 0)-(b[1].name === 'fine' ? 200 : 0))
          const [owner,job] = finer.shift()
          tile = owner
          steps = arriveExtra(tile,job)
          arriving = {tile,steps,base:false,job}
          continue
        } else return
        arriving = {tile,steps,base:true}
      }
      const {tile} = arriving
      if (tiles.get(tile.key) !== tile || !arriving.base && tile.extra[arriving.job.name] !== arriving.job) {
        arriving.steps.return()
        arriving = null
        continue
      }
      let done = true, value
      try { ({done,value} = arriving.steps.next()) } catch (error) {
        // What arrived could not be put in the scene.
        if (arriving.base) spoiled(tile,error)
        else {
          console.warn('Island tile '+tile.key+', '+arriving.job.name+' layers: '+String(error?.message ?? error))
          arriving.job.state = 'failed'
        }
        arriving = null
        return
      }
      if (done) {
        if (arriving.base) shown++
        arriving = null
        return
      }
      // A tile the player is about to reach does not wait for the frame after.
      const urgent = arriving.base && rank(tile.i,tile.j) < URGENT
      if (performance.now() >= until+(urgent ? 3*ms : 0) || value === 'sent' && !urgent) return
    }
  }
  // All of a tile at once, while loading.
  function show(tile) {
    if (tiles.get(tile.key) !== tile) return
    tile.state = 'arriving'
    try { for (const step of arrive(tile)) void step } catch (error) { spoiled(tile,error) }
  }
  // On a phone, while loading, each tile's richer layers go to the card as
  // they come, one a turn. Left for the frames after the first, every one
  // of them would wait in memory until then, beside all that the first
  // frame sends.
  function showFiner() {
    if (!finer.length) return
    const [tile,job] = finer.shift()
    try { for (const step of arriveExtra(tile,job)) void step } catch (error) {
      console.warn('Island tile '+tile.key+', '+job.name+' layers: '+String(error?.message ?? error))
      job.state = 'failed'
    }
  }
  // A tile's richer layers (EXTRAS), each asked for once the tile is shown
  // and near enough; after every base tile in the queue, the mid tier
  // before the finest.
  function requestExtra(tile,name) {
    const job = tile.extra[name] = {name,state:'loading',meshes:[],parts:[],url:String(path(entries.get(tile.key)[2]))}
    shop.run({kind:'tile',url:job.url,bands,base:String(path(index.files.base)),low,detail:name},
      {priority:() => rank(tile.i,tile.j)+REACH.high+LINGER+(name === 'fine' ? 200 : 0)}).then(data => {
      // A result for a tile that has left, or let these layers go, is dropped.
      if (tiles.get(tile.key) !== tile || tile.extra[name] !== job) return
      job.data = data
      job.state = 'arrived'
      finer.push([tile,job])
    },() => { if (tile.extra[name] === job) tile.extra[name] = null })
  }
  function* arriveExtra(tile,job) {
    const live = () => tile.extra[job.name] === job && job.state === 'arrived' && tiles.get(tile.key) === tile && tile.state === 'shown'
    if (!live()) return
    const r = unpack(job.data.parcel)
    job.data = null
    yield
    const staged = []
    for (const l of r.layers ?? []) staged.push(...layerMeshes(l,'Island '+tile.key+' · '+l.name+' ('+job.name+')'))
    let kept = false
    try {
      yield* sendAll(staged,job.parts)
      if (!live()) return
      const d = distance(tile.i,tile.j,player)
      for (const m of staged) {
        m.visible = within(m,d,player)
        job.meshes.push(m)
        tile.meshes.push(m)
        if (m.castShadow) tile.casts.push(m)
      }
      job.state = 'shown'
      kept = true
    } finally {
      // Let go while its buffers were on their way.
      if (!kept) {
        for (const m of staged) { scene.remove(m); m.geometry.dispose() }
        discardParts(job)
      }
    }
  }
  function dropExtra(tile,name) {
    const job = tile.extra[name]
    tile.extra[name] = null
    if (!job) return
    if (job.state === 'loading') shop.drop(m => m.detail === name && m.url === job.url)
    if (!job.meshes.length) return
    const gone = new Set(job.meshes)
    tile.meshes = tile.meshes.filter(m => !gone.has(m))
    if (tile.casts) tile.casts = tile.casts.filter(m => !gone.has(m))
    for (const m of job.meshes) {
      scene.remove(m)
      m.geometry.dispose()
    }
    discardParts(job)
  }
  // The buffers sent for a tile or a job of its layers leave the card.
  function discardParts(owner) {
    for (const part of owner.parts) part.dispose()
    owner.parts.length = 0
  }
  // Ask for, or let go, each of a shown tile's richer layers by its distance.
  function extras(tile,d) {
    for (const [name,at,linger] of EXTRAS) {
      const want = refine(d,tile.extra[name],low,at,linger)
      if (want === 'ask') requestExtra(tile,name)
      else if (want === 'drop') dropExtra(tile,name)
    }
  }
  // A collider joins the coarse grid shared by all tiles: x,y,z,w,h,d,yaw,r
  // (a building's, unless it names its own tag and grip).
  function admit(owner,c) {
    const raw = {x:c[0],y:c[1],z:c[2],w:c[3],h:c[4],d:c[5],yaw:c[6] || 0,r:c[7] || 0,slope:c[8] || 0,tag:c.tag ?? 'building',grip:c.grip ?? true,roof:true}
    const shape = prepare({},raw,nextId++,false)
    owner.shapes.push(shape)
    const i0 = Math.floor(shape.minX/CELL), i1 = Math.floor(shape.maxX/CELL)
    const j0 = Math.floor(shape.minZ/CELL), j1 = Math.floor(shape.maxZ/CELL)
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const key = cellKey(i,j)
      let bucket = cells.get(key)
      if (!bucket) cells.set(key,bucket = {shapes:[],at:new Float32Array(6*8)})
      hold(bucket,shape)
      owner.cells.push(key)
    }
  }
  // A cell keeps its shapes' bounds side by side (a touch wide, for the
  // rounding), so a query reads a few numbers a shape and hands on only
  // the shapes in the box it asks about.
  function hold(bucket,shape) {
    const n = bucket.shapes.push(shape)-1
    if (6*n+6 > bucket.at.length) {
      const wider = new Float32Array(bucket.at.length*2)
      wider.set(bucket.at)
      bucket.at = wider
    }
    const at = bucket.at, k = 6*n
    at[k] = shape.minX-.01; at[k+1] = shape.maxX+.01
    at[k+2] = shape.minZ-.01; at[k+3] = shape.maxZ+.01
    at[k+4] = shape.minY-.01; at[k+5] = shape.maxY+.01
  }
  function evict(tile) {
    tiles.delete(tile.key)
    for (const [name,job] of Object.entries(tile.extra)) {
      if (job?.state === 'loading') shop.drop(m => m.detail === name && m.url === job.url)
      if (job) discardParts(job)
    }
    tile.extra = {}
    // A tile caught on its way in has colliders and hidden meshes to take
    // back; one that could not be built, the far boxes that kept it solid.
    const whole = tile.state === 'shown'
    if (!whole && tile.state !== 'arriving' && tile.state !== 'solid') return
    if (tile.state === 'solid') version++
    for (const m of tile.meshes) {
      scene.remove(m)
      if (m.userData.shared) m.dispose()
      else m.geometry.dispose()
    }
    discardParts(tile)
    if (whole) {
      props.remove(tile.key)
      one.walls.remove(tile.key)
      one.roofs.remove(tile.key)
      one.road.remove(tile.key)
      dropQuays(tile)
      tile.quays = null
      for (const l of standing.get(tile.key) ?? []) {
        for (const o of l.near) o.visible = false
        for (const o of l.far) o.visible = true
      }
    }
    const gone = new Set(tile.shapes)
    for (const key of new Set(tile.cells)) {
      const bucket = cells.get(key)
      if (!bucket) continue
      const kept = bucket.shapes.filter(s => !gone.has(s))
      if (!kept.length) { cells.delete(key); continue }
      bucket.shapes = []
      for (const shape of kept) hold(bucket,shape)
    }
    if (!whole) return
    setMask(tile,0)
    nearBytes -= tile.bytes ?? 0
    touched(tile)
  }
  // A change near the baked light's centre asks for a new bake.
  function touched(tile) {
    version++
    if (distance(tile.i,tile.j,baked) <= LIGHT_NEAR) lightVersion++
  }
  const cellOf = tile => (tile.i-grid.i0)+(tile.j-grid.j0)*grid.cols
  const regionOver = tile => regions[Math.floor((tile.i-grid.i0)/8)*regionRows+Math.floor((tile.j-grid.j0)/8)]
  // Whether the far index is to leave out the blocks under a tile. The far
  // region over it writes its index again in a quiet frame; until then
  // the blocks under a near tile are hidden in the shader all the same.
  // Returns the region, if this changed what its index should hold.
  function cover(tile,on) {
    const c = cellOf(tile)
    if (!(c >= 0 && c < covered.length) || covered[c] === (on ? 1 : 0)) return null
    covered[c] = on ? 1 : 0
    const region = regionOver(tile)
    if (!region?.full) return null
    region.stale = true
    return region
  }
  function setMask(tile,on) {
    const c = cellOf(tile)
    if (c >= 0 && c < mask.image.data.length) {
      mask.image.data[c] = on ? 255 : 0
      mask.needsUpdate = true
      // Blocks that must show again and are not in the index yet are
      // written into it before this frame is drawn.
      const region = cover(tile,on)
      if (region && !on) region.urgent = true
    }
  }
  // Colliders the streets bring (the parked cars), by tile: each tile takes
  // its own as it comes and lets them go with it.
  const kerb = new Map()
  function curb(tile) {
    for (const c of kerb.get(tile.key) ?? []) admit(tile,c)
    tile.curbed = true
  }
  const over = []
  ctx.streamed = {
    // Add colliders ([x,y,z,w,h,d,yaw] with a tag and grip) that come and
    // go with the tile under each.
    add(colliders) {
      const fresh = new Map()
      for (const c of colliders) {
        const key = Math.floor(c[0]/TILE)+','+Math.floor(c[2]/TILE)
        if (!kerb.has(key)) kerb.set(key,[])
        kerb.get(key).push(c)
        if (!fresh.has(key)) fresh.set(key,[])
        fresh.get(key).push(c)
      }
      for (const [key,list] of fresh) {
        const tile = tiles.get(key)
        if (tile?.curbed) for (const c of list) admit(tile,c)
      }
      version++
    },
    // The solids in a box (x0 <= x1, z0 <= z1; any height unless y0 and
    // y1 are given), a cell at a time: of each cell only the shapes in
    // the box, in the order they came.
    query(x0,z0,x1,z1,collect,y0 = -Infinity,y1 = Infinity) {
      const scan = bucket => {
        const {shapes,at} = bucket
        over.length = 0
        for (let k = 0, n = 0, end = shapes.length; n < end; n++, k += 6)
          if (at[k] <= x1 && at[k+1] >= x0 && at[k+2] <= z1 && at[k+3] >= z0 && at[k+4] <= y1 && at[k+5] >= y0) over.push(shapes[n])
        if (over.length) collect(over)
      }
      const i0 = Math.floor(x0/CELL), i1 = Math.floor(x1/CELL), j0 = Math.floor(z0/CELL), j1 = Math.floor(z1/CELL)
      // A box over more cells than there are: every cell there is.
      if ((i1-i0+1)*(j1-j0+1) > cells.size) {
        for (const bucket of cells.values()) scan(bucket)
        return
      }
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const bucket = cells.get(cellKey(i,j))
        if (bucket) scan(bucket)
      }
    }
  }

  // Which tiles to ask for, nearest first, and which to let go.
  const planned = new T.Vector3(Infinity,0,0), plannedAhead = new T.Vector3(Infinity,0,0)
  const need = (i,j) => Math.min(distance(i,j,player),distance(i,j,ahead))
  function plan(p) {
    planned.copy(p)
    plannedAhead.copy(ahead)
    farPlan(p)
    for (const c of ahead.distanceToSquared(p) > 1 ? [p,ahead] : [p]) {
      const ci = Math.floor(c.x/TILE), cj = Math.floor(c.z/TILE), n = Math.ceil(reach/TILE)+1
      for (let i = ci-n; i <= ci+n; i++) for (let j = cj-n; j <= cj+n; j++) {
        const e = entries.get(i+','+j)
        if (e && !tiles.has(i+','+j) && need(i,j) <= reach) request(e)
      }
    }
    // A tile's richer layers are asked for and let go by its distance.
    for (const tile of tiles.values()) if (tile.state === 'shown') extras(tile,distance(tile.i,tile.j,p))
    for (const tile of [...tiles.values()]) if (need(tile.i,tile.j) > reach+LINGER) {
      if (tile.state === 'loading') shop.drop(m => m.url?.endsWith(entries.get(tile.key)[2]))
      // A tile that stands takes a few milliseconds to take down: in turn, a frame each.
      if (tile.state !== 'shown') evict(tile)
      else if (!tile.leaving) { tile.leaving = true; leaving.push(tile) }
    }
  }
  // Tiles to take down, a couple of milliseconds a frame.
  const leaving = []
  function depart(ms) {
    const until = performance.now()+ms
    for (let n = leaving.length; n > 0; n--) {
      const tile = leaving.shift()
      // Still gone? The player may have turned back.
      if (tiles.get(tile.key) !== tile || need(tile.i,tile.j) <= reach+LINGER) {
        tile.leaving = false
        if (tiles.get(tile.key) === tile && tile.state === 'shown') cover(tile,true)
        continue
      }
      // The far blocks under it go back into their region's index first,
      // in a quiet frame; the tile is taken down once they are there, so
      // the frame that takes it down has no index to write.
      const region = cover(tile,false)
      if (region) tile.wait = region.written ?? 0
      const over = regionOver(tile)
      if (over?.full && over.stale && (over.written ?? 0) === tile.wait) { leaving.push(tile); continue }
      tile.leaving = false
      evict(tile)
      if (performance.now() >= until) break
    }
  }

  // The light is baked around the player, again when they travel or the
  // tiles around them change.
  const baked = new T.Vector3(Infinity,0,0)
  let bakedVersion = -1, bakedAt = -Infinity, lightVersion = 0
  let wide = true
  ctx.shadowFrame = () => {
    const c = baked
    const [x0,z0,x1,z1] = index.bounds
    const city = wide ? {...fit(new T.Vector3(x0,STREET-3,z0),new T.Vector3(x1,480,z1),u),rows:2048} : null
    wide = false
    return {city,
      core:fit(new T.Vector3(c.x-1000,STREET-3,c.z-1500),new T.Vector3(c.x+1000,480,c.z+800),u),
      roofs:fit(new T.Vector3(c.x-150,Math.max(STREET,c.y-90),c.z-150),new T.Vector3(c.x+150,c.y+60,c.z+150),u)
    }
  }
  let bakes = 0, shown = 0
  // The core map now and the roof map the frame after, so no frame
  // carries both.
  let roofsDue = false, closeAt = -Infinity
  function bake(p,t) {
    bakes++
    baked.set(Math.round(p.x/64)*64,Math.round(p.y/8)*8,Math.round(p.z/64)*64)
    bakedVersion = lightVersion
    bakedAt = t
    // The wide map from the tiles' massing (a texel of it is wider than
    // any cornice) and the props. The close map, the frame after, from
    // everything.
    closeAt = t
    wideCasters(true)
    try { ctx.rebake('core') } finally { wideCasters(false) }
    roofsDue = true
  }
  function wideCasters(on) {
    for (const tile of tiles.values()) {
      if (tile.state !== 'shown' || !tile.shade) continue
      tile.shade.castShadow = tile.shade.visible = on
      for (const m of tile.casts) m.castShadow = !on
    }
    for (const o of Object.values(one)) if (o.mesh) o.mesh.castShadow = !on
  }

  // Ground truth for the water: off the land is the river or the harbour.
  const own = await base
  // Grounds drawn past the island's outline are land too: each that does
  // gets its own small mask.
  const more = []
  for (const rings of beyond) {
    const r = rings[0]
    let past = false
    for (let i = 0; i < r.length && !past; i += 2) {
      const j = (i+2)%r.length
      past = !own(r[i],r[i+1]) || !own((r[i]+r[j])/2,(r[i+1]+r[j+1])/2)
    }
    if (!past) continue
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity
    for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0,r[i]); x1 = Math.max(x1,r[i]); z0 = Math.min(z0,r[i+1]); z1 = Math.max(z1,r[i+1]) }
    more.push([x0,z0,x1,z1,landMask(rings,[x0,z0,x1,z1])])
  }
  const land = (x,z) => {
    if (own(x,z)) return true
    for (const [x0,z0,x1,z1,mask] of more) if (x >= x0 && x <= x1 && z >= z0 && z <= z1 && mask(x,z)) return true
    return false
  }
  ctx.waterAt = (x,z) => !land(x,z)
  ctx.crossing = true
  // The soundscape's shore, ships, trains and bridge are placed on the old
  // city's map: here they would sound down a strip of the island's land.
  ctx.placedSounds = false
  const [bx0,bz0,bx1,bz1] = index.bounds
  ctx.edges = [['x',bx0-500,1],['x',bx1+500,-1],['z',bz0-700,1],['z',bz1+700,-1]]
  ctx.towers = towers
  // Its canyons stand about twice as tall as the city's and its falls are
  // longer and slower (no dive held): the shade looks further down a fall,
  // takes towers lower over the body, counts a slower drop as a long one,
  // lets a long drop darken the air before the walls rise round it, and
  // keeps its dark longer, so the dive off the summit tower goes from the
  // evening's light down into night between the towers (canyon.js).
  ctx.canyon = {lead:1.6,reach:160,clear:16,rise:.35,slow:30,fast:80,drop:.34,air:.3,fade:.12}

  // Tiles round the opening roof, not the race plate at the origin.
  player.fromArray(perch.position)
  plan(player)
  const total = tiles.size
  while (tiles.size && [...tiles.values()].some(t => !settled(t))) {
    await new Promise(resolve => setTimeout(resolve,16))
    while (arrived.length) show(arrived.shift())
    if (low) showFiner()
    const shown = [...tiles.values()].filter(t => t.state === 'shown').length
    await progress?.(.42+.24*shown/Math.max(1,total))
  }
  // What stands so far goes to the card now: its programs build there while
  // the streets are planned, not all at once under the first frame. Not on a
  // phone, where the whole scene at once is more than it can hold: it sends
  // the island a batch a frame at the end (render/trickle.js).
  if (!low) ctx.prime?.()
  await far
  const streets = await planning
  // A phone lets its worker go once the first load is in, before the
  // streets' traffic is made: a fresh one rebuilds what it held (the far
  // data, the plan, its building heap) once play has begun, when the page
  // holds less.
  if (low) {
    const left = () => regions.filter(r => r.state === 'loading').length+finer.length
    const before = Math.max(1,left())
    for (let k = 0; k < 400 && (regions.some(r => r.state === 'loading') || !shop.idle || finer.length); k++) {
      await new Promise(resolve => setTimeout(resolve,16))
      showFiner()
      await step(.66+.1*Math.max(0,1-left()/before))
    }
    shop.retire()
  }
  islandTraffic(ctx,streets)
  await progress?.(.78)
  islandPeople(ctx,streets)
  await progress?.(.81)
  // The regions round the start in full outline before the first frame.
  const outlining = regions.filter(r => r.state === 'loading').length
  for (let k = 0; k < 400 && regions.some(r => r.state === 'loading'); k++) {
    await new Promise(resolve => setTimeout(resolve,16))
    await step(.81+.11*(1-regions.filter(r => r.state === 'loading').length/Math.max(1,outlining)))
  }
  await progress?.(.92)
  perf.span('island tiles',began)
  let summit = null
  for (const tile of tiles.values()) for (const s of tile.shapes) {
    if (Math.hypot(s.x,s.z) > 40 || s.w*s.d < 60) continue
    if (!summit || s.maxY > summit.maxY) summit = s
  }
  // Looking down the avenues to the south, toward the harbour.
  // At the roof's downtown edge, so the view opens straight onto the city.
  ctx.summit = start ?? {position:summit ? [Math.min(summit.x,summit.minX+4),summit.maxY+.05,summit.z] : [0,STREET+400,0],yaw:Math.PI/2}
  // The race restarts on the summit. A new game opens on the perch.
  ctx.perch = perch
  player.fromArray(perch.position)
  baked.copy(player)

  let frameWork = 0
  // A phone's workers start again (see retire above) one at a time, a few
  // seconds apart, once play has begun.
  let regrowAt = low ? Infinity : null
  function regrow() {
    const now = performance.now()
    if (regrowAt === Infinity) regrowAt = now+GROW_AFTER
    if (now < regrowAt) return
    if (shop.grow(true)) regrowAt = null
    else regrowAt = now+GROW_AFTER
  }
  ctx.island = {index,tiles,shop,get pending() { return shop.pending()+arrived.length+finer.length+(arriving ? 1 : 0) },
    get work() { return frameWork }, get bakes() { return bakes }, get shown() { return shown },
    get bytes() { return {near:nearBytes,far:farBytes} }, get held() { return tiles.size }, ahead, velocity,
    get props() { return props.stats() },
    plan:() => plan(player)}
  ctx.tick((t,dt,cam,p) => {
    if (!p) return
    if (regrowAt !== null) regrow()
    const began = performance.now()
    player.copy(p)
    // The player's motion, smoothed, and where it leads.
    if (Number.isFinite(last.x) && t > lastT) {
      const v = last.sub(p).multiplyScalar(-1/(t-lastT))
      if (v.lengthSq() < 400*400) velocity.lerp(v,Math.min(1,(t-lastT)*4))
      else velocity.set(0,0,0)
    }
    last.copy(p)
    lastT = t
    ahead.copy(velocity).setY(0).multiplyScalar(LOOKAHEAD).clampLength(0,AHEAD_MAX).add(p)
    if (cam) { cam.getWorldDirection(facing); facing.y = 0; facing.normalize() }
    if (player.distanceToSquared(planned) > REPLAN*REPLAN || ahead.distanceToSquared(plannedAhead) > 48*48) plan(player)
    if (player.distanceToSquared(shownFrom) > RESHOW*RESHOW) reshow(player)
    // Tiles join the scene a little a frame.
    const before = version
    advance(ARRIVE_MS)
    depart(2)
    for (const eye of fades) { eye.x = p.x; eye.y = p.z }
    props.update(p.x,p.z,SORT_MS)
    // A frame that showed a tile or bakes the light has done enough.
    const busy = version !== before || roofsDue
    for (const region of regions) if (region.urgent) uncover(region)
    if (roofsDue) { roofsDue = false; ctx.rebake('roofs'); frameWork = performance.now()-began; return }
    const moved = Math.hypot(p.x-baked.x,p.z-baked.z)
    if (moved > 360 || bakedVersion !== lightVersion && t-bakedAt > 3 && !arrived.length && !arriving && !props.unsettled) bake(p,t)
    else if ((p.y < baked.y-CLOSE_BELOW || p.y > baked.y+CLOSE_ABOVE) && t-closeAt > CLOSE_EVERY) {
      // The player has left the close map's box by height: that map alone, at their height.
      bakes++
      baked.y = Math.round(p.y/8)*8
      closeAt = t
      roofsDue = true
    } else if (!busy) {
      // One far region a frame leaves out what near tiles now cover.
      const region = regions.find(r => r.stale)
      if (region) uncover(region)
    }
    frameWork = performance.now()-began
  })
  props.warm(Object.keys(kinds))
  // Scenery drawn from everywhere (the shores, the bridges' cables) is cut
  // into squares that are left out when behind the camera. On the light
  // setting, whose upright view takes in few of them, the smallest squares:
  // triangles are what it is short of. Else as large as it takes for a
  // square to be worth its draw: a wide view takes in half of them. The
  // streamed tiers have their own pieces.
  if (low) pack(ctx,{loose:true})
  chunk(scene,{margin:60,free:true,each:low ? 0 : CHUNK.each,only:o => !/^Island (far|near|props|-?\d)/.test(o.name)})
  // A development view of the collision, only with ?hits=1 in the address.
  if (/[?&]hits=1(&|$)/.test(location.search)) {
    const statics = ctx.shapes.map((s,k) => prepare({},s,k,false))
    import('./debug/hits.js').then(m => m.overlay(ctx,{tiles,fixed:fixed.shapes,statics}))
  }
  // What moves and can be stood on: the streets' movers, if any, with the
  // crossings', trains', trams' and boats' (ctx.islandMovers).
  const moving = ctx.islandMovers ?? [], moversBefore = ctx.movers
  if (moving.length) ctx.movers = (t,p) => (moversBefore ? moversBefore(t,p) : []).concat(...moving.map(m => m(t,p)))
  // A phone sends the island to the card a batch a frame, not all of it in
  // the first frame (render/trickle.js).
  // Its painted atlases and pictures are let go as they reach it, as the
  // city's are (render/release.js); its meshes keep their own release.
  if (low) letGo(ctx,scene,{meshes:false})
  // And the vertex arrays of what is only drawn (render/trickle.js).
  if (low) shed(scene)
  if (low) await trickle(ctx,TRICKLE,f => step(.92+.08*f))
  await progress?.(1)
  ctx.finish()
}
