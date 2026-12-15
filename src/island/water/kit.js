// Shared tools for the island's crossings and harbour pieces: a local
// frame along a straight crossing, collision records in the game's form,
// and the stone and steel colours of the city's painted bridges.
//
// A piece is plain data until it is mounted: {near, far} batches of
// coloured triangles, a list of strokes (cables, rails, lamps) and a list
// of solids, so it can be built and checked without a renderer.
import {Matrix4,Vector3} from 'three'
import {Batch,rng} from '../../world/batch.js'

export {Batch,rng}

// The street the game stands on and the water, as the island has them.
export const STREET = -19.2, WATER = -22.2

// The painted palette of the city's crossings.
export const ink = 0x302d41, umber = 0x614553
export const granite = {color:0x87675e,kind:'stone'}
export const ashlar = {color:0x9c7a68,kind:'stone'}
export const shadow = {color:0x5e4651,kind:'stone',ao:.8}
export const steel = {color:0x795659,kind:'iron'}
export const dark = {color:0x48394a,kind:'iron'}
export const slate = {color:0x5a6472,kind:'iron'}
export const asphalt = {color:0x484457,kind:'asphalt',ao:.74}
export const planks = {color:0x805143,kind:'wood'}
export const lamp = {color:0xffbb72,kind:'light',glow:-1.5}
export const warm = 0xffc67a, amber = 0xffac64, red = 0xff5a3a

// A straight crossing: chainage s runs along the axis from its origin,
// across is to the right of travel, y is the game's height. dir is the
// axis on the map, [x, z], of any length.
export function crossing(origin,dir) {
  const len = Math.hypot(dir[0],dir[1]), ax = dir[0]/len, az = dir[1]/len
  const yaw = Math.atan2(ax,az)
  const frame = new Matrix4().makeRotationY(yaw).setPosition(origin[0],0,origin[1])
  // Local +x across, +z along: world = origin + across*(az,-ax) + s*(ax,az).
  const world = (across,y,s) => [origin[0]+across*az+s*ax,y,origin[1]-across*ax+s*az]
  return {origin,yaw,frame,ax,az,world}
}

// Collision records, as ctx.solid takes them. Boxes in a crossing's frame
// turn with it; ramps rise along their run.
export class Solids {
  constructor(frame) { this.list = []; this.frame = frame }
  // A box centred at (across, y, s) in the frame: w across, h up, d along.
  box(f,across,y,s,w,h,d,{tag='bridge',grip=true,roof=true,camera=true,yaw=0}={}) {
    const [x,,z] = f.world(across,0,s)
    this.list.push({x,y,z,w,h,d,yaw:f.yaw+yaw,slope:0,tag,grip,roof,camera})
  }
  // A beam from a to b, both [across, y, s] in the frame, as a sloping box
  // of the given width and thickness: a deck to land on, a cable to hold.
  beam(f,a,b,w,h,{tag='bridge',grip=true,roof=true,camera=true}={}) {
    const da = b[0]-a[0], ds = b[2]-a[2], run = Math.hypot(da,ds)
    if (run < .01) return
    const [x,,z] = f.world((a[0]+b[0])/2,0,(a[2]+b[2])/2)
    const yaw = f.yaw+Math.atan2(da,ds)
    // A hair longer than the run, so consecutive beams leave no seam.
    this.list.push({x,y:(a[1]+b[1])/2,z,w,h,d:run+.1,yaw,slope:(b[1]-a[1])/run,tag,grip,roof,camera})
  }
  // A world-space box.
  plain(x,y,z,w,h,d,{tag='building',grip=true,roof=true,camera=true,yaw=0}={}) {
    this.list.push({x,y,z,w,h,d,yaw,slope:0,tag,grip,roof,camera})
  }
}

// The top of a solid at a world point, or -Infinity off it: the same
// rule the game's movement uses, for tests and placement checks.
export function topAt(s,x,z) {
  const c = Math.cos(s.yaw), q = Math.sin(s.yaw)
  const dx = x-s.x, dz = z-s.z
  const u = dx*c-dz*q, v = dx*q+dz*c
  if (Math.abs(u) > s.w/2 || Math.abs(v) > s.d/2) return -Infinity
  return s.y+s.h/2+(s.slope||0)*v
}

// A stroke: a cable or rail from a to b (world points), or a lamp at a.
export class Strokes {
  constructor() { this.list = [] }
  line(a,b,width,color,opacity=1,sheen=0,endColor=color) {
    this.list.push({a,b,color,endColor,spec:[width/2,opacity,sheen ? 1 : 0,sheen]})
  }
  // A car's lamp running from a to b and round again, its run lifted by
  // rise metres at the middle (under 400), at speed metres a second.
  glide(a,b,radius,color,{rise=0,speed=14,seed=0}={}) {
    const length = Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const rate = Math.max(1,Math.round(speed/length*1e5)), phase = (seed*.6180339)%1*.998
    this.list.push({a,b,color,endColor:color,spec:[radius,.95,4+Math.max(0,rise)/400,rate+phase]})
  }
  // A lamp: brightness rises at night; phase set makes it blink.
  bulb(p,radius,color,brightness=1,phase=null) {
    this.list.push({a:p,b:p,color,endColor:color,spec:[radius,brightness,phase == null ? 2 : 3,phase ?? 0]})
  }
}

// Points along a hanging cable from p to q (each [across, y, s]) that
// sags to the low point y0 at fraction t0 of the run, as a parabola in
// two halves meeting there.
export function sag(p,q,low,t0=.5) {
  return t => {
    const across = p[0]+(q[0]-p[0])*t, s = p[2]+(q[2]-p[2])*t
    const y = t < t0 ? low+(p[1]-low)*((t0-t)/t0)**2 : low+(q[1]-low)*((t-t0)/(1-t0))**2
    return [across,y,s]
  }
}

// A pointed (lancet) arch: the points of its intrado from springing to
// springing, [x, y] with x across and y up from the springing, for an
// opening of the given width whose crown stands rise above it.
export function lancet(width,rise,steps=8) {
  const h = width/2, r = (rise*rise+h*h)/(2*h), c = r-h
  const end = Math.PI-Math.acos(Math.min(1,c/r))
  const left = []
  for (let i = 0; i <= steps; i++) {
    const t = Math.PI+(end-Math.PI)*i/steps
    left.push([i === steps ? 0 : -h+r+r*Math.cos(t),i === steps ? rise : r*Math.sin(t)])
  }
  return left.concat(left.slice(0,-1).reverse().map(([x,y]) => [-x,y]))
}

const P = new Vector3()
export const apply = (m,p) => P.set(p[0],p[1],p[2]).applyMatrix4(m).toArray()

// Two streams of traffic along a deck: white lamps coming, red going.
// runs: [[s0, s1, rise]] where the deck is straight or a parabola rising
// rise metres at the middle; y(s) the deck; lanes at +-lane across.
export function traffic(strokes,f,y,runs,{lane=4.5,gap=36,seed=1}={}) {
  let k = seed
  for (const [s0,s1,rise=0] of runs) {
    const n = Math.max(1,Math.round(Math.abs(s1-s0)/gap))
    for (const [side,color,from,to] of [[1,0xff5a40,s0,s1],[-1,0xfff0d0,s1,s0]]) for (let i = 0; i < n; i++) {
      const a = f.world(side*lane,y(from)+.9,from), b = f.world(side*lane,y(to)+.9,to)
      strokes.glide(a,b,.34,color,{rise,speed:12+4*((k*.37)%1),seed:k++})
    }
  }
}
