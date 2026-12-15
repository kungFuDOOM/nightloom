import {cutOut} from '../plan.js'
import {bays} from '../fronts.js'
import {grade} from './ink.js'

export function footprint({x,z,w,d,yaw,r}) {
  const a=r||w*.5, b=r||d*.5
  const c=Math.cos(yaw), s=Math.sin(yaw)
  return [
    [x-a*c-b*s,z+a*s-b*c], [x+a*c-b*s,z-a*s-b*c],
    [x+a*c+b*s,z-a*s+b*c], [x-a*c+b*s,z+a*s+b*c]
  ]
}

// A passage is the overlap between two facing walls. Leave the sidewalks,
// courts and dressed loading bays to the street and district plans.
export function lanes(p) {
  const {k,n}=p
  if (k===6 && (n===9 || n===12 || n===13 || n===15) || k===7 && n===8) return []
  const walls=[]
  for (const m of p.masses) if (m.ground && m.shop && m.trim) {
    for (const f of m.faces) {
      if (!f.street && !f.hidden && !f.arcWidth && !f.pressYard && f.shop!==false &&
          f.width>3 && f.openings.length) walls.push(f)
    }
  }
  const spans=[]
  let solids
  for (let i=0;i<walls.length;i++) for (let j=i+1;j<walls.length;j++) {
    const f=walls[i], g=walls[j]
    if (g.m===f.m || f.nx*g.nx+f.nz*g.nz>-.9999999) continue
    const x=g.x-f.x, z=g.z-f.z
    const gap=x*f.nx+z*f.nz
    if (gap<2.99 || gap>8.01) continue
    // A distance u along this face is offset-u on the opposite wall.
    const offset=x*f.nz-z*f.nx
    let l=Math.max(-f.width/2,offset-g.width/2)
    let r=Math.min( f.width/2,offset+g.width/2)
    if (r-l<3) continue
    function bound(a,delta,max) {
      if (Math.abs(delta)<1e-5) {
        if (a<4 || a>max-4) r=l
        return
      }
      const t=(4-a)/delta, u=(max-4-a)/delta
      l=Math.max(l,Math.min(t,u))
      r=Math.min(r,Math.max(t,u))
    }
    bound(f.x,f.nz,p.width)
    bound(f.z,-f.nx,p.depth)
    bound(f.x+gap*f.nx,f.nz,p.width)
    bound(f.z+gap*f.nz,-f.nx,p.depth)
    if (r-l<3) continue
    // Clear the whole width. Includes stoops, overhead landings, custom
    // garden reservations and the occasional building between these two.
    solids ??= p.obstacles.map(footprint)
    const free=[[l,r]]
    for (const points of solids) {
      cutOut(f,points,gap-.03,free)
      if (!free.length) break
    }
    for (const [a,b] of free) if (b-a>=3) spans.push({f,g,l:a,r:b,gap,offset})
  }
  return spans
}

// Work with the actual leases. A blank portion of wall can still have a
// secondary entrance, so take only the quiet windows indicated by the shop.
export function sites(spans,random) {
  const places=[]
  function next(f,a,b,gap) {
    const {w,ww}=bays(f)
    for (const [u,v] of f.quiet ?? f.openings) {
      const l=Math.max(a,u), r=Math.min(b,v)
      if (r-l<3.1) continue
      const count=1+Math.floor((r-l-3.1)/8)
      const step=(r-l)/count
      for (let i=0;i<count;i++) {
        const left=l+step*i+1.52, right=l+step*(i+1)-1.52
        let t=left+(right-left)*random()
        const seam=Math.round((t+f.width/2)/w)*w-f.width/2
        const pier=seam>=left && seam<=right && w-ww>=.98 &&
          f.m.type!=='glass' && f.m.type!=='office'
        if (pier) t=seam
        places.push({x:f.x+t*f.nz,z:f.z-t*f.nx,yaw:f.yaw,pier,gap,type:f.m.type,
          color:f.m.accent,seed:Math.floor(random()*0x40000000),score:random()})
      }
    }
  }
  for (const {f,g,l,r,offset,gap} of spans) {
    next(f,l,r,gap)
    next(g,offset-r,offset-l,gap)
  }
  return places.sort((a,b)=>b.score-a.score)
}

// Attach at the sill band beneath the second row on either end of a run.
// The slight difference in floor heights gives each wire a natural slope.
function hook(f,t) {
  const d=f.landing
  if (f.art || f.mural || d && t>d.left-.82 && t<d.right+.82) return
  const g=bays(f)
  if (g.rows<2) return
  const height=g.y0+g.h+Math.min(.26,g.sill*.55)-grade
  if (height>6.3 && height<10.6) return height
}

export function crossing(spans,random) {
  let best, score=-1
  for (const {f,g,l,r,offset,gap} of spans) {
    if (gap<3.45) continue
    const t=l+1.4+random()*(r-l-2.8)
    const a=hook(f,t), b=hook(g,offset-t)
    if (!a || !b || Math.abs(a-b)>2.3) continue
    const merit=random()+gap*.055
    if (merit>score) {
      score=merit
      best={x:f.x+t*f.nz,z:f.z-t*f.nx,yaw:f.yaw-Math.PI/2,
        a,b,gap,types:[f.m.type,g.m.type],seed:f.seed^g.seed^f.m.seed}
    }
  }
  return best
}
