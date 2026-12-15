import {ink,blue,patina,brass,flash,ox,material,mid,pitch,floor,panel,profile,pane,signs} from './drawing.js'

const painted=material(0x375a5a), iron=material(0x342b3a), shoe=material(0x67454a)
const copper=material(0x518278,'zinc')
const linen=material(0xdfb795,'cloth'), red=material(0xb43a40,'cloth')

// Folded corbels have a pair of plate webs and a diagonal, with daylight
// between the two. The two sizes support the bays and the freight galleries.
export function bracket(b,x,y,d,h,m,anchor=x) {
  const tip=[x,y-.09,d-.115], heel=[anchor,y-h,.105]
  b.beam(heel,tip,.094,.121,m)
  b.box(x,y-.048,(d+.085)*.5,.161,.102,d-.085,m)
  if(anchor!==x) {
    b.box(anchor,y-h,.152,.169,.262,.21,m)
    return
  }
  for(const k of signs) {
    const u=x+k*.059
    const a=[u,y-.056,.11],c=[u,y-.056,d*.55],e=[u,y-h*.75,.11]
    if(k<0)b.tri(a,c,e,m)
    else b.tri(e,c,a,m)
  }
}

// A splayed bay gives the illustrators light from three directions. The metal
// below each ribbon of windows is one continuous apron folded around the plan.
export function bay(s,x,w,lo,hi) {
  const {b,kit,print,tone:t}=s
  const width=w-.9, depth=print?1.29:1.43, half=width*.5, front=half-.731
  const points=[[-half,.018],[-front,depth],[front,depth],[half,.018]]
  const bottom=floor(lo)+.247,top=floor(hi)+.245
  const metal=print?painted:t.sash, edge=print?copper:brass
  for(let k=0;k<3;k++){
    const [l,a]=points[k],[r,c]=points[k+1]
    const yaw=Math.atan2(a-c,r-l), span=Math.hypot(r-l,c-a)
    for(const batch of [b,kit.glass])batch.push(x+mid(l,r),0,mid(a,c),yaw)
    panel(b,0,bottom,0,span,top-bottom,metal)
    const ornament=k===1
    for(let j=lo;j<hi;j++){
      const y=floor(j)
      const state=(j+lo*2)%9===0?'bright':(j+lo)%5<2?'dark':'soft'
      pane(kit,0,y+.834,.036,span-.091,2.785,ornament?'steel':'home',state,6431+31*j+k,.96,k===2)
      panel(b,0,y+.609,.049,span,.138,edge)
      if(ornament) {
        panel(b,0,y+.195,.043,span-.24,.344,print?patina:ox)
        panel(b,0,y+.485,.059,span-.242,.041,edge)
      }
    }
    profile(b,-span/2,span/2,top,[[-.54,0],[-.28,.11,metal],[-.19,.11,edge],[0,.163,edge],[0,0,flash]],true)
    b.pop();kit.glass.pop()
  }
  for(const [u,v] of points) b.box(x+u,mid(bottom,top),v+.041,.129,top-bottom,.125,edge)
  for(const y of [bottom,top]) {
    const pts=points.map(([u,v])=>[x+u,y,v])
    if(y===bottom)pts.reverse()
    b.quad(...pts,y===top?flash:ink)
  }
  for(const k of signs)bracket(b,x+k*front*.93,bottom,depth,1.35,metal,x+k*(w*.5-.182))
  s.solid(x,mid(bottom,top),depth*.5,width-.52,top-bottom,depth)
}

function strap(b,x,y,z,toX,toY,w,m) {
  // A flat bar with visible edges both from the alley and from the gallery.
  const h=Math.hypot(toX-x,toY-y)
  const u=(toY-y)*.5*w/h,v=(x-toX)*.5*w/h
  const a=[x-u,y-v,z],c=[x+u,y+v,z],e=[toX+u,toY+v,z],g=[toX-u,toY-v,z]
  b.quad(a,c,e,g,m)
  b.quad(g,e,c,a,m)
}

function fabric(b,x,y,z,w,h,m) {
  // A pair of pegs clamp stretched fabric over the rail. Turn the
  // selvedge back inside and let the hem hang slightly lower at one corner.
  function pleat(j,end){
    const sag=(1-Math.abs(j/3-1))*.106
    return [x+w*(j/6-.5),y+(end?-h+sag*.53-.011*j:.013),z+(end?[.02,.102,.074,.006,.151,.117,.082][j]:0)]
  }
  for(let j=0;j<6;j++){
    const shade={...m,ao:[.96,.8,.85,.99,.7,.84][j]}
    b.quad(pleat(j,1),pleat(j+1,1),pleat(j+1,0),pleat(j,0),shade)
    b.quad(pleat(j,0),pleat(j+1,0),pleat(j+1,1),pleat(j,1),shade)
    b.quad(pleat(j,0),pleat(j+1,0),[x+w*((j+1)/6-.5),y,-.096+z],[x+w*(j/6-.5),y,-.096+z],m)
  }
  for(const k of signs)b.box(x+k*w*.362,y+.052,z-.038,.063,.157,.128,brass)
}

// The fire stair climbs the courtyard wall to the first open terrace. Flat
// balusters, skinny treads and brackets form a separate close pass.
export function escape(s) {
  const {b,detail}=s
  const d=1.813, edge=3.04, width=2*edge, run=3.48
  for(let row=1;row<=11;row++){
    const y=floor(row)+.045
    const sign=row%2?1:-1
    if(row%4===0){s.kit.cut();s.kit.detail(s.kit.cut)}
    if(row===1)b.box(0,y-.095,d/2,width,.143,d,iron)
    else {
      // Ascending and returning flights pass each other in parallel lanes.
      // The last landing continues across to the door in the parapet.
      const walk=row===11?.983:.204
      b.box(0,y-.095,walk/2,width,.143,walk,iron)
      b.box(0,y-.095,d-.028,width,.143,.056,iron)
      for(const k of signs)b.box(k*(edge+.5*run)/2,y-.095,(d+walk-.056)/2,edge-.5*run,.143,d-walk-.056,iron)
    }
    b.box(0,y-.093,d,width+.052,.206,.082,shoe)
    b.box(0,y+1.041,d,width,.078,.083,iron)
    b.box(0,y+.223,d,width,.049,.053,iron)
    for(const k of [-1,0,1])b.rod([k*edge,y-.082,d],[k*edge,y+1.044,d],.058,iron,4,.058,false)
    for(const k of signs) {
      b.box(k*edge,y+1.041,d*.5,.059,.075,d,iron)
      b.rod([k*edge,y+.26,.03],[k*edge,y+.26,d],.041,iron,3,.041,false)
      detail(g=>g.rod([k*edge,y,.111],[k*edge,y+1.05,.111],.045,iron,3,.045,false))
      detail(g=>bracket(g,k>0?1.995:-2.83,y-.15,d,1.187,iron))
    }
    s.solid(0,y-.078,d/2,width,.175,d)
    s.box(0,y+.52,d,width,1.062,.071)
    const l=-sign*run*.5, r=sign*run*.5
    if(row<11) {
      const rear=sign>0?.238:1.012, front=rear+.725
      for(const z of [rear,front]) {
        b.beam([l,y,z],[r,y+pitch,z],.066,.174,blue,[0,1,0])
        strap(b,l,y+.973,z,r,y+pitch+.973,.067,iron)
      }
      detail(g=>{
        const n=16
        for(let k=1;k<n;k++){
          const u=l+(r-l)*k/n, v=y+k*pitch/n
          const a=u-.137,c=u+.137
          g.quad([a,v,front],[c,v,front],[c,v,rear],[a,v,rear],iron)
          g.quad([a,v,rear],[c,v,rear],[c,v,front],[a,v,front],shoe)
          const out=u-sign*.137, z=sign>0?rear:front, t=sign>0?front:rear
          g.quad([out,v-.043,z],[out,v-.043,t],[out,v,t],[out,v,z],blue)
          if(k%4===1)for(const j of [rear,front])strap(g,u,v,j,u,v+.994,.038,iron)
        }
      })
    }
    detail(g=>{
      for(let k=1;k<22;k++){
        if(k===11)continue
        const x=(k/11-1)*edge
        strap(g,x,y+.015,d,x,y+1.038,.038,k%4===0?shoe:iron)
      }
      for(const j of signs)for(let k=1;k<6;k++){
        const a=[edge*j,y+.239,.296*k-.023],c=[edge*j,y+.239,.296*k+.023]
        const p=[edge*j,y+1.046,c[2]],q=[edge*j,y+1.046,a[2]]
        g.quad(a,c,p,q,shoe)
        g.quad(q,p,c,a,shoe)
      }
      if(row===1) {
        for(const k of signs)g.box(-2.291+k*.279,y-.879,d+.119,.047,1.951,.061,iron)
        for(let j=1;j<6;j++)g.box(-2.291,y-.311*j,d+.113,.582,.041,.044,shoe)
      }
      if(row===5||row===8) {
        const shift=row===5?1:-1
        fabric(g,1.98*shift,y+1.078,d+.087,1.103,.927,row===5?linen:red)
        fabric(g,.98*shift,y+1.08,d+.087,.62,.681,row===5?red:material(0x649a93,'cloth'))
      }
    })
  }
}

// Condenser hung in a narrow bottom sash. Let the cage and folded top drip
// edge catch light and leave the vent blades almost black.
export function unit(b,x,y) {
  const casework=material(0xab9682,'iron')
  b.box(x,y+.24,.345,.748,.492,.643,casework)
  panel(b,x,y+.071,.678,.657,.372,ink)
  for(let i=0;i<5;i++)panel(b,x-.079,y+.121+i*.061,.691,.46,.024,flash)
  panel(b,x+.247,y+.072,.689,.122,.364,blue)
  b.box(x,y+.513,.364,.786,.057,.738,flash)
  for(const j of signs)b.beam([x+j*.278,y-.39,.018],[x+j*.278,y,.565],.041,.046,ox)
}

export function chute(s,x,lo,hi) {
  const {b,detail}=s
  const bottom=floor(lo)+.094, top=floor(hi)
  b.rod([x,bottom,.399],[x,top,.399],.089,patina,6)
  b.rod([x,top-.424,.399],[x,top,.399],.091,copper,6,.213)
  for(let i=lo;i<hi;i++){
    const y=floor(i)+.423
    detail(g=>{
      g.box(x,y,.342,.273,.123,.34,shoe)
      g.rod([x,y+.136,.399],[x,y+.22,.399],.104,copper,6,.104,false)
    })
  }
}
