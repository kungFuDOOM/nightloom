import { ground } from './plan.js'

const tau = Math.PI*2
const slate = {kind:'zinc',color:0x3d4a5e}, ridge = {kind:'zinc',color:0x7d6a62}
const verdigris = {kind:'zinc',color:0x4f8a80}, gilt = {kind:'zinc',color:0xe6b25f}
const louvre = {kind:'iron',color:0x2c2a3a}, glow = {kind:'light',color:0xffc985,glow:-1.7}
const dial = {kind:'light',color:0xfff1d4,glow:-1.5}, hands = {kind:'iron',color:0x2a2633}

// A pitched roof of slate over a rectangular plan, ridge along X.
function gable(p, l, n, r, f, y, rise) {
  const z = (n+f)/2, half = (f-n)/2, slope = rise/half
  for (const s of [-1,1]) p.solid((l+r)/2,y,z+s*half/2,r-l,rise,half,{slope:-s*slope})
  p.draw(Infinity,b => {
    b.quad([l,y,f],[r,y,f],[r,y+rise,z],[l,y+rise,z],slate)
    b.quad([r,y,n],[l,y,n],[l,y+rise,z],[r,y+rise,z],slate)
    b.tri([l,y,n],[l,y,f],[l,y+rise,z],{kind:'stone',color:0x8c6656})
    b.tri([r,y,f],[r,y,n],[r,y+rise,z],{kind:'stone',color:0x8c6656})
    b.beam([l,y+rise,z],[r,y+rise,z],.35,.35,ridge)
  })
}

// An octagonal broach spire. Collision steps inward with the cone.
function spire(p, x, z, base, radius, h) {
  for (let i = 0; i < 5; i++) {
    const t = i/5, w = radius*1.5*(1-t-.1)
    if (w > .4) p.solid(x,base+h*(t+.1),z,w,h*.2,w,{r:w/2})
  }
  p.draw(Infinity,b => {
    for (let i = 0; i < 8; i++) {
      const a = tau*i/8, c = tau*(i+1)/8
      b.tri([x+radius*Math.sin(a),base,z+radius*Math.cos(a)],[x+radius*Math.sin(c),base,z+radius*Math.cos(c)],
        [x,base+h,z],i%2 ? slate : {kind:'zinc',color:0x46546a})
    }
    b.rod([x,base+h-.5,z],[x,base+h+3.2,z],.12,gilt,6)
    b.box(x,base+h+2.3,z,1.5,.14,.14,gilt)
  })
  p.draw(240,b => {
    // Lucarnes halfway up the cone on the four cardinal faces.
    for (let i = 0; i < 4; i++) {
      const a = tau*i/4, rr = radius*.62, y = base+h*.3
      b.push(x+rr*Math.sin(a),y,z+rr*Math.cos(a),a)
      b.box(0,.9,0,1.1,1.8,1.2,verdigris)
      b.quad([-.35,.2,.62],[.35,.2,.62],[.35,1.3,.62],[-.35,1.3,.62],glow)
      b.pop()
    }
  })
}

// The parish church: a tall stone nave on the avenue corner, a bell tower
// and broach spire that can be seen from every roof in the quarter.
export function church(p, plan) {
  const stone = 0xa98670, dark = 0x7a5a52
  const nave = p.mass(16,5,50,24,ground+16,'arc',stone,{accent:0x5d4b57,kind:'stone',roof:false,shop:false,mural:false})
  nave.rows = 1
  p.mass(18,24,48,28.5,ground+8,'arc',dark,{accent:0xd8b08a,kind:'stone',shop:false,mural:false})
  gable(p,16,5,50,24,ground+16,7)
  const tower = p.mass(3,1,15,13,ground+34,'arc',stone,{accent:0x5d4b57,kind:'stone',roof:false,shop:false,mural:false})
  tower.rows = 4
  const x = 9, z = 7, top = ground+34
  // Belfry: louvred openings, a clock on each face and four pinnacles.
  p.draw(Infinity,b => {
    b.box(x,top+.4,z,12.8,.8,12.8,{kind:'stone',color:0xc8ab8e})
    for (const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
      const px = x+u*5.7, pz = z+v*5.7
      b.box(px,top+1.6,pz,1.2,2.4,1.2,{kind:'stone',color:0xc8ab8e})
      b.rod([px,top+2.8,pz],[px,top+6,pz],.55,slate,4,.02)
    }
  })
  p.draw(300,b => {
    for (let i = 0; i < 4; i++) {
      const a = tau*i/4
      b.push(x,0,z,a)
      for (const e of [-1.6,1.6]) {
        b.quad([e-.9,top-7.5,6.03],[e+.9,top-7.5,6.03],[e+.9,top-2.2,6.03],[e-.9,top-2.2,6.03],louvre)
        for (let j = 0; j < 5; j++) b.box(e,top-7+j*1.05,6.1,1.8,.12,.14,{kind:'wood',color:0x5e4a44})
      }
      // Clock faces read from the avenues in either direction.
      const cy = top-12
      for (let j = 0; j < 16; j++) {
        const a0 = tau*j/16, a1 = tau*(j+1)/16
        b.tri([0,cy,6.05],[1.9*Math.sin(a0),cy+1.9*Math.cos(a0),6.05],[1.9*Math.sin(a1),cy+1.9*Math.cos(a1),6.05],dial)
      }
      b.box(0,cy+.6,6.12,.16,1.3,.05,hands)
      b.box(.45,cy,6.12,.95,.14,.05,hands)
      b.pop()
    }
  })
  spire(p,x,z,top+.8,5.6,30)
  // A rose window in the west gable, beside the tower.
  p.draw(240,b => {
    for (let j = 0; j < 20; j++) {
      const a0 = tau*j/20, a1 = tau*(j+1)/20
      b.tri([15.96,ground+11,18.5],[15.96,ground+11+2.6*Math.cos(a1),18.5+2.6*Math.sin(a1)],
        [15.96,ground+11+2.6*Math.cos(a0),18.5+2.6*Math.sin(a0)],j%2 ? glow : {kind:'light',color:0xff9a7a,glow:-1.6})
    }
    // Oak doors under a pointed arch in the foot of the tower.
    const door = {kind:'wood',color:0x5a3a34}, frame = {kind:'stone',color:0xc8ab8e}
    b.quad([2.94,ground,8.6],[2.94,ground,5.4],[2.94,ground+4.2,5.4],[2.94,ground+4.2,8.6],door)
    b.tri([2.94,ground+4.2,8.6],[2.94,ground+4.2,5.4],[2.94,ground+5.9,7],door)
    b.box(2.7,ground+.15,7,1.6,.3,5,frame)
    b.box(2.85,ground+2.5,8.85,.3,5,.4,frame)
    b.box(2.85,ground+2.5,5.15,.3,5,.4,frame)
  })
}
