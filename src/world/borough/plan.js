import { rng } from '../batch.js'

const squares = new Set([
  '-9,-1', '-6,4', '-10,6', '8,-1', '6,2', '10,6',
  '-9,10', '-5,11', '-6,15', '0,9', '3,12', '0,15', '7,9', '9,12', '6,14'
])

export function district(k, n) {
  if (n < -1 || n > 16 || Math.abs(k) > 11) return
  if (n <= 7 && Math.abs(k) <= 4) return
  if (k === -7 && n === 0 || k === -5 && n === 2) return // freight and bridge approaches
  if (squares.has(k + ',' + n)) return 'parks'
  if (n <= 7) return k < 0 ? 'slip' : 'garden'
  return k < -2 ? 'press' : k > 4 ? 'college' : 'mint'
}

const materials = {
  home:'brick', mill:'brick', deco:'stone', stack:'brick', suite:'sand',
  office:'stone', glass:'iron', arc:'stone', blank:'stone'
}
const copper = [0x8d6257, 0x43756f, 0xbb8755, 0x867372, 0x605670, 0xbd6a58, 0x567075, 0x884747]
// Cold slate, old copper, ash, and the warmer tar of the industrial blocks.
const roofs = {
  press:  [0x262b44,0x984337,0x3c3b68,0x55273c,0x77524a,0x66332d,0x272131,0x906355],
  college:[0x333956,0x99553b,0x256366,0x332239,0xa47859,0x516667,0x28233e,0x885445],
  slip:   [0x2c2740,0x9d532e,0x3a4355,0x6a2228,0x435857,0x663c46,0x322630,0x875144],
  garden: [0x3b5473,0x904638,0x36535a,0x582f59,0x7e4d66,0x327a71,0x303043,0x917053],
  mint:   [0x21294c,0x724056,0x2a5564,0x5b3f56,0x542741,0x835343,0x3c3d59,0xa06f41],
  glass:  [0x2b4764,0x806c78,0x34727e,0x493446,0x5e434d,0x586b7a,0x364359,0xa48668]
}
const floors = [0x8a7a78, 0x766a70, 0x9a897e, 0x978179, 0x746b6b, 0x8c7e80]
function mix(a, b, alpha) {
  const f = n=>Math.round((a>>n&255)*(1-alpha) + (b>>n&255)*alpha)
  return (f(16)<<16) | (f(8)<<8) | f(0)
}

// A matching setback is a continuation of the original construction. Give it
// the same setting-out lines, trim finish and flashing as the storeys below.
function foundation(p, type, color, x, z, base) {
  let best = null, nearest = Infinity
  for (const m of p.masses) {
    if (m.type !== type || Math.abs(m.top - base) > .02) continue
    const d = (x-m.x)**2 + (z-m.z)**2
    if (d > (m.w*m.w + m.d*m.d) * .27 || d >= nearest) continue
    let delta = 0
    for (let bit = 0; bit < 24; bit += 8) delta += Math.abs((color>>bit&255) - (m.color>>bit&255))
    if (delta <= 70) {
      best = m
      nearest = d
    }
  }
  return best
}

function profile(p, points, x, z, w, d, top, type, color, o, poly, arcs) {
  const {base = -19.25, yaw = 0, cut = 0, round = 0, kind = materials[type],
    shop = true, trim = true, roof = true, face = true, ledge = true, mural = true} = o
  const seed = (p.seed + 7919 * (1 + p.masses.length)) >>> 0
  const ground = base <= -19
  const below = ground ? null : foundation(p,type,color,x,z,base)
  const familySeed = o.familySeed ?? below?.familySeed ?? seed
  // Adjacent addresses are consecutive in the low bits. Break up their
  // alloys and slates, keeping every storey in one family together.
  const finish = Math.imul(familySeed ^ familySeed>>>11,0x73deb921)>>>0
  const accent = o.accent ?? below?.accent ?? mix(color,copper[finish>>>29],.77)
  const modern = type === 'glass' || type === 'office'
  const lip = ledge ? (modern ? .16 : type === 'arc' || type === 'deco' ? .345 : .245) : 0
  const cornice = below?.cornice ?? mix(color, modern ? accent : 0xdfbc9c, modern ? .5 : .39)
  const slate = modern ? roofs.glass : roofs[p.district] ?? roofs.mint
  const tar = mix(slate[finish>>>23&7],color,.095)
  const m = {x,z,w,d,top,base,yaw,cut,round,ground,type,kind,color,accent,seed,familySeed,
    shop,trim,roof,face,ledge,mural,tar,cornice,lip,poly,points,faces:[]}
  const faces = m.faces
  // Traverse the footprint clockwise in plan. Along every edge the next
  // point is to the right as seen by a pedestrian facing the building.
  for (let i=0; i<points.length; i++) {
    const [x0,z0] = points[i], [x1,z1] = points[(i+1)%points.length]
    const dx = x1-x0, dz = z1-z0
    const width = Math.sqrt(dx*dx + dz*dz)
    const nx = -dz/width, nz = dx/width
    const fx = (x0+x1)*.5, fz = (z0+z1)*.5
    // A block that is not a rectangle names its street faces (o.street).
    const street = ground && (o.street ? !!o.street({x:fx,z:fz,nx,nz,width,index:i}) :
      fx+nx*8<0 || fx+nx*8>p.width || fz+nz*8<0 || fz+nz*8>p.depth)
    faces.push({m,x:fx,z:fz,nx,nz,yaw:Math.atan2(nx,nz),base,top,width,
      seed:(seed + 33331 + i*42673)>>>0,street,hidden:false,arcWidth:0,arcOffset:0,openings:null})
  }
  // Continuous glass from the first mullion to the last on every round end.
  if (arcs) for (const [first,count] of arcs) {
    let length = 0
    for (let i=0; i<count; i++) {
      const f = faces[(first+i)%faces.length]
      f.arcOffset = length
      length += f.width
    }
    for (let i=0; i<count; i++) faces[(first+i)%faces.length].arcWidth = length
  }
  p.masses.push(m)
  return m
}

function rectangular(p, left, near, right, far, top, type, color, o) {
  const w = right-left, d = far-near, x = (right+left)*.5, z = (near+far)*.5
  const {yaw=0, base=-19.25, round=0, cut=0} = o
  const co=Math.cos(yaw), si=Math.sin(yaw), y=(base+top)*.5, h=top-base
  const points = []
  const at = (u,v)=>[x+co*u+si*v, z-si*u+co*v]
  const r=Math.min(w*.5,d*.5,round || cut)
  // Decimal radii can leave a machine-epsilon strip at a capsule end.
  const a=w*.5-r<1e-6?0:w*.5-r, b=d*.5-r<1e-6?0:d*.5-r
  let arcs
  if (r <= 0) {
    points.push(at(-a,b),at(a,b),at(a,-b),at(-a,-b))
    p.solid(x,y,z,w,h,d,{yaw})
  } else {
    // Two overlapping rectangles and the four small corner pieces exactly
    // cover a chamfered or radiused slab. At a capsule end the two centres
    // coincide, leaving a single disc to walk on and swing from.
    if (a>0) p.solid(x,y,z,a*2,h,d,{yaw})
    if (b>0) p.solid(x,y,z,w,h,b*2,{yaw})
    const steps = round ? Math.min(10,Math.max(2,Math.ceil(Math.sqrt(r)*1.95))) : 1
    for (let c=0; c<4; c++) {
      const sx=c<2?1:-1, sz=c===0||c===3?1:-1
      const u=sx*a, v=sz*b
      if (round) {
        if ((a || sx>0) && (b || sz>0)) {
          const [px,pz] = at(u,v)
          p.solid(px,y,pz,2*r,h,2*r,{r})
        }
      } else {
        const [px,pz] = at(u+sx*r*.25,v+sz*r*.25)
        p.solid(px,y,pz,r*Math.SQRT2,h,r*Math.SQRT1_2,{yaw:yaw+sx*sz*Math.PI*.25})
      }
      for (let j=0;j<=steps;j++) {
        if (j===steps && !(c%2 ? a : b)) continue
        const theta=(c+j/steps)*Math.PI*.5
        points.push(at(u+r*Math.sin(theta),v+r*Math.cos(theta)))
      }
    }
    if (round) {
      const step=steps+1
      arcs= !a && !b ? [[0,4*steps]] :
        !a ? [[3*steps+2,2*steps],[steps+1,2*steps]] :
        !b ? [[0,2*steps],[2*steps+1,2*steps]] :
        [[0,steps],[step,steps],[2*step,steps],[3*step,steps]]
    }
  }
  return profile(p,points,x,z,w,d,top,type,color,o,false,arcs)
}

function polygon(p, vertices, top, type, color, o) {
  const base=o.base ?? -19.25
  let left=Infinity, near=Infinity, right=-Infinity, far=-Infinity, area=0
  for (let i=0; i<vertices.length; i++) {
    const [x,z]=vertices[i], [u,v]=vertices[(i+1)%vertices.length]
    left=Math.min(left,x); near=Math.min(near,z)
    right=Math.max(right,x); far=Math.max(far,z)
    area+=x*v-u*z
  }
  const points = area>0 ? vertices.slice().reverse() : vertices
  for (const [x,z,w,d,yaw=0] of o.proxies) {
    p.solid(x,(base+top)/2,z,w,top-base,d,{yaw})
  }
  return profile(p,points,(left+right)/2,(near+far)/2,right-left,far-near,top,type,color,o,true)
}

// Clip the other building's footprint to a shallow strip in front of the
// face, then subtract the occupied interval from the available storefronts.
export function cutOut(f, points, depth, free) {
  let min=Infinity,max=-Infinity
  const edge=points[points.length-1]
  let ax=(edge[0]-f.x)*f.nz-(edge[1]-f.z)*f.nx
  let ay=(edge[0]-f.x)*f.nx+(edge[1]-f.z)*f.nz
  for (let i=0; i<points.length; i++) {
    const x=points[i][0]-f.x, z=points[i][1]-f.z
    const bx=x*f.nz-z*f.nx, by=x*f.nx+z*f.nz
    if (Math.max(ay,by)>.0001 && Math.min(ay,by)<depth) {
      const t=by===ay?0:(.0001-ay)/(by-ay), u=by===ay?1:(depth-ay)/(by-ay)
      const a=ax+(bx-ax)*Math.max(0,Math.min(t,u))
      const b=ax+(bx-ax)*Math.min(1,Math.max(t,u))
      min=Math.min(min,a,b)
      max=Math.max(max,a,b)
    }
    ax=bx;ay=by
  }
  if (max-min<=.0001) return
  for (let i=free.length-1; i>=0; i--) {
    const item=free[i], start=item[0], end=item[1]
    if (max<=start || min>=end) continue
    if (start>=min-.001) {
      if (end<=max+.001) free.splice(i,1)
      else item[0]=max
    } else {
      item[1]=min
      if (end>max+.001) free.splice(i+1,0,[max,end])
    }
  }
}

export function expose(p) {
  for (const m of p.masses) for (const f of m.faces) {
    const a=f.width*.5
    let visible
    if (m.ground) f.openings=[[-a,a]]
    for (const other of p.masses) {
      if (other===m) continue
      if (m.ground && other.base < -14.95 && other.top > -18.9) {
        cutOut(f,other.points,1.05,f.openings)
      }
      if (other.base <= f.base+.001 && other.top >= f.top-.001) {
        visible ??= [[-a,a]]
        cutOut(f,other.points,.001,visible)
      }
    }
    f.hidden = visible?.length===0
    if (m.ground && !f.openings.length) f.street=false
  }
}

// The same plan supplies the lightweight shadow shells, permanent collision
// and closable detail batches. All artist coordinates are relative to one
// city block, except Y which measures elevation throughout the game.
export class Block {
  constructor(ctx,k,n,name=district(k,n),layout={}) {
    this.x=layout.x??82*k-16
    this.z=layout.z??(n===-1?-110:74*n-29)
    this.k=k
    this.n=n
    this.width=layout.width??56
    this.depth=layout.depth??(n===-1?55:54)
    this.pave=layout.pave!==false
    this.district=name
    this.seed=(layout.seed??(k+17)*82361 + (n+2)*163841 + 0x492c51)>>>0
    this.random=rng(this.seed)
    this.paving=floors[this.seed%floors.length]
    this.parkLife=ctx.parkLife ??= []
    this.masses=[]
    this.shapes=ctx.solid.bind(ctx)
    this.lamp=ctx.light?.bind(ctx)
    this.shade=ctx.contact?.bind(ctx)
    this.draws=[]
    this.left=0
    this.right=this.width
    this.near=0
    this.far=this.depth
    this.high=-19
    if (this.pave)
      this.solid(this.width/2,-19.17,this.depth/2,this.width,.22,this.depth,{tag:'paving',grip:false})
    this.obstacles=[]
  }
  solid(x,y,z,w,h,d,options) {
    this.shapes(this.x+x,y,this.z+z,w,h,d,options)
    const a=options?.yaw??0, c=Math.abs(Math.cos(a)), s=Math.abs(Math.sin(a))
    const u=(w*c+d*s)*.5,v=(w*s+d*c)*.5
    this.left=Math.min(this.left,x-u)
    this.right=Math.max(this.right,x+u)
    this.near=Math.min(this.near,z-v)
    this.far=Math.max(this.far,z+v)
    this.high=Math.max(this.high,y+(h+Math.abs(options?.slope??0)*d)*.5)
    if (this.obstacles && y-h*.5 < -12 && y+h*.5> -19)
      this.obstacles.push({x,y,z,w,h,d,yaw:options?.yaw??0,r:options?.r??0})
  }
  light(x,y,z,radius,color,intensity=1) {
    this.lamp?.(this.x+x,y,this.z+z,radius,color,intensity)
  }
  contact(x,y,z,rx,rz,strength=.45,yaw=0) {
    this.shade?.(this.x+x,y,this.z+z,rx,rz,strength,yaw)
  }
  mass(l,n,r,f,top,type,color,options={}) {
    return rectangular(this,l,n,r,f,top,type,color,options)
  }
  poly(points,top,type,color,options) {
    return polygon(this,points,top,type,color,options)
  }
  draw(range,draw,layer='solid') {
    this.draws.push({range,draw,layer,face:null})
  }
  face(face,range,draw,layer='solid') {
    this.draws.push({range,draw,layer,face})
  }
}

export function emit(b,item) {
  const {face,draw}=item
  if (face) b.push(face.x,0,face.z,face.yaw)
  draw(b)
  if (face) b.pop()
}
