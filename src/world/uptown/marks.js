import { locate } from './marks/layout.js'
import { press } from './marks/atlas.js'
import { billboard, playbill, print } from './marks/frames.js'
import { marquee } from './marks/marquees.js'

// Edges of the painted field. A hoist or a stair bay sometimes runs
// the full height of the building next to the sign.
const fields=[
  [0,14.8,20.8,3.4],
  [-2.82,19.7,21.8,2.4],
  [0,14.3,19.6,4.1],
  [2.25,17.5,28.6,3.2],
  [-2.69,19.6,23.2,3.5],
  [0,16.1,22.3,3.1]
]

function windowStrip(kit,f,offset,width,base,top) {
  if(top-base<2.8) return
  const x=f.x+offset*f.nz+.065*f.nx
  const z=f.z-offset*f.nx+.065*f.nz
  const {type,color}=f.r
  kit.wall({x,z,yaw:f.yaw,base,top,width,type,color,seed:f.seed,key:f.r.key})
}

function ghost(kit,f,uv,i) {
  const [x,w,h,cap]=fields[i]
  const top=f.r.top-cap, foot=top-h, edge=f.width*.5
  const wall={color:f.r.color,kind:f.r.type==='suite'?'sand':'brick'}
  const steel={kind:'iron',color:i%2?0x665161:0x553e4c}
  kit.face(f,Infinity,b=>{
    b.push(x,top-h*.5,0)
    print(b,uv,w,h,.044,{kind:wall.kind})
    b.pop()
  },'posters')
  const bottom=-14.18, strip=foot-1.1
  windowStrip(kit,f,x,w,bottom,strip)
  if(x) {
    const side=x<0?1:-1
    const margin=edge-w*.5+Math.abs(x)
    windowStrip(kit,f,side*(edge-margin*.5),margin-.64,bottom,f.r.top-1.35)
  }
  kit.face(f,Infinity,b=>{
    for(const end of [-1,1]) {
      b.box(x+end*(w*.5+.356),(f.r.top+bottom)*.5-.37,.074,
        .492,f.r.top-bottom-.74,.261,wall)
    }
    b.box(x,strip,.104,w+.84,.344,.303,wall)
    b.box(x,strip+.197,.166,w+1.114,.108,.392,steel)
  })
  kit.face(f,150,b=>{
    const pipe=x+(i%2?1:-1)*(w*.5+.326)
    const span=f.r.top-1.2-bottom
    b.box(pipe,bottom+span*.5,.26,.134,span,.14,steel)
    for(let j=0;j<7;j++) {
      b.box(pipe,bottom+(j+.5)*span/7,.266,.247,.112,.193,{kind:'zinc',color:0x917575})
    }
    for(const end of [-1,1]) {
      b.box(x+end*(w*.5+.356),f.r.top-1.47,.121,.694,.19,.366,wall)
    }
  })
}

export function marks(kit) {
  const sites=locate(kit.lots)
  const atlas=press(kit.ctx.low)
  kit.layer('posters',{map:atlas.map,shadow:false,alphaTest:.435})
  sites.rooftop.forEach((f,i)=>{
    if(f && f.r.board===f.dir) billboard(kit,f,atlas.rooftop[i],i)
  })
  sites.poster.forEach((f,i)=>{
    if(!f) return
    playbill(kit,f,atlas.poster[i],i)
    windowStrip(kit,f,0,f.width-.84,-14.18,i?-2.41:-9.41)
    windowStrip(kit,f,0,f.width-.84,(i?5:-5)+1.52*f.width,f.r.top-1.13)
  })
  sites.wall.forEach((f,i)=>{if(f) ghost(kit,f,atlas.wall[i],i)})
  sites.blade.forEach((f,i)=>{if(f) marquee(kit,f,atlas.blade[i],i)})
}
