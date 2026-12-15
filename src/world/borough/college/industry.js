import { bronze, copper, disc, gilt, iron, mix, panel, shade, shell, slate, stone } from './masonry.js'

const coal={kind:'iron',color:0x2b303b}
const alum={kind:'zinc',color:0x9d9695}
const hazard={kind:'paint',color:0xd75739}
const marker={color:0xff4132,glow:-2.8}

export function reserve(m,x,z,w,d) {
  m.keepClear ??= []
  m.keepClear.push([x,z,w,d])
}

// The square plinth, stepped refractory liner and cast-iron hood are all
// visible against the sky, even looking down from the top of the school.
export function flue(p,m,x,z,h,r,paint=m.color) {
  const base=m.top
  const stack={kind:'brick',color:mix(paint,0x7a3933,.29)}
  const foot={kind:'brick',color:mix(stack.color,0x49394a,.36)}
  const cap={kind:'stone',color:mix(paint,0xc89378,.51)}
  const sides=r>1.4 ? 10 : 8
  reserve(m,x,z,3.35*r,3.35*r)
  disc(p,x,z,base,base+h,r*.904)
  const neck=h*.18
  const band=h-1.21
  p.draw(Infinity,b=>{
    b.push(x,base,z)
    b.box(0,.52,0,2.15*r,1.04,2.15*r,foot)
    shell(b,0,0,sides,[
      [r,1.04,stack],[r*.764,band,cap],[r*.88,band+.24,foot],
      [r*.88,h,coal],[0,h]
    ])
    b.pop()
  })
  p.draw(240,b=>{
    b.push(x,base,z)
    shell(b,0,0,sides,[[r*1.12,1,cap],[r*1.12,1.31,cap],[r,1.31]])
    b.rod([0,h-.4,0],[0,h+.077,0],r*.935,coal,sides,r*.935,false)
    b.pop()
  })
  p.draw(125,b=>{
    b.push(x,base,z)
    const at=t=>r*(1-.236*(t-1.04)/(band-1.04))
    for (let t=neck;t<h-1.41;t+=Math.max(2.57,h/7)) {
      if (t<1.51) continue
      b.rod([0,t,0],[0,t+.24,0],at(t)+.073,iron,sides,at(t)+.071,false)
    }
    b.rod([0,h-.12,0],[0,h+.11,0],r*.991,cap,sides,r*.991,false)
    b.rod([0,h+.046,0],[0,h+.143,0],r*.682,coal,sides)
    const a=at(1.5)+.17, c=at(h-1.48)+.17
    for (const sign of [-1,1]) b.beam([sign*.31,1.26,a],[sign*.31,h-.6,c],.061,.077,bronze)
    for (let t=1.69;t<h-.82;t+=.46) {
      panel(b,0,t,at(t)+.17,.646,.051,bronze)
    }
    b.pop()
  })
  p.draw(66,b=>{
    b.push(x,base,z)
    for (let i=0;i<sides;i++) {
      b.push(0,0,0,i*Math.PI*2/sides)
      b.box(0,h-.933,r*.875,.163,.52,.093,bronze)
      b.box(0,1.114,r*1.09,.145,.34,.15,shade)
      b.pop()
    }
    for (const s of [-1,1]) {
      for (let t=2;t<h-1.8;t+=2.38) {
        const q=r*(1-.236*(t-1.04)/(band-1.04))
        b.box(s*.306,t,q,.064,.083,.52,iron)
      }
    }
    b.pop()
  })
}

// The top floor saws face north. A lower strip behind them is supported
// by the same brick walls, flat for the boiler flues and their service run.
const works={
  1008:[.19,12.1,1.04],
  1009:[.76,21.6,1.36],
  610:[.78,17.8,1.25],
  710:[.17,23.4,1.48],
  1011:[.32,25.4,1.67],
  1012:[.77,19.7,1.55],
  1112:[.16,13.3,.95],
  513:[.75,31.8,1.68],
  813:[.21,19.5,1.54],
  1114:[.82,22.5,1.32],
  915:[.71,16.3,1.39],
  516:[.74,17.8,1.11],
  1116:[.3,13.2,1.18]
}
export function boilerRoom(p,m) {
  const site=works[p.k*100+p.n]
  if (!site) return 0
  const [t,height,r]=site
  const x=m.x+m.w*(t-.5), z=m.z+m.d*.5-2.98, sign=t<.5?1:-1
  const y=m.top
  flue(p,m,x,z,height,r)
  const size=Math.min(m.w*.37,10.2)
  const center=x+sign*(size*.5+r+.37)
  const finish={kind:'brick',color:mix(m.color,0x794337,.42)}
  const h=m.d>23?4.64:3.56
  p.mass(center-size*.5,z-2.16,center+size*.5,z+2.16,y+h,'mill',finish.color,
    {kind:'brick',base:y,trim:false,roof:false,mural:false,accent:0x65535c})
  p.solid(center,y+h+.24,z,size+.38,.48,4.78)
  p.solid(center-sign*size*.27,y+h+1.01,z,1.42,1.06,1.53)
  p.draw(Infinity,b=>{
    b.box(center,y+h+.24,z,size+.38,.48,4.78,slate)
    b.box(center-sign*size*.27,y+h+.92,z,1.34,.9,1.48,iron)
  })
  p.draw(125,b=>{
    for (const side of [-1,1]) {
      b.push(center,y,z+side*2.16,side>0?0:Math.PI)
      b.box(0,h+.28,.18,size+.31,.18,.18,alum)
      b.box(0,.14,.073,size+.11,.21,.19,shade)
      for (const s of [-1,1]) b.box(s*(size*.5-.206),h*.5,.087,.3,h,.33,finish)
      b.pop()
    }
    const q=center-sign*size*.27
    b.box(q,y+h+1.47,z,1.69,.22,1.73,alum)
    for (let i=0;i<4;i++) b.box(q,y+h+.612+i*.2,z,1.48,.062,1.56,bronze)
    for (const v of [-.61,.61]) {
      const a=q-sign*.42, b0=x+sign*.75
      b.rod([a,y+h+1.34,z+v],[b0,y+h+1.34,z+v],.19,alum,7)
      b.rod([a,y+h+1.32,z+v],[a,y+h+.4,z+v],.195,alum,7)
      for (let i=0;i<4;i++) {
        const u=b0+(a-b0)*i*.25
        b.rod([u,y+h+1.34,z+v],[u+sign*.119,y+h+1.34,z+v],.254,iron,7)
      }
    }
  })
  return 4.96
}

// Steel weather masts use a tapered tripod and two distinct aerial heads.
// A compact inner collider gives a reliable target above a low roof.
export function mast(p,m,x,z,height,dishes=false) {
  const y=m.top, a=height*.63
  reserve(m,x,z,4.75,4.75)
  p.solid(x,y+.48,z,3.21,.96,3.19)
  disc(p,x,z,y+.96,y+a,.89)
  disc(p,x,z,y+a,y+height,.24)
  p.draw(Infinity,b=>{
    b.push(x,y,z)
    b.box(0,.48,0,3.21,.96,3.19,slate)
    for (let i=0;i<3;i++) {
      b.push(0,0,0,i*Math.PI*2/3)
      b.beam([0,.83,1.42],[0,a,.29],.177,.186,iron)
      b.pop()
    }
    b.rod([0,a-.1,0],[0,height,0],.37,alum,5,.127)
    b.box(0,a-.14,0,1.63,.32,1.66,hazard)
    b.rod([0,height,0],[0,height+.42,0],.218,marker,6)
    b.pop()
  })
  p.draw(240,b=>{
    b.push(x,y,z)
    const rows=Math.round(a/2.37)
    for (let i=0;i<3;i++) {
      b.push(0,0,0,i*Math.PI*2/3)
      for (let j=0;j<rows;j++) {
        const q=j/rows,t=(j+1)/rows
        const u=q*(a-1)+1,v=t*(a-1)+1
        const w=1.4-q*1.11,c=1.4-t*1.11
        const A=.866*w, C=.866*c
        b.quad([0,u-.084,w],[C,v-.084,-c*.5],[C,v+.084,-c*.5],[0,u+.084,w],alum)
        b.quad([0,v-.064,c],[A,u-.064,-w*.5],[A,u+.064,-w*.5],[0,v+.064,c],hazard)
      }
      b.pop()
    }
    if (dishes) {
      for (let i=0;i<2;i++) {
        b.push(0,a*.76-i*2.1,0,i*2.2+.21)
        b.rod([0,0,.68],[0,.38,1.51],.3,alum,9,1.41)
        b.pop()
      }
    } else {
      for (let i=0;i<4;i++) b.box(0,a+(height-a)*(.16+i*.195),0,4.3-.67*i,.157,.157,alum,i*.39)
    }
    b.pop()
  })
  p.draw(110,b=>{
    b.push(x,y,z)
    for (let i=0;i<3;i++) {
      b.push(0,0,0,i*Math.PI*2/3)
      b.box(0,.99,1.37,.57,.19,.52,bronze)
      b.box(0,a-.72,.71,.19,1.31,.22,gilt)
      if (!dishes) b.beam([0,.99,1.41],[0,a+2,.17],.05,.049,alum)
      b.pop()
    }
    for (let i=0;i<4;i++) {
      const t=a+(height-a)*(.08+i*.23), radius=.36-i*.052
      b.rod([0,t,0],[0,t+.84,0],radius,hazard,6,radius-.017,false)
    }
    b.pop()
  })
}

// The district heating plant retains two tall, unequal brick chimneys,
// a winding service platform and the original copper return manifold.
export function plant(p,m) {
  const x=48.75,y=m.top
  flue(p,m,x,11.7,49.2,2.53,0x984638)
  flue(p,m,x,39.3,56.7,2.35,0x804543)
  p.solid(x,y+10.265,25.5,2.86,1.49,23.6)
  for (const sign of [-1,1]) {
    for (const a of [21,30]) p.solid(x+sign*.88,y+4.92,a,.29,9.88,.46)
  }
  p.draw(Infinity,b=>{
    b.box(x,y+10.06,25.5,2.84,1.08,23.54,iron)
    for (const sign of [-1,1]) {
      const u=x+sign*.88
      b.box(u,y+4.92,21,.29,9.88,.46,iron)
      b.box(u,y+4.92,30,.29,9.88,.46,iron)
      b.rod([u,y+10.99,13.31],[u,y+10.99,37.6],.37,copper,6,.37,false)
    }
  })
  p.draw(125,b=>{
    for (const sign of [-1,1]) {
      const u=x+sign*1.32
      b.box(u,y+11.81,25.5,.1,.14,23.55,alum)
      for (let i=0;i<12;i++) {
        const a=14.4+2*i
        b.box(u,y+11.13,a,.11,1.36,.11,bronze)
        b.rod([x+sign*.88,y+10.99,a],[x+sign*.88,y+10.99,a+.18],.44,slate,8)
      }
      for (const a of [21,30]) {
        for (const side of [-1,1]) {
          b.beam([u,y+9.69,a+side*3.51],[x+sign*.87,y+6.39,a],.245,.281,iron)
        }
      }
    }
  })
}
