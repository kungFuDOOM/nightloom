// Materials for a tile's extra layers, made once on the page: name ->
// Material. A tile's layer whose name is not here is drawn as trim.
// base: {air, low, walls, decks, solid}.
import {FrontSide,Vector4} from 'three'
import {aerial} from '../../render/aerial.js'
import {atlas} from '../../world/uptown/market/atlas.js'
import {glaze} from '../../world/uptown/market/glass.js'
import {press} from '../../world/uptown/marks/atlas.js'
import {washes} from '../../world/blocks/masonry.js'
import {glazing} from '../../world/uptown/glazing.js'
import {scaleAt} from '../scale.js'
import {atlas as plate} from '../../world/borough/atlas.js'
import {makeIron} from '../../world/borough/iron.js'
import {makeLetter} from '../../world/borough/letter.js'
import {paintFresco} from '../../world/borough/fresco.js'
import {commerceMaterial} from '../../world/manhattan/commerce.js'
import {frescoMaterial} from '../../world/manhattan/fresco.js'
import {fixturesMaterial} from '../../world/manhattan/fixtures.js'

// The painted wash of the city's brick blocks (world/blocks/masonry.js, as
// the Brooklyn masonry wears it): one study of the sheet across each
// masonry wall, its top under the wall's cornice, its middle carried down a
// tall wall turning back and forth. The brick walls (the houses, lofts and
// lot-line walls) take one of the five brick studies by their seed; stone,
// sand, glass and metal none. The openings are painted over it, as the
// city's panes stand over its washed walls.
const wash = /* glsl */`
{
  int washStyle=int(round(vHouse.x));
  if(washStyle==0||washStyle==1||washStyle<0){
    float span=clamp(vHouse.z,10.,26.);
    float fromTop=(vHouse.w-vCard.y*vHouse.w)/span;
    float down=fromTop-1.;
    float v=fromTop<1.?fromTop:.3+.6*abs(1.-2.*fract(down/1.2));
    int study=int(mod(floor(vHouse.y+.5),5.));
    vec4 r=washTiles[study];
    vec2 at=vec2(mix(r.x,r.z,vCard.x),mix(r.w,r.y,v));
    lit*=texture2D(washCard,at).rgb;
  }
}
`

// Where the island is built deepest (scale.js: the factor rising towards
// its full height downtown), more of the rooms low down have their lights
// on, so the bottom of the canyon keeps warm windows over the street as
// the city's own streets do. x0..x1: from all of it to none, along x.
const late = 'float late=smoothstep(.83,.992,floorLight)*(.181+.112*clear);'
function deepRows() {
  const full = scaleAt(-1e5), none = scaleAt(1e5)
  const at = v => { let a = -1e5, b = 1e5; for (let i = 0; i < 80; i++) { const m = (a+b)/2; if (scaleAt(m) > v) a = m; else b = m } return a }
  const x0 = at(full-.2*(full-none)), x1 = at(full-.8*(full-none))
  return `\n    late+=.2*(1.-smoothstep(-8.,10.,p.y))*(1.-smoothstep(${x0.toFixed(1)},${x1.toFixed(1)},p.x));`
}

// Give the island's lit-window walls the wash (the material is the page's
// 'Island walls', made in ../index.js; its shader text is edited before it
// is first built, as the city's own builders do).
function washWalls(walls,low) {
  if (!walls?.fragmentShader?.includes(glazing)) return
  const sheet = washes(!!low)
  walls.uniforms.washCard = {value:sheet.map}
  walls.uniforms.washTiles = {value:sheet.tiles.slice(0,6).map(([a,,c]) => new Vector4(a[0],a[1],c[0],c[1]))}
  walls.fragmentShader = walls.fragmentShader
    .replace('uniform sampler2D rooms,figures;','uniform sampler2D rooms,figures,washCard;\nuniform vec4 washTiles[6];')
    .replace(glazing,wash+glazing.replace(late,late+deepRows()))
  walls.needsUpdate = true
}

export function facadeMaterials(ctx,{air,low,walls} = {}) {
  washWalls(walls,low)
  // The shopfronts: the same painted sheet of lit rooms, signs and doors as
  // the city's market streets (the tiles lay their pictures out on it).
  const shops = atlas(!!low)
  // The sign painters' sheet: wall advertisements, blade signs, billboards.
  const sheet = press(!!low)
  return {
    market:ctx.material({name:'Island shopfronts',map:shops.map,finish:glaze,side:FrontSide,aerial:air}),
    posters:ctx.material({name:'Island signs',map:sheet.map,side:FrontSide,alphaTest:.435,aerial:air}),
    // The ironmongers' sheet the block engine's fire escapes, window boxes
    // and roof gardens are drawn on (world/borough/iron.js), painted once.
    iron:ctx.material({name:'Island ironwork',map:plate(ctx,makeIron),aerial:air}),
    // The street floors' own sheets, as the block engine's decorators draw
    // them (facade/blocks.js SHEETS), each made by today's program, in the
    // island's air.
    ...sheets(ctx,air)
  }
}

// Each program's own shader source, its own air included, with the
// island's air (a reading of render/aerial.js) in place of the city's
// under it: the declarations and wrappers of today's chunks stay as
// they are.
function sheets(ctx,air) {
  const own = Object.create(ctx,{material:{value:o => ctx.material({...o,aerial:islandAir(o.aerial,air)})}})
  return {
    'commerce':commerceMaterial(own),
    'quarter fresco':frescoMaterial(own),
    'fixtures':fixturesMaterial(own),
    'borough letter':own.material({map:plate(ctx,makeLetter),name:'Island front windows'}),
    'borough fresco':paintFresco(own)
  }
}

function islandAir(chunk,air) {
  if (!air) return chunk
  if (!chunk) return air
  if (!chunk.includes(aerial)) throw new Error('A street floor program has its own air without the city\'s under it')
  return chunk.split(aerial).join(air)
}
