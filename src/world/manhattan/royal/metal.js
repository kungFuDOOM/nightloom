import {surfaceOffset} from '../../../render/offset.js'
import { bays } from '../../borough/fronts.js'
import { glaze } from '../haze.js'

export const ink = {color:0x322d47,kind:'iron',ao:.8}
export const copper = {color:0xa76952,kind:'iron'}
export const brass = {color:0xefaa66,kind:'zinc'}
export const bone = {color:0xe2bca6,kind:'stone'}
export const tin = {color:0xb4b2c2,kind:'zinc'}
export const seal = {color:0x495269,kind:'iron'}
export const flame = {color:0xffb76c,glow:1.23}
export const honey = {color:0xff9965,glow:-1.14}
export const coral = {color:0xff7465,glow:.79}
export const red = {color:0xff4929,glow:2.1}
export const blue = {color:0x60eefc,glow:1.34}
export const plain = {shop:false,trim:false,roof:false,ledge:false,mural:false}
export const both = [-1,1]

// Thin lips need to read across the river without overexposing the lead
// and the stained glass next to them. Use the skyline wash at a distance
// and the same metal as the street furniture when close enough to touch.
const caps=/* glsl */`
vec3 acrossTheWater(){
  vec3 normal=normalize(vForm);
  float seed=fract(dot(vTint,vec3(2.17,1.94,1.19)));
  float amber=smoothstep(.084,.51,vTint.r-vTint.b);
  float sunSide=smoothstep(.18,.99,normal.x+.26*normal.y);
  float heat=vSurface.y<0.?-vSurface.y*mix(.35,1.,night):vSurface.y;
  float light=.018+.071*amber+.526*sunSide+.044*max(.0,normal.y);
  float finish=-1.;
  float power=1.;
  vec3 pigment=vec3(.093,.052,.149)+vTint*vec3(.373,.336,.478);
  if(vSurface.x==8.) {
    pigment=vec3(.103,.078,.22);
    light*=.16;
  } else if(heat>.89) {
    finish=heat>2.?-3.:-2.;
    power=min(1.96,heat*.98);
    pigment=vTint;
  } else {
    // Bronze responds first on the corners. The stainless steel ribs
    // across the radio hall stay cool until their faces turn to the sun.
    light+=heat*(.35+.17*amber);
    pigment+=vec3(.106,.057,.04)*heat;
  }
  return windowInk(vPoint,pigment,vec4(finish,light,seed,power),vec4(.5));
}
`

export function crownMaterial(ctx) {
  const material=ctx.material({name:'Crown metalwork'})
  if(material.uniforms.strokeSheet)glaze(ctx,material,caps)
  Object.assign(material,surfaceOffset(ctx,0,1))
  return material
}

export function metalwork(p,f,draw) {
  if(f) p.face(f,Infinity,draw,'crown')
  else p.draw(Infinity,draw,'crown')
}

export function point(f,x,z) {
  return [f.x+x*f.nz+z*f.nx,f.z-x*f.nx+z*f.nz]
}

export function place(p,f,x,y,z,w,h,d,options) {
  const [u,v] = point(f,x,z)
  p.solid(u,y,v,w,h,d,{yaw:f.yaw,...options})
}

// A chamfered return and the cover sheet on the same setting-out line.
// The vertical arris is bevelled even when seen from the far bank.
export function flute(b,x,lo,hi,z,w,d,edge,face=edge) {
  const l=x-.5*w,r=x+.5*w
  const e=Math.min(.2*w,d*.65,.115)
  const a=[l,lo,z], c=[l+e,lo,z+d], k=[r-e,lo,z+d], j=[r,lo,z]
  const A=[l,hi,z], C=[l+e,hi,z+d], K=[r-e,hi,z+d], J=[r,hi,z]
  b.quad(a,c,C,A,edge)
  b.quad(c,k,K,C,face)
  b.quad(k,j,J,K,edge)
  b.quad(C,K,J,A,edge)
  b.quad(a,j,k,c,edge)
}

export function panel(b,x,y,z,w,h,style,uv) {
  const l=x-w*.5,r=x+w*.5,a=y-h*.5,c=y+h*.5
  b.quad([l,a,z],[r,a,z],[r,c,z],[l,c,z],style,uv)
}

export function inset(b,x,y,z,w,d,style) {
  const l=x-w*.5,r=x+w*.5,a=z-d*.5,c=z+d*.5
  b.quad([l,y,c],[r,y,c],[r,y,a],[l,y,a],style)
}

export function slab(p,w,d,base,top,cut,type,color,yaw=0) {
  // Carry the metalwork and window pattern through every setback.
  const familySeed=p.k===6?1928:p.k===13?1938:1971
  return p.mass(47-w/2,36-d/2,47+w/2,36+d/2,top,type,color,
    {...plain,base,cut,yaw,familySeed,ledge:true})
}

// Obtain the exact window module from the same plan that shades the facade.
// Dress several floors together. Place the most pronounced vertical ribs
// next to the returns, leaving the windows clear between them.
export function piers(p,m,side,front,lit=false,glint=null) {
  const {base:y,top:t}=m
  for (const f of m.faces) {
    if (f.width<7.4) continue
    const count=Math.max(2,Math.round(f.width/5.8))
    f.cols=count*2
    const {w,h,rows}=bays(f)
    const step=w*2, r=f.width/2
    const end=t-.47
    const ww=glint?1.72:lit?1.23:.74
    p.face(f,lit?Infinity:205,b=>{
      for (let i=1;i<count;i++) {
        const x=i*step-r
        const litFace=glint && (i%3!==0 || f.nx>.9)
        flute(b,x,y,end,-.04,ww,lit?.33:.22,side,litFace?glint:front)
      }
    },lit?'crown':'solid')
    p.face(f,135,b=>{
      if(f.hidden)return
      panel(b,0,end-.2,.112,f.width,.31,side)
      for (let i=1;i<count;i++) {
        const x=i*step-r, e=Math.abs(i*2-count)
        const a=lit?.32:.21
        panel(b,x,(end+y)*.5,a,ww*.26,end-y,side)
        const low=end-Math.min(h*(e<3?1.14:.57),end-y-.25)
        panel(b,x,(end+low)*.5,a+.06,ww*.42,end-low,side)
        if(lit) panel(b,x,(low+end)*.5,a+.119,ww*.22,end-low-.22,honey)
      }
      // A recessed shadow course under the coping. A doubled stringer
      // at the service floors divides the large lower office elevations.
      const floors=Math.round(rows/7)
      for(let i=1;i<floors;i++){
        const level=y+Math.round(rows*i/floors)*h
        panel(b,0,level-.02,.088,2*r,.38,side)
        panel(b,0,level+.12,.13,2*r,.087,front)
      }
    })
    p.face(f,56,b=>{
      if(f.hidden)return
      for (let i=1;i<count;i++) {
        const x=i*step-r, z=lit?.308:.196
        for(const d of both){
          panel(b,x+d*ww*.179,(y+end)*.5,z,ww*.055,end-y,brass)
          if(lit)panel(b,x+d*ww*.57,(y+end)*.5,.016,.054,end-y,ink)
        }
      }
    })
  }
}

// A riveted parapet with wide gaps at the corners. Landings are always
// on the roof, with the same clearances as the visible rail.
export function parapet(p,f,x,y,w,metal=seal,high=1.04) {
  const z=-.27
  place(p,f,x,y+high*.5,z,w,high,.14,{grip:false})
  p.face(f,160,b=>{
    b.box(x,y+.085,z,w,.17,.27,metal)
    b.box(x,y+high-.045,z,w,.09,.137,metal)
    const n=Math.ceil(w/2.7)
    for(let i=0;i<=n;i++){
      const u=x+(i/n-.5)*(w-.12)
      const a=[u-.052,y,z+.04],c=[u+.052,y,z+.04],e=[u,y,z-.057]
      const A=[u-.052,y+high,z+.04],C=[u+.052,y+high,z+.04],E=[u,y+high,z-.057]
      b.quad(a,c,C,A,metal)
      b.quad(c,e,E,C,metal)
      b.quad(e,a,A,E,metal)
    }
  })
  p.face(f,70,b=>{
    for(let i=1;i<4;i++) {
      const level=y+.11+(high-.15)*i/4
      panel(b,x,level,z,w,.031,metal)
      inset(b,x,level,z,w,.031,metal)
    }
    inset(b,x,y+high+.006,z,w,.15,brass)
  })
}

// Segments share successive shoulders. The radiused collision cores
// follow the diminishing diameter up to the landing on the beacon.
export function mast(p,x,z,rings,lens=red) {
  for(let i=1;i<rings.length;i++){
    const [y,r]=rings[i-1], [t,s]=rings[i]
    const count=Math.max(1,Math.ceil(Math.abs(r-s)/.26))
    for(let j=0;j<count;j++){
      const u=(j+.5)/count,a=r+u*(s-r)
      p.solid(x,y+u*(t-y),z,2*a,(t-y)/count,2*a,{r:a})
    }
  }
  const [base,r]=rings[0], [top]=rings[rings.length-1]
  const cap=rings[rings.length-1][1]
  p.solid(x,top-.07,z,1.72,1.5,1.72,{r:.86})
  metalwork(p,null,b=>{
    for(let i=1;i<rings.length;i++){
      const [y,r,m]=rings[i-1], [t,s]=rings[i]
      b.rod([x,y,z],[x,t,z],r,m,8,s,false)
    }
    b.rod([x,top-.82,z],[x,top+.68,z],.86,lens,8)
    b.rod([x,top-1.44,z],[x,top-.81,z],cap+.11,brass,8,cap+.23,false)
  })
  p.draw(155,b=>{
    for(let i=1;i<rings.length;i++){
      const [y,r]=rings[i-1], [t,s]=rings[i]
      const n=Math.ceil((t-y)/4.8)
      for(let j=0;j<n;j++){
        const u=j/n,e=y+u*(t-y),a=r+(s-r)*u
        b.rod([x,e,z],[x,e+.21,z],a+.13,j%2?tin:copper,8)
      }
    }
    b.rod([x,base,z],[x,base+.42,z],r+.23,ink,10)
  })
  p.draw(63,b=>{
    for(let i=1;i<rings.length;i++){
      const [y,r]=rings[i-1], [t,s]=rings[i]
      for(const u of both){
        b.rod([x+u*.12,y,z+r],[x+u*.12,t,z+s],.033,u>0?brass:ink,5,.033,false)
      }
      for(let j=y+.37;j<t;j+=.44){
        const v=r+(s-r)*(j-y)/(t-y)
        panel(b,x,j,z+v+.054,.55,.04,seal)
        inset(b,x,j,z+v+.054,.55,.068,seal)
      }
    }
  })
}
