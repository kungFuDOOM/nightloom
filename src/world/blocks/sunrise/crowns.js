import { panel, fin, rays, room, ink, iron, verdigris, ember, chalk, lamp, gold, brass } from './stone.js'
import { lancet } from './bevel.js'

const red={kind:'light',color:0xff3453,glow:2.1}
const step=Math.PI*.25
const apothem=Math.cos(step*.5)

function point(r,y,i) {
  const angle=(i-.5)*step
  return [Math.sin(angle)*r,y,Math.cos(angle)*r]
}

// Thread fine seams up the eight folds of the copper roof.
function octagon(b,lo,hi,r,s,finish,seam) {
  for(let i=0;i<8;i++) {
    b.quad(point(r,lo,i),point(r,lo,i+1),point(s,hi,i+1),point(s,hi,i),finish)
    if(!seam) continue
    b.beam(point(r+.04,lo,i),point(s+.04,hi,i),.19,.24,seam)
    const a=point(r+.09,lo,i), c=point(r+.09,lo,i+1), u=point(s+.09,hi,i), v=point(s+.09,hi,i+1)
    const lerp=(p,q,s)=>p.map((k,i)=>k+(q[i]-k)*s)
    for(let j=1;j<4;j++) {
      const t=j*.25
      b.quad(lerp(a,c,t-.012),lerp(a,c,t+.012),lerp(u,v,t+.009),lerp(u,v,t-.009),iron)
    }
  }
}

export function meridian(t,x,z,y) {
  const {b,ctx}=t
  // Octagonal solids are approximated by crossing rectangular prisms.
  function drum(r,a,c) {
    for(let j=0;j<4;j++) ctx.solid(x,y+(a+c)*.5,z,2*r*apothem,c-a,2*r*Math.sin(step*.5),{yaw:j*step})
  }
  drum(6.35,0,12.88)
  drum(5.39,12.88,14.64)
  drum(4.82,14.64,17.25)
  drum(4.29,17.25,18.78)
  drum(3.54,18.78,20.32)
  drum(2.76,20.32,22.1)
  drum(2.4,22.1,27.25)
  drum(2.15,27.25,28.42)
  drum(1.52,28.42,29.59)
  drum(.9,29.59,30.76)
  ctx.solid(x,y+32.95,z,.94,4.38,.94)
  ctx.solid(x,y+36,z,.49,10.52,.49)
  b.push(x,y,z)
  octagon(b,0,.53,6.9,6.9,verdigris)
  octagon(b,.53,1.11,6.9,6.27,brass)
  octagon(b,1.11,11.9,6.27,6.27,ink)
  octagon(b,11.9,12.43,6.27,6.81,brass)
  octagon(b,12.43,12.64,6.81,6.81,gold)
  octagon(b,12.64,12.94,6.81,5.67,verdigris)
  const r=6.27*apothem
  for(let i=0;i<8;i++) {
    b.push(0,0,0,i*step)
    t.matte?.push(x,y,z,i*step)
    // Paired ribs, amber opal glazing, crown of radiating fans.
    for(const s of [-1,1]) {
      fin(b,s*2.12,1.01,r+.37,.58,10.94,.54,verdigris)
      fin(b,s*2.07,2.18,r+.53,.19,9.51,.36,gold)
      fin(b,s*1.78,.79,r+.59,.29,3.47,.64,brass)
      fin(b,s*1.78,3.03,r+.68,.16,1.63,.24,lamp)
    }
    for(let j=-2;j<=2;j++) {
      const h=7.47-.59*Math.abs(j)
      const x=.644*j
      for(let k=0;k<2;k++) {
        const pane=k===1?[2,7,3]:[4,2,7]
        lancet(t,x,1.39+h*k*.5,r+.08,.55,h*.5,pane[2-Math.abs(j)],1.2,j>0)
      }
      for(let k=1;k<=4;k++) panel(b,x,1.39+h*k/5,r+.16,.59,.07,ink)
      panel(b,x-.13,1.6,r+.12,.05,h-.5,lamp)
      b.tri([x-.28,1.39,r+.19],[x+.28,1.39,r+.19],[x,3.92-.55*Math.abs(j),r+.19],verdigris)
    }
    rays(b,0,9.45,r+.089,3.62,2.12)
    for(const s of [-1,1]) {
      b.beam([s*1.79,7.7,r+.22],[0,9.34,r+.22],.19,.19,gold)
      b.beam([s*1.76,7.27,r+.21],[0,8.95,r+.21],.095,.095,brass)
    }
    t.matte?.pop()
    b.pop()
  }
  // Two slopes, punctuated by a thin amber belt under a smaller belfry.
  octagon(b,12.94,16.31,5.67,4.71,verdigris,gold)
  octagon(b,16.31,16.68,4.71,4.84,gold)
  octagon(b,16.68,17.25,4.84,4.69,lamp)
  octagon(b,17.25,21.85,4.69,2.4,verdigris,brass)
  octagon(b,21.85,22.53,2.4,2.62,gold)
  octagon(b,22.53,26.92,2.62,2.2,ink,gold)
  for(let i=0;i<8;i++) {
    b.push(0,0,0,i*step)
    b.quad([-.55,22.61,2.5],[.55,22.61,2.5],[.4,26.37,2.14],[-.4,26.37,2.14],lamp)
    b.pop()
  }
  octagon(b,26.92,27.25,2.2,2.46,gold)
  octagon(b,27.25,30.76,2.46,.58,brass,gold)
  b.rod([0,30.7,0],[0,35.24,0],.68,iron,10,.3)
  b.rod([0,35.1,0],[0,41.05,0],.3,gold,8,.083)
  for(const k of [31.7,33.75,35.1,38.2]) {
    const r=k>36 ? .3 : .66
    b.rod([0,k,0],[0,k+.17,0],r,gold,8)
  }
  b.sphere(0,41.08,0,.18,.33,.18,red,8,5)
  b.pop()
}

// The smaller tower ends in the brass pipes of a theatre organ. Both wide
// faces show the same stepped score above a walk-around broadcast gallery.
export function lyra(t,x,z,y) {
  const {b,g,ctx}=t
  ctx.solid(x,y+2.06,z,6.44,4.12,4.58)
  ctx.solid(x,y+5.21,z,2.74,2.18,2)
  b.push(x,y,z)
  g.push(x,y,z)
  b.box(0,2.06,0,6.44,4.12,4.58,ember)
  b.box(0,3.87,0,6.91,.29,4.93,brass)
  b.box(0,4.1,0,6.78,.17,4.87,iron)
  b.box(0,5.19,0,2.74,2.17,2,iron)
  for(let i=0;i<4;i++) {
    const d=i%2 ? 3.22 : 2.29
    b.push(0,0,0,i*step*2)
    g.push(0,0,0,i*step*2)
    if(i%2) {
      fin(b,0,.09,d+.16,1.51,2.52,.23,ink)
      fin(b,0,.14,d+.2,1.29,2.3,.1,verdigris)
      panel(b,0,1.53,d+.25,.7,.61,iron)
      fin(b,-.47,1.01,d+.32,.17,.06,.14,gold)
      fin(b,0,2.9,d+.23,.75,.16,.3,lamp)
    } else {
      for(let j=-3;j<=3;j++) {
        const h=6.36-.79*Math.abs(j)
        const x=j*.84
        room(t,x,.53,d+.06,.65,2.52,Math.abs(j)===2?'bright':'soft')
        fin(b,x,3.27,d+.24,.77,h-3.27,.49,ember)
        fin(b,x,3.51,d+.32,.54,h-3.39,.69,brass)
        panel(b,x,3.61,d+.37,.16,h-3.69,ink)
        fin(b,x,h-.27,d+.43,.54,.23,.68,gold)
        fin(b,x+.39,.23,d+.13,.09,3.23,.21,chalk)
      }
    }
    b.pop()
    g.pop()
  }
  for(let j=-1;j<=1;j++) {
    const x=j*1.12, h=[8.22,10.7,9.32][j+1]
    b.rod([x,6.16,0],[x,h,0],.14,brass,6,.054)
    for(const k of [6.5,h-.8]) b.rod([x,k,0],[x,k+.08,0],.19,iron,6)
    if(j===0) b.sphere(x,h,0,.137,.18,.137,red,8,5)
  }
  b.pop()
  g.pop()
}

// Buttresses straddle the corners of the shaft. Their tops are landings
// between the broad garden roof and the narrow ring under the lantern.
export function buttresses(t,x,y,z) {
  const {b,ctx}=t
  const stone={kind:'stone',color:0xc7a487}
  for(let i=0;i<4;i++) {
    const a=i*step*2
    const cx=x+(Math.cos(a)+Math.sin(a))*11.2
    const cz=z+(Math.cos(a)-Math.sin(a))*11.2
    b.push(cx,y,cz,a)
    ctx.solid(cx,y+10.46,cz,5.4,20.92,5.4)
    ctx.solid(cx,y+22.3,cz,3.82,2.76,3.82)
    b.box(0,10.46,0,5.4,20.92,5.4,stone)
    b.box(0,19.44,0,5.73,.4,5.73,brass)
    b.box(0,20.68,0,5.92,.39,5.92,chalk)
    b.box(0,22.3,0,3.82,2.76,3.82,verdigris)
    b.box(0,23.5,0,4.17,.23,4.17,gold)
    for(let f=0;f<4;f++) {
      b.push(0,0,0,f*step*2)
      panel(b,0,19.65,2.76,5.47,.83,verdigris)
      for(let j=-2;j<=2;j++) {
        if((f===2 && j>0)||(f===3 && j<0))continue
        const x=j*.88, edge=Math.abs(j)
        const bottom=1.23+.66*edge
        const height=18.75-.47*edge-bottom
        panel(b,x,bottom,2.766,.68,height,iron)
        panel(b,x,bottom+.12,2.824,.33,height-.33,ink)
        for(let k=0;k<5;k++) {
          const y=3.04+k*3.16
          panel(b,x,y,2.89,.7,.25,brass)
          if(edge===0 && k%2===0) panel(b,x,y+.33,2.94,.22,.8,lamp)
        }
        fin(b,x,19.76,2.889,.33,.62,.38,gold)
        fin(b,j*.7,21.14,2.17,.36,1.72-.35*edge,.45,brass)
      }
      for(const s of [-1,1]) {
        fin(b,s*2.45,.15,2.92,.37,19.15,.48,chalk)
        panel(b,s*2.45,1.06,2.971,.18,17.4,brass)
      }
      b.pop()
    }
    b.pop()
  }
}

// A pair of fluted fans on the high shoulder. Each fold has its own
// turned ridge and brass-coloured return. The tall tips stand clear of
// the parapet so that the upper ring can be traversed behind the stone.
const midnight={kind:'iron',color:0x214151}
const jade={kind:'ceramic',color:0x417981}
const sunstone={kind:'stone',color:0xb88b63}
function plume(b,x0,x1,y0,y1,w,depth) {
  const row=(x,y,w,d)=>[[x-w,y,.21],[x,y,d],[x+w,y,.21],[x,y,-.22]]
  const foot=row(x0,y0,.21,.66)
  const shoulder=row(x1*.76+x0*.24,y1-4.85,w,depth)
  const tip=row(x1,y1,w*.69,depth+.39)
  for(let i=0;i<4;i++) {
    const j=(i+1)%4
    b.quad(foot[i],foot[j],shoulder[j],shoulder[i],[jade,midnight,midnight,jade][i])
    b.quad(shoulder[i],shoulder[j],tip[j],tip[i],[sunstone,brass,midnight,midnight][i])
  }
  b.quad(...tip,gold)
  b.beam(foot[1],shoulder[1],.154,.169,brass)
  b.beam(shoulder[1],tip[1],.18,.19,gold)
}

export function plumage(t,x,z,{shaft,deck}) {
  const {b,ctx}=t
  for(const s of [-1,1]) {
    const face=z+s*11.74
    b.push(x,shaft,face,s===1?0:Math.PI)
    b.box(0,-10.4,.57,1.55,45.4,1.71,midnight)
    fin(b,0,-31.3,1.82,.79,43.24,.59,sunstone)
    fin(b,0,-30,1.93,.19,40.1,.21,brass)
    fin(b,0,10.08,2.04,.42,1.22,.36,lamp)
    ctx.solid(x,shaft-10.4,face+s*.57,1.55,45.4,1.71)
    for(const side of [-1,1]) {
      for(let j=0;j<5;j++) {
        const top=10.1-2.65*j, low=-31+3.46*j
        const x0=side*(.85+j*.51), x1=side*(1.67+j*1.94)
        const depth=.97+j*.29
        plume(b,x0,x1,low,top,.85,depth)
        // Follow the sweep of the folded copper without blocking the air
        // between the flared tips.
        const shoulder=x1*.76+x0*.24
        const count=Math.ceil(Math.abs(shoulder-x0)/.91)
        const rise=(top-4.85-low)/count
        for(let k=0;k<count;k++) {
          const f=(k+.5)/count
          const u=x0+(shoulder-x0)*f
          const d=.66+(depth-.66)*f
          ctx.solid(x+s*u,shaft+low+(k+.5)*rise,face+s*d*.48,.52+.36*f,rise,d*.96)
        }
        const steps=j<2 ? 1 : 3
        for(let k=0;k<steps;k++) {
          const f=(k+.5)/steps
          const u=x1+(x0-x1)*f*.24
          const d=depth+(1-f)*.39
          ctx.solid(x+s*u,shaft+top-4.85*f,face+s*d*.47,.76,4.85/steps,d*.91)
        }
      }
    }
    b.pop()
    // Raised copper corner strips bridge the last setback. Slender
    // pinnacles light the line of the gallery high above the street.
    for(const q of [-1,1]) {
      const a=Math.atan2(q,s)
      const u=x+q*9.42, v=z+s*9.42
      b.push(u,shaft,v,a)
      const h=deck-shaft
      b.box(0,h*.5,0,1.87,h,1.57,jade)
      b.box(0,h-.56,0,2.22,.47,1.95,brass)
      for(let j=-1;j<=1;j++) {
        const high=h+5.4-Math.abs(j)*2.61
        fin(b,j*.65,.43,1.19,.57,high,1.28,midnight)
        fin(b,j*.65,1.07,1.34,.25,high-.97,.29,sunstone)
        panel(b,j*.65,h+1.08,1.43,.13,high-h-1.27,lamp)
        fin(b,j*.65,high+.23,1.41,.55,.23,1.53,gold)
      }
      b.pop()
      ctx.solid(u,shaft+h*.5,v,1.87,h,1.57,{yaw:a})
      ctx.solid(u+.47*q,deck+2.67,v+.47*s,.77,5.34,.93,{yaw:a})
    }
  }
}
