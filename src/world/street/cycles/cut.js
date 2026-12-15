import {BufferAttribute,BufferGeometry,DataUtils,Float16BufferAttribute,Vector3} from 'three'
import {tile} from './print.js'

// +X forward, +Z drive side. Parts are drawn in their joint's coordinates.
export const frame=0,rear=1,front=2,drive=3,bars=4,coat=5,head=6,scarf=7
export const thigh=side=>side<0?8:13
export const pedal=18,ponytail=19,lids=20,texels=76,dyes=65
export const sides=[-1,1], radius=.341, axle=.537, crankX=-.082, crankY=.295, throwR=.166
export const dye=1, lining=2, denim=3, leather=4, skin=5, hair=6, cap=7, enamel=8, pack=9
export const ink=0x201d2c, dark=0x392e3e, iron=0x4a4957, chrome=0xb3c6c5, reflective=0xf7e4bb
const tau=2*Math.PI, v=([x,y,z])=>new Vector3(x,y,z)
const along=new Vector3(),across=new Vector3(),normal=new Vector3()
const white=tile('blank',.5,.5)

export class Cut {
  constructor(){
    this.pos=[];this.norm=[];this.rgb=[];this.uv=[];this.finish=[];this.rig=[];this.index=[]
  }
  geometry(){
    const g=new BufferGeometry()
    // Every bind point lies within two metres of the joint. Preserve
    // world-space precision for the moving transforms in the pose strip.
    g.setAttribute('position',new Float16BufferAttribute(Uint16Array.from(this.pos,DataUtils.toHalfFloat),3))
    g.setAttribute('normal',new BufferAttribute(new Int8Array(this.norm),3,true))
    g.setAttribute('color',new BufferAttribute(new Uint8Array(this.rgb),3,true))
    g.setAttribute('uv',new BufferAttribute(new Uint16Array(this.uv),2,true))
    g.setAttribute('surface',new Float16BufferAttribute(new Uint16Array(this.finish),3))
    g.setAttribute('rig',new BufferAttribute(new Uint8Array(this.rig),3))
    return g
  }
  vertex(p,n,c,b,uv=white,ao=1,k=9,glow=0){
    const hue=c<16?c:0
    if(hue)c=0xffffff
    this.rig.push(this.id,b,hue)
    this.pos.push(p.x,p.y,p.z)
    this.norm.push(Math.round(n.x*127),Math.round(n.y*127),Math.round(n.z*127))
    this.rgb.push(c>>16,c>>8&255,c&255)
    this.uv.push(Math.round(uv[0]*65535),Math.round(uv[1]*65535))
    this.finish.push(DataUtils.toHalfFloat(k),DataUtils.toHalfFloat(glow),DataUtils.toHalfFloat(ao))
  }
  patch(b,c,points,tex,k,glow,ao){
    const p=points.map(v),i=this.pos.length/3
    normal.crossVectors(along.subVectors(p[1],p[0]),across.subVectors(p[p.length-1],p[0])).normalize()
    for(let j=0;j<p.length;j++){
      const st=tex?tile(tex,j===1||j===2?1:0,j>=2?1:0):white
      this.vertex(p[j],normal,c,b,st,ao,k,glow)
    }
    this.index.push(i,i+1,i+2)
    if(points.length===4)this.index.push(i,i+2,i+3)
  }
  box(b,c,x,y,z,w,h,d,k=4,glow=0){
    const l=x-w/2,r=x+w/2,a=y-h/2,e=y+h/2,p=z-d/2,q=z+d/2
    const A=[l,a,p],B=[r,a,p],C=[r,a,q],D=[l,a,q]
    const E=[l,e,p],F=[r,e,p],G=[r,e,q],H=[l,e,q]
    this.patch(b,c,[D,C,G,H],null,k,glow)
    this.patch(b,c,[B,A,E,F],null,k,glow)
    this.patch(b,c,[A,D,H,E],null,k,glow)
    this.patch(b,c,[C,B,F,G],null,k,glow)
    this.patch(b,c,[H,G,F,E],null,k,glow)
    this.patch(b,c,[A,B,C,D],null,k,glow,.7)
  }
  // Horizontal sections with a slope across each one, useful for the
  // tilt of a brow, high waist or sweep of a trouser cuff.
  loft(b,c,n,rows,{bottom=false,top=false,k=9,tex,glow=0,shape}={}){
    const grid=rows.map(([y,x,rx,rz,z=0,shade=1,tilt=0],i)=>{
      const ring=[]
      for(let j=0;j<n;j++){
        const a=j*tau/n+Math.PI,u=Math.cos(a),w=Math.sin(a)
        const p=new Vector3(x+rx*u,y+u*tilt,z+rz*w)
        p.ao=shade
        if(shape)shape(p,i,u,w)
        ring.push(p)
      }
      return ring
    })
    const m=rows.length-1,num=tex?n+1:n
    for(let i=0;i<=m;i++){
      const start=this.pos.length/3
      for(let j=0;j<num;j++){
        const point=grid[i][j%n]
        const q=grid[Math.min(m,i+1)][j%n],r=grid[Math.max(0,i-1)][j%n]
        const f=grid[i][(j+1)%n],h=grid[i][(j+n-1)%n]
        normal.crossVectors(along.subVectors(q,r),across.subVectors(f,h)).normalize()
        const st=tex?tile(tex,j/n,i/m):white
        this.vertex(point,normal,c,b,st,point.ao,k,glow)
        if(i===m||j===n)continue
        const a=start+j,d=start+(j+1)%num
        this.index.push(a,a+num,d+num,a,d+num,d)
      }
      if(i===m&&top||!i&&bottom)for(let j=1;j<n-1;j++){
        this.index.push(start,start+j+(i?1:0),start+j+(i?0:1))
      }
    }
  }
  oval(b,c,x,y,z,w,h,d,n=6,k=9){
    this.loft(b,c,n,[
      [y-h,x,w*.24,d*.24,z,.78],[y-h*.13,x,w,d,z],
      [y+h*.51,x,w*.83,d*.86,z],[y+h,x,w*.27,d*.27,z]
    ],{top:true,bottom:true,k})
  }
  tube(b,c,start,end,r,n=5,r2=r,k=4,closed=false){
    const a=v(start),d=v(end),y=d.clone().sub(a).normalize()
    const x=new Vector3().crossVectors(y,Math.abs(y.z)<.94?new Vector3(0,0,1):new Vector3(0,1,0)).normalize()
    const z=new Vector3().crossVectors(x,y),point=new Vector3()
    const first=this.pos.length/3
    for(let i=0;i<n;i++){
      normal.copy(x).multiplyScalar(Math.cos(i*tau/n)).addScaledVector(z,Math.sin(i*tau/n))
      this.vertex(point.copy(a).addScaledVector(normal,r),normal,c,b,white,1,k)
      this.vertex(point.copy(d).addScaledVector(normal,r2),normal,c,b,white,1,k)
      const p=first+2*i,q=first+2*((i+1)%n)
      this.index.push(p,p+1,q+1,p,q+1,q)
      if(closed&&i>0&&i<n-1)this.index.push(first,p,q,first+1,q+1,p+1)
    }
  }
}
