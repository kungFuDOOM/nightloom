import { BufferGeometry, DoubleSide, DynamicDrawUsage, Euler, Float32BufferAttribute,
  InstancedBufferAttribute, InstancedMesh, Matrix4, ShaderMaterial, Sphere, Vector3 } from 'three'

// A distant narrow-body. At cruising distance the fin, horizontal tail
// and swept wing roots do most of the work of describing the silhouette.
function silver() {
  const positions=[], tones=[], uvs=[], indices=[]
  function quad(a,b,c,d,tone) {
    const i=positions.length/3
    positions.push(...a,...b,...c,...d)
    tones.push(tone,tone,tone,tone)
    uvs.push(-1,-1,1,-1,1,1,-1,1)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  const body=[[23,.43,.38],[18,0,2.28],[12,.1,2.58],[-12,0,2.45],[-22,1,.7]]
  for(let j=1;j<body.length;j++) {
    const [a,h,r]=body[j-1],[b,k,s]=body[j]
    quad([0,h-r,a],[0,k-s,b],[0,k,b],[0,h,a],.19)
    quad([0,h,a],[0,k,b],[0,k+s,b],[0,h+r,a],.89)
    quad([-r,h,a],[-s,k,b],[s,k,b],[r,h,a],.73)
  }
  quad([0,1,-12],[0,2,-21],[0,11,-23],[0,11,-18.6],.17)
  for(const s of [-1,1]) {
    quad([0,.3,6],[19*s,1,-5],[19*s,1,-7.5],[0,-.4,-3.5],.41)
    quad([0,1,-13.5],[7*s,1,-17],[7*s,1,-19],[0,1,-17.5],.36)
    quad([7*s,-2,5],[7*s,-2,-.5],[7*s,.7,-.5],[7*s,.7,4.7],.32)
  }
  // Billboard corners share a position. Tone above 1 selects a signal.
  function lamp(p,tone){quad(p,p,p,p,tone)}
  lamp([19,1,-6],2)
  lamp([-19,1,-6],3)
  lamp([0,-2,2],4)
  lamp([0,1,18],5)
  for(let i=0;i<32;i++){
    const a=i/32,b=(i+1)/32
    quad([-1,a,0],[1,a,0],[1,b,0],[-1,b,0],6)
  }
  const g=new BufferGeometry()
  g.setIndex(indices)
  g.setAttribute('position',new Float32BufferAttribute(positions,3))
  g.setAttribute('tone',new Float32BufferAttribute(tones,1))
  g.setAttribute('uv',new Float32BufferAttribute(uvs,2))
  return g
}

const vertexShader=/* glsl */`
  uniform float time,night;
  attribute float tone;
  attribute vec4 signals;
  varying vec4 wash;
  varying vec2 mark;
  varying float mode;
  void main(){
    vec4 eye=viewMatrix*instanceMatrix*vec4(position,1.);
    mode=tone;
    mark=uv;
    float opacity=signals.x;
    vec3 shade=mix(vec3(.138,.12,.265),vec3(.754,.728,.817),tone);
    shade+=signals.z*vec3(.385,.275,.132)*tone;
    wash=vec4(shade*(1.-.71*night),opacity*.78);
    if(tone>5.5){
      if(signals.w<.5){gl_Position=vec4(2.,0.,0.,1.);return;}
      float age=position.y;
      vec3 heading=instanceMatrix[2].xyz;
      vec3 source=instanceMatrix[3].xyz;
      vec3 across=normalize(cross(cameraPosition-source,heading));
      float gust=position.y*15.-time*.24;
      float fray=age*(.83*sin(4.*gust)+1.87*cos(1.8*gust));
      float w=position.x*(3.3+4.9*age);
      vec3 p=source-(44.+931.*age)*heading+across*(w+fray);
      eye=viewMatrix*vec4(p,1.);
      mark=position.xy;
      wash=vec4(1.3,.757,.691,opacity*(.61-.58*night));
    }else if(tone>1.5){
      bool white=tone>4.5, belly=tone>3.5&&!white;
      float light=white ? signals.z : belly ? signals.y : .37+.67*signals.y;
      vec3 hue=white ? vec3(1.55,1.15,.7) :
        tone>2.5&&tone<3.5 ? vec3(.32,1.24,.93) : vec3(1.64,.28,.13);
      float strength=white ? .12+.97*light+.22*signals.w : light*(.46+.75*night);
      wash=vec4(hue*(1.+light),opacity*min(1.,strength));
      eye.xy+=uv*(white ? 3.96+1.96*light : 4.37);
    }
    wash.a*=1.-smoothstep(5800.,7430.,-eye.z);
    gl_Position=projectionMatrix*eye;
  }
`
const fragmentShader=/* glsl */`
  varying vec4 wash;
  varying vec2 mark;
  varying float mode;
  void main(){
    float opacity=wash.a;
    if(mode>5.5){
      float x=mark.y;
      float streak=sin(21.*x-.8)+.4*sin(79.*x)+.32*cos(51.*x);
      float silk=1.-smoothstep(.09,.98,abs(mark.x));
      opacity*=silk*smoothstep(0.,.048,x)*(1.-smoothstep(.28,1.,x));
      opacity*=mix(1.,smoothstep(-.84,.37,streak),smoothstep(.08,.35,x));
    }else if(mode>1.5)opacity*=exp(-4.33*dot(mark,mark));
    gl_FragColor=vec4(wash.rgb,opacity);
  }
`

// Routes sweep the outskirts and fade into haze before the wrap. Each
// stores a point along its course, heading, grade, speed and half-length.
const courses=[
  [280,716,-2490,6,-1.34,-.028,75,4590],
  [2090,586,2260,0,1.96,.041,91,3940],
  [-2640,1030,1560,2.8,-2.66,.029,83,4150],
  [3624,1484,-2060,6,.275,.007,157,3600,true]
]

export function airways(ctx) {
  const geometry=silver()
  const signals=new InstancedBufferAttribute(new Float32Array(courses.length*4),4)
  geometry.setAttribute('signals',signals.setUsage(DynamicDrawUsage))
  const material=new ShaderMaterial({name:'Evening arrivals',uniforms:{night:ctx.u.night,time:ctx.u.time},
    vertexShader,fragmentShader,side:DoubleSide,transparent:true,depthWrite:false})
  material.forceSinglePass=true
  const aircraft=new InstancedMesh(geometry,material,courses.length)
  aircraft.name='Evening arrivals'
  aircraft.userData.dynamic=true
  aircraft.frustumCulled=false
  aircraft.instanceMatrix.setUsage(DynamicDrawUsage)
  aircraft.count=0
  ctx.scene.add(aircraft)
  const routes=courses.map(([x,y,z,start,yaw,grade,speed,half,stream])=>{
    const attitude=new Euler(-Math.atan(grade),yaw,0,'YXZ')
    const model=new Matrix4().makeRotationFromEuler(attitude)
    const forward=new Vector3().setFromMatrixColumn(model,2)
    return {origin:new Vector3(x,y,z),start,speed,half,stream,model,forward}
  })
  const sphere=new Sphere(new Vector3(),32),p=new Vector3()
  return (t,view)=>{
    let count=0
    for(let i=0;i<routes.length;i++) {
      const {origin,start,speed,half,stream,model,forward}=routes[i]
      const u=(t-start)*speed
      const d=u-Math.floor(.5+u/(2*half))*2*half
      p.copy(origin).addScaledVector(forward,d)
      sphere.center.copy(p).addScaledVector(forward,stream?-476:0)
      sphere.radius=stream?516:32
      if(!view.intersectsSphere(sphere))continue
      const opacity=Math.min(1,(half-Math.abs(d))*.00088)
      const pulse=Math.pow(.5+.5*Math.cos(5.25*t+i*3.46),16)
      const phase=(1.17-.047*i)*t+i*2.81-.56+.17*Math.sin(.48*t+i)
      const glint=Math.pow(.5+.5*Math.cos(phase),13)
      aircraft.setMatrixAt(count,model.setPosition(p))
      signals.setXYZW(count++,opacity,pulse,glint,stream?1:0)
    }
    aircraft.visible=count>0
    aircraft.count=count
    if(count)aircraft.instanceMatrix.needsUpdate=signals.needsUpdate=true
  }
}
