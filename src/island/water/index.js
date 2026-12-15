// The island's crossings and harbour: built once at load, each piece in
// two batches (near in full, far as a few blocks for the distant view)
// sharing one material, all cables and lamps in one more draw, and the
// collision for decks, towers and cables handed to the game's static
// solids. Past a piece's reach only its far batch draws.
import {Mesh,Vector4} from 'three'
import {aerial} from '../../render/aerial.js'
import {strokeMesh} from './strokes.js'
import {river} from './river.js'
import {bridge} from '../../world/bridge.js'
import {tram} from '../../world/tram.js'
import {line as tramLine} from '../../world/tram/route.js'
import {manhattanBridge,williamsburg} from './steel.js'
import {queensboro} from './queensboro.js'
import {isles} from './isles.js'
import {liberty} from './liberty.js'
import {shores} from './shores.js'
import {parkPiers} from './parks.js'
import {boats,WAKES,FERRIES} from './boats.js'
import {service} from '../../world/river/service.js'
import {lanes} from '../../world/river/lines.js'
import {mirror} from './mirror.js'

// The island's air: past a kilometre it thickens more slowly, so the far
// end of the island still reads.
export const islandAir = aerial.replace('rayB *= 1./max(.025,reachB);',
  'rayB *= 1./max(.025,reachB);\n  reachB = reachB<900. ? reachB : 900.+(reachB-900.)*.5;')

// Steel and stone keep some of their own ink through the haze, as the
// city's own crossings do, so a bridge still reads against the water and
// the sky from far up the island.
export const crossingAir = `
#define air islandHaze
${islandAir}
#undef air
vec3 air(vec3 rgb, vec3 worldPoint) {
  vec3 hazed = islandHaze(rgb,worldPoint);
  float d = length(worldPoint-cameraPosition);
  float keep = mix(.5,.22,smoothstep(500.,4000.,d));
  vec3 ink = rgb*mix(vec3(.66,.66,.86),vec3(.42,.46,.7),night);
  return mix(hazed,ink,keep);
}
`

export const pieces = () => [manhattanBridge(),williamsburg(),queensboro()]

// The Brooklyn Bridge is the city's own (world/bridge.js): its towers,
// cables, roadway, promenade and approaches, its traffic, walkers, lamps and
// flags, with its real 486 m main span. Here it is only placed, from the
// city's street centreline: the roadway and promenade segments named for
// the bridge, fitted to one straight axis (7 m residual), with the
// Manhattan tower 15 m out from the island's shore. The city's frame has
// its first tower at Brooklyn and runs to Manhattan along its -Z.
export const BROOKLYN = {manhattanTower:[-4491.3,1193.5],towardBrooklyn:[-.29616,.95514]}
export function brooklynFrame(span = 343*Math.SQRT2) {
  const [dx,dz] = BROOKLYN.towardBrooklyn, l = Math.hypot(dx,dz), [x,z] = BROOKLYN.manhattanTower
  return {x:x+span*dx/l,z:z+span*dz/l,yaw:Math.atan2(dx/l,dz/l)}
}

// The aerial tram is the city's own (world/tram.js): its terminals, pylons,
// track ropes and two cars. Here it runs the real line, from Second Avenue
// at 60th Street over the river to Roosevelt Island (isles.js), north of the
// Queensboro Bridge: a pylon on each shore, the long span over the water.
export const ROOSEVELT = (() => {
  const start = [2150,21,950], end = [2190,21,1830], pylons = [[1440,64],[1775,64]]
  return {start,end,pylons,sags:[6,14,4],
    bounds:[Math.min(start[0],end[0])-40,Math.max(start[0],end[0])+40,Math.min(start[2],end[2])-40,Math.max(start[2],end[2])+40]}
})()

// The island's extent in the data (index.json bounds), for the rivers.
export const BOUNDS = [-5878,-2664,15162,2650]

// tier, build: the island's far tier materials and its workers, for the
// far shores' buildings (see shores.js).
export function harbour(ctx,{air=crossingAir,list=[...pieces(),isles(),liberty(),shores(),parkPiers()],water=true,bridges=true,tier,build,collide}={}) {
  // The rivers: drawn here, or handed back for the island to draw as its sea.
  const wakes = {value:Array.from({length:WAKES},() => new Vector4())}
  const glass = mirror(ctx,{extra:list.filter(p => p.far._count).map(p => p.far.geometry())})
  const sea = river(ctx,islandAir,BOUNDS,{add:water === true,wakes,glass})
  const material = ctx.material({name:'Island crossings',aerial:air})
  const shown = []
  for (const p of list) {
    const near = new Mesh(p.near.geometry(),material), far = new Mesh(p.far._count ? p.far.geometry() : undefined,material)
    near.name = p.name+' · near'
    far.name = p.name+' · far'
    for (const m of [near,far]) {
      m.matrixAutoUpdate = false
      m.userData.dynamic = false
      ctx.scene.add(m)
    }
    near.castShadow = p.shadow !== false
    far.castShadow = false
    far.visible = false
    for (const s of p.solids) ctx.solid(s.x,s.y,s.z,s.w,s.h,s.d,s)
    for (const m of p.meshes?.(ctx,{tier,build,collide}) ?? []) ctx.scene.add(m)
    shown.push({near,far,centre:p.centre,reach:p.reach+700})
  }
  const lines = strokeMesh(ctx,list.flatMap(p => p.strokes),air)
  if (lines) ctx.scene.add(lines)
  // The ferries are the city's (world/river/service.js), to ride, on the
  // island's lanes; their wakes go in with the other boats'.
  const ferries = lanes(FERRIES), sailing = []
  service(ctx,ferries)
  ;(ctx.islandMovers ??= []).push(ctx.vessels)
  boats(ctx,air,wakes,t => ferries.sailings(t,sailing))
  // The city's Brooklyn Bridge, in its playable form (the walk, the
  // terminal and the Manhattan landing). Its painted crossings up and down
  // the river stay out: the island has its own. So do the landing's
  // pavilion and plaza, where the island's streets meet the bridge.
  if (bridges) {
    ctx.crossing = true
    bridge(ctx,{frame:brooklynFrame(),borough:true,open:true,reaches:false,civic:false})
    // Its cars are bodies to land on and ride, as in the city.
    if (ctx.bridgeCars) (ctx.islandMovers ??= []).push(ctx.bridgeCars)
    tram(ctx,tramLine(ROOSEVELT))
    ;(ctx.islandMovers ??= []).push(ctx.trams)
  }
  // Near or far by the camera's distance to each piece.
  ctx.tick((t,dt,camera) => {
    if (!camera) return
    const c = camera.position
    for (const s of shown) {
      const close = Math.hypot(c.x-s.centre[0],c.z-s.centre[2]) < s.reach
      if (s.near.visible !== close) { s.near.visible = close; s.far.visible = !close }
    }
  })
  // The land the pieces draw at the street past the island's outline
  // (the park piers' paving), to be stood on.
  return {pieces:list,shown,lines,sea,land:list.flatMap(p => p.land ?? [])}
}
