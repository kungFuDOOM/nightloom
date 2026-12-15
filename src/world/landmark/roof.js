import {rng} from '../batch.js'

const pi = Math.PI
const bitumen = {color:0x403749,kind:'tar'}
const pitch = {color:0x543e50,kind:'tar'}
const verdigris = {color:0x567879,kind:'iron'}
const ridge = {color:0x799092,kind:'zinc'}
const oldIron = {color:0x74444a,kind:'iron'}
const iron = {color:0x41364a,kind:'iron'}
const brass = {color:0xb97e55,kind:'zinc'}

function strip(b,x,y,z,w,d,color) {
  b.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],color)
}

function roofLight(b, bays) {
  const w = bays*.65
  b.box(0,.063,0, w+.34,.17,1.57,bitumen)
  b.box(0,.19,0, w+.24,.24,1.46,iron)
  for (const s of [-1,1]) {
    b.tri([s*w/2,.27,s*.67],[s*w/2,.27,-s*.67],[s*w/2,.86,0],verdigris)
    b.push(0,0,0,s>0?0:pi)
    for (let j=0; j<=bays; j++) {
      const x = -w/2 + j*.65
      const warm = (j+bays)%5 === 2
      const glass = warm ? {color:0xe0a171,kind:'glass',glow:.68} : {color:0x736882,kind:'glass'}
      if (j<bays) b.quad([x,.28,.68],[x+.65,.28,.68],[x+.65,.84,0],[x,.84,0],glass)
      b.beam([x,.29,.7],[x,.86,0], .069,.088, j===1 || j===bays-1 ? oldIron : verdigris)
    }
    b.box(0,.314,.678,w+.16,.079,.095, ridge)
    b.pop()
  }
  b.rod([-w/2-.12,.86,0],[w/2+.12,.86,0],.091,verdigris,8)
}

function vent(b,h) {
  b.box(0,.04,0, .84,.136,.84,bitumen)
  b.rod([0,.107,0],[0,.39,0], .38, iron,12,.178)
  b.rod([0,.33,0],[0,h,0], .169, ridge,14,.169,false)
  b.rod([0,h-.11,0],[0,h-.065,0], .187, oldIron,14)
  b.rod([0,h-.033,0],[0,h,0], .184, verdigris,14)
  b.rod([0,h-.01,0],[0,h+.014,0], .152, 0x211d2f,14)
}

function steps(b) {
  // The vertical work ladder is tucked into the back pier.
  for (const x of [-.32,.32]) {
    b.box(x,16.07,0, .08,23.22,.103,iron)
    b.line([[x,27.54,0],[x,28.23,0],[x+.21,28.42,-.16],[x+.56,28.42,-.91],[x+.7,28.21,-1.06],[x+.7,27.5,-1.06]],.043,verdigris)
    for (let j=0;j<7;j++) {
      const y = 5.39+j*3.35
      b.box(x,y,-.47, .14,.15,.89,oldIron)
      b.box(x,y,-.97, .24,.27,.57,iron)
    }
  }
  for (let j=0;j<66;j++) b.box(0,4.87+j*.344,0,.63,.055,.073,j%8===1? oldIron : verdigris)
}

function lowerDeck(b,random) {
  const slate = [0x655062,0x665263,0x664f5f,0x6c5664]
  for (let i = 0; i < 4; i++) {
    b.push(0,4.6,0,i*pi/2)
    // Miter the membrane runs where they meet at the corner drains.
    for (let j = 0; j < 5; j++) {
      const r = 6.28+j, a = r+1
      const t = {color:slate[Math.floor(random()*slate.length)],kind:'tar'}
      b.quad([-a,.011,a],[a,.011,a],[r,.011,r],[-r,.011,r],t)
      strip(b,0,.024,r,2*r,.053,pitch)
      for (const x of [-4,2]) strip(b,x+random()*3,.027,r+.5,.063,1.02,pitch)
      const x = (random()-.5)*r*2
      strip(b,x,.031,r+.1,.43+random()*1.38,.23,pitch)
      strip(b,x+.018,.041,r+.076,.41+random()*.38,.067,bitumen)
    }
    strip(b,0,.038,11.05,22.2,.31,bitumen)
    strip(b,0,.055,6.64,10,.44,bitumen)
    b.box(0,.16,11.17, 22,.27,.16,iron)
    b.box(0,.14,6.43, 10,.26,.47,bitumen)
    for (let j=0;j<5;j++) {
      const m = -.92*8 + j*3.39
      strip(b,m,.075,11.032,.6,.45,iron)
      for (let k=0;k<6;k++) strip(b,m-.205+k*.083,.094,11.032,.042,.31,bitumen)
    }
    b.pop()
  }
}

function gallery(b,ctx,x,z) {
  const tiles = [0x8f685c,0x996a62,0x946455,0x8d615d,0x9c6c5e]
  for (let i=0;i<4;i++) {
    b.push(0,27.53,0, pi*i/2)
    for (let j=0;j<13;j++) {
      const x = (j-6)*.79
      strip(b,x,.018,5.55,.755,2.32,{color:tiles[(i+2*j)%5],kind:'ceramic'})
      strip(b,x,.043,6.56,.72,.32,oldIron)
    }
    b.box(0,.041,6.78,10.65,.154,.19,verdigris)
    // Low open guard through which the skyline remains visible.
    for (let j=-3;j<=3;j++) {
      const u = 1.38*j
      b.box(u,.19,6.69,.18,.28,.19,iron)
      b.box(u,.371,6.69,.089,.55,.098,verdigris)
      b.box(u,.553,6.69,.16,.17,.17,brass)
    }
    const gap = i===0 ? 1.12 : 0
    b.box(gap/2,.574,6.69,10.67-gap,.078,.1,verdigris)
    b.box(gap/2,.25,6.69,10.67-gap,.043,.064,iron)
    b.pop()
    const angle = i*pi/2
    ctx.box(x+6.69*Math.sin(angle),27.83,z+6.69*Math.cos(angle), i%2 ? .12 : 10.54,.61,i%2 ? 10.54 : .12)
  }
}

export function decks(b,ctx,x,z) {
  lowerDeck(b,rng(72))
  gallery(b,ctx,x,z)
  b.push(-5.08,0,7.67)
  steps(b)
  b.pop()
  ctx.box(x-5.08,16.24,z+7.38,.78,23.28,.66)
  for (const [u,v,n] of [[4.18,-10.05,5],[-3.67,10.04,4]]) {
    b.push(u,4.6,v)
    roofLight(b,n)
    b.pop()
    ctx.solid(x+u,4.965,z+v,n*.65+.26,.73,1.43,{grip:false})
  }
  for (const [u,v,h] of [[-10.22,-4.17,1.27],[-10.22,-5.13,.86],[9.96,5.18,.69]]) {
    b.push(u,4.6,v)
    vent(b,h)
    b.pop()
    ctx.disc(x+u,4.6+h/2,z+v,.21,h)
    if (h > 1) (ctx.plumes ??= []).push([x+u,4.6+h,z+v,.165,2.35])
  }
}
