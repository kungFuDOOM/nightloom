import { Vector3 } from 'three'
import { texel } from './print.js'

export const pelvis=0, chest=1, face=2, luggage=15
export const thigh=s=>s>0?3:6
export const shoulder=s=>s>0?9:12
export const hipY=.981, shoulderY=1.414, elbowY=1.09, wristY=.809, ankleY=.091
export const pi=Math.PI, tau=2*pi
export const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x))
export const blend=(a,b,t)=>[a,b,clamp(t)]
export const torso=y=>blend(pelvis,chest,(y-.978)/.313)

// Static vertex layout shared by the two close ranges. Every vertex blends
// at most two joints. A dye of zero keeps its local hand-painted colour.
export const stride=18
// These vertices stay in metre-scale bind space. The matrix texture keeps
// world translations in full precision, even at the far end of the city.
export const VertexArray=typeof Float16Array==='function'?Float16Array:Float32Array
export const attributes=[
  ['position',3,0],['normal',3,3],['uv',2,6],['color',3,8],['surface',3,11],['stitch',4,14]
]
const blank=texel('white',.5,.5)
const along=new Vector3(), across=new Vector3(), normal=new Vector3()
const cross=(a,b,c,d)=>normal.crossVectors(along.subVectors(b,a),across.subVectors(d,c)).normalize()
const point=p=>new Vector3(...p)

export class Pattern {
  constructor(near) {
    this.near=near
    this.vertices=new Float32Array((near?4352:768)*stride)
    this.index=new Uint16Array((near?5376:768)*3)
    this.count=0
    this.size=0
    this.origin=null
  }
  finish() {
    return {data:new VertexArray(this.vertices.subarray(0,this.count*stride)),index:this.index.slice(0,this.size)}
  }
  triangle(a,b,c){
    if(this.size>=this.index.length){
      const larger=new Uint16Array(this.index.length*2)
      larger.set(this.index)
      this.index=larger
    }
    this.index[this.size++]=a
    this.index[this.size++]=b
    this.index[this.size++]=c
  }
  add(p,n,uv,dye,joint,ao,kind=9,glow=0) {
    if(typeof joint==='function')joint=joint(p.y,p.x,p.z)
    const a=joint[0]??joint,b=joint[1]??a,t=joint[2]??0
    const color=dye<16?0xffffff:dye, paint=dye<16?dye:0
    if(this.origin){
      const o=this.origin
      p=new Vector3(p.x*o.sx+o.x,p.y*o.sy+o.y,p.z*o.sz+o.z)
    }
    let i=this.count++*stride
    if(i>=this.vertices.length){
      const larger=new Float32Array(this.vertices.length*2)
      larger.set(this.vertices)
      this.vertices=larger
    }
    const data=this.vertices
    data[i++]=p.x;data[i++]=p.y;data[i++]=p.z
    data[i++]=n.x;data[i++]=n.y;data[i++]=n.z
    data[i++]=uv[0];data[i++]=uv[1]
    data[i++]=((color>>16)&255)/255
    data[i++]=((color>>8)&255)/255
    data[i++]=(color&255)/255
    data[i++]=kind;data[i++]=glow;data[i++]=ao
    data[i++]=a;data[i++]=b;data[i++]=t;data[i]=paint
  }

  // Dressmaker's horizontal sections [height, half-width, half-depth,
  // forward, across, value]. Move individual seams for the cloth folds.
  loft(dye,joint,sides,rows,opt={}){
    const {tile,shape,uv,kind,glow}=opt
    const grid=[],last=rows.length-1
    for(let i=0;i<=last;i++){
      const [y,w,d=w,z=0,x=0,shade=1]=rows[i]
      const ring=grid[i]=[]
      for(let j=0;j<sides;j++){
        const a=tau*j/sides-pi, s=Math.sin(a),c=Math.cos(a)
        const p=new Vector3(x+s*w,y,z+c*d)
        p.shade=shade
        if(shape)shape(p,i,s,c,a)
        ring.push(p)
      }
    }
    const cap=(i,sign)=>{
      const first=this.count
      normal.set(0,sign,0)
      for(let j=0;j<sides;j++){
        const p=grid[i][j], a=tau*j/sides
        const st=tile==='hair'?texel(tile,.5+.434*Math.sin(a),.5+.422*Math.cos(a)):
          uv?uv(p,.5,sign>0?1:0):blank
        this.add(p,normal,st,dye,joint,p.shade*.86,kind,glow)
      }
      for(let j=2;j<sides;j++){
        this.triangle(first,first+j-(sign>0?1:0),first+j-(sign<0?1:0))
      }
    }
    if(opt.bottom!==false)cap(0,-1)
    const first=this.count
    for(let i=0;i<=last;i++){
      for(let j=0;j<=sides;j++){
        const p=grid[i][j%sides]
        const a=grid[i][(j-1+sides)%sides],b=grid[i][(j+1)%sides]
        const down=grid[Math.max(0,i-1)][j%sides],up=grid[Math.min(i+1,last)][j%sides]
        const n=cross(a,b,down,up)
        if(p.fit)n.lerp(p.fit.normal,p.fit.weight).normalize()
        if(opt.facing)p.normal=n.clone()
        const u=j/sides, v=(rows[i][0]-rows[0][0])/(rows[last][0]-rows[0][0])
        const st=tile===undefined?blank:uv?uv(p,u,v):texel(tile,u,v)
        this.add(p,n,st,p.dye??dye,joint,p.shade,kind,glow)
        if(i===last||j===sides)continue
        const k=first+i*(sides+1)+j, h=k+sides+1
        this.triangle(k,k+1,h+1)
        this.triangle(k,h+1,h)
      }
    }
    if(opt.top!==false)cap(last,1)
    return grid
  }
  oval(dye,joint,x,y,z,w,h,d,n=8,r=4,opt={}) {
    const rows=[]
    for(let i=0;i<=r;i++){
      const a=(i/r-.5)*pi, t=Math.max(.032,Math.cos(a))
      rows.push([y+Math.sin(a)*h,t*w,t*d,z,x,i===0?.77:1])
    }
    this.loft(dye,joint,n,rows,{top:false,bottom:false,...opt})
  }
  patch(dye,joint,points,tile,ao=1,kind=9,glow=0) {
    const k=this.count, p=points.map(point)
    const n=cross(p[0],p[1],p[0],p[p.length-1])
    for(let j=0;j<p.length;j++){
      const u=j===1||j===2?1:0, v=j>=2?1:0
      const st=Array.isArray(tile)?texel(tile[0],tile[u+1],tile[v+3]??v):tile?texel(tile,u,v):blank
      const fitted=points[j].normal
      const direction=fitted&&fitted.dot(n)<0?along.copy(fitted).negate():fitted
      this.add(p[j],direction??n,st,dye,joint,ao,kind,glow)
    }
    this.triangle(k,k+1,k+2)
    if(p.length===4)this.triangle(k,k+2,k+3)
  }
  // Bent ties, edge piping, straps and wire frames.
  ribbon(dye,joint,points,dir,kind=9) {
    for(let j=1;j<points.length;j++){
      const edge=(p,s)=>[p[0]+dir[0]*s,p[1]+dir[1]*s,p[2]+dir[2]*s]
      const a=points[j-1], b=points[j]
      this.patch(dye,joint,[edge(a,-1),edge(a,1),edge(b,1),edge(b,-1)],null,1,kind)
    }
  }
}
