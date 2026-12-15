import { bays, trim } from '../fronts.js'
import { bronze, copper, course, gilt, iron, mix, panel, rib, shade, sill, stone, strip } from './masonry.js'

// Palm-width gilding along the edge of a dyed cloth pennant. The four
// folds catch different planes of sunlight, with a turned-up outer corner.
function pennant(b, x, y, h, reverse) {
  const outer=reverse?0xa14739:0x276465
  const inner=reverse?0x772f36:0x1b464b
  const cord={color:0xf2c77d,kind:'cloth'}
  const corners=[[-.83,.64,0],[-.52,.71,.12],[-.16,.65,.2],[.35,.79,.11],[.82,.7,0]]
  b.push(x,y,.09)
  b.box(0,.14,.58,2.18,.135,.18,bronze)
  for (const s of [-1,1]) {
    b.box(s,0,.35,.14,.33,.92,gilt)
    b.beam([s,-.52,.01],[s,.12,.64],.11,.11,bronze)
  }
  for (let i=0;i<4;i++) {
    const [u,a,v]=corners[i], [t,c,w]=corners[i+1]
    b.quad([u+.12,-h+v,a+.04],[t+.12,-h+w,c+.04],[t,.18,c],[u,.18,a],{color:i%2?inner:outer,kind:'cloth'})
  }
  strip(b,-.54,-.11,-.42,-h+.21,.878,.042,cord)
  strip(b,.62,-.11,.74,-h+.21,.878,.042,cord)
  strip(b,.02,-.14,.06,-h*.34,.881,.047,cord)
  strip(b,.06,-h*.66,.14,-h+.23,.881,.047,cord)
  const center=-h*.5
  for (let i=0;i<12;i++) {
    const t=i*Math.PI/6, u=t+Math.PI/6
    strip(b,.06+.46*Math.sin(t),center+.74*Math.cos(t),.06+.46*Math.sin(u),center+.74*Math.cos(u),.89,.045,cord)
  }
  for (let i=0;i<8;i++) {
    const t=i*Math.PI*.25, s=Math.sin(t), c=Math.cos(t)
    const r=i%2===0?.37:.18
    b.tri([.06-.093*c,center+.083*s,.902],[.06+.093*c,center-.083*s,.902],[.06+s*r,center+2.9*c*r,.902],cord)
  }
  for (let i=0;i<3;i++) panel(b,.13,-h+.5+i*.22,.89,1.21,i===1?.14:.04,cord)
  b.pop()
}

// Draw individual entrance fronts. A pier lands between a pair of lights,
// and the belt courses sit in the spandrels, never across the glass.
export function schoolFront(p,m,nx,nz,banner=false) {
  const f=m.faces.find(f=>Math.abs(f.nx-nx)<.001&&Math.abs(f.nz-nz)<.001)
  if (!f) return
  f.school=true
  const g=bays(f)
  const {x0,y0,cols,rows,sill:step,h,w,ww,wh}=g
  const first=y0+step-(h-wh)*.5
  const start=first+.15, end=m.top-.18, H=end-start
  const sep=g.piers || (cols<8 ? 2 : 3)
  const low=Math.max(2,Math.min(rows-1,g.bands||4))
  const piers=[],bands=[]
  const limestone={color:mix(trim(m).stone,0xd3ad84,.42),kind:'stone'}
  const clay={color:mix(m.color,0x553546,.14),kind:m.kind}
  const glaze={color:mix(m.accent,0x325d5c,.61),kind:'ceramic'}
  const s=Math.max(.42,Math.min(.81,(w-ww)*.64))
  for (let i=0;i<=cols;i++) {
    if (i && i<cols && i%sep) continue
    const x=i===0?-f.width*.5+s*.5:i===cols?f.width*.5-s*.5:x0+w*(i-.5)
    piers.push(x)
  }
  for (let i=1;i<rows;i++) {
    if ((i===1&&rows>=5) || i===rows-1 || !(i%low)) bands.push(first+h*i)
  }
  p.face(f,125,b=>{
    b.box(0,start-.11,.13,f.width,.29,.65,limestone)
    b.box(0,end-.25,.14,f.width+.18,.22,.76,shade)
    b.box(0,end-.09,.21,f.width+.42,.28,.82,limestone)
    for (const y of bands) {
      b.box(0,y-.195,.073,f.width,.18,.38,clay)
      b.box(0,y+.02,.117,f.width,.24,.47,limestone)
      panel(b,0,y+.19,.32,f.width,.088,glaze)
    }
    for (const x of piers) {
      b.box(x,start+H*.5,.17,s,H,.46,clay)
      b.box(x,start+.515,.212,s+.12,1.05,.55,limestone)
      b.box(x,start+1.07,.24,s+.22,.19,.61,sill)
      b.box(x,end-.68,.252,s+.2,.74,.561,limestone)
      panel(b,x,start+H*.5,.449,s*.37,H-2.27,limestone)
      for (const y of bands) b.box(x,y,.35,s+.17,.51,.31,stone)
    }
    // The wall anchors sit slightly below the highest sill line.
    if (banner) for (const sign of [-1,1]) {
      pennant(b,sign*(f.width*.5-w*.68),first+h*3-.18,2.66*h,banner==='oxblood')
    }
  })
  p.face(f,61,b=>{
    for (let i=0;i<cols;i++) {
      const x=x0+i*w
      b.box(x,end-.54,.225,.41,.51,.67,limestone)
      for (const y of bands) {
        panel(b,x,y,.4,ww*.78,.21,glaze)
        for (const sign of [-1,1]) panel(b,x+sign*ww*.34,y,.427,.085,.23,gilt)
      }
    }
    for (const x of piers) {
      for (let jt=0;jt<H-2.8;jt+=1.41) {
        const y=start+1.6+jt
        panel(b,x,y,.463,s*.98,.04,shade)
      }
      for (const side of [-1,1]) panel(b,x+side*.255*s,start+H*.5,.472,.066,H-2.22,shade)
      b.box(x,end-.95,.462,s*.74,.51,.47,glaze)
      b.box(x,end-.95,.69,s*.4,.25,.09,bronze)
      b.box(x,start+.51,.495,s*.75,.59,.13,glaze)
      panel(b,x,start+.51,.58,.115,.44,gilt)
      panel(b,x,start+.51,.58,.33,.12,gilt)
    }
  })
}

// Vertical glazing on a curving wall still belongs to the same bay system.
// Each pair is framed by a joint of the turntable casting above it.
export function drumTrim(p,m) {
  const {x,z,base,top}=m
  const count=m.faces.length
  for (const f of m.faces) f.cols=count
  p.draw(125,b=>{
    course(b,m,base+.28,.53,.48,stone)
    course(b,m,top-.52,.37,.6,copper)
    course(b,m,top-.29,.12,.76,gilt)
    const h=top-base-.94
    for (let i=0;i<count;i+=2) {
      const [u,v]=m.points[i]
      b.push(u,base,v,Math.atan2(u-x,v-z))
      b.box(0,h*.5+.46,.12,.71,h,.5,stone)
      panel(b,0,h*.5+.46,.43,.15,h-.71,bronze)
      b.box(0,.75,.245,.95,.61,.74,sill)
      b.box(0,h+.041,.25,.98,.68,.77,sill)
      b.pop()
    }
  })
  p.draw(68,b=>{
    for (const f of m.faces) {
      b.push(f.x,0,f.z,f.yaw)
      for (const x of [-.81,0,.81]) {
        b.box(x,top-.79,.22,.31,.38,.38,bronze)
        panel(b,x,top-.78,.445,.18,.19,rib)
      }
      panel(b,0,base+.61,.258,f.width,.083,iron)
      b.pop()
    }
  })
}
