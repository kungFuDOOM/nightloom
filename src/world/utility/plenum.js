import { boot, collar, enamel, ink, iron, ox, pipe, radial, rim, rubber, rust, steel, tin, turn, zinc } from './sheet.js'

const panels = [zinc(0x778589),zinc(0x79848d),zinc(0x686e79)]
const side = .367, bottom = .358, top = 1.016

// Fabricated rectangular return. A shallow X break stiffens each panel.
// The four planes deliberately take slightly different colours in grazing light.
function length(b,labels,from,to,i) {
  const x=(from+to)/2, y=(bottom+top)/2, w=to-from, h=top-bottom
  const skin=panels[i]
  b.box(x,y,0,w,h-.025,side*2-.019,iron(0x474854))
  for(const sign of [-1,1]){
    b.push(x,0,0,sign<0?Math.PI:0)
    labels.push(x,0,0,sign<0?Math.PI:0)
    const p=[-w/2,bottom,side], q=[w/2,bottom,side]
    const r=[w/2,top,side], s=[-w/2,top,side], m=[0,y,side+.023]
    b.tri(p,q,m,{...skin,ao:.76})
    b.tri(q,r,m,{...skin,ao:.94})
    b.tri(r,s,m,skin)
    b.tri(s,p,m,{...skin,ao:.88})
    b.box(0,top-.014,side,.999*w,.036,.025,steel)
    b.box(0,top-.013,side+.009,w-.049,.017,.019,tin)
    b.box(0,bottom+.016,side,.999*w,.027,.021,ink)
    labels.flat(i===0?'scrape':'nick',.16*w,bottom+.075,side+.012,.48*w,.13)
    if(i!==1) labels.flat(i===0?'chip':'drip',-.373*w,top-.128,side+.016,.164,.211)
    labels.pop()
    b.pop()
  }
  b.box(x,top-.008,0,w,.016,2*side,skin)
  b.box(x,bottom+.005,0,w,.01,2*side,steel)
}

function strap(b,x) {
  b.box(x,(bottom+top)/2,0,.056,top-bottom+.057,side*2+.078,steel)
  b.box(x,(bottom+top)/2,0,.023,top-bottom+.062,side*2+.087,tin)
  for(const k of [-1,1]) for(const y of [bottom+.031,top-.031]) {
    b.rod([x,y,k*(side+.041)],[x,y,k*(side+.056)],.013,k<0?steel:ox,6)
  }
}

export function plenum(ctx,labels,b,x,z) {
  const bend=.522, mid=(bottom+top)*.5, run=3.519, heel=mid-bend
  const width=(top-bottom)*.5, end=run+bend
  b.push(x,0,z)
  labels.push(x,0,z)
  strap(b,.054)
  for(let i=0;i<3;i++){
    length(b,labels,run*i/3,run*(i+1)/3,i)
    strap(b,run*(i+1)/3)
  }
  b.box(run/3,.049,0,.279,.112,.93,rubber)
  b.box(run/3,.14,0,.167,.082,.871,ox)
  for(const sign of [-1,1]) b.box(run/3,.252,sign*.315,.124,.183,.056,steel)
  const pt = (angle,r,s)=>[run+r*Math.sin(angle),heel+r*Math.cos(angle),side*s]
  for(let i=0;i<14;i++) {
    const a=i*turn/56,c=(i+1)*turn/56
    const ri=bend-width, ro=bend+width
    for(const s of [-1,1]){
      b.quad(pt(a,ri,s),pt(c,ri,s),pt(c,ro,s),pt(a,ro,s),panels[2])
      b.beam(pt(a,ro,s),pt(c,ro,s),.024,.025,steel)
      if(i===5 || i===10)
        b.beam(pt(a,ri,s),pt(a,ro,s),.021,.022,tin)
    }
    b.quad(pt(a,ro,1),pt(c,ro,1),pt(c,ro,-1),pt(a,ro,-1),panels[1])
    b.quad(pt(a,ri,1),pt(a,ri,-1),pt(c,ri,-1),pt(c,ri,1),steel)
    if(i===5 || i===10) b.beam(pt(a,ro,-1),pt(a,ro,1),.019,.02,tin)
  }
  b.box(end,.05,0,.931,.111,1.009,rubber)
  b.box(end,.139,0,.796,.094,.881,ox)
  b.box(end,.171,0,.746,.077,.825,steel)
  b.box(end,.199,0,.754,.014,.831,tin)
  labels.pop()
  b.pop()
  ctx.contact(x+run/2,0,z,run*.69,.91,.46)
  ctx.contact(x+end,0,z,.84,.91,.88)
  ctx.solid(x+run/2,.52,z,run+.095,1.04,.789,{tag:'duct',grip:false})
  ctx.solid(x+run+.233,.453,z,.457,.906,.789,{tag:'duct',grip:false})
  ctx.solid(x+run+.594,.323,z,.292,.646,.789,{tag:'duct',grip:false})
  ctx.solid(x+run+.788,.169,z,.163,.338,.789,{tag:'duct',grip:false})
}

// Spun mushroom cowl, the enamel is rubbed through around the rolled edge.
export function cowl(ctx,labels,b,x,y,z) {
  const green=enamel(0x477670)
  b.push(x,y,z)
  labels.push(x,y,z)
  boot(b,.284,steel)
  pipe(b,.121,.613,.284,green,.284,true)
  collar(b,.504,.284,.079,steel)
  labels.wrap('patina',.284,-.884,.375,.29,.169)
  labels.wrap('nick',.284,1.937,.194,.57,.127)
  labels.wrap('drip',.284,.112,.392,.39,.151)
  labels.pop()
  pipe(b,.545,.602,.284,tin,.36)
  pipe(b,.602,.839,.36,ink,.36,true)
  for(let j=0;j<16;j++) {
    const a=j*turn/16
    b.beam(radial(.36,a,.604),radial(.394,a,.824),.021,.015,j%3?steel:rust)
  }
  for(let j=0;j<3;j++) {
    const a=.622+j*.067
    pipe(b,a,a+.033,.402,steel,.363)
    pipe(b,a-.009,a,.402,green)
  }
  pipe(b,.802,.82,.394,ink,.514)
  pipe(b,.82,.899,.514,green,.514)
  collar(b,.827,.514,.026,tin)
  pipe(b,.895,.977,.514,green,.472)
  pipe(b,.977,1.033,.472,zinc(0x72868a),.382)
  pipe(b,1.033,1.061,.382,tin,.277,true)
  pipe(b,1.061,1.093,.189,steel,.152,true)
  pipe(b,1.093,1.105,.046,rim,.039,true,6)
  for(let j=0;j<6;j++){
    const a=j*turn/6
    b.rod(radial(.509,a,.874),radial(.528,a,.874),.014,ox,6)
  }
  b.pop()
  ctx.contact(x,y,z,.769,.764,.79)
  ctx.disc(x,y+.553,z,.466,1.106)
}
