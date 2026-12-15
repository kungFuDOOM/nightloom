import {surfaceOffset} from '../../render/offset.js'
import { BufferAttribute, DynamicDrawUsage, InstancedBufferGeometry, InstancedInterleavedBuffer,
  InterleavedBufferAttribute, Mesh, ShaderMaterial } from 'three'
import { pose } from './pose.js'
import { cast } from './wardrobe.js'
import { shadowCode } from '../../render/shadows.js'

// Signed distance out from each frontage. Let the direction of the
// window light turn with the pavement at the corner of a block.
export const frontage=/* glsl */`
vec2 paving(vec2 p){
  vec2 offset=mod(p+vec2(29.,39.),vec2(82.,74.))-vec2(41.,37.);
  vec2 extent=vec2(28.,27.);
  if(p.y< -42.){
    offset.y=p.y+82.5;
    extent.y=27.5;
  }
  if(p.y< -580.){
    offset=mod(p+vec2(932.,691.),vec2(118.,96.))-vec2(59.,48.);
    extent=vec2(47.,36.);
  }
  return sign(offset)*max(abs(offset)-extent,0.);
}
vec2 toStreet(vec2 p){
  vec2 outwards=paving(p);
  return outwards*inversesqrt(.059+dot(outwards,outwards));
}
`

// Two soft sole prints and a long sunset silhouette in one ground pass.
// Work in metres in the walker's frame, projecting each joint opposite
// the sun. The ground receives ink only where the city shadow allows it.
const common=/* glsl */`
uniform vec3 sun;
uniform float night;
varying vec3 point;
varying vec4 toes, knees, torso, crown, shoulders, elbows, palms, base, parcel;
// Pack the projection data into the WebGL2 minimum of 15 varying vectors.
varying vec4 pavement, contacts, verge, spill, shins;
`
const vertex=/* glsl */`
uniform vec4 lantern[6], flare[6];
uniform int lightCount;
attribute vec4 actor, soles, bent, spine, head, joints, arms, hands, level, lift, stance, carry;
void main(){
  float s=sin(actor.w),c=cos(actor.w);
  mat2 turn=mat2(c,-s,s,c);
  vec2 d=normalize(-sun.xz);
  float height=length(sun.xz)/max(.18,sun.y);
  float reach=night<.995 ? 1.96*height : 1.;
  vec2 offset=mat2(-d.y,d.x,d)*vec2(position.x,mix(-.95,reach,position.y))*actor.z;
  point=vec3(actor.x+offset.x,level.x+.006,actor.y+offset.y);
  pavement=vec4(offset*turn/actor.z,stance.zw);
  contacts=soles;
  vec2 direction=d*turn*height;
  toes=soles+direction.xyxy*lift.xxyy;
  knees=bent;
  torso=spine;
  crown=head;
  shoulders=joints;
  elbows=arms;
  palms=hands;
  parcel=carry;
  verge=vec4(level.zw,d*turn);
  // The shop window is an area source. Bend its throw away from nearby
  // lamps and passing headlights, weighting them as in the street wash.
  vec2 throwDir=toStreet(actor.xy)*.62;
  float heat=.14,gain=0.;
  if(night>.001){
    for(int i=0;i<6;i++){
      if(i>=lightCount)break;
      vec3 ray=vec3(actor.x,level.x,actor.y)-lantern[i].xyz;
      float falloff=max(0.,1.-dot(ray,ray)*lantern[i].w);
      float weight=falloff*falloff*flare[i].w;
      vec2 tilt=ray.xz*inversesqrt(.8+dot(ray.xz,ray.xz)+ray.y*ray.y*.22);
      throwDir+=tilt*weight*1.87;
      heat+=weight*(flare[i].r-flare[i].b);
      gain+=weight;
    }
  }
  spill=vec4((throwDir/(1.+gain*1.59))*turn,min(1.,gain*1.8),heat/(.20+gain));
  // Reproject the posed knees from sunlight into the window light.
  shins=bent+(spill.xy/.536-direction).xyxy*stance.xxyy;
  base=vec4(lift.zw,level.yz);
  gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
}
`
const fragment=/* glsl */`
#define local pavement.xy
float contact(vec2 q,vec2 r){
  q/=r;
  float a=1.-smoothstep(.016,1.,dot(q,q));
  return a*a;
}
float limb(vec2 a,vec2 b,float ra,float rb){
  vec2 segment=b-a;
  float t=clamp(dot(local-a,segment)/max(.0001,dot(segment,segment)),0.,1.);
  return mix(ra,rb,t)-length(local-a-segment*t);
}
// Keep a hard edge against the leather. Let it widen as the leg rises,
// so the shadow splits at the ankles and joins up towards the waist.
vec2 tread(vec2 sole,vec2 knee,float weight,float pivot){
  vec2 axis=vec2(.16*sign(sole.x),.988);
  // A rolling shoe touches down at the heel or toe alone.
  float flatness=1.-smoothstep(.009,.11,abs(pivot));
  vec2 r=local-sole;
  r-=axis*clamp(dot(r,axis),-.074*flatness,.082*flatness);
  float core=(1.-smoothstep(.0024,.0098,dot(r,r)))*weight*(.57+.43*flatness);
  vec2 heel=sole-axis*(.062+.68*pivot);
  vec2 leg=knee-heel;
  vec2 q=local-heel;
  float t=clamp(dot(q,leg)/max(.001,dot(leg,leg)),0.,1.);
  float blur=.013+.106*t+.073*(1.-weight)+.38*abs(pivot);
  float ink=.061+.037*t-length(q-t*leg);
  return vec2(core,smoothstep(-blur,blur,ink)*(.29+.71*weight));
}
void main(){
  vec2 limits=verge.xy,castAxis=verge.zw;
  vec2 contactA=contacts.xy,contactB=contacts.zw,roll=pavement.zw;
  bool platform=limits.x<limits.y;
  if(platform?(point.z<limits.x||point.z>limits.y):abs(local.y)>base.w)discard;
  vec2 a=local-contactA,b=local-contactB;
  float foot=max(base.x*contact(a,vec2(.165,.292)),base.y*contact(b,vec2(.165,.292)));
  float f=contact(local,vec2(.536,.423))*.46;
  vec3 inkColor=vec3(.042,.024,.106);
  if(night>.001&&dot(local,local)<.90){
    vec2 pair=max(tread(contactA,shins.xy,base.x,roll.x),
                  tread(contactB,shins.zw,base.y,roll.y));
    float coat=contact(local-1.08*spill.xy,vec2(.384));
    float shade=(.71+.17*spill.z)*pair.y+.39*coat*(1.-pair.y);
    shade*=1.-smoothstep(.62,.90,dot(local,local));
    f*=1.-.43*night;
    f+=night*shade*(1.-f);
    foot=mix(foot,max(pair.x,.53*foot),night);
    // Blocking a warm window leaves blue sky in the shadow, and vice versa.
    vec3 fill=mix(vec3(.091,.021,.084),vec3(.002,.009,.213),.5+.5*spill.w);
    inkColor=mix(inkColor,mix(fill,vec3(.002,.001,.008),foot),night);
  }
  f+=.97*foot*(1.-f);
  float shadow=0.;
  float dist=length(point-cameraPosition);
  if(night<.995){
    float ink=max(limb(toes.xy,knees.xy,.055,.078),limb(toes.zw,knees.zw,.055,.078));
    ink=max(ink,limb(knees.xy,torso.xy,.077,.138));
    ink=max(ink,limb(knees.zw,torso.xy,.077,.138));
    ink=max(ink,limb(torso.xy,torso.zw,.183,.196));
    ink=max(ink,limb(torso.zw,crown.xy,.093,.074));
    ink=max(ink,limb(crown.xy,crown.zw,.104,.096));
    if(dist<28.){
      ink=max(ink,limb(shoulders.xy,shoulders.zw,.074,.074));
      ink=max(ink,limb(shoulders.xy,elbows.xy,.084,.072));
      ink=max(ink,limb(shoulders.zw,elbows.zw,.084,.072));
      ink=max(ink,limb(elbows.xy,palms.xy,.071,.049));
      ink=max(ink,limb(elbows.zw,palms.zw,.071,.049));
      if(parcel.w>0.){
        vec2 p=local-parcel.xy;
        vec2 q=abs(vec2(dot(p,vec2(castAxis.y,-castAxis.x)),dot(p,castAxis)))-parcel.zw;
        ink=max(ink,-max(q.x,q.y));
        ink=max(ink,limb(palms.xy,parcel.xy,.029,.035));
      }
    }
    float edge=.012+.007*length(local);
    shadow=smoothstep(-edge,edge,ink)*.53*(1.-night);
    if(shadow>.002)shadow*=sunlit(point,vec3(0.,1.,0.));
  }
  if(max(f,shadow)<.003)discard;
  // Stop the projected silhouette at the lip of this row of flags.
  vec2 side=abs(paving(point.xz));
  float curb=platform?1.:1.-smoothstep(1.86,1.98,length(max(side-2.,0.)));
  if(point.z< -580.){
    curb=point.z>=-678.?1.:1.-smoothstep(2.21,2.43,length(max(side-2.5,0.)));
  }
  float alpha=(f+shadow*(1.-f))*curb*(1.-smoothstep(30.,73.,dist))*base.z;
  gl_FragColor=vec4(inkColor,alpha);
}
`

export function shade(ctx,count){
  const geometry=new InstancedBufferGeometry()
  geometry.setAttribute('position',new BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3))
  geometry.setIndex([0,1,2,0,2,3])
  const fields=['actor','soles','bent','spine','head','joints','arms','hands','level','lift','stance','carry']
  const stride=fields.length*4
  const capacity=count+(ctx.low?8:12)
  const data=new InstancedInterleavedBuffer(new Float32Array(capacity*stride),stride)
  data.setUsage(DynamicDrawUsage)
  for(const [i,name] of fields.entries()){
    geometry.setAttribute(name,new InterleavedBufferAttribute(data,4,i*4))
  }
  const material=new ShaderMaterial({
    uniforms:ctx.u,transparent:true,depthWrite:false,
    ...surfaceOffset(ctx,.62),
    vertexShader:common+frontage+vertex,fragmentShader:common+frontage+shadowCode+fragment
  })
  const mesh=new Mesh(geometry,material)
  mesh.name='Sidewalk • footfalls'
  mesh.frustumCulled=false
  mesh.visible=false
  mesh.renderOrder=-1
  mesh.userData.dynamic=true
  ctx.scene.add(mesh)
  const {x,y,z}=ctx.u.sun.value,r=-1/Math.max(.18,y),projection=-r*Math.hypot(x,z)
  function write(a,feet){
    if(a.noShadow||a.distance>73**2)return
    const f=feet[0],g=feet[1],s=Math.sin(a.yaw),c=Math.cos(a.yaw)
    const u=(c*x-s*z)*r,v=(s*x+c*z)*r
    let k=geometry.instanceCount*stride
    const b=data.array
    b[k++]=a.x;b[k++]=a.z;b[k++]=a.scale;b[k++]=a.yaw
    b[k++]=f.x;b[k++]=f.z;b[k++]=g.x;b[k++]=g.z
    b[k++]=f.kx+u*f.ky;b[k++]=f.kz+v*f.ky;b[k++]=g.kx+u*g.ky;b[k++]=g.kz+v*g.ky
    b[k++]=f.hx+u*f.hy;b[k++]=v*f.hy
    b[k++]=.5*(f.sx+g.sx+u*(f.sy+g.sy));b[k++]=.5*(f.sz+g.sz+v*(f.sy+g.sy))
    b[k++]=f.cx+u*f.cy;b[k++]=f.cz+v*f.cy;b[k++]=f.ax+u*f.ay;b[k++]=f.az+v*f.ay
    b[k++]=f.sx+u*f.sy;b[k++]=f.sz+v*f.sy;b[k++]=g.sx+u*g.sy;b[k++]=g.sz+v*g.sy
    b[k++]=f.ex+u*f.ey;b[k++]=f.ez+v*f.ey;b[k++]=g.ex+u*g.ey;b[k++]=g.ez+v*g.ey
    b[k++]=f.px+u*f.py;b[k++]=f.pz+v*f.py;b[k++]=g.px+u*g.py;b[k++]=g.pz+v*g.py
    b[k++]=a.y;b[k++]=a.coverage??1
    b[k++]=a.minZ??(a.role==='watch'?.439/a.scale:14)
    b[k++]=a.maxZ??-14
    b[k++]=f.lift;b[k++]=g.lift;b[k++]=f.weight;b[k++]=g.weight
    b[k++]=f.ky;b[k++]=g.ky;b[k++]=f.roll;b[k++]=g.roll
    // Project a satchel as an oriented rectangle, including the handle.
    const prop=cast[a.design].prop
    if(prop==='case'||prop==='tote'||prop==='clutch'){
      const wide=prop==='case',small=prop==='clutch'
      const w=wide?.072:small?.058:.091,d=wide?.232:small?.127:.177
      const h=wide?.155:small?.068:.18
      const mid=f.wy-h-(wide?.167:small?.137:.282)
      b[k++]=f.wx+u*mid
      b[k++]=f.wz+v*mid
      const along=Math.abs(u)/projection,across=Math.abs(v)/projection
      b[k++]=w*across+d*along
      b[k++]=h*projection+w*along+d*across
    }else b[k+3]=0
    geometry.instanceCount++
  }
  function draw(t,list,company,outside){
    geometry.instanceCount=0
    company.update(t,list,write)
    if(outside?.length){
      if(geometry.instanceCount+outside.length>capacity)outside.sort((a,b)=>a.distance-b.distance)
      for(const a of outside){
        if(geometry.instanceCount===capacity)break
        write(a,pose(a,t))
      }
    }
    mesh.visible=geometry.instanceCount>0
    data.needsUpdate=mesh.visible
  }
  return draw
}
