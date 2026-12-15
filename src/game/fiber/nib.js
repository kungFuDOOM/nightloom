import * as T from 'three'

// Shared drawing surface for the filament and the little torn-off marks.
// Each sample stores its actual position and tangent. Expand across the
// projected tangent at draw time so that an orbit can also happen on pause.
const vertexShader = /*glsl*/`
uniform vec4 viewport;
uniform float paint;
uniform vec3 face;
attribute vec4 ink;
attribute vec4 nib;  // side, half-width in metres, optical minimum, keyline (-1 for speed marks)
attribute vec3 along;
attribute float fiberAngle;
varying vec4 colorInk;
varying vec4 stroke;

void main() {
  vec3 p=(modelViewMatrix*vec4(position,1.)).xyz;
  vec3 t=mat3(modelViewMatrix)*along;
  vec2 delta=p.xy*t.z-t.xy*p.z;
  vec2 side=vec2(-delta.y,delta.x)*inversesqrt(max(dot(delta,delta),1.e-10));
  float height=viewport.w;
  float scale=clamp(height/900.,.83,1.85);
  float width=nib.y*projectionMatrix[1][1]*.5*height/max(.08,-p.z);
  float radius=min(4.8*scale,max(scale*nib.z,width));
  float edge=max(0.,nib.w)*paint*scale;
  float offset=(radius+edge+1.)*nib.x;
  stroke=vec4(offset,radius,edge,fiberAngle);
  colorInk=ink;
  // Only the binding carries a keyline. Keep the functional filament in
  // the base-material view, leaving the bristles and speed accents out.
  if(nib.w>0.) colorInk.rgb=mix(vec3(.78,.81,.89),ink.rgb,paint);
  else colorInk.a*=paint;
  // A trailing accent can otherwise cut across her eyes from a low orbit.
  // Measure in metres on the plane of her face, in this render's camera.
  if(nib.w<0.){
    vec3 head=(viewMatrix*vec4(face,1.)).xyz;
    float gap=length(head.xy*p.z-p.xy*head.z)/max(.08,-p.z);
    colorInk.a*=smoothstep(.32,.61,gap)*smoothstep(1.6,5.4,-head.z);
  }
  colorInk.a*=smoothstep(.2,.94,-p.z);
  gl_Position=projectionMatrix*vec4(p,1.);
  gl_Position.xy+=side*(2.*offset*gl_Position.w)/viewport.zw;
}`

const fragmentShader = /*glsl*/`
varying vec4 colorInk;
varying vec4 stroke;
void main() {
  // Integrated coverage for highlights narrower than a pixel. One heavier
  // indigo edge keeps the silver legible against sunlit concrete or sky.
  float d=abs(stroke.x);
  float coverage=clamp(stroke.y+.5-d,0.,1.)-clamp(.5-stroke.y-d,0.,1.);
  float edge=stroke.z*clamp(.68+.6*stroke.x,.24,1.);
  float outline=max(0.,clamp(stroke.y+edge+.5-d,0.,1.)-clamp(stroke.y+.5-d,0.,1.));
  float a=coverage+.78*outline;
  vec3 pigment=colorInk.rgb;
  // Resolve the rolled edge and a narrow part in the fibres only where
  // they're wide enough. A single silver line survives in the distance.
  float relief=smoothstep(1.08,2.78,stroke.y)*smoothstep(.0,.31,stroke.z);
  if(relief>0.){
    float x=stroke.x/stroke.y;
    float part=.56*sin(stroke.w);
    float ridge=1.-smoothstep(.03,.28,abs(x-part));
    float key=1.-smoothstep(.0,.33,abs(x+part+.17));
    float turn=smoothstep(.35,1.,abs(x));
    pigment-=relief*(vec3(.214,.15,.037)*turn+vec3(.16,.09,.02)*ridge);
    pigment+=relief*vec3(.22,.27,.17)*key;
  }
  pigment=mix(vec3(.105,.065,.218),pigment,coverage/max(a,.001));
  gl_FragColor=vec4(pigment,a*colorInk.a);
}`

export function createNib(ctx) {
  const viewport=new T.Vector4(),face=new T.Vector3()
  const material=new T.ShaderMaterial({
    vertexShader,fragmentShader,
    uniforms:{viewport:{value:viewport}, face:{value:face}, paint:ctx.u.paint},
    depthTest:true,depthWrite:false,transparent:true,
    side:T.DoubleSide,forceSinglePass:true
  })
  // Two spools of 187 points, four gestures of nine and up to 28 flecks of three.
  const stride=15, limit=512
  const data=new Float32Array(2*limit*stride)
  const vertices=new T.InterleavedBuffer(data,stride).setUsage(T.DynamicDrawUsage)
  const geometry=new T.BufferGeometry()
  for(const [name,n,offset] of [['position',3,0],['along',3,3],['ink',4,6],['nib',4,10],['fiberAngle',1,14]])
    geometry.setAttribute(name,new T.InterleavedBufferAttribute(vertices,n,offset))
  const index=new T.BufferAttribute(new Uint16Array(6*limit),1).setUsage(T.DynamicDrawUsage)
  geometry.setIndex(index)
  const mesh=new T.Mesh(geometry,material)
  mesh.name='Silverpoint'
  mesh.frustumCulled=false
  mesh.visible=false
  mesh.renderOrder=12
  mesh.onBeforeRender=renderer=>renderer.getCurrentViewport(viewport)
  ctx.scene.add(mesh)

  let count=0, size=0, start=0
  function begin(){ start=count }

  function point(p,radius,color,alpha=1,minimum=0,edge=0,angle=0) {
    if(count>=limit) return
    for(let i=0,j=count*2*stride; i<2; i++,j+=stride) {
      data[j]=p.x; data[j+1]=p.y; data[j+2]=p.z
      data[j+6]=color[0]; data[j+7]=color[1]; data[j+8]=color[2]; data[j+9]=alpha
      data[j+10]=2*i-1; data[j+11]=radius; data[j+12]=minimum; data[j+13]=edge
      data[j+14]=angle
    }
    count++
  }

  function end() {
    const indices=index.array
    const pair=stride*2
    for(let i=start;i<count;i++) {
      const j=i*pair
      const a=i===start?j:j-pair, b=i===count-1?j:j+pair
      for(let k=0;k<3;k++) data[j+3+k]=data[j+stride+3+k]=data[b+k]-data[a+k]
      if(i===start) continue
      const v=i*2
      indices[size++]=v-2; indices[size++]=v-1; indices[size++]=v
      indices[size++]=v; indices[size++]=v-1; indices[size++]=v+1
    }
  }
  function flush() {
    mesh.visible=size>0
    geometry.setDrawRange(0,size)
    if(mesh.visible) {
      vertices.clearUpdateRanges()
      vertices.addUpdateRange(0,count*2*stride)
      vertices.needsUpdate=true
      index.clearUpdateRanges()
      index.addUpdateRange(0,size)
      index.needsUpdate=true
    }
    count=size=start=0
  }
  return {begin,point,end,flush,face}
}
