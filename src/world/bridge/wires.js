import { BufferGeometry, DoubleSide, BufferAttribute, Mesh, ShaderMaterial } from 'three'
import { aerial } from '../../render/aerial.js'
import { watch } from './visibility.js'

// Keep enough of the underlying ink that the second tower remains in
// front of the skyline, even where its silhouette crosses the sunset.
const closeAir = /* glsl */`
#define air inlandAir
${aerial}
#undef air
vec3 spanAir(vec3 rgb, vec3 worldPoint) {
    float d = length(worldPoint - cameraPosition);
    float farBank = smoothstep(218.,485.,d);
    float haze = mix(mix(.48,.367,farBank) + night*.157,1.,smoothstep(735.,1300.,d));
    vec3 base = rgb * (1.-.18*(1.-night)*smoothstep(60.,180.,d));
    return mix(base, inlandAir(rgb,worldPoint), haze);
}
`

export const crossingAir = /* glsl */`
${closeAir}
vec3 air(vec3 rgb, vec3 worldPoint) {
    return spanAir(rgb,worldPoint);
}
`

// In views down the channel the far crossings sit against the last city
// wash. Retain a little of the steel colour in those two silhouettes.
export const landmarkAir = /* glsl */`
${closeAir}
vec3 air(vec3 rgb, vec3 worldPoint) {
    vec3 color = spanAir(rgb, worldPoint);
    float reach = length(worldPoint-cameraPosition);
    if (abs(worldPoint.x)<1200.) {
        // Above the river the deck lies in the same cool shadow as the
        // streets below it. Keep the steel, asphalt and moving lamps
        // separate even in long downward views into the late sun.
        float across=smoothstep(580.,1150.,reach);
        float altitude=smoothstep(32.,260.,cameraPosition.y);
        vec3 steel=rgb*mix(vec3(.58,.67,.84),vec3(.74,.82,.94),night);
        float retained=mix(.58,.82,altitude)*(1.-.12*night);
        return mix(color,steel,retained*across);
    }
    float weight = mix(.30,.59,smoothstep(325.,2250.,reach));
    return mix(rgb*(1.-.25*night),color,weight);
}
`

// A cable can occupy a quarter of a pixel at the far tower. Extrude a ribbon
// including its filter footprint, then integrate coverage in screen space.
// The same batch holds the catwalk bulbs and the little red hazard beacons.
const vert = atmosphere => /* glsl */`
uniform float time, night;
uniform vec3 sun;
attribute vec3 other, dye;
attribute vec4 spec;
attribute vec2 corner;
varying vec2 offset, caps;
varying vec4 params;
varying vec3 ink;
${atmosphere}
void main() {
    vec4 a = modelViewMatrix * vec4(position, 1.);
    vec4 b = modelViewMatrix * vec4(other, 1.);
    bool lamp = spec.z >= 2.;
    // Clip segments that straddle the camera plane before finding the
    // screen normal. The whole bridge can pass behind an orbiting camera.
    if (!lamp && a.z > -.05 && b.z <= -.05)
        a = mix(a, b, (-.05 - a.z)/(b.z-a.z));
    vec2 tangent = b.xy*(-a.z)-a.xy*(-b.z);
    vec2 dir = tangent * inversesqrt(max(1e-8,dot(tangent,tangent)));
    float r = spec.x;
    float pixel = max(.001, -a.z * .0027 / projectionMatrix[1][1]);
    float w = r + pixel;
    offset = vec2(0.,corner.y * w);
    vec2 delta = vec2(-dir.y,dir.x)*offset.y*corner.x;
    caps = vec2(1.);
    vec3 rgb = dye;
    float alpha = spec.y;
    if (lamp) {
        float pulse = pow(max(0.,cos(time*3.14+spec.w)), 5.);
        if (spec.z > 3.5) {
            // Two streams of traffic on the distant river crossings.
            float t=fract(time*.026+spec.w);
            vec3 p=mix(position,other,t);
            p.y+=44.*t*(1.-t);
            a=modelViewMatrix*vec4(p,1.);
            alpha*=smoothstep(0.,.07,min(t,1.-t))*(.42+.58*night);
        }
        else if (spec.z > 2.5) alpha *= .04+.96*pulse;
        else {
            alpha *= .47+.53*night;
            // The physical diffuser resolves close up. Pull the glow
            // back inside it, leaving the broad halo to the far spans.
            if (spec.w>0.) {
                r*=mix(spec.w,1.,smoothstep(12.,43.,-a.z));
                r*=1.+1.44*smoothstep(335.,1110.,-a.z);
                w=r+pixel;
            }
        }
        offset = corner * (w + r*3.);
        delta = offset;
        rgb = air(rgb*1.4,(modelMatrix*vec4(position,1.)).xyz) + rgb*(.85+.45*night);
    } else {
        // Include the filter footprint past both endpoints. The lengths
        // are in view units so perspective interpolation agrees with offset.
        float extra = pixel*1.34;
        float run = length(tangent)/max(.05,-b.z);
        caps = vec2(-extra,run+extra);
        if (corner.x<0.) caps=caps.yx;
        delta -= dir*extra;
        rgb = air(rgb*mix(1.,.66,night),(modelMatrix*vec4(position,1.)).xyz);
    }
    params = vec4(r, alpha, spec.z, spec.w);
    ink = rgb;
    a.xy += delta;
    gl_Position = projectionMatrix * a;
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
        // Analytical box filter. Very thin ink strokes get a faint minimum
        // width so the suspension fan stays connected at phone resolutions.
        r = max(r,pixel*(params.z > .5 ? .29 : .092));
        vec2 e = clamp(vec2(r-offset.y,r+offset.y)/pixel+.5,0.,1.);
        fade *= max(e.x+e.y-1.,0.) * clamp(min(caps.x,caps.y)/pixel+.69,0.,1.);
        if (params.z > .5) {
            float t = .5+.5*offset.y/max(r,pixel*.65);
            rgb *= mix(.78,1.05,smoothstep(.36,.52,t));
            rgb += params.w * vec3(.54,.36,.22) * smoothstep(.49,.9,t);
        }
    } else {
        float d = length(offset);
        float box = max(r,pixel*.34);
        float core = 1. - smoothstep(box-.48*pixel,box+.52*pixel,d);
        fade *= .80*core + .20*exp(-d*d/(3.6*box*box));
    }
    // A nearly end-on ribbon can become a subpixel sliver on the near
    // plane. Do not pass invalid interpolants on to the bloom pyramid.
    if (!(fade>.0001 && fade<8. && all(lessThan(abs(rgb),vec3(12.))))) discard;
    gl_FragColor = vec4(max(rgb,vec3(0.)), min(fade,1.));
}
`

export function wires(ctx, transform) {
  const strokes = []
  function line(a, b, width, color, opacity = 1, sheen = 0, endColor = color, endSheen = sheen) {
    strokes.push({ a, b, color, endColor, endSheen, spec: [width / 2, opacity, sheen ? 1 : 0, sheen] })
  }
  function bulb(p, radius, color, brightness = 1, phase = null, near = 0) {
    strokes.push({ a: p, b: p, color, spec: [radius, brightness, phase == null ? 2 : 3, phase ?? near] })
  }
  function glide(a,b,radius,color,phase) {
    strokes.push({a,b,color,spec:[radius,.9,4,phase]})
  }
  function draw() {
    const count=strokes.length
    const position=new Float32Array(count*12), other=new Float32Array(count*12)
    const spec=new Float32Array(count*16), corner=new Int8Array(count*8)
    const dye=new Uint8Array(count*12)
    const index=count*4<=65535 ? new Uint16Array(count*6) : new Uint32Array(count*6)
    // Painter's order around the median play position, with lamps above
    // their posts. Opaque architecture always occludes these ribbons.
    const depth = ({ a, b, spec }) => {
      const x = (a[0]+b[0])*.5 - 178, z = (a[2]+b[2])*.5 - 79
      return Math.hypot(x, z) - (spec[2] >= 2 ? 3 : 0)
    }
    strokes.forEach(s => { s.depth = depth(s) })
    strokes.sort((a,b) => b.depth - a.depth)
    const corners=[1,1, 1,-1, -1,-1, -1,1]
    for (let j=0; j<count; j++) {
      const i=j*4, s=strokes[j], {a,b}=s
      corner.set(corners,j*8)
      index.set([i,i+1,i+2,i,i+2,i+3],j*6)
      for (let n=0; n<4; n++) {
        const k=3*(i+n), l=4*(i+n)
        const start=n<2 || s.spec[2]===4
        position.set(start ? a : b,k)
        other.set(start ? b : a,k)
        spec.set(s.spec,l)
        if (n>=2 && s.endSheen!=null) spec[l+3]=s.endSheen
        const c=n<2 ? s.color : s.endColor ?? s.color
        dye[k]=c>>16
        dye[k+1]=(c>>8)&255
        dye[k+2]=c&255
      }
    }
    const geometry=new BufferGeometry()
    geometry.setAttribute('position',new BufferAttribute(position,3))
    geometry.setAttribute('other',new BufferAttribute(other,3))
    geometry.setAttribute('corner',new BufferAttribute(corner,2))
    geometry.setAttribute('spec',new BufferAttribute(spec,4))
    geometry.setAttribute('dye',new BufferAttribute(dye,3,true))
    geometry.setIndex(new BufferAttribute(index,1))
    const material = new ShaderMaterial({
      uniforms: { time:ctx.u.time, night:ctx.u.night, sun:ctx.u.sun },
      vertexShader: vert(ctx.crossing ? landmarkAir : crossingAir), fragmentShader: frag,
      side: DoubleSide, transparent: true, depthWrite: false, forceSinglePass: true,
    })
    const mesh = new Mesh(geometry, material)
    mesh.applyMatrix4(transform)
    mesh.name = 'East River · ropework and beacon lamps'
    mesh.userData.dynamic = true
    ctx.scene.add(mesh)
    if (ctx.crossing) watch(ctx,mesh)
  }
  return { line, bulb, glide, draw }
}
