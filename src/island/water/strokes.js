// Cables, rails and lamps of the island's crossings, all in one draw: each
// stroke is a ribbon turned to face the camera and at least a fraction of
// a pixel wide, so a far cable stays a thin unbroken line instead of
// flickering away; each lamp is a soft disc that brightens at night. The
// same painted ink as the city's own suspension bridge, under the
// island's air.
import {BufferAttribute,BufferGeometry,DoubleSide,Mesh,ShaderMaterial} from 'three'

const vert = air => /* glsl */`
uniform float time, night;
uniform vec3 sun;
attribute vec3 other, dye;
attribute vec4 spec;
attribute vec2 corner;
varying vec2 offset, caps;
varying vec4 params;
varying vec3 ink;
${air}
void main() {
  vec4 a = modelViewMatrix*vec4(position,1.);
  vec4 b = modelViewMatrix*vec4(other,1.);
  bool lamp = spec.z >= 2.;
  if (!lamp && a.z > -.05 && b.z <= -.05) a = mix(a,b,(-.05-a.z)/(b.z-a.z));
  vec2 tangent = b.xy*(-a.z)-a.xy*(-b.z);
  vec2 dir = tangent*inversesqrt(max(1e-8,dot(tangent,tangent)));
  float r = spec.x;
  float pixel = max(.001,-a.z*.0027/projectionMatrix[1][1]);
  float w = r+pixel;
  offset = vec2(0.,corner.y*w);
  vec2 delta = vec2(-dir.y,dir.x)*offset.y*corner.x;
  caps = vec2(1.);
  vec3 rgb = dye;
  float alpha = spec.y;
  vec3 world = (modelMatrix*vec4(position,1.)).xyz;
  if (lamp) {
    if (spec.z > 3.5) {
      // Traffic: a lamp sliding from a to b and round again, lifted on
      // the deck's own curve. Whole units of w are its rate, the fraction
      // its phase; the fraction of z is its rise at the middle.
      float t = fract(time*floor(spec.w)*1e-5+fract(spec.w));
      vec3 p = mix(position,other,t);
      p.y += (spec.z-4.)*1600.*t*(1.-t);
      a = modelViewMatrix*vec4(p,1.);
      alpha *= smoothstep(0.,.04,min(t,1.-t))*(.5+.5*night);
    }
    else if (spec.z > 2.5) alpha *= .04+.96*pow(max(0.,cos(time*3.14+spec.w)),5.);
    else alpha *= .3+.7*night;
    // A far lamp keeps a pixel or so of halo so a necklace reads across
    // the river, and dims with distance so the far ones stay a fine string.
    r = max(r,pixel*1.15);
    alpha *= mix(1.,.5,smoothstep(700.,4500.,-a.z));
    w = r+pixel;
    offset = corner*(w+r*3.);
    delta = offset;
    rgb = air(rgb*1.4,world)+rgb*(.85+.45*night);
  } else {
    float extra = pixel*1.34;
    float run = length(tangent)/max(.05,-b.z);
    caps = vec2(-extra,run+extra);
    if (corner.x < 0.) caps = caps.yx;
    delta -= dir*extra;
    rgb = air(rgb*mix(1.,.66,night),world);
  }
  params = vec4(r,alpha,spec.z,spec.w);
  ink = rgb;
  a.xy += delta;
  gl_Position = projectionMatrix*a;
}
`

const frag = /* glsl */`
varying vec2 offset, caps;
varying vec4 params;
varying vec3 ink;
void main() {
  float pixel = max(1e-5,length(vec2(dFdx(offset.y),dFdy(offset.y))));
  float r = params.x, fade = params.y;
  vec3 rgb = ink;
  if (params.z < 1.5) {
    r = max(r,pixel*(params.z > .5 ? .29 : .12));
    vec2 e = clamp(vec2(r-offset.y,r+offset.y)/pixel+.5,0.,1.);
    fade *= max(e.x+e.y-1.,0.)*clamp(min(caps.x,caps.y)/pixel+.69,0.,1.);
    if (params.z > .5) {
      float t = .5+.5*offset.y/max(r,pixel*.65);
      rgb *= mix(.78,1.05,smoothstep(.36,.52,t));
      rgb += params.w*vec3(.54,.36,.22)*smoothstep(.49,.9,t);
    }
  } else {
    float d = length(offset);
    float box = max(r,pixel*.34);
    float core = 1.-smoothstep(box-.48*pixel,box+.52*pixel,d);
    fade *= .80*core+.20*exp(-d*d/(3.6*box*box));
  }
  if (!(fade > .0001 && fade < 8. && all(lessThan(abs(rgb),vec3(12.))))) discard;
  gl_FragColor = vec4(max(rgb,vec3(0.)),min(fade,1.));
}
`

// Packs strokes into one geometry: four corners each, lamps last so they
// draw over their posts.
export function strokeGeometry(list) {
  const strokes = [...list].sort((a,b) => (a.spec[2] >= 2)-(b.spec[2] >= 2))
  const count = strokes.length
  const position = new Float32Array(count*12), other = new Float32Array(count*12)
  const spec = new Float32Array(count*16), corner = new Int8Array(count*8), dye = new Uint8Array(count*12)
  const index = count*4 <= 65535 ? new Uint16Array(count*6) : new Uint32Array(count*6)
  const corners = [1,1,1,-1,-1,-1,-1,1]
  for (let j = 0; j < count; j++) {
    const i = j*4, s = strokes[j]
    corner.set(corners,j*8)
    index.set([i,i+1,i+2,i,i+2,i+3],j*6)
    for (let n = 0; n < 4; n++) {
      const k = 3*(i+n), start = n < 2
      position.set(start ? s.a : s.b,k)
      other.set(start ? s.b : s.a,k)
      spec.set(s.spec,4*(i+n))
      const c = start ? s.color : s.endColor
      dye[k] = c >> 16; dye[k+1] = (c >> 8) & 255; dye[k+2] = c & 255
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position',new BufferAttribute(position,3))
  g.setAttribute('other',new BufferAttribute(other,3))
  g.setAttribute('corner',new BufferAttribute(corner,2))
  g.setAttribute('spec',new BufferAttribute(spec,4))
  g.setAttribute('dye',new BufferAttribute(dye,3,true))
  g.setIndex(new BufferAttribute(index,1))
  g.computeBoundingSphere()
  return g
}

// air: the island's aerial perspective, a GLSL function air(rgb, point).
export function strokeMesh(ctx,list,air,name='Island · cables and lamps') {
  if (!list.length) return null
  const u = ctx.u
  const material = new ShaderMaterial({
    name,
    uniforms:{time:u.time,night:u.night,sun:u.sun,...u.mist ? {mist:u.mist} : {}},
    vertexShader:vert(air),fragmentShader:frag,
    side:DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true
  })
  const mesh = new Mesh(strokeGeometry(list),material)
  mesh.name = name
  mesh.matrixAutoUpdate = false
  mesh.userData.dynamic = true
  return mesh
}
