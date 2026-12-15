import {surfaceOffset} from '../../../render/offset.js'
import {BufferAttribute,DoubleSide,DynamicDrawUsage,InstancedBufferGeometry,
  InstancedInterleavedBuffer,InterleavedBufferAttribute,Mesh,ShaderMaterial} from 'three'
import {shadowCode} from '../../../render/shadows.js'
import {axle,radius,texels} from './cut.js'
import {grid} from '../map.js'

const common=/* glsl */`
uniform vec3 sun;
uniform float night;
varying vec3 point;
varying vec2 local,ground;
varying vec4 profile,rightLeg,leftLeg;
varying float stance;
`
const vertex=/* glsl */`
attribute vec4 bike,cut,one,two;
attribute vec2 rest;
void main(){
  vec2 along=vec2(cos(bike.z),-sin(bike.z));
  vec2 across=vec2(-along.y,along.x);
  vec2 projection=-sun.xz/max(.2,sun.y);
  float reach=night<.995?2.:.32;
  local=vec2(position.x,mix(-.23,reach,position.y));
  vec2 offset=along*local.x+projection*local.y;
  ground=vec2(dot(offset,along),dot(offset,across));
  point=vec3(bike.x,rest.x+.007,bike.y)+vec3(offset.x,0.,offset.y)*bike.w;
  stance=rest.y;
  rightLeg=one;leftLeg=two;profile=cut;
  gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
}
`
const fragment=/* glsl */`
float stroke(vec2 p,vec2 a,vec2 b,float r,float s){
  vec2 d=b-a;
  float u=clamp(dot(p-a,d)/max(dot(d,d),.0001),0.,1.);
  return mix(r,s,u)-length(p-a-u*d);
}
float shadow(vec2 p){
  float ink=.029-abs(length(vec2(abs(p.x)-${axle},p.y-${radius}))-${radius});
  vec2 stem=vec2(.414,profile.z);
  vec2 hub=vec2(-.082,.296),seat=vec2(-.231,1.043)+stance*vec2(.139,-.084);
  ink=max(ink,stroke(p,vec2(.537,.34),stem,.017,.026));
  ink=max(ink,stroke(p,vec2(-.537,.34),hub,.015,.048));
  ink=max(ink,stroke(p,hub,stem,.033,.017));
  ink=max(ink,stroke(p,vec2(-.537,.34),seat,.018,.022));
  if(profile.w<0.)ink=max(ink,min(.216-abs(p.x+.617),.192-abs(p.y-.915)));
  if(profile.w>0.)ink=max(ink,min(.169-abs(p.x-.661),.128-abs(p.y-.923)));
  ink=max(ink,stroke(p,seat,leftLeg.xy,.104,.074));
  ink=max(ink,stroke(p,leftLeg.xy,leftLeg.zw,.073,.063));
  ink=max(ink,stroke(p,seat,rightLeg.xy,.104,.074));
  ink=max(ink,stroke(p,rightLeg.xy,rightLeg.zw,.073,.063));
  ink=max(ink,stroke(p,seat,profile.xy,.169,.142));
  ink=max(ink,stroke(p,profile.xy,stem,.081,.052));
  ink=max(ink,.132-length(p-profile.xy-vec2(.111,.166)));
  return ink;
}
void main(){
  float fade=(1.-smoothstep(33.,72.,length(cameraPosition-point)))*
    smoothstep(5.,25.,min(point.x-westEnd,eastEnd-point.x));
  float a=length(vec2(ground.x*.86,ground.y*2.3));
  float b=length(vec2(abs(ground.x)-${axle},ground.y*2.4));
  float contact=.285*(1.-smoothstep(.03,.832,a))+.71*(1.-smoothstep(.013,.219,b));
  float shoe=length((ground-vec2(.036,.296))*vec2(1.,2.26));
  contact+=smoothstep(.84,1.,stance)*.72*(1.-smoothstep(.032,.242,shoe));
  float shade=0.;
  if(night<.995){
    float edge=.012+max(0.,local.y)*.019;
    shade=.51*smoothstep(-edge,edge,shadow(local))*(1.-night);
    if(shade>.002)shade*=sunlit(point,vec3(0.,1.,0.));
  }
  float value=fade*(contact+shade*(1.-contact));
  if(value<.004)discard;
  gl_FragColor=vec4(.045,.024,.095,value);
}
`

// Invert the sun projection onto a plane through the wheels. One imprint
// includes the rim arcs, changing pedal stance and two tyre contacts.
export function wheelShade(ctx){
  const g=new InstancedBufferGeometry()
  g.setAttribute('position',new BufferAttribute(new Float32Array([-1.12,0,0,1.12,0,0,1.12,1,0,-1.12,1,0]),3))
  g.setIndex([0,1,2,0,2,3])
  const rows=new InstancedInterleavedBuffer(new Float32Array(36),18).setUsage(DynamicDrawUsage)
  for(const [i,k] of ['bike','cut','one','two'].entries()){
    g.setAttribute(k,new InterleavedBufferAttribute(rows,4,i*4))
  }
  g.setAttribute('rest',new InterleavedBufferAttribute(rows,2,16))
  const {left,right}=grid(ctx.borough)
  const body=ctx.u.solar_active?shadowCode:'float sunlit(vec3 p,vec3 n){return 1.;}'
  const m=new ShaderMaterial({
    uniforms:ctx.u,defines:{westEnd:left+'.',eastEnd:right+'.'},
    transparent:true,side:DoubleSide,depthWrite:false,...surfaceOffset(ctx,.58),vertexShader:common+vertex,
    fragmentShader:common+body+fragment
  })
  m.forceSinglePass=true
  const mesh=new Mesh(g,m)
  mesh.name='Greenways • bicycle shadows'
  mesh.renderOrder=-1
  mesh.visible=false
  mesh.userData.dynamic=true
  mesh.frustumCulled=false
  ctx.scene.add(mesh)
  let i=0
  return {
    add(a,poses){
      const d=a.design,p=rows.array
      p[i++]=a.x;p[i++]=a.z;p[i++]=a.yaw;p[i++]=a.scale
      p[i++]=d.shoulderX;p[i++]=d.shoulderY;p[i++]=d.bar;p[i++]=d.rack?-1:d.basket?1:0
      const c=Math.cos(a.yaw),s=Math.sin(a.yaw)
      for(const joint of [9,10,14,15]){
        const k=4*texels*a.id+12*joint
        p[i++]=((poses[k+3]-a.x)*c-(poses[k+11]-a.z)*s)/a.scale
        p[i++]=(poses[k+7]-a.ground)/a.scale
      }
      p[i++]=a.ground;p[i++]=a.foot
    },
    finish(){
      mesh.visible=i>0
      g.instanceCount=i/18
      if(i)rows.needsUpdate=true
      i=0
    }
  }
}
