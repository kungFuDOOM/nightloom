import { Matrix4, Vector3 } from 'three'
import { Batch, rng } from '../batch.js'
import { octagon, lancetPoint, site, abutment, shaft, soffit } from './tower/structure.js'
import { tideWalk } from './tower/landing.js'
import { crown } from './tower/crown.js'
import { masonryDetail } from './tower/stone.js'
import { gallery } from './tower/tablet.js'

const stone = (color, ao = 1, glow = 0) => ({color, kind:'stone', ao, glow})
const ink = 0x352d40, copper = 0x936a59, bronze = 0x645258
const faces = [0x6e535b,0x7b5255,0xba8167,0xe5aa6e,0x8b7168,0x695362,0x705864,0x604857]
const staves = [-18.65,0,18.65]
const both = [-1,1]

const lerp = (a,b,t) => [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]

// The river bounces warm light into the deep stone reveals. Grade it
// across each face and let individual courses interrupt the highlight.
function reveal(b,x,p,q,r,t,ao) {
  const y = .5*(r[1]+p[1]), outer = x > 9
  const f = .53+.31*Math.sin(y*4.42+x)+.12*Math.sin(y*23)
  const k = .78+.22*f
  const bands = outer ? [
    [.48,0x80525a],[.69+.05*f,0x9c625d],[.79,0xbf7156],[.88+.05*f,0xf69358],
    [1,[1.89*k,1.33*k,.87*k]]
  ] : [
    [.14,0x6e4e56],[.32,0xab7365],[.54+.12*f,0xcf8663],
    [.83,[1.14*k,.81*k,.64*k]],[1,[1.8*k,1.24*k,.92*k]]
  ]
  const fade = ao * Math.min(1,.53+Math.max(0,y-15)*.037)
  const flood = Math.max(.04,.73-(y-16)*.022)
  let a=p, d=t
  for (const [v,c] of bands) {
    const e = lerp(p,q,v), h = lerp(t,r,v)
    b.quad(a,e,h,d,stone(c,fade,-flood*v))
    a=e
    d=h
  }
}

function moulding(b, x, w, d, c, rings) {
  let last
  for (const [y, extra, tone, ao = 1] of rings) {
    const ring = octagon(x, y, w+extra*2, d+extra*2, c + extra*.24)
    if (last) for (let i=0; i<8; i++) {
      const j=(i+1)%8
      if (i===2 && tone==null && y<=46) reveal(b,x,last[i],last[j],ring[j],ring[i],ao)
      else {
        const shaft = tone==null && y<=46 && i===0
        const pool = shaft ? Math.max(.022,.28-(y-15)*.012) : 0
        b.quad(last[i],last[j],ring[j],ring[i],stone(tone ?? faces[i],shaft ? ao*.67 : ao,-pool))
      }
    }
    last = ring
  }
  for (let i=2; i<8; i++) b.tri(last[0],last[i-1],last[i],stone(0xd69e7d))
}

function masonry(b,wire,point,random) {
  // Individual slabs in the lee of the cutwater. Stagger the bed joints
  // and darken stone below the high-water stain.
  const zAt = y => 7.57-(y+18.8)*.0673
  for (const side of both) {
    for (let j=0; j<20; j++) {
      const y = -18.8+j*1.19, height=1.15
      let x=4.17-j*.055
      const end = 14.5+j*.054, z=zAt(y)
      for (let joint=0; joint<9 && x<end-.25; joint++) {
        const x1 = Math.min(end,x+1.6+random()*2.6)
        const v = .78+random()*.19
        const tone = y<-9 ? [v*.36,v*.29,v*.36] : [v*.48,v*.38,v*.4]
        b.quad([side*x,y,z],[side*x1,y,z],[side*x1,y+height,zAt(y+height)],
          [side*x,y+height,zAt(y+height)],stone(tone, j<3 || j>16 ? .76 : 1))
        x=x1+.055
      }
    }
  }
  for (const x of [-18.65,0,18.65]) {
    const e = x===0 ? 1 : Math.sign(x)
    for (let j=0; j<8; j++) {
      const u = x+e*(.7+random()*1.9), top=4.6-random()*.57
      const end = top-random()*8.9, d=random()*.53+.16
      const z=6.42
      b.quad([u,top,z],[u+d,top,z],[u+d*.8,end,z+.079*(top-end)],
        [u+d*.34,end+.45,z+.079*(top-end)],stone(0x544451,.8))
    }
  }
  const steel={kind:'iron',color:0x54404d}
  // Bracketed inspection gallery and tide ladder.
  b.box(0,-18.86,8.13,37,.26,1.3,steel)
  for (let j=-6;j<=6;j++) b.beam([j*2.89,-20,7.62],[j*2.89,-18.97,8.69],.14,.18,steel)
  for (const x of [16.76,17.55]) wire.line(point(x,-18.64,8.75),point(x,4.92,7.32),.128,ink)
  for (let i=0;i<40;i++) {
    const y = -18.28+i*.587, z=8.79-i*.035
    wire.line(point(16.77,y,z),point(17.56,y,z),.072,i%7===0 ? 0xca7660 : 0x724e54)
  }
  b.box(17.14,4.65,6.95,2.9,.19,1.97,steel)
  b.box(17.14,4.84,7.61,2.9,.28,.35,ink)
  // Recessed maintenance doors, short copper hood over each doorway.
  for (const x of [-9.51,9.51]) {
    b.box(x,-17.34,7.42,2.05,2.88,.39,ink)
    b.box(x,-17.32,7.7,1.7,2.53,.21,steel)
    b.box(x,-15.79,7.8,2.41,.31,1.07,bronze)
    b.box(x,-15.54,7.88,2.43,.19,1.19,0x83635b)
    wire.bulb(point(x,-15.99,8.2),.186,0xff863f,.81)
  }
}

function foundation(b, wire, point, near, random, active) {
  moulding(b,0,46,14.8,4,[
    [-26,2],[-21.3,2,0x433747],[-21,1.7,0x795654],[-20.6,1.7,bronze],
    [-19.8,.55,0x463947],[-19.1,.55,copper],[-18.8,0,0xb8886d],
    [-9,-.65,0x604e5c],[5,-1.6,0x73595e],[5.2,-1.1,ink],
    [6,-1.1,0x86605b],[6.5,-.4,0x4e3b4e],[7.35,-.4,0x996f61],
    [7.6,-1,0xb0826f],[9.65,-1.1,0x4a3949]
  ])
  // Recesses, pilasters and damp stonework at the tide line.
  for (const x of staves) {
    moulding(b,x,4.7,11.8,.65,[
      [-19,2],[-8.5,1.04,0x755360],[5,.36,0x8b6560],[6,.36,0x453748],
      [6.55,.7,0x554351],[7.28,.7,0x886261],[8,.2,0xa78068],[10,.2,bronze]
    ])
    if (!near || active) continue
    for (let i=0; i<15; i++) {
      const u = x - 2.4 + 4.8 * random(), y = 4 - random()*22
      const q = (4-y)*.068
      wire.line(point(u,y,6.55+q),point(u+.08,y-1-random()*3,6.8+q),
        .12+random()*.37,random()>.75 ? 0xb4715a : ink,.27)
    }
  }
  if (active) return
  for (let i=0; i<12; i++) {
    const y = i*1.84 - 18
    const z = 7.5-(y+18)*.068
    for (const s of both) {
      const end = 15 - random()*1.1
      wire.line(point(s*3.1,y,z),point(s*end,y,z),.074,0x422f3d,.76)
    }
  }
  if (near) masonry(b,wire,point,random)
  // A maintenance walk under the first setback.
  for (const y of [-18.9,-17.72]) {
    wire.line(point(-19,y,8.42),point(19,y,8.42), y < -18 ? .3 : .09,ink)
  }
  for (let i=-9; i<=9; i++)
    wire.line(point(2*i,-19,8.42),point(2*i,-17.68,8.42),.1,ink)
  wire.bulb(point(22.65,-14.4,-1),.34,0xff4b27)
  wire.bulb(point(22.65,-14.4,1),.32,0xff4b27)
}

function pilaster(b, wire, point, x, near, random, active) {
  const w = x===0 ? 5.5 : 5
  moulding(b,x,w,6.1,.5,[
    [8,1.22],[12,1,0x544455],[12.42,1,0x75504d],[12.7,.68,0xd5986b],
    [14,.68,0x997065],[14.3,.84,ink],[14.72,.84,0x896c64],
    [14.94,.46,0xc38b72],[15.33,.46,0x573f4b],[15.65,.25,0x976453]
  ])
  // Each course has its own tone. The stagger is easiest to see in the
  // grazing orange light on the arrises of the near piers.
  const courses = [[15.53,.25]]
  const n = near ? 22 : 9
  for (let i=0; i<n; i++) {
    const f=(i+1)/n, y = 15.53+17.3*f, u=.25-f*.25
    courses.push([y,u,null,.80+.09*random()+.08*f])
    if (!active && near && i%2===0) {
      const z = 3.21+u, d = random()*2.7-1.35
      wire.line(point(x-w*.35,y,z),point(x+w*.35,y,z),.067,ink,.72)
      wire.line(point(x+d,y,z),point(x+d,y+.8,z),.055,ink,.68)
      const a = x+w/2+u+.26, f = .08+random()*.12
      wire.line(point(a,y,1.84),point(a,y,-1.78),f,ink,.32)
      if (i%4===2)
        wire.line(point(a,y,1.19),point(a,y+.81,1.17),.08,ink,.4)
    }
  }
  moulding(b,x,w,5.9,.55,courses)
  moulding(b,x,w,5.9,.54,[
    [32.5,0],[32.78,.22,ink],[33,.22,0xb37b62],[33.17,.08,0xc89878],
    [33.47,.08,bronze],[33.75,.43,ink],[34.16,.43,copper],[34.38,0,0xf3ad78]
  ])
  moulding(b,x,w,5.9,.54,[
    [34.35,0],
    ...Array.from({length:14},(_,i)=>[34.35+(i+1)*.83,.04*i/13,null,.77+.16*random()]),[46.3,.2,ink],[46.78,.2,0x996f62],
    [47,.04,0xe3a376],[47.76,.04,0x594757],[47.98,.43,ink],[48.35,.43,0x896455],
    [48.63,.12,0xd69a72],[50.4,.12,null,.75],[50.81,.54,0x4e3e4f],[51.17,.54,copper],
    [51.65,.9,ink],[52.34,.9,null,.86],[52.52,.65,0xe09a65],[53.85,.65,null,.92],
    [54.1,1.1,ink],[54.7,1.1,0x997461],[54.95,1.16,0xc98968],
    [55.3,.76,0xefa575],[55.57,.66,0xaa7760]
  ])
  // Buttress and saddle under each bundle of spun wire.
  for (const z of both) {
    b.box(x,41,z*3.01,w*.62,13.35,.41,stone(0x796064,.87))
    b.box(x,49.34,z*3.32,w*.65,1.41,.4,stone(0x876259))
    b.box(x,52.8,z*3.62,w*.64,1.55,.58,ink)
    b.box(x,52.45,z*4,w*.81,.32,.83,{color:bronze,kind:'iron'})
    b.box(x,53.92,z*3.97,w*.77,.28,1.02,stone(0x996251))
    for (const s of both) {
      b.box(x+s*w*.32,52.9,z*4,.29,1.1,.35,stone(0x8b675b))
    }
  }
  // Hairline rim and interrupted highlights, warm edges against cool sky.
  for (const [y0,y1,col,a,d] of [
    [15.6,27.2,0xffae74,.67,.18],[24,31.9,0xffdcc0,.86,.34],
    [34.3,39.1,0xffe4ba,.95,.4],[39.1,43.2,0xf69063,.65,.24],
    [43.2,46.25,0xffbd74,.87,.23],[50,51.4,0xffd38d,.87,.27]
  ]) {
    const u = x+w*.5+.15
    wire.line(point(u+Math.max(0,33-y0)*.015,y0,-1.97),
      point(u+Math.max(0,33-y1)*.015,y1,-1.97),d,col,a,x>0 ? 1.54 : .54)
  }
  if (!active) for (const sign of both) {
    b.box(x+sign*1.39,15.14,3.99,1.34,.26,.7,{color:ink,kind:'iron'})
    b.box(x+sign*1.39,15.36,4,.93,.18,.53,{color:0xffb65f,kind:'light',glow:-1.5})
    wire.bulb(point(x+sign*1.4,15.52,4.21),.217,0xff9958,.6)
  }
  if (x !== 0) {
    const u = x+Math.sign(x)*1.72
    wire.line(point(u,55.4,0),point(u,56.6,0),.15,ink)
    wire.bulb(point(u,56.66,0),.27,0xff281e,.94,.7)
  }
}

// Two circular arcs meet at a cusp above the spring course. The archivolts
// are stepped in section, with separate stones for the outermost ring.
function lancet(b, wire, point, x, random) {
  for (const s of both) {
    const arch = (t,d,z) => lancetPoint(x,s,t,d,z)
    const n=11
    for (let i=0; i<n; i++) {
      const u=i/n, v=(i+1)/n
      if (s<0) {
        for (const [z0,z1,c] of [[-2.28,-1.7,[1.64,1.05,.79]],[-1.7,-.47,0xe39c79],
          [-.47,1.1,0xb57766],[1.1,2.28,0x91585a]]) {
          b.quad(arch(u,0,z0),arch(u,0,z1),arch(v,0,z1),arch(v,0,z0),
            stone(c,1-.66*v,-.29*(1-v)))
        }
      } else {
        b.quad(arch(u,0,-2.28),arch(u,0,2.28),arch(v,0,2.28),arch(v,0,-2.28),
          stone(0x825e60,.78-.3*v))
      }
      for (const face of both) {
        let p = arch(u,0,2.28*face), q = arch(v,0,2.28*face)
        const bands = [[.36,2.64,0xb08266],[.6,2.64,0x48344a],[.9,2.94,0x98695a],
          [1.59,2.94,i%2 ? 0x986f5c : 0x88635b],[1.8,3.04,0xaa775d],[2.01,2.65,0x584557]]
        for (const [d,z,c] of bands) {
          const a=arch(u,d,z*face), f=arch(v,d,z*face)
          b.quad(p,q,f,a,stone(c,.89+random()*.09))
          p=a
          q=f
        }
        b.quad(p,q,[q[0],46.75,face*2.65],[p[0],46.75,face*2.65],stone(0x806062,.94))
      }
      if (s < 0) {
        const a = arch(u,.04,2.45), f = arch(v,.04,2.45)
        wire.line(point(...a),point(...f),.14,0xffb676,.58*(1-u)+.11)
      }
    }
  }
  // Raised keystone, blind panel, and deep cornice shadow over the tracery.
  for (const s of both) {
    const z = s*3.26
    b.quad([x-.43,44.53,z],[x+.43,44.53,z],[x+.88,46.67,z],[x-.88,46.67,z],stone(0xb78264))
    b.box(x,46.7,s*2.88,13.58,.31,.54,stone(0x644552))
    b.box(x,49.93,s*2.73,11.17,1.58,.46,stone(0x604c53))
    b.box(x,50.14,s*3,10.24,1.1,.39,stone(0x896361))
    for (let i=-4; i<=4; i++) {
      b.box(x+i*1.25,52.47,s*3.29,.47,.61,.58,stone(0x87655e))
    }
  }
  b.box(x,49.78,0,14.5,6.1,5.16,stone(0x7f5d5d))
  b.box(x,48,0,14.55,.44,6.33,stone(0x8c685d))
  b.box(x,51.94,0,14.55,.74,6.86,stone(0x453748))
  b.box(x,53.08,0,14.55,.89,7.49,stone(0x94695e))
  b.box(x,53.89,0,14.55,.83,6.82,stone(0x885f5b))
}

export function tower(b, wire, s, skew, random, ctx, frame) {
  const near = s===0, active = ctx?.crossing===true
  const point = (x,y,z) => [x,y,z-s-skew*x]
  const plan = new Matrix4().set(1,0,0,0, 0,1,0,0, -skew,0,1,-s, 0,0,0,1)
  b.push(plan)
  foundation(b,wire,point,near,random,active)
  for (const x of staves) pilaster(b,wire,point,x,near,random,active)
  for (const x of [-9.45,9.45]) lancet(b,wire,point,x,random)
  if (!active) b.box(0,55.75,0,1.4,.58,1.4,ink)
  wire.line(point(0,55.9,0),point(0,65.8,0),.22,0x604153)
  wire.line(point(.12,56.1,0),point(.12,65.8,0),.09,0xfbc078,.78)
  if (!active) b.rod([0,65.57,0],[0,65.99,0],.27,stone(0xe3a456),6,.19)
  b.pop()
  if (!active) return

  const layout = site(ctx,frame,s,skew), h = new Batch().push(frame)
  const detail = rng(near ? 728 : 231)
  abutment(layout)
  for (const x of staves) shaft(layout,x,x===0 ? 5.5 : 5)
  for (const x of [-9.45,9.45]) soffit(layout,x)
  tideWalk(b,h,wire,layout)
  crown(b,h,layout,detail)
  masonryDetail(h,plan,detail)
  gallery(b,h,wire,layout,near)
  const mesh = h.pop().build(ctx,{name:'East River · tide walk and crown galleries'})
  const middle = new Vector3(0,18,-s).applyMatrix4(frame)
  ctx.tick((t,dt,camera) => {
    mesh.visible = middle.distanceToSquared(camera.position) < 128*128
  })
}
