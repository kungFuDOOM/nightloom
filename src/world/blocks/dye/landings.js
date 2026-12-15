import {brass,ink,metal,pair,plate,steel} from './architecture.js'
import {rng} from '../../batch.js'

const root={kind:'wood',color:0x884343}
const terracotta={kind:'ceramic',color:0xbf6243}
const stem={kind:'leaf',color:0x394a41}
const foliage=[0x677742,0x3c6b52,0x779253,0xa9954e,0x493443,0x44764d]
const petal=[0xdc5753,0xec9c4c,0xf98177]

// The far side of an iron picket is visible from the apartment itself.
function picket(b,x,y,z,h,w,paint) {
  const a=[x-w,y,z], c=[x+w,y,z], d=[x+w,y+h,z], e=[x-w,y+h,z]
  b.quad(a,c,d,e,paint)
  b.quad(e,d,c,a,paint)
}

export function rail(b,w,y,x,z,n=3,tint=steel) {
  for(let i=0;i<=n;i++){
    const u=x+w*(i/n-.5)
    if(i===0 || i===n) b.box(u,y+.47,z,.069,.94,.069,ink)
    else picket(b,u,y,z,.94,.036,ink)
  }
  b.box(x,y+.92,z,w+.121,.079,.095,tint)
  b.box(x,y+.146,z,w+.12,.055,.058,ink)
  if(w>9) picket(b,x,y+.513,z,.049,w/2,ink)
}

export function landing(face,x,y,w,depth,paint=steel) {
  const {b,solid,near}=face
  b.box(x,y-.11,depth*.5,w,.22,depth,ink)
  plate(b,x,y-.164,depth+.025,w,.075,paint)
  solid(x,y-.115,depth*.5,w,.23,depth)
  const n=Math.ceil(w/1.66)
  rail(b,w-.11,y,x,depth-.06,n,paint)
  for(const side of pair) {
    const u=x+side*(w*.5-.055)
    b.box(u,y+.92,depth/2,.069,.086,depth,paint)
    b.push(u,0,depth/2,Math.PI/2)
    picket(b,0,y+.121,0,.05,depth*.5,ink)
    b.pop()
    // Keep the diagonal inside the end rail so the lane under the
    // landing is clear all the way to the wall.
    b.beam([u,y+.92,0],[u,y+.02,depth-.06],.103,.15,ink)
    solid(u,y+.45,depth*.5,.082,.9,depth,{tag:'rail',grip:false})
  }
  solid(x,y+.45,depth-.06,w,.9,.081,{tag:'rail',grip:false})
  near(g=>{
    for(let j=0;j<n;j++) {
      const span=(w-.11)/n, q=x+span*(j-n*.5)
      for(let k=1;k<5;k++) picket(g,q+span*k/5,y+.16,depth-.06,.74,.019,ink)
      for(const s of pair) {
        const u=q+span*(.5+s*.175)
        g.tri([u,y+.36,depth-.024],[q+span*.5,y+.26,depth-.024],[q+span*.5,y+.6,depth-.024],paint)
      }
    }
    for(const sign of pair) {
      const u=x+sign*(w*.5-.055)
      g.push(u,0,depth*.5,sign*Math.PI/2)
      for(let k=1;k<5;k++) picket(g,depth*(k/5-.5),y+.16,0,.74,.018,ink)
      g.pop()
    }
  })
}

// Stems hanging down from a flowerbox catch light on the folded side of
// the leaf. The geraniums are represented by a handful of coral flecks.
export function windowbox(b,x,y,z,w,seed,bloom=false) {
  const roll=rng(seed)
  b.box(x,y+.139,z,w,.278,.326,terracotta)
  plate(b,x,y+.017,z+.174,w,.181,root)
  const left=x-.5*w+.032,right=x+.5*w-.032
  b.quad([left,y+.291,z+.12],[right,y+.291,z+.12],[right,y+.291,z-.12],[left,y+.291,z-.12],ink)
  for(let j=0;j<Math.ceil(w*5);j++) {
    const u=x+(w-.14)*(roll()-.5), v=y+.29, depth=z+.19*(roll()-.5)
    const drop=j%5===2, h=drop ? -.22-roll()*.42 : .144+roll()*.284
    const paint={kind:'leaf',color:foliage[Math.floor(roll()*foliage.length)]}
    const tip=[u+.369*(roll()-.5),v+h,depth+(drop?.392:.132)]
    const a=[u-.147,v,depth],c=[u+.129,v,depth+.124],top=[u-.061,v+.064,depth-.104]
    if(drop) {
      b.tri(c,a,tip,paint)
      b.tri(a,c,tip,stem)
    } else {
      b.tri(a,c,tip,paint)
      b.tri(tip,c,top,stem)
      b.tri(tip,top,a,paint)
    }
    if(bloom && h>.167) {
      const [tx,ty,tz]=tip
      const p=[tx-.09,ty-.041,tz],q=[tx+.058,ty-.09,tz+.051],r=[tx+.047,ty+.066,tz-.036]
      b.tri(p,q,r,petal[j%3])
      b.tri(r,q,p,petal[(j+1)%3])
    }
  }
}

export function towel(b,x,y,z,w,h,color) {
  const cloth={kind:'cloth',color}
  const a=[x-w/2,y,z], c=[x+w/2,y,z]
  const bottom=[x-w*.4,y-h,z+.108], other=[x+w*.62,y-h+.046,z+.082]
  b.quad(bottom,other,c,a,cloth)
  b.quad(a,c,other,bottom,cloth)
  const stripe=t=>[x-w*.5+w*.1*t,y-h*t,z+.036+t*.11]
  const end=t=>[x+w*.5+w*.12*t,y-h*t+.046*t,z+.036+t*.08]
  for(const t of [.75,.83]) b.quad(stripe(t+.036),end(t+.036),end(t),stripe(t),0xffd9ad)
  b.tri(a,[x-w*.12,y-h+.084,z+.19],[x-.034,y,z+.025],{kind:'cloth',color,ao:.66})
}

export function cafeChair(b,x,y,z,turn) {
  b.push(x,y,z,turn)
  const seat=metal(0x9a4244)
  for(const i of pair) {
    b.beam([i*.23,0,.24],[i*.23,.91,-.23],.046,.052,seat)
    b.beam([i*.23,0,-.24],[i*.23,.49,.22],.047,.05,steel)
  }
  b.box(0,.478,0,.52,.051,.43,seat)
  b.box(0,.826,-.19,.54,.168,.066,seat)
  plate(b,0,.838,-.14,.35,.027,brass)
  b.pop()
}
