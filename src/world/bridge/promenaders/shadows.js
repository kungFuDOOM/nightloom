import {surfaceOffset} from '../../../render/offset.js'
import { BufferAttribute, DynamicDrawUsage, Frustum, InstancedBufferGeometry, InstancedInterleavedBuffer,
  InterleavedBufferAttribute, Matrix4, Mesh, ShaderMaterial, Sphere, Vector3 } from 'three'
import { shadowCode } from '../../../render/shadows.js'
import { cast } from '../../sidewalk/wardrobe.js'
import { pose } from '../../sidewalk/pose.js'
import { shoulder, thigh, hipY, elbowY, shoulderY, wristY } from '../../sidewalk/pattern.js'

// Lay a narrow strip along the projected sunlight. Sample the gallery
// profile at each row so cast silhouettes travel smoothly up the ramps
// and stop at the rail, including where the path fans out at the piers.
const common=/* glsl */`
uniform float night;
varying vec3 point;
varying vec4 shade, heels, toes, backs, knees, hips, crown, elbows, hands, pose;
varying vec2 plane, delta;
`
const vertex=/* glsl */`
uniform vec3 sun;
attribute vec4 origin, stance, feet, boots, shoeBack, legs, body, skull, arms, cuffs;
attribute vec4 startRow, middleRow, lastRow;
void main(){
  vec2 row=position.y<1.?startRow.xy:position.y<2.?startRow.zw:
    position.y<3.?middleRow.xy:position.y<4.?middleRow.zw:position.y<5.?lastRow.xy:lastRow.zw;
  float z=position.z;
  vec2 ray=(sun*mat3(modelMatrix)).xz;
  vec2 beam=ray/ray.y;
  float x=position.x+beam.x*z;
  delta=vec2(x,z);
  plane=vec2(origin.x+x,row.y);
  vec3 p=vec3(plane.x,row.x+.011,origin.z+z);
  point=(modelMatrix*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
  shade=vec4(beam,origin.w,origin.y);
  pose=stance;
  heels=feet;toes=boots;backs=shoeBack;knees=legs;hips=body;
  crown=skull;elbows=arms;hands=cuffs;
}
`
const fragment=/* glsl */`
float joint(vec2 a,vec2 b,float r,float t){
  vec2 h=b-a;
  float k=clamp(dot(delta-a,h)/max(.00001,dot(h,h)),0.,1.);
  return length(delta-a-k*h)-mix(r,t,k);
}
float sole(vec2 p,float width){
  vec2 k=(mat2(pose.x,pose.y,-pose.y,pose.x)*(p-delta))/vec2(width,.297);
  float f=max(0.,1.-dot(k,k));return f*f;
}
float bicycle(vec2 rear,vec2 front){
  vec2 roundness=.335*shade.w*shade.xy;
  vec2 unit=front-rear;
  mat2 hoop=mat2(unit*(.335/1.065),roundness);
  mat2 project=inverse(hoop);
  float rim=min(abs(length(project*(delta-rear-roundness))-1.),
                abs(length(project*(delta-front-roundness))-1.));
  vec2 seat=hips.xy,stem=.5*(hands.xy+hands.zw);
  vec2 gear=rear+unit*.428+roundness*.879;
  float bars=min(joint(rear+roundness,seat,.02,.035),joint(gear,seat,.021,.03));
  bars=min(bars,joint(front+roundness,stem,.021,.031));
  bars=min(bars,joint(gear,stem,.021,.03));
  return min(rim*.18-.014,bars);
}
void main(){
  if(abs(plane.x)>plane.y)discard;
  bool bike=pose.z<0.;
  float width=bike?.104:.163;
  float print=.427*sole(vec2(0.),.517);
  print=max(print,.81*max(abs(pose.z)*sole(heels.xy,width),pose.w*sole(heels.zw,width)));
  float shadow=0.;
  if(night<.99){
    vec4 ankles=mix(backs,toes,.38);
    float d=min(joint(toes.xy,backs.xy,.061,.056),joint(toes.zw,backs.zw,.061,.056));
    d=min(d,joint(ankles.xy,knees.xy,.062,.084));
    d=min(d,joint(ankles.zw,knees.zw,.062,.084));
    d=min(d,joint(knees.xy,hips.xy,.077,.136));
    d=min(d,joint(knees.zw,hips.xy,.077,.136));
    d=min(d,joint(hips.xy,hips.zw,.169,.217));
    d=min(d,joint(hips.zw,crown.xy,.111,.064));
    d=min(d,joint(crown.xy,crown.zw,.114,.099));
    d=min(d,joint(hips.zw,elbows.xy,.187,.076));
    d=min(d,joint(hips.zw,elbows.zw,.187,.076));
    d=min(d,joint(elbows.xy,hands.xy,.078,.056));
    d=min(d,joint(elbows.zw,hands.zw,.078,.056));
    if(bike&&abs(determinant(mat2(heels.zw-heels.xy,shade.xy)))>.1)
      d=min(d,bicycle(heels.xy,heels.zw));
    float blur=.014+.009*length(delta);
    shadow=.517*(1.-night)*(1.-smoothstep(-blur,blur,d))*(1.-smoothstep(7.74,8.58,delta.y));
    if(shadow>.004)shadow*=sunlit(point,vec3(0.,1.,0.));
  }
  float alpha=(print+(1.-print)*shadow)*shade.z;
  if(alpha<.003)discard;
  gl_FragColor=vec4(.044,.02,.105,alpha);
}
`

const stations=[-1.13,0,1.976,4.175,6.371,8.592]
const fields=['origin','stance','feet','boots','shoeBack','legs','body','skull','arms','cuffs',
  'startRow','middleRow','lastRow']

export function shadows(ctx,{frame,walkHeight,edge}) {
  const geom=new InstancedBufferGeometry(),vertices=[],index=[]
  for(const [i,z] of stations.entries()){
    const k=2*i
    vertices.push(-1.154,i,z,1.154,i,z)
    if(i)index.push(k-2,k,k+1,k-2,k+1,k-1)
  }
  geom.setAttribute('position',new BufferAttribute(new Float32Array(vertices),3))
  geom.setIndex(index)
  const stride=4*fields.length
  const data=new InstancedInterleavedBuffer(new Float32Array(stride*28),stride).setUsage(DynamicDrawUsage)
  for(const [i,key] of fields.entries())geom.setAttribute(key,new InterleavedBufferAttribute(data,4,i*4))
  const material=new ShaderMaterial({
    uniforms:ctx.u,transparent:true,depthWrite:false,...surfaceOffset(ctx,.62),vertexShader:common+vertex,fragmentShader:common+shadowCode+fragment
  })
  const mesh=new Mesh(geom,material)
  mesh.name='East River · shadows on the footway'
  mesh.visible=false
  mesh.userData.dynamic=true
  mesh.renderOrder=-1
  mesh.frustumCulled=false
  mesh.matrix.copy(frame)
  mesh.matrixAutoUpdate=false
  ctx.scene.add(mesh)
  const light=ctx.u.sun.value.clone().transformDirection(frame.clone().invert())
  const q=data.array,point=new Vector3()
  // A departing visitor's shadow can still sweep across the camera.
  // Pose just those off-screen people whose projected strip reaches it.
  const clip=new Frustum(),view=new Matrix4(),person=new Sphere(undefined,1.41)
  const trail=new Sphere(undefined,5.61),spare=new Float32Array(256)
  function fringe(t,camera,visitors,first){
    if(ctx.u.night?.value>=.99||!camera.projectionMatrix)return
    const sun=ctx.u.sun.value
    clip.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    let keep=first
    for(let i=first;i<visitors.length;i++){
      const a=visitors[i]
      person.center.set(a.x,a.y+.9,a.z)
      if(clip.intersectsSphere(person)){
        visitors[keep++]=a
        continue
      }
      a.distance=person.center.distanceToSquared(camera.position)
      if(a.distance>66**2||a.alpha<.001)continue
      trail.center.set(a.x-4.2*sun.x,a.y,a.z-4.2*sun.z)
      if(!clip.intersectsSphere(trail))continue
      a.coverage=a.alpha
      a.shadowOnly=true
      pose(a,t,spare,0)
      a.shadowOnly=false
    }
    visitors.length=keep
  }
  function write(a,bones){
    if(a.distance>66**2||geom.instanceCount>=28)return
    const d=cast[a.design]
    const s=Math.sin(a.angle),c=Math.cos(a.angle)
    const k=-1/Math.max(.085,light.y+light.z*a.slope),dx=k*light.x,dz=k*light.z
    const alpha=a.coverage*Math.min(1,(66-Math.sqrt(a.distance))*.05)
    let i=geom.instanceCount++*stride
    q[i++]=a.u;q[i++]=dz*a.scale;q[i++]=-a.s;q[i++]=alpha
    q[i++]=c;q[i++]=s
    const left=i++,right=i++
    function project(j,x,y,z=0,sole=0){
      point.set(x,y,z).applyMatrix4(bones[j])
      const u=point.x*c+point.z*s,v=point.z*c-point.x*s
      const h=point.y+a.slope*v
      if(sole)q[sole]=Math.max(0,Math.min(1,1-(h-.024)*7))
      q[i++]=(u+(sole?0:dx*h))*a.scale
      q[i++]=(v+(sole?0:dz*h))*a.scale
    }
    if(a.role==='ride'){
      q[left]=-1;q[right]=1
      for(const z of [-.365,.7]){q[i++]=a.scale*z*s;q[i++]=a.scale*z*c}
    }else{
      project(thigh(1)+2,d.hip,.023,.064,left)
      project(thigh(-1)+2,-d.hip,.023,.064,right)
    }
    project(thigh(1)+2,d.hip,.009,.167)
    project(thigh(-1)+2,-d.hip,.009,.167)
    project(thigh(1)+2,d.hip,.009,-.052)
    project(thigh(-1)+2,-d.hip,.009,-.052)
    project(thigh(1),d.hip,.536)
    project(thigh(-1),-d.hip,.536)
    project(0,0,hipY)
    project(1,0,shoulderY)
    project(2,0,1.548)
    project(2,0,1.55+.172*d.head)
    project(shoulder(1),d.shoulder,elbowY)
    project(shoulder(-1),-d.shoulder,elbowY)
    project(shoulder(1)+2,d.shoulder,wristY)
    project(shoulder(-1)+2,-d.shoulder,wristY)
    for(const z of stations){
      q[i++]=walkHeight(a.s-z)
      q[i++]=edge(a.s-z)-.2
    }
    if(!mesh.visible)data.needsUpdate=true
    mesh.visible=true
  }
  return {clear(){mesh.visible=false;geom.instanceCount=0},fringe,write}
}
