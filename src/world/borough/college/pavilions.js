import { amber, bronze, copper, course, gilt, glass, hip, hipSupport, iron, mix, pad, panel, rib, seam, shade, sill, slate, stone, strip } from './masonry.js'
import { reserve } from './industry.js'
import { leafCluster } from './gardens.js'
import { dining } from './terraces.js'

const trellis={kind:'iron',color:0x42625c}
const linen={kind:'cloth',color:0xd3ab76}
const green={kind:'leaf',color:0x4a6650}
const red={kind:'leaf',color:0xa04b3f}
const overcast={kind:'glass',color:0x65798a}
const sage=[0x28483e,0x517455,0x789454,0xb0ad5d]
const maple=[0x7c392e,0xa0433a,0xdf743c,0xfdaa3a]
const boards={kind:'wood',color:0x956249}

// Two enamel plaques on the ballroom eaves. The gilded wings match the
// hotel blade on the avenue. Shape the relief in the plane of the copper.
function lark(b,detail) {
  const v=(x,h,d)=>[x,2.36+h*.745+d*.668,4.996-h*.668+d*.745]
  if (!detail) {
    const diamond=(w,h,d,paint)=>b.quad(v(0,-h,d),v(w,0,d),v(0,h,d),v(-w,0,d),paint)
    diamond(3.7,2.49,.312,bronze)
    diamond(3.52,2.34,.389,iron)
    const bird=(a,c,e,d,paint)=>b.tri(v(...a,d),v(...c,d),v(...e,d),paint)
    const breast=[.015,-.83], keel=[.062,-.411], head=[1.32,.21]
    bird(breast,[-1.074,-.38],head,.463,gilt)
    bird(keel,head,[.15,.12],.531,bronze)
    bird(keel,[-1.28,1.074],[.416,.074],.556,gilt)
    bird(keel,[-1.28,1.074],[-.8,.28],.583,bronze)
    bird([.378,.14],[-.318,1.37],[-.34,.682],.498,gilt)
    bird(keel,[-1.42,-.29],[-1.73,-.76],.551,gilt)
    bird([.549,-.28],[1.06,.406],[1.32,.21],.522,gilt)
    bird([1.158,.22],[1.251,.073],[1.671,.21],.546,gilt)
  } else {
    b.tri(v(1.026,.18,.561),v(1.12,.15,.561),v(1.094,.249,.561),iron)
    for (const sign of [-1,1]) {
      for (const edge of [-1,1]) {
        const a=v(0,edge*2.42,.337),c=v(sign*3.605,0,.337)
        b.beam(a,c,.076,.084,gilt)
      }
      for (let j=0;j<3;j++) {
        const x=sign*(2.135+j*.31),r=(.301-j*.067)
        b.quad(v(x-r,0,.472),v(x,r,.472),v(x+r,0,.472),v(x,-r,.472),bronze)
      }
    }
  }
}

// The copper ballroom. There is a second row of tiny lights in the ridge,
// and a row of gilt bosses on the hips that follow the angle of the roof.
export function ballroom(p,m) {
  const {x,z,top:y}=m
  m.roof=false
  const hall=p.mass(x-12.3,z-6.5,x+12.3,z+6.5,y+7.85,'arc',0xb8855d,
    {kind:'brick',base:y,roof:false,trim:false,accent:0x408073})
  hall.rows=2
  for (const f of hall.faces) f.cols=Math.abs(f.nx)>.5?4:8
  const roof=hall.top
  hipSupport(p,x,roof+.18,z,25.4,13.9,4.77,18.65,5.35,9,.1)
  p.solid(x,roof+6,z,18.6,2.16,5.31)
  // The clerestory eave is thin to keep headroom above the ballroom roof.
  hipSupport(p,x,roof+7.04,z,19.22,5.83,1.91,14.55,.24,4,.07,.21)
  for (const sign of [-1,1]) {
    p.solid(x+sign*7.46,roof+10.57,z,.31,3.48,.31,{r:.155})
    for (const end of [-1,1]) p.solid(x+sign*11.92,roof+1.22,z+end*6.32,.66,2.44,.66)
  }
  p.draw(Infinity,b=>{
    b.push(x,roof,z)
    b.box(0,-.07,0,25.5,.51,14,stone)
    hip(b,0,.18,0,25.4,13.9,4.77,18.65,5.35,copper)
    b.box(0,6,0,18.6,2.16,5.31,glass)
    hip(b,0,7.04,0,19.22,5.83,1.91,14.55,.24,copper)
    b.box(0,8.94,0,15.84,.36,.43,bronze)
    for (const s of [-1,1]) {
      for (const q of [-1,1]) {
        b.beam([12.65*s,.19,6.91*q],[9.33*s,5.11,2.74*q],.23,.24,rib)
        b.box(11.92*s,1.06,6.32*q,.66,2.21,.66,stone)
        b.rod([11.92*s,2.08,6.32*q],[11.92*s,3.27,6.32*q],.49,gilt,5,.073)
      }
      b.rod([7.46*s,8.8,0],[7.46*s,12.31,0],.178,bronze,5,.045)
    }
    b.pop()
  })
  p.draw(307,b=>{
    b.push(x,roof,z)
    for (let i=0;i<4;i++) {
      const long=i%2===0
      const start=long?12.7:6.95, end=long?9.325:2.675
      const depth=long?6.95:12.7, t=long?2.675:9.325
      b.push(0,0,0,i*Math.PI*.5)
      const count=long?5:3
      for (let j=-count;j<=count;j++) {
        const u=j/(count+1)
        seam(b,u*start,.18,depth,u*end,4.95,t,j===0?.57:.465,j%2?rib:gilt,iron)
      }
      b.box(0,.138,depth,.1+2*start,.31,.32,bronze)
      b.box(0,-.32,depth-.16,2*start,.29,.36,iron)
      b.box(0,4.92,t,2*end+.12,.31,.47,rib)
      if (long) {
        for (let j=-3;j<=3;j++) seam(b,j*2.33,7.15,2.92,j*1.78,8.98,.12,.33,rib,iron)
        lark(b,false)
      } else {
        for (const u of [-1,0,1]) panel(b,u*1.51,6.08,9.44,1.34,1.71,u?overcast:amber)
        for (let j=-1;j<=1;j++) {
          const a=j*3.25
          b.box(a,-3.82,12.37,.37,7.53,.41,stone)
          b.box(a,-.88,12.48,.64,.65,.53,bronze)
        }
        b.box(0,-3.9,12.42,13.32,.28,.41,sill)
      }
      b.pop()
    }
    b.pop()
  })
  p.draw(240,b=>{
    b.push(x,roof,z)
    b.box(0,5,0,19.12,.23,5.87,bronze)
    b.box(0,7.19,0,19.45,.29,5.94,rib)
    for (const sign of [-1,1]) {
      b.push(0,0,0,sign>0?0:Math.PI)
      for (let j=-4;j<=4;j++) {
        const x=j*2.02
        panel(b,x,6.08,2.76,.186,1.99,bronze)
      }
      for (const side of [-1,1]) {
        const x=side*9.31
        b.box(x,-3.82,6.53,.42,7.53,.38,sill)
        b.box(x,-.86,6.65,.69,.83,.46,bronze)
      }
      b.pop()
    }
    b.pop()
  })
  p.draw(125,b=>{
    b.push(x,roof,z)
    for (let i=0;i<4;i++) {
      const wide=i%2===0
      const depth=wide?6.5:12.3, width=wide?24.6:13, cols=wide?8:4
      b.push(0,0,0,i*Math.PI*.5)
      for (let j=0;j<=cols;j++) {
        if (!wide && j>0 && j<cols) continue
        const u=width*(j/cols-.5)
        b.box(u,-3.99,depth+.065,.27,7.67,.38,stone)
        b.box(u,-.61,depth+.251,.41,.44,.46,bronze)
        panel(b,u,-4.13,depth+.29,.087,5.92,copper)
      }
      if (wide) {
        b.box(0,-3.93,depth+.056,width+.41,.32,.34,stone)
        lark(b,true)
      }
      b.box(0,-7.6,depth+.075,width+.46,.41,.41,shade)
      b.pop()
    }
    for (const sign of [-1,1]) {
      b.push(0,0,0,sign<0?Math.PI:0)
      for (let i=-4;i<4;i++) {
        const u=(i+.5)*2.02
        panel(b,u,6.04,2.736,1.82,1.68,i%3?overcast:amber)
        panel(b,u,6.01,2.798,.072,1.72,iron)
        strip(b,u-.85,5.21,u+.85,6.87,2.814,.062,gilt)
        strip(b,u+.85,5.21,u-.85,6.87,2.814,.062,gilt)
        b.beam([u,7.36,3],[u*.769,8.92,.16],.082,.091,rib)
      }
      b.rod([7.47,9.11,0],[7.47,10.42,.025],.19,bronze,6)
      b.sphere(7.47,10.59,0,.33,.34,.33,gilt,7,4)
      b.pop()
    }
    b.pop()
  })
}

// Set back on the exposed part of a roof, a clerestory with long bands
// of old iron and skylight glass. Patch panels still show the previous colour.
export function skylight(p,m,x,z,w,d,h,tint=0x477476) {
  const top=m.top+3.56
  reserve(m,x,z,w+.92,d+.92)
  const body=p.mass(x-w*.5,z-d*.5,x+w*.5,z+d*.5,top,'glass',tint,
    {base:m.top,trim:false,roof:false,mural:false,accent:0xb77642})
  const wide=w>d, length=Math.max(w,d)*.5, width=Math.min(w,d)*.5
  const yaw=wide?0:Math.PI*.5
  for (const sign of [-1,1]) {
    const u=width*.5*sign
    p.solid(x+Math.sin(yaw)*u,top,z+Math.cos(yaw)*u,2*length,h,width,{yaw,slope:-h*sign/width})
  }
  p.draw(Infinity,b=>{
    b.push(x,top,z,yaw)
    for (const sign of [-1,1]) {
      const v=width*sign
      b.quad([-length,0,v],[length,0,v],[length,h,0],[-length,h,0],sign>0?overcast:glass)
      b.tri([sign*length,0,-width],[sign*length,0,width],[sign*length,h,0],{kind:'iron',color:tint})
    }
    b.box(0,h,0,2*length+.42,.29,.39,rib)
    b.pop()
  })
  const n=Math.max(3,Math.round(length*.78)), step=length*2/n
  p.draw(295,b=>{
    b.push(x,top,z,yaw)
    for (const sign of [-1,1]) {
      b.push(0,0,0,sign<0?Math.PI:0)
      for (let i=0;i<=n;i++) {
        const a=-length+i*step
        seam(b,a,.055,width,a,h+.055,0,.389,rib,iron)
      }
      b.box(0,-.17,width,2*length+.53,.32,.53,trellis)
      b.box(0,h*.5+.071,width*.5,2*length+.08,.091,.187,bronze)
      b.pop()
    }
    b.pop()
  })
  p.draw(221,b=>{
    b.push(x,top,z,yaw)
    for (const sign of [-1,1]) {
      b.push(0,0,0,sign*Math.PI*.5)
      b.tri([-width*.696,.29,length+.102],[width*.696,.29,length+.102],[0,.794*h,length+.102],iron)
      b.tri([-width*.505,.44,length+.158],[width*.505,.44,length+.158],[0,.684*h,length+.158],
        (body.seed+sign)%3?overcast:amber)
      for (const side of [-1,1]) strip(b,0,h,side*width,0,length+.207,.211,rib)
      panel(b,0,.092,length+.229,2*width,.284,trellis)
      b.pop()
    }
    b.pop()
  })
  p.draw(125,b=>{
    b.push(x,top,z,yaw)
    for (const sign of [-1,1]) {
      b.push(0,0,0,sign*Math.PI*.5)
      for (let i=-2;i<=2;i++) strip(b,0,h*.686,i*width*.248,.41,length+.22,.09,bronze)
      b.box(0,.339,length+.151,width*1.327,.176,.294,bronze)
      b.pop()
      b.push(0,0,0,sign<0?Math.PI:0)
      for (let i=0;i<n;i++) {
        const a=-length+i*step+.104, c=a+step-.208
        const k=(i*13+body.seed+sign)%19
        const paint={kind:'glass',color:mix(tint,0xb6a593,k/25)}
        b.quad([a,.063,width],[c,.063,width],[c,h+.063,0],[a,h+.063,0],k===10?amber:paint)
        b.box(a-.104,-1.74,width+.083,.146,3.47,.205,trellis)
      }
      b.box(0,-3.41,width,2*length+.68,.26,.67,slate)
      b.pop()
    }
    b.pop()
  })
}

// A retractable awning on a timber dining terrace. Light breaks between
// the individual canvas lengths and through the open bay nearest the stair.
export function veranda(p,m,x,z,w,d,paint=linen) {
  const y=m.top,h=3.38
  const n=Math.round(w/2.44),step=w/n
  const stripe=paint===linen?0xb6724d:0x3f6262
  reserve(m,x,z,w+1,d+1)
  const run=d*.52
  for (const side of [-1,1]) {
    p.solid(x,y+h+.32,z+side*run*.5,w,.14,run,{slope:-side*.69/run})
  }
  p.solid(x,y+.56,z-d*.35,w-.47,1.14,.68,{tag:'prop',grip:false})
  dining(p,x,y,z,w,d)
  p.draw(Infinity,b=>{
    b.push(x,y,z)
    for (const side of [-1,1]) {
      b.box(0,h-.16,side*d*.44,w+.36,.36,.23,trellis)
      for (const u of [-1,1]) b.box(u*(w*.5-.12),h*.5,side*d*.44,.174,h,.166,trellis)
      for (let j=0;j<n;j++) {
        const a=-w*.5+step*j,c=a+step-.071
        const finish=j%2?paint:{color:mix(paint.color,stripe,.37),kind:'cloth'}
        b.quad([a,h,d*.52*side],[c,h,d*.52*side],[c,h+.69,0],[a,h+.69,0],finish)
      }
    }
    b.box(0,.52,-d*.35,w-.49,1.01,.68,{color:0x965a41,kind:'wood'})
    b.pop()
  })
  p.draw(300,b=>{
    b.push(x,y,z)
    for (const side of [-1,1]) {
      b.push(0,0,0,side>0?0:Math.PI)
      b.box(0,h-.36,d*.44,w+.28,.25,.35,iron)
      for (let i=0;i<=n;i++) {
        const u=-w*.5+i*step
        seam(b,u,h,d*.52,u,h+.69,0,.36,paint===linen?gilt:rib,trellis)
      }
      b.pop()
    }
    b.box(0,h+.77,0,w+.55,.22,.39,bronze)
    b.pop()
  })
  p.draw(240,b=>{
    b.push(x,y,z)
    for (let i=0;i<n;i++) {
      const u=(i+.5)*step-w*.5
      for (const side of [-1,1]) {
        b.quad([u-step*.5,h-.36,d*.52*side],[u+step*.48,h-.36,d*.52*side],
          [u+step*.48,h,d*.52*side],[u-step*.5,h,d*.52*side],i%2?copper:paint)
      }
    }
    b.pop()
  })
  p.draw(125,b=>{
    b.push(x,y,z)
    b.box(0,.024,0,w+.27,.101,d+.13,boards)
    for (let i=0;i<=n;i++) {
      const q=-w*.5+i*step
      b.box(q,.55,-d*.35,.141,1.09,.83,trellis)
      if (i<n) b.sphere(q+step*.5,1.28,-d*.35,step*.47,.48,.407,i%3?green:red,7,3)
    }
    b.box(0,1.07,-d*.35,w-.21,.113,.85,bronze)
    for (const sign of [-1,1]) {
      b.box(0,.13,sign*d*.46,w+.17,.074,.11,bronze)
      for (const side of [-1,1]) {
        const u=side*(w*.5-.12)
        b.beam([u,h-.86,d*.44*sign],[u-side*.76,h-.17,d*.44*sign],.104,.074,bronze)
        b.box(u,.28,sign*d*.44,.39,.57,.43,stone)
      }
    }
    b.pop()
  })
  p.draw(59,b=>{
    b.push(x,y,z)
    const boards=Math.floor(d/.34)
    for (let i=1;i<boards;i++) {
      const v=d*(i/boards-.5)
      pad(b,0,.091,v,w+.21,.024,iron)
      pad(b,w*(.47-((13*i)%17)/19),.092,v+.157,.018,.31,shade)
    }
    for (let j=0;j<n;j++) {
      const u=(j+.5)*step-w*.5
      b.rod([u,h+.59,0],[u,h-.23,0],.022,iron,5)
      b.rod([u,h-.21,0],[u,h-.49,0],.152,copper,6,.386)
      b.rod([u,h-.497,0],[u,h-.571,0],.276,amber,6)
      for (const t of [-1,1]) {
        leafCluster(b,u+t*step*.218,1.355,-d*.35,.65,.47,.68,j%3?sage:maple,m.seed+j*3+t,true)
        b.beam([u-.23,h-.18,d*.443*t],[u+.23,h-.18,d*.438*t],.082,.061,gilt)
      }
    }
    b.pop()
  })
}

// Along large exposed setbacks, keep a thin continuous line attached to
// the slab. The metal parapet itself is short enough to vault.
export function parapet(p,m,paint=copper) {
  p.draw(240,b=>course(b,m,m.top+.183,.385,.115,paint))
  p.draw(112,b=>{
    for (const f of m.faces) {
      const t=f.width*.5
      b.push(f.x,m.top,f.z,f.yaw)
      b.quad([-t,.048,-.05],[t,.048,-.05],[t,.43,-.05],[-t,.43,-.05],paint)
      if (f.width>4) {
        b.box(0,.43,-.05,f.width,.1,.27,sill)
        const count=Math.floor(f.width*.24)
        for (let i=0;i<count;i++) b.box(f.width*((i+.5)/count-.5),.21,-.058,.226,.49,.39,stone)
      }
      b.pop()
    }
  })
}
