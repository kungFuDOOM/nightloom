// The tops of the island's towers, from the old city's high roofs
// (world/uptown/beacons.js): pavilions, lanterns, fans, receivers, sails
// and cupolas, each with its colliders. That code picks a roof by the
// city block it stands on and only crowns roofs above 180 m; an island
// tower is handed to it as a copy that borrows one of those blocks' names
// and stands a kilometre higher, and the drawing is lowered back onto the
// real roof. So the island's towers wear the city's twelve crowns in turn.
import {highRoofs} from '../../world/uptown/beacons.js'
import {massing,frame} from './massing.js'
import {SMALL} from '../classify.js'

// Which buildings the facades dress (the rest stay plain blocks).
export const dressed = (b,family) => b.height >= 7.5 && b.area >= 60 && family !== undefined

// The blocks, with the narrowest roof each crown fits on (most fit any).
const blocks = [[-1,4,15],[-1,5,31],[0,5,31],[0,6,16],[1,5,12],[1,6,18],[2,4,15],[2,5,23],[2,6,23],[3,3,22],[3,4,22],[3,6,12]]
const LIFT = 1000

// Whether a top lot takes a crown: a tall, finished roof; by the
// building's real height (r.lift: how much taller it is built, style.js),
// so the island crowns as many as the city would however tall it stands:
// the prewar hotels and apartment towers from 52 m, the office and glass
// towers from 95 m, and one in three of them from 38 m.
export function crowned(r,street) {
  const tall = (r.top-street)/(r.lift ?? 1)
  if (!r.free || r.low || Math.min(r.w,r.d) < 12) return false
  if (r.type === 'deco' || r.type === 'suite') return tall >= 52
  return (r.type === 'office' || r.type === 'glass') && (tall >= 95 || tall >= 38 && r.key%3 === 0)
}

// How many crowns have been drawn (for checks).
export const drawn = {count:0}

export function crown(kit,r) {
  drawn.count++
  const fit = blocks.filter(b => b[2] <= Math.min(r.w,r.d))
  const [k,n] = fit[r.key%fit.length]
  kit.lift = -LIFT
  // Seen across the city: the crown's middle-distance parts are drawn as
  // far as the tower itself, its finer ones from the middle distance.
  kit.far = range => range >= 200 ? Infinity : range*1.7
  try {
    highRoofs([{...r,k,n,top:r.top+LIFT}],kit,kit.ctx)
  } finally {
    kit.lift = 0
    kit.far = 1
  }
}

// Whether a building's top tier wears a crown, from the building and its
// style alone (as the facades decide it), for anything else that dresses
// roofs: the crown takes the whole of that roof.
export function crownSite(b,st) {
  const tiers = massing(b,st)
  const f = frame(tiers.at(-1).rings[0])
  const fill = tiers.length > 1 ? 1 : f.fill
  const top = {free:true,low:fill < .78,top:b.height,w:f.u1-f.u0,d:f.v1-f.v0,type:st.type,key:(b.id >>> 5)%1000003+11,lift:st.lift}
  return dressed(b,b.family) && b.family !== SMALL && crowned(top,0)
}
