import { faces } from './neon.js'
import { obstacle, print } from './frames.js'
import { bays } from '../cladding.js'

const iron={kind:'iron',color:0x302b3c}
const zinc={kind:'zinc',color:0x7a6677}
const segments=16

function medallion(b,uv,y,face) {
  const [left,bottom]=uv[0], [right,top]=uv[2]
  const center=[(left+right)*.5,top-(top-bottom)*62/760]
  const a=[0,y,.202]
  let prev,tex
  for(let j=0;j<=segments;j++) {
    const x=Math.cos(j*2*Math.PI/segments),h=Math.sin(j*2*Math.PI/segments)
    const p=[x*.473,y+h*.473,.202]
    const t=[center[0]+x*(right-left)*.498,center[1]+h*(top-bottom)*62/760]
    if(j) b.tri(a,prev,p,face,[center,tex,t])
    prev=p
    tex=t
  }
}

export function marquee(kit,f,uv,i) {
  const [,glass,trim,base,side]=faces[i]
  const paint={kind:'paint',color:side}, rim={kind:'zinc',color:trim}
  const glow={kind:'light',glow:-1.3,color:glass}, enamel={kind:'paint',color:base}
  const face={kind:'paint',glow:[1.22,1.16,1.33,1.06,1.25,.98,1.04,1.08][i]}
  const {type,key,top:roof}=f.r
  const {cols,xFill}=bays({width:f.width,top:roof,base:-14.25,type,seed:key})
  const pitch=f.width/cols
  // Rivet into the corner pier. On curtain walls run a short channel
  // directly over the first vertical mullion to take the brackets.
  const office=type==='office'
  const anchor=office ? pitch : Math.max(.28,pitch*(1-xFill)*.5-.21)
  const x=-f.width*.5+anchor,z=.765,y=-13.76
  const h=[5.68,6.46,7.01,5.13,5.55,5.91,6.31,6.55][i]
  const round=[0,3,4,6].includes(i)
  const panel=h-(round ? .966 : 0), center=panel*.5
  const crown=j=>i===1 ? .67-j*.15 : .92-Math.abs(j)*.35
  const top=uv[2][1]-(uv[2][1]-uv[0][1])*131/760
  const crop=round?[uv[0],uv[1],[uv[1][0],top],[uv[0][0],top]]:uv
  kit.face(f,Infinity,b=>{
    b.push(x,y,z)
    b.box(0,center,0,.28,panel,.93,paint)
    b.box(0,center,.467,.243,panel-.16,.035,enamel)
    for(const end of [-1,1]) {
      b.box(0,center+end*(center-.034),0,.354,.075,.987,rim)
      b.box(0,center+end*panel*.39,-.62,.177,.145,.43,iron)
    }
    b.box(.026,center,.497,.058,panel-.47,.024,glow)
    if(round) b.rod([-.177,h-.5,0],[.177,h-.5,0],.504,paint,segments)
    else for(let j=-1;j<2;j++) {
      const fin=crown(j)
      b.box(0,h+fin*.5,.24*j,.275,fin,.202,paint)
    }
    b.pop()
  })
  kit.face(f,113,b=>{
    b.push(x,y,z)
    if(office) b.box(0,center,-.746,.354,panel-.14,.091,iron)
    if(round) {
      b.rod([-.084,h-.5,0],[.084,h-.5,0],.521,rim,segments)
    } else {
      for(let j=-1;j<2;j++) {
        const fin=crown(j)
        b.box(0,h+fin*.5,.24*j,.281,fin+.08,.087,rim)
      }
    }
    for(const end of [-1,1]) {
      const mount=center+end*panel*.39
      b.box(0,mount,-.728,.337,.632,.126,iron)
      b.beam([0,mount-.24,-.72],[0,mount,-.41],.063,.067,zinc)
      b.box(0,mount,-.533,.214,.2,.057,rim)
      b.box(.14,center,end*.454,.076,panel-.105,.044,rim)
      b.box(-.14,center,end*.454,.076,panel-.105,.044,rim)
    }
    b.box(-.072,center,.495,.03,panel-.41,.031,rim)
    b.box(0,panel*.5,-.572,.04,panel*.78,.04,zinc)
    b.pop()
  })
  // Weatherproof junction and a drip loop between the wall brackets.
  kit.face(f,59,b=>{
    b.push(x,y,z)
    const low=panel*.11
    b.box(0,low+.24,-.545,.196,.293,.152,iron)
    b.box(0,low+.26,-.504,.216,.154,.116,zinc)
    b.line([[0,low+.16,-.559],[.035,low-.159,-.57],[.037,low-.187,-.514],
      [.031,low-.074,-.43]],.015,iron,4)
    b.pop()
  })
  kit.face(f,Infinity,b=>{
    for(const direction of [-1,1]) {
      b.push(x,y,z,direction*Math.PI*.5)
      if(round) medallion(b,uv,h-.5,face)
      b.push(0,center,0)
      print(b,crop,.887,panel-.11,.159,face)
      b.pop()
      b.pop()
    }
  },'posters')
  obstacle(kit.ctx,f,x,y+h*.5,z,.36,h,1.016)
  if(i<3) {
    kit.ctx.light(f.x+x*f.nz+z*f.nx,y+center,f.z-x*f.nx+z*f.nz,3.1,
      [0xff5e88,0xffac60,0xff4c66][i],.54)
  }
}
