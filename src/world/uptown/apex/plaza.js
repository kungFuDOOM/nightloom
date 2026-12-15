import {rng} from '../../batch.js'
import {metal,ink,iron,pewter,brass,copper,lamp,floor,flat} from './metal.js'

const stone=color=>({kind:'stone',color})
const slate=stone(0x565d6b), granite=stone(0x9a8b84), green=stone(0x426d70)
const patina=metal(0x619493,-.16), bronze=metal(0x915742,-.32)
const lip=metal(0xecac85,-.56), glint=metal(0xffd497,-.83)
const wood=color=>({kind:'wood',color})
const mahogany=wood(0x875242), teak=wood(0xb8754e), ash=wood(0xc99269)
const timber=[teak,ash,teak,mahogany,teak]

function section(t) {
  const c=Math.cos(t), s=Math.sin(t)
  const x=2.72*c+.69*s, y=3.12+2.28*s+.32*c*s
  const z=.29*s-.25*c-.36*Math.cos(2*t)
  return {x,y,z,c,s}
}

const seats=[[272.5,0,7491],[280.5,Math.PI,8174]]

export function benchSolids(ctx,x,y,z,yaw) {
  const u=Math.sin(yaw),v=Math.cos(yaw)
  const step=(t,base,h,d)=>{
    const side=Math.abs(u)>.5
    ctx.box(x+t*u,y+base+h*.5,z+t*v,side?d:5.8,h,side?5.8:d)
  }
  step(-.06,0,.49,1.62)
  step(.21,.49,.214,1.08)
}

export function squareSolids(ctx,street) {
  for(const [x,yaw] of seats) benchSolids(ctx,x,street,345.55,yaw)
  ctx.box(238.28,street+.25,345.8,3.93,.5,1.87)
  // Inscribe the collision pieces in the twisted section so the aperture
  // stays as open as the artwork and the player can leap through.
  for(let i=0;i<14;i++) {
    const {x,y,z,c,s}=section(Math.PI*i/7)
    ctx.disc(239+x,street+y,345.8+z,.51+.069*c,.98+.45*Math.abs(c)-.246*Math.max(0,s))
  }
}

// A bent and rolled bronze band. One ridge catches the light while the
// lower fold, above the water, has gone green. Join the sections on a seam.
function loop(b) {
  let previous
  for(let j=0;j<=24;j++) {
    const t=j*Math.PI/12, {x,y,z,c,s}=section(t)
    const ring=[]
    for(let edge=0;edge<3;edge++) {
      const a=t*2+edge*Math.PI*2/3+.37
      const r=Math.cos(a)*(.82+.19*c)
      ring.push([x+r*c,y+r*s,z+Math.sin(a)*.82])
    }
    // Clip the sharp crest. The bright narrow bevel is a piece of the
    // casting, so it catches light even at very shallow angles.
    const bevel=k=>ring[0].map((v,i)=>v*.936+.064*ring[k][i])
    ring.splice(0,1,bevel(2),bevel(1))
    const colors=[j%4===0?glint:lip,patina,bronze,brass]
    if(previous) for(let edge=0;edge<4;edge++) {
      const k=(edge+1)%4
      b.quad(previous[edge],ring[edge],ring[k],previous[k],colors[edge])
    }
    previous=ring
  }
}

function basin(kit,y) {
  const origin={x:239,z:345.8,yaw:0}
  kit.ctx.contact(origin.x,y,origin.z,8.74,4.392,.49)
  kit.face(origin,Infinity,b=>{
    b.push(0,y)
    b.box(0,.062,0,11,.124,5.3,slate)
    floor(b,-5.23,5.23,-2.38,2.38,.135,{kind:'glass',color:0x274d59})
    b.box(-.72,.25,0,3.93,.5,1.87,iron)
    loop(b)
    b.pop()
  })
  kit.face(origin,107,b=>{
    const rand=rng(140)
    b.push(0,y)
    for(let i=0;i<9;i++) {
      const x=-2.8+.451*i,z=-1.08-rand()
      const p=rand()*.53+.189
      b.quad([x,.154,z],[x+p,.154,z-.041],[x+p+.19,.154,z-.213],[x+.206,.154,z-.128],
        {kind:'glass',color:i%3===1?0x87625c:0x38596a})
    }
    for(const side of [-1,1]) {
      b.box(0,.15,side*2.5,11,.15,.31,granite)
      b.box(5.34*side,.15,0,.32,.15,4.7,granite)
      floor(b,-2.34,.92,.95*side-.085,.95*side+.085,.186,lamp)
      for(let j=0;j<17;j++) {
        const x=rand()*9-4.8,z=side*(1.14+rand()*1.12)
        const w=rand()**3*.88+.11,h=.015+rand()*.043
        b.tri([x,.163,z],[x+w,.163,z-.03],[x+w*.54,.163,z-h-.03],
          j%3===0?metal(0xf3b27b,-.8):metal(j%2 ? 0x6a8c92:0x345872))
      }
    }
    b.pop()
  })
}

const grass=[0x9f7552,0x7e843e,0xb49749,0x827342,0x946656,0x9d734c]
const brush=[0x614e42,0x604655,0x6f6349,0x4d6254,0x6d5355]
function tussock(b,x,z,rand) {
  const h=.306+rand()*.291
  // Gold blades over the deep blue-green roots, swept downwind together.
  for(let j=0;j<6;j++) {
    const t=j*Math.PI/3, u=Math.cos(t),v=Math.sin(t)
    const base=[x+.255*u,.699,z+.245*v]
    const next=[x+.255*Math.cos(t+1.047),.699,z+.245*Math.sin(t+1.047)]
    b.tri(base,[x+.09,.708+h*.61,z-.03],next,
      {kind:'leaf',color:brush[Math.floor(rand()*brush.length)]})
    const spread=.128+rand()*.289
    const y=.68+h*(.84+rand()*.4-spread*spread)
    const p=[x+u*.094-v*.063,.686,z+v*.094+u*.063]
    const q=[x+u*.094+v*.063,.686,z+v*.094-u*.063]
    const tip=[x+u*spread+.13,y,z+v*spread]
    const color=grass[Math.floor(rand()*grass.length)]
    b.tri(p,q,tip,{kind:'leaf',color})
    b.tri(q,p,tip,{kind:'leaf',color,ao:.79})
  }
}

function seedheads(b,rand) {
  for(let j=0;j<28;j++) {
    const x=-2.62+j*.19, z=.13+rand()*.253
    const bend=rand()*.32
    const h=.966+rand()*.451
    const p=[x+.031,.712,z-.043],q=[x-.031,.712,z+.043]
    const tip=[x+bend,h,z-.083]
    const color=j%2?0xe7ad6d:0xbb8955
    b.tri(p,q,tip,{kind:'leaf',color})
    b.tri(q,p,tip,{kind:'leaf',color})
  }
}

// Planter with a bench recessed into its face. The copper strip sits under
// the seat, clear of the slats and visible mostly from the opposite curb.
export function bench(kit,x,y,z,yaw,seed) {
  const origin={x,z,yaw}
  kit.ctx.contact(x,y<0?y:y+.036,z,4.31,1.69,.58,yaw)
  kit.face(origin,153,b=>{
    b.push(0,y)
    b.box(0,.35,.21,5.8,.7,1.08,slate)
    b.box(0,.22,-.553,5.67,.41,.44,iron)
    b.box(0,.427,-.552,5.84,.09,.636,mahogany)
    floor(b,-2.78,2.78,-.27,.66,.714,{kind:'tar',color:0x4c323a})
    const rand=rng(seed)
    for(let i=0;i<16;i++) tussock(b,i*.334-2.54,.051+rand()*.303,rand)
    b.pop()
  })
  kit.face(origin,69,b=>{
    b.push(0,y)
    seedheads(b,rng(seed+179))
    for(let j=0;j<5;j++) {
      const t=-.869+j*.115
      floor(b,-2.925,2.925,t,t+.099,.49,timber[j])
    }
    for(let j=0;j<=3;j++) {
      const x=-2.79+1.86*j
      b.box(x,.22,-.64,.164,.42,.413,granite)
    }
    flat(b,2.8,-2.8,.263,.296,-.79,lamp)
    b.box(0,.656,.226,5.84,.096,1.117,pewter)
    b.pop()
  })
}

function paving(kit,y) {
  kit.draw(Infinity,b=>{
    const bands=[
      [230,234,slate],[234,244,granite],[244,252,slate],[252,255,granite],
      [255,260,green],[260,263,granite],[263,271,slate],[271,281,granite],[281,286,slate]
    ]
    for(const [l,r,c] of bands) floor(b,l,r,341,351,y,c)
  })
  kit.draw(99,b=>{
    const p=y+.016
    for(let i=1;i<28;i++) {
      const x=230+i*2
      if(x<=254||x>260) floor(b,x-.022,x+.022,341,351,p,iron)
    }
    for(let j=1;j<6;j++) {
      const z=341+j*1.666
      floor(b,230,255,z-.022,z+.022,p+.003,iron)
      floor(b,260,286,z-.022,z+.022,p+.003,iron)
      floor(b,255,260,z-.022,z+.022,p+.003,brass)
    }
    for(const s of [-1,1]) {
      for(const d of [2.5,2.69,5.5]) {
        const x=257.5+d*s
        floor(b,x-.06,x+.06,341,351,p+.014,d===2.5?copper:brass)
      }
      for(let j=0;j<4;j++) {
        const x=257.5+3.23*s,z=342.02+j*2.55
        floor(b,x-.13,x+.13,z-.13,z+.13,p,ink)
        floor(b,x-.069,x+.069,z-.069,z+.069,p+.014,lamp)
      }
    }
  })
}

// A few dry leaves collect behind the seating and against the pool rim.
export function drift(b,x,y,z,seed) {
  const rand=rng(seed)
  for(let i=0;i<15;i++) {
    const t=rand()*6.283, l=.067+rand()*.124
    const u=l*Math.cos(t),v=l*Math.sin(t),w=.32+rand()*.12
    const a=x+rand()*4.73,c=z+rand()**3*.926
    const p=[a,y,c],q=[a+u,y+.019,c+v]
    const s={kind:'leaf',color:i%3===0?0x9c5746:i%2?0xc67848:0xdea056}
    b.tri(p,[a+u*.4-v*w,y+.029,c+v*.4+u*w],q,s)
    b.tri(p,q,[a+u*.4+v*w,y+.017,c+v*.4-u*w],s)
  }
}

export function square(kit,y) {
  kit.draw(56,b=>{
    drift(b,269.23,y+.025,346.32,731)
    drift(b,239.31,y+.025,342.11,297)
    drift(b,246.27,y+.025,349.43,728)
  })
  paving(kit,y)
  basin(kit,y)
  for(const [x,yaw,seed] of seats) bench(kit,x,y,345.55,yaw,seed)
}
