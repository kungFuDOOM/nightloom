import { bays } from '../fronts.js'
import {
  pair, street, brass, gilt, green, blue, shadow, ivory, buff, amber, opal, ruby,
  panel, floor, line, jewel, arc, reed, faces, obstacle, door, lamp
} from './workshop.js'

// The old metal exchange. The double crest begins as a pair of brass
// leaves cast into the lobby doors. It recurs at the lintels, high on
// the chamfered piers, and finally opens into two folded copper roofs.
const slate={kind:'stone',color:0x586174}
const glazed={kind:'ceramic',color:0x2c5565}
const cobalt={kind:'stone',color:0x1a2752}
const lapis={kind:'iron',color:0x293b53}
const bronze={kind:'zinc',color:0xa16b48}
const marble={kind:'stone',color:0x847379}
const center=29, mid=28.5
const narrow=f=>Math.abs(f.nx*f.nz)>.1

function leaf(b,x,y,z,w,h,lit=false) {
  for (const a of pair) {
    const u=x+w*a*.5
    b.tri([x,y,z],[u,y+h*.82,z],[x+a*w*.11,y+h,z],bronze)
    b.tri([x,y,z+.034],[u,y+h*.82,z+.034],[x+a*w*.34,y+h*.88,z+.034],lit ? amber : gilt)
  }
  jewel(b,x,y+.48*h,z+.058,w*.17,h*.65,lit ? opal : brass,gilt)
}

function ticker(b,f) {
  // Long windows with fan-shaped grilles. The lower row glows from a
  // desk-height strip behind the marble spandrel, below the transom.
  const {w,cols}=bays(f)
  for(let i=0;i<cols;i++) {
    const x=(i+.5-cols*.5)*w
    if (Math.abs(x)<2*w) continue
    panel(b,x,street+5.94,.11,w-.45,9.53,shadow)
    panel(b,x,street+6.24,.16,w-.78,8.49,glazed)
    panel(b,x,street+3.2,.215,w-.91,2.26,i%4===1 ? amber : 0xae7558)
    b.box(x,street+1.52,.24,w-.27,.42,.41,marble)
    b.box(x,street+4.71,.22,w-.49,.18,.23,bronze)
    panel(b,x,street+7.63,.25,.08,5.54,gilt)
    leaf(b,x,street+6,.27,w-.92,4.43)
  }
}

function entrance(p,f) {
  f.shop=false
  const {w,y0,h}=bays(f)
  const head=y0+2*h
  const canopy=w*3.74
  obstacle(p,f,0,street+4.35,street+4.95,1.51,canopy,3.02)
  p.face(f,Infinity,b=>{
    b.box(0,street+4.65,1.46,canopy,.6,3.12,blue)
  })
  p.face(f,140,b=>{
    panel(b,0,(street+head)*.5,.065,f.width,head-street,buff)
    panel(b,0,street+5.63,.1,w*4,11.26,lapis)
    b.box(0,head-.16,.135,f.width,.48,.37,ivory)
    for(let i=-7;i<=7;i++) {
      if (Math.abs(i)<2) continue
      const x=i*w
      reed(b,x,street+.03,head-.36,.71,.39,ivory,buff)
      panel(b,x,street+1,.431,.48,1.98,marble)
    }
    ticker(b,f)
    for(const a of pair) {
      const x=a*(w*2-.29)
      b.box(x,street+5.91,.23,.83,11.82,.44,ivory)
      b.box(x,street+6.71,.39,.3,9.71,.22,brass)
      line(b,x,street+9.77,0,street+12.1,.49,.32,ivory)
    }
    // Gold and blue medallion above the canopy, visible down the avenue.
    arc(b,0,street+5.21,.38,4.64,4.93,.53,brass,0,Math.PI,22)
    leaf(b,0,street+5.4,.37,6.82,5.71,true)
    for(const a of pair) for (let j=0;j<3;j++) {
      const x=a*(3.41+j*.4)
      line(b,x,street+9.05+j*.41,a*.38,street+11.2+j*.27,.53,.116,gilt)
    }
    for(const a of pair) {
      b.beam([a*canopy*.44,street+7.71,.31],[a*canopy*.44,street+4.94,2.9],.081,.078,brass)
      panel(b,0,street+4.65+a*.21,3.09,canopy,.09,gilt)
    }
    panel(b,0,street+4.65,3.105,canopy,.092,amber)
  })
  p.face(f,70,b=>{
    const pitch=w*1.123
    for(let i=-1;i<=1;i++) {
      const x=i*pitch
      door(b,x,.152,pitch-.48,4.12,bronze,i===1 ? opal : amber)
      for (const a of pair) {
        const u=x+a*pitch*.47
        b.box(u,street+2.15,.29,.16,4.3,.19,gilt)
        b.box(u,street+.35,.36,.18,.82,.2,marble)
      }
    }
    for (const a of pair) lamp(b,a*(2*w-.29),street+2.97,.55)
    for (let i=-7;i<=7;i++) {
      const x=i*w
      if (Math.abs(i)<2) continue
      for (const a of pair) panel(b,x+a*.089,street+6.56,.417,.038,8.96,bronze)
      jewel(b,x,street+11.45,.433,.46,.82,brass,gilt)
    }
    for (let i=-5;i<=5;i++) {
      const x=i*canopy*.083
      b.box(x,street+4.316,1.52,.08,.11,2.86,brass)
      if (i<5) {
        const pos=x+canopy*.0415
        floor(b,pos,street+4.312,1.85,canopy*.071,1.72,glazed)
        for (let j=0;j<2;j++) floor(b,pos,street+4.279,1.43+j*.87,.2,.25,opal)
      }
    }
    // Narrow threshold shape in the sidewalk with a border of brass.
    floor(b,0,street+.018,.76,canopy,1.5,lapis)
    floor(b,0,street+.037,1.32,canopy-.23,.053,gilt)
    floor(b,0,street+.037,1.39,canopy-.23,.022,brass)
  })
  p.face(f,42,b=>{
    for (let i=-7;i<7;i++) {
      const x=(i+.5)*w
      if (Math.abs(x)<2*w) continue
      for (let j=-1;j<=1;j++) {
        panel(b,x+j*.47,street+3.2,.24,.044,2.29,bronze)
        panel(b,x,street+6.6+j*1.21,.268,w-.81,.064,brass)
      }
      panel(b,x,street+.83,.17,w-.41,.96,marble)
      for (let j=-3;j<=3;j++) panel(b,x+j*.23,street+.84,.195,.11,.61,shadow)
    }
    for(const a of pair) {
      // An old bronze nameplate with a few rows of directory slips.
      const x=a*1.806*w
      b.box(x,street+1.51,.52,.55,.91,.086,bronze)
      panel(b,x,street+1.47,.575,.46,.66,shadow)
      for (let j=0;j<8;j++) panel(b,x-.016,street+1.72-j*.072,.59,j%3===1 ? .24 : .36,.028,ivory)
      for(const s of pair) for(const t of pair)
        jewel(b,x+.238*s,street+1.51+.408*t,.586,.035,.036,gilt)
    }
  })
}

// Repeated setting-out lines run all the way from a setback to its
// cornice. At each corner the paired flutes are the enclosing piers.
function elevations(p,levels) {
  p.draw(Infinity,b=>{
    for(const m of levels) if (m.base>=56) faces(b,m,f=>{
      if (!narrow(f)) return
      for (const a of pair) {
        const x=a*(f.width*.5-.24)
        reed(b,x,m.base,m.top,.63,.36,brass,marble)
      }
    })
  })
  p.draw(Infinity,b=>{
    for(const m of levels) faces(b,m,f=>{
      const v=bays(f)
      const lo=f.shop===false ? v.y0+2*v.h : v.y0
      if (!narrow(f) && v.cols>=4) {
        for(const a of pair) {
          const x=a*(.5*f.width-v.w)
          panel(b,x,(m.top+lo)*.5,.275,.77,m.top-lo,m.base<56 ? ivory : buff)
        }
      } else if (narrow(f) && m.base>=56) {
        leaf(b,0,m.top-Math.min(11,v.h*2.7),.21,f.width*.88,Math.min(10,v.h*2.5),true)
      }
    })
  })
  for(const m of levels) p.draw(134,b=>{
    faces(b,m,f=>{
      const {w,cols,y0,h,rows}=bays(f)
      const lo=f.shop===false ? y0+2*h : y0
      const base=m.base<56
      const tip=narrow(f)
      const body=base ? buff : slate
      const capping=base ? ivory : brass
      for(let j=1;j<cols;j++) {
        const x=(j-cols*.5)*w
        const major=!tip && (j===1 || j===cols-1) && cols>=4
        const t=tip ? m.top-Math.min(11,h*2.7) : m.top-.36
        const front=major ? capping : body
        reed(b,x,lo,t,major ? .87 : .59,major ? .41 : .22,front,base ? marble : lapis)
        if (major) {
          panel(b,x,(t+lo)*.5,.49,.134,t-lo,gilt)
          jewel(b,x,t-1.87,.54,.69,2.74,gilt,bronze)
        }
        if (!tip && !major) {
          const height=j%2===0 ? 3.68 : 1.98
          line(b,x-.9,t-height,x,t-.36,.32,.145,capping)
          line(b,x+.9,t-height,x,t-.36,.32,.145,capping)
        }
      }
      if (!tip) {
        const floors=rows>22 ? [1,9,18,rows-1] : rows>9 ? [1,rows-1] : [rows-1]
        for(const j of floors) {
          const y=y0+h*j
          panel(b,0,y-.19,.113,f.width,.37,base ? marble : glazed)
          panel(b,0,y+.048,.12,f.width,.094,capping)
        }
      }
      panel(b,0,m.top-.46,.074,f.width,.34,blue)
      panel(b,0,m.top-.65,.12,f.width,.07,brass)
      if (!m.ground) panel(b,0,m.base+.134,.08,f.width,.264,lapis)
    })
  })
}

function bridge(p) {
  const height=220, span=6.82
  p.solid(center,height+2.46,mid,span,4.92,10.2)
  p.draw(Infinity,b=>{
    b.push(center,height,mid)
    b.box(0,2.46,0,span+.18,4.63,10.2,lapis)
    for(const a of pair) {
      b.box(0,2.46+a*2.24,0,span,.46,10.72,brass)
      for (const c of pair)
        b.beam([a*3.48,-4.7,c*4.72],[0,.04,c*4.72],.32,.38,bronze)
    }
    b.pop()
  })
  p.draw(133,b=>{
    for(const a of pair) {
      b.push(center,height,mid+a*5.1,a===1 ? 0 : Math.PI)
      for (let j=-2;j<=2;j++) {
        panel(b,j*1.34,2.52,.09,1.17,3.65,j===1 ? opal : amber)
        panel(b,j*1.34,3.31,.162,1.17,.114,blue)
      }
      b.pop()
    }
  })
}

// The partial shift of the folded roofs tightens the gap at the top.
// Four broad planes reflect four different aspects of the evening sky.
function peak(p,m,side) {
  const {x,z,top:y}=m
  const rise=side<0 ? 26 : 30, mast=side<0 ? 18 : 26
  // height, translation toward the gap, half-width, half-depth
  const profile=[[0,0,5.27,8.12],[8,.11,4.84,7.67],[rise*.7,.63,3.46,5.35],[rise,1.43,1.21,1.92]]
  for (let i=1;i<profile.length;i++) {
    const [u,a,w,d]=profile[i-1], [v,c,r,t]=profile[i]
    const steps=Math.ceil(Math.max(w-r+c-a,d-t)/.43)
    for(let j=0;j<steps;j++) {
      const f=(j+.5)/steps
      p.solid(x-side*(a+(c-a)*f),y+u+(v-u)*f,z,
        2*(w+(r-w)*f),(v-u)/steps,2*(d+(t-d)*f))
    }
  }
  const apex=x-side*1.43
  p.solid(apex,y+rise+mast*.076,z,1.68,mast*.152,1.68,{r:.84})
  p.solid(apex,y+rise+mast*.241,z,1.13,mast*.178,1.13,{r:.565})
  p.solid(apex,y+rise+mast*.665,z,.57,mast*.67,.57,{r:.285})
  const corners=([h,shift,w,d])=>{
    const o=-side*shift
    return [[o-w,h,d],[o+w,h,d],[o+w,h,-d],[o-w,h,-d]]
  }
  const planes=(b,fn)=>{
    for (let i=1;i<profile.length;i++) {
      const q=corners(profile[i-1]), r=corners(profile[i])
      for(let j=0;j<4;j++) {
        const k=(j+1)%4
        fn(q[j],q[k],r[k],r[j],j,i)
      }
    }
  }
  p.draw(Infinity,b=>{
    b.push(x,y,z)
    planes(b,(a,c,d,e,j,i)=>{
      b.quad(a,c,d,e,i===1 ? lapis : j%2 ? green : glazed)
      b.beam(a,e,.51,.53,brass)
    })
    b.box(-side*1.43,rise-.27,0,3.14,.62,4.68,gilt)
    const axis=h=>[-side*1.43,rise+h,0]
    b.rod(axis(0),axis(mast*.33),1.02,bronze,6,.46)
    b.rod(axis(mast*.32),axis(mast),.44,gilt,6,.09)
    b.box(-side*1.43,rise+mast,0,.24,.39,.24,ruby)
    b.pop()
  })
  p.draw(Infinity,b=>{
    b.push(x,y,z)
    planes(b,(a,c,d,e,j,i)=>{
      const blend=(r,s,t)=>r.map((v,k)=>v*(1-t)+t*s[k])
      const stroke=(u,v,t)=>{
        const pt=blend(u,v,t)
        pt[0]+=.14*Math.sin(Math.PI*j*.5)
        pt[2]+=.14*Math.cos(Math.PI*j*.5)
        return pt
      }
      for(const t of [.17,.33,.67,.83]) {
        const band=i<3 ? .039 : .034
        b.quad(stroke(a,c,t-band),stroke(a,c,t+band),stroke(e,d,t+band),stroke(e,d,t-band),i<3 ? amber : gilt)
      }
      b.quad(stroke(a,c,.406),stroke(a,c,.594),stroke(e,d,.594),stroke(e,d,.406),i===1 ? brass : cobalt)
    })
    b.pop()
  })
  p.draw(127,b=>{
    b.push(x,y,z)
    planes(b,(a,c,d,e,j,i)=>{
      b.beam(a,c,.26,.43,gilt)
      if (i===1) b.beam(d,e,.63,.29,brass)
      if (i!==1) return
      for(let k=1;k<8;k++) {
        const u=k/8
        const r=[a[0]+(e[0]-a[0])*u,k,a[2]+(e[2]-a[2])*u]
        const s=[c[0]+(d[0]-c[0])*u,k,c[2]+(d[2]-c[2])*u]
        b.beam(r,s,.17,.15,slate)
      }
    })
    for (const a of pair) {
      b.rod([-side*1.43,rise+mast*.25,0],[-side*1.43+a*1.18,rise,a*1.7],.048,blue,4)
      const v=rise+mast*.31
      b.box(-side*1.43,v+a*.35,0,1.72,.19,1.72,gilt)
    }
    b.pop()
  })
}

export function exchange(p) {
  const levels=[]
  const layer=(x,z,u,v,base,top,cut,color,cols,rows)=>{
    const m=p.mass(x,z,u,v,top,'deco',color,{
      base,cut,accent:0xe1ae65,roof:false,mural:false,trim:false,familySeed:182913
    })
    m.rows=rows
    for (const f of m.faces) f.cols=narrow(f) ? Math.max(1,Math.round(f.width/3)) : f.nx ? cols[1] : cols[0]
    levels.push(m)
    return m
  }
  const hall=layer(2.6,3.6,55.4,53.4,-19.25,15.8,5,0xb49585,[14,14],8)
  layer(4,6,54,51,15.8,56,6,0xb18d74,[12,12],10)
  layer(10,9,48,48,56,171,7,0x4f566e,[8,8],29)
  layer(13,12.5,45,44.5,171,193,5.6,0x59647a,[7,7],6)
  for(const a of pair) {
    const x=center+a*9.1
    const fin=layer(x-5.7,17,x+5.7,40,193,233,2.5,0x41566d,[2,6],10)
    peak(p,fin,a)
  }
  bridge(p)
  for(const f of hall.faces) if (f.nx < -.99 || f.nz < -.99) entrance(p,f)
  elevations(p,levels)
}
