import {
  Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry,
  Mesh, ShaderMaterial, Vector3, MathUtils
} from 'three'

// A few strokes of dry ink take the place of airborne grit at high
// speed. Their nibs hang in the world. The length of the mark is how
// far the air passes the traveller in a fraction of a second.
const vertex=/* glsl */`
attribute vec4 seed;
uniform float time,night,paint,pressure;
uniform vec3 current,sun;
varying vec4 ink;
varying vec2 across;
varying float burst;
void main() {
  // A deep fall stretches each fleck into two or three strands.
  // Grow the wind gradually and retain its direction through the catch.
  burst=smoothstep(.25,.94,pressure);
  vec3 drift=vec3(.58,.087,.19)*time*(.69+.52*seed.w);
  vec3 cell=seed.xyz*48.+drift-cameraPosition;
  vec3 offset=mod(cell+24.,48.)-24.;
  float z=length(offset);
  float h=fract(dot(seed.xyz,vec3(48.742,9.17,85.09))+.37);
  float turn=seed.w*19.+dot(floor((cell+24.)/48.),vec3(.73,2.11,4.884));
  float light=.5+.5*sin(turn+.73*time);
  float u=position.y;
  vec3 air=mat3(viewMatrix)*current;
  vec3 origin=mat3(viewMatrix)*offset;
  float exposure=(.006+.038*seed.w)*(.44+.56*pressure)*(1.+.32*burst);
  vec3 v=origin+air*(u-.62)*exposure;
  vec2 tangent=origin.xy*air.z-air.xy*origin.z;
  vec2 side=vec2(-tangent.y,tangent.x)*inversesqrt(max(dot(tangent,tangent),.00001));
  float spread=clamp(length(tangent)*exposure/max(1.,origin.z*origin.z),0.,.36);
  float coverage=smoothstep(.014,.073,spread)*(1.-smoothstep(.17,.36,spread));
  float radius=(.00086+.00116*h*h)*(1.+.48*burst);
  // Flake the pointed end into a couple of short separate bristles.
  v.xy+=side*radius*max(.01,-origin.z)*(position.x+.23*sin(9.*u+turn));
  gl_Position=projectionMatrix*vec4(v,1.);
  float warm=smoothstep(-.4,.86,dot(sun,offset)/max(.01,z));
  vec3 day=mix(vec3(.61,.813,1.18),vec3(1.64,.998,.714),warm);
  vec3 color=mix(day,vec3(.437,.76,1.31),night);
  if(h<.158)color=vec3(1.32,.36,.39);
  vec3 accent=h<.26?vec3(1.69,.093,.61):h<.66?vec3(1.92,1.14,.95):vec3(.47,1.09,1.89);
  color=mix(color,accent,.82*burst);
  float fade=smoothstep(2.,6.,-origin.z)*(1.-smoothstep(16.,23.9,z));
  fade*=smoothstep(.28,.84,light)*smoothstep(.085,.31,length(origin.xy)/max(.001,-origin.z));
  if(gl_InstanceID>=620)fade*=burst;
  ink=vec4(color,paint*pressure*coverage*fade*(.24+.54*h)*(1.+.91*burst));
  across=vec2(position.x,u);
}`
const fragment=/* glsl */`
varying vec2 across;
varying vec4 ink;
varying float burst;
void main(){
  float u=across.y;
  float taper=smoothstep(0.,.35,u)*(1.-smoothstep(.38,1.,u));
  float w=taper*.6;
  float alpha=1.-smoothstep(w*.38,w+.24,abs(across.x));
  float bristle=1.-smoothstep(.037,.16,abs(across.x+.78));
  float hair=(1.-smoothstep(.04,.12,abs(across.x-.71)))*
    smoothstep(.21,.25,u)*(1.-smoothstep(.76,.85,u));
  vec3 color=mix(ink.rgb,vec3(1.92,.088,.48),burst*.81*bristle);
  gl_FragColor=vec4(color,min(.98,ink.a*taper*(alpha+(.45+.48*burst)*bristle+.56*hair*burst)));
}`

export function air(ctx) {
  const geo=new InstancedBufferGeometry()
  const strip=[],indices=[]
  for(let i=0;i<=6;i++){
    strip.push(-1,i/6,0,1,i/6,0)
    const k=i*2
    if(i)indices.push(k-2,k,k-1,k,k+1,k-1)
  }
  geo.setAttribute('position',new Float32BufferAttribute(strip,3))
  geo.setIndex(indices)
  geo.instanceCount=1632
  let n=71773
  const seeds=Float32Array.from({length:geo.instanceCount*4},
    ()=>((n=Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
  geo.setAttribute('seed',new InstancedBufferAttribute(seeds,4))
  const pressure={value:0},current={value:new Vector3()}
  const material=new ShaderMaterial({
    uniforms:{...ctx.u,pressure,current},
    transparent:true,depthWrite:false,vertexShader:vertex,fragmentShader:fragment
  })
  const draft=new Mesh(geo,material)
  draft.userData.dynamic=true
  draft.name='Flecks of air'
  draft.frustumCulled=false
  draft.visible=false
  ctx.scene.add(draft)
  ctx.tick(()=>{
    const a=ctx.action
    const enabled=a&&(a.mode==='air'||a.mode==='swing'||a.mode==='jump')
    const speed=enabled?a.velocity.length():0
    draft.visible=speed>37&&ctx.u.paint.value>.001
    if(!draft.visible)return
    current.value.copy(a.velocity)
    pressure.value=MathUtils.smoothstep(speed,37,99)
    geo.instanceCount=pressure.value>.25?1632:620
  })
}
