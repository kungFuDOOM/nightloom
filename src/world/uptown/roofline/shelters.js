import {turn,panel,plinth,lid,patch,scuff,wash,stripe,ink,steel,iron,zinc,brass,wood,clay} from './metal.js'

function perched(b,x,y,z,a,pale) {
  const body={kind:'plain',color:pale?0xa8a0a3:0x565264}
  const neck={kind:'plain',color:pale?0x85747a:0x4a686d}
  b.push(x,y,z,a)
  b.sphere(0,.128,0,.082,.101,.149,body,7,5)
  b.sphere(0,.245,.074,.064,.072,.061,neck,7,4)
  b.rod([0,.241,.121],[0,.217,.177],.019,brass,4,0,false)
  b.tri([-.045,.148,-.076],[.043,.153,-.076],[0,.11,-.266],iron)
  for(const s of [-1,1]){
    b.rod([s*.033,.06,.014],[s*.045,0,.024],.011,clay,3,.011,false)
    const p=[s*.046,.124,-.185],q=[s*.099,.173,.036],r=[s*.084,.082,.045]
    b.tri(s<0?r:q,s<0?q:r,p,pale?zinc:iron)
    b.rod([s*.049,.26,.1],[s*.061,.26,.108],.011,ink,5,.009,true)
    b.rod([s*.061,.263,.109],[s*.065,.263,.111],.004,brass,4,.004,true)
  }
  b.pop()
}

// The small landing boards sit in front of the open traps. Painted slats
// and the sloping zinc eaves have been patched at different times.
export function pigeonLoft({sky,mid,near,fine,p,w,d,u,solid,contact,light}) {
  const x=w*.5,z=d*.5,h=2.37
  solid(0,0,w,d,h)
  solid(0,0,w,d*.61,h+.41,h,0,'skylight')
  solid(0,0,w,.67,h+.739,h+.41,0,'skylight')
  solid(0,z+.25,w-.22,.63,1.193,1.082)
  for(const a of [-1.43,.16,.843])contact(a,1.192,z+.387,.137,.15,.64)
  light(-.446,1.93,z+.464,2.96,0xffad70,.93)
  sky(b=>{
    plinth(b,0,0,0,w,h,d,wood,steel,.56)
    for(const s of [-1,1]){
      b.push(0,0,0,s>0?0:Math.PI)
      b.quad([-x-.17,h,z+.17],[x+.17,h,z+.17],[x+.17,h+.724,0],[-x-.17,h+.724,0],p.copper)
      wash(b,.75)
      b.tri([x,h,z],[x,h,-z],[x,h+.724,0],wood)
      b.box(0,h-.027,z+.038,w+.34,.114,.277,p.enamel)
      b.pop()
    }
    b.box(0,h+.697,0,w+.35,.123,.134,steel)
    b.box(0,1.132,z+.25,w-.22,.119,.625,wood)
    panel(b,0,1.163,z+.059,w-.33,1.012,iron)
  })
  mid(b=>{
    patch(b,w,d)
    for(let j=-2;j<=2;j++){
      const a=j*.86
      panel(b,a,1.195,z+.08,.755,.842,ink)
      panel(b,a,1.653,z+.099,.73,.371,p.enamel,.64)
      panel(b,a,1.922,z+.113,.77,.07,wood)
      for(const s of [-1,1])panel(b,a+s*.403,1.165,z+.115,.051,.925,wood)
    }
    for(const s of [-1,1]){
      b.push(s*x,0,0,s*turn*.25)
      panel(b,0,.111,.053,d-.3,2.11,p.enamel,.64)
      panel(b,0,1.26,.076,d-.66,.658,iron)
      b.pop()
    }
    plinth(b,0,0,0,w+.123,.206,d+.135,steel)
  })
  near(b=>{
    for(let j=-2;j<=2;j++){
      for(let i=-2;i<=2;i++){
        panel(b,.86*j+.136*i,1.205,z+.112,.022,.461,steel)
      }
      if(j%2===0){
        b.rod([.86*j,.695,z],[.86*j,1.096,z+.542],.052,iron,4,.052,false)
      }
    }
    for(let i=0;i<12;i++){
      const q=(i-5.5)*(w-.091)/12
      panel(b,q,.21,z+.023,.023,.874,iron)
      b.push(0,0,0,Math.PI)
      panel(b,q,.21,z+.023,.023,h-.25,iron)
      b.pop()
    }
    for(const s of [-1,1]){
      b.push(s*x,0,0,s*turn*.25)
      for(let i=0;i<4;i++)panel(b,0,1.34+i*.14,.115,d-.76,.061,steel)
      panel(b,0,.27,.092,d-.34,.106,iron)
      b.pop()
    }
  })
  fine(b=>{
    b.box(-.446,2.191,z+.138,.278,.084,.248,iron)
    b.rod([-.446,2.162,z+.162],[-.446,2.047,z+.162],.077,p.lamp,7,.058,true)
    perched(b,-1.43,1.197,z+.42,.61,true)
    perched(b,.16,1.197,z+.39,-.98,false)
    perched(b,.843,1.197,z+.36,-.2,true)
    perched(b,-.64,h+.759,0,.764,false)
    scuff(b,u,0,1.07,z+.044,w-.21,.72,19)
    stripe(b,-1.89,1.148,z+.576,1.74,.044,zinc)
    for(let i=0;i<23;i++){
      lid(b,u()*3.8-1.9,1.201,z+.175+.32*u(),.036,.023,brass)
    }
  })
}

export function uplink({sky,mid,near,fine,solid,p,w,d,u}) {
  const r=Math.min(w,d)*.405,h=r+1.22,n=16
  const tilt=.57+u()*.31,c=Math.cos(tilt),s=Math.sin(tilt)
  const cable={kind:'iron',color:0x373746}
  const ceramic={kind:'ceramic',color:0xccc0b7}
  const point=(i,f,q=0)=>{
    const theta=i*turn/n,dr=f*r, v=dr*Math.sin(theta),z=f*f*r*.295+q
    return [Math.cos(theta)*dr,h+c*v+z*s,-s*v+z*c]
  }
  const tip=point(0,0,r*.79)
  solid(0,-.47,2.43,2.38,.75)
  solid(0,-.63,.69,.68,h,.73)
  solid(0,tip[2],.296,.29,tip[1]+.132,tip[1]-.179,0,'prop')
  // Follow the lip in depth. For each strip solve the bowl's quadratic
  // for the height at its centre and near the two raised sides.
  for(let j=0;j<9;j++) {
    const v=(j+.5)/9*2-1,span=Math.sqrt(1-v*v)*r*.946
    const z=.295*c-v*s, q=.295*c
    for(const k of [-1,0,1]){
      const x=k*span*2/3
      const b=(s-Math.sqrt(s*s+4*q*(z-q*(x/r)**2)))/(2*q)
      const y=h+r*(b*c+.295*s*(b*b+(x/r)**2))
      solid(x,z*r,2*span/3,s*r*.216,y,y-.28,0,'skylight')
    }
  }
  sky(b=>{
    plinth(b,0,0,-.47,2.43,.75,2.38,p.copper,steel)
    plinth(b,0,.75,-.63,.69,h-.75,.68,steel,iron)
    for(let i=0;i<n;i++) {
      const l=point(i,.52),a=point(i+1,.52),q=point(i,1),r=point(i+1,1)
      b.tri(point(0,0),l,a,ceramic)
      b.quad(l,q,r,a,{...ceramic,ao:.908+u()*.096})
      b.tri(point(0,0),a,l,steel)
      b.quad(a,r,q,l,steel)
    }
    b.rod(point(0,0,-.97),point(0,0),.33,iron,8,.39,true)
    b.rod(point(0,0,r*.72),tip,.183,iron,7,.184,true)
  })
  mid(b=>{
    lid(b,0,.023,-.47,2.813,2.657,ink)
    for(let i=0;i<n;i++){
      b.rod(point(i,1),point(i+1,1),.057,iron,3,.057,false)
      if(i%4===2)b.rod(point(i,.862),tip,.045,steel,3,.036,false)
    }
    for(const x of [-.97,.97]){
      b.rod([x,.743,-.66],[0,h-.76,-.64],.093,p.copper,4,.093,false)
    }
  })
  near(b=>{
    for(let i=0;i<n;i+=2) {
      b.rod(point(i,0,-.073),point(i,.48,-.086),.063,iron,3,.05,false)
      b.rod(point(i,.48,-.086),point(i,1,-.046),.051,iron,3,.033,false)
    }
    for(const s of [-1,1]){
      b.push(0,0,-.46,s*turn*.25)
      panel(b,0,.13,1.246,1.79,.412,iron)
      for(let i=0;i<3;i++)panel(b,0,.164+i*.119,1.27,1.694,.054,p.copper)
      b.pop()
    }
  })
  fine(b=>{
    for(let i=0;i<n;i++){
      const a=point(i,.54,.013), l=point(i,1,.017),v=point(i+.033,1,.022)
      b.tri(a,l,v,zinc)
    }
    for(const s of [-1,1]){
      let prev=[0,h-.22,-.56]
      for(const next of [[.64*s,h-1.13,-1.02],[.87*s,1.047,-1.133],[.76*s,.75,-1.14]]){
        b.rod(prev,next,.036,cable,4,.039,false)
        prev=next
      }
    }
    panel(b,-.63,.16,.744,.58,.29,iron)
    for(let j=0;j<3;j++)panel(b,-.62,.218+.068*j,.768,.46,.026,steel)
    panel(b,.597,.25,.761,.197,.075,p.lamp)
  })
}


// The last tomatoes have been brought into the sun. Partly rolled
// shades shelter the worktable and the empty terracotta.
export function potting({sky,mid,near,fine,solid,p,w,d,u,light,contact}) {
  const x=w*.5-.27,z=d*.5-.26,h=2.835
  const canvas={kind:'cloth',color:0xd6985c}
  const deep={kind:'leaf',color:0x537856}
  const sage={kind:'leaf',color:0xa3ab53}
  light(x-.7,h-.43,-z+.68,3.52,0xffad76,.91)
  for(const s of [-1,1])for(const t of [-1,1]){
    solid(x*s,z*t,.151,.151,h)
    contact(x*s,0,z*t,.447,.447,.61)
  }
  solid(0,0,w-.18,d-.18,h+.106,h-.146)
  solid(0,-z+.41,w-.86,.889,.91)
  for(let j=-1;j<=1;j++)solid(j*1.39,-z+.26,.578,.578,1.32,.91,.289)
  solid(-x+.86,z-.24,1.06,.823,.65)
  contact(0,0,-z+.416,w*.624,1.08,.69)
  contact(-x+.86,0,z-.24,.95,.838,.65)
  for(let j=-1;j<=1;j++)contact(j*1.39,.91,-z+.26,.489,.443,.68)
  sky(b=>{
    for(const s of [-1,1]){
      for(const t of [-1,1])plinth(b,x*s,0,z*t,.155,h,.155,wood)
      b.box(x*s,h,0,.17,.194,d,wood)
      b.box(0,h-.07,z*s,w,.151,.137,p.copper)
    }
    for(const a of [-1,1]) {
      const l=a<0?-x:0,r=a<0?0:x
      const front=a<0?z:.26
      b.quad([l,h,front],[r,h,front],[r,h,-z],[l,h,-z],canvas)
      b.quad([r,h,front],[l,h,front],[l,h,-z],[r,h,-z],canvas)
      b.rod([l,h,front],[r,h,front],.123,canvas,6,.129,true)
    }
    plinth(b,0,0,-z+.41,w-.86,.91,.889,p.copper,wood)
    plinth(b,-x+.86,0,z-.24,1.06,.65,.823,wood)
  })
  mid(b=>{
    for(let j=0;j<6;j++){
      const q=(j/5-.5)*x*2
      b.box(q,h+.063,0,.084,.144,d,wood)
    }
    for(let j=0;j<4;j++){
      b.box(x*.5,h,.53+j*.31,x,.088,.157,wood)
    }
    for(let j=0;j<4;j++){
      const q=(j-1.5)*1.39
      panel(b,q,.116,-z+.878,1.257,.728,wood,.71)
      panel(b,q,.613,-z+.895,.29,.049,brass)
    }
    for(const side of [-1,1]){
      for(const t of [-1,1]){
        b.box(x*side,.132,z*t,.35,.264,.337,steel)
      }
      b.box((x-.64)*side,h-.35,-z+.386,.279,.295,.244,p.lamp)
    }
  })
  near(b=>{
    for(let j=0;j<3;j++){
      const q=(j-1)*1.39
      b.rod([q,1.078,-z+.3],[q,2.21,-z+.3],.023,wood,4,.025,true)
      b.rod([q,1.161,-z+.26],[q,1.32,-z+.26],.28,clay,8,.334,true)
      b.rod([q,.92,-z+.26],[q,1.17,-z+.26],.211,clay,8,.276,false)
    }
    for(const x0 of [-.43,.43]){
      for(const z0 of [-.24,.24]) {
        const a=-x+.86+x0*.64,c=z-.24+z0*.65
        b.rod([a,.65,c],[a,.93,c],.102,clay,7,.158,true)
        b.rod([a,.924,c],[a,.95,c],.134,ink,6,.134,true)
      }
    }
    for(const s of [-1,1]){
      b.rod([s*(x-.64),h-.35,-z+.386],[s*(x-.64),h,-z+.386],.022,iron,4,.022,false)
      b.box(s*(x-.64),h-.187,-z+.386,.33,.061,.339,iron)
    }
  })
  fine(b=>{
    // Leaf pairs off the winding central stem.
    for(let j=0;j<3;j++){
      const q=(j-1)*1.39
      for(let i=0;i<12;i++){
        const top=1.41+i*.067,tip=.244+u()*.184
        b.push(q,top,-z+.3,turn*i*.315)
        const a=[0,0,0],c=[tip,.17,.14],l=[.16,.055,.147],r=[.18,.087,-.09]
        b.tri(a,l,c,sage)
        b.tri(c,l,a,deep)
        b.tri(a,c,r,deep)
        b.tri(r,c,a,deep)
        b.pop()
      }
      for(let i=0;i<4;i++){
        b.sphere(q+.133*(i%2)-.076,1.447+i*.115,-z+.434,.068,.083,.068,
          {kind:'leaf',color:i<2?0xdd4238:0xcb9146},5,3)
      }
    }
    b.rod([x-.87,.91,-z+.35],[x-.87,1.183,-z+.35],.144,zinc,8,.144,true)
    b.rod([x-.95,.97,-z+.35],[x-1.22,1.227,-z+.35],.072,zinc,6,.028,true)
    for(const s of [-1,1])scuff(b,u,1.59*s,.83,-z+.891,2.61,.58,8)
  })
}
