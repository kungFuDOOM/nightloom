// The light volume over the island. The city's volume of lamp glow in the
// air (render/radiance.js) spans about two kilometres round a fixed
// centre, finest near it; the island is twenty long. Here every glow the
// island throws is kept, and the volume follows the player: when they go
// far from its centre it is emptied, centred on them and painted again,
// and glow from tiles that arrive later is sent as it comes.
import {Vector2} from 'three'

// How far the player goes from the centre before the volume follows
// (metres), the least time between two sends of the volume (seconds), and
// how long a frame may spend painting it again (milliseconds).
export const FOLLOW = {reach:200,every:1,paint:1.5}
// The volume's reach round its centre (metres): the coarse cells end here.
const SPAN = {x:1044,z:1444}

// A plain list of glows: x y z radius colour power, six numbers each.
export function glowList() {
  let data = new Float64Array(6*256), n = 0
  return {
    add(x,y,z,r,color,power) {
      if (n+6 > data.length) {
        const next = new Float64Array(data.length*2)
        next.set(data)
        data = next
      }
      data.set([x,y,z,r,color,power],n)
      n += 6
    },
    // The glows that reach the box round (cx, cz).
    *near(cx,cz,sx = SPAN.x,sz = SPAN.z) {
      for (let i = 0; i < n; i += 6) {
        const r = data[i+3]
        if (Math.abs(data[i]-cx) < sx+r && Math.abs(data[i+2]-cz) < sz+r) yield data.subarray(i,i+6)
      }
    },
    get size() { return n/6 }
  }
}

export function followGlow(ctx,{reach = FOLLOW.reach,every = FOLLOW.every,paint = FOLLOW.paint} = {}) {
  const map = ctx.u?.boroughLight?.value
  if (!ctx.glow || !ctx.glowCentre || !ctx.lightOrigin || !map) return null
  // The volume's data stays on the page to be painted again.
  map.userData.dynamic = true
  const throwGlow = ctx.glow, list = glowList()
  const centre = {x:12,z:84}
  const origin = {value:new Vector2(centre.x,centre.z)}
  ctx.lightOrigin(origin)
  let dirty = false, moved = false, sent = -Infinity, frames = 0
  // The glows still to be painted after a move: until they all are, the
  // card keeps the volume as it was, round its old centre.
  let painting = null
  ctx.glow = (x,y,z,r,color,power = 1) => {
    if (!Number.isFinite(x+y+z+r+power) || r <= 0 || power <= 0) return
    list.add(x,y,z,r,color,power)
    // A glow that comes while the volume is painted again is painted in its turn.
    if (!painting && Math.abs(x-centre.x) < SPAN.x+r && Math.abs(z-centre.z) < SPAN.z+r) {
      throwGlow(x,y,z,r,color,power)
      dirty = true
    }
  }
  // Empty the volume, centre it on (x, z) and paint it again: a few glows
  // a frame (the whole of it is thousands of them, a stalled frame on a
  // phone), or all at once with `whole`.
  function move(x,z,whole = false) {
    centre.x = x; centre.z = z
    ctx.glowCentre(x,z)
    painting = list.near(x,z)
    if (whole) more(Infinity)
  }
  function more(ms) {
    const until = ms < Infinity ? performance.now()+ms : Infinity
    for (;;) {
      const g = painting.next().value
      if (!g) break
      throwGlow(g[0],g[1],g[2],g[3],g[4],g[5])
      if (performance.now() >= until) return
    }
    painting = null
    origin.value.set(centre.x,centre.z)
    moved = true
  }
  ctx.tick((t,dt,camera,p) => {
    if (!p) return
    if (!painting && Math.hypot(p.x-centre.x,p.z-centre.z) > reach) move(Math.round(p.x),Math.round(p.z))
    if (painting) more(paint)
    if (painting) return
    // A move is sent once it is painted, new glow at most once a second
    // (or every sixty frames, for a clock that stands still).
    frames++
    if (moved || dirty && (Math.abs(t-sent) >= every || frames >= 60)) {
      map.needsUpdate = true
      dirty = moved = false
      sent = t
      frames = 0
    }
  })
  return {centre,list,move}
}
