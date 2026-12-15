import { FrontSide, ShaderMaterial } from 'three'
import { aerial } from '../../render/aerial.js'
import { sheet } from './paint.js'

// The passengers, far wall and reflection move at different rates in the pane.
export function glazing(ctx,map,states) {
  const { w,h,mid,scale,skin,people,wall } = sheet
  return new ShaderMaterial({
    side: FrontSide,
    uniforms: { ...ctx.u, glassAtlas:{value:map},states:{value:states} },
    vertexShader: /*glsl*/`
      uniform vec4 states[${states.length}];
      attribute vec3 color, surface;
      varying float doorTravel;
      varying vec3 world;
      varying vec2 compartment;
      varying vec3 service;
      void main() {
        vec4 train=states[int(surface.x)];
        if(train.z<0.) {
          gl_Position=vec4(2.,2.,2.,1.);
          return;
        }
        doorTravel=train.z;
        vec4 p=modelMatrix*vec4(position,1.);
        p.xz+=train.xy;
        p.z-=color.y*color.z*doorTravel*.395;
        world = p.xyz;
        compartment = uv;
        service = color;
        gl_Position = projectionMatrix * viewMatrix * p;
      }
    `,
    fragmentShader: /*glsl*/`
      uniform sampler2D glassAtlas;
      uniform vec3 sun;
      uniform float night;
      varying float doorTravel;
      uniform float time;
      uniform float paint;
      varying vec3 world;
      varying vec2 compartment;
      varying vec3 service;
      ${aerial}
      vec4 layer(vec2 p, float start, float top, float margin) {
        vec2 uv = vec2(${mid}., start+margin) + ${scale}. * vec2(p.x,top-p.y);
        return texture2D(glassAtlas, vec2(uv.x/${w}.,1.0-uv.y/${h}.));
      }
      void main() {
        vec3 eye = cameraPosition-world;
        vec3 v = normalize(eye);
        float dir = sign(v.z);
        float glancing = 1.0-abs(v.z);
        vec2 ray = -vec2(v.x*dir,v.y)/max(.4,abs(v.z));
        ray *= 1.0-smoothstep(22.,80.,length(eye));
        vec2 uv = compartment;
        float centre=abs(mod(uv.x,4.6)-2.3);
        float opening=service.z*(1.-step(doorTravel,centre));
        ray*=1.+.32*opening;
        vec2 background = clamp(uv+.56*ray, vec2(-8.95,.82), vec2(8.95,3.235));
        // Heads turn, coats sway, shoes stay on the floor. Most of the
        // motion is visible in the open vestibule as the train settles.
        float phase=time*1.86+service.x*2.32+uv.x*.43;
        float tilt=.019*sin(phase)+.008*sin(phase*2.17);
        vec2 motion=vec2(tilt,.007*cos(phase*1.12))*smoothstep(1.37,2.67,uv.y);
        vec2 portrait=clamp(uv+.19*ray+motion,vec2(-9.,1.03),vec2(9.,3.005));
        vec4 crowd = layer(portrait,${6*skin}.+service.x*${people}.,3.04,4.);
        vec3 col = layer(background,${wall}.,3.3,5.).rgb;
        col *= mix(vec3(.68,.86,.87),vec3(1.01,1.07,.96),smoothstep(1.21,2.72,uv.y));
        col *= service.y > 0.0 ? vec3(.98,1.,1.) : vec3(1.10,.954,.95);
        float tube = abs(uv.y+ray.y*.097-2.718);
        float shoulder = smoothstep(1.0,2.65,uv.y);
        float power = .961 + .048*cos(service.x*7.42+floor((uv.x+2.3)/4.6)*3.0);
        col += vec3(.54,.64,.48) * (1.-smoothstep(.007,.031,tube));
        col += vec3(.08,.13,.08) * (1.-smoothstep(.01,.188,tube));
        col = mix(col,crowd.rgb,crowd.a*.958);
        col *= power;
        float cell = world.x - 3.3*v.x;
        float sky = smoothstep(.36,.93,glancing);
        float steel = abs(fract(cell*.181+.057*uv.y)-.5);
        float line = (1.-smoothstep(.011,.082,steel));
        float windows = smoothstep(.28,.29,steel);
        vec3 reflected = vec3(.29,.23,.432) + shoulder*vec3(.34,.16,.12)
          + vec3(.16,.13,.31)*windows + vec3(.99,.49,.15)*line;
        float pane=paint*(1.-opening);
        col = mix(col,reflected,pane*(.078+.43*sky+.07*windows));
        col += pane * vec3(.16,.28,.32) * line*.61;
        col += opening*vec3(.082,.068,.015);
        col *= 1.-.48*opening*smoothstep(doorTravel-.038,doorTravel,centre);
        gl_FragColor = vec4(air(col,world),1.);
      }
    `
  })
}
