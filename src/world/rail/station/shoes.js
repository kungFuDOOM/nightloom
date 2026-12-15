import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Mesh, ShaderMaterial, Vector3 } from 'three'
import { cast } from '../../sidewalk/wardrobe.js'
import { rise } from './stairs.js'

const {start,dx,dz,h,steps,ground,landingWidth}=rise
const run=steps*dx
const point=new Vector3(), corners=[[-1,1],[1,1],[1,-1],[-1,-1]]

// The regular pavement shadow would cross several steps in mid-air.
// Give each planted shoe its own small shadow clipped to one tread.
export function shoes(ctx,y) {
  const geometry=new BufferGeometry(), index=[]
  const count=24
  const p=new BufferAttribute(new Float32Array(count*12),3).setUsage(DynamicDrawUsage)
  const uv=new BufferAttribute(new Float32Array(count*8),2)
  const shade=new BufferAttribute(new Float32Array(count*4),1).setUsage(DynamicDrawUsage)
  for(let i=0;i<count*4;i+=4) {
    index.push(i,i+1,i+2,i,i+2,i+3)
    uv.setXY(i,-1,1).setXY(i+1,1,1).setXY(i+2,1,-1).setXY(i+3,-1,-1)
  }
  geometry.setAttribute('position',p).setAttribute('uv',uv).setAttribute('shade',shade)
  geometry.setIndex(index)
  const mesh=new Mesh(geometry,new ShaderMaterial({
    depthWrite:false,transparent:true,
    vertexShader:`
      attribute float shade;
      varying vec3 contact;
      void main(){
        contact=vec3(uv,shade);
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      varying vec3 contact;
      void main(){
        vec2 q=contact.xy;
        float a=(1.-smoothstep(.15,1.,dot(q,q)))*contact.z;
        gl_FragColor=vec4(.044,.032,.139,a);
      }
    `
  }))
  mesh.name='El • stair contacts'
  mesh.visible=mesh.frustumCulled=false
  mesh.userData.dynamic=true
  ctx.scene.add(mesh)
  let used=0
  ctx.tick(()=>{
    mesh.visible=false
    used=0
  })
  return (a,bones)=>{
    if(!a.steep || !(a.distance<24*24))return
    const d=Math.sign(a.z+42), dir=a.ascent
    for(const side of [-1,1]) {
      point.set(cast[a.design].hip*side,0,.051).applyMatrix4(bones[side>0?5:8]).multiplyScalar(a.scale)
      const x=a.at+dir*point.z, z=a.z-d*dir*point.x
      if(Math.abs(Math.abs(z+42)-dz)>.69)continue
      for(let j=0;j<3;j++) {
        const left=start+j*(run+landingWidth)
        const tread=Math.floor((x-left)/dx)
        if(tread<0||tread>=steps)continue
        const surface=y+ground+(j*steps+tread+1)*h
        const alpha=a.steep*a.alpha*Math.max(0,.74-Math.max(0,a.y+point.y-surface)*3.1)
        if(alpha<.01||used>=count*4)break
        const cx=a.x+d*(left+(tread+.5)*dx-a.at), cy=surface+.008
        for(const [u,v] of corners) {
          p.setXYZ(used,cx+u*.122,cy,z+v*.128)
          shade.setX(used++,alpha)
        }
        geometry.setDrawRange(0,used*1.5)
        mesh.visible=true
        p.needsUpdate=shade.needsUpdate=true
        break
      }
    }
  }
}
