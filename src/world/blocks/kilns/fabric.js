import {Batch,rng} from '../../batch.js'
import {FrontSide} from 'three'

export const iron = {kind:'iron',color:0x37405a}
export const oxide = {kind:'iron',color:0x588087}
export const bronze = {kind:'zinc',color:0xbe8464}
export const shadow = {kind:'iron',color:0x2e263d}
export const brass = {kind:'zinc',color:0xe3b782}
export const lime = {kind:'stone',color:0xc19a85}
export const basalt = {kind:'stone',color:0x625467}
export const tar = {kind:'tar',color:0x574f66}
export const led = {kind:'light',color:0xffc07e,glow:1.48}
export const brick = color => ({kind:'brick',color})
export const stone = color => ({kind:'stone',color})
export const ground = -19.2
export const both = [-1,1]

export function flat(b,x,y,z,w,h,c,uv) {
  const l=x-w/2, r=x+w/2
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],c,uv)
}

// A fluted pier against a wall only needs its three exposed planes.
export function pier(b,x,base,top,w,lip,c) {
  const l=x-w/2,r=x+w/2
  flat(b,x,base,lip,w,top-base,c)
  b.quad([l,base,0],[l,base,lip],[l,top,lip],[l,top,0],c)
  b.quad([r,base,lip],[r,base,0],[r,top,0],[r,top,lip],c)
}

// A moulding section specified from bottom to top, mitered at the corners.
export function eave(b,w,y,section) {
  for(let i=1;i<section.length;i++){
    const [a,u]=section[i-1], [h,v,c]=section[i]
    b.quad([-w/2-u,y+a,u],[w/2+u,y+a,u],[w/2+v,y+h,v],[-w/2-v,y+h,v],c)
  }
}

// Local +Z faces the street. Floor heights always remain in world coordinates.
export function block(ctx, atlas, signs, seed, matte, washed) {
  const b=new Batch(), g=new Batch(), p=new Batch(), random=rng(seed)
  const near=[], middle=[], wear=rng(seed+1)
  const parts=[], windows=[]
  // Cull by facade in the narrow streets. Share one batch between all the
  // faces, but separate a street section from the roof in the index buffer.
  function split(){
    if(b.indexCount-(parts.at(-1)??0)>=420)parts.push(b.indexCount)
    if(g.indexCount-(windows.at(-1)??0)>=66)windows.push(g.indexCount)
  }
  const detail=(fn,mid=false)=>(mid?middle:near).push(fn)
  function build(name,watch) {
    const farCount=b.indexCount
    split()
    for(const fn of middle){fn(); split()}
    const midCount=b.indexCount
    for(const fn of near){fn(); split()}
    const mesh=b.build(ctx,{name,side:FrontSide})
    watch?.(mesh,[[155,midCount],[265,farCount]],parts)
    const glass=g.build(ctx,{name:name+' · sashes',map:atlas.map,side:FrontSide,shadow:false})
    watch?.(glass,[],windows)
    p.build(ctx,{name:name+' · paint',map:signs.map,side:FrontSide,shadow:false})
  }
  function pane(x,y,z,w,h,shape='steel',state,tint) {
    const u=random()
    const {style,uv}=atlas.pane(shape,state??(u<.09?'bright':u<.33?'soft':'dark'),random()*1e8|0,random()<.5)
    if(tint&&style.color?.length===3)style.color=style.color.map((v,i)=>v*tint[i])
    flat(g,x,y,z,w,h,style,uv)
  }
  function decal(which,x,y,z,w,h,c=0xffffff) {
    flat(p,x,y,z,w,h,c,signs[which])
  }
  function panel(which,a,b,c,d,color,back) {
    const uv=signs[which]
    p.quad(a,b,c,d,color,uv)
    if(back)p.quad(d,c,b,a,back,uv?.slice().reverse())
  }
  function mass(x,z,w,d,top,color,base=ground,cap=0) {
    const h=top-base, y=base+h/2
    ctx.solid(x,y-cap/2,z,w,h-cap,d)
    if(matte&&(color.kind==='brick'||color.kind==='stone')) {
      const a=x-w/2, r=x+w/2, u=z-d/2, v=z+d/2
      const face=(l,z,r,t)=>matte.quad([l,base,z],[r,base,t],[r,top,t],[l,top,z],color,
        washed.tiles[color.kind==='stone'?5:Math.floor(wear()*5)])
      face(a,v,r,v)
      face(r,v,r,u)
      face(r,u,a,u)
      face(a,u,a,v)
      matte.quad([a,top,v],[r,top,v],[r,top,u],[a,top,u],color,washed.tiles[6])
    } else b.box(x,y,z,w,h,d,color)
    return {x,z,w,d,base,top}
  }
  function band(R,y,h,lip,c) {
    b.box(R.x,y,R.z,R.w+2*lip,h,R.d+2*lip,c)
  }
  function turn(x,z,yaw,draw) {
    for(const group of [b,g,p])group.push(x,0,z,yaw)
    draw()
    for(const group of [b,g,p])group.pop()
  }
  function faces({x,z,w,d},paint) {
    split()
    const entries=[['S',x,z+d/2,w,0],['E',x+w/2,z,d,Math.PI/2],
      ['N',x,z-d/2,w,Math.PI],['W',x-w/2,z,d,-Math.PI/2]]
    for (const [dir,cx,cz,width,yaw] of entries) {
      for (const group of [b,g,p]) group.push(cx,0,cz,yaw)
      const s=Math.sin(yaw), c=Math.cos(yaw)
      const solid=(u,y,v,du,h,dv,opt={})=>ctx.solid(cx+u*c+v*s,y,cz-u*s+v*c,du,h,dv,{yaw,...opt})
      // Small cornice pieces can disappear at a distance without changing
      // the large silhouette or casting a different shadow map.
      const trim=(fn,mid=true)=>detail(()=>{
        b.push(cx,0,cz,yaw)
        fn()
        b.pop()
      },mid)
      paint(width,dir,solid,trim)
      for (const group of [b,g,p]) group.pop()
      split()
    }
  }
  function roof(R,masonry,cap=lime) {
    const {w,d,x,z,top:y}=R
    band(R,y-.24,.38,.2,masonry)
    band(R,y-.037,.115,.29,cap)
    if(matte) {
      const a=x-w/2+.14, r=x+w/2-.14, u=z-d/2+.14, v=z+d/2-.14, t=y+.058
      matte.quad([a,t,v],[r,t,v],[r,t,u],[a,t,u],tar,washed.tiles[wear()<.5?6:7])
    } else b.box(x,y+.029,z,w-.3,.058,d-.3,tar)
    for (const i of both) {
      b.box(x+i*(w/2-.11),y+.22,z,.27,.46,d,masonry)
      b.box(x+i*(w/2-.11),y+.48,z,.35,.095,d+.14,cap)
      b.box(x,y+.22,z+i*(d/2-.11),w-.45,.46,.27,masonry)
      b.box(x,y+.48,z+i*(d/2-.11),w-.57,.095,.35,cap)
    }
  }
  return {ctx,b,pane,decal,panel,faces,mass,band,roof,build,random,detail,turn}
}

export function service({b,pane,decal},x,y,w,label) {
  b.box(x,y+1.31,.095,w,2.62,.19,shadow)
  for (const i of both) {
    const u=x+i*w*.235
    b.box(u,y+1.23,.19,w*.45,2.42,.05,oxide)
    pane(u,y+1.16,.221,w*.35,1.08,'steel','dark')
    b.box(x+i*.146,y+1.03,.275,.043,.38,.085,brass)
  }
  if(label)decal(label,x,y+2.83,.16,1.47,.45)
  b.box(x,y+3.54,.26,1.22,.21,.5,iron)
  b.box(x,y+3.48,.465,1.1,.116,.15,led)
}

export function freight({b,decal},x,w,index) {
  const bottom=-19.08
  b.box(x,bottom+1.83,.094,w+.28,3.8,.225,shadow)
  const color=index%2?0xe8aeaa:0xa2bfd8
  decal('shutter',x,bottom,.247,w,3.58,{kind:'paint',color})
  b.box(x,bottom+3.72,.24,w+.34,.3,.51,iron)
  b.box(x,bottom+.095,.27,w,.17,.15,iron)
  for (const i of both) {
    pier(b,x+i*w/2,bottom,bottom+3.6,.104,.321,iron)
    flat(b,x+i*.51,bottom+.61,.316,.29,.073,bronze)
  }
  if(index!=null)decal('bay'+index,x,bottom+2.32,.299,1.25,.79)
}

export function headhouse(K,x,z,y,w,d,c) {
  const {b,mass,faces,roof,pane}=K
  const R=mass(x,z,w,d,y+4,c,y)
  roof(R,iron,oxide)
  faces(R,(width,dir)=>{
    if(dir==='E') service(K,0,y,1.97)
    else if(dir==='N'||dir==='S') {
      pane(-width*.16,y+1.3,.064,width*.4,1.8)
      b.box(-width*.16,y+1.28,.074,width*.46,.115,.24,basalt)
      b.box(width*.28,y+1.05,.12,.77,1.23,.3,iron)
      for(let i=0;i<7;i++) b.box(width*.28,y+.69+i*.11,.288,.66,.05,.045,oxide)
    }
  })
  for(const i of both) {
    const a=x+i*.58
    b.rod([a,y+4,z],[a,y+5.18,z],.24,iron,8)
    b.rod([a,y+5,z],[a,y+5.32,z],.41,oxide,10,.29)
  }
}
