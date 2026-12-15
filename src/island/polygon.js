// Plane geometry on footprints, shared by the data tools and the tile
// builder. A ring is a flat array [x0,z0,x1,z1,...] without the closing
// point. Rings are kept counter-clockwise seen from above (positive signed
// area in x,z), holes clockwise.

export function area(ring) {
  let s = 0
  const n = ring.length
  for (let i = 0, j = n-2; i < n; j = i, i += 2) s += ring[j]*ring[i+1]-ring[i]*ring[j+1]
  return s/2
}

export function perimeter(ring) {
  let s = 0
  const n = ring.length
  for (let i = 0, j = n-2; i < n; j = i, i += 2) s += Math.hypot(ring[i]-ring[j],ring[i+1]-ring[j+1])
  return s
}

export function centroid(ring) {
  let a = 0, x = 0, z = 0
  const n = ring.length
  for (let i = 0, j = n-2; i < n; j = i, i += 2) {
    const c = ring[j]*ring[i+1]-ring[i]*ring[j+1]
    a += c
    x += (ring[j]+ring[i])*c
    z += (ring[j+1]+ring[i+1])*c
  }
  if (Math.abs(a) < 1e-9) {
    let sx = 0, sz = 0
    for (let i = 0; i < n; i += 2) { sx += ring[i]; sz += ring[i+1] }
    return [sx*2/n,sz*2/n]
  }
  return [x/(3*a),z/(3*a)]
}

export function reverse(ring) {
  const out = new Array(ring.length)
  for (let i = 0, n = ring.length; i < n; i += 2) {
    out[n-2-i] = ring[i]
    out[n-1-i] = ring[i+1]
  }
  return out
}

// Even-odd test against several rings (an outline and its holes).
export function inside(rings,x,z) {
  let hit = false
  for (const ring of rings) {
    const n = ring.length
    for (let i = 0, j = n-2; i < n; j = i, i += 2) {
      const zi = ring[i+1], zj = ring[j+1]
      if ((zi > z) !== (zj > z) && x < (ring[j]-ring[i])*(z-zi)/(zj-zi)+ring[i]) hit = !hit
    }
  }
  return hit
}

function segmentDistance(px,pz,ax,az,bx,bz) {
  const dx = bx-ax, dz = bz-az, len = dx*dx+dz*dz
  let t = len ? ((px-ax)*dx+(pz-az)*dz)/len : 0
  t = Math.max(0,Math.min(1,t))
  return Math.hypot(px-ax-t*dx,pz-az-t*dz)
}

// Douglas-Peucker on a closed ring, split at its two farthest points.
export function simplify(ring,tolerance) {
  const n = ring.length/2
  if (n <= 4) return ring.slice()
  let far = 0, best = -1
  for (let i = 1; i < n; i++) {
    const d = (ring[2*i]-ring[0])**2+(ring[2*i+1]-ring[1])**2
    if (d > best) { best = d; far = i }
  }
  const keep = new Uint8Array(n)
  keep[0] = keep[far] = 1
  const stack = [[0,far],[far,n]]
  while (stack.length) {
    const [a,b] = stack.pop()
    const ax = ring[2*a], az = ring[2*a+1], bx = ring[2*(b%n)], bz = ring[2*(b%n)+1]
    let worst = -1, at = -1
    for (let i = a+1; i < b; i++) {
      const d = segmentDistance(ring[2*i],ring[2*i+1],ax,az,bx,bz)
      if (d > worst) { worst = d; at = i }
    }
    if (worst > tolerance) {
      keep[at] = 1
      stack.push([a,at],[at,b])
    }
  }
  const out = []
  for (let i = 0; i < n; i++) if (keep[i]) out.push(ring[2*i],ring[2*i+1])
  return out
}

// Drop points closer than `gap` to the one before and points on a straight
// run (turning less than `bend` radians).
export function clean(ring,gap=.25,bend=.03) {
  let points = []
  for (let i = 0; i < ring.length; i += 2) {
    const k = points.length
    if (k && Math.hypot(ring[i]-points[k-2],ring[i+1]-points[k-1]) < gap) continue
    points.push(ring[i],ring[i+1])
  }
  if (points.length >= 6 && Math.hypot(points[0]-points.at(-2),points[1]-points.at(-1)) < gap) points.length -= 2
  for (let changed = true; changed && points.length > 6;) {
    changed = false
    const n = points.length/2, out = []
    for (let i = 0; i < n; i++) {
      const p = (i+n-1)%n, q = (i+1)%n
      const ax = points[2*i]-points[2*p], az = points[2*i+1]-points[2*p+1]
      const bx = points[2*q]-points[2*i], bz = points[2*q+1]-points[2*i+1]
      const turn = Math.abs(Math.atan2(ax*bz-az*bx,ax*bx+az*bz))
      if (turn < bend && out.length+2*(n-i) > 6) { changed = true; continue }
      out.push(points[2*i],points[2*i+1])
    }
    points = out
  }
  return points
}

// The ring moved outward (positive distance) along each edge's normal, with
// mitred corners limited to `limit` times the distance. Counter-clockwise
// rings grow; clockwise rings (holes) shrink their opening.
export function offset(ring,distance,limit=2.5) {
  const n = ring.length/2, out = new Array(ring.length)
  for (let i = 0; i < n; i++) {
    const p = (i+n-1)%n, q = (i+1)%n
    let ax = ring[2*i]-ring[2*p], az = ring[2*i+1]-ring[2*p+1]
    let bx = ring[2*q]-ring[2*i], bz = ring[2*q+1]-ring[2*i+1]
    const la = Math.hypot(ax,az) || 1, lb = Math.hypot(bx,bz) || 1
    ax /= la; az /= la; bx /= lb; bz /= lb
    // Outward normal of a counter-clockwise ring in x,z is (dz,-dx).
    let nx = az+bz, nz = -ax-bx
    const len = Math.hypot(nx,nz)
    if (len < 1e-6) { nx = az; nz = -ax } else { nx /= len; nz /= len }
    const cos = nx*az-nz*ax
    const scale = Math.min(limit,1/Math.max(1e-3,cos))
    out[2*i] = ring[2*i]+nx*distance*scale
    out[2*i+1] = ring[2*i+1]+nz*distance*scale
  }
  return out
}

// The angle (in [-pi/4,pi/4)) of the ring's dominant edge direction modulo a
// right angle, weighted by edge length.
export function grain(ring) {
  let c = 0, s = 0
  const n = ring.length
  for (let i = 0, j = n-2; i < n; j = i, i += 2) {
    const dx = ring[i]-ring[j], dz = ring[i+1]-ring[j+1]
    const len = Math.hypot(dx,dz)
    if (!len) continue
    const a = 4*Math.atan2(dz,dx)
    c += len*Math.cos(a)
    s += len*Math.sin(a)
  }
  return Math.atan2(s,c)/4
}

// Cover the footprint with axis-aligned rectangles in a frame turned by
// `yaw` (local +x is world (cos,-sin)): the grid lines are the footprint's
// own coordinates, refined to `step` metres where an edge runs off the
// grain, so a square-cornered building becomes a few exact boxes. Returns
// [u0,v0,u1,v1,...] in the turned frame, merged greedily row by row.
export function rectangles(rings,yaw,step=2,most=40) {
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const local = rings.map(ring => {
    const out = new Array(ring.length)
    for (let i = 0; i < ring.length; i += 2) {
      out[i] = ring[i]*c-ring[i+1]*s
      out[i+1] = ring[i]*s+ring[i+1]*c
    }
    return out
  })
  for (let attempt = 0; attempt < 4; attempt++, step *= 2) {
    const us = new Set(), vs = new Set()
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity
    for (const ring of local) {
      const n = ring.length
      for (let i = 0, j = n-2; i < n; j = i, i += 2) {
        const u = ring[i], v = ring[i+1]
        us.add(Math.round(u*4)/4)
        vs.add(Math.round(v*4)/4)
        u0 = Math.min(u0,u); u1 = Math.max(u1,u); v0 = Math.min(v0,v); v1 = Math.max(v1,v)
        const du = Math.abs(u-ring[j]), dv = Math.abs(v-ring[j+1])
        // An edge off the grain is stepped every `step` metres along it.
        if (du > .3 && dv > .3) {
          const a = Math.min(u,ring[j]), b = Math.max(u,ring[j])
          for (let x = Math.ceil(a/step)*step; x < b; x += step) us.add(x)
          const e = Math.min(v,ring[j+1]), f = Math.max(v,ring[j+1])
          for (let z = Math.ceil(e/step)*step; z < f; z += step) vs.add(z)
        }
      }
    }
    const U = [...us].sort((a,b) => a-b), V = [...vs].sort((a,b) => a-b)
    if (U.length*V.length > 40000) continue
    // Cells whose centre is inside, as runs along u for each row of v.
    const rows = []
    for (let j = 0; j+1 < V.length; j++) {
      const vm = (V[j]+V[j+1])/2, runs = []
      let start = -1
      for (let i = 0; i+1 <= U.length; i++) {
        const filled = i+1 < U.length && U[i+1]-U[i] > .05 && inside(local,(U[i]+U[i+1])/2,vm)
        if (filled && start < 0) start = i
        else if (!filled && start >= 0) {
          runs.push(U[start],U[i])
          start = -1
        }
      }
      rows.push(runs)
    }
    // Extend a run into the next row while that row has exactly the same run.
    const out = []
    const open = new Map()
    for (let j = 0; j < rows.length; j++) {
      const seen = new Set()
      for (let k = 0; k < rows[j].length; k += 2) {
        const key = rows[j][k]+':'+rows[j][k+1]
        seen.add(key)
        if (!open.has(key)) open.set(key,[rows[j][k],V[j],rows[j][k+1],V[j+1]])
        else open.get(key)[3] = V[j+1]
      }
      for (const [key,box] of open) if (!seen.has(key)) {
        out.push(...box)
        open.delete(key)
      }
    }
    for (const box of open.values()) out.push(...box)
    // Thin slivers along a stepped edge add little and cost a shape each.
    const kept = []
    for (let i = 0; i < out.length; i += 4) {
      if (out[i+2]-out[i] < .35 || out[i+3]-out[i+1] < .35) continue
      kept.push(out[i],out[i+1],out[i+2],out[i+3])
    }
    if (kept.length/4 <= most || attempt === 3) return kept
  }
  return []
}
