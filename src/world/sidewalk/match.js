import {surfaceOffset} from '../../render/offset.js'
import { BufferAttribute, IcosahedronGeometry, Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from 'three'
import { shadowCode } from '../../render/shadows.js'
import { clamp, pi } from './pattern.js'

// A trap, a pause to sight the other player and a low pass. Both feet
// and the ball sample this same clock, including on a cut into the park.
const beat=3.871, travel=1.927, launch=.354, radius=.112
const smooth=x=>(x=clamp(x),x*x*(3-2*x))
export function kick(a,t){
  const phase=(t+(a.side<0?beat:0))%(2*beat)
  const clock=phase>beat?phase-2*beat:phase
  const receive=clock+beat-travel
  const arc=clamp(clock/.162,-1,1)
  a.punch=smooth((.54-Math.abs(clock))/.381)
  a.swing=Math.sin(arc*pi*.5)*a.punch
  a.trap=smooth((.354-Math.abs(receive))/.292)
  a.balance=smooth((.843-Math.abs(clock))/.615)+.418*a.trap
  a.eyes=smooth((receive+.934)/.963)*(1-smooth((clock-.053)/.852))
  a.kickZ=(launch-radius)/a.scale-.201
}

// The twelve dark panels of a truncated icosahedron. Project each point
// onto its triangular face and cut one third of the way along each edge.
const leather=/* glsl */`
vec3 q=abs(normalize(vBoard));
float golden=1.618034;
vec3 planes=q*golden+q.yzx*.618034;
float cut=max(dot(q,vec3(1.)),max(planes.x,max(planes.y,planes.z)));
vec3 corners=q+q.yzx*golden;
float panel=2.618034*max(corners.x,max(corners.y,corners.z))/cut;
float inset=clamp(fwidth(panel),.015,.18);
lit*=mix(vec3(1.),vec3(.151,.142,.254),smoothstep(2.949-inset,2.949+inset,panel));
`
function ball(ctx){
  const g=new IcosahedronGeometry(radius,2)
  const n=g.attributes.position.count
  for(const [name,values] of [['color',[1,.913,.746]],['surface',[9,0,1]]]){
    const a=new Float32Array(n*3)
    for(let i=0;i<n;i++)a.set(values,3*i)
    g.setAttribute(name,new BufferAttribute(a,3))
  }
  const item=new Mesh(g,ctx.material({name:'Leather panels',dynamic:true,finish:leather}))
  item.name='Sidewalk • pickup game'
  item.userData.dynamic=true
  item.visible=false
  ctx.scene.add(item)
  return item
}

function shadow(ctx){
  const height={value:radius}
  const material=new ShaderMaterial({
    uniforms:{...ctx.u,height},transparent:true,depthWrite:false,
    ...surfaceOffset(ctx,.61),
    vertexShader:/* glsl */`
      varying vec2 local;
      varying vec3 point;
      void main(){
        point=(modelMatrix*vec4(position,1.)).xyz;
        local=position.xz;
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
      }
    `,
    fragmentShader:/* glsl */`
      uniform vec3 sun;
      uniform float night,height;
      varying vec2 local;
      varying vec3 point;
      `+shadowCode+/* glsl */`
      void main(){
        vec2 a=local+height*sun.xz/sun.y;
        vec2 d=normalize(sun.xz);
        vec2 e=vec2(dot(a,d)*sun.y,d.x*a.y-d.y*a.x);
        float ink=1.-smoothstep(.069,.151,length(e));
        float sole=(1.-smoothstep(.015,.265,length(local)))*clamp(1.41-height*4.,0.,1.);
        if(max(ink,sole)<.002)discard;
        float sunInk=ink*(1.-night)*sunlit(point,vec3(0.,1.,0.));
        gl_FragColor=vec4(.042,.024,.106,max(sole*.76,sunInk*.61));
      }
    `
  })
  const plane=new Mesh(new PlaneGeometry(2.14,4.57).rotateX(-pi*.5),material)
  plane.name='Sidewalk • ball contact'
  plane.userData.dynamic=true
  plane.visible=false
  plane.renderOrder=-1
  ctx.scene.add(plane)
  return {plane,height}
}

function bounce(t,start,duration){
  const f=t-start
  return f>0&&f<duration?4.905*f*(duration-f):0
}

export function passing(ctx){
  const seats=new Map()
  if(!ctx.borough)return seats
  const pairs=(ctx.parkLife??[]).filter(p=>p.role==='football')
  for(let i=1;i<pairs.length;i+=2){
    const a=pairs[i-1],b=pairs[i],yaw=Math.atan2(b.x-a.x,b.z-a.z)
    seats.set(a,{...a,yaw,side:1,design:16})
    seats.set(b,{...b,yaw:yaw+pi,side:-1,design:19})
    const item=ball(ctx),{plane,height}=shadow(ctx)
    const s=Math.sin(yaw),c=Math.cos(yaw)
    const axis=new Vector3(c,0,-s)
    const length=Math.hypot(b.x-a.x,b.z-a.z)-2*launch
    const start=new Vector3(a.x+c*.099+s*launch,a.y,a.z-s*.099+c*launch)
    const reach=(ctx.low?53:78)**2
    ctx.tick((t,dt,camera)=>{
      const phase=t%(2*beat),p=phase%beat,f=Math.min(1,p/travel)
      const move=(length-.059)*f*(1.295-.295*f)+.059*smooth((p-travel)/.126)
      const dx=phase<beat?move:length-move
      const pos=plane.position.set(start.x+s*dx,start.y+.006,start.z+c*dx)
      item.visible=plane.visible=camera.position.distanceToSquared(pos)<reach
      if(!item.visible)return
      const hop=bounce(p,0,.416)+bounce(p,.416,.223)+bounce(p,.639,.104)
      height.value=radius+hop
      item.position.copy(pos)
      item.position.y=start.y+height.value
      item.quaternion.setFromAxisAngle(axis,dx/radius)
    })
  }
  return seats
}
