import {
  Box3, BufferGeometry, DoubleSide, Float32BufferAttribute, InstancedBufferAttribute,
  InstancedBufferGeometry, Mesh, ShaderMaterial, Vector3
} from 'three'
import { aerial } from '../../../render/aerial.js'
import { estuaryEnd,silhouettes } from './boroughs.js'
import { perspective } from './perspective.js'

const vertex=/* glsl */`
  attribute vec4 bounds, altitude, dye;
  attribute vec2 finish;
  varying vec3 point, shade, cell;
  varying vec2 glazing;
  uniform vec3 sun;
  uniform float night;
  void main(){
    mat2 turn=mat2(altitude.z,-altitude.w,altitude.w,altitude.z);
    vec2 eye=(cameraPosition.xz-bounds.xy)*turn;
    vec2 quadrant=step(vec2(0.),eye)*2.-1.;
    // Each side can flip across the centre of the building independently.
    // The adjacent wall and roof keep their texture coordinates.
    vec2 local=position.xz*mix(vec2(1.),quadrant,normal.xz);
    vec2 v=bounds.xy+turn*(local*bounds.zw*mix(1.,finish.y,position.y));
    vec2 face=turn*(normal.xz*quadrant);
    point=vec3(v.x,mix(altitude.x,altitude.y,position.y),v.y);
    float pitch=max(1.,dot(normal.xz,bounds.wz));
    vec2 bays=vec2(pitch*.314,(altitude.y-altitude.x)*.264);
    cell=vec3((uv*bays+floor(finish.x*vec2(219.,329.)))/vec2(24.,32.),dye.w-1.);
    float tonality=fract(finish.x*47.13);
    float salt=.23+.87*tonality;
    float high=smoothstep(7.,98.,point.y);
    float sunlit=max(0.,dot(face,sun.xz))*(.25+high)*salt;
    sunlit+=normal.y*(.134+.39*high)*salt;
    vec3 shadow=dye.rgb*vec3(.34,.41,.567)+vec3(.024,.021,.078);
    vec3 pink=dye.rgb*vec3(1.156,.83,.64)+vec3(.35,.148,.099);
    vec3 light=mix(shadow,pink,min(sunlit,1.));
    light*=.65+.31*high+.14*face.x+.15*tonality;
    shade=mix(light,shadow*vec3(.36,.44,.69),night);
    glazing=vec2(sunlit,high);
    if(normal.y>.5)cell.z=-1.;
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
  }
`

const fragment=/* glsl */`
  uniform highp sampler2DArray plates;
  uniform vec3 sun;
  uniform float night, paint;
  varying vec3 point, shade, cell;
  varying vec2 glazing;
  ${aerial}
  ${perspective}
  void main(){
    vec3 light=shade;
    float warm=glazing.x*(1.-night);
    if(cell.z>=0.){
      vec4 face=texture(plates,cell);
      vec3 sky=vec3(.28,.36,.576)+vec3(1.41,.53,.249)*warm;
      light*=face.r*1.61;
      light+=face.g*sky*(.69+.37*glazing.y);
      light+=(face.b*vec3(1.91,.96,.46)+face.a*vec3(.67,1.33,1.58))*(.77+1.14*night);
      vec2 windows=texture(plates,vec3(cell.xy*vec2(.23,.31),cell.z)).ba;
      light+=night*(windows.x*vec3(1.62,.81,.39)+windows.y*vec3(.41,1.11,1.64));
    }
    vec3 pigment=air(light,point);
    vec2 ray=point.xz-cameraPosition.xz;
    float f=1.-smoothstep(1900.,6590.,length(ray));
    vec3 sky=dissolve(pigment,point);
    float relief=(.121+.092*glazing.y+.147*night)*(.25+.75*f);
    vec3 color=mix(sky,light,relief*(.61+.39*paint));
    // Behind the closer towers, the roofs go blue well before the glass.
    float highView=smoothstep(136.,330.,cameraPosition.y)*paint*(1.-night);
    float cloud=pow(1.-glazing.y*.31,2.);
    float quiet=highView*(1.-smoothstep(2630.,6300.,length(ray)));
    vec3 pool=vec3(.081,.08,.219)+vec3(.144,.07,.098)*glazing.y;
    float ratio=.36*quiet*cloud*(1.-clamp(warm,.0,1.));
    color=mix(color,pool,ratio*.857);
    float west=clamp(dot(normalize(sun.xz),ray/max(.05,length(ray))),0.,1.);
    float haze=west*west*west*smoothstep(2520.,5000.,length(ray));
    color=mix(color,vec3(1.02,.669,.581),highView*haze*.857*.51);

    color+=vec3(.131,.035,.018)*quiet*min(1.,warm)*glazing.y*.92;
    // Broken upper floors and the last handful of occupied windows.
    float range=length(ray);
    float airlight=smoothstep(108.,324.,cameraPosition.y)*(1.-smoothstep(3020.,5100.,range))*paint;
    vec2 coffer=cell.xy*vec2(4.7,7.13);
    float warmPlane=clamp(warm*.92,.0,1.);
    float corner=fract(cell.y*1.53+cell.x*.41);
    float glimmer=1.-smoothstep(.028,.179,abs(corner-.53));
    float wash=.79*airlight*smoothstep(3.,98.,point.y);
    float poolLight=(1.11-.24*night)*airlight*smoothstep(-33.,31.,point.y);
    if(cell.z>=0. && airlight>.01) {
      vec4 pane=texture(plates,vec3(coffer*vec2(.085,.077),cell.z));
      float rise=glazing.y*glazing.y;
      float signal=smoothstep(.03,.58,pane.g);
      vec3 lightBand=vec3(.094,.195,.238)*(.46+.54*rise);
      vec3 sunset=vec3(.73,.27,.039)+vec3(.133,-.082,.13)*rise;
      vec3 heat=mix(lightBand,sunset,warmPlane);
      vec3 gloss=heat*(.078+.657*signal+.34*glimmer*min(1.,signal+.19));
      color+=wash*gloss*(1.-night);
      vec2 row=pane.ba*(.36+.96*pane.ba);
      vec3 office=row.x*vec3(1.44,.688,.35)+row.y*vec3(.38,1.08,1.32);
      color+=poolLight*office*(.53+.68*night);
    }
    gl_FragColor=vec4(color,1.);
  }
`

// The three planes are a roof and a pair of adjacent walls. Only the
// two street-facing walls that can be seen by the camera need vertices.
function prism(){
  const g=new InstancedBufferGeometry()
  const p=[],n=[],uv=[],indices=[]
  function face(axis,corners){
    const i=p.length/3
    for(const v of corners){
      p.push(...v)
      n.push(...axis)
    }
    uv.push(0,0,1,0,1,1,0,1)
    indices.push(i,i+1,i+2,i+2,i+3,i)
  }
  face([1,0,0],[[.5,0,-.5],[.5,0,.5],[.5,1,.5],[.5,1,-.5]])
  face([0,0,1],[[-.5,0,.5],[.5,0,.5],[.5,1,.5],[-.5,1,.5]])
  face([0,1,0],[[-.5,1,-.5],[.5,1,-.5],[.5,1,.5],[-.5,1,.5]])
  g.setAttribute('position',new Float32BufferAttribute(p,3))
  g.setAttribute('normal',new Float32BufferAttribute(n,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  return g
}

function mainland(ctx,skyline){
  const vertices=[],indices=[],boxes=[]
  function strip(x1,x2,z1,z2){
    const i=vertices.length/3
    vertices.push(x1,-19.9,z1,x2,-19.9,z1,x2,-19.9,z2,x1,-19.9,z2)
    indices.push(i,i+1,i+2,i+2,i+3,i)
    boxes.push(new Box3(new Vector3(Math.min(x1,x2),-22.8,z1),new Vector3(Math.max(x1,x2),-19.9,z2)))
  }
  function quay(x1,x2,z){
    const i=vertices.length/3
    vertices.push(x1,-19.9,z,x2,-19.9,z,x2,-22.8,z,x1,-22.8,z)
    indices.push(i,i+1,i+2,i+2,i+3,i)
  }
  for(const dir of [-1,1]){
    strip(dir*1810,dir*8500,-135,2790)
    strip(dir*2060,dir*8500,-2780,-662)
    strip(dir*estuaryEnd,dir*8500,-662,-135)
    quay(dir*1810,dir*estuaryEnd,-135)
    quay(dir*2060,dir*estuaryEnd,-662)
  }
  strip(-8500,8500,2790,8500)
  strip(-8500,8500,-8500,-2780)
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
  geometry.setIndex(indices)
  const {sun,night,fabric}=skyline.material.uniforms
  const material=new ShaderMaterial({
    uniforms:{sun,night,fabric},side:DoubleSide,
    vertexShader:/* glsl */`
      varying vec3 point;
      void main(){
        point=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:/* glsl */`
      uniform sampler2D fabric;
      uniform vec3 sun;
      uniform float night;
      varying vec3 point;
      ${aerial}
      ${perspective}
      void main(){
        vec2 p=point.xz;
        vec2 paper=texture2D(fabric,mat2(.985,.174,-.174,.985)*p/2340.).rg;
        vec3 pigment=vec3(.117,.09,.174)+vec3(.298,.223,.246)*(paper.r-.32);
        pigment*=1.-.47*night;
        vec3 street=dissolve(air(pigment,point),point);
        float d=length(point-cameraPosition);
        street+=vec3(.98,.47,.219)*paper.g*(.21+.83*night);
        street+=vec3(.16,.108,.14)*(paper.r-.53)*smoothstep(1650.,4200.,d);
        float height=smoothstep(79.,301.,cameraPosition.y);
        float band=height*(1.-smoothstep(2420.,4490.,d))*.94;
        vec3 road=mix(vec3(.149,.101,.201),vec3(.059,.03,.104),night);
        street=mix(street,.67*road+.39*pigment,band*(.41-.14*night));
        street+=band*(paper.r-.51)*vec3(.122,.079,.081);
        gl_FragColor=vec4(street,1.);
      }
    `
  })
  const mesh=new Mesh(geometry,material)
  mesh.name='Distant shore'
  mesh.renderOrder=6
  ctx.scene.add(mesh)
  return {mesh,boxes}
}

// Show a mesh only while one of its boxes is in view.
export function boxed({mesh,boxes}){
  return frustum=>{
    mesh.visible=false
    for(const box of boxes)if(frustum.intersectsBox(box)){
      mesh.visible=true
      break
    }
  }
}

export function vast(ctx,lit,skyline){
  const ground=mainland(ctx,skyline)
  const {sun,night,paint,plates}=lit.uniforms
  const material=new ShaderMaterial({
    uniforms:{sun,night,paint,plates},side:DoubleSide,
    vertexShader:vertex,fragmentShader:fragment
  })
  const sectors=Array.from({length:8},()=>({
    bounds:[],altitude:[],dye:[],finish:[],
    boxes:[new Box3(),new Box3(),new Box3()]
  }))
  const p=new Vector3()
  silhouettes((x,z,w,d,base,h,color,kind,a,seed,taper)=>{
    const octant=Math.floor((Math.atan2(x,z)+Math.PI)*(4/Math.PI))%8
    const part=sectors[octant]
    part.bounds.push(x,z,w,d)
    part.altitude.push(base,h,Math.cos(a),Math.sin(a))
    part.dye.push((color>>16)/255,((color>>8)&255)/255,(color&255)/255,kind)
    part.finish.push(seed,taper)
    const r2=x*x+z*z
    const bounds=part.boxes[r2<14000000?0:r2<27000000?1:2]
    bounds.expandByPoint(p.set(x-.5*(w+d),base,z-.5*(w+d)))
    bounds.expandByPoint(p.set(x+.5*(w+d),h,z+.5*(w+d)))
  })
  const trims=sectors.map(part=>{
    const geometry=prism()
    for(const key of ['bounds','altitude','dye','finish']){
      const attr=new InstancedBufferAttribute(new Float32Array(part[key]),key==='finish'?2:4)
      geometry.setAttribute(key,attr)
    }
    geometry.instanceCount=part.finish.length/2
    const mesh=new Mesh(geometry,material)
    mesh.name='Outer skyline'
    mesh.frustumCulled=false
    mesh.renderOrder=5
    ctx.scene.add(mesh)
    return {mesh,boxes:part.boxes}
  })
  return [ground,...trims]
}
