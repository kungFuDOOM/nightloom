import { rng } from '../../batch.js'
import { circular, drain } from './traces.js'
import { ground, pi, tau, turn, brass, steel, stone,
  warm, arc, oval, pole, flat, wall, stripe, pave, lawn, understory, bed } from './site.js'
import { bench, bin, lamp, board, sign, fence, bubbler } from './furniture.js'

const pinkStone = 0xb78d7b
const verdigris = 0x488782
const honey = 0xe3ac55
const gold = steel(0xdfa64c)
const darkBronze = steel(0x65504c)
const marble = stone(0xdfb891)

function steps(s,x,z,r,base,h,color,n=32) {
  const count=3
  s.p.solid(x,ground+base+h*.5,z,2*r,h,2*r,{r,grip:false,tag:'prop'})
  s.view(Infinity,b=>pole(b,x,z,base,h,r,stone(color),n,r-.39))
  s.view(125,b=>{
    for(let j=0;j<count;j++) {
      const rad=r+.16-j*.196
      pole(b,x,z,base+j*h/count,h/count-.018,rad,stone(color),n)
      pole(b,x,z,base+(j+1)*h/count-.036,.035,rad+.023,marble,n)
    }
  })
}

function hourGlyph(b,text,x,z,yaw,y) {
  b.push(x,y,z,yaw)
  const run=.298*text.length
  for(let i=0;i<text.length;i++) {
    const u=i*.298-run*.5+.148
    if (text[i]==='I') {
      flat(b,u,0,0,.083,.611,0xefd6a4)
      for(const v of [-.272,.272]) flat(b,u,.003,v,.191,.072,0xefd6a4)
    } else if(text[i]==='V') {
      for(const side of [-1,1]) stripe(b,u,.29,u+.129*side,-.29,.003,.083,0xefd6a4)
    } else {
      for(const side of [-1,1]) stripe(b,u+.128*side,.29,u-.128*side,-.29,.002,.079,0xefd6a4)
    }
  }
  b.pop()
}

function dial(s) {
  const x=28,z=27
  const hours=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
  s.view(Infinity,b=>{
    oval(b,x,.078,z,15.63,15.63,0x775853,40)
    oval(b,x,.115,z,14.86,14.86,0x485363,40)
    oval(b,x,.155,z,12.92,12.92,0xb67960,40)
    // The shadow sails across an inlaid terrazzo star.
    for(let j=0;j<12;j++) {
      const a=tau*j/12
      const tip=[x+Math.sin(a)*12.7,.182,z+Math.cos(a)*12.7]
      b.tri([x,.182,z],tip,[x+Math.sin(a+.181)*4.1,.182,z+Math.cos(a+.181)*4.1],0xe0b98c)
      b.tri([x,.182,z],[x+Math.sin(a-.446)*5.25,.182,z+Math.cos(a-.446)*5.25],tip,0xe4b279)
    }
  })
  s.p.solid(x,ground+.049,z,30.56,.186,30.56,{r:15.28,grip:false,tag:'paving'})
  s.view(125,b=>{
    for(const r of [12.91,13.19,14.68,15.45]) arc(b,x,.183,z,r,.112,0xffc573,64)
    for(let j=0;j<60;j++) {
      const a=tau*j/60
      b.push(x,0,z,a)
      flat(b,0,.19,15.066,j%5?.066:.181,j%5?.313:.52,0xf8c685)
      if (j%5===0) {
        flat(b,0,.197,8.355,.066,8.09,0x99624d)
        const text=hours[(j/5+6)%12]
        hourGlyph(b,text,0,13.934,pi,.201)
      }
      b.pop()
    }
    for (let i=0;i<16;i++) {
      const a=tau*i/16
      b.push(x,0,z,a)
      flat(b,0,.081,17.16,.076,2.74,0x765655)
      flat(b,0,.079,18.52,.701,.147,0x765655)
      b.pop()
    }
  })
  steps(s,x,z,4.2,.132,.439,0x986458,22)
  s.solid(28,2.56,27,4.34,3.99,3.73)
  s.solid(28,8.88,27,2.31,9.48,2.39)
  s.solid(28,15.83,27,1.21,4.62,1.36)
  s.view(Infinity,b=>{
    b.push(28,0,27)
    b.box(0,2.19,0,4.27,3.41,3.62,stone(0x874d43))
    b.box(0,4.007,0,4.94,.452,4.12,marble)
    pole(b,0,0,4.17,10.18,1.93,darkBronze,8,.821)
    pole(b,0,0,14.27,4.58,.867,gold,8,.39)
    b.sphere(0,19.26,0,.811,.811,.811,gold,8,4)
    // A feathered bronze gnomon, long side pointing north.
    for(const d of [-.258,.258]) {
      b.tri([0,16.4,d],[0,6.82,d],[5.39,6.82,d],gold)
      b.tri([0,6.82,d],[0,2.26,d],[5.39,6.82,d],steel(0xbf7d3c))
    }
    b.beam([0,16.56,0],[5.5,6.72,0],.47,.69,steel(0xf5bb57))
    b.beam([0,2.21,0],[5.5,6.72,0],.46,.68,darkBronze)
    b.pop()
  })
  s.view(240,b=>{
    b.push(28,0,27)
    for (let j=0;j<8;j++) {
      b.push(0,0,0,tau*(j+.5)/8)
      b.beam([0,4.26,1.8],[0,14.36,.805],.204,.221,steel(honey))
      b.pop()
    }
    for(const y of [4.35,5.1,14.36,14.75]) pole(b,0,0,y,.212,y>12?1.11:2.11,gold,8,undefined,false)
    b.pop()
  })
  s.view(125,b=>{
    b.push(28,0,27)
    for(const z of [-1.64,1.64]) for(const x of [-2.08,2.08]) {
      b.box(x,2.28,z,.409,3.34,.46,stone(0xd6a77f))
      b.box(x,.909,z,.604,.747,.617,darkBronze)
      b.box(x,3.64,z,.642,.266,.666,gold)
    }
    for (let j=0;j<8;j++) {
      b.push(0,0,0,tau*j/8)
      for(const d of [-.19,.19]) b.beam([d,5.25,1.876],[d*.41,12.94,.884],.074,.103,steel(0x488680))
      b.beam([0,14.58,.783],[0,18.49,.41],.067,.075,{color:0xffbd51,glow:-1.18})
      b.pop()
    }
    for(let j=0;j<6;j++) {
      const u=1.38+j*.541
      for(const d of [-.302,.302]) b.beam([u,6.58,d],[u,15.95-u*1.74,d],.103,.084,darkBronze)
    }
    b.pop()
  })
  sign(s,28,2.34,28.932,0,3.08,1.42,'form',true)
  sign(s,28,2.34,25.06,pi,3.08,1.42,'form',true)
  s.paint(125,b=>{
    for(const side of [-1,1]) {
      b.push(28+side*2.17,2.32,27,turn*side)
      wall(b,0,0,0,2.32,2.32,honey,'dial')
      b.pop()
    }
  })
}

export function meridian(s) {
  pave(s,0xb79884)
  understory(s,'grate')
  dial(s)
  for(const x of [6,50]) for(const z of [6,48]) {
    const u=x===6?1:-1, v=z===6?1:-1
    bed(s,x+4.02*u,z+3.98*v,4.56,4.45,0x708550,'aster',.74,0x885149)
    const y=x===6?turn:-turn
    bench(s,x+5.61*u,z+9.46*v,y,v>0,0x8d5543)
    bench(s,x+9.4*u,z+5.31*v,v>0?0:pi,false,0x8d5543)
    lamp(s,x+7.87*u,z+7.85*v,'deco')
    s.view(125,b=>{
      b.push(x,0,z)
      for(const i of [-2.82,13]) {
        flat(b,i*u,.059,4.97*v,.17,15.86,0x875b54)
        flat(b,4.97*u,.061,i*v,15.86,.17,0x875b54)
      }
      b.pop()
    })
  }
  for(const z of [4.84,49.16]) {
    for(const x of [21.78,34.22]) lamp(s,x,z,'deco')
    for(const x of [4.85,51.15]) bin(s,x,z===4.84?20.81:33.19)
  }
  s.walk(Array.from({length:16},(_,i)=>[28+17.56*Math.sin(i*tau/16),27+17.56*Math.cos(i*tau/16)]),3)
  circular(s,18.483,38.762,.792,.127)
  drain(s,9.623,20.478,turn)
  drain(s,46.227,31.986,turn)
  s.talk(24.15,18.57,turn,.163)
  s.person(34.13,28.5,-turn,'wait',.168)
}

function spray(b,x,y,z,angle,reach,lift,fall,width) {
  const water={kind:'glass',color:0xb8ded1,glow:.15}
  const at=(t,r)=>[x+Math.sin(angle)*reach*t+Math.cos(angle)*r,y+lift*t*(1-t)*4-fall*t,z+Math.cos(angle)*reach*t-Math.sin(angle)*r]
  for(let j=0;j<8;j++) {
    const t=j/8, u=t+.125
    b.quad(at(t,-width),at(t,width),at(u,width),at(u,-width),water)
  }
}

function fountain(s) {
  const water = {kind:'glass',color:0x55959a,glow:.084}
  const green = steel(0x47736d)
  s.p.solid(28,ground+.106,27,14.29,.517,14.29,{r:7.145,grip:false,tag:'prop'})
  s.p.solid(28,ground+1.475,27,2.92,2.15,2.92,{r:1.46})
  s.p.solid(28,ground+2.848,27,5.82,.628,5.82,{r:2.91})
  s.p.solid(28,ground+4.326,27,1.672,2.696,1.672,{r:.836})
  s.p.solid(28,ground+5.844,27,3.542,.49,3.542,{r:1.771})
  s.p.solid(28,ground+7.329,27,1.011,2.61,1.011,{r:.505})
  s.view(Infinity,b=>{
    pole(b,28,27,.026,.346,7.32,stone(pinkStone),20)
    pole(b,28,27,.371,.045,6.65,water,20)
    pole(b,28,27,.388,2.12,1.65,green,12,.84)
    pole(b,28,27,2.28,.773,1.32,green,16,2.94)
    pole(b,28,27,2.98,2.68,.97,green,10,.53)
    pole(b,28,27,5.33,.66,.863,green,12,1.88)
    pole(b,28,27,5.97,1.92,.594,gold,10,.29)
    b.sphere(28,8.13,27,.51,.67,.51,gold,8,4)
  })
  s.view(240,b=>{
    arc(b,28,.488,27,7.34,.72,0xe8c19a,28)
    for(const [y,rad] of [[3.08,2.96],[6.01,1.88]]) {
      pole(b,28,27,y-.121,.174,rad,marble,18,rad,false)
      oval(b,28,y+.077,27,rad-.107,rad-.107,water,18)
    }
    for(let j=0;j<12;j++) {
      const a=tau*j/12
      const u=Math.sin(a),v=Math.cos(a)
      b.beam([28+u*2.94,3.027,27+v*2.94],[28+u*3.32,.403,27+v*3.32],.064,.081,water)
    }
  })
  s.view(70,b=>{
    for(let j=0;j<28;j++) {
      b.push(28,0,27,tau*j/28)
      b.box(0,.373,6.967,1.554,.239,.67,stone(j%4===1?0xc89476:0xd0a580))
      b.box(0,.535,6.99,1.501,.095,.812,marble)
      if(j%7===0) b.box(0,.536,6.49,.47,.118,.242,green)
      b.pop()
    }
    for(let j=0;j<12;j++) {
      const a=tau*j/12
      const u=Math.sin(a),v=Math.cos(a)
      spray(b,28+6.24*u,.45,27+6.24*v,a+pi,3.1,1.9,.01,.052)
      spray(b,28+1.82*u,6.05,27+1.82*v,a,.72,.46,2.95,.06)
      spray(b,28,8.28,27,a,1.4,.86,2.23,.053)
      for(const rad of [3.24,6.11]) {
        arc(b,28+rad*u,.44,27+rad*v,.637,.042,0x99c3b9,10)
        arc(b,28+rad*u,.45,27+rad*v,.361,.067,0xc4d3bb,8)
      }
      b.push(28,0,27,a)
      pole(b,0,6.18,.416,.107,.122,steel(0xb59661),6)
      b.beam([0,.55,1.56],[0,2.29,.982],.189,.148,steel(verdigris))
      b.beam([0,3.11,.912],[0,5.52,.58],.108,.139,gold)
      b.pop()
    }
    for(const [y,r] of [[.61,1.75],[2.28,1.41],[3.37,1.13],[5.43,.914],[6.23,.721],[7.6,.412]]) pole(b,28,27,y,.146,r,gold,12)
  })
  s.view(70,b=>{
    const r=rng(731)
    for(let j=0;j<99;j++) {
      const a=tau*r(), d=3.13+r()*3.17
      const u=28+Math.sin(a)*d, v=27+Math.cos(a)*d
      flat(b,u,.449+r()*.006,v,.08+r()*.389,.025+r()*.046,j%4===0?0xcbc09b:0x82b6ac)
      if (j%3===1) {
        const x=28+Math.sin(a)*3.12,z=27+Math.cos(a)*3.12
        b.sphere(x,.49+r()*.565,z,.048,.079,.048,0xa7dcd0,4,2)
      }
    }
  })
}

export function cascade(s) {
  pave(s,0xc49a78)
  for(const a of [-1,1]) for(const v of [-1,1]) {
    s.zone(a)
    const x=28+15*a,z=27+14*v
    lawn(s,x-9,z-8.9,x+9,z+8.9,0x778a4c)
    bed(s,x-a*6.23,z-1.6*v,2.59,8.26,0x9c773c,'aster',.88,0x907355)
    bed(s,x+.04*a,z-6.48*v,9.32,2.31,0x6a8848,'wild',.82,0x907355)
    fence(s,x-8.9,z+8.79*v,x+8.9,z+8.79*v,.79)
    fence(s,x+8.92*a,z-8.72,x+8.92*a,z+8.72,.79)
    bench(s,x,27+3.46*v,v===1?pi:0,v===1,0x42625a)
    lamp(s,x-2.94*a,27+3.33*v)
    lamp(s,28+3.93*a,z)
  }
  s.zone()
  understory(s,'wild')
  s.view(125,b=>{
    for(const side of [-1,1]) {
      flat(b,28,.056,27+side*3.02,55.2,.217,0xa35d49)
      flat(b,28+side*3.41,.06,27,.217,53.1,0xa35d49)
    }
    for(const r of [8.14,8.53,10.53]) arc(b,28,.085,27,r,.187,0x8e5447,48)
    for(let j=0;j<28;j++) {
      b.push(28,0,27,tau*j/28)
      flat(b,0,.079,9.44,.067,1.84,0x905946)
      b.pop()
    }
  })
  fountain(s)
  s.zone('drains')
  for(const side of [-1,1]) {
    drain(s,28+side*11.734,27+side*2.161)
    drain(s,28-side*2.494,27+side*12.432,turn)
  }
  s.zone()
  bin(s,5.4,23.46)
  bin(s,50.6,30.54)
  s.walk([[28,15.71],[35.6,19.34],[39.13,27],[36.14,35.17],[28,38.36],[20,35.49],[16.81,27],[20.34,19]],3)
  s.talk(26.62,43.12,.14)
}

// Two angles of the sky are represented separately. In the armillary the
// brass strips cross around an enamel globe. The gimbal sits on a stone pivot.
function armillary(s,x,z,large) {
  const center=large?5.28:4.49, r=large?3.26:2.52
  steps(s,x,z,r-.19,.056,.421,0xb47758,16)
  s.p.solid(x,ground+1.18,z,r,1.62,r,{r:r*.5})
  s.p.solid(x,ground+center,z,r*.614,r*.61,r*.614,{r:r*.307})
  s.p.solid(x,ground+(center+r+2.64)*.5,z,.38,center+r-1.24,.38,{r:.19})
  s.view(Infinity,b=>{
    pole(b,x,z,.39,1.24,r*.51,stone(0x964f3f),12,r*.44)
    pole(b,x,z,1.57,.41,r*.51,marble,12,r*.5)
    pole(b,x,z,1.95,center-1.95,.216,gold,8,.126)
    b.sphere(x,center,z,r*.346,r*.346,r*.346,large?steel(verdigris):gold,10,5)
  })
  const at=(a,k,tilt,d)=>[x+Math.cos(a)*d*Math.cos(k)-Math.sin(a)*d*Math.sin(k)*Math.cos(tilt),
    center+Math.sin(a)*d*Math.sin(tilt),z+Math.cos(a)*d*Math.sin(k)+Math.sin(a)*d*Math.cos(k)*Math.cos(tilt)]
  const bands=large?[[0,turn,r],[.95,turn,r*.94],[0,.24,r*1.08],[.42,-.91,r*.78]]:[[.6,turn,r],[0,-.4,r*1.12],[1.16,.37,r*.86]]
  s.view(Infinity,b=>{
    for (const [k,t,d] of bands) for(let j=0;j<22;j++) {
      const a=tau*j/22,q=tau*(j+1)/22
      b.quad(at(a,k,t,d),at(q,k,t,d),at(q,k,t,d-.17),at(a,k,t,d-.17),gold)
    }
  })
  s.view(92,b=>{
    for (const [k,t,d] of bands) for(let j=0;j<28;j++) {
      const a=tau*j/28,q=tau*(j+1)/28
      b.rod(at(a,k,t,d-.074),at(q,k,t,d-.074),.088,steel(honey),5,.088,false)
      if(j%2===0) b.rod(at(a,k,t,d-.163),at(a,k,t,d+.086),.034,steel(0xeec990),4)
    }
    b.rod([x,center-r-.714,z],[x,center+r+.693,z],.113,steel(0xab7d50),8)
    b.sphere(x,center+r+.699,z,.233,.232,.232,gold,7,4)
    pole(b,x,z,.57,.135,r*.525,darkBronze,12)
    pole(b,x,z,1.366,.117,r*.48,gold,12)
    if (large) {
      for(let i=0;i<7;i++) {
        const [u,y,v]=at(.16+i*.896,.42,-.91,r*.78-.076)
        const size=.103+(i%3)*.061
        b.sphere(u,y,v,size,size,size,i%2===0?steel(0xcf744e):marble,7,4)
      }
    } else {
      for(let i=0;i<5;i++) {
        const lat=(i-2)*.36
        arc(b,x,center+.882*Math.sin(lat),z,.922*Math.cos(lat),.047,0x83543e,24)
      }
    }
  })
}

function colonnade(s,x,z) {
  s.solid(x,6.68,z,2.32,1.14,14.92)
  s.view(Infinity,b=>{
    b.box(x,6.67,z,2.16,1.149,14.78,stone(0x9f6045))
    b.box(x,7.316,z,2.57,.227,15.14,steel(0x44776e))
  })
  s.view(125,b=>{
    b.box(x,6.168,z,2.349,.29,15.05,marble)
    b.box(x,7.061,z,2.394,.183,15,marble)
  })
  s.view(70,b=>{
    for(let i=-13;i<=13;i++) for(const side of [-1,1]) {
      b.box(x+side*1.127,6.854,z+i*.542,.136,.206,.213,marble)
    }
  })
  for(let i=-1.5;i<2;i++) {
    const v=z+i*4.24
    s.solid(x,3.093,v,1.09,6.19,1.09)
    s.view(Infinity,b=>b.box(x,3.094,v,1.116,6.19,1.116,{kind:'brick',color:0x985241}))
    s.view(125,b=>{
      b.box(x,.276,v,1.614,.481,1.614,stone(0x9c725d))
      b.box(x,.613,v,1.362,.411,1.362,marble)
      b.box(x,5.91,v,1.688,.419,1.688,marble)
      b.box(x,5.54,v,1.381,.355,1.381,stone(0xb1815a))
      for(const side of [-1,1]) {
        b.box(x+side*.571,3.12,v,.127,4.75,.186,marble)
        b.box(x,3.12,v+side*.571,.186,4.75,.127,marble)
      }
    })
    if(i<1) s.view(104,b=>{
      const mid=v+2.12
      for(let j=0;j<10;j++) {
        const a=pi*j/10,t=pi*(j+1)/10
        const at=u=>[x,4.22+1.572*Math.sin(u),mid+1.69*Math.cos(u)]
        b.beam(at(a),at(t),1.27,.258,marble,[0,Math.sin((a+t)*.5),Math.cos((a+t)*.5)])
      }
      b.box(x,5.712,mid,1.41,.533,.414,stone(0xc58655))
      b.box(x,5.44,mid,.438,.18,.321,warm)
    })
  }
}

export function orbits(s) {
  pave(s,0xb69a7f)
  for(const side of [-1,1]) {
    s.zone(side)
    const x=28+side*17
    for(const z of [10.52,43.48]) {
      lawn(s,x-7.63,z-7.77,x+7.63,z+7.77,0x737e47)
      colonnade(s,28+side*9.78,z)
      bench(s,x,27+Math.sign(z-27)*7.29,z>27?pi:0,z<20)
    }
    armillary(s,x,27,side===-1)
    for (const z of [4.7,49.3]) lamp(s,28+side*6.42,z,'deco')
    for (const z of [16.5,37.5]) lamp(s,28+side*6.42,z,'deco')
  }
  s.zone()
  understory(s,'wild')
  s.view(125,b=>{
    for(const x of [20.58,21.38,34.62,35.42]) flat(b,x,.06,27,.222,53.61,0x9a5243)
    for(const x of [27.86,28.14]) flat(b,x,.084,27,.081,53.91,steel(brass))
    for(let i=0;i<52;i++) flat(b,28,.09,1.32+i,.086+(i%6===0?1.31:.46),.061,steel(brass))
    for(const r of [3.3,3.68,5.99]) arc(b,28,.097,27,r,.136,0x8f5044,48)
    for(const x of [11,45]) arc(b,x,.081,27,5.91,.17,0x8e4c3e,36)
  })
  s.paint(125,b=>flat(b,28,.118,27,6.18,6.18,steel(0x9a5e3d),'dial'))
  board(s,45,22.57,pi,'stars')
  bin(s,19.35,21.74)
  bubbler(s,36.78,32.95)
  circular(s,36.211,31.276,.921)
  circular(s,17.857,28.142,-.285)
  drain(s,27.112,47.596)
  drain(s,28.942,6.317)
  s.view(85,b=>{
    // Small brass stars sit over the stone points between the two spheres.
    for(let i=0;i<12;i++) {
      b.push(28,.104,27,i*tau/12)
      const r=i%3===0?.511:.279
      for(let j=0;j<4;j++) {
        b.push(0,0,4.824,j*turn)
        b.tri([-r*.26,0,0],[r*.26,0,0],[0,0,r],gold)
        b.pop()
      }
      b.pop()
    }
  })
  s.walk([[24,4],[32,4],[32,50],[24,50]],3)
  s.talk(16.6,28.29,-turn)
  s.person(40.8,21.27,.65)
}
