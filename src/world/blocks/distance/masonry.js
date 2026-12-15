import { BufferAttribute } from 'three'
import { pitch, MILL } from './panes.js'

const iron=0x3e425f
const copings=[0x759995,0x985649,0x4b7a76,0x93816b,0x774252]
const core={center:216,halfWidth:401,halfDepth:401,wall:356,end:543,ceiling:530}

// Keep the bay counts as exact integers. Signed shorts also hold the
// fractional colour seeds and intensities without widening the whole
// surface attribute. Only the shop artwork needs sub-pixel atlas UVs.
export function cityMesh(ctx,batch,material,name,order,art=false){
  const mesh=batch.build(ctx,{name,material,shadow:false})
  mesh.renderOrder=order
  const {geometry}=mesh
  for(const channel of ['color','uv']){
    const {array,itemSize}=geometry.attributes[channel]
    const compact=art && channel==='uv'?new Uint16Array(array.length):new Uint8Array(array.length)
    const scale=compact.BYTES_PER_ELEMENT===1?255:65535
    for(let i=0;i<array.length;i++)compact[i]=Math.round(array[i]*scale)
    geometry.setAttribute(channel,new BufferAttribute(compact,itemSize,true))
  }
  const surface=geometry.attributes.surface.array, packed=new Int16Array(surface.length)
  for(let i=0;i<surface.length;i+=3){
    const kind=surface[i], bays=surface[i+2]
    packed[i]=kind
    packed[i+1]=Math.round(surface[i+1]*8192)
    packed[i+2]=kind>0?bays:Math.round(Math.min(8,bays)*1024)
  }
  geometry.setAttribute('surface',new BufferAttribute(packed,3))
  geometry.computeBoundingBox()
  return mesh
}

// Model the blocks in metres. The opposite sides of the distant buildings
// stay hidden from the whole walkable area, including the orbiting camera.
export function lot(batch,x,z,angle,roll,area=core){
  const s=Math.sin(angle), c=Math.cos(angle)
  const eyeX=(12-x)*c-(area.center-z)*s, eyeZ=(12-x)*s+(area.center-z)*c
  const mx=area.halfWidth*Math.abs(c)+area.halfDepth*Math.abs(s)
  const mz=area.halfDepth*Math.abs(c)+area.halfWidth*Math.abs(s)
  const range=Math.hypot(eyeX,eyeZ), ux=eyeZ/range, uz=-eyeX/range
  let edge=Math.hypot(Math.max(0,Math.abs(x-12)-area.wall),Math.max(0,z-area.end))
  if(area.annex){
    const {left,right,end}=area.annex
    edge=Math.min(edge,Math.hypot(Math.max(0,left-x,x-right),Math.max(0,z-end)))
  }
  const seed=roll()
  const roofTint=[0x64475b,0x535575,0x454259,0x4d4562][Math.floor(seed*4)]
  const pick=list=>list[Math.floor(roll()*list.length)]
  const step=(a,b)=>a+(b-a)*roll()
  function box(x,y,z,w,h,d,dye){
    if(typeof dye!=='number')return batch.box(x,y,z,w,h,d,dye)
    block(x,z,y-h*.5,y+h*.5,w,d,dye)
    if(y-h*.5>-19.05){
      const l=x-w*.5,r=x+w*.5,b=z-d*.5,f=z+d*.5,u=y-h*.5
      batch.quad([l,u,b],[r,u,b],[r,u,f],[l,u,f],dye)
    }
  }

  function block(x,z,base,top,w,d,color,kind=0,w2=w,d2=d,mask=0){
    const front=z+d/2, back=z-d/2, left=x-w/2, right=x+w/2
    const f=z+d2/2, b=z-d2/2, l=x-w2/2, r=x+w2/2
    const a=[left,base,front], e=[right,base,front], i=[right,base,back], o=[left,base,back]
    const A=[l,top,f], E=[r,top,f], I=[r,top,b], O=[l,top,b]
    const floor=Math.max(1,Math.round((top-base)/(kind===MILL?4.03:3.38)))
    const tone=(seed+x*.057+z*.092+base*.021+7)%1
    const surface=span=>kind>0 ?
      {color,kind,glow:tone,ao:100*floor+Math.max(1,Math.round(span/pitch[kind]))}
      :{color,glow:seed}
    if(!(mask&1) && eyeZ>f-mz)batch.quad(a,e,E,A,surface(w))
    if(!(mask&2) && eyeX>r-mx)batch.quad(e,i,I,E,surface(d))
    if(!(mask&4) && eyeZ<b+mz)batch.quad(i,o,O,I,surface(w))
    if(!(mask&8) && eyeX<l+mx)batch.quad(o,a,A,O,surface(d))
    if(top<area.ceiling){
      const roof=w*d>160
      batch.quad(A,E,I,O,{color:roof?roofTint:color,glow:tone,ao:roof?-1:1})
    }
  }

  // Polygonal attics and glazed corners. Windows turn with each bay.
  function drum(x,z,b,t,w,d,color,kind=0,scale=1,sides=12){
    const p=(i,y,r)=>{
      const angle=(i+.5)*Math.PI*2/sides
      return [x+Math.sin(angle)*w*r*.5,y,z+Math.cos(angle)*d*r*.5]
    }
    const floors=Math.max(1,Math.round((t-b)/3.67))
    for(let i=0;i<sides;i++){
      const a=p(i,b,1), e=p(i+1,b,1), l=p(i,t,scale), r=p(i+1,t,scale)
      const span=Math.hypot(e[0]-a[0],e[2]-a[2])
      const count=kind?Math.max(1,Math.round(span/pitch[kind])):1
      batch.quad(a,e,r,l,{color,kind,glow:(seed+i*.217)%1,ao:100*floors+count})
      if(t<area.ceiling)batch.tri(l,r,[x,t,z],roofTint)
    }
  }

  function needle(x,z,b,t,w,color=iron,end=w){
    const dx=ux*w/2,dz=uz*w/2,ex=ux*end/2,ez=uz*end/2
    batch.quad([x-dx,b,z-dz],[x+dx,b,z+dz],[x+ex,t,z+ez],[x-ex,t,z-ez],color)
  }

  function bulb(x,z,y,w,h,color,power,pulse=false){
    needle(x,z,y,y+h,w,{color,kind:pulse?-2:-1,glow:seed,ao:power})
  }

  function mast(x,z,y,h,beacon=false){
    if(edge<127){
      const stripe=0x57516a
      box(x,y+h*.5,z,.182,h,.182,stripe)
      box(x,y+h*.14,z,.46,h*.28,.46,iron)
      box(x,y+h*.72,z,1.51,.158,.176,stripe)
      if(beacon)box(x,y+h,z,.4,.54,.4,{color:0xff5941,kind:-2,glow:seed,ao:2.21})
      return
    }
    const gauge=Math.max(.26,edge*.0014)
    needle(x,z,y,y+h,gauge*1.65,iron,gauge*.56)
    if(h>9){
      needle(x,z,y,y+.34*h,gauge*3.2,0x765567,gauge*2)
      for(const v of [.28,.34,.67]){
        needle(x,z,y+h*v,y+h*v+gauge*.58,gauge*3.6,0x5a415e)
      }
    }
    if(beacon)bulb(x,z,y+h,1.6*gauge,gauge*1.5,0xff433b,2.35,true)
  }

  function cistern(x,z,y){
    const h=step(3.2,5.4), r=step(1.64,2.25)
    const base=y+h, top=base+step(3.1,4.2)
    const close=edge<137
    if(close){
      for(const m of [-1,1])for(const n of [-1,1]){
        const a=[x+m*r*.69,y,z+n*r*.69]
        const b=[x+m*r*.58,base-.12,z+n*r*.58]
        batch.rod(a,b,.146,0x593b48,4,.131,false)
        const c=n<0?[2*x-b[0],b[1],b[2]]:[b[0],b[1],2*z-b[2]]
        batch.rod(a,c,.073,iron,3,.062,false)
      }
    }else for(const k of [-1,0,1]){
      const a=k*r*.72,b=k*r*.92,t=.083
      const v=(q,height)=>[x+q*ux,height,z+q*uz]
      batch.quad(v(b-t,y),v(b+t,y),v(a+t,base),v(a-t,base),iron)
      if(k)batch.quad(v(b-.047,y),v(b+.047,y),v(.047,base),v(-.047,base),iron)
    }
    const band=(b,t,r0,r1,dye,cap=false)=>batch.rod([x,b,z],[x,t,z],r0,dye,close?9:8,r1,cap)
    band(base-.25,base,r*1.13,r*1.13,iron,close)
    band(base,top,r,r,{color:pick(copings),glow:seed,ao:-2})
    band(top,top+r*.53,r*1.15,0,seed>.5?0x457478:iron)
    if(close)box(x,top+.6,z,.16,1.77,.16,0x7e6469)
  }

  function brickStack(x,z,y,h){
    batch.rod([x,y,z],[x,y+h,z],h*.089,0x864f55,7,h*.064,false)
    batch.rod([x,y+h,z],[x,y+h+.52,z],h*.08,0x524059,7)
  }

  return {block,box,drum,mast,bulb,needle,cistern,brickStack,range,edge,pick,step,roll,seed}
}
