// The island's own settings of the shared painting. The island is drawn
// by the city's surfaces, air and print; only what its size and its
// streets call for is set here, before anything is built or baked.
import {Vector3} from 'three'
import {followGlow} from './glow.js'
import {islandScatter} from './plan.js'

// The sun at another height above the horizon (degrees), on the same
// bearing, or (along) straight down the cross streets, which run along z,
// or (bearing, degrees) that far off the cross streets, on the sun's side.
export function raised(sun,degrees,along = false,bearing = null) {
  const h = Math.hypot(sun.x,sun.z) || 1
  let x = sun.x/h, z = sun.z/h
  if (along) bearing = 0
  if (Number.isFinite(bearing)) {
    const a = bearing*Math.PI/180
    x = (Math.sign(sun.x) || 1)*Math.sin(a)
    z = (Math.sign(sun.z) || -1)*Math.cos(a)
  }
  return new Vector3(x,Math.tan(degrees*Math.PI/180),z).normalize()
}
const height = v => Math.asin(Math.min(1,Math.abs(v.y)/v.length()))*180/Math.PI

// sun: the evening sun's height for the whole island (null: the city's own).
// shadowSun: the height the baked shadows are cast from while surfaces and
// sky keep the city's sun, so the tall walls let light down to the street;
// along: cast them straight down the cross streets, so the evening sun
// runs the length of each street between its walls, as it does twice a
// year on the real island.
// Forty-two degrees, eight off the cross streets: the evening comes down the
// side streets onto the walls that face it, from the cornices nearly to
// the shopfronts, as on the old city's low streets (between the island's
// taller walls a lower sun leaves the corners in shade), while the
// roadway keeps a low sun's shade (road.js). Straight down the streets
// (along) puts the walls edge-on to the shadow map and leaves them dark.
export const settings = {sun:null,shadowSun:42,along:false,bearing:8}

export function islandLook(ctx,{sun = settings.sun,shadowSun = settings.shadowSun,along = settings.along,
  bearing = settings.bearing} = {}) {
  const {u} = ctx
  let follow = true
  // A capture build can try others from the address (?isun=, ?ishadow=,
  // ?ialong=1), or keep the light volume where the city keeps it (?ifollow=0).
  if (typeof __CAPTURE__ !== 'undefined' && __CAPTURE__ && typeof location !== 'undefined') {
    const q = new URLSearchParams(location.search)
    if (q.has('isun')) sun = +q.get('isun')
    if (q.has('ishadow')) shadowSun = +q.get('ishadow')
    if (q.has('ialong')) along = q.get('ialong') === '1'
    if (q.has('ibear')) bearing = +q.get('ibear')
    follow = q.get('ifollow') !== '0'
  }
  // The lamps' glow in the air goes wherever the player goes, and the
  // night air over each district takes its own colours.
  if (follow) followGlow(ctx)
  islandScatter(ctx)
  if (Number.isFinite(sun)) u.sun.value.copy(raised(u.sun.value,sun))
  if (Number.isFinite(shadowSun) || along)
    u.shadowSun = {value:raised(u.sun.value,Number.isFinite(shadowSun) ? shadowSun : height(u.sun.value),along,bearing)}
}
