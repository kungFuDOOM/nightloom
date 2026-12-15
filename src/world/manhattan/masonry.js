import * as THREE from 'three'
import { PAINT,ROOF,scaledUV } from './glass.js'

export function swatch(tone, finish=PAINT, light=0, side=light, seed=.45, power=1) {
  return {red:(tone>>>16&255)/255, green:(tone>>>8&255)/255, blue:(tone&255)/255,finish,light,side,seed,power}
}

// A convex course of masonry. Only the faces visible somewhere in the
// rooftop district are submitted. Sub-pixel trusses are strokes in 3-space.
export class District {
  constructor(island=false){
    this.island=island
    this.vertices=[]
    this.indices=[]
  }
  face(a,b,c,d,m,w=1,h=1,side=0){
    const [tx,ty]=scaledUV(m.finish,w,h,m.seed)
    const bounce=m.seed>.61&&a[0]>320 ? .55*m.side : m.light*.49
    const light=side===0?m.light:side>0?m.side:bounce
    const verts=this.vertices, i=verts.length/14
    function point(p,u,v){
      verts.push(...p,m.red,m.green,m.blue,m.finish,light,m.seed,m.power,u*tx,v*ty,u,v)
    }
    point(a,0,0);point(b,1,0);point(c,1,1);point(d,0,1)
    this.indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  roof(points,m){
    const v=this.vertices, i=v.length/14
    for(const p of points)v.push(...p,m.red,m.green,m.blue,ROOF,m.light,m.seed,1,0,0,0,0)
    for(let j=1;j+1<points.length;j++)this.indices.push(i,i+j,i+j+1)
  }
  draw(ctx,material,name){
    if(!this.vertices.length)return
    const geometry=new THREE.BufferGeometry()
    const buffer=new THREE.InterleavedBuffer(new Float32Array(this.vertices),14)
    for(const [attr,size,start] of [['position',3,0],['pigment',3,3],['design',4,6],['uv',2,10],['span',2,12]]){
      geometry.setAttribute(attr,new THREE.InterleavedBufferAttribute(buffer,size,start))
    }
    geometry.setIndex(this.indices)
    geometry.computeBoundingSphere()
    const city=new THREE.Mesh(geometry,material)
    city.name=name
    city.renderOrder=1
    ctx.scene.add(city)
    this.vertices=[];this.indices=[]
  }
}

export class Lot {
  constructor(block,x,z,yaw,seed){
    this.g=block
    this.x=x;this.z=z;this.c=Math.cos(yaw);this.s=Math.sin(yaw)
    this.lean=seed*.006-.003
    this.seed=seed
  }
  p(x,y,z){
    return [this.x+x*this.c+z*this.s+y*this.lean,y,this.z+z*this.c-x*this.s]
  }
  // Clipped corners catch fine, warm facets, especially on the towers.
  mass(w,d,start,end,m,x=0,z=0,notch=0,taper=1,tilt=0){
    w/=2;d/=2
    const n=Math.min(w*.95,d*.95,notch)
    const plan=n>0?
      [[-w+n,d],[w-n,d],[w,d-n],[w,-d+n],[w-n,-d],[-w+n,-d],[-w,-d+n],[-w,d-n]]:
      [[-w,d],[w,d],[w,-d],[-w,-d]]
    this.prism(plan,start,end,m,x,z,taper,tilt/w)
  }
  prism(plan,start,end,m,x=0,z=0,taper=1,slope=0){
    const floor=plan.map(([u,v])=>this.p(x+u,start,z+v))
    const top=plan.map(([u,v])=>this.p(x+u*taper,end+slope*u,z+v*taper))
    if(end<154 || this.g.island)this.g.roof(top,m)
    for(let i=0;i<floor.length;i++){
      const j=(i+1)%floor.length
      const a=floor[i],b=floor[j],c=top[j],d=top[i]
      const nx=a[2]-b[2],nz=b[0]-a[0],w=Math.hypot(nx,nz)
      const uz=plan[i][1]-plan[j][1]
      // Entire flight envelope, including camera lag.
      const limit=this.g.island ?
        nx*(nx>0?976:-956)+nz*(nz>0?1240:-1300) : w*383
      if(nx*a[0]+nz*a[2]<limit){
        const side=uz>.2*w?1:uz<-.2*w?-1:0
        this.g.face(a,b,c,d, m, w,end-start,side)
      }
    }
  }
  panel(x,y,z,w,h,m,skew=0){
    this.g.face(this.p(x-w/2,y,z),this.p(x+w/2,y,z),
      this.p(x+w/2+skew,y+h,z),this.p(x-w/2+skew,y+h,z),m,w,h)
  }
  stroke(from,to,r,m,tip=r){
    const a=this.p(...from),b=this.p(...to)
    // Expand around the projected segment to keep an oblique line legible.
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
    const i=dy*a[2]-dz*a[1],j=dz*a[0]-dx*a[2],k=dx*a[1]-dy*a[0]
    const length=2*(Math.hypot(i,j,k)||1)
    const q=(p,w)=>[p[0]+w*i/length,p[1]+w*j/length,p[2]+w*k/length]
    this.g.face(q(a,r),q(b,tip),q(b,-tip),q(a,-r),m)
  }
}
