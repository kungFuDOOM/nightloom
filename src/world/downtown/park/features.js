import { Batch, rng } from '../../batch.js'
import { word } from '../../borough/press/type.js'
import { flat, oval, arc, bed } from '../../borough/parks/site.js'
import { bench, lamp, bin, picnic } from '../../borough/parks/furniture.js'
import { west, north, deck, tau, walks, shore, fountain, lake, meadow, wheel, lookout, bandstand,
  boathouse, span, open } from './plan.js'

const stone = color => ({kind:'stone',color}), iron = color => ({kind:'iron',color})
const wood = color => ({kind:'wood',color}), zinc = color => ({kind:'zinc',color})
const warm = {kind:'light',color:0xffbf76,glow:-1.8}, lit = {kind:'light',color:0xffd9a0,glow:1.3}
const ruby = {kind:'light',color:0xff503c,glow:1.86}
const pool = {kind:'glass',color:0x5c9aa0,glow:.1}, spray = {kind:'glass',color:0xcfe9e0,glow:.2}
const low = {tag:'park',grip:false,roof:false}
const candy = [0xe8553f,0xf2a03c,0x4f9a94,0xf4d35e,0xb48ae0,0x5b8fd0]

// The big wheel. The frame and its landing are part of the terrace, the
// turning rim and its sixteen cabins are one separate drawing.
function bigWheel(park) {
  const {x,z,hub,rim} = wheel
  const s = park.at(x,z,'wheel')
  const paint = zinc(0xe9dcc6), red = iron(0xb8473c), dark = iron(0x3a3a4c)
  const foot = 11.5, off = 2.3
  for (const e of [-1,1]) for (const f of [-1,1]) {
    for (let i = 0; i < 6; i++) {
      const t = (i+.5)/6
      s.solid(x+e*foot*(1-t),hub*t,z+f*off,1.9+1.9*(1-t),hub/6+.1,1.1,0)
    }
  }
  s.solid(x,hub,z,3,3,6.4,0)
  s.solid(x,.6,z+5.2,16,1.2,6,0,low)
  // The rim never moves out of its own circle, so it can be held on to.
  const count = 20, length = 2*rim*Math.tan(Math.PI/count)
  for (let i = 0; i < count; i++) {
    const a = tau*(i+.5)/count, sx = Math.sin(a), cy = Math.cos(a)
    const px = x+rim*sx, py = hub+rim*cy
    if (Math.abs(sx) > .86) s.solid(px,py,z,.9,length*Math.abs(sx),2.9,0)
    else s.solid(px,py,z,2.9,.8,length*Math.abs(cy),Math.PI*.5,{slope:-sx/cy})
  }
  s.view(Infinity,b => {
    for (const f of [-1,1]) {
      for (const e of [-1,1]) b.beam([x+e*foot,0,z+f*off],[x,hub,z+f*off],1,1,paint)
      b.beam([x-foot*.55,hub*.45,z+f*off],[x+foot*.55,hub*.45,z+f*off],.5,.5,paint)
      b.box(x,.5,z+f*off,foot*2+3,1,1.6,stone(0x8c7a78))
    }
    b.rod([x,hub,z-3.2],[x,hub,z+3.2],1.5,red,12)
    b.rod([x,hub,z-3.4],[x,hub,z+3.4],.7,paint,10)
    b.box(x,.6,z+5.2,16,1.2,6,stone(0xb39a88))
    b.box(x-6,2.9,z+7,3.2,3.4,2.8,{kind:'paint',color:0x3f7c80})
    b.box(x-6,4.75,z+7,3.8,.3,3.4,red)
  })
  s.view(Infinity,b => {
    b.push(x-6,5.6,z+7.1,0)
    b.box(0,0,1.36,6.4,1.7,.16,dark)
    word(b,'WHEEL',0,0,1.5,1.1,{kind:'light',color:0xffc857,glow:-1.9},1)
    b.pop()
  })
  s.view(200,b => {
    for (const f of [-1,1]) for (let i = 1; i < 6; i++) {
      const t = i/6
      const rise = hub*Math.min(1,t+.17)
      b.beam([x-foot*(1-t),hub*t,z+f*off],[x,rise,z+f*off],.18,.18,paint)
      b.beam([x+foot*(1-t),hub*t,z+f*off],[x,rise,z+f*off],.18,.18,paint)
    }
    for (let i = 0; i < 4; i++) b.box(x+4,1.05-i*.3,z+8.4+i*.4,3,.3,.4,stone(0xcdb49a))
    for (const e of [-1,1]) {
      b.box(x+e*7.8,1.75,z+5.2,.12,1.1,6,dark)
      for (let i = 0; i < 4; i++) b.box(x+e*7.8,1.75,z+2.4+i*1.9,.2,1.2,.2,dark)
    }
    b.box(x-6,2.2,z+8.42,2.2,1.1,.06,warm)
    b.box(x-6,3.9,z+8.8,3.6,.12,1.2,{kind:'cloth',color:0xf3efe2})
  })
  s.light(x,3.5,z+5,13,0xffc27a,1.2)
  s.person(x-6,z+10.4,Math.PI,'line',.045,{count:5})
  s.person(x+3,z+5.4,0,'wait',1.2)

  const turning = new Batch()
  const nodes = 16, half = 1.35
  const at = (a, r, w) => [Math.sin(a)*r,Math.cos(a)*r,w]
  for (let i = 0; i < nodes; i++) {
    const a = tau*i/nodes, c = tau*(i+1)/nodes, m = tau*(i+.5)/nodes
    for (const f of [-1,1]) {
      turning.beam(at(a,rim,f*half),at(m,rim,f*half),.34,.34,paint)
      turning.beam(at(m,rim,f*half),at(c,rim,f*half),.34,.34,paint)
      turning.beam(at(a,rim*.62,f*half),at(c,rim*.62,f*half),.16,.16,paint)
      turning.beam(at(a,1.2,f*half*1.6),at(a,rim,f*half),.2,.2,paint)
      turning.beam(at(a,rim*.62,f*half),at(m,rim,f*half),.12,.12,paint)
      for (const t of [.3,.5,.72,.9]) {
        turning.box(...at(a,rim*t,f*(half+.16)),.3,.3,.12,i%2 ? lit : warm)
      }
    }
    turning.beam(at(a,rim,-half),at(a,rim,half),.22,.22,dark)
    // Round cabins turn with the rim. A lit band of glass on each.
    const tint = candy[i%candy.length]
    const [px,py] = at(a,rim-2.3,0)
    turning.rod([px,py,-1.05],[px,py,1.05],1.6,{kind:'paint',color:tint},10)
    turning.rod([px,py,-1.1],[px,py,-.35],1.63,warm,10,1.63,false)
    turning.rod([px,py,.35],[px,py,1.1],1.63,warm,10,1.63,false)
    turning.rod([px,py,-1.2],[px,py,1.2],.5,dark,6)
  }
  const mesh = turning.build(park.ctx,{dynamic:true,name:'Park wheel'})
  mesh.position.set(west+x,deck+hub,north+z)
  park.ctx.tick(t => { mesh.rotation.z = t*.055 })
}

// A stone lookout on a knoll of bare rock.
function belvedere(park) {
  const {x,z} = lookout
  const s = park.at(x,z,'tower')
  const ashlar = stone(0xa8917f), dark = stone(0x6d6068), copper = zinc(0x4c8a80)
  s.disc(x,z,5.6,1.4)
  s.disc(x,z,4.3,3,{})
  s.solid(x,13.5,z,6.8,21,6.8,0,{r:3.4})
  s.solid(x,24.4,z,10,.9,10,0,{r:5})
  s.solid(x,27.3,z,5.2,5,5.2,0,{r:2.6})
  s.solid(x,31.2,z,3.4,3,3.4,0,{r:1.7})
  s.view(Infinity,b => {
    b.sphere(x-1.5,.2,z+1,6.4,1.6,5.4,dark,9,4)
    b.sphere(x+3.5,.1,z-2.5,4.2,1.3,3.6,stone(0x7a6c66),8,4)
    b.rod([x,1.2,z],[x,3,z],4.5,ashlar,8,4.1)
    b.rod([x,3,z],[x,24,z],3.6,ashlar,8,3.2)
    b.rod([x,24,z],[x,24.9,z],4.2,ashlar,8,5.1)
    b.rod([x,24.9,z],[x,26.1,z],5.1,dark,8,5.1,false)
    b.rod([x,24.9,z],[x,29.8,z],2.6,ashlar,8,2.6)
    b.rod([x,29.8,z],[x,30.3,z],3.3,copper,8,3.1)
    b.rod([x,30.3,z],[x,34.4,z],3.1,copper,8,.12)
    b.rod([x,34.4,z],[x,37.4,z],.07,iron(0x3a3a4c),4)
    b.tri([x,37.3,z],[x,36.2,z],[x+1.9,36.7,z+.3],{kind:'cloth',color:0xe8553f})
  })
  s.view(Infinity,b => {
    for (let i = 0; i < 8; i++) {
      b.push(x,0,z,tau*(i+.5)/8)
      b.quad([-.5,25.6,2.42],[.5,25.6,2.42],[.5,28.9,2.42],[-.5,28.9,2.42],warm)
      b.pop()
    }
  })
  s.view(230,b => {
    for (let i = 0; i < 8; i++) {
      b.push(x,0,z,tau*(i+.5)/8)
      for (const y of [6.5,12.5,18.5]) if ((i+y)%2 < 1.2) {
        b.quad([-.28,y,3.3],[.28,y,3.3],[.28,y+2.2,3.2],[-.28,y+2.2,3.2],i%3 ? {color:0x2f2a3a} : warm)
      }
      b.box(0,26.4,4.72,1.6,.6,.3,ashlar)
      b.pop()
    }
    b.push(x,0,z,tau*.31)
    b.quad([-.9,3,3.55],[.9,3,3.55],[.9,5.6,3.5],[-.9,5.6,3.5],{color:0x2a2536})
    b.quad([-.75,3,3.6],[.75,3,3.6],[.75,5.2,3.56],[-.75,5.2,3.56],wood(0x6a3f33))
    for (let i = 0; i < 5; i++) b.box(0,3-.3-i*.34,4.2+i*.5,2.6,.34,.6,ashlar)
    b.pop()
  })
  s.light(x,27,z,14,0xffb968,1.1)
  park.at(x+7,z+6).talk(x+6.5,z+5.5,.6)
}

// A suspended footbridge over the narrow arm of the lake.
function footbridge(park) {
  const {x,a,c} = span
  const s = park.at(x,(a+c)*.5,'bridge')
  const timber = wood(0x8a5a3f), cable = iron(0x3a4250), green = iron(0x3f6f6a)
  const parts = 6, length = c-a
  const lift = t => .25+2.3*(1-(2*t-1)**2)
  for (let i = 0; i < parts; i++) {
    const t0 = i/parts, t1 = (i+1)/parts
    const y0 = lift(t0), y1 = lift(t1), run = length/parts
    s.solid(x,(y0+y1)*.5-.15,a+length*(t0+t1)*.5,3.6,.3,run+.05,0,{slope:(y1-y0)/run})
  }
  const towers = [.27,.73]
  for (const t of towers) for (const e of [-1,1]) {
    s.solid(x+e*2,7,a+length*t,.5,14.4,.5,0,{r:.25})
  }
  s.view(Infinity,b => {
    for (let i = 0; i < parts; i++) {
      const t0 = i/parts, t1 = (i+1)/parts
      b.beam([x,lift(t0)-.15,a+length*t0],[x,lift(t1)-.15,a+length*t1],3.6,.3,timber)
      for (const e of [-1,1]) {
        b.beam([x+e*1.75,lift(t0)+1,a+length*t0],[x+e*1.75,lift(t1)+1,a+length*t1],.09,.09,green)
      }
    }
    for (const t of towers) {
      const v = a+length*t
      for (const e of [-1,1]) {
        b.rod([x+e*2,-.2,v],[x+e*2,14,v],.3,green,6,.2)
        b.sphere(x+e*2,14.4,v,.36,.44,.36,warm,6,4)
      }
      b.box(x,12.6,v,4.3,.3,.3,green)
      b.box(x,lift(t)-.6,v,5,.9,1.6,stone(0x8c7a78))
    }
    for (const e of [-1,1]) for (const [t,end] of [[.27,0],[.27,.5],[.73,.5],[.73,1]]) {
      b.beam([x+e*2,13.7,a+length*t],[x+e*1.8,lift(end)+1,a+length*end],.07,.07,cable)
    }
  })
  s.view(150,b => {
    for (let i = 0; i <= 30; i++) {
      const t = i/30, v = a+length*t
      for (const e of [-1,1]) b.box(x+e*1.75,lift(t)+.5,v,.07,1,.07,green)
      if (i%2) b.box(x,lift(t)-.02,v,3.5,.05,.5,wood(0x9a6a4a))
    }
    for (const e of [-1,1]) for (const [t,end] of [[.27,.17],[.27,.36],[.73,.64],[.73,.83]]) {
      b.beam([x+e*2,13.7,a+length*t],[x+e*1.8,lift(end)+1,a+length*end],.05,.05,cable)
    }
  })
  for (const t of towers) s.light(x,6,a+length*t,12,0xffb968,.9)
}

function rowboat(b, x, z, yaw, color) {
  b.push(x,.16,z,yaw)
  b.box(0,.2,0,2.6,.4,1.15,wood(color))
  b.tri([1.3,0,-.57],[2.2,.42,0],[1.3,.4,-.57],wood(color))
  b.tri([1.3,0,.57],[1.3,.4,.57],[2.2,.42,0],wood(color))
  b.tri([1.3,.4,-.57],[2.2,.42,0],[1.3,.4,.57],wood(0xd8b98c))
  b.box(0,.41,0,2.5,.04,.95,wood(0xd8b98c))
  b.box(-.3,.44,0,.3,.06,1.1,wood(0x7a5140))
  b.box(.6,.44,0,.3,.06,1.1,wood(0x7a5140))
  for (const e of [-1,1]) b.beam([0,.5,e*.55],[-.9,.3,e*1.7],.06,.03,wood(0xc79b6a))
  b.pop()
}

function boats(park) {
  const {x,z} = boathouse
  const s = park.at(x,z,'boats')
  const board = wood(0x9b4a3c), trim = wood(0xe8d3b0), roof = zinc(0x3f7c80)
  s.solid(x+3,2.6,z,12,5.2,8,0)
  s.solid(x-5.5,.3,z,5,.6,10,0,low)
  s.solid(x-14,.3,z,12,.5,2,0,low)
  s.view(Infinity,b => {
    b.box(x+3,.3,z,12.6,.6,8.6,stone(0x8c7a78))
    b.box(x+3,2.6,z,12,4,8,board)
    // Hipped roof with a deep eave over the landing.
    const eave = [[x-3.8,4.5,z+4.9],[x+9.8,4.5,z+4.9],[x+9.8,4.5,z-4.9],[x-3.8,4.5,z-4.9]]
    const ridge = [[x+.5,7.2,z],[x+5.5,7.2,z],[x+5.5,7.2,z],[x+.5,7.2,z]]
    for (let i = 0; i < 4; i++) b.quad(eave[i],eave[(i+1)%4],ridge[(i+1)%4],ridge[i],roof)
    b.box(x-5.5,.3,z,5,.6,10,wood(0x8a5a3f))
    b.box(x-14,.3,z,12,.4,2,wood(0x8a5a3f))
    b.quad([x-8.4,4,z+5],[x-3.8,4.6,z+5],[x-3.8,4.6,z-5],[x-8.4,4,z-5],roof)
    for (const e of [-1,1]) b.rod([x-8,.6,z+e*4.6],[x-8,4,z+e*4.6],.14,trim,6)
  })
  s.view(Infinity,b => {
    for (const e of [-1.6,1.6]) b.quad([x-3.02,1.6,z+e+1],[x-3.02,1.6,z+e-1],[x-3.02,3.6,z+e-1],[x-3.02,3.6,z+e+1],warm)
    b.push(x-3.6,5.4,z,-Math.PI*.5)
    b.box(0,0,-.14,6,1.5,.16,iron(0x2c2c40))
    word(b,'BOATS',0,0,0,1,{kind:'light',color:0xffc857,glow:-1.9},1)
    b.pop()
  })
  s.view(220,b => {
    for (let i = 0; i < 7; i++) {
      b.box(x-8.2,3.85,z-4.5+i*1.5,.16,.2,.16,lit)
      b.rod([x-19.5+i*2,-.3,z-1],[x-19.5+i*2,.9,z-1],.11,wood(0x6a4a3a),5)
      b.rod([x-19.5+i*2,-.3,z+1],[x-19.5+i*2,.9,z+1],.11,wood(0x6a4a3a),5)
    }
    b.box(x-8.3,1.2,z,.1,.1,9.6,trim)
    rowboat(b,x-12,z+2.1,.1,0xe8553f)
    rowboat(b,x-16,z+2.2,-.08,0x4f9a94)
    rowboat(b,x-14,z-2.1,3.2,0xf4d35e)
    b.quad([x+3-1,.6,z+4.02],[x+3+1,.6,z+4.02],[x+3+1,3.1,z+4.02],[x+3-1,3.1,z+4.02],wood(0x6a3f33))
  })
  const drift = park.at(lake.x-10,lake.z,'afloat')
  drift.view(240,b => {
    rowboat(b,lake.x-6,lake.z+9,.7,0xb48ae0)
    rowboat(b,lake.x+16,lake.z-12,2.4,0xf2a03c)
    rowboat(b,lake.x-30,lake.z-4,-1.1,0x5b8fd0)
  })
  s.light(x-6,3,z,12,0xffb968,1.1)
  s.person(x-5,z+3,-Math.PI*.5,'wait',.62)
  s.talk(x-5.5,z-3,.2,.62)
}

// An octagonal bandstand with a copper ogee roof.
export function stand(park) {
  const {x,z,r} = bandstand
  const s = park.at(x,z,'band')
  const base = stone(0xb39a88), copper = zinc(0x4c8a80), post = iron(0xe9dcc6)
  s.disc(x,z,r,1.1,{})
  s.solid(x,6.6,z,2*r,2.6,2*r,0,{r})
  for (let i = 0; i < 8; i++) {
    const a = tau*(i+.5)/8
    s.solid(x+Math.sin(a)*(r-.7),3.2,z+Math.cos(a)*(r-.7),.4,4.3,.4,0,{r:.2})
  }
  s.view(Infinity,b => {
    b.rod([x,0,z],[x,1.1,z],r+.3,base,8,r)
    for (let i = 0; i < 8; i++) {
      const a = tau*(i+.5)/8
      b.rod([x+Math.sin(a)*(r-.7),1.1,z+Math.cos(a)*(r-.7)],[x+Math.sin(a)*(r-.7),5.4,z+Math.cos(a)*(r-.7)],.17,post,6)
    }
    b.rod([x,5.3,z],[x,5.7,z],r+.9,post,8,r+.9)
    b.rod([x,5.7,z],[x,6.9,z],r+.9,copper,8,r*.55)
    b.rod([x,6.9,z],[x,8.3,z],r*.55,copper,8,1.1)
    b.rod([x,8.3,z],[x,9.3,z],1.1,post,8,1.1)
    b.rod([x,9.3,z],[x,10.6,z],1.3,copper,8,.08)
    b.rod([x,5.2,z],[x,5.32,z],r+.2,wood(0x6a4a3a),8,r+.2)
    b.sphere(x,4.9,z,.5,.6,.5,warm,8,5)
  })
  s.view(160,b => {
    for (let i = 0; i < 8; i++) {
      if (i === 3) continue
      b.push(x,0,z,tau*i/8)
      const w = 2*(r-.7)*Math.tan(Math.PI/8)
      b.box(0,2,(r-.7)*Math.cos(Math.PI/8),w,.08,.08,post)
      for (let j = 0; j < 7; j++) b.box(-w*.5+w*(j+.5)/7,1.55,(r-.7)*Math.cos(Math.PI/8),.06,.9,.06,post)
      b.pop()
    }
    b.push(x,0,z,tau*3/8)
    for (let i = 0; i < 5; i++) b.box(0,1.1-.11-i*.22,r+.1+i*.36,3,.22,.4,base)
    b.pop()
    for (const e of [-1,0,1]) {
      b.rod([x+e*1.4,1.1,z-1],[x+e*1.4,2.25,z-1],.03,iron(0x2c2c40),4)
      b.box(x+e*1.4,2.3,z-1,.5,.36,.04,iron(0x2c2c40))
    }
  })
  s.light(x,4.5,z,13,0xffc27a,1.2)
  s.person(x,z+.6,tau*3/8,'busker',1.14)
  for (let i = 0; i < 3; i++) {
    const a = tau*3/8+(i-1)*.42, d = r+7
    bench(s,x+Math.sin(a)*d,z+Math.cos(a)*d,a+Math.PI,i !== 1)
  }
}

// The basin at the end of the mall and its four flower beds.
function basin(park) {
  const {x,z} = fountain
  const s = park.at(x,z,'basin')
  const rim = stone(0xcdb49a), bronze = zinc(0x4c8a80)
  s.disc(x,z,6.4,.75,{})
  s.disc(x,z,1.1,4.4,{})
  s.view(Infinity,b => {
    b.rod([x,0,z],[x,.75,z],6.6,rim,20,6.4,false)
    b.rod([x,.45,z],[x,.75,z],5.9,rim,20,6.1,false)
    oval(b,x,.6,z,5.9,5.9,pool,20)
    b.rod([x,.2,z],[x,2.3,z],.9,rim,8,.6)
    b.rod([x,2.3,z],[x,2.9,z],.6,bronze,12,2.8)
    oval(b,x,2.86,z,2.6,2.6,pool,12)
    b.rod([x,2.6,z],[x,4.2,z],.36,rim,8,.3)
    b.rod([x,4.2,z],[x,4.6,z],.3,bronze,10,1.3)
    b.rod([x,4.5,z],[x,5.6,z],.1,spray,5,.02)
  })
  s.view(170,b => {
    for (let i = 0; i < 10; i++) {
      const a = tau*i/10, u = Math.sin(a), v = Math.cos(a)
      b.beam([x+u*5.2,.7,z+v*5.2],[x+u*3.6,2.5,z+v*3.6],.07,.07,spray)
      b.beam([x+u*3.6,2.5,z+v*3.6],[x+u*2.4,2.9,z+v*2.4],.07,.07,spray)
      b.beam([x+u*1.2,4.5,z+v*1.2],[x+u*2.3,3,z+v*2.3],.05,.05,spray)
      arc(b,x+u*2.4,.62,z+v*2.4,.6,.1,spray,8)
    }
  })
  const tints = [0xe86a8a,0xf2a03c,0xb48ae0,0xf4d35e]
  for (let i = 0; i < 4; i++) {
    const a = tau*(i+.5)/4, u = Math.sin(a), v = Math.cos(a)
    bed(park.at(x+u*11,z+v*11,'bed'+i),x+u*11,z+v*11,5.6,5.6,tints[i],i%2 ? 'aster' : 'wild',.8)
  }
  for (let i = 0; i < 8; i++) {
    const a = tau*i/8, u = Math.sin(a), v = Math.cos(a)
    if (i%2) bench(s,x+u*15.2,z+v*15.2,a+Math.PI,i%4 === 1)
    else if (i%4) lamp(s,x+u*15.6,z+v*15.6,'deco')
    const t = a+.39
    lamp(park.at(x,z,'basin'),x+Math.sin(t)*16.2,z+Math.cos(t)*16.2,'deco')
  }
  s.light(x,3,z,15,0xffc27a,1.1)
  s.walk(Array.from({length:8},(_,i) => [x+Math.sin(tau*i/8)*9,z+Math.cos(tau*i/8)*9]),4)
  s.talk(x+8,z-9,.4)
}

// Painted kiosks with a striped awning and a lit board on the roof.
function kiosk(park, x, z, yaw, name, body, stripe) {
  const s = park.at(x,z,'kiosk'+name)
  s.solid(x,1.4,z,3.2,2.8,2.6,yaw)
  s.view(Infinity,b => {
    b.push(x,0,z,yaw)
    b.box(0,1.35,0,3.2,2.7,2.6,{kind:'paint',color:body})
    b.box(0,2.8,0,3.6,.2,3,{kind:'paint',color:stripe})
    b.quad([-1.2,1.15,1.31],[1.2,1.15,1.31],[1.2,2.3,1.31],[-1.2,2.3,1.31],warm)
    b.pop()
  })
  s.view(200,b => {
    b.push(x,0,z,yaw)
    for (let i = 0; i < 8; i++) {
      const u = -1.8+i*.45
      b.quad([u,2.05,2.5],[u+.45,2.05,2.5],[u+.45,2.75,1.3],[u,2.75,1.3],{kind:'cloth',color:i%2 ? stripe : 0xf3efe2})
    }
    b.box(0,1.05,1.5,2.7,.1,.5,wood(0x8a5a3f))
    b.box(0,3.5,1.1,name.length*.52+.5,.9,.1,iron(0x2c2c40))
    word(b,name,0,3.5,1.17,.52,{kind:'light',color:0xffe3a8,glow:-1.8},.9)
    b.pop()
  })
  s.light(x+Math.sin(yaw)*2,2.2,z+Math.cos(yaw)*2,7,0xffc27a,1)
  s.person(x+Math.sin(yaw)*1.9+Math.cos(yaw)*1.3,z+Math.cos(yaw)*1.9-Math.sin(yaw)*1.3,yaw,'newsstand')
  s.person(x+Math.sin(yaw)*3.6,z+Math.cos(yaw)*3.6,yaw+Math.PI,'line',.045,{count:3})
}

// A bronze heron and an armillary sphere, each on a block of granite.
function statues(park) {
  const bronze = zinc(0x4c8a80), granite = stone(0x8c7a78)
  const heron = (x, z, yaw) => {
    const s = park.at(x,z,'heron')
    s.solid(x,.8,z,1.8,1.6,1.8,0)
    s.view(260,b => {
      b.push(x,0,z,yaw)
      b.box(0,.8,0,1.8,1.6,1.8,granite)
      b.box(0,1.66,0,2.1,.14,2.1,stone(0xcdb49a))
      for (const e of [-.14,.14]) b.rod([e,1.7,0],[e,2.9,.1],.035,bronze,4)
      b.sphere(0,3.2,.1,.34,.42,.62,bronze,8,5)
      b.beam([0,3.4,.5],[0,4.3,.7],.11,.11,bronze)
      b.beam([0,4.3,.7],[0,4.45,1.05],.1,.1,bronze)
      b.beam([0,4.45,1.05],[0,4.3,1.6],.05,.07,zinc(0xd69a55))
      b.tri([0,3.3,-.5],[0,3.1,-1.2],[0,2.95,-.4],bronze)
      b.pop()
    })
  }
  heron(170,60,.8)
  heron(118,112,2.6)
  const x = 110, z = 252, s = park.at(x,z,'sphere')
  s.solid(x,.7,z,2.4,1.4,2.4,0)
  s.solid(x,3.1,z,3.4,3.4,3.4,0,{r:1.7})
  s.view(260,b => {
    b.box(x,.7,z,2.4,1.4,2.4,granite)
    b.rod([x,1.4,z],[x,1.75,z],.5,bronze,8,.3)
    const ring = (tilt, turn, r) => {
      for (let i = 0; i < 18; i++) {
        const a = tau*i/18, c = tau*(i+1)/18
        const at = t => {
          const u = Math.sin(t)*r, v = Math.cos(t)*r
          const y = v*Math.cos(tilt), w = v*Math.sin(tilt)
          return [x+u*Math.cos(turn)+w*Math.sin(turn),3.4+y,z-u*Math.sin(turn)+w*Math.cos(turn)]
        }
        b.beam(at(a),at(c),.1,.1,i%3 ? bronze : zinc(0xd69a55))
      }
    }
    ring(0,0,1.7)
    ring(0,Math.PI*.5,1.6)
    ring(Math.PI*.5,0,1.65)
    ring(.41,.5,1.3)
    b.beam([x-1.4,2.4,z-1],[x+1.4,4.4,z+1],.06,.06,zinc(0xd69a55))
  })
}

function rocks(park) {
  const random = rng(0x6e11)
  const spots = [[24,128],[92,96],[150,118],[200,128],[132,206],[22,186],[196,208]]
  for (const [x,z] of spots) {
    const s = park.at(x,z,'rock')
    const parts = []
    for (let i = 0; i < 3; i++) {
      parts.push([x+(random()-.5)*5,z+(random()-.5)*4,2.2+random()*2.4,.9+random()*1.5,1.8+random()*2,random()*3])
    }
    for (const [u,v,rx,h,rz] of parts) s.disc(u,v,Math.min(rx,rz)*.8,h*.8)
    s.view(Infinity,b => {
      for (const [u,v,rx,h,rz,turn] of parts) {
        b.push(u,0,v,turn)
        b.sphere(0,0,0,rx,h,rz,stone(turn > 1.5 ? 0x6d6068 : 0x7a6c66),7,4)
        b.pop()
      }
    })
  }
}

// Benches, lamps and bins along every walk, and the people using them.
function fittings(park) {
  const random = rng(0x4c1d)
  let n = 0
  for (const [w,...points] of walks) {
    let carried = 9
    for (let i = 1; i < points.length; i++) {
      const [a,b] = points[i-1], [c,d] = points[i]
      const length = Math.hypot(c-a,d-b), ux = (c-a)/length, uz = (d-b)/length
      for (let at = carried; at < length; at += 13) {
        const side = n%2 ? 1 : -1, out = w*.5+1
        const x = a+ux*at+uz*side*out, z = b+uz*at-ux*side*out
        n++
        if (!open(x,z,-1.2) && w < 6) continue
        const s = park.at(x,z,'walk'+Math.floor(n/6))
        const yaw = Math.atan2(-uz*side,ux*side)
        if (n%3 === 0) {
          lamp(s,x,z,w > 5 ? 'deco' : 'bell')
          if (n%6 === 0) s.light(x,4.4,z,10,0xffb968,.9)
        } else if (n%3 === 1) bench(s,x,z,yaw,random() < .5,n%2 ? 0x9d6744 : 0x6f7f5a)
        else if (n%9 === 2) bin(s,x,z)
      }
      carried = 13-(length-carried)%13
    }
  }
}

function life(park) {
  // Short circuits, each seen from the room where it begins.
  const lap = (x0, z0, x1, z1, count, role) => {
    const dx = x1-x0, dz = z1-z0, length = Math.hypot(dx,dz), u = -dz/length*.9, v = dx/length*.9
    park.at(x0,z0).walk([[x0+u,z0+v],[x1+u,z1+v],[x1+dx/length,z1+dz/length],[x1-u,z1-v],[x0-u,z0-v],
      [x0-dx/length,z0-dz/length]],count,role)
  }
  lap(110,13,110,44,4)
  lap(110,80,110,106,2)
  lap(110,262,110,198,4)
  lap(16,8,204,8,3,'jog')
  lap(212,16,212,260,3,'jog')
  lap(204,268,16,268,3,'jog')
  lap(8,260,8,16,3,'jog')
  lap(118,238,148,236,2)
  lap(140,30,165,22,2)
  lap(180,66,196,88,2)
  for (let i = 0; i < 8; i++) {
    const [a,b] = shore(tau*i/8,4.5), [c,d] = shore(tau*(i+.8)/8,4.5)
    lap(a,b,c,d,2)
  }
  const random = rng(0x77a5)
  const cloths = [0xe8553f,0x5b8fd0,0xf4d35e,0xf3efe2,0xb48ae0]
  for (let i = 0; i < 9; i++) {
    const a = random()*tau, d = Math.sqrt(random())*.8
    const x = meadow.x+Math.sin(a)*meadow.rx*d, z = meadow.z+Math.cos(a)*meadow.rz*d
    const s = park.at(x,z,'picnic')
    picnic(s,x,z,random()*tau,cloths[i%cloths.length])
    if (i%2) s.talk(x+1.6,z+.4,random()*tau)
    else s.person(x-1.4,z+.5,random()*tau,'wait')
  }
  park.at(meadow.x,meadow.z).person(meadow.x+6,meadow.z-3,1,'football')
  park.at(meadow.x,meadow.z).person(meadow.x-5,meadow.z+4,4.1,'football',.045,{side:-1})
}

export function features(park) {
  bigWheel(park)
  belvedere(park)
  footbridge(park)
  boats(park)
  stand(park)
  basin(park)
  kiosk(park,122,86,-1.2,'COCOA',0x7b3f4a,0xe8553f)
  kiosk(park,147,221,2.2,'PRETZELS',0x3f6f7a,0xf2a03c)
  kiosk(park,70,193,.4,'ICES',0xd9c2a4,0x4f9a94)
  statues(park)
  rocks(park)
  fittings(park)
  life(park)
}
