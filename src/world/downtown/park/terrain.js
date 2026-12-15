import { word } from '../../borough/press/type.js'
import { flat, tiles } from '../../borough/parks/site.js'
import { width, depth, road, walk, cuts, spans, gates } from './plan.js'

const buff = {kind:'stone',color:0xb99a82}, base = {kind:'stone',color:0x7f6c70}
const cap = {kind:'stone',color:0xdcc4a6}, pier = {kind:'stone',color:0xc7a88c}
const recess = {kind:'stone',color:0x8f7a78,ao:.8}
const tile = {kind:'ceramic',color:0xd2c3a8}, band = {kind:'ceramic',color:0x3f7c80}
const soffit = {kind:'stone',color:0x3b3444,ao:.7}
const lamp = {kind:'light',color:0xffc06a,glow:1.5}
const brass = {kind:'zinc',color:0xd69a55}
const turf = 0x71884a, slabs = {kind:'stone',color:0x8f8083}
const slab = .8, rail = 1.05

// Take a rectangular notch out of a list of rectangles.
function carve(rects, [l,n,r,f]) {
  const out = []
  for (const [a,b,c,d] of rects) {
    if (l >= c || r <= a || n >= d || f <= b) {
      out.push([a,b,c,d])
      continue
    }
    if (l > a) out.push([a,b,l,d])
    if (r < c) out.push([r,b,c,d])
    const u = Math.max(a,l), v = Math.min(c,r)
    if (n > b) out.push([u,b,v,n])
    if (f < d) out.push([u,f,v,d])
  }
  return out
}

// The four sides of the terrace, each seen as a wall along local X that
// faces local +Z. `sign` is the direction of plan travel along local X.
const sides = [
  {name:'north', x:width*.5, z:0, yaw:Math.PI, sign:-1, length:width, cuts:cuts.x, along:'x'},
  {name:'south', x:width*.5, z:depth, yaw:0, sign:1, length:width, cuts:cuts.x, along:'x'},
  {name:'west', x:0, z:depth*.5, yaw:-Math.PI*.5, sign:1, length:depth, cuts:cuts.z, along:'z'},
  {name:'east', x:width, z:depth*.5, yaw:Math.PI*.5, sign:-1, length:depth, cuts:cuts.z, along:'z'}
]
const portals = {
  north:['HERON GATE','LEDGER ARCH'], south:['MARIGOLD GATE','ORRERY ARCH'],
  west:['LANTERN ROW','PARAPET ROW','QUILL ROW'], east:['TANDEM ROW','KESTREL ROW','WREN ROW']
}

function wall(park, side) {
  const gate = gates.find(g => g.name === side.name)
  const [gl,gn,gr,gf] = gate.rect
  const opening = side.along === 'x' ? [gl,gr] : [gn,gf]
  const breaks = [...side.cuts.map((c,i) => ({a:c[0],c:c[1],portal:i})),{a:opening[0],c:opening[1]}]
    .sort((p,q) => p.a-q.a)
  // Plan position of a point `t` along the side, `out` metres outside.
  const plan = (t, out = 0) => side.along === 'x'
    ? [t,side.z+(side.z ? out : -out)] : [side.x+(side.x ? out : -out),t]
  const local = t => (t-side.length*.5)*side.sign
  const frame = (s, range, draw) => s.view(range,b => {
    b.push(side.x,0,side.z,side.yaw)
    draw(b)
    b.pop()
  })
  let start = 0
  const runs = []
  for (const gap of breaks) {
    runs.push([start,gap.a])
    start = gap.c
  }
  runs.push([start,side.length])
  for (const [a,c] of runs) {
    const mid = (a+c)*.5, [mx,mz] = plan(mid,-.5), s = park.at(mx,mz,'wall')
    const u = local(mid), w = c-a
    const turn = side.along === 'x' ? 0 : Math.PI*.5
    const [px,pz] = plan(mid,-.22)
    s.solid(px,rail*.5,pz,w,rail,.45,turn)
    frame(s,Infinity,b => {
      b.quad([u-w*.5,road,0],[u+w*.5,road,0],[u+w*.5,0,0],[u-w*.5,0,0],buff)
      b.box(u,road+.55,.12,w,1.1,.24,base)
      b.box(u,.12,.1,w,.26,.5,cap)
      b.box(u,.25+rail*.4,-.22,w,rail*.8,.4,buff)
      b.box(u,rail+.1,-.22,w,.2,.58,cap)
    })
    const count = Math.max(1,Math.round(w/9.5))
    frame(s,170,b => {
      for (let i = 0; i <= count; i++) {
        const x = u-w*.5+w*i/count
        b.box(x,(road+rail+.3)*.5,.2,1.25,rail+.3-road,.5,pier)
        b.box(x,rail+.42,.2,1.5,.26,.74,cap)
      }
      for (let i = 0; i < count; i++) {
        const x = u-w*.5+w*(i+.5)/count, span = w/count-2.6
        if (span < 2) continue
        b.quad([x-span*.5,road+1.5,.03],[x+span*.5,road+1.5,.03],[x+span*.5,-.6,.03],[x-span*.5,-.6,.03],recess)
      }
    })
    frame(s,80,b => {
      for (let i = 0; i <= count; i += 2) {
        const x = u-w*.5+w*i/count
        b.box(x,road+3.2,.6,.12,.12,.5,brass)
        b.sphere(x,road+3.05,.86,.24,.3,.24,lamp,6,4)
      }
    })
    for (let i = 0; i <= count; i += 2) {
      const [lx,lz] = plan(a+w*i/count,1.2)
      s.light(lx,road+3,lz,7,0xffb968,.8)
    }
  }
  // Road portals: a pair of piers, a flat arch and the name in brass.
  for (const gap of breaks) {
    if (gap.portal === undefined) continue
    const mid = (gap.a+gap.c)*.5, [mx,mz] = plan(mid,-.5), s = park.at(mx,mz,'wall')
    const u = local(mid), half = (gap.c-gap.a)*.5
    const turn = side.along === 'x' ? 0 : Math.PI*.5
    const [px,pz] = plan(mid,-.22)
    s.solid(px,rail*.5,pz,half*2,rail,.45,turn)
    // The piers either side of the road are as solid as they look. The
    // arch barely dips at its springing, so the clear height is honest.
    for (const e of [-1,1]) {
      const [qx,qz] = plan(mid+e*(half+.1),.35)
      s.solid(qx,(road+rail+.5)*.5,qz,1.7,rail+.5-road,.8,turn)
    }
    const crown = -slab, spring = crown-.5
    const curve = x => crown-(crown-spring)*(x/half)**2
    frame(s,Infinity,b => {
      b.quad([u-half,crown,0],[u+half,crown,0],[u+half,0,0],[u-half,0,0],buff)
      b.box(u,.25+rail*.4,-.22,half*2,rail*.8,.4,buff)
      b.box(u,rail+.1,-.22,half*2,.2,.58,cap)
      b.box(u,.12,.1,half*2,.26,.5,cap)
      for (let i = 0; i < 12; i++) {
        const x0 = -half+half*2*i/12, x1 = x0+half/6
        b.quad([u+x0,curve(x0),0],[u+x1,curve(x1),0],[u+x1,crown,0],[u+x0,crown,0],buff)
        b.quad([u+x0,curve(x0)-.45,.14],[u+x1,curve(x1)-.45,.14],[u+x1,curve(x1),.14],[u+x0,curve(x0),.14],cap)
      }
      for (const e of [-1,1]) {
        b.box(u+e*(half+.1),(road+rail+.5)*.5,.35,1.7,rail+.5-road,.8,pier)
        b.box(u+e*(half+.1),rail+.65,.35,2,.3,1.05,cap)
      }
      b.box(u,crown-.45,.2,1,.7,.5,cap)
    })
    frame(s,200,b => {
      word(b,portals[side.name][gap.portal],u,-.42,.06,.5,{kind:'zinc',color:0xf2cf93,glow:.12},.9)
      for (const e of [-1,1]) b.sphere(u+e*(half+.1),rail+1.05,.35,.34,.4,.34,lamp,6,4)
    })
  }
}

function stairs(park, gate) {
  const [l,n,r,f] = gate.rect
  const x = (l+r)*.5, z = (n+f)*.5, yaw = gate.turn*Math.PI*.5
  const across = gate.turn%2 ? f-n : r-l, run = gate.turn%2 ? r-l : f-n
  const rise = -walk, s = park.at(x,z,'stair')
  s.solid(x,walk*.5-.25,z,across,.5,run,yaw,{slope:rise/run})
  const a = across*.5, c = run*.5
  for (const e of [-1,1]) {
    const u = Math.cos(yaw)*e*(a+.25), v = -Math.sin(yaw)*e*(a+.25)
    s.solid(x+u,rail*.5,z+v,.45,rail,run,yaw)
  }
  s.view(Infinity,b => {
    b.push(x,0,z,yaw)
    b.quad([-a,walk,-c],[a,walk,-c],[a,0,c],[-a,0,c],{kind:'stone',color:0xa88f80})
    for (const e of [-1,1]) {
      // Cheek walls carry the parapet out to a pier at the kerb.
      const q = [[e*a,walk,-c],[e*a,0,c],[e*a,0,-c]]
      b.tri(...(e > 0 ? q : [q[0],q[2],q[1]]),buff)
      b.box(e*(a+.25),rail*.5+.1,0,.5,rail+.2,run,buff)
      b.box(e*(a+.25),rail+.3,0,.66,.2,run+.1,cap)
      b.box(e*(a-.4),walk+1.1,-c-.55,1.5,2.2,1.5,pier)
      b.box(e*(a-.4),walk+2.3,-c-.55,1.8,.24,1.8,cap)
    }
    b.pop()
  })
  s.view(160,b => {
    b.push(x,0,z,yaw)
    const steps = 30
    for (let i = 0; i < steps; i++) {
      const y = walk+rise*(i+1)/steps, w = c*2/steps
      b.box(0,y-.09,-c+w*(i+.5),across,.18,w+.02,{kind:'stone',color:i%10 === 9 ? 0xcdb49a : 0xb39a88})
    }
    for (const e of [-1,0,1]) {
      b.beam([e*a*.5,walk+.95,-c],[e*a*.5,.95,c],.09,.09,brass)
      for (let i = 0; i <= 4; i++) {
        const t = i/4
        b.box(e*a*.5,walk+rise*t+.47,-c+2*c*t,.07,.95,.07,brass)
      }
    }
    for (const e of [-1,1]) b.sphere(e*(a-.4),walk+2.85,-c-.55,.42,.5,.42,lamp,7,4)
    b.pop()
  })
  const u = Math.sin(yaw)*(-c-1.2), v = Math.cos(yaw)*(-c-1.2)
  s.light(x+u,walk+3,z+v,9,0xffb968,1)
}

function tunnels(park, cells) {
  // The earth faces of each room where they look onto a road.
  for (const [l,n,r,f] of cells) {
    const s = park.at((l+r)*.5,(n+f)*.5)
    s.view(Infinity,b => {
      const face = (x0,z0,x1,z1) => {
        b.quad([x0,road,z0],[x1,road,z1],[x1,-slab,z1],[x0,-slab,z0],tile)
        b.quad([x0,road+1.2,z0],[x1,road+1.2,z1],[x1,road+1.55,z1],[x0,road+1.55,z0],band)
      }
      const o = .02
      if (l > 0) face(l-o,n,l-o,f)
      if (r < width) face(r+o,f,r+o,n)
      if (n > 0) face(r,n-o,l,n-o)
      if (f < depth) face(l,f+o,r,f+o)
    })
  }
  const roof = (s, l, n, r, f) => s.view(Infinity,b => {
    b.quad([l,-slab,n],[r,-slab,n],[r,-slab,f],[l,-slab,f],soffit)
  })
  for (const [a,c] of cuts.x) {
    for (let z = 0; z < depth; z += 69) {
      const far = Math.min(depth,z+69), x = (a+c)*.5
      const s = park.at(x,(z+far)*.5,'road')
      roof(s,a,z,c,far)
      s.view(190,b => {
        for (let v = z+6; v < far; v += 11.5) b.box(x,-slab-.08,v,1.1,.14,4.2,lamp)
      })
      s.light(x,-slab-1,(z+far)*.5,16,0xffb65c,1.3)
    }
  }
  for (const [a,c] of cuts.z) for (const [l,r] of spans.x) {
    const z = (a+c)*.5, s = park.at((l+r)*.5,z,'road')
    roof(s,l,a,r,c)
    s.view(190,b => {
      for (let u = l+6; u < r; u += 11.5) b.box(u,-slab-.08,z,4.2,.14,1.1,lamp)
    })
    s.light((l+r)*.5,-slab-1,z,16,0xffb65c,1.3)
  }
}

// A kerbed walk between the wall and the surrounding streets.
function pavement(park) {
  const roads = {x:cuts.x.map(([a,c]) => [a+1,c-1]), z:cuts.z.map(([a,c]) => [a+1,c-1])}
  const strips = []
  const pieces = (list, from, to) => {
    const out = []
    let start = from
    for (const [a,c] of list) {
      out.push([start,a])
      start = c
    }
    out.push([start,to])
    return out
  }
  for (const [a,c] of pieces(roads.x,-4,width+4)) strips.push([a,-4,c,0],[a,depth,c,depth+4])
  for (const [a,c] of pieces(roads.z,0,depth)) strips.push([-4,a,0,c],[width,a,width+4,c])
  for (const [l,n,r,f] of strips) {
    const x = (l+r)*.5, z = (n+f)*.5
    const s = park.at(Math.max(1,Math.min(width-1,x)),Math.max(1,Math.min(depth-1,z)),'kerb')
    s.solid(x,walk-.13,z,r-l,.26,f-n,0,{tag:'paving',grip:false})
    s.view(Infinity,b => {
      flat(b,x,walk,z,r-l,f-n,slabs)
      b.box(x,walk-.08,z,r-l+.3,.14,f-n+.3,{kind:'stone',color:0x6d6068})
    })
    s.paint(110,b => tiles(b,x,walk+.012,z,r-l,f-n,slabs,'slab',4))
  }
}

export function terrain(park) {
  let cells = []
  for (const [l,r] of spans.x) for (const [n,f] of spans.z) cells.push([l,n,r,f])
  const rooms = cells
  for (const gate of gates) cells = carve(cells,gate.rect)
  const covers = []
  for (const [a,c] of cuts.x) covers.push([a,0,c,depth])
  for (const [a,c] of cuts.z) for (const [l,r] of spans.x) covers.push([l,a,r,c])
  for (const [l,n,r,f] of cells) {
    const s = park.at((l+r)*.5,(n+f)*.5)
    s.solid((l+r)*.5,(road-.1)*.5,(n+f)*.5,r-l,.1-road,f-n)
    s.view(Infinity,b => flat(b,(l+r)*.5,.02,(n+f)*.5,r-l,f-n,turf))
  }
  for (const [l,n,r,f] of covers) {
    const s = park.at((l+r)*.5,(n+f)*.5)
    s.solid((l+r)*.5,-slab*.5,(n+f)*.5,r-l,slab,f-n)
    s.view(Infinity,b => flat(b,(l+r)*.5,.02,(n+f)*.5,r-l,f-n,turf))
  }
  // Mown turf close to, one print per room.
  for (const room of park.list) {
    const s = park.at(room.x+1,room.z+1,'turf')
    const w = room.right-room.x, d = room.far-room.z
    s.paint(125,b => tiles(b,room.x+w*.5,.034,room.z+d*.5,w,d,{color:turf,kind:'leaf'},'lawn',6.5))
  }
  for (const side of sides) wall(park,side)
  for (const gate of gates) stairs(park,gate)
  tunnels(park,rooms)
  pavement(park)
}
