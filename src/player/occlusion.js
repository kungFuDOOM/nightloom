import { BufferAttribute } from 'three'

// Approximate ambient visibility once, on the assembled costume. The table
// stores a thin shell in bind space, including layers hidden from the camera.
// A summed volume gives constant-time box queries at two different scales.
export function cavities(geometry) {
  const density=107, wide=174, high=237, deep=88
  const stride=wide*high
  const volume=new Int32Array(stride*deep)
  const P=geometry.attributes.position.array
  const N=geometry.attributes.normal.array
  const indices=geometry.index.array
  const vertices=new Float32Array(P.length)
  for(let i=0;i<P.length;i+=3) {
    vertices[i]=P[i]*density+wide*.5
    vertices[i+1]=P[i+1]*density+15
    vertices[i+2]=P[i+2]*density+deep*.5
  }
  for(let i=0;i<indices.length;i+=3) {
    const a=3*indices[i], b=3*indices[i+1], c=3*indices[i+2]
    const x=vertices[a], y=vertices[a+1], z=vertices[a+2]
    const u=vertices[b]-x, v=vertices[b+1]-y, w=vertices[b+2]-z
    const j=vertices[c]-x, k=vertices[c+1]-y, l=vertices[c+2]-z
    const steps=Math.ceil(1.36*Math.sqrt(Math.max(u*u+v*v+w*w,j*j+k*k+l*l)))
    for(let row=0;row<=steps;row++) {
      const s=row/(steps||1)
      for(let col=0;col<=steps-row;col++) {
        const t=col/(steps||1)
        const xx=(x+u*s+j*t+.5)|0, yy=(y+v*s+k*t+.5)|0, zz=(z+w*s+l*t+.5)|0
        volume[xx+yy*wide+zz*stride]=1
      }
    }
  }
  for (let z=1;z<deep;z++) {
    for(let y=1;y<high;y++){
      let sum=0
      const start=z*stride+y*wide
      for(let p=start+1;p<start+wide;p++){
        sum+=volume[p]
        volume[p]=sum+volume[p-wide]+volume[p-stride]-volume[p-wide-stride]
      }
    }
  }
  const box=(p,r)=>{
    const a=p-r*(1+wide+stride)
    const dx=r*2,dy=dx*wide,dz=dx*stride
    return volume[a+dx+dy+dz]-volume[a+dy+dz]-volume[a+dx+dz]-volume[a+dx+dy]
      +volume[a+dx]+volume[a+dy]+volume[a+dz]-volume[a]
  }

  const shade=new Uint8Array(P.length/3)
  for(let i=0;i<vertices.length;i+=3){
    const x=vertices[i],y=vertices[i+1],z=vertices[i+2]
    const u=N[i],v=N[i+1],w=N[i+2]
    const scale=.9*(Math.abs(u)+Math.abs(v)+Math.abs(w))
    // Folded pieces can present either face. Use the less obstructed half.
    function side(sign,r){
      const d=sign*(.75+scale*r)
      const where=((x+u*d+1)|0)+((y+v*d+1)|0)*wide+((z+w*d+1)|0)*stride
      return box(where,r)
    }
    const near=Math.min(side(-1,2),side(1,2))/16
    const far=Math.min(side(-1,5),side(1,5))/100
    shade[i/3]=Math.min(255,(.53*near+.55*far)*255)
  }
  // Blend across each one-ring to keep the finest folds free of voxel steps.
  const sum=new Float32Array(shade.length)
  const amount=new Uint16Array(shade.length)
  for(let i=0;i<indices.length;i+=3) {
    const a=indices[i],b=indices[i+1],c=indices[i+2]
    sum[a]+=shade[b]+shade[c]
    sum[b]+=shade[a]+shade[c]
    sum[c]+=shade[a]+shade[b]
    amount[a]+=2
    amount[b]+=2
    amount[c]+=2
  }
  for(let i=0;i<shade.length;i++)shade[i]=(shade[i]*3+sum[i])/(amount[i]+3)
  geometry.setAttribute('occlusion',new BufferAttribute(shade,1,true))
}
