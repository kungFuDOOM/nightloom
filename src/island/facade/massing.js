// How a building's mass steps back as it rises. The footprint and the
// height come from the data; the steps are the city's rules of thumb:
// setback towers rise slender from a podium that fills the lot, prewar
// apartment and office blocks set their top storeys back behind a terrace,
// and many postwar towers stand on a podium of a few storeys. Every step
// leaves an open roof with its own parapet.
//
// Anything that dresses a roof should ask this for the top tier, so roof
// fittings stand on the roof there is.
import {area,grain,reverse} from '../polygon.js'
import {random} from '../style.js'
import {cornerLift} from '../scale.js'
import {PREWAR,SETBACK,MODERN,CIVIC,SUPERTALL} from '../classify.js'

// The footprint's own frame and extent: yaw, then the bounds in it.
export function frame(ring) {
  const yaw = -grain(ring), c = Math.cos(yaw), s = Math.sin(yaw)
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity
  for (let i = 0; i < ring.length; i += 2) {
    const u = ring[i]*c-ring[i+1]*s, v = ring[i]*s+ring[i+1]*c
    u0 = Math.min(u0,u); u1 = Math.max(u1,u); v0 = Math.min(v0,v); v1 = Math.max(v1,v)
  }
  const toWorld = (u,v) => [u*c+v*s,-u*s+v*c]
  return {yaw,u0,u1,v0,v1,toWorld,fill:Math.abs(area(ring))/((u1-u0)*(v1-v0) || 1)}
}

// The frame's box, moved in by du along and dv across.
export function rectangle(f,du,dv = du) {
  const {u0,u1,v0,v1,toWorld} = f
  const ring = [toWorld(u0+du,v0+dv),toWorld(u1-du,v0+dv),toWorld(u1-du,v1-dv),toWorld(u0+du,v1-dv)].flat()
  return area(ring) > 0 ? ring : reverse(ring)
}

// b: {id,height,real,family,rings,edges}; st: its style (style.js). Returns
// the tiers from the street up, [{rings,edges,height}], heights in metres
// above the street; the last is the roof. Which rule a block follows is read
// from its real height (as style.js reads its kind), the steps are measured
// on the built one.
export function massing(b,st) {
  const rings = b.rings, edges = b.edges, h = b.height, real = b.real ?? h
  const whole = [{rings,edges,height:h}]
  const f = frame(rings[0])
  const du = f.u1-f.u0, dv = f.v1-f.v0
  const long = Math.max(du,dv), short = Math.min(du,dv), along = du >= dv
  // Steps need a footprint close to its box, or the upper floors would
  // overhang its notches.
  if (!(f.fill > .72)) return whole
  const rnd = random(b.id*7+3)
  const storey = st.floor ?? 3.5
  const fam = b.family
  if (st.setback && short > 22) {
    // Inset on both axes, more on the long one, so the shaft rises slender.
    const tall = Math.min(1,Math.max(0,(h-80)/220))
    const inset = k => {
      const a = long*(.1+.12*tall)*k, c = short*(.09+.09*tall)*k
      return along ? [a,c] : [c,a]
    }
    const wall = Math.min(h*.4,30+rnd()*45), mid = h*(.55+.15*rnd())
    const tiers = [{rings,edges,height:wall},{rings:[rectangle(f,...inset(1))],height:mid}]
    if (short*(1-2*(.09+.09*tall)*2) > 10) tiers.push({rings:[rectangle(f,...inset(2))],height:h})
    else tiers[1].height = h
    return tiers
  }
  // Wedding cakes: setback-family blocks too low for the tower rule, and
  // the taller prewar and civic blocks, step their top storeys back.
  if ((fam === SETBACK || fam === PREWAR && real >= 26 || fam === CIVIC && real >= 21) && short > 16 && rnd() < (fam === SETBACK ? .9 : .6)) {
    const steps = real > 55 && short > 24 && rnd() < .6 ? 2 : 1
    // Where each step starts, from the top down, then how far in it goes.
    const breaks = []
    let top = h
    for (let k = 0; k < steps; k++) {
      top -= (2+Math.floor(rnd()*(k ? 4 : 3)))*storey
      breaks.unshift(top)
    }
    const tiers = [{rings,edges,height:breaks[0]}]
    let inset = 0
    breaks.forEach((_,k) => {
      inset += Math.min(short*.16,2.6+rnd()*2.4)
      tiers.push({rings:[rectangle(f,inset,inset)],height:breaks[k+1] ?? h})
    })
    if (breaks[0] < h*.55 || short-2*inset < 8) return whole
    return tiers
  }
  // Towers on podiums: a base of a few storeys that fills the lot, the
  // shaft set back from the street.
  if ((fam === MODERN && real >= 31 || fam === SUPERTALL) && short > 26 && rnd() < .5) {
    const base = storey*(3+Math.floor(rnd()*5))
    const a = Math.min(long*.2,4+rnd()*6), c = Math.min(short*.2,3+rnd()*5)
    if (short-2*c < 14) return whole
    return [{rings,edges,height:base},{rings:[along ? rectangle(f,a,c) : rectangle(f,c,a)],height:h}]
  }
  // The walk-up districts' raised avenue corners (scale.js) are the
  // elevator houses of the avenues: most set their top two or three
  // storeys back behind a terrace, the rest stand square to the roof.
  if (cornerLift(b.id) > 0 && short > 12 && rnd() < .6) {
    const top = h-(2+Math.floor(rnd()*2))*storey, inset = Math.min(short*.16,1.8+rnd()*1.4)
    if (top < h*.6 || short-2*inset < 8) return whole
    return [{rings,edges,height:top},{rings:[rectangle(f,inset,inset)],height:h}]
  }
  return whole
}
