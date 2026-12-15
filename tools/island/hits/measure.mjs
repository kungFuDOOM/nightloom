// Parity between what the island draws and what it collides with, as pure
// geometry: no renderer, no game. Two sets are compared:
//
//   drawn     triangles (and cables, as round segments) with an owner each
//   colliders the game's solids: oriented boxes, cylinders and ramps, as
//             the movement code reads them ([x,y,z,w,h,d,yaw,r,slope])
//
// Both directions are sampled on a fixed grid of points per square metre:
//   uncovered  a drawn surface with no collider surface within the tolerance
//              (the player would sink into it, run through it, or find no
//              wall to run or edge to swing from)
//   buried     a drawn surface deeper than the tolerance inside a collider
//              (something solid stands in front of what is drawn)
//   phantom    an exposed collider surface with no drawn surface within the
//              tolerance (an invisible wall, a floating box, a roof above the
//              drawn roof)
// Each sample carries its share of area, so the totals are square metres.

const clamp = (x,a,b) => x < a ? a : x > b ? b : x

// A collider as the movement code prepares it, with its owner.
export function collider(c,owner = '',object = -1) {
  const a = Array.isArray(c) || ArrayBuffer.isView(c)
  const s = a ? {x:c[0],y:c[1],z:c[2],w:c[3],h:c[4],d:c[5],yaw:c[6] || 0,r:c[7] || 0,slope:c[8] || 0}
    : {x:c.x,y:c.y,z:c.z,w:c.w ?? 2*(c.r || 0),h:c.h,d:c.d ?? 2*(c.r || 0),yaw:c.yaw || 0,r:c.r || 0,slope:c.slope || 0}
  s.owner = owner
  s.object = object
  s.tag = a ? 'building' : c.tag ?? 'building'
  s.grip = a ? true : c.grip !== false
  s.cos = Math.cos(s.yaw)
  s.sin = Math.sin(s.yaw)
  const ca = Math.abs(s.cos), sa = Math.abs(s.sin)
  const rx = s.r || (ca*s.w+sa*s.d)/2, rz = s.r || (sa*s.w+ca*s.d)/2
  const rise = Math.abs(s.slope)*s.d/2
  s.minX = s.x-rx; s.maxX = s.x+rx; s.minZ = s.z-rz; s.maxZ = s.z+rz
  s.minY = s.y-s.h/2-rise; s.maxY = s.y+s.h/2+rise
  return s
}

// Signed distance from a point to one collider: negative inside.
export function distance(s,x,y,z) {
  const dx = x-s.x, dz = z-s.z
  if (s.r) {
    const qx = Math.hypot(dx,dz)-s.r, qy = Math.abs(y-s.y)-s.h/2
    return Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)
  }
  // Local frame as the movement code turns it.
  const u = dx*s.cos-dz*s.sin, v = dx*s.sin+dz*s.cos
  let cy = s.y
  let k = 1
  if (s.slope) {
    cy += s.slope*clamp(v,-s.d/2,s.d/2)
    k = 1/Math.sqrt(1+s.slope*s.slope)
  }
  const qx = Math.abs(u)-s.w/2, qz = Math.abs(v)-s.d/2, qy = (Math.abs(y-cy)-s.h/2)*k
  const ox = Math.max(qx,0), oy = Math.max(qy,0), oz = Math.max(qz,0)
  return Math.sqrt(ox*ox+oy*oy+oz*oz)+Math.min(Math.max(qx,qy,qz),0)
}

// A grid of colliders over x,z for nearest queries.
export class Colliders {
  constructor(list,cell = 8) {
    this.list = list
    this.cell = cell
    this.grid = new Map()
    list.forEach((s,k) => {
      const i0 = Math.floor(s.minX/cell), i1 = Math.floor(s.maxX/cell), j0 = Math.floor(s.minZ/cell), j1 = Math.floor(s.maxZ/cell)
      if ((i1-i0+1)*(j1-j0+1) > 4096) { (this.large ??= []).push(k); return }
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const key = i*65536+j
        let b = this.grid.get(key)
        if (!b) this.grid.set(key,b = [])
        b.push(k)
      }
    })
    this.stamp = new Uint32Array(list.length)
    this.serial = 0
  }
  // Calls fn(collider, index) once for each collider whose box comes
  // within reach of the point.
  near(x,y,z,reach,fn) {
    const c = this.cell, serial = ++this.serial
    const i0 = Math.floor((x-reach)/c), i1 = Math.floor((x+reach)/c), j0 = Math.floor((z-reach)/c), j1 = Math.floor((z+reach)/c)
    const visit = k => {
      if (this.stamp[k] === serial) return
      this.stamp[k] = serial
      const s = this.list[k]
      if (x < s.minX-reach || x > s.maxX+reach || z < s.minZ-reach || z > s.maxZ+reach || y < s.minY-reach || y > s.maxY+reach) return
      fn(s,k)
    }
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const b = this.grid.get(i*65536+j)
      if (b) for (const k of b) visit(k)
    }
    if (this.large) for (const k of this.large) visit(k)
  }
  // The signed distance to their union, clamped to reach; skip leaves one out.
  // Also returns which collider is nearest, in this.nearest.
  sdf(x,y,z,reach = 2,skip = -1) {
    let best = reach
    this.nearest = -1
    this.near(x,y,z,reach,(s,k) => {
      if (k === skip) return
      const d = distance(s,x,y,z)
      if (d < best) { best = d; this.nearest = k }
    })
    return best
  }
}

// Squared distance from a point to a triangle (Ericson's closest point).
export function triangle2(p,a,b,c) {
  const abx = b[0]-a[0], aby = b[1]-a[1], abz = b[2]-a[2]
  const acx = c[0]-a[0], acy = c[1]-a[1], acz = c[2]-a[2]
  const apx = p[0]-a[0], apy = p[1]-a[1], apz = p[2]-a[2]
  const d1 = abx*apx+aby*apy+abz*apz, d2 = acx*apx+acy*apy+acz*apz
  let x, y, z
  if (d1 <= 0 && d2 <= 0) { x = a[0]; y = a[1]; z = a[2] } else {
    const bpx = p[0]-b[0], bpy = p[1]-b[1], bpz = p[2]-b[2]
    const d3 = abx*bpx+aby*bpy+abz*bpz, d4 = acx*bpx+acy*bpy+acz*bpz
    if (d3 >= 0 && d4 <= d3) { x = b[0]; y = b[1]; z = b[2] } else {
      const vc = d1*d4-d3*d2
      if (vc <= 0 && d1 >= 0 && d3 <= 0) {
        const v = d1/(d1-d3); x = a[0]+v*abx; y = a[1]+v*aby; z = a[2]+v*abz
      } else {
        const cpx = p[0]-c[0], cpy = p[1]-c[1], cpz = p[2]-c[2]
        const d5 = abx*cpx+aby*cpy+abz*cpz, d6 = acx*cpx+acy*cpy+acz*cpz
        if (d6 >= 0 && d5 <= d6) { x = c[0]; y = c[1]; z = c[2] } else {
          const vb = d5*d2-d1*d6
          if (vb <= 0 && d2 >= 0 && d6 <= 0) {
            const w = d2/(d2-d6); x = a[0]+w*acx; y = a[1]+w*acy; z = a[2]+w*acz
          } else {
            const va = d3*d6-d5*d4
            if (va <= 0 && d4-d3 >= 0 && d5-d6 >= 0) {
              const w = (d4-d3)/((d4-d3)+(d5-d6))
              x = b[0]+w*(c[0]-b[0]); y = b[1]+w*(c[1]-b[1]); z = b[2]+w*(c[2]-b[2])
            } else {
              const denom = 1/(va+vb+vc), v = vb*denom, w = vc*denom
              x = a[0]+abx*v+acx*w; y = a[1]+aby*v+acy*w; z = a[2]+abz*v+acz*w
            }
          }
        }
      }
    }
  }
  return (p[0]-x)**2+(p[1]-y)**2+(p[2]-z)**2
}

// Squared distance from a point to a segment.
function segment2(p,a,b) {
  const dx = b[0]-a[0], dy = b[1]-a[1], dz = b[2]-a[2]
  const len = dx*dx+dy*dy+dz*dz
  const t = len ? clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy+(p[2]-a[2])*dz)/len,0,1) : 0
  return (p[0]-a[0]-t*dx)**2+(p[1]-a[1]-t*dy)**2+(p[2]-a[2]-t*dz)**2
}

// The drawn set: triangles as 9 floats each and round segments (cables)
// as 7 floats each (a, b, radius), with an owner index for each, in a grid
// over x,z.
export class Drawn {
  constructor(cell = 2) {
    this.cell = cell
    this.tris = []
    this.owner = []
    this.segs = []
    this.segOwner = []
    this.grid = null
  }
  // pos: flat x,y,z per vertex; index: triangle indices or null; m: a
  // column-major 4x4 matrix or null.
  add(pos,index,owner,m = null,filter = null) {
    const n = index ? index.length : pos.length/3
    const v = k => {
      const x = pos[3*k], y = pos[3*k+1], z = pos[3*k+2]
      if (!m) return [x,y,z]
      return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]]
    }
    for (let t = 0; t+2 < n; t += 3) {
      const a = v(index ? index[t] : t), b = v(index ? index[t+1] : t+1), c = v(index ? index[t+2] : t+2)
      if (filter && !filter(a,b,c)) continue
      this.tris.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2])
      this.owner.push(owner)
    }
  }
  cable(a,b,radius,owner) {
    this.segs.push(a[0],a[1],a[2],b[0],b[1],b[2],radius)
    this.segOwner.push(owner)
  }
  get count() { return this.owner.length }
  // clip: [x0,z0,x1,z1], the only part of the plan queries will ask about.
  index(clip = null) {
    const c = this.cell, grid = this.grid = new Map(), T = this.tris
    const [a0,b0,a1,b1] = clip ? clip.map(v => Math.floor(v/c)) : [-Infinity,-Infinity,Infinity,Infinity]
    const put = (i0,i1,j0,j1,k) => {
      i0 = Math.max(i0,a0); i1 = Math.min(i1,a1); j0 = Math.max(j0,b0); j1 = Math.min(j1,b1)
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const key = i*65536+j
        let b = grid.get(key)
        if (!b) grid.set(key,b = [])
        b.push(k)
      }
    }
    for (let k = 0; k < this.owner.length; k++) {
      const o = 9*k
      const x0 = Math.min(T[o],T[o+3],T[o+6]), x1 = Math.max(T[o],T[o+3],T[o+6])
      const z0 = Math.min(T[o+2],T[o+5],T[o+8]), z1 = Math.max(T[o+2],T[o+5],T[o+8])
      put(Math.floor(x0/c),Math.floor(x1/c),Math.floor(z0/c),Math.floor(z1/c),k)
    }
    const S = this.segs
    for (let k = 0; k < this.segOwner.length; k++) {
      const o = 7*k, r = S[o+6]
      put(Math.floor((Math.min(S[o],S[o+3])-r)/c),Math.floor((Math.max(S[o],S[o+3])+r)/c),
        Math.floor((Math.min(S[o+2],S[o+5])-r)/c),Math.floor((Math.max(S[o+2],S[o+5])+r)/c),-1-k)
    }
    this.stamp = new Uint32Array(this.owner.length+this.segOwner.length)
    this.serial = 0
    return this
  }
  // Whether the point is shut inside what is drawn: rays from it straight
  // up, east and west each cross the drawn surfaces an odd number of times
  // (surfaces met at the same distance counted once). A closed shell hides
  // what is inside it; a shell open below (a tier on the one under it)
  // does not hide what stands under its edge, which the side rays see.
  enclosed(x,y,z) {
    x += 1.3e-3; y += .9e-3; z += .7e-3
    return this.ray(x,y,z,1,0) && this.ray(x,y,z,0,1) && this.ray(x,y,z,0,-1)
  }
  // Odd crossings along a ray: axis 1 up (+y), axis 0 along x by sign.
  ray(x,y,z,axis,sign,reach = 240) {
    if (!this.grid) this.index()
    const c = this.cell, T = this.tris, hits = [], serial = ++this.serial
    const i0 = Math.floor(x/c), j = Math.floor(z/c)
    const steps = axis ? 0 : Math.ceil(reach/c)
    for (let n = 0; n <= steps; n++) {
      const bucket = this.grid.get((i0+sign*n)*65536+j)
      if (!bucket) continue
      for (const k of bucket) {
        if (k < 0 || this.stamp[k] === serial) continue
        this.stamp[k] = serial
        const o = 9*k
        // Project on the plane across the ray: (x, z) for up, (y, z) along x.
        const p = axis ? 0 : 1
        const ap = T[o+p], az = T[o+2], bp = T[o+3+p], bz = T[o+5], cp = T[o+6+p], cz = T[o+8]
        const q = axis ? x : y
        const det = (bp-ap)*(cz-az)-(cp-ap)*(bz-az)
        if (Math.abs(det) < 1e-9) continue
        const u = ((q-ap)*(cz-az)-(cp-ap)*(z-az))/det, v = ((bp-ap)*(z-az)-(q-ap)*(bz-az))/det
        if (u < 0 || v < 0 || u+v > 1) continue
        const a = axis ? 1 : 0
        const h = T[o+a]+u*(T[o+3+a]-T[o+a])+v*(T[o+6+a]-T[o+a])
        const d = axis ? h-y : sign*(h-x)
        if (d > 0) hits.push(d)
      }
    }
    hits.sort((a,b) => a-b)
    let n = 0
    for (let i = 0; i < hits.length; i++) if (!i || hits[i]-hits[i-1] > .01) n++
    return n%2 === 1
  }
  // The heights at which a vertical line through x, z meets what is drawn,
  // lowest first (hits within a centimetre counted once).
  column(x,z) {
    if (!this.grid) this.index()
    x += 1.3e-3; z += .7e-3
    const c = this.cell, T = this.tris, out = []
    const bucket = this.grid.get(Math.floor(x/c)*65536+Math.floor(z/c))
    for (const k of bucket ?? []) {
      if (k < 0) continue
      const o = 9*k
      const ax = T[o], az = T[o+2], bx = T[o+3], bz = T[o+5], cx = T[o+6], cz = T[o+8]
      const det = (bx-ax)*(cz-az)-(cx-ax)*(bz-az)
      if (Math.abs(det) < 1e-9) continue
      const u = ((x-ax)*(cz-az)-(cx-ax)*(z-az))/det, v = ((bx-ax)*(z-az)-(x-ax)*(bz-az))/det
      if (u < 0 || v < 0 || u+v > 1) continue
      out.push(T[o+1]+u*(T[o+4]-T[o+1])+v*(T[o+7]-T[o+1]))
    }
    out.sort((a,b) => a-b)
    return out.filter((h,i) => !i || h-out[i-1] > .01)
  }
  // Whether anything drawn comes within reach of the point.
  within(x,y,z,reach) {
    if (!this.grid) this.index()
    const c = this.cell, T = this.tris, S = this.segs, r2 = reach*reach, serial = ++this.serial
    const p = [x,y,z], a = [0,0,0], b = [0,0,0], d = [0,0,0]
    const i0 = Math.floor((x-reach)/c), i1 = Math.floor((x+reach)/c), j0 = Math.floor((z-reach)/c), j1 = Math.floor((z+reach)/c)
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const bucket = this.grid.get(i*65536+j)
      if (!bucket) continue
      for (const k of bucket) {
        const id = k >= 0 ? k : this.owner.length-1-k
        if (this.stamp[id] === serial) continue
        this.stamp[id] = serial
        if (k >= 0) {
          const o = 9*k
          if (y < Math.min(T[o+1],T[o+4],T[o+7])-reach || y > Math.max(T[o+1],T[o+4],T[o+7])+reach) continue
          a[0] = T[o]; a[1] = T[o+1]; a[2] = T[o+2]; b[0] = T[o+3]; b[1] = T[o+4]; b[2] = T[o+5]
          d[0] = T[o+6]; d[1] = T[o+7]; d[2] = T[o+8]
          if (triangle2(p,a,b,d) <= r2) return true
        } else {
          const o = 7*(-1-k), rr = reach+S[o+6]
          a[0] = S[o]; a[1] = S[o+1]; a[2] = S[o+2]; b[0] = S[o+3]; b[1] = S[o+4]; b[2] = S[o+5]
          if (segment2(p,a,b) <= rr*rr) return true
        }
      }
    }
    return false
  }
}

// A low-discrepancy point in the unit triangle (the R2 sequence, folded).
function r2(k) {
  let u = (.5+k*.7548776662466927)%1, v = (.5+k*.5698402909980532)%1
  if (u+v > 1) { u = 1-u; v = 1-v }
  return [u,v]
}

// Points over the drawn triangles, about one per `per` square metres, at
// least one a triangle: fn(x,y,z,nx,ny,nz,area,k). Cables: points along
// their axis, area their length times their girth.
export function sampleDrawn(drawn,per,fn) {
  const T = drawn.tris
  for (let k = 0; k < drawn.owner.length; k++) {
    const o = 9*k
    const ux = T[o+3]-T[o], uy = T[o+4]-T[o+1], uz = T[o+5]-T[o+2]
    const vx = T[o+6]-T[o], vy = T[o+7]-T[o+1], vz = T[o+8]-T[o+2]
    let nx = uy*vz-uz*vy, ny = uz*vx-ux*vz, nz = ux*vy-uy*vx
    const len = Math.hypot(nx,ny,nz)
    if (len < 1e-9) continue
    const area = len/2
    nx /= len; ny /= len; nz /= len
    const n = Math.max(1,Math.min(4000,Math.round(area/per)))
    for (let s = 0; s < n; s++) {
      const [a,b] = n === 1 ? [1/3,1/3] : r2(s)
      fn(T[o]+a*ux+b*vx,T[o+1]+a*uy+b*vy,T[o+2]+a*uz+b*vz,nx,ny,nz,area/n,k)
    }
  }
  const S = drawn.segs
  for (let k = 0; k < drawn.segOwner.length; k++) {
    const o = 7*k, len = Math.hypot(S[o+3]-S[o],S[o+4]-S[o+1],S[o+5]-S[o+2])
    const n = Math.max(1,Math.min(4000,Math.round(len/Math.max(per,1))))
    const area = len*2*Math.PI*Math.max(S[o+6],.05)
    for (let s = 0; s < n; s++) {
      const t = (s+.5)/n
      fn(S[o]+t*(S[o+3]-S[o]),S[o+1]+t*(S[o+4]-S[o+1]),S[o+2]+t*(S[o+5]-S[o+2]),0,0,0,area/n,-1-k)
    }
  }
}

// Points over a collider's faces, about one per `per` square metres:
// fn(x,y,z,nx,ny,nz,area,face) with face 'top', 'side' or 'under'.
export function sampleCollider(s,per,fn) {
  const step = Math.sqrt(per)
  const grid = (a,b,f) => {
    const na = Math.max(1,Math.min(400,Math.round(a/step))), nb = Math.max(1,Math.min(400,Math.round(b/step)))
    for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) f((i+.5)/na-.5,(j+.5)/nb-.5,a*b/(na*nb))
  }
  if (s.r) {
    const round = 2*Math.PI*s.r
    grid(round,s.h,(a,b,w) => {
      const t = (a+.5)*2*Math.PI, nx = Math.cos(t), nz = Math.sin(t)
      fn(s.x+nx*s.r,s.y+b*s.h,s.z+nz*s.r,nx,0,nz,w,'side')
    })
    grid(2*s.r,2*s.r,(a,b,w) => {
      const x = a*2*s.r, z = b*2*s.r
      if (x*x+z*z > s.r*s.r) return
      fn(s.x+x,s.y+s.h/2,s.z+z,0,1,0,w*4/Math.PI,'top')
      fn(s.x+x,s.y-s.h/2,s.z+z,0,-1,0,w*4/Math.PI,'under')
    })
    return
  }
  const c = s.cos, q = s.sin
  // Local (u, y, v) to world, local u along (c, -q), v along (q, c).
  const at = (u,y,v) => [s.x+u*c+v*q,s.y+y+(s.slope ? s.slope*v : 0),s.z-u*q+v*c]
  const emit = (p,nx,ny,nz,w,face) => fn(p[0],p[1],p[2],nx,ny,nz,w,face)
  const W = s.w, H = s.h, D = s.d
  const rise = Math.sqrt(1+s.slope*s.slope)
  grid(W,D*rise,(a,b,w) => {
    emit(at(a*W,H/2,b*D),0,1,0,w,'top')
    emit(at(a*W,-H/2,b*D),0,-1,0,w,'under')
  })
  grid(D*rise,H,(a,b,w) => {
    emit(at(W/2,b*H,a*D),c,0,-q,w,'side')
    emit(at(-W/2,b*H,a*D),-c,0,q,w,'side')
  })
  grid(W,H,(a,b,w) => {
    emit(at(a*W,b*H,D/2),q,0,c,w,'side')
    emit(at(a*W,b*H,-D/2),-q,0,-c,w,'side')
  })
}

// The orientation of a drawn surface by its normal.
export const facing = ny => ny > .7 ? 'top' : ny < -.7 ? 'under' : Math.abs(ny) < .35 ? 'side' : 'slant'
