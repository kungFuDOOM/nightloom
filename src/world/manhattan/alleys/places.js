import {cutOut} from '../../borough/plan.js'
import {bays} from '../../borough/fronts.js'
import {grade} from './materials.js'

const outer=4
const walk=3.45
const setback=.38

function area({x,z,w,d,yaw=0,r}) {
  const a=r||w/2, b=r||d/2
  const c=Math.cos(yaw), s=Math.sin(yaw)
  return [[x-c*a-s*b,z+s*a-c*b],[x+c*a-s*b,z-s*a-c*b],
          [x+c*a+s*b,z-s*a+c*b],[x-c*a+s*b,z+s*a+c*b]]
}

function at(f,t,d) {
  return [f.x+t*f.nz+d*f.nx,f.z-t*f.nx+d*f.nz]
}

// Clip the two ends of a run at the sidewalk and the corners of its yard.
function openings(p,f,depth) {
  let left=-Infinity, right=Infinity
  function clip(x,u,max) {
    if (Math.abs(u)<1e-6) {
      if (x<outer || x>max-outer) right=-Infinity
      return
    }
    const a=(outer-x)/u, b=(max-outer-x)/u
    left=Math.max(left,Math.min(a,b))
    right=Math.min(right,Math.max(a,b))
  }
  for (const v of [0,depth]) {
    clip(f.x+v*f.nx,f.nz,p.width)
    clip(f.z+v*f.nz,-f.nx,p.depth)
  }
  const free=[]
  for (const [a,b] of f.openings) {
    const l=Math.max(a,left), r=Math.min(b,right)
    if (r-l>1.5) free.push([l,r])
  }
  return free
}

function clear(f,free,depth,obstacles) {
  for (const footprint of obstacles) {
    if (!free.length) break
    cutOut(f,footprint,depth,free)
  }
  return free
}

// A door needs a route out even when its neighbour faces across the block.
export function survey(p) {
  const walls=[], obstacles=[]
  for (const o of p.obstacles) {
    // Skip poles and curb furniture that cannot reach the inner paving.
    const r=o.r || (o.w+o.d)*.5
    if (o.x+r<outer || o.x-r>p.width-outer || o.z+r<outer || o.z-r>p.depth-outer) continue
    obstacles.push(area(o))
  }
  for (const m of p.masses) {
    if (!m.ground) continue
    for (const f of m.faces) {
      if (f.street || f.hidden || !f.openings?.length) continue
      const reserved=m.alley===false || f.alley===false || f.shop===false || !m.shop
      const exclusions=reserved?f.openings:(f.doors||[])
      const front=f.shopBlocks ? exclusions.concat(f.shopBlocks) : exclusions
      for (const [l,r] of front) {
        const a=l-.5, b=r+.5
        obstacles.push([at(f,a,0),at(f,b,0),at(f,b,2.2),at(f,a,2.2)])
      }
      if (!reserved && !f.arcWidth && f.width>2) walls.push(f)
    }
  }

  // All four sizes leave a continuous passage between a fixture and the
  // nearest building, loading apron or balcony. Cache each cut once.
  const cache=new Map(), used=[]
  function lots(depth) {
    const band=depth<=.94?.94:depth<=1.55?1.55:depth
    if (cache.has(band)) return cache.get(band)
    const slots=[]
    for (const f of walls) {
      const free=clear(f,openings(p,f,band+setback),band+setback+walk,obstacles)
      for (const [l,r] of free) if (r-l>1.5) slots.push({f,l,r})
    }
    cache.set(band,slots)
    return slots
  }

  function place(design,random,nextTo) {
    const {width,depth,wall=false}=design
    let best, score=-1
    const v=wall?0:setback+(design.back??depth/2)
    const radius=Math.hypot(width,depth)/2
    const margin=.54+width/2
    for (const {f,l,r} of lots(depth)) {
      if (r-l<2*margin || wall&&(f.art || f.mural)) continue
      const grid=design.attach?bays(f):null
      if (grid && grid.w-grid.ww<design.attach) continue
      const n=Math.ceil((r-l)/11)
      for (let j=0;j<n;j++) {
        let t=l+margin+(j+random())/n*(r-l-2*margin)
        if (grid) {
          t=Math.round((t+f.width/2)/grid.w)*grid.w-f.width/2
          if (t<l+margin || t>r-margin) continue
        }
        const [x,z]=at(f,t,v)
        let distance=32
        for (const s of used) distance=Math.min(distance,Math.hypot(s.x-x,s.z-z)-s.radius-radius)
        if (distance<(wall?3.6:5.2)) continue
        const group=nextTo && Math.cos(f.yaw-nextTo.yaw)>.99
        const merit=nextTo?
          (group?.78:0)-Math.hypot(nextTo.x-x,nextTo.z-z)*.091+random():
          distance*.04+random()
        if (merit<=score) continue
        score=merit
        best={x,z,yaw:f.yaw,radius}
      }
    }
    if (best) used.push(best)
    return best
  }

  const runs=lots(.94)
  const frontage=runs.reduce((s,item)=>s+item.r-item.l,0)
  return {walls,place,frontage,runs,used}
}

// Place an eye bolt in the spandrel below the second window. Strings have
// to reach actual opposing walls and pass under or clear overhead bridges.
function bolt(f,t) {
  if (f.mural || f.art || f.landing && t>f.landing.left-.55 && t<f.landing.right+.55) return
  const {y0,h,rows,sill}=bays(f)
  if (rows<2) return
  const y=y0+h+sill*.47-grade
  if (y>=6.8 && y<=11.2) return y
}

export function span(p,walls,random) {
  let best, score=-1
  const roofs=p.masses.filter(m=>m.base<grade+11.5 && m.top>grade+4.8).map(m=>m.points)
  for (let i=0;i<walls.length;i++) for (let j=i+1;j<walls.length;j++) {
    const a=walls[i], b=walls[j]
    if (a.m===b.m || a.nx*b.nx+a.nz*b.nz>-.99999) continue
    const x=b.x-a.x, z=b.z-a.z
    const gap=x*a.nx+z*a.nz, t=x*a.nz-z*a.nx
    if (gap<4.3 || gap>18) continue
    const free=clear(a,openings(p,a,gap),gap-.05,roofs)
    for (const [l,r] of free) for (const [u,v] of b.openings) {
      const left=Math.max(l,t-v)+1.3, right=Math.min(r,t-u)-1.3
      if (right-left<.5) continue
      const atA=left+(right-left)*random()
      const low=bolt(a,atA), high=bolt(b,t-atA)
      if (!low || !high || Math.abs(high-low)>2.1) continue
      const merit=random()+Math.min(gap,12)*.055
      if (merit<=score) continue
      const [fx,fz]=at(a,atA,0)
      best={x:fx,z:fz,gap,low,high,yaw:a.yaw-Math.PI*.5}
      score=merit
    }
  }
  return best
}

// Seaport piers start above the shop line. Painted walls, entrance
// surrounds and the sides of stair landings stay free of all fittings.
export function reserved(p,f) {
  return f.mural || (f.art && p.district!=='seaport')
}

function landing(f,t) {
  return f.landing && t>f.landing.left-.49 && t<f.landing.right+.49
}

// The short drops below the first cornice must clear the bridges and
// the tall fixtures too. Leave room for the shade either side of the wire.
export function crossing(p,runs) {
  const overhead=p.obstacles.filter(o=>o.y-o.h*.5<grade+5.8 && o.y+o.h*.5>grade+3.05).map(area)
  // Cache one clearance test per opposing wall pair. Adjacent bays
  // share the same corridor and either end can have several openings.
  const strips=new Map()
  return (f,u,low)=>{
    if (landing(f,u) || low<3.76 || low>5.58) return
    const [x,z]=at(f,u,0)
    for (const {f:g,l,r} of runs) {
      if (f.nx*g.nx+f.nz*g.nz>-.99999 || reserved(p,g)) continue
      const a=x-g.x,b=z-g.z,t=a*g.nz-b*g.nx
      if (t<l+.6 || t>r-.6 || landing(g,t)) continue
      const gap=a*g.nx+b*g.nz
      if (gap<5 || gap>18) continue
      if (!strips.has(f)) strips.set(f,new Map())
      const row=strips.get(f)
      if (!row.has(g)) {
        const free=clear(f,[[-f.width*.5,f.width*.5]],gap-.045,overhead)
        row.set(g,{high:bays(g).ground,free})
      }
      const {high,free}=row.get(g)
      if (high<3.76 || high>5.58) continue
      if (free.some(([lo,hi])=>lo<u-.41 && hi>u+.41))
        return {x,z,gap,high,low,cx:x+gap*.5*f.nx,cz:z+gap*.5*f.nz,yaw:f.yaw-Math.PI*.5}
    }
  }
}
