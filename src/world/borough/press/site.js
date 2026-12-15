import { bays } from '../fronts.js'

// A lot is drawn with the main entrance at low Z. Quarter turns are exact
// so that party walls still meet after a rotation onto the avenue.
export const sidewalk = -19.05
export const pi = Math.PI
export const both = [-1, 1]
export const dark = { color: 0x363644, kind: 'iron' }
export const bronze = { color: 0x987152, kind: 'iron' }
export const copper = { color: 0x54817e, kind: 'iron' }
export const gilding = { color: 0xdca15d, kind: 'zinc' }
export const tile = { color: 0x384d59, kind: 'ceramic' }
export const pearl = { color: 0xe0b995, kind: 'stone' }
export const ink = { color: 0x272638, kind: 'paint' }
export const light = { color: 0xffb362, glow: -1.7 }
export const shut = { trim: false, shop: false, mural: false, roof: false, ledge: false }

export function mix(a, b, t) {
  const u = 1 - t
  return (Math.round((a >> 16) * u + (b >> 16) * t) << 16)
    | (Math.round(((a >> 8) & 255) * u + ((b >> 8) & 255) * t) << 8)
    | Math.round((a & 255) * u + (b & 255) * t)
}

export function site(p, turn = 0) {
  const [x, z, c, s] = [[0, 0, 1, 0], [0, 54, 0, 1], [56, 54, -1, 0], [56, 0, 0, -1]][turn]
  const point = (a, b) => [x + c * a + s * b, z + c * b - s * a]
  function build(u, v, r, t, top, type, color, options) {
    const [a, b] = point(u, v), [d, e] = point(r, t)
    return p.mass(Math.min(a,d), Math.min(b,e), Math.max(a,d), Math.max(b,e), top, type, color, options)
  }
  function side(m, du = 0, dv = -1) {
    return m.faces.find(f => f.nx * (c * du + s * dv) + f.nz * (c * dv - s * du) > .9999)
  }
  function solid(u, y, v, w, h, d, options) {
    const [a, b] = point(u, v)
    // A slope is measured along the original depth. Preserve that axis
    // as the lot turns, while flat solids keep the axis-aligned fast path.
    if (options?.slope) p.solid(a,y,b,w,h,d,{...options,yaw:turn*pi*.5+(options.yaw??0)})
    else p.solid(a, y, b, s ? d : w, h, s ? w : d, options)
  }
  function contact(u, v, rx, rz, strength = .56, y = sidewalk) {
    const [a, b] = point(u, v)
    p.contact(a,y,b,rx,rz,strength,turn*pi*.5)
  }
  function lamp(u, y, v, radius, color, intensity) {
    const [a, b] = point(u, v)
    p.light(a,y,b,radius,color,intensity)
  }
  function draw(range, fn) {
    p.draw(range, b => {
      b.push(x, 0, z, turn * pi / 2)
      fn(b)
      b.pop()
    })
  }
  return { p, build, point, side, solid, contact, lamp, draw, w: s ? 54 : 56, d: s ? 56 : 54 }
}

// Give linked apartment wings a shared floor line. The same measured
// pitch places each covered walk just above the door sill it serves.
export function levels(m) {
  const {h,y0} = bays(m.faces[0])
  return y => y0 + h*Math.round((y-y0)/h)
}

export function art(m, f, name) {
  m.mural = true
  f.pressArt = name
  return m
}

// All elevations face +Z. Use these for details inset inside a cut stone
// surround, lead tracery and the thin painted fronts of cast-iron panels.
export function panel(b, x, y, z, w, h, paint) {
  const a = x - w / 2, c = x + w / 2, d = y - h / 2, e = y + h / 2
  b.quad([a,d,z], [c,d,z], [c,e,z], [a,e,z], paint)
}

export function stroke(b, x1, y1, x2, y2, z, w, paint) {
  const a = w * .5 / Math.hypot(y2 - y1, x2 - x1)
  const dx = a * (y2 - y1), dy = a * (x2 - x1)
  b.quad([x1+dx,y1-dy,z], [x2+dx,y2-dy,z], [x2-dx,y2+dy,z], [x1-dx,y1+dy,z], paint)
}

export function arch(b, x, y, z, r, h, paint, width = 0, segments = 12, sweep = 1) {
  // For a full disc use sweep=2 and h=0. y is the spring of the arch.
  if (h) {
    if (width) {
      for (const s of both) panel(b, x + s * (r - width / 2), y - h / 2, z, width, h, paint)
    } else panel(b, x, y - h / 2, z, r * 2, h, paint)
  }
  const at = (a, k) => [x + k * Math.cos(a), y + k * Math.sin(a), z]
  for (let i = 0; i < segments; i++) {
    const a = i * pi * sweep / segments, c = (i + 1) * pi * sweep / segments
    if (width) b.quad(at(a,r), at(c,r), at(c,r-width), at(a,r-width), paint)
    else b.tri([x,y,z], at(a,r), at(c,r), paint)
  }
}

export function ring(b, x, y, z, r, paint, width, segments = 16) {
  arch(b, x, y, z, r, 0, paint, width, segments, 2)
}

// A turned outline, with flat panels for copper seams in raking light.
// Each vertex gives the radius, the height and the material above it.
export function lathe(b, profile, sides = 8, angle = pi / sides) {
  const at = (i, [r, y]) => [r * Math.sin(i), y, r * Math.cos(i)]
  for (let j = 0; j < sides; j++) {
    const a = angle + 2 * pi * j / sides, c = angle + 2 * pi * (j+1) / sides
    for (let i = 1; i < profile.length; i++) {
      const low = profile[i-1], high = profile[i]
      if (high[0]) b.quad(at(a,low), at(c,low), at(c,high), at(a,high), low[2])
      else b.tri(at(a,low), at(c,low), at(a,high), low[2])
    }
  }
}

export function pillar(q, x, z, base, top, r) {
  q.solid(x, (base+top)/2, z, r*2, top-base, r*2, { r })
}

export function around(b, x, z, radius, fn, sides = 4) {
  for (let i = 0; i < sides; i++) {
    const a = i * 2 * pi / sides
    b.push(x + Math.sin(a) * radius, 0, z + Math.cos(a) * radius, a)
    fn(i)
    b.pop()
  }
}


// Match the mean apothem of a polygonal spire at each contact band.
// Thin bands also give the character a sequence of footholds on a taper.
export function taper(q,x,z,base,sections,sides = 8) {
  const k = (1+Math.cos(pi/sides))*.5
  for (let j = 1; j < sections.length; j++) {
    const [y,r] = sections[j-1], [end,tip,count=1] = sections[j]
    for (let i = 0; i < count; i++) {
      const a = r+(tip-r)*(i+.5)/count
      pillar(q,x,z,base+y+(end-y)*i/count,base+y+(end-y)*(i+1)/count,Math.max(.134,a*k))
    }
  }
}
