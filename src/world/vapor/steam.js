import { Data3DTexture, LinearFilter, RepeatWrapping } from 'three'
import { rng } from '../batch.js'
import { aerial } from '../../render/aerial.js'
import { shadowCode } from '../../render/shadows.js'

// A tile of continuous currents. The first two components push a plume
// sideways. The others are used to break up the trailing edges independently.
export function eddies() {
  const random = rng(56375), n = 32
  const bytes = new Uint8Array(n*n*n*4)
  const samples = new Uint8Array(4*4*4*4)
  for (let i = 0; i < samples.length; i++) samples[i] = random() * 256
  function ease(i) {
    const t = (i & 7) / 8
    return t * t * (3 - 2 * t)
  }
  function row(x,y,z,c,fx) {
    const i = ((z & 3)*4 + (y & 3))*16 + c
    const u = samples[i + x*4], v = samples[i + ((x+1) & 3)*4]
    return u + (v-u)*fx
  }
  let cursor = 0
  for (let z = 0; z < n; z++) {
    const fz = ease(z)
    for (let y = 0; y < n; y++) {
      const fy = ease(y)
      for (let x = 0; x < n; x++) {
        const fx = ease(x), i = x >> 3, j = y >> 3, k = z >> 3
        for (let c = 0; c < 4; c++) {
          const lo = (1-fy)*row(i,j,k,c,fx) + fy*row(i,j+1,k,c,fx)
          const hi = (1-fy)*row(i,j,k+1,c,fx) + fy*row(i,j+1,k+1,c,fx)
          bytes[cursor++] = lo + (hi-lo)*fz + .5
        }
      }
    }
  }
  const map = new Data3DTexture(bytes,n,n,n)
  map.wrapS = map.wrapT = map.wrapR = RepeatWrapping
  map.minFilter = map.magFilter = LinearFilter
  map.needsUpdate = true
  return map
}

const common = /* glsl */`
uniform float time, wind, night, paint;
uniform vec3 sun;
varying vec4 outlet;
varying vec3 form, exitPoint;
varying vec2 drift, phase;
varying float travel, held;
varying float sunlight;
const vec2 spread = vec2(.59,.43);
`

// Only the far walls of this volume are drawn, including when the camera is
// inside. Its cross section grows with height and leans with the wind.
export const vertex = /* glsl */`
${common}
#ifdef ROOFLIGHT
${shadowCode}
#endif
attribute vec4 opening;
attribute vec3 shape;
void main() {
  outlet = opening;
  form = shape;
  float h = position.y + .5;
  float t = time + shape.y*23.;
  float speed = (.33+.098*shape.z)/sqrt(opening.w);
  float s = t*min(1.,sqrt(3./opening.w));
  float breeze = (.34+.57*wind+.085*sin(s*.91)+.065*sin(s*1.42))*(.78+.38*shape.y);
  drift = vec2(1.,.35)*breeze;
  phase = vec2(sin(s*1.77),cos(s*1.19));
  // The broad current is continuous. Hold the tips of the finer flicks for
  // a few frames, with a short ease into the next drawing.
  travel = t*speed;
  float frame = fract(t*14.);
  held = (frame-smoothstep(.7,.96,frame))*speed*paint/14.;
  #ifdef ROOFLIGHT
    // Sample the heart of the plume once for the whole column.
    vec3 heart = vec3(drift.x*.1,.275,drift.y*.1);
    sunlight = sunlit(opening.xyz+opening.w*heart,vec3(0.,1.,0.));
  #else
    sunlight = smoothstep(-18.,-7.,opening.y);
  #endif
  exitPoint = vec3(position.x*2.,h,position.z*2.);
  exitPoint.xz *= shape.x*1.55 + spread*h;
  vec3 tip = exitPoint;
  tip.xz += drift*(.70*h);
  vec3 world = outlet.xyz + tip*outlet.w;
  gl_Position = projectionMatrix*viewMatrix*vec4(world,1.);
}
`

export const fragment = /* glsl */`
${common}
uniform highp sampler3D flowField;
uniform mat4 projectionMatrix;
${aerial}

// Clip a ray in the sheared coordinate system of the volume against its
// opposite walls. The ray points from the far intersection towards the eye.
float span(vec3 p, vec3 v) {
  vec2 r = form.x*1.55 + spread*p.y;
  vec4 edge = vec4(r-p.xz,r+p.xz);
  vec4 speed = vec4(v.xz,-v.xz) - spread.xyxy*v.y;
  vec4 side = mix(vec4(8.),edge/max(speed,vec4(.00001)),greaterThan(speed,vec4(.00001)));
  vec2 cut = min(side.xy,side.zw);
  float end = abs(v.y)<.00001 ? 8. : (step(0.,v.y)-p.y)/v.y;
  return min(min(cut.x,cut.y),end);
}

void main() {
  vec3 fromBase = exitPoint;
  fromBase.xz += drift*(.70*exitPoint.y);
  vec3 toEye = (cameraPosition-outlet.xyz)/outlet.w-fromBase;
  float reach = length(toEye);
  vec3 ray = toEye/reach;
  vec3 delta = ray;
  delta.xz -= drift*(.70*ray.y);

  float chord = min(reach,span(exitPoint,delta));
  // An overhead ray can span the entire height. Spend more of its samples
  // at the narrow end so the jet is still legible while flying over it.
  float rise = chord*delta.y;
  float bias = -rise/(form.x*6.+2.*exitPoint.y+rise);
  float mass = 0., light = 0., center = 0.;
  for(int i=0; i<STEPS; i++) {
    float u = (float(i)+.5)/float(STEPS);
    float advance = chord*(u + bias*u*(1.-u));
    float ds = chord*(1.+bias*(1.-2.*u))/float(STEPS);
    vec3 p = exitPoint + delta*advance;
    float h = p.y;
    float size = form.x*.84 + h*(.27-.045*h);
    // Steam leaves the pipe vertically, then gets carried away. In this
    // coordinate system the wind has already sheared the bounding volume.
    vec2 q = p.xz + drift*(.54-.84*h)*h;
    float lift = h*(.7+.42*h)-travel;
    float billow = smoothstep(.035,.35,h);
    float spin = lift*(10.5+form.z*3.);
    q += h*(.061*phase+.093*vec2(cos(spin),sin(spin)));
    vec3 uvw = vec3(q.x,lift,q.y) * vec3(1.43,.88,1.43);
    vec4 longWave = textureLod(flowField,uvw+form.zyz,0.)*2.-1.;
    vec3 sweep = vec3(q.x,lift*.59,q.y)*4.25 - .145*longWave.zwx;
    q += (.15*form.x+.215*h)*longWave.xy;
    vec4 curl = textureLod(flowField,sweep+form.yzy,0.)*2.-1.;
    #if STEPS > 8
      vec4 rake = textureLod(flowField,sweep*2.52+.2*curl.xyz+vec3(0.,6.3*held,0.),0.)*2.-1.;
    #else
      vec4 rake = vec4(0.);
    #endif
    vec2 bend = q/size + curl.xy*(.16+.31*billow)+rake.xy*.131;
    float field = .82-length(bend) + longWave.w*(.20+.31*billow) + curl.w*.29 + rake.w*.15;
    field -= h*(.05+.61*h);
    vec2 margin = form.x*1.55 + spread*h - abs(p.xz);
    float opacity = smoothstep(-.24,.37,field)*smoothstep(0.,.36*size,min(margin.x,margin.y));
    opacity *= smoothstep(-.012,.017,h)*(1.-smoothstep(.57,1.,h));
    float density = opacity * ds / size;
    mass += density;
    light += density*(dot(bend,sun.xz)+.34*curl.z+.18*rake.x);
    center += density*advance;
  }
  vec2 grad = vec2(dFdx(mass),dFdy(mass));
  if (mass<.014) discard;
  // Test occlusion at the density-weighted center of the visible steam.
  vec3 world = outlet.xyz + outlet.w*(fromBase+ray*(center/mass));
  vec4 projected = projectionMatrix*viewMatrix*vec4(world,1.);
  #ifdef USE_REVERSED_DEPTH_BUFFER
  gl_FragDepth = projected.z/projected.w;
  #else
  gl_FragDepth = .5+.5*projected.z/projected.w;
  #endif
  float height = (world.y-outlet.y)/outlet.w;
  float back = max(0.,-dot(ray,sun));
  float scatter = back*back;
  float sunward = light/mass;
  float high = smoothstep(.07,.55,height+.22*sunward);
  float range = distance(cameraPosition,world);
  float ink = paint*smoothstep(.24,.82,range/outlet.w);
  ink *= 1.-.61*smoothstep(.64,.99,abs(ray.y));
  vec2 key = (viewMatrix*vec4(sun,0.)).xy;
  float face = -dot(grad,key)*inversesqrt(.0001+dot(grad,grad));
  float gloss = smoothstep(.09,.49,sunward+.42*face+.09*back);
  float bounce = .13+.24*high*smoothstep(-16.,2.,outlet.y);
  float gold = (.18+.48*high+.19*scatter+.44*sunward+.22*gloss)*mix(bounce,1.,sunlight);
  vec3 shade = mix(vec3(.68,.65,.91),vec3(.40,.47,.75),night);
  vec3 lit = mix(vec3(1.24,.808,.59)+vec3(.14,.12,.14)*scatter,vec3(.88,.75,.92),night);
  float width = clamp(length(grad)*.73,.032,.09);
  float line = (1.-smoothstep(.024,.024+width,abs(mass-.28)))*gloss*ink;
  line *= 1.-smoothstep(.08,.29,length(grad));
  vec3 color = mix(shade,lit,clamp(gold,.0,1.)) + line*mix(vec3(.13,.12,.23),vec3(.31,.26,.23),sunlight);
  float fill = 1.-exp(-mass*.84);
  float brush = .14*smoothstep(.09,.15,mass) + .19*smoothstep(.47,.56,mass);
  float alpha = mix(fill,fill*.78+brush,ink) * (.555+.085*scatter+.065*form.z-.12*sunlight) + .15*line;
  alpha *= smoothstep(.14,.88,range);
  gl_FragColor = vec4(air(color,world),alpha);
}
`
