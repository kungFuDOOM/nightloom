import {
  AdditiveBlending, DynamicDrawUsage, Float32BufferAttribute, InstancedBufferGeometry,
  InstancedInterleavedBuffer, InterleavedBufferAttribute, Mesh, ShaderMaterial, Sphere
} from 'three'
import { asphalt } from './map.js'

// The road builder turns and stretches each half-block independently. Use
// its actual UVs and a half-metre average of the water under each tire.
// Cache the mapping here. The renderer releases the mesh and atlas data
// after upload, before the first car may have reached the camera.
function pools(scene) {
  const road=scene.getObjectByName?.('Asphalt')
  const sheet=road?.material.userData.cutoutMap?.image
  if(!sheet)return ()=>0
  const page=document.createElement('canvas'), n=128
  page.width=page.height=n
  const c=page.getContext('2d')
  c.imageSmoothingQuality='medium'
  c.drawImage(sheet,0,0,n,n)
  const marks=c.getImageData(0,0,n,n).data
  const {position:p,uv}=road.geometry.attributes, tiles=new Map()
  for(let i=0;i<p.count;i+=4) {
    const x=p.getX(i), z=p.getZ(i)
    const u=p.getX(i+1)-x,v=p.getZ(i+1)-z,a=p.getX(i+3)-x,b=p.getZ(i+3)-z
    const tile={x,z,u,v,a,b,w:1/(u*u+v*v),h:1/(a*a+b*b),
      left:uv.getX(i)*n-.5,top:(1-uv.getY(i))*n-.5,
      across:(uv.getX(i+1)-uv.getX(i))*n,along:(uv.getY(i)-uv.getY(i+3))*n}
    const endX=p.getX(i+2), endZ=p.getZ(i+2)
    for(let k=Math.floor(Math.min(x,endX)/32);k<=Math.floor(Math.max(x,endX)/32);k++)
      for(let j=Math.floor(Math.min(z,endZ)/32);j<=Math.floor(Math.max(z,endZ)/32);j++) {
        const key=j*256+k
        if(!tiles.has(key))tiles.set(key,[])
        tiles.get(key).push(tile)
      }
  }
  return (x,z)=>{
    const list=tiles.get(Math.floor(z/32)*256+Math.floor(x/32))
    if(list)for(const t of list){
      const dx=x-t.x,dz=z-t.z
      const s=(dx*t.u+dz*t.v)*t.w, r=(dx*t.a+dz*t.b)*t.h
      if(s<0||s>1||r<0||r>1)continue
      const u=Math.max(0,Math.min(n-1,t.left+t.across*s))
      const v=Math.max(0,Math.min(n-1,t.top+t.along*r))
      const a=Math.min(n-2,Math.floor(u)),b=Math.min(n-2,Math.floor(v))
      const j=(b*n+a)*4+3
      const l=marks[j]*(1-u+a)+marks[j+4]*(u-a)
      const h=marks[j+n*4]*(1-u+a)+marks[j+n*4+4]*(u-a)
      return Math.min(1,24*Math.min(s,1-s,r,1-r))*(1-(l*(1-v+b)+h*(v-b))/255)
    }
    return 0
  }
}

const vertexShader=/* glsl */`
  uniform float time,night,wind;
  attribute vec4 pose,drive,water;
  varying vec4 ink;
  varying vec2 patchUV,brush;
  varying float drop,clearance;
  void main(){
    vec2 fwd=pose.zw, side=vec2(fwd.y,-fwd.x);
    vec2 tail=pose.xy-fwd*drive.z;
    float pace=drive.w, brake=water.w;
    float seed=water.z;
    float index=abs(position.z);
    float flank=sign(position.z);
    float wash=smoothstep(1.5,7.6,pace);
    float lit=.39+.61*night;
    float phase=seed*13.3+time;
    float h,power;
    vec2 at,radius;
    vec3 hue;
    float slope=.12*sin(seed*73.+position.z*4.);
    drop=0.;
    if(index<4.){
      // A few cold engines. Drift across the rear lights at idle and
      // disperse as the queue pulls away. The rolls overlap continuously.
      float age=fract(phase*(.46+.16*seed)+index*.25);
      float breath=sin(phase*2.1+index*1.9);
      float angle=fract(seed*7.45)<.5?-1.:1.;
      at=tail+side*angle*(.61-.25*age);
      at-=fwd*(.12+age*(1.13+.17*pace));
      at+=age*age*(.48+.5*wind)*vec2(1.,.35);
      h=.166+age*(.346+.073*breath);
      radius=vec2(.32,.145)+age*vec2(1.12,.447);
      float heat=(.39+.55*brake)*(1.-smoothstep(.11,.66,age));
      hue=mix(vec3(.64,.76,1.),vec3(1.26,.34,.42),heat);
      power=.143*smoothstep(.02,.21,age)*(1.-smoothstep(.44,1.,age));
      power*=lit*(1.-smoothstep(.45,5.3,pace))*smoothstep(.26,.58,seed);
    }else{
      float wet=flank<0.?water.x:water.y;
      float key=fract(index*.61803+seed+flank*.26);
      float age,reach,spread;
      if(index<8.){
        // Fine water hangs just above the asphalt behind each wheel.
        age=fract(phase*2.31+index*.25+flank*.17);
        spread=.07+(.31+.16*key)*age;
        reach=.219+pace*age*.34;
        h=.084+age*(.109+.12*key);
        radius=vec2(.218,.11)+age*vec2(.62,.228);
        power=lit*wash*(.021+.226*wet)*smoothstep(.01,.24,age)*(1.-smoothstep(.4,1.,age));
        hue=mix(vec3(.58,.81,1.13),vec3(1.1,.38,.47),(.41+.46*brake)*(1.-age));
      }else{
        // A small fan of glints, each tracing a short ballistic arc.
        drop=1.;
        float clock=phase*(2.44+.9*key)+fract(key*key*57.);
        age=fract(clock);
        vec3 p=fract(vec3(key,position.z,floor(clock)) * vec3(7.53,.107,.271));
        p+=dot(p,p.yzx+7.17);
        vec3 kick=fract((p.xxy+p.yzz)*p.zyx);
        spread=.103+age*(.095+.59*kick.x);
        reach=.238+age*pace*(.255+.109*kick.z);
        h=.032+age*(1.-age)*(.26+.77*kick.y);
        slope=(.5-age)*flank*(1.+kick.y);
        radius=vec2(.011+.015*key,.004+.003*kick.z);
        power=lit*wash*wet*(.44+.67*kick.y)*smoothstep(.02,.25,age)*(1.-smoothstep(.42,.93,age));
        hue=mix(vec3(.55,.87,1.28),vec3(1.41,.64,.59),.22+.49*kick.x+.26*brake);
      }
      at=pose.xy-fwd*(drive.y+reach)+side*flank*(drive.x+spread);
    }
    vec3 center=vec3(at.x,${asphalt}+h,at.y);
    float range=distance(center,cameraPosition);
    power*=smoothstep(.72,2.2,range)*(1.-smoothstep(15.,33.,range));
    if(power<.001){
      gl_Position=vec4(2.,2.,2.,1.);
      return;
    }
    vec4 view=viewMatrix*vec4(center,1.);
    vec2 corner=position.xy*radius;
    corner.y+=corner.x*slope;
    clearance=h+dot(corner,viewMatrix[1].xy);
    view.xy+=corner;
    patchUV=position.xy;
    brush=patchUV*vec2(.17,.087)+vec2(seed*38.+index,seed*7.);
    ink=vec4(hue,power);
    gl_Position=projectionMatrix*view;
  }
`

const fragmentShader=/* glsl */`
  uniform sampler2D strokeSheet;
  varying vec4 ink;
  varying vec2 patchUV,brush;
  varying float drop,clearance;
  void main(){
    vec2 p=patchUV;
    float edge=max(0.,1.-dot(p,p));
    float value=edge;
    if(drop<.5){
      vec4 marks=texture2D(strokeSheet,brush)-.5;
      p+=marks.ag*vec2(.23,.52);
      value=edge*max(0.,1.-dot(p,p))*(1.+marks.r*.71+marks.a*.83);
    }
    gl_FragColor=vec4(ink.rgb*(ink.a*value*smoothstep(.01,.078,clearance)),0.);
  }
`

export function roadSpray(ctx,{cars,models,sizes,poses,speed,motion}) {
  if(!ctx.u?.strokeSheet || typeof document==='undefined')return {add(){},flush(){}}
  // Read back the reduced road painting after the other districts have
  // given queued shader links time to finish, before releasing the atlas.
  const sphere=new Sphere()
  let wet
  if(ctx.readbacks)ctx.readbacks.push(()=>{wet=pools(ctx.scene)})
  else wet=pools(ctx.scene)
  const geo=new InstancedBufferGeometry()
  const position=[],indices=[]
  function patch(label) {
    const n=position.length/3
    for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]])position.push(x,y,label)
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  for(let i=0;i<4;i++)patch(i)
  for(const side of [-1,1])for(let i=4;i<(ctx.low?12:21);i++)patch(i*side)
  geo.setIndex(indices)
  geo.setAttribute('position',new Float32BufferAttribute(position,3))
  const stream=new InstancedInterleavedBuffer(new Float32Array(12*96),12).setUsage(DynamicDrawUsage)
  for(const [name,offset] of [['pose',0],['drive',4],['water',8]])
    geo.setAttribute(name,new InterleavedBufferAttribute(stream,4,offset))
  const {time,night,wind,strokeSheet}=ctx.u
  const mat=new ShaderMaterial({uniforms:{time,night,wind,strokeSheet},vertexShader,fragmentShader,
    transparent:true,depthWrite:false,blending:AdditiveBlending,premultipliedAlpha:true})
  const mesh=new Mesh(geo,mat)
  mesh.name='Mist at the tail lights'
  mesh.visible=false
  mesh.frustumCulled=false
  mesh.userData.dynamic=true
  ctx.scene.add(mesh)
  let count=0
  function add(i,frustum) {
    const seed=(i*.618034+.531)%1,v=speed[i]
    if((v<=1.5 && seed<.26) || count>=stream.count)return
    const j=i*4, x=poses[j],z=poses[j+1],dx=poses[j+2],dz=poses[j+3]
    const type=cars[i].type, axle=models[type].axle, w=sizes[type][0]/2-.109, tail=sizes[type][2]/2
    sphere.center.set(x-dx*tail,asphalt+.36,z-dz*tail)
    sphere.radius=2.45
    if(!frustum.intersectsSphere(sphere))return
    // Sample a fraction of a second behind the tread so the wake peaks
    // as the water lifts, with no simulation state to reset on a seek.
    const a=x-dx*(axle+.14*v),b=z-dz*(axle+.14*v)
    const left=v>1.5?wet(a-dz*w,b+dx*w):0
    const right=v>1.5?wet(a+dz*w,b-dx*w):0
    geo.attributes.pose.setXYZW(count,x,z,dx,dz)
    geo.attributes.drive.setXYZW(count,w,axle,tail,v)
    geo.attributes.water.setXYZW(count,left,right,seed,motion[i*2])
    count++
  }
  function flush() {
    mesh.visible=count>0
    geo.instanceCount=count
    if(count) {
      stream.clearUpdateRanges()
      stream.addUpdateRange(0,count*12)
      stream.needsUpdate=true
    }
    count=0
  }
  return {add,flush}
}
