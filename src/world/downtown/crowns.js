import { word } from '../borough/press/type.js'

const amber = {kind:'light', color:0xffbf65, glow:-1.65}
const opal = {kind:'light', color:0xffe9c4, glow:-1.8}
const ruby = {kind:'light', color:0xff503c, glow:1.86}
const steel = {kind:'iron', color:0x4b4d63}
const dark = {kind:'iron', color:0x2c2c40}
const shade = {color:0x33293d, ao:.7}

export function blend(a, b, t) {
  const f = n => Math.round((a>>n&255)*(1-t)+(b>>n&255)*t)
  return f(16)<<16 | f(8)<<8 | f(0)
}

// Everything on a roof is drawn in the frame of the storey it stands on:
// origin at the centre of the slab, turned with the building.
function rooftop(p, m, range, draw) {
  p.draw(range,b => {
    b.push(m.x,m.top,m.z,m.yaw)
    draw(b)
    b.pop()
  })
}

function solid(p, m, x, y, z, w, h, d, options = {}) {
  const c = Math.cos(m.yaw), s = Math.sin(m.yaw)
  p.solid(m.x+c*x+s*z,m.top+y,m.z-s*x+c*z,w,h,d,{...options,yaw:m.yaw+(options.yaw ?? 0)})
}

// Wind the corners so the face looks toward the given direction.
function facing(b, q, out, style) {
  const [a,c,,d] = q
  const u = [c[0]-a[0],c[1]-a[1],c[2]-a[2]], v = [d[0]-a[0],d[1]-a[1],d[2]-a[2]]
  const n = [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
  if (n[0]*out[0]+n[1]*out[1]+n[2]*out[2] < 0) q = [q[3],q[2],q[1],q[0]]
  b.quad(...q,style)
}

function claim(m) {
  m.roof = false
  m.mural = false
}

function beacon(b, y, radius = .34) {
  b.rod([0,y-.5,0],[0,y+.35,0],radius,ruby,6)
}

// Aircraft warning mast with stays and a pair of dishes.
export function mast(p, m, x, z, h) {
  solid(p,m,x,h*.5,z,.7,h,.7)
  rooftop(p,m,Infinity,b => {
    b.push(x,0,z)
    b.rod([0,0,0],[0,h*.55,0],.42,steel,6,.3)
    b.rod([0,h*.55,0],[0,h,0],.26,steel,6,.09)
    b.box(0,.5,0,2.4,1,2.4,dark)
    beacon(b,h)
    b.pop()
  })
  rooftop(p,m,260,b => {
    b.push(x,0,z)
    for (let i = 1; i < 4; i++) {
      const y = h*(.18+.19*i)
      b.box(0,y,0,2.6-i*.5,.14,.14,steel)
      b.box(0,y,0,.14,.14,2.6-i*.5,steel)
    }
    b.rod([0,h*.32,0],[0,h*.36,0],.75,{kind:'zinc',color:0xcfd3d9},8)
    b.rod([0,h*.55-.3,0],[0,h*.55+.3,0],.5,ruby,6)
    b.pop()
  })
}

// A stepped stone base, a glazed lantern and a needle. The landmark of
// the older generation of towers and the tallest thing on its block.
export function spire(p, m, h, color = 0x4f7f7c, glass = amber) {
  claim(m)
  const size = Math.min(m.w,m.d)
  const metal = {kind:'zinc',color}, rib = {kind:'zinc',color:blend(color,0xf3c57a,.62)}
  const stone = {kind:m.kind === 'iron' ? 'zinc' : 'stone',color:blend(m.color,0xe8cfae,.3)}
  const steps = [[.8,.07],[.62,.09],[.46,.1],[.32,.12]]
  let y = 0
  const rings = []
  for (const [scale,rise] of steps) {
    const w = size*scale, hh = h*rise
    rings.push([y,w,hh])
    solid(p,m,0,y+hh*.5,0,w,hh,w)
    y += hh
  }
  const drum = y, needle = h-drum, radius = size*.1
  solid(p,m,0,drum+needle*.3,0,radius*1.3,needle*.6,radius*1.3)
  solid(p,m,0,drum+needle*.8,0,.6,needle*.4,.6)
  rooftop(p,m,Infinity,b => {
    for (const [at,w,hh] of rings) {
      b.box(0,at+hh*.5,0,w,hh,w,stone)
      b.box(0,at+hh-.3,0,w+.5,.6,w+.5,rib)
    }
    b.rod([0,drum,0],[0,drum+needle*.24,0],radius*1.5,metal,8,radius)
    b.rod([0,drum+needle*.24,0],[0,drum+needle*.62,0],radius,metal,8,radius*.34)
    b.rod([0,drum+needle*.62,0],[0,h,0],radius*.34,rib,6,.1)
    beacon(b,h)
  })
  rooftop(p,m,Infinity,b => {
    // Tall lit openings on every face of the three upper steps.
    for (let i = 1; i < rings.length; i++) {
      const [at,w,hh] = rings[i]
      for (let j = 0; j < 4; j++) {
        b.push(0,0,0,j*Math.PI*.5)
        const count = 4-i, span = w*.72/count
        for (let k = 0; k < count; k++) {
          const x = (k-(count-1)*.5)*span
          b.quad([x-span*.3,at+hh*.14,w*.5+.06],[x+span*.3,at+hh*.14,w*.5+.06],
            [x+span*.3,at+hh*.8,w*.5+.06],[x-span*.3,at+hh*.8,w*.5+.06],glass)
        }
        b.pop()
      }
    }
  })
  rooftop(p,m,300,b => {
    for (const [at,w,hh] of rings) {
      for (let j = 0; j < 4; j++) {
        b.push(0,0,0,j*Math.PI*.5+Math.PI*.25)
        // Corner buttress with a finial on each shoulder.
        const r = w*Math.SQRT1_2
        b.box(0,at+hh*.55,r-.2,1.1,hh*1.1,1.1,stone)
        b.rod([0,at+hh*1.1,r-.2],[0,at+hh*1.1+2.2,r-.2],.42,rib,4,.05)
        b.pop()
      }
    }
    for (let j = 0; j < 8; j++) {
      const t = j*Math.PI*.25, u = Math.sin(t), v = Math.cos(t)
      b.beam([u*radius*1.5,drum,v*radius*1.5],[u*radius,drum+needle*.24,v*radius],.22,.22,rib)
    }
    b.rod([0,drum+needle*.24-.2,0],[0,drum+needle*.24+.35,0],radius*1.16,rib,8)
    b.rod([0,drum+needle*.62-.2,0],[0,drum+needle*.62+.3,0],radius*.5,rib,8)
  })
}

// Four pitched faces of patinated metal and a lit eye near the apex.
export function pyramid(p, m, h, color = 0x3f7a78, steep = .84) {
  claim(m)
  const {w,d} = m
  const metal = {kind:'zinc',color}, seam = {kind:'zinc',color:blend(color,0xf2d9a2,.55)}
  const rise = h*steep, u = w*.1, v = d*.1
  // Each face is a row of narrow ramps that stop at the hips, so a foot
  // on the roof meets the metal wherever it lands.
  const strips = 7
  for (let j = 0; j < 4; j++) {
    const yaw = j*Math.PI*.5, across = j%2 ? d : w, along = j%2 ? w : d
    const a = across*.5, c = along*.5, slope = -rise/(c*.9), co = Math.cos(yaw), si = Math.sin(yaw)
    for (let i = 0; i < strips; i++) {
      const x = -a+across*(i+.5)/strips
      const start = Math.max(c*.1,c*Math.abs(x)/a), mid = (start+c)*.5
      const top = rise*(c-mid)/(c*.9)
      solid(p,m,co*x+si*mid,top-rise*.5,-si*x+co*mid,across/strips,rise,c-start,{yaw,slope})
    }
  }
  solid(p,m,0,rise*.5,0,u+1,rise,v+1)
  solid(p,m,0,rise+(h-rise)*.5,0,.6,h-rise,.6)
  const low = [[-w/2,0,d/2],[w/2,0,d/2],[w/2,0,-d/2],[-w/2,0,-d/2]]
  const high = [[-u/2,rise,v/2],[u/2,rise,v/2],[u/2,rise,-v/2],[-u/2,rise,-v/2]]
  rooftop(p,m,Infinity,b => {
    for (let i = 0; i < 4; i++) {
      const j = (i+1)%4
      b.quad(low[i],low[j],high[j],high[i],metal)
    }
    b.box(0,rise+.7,0,u+.5,1.4,v+.5,opal)
    b.rod([0,rise+1.4,0],[0,h,0],Math.min(u,v)*.3,seam,6,.08)
    beacon(b,h)
  })
  rooftop(p,m,Infinity,b => {
    // A band of light below the cap and a dormer in each face.
    const at = (t,i) => low[i].map((c,k) => c+(high[i][k]-c)*t)
    for (let i = 0; i < 4; i++) {
      const j = (i+1)%4
      const out = [low[i][0]+low[j][0],.6*(w+d),low[i][2]+low[j][2]]
      const lift = q => q.map(c => [c[0]+out[0]*.004,c[1]+.05,c[2]+out[2]*.004])
      facing(b,lift([at(.74,i),at(.74,j),at(.83,j),at(.83,i)]),out,amber)
      const a = at(.2,i), c = at(.2,j), e = at(.42,j), g = at(.42,i)
      const mix = (s,t,k) => s.map((c,n) => c+(t[n]-c)*k)
      facing(b,lift([mix(a,c,.38),mix(a,c,.62),mix(g,e,.62),mix(g,e,.38)]),out,amber)
    }
  })
  rooftop(p,m,280,b => {
    for (let i = 0; i < 4; i++) b.beam(low[i],high[i],.5,.5,seam)
    for (let i = 0; i < 4; i++) {
      const j = (i+1)%4
      for (const t of [.25,.5]) {
        const a = low[i].map((c,k) => c+(high[i][k]-c)*t), c = low[j].map((c,k) => c+(high[j][k]-c)*t)
        b.beam(a,c,.24,.24,seam)
      }
    }
  })
}

// A single raked plane of glass, highest toward the afternoon sun.
export function slant(p, m, h, color = 0x2f7d86, turn = 0) {
  claim(m)
  const {w,d} = m
  const across = turn%2 ? d : w, along = turn%2 ? w : d
  const glass = {kind:'glass',color}, edge = {kind:'zinc',color:blend(color,0xf3e0c0,.6)}
  solid(p,m,0,h*.25,0,across,h*.5,along,{yaw:turn*Math.PI*.5,slope:h/along})
  // The raked slab is hollow under its high end. Fill it to the roof.
  const t = turn*Math.PI*.5
  solid(p,m,Math.sin(t)*along*.25,h*.25,Math.cos(t)*along*.25,across,h*.5,along*.5,{yaw:t})
  const a = across*.5, c = along*.5
  rooftop(p,m,Infinity,b => {
    b.push(0,0,0,turn*Math.PI*.5)
    facing(b,[[-a,0,-c],[a,0,-c],[a,h,c],[-a,h,c]],[0,1,-.3],glass)
    facing(b,[[-a,0,c],[a,0,c],[a,h,c],[-a,h,c]],[0,0,1],glass)
    b.tri([a,0,c],[a,0,-c],[a,h,c],glass)
    b.tri([-a,0,-c],[-a,0,c],[-a,h,c],glass)
    b.beam([-a,h,c],[a,h,c],.5,.5,edge)
    b.pop()
  })
  rooftop(p,m,Infinity,b => {
    b.push(0,0,0,turn*Math.PI*.5)
    // The top three floors behind the rake are one lit room.
    facing(b,[[-a*.82,h*.5,c+.07],[a*.82,h*.5,c+.07],[a*.82,h*.9,c+.07],[-a*.82,h*.9,c+.07]],[0,0,1],opal)
    b.pop()
  })
  rooftop(p,m,300,b => {
    b.push(0,0,0,turn*Math.PI*.5)
    const count = Math.max(3,Math.round(across/3.4))
    for (let i = 0; i <= count; i++) {
      const x = -a+across*i/count
      b.beam([x,0,-c],[x,h,c],.16,.2,edge)
    }
    for (const t of [.33,.66]) b.beam([-a,h*t,-c+along*t],[a,h*t,-c+along*t],.16,.2,edge)
    b.beam([-a,0,-c],[-a,h,c],.34,.34,edge)
    b.beam([a,0,-c],[a,h,c],.34,.34,edge)
    b.pop()
  })
}

// A ribbed copper dome over a ring of round windows.
export function dome(p, m, color = 0x4c8a80) {
  claim(m)
  const r = Math.min(m.w,m.d)*.42
  const metal = {kind:'zinc',color}, rib = {kind:'zinc',color:blend(color,0xf5d79b,.6)}
  const stone = {kind:'stone',color:blend(m.color,0xe8cfae,.35)}
  const drum = r*.42
  solid(p,m,0,drum*.5,0,2*r,drum,2*r,{r})
  for (let i = 0; i < 4; i++) {
    const t = (i+.5)/4*Math.PI*.5, radius = r*Math.cos(t)
    const lo = drum+r*.92*Math.sin(i/4*Math.PI*.5), hi = drum+r*.92*Math.sin((i+1)/4*Math.PI*.5)
    solid(p,m,0,(lo+hi)*.5,0,2*radius,hi-lo,2*radius,{r:radius})
  }
  const top = drum+r*.92
  solid(p,m,0,top+r*.3,0,r*.3,r*.6,r*.3)
  rooftop(p,m,Infinity,b => {
    b.rod([0,0,0],[0,drum,0],r,stone,16,r,false)
    b.rod([0,drum-.4,0],[0,drum+.3,0],r+.5,rib,16)
    b.sphere(0,drum,0,r*.97,r*.92,r*.97,metal,16,8)
    b.rod([0,top-.2,0],[0,top+r*.28,0],r*.17,stone,8)
    b.rod([0,top+r*.28,0],[0,top+r*.6,0],r*.2,rib,8,.06)
    beacon(b,top+r*.6+.4,.28)
  })
  rooftop(p,m,Infinity,b => {
    for (let j = 0; j < 12; j++) {
      b.push(0,0,0,(j+.5)*Math.PI/6)
      const z = r*Math.cos(Math.PI/16)+.06, x = r*.15
      b.quad([-x,drum*.2,z],[x,drum*.2,z],[x,drum*.78,z],[-x,drum*.78,z],amber)
      b.pop()
    }
    b.rod([0,top+r*.04,0],[0,top+r*.22,0],r*.185,opal,8,r*.185,false)
  })
  rooftop(p,m,280,b => {
    for (let j = 0; j < 16; j++) {
      const t = j*Math.PI/8, u = Math.sin(t), v = Math.cos(t)
      let last
      for (let i = 0; i <= 6; i++) {
        const a = i/6*Math.PI*.5*.94, q = r*1.0*Math.cos(a)+.05
        const point = [u*q,drum+r*.94*Math.sin(a),v*q]
        if (last) b.beam(last,point,.2,.24,rib)
        last = point
      }
    }
  })
}

// An open crown: the curtain wall carries on past the roof as a screen
// of fins around a lit plant room.
export function screen(p, m, h, color = 0x86a3ab, light = opal) {
  claim(m)
  const {w,d} = m
  const fin = {kind:'zinc',color:blend(color,0xf1efe6,.45)}
  const wall = {kind:'glass',color:blend(color,0x1d2a44,.35)}
  const a = w*.5-.4, c = d*.5-.4
  for (const s of [-1,1]) {
    solid(p,m,s*a,h*.5,0,.6,h,d-.4)
    solid(p,m,0,h*.5,s*c,w-.4,h,.6)
  }
  solid(p,m,0,h*.35,0,w*.56,h*.7,d*.56)
  rooftop(p,m,Infinity,b => {
    b.box(0,h*.35,0,w*.56,h*.7,d*.56,dark)
    for (const s of [-1,1]) {
      b.box(s*a,h-.25,0,.7,.5,d-.2,fin)
      b.box(0,h-.25,s*c,w-.2,.5,.7,fin)
      for (const t of [-1,1]) b.box(s*a,h*.5,t*c,.8,h,.8,fin)
    }
    b.box(0,h*.52,0,w*.565,h*.12,d*.565,light)
  })
  rooftop(p,m,Infinity,b => {
    // Wide blades that still read as a comb from across the river.
    for (let j = 0; j < 4; j++) {
      const length = j%2 ? d : w, out = (j%2 ? w : d)*.5-.4
      const count = Math.max(3,Math.round(length/4.2))
      b.push(0,0,0,j*Math.PI*.5)
      for (let i = 1; i < count; i++) {
        const x = -length*.5+length*i/count
        b.box(x,h*.5,out,.28,h,1.1,fin)
      }
      b.pop()
    }
  })
  rooftop(p,m,240,b => {
    for (let j = 0; j < 4; j++) {
      const length = j%2 ? d : w, out = (j%2 ? w : d)*.5-.75
      b.push(0,0,0,j*Math.PI*.5)
      b.quad([-length*.5+.6,0,out],[length*.5-.6,0,out],[length*.5-.6,h*.86,out],[-length*.5+.6,h*.86,out],wall)
      for (const t of [.3,.62]) b.box(0,h*t,out+.4,length-.8,.16,.3,fin)
      b.pop()
    }
  })
}

// A ring carried clear of the roof on eight struts.
export function halo(p, m, color = 0xe6b25f) {
  claim(m)
  const r = Math.min(m.w,m.d)*.5-.3, h = 5+r*.32
  const metal = {kind:'zinc',color}, core = {kind:'iron',color:blend(m.color,0x25253a,.5)}
  solid(p,m,0,h*.4,0,r*1.1,h*.8,r*1.1,{r:r*.55})
  rooftop(p,m,Infinity,b => {
    b.rod([0,0,0],[0,h*.8,0],r*.55,core,12)
    b.rod([0,h*.8,0],[0,h*.8+.5,0],r*.6,metal,12)
    const count = 20
    for (let j = 0; j < count; j++) {
      const t = (j+.5)*Math.PI*2/count, u = Math.sin(t), v = Math.cos(t)
      const length = 2*r*Math.tan(Math.PI/count)+.05
      b.push(u*r,h,v*r,t)
      b.box(0,0,0,length,1.5,.7,metal)
      b.pop()
    }
  })
  for (let j = 0; j < 8; j++) {
    const t = (j+.5)*Math.PI*.25
    solid(p,m,Math.sin(t)*r*.96,h,Math.cos(t)*r*.96,2*r*Math.tan(Math.PI/8),1.5,.9,{yaw:t})
  }
  rooftop(p,m,Infinity,b => {
    const count = 20
    for (let j = 0; j < count; j++) {
      const t = (j+.5)*Math.PI*2/count
      const length = 2*r*Math.tan(Math.PI/count)
      b.push(Math.sin(t)*r,h,Math.cos(t)*r,t)
      b.quad([-length*.46,-.42,.37],[length*.46,-.42,.37],[length*.46,.42,.37],[-length*.46,.42,.37],opal)
      b.pop()
    }
  })
  rooftop(p,m,260,b => {
    for (let j = 0; j < 8; j++) {
      const t = (j+.5)*Math.PI*.25, u = Math.sin(t), v = Math.cos(t)
      b.beam([u*r*.5,h*.5,v*r*.5],[u*(r-.3),h-.5,v*(r-.3)],.3,.3,metal)
    }
    beacon(b,h*.8+1.4,.3)
  })
}

// Letters three storeys high on a steel frame, lit from behind at dusk.
export function sign(p, m, text, color = 0xff8a5c, turn = 0, size) {
  const span = (turn%2 ? m.d : m.w)-3, depth = (turn%2 ? m.w : m.d)*.5-1.6
  const h = size ?? Math.min(7.5,span/(text.length*1.02+.4))
  const lit = {kind:'light',color,glow:-1.9}
  const back = {kind:'light',color:blend(color,0xffffff,.45),glow:-1.2}
  const width = text.length*1.02*h, lift = 3.2
  const yaw = turn*Math.PI*.5
  solid(p,m,depth*Math.sin(yaw),lift+h*.5,depth*Math.cos(yaw),width+1,h+1.4,.5,{yaw})
  rooftop(p,m,Infinity,b => {
    b.push(0,0,0,yaw)
    // From behind, the letters are only the back of their own boxes.
    b.box(0,lift+h*.5,depth+.12,width+.6,h+.9,.14,dark)
    word(b,text,0,lift+h*.5,depth+.3,h,lit,.95)
    b.pop()
  })
  rooftop(p,m,320,b => {
    b.push(0,0,0,yaw)
    const count = Math.max(2,Math.round(width/5))
    for (let i = 0; i <= count; i++) {
      const x = -width*.5+width*i/count
      b.box(x,(lift+h+.6)*.5,depth-.1,.22,lift+h+.6,.22,steel)
      b.beam([x,0,depth-3],[x,lift+h*.7,depth-.1],.16,.16,steel)
    }
    for (const y of [lift-.4,lift+h*.5,lift+h+.4]) b.box(0,y,depth-.1,width+.8,.18,.18,steel)
    b.pop()
  })
  rooftop(p,m,150,b => {
    b.push(0,0,0,yaw)
    word(b,text,0,lift+h*.5,depth+.22,h,back,1.5)
    b.pop()
  })
}

// A walled garden in the sky: a pergola, clipped trees and a glass rail.
export function grove(p, m, random) {
  claim(m)
  const {w,d} = m
  const rail = {kind:'glass',color:0x7fb3b0}, wood = {kind:'wood',color:0x8a5a3f}
  const soil = {kind:'leaf',color:0x4f6f45}
  const hues = [[0xc7502f,0xe98a34],[0xe0a52e,0xf3c94b],[0x8f3a52,0xd25a5a],[0x4d7a48,0x86a24c]]
  const trees = []
  const count = Math.max(3,Math.round(w*d/75))
  for (let i = 0; i < count; i++) {
    const x = (random()-.5)*(w-7), z = (random()-.5)*(d-7)
    if (Math.abs(x) < w*.16 && Math.abs(z) < d*.16) continue
    trees.push([x,z,4.2+random()*3.4,1.9+random()*1.5,hues[Math.floor(random()*hues.length)]])
  }
  for (const [x,z,h,r] of trees) solid(p,m,x,h*.62,z,r*1.5,h*.76,r*1.5,{r:r*.75,tag:'prop'})
  solid(p,m,0,1.9,0,w*.28,3.8,d*.28)
  rooftop(p,m,Infinity,b => {
    b.box(0,.22,0,w-1.6,.44,d-1.6,soil)
    b.box(0,1.9,0,w*.28,3.8,d*.28,{kind:'glass',color:0x4f7f86})
    b.box(0,3.95,0,w*.28+1.6,.3,d*.28+1.6,wood)
    for (const [x,z,h,r,[a,c]] of trees) {
      b.rod([x,.3,z],[x,h*.5,z],.24,wood,5,.14)
      b.sphere(x,h*.66,z,r,h*.36,r,{kind:'leaf',color:a},8,4)
      b.sphere(x+r*.3,h*.8,z-r*.2,r*.62,h*.22,r*.62,{kind:'leaf',color:c},7,3)
    }
  })
  rooftop(p,m,210,b => {
    for (let j = 0; j < 4; j++) {
      const length = (j%2 ? d : w)-.5, out = (j%2 ? w : d)*.5-.3
      b.push(0,0,0,j*Math.PI*.5)
      b.quad([-length*.5,.2,out],[length*.5,.2,out],[length*.5,1.5,out],[-length*.5,1.5,out],rail)
      b.box(0,1.52,out,length,.08,.12,steel)
      b.pop()
    }
    b.box(0,2.3,d*.14+.06,w*.2,3,.06,amber)
    for (const s of [-1,1]) for (const t of [-1,1]) {
      b.box(s*(w*.14+.7),2,t*(d*.14+.7),.18,4,.18,wood)
    }
  })
}

// An enclosed footbridge between two shafts, glazed on both sides.
export function bridge(p, a, c, y, color = 0x86a3ab) {
  const gap = c.x-c.w*.5-(a.x+a.w*.5)
  if (gap < 2) return
  const x = (a.x+a.w*.5+c.x-c.w*.5)*.5, z = (a.z+c.z)*.5
  const depth = Math.min(a.d,c.d)*.3, h = 4.6
  const frame = {kind:'zinc',color:blend(color,0xf1e6d2,.5)}
  p.solid(x,y+h*.5,z,gap,h,depth)
  p.draw(Infinity,b => {
    b.box(x,y+h*.5,z,gap,h,depth,{kind:'glass',color:blend(color,0x20304a,.3)})
    b.box(x,y+h+.15,z,gap,.3,depth+.5,frame)
    b.box(x,y-.15,z,gap,.3,depth+.5,frame)
  })
  p.draw(Infinity,b => {
    for (const s of [-1,1]) {
      const face = z+s*(depth*.5+.06)
      b.quad([x-gap*.5,y+1.1,face],[x+gap*.5,y+1.1,face],[x+gap*.5,y+h-.9,face],[x-gap*.5,y+h-.9,face],opal)
      b.quad([x+gap*.5,y+1.1,face],[x-gap*.5,y+1.1,face],[x-gap*.5,y+h-.9,face],[x+gap*.5,y+h-.9,face],opal)
    }
  })
  p.draw(240,b => {
    const count = Math.max(2,Math.round(gap/2.2))
    for (const s of [-1,1]) for (let i = 0; i <= count; i++) {
      b.box(x-gap*.5+gap*i/count,y+h*.5,z+s*(depth*.5+.1),.14,h,.14,frame)
    }
  })
}

// The landing roof: a clear deck painted with a great ring and compass
// points that read from the air, lit around its rim and down its corners.
function ring(b, r0, r1, y, style, from = 0, to = Math.PI*2, segments = 64) {
  const n = Math.max(3,Math.round(segments*(to-from)/(Math.PI*2)))
  for (let i = 0; i < n; i++) {
    const a = from+(to-from)*i/n, c = from+(to-from)*(i+1)/n
    const p = [Math.sin(a),Math.cos(a)], q = [Math.sin(c),Math.cos(c)]
    b.quad([p[0]*r1,y,p[1]*r1],[q[0]*r1,y,q[1]*r1],[q[0]*r0,y,q[1]*r0],[p[0]*r0,y,p[1]*r0],style)
  }
}

export function finish(p, m) {
  claim(m)
  const w = m.w, d = m.d, R = Math.min(w,d)*.5-2.4
  const field = {kind:'zinc',color:0x283a4c}, chalk = {kind:'zinc',color:0xf1e3c6}
  const gold = {kind:'light',color:0xffc04d,glow:-1.85}, rose = {kind:'light',color:0xff5d7a,glow:-1.85}
  const teal = {kind:'zinc',color:0x3f8f8a}, amber = {kind:'light',color:0xffb35a,glow:-1.6}
  rooftop(p,m,Infinity,b => {
    b.quad([-w*.5,.03,d*.5],[w*.5,.03,d*.5],[w*.5,.03,-d*.5],[-w*.5,.03,-d*.5],field)
    ring(b,R-1.4,R,.06,gold)
    ring(b,R-3.2,R-1.4,.06,teal)
    ring(b,R*.56,R*.56+.9,.06,chalk)
    ring(b,0,R*.2,.06,rose,0,Math.PI*2,24)
    ring(b,R*.2,R*.2+.6,.07,chalk,0,Math.PI*2,32)
    // Compass points from the inner ring to the outer band.
    for (let i = 0; i < 8; i++) {
      const a = i*Math.PI/4, s = Math.sin(a), c = Math.cos(a), long = i%2 === 0
      const r0 = R*.2+.8, r1 = long ? R-3.4 : R*.56-.2, half = long ? 1.5 : .9
      const tip = [s*r1,.08,c*r1], l = [s*r0-c*half,.08,c*r0+s*half], r = [s*r0+c*half,.08,c*r0-s*half]
      b.tri(l,r,tip,long ? gold : chalk)
    }
    // A shallow curb and lamps around the edge, nothing to catch a foot.
    for (const [x,z,len,turn] of [[0,d*.5-.2,w,0],[0,-d*.5+.2,w,0],[w*.5-.2,0,d,1],[-w*.5+.2,0,d,1]]) {
      b.box(x,.12,z,turn ? .4 : len,.24,turn ? len : .4,chalk)
      const n = Math.round(len/3.2)
      for (let i = 0; i < n; i++) {
        const u = -len*.5+(i+.5)*len/n
        b.box(turn ? x : u,.3,turn ? u : z,.36,.12,.36,amber)
      }
    }
  })
  // A lit band under the roof edge and strips down the four corners of
  // the last twenty floors mark the tower from the canyon and the street.
  rooftop(p,m,Infinity,b => {
    for (const sx of [-1,1]) for (const sz of [-1,1]) {
      b.box(sx*(w*.5+.2),-12,sz*(d*.5+.2),.7,24,.7,amber)
    }
    b.box(0,-1.6,d*.5+.15,w,1.1,.3,gold)
    b.box(0,-1.6,-d*.5-.15,w,1.1,.3,gold)
    b.box(w*.5+.15,-1.6,0,.3,1.1,d,gold)
    b.box(-w*.5-.15,-1.6,0,.3,1.1,d,gold)
  })
}
