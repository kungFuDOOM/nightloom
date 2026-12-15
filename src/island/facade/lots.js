// An island building as the city's lots: one lot a tier (the street wall,
// then each setback), in the building's own turned frame so its main walls
// run along the axes. A lot's faces are the footprint's own edges, so the
// relief, shopfronts and fittings follow the true outline; party walls
// are faces without windows or shops.
import {area,reverse} from '../polygon.js'
import {PARTY} from '../format.js'

const sides = [['+z',0,1],['-z',0,-1],['+x',1,0],['-x',-1,0]]
const hex = c => Math.round(c[0]*255) << 16 | Math.round(c[1]*255) << 8 | Math.round(c[2]*255)

// The building's frame: centre and yaw (as Batch.push), and a ring into it.
export function turned(ring,yaw) {
  const c = Math.cos(yaw), s = Math.sin(yaw)
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity
  for (let i = 0; i < ring.length; i += 2) {
    const u = ring[i]*c-ring[i+1]*s, v = ring[i]*s+ring[i+1]*c
    u0 = Math.min(u0,u); u1 = Math.max(u1,u); v0 = Math.min(v0,v); v1 = Math.max(v1,v)
  }
  const uc = (u0+u1)/2, vc = (v0+v1)/2
  const frame = {yaw,x:uc*c+vc*s,z:-uc*s+vc*c}
  frame.local = r => {
    const out = new Array(r.length)
    for (let i = 0; i < r.length; i += 2) {
      out[i] = r[i]*c-r[i+1]*s-uc
      out[i+1] = r[i]*s+r[i+1]*c-vc
    }
    return out
  }
  return frame
}

// lot fields as the city's plan makes them: see world/uptown/plan.js.
export function lot({ring,edges,covers,gaps,base,top,ground,type,district,color,key,seed,free,serial,coat,kind}) {
  if (area(ring) < 0) {
    ring = reverse(ring)
    // Edge k ran from point k to k+1; reversed, it runs between n-2-k and n-1-k.
    const turn = list => { const n = list.length; return Array.from({length:n},(_,k) => list[(2*n-2-k)%n]) }
    if (edges) edges = turn(edges)
    if (covers) covers = turn(covers)
    if (gaps) gaps = turn(gaps)
  }
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
  for (let i = 0; i < ring.length; i += 2) {
    x0 = Math.min(x0,ring[i]); x1 = Math.max(x1,ring[i]); z0 = Math.min(z0,ring[i+1]); z1 = Math.max(z1,ring[i+1])
  }
  const r = {k:1000+serial,n:1000,district,x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0,top,base,type,key,seed,ground,
    color:hex(color),free,low:false,faces:[]}
  const n = ring.length/2
  for (let k = 0; k < n; k++) {
    const q = (k+1)%n
    const ax = ring[2*k], az = ring[2*k+1], bx = ring[2*q], bz = ring[2*q+1]
    const width = Math.hypot(bx-ax,bz-az)
    if (width < .4) continue
    // Snap near-axis normals: the generators test nx and nz for zero.
    const snap = v => Math.abs(v) < .006 ? 0 : Math.abs(v) > .99998 ? Math.sign(v) : v
    const nx = snap((bz-az)/width), nz = snap(-(bx-ax)/width)
    const party = !!(edges && edges[k] & PARTY)
    // The nearest of the four plan directions names the face.
    const [dir] = sides.reduce((best,s) => s[1]*nx+s[2]*nz > best[1]*nx+best[2]*nz ? s : best)
    r.faces.push({r,x:(ax+bx)/2,z:(az+bz)/2,nx,nz,dir,yaw:Math.atan2(nx,nz),width,seed:seed+k*14431,
      street:ground && !party && width >= 4,gap:gaps ? gaps[k] : Infinity,blank:party,flat:width < 3,cover:covers ? covers[k] : -1,
      // Shopfronts arrive within the middle distance (their pictures too).
      range:300,coat,kind})
  }
  return r
}
