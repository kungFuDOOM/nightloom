import {bays} from '../fronts.js'
import {band,brass,iron,lamp,panel,strip,teal,ties,zinc} from './iron.js'
import {serviceDoor} from './shops.js'
import {facing} from './town.js'

const mint={kind:'zinc',color:0x4b9389}
const ocean={kind:'iron',color:0x2e5164}
const lemon={kind:'glass',color:0xffcb82,glow:-1.24}
const tea={kind:'glass',color:0xa76b53,glow:-.84}
const gin={kind:'glass',color:0x487283}
const copper={kind:'zinc',color:0xb16a41}
const ivory={kind:'iron',color:0xe3ba85}
const ember={kind:'glass',color:0xff4929,glow:1.25}

// Portholes on the service doors echo the ring of the copper intakes.
// Even on the curved walls the doors follow the existing window pitch.
function portDoor(p,f,paint){
  const g=bays(f), offset=g.x0-g.w*Math.round(g.x0/g.w)
  const a=f.arcWidth?.975:1.19, top=Math.min(3.53,g.h-.87)
  p.face(f,125,b=>{
    b.push(offset,f.base,0)
    b.box(0,top*.5,.036,2*a+.17,top,.225,iron)
    b.box(0,.05,.166,2*a+.24,.144,.509,zinc)
    b.box(0,top-.158,.163,2*a+.35,.23,.395,paint)
    b.box(0,top-.17,.368,1.16,.146,.052,brass)
    b.box(0,top-.17,.406,.926,.082,.038,lemon)
    for(const s of [-1,1]){
      const u=s*a*.5
      b.box(u,1.456,.152,a-.064,2.766,.151,paint)
      panel(b,u-a*.412,.173,u+a*.412,.413,.239,brass)
      b.rod([u,1.854,.172],[u,1.854,.278],.372,brass,12)
      b.rod([u,1.854,.273],[u,1.854,.281],.294,gin,12)
      b.box(s*.123,1.156,.264,.067,.571,.141,brass)
      if(top>3.247) panel(b,u-.312,2.946,u+.312,top-.352,.192,gin)
      for(let j=0;j<3;j++)b.box(s*(a-.122),.684+j*.88,.239,.132,.145,.093,iron)
    }
    b.pop()
  })
  p.face(f,70,b=>{
    b.push(offset,f.base,0)
    for(const s of [-1,1]){
      const u=s*a*.5
      strip(b,u-.204,1.844,.301,u-.035,2.076,.057,zinc)
      for(let j=0;j<8;j++){
        const t=j*Math.PI*.25,c=u+.328*Math.sin(t),q=1.854+.328*Math.cos(t)
        panel(b,c-.019,q-.021,c+.019,q+.021,.297,iron)
      }
      for(let j=0;j<4;j++)panel(b,u-.24,.571+j*.081,u+.24,.625+j*.081,.253,iron)
    }
    b.pop()
  })
}

// The shipping offices above the curved corner have two recessed decks.
// The copper intakes use the black and orange livery of the old line.
export function promenade(p,m){
  m.roof=false
  const {x,z,top}=m
  const low=p.mass(x-17.1,z-6.84,x+17.1,z+6.84,top+7.8,'suite',m.color,
    {base:top,kind:m.kind,round:6.84,roof:false,trim:false,mural:false})
  const high=p.mass(x-12.3,z-4.68,x+10.1,z+4.68,top+12.34,'office',0x376574,
    {base:low.top,round:4.68,roof:false,trim:false,mural:false})
  low.rows=2
  high.rows=1
  portDoor(p,facing(low,'river'),teal)
  portDoor(p,facing(high,'inland'),ocean)
  const y=high.top
  const funnels=[[-6.8,9.86],[3.84,13.59]]
  for(const [u,h] of funnels){
    p.solid(x+u,y+h*.5,z,6.1,h,6.1,{r:3.05})
    p.solid(x+u,y+h+.59,z,6.5,1.19,6.5,{r:3.25})
  }
  p.solid(x+4.25,y+17.57,z+2.78,.32,6.04,.32)
  p.draw(Infinity,b=>{
    for(const rim of [low,high]) for(const f of rim.faces){
      b.push(f.x,rim.top,f.z,f.yaw)
      const a=f.width*.5+.068
      panel(b,-a,-1.13,a,-.22,.244,rim===low?mint:ivory)
      panel(b,-a,-1.44,a,-1.14,.221,iron)
      b.pop()
    }
    b.push(x,y,z)
    for(const [u,h] of funnels){
      b.rod([u,0,0],[u,h-2.51,0],3.15,copper,12,2.93,false)
      band(b,u,h-1.917,0,3.04,1.19,ivory)
      band(b,u,h-.661,0,3.08,1.338,ocean)
      b.rod([u,h,0],[u,h+1.19,0],3.28,iron,12)
    }
    b.box(4.25,17.58,2.78,.345,6.08,.36,brass)
    b.box(4.25,20.66,2.78,.55,.56,.55,ember)
    b.pop()
  })
  p.draw(240,b=>{
    b.push(x,y,z)
    for(const [u,h] of funnels){
      band(b,u,1.36,0,3.31,.82,mint)
      band(b,u,h-2.086,0,3.19,.49,lemon)
      b.rod([u,h+1.22,0],[u,h+1.27,0],2.72,0x282131,12)
    }
    b.pop()
  })
  p.draw(125,b=>{
    for(const rim of [low,high]) for(const f of rim.faces){
      b.push(f.x,rim.top,f.z,f.yaw)
      const a=f.width*.5
      b.box(0,-.946,.245,f.width+.165,.177,.224,brass)
      b.box(0,-1.464,.183,f.width+.137,.179,.22,iron)
      if(rim===low) ties(b,-a,a,-.016,-.11,iron,1.116)
      b.pop()
    }
    b.push(x,y,z)
    for(const [u,h] of funnels){
      const s=Math.cos(Math.PI/12)
      for(let j=0;j<12;j++){
        b.push(u,0,0,(j+.5)*Math.PI/6)
        b.beam([0,.17,3.17*s],[0,h-2.51,2.957*s],.087,.137,iron)
        b.box(0,1.01,3.175*s,.41,1.81,.29,mint)
        panel(b,-.616,h+.09,.616,h+1.03,3.334*s,ocean)
        b.box(0,h+.64,3.34*s,.122,.858,.188,brass)
        b.pop()
      }
      for(const d of [-1,1]){
        b.box(u+d*.34,h*.5,3.26,.081,h+.38,.091,iron)
        b.box(u+d*.34,h-.67,3.26,.116,2.31,.118,ivory)
      }
      for(let j=1;j<h/.39;j++)panel(b,u-.353,.39*j,u+.353,.39*j+.073,3.291,j%3?zinc:ivory)
      b.rod([u,h+1.24,0],[u,h+1.33,0],1.81,mint,12)
      for(let i=-3;i<=3;i++) b.box(u+i*.411,h+1.359,0,.312,.15,Math.sqrt(11.5-i*i*.673),ocean)
    }
    b.pop()
  })
}

// A faceted cupola over a round stair. The smaller twin keeps its broad
// metal sunshade, the taller one carries an illuminated time ball.
export function finial(p,m,r,high=false){
  m.roof=false
  const {x,z}=m, y=m.top+(high?9.23:5.32)
  const drum=p.mass(x-r,z-r,x+r,z+r,y,'deco',m.color,
    {base:m.top,kind:m.kind,round:r,trim:false,roof:false,mural:false})
  drum.rows=high?2:1
  portDoor(p,drum.faces[0],high?ocean:teal)
  const levels=high?[0,1.26,5.52,10.92,12.54,20.26]:[0,1.18,2.09,6.11,7.32,10.67]
  const radii=high?[1.025,1.01,.728,.731,.774,.237]:[1.054,1.034,.803,.803,.863,.364]
  const cap=levels[5]
  for(let j=0;j<5;j++){
    const a=levels[j], h=levels[j+1]-a, u=r*radii[j], v=r*radii[j+1]
    if (!high && j===4) {
      // The broad copper cap can be crossed on foot. Each ramp follows
      // the plane of one facet, with a small overlap at the inside seam.
      const step=Math.PI/16, run=(u-v)*Math.cos(step)
      const centre=(u+v)*.5*Math.cos(step), width=(u+v)*Math.sin(step)+.24
      for(let i=0;i<16;i++){
        const yaw=(i*2+1)*step
        p.solid(x+centre*Math.sin(yaw),y+a,z+centre*Math.cos(yaw),width,h,run,
          {yaw,slope:-h/run,tag:'skylight'})
      }
      p.solid(x,y+a+h*.5,z,2*v,h,2*v,{r:v,tag:'skylight'})
      continue
    }
    const n=Math.max(1,Math.ceil(Math.abs(u-v)/.558))
    for(let i=0;i<n;i++){
      const t=(i+.5)/n, radius=u+(v-u)*t
      p.solid(x,y+a+h*t,z,2*radius,h/n,2*radius,{r:radius,tag:'skylight'})
    }
  }
  const q=high?1.63:2.18
  p.solid(x,y+cap+1.06,z,2*q,2.12,2*q,{r:q})
  if(high){
    p.solid(x,y+cap+6.52,z,.538,9.16,.538)
    p.solid(x,y+cap+5.12,z,2.06,1.98,2.06,{r:1.03})
  }
  const ring=(i,j)=>{
    const t=Math.PI*j/8, d=r*radii[i]
    return [d*Math.sin(t),levels[i],d*Math.cos(t)]
  }
  const roof=high?mint:copper
  p.draw(Infinity,b=>{
    b.push(x,y,z)
    for(let j=0;j<16;j++){
      for(let i=0;i<5;i++){
        const mat=i===2?j%4===0?ocean:j%2?lemon:tea:
          i===4?j%4===0?teal:roof:i===3?brass:i===1?teal:ivory
        b.quad(ring(i,j),ring(i,j+1),ring(i+1,j+1),ring(i+1,j),mat)
      }
    }
    b.rod([0,cap-.084,0],[0,cap+2.09,0],q+.18,brass,12,q-.21)
    if(high){
      b.box(0,cap+6.39,0,.61,9.42,.624,brass)
      b.rod([0,cap+4.06,0],[0,cap+4.74,0],.36,mint,10,1.18,false)
      b.rod([0,cap+4.74,0],[0,cap+5.73,0],1.18,lemon,10,1.18,false)
      b.rod([0,cap+5.73,0],[0,cap+6.28,0],1.18,mint,10,.34,false)
      b.box(0,cap+11.21,0,.59,.631,.623,ember)
    }
    b.pop()
  })
  p.draw(240,b=>{
    b.push(x,y,z)
    for(let j=0;j<16;j+=2){
      b.beam(ring(4,j),ring(5,j),.205,.188,brass)
      b.beam(ring(2,j),ring(3,j),.261,.211,ocean)
    }
    band(b,0,levels[3]+.34,0,r*radii[4]+.104,.398,iron,16)
    band(b,0,.357,0,r*radii[0]+.074,.177,brass,16)
    b.pop()
  })
  p.draw(125,b=>{
    b.push(x,y,z)
    for(let j=0;j<16;j++){
      b.beam(ring(1,j),ring(2,j),.157,.139,brass)
      if(j%2)b.beam(ring(2,j),ring(3,j),.206,.224,iron)
      const k=levels[2],h=levels[3]-k,a=r*radii[2]*Math.cos(Math.PI/16)
      b.push(0,0,0,(j+.5)*Math.PI/8)
      b.box(0,k+h*.42,a+.089,.129,h*.9,.113,brass)
      b.box(0,k+.31,a+.111,2*a*Math.tan(Math.PI/16),.577,.187,iron)
      b.box(0,k+h-.23,a+.11,1.68,.323,.226,iron)
      b.pop()
    }
    for(const i of [2,3]) band(b,0,levels[i],0,r*radii[i]+.19,.29,mint,16)
    b.pop()
  })
}

// Riveted monitor roofs above the old exchanges admit light through a
// clerestory and broad strips of glass on both sides of a raised spine.
export function monitor(p,m,x,z,w,d,yaw,rise,coat=teal){
  m.roof=false
  const a=w*.5,l=d*.5,c=a*.52,h=rise*.422, ledge=rise*.691
  const top=m.top+4.46
  const rim=p.mass(x-a,z-l,x+a,z+l,top,'office',m.color,
    {base:m.top,yaw,roof:false,trim:false,mural:false,accent:coat.color})
  rim.rows=1
  serviceDoor(p,rim.faces[0],coat)
  const spans=Math.max(4,Math.ceil(d/4.12))
  const profile=(s,draw)=>{
    draw(a*s,0,c*s,h,false)
    draw(c*s,ledge,0,rise,true)
  }
  p.solid(x,top+ledge*.5,z,c*2,ledge,d,{yaw})
  for(const s of [-1,1]) profile(s,(u,t,v,k)=>{
    const q=(u+v)*.5
    p.solid(x+Math.cos(yaw)*q,top+t*.5,z-Math.sin(yaw)*q,d,k,Math.abs(v-u),
      {yaw:yaw+Math.PI*.5,slope:(k-t)/(v-u),tag:'skylight'})
  })
  p.draw(Infinity,b=>{
    b.push(x,top,z,yaw)
    for(const s of [-1,1]){
      profile(s,(u,t,v,k,crown)=>{
        for(let j=0;j<spans;j++){
          const q=j*d/spans-l, r=q+d/spans
          const shine=(j+(s<0?1:0))%4
          const mat=crown?(shine===1?lemon:shine===2?tea:gin):(shine===2?mint:coat)
          b.quad([u,t,q],[v,k,q],[v,k,r],[u,t,r],mat)
        }
      })
      b.quad([s*c,h,-l],[s*c,ledge,-l],[s*c,ledge,l],[s*c,h,l],lemon)
      b.tri([-a,0,s*l],[-c,h,s*l],[-c,0,s*l],coat)
      b.tri([c,0,s*l],[c,h,s*l],[a,0,s*l],coat)
      panel(b,-c,0,c,ledge,s*l,iron)
      b.tri([-c,ledge,s*l],[0,rise,s*l],[c,ledge,s*l],coat)
      b.box(c*s,ledge,0,.435,.381,d+.377,brass)
      b.box(a*s,.106,0,.382,.303,d+.42,coat)
    }
    b.box(0,rise,0,.61,.455,d+.521,mint)
    b.pop()
  })
  p.draw(240,b=>{
    b.push(x,top,z,yaw)
    for(const s of [-1,1]){
      for(let j=0;j<=spans;j++){
        const q=j*d/spans-l
        b.box(s*c,(h+ledge)*.5,q,.23,ledge-h+.1,.131,iron)
        b.beam([s*c,ledge,q],[0,rise,q],.139,.156,iron,[0,0,1])
      }
    }
    b.pop()
  })
  p.draw(125,b=>{
    b.push(x,top,z,yaw)
    for(const s of [-1,1]){
      b.box(c*s,h,0,.39,.24,d+.19,iron)
      b.box(c*s,ledge-.367,0,.239,.112,d+.235,teal)
      b.box(c*s,(h+ledge)*.5,0,.219,.081,d+.21,iron)
      for(let j=0;j<=spans;j++){
        const q=j*d/spans-l
        b.beam([a*s,.05,q],[c*s,h+.046,q],.141,.145,brass,[0,0,1])
        if(j===spans) continue
        for(let i=1;i<4;i++){
          const v=q+i*d/(spans*4)
          b.box(s*c,(h+ledge)*.5,v,.125,ledge-h,.071,iron)
          b.beam([s*c,ledge+.038,v],[0,rise+.024,v],.071,.087,teal,[0,0,1])
        }
      }
      b.push(0,0,s*l,s<0?Math.PI:0)
      for(const d of [-1,1]){
        b.beam([d*a,0,.08],[d*c,h,.08],.267,.29,brass,[0,0,1])
        b.beam([d*c,ledge,.08],[0,rise,.08],.266,.296,brass,[0,0,1])
        b.box(d*c,ledge*.5,.105,.247,ledge,.289,coat)
        strip(b,d*(c-.22),ledge-.134,.13,0,0,.163,brass)
      }
      b.box(0,.093,.127,w+.386,.317,.29,teal)
      b.box(0,ledge+.023,.089,c*2,.276,.258,coat)
      for(let i=1;i<=5;i++){
        const q=(i/6-.5)*1.54*c
        b.box(q,h*.548,.14,c*.233,1.007*h,.206,teal)
        for(let k=1;k<6;k++)panel(b,q-.093*c,h*k*.164,q+.093*c,h*(k+.41)*.164,.258,iron)
      }
      b.box(0,h+.42,.168,1.374,.381,.26,coat)
      b.box(0,h+.4,.302,1.123,.228,.099,lamp)
      b.pop()
    }
    b.pop()
  })
}
