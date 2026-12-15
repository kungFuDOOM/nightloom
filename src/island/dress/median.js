// The avenue's median under the rail viaduct through East Harlem: a
// kerbed island between the two roadways, its columns standing on it, as
// the avenue's medians are, broken where the cross streets come through
// with room for their crosswalks. Its sheds are left out (anchors/
// median.js); the island runs the viaduct's whole length. build.js lays
// its paving and kerbs (plazas.js pave(), as the island's pavements), and
// the city's street lamps stand on it in the bents' column lines, one
// each side midway between two bents, the arms out over the roadways.
import {LINES} from '../anchors/lines-data.js'
import {TILE} from '../format.js'
import {ARM} from '../road/posts.js'
import {STREET,widthOf} from './streets.js'
import {pave} from '../plazas.js'

const V = LINES.find(l => l.name === 'avenue viaduct')
// The bents' columns stand .44 of the deck's width off its line (place.js).
export const COLUMNS = .44*15
// The island's half width where no roadway is found beside it, and the
// least it may have: its columns stand clear of its kerbs.
const WIDE = COLUMNS+1.6, LEAST = COLUMNS+.8
// Clear of a cross street: its half width and room for the crosswalk.
const CROSSWALK = 4

// The island's pieces for the viaduct's spans whose middle lies in the
// tile: [{ax,az,bx,bz (along the line), ux,uz, nx,nz (across), half:[left,
// right], cut:[at a, at b] (true where a cross street ends it), mid: the
// span's middle, midway between its two bents, when the piece holds it}].
export function medianPieces(t) {
  const x0 = t.i*TILE, z0 = t.j*TILE, p = V.points
  const roads = (t.streets ?? []).filter(s => s.kind === STREET && s.points.length >= 4)
  const pieces = []
  for (let k = 0; k+3 < p.length; k += 2) {
    const ax = p[k], az = p[k+1], bx = p[k+2], bz = p[k+3]
    const mx = (ax+bx)/2, mz = (az+bz)/2
    if (mx < x0 || mx >= x0+TILE || mz < z0 || mz >= z0+TILE) continue
    const L = Math.hypot(bx-ax,bz-az)
    if (L < 1) continue
    const ux = (bx-ax)/L, uz = (bz-az)/L, nx = uz, nz = -ux
    // Along and across the span, from a.
    const along = (x,z) => (x-ax)*ux+(z-az)*uz, across = (x,z) => (x-ax)*nx+(z-az)*nz
    // Out to the roadways' kerbs beside it, each side.
    const half = [Infinity,Infinity]
    const cuts = []
    for (const s of roads) {
      const q = s.points, w = widthOf(s)
      for (let m = 0; m+3 < q.length; m += 2) {
        const sx = q[m], sz = q[m+1], ex = q[m+2], ez = q[m+3], len = Math.hypot(ex-sx,ez-sz)
        if (len < .5) continue
        const dot = ((ex-sx)*ux+(ez-sz)*uz)/len
        const o0 = across(sx,sz), o1 = across(ex,ez), a0 = along(sx,sz), a1 = along(ex,ez)
        if (Math.abs(dot) > .95) {
          // A roadway running beside: over the span, and off the columns.
          if (Math.max(a0,a1) < 0 || Math.min(a0,a1) > L) continue
          const o = (o0+o1)/2, edge = Math.abs(o)-w/2-.2
          if (Math.abs(o) > COLUMNS && Math.abs(o) < 24) half[o > 0 ? 0 : 1] = Math.min(half[o > 0 ? 0 : 1],edge)
        } else if (Math.abs(dot) < .5) {
          // A street across: the part of it within the island's reach.
          const reach = 13
          if (Math.min(o0,o1) > reach || Math.max(o0,o1) < -reach) continue
          const f0 = o1 === o0 ? 0 : Math.max(0,Math.min(1,(-reach-o0)/(o1-o0)))
          const f1 = o1 === o0 ? 1 : Math.max(0,Math.min(1,(reach-o0)/(o1-o0)))
          const c0 = a0+(a1-a0)*Math.min(f0,f1), c1 = a0+(a1-a0)*Math.max(f0,f1)
          const r = w/2+CROSSWALK
          cuts.push([Math.min(c0,c1)-r,Math.max(c0,c1)+r])
        }
      }
    }
    for (let e = 0; e < 2; e++) half[e] = half[e] === Infinity ? WIDE : Math.max(LEAST,half[e])
    // The span less its cuts, as runs from u0 to u1.
    let runs = [[0,L,k === 0,k+4 >= p.length]]
    for (const [c0,c1] of cuts) {
      const next = []
      for (const [u0,u1,e0,e1] of runs) {
        if (c1 <= u0 || c0 >= u1) { next.push([u0,u1,e0,e1]); continue }
        if (c0 > u0) next.push([u0,c0,e0,true])
        if (c1 < u1) next.push([c1,u1,true,e1])
      }
      runs = next
    }
    for (const [u0,u1,e0,e1] of runs) {
      if (u1-u0 < 2) continue
      pieces.push({ax:ax+ux*u0,az:az+uz*u0,bx:ax+ux*u1,bz:az+uz*u1,ux,uz,nx,nz,half,cut:[e0,e1],
        mid:u0 < L/2-1.5 && u1 > L/2+1.5 ? [mx,mz] : null})
    }
  }
  return pieces
}

// The island's paving and kerbs, as the pavements' (plazas.js pave()): a
// strip each side of the line, its kerb on the roadway's side, and a kerb
// across each end a cross street makes.
export function paveMedian(layer,pieces,y) {
  const strips = []
  for (const q of pieces) {
    for (const [e,side] of [[0,1],[1,-1]]) {
      // Laid inward from the kerb: n points back to the line.
      strips.push({x0:q.ax,z0:q.az,x1:q.bx,z1:q.bz,nx:-side*q.nx,nz:-side*q.nz,from:-q.half[e],to:0})
    }
    for (const [end,x,z,dir] of [[0,q.ax,q.az,1],[1,q.bx,q.bz,-1]]) {
      if (!q.cut[end]) continue
      strips.push({x0:x+q.nx*q.half[0],z0:z+q.nz*q.half[0],x1:x-q.nx*q.half[1],z1:z-q.nz*q.half[1],
        nx:dir*q.ux,nz:dir*q.uz,from:0,to:.3})
    }
  }
  pave(layer,strips,y)
}

// The lamps, midway between two bents in each column line, where the
// island stands there.
export function lightMedian(pieces,y,rnd,out,shapes) {
  for (const q of pieces) {
    if (!q.mid) continue
    for (const side of [1,-1]) {
      const x = q.mid[0]+side*q.nx*COLUMNS, z = q.mid[1]+side*q.nz*COLUMNS
      // The arm out over the roadway: the lamp's n points back to the line.
      const nx = -side*q.nx, nz = -side*q.nz
      const size = .95+.1*rnd()
      out.lamp.push(x,y,z,Math.atan2(nz,-nx),size,size,size,rnd())
      shapes.push(x,y+4.3*size,z,.3,8.6*size,.3,0,.15)
      shapes.push(x-nx*ARM*size/2,y+8.5*size,z-nz*ARM*size/2,.3,.3,ARM*size,Math.atan2(nx,nz),0)
      const r = 6.5+rnd()*1.5
      out.pool.push(x-nx*ARM*size,y+.06,z-nz*ARM*size,rnd()*6.283,r,1,r,rnd())
    }
  }
}
