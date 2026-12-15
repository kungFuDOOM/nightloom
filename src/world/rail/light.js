import { FrontSide, ShaderMaterial } from 'three'
import { Batch, rng } from '../batch.js'
import { pitch } from './cars.js'

// All the light on the track shares one moving mesh. The thin flares
// and the shadow are parallel to their receivers and fade at the edges.
export function movingLight(ctx,states) {
  return new ShaderMaterial({
    uniforms:{night:ctx.u.night,paint:ctx.u.paint,states:{value:states}},
    side:FrontSide,
    depthWrite:false,
    transparent:true,
    vertexShader:/*glsl*/`
      uniform vec4 states[${states.length}];
      attribute vec3 color, surface;
      varying float pace;
      varying vec3 mark;
      varying vec3 p;
      varying vec2 st;
      void main() {
        vec4 train=states[int(surface.x)];
        if(train.w<0.) {
          gl_Position=vec4(2.,2.,2.,1.);
          return;
        }
        pace=train.w;
        mark=color;
        st=uv;
        vec4 world=modelMatrix*vec4(position,1.);
        world.xz+=train.xy;
        p=world.xyz;
        gl_Position=projectionMatrix*viewMatrix*world;
      }
    `,
    fragmentShader:/*glsl*/`
      varying float pace;
      uniform float night;
      uniform float paint;
      varying vec3 mark;
      varying vec3 p;
      varying vec2 st;
      void main() {
        vec2 q=2.*st-1.;
        vec3 eye=cameraPosition-p;
        float reach=length(eye);
        float fade=1.-smoothstep(39.,108.,reach);
        vec4 result;
        if (mark.x<.5) {
          float shade=1.-smoothstep(.5,1.,abs(q.y));
          shade*=1.-smoothstep(.974,1.,abs(q.x));
          result=vec4(.069,.045,.158,shade*.61);
        } else if (mark.x<1.5) {
          float a=1.-smoothstep(.12,1.,abs(q.y));
          a*=smoothstep(0.,.097,st.x)*(1.-smoothstep(.1,1.,st.x));
          float glint=1.-smoothstep(.015,.08,abs(q.y));
          a*=.145+.41*glint+.13*night;
          result=vec4(1.1,.94,.6,a);
        } else if (mark.x<2.5) {
          float r=dot(q,q);
          float a=pow(max(0.,1.-r),3.);
          float line=(1.-smoothstep(.002,.054,abs(q.y)))*(1.-abs(q.x));
          a=(a*.28+.41*line)*pow(max(0.,mark.z*eye.x/reach),1.7);
          result=vec4(mix(vec3(1.35,.18,.22),vec3(1.47,1.2,.82),mark.y),a*paint);
        } else {
          float spot=sin(p.x*.48 + mark.z);
          float accent=.1+.8*smoothstep(.15,.97,spot);
          float a=(1.-smoothstep(.02,1.,abs(q.y)))*smoothstep(.0,.86,st.x);
          vec3 ink=mix(vec3(.91,.22,.4),vec3(.35,.84,.93),mark.y);
          ink=mix(ink,vec3(1.4,1.2,.91),step(.91,mark.y));
          result=vec4(ink,a*accent*paint*pace);
        }
        result.a*=fade;
        gl_FragColor=result;
      }
    `
  })
}

export function spill(cars, sign) {
  const b = new Batch()
  const half = .5*pitch*cars
  b.push(0,0,0,sign > 0 ? 0 : Math.PI)
  const x = half+.48, z = 1.88
  b.quad([-x,.034,z],[x,.034,z],[x,.034,-z],[-x,.034,-z],[0,0,0])
  for (const s of [-1,1]) {
    const a = .75*s
    b.quad([half,.039,a+.196],[half+11,.039,a+.86],[half+11,.039,a-.86],[half,.039,a-.196],[1,0,0])
  }
  for (const end of [-1,1]) {
    b.push(end*(half+.028),0,0,Math.PI*.5*end)
    for (const x of [-.912,.912]) {
      b.quad([x-.664,.757,0],[x+.664,.757,0],[x+.664,1.715,0],[x-.664,1.715,0],[2,end>0?1:0,end*sign])
    }
    b.pop()
    const random = rng(283+end)
    for (let i=0;i<cars;i++) {
      const centre = half - pitch*(i+.5)
      for (const height of [3.269,2.426,1.719,1.42,1.219,.916]) {
        const dx = .68+random()*2.02
        const u = centre + random()*14 - 7, v = u+dx
        const y = height+.044*random(), h = .021+.01*random()
        const style = [3, height>2 ? 1 : random(), random()*21]
        const z = end*1.585
        if (end === 1) b.quad([u,y,z],[v,y-h,z],[v,y+h,z],[u,y+.006,z],style)
        else b.quad([u,y+.006,z],[v,y+h,z],[v,y-h,z],[u,y,z],style)
      }
    }
  }
  b.pop()
  return b.geometry()
}
