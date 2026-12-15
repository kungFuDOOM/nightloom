import {rng} from '../../batch.js'
import {ink,mix,pick,sides,casing,panel,flat,stroke,iron,steel,
  brass,glint,pitch as pitchDark,rust} from '../../borough/attic/common.js'

// Parallel glazed lanterns on the old workrooms. The high point is offset
// toward the cold side. Each pitched panel has a matching walkable surface.
const curb=.277
export function lightsSolids(j,solid) {
  const {w,h,d,ridges}=j, pitch=d/ridges, rise=h-curb
  solid(0,curb*.5,0,w,curb,d)
  for (let i=0;i<ridges;i++) {
    const z=(i-ridges*.5)*pitch
    const q=pitch*.63
    solid(0,h-rise*.5,z+q*.5,w,.119,q,false,0,rise/q)
    solid(0,h-rise*.5,z+(q+pitch)*.5,w,.119,pitch-q,false,0,-rise/(pitch-q))
  }
}

export function northlights(b,r,j,range) {
  if (range===Infinity) return
  const {w,h,d,ridges}=j,a=w*.5,span=d/ridges
  const random=rng(j.seed ^ 0x128ea)
  const solar=!r.old
  const lit=!solar && random()<.62
  const tint=solar?0x344761:pick(random,[0x698687,0x807a89,0x68738b,0x746483])
  const top=ink(tint,'glass')
  const facing=lit?{color:0xce8057,kind:'glass',glow:-.9}:ink(mix(tint,0x463653,.51),'glass')
  const bend=ink(mix(r.m.accent,0x645f65,.57))
  const edge=ink(mix(r.m.cornice,0xa7abb6,.59),'zinc')
  const n=Math.max(4,Math.ceil(w/(solar?1.21:1.45)))
  const pitch=w/n
  if (range===240) {
    casing(b,0,0,0,w,curb,d,bend,iron)
  } else if (range===135) {
    flat(b,0,.04,0,w+.622,d+.654,r.shade)
    flat(b,0,.056,0,w+.349,d+.327,pitchDark)
    for (const s of sides) panel(b,0,.178,d*.5*s+.041*s,w+.124,.173,steel)
  }
  for (let i=0;i<ridges;i++) {
    const z=-d*.5+i*span
    const ridge=z+span*.63,end=z+span
    if (range===240) {
      b.quad([-a,h,ridge],[a,h,ridge],[a,curb,z],[-a,curb,z],top)
      b.quad([-a,curb,end],[a,curb,end],[a,h,ridge],[-a,h,ridge],facing)
      for (const s of sides) b.tri([a*s,curb,z],[a*s,h,ridge],[a*s,curb,end],bend)
      continue
    }
    const g=(x,t,bias=0)=>[x,h+(curb-h)*t+bias,ridge+(z-ridge)*t]
    const s=(x,t,bias=0)=>[x,h+(curb-h)*t+bias,ridge+(end-ridge)*t]
    if (range===135) {
      flat(b,0,h+.059,ridge,w+.131,.144,edge)
      flat(b,0,curb+.053,z,w+.101,.116,iron)
      for (let k=0;k<=n;k++) {
        const x=-a+pitch*k
        stroke(b,g(x,0,.053),g(x,1,.053),.068,0,0,bend)
        stroke(b,s(x,0,.056),s(x,1,.056),.063,0,0,edge)
        if (k<n && random()<.31) {
          const panel=ink(mix(tint,random()<.5?0xf0c29d:0x343245,random()*.273),'glass')
          b.quad(g(x,0,.026),g(x+pitch,0,.026),g(x+pitch,1,.026),g(x,1,.026),panel)
        }
      }
    } else if (range===68) {
      stroke(b,g(-a,.51,.048),g(a,.51,.048),0,.007,.052,edge)
      for (const u of sides) {
        const x=u*(a+.02)
        stroke(b,g(x,-.03),g(x,1),0,.111,0,edge)
        stroke(b,s(x,-.03),s(x,1),0,.111,0,edge)
        stroke(b,[x,curb+.058,z],[x,curb+.058,end],0,.098,0,iron)
        for (let k=1;k<5;k++) {
          const y=curb+(h-curb)*k*.137
          const at=t=>[x+.022*u,y,ridge+t*span*(1-k*.138)]
          stroke(b,at(-.316),at(.172),0,.041,0,iron)
        }
      }
      panel(b,0,h+.024,ridge+.062,w+.054,.116,edge)
      for (let k=0;k<n;k++) {
        const x=-a+k*pitch
        if (random()<.36) {
          const glimmer=ink(mix(tint,0xf5e0d9,solar?.245:.374),'glass')
          b.tri(g(x+.103,.026,.042),g(x+.299,.026,.042),g(x+.741,.84,.042),glimmer)
        }
        if (lit && random()<.17) {
          b.quad(s(x,1,.023),s(x+pitch,1,.023),s(x+pitch,0,.023),s(x,0,.023),top)
        }
      }
    } else if (range===40) {
      for (let k=0;k<n;k++) {
        const x=-a+k*pitch
        stroke(b,g(x+.036,0,.068),g(x+.036,.988,.068),.018,0,0,glint)
        stroke(b,s(x-.018,0,.078),s(x-.018,.986,.078),.021,0,0,brass)
        const tone=k%3?rust:iron
        flat(b,x+.115,h+.071,ridge,.124,.063,tone)
        flat(b,x+.11,h+.08,ridge,.027,.034,glint)
        if (k%3===1) {
          const t=-.03+random()*.064
          b.tri(s(x+.136,.12,.044),s(x+.076,.12,.044),s(x+t+.083,.672,.044),tone)
        }
      }
      if (solar) {
        for (const t of [.252,.749]) stroke(b,g(-a,t,.041),g(a,t,.041),0,.013,.017,steel)
      } else {
        stroke(b,s(-a,.66,.058),s(a,.66,.058),0,.045,.016,bend)
      }
    }
  }
}
