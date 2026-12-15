// Cut limestone, iron sash and old copper carry through the library,
// observatory, engineering school and the workshops beyond the green.
export const stone = { color: 0xc7a589, kind: 'stone' }
export const sill = { color: 0xe4c7a4, kind: 'stone' }
export const shade = { color: 0x604d58, kind: 'stone' }
export const bronze = { color: 0xb47a46, kind: 'zinc' }
export const gilt = { color: 0xebb864, kind: 'zinc' }
export const copper = { color: 0x468580, kind: 'iron' }
export const rib = { color: 0x76aaa1, kind: 'zinc' }
export const slate = { color: 0x424e63, kind: 'iron' }
export const iron = { color: 0x343344, kind: 'iron' }
export const glass = { color: 0x405565, kind: 'glass' }
export const amber = { color: 0xffab62, kind: 'glass', glow: -1.14 }
export const ribbon = { color: 0xffb85f, kind: 'light', glow: -1.6 }

export function mix(a, b, fraction) {
  const ch = i => Math.round(((a >> i) & 255)*(1-fraction) + ((b >> i) & 255)*fraction)
  return ch(16)<<16 | ch(8)<<8 | ch(0)
}

export function panel(b, x, y, z, w, h, paint) {
  const l = x-w*.5, r = x+w*.5, a = y-h*.5, c = y+h*.5
  b.quad([l,a,z], [r,a,z], [r,c,z], [l,c,z], paint)
}

export function pad(b, x, y, z, w, d, paint) {
  const l = x-w*.5, r = x+w*.5, a = z-d*.5, c = z+d*.5
  b.quad([l,y,c], [r,y,c], [r,y,a], [l,y,a], paint)
}

export function strip(b, x0, y0, x1, y1, z, w, paint) {
  const dx = x1-x0, dy = y1-y0, f = w*.5 / Math.hypot(dx,dy)
  const u = dy*f, v = -dx*f
  b.quad([x0+u,y0+v,z], [x1+u,y1+v,z], [x1-u,y1-v,z], [x0-u,y0-v,z], paint)
}

// Running a stone edge across the side of an inset storey leaves a real
// length of soffit visible from below. Each tier uses the same perimeter.
export function course(b, m, y, height, overhang, paint) {
  const {x,z,w,d,points} = m
  const a = y-height*.5, c = y+height*.5
  for (let i=0; i<points.length; i++) {
    const [p,q] = points[i], [r,s] = points[(i+1)%points.length]
    const u = p+(p-x)*overhang*2/w, v = q+(q-z)*overhang*2/d
    const t = r+(r-x)*overhang*2/w, h = s+(s-z)*overhang*2/d
    b.quad([u,a,v], [t,a,h], [t,c,h], [u,c,v], paint)
    b.quad([p,a,q], [r,a,s], [t,a,h], [u,a,v], paint)
    b.quad([p,c,q], [u,c,v], [t,c,h], [r,c,s], paint)
  }
}

export function seats(m, counts) {
  for (const f of m.faces) {
    const axis = Math.abs(f.nx) > .99 ? 1 : Math.abs(f.nz) > .99 ? 0 : 2
    if (counts[axis]) f.cols = counts[axis]
  }
  return m
}

// Small precast capitals step back into steep copper hips. A ridge line
// extends over each copper bay rather than stopping short of the parapet.
export function hip(b, x, y, z, w, d, rise, topW, topD, paint) {
  const u = w*.5, v = d*.5, s = topW*.5, t = topD*.5
  const h = y+rise, la = x-u, ra = x+u, lb = x-s, rb = x+s
  const a = z-v, c = z+v, f = z-t, g = z+t
  b.quad([la,y,c],[ra,y,c],[rb,h,g],[lb,h,g],paint)
  b.quad([ra,y,c],[ra,y,a],[rb,h,f],[rb,h,g],paint)
  b.quad([ra,y,a],[la,y,a],[lb,h,f],[rb,h,f],paint)
  b.quad([la,y,a],[la,y,c],[lb,h,g],[lb,h,f],paint)
}

// Far-view profile of an octagonal or circular turret. Each point holds
// a radius and elevation, followed by the finish ABOVE that point.
export function shell(b, x, z, sides, profile, rotation=0) {
  for (let i=0; i<sides; i++) {
    const a = rotation+i*Math.PI*2/sides, c = a+Math.PI*2/sides
    const u = Math.sin(a), v = Math.cos(a), s = Math.sin(c), t = Math.cos(c)
    for (let j=1; j<profile.length; j++) {
      const [r,y,paint] = profile[j-1], [q,h] = profile[j]
      const l = [x+u*r,y,z+v*r], n = [x+s*r,y,z+t*r]
      if (q === 0) b.tri(l,n,[x,h,z],paint)
      else b.quad(l,n,[x+s*q,h,z+t*q],[x+u*q,h,z+v*q],paint)
    }
  }
}

export function disc(p,x,z,base,top,r) {
  p.solid(x,(base+top)*.5,z,2*r,top-base,2*r,{r})
}

// Each run begins at the eave. The longer runs are narrower, so they
// follow the hips without introducing a ledge across the middle of a face.
export function hipSupport(p,x,y,z,w,d,rise,tw,td,count,inset,sheet=0) {
  const dx=(w-tw)*.5,dz=(d-td)*.5
  // Keep the hidden core behind the edge of the neck. The foot should
  // be supported by the slope even while touching the turret wall.
  p.solid(x,y+rise*.5,z,tw-.08,rise,td-.08)
  for (let i=1;i<=count;i++) {
    const t=i/count, edge=(i+inset)/count
    const h=sheet||t*rise, center=y+(t*rise-h)*.5
    for (const side of [-1,1]) {
      p.solid(x,center,z+side*(d-t*dz)*.5,w-2*edge*dx,h,t*dz,{slope:-side*rise/dz})
      p.solid(x+side*(w-t*dx)*.5,center,z,d-2*edge*dz,h,t*dx,{yaw:Math.PI*.5,slope:-side*rise/dx})
    }
  }
}

// Vertical wall light with a stepped hood and a small pool in the stone.
export function lantern(b, x, y, z, scale=1) {
  const s = scale
  b.box(x,y,z+.1*s,.43*s,1.16*s,.16*s,iron)
  b.box(x,y,z+.32*s,.32*s,.78*s,.36*s,ribbon)
  b.box(x,y+.44*s,z+.32*s,.43*s,.12*s,.51*s,bronze)
  b.box(x,y-.44*s,z+.32*s,.4*s,.13*s,.43*s,bronze)
  for (const d of [-1,1]) panel(b,x+d*.135*s,y,z+.52*s,.04*s,.79*s,iron)
}

// The ridge of a folded sheet catches the sun on one side, the little lip
// on the other holds a shadow. Lay out in the coordinate frame of the eave.
export function seam(b,x,y,z,u,v,t,width=.38,light=rib,dark=iron) {
  const h=Math.hypot(v-y,t-z)
  const ny=(z-t)/h,nz=(v-y)/h
  const height=Math.max(.13,width*.54)
  const a=[x,y+height*ny,z+height*nz],c=[u,v+height*ny,t+height*nz]
  const e=width*.54
  b.quad([x-e,y+.025*ny,z+.025*nz],a,c,[u-e,v+.025*ny,t+.025*nz],dark)
  b.quad(a,[x+e,y+.025*ny,z+.025*nz],[u+e,v+.025*ny,t+.025*nz],c,light)
}
