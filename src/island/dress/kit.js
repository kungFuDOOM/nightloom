// One small model per kind of dressing, drawn once and placed many times.
// Each is built in its own units (a tank of radius 1, a bulkhead one metre
// cube, a mast one metre tall) standing on y = 0, and scaled by the
// instance. Colours are those of the city at dusk; each instance's tint
// (swatches.js) multiplies them, so no two roofs or trees match.
import {AdditiveBlending,BufferAttribute,BufferGeometry,DoubleSide,FrontSide,ShaderMaterial,Sphere,Vector3} from 'three'
import {lamp as cityLamp,signal as citySignal} from '../../world/street/lamps.js'
import {plate,gully,metalMaterial} from '../../world/street/iron.js'
import {form,overview,patterns,pavingAtlas} from '../../world/street/concrete.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {grove} from './grove.js'
import {steam} from './steam.js'
import {fixture,mailbox,subway,shed} from './fixtures.js'
import {Batch} from '../../world/batch.js'
import {lodsFor} from './lods.js'
import {lamp as homeLamp,bench as homeBench,bin as homeBin,picnic as homePicnic} from '../../world/borough/parks/furniture.js'
import {stand as homeStand} from '../../world/downtown/park/features.js'
import {bandstand as standAt} from '../../world/downtown/park/plan.js'
import {oval,clump} from '../../world/borough/parks/site.js'
import {makePark,uv as plates} from '../../world/borough/parks/atlas.js'
import {atlas} from '../../world/borough/atlas.js'
import {rng} from '../../world/batch.js'

const TAU = Math.PI*2
const ink = (color,kind='paint',extra={}) => ({color,kind,...extra})

// Street trees are drawn by the city's tree studies (grove.js): the tiles'
// own meshes for them only carry where each stands, and draw nothing.
let grown = null
export function treeMarker() {
  const g = new BufferGeometry()
  g.setAttribute('position',new BufferAttribute(new Float32Array(9),3))
  return g
}
export function treeMaterial(ctx) {
  grown ??= grove(ctx,() => {
    const list = []
    const look = o => { if (o.isInstancedMesh && o.visible && o.name.endsWith(' · tree')) list.push(o) }
    for (const o of ctx.scene.children) {
      look(o)
      // The parks keep their groves in one group.
      if (o.isGroup && o.visible) for (const c of o.children) look(c)
    }
    return list
    // (the near ring holds the parks' woods, as close as the home map's, on
    // both settings: about 900 trees in 170 m; the low setting only thins far)
  },ctx.low ? {near:900,far:2500} : {near:900})
  const m = new ShaderMaterial()
  m.visible = false
  return m
}

// Vents: markers only; the city's steam draws the nearest of them.
let venting = null
export function steamMaterial(ctx) {
  venting ??= steam(ctx,() => ctx.scene.children.filter(o => o.isInstancedMesh && o.visible && o.name.endsWith(' · steam')),
    ctx.low ? {reach:200} : {})
  const m = new ShaderMaterial()
  m.visible = false
  return m
}

// Walks across plazas and lots: markers only; the city's crowds walk
// them (traffic/people.js).
export function walkMaterial(ctx) {
  const m = new ShaderMaterial()
  m.visible = false
  return m
}

// A simple street tree, for a preview without the studies: a slim trunk
// and a crown of three soft lumps.
export function plainTree() {
  const b = new Batch()
  const bark = ink(0x4b3c44,'wood'), leaf = ink(0xc4d2b4,'leaf')
  b.rod([0,0,0],[0,3.4,0],.15,bark,6,.09,false)
  b.rod([0,2.6,0],[.7,4.1,.3],.07,bark,4,.04,false)
  b.sphere(0,5.1,0,2.3,1.9,2.2,leaf,7,4)
  b.sphere(.9,5.9,.5,1.5,1.3,1.5,leaf,6,4)
  b.sphere(-.7,6.1,-.5,1.4,1.2,1.4,leaf,6,4)
  // A square of soil at its foot.
  b.box(0,.04,0,1.3,.08,1.3,ink(0x3a3036,'tar'))
  return b.geometry()
}

// The city's lamp: a tapered post, an arm curving out over the street,
// a flat head whose lens glows.

// A disc on the street, brightest in the middle, for the light under a lamp.
function pool() {
  const n = 16, pos = [0,0,0], fade = [1], index = []
  for (let k = 0; k < n; k++) {
    const a = k*TAU/n
    pos.push(Math.cos(a),0,Math.sin(a))
    fade.push(0)
    index.push(0,1+(k+1)%n,1+k)
  }
  const g = new BufferGeometry()
  g.setAttribute('position',new BufferAttribute(new Float32Array(pos),3))
  g.setAttribute('fade',new BufferAttribute(new Float32Array(fade),1))
  g.setIndex(index)
  return g
}

// Added light, warmer and stronger as the night comes on, gone with distance.
export function poolMaterial(ctx) {
  const u = ctx?.u ?? {}
  return new ShaderMaterial({
    name:'Island lamp light',transparent:true,depthWrite:false,blending:AdditiveBlending,
    uniforms:{night:u.night ?? {value:0}},
    vertexShader:`
      attribute float fade;
      varying float vFade, vFar;
      varying vec3 vTint;
      void main(){
        vFade=fade;
        #ifdef USE_INSTANCING_COLOR
        vTint=instanceColor;
        #else
        vTint=vec3(1.,.72,.42);
        #endif
        vec4 world=modelMatrix*instanceMatrix*vec4(position,1.);
        vFar=distance(world.xyz,cameraPosition);
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      uniform float night;
      varying float vFade, vFar;
      varying vec3 vTint;
      void main(){
        float a=vFade*vFade*(.13+.17*night)*(1.-smoothstep(160.,320.,vFar));
        gl_FragColor=vec4(vTint*a,1.);
      }`
  })
}

// A post on the corner with a head facing down each street and a small
// walk signal below.


// A brownstone stoop: a flight of eleven steps out from the parlour door
// to the pavement, between two low stone walls. In metres.
function stoop() {
  const b = new Batch()
  const stone = ink(0x8a5f4f,'stone'), cap = ink(0xa37766,'stone'), rail = ink(0x2b2632,'iron')
  const rise = 1.65, run = 3, steps = 11
  for (let k = 0; k < steps; k++) {
    const y = rise*(steps-k)/steps, z = run*k/steps
    b.box(0,y/2,z+run/steps/2,1.6,y,run/steps,stone)
  }
  b.box(0,rise/2,-.4,1.8,rise,.8,stone)
  for (const x of [-.95,.95]) {
    b.beam([x,rise+.45,-.6],[x,.6,run+.1],.22,.5,cap)
    b.beam([x,rise+.95,-.6],[x,1.05,run],.04,.04,rail)
  }
  return b.geometry()
}

// A shopfront along a ground floor: lit windows behind thin mullions, a
// door, and the sign band above. One unit long (stretched along the
// front), in metres up and out.
function shopfront() {
  const b = new Batch()
  const glass = ink(0xffc98a,'glass',{glow:.75}), frame = ink(0x2f2a33,'iron')
  const band = ink(0xd8d2d0,'paint'), sill = ink(0x5b4c50,'stone')
  b.box(0,1.75,.04,1,2.3,.04,glass)
  b.box(0,.3,.08,1,.6,.12,sill)
  for (const x of [-.5,-.25,0,.25,.5]) b.box(x,1.75,.08,.012,2.4,.08,frame)
  b.box(0,2.95,.08,1,.1,.1,frame)
  b.box(0,3.5,.14,1,.95,.22,band)
  b.box(0,3.5,.26,.96,.7,.02,ink(0xf0e6dc,'paint',{glow:.25}))
  return b.geometry()
}

// A canvas awning over one shop: one unit wide, sloping out 1.4 m from
// the wall at 3 m down to 2.5 m, with its valance.
function awning() {
  const b = new Batch()
  const canvas = ink(0xe0d8d4,'cloth'), arm = ink(0x2b2632,'iron')
  b.quad([-.5,3.05,0],[.5,3.05,0],[.5,2.55,1.4],[-.5,2.55,1.4],canvas)
  b.quad([-.5,2.55,1.4],[.5,2.55,1.4],[.5,2.3,1.42],[-.5,2.3,1.42],canvas)
  for (const x of [-.5,.5]) b.tri([x,3.05,0],[x,2.55,1.4],[x,2.55,0],canvas)
  for (const x of [-.48,.48]) b.beam([x,2.5,0],[x,2.52,1.38],.02,.02,arm)
  return b.geometry()
}

// The city's own street lamp (its arm turned to reach out over +x) and
// mast-arm signal, the main shape and its detail in one geometry.
function city(build,turn = 0) {
  const b = new Batch(), detail = new Batch(), far = new Batch()
  build(b,detail,far)
  const g = mergeGeometries([b.geometry(),detail.geometry()])
  if (turn) g.rotateY(turn)
  return g
}
const lamp = () => city(cityLamp,Math.PI)
const signal = () => city(citySignal)
// The street-name post at a corner: the city's slate post and its two
// green blades, one along each street, lettered in the city's road white.
function nameplate() {
  const b = new Batch(), slate = {kind:'iron',color:0x414657}, curb = {kind:'paint',color:0x195254}
  const white = {kind:'paint',color:0xdbd5c4,glow:.16}
  b.rod([0,0,0],[0,3.95,0],.05,slate,6,.04,false)
  b.box(0,3.98,0,.12,.06,.12,slate)
  for (const [y,along] of [[3.42,true],[3.82,false]]) {
    b.box(along ? .8 : 0,y,along ? 0 : .8,along ? 1.92 : .052,.36,along ? .052 : 1.92,curb)
    // The name on both faces: three short words of capitals.
    for (const f of [-1,1]) for (const [u0,u1] of [[.06,.62],[.74,1.18],[1.3,1.6]]) {
      const q = [[u0,y-.07],[u1,y-.07],[u1,y+.07],[u0,y+.07]]
      const p = along ? q.map(([u,v]) => [u,v,f*.028]) : q.map(([u,v]) => [f*.028,v,u])
      if (f*(along ? 1 : -1) < 0) p.reverse()
      b.quad(...p,white)
    }
  }
  return b.geometry()
}


// The home map's park furniture, drawn by its own code at the origin:
// every part it shows from `from` metres out (0: all of it).
function furnished(draw,from = 0) {
  const b = new Batch()
  const take = (range,fn) => { if (range > from) fn(b) }
  const none = () => {}
  draw({view:take,paint:take,block:none,solid:none,disc:none,contact:none,light:none,person:none,talk:none,p:{seed:0}})
  return b.geometry()
}
export const gardenLamp = (from = 0) => furnished(s => homeLamp(s,0,0,'bell'),from)
export const gardenLampTall = (from = 0) => furnished(s => homeLamp(s,0,0,'deco'),from)
export const gardenBench = (from = 0) => furnished(s => homeBench(s,0,0,0,false,0x9d6744),from)
export const gardenBin = (from = 0) => furnished(s => homeBin(s,0,0),from)
// A picnic: its cloth white for the instance to colour.
export const gardenPicnic = () => furnished(s => homePicnic(s,0,0,0,0xffffff))
// The home map's octagonal bandstand with its copper roof and benches,
// moved from where its park has it to the origin.
export const bandstand = (from = 0) => furnished(s => homeStand({at:() => ({...s,view:(range,fn) => s.view(range,b => {
  b.push(-standAt.x,0,-standAt.z)
  fn(b)
  b.pop()
})})}),from)

// The home map's drifts of flowers (its park's planting), one drift 4 by 3
// metres as drawn, scaled by the instance: the patch of green (its tone
// the instance's); the blooms and the flowering plants, white for the
// instance to colour; the leafy plants among them.
const DRIFT = 0x2d1f
export function driftPatch() {
  const b = new Batch()
  oval(b,0,.077,0,4,3,{kind:'leaf',color:0x62803f},9)
  return b.geometry()
}
export function driftBloom(from = 0) {
  const b = new Batch(), r = rng(DRIFT), white = {kind:'leaf',color:0xffffff,glow:.045}
  for (let j = 0; j < 9; j++) {
    const a = r()*TAU, d = Math.sqrt(r()), x = Math.sin(a)*d*3.2, z = Math.cos(a)*d*2.4
    const u = .5+r()*.6, v = .4+r()*.5
    b.quad([x-u,.092,z-v],[x+u,.092,z-v],[x+u,.092,z+v],[x-u,.092,z+v],white,plates.aster)
  }
  if (from < 60) {
    const q = rng(DRIFT+7)
    for (let j = 0; j < 12; j++) {
      const a = q()*TAU, d = Math.sqrt(q()), x = Math.sin(a)*d*3.4, z = Math.cos(a)*d*2.55
      const rr = .4+q()*.3, h = .5+q()*.6, turn = q()*TAU
      if (j%2) clump(b,x,.08,z,rr,h,0xffffff,'aster',turn)
    }
  }
  return b.geometry()
}
export function driftLeaves() {
  const b = new Batch(), q = rng(DRIFT+7)
  for (let j = 0; j < 12; j++) {
    const a = q()*TAU, d = Math.sqrt(q()), x = Math.sin(a)*d*3.4, z = Math.cos(a)*d*2.55
    const rr = .4+q()*.3, h = .5+q()*.6, turn = q()*TAU
    if (!(j%2)) clump(b,x,.08,z,rr,h,0x7d9550,'wild',turn)
  }
  return b.geometry()
}
// A shrub about a metre and a half high, as the home map's plantings are
// drawn: a clump of painted plants (ferns, wild growth, nettles) in the
// greens of its gardens; `few` for distance.
export function gardenShrub(few = false) {
  const b = new Batch(), r = rng(0x5b1)
  const tones = [0x5e7e46,0x6e8e4e,0x4e6e42,0x7a9452,0x587a4a,0x738143], names = ['fern','wild','nettle']
  for (let i = 0; i < (few ? 3 : 8); i++) {
    const a = r()*TAU, d = Math.sqrt(r())*.55
    clump(b,Math.sin(a)*d,0,Math.cos(a)*d,.5+r()*.35,.8+r()*.7,tones[i%tones.length],names[i%3],r()*TAU)
  }
  return b.geometry()
}
// The plants' painted sheet (the home map's park plates), one material.
let planting = null
export function plantMaterial(ctx) {
  planting ??= ctx.material({map:atlas(ctx,makePark),name:'Island park plants'})
  return planting
}

// Fallen leaves under a park tree, for a crown ten metres across (scaled
// to the tree's): the turf stained in the crown's colour (the instance's
// tint), a darker ring at the roots and leaves strewn over it, as the home
// map's park has them.
export function litter(from = 0) {
  const b = new Batch()
  // (leaf, as the turf is: the island's lawn glaze shades them alike; the
  // home map's wider, paler stain left out, as the island's ink outlines
  // turned it into a cut-out)
  oval(b,-.3,.082,.2,2,1.7,{kind:'leaf',color:[1.1,1.05,1]},14)
  oval(b,0,.085,0,.6,.55,{kind:'leaf',color:[.8,.7,.72]},12)
  if (from < 60) {
    const r = rng(0x1eaf)
    for (let i = 0; i < 26; i++) {
      const a = r()*TAU, reach = Math.sqrt(r())*5.5
      const u = Math.sin(a)*reach, v = Math.cos(a)*reach
      const size = .07+r()*.1, t = r()*TAU
      const ax = size*Math.cos(t), az = size*Math.sin(t), y = .095
      const k = i%4 === 1 ? .85 : 1.38
      const style = {kind:'leaf',color:[k,k*.94,k*.9],ao:.63+r()*.5}
      b.quad([u-ax,y,v-az],[u+az*.55,y-.012,v-ax*.55],[u+ax,y+r()*.045,v+az],[u-az*.36,y-.009,v+ax*.36],style)
    }
  }
  return b.geometry()
}

// The seam's kinds: geometry made once on the page, the material it
// shares, how near its tile must be to be drawn (high and low settings)
// and whether it casts into the baked light.
// The park's lamp: a short fluted post with a lantern on top.
function parkLamp() {
  const b = new Batch(), post = {color:0x2f3a36,kind:'iron'}
  b.rod([0,0,0],[0,.5,0],.14,post,8,.1)
  b.rod([0,.5,0],[0,3.4,0],.07,post,8,.06)
  b.rod([0,3.4,0],[0,3.55,0],.16,post,8,.16)
  b.sphere(0,3.85,0,.24,.3,.24,{color:0xffe0b0,kind:'light',glow:1},8,5)
  b.rod([0,4.1,0],[0,4.25,0],.12,post,6,.02)
  return b.geometry()
}
// An outcrop of rock, a unit across: a few worn humps.
function rock() {
  const b = new Batch(), stone = {color:0x8a8590,kind:'stone'}, moss = {color:0x66735f,kind:'stone'}
  b.sphere(0,.3,0,.5,.7,.48,stone,8,5)
  b.sphere(.24,.15,.18,.34,.55,.3,stone,7,4)
  b.sphere(-.22,.1,-.14,.32,.42,.34,moss,7,4)
  b.sphere(.05,.55,-.05,.3,.3,.28,stone,6,3)
  return b.geometry()
}

// A fountain a unit across (scaled to its radius): a low stone basin with
// water in it, a tiered bowl on a shaft and a figure on top (the height
// scaled down for the plain squares' fountains).
function fountain() {
  const b = new Batch(), stone = {color:0xcfc2b8,kind:'stone'}, water = {color:0x34507a,kind:'glass',glow:.08}
  const bronze = {color:0x4e6a5c,kind:'iron'}
  b.rod([0,0,0],[0,.7,0],1,stone,28,1)
  b.rod([0,.62,0],[0,.66,0],.94,water,28,.94,true)
  b.rod([0,.66,0],[0,2.6,0],.07,stone,10,.06)
  b.rod([0,2.5,0],[0,2.9,0],.26,stone,16,.34)
  b.rod([0,2.9,0],[0,3.9,0],.05,stone,10,.045)
  b.rod([0,3.8,0],[0,4.05,0],.14,stone,12,.18)
  b.sphere(0,4.6,0,.06,.5,.05,bronze,8,5)
  b.sphere(0,5.2,0,.05,.12,.05,bronze,6,4)
  for (const s of [-1,1]) b.beam([0,4.8,0],[s*.16,5.3,.02],.02,.18,bronze)
  return b.geometry()
}
// The bow bridge, a unit long (scaled to its span) along x: a shallow
// arched deck 4 m wide with cast-iron railings and their posts.
function bowBridge() {
  const b = new Batch(), iron = {color:0xd9d2c4,kind:'iron'}, deck = {color:0x7b6a5e,kind:'wood'}
  const n = 12, y = t => .4+1.2*(1-4*t*t)
  for (let k = 0; k < n; k++) {
    const t0 = k/n-.5, t1 = (k+1)/n-.5
    b.quad([t0,y(t0),-2],[t0,y(t0),2],[t1,y(t1),2],[t1,y(t1),-2],deck)
    b.quad([t0,y(t0)-.35,-2.05],[t1,y(t1)-.35,-2.05],[t1,y(t1)+.02,-2.05],[t0,y(t0)+.02,-2.05],iron)
    b.quad([t1,y(t1)-.35,2.05],[t0,y(t0)-.35,2.05],[t0,y(t0)+.02,2.05],[t1,y(t1)+.02,2.05],iron)
    for (const z of [-2,2]) {
      b.beam([t0,y(t0)+1.05,z],[t1,y(t1)+1.05,z],.06,.06,iron)
      b.beam([t0,y(t0)+.55,z],[t1,y(t1)+.55,z],.03,.03,iron)
      // Diagonal lattice, which keeps its weight when the span is stretched.
      b.beam([t0,y(t0)+.05,z],[t1,y(t1)+1.05,z],.03,.03,iron)
      b.beam([t0,y(t0)+1.05,z],[t1,y(t1)+.05,z],.03,.03,iron)
    }
  }
  return b.geometry()
}

// Scaffolding a unit long (x) and tall (y), 1.1 m deep (z), set on a
// sidewalk shed's deck: tube standards, ledgers and boards in six lifts,
// braces across some bays and netting on the top lift. Its members are
// sized for 15 to 30 m runs and 4 to 20 m heights.
function scaffold() {
  const b = new Batch(), tube = {color:0xb9b7b0,kind:'zinc'}, board = {color:0x8a6e52,kind:'wood'}
  const net = {color:0x3f6a8c,kind:'cloth'}
  const bays = 6, lifts = 6, yAt = k => k/lifts
  for (let i = 0; i <= bays; i++) for (const z of [-.5,.5]) b.box(i/bays-.5,.5,z,.003,1,.05,tube)
  for (let k = 1; k <= lifts; k++) {
    const yy = yAt(k)
    for (const z of [-.5,.5]) b.box(0,yy,z,1,.005,.05,tube)
    b.box(0,yy-.004,0,1,.002,.9,board)
    // A guard rail a metre above the boards, on the street side.
    b.box(0,yy-1/lifts+.07,-.5,1,.004,.04,tube)
  }
  for (let i = 0; i < bays; i++) for (let k = 0; k < lifts; k++)
    if ((i+k)%3 === 0) b.beam([i/bays-.5,yAt(k),-.52],[(i+1)/bays-.5,yAt(k+1),-.52],.003,.003,tube)
  b.quad([-.5,yAt(lifts-1),-.53],[.5,yAt(lifts-1),-.53],[.5,1,-.53],[-.5,1,-.53],net)
  b.quad([.5,yAt(lifts-1),-.53],[-.5,yAt(lifts-1),-.53],[-.5,1,-.53],[.5,1,-.53],net)
  return b.geometry()
}

// A café table with three chairs round it, about 2 m across.
function cafe() {
  const b = new Batch(), metal = {color:0x3c4a44,kind:'iron'}, top = {color:0xcfd2cc,kind:'zinc'}
  b.rod([0,0,0],[0,.72,0],.03,metal,6)
  b.rod([0,.7,0],[0,.74,0],.36,top,14)
  b.rod([0,0,0],[0,.03,0],.24,metal,10)
  for (let k = 0; k < 3; k++) {
    const a = k*2.094+.3, x = Math.sin(a)*.72, z = Math.cos(a)*.72
    b.box(x,.45,z,.42,.04,.42,metal,a)
    b.box(x+Math.sin(a)*.2,.68,z+Math.cos(a)*.2,.42,.45,.04,metal,a)
    for (const [u,v] of [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])
      b.box(x+u*Math.cos(a)+v*Math.sin(a),.22,z-u*Math.sin(a)+v*Math.cos(a),.025,.45,.025,metal,a)
  }
  return b.geometry()
}
// A plain street-food cart along z: a steel box on wheels, a counter, a
// striped umbrella; no name on it.
function cart() {
  const b = new Batch(), steel = {color:0xc9ccd0,kind:'zinc'}, dark = {color:0x2a2a2e,kind:'tar'}
  const shade = {color:0xffffff,kind:'cloth'}
  b.box(0,.85,0,1,1,2,steel)
  b.box(0,1.37,0,1.05,.04,2.05,{color:0x9a9ea4,kind:'zinc'})
  b.box(.52,1,0,.02,.5,1.6,{color:0xffffff,kind:'paint'})
  for (const [x,z] of [[-.5,-.7],[.5,-.7],[-.5,.7],[.5,.7]]) b.rod([x-.04,.25,z],[x+.04,.25,z],.25,dark,10)
  b.rod([0,1.37,0],[0,2.7,0],.025,steel,6)
  b.rod([0,2.45,0],[0,2.95,0],1.3,shade,12,.03)
  return b.geometry()
}

// A shrub about a metre and a half high: a clump of leafy lobes.
function shrub() {
  const b = new Batch()
  const tones = [0x5e7e46,0x6e8e4e,0x4e6e42,0x7a9452,0x587a4a]
  const lobes = [[0,.62,0,.75,.62],[.45,.45,.2,.5,.45],[-.4,.42,.25,.52,.42],[.1,.4,-.45,.5,.4],[-.2,.9,-.1,.45,.4]]
  lobes.forEach(([x,y,z,r,h],k) => b.sphere(x,y,z,r,h,r,{color:tones[k],kind:'leaf'},7,5))
  return b.geometry()
}
// A flower bed a metre square (scaled to its size): a low stone kerb, dark
// soil and the green of the plants; the blooms are their own kind.
function bed() {
  const b = new Batch(), kerb = {color:0xb59a84,kind:'stone'}
  b.box(0,.15,-.5,1,.3,.04,kerb); b.box(0,.15,.5,1,.3,.04,kerb)
  b.box(-.5,.15,0,.04,.3,1,kerb); b.box(.5,.15,0,.04,.3,1,kerb)
  b.box(0,.14,0,.96,.28,.96,{color:0x4a3a34,kind:'sand'})
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++)
    b.sphere(-.4+i*.2,.36,-.4+j*.2,.11,.14,.11,{color:(i+j)%2 ? 0x56784a : 0x6a8a50,kind:'leaf'},5,3)
  return b.geometry()
}
// The blooms over a bed, white for the instance to colour.
function bloom() {
  const b = new Batch(), petal = {color:0xffffff,kind:'cloth',glow:.06}
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) {
    const x = -.44+i*.11+((j*7) % 3)*.012, z = -.44+j*.11+((i*5) % 3)*.012
    b.sphere(x,.47+((i*3+j) % 4)*.025,z,.035,.03,.035,petal,4,2)
  }
  return b.geometry()
}
// The stone arch that carries a park drive over a footpath, 40 m along x,
// a metre across in z (scaled to the drive's width plus its walls): the
// drive's hump over the crown, the arch's opening through it (5.6 m wide,
// 3.8 m high) and the parapets.
export const ARCHWAY = {half:20,crown:7,top:5.2,open:2.8,spring:2.6,height:3.8}
const hump = x => { const a = Math.abs(x), A = ARCHWAY
  return a <= A.crown ? A.top : Math.max(0,A.top*(A.half-a)/(A.half-A.crown)) }
const vault = x => { const A = ARCHWAY, k = x/A.open
  return Math.abs(k) >= 1 ? 0 : A.spring+(A.height-A.spring)*Math.sqrt(1-k*k) }
function parkArch() {
  const b = new Batch(), stone = {color:0xb4a294,kind:'stone'}, dark = {color:0x7a6c64,kind:'stone'}
  const road = {color:0x4a4650,kind:'asphalt'}, A = ARCHWAY
  const xs = []
  for (let x = -A.half; x < -A.open; x += 1) xs.push(x)
  for (let k = 0; k <= 12; k++) xs.push(-A.open+2*A.open*k/12)
  for (let x = A.open+1; x <= A.half; x += 1) xs.push(Math.min(x,A.half))
  const two = (p,q,r,t,style) => { b.quad(p,q,r,t,style); b.quad(t,r,q,p,style) }
  for (let i = 1; i < xs.length; i++) {
    const x0 = xs[i-1], x1 = xs[i], h0 = hump(x0), h1 = hump(x1)
    const open = Math.abs((x0+x1)/2) < A.open
    two([x0,h0,-.5],[x0,h0,.5],[x1,h1,.5],[x1,h1,-.5],road)
    for (const z of [-.5,.5]) {
      const y0 = open ? vault(x0) : 0, y1 = open ? vault(x1) : 0
      two([x0,y0,z],[x1,y1,z],[x1,h1+1,z],[x0,h0+1,z],stone)
      two([x0,h0+1,z],[x1,h1+1,z],[x1,h1+1.08,z],[x0,h0+1.08,z],dark)
    }
    if (open) two([x0,vault(x0),-.5],[x1,vault(x1),-.5],[x1,vault(x1),.5],[x0,vault(x0),.5],dark)
  }
  for (const x of [-A.open,A.open]) two([x,0,-.5],[x,0,.5],[x,A.spring,.5],[x,A.spring,-.5],stone)
  // Voussoirs round the opening on both faces.
  for (const z of [-.505,.505]) for (let k = 0; k < 11; k++) {
    const a = Math.PI*k/10, x = -Math.cos(a)*A.open*1.08, y = A.spring+Math.sin(a)*(A.height-A.spring+.3)
    b.box(x,y,z,.5,.5,.01,dark,0)
  }
  return b.geometry()
}
// A stretch of the raised promenade, a unit long (scaled), 9 m wide in z
// and 2.6 m high: stone walls, pale paving, a balustrade on the river
// side (-z) and a low rail on the Drive side.
function promenade() {
  const b = new Batch(), wall = {color:0x8e8278,kind:'stone'}, paving = {color:0xb6aaa0,kind:'stone'}
  const rail = {color:0xc8bcb0,kind:'stone'}
  b.box(0,1.3,0,1,2.6,9,wall)
  b.quad([-.5,2.61,-4.5],[-.5,2.61,4.5],[.5,2.61,4.5],[.5,2.61,-4.5],paving)
  b.box(0,3.5,-4.35,1,.14,.34,rail)
  b.box(0,2.68,-4.35,1,.14,.34,rail)
  for (let k = 0; k < 8; k++) b.box(-.5+(k+.5)/8,3.08,-4.35,.025,.7,.16,rail)
  b.box(0,3.0,4.4,1,.8,.2,rail)
  // A band of darker stone along the river face, as a cornice.
  b.box(0,2.45,-4.52,1,.25,.06,{color:0x74685e,kind:'stone'})
  return b.geometry()
}
// Stairs from the promenade down to the Drive: 6 m wide, ten steps over
// 5 m along +z.
function stairs() {
  const b = new Batch(), stone = {color:0xa89c92,kind:'stone'}
  for (let k = 0; k < 10; k++) {
    const top = 2.6*(1-(k+1)/10)+.26
    b.box(0,top/2,-2.5+(k+.5)*.5,6,top,.5,stone)
  }
  for (const x of [-3.1,3.1]) b.beam([x,3.5,-2.5],[x,.9,2.5],.08,.08,{color:0x3a3a40,kind:'iron'})
  return b.geometry()
}
// A concrete barrier a unit long (scaled), along the highway's edge.
function barrier() {
  const b = new Batch(), concrete = {color:0xa8a49c,kind:'stone'}
  b.quad([-.5,0,-.3],[.5,0,-.3],[.5,.3,-.3],[-.5,.3,-.3],concrete)
  b.quad([-.5,.3,-.3],[.5,.3,-.3],[.5,.85,-.1],[-.5,.85,-.1],concrete)
  b.quad([.5,0,.3],[-.5,0,.3],[-.5,.3,.3],[.5,.3,.3],concrete)
  b.quad([.5,.3,.3],[-.5,.3,.3],[-.5,.85,.1],[.5,.85,.1],concrete)
  b.quad([-.5,.85,-.1],[.5,.85,-.1],[.5,.85,.1],[-.5,.85,.1],concrete)
  return b.geometry()
}

// A plaza planter, 1.6 m by 4 (along z) and 0.9 high: a stone trough of
// clipped shrubs, as the bowtie's plaza has them, its colours.
function planter() {
  const b = new Batch(), stone = {color:0x6a6474,kind:'stone'}
  const tones = [0x5a8a4a,0x6e9a52,0x8a6aa8]
  b.box(0,.45,0,1.6,.9,4,stone)
  b.box(0,.92,0,1.4,.06,3.8,{color:0x4e6e3a,kind:'leaf'})
  ;[-1.2,0,1.2].forEach((dz,k) => b.sphere(0,1.3,dz,.55,.5,.55,{color:tones[(k*2+1)%3],kind:'leaf'},6,4))
  return b.geometry()
}
const casting = draw => { const b = new Batch(); draw(b); return b.geometry() }
// The city's pavement form on its own paving sheet, as its borough walks
// draw it (concrete.js streetForms); a face's pattern rides in the spare
// bottom row of its matrix (swatches.js group): the first two packed.
let paved = null
function pavementMaterial(ctx) {
  return paved ??= ctx.material({name:'Island pavements',map:pavingAtlas(ctx.low,ctx.crossing),side:FrontSide,alphaTest:0,bend:`
  vec4 pattern=vec4(floor(instanceMatrix[0].w/64.),mod(instanceMatrix[0].w,64.),instanceMatrix[1].w,instanceMatrix[2].w);
`+patterns})
}
// A steel bollard a metre high, as the plaza's.
function bollard() {
  const b = new Batch(), steel = {color:0x5a5a68,kind:'iron'}
  b.rod([0,0,0],[0,.95,0],.13,steel,6,.13,false)
  b.rod([0,.95,0],[0,1.02,0],.13,steel,6,.02)
  return b.geometry()
}

export const kinds = {
  tree:{geometry:treeMarker,material:treeMaterial,reach:{high:460,low:260},shadow:false},
  lamp:{geometry:lamp,material:'trim',reach:{high:380,low:220},shadow:false},
  pool:{geometry:pool,material:poolMaterial,reach:{high:300,low:0},shadow:false},
  hydrant:{geometry:() => fixture('hydrant').geometry(),material:'trim',reach:{high:200,low:110},shadow:false},
  bin:{geometry:() => fixture('bin').geometry(),material:'trim',reach:{high:180,low:0},shadow:false},
  rack:{geometry:() => fixture('rack').geometry(),material:'trim',reach:{high:160,low:0},shadow:false},
  bench:{geometry:() => fixture('bench').geometry(),material:'trim',reach:{high:180,low:0},shadow:false},
  shelter:{geometry:() => fixture('shelter').geometry(),material:'trim',reach:{high:320,low:180},shadow:false},
  newsstand:{geometry:() => fixture('newsstand').geometry(),material:'trim',reach:{high:300,low:160},shadow:false},
  newsbox:{geometry:() => fixture('newsbox').geometry(),material:'trim',reach:{high:160,low:0},shadow:false},
  mailbox:{geometry:mailbox,material:'trim',reach:{high:180,low:0},shadow:false},
  subway:{geometry:subway,material:'trim',reach:{high:360,low:200},shadow:false},
  shed:{geometry:shed,material:'trim',reach:{high:420,low:240},shadow:true},
  walk:{geometry:treeMarker,material:walkMaterial,reach:{high:200,low:140},shadow:false},
  steam:{geometry:treeMarker,material:steamMaterial,reach:{high:300,low:180},shadow:false},
  signal:{geometry:signal,material:'trim',reach:{high:300,low:180},shadow:false},
  // The city's cast covers, printed from the road sheet, and its gullies,
  // as near as it draws them.
  pavement:{geometry:form,material:pavementMaterial,reach:{high:700,low:420},shadow:false,
    lods:[{from:{high:235,low:160},geometry:overview}]},
  cover:{geometry:() => casting(plate),material:(ctx,{road}) => metalMaterial(ctx,road),reach:{high:92,low:67},shadow:false},
  gully:{geometry:() => casting(gully),material:ctx => metalMaterial(ctx),reach:{high:92,low:67},shadow:false},
  nameplate:{geometry:nameplate,material:'trim',reach:{high:160,low:90},shadow:false},
  stoop:{geometry:stoop,material:'trim',reach:{high:260,low:150},shadow:false},
  shopfront:{geometry:shopfront,material:'trim',reach:{high:360,low:0},shadow:false},
  awning:{geometry:awning,material:'trim',reach:{high:260,low:0},shadow:false},
  'park-lamp':{geometry:parkLamp,material:'trim',reach:{high:340,low:200},shadow:false},
  // The home map's park recipe (see park/plant.js), as near as it draws it.
  'garden-lamp':{geometry:() => gardenLamp(),material:'trim',reach:{high:340,low:200},shadow:false,
    lods:[{from:{high:70,low:45},geometry:() => gardenLamp(70)},{from:{high:125,low:80},geometry:() => gardenLamp(125)}]},
  'garden-lamp-tall':{geometry:() => gardenLampTall(),material:'trim',reach:{high:340,low:200},shadow:false,
    lods:[{from:{high:70,low:45},geometry:() => gardenLampTall(70)},{from:{high:125,low:80},geometry:() => gardenLampTall(125)}]},
  'garden-bench':{geometry:() => gardenBench(),material:'trim',reach:{high:180,low:110},shadow:false,
    lods:[{from:{high:42,low:30},geometry:() => gardenBench(42)},{from:{high:70,low:45},geometry:() => gardenBench(70)}]},
  'garden-bin':{geometry:() => gardenBin(),material:'trim',reach:{high:140,low:80},shadow:false,
    lods:[{from:{high:42,low:30},geometry:() => gardenBin(42)}]},
  // (shrubs and leaf fall come at the woods' density: their triangle
  // budgets raised from the default 90k/36k so the near ring keeps it)
  'garden-shrub':{geometry:() => gardenShrub(),material:plantMaterial,reach:{high:260,low:150},shadow:false,budget:{high:200000,low:60000},
    lods:[{from:{high:90,low:60},geometry:() => gardenShrub(true)}]},
  bandstand:{geometry:() => bandstand(),material:'trim',reach:{high:700,low:400},shadow:true,
    lods:[{from:{high:160,low:100},geometry:() => bandstand(160)}]},
  'garden-picnic':{geometry:gardenPicnic,material:'trim',reach:{high:120,low:70},shadow:false},
  drift:{geometry:driftPatch,material:'trim',reach:{high:320,low:200},shadow:false},
  'drift-bloom':{geometry:() => driftBloom(),material:plantMaterial,reach:{high:200,low:120},shadow:false,
    lods:[{from:{high:60,low:40},geometry:() => driftBloom(60)}]},
  'drift-leaves':{geometry:driftLeaves,material:plantMaterial,reach:{high:90,low:60},shadow:false},
  litter:{geometry:() => litter(),material:'trim',reach:{high:200,low:120},shadow:false,budget:{high:160000,low:50000},
    lods:[{from:{high:60,low:40},geometry:() => litter(60)}]},
  shrub:{geometry:shrub,material:'trim',reach:{high:320,low:160},shadow:false},
  bed:{geometry:bed,material:'trim',reach:{high:300,low:150},shadow:false},
  bloom:{geometry:bloom,material:'trim',reach:{high:240,low:0},shadow:false},
  'park-arch':{geometry:parkArch,material:'trim',reach:{high:900,low:500},shadow:true},
  promenade:{geometry:promenade,material:'trim',reach:{high:900,low:500},shadow:true},
  stairs:{geometry:stairs,material:'trim',reach:{high:400,low:200},shadow:true},
  barrier:{geometry:barrier,material:'trim',reach:{high:500,low:250},shadow:false},
  planter:{geometry:planter,material:'trim',reach:{high:300,low:160},shadow:false},
  bollard:{geometry:bollard,material:'trim',reach:{high:140,low:80},shadow:false},
  cafe:{geometry:cafe,material:'trim',reach:{high:260,low:0},shadow:false},
  cart:{geometry:cart,material:'trim',reach:{high:320,low:160},shadow:true},
  scaffold:{geometry:scaffold,material:'trim',reach:{high:600,low:300},shadow:true},
  fountain:{geometry:fountain,material:'trim',reach:{high:700,low:360},shadow:true},
  'bow-bridge':{geometry:bowBridge,material:'trim',reach:{high:800,low:400},shadow:true},
  rock:{geometry:rock,material:'trim',reach:{high:700,low:400},shadow:true}
}

// The set pieces' lighter models, drawn here beside their full ones.
const BIG = {high:220,low:140}
const light = {
  fountain:() => { const b = new Batch(), stone = {color:0xcfc2b8,kind:'stone'}
    b.rod([0,0,0],[0,.7,0],1,stone,10,1); b.rod([0,.66,0],[0,2.9,0],.12,stone,4,.3,false); b.rod([0,2.9,0],[0,4.6,0],.06,{color:0x4e6a5c,kind:'iron'},4,.02,false)
    return b.geometry() },
  'bow-bridge':() => { const b = new Batch(), iron = {color:0xd9d2c4,kind:'iron'}, deck = {color:0x7b6a5e,kind:'wood'}
    const y = t => .4+1.2*(1-4*t*t)
    for (let k = 0; k < 4; k++) { const t0 = k/4-.5, t1 = (k+1)/4-.5
      b.quad([t0,y(t0),-2],[t0,y(t0),2],[t1,y(t1),2],[t1,y(t1),-2],deck)
      for (const z of [-2.05,2.05]) { b.quad([t0,y(t0)-.35,z],[t1,y(t1)-.35,z],[t1,y(t1)+1.05,z],[t0,y(t0)+1.05,z],iron); b.quad([t1,y(t1)-.35,z],[t0,y(t0)-.35,z],[t0,y(t0)+1.05,z],[t1,y(t1)+1.05,z],iron) } }
    return b.geometry() },
  'park-arch':() => { const b = new Batch(), stone = {color:0xb4a294,kind:'stone'}, road = {color:0x4a4650,kind:'asphalt'}, A = ARCHWAY
    const xs = [-A.half,-A.crown,-A.open,-A.open/2,0,A.open/2,A.open,A.crown,A.half]
    for (let i = 1; i < xs.length; i++) { const x0 = xs[i-1], x1 = xs[i], h0 = hump(x0), h1 = hump(x1), open = Math.abs((x0+x1)/2) < A.open
      b.quad([x0,h0,-.5],[x0,h0,.5],[x1,h1,.5],[x1,h1,-.5],road)
      const y0 = open ? vault(x0) : 0, y1 = open ? vault(x1) : 0
      b.quad([x0,y0,-.5],[x1,y1,-.5],[x1,h1+1,-.5],[x0,h0+1,-.5],stone); b.quad([x1,y1,.5],[x0,y0,.5],[x0,h0+1,.5],[x1,h1+1,.5],stone) }
    return b.geometry() },
  promenade:() => { const b = new Batch()
    b.box(0,1.3,0,1,2.6,9,{color:0x8e8278,kind:'stone'}); b.box(0,3.05,-4.35,1,.9,.3,{color:0xc8bcb0,kind:'stone'})
    return b.geometry() },
  stairs:() => { const b = new Batch(), stone = {color:0xa89c92,kind:'stone'}
    b.quad([-3,2.86,-2.5],[3,2.86,-2.5],[3,.26,2.5],[-3,.26,2.5],stone)
    for (const x of [-3,3]) b.quad([x,0,-2.5],[x,0,2.5],[x,.26,2.5],[x,2.86,-2.5],stone)
    return b.geometry() }
}
for (const [name,geometry] of Object.entries(light)) kinds[name].lods = [{from:BIG,geometry}]

// Each kind's lighter models for distance (lods.js).
for (const [name,list] of Object.entries(lodsFor())) if (kinds[name]) kinds[name].lods = list
// A build made with VITE_ISLAND_LOD=1 (or 2) draws every kind with its
// first (or last) lighter model at all distances, to compare them with
// the full ones in stills.
const swap = Number(import.meta.env?.VITE_ISLAND_LOD ?? 0)
if (swap) for (const kind of Object.values(kinds)) if (kind.lods) kind.geometry = kind.lods[swap > 1 ? kind.lods.length-1 : 0].geometry
