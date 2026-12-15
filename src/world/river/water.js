import * as THREE from 'three'
import { rng } from '../batch.js'
import { aerial } from '../../render/aerial.js'

// The two fields of strokes slide past one another. Cut a bristle or two
// out of each mark as it trails off.
export function ripples() {
  const width = 512, height = 256, rand = rng(1934)
  const pixels = new Uint8Array(2 * width * height).fill(128)
  for (let i = 0; i < 8200; i++) {
    const channel = i & 1
    const x = rand() * width | 0, y = rand() * height | 0
    const length = 5 + rand() ** 2 * 43, depth = 1 + rand() * 4.8
    const tilt = 5 * (rand() - .5), hand = rand() < .5 ? 1 : -1
    const pigment = rand() * 255
    const notch = rand() * depth, belly = .18 + rand() * .59
    for (let u = 0; u < length; u++) {
      const t = u / length
      const w = Math.min(t / belly, (1 - t) / (1 - belly))
      const top = tilt * t + .25 * depth * (1 - w) + rand() * .52
      const bottom = top + depth * (.17 + .83 * Math.sqrt(w))
      for (let v = Math.floor(top); v < bottom; v++) {
        if (Math.abs(v - notch) < .45 && t > .47) continue
        const k = 2 * (((y + v) & (height - 1)) * width + ((x + u * hand) & (width - 1))) + channel
        const coverage = Math.min(1, bottom - v, v + 1 - top) * (.9 - .23 * rand())
        pixels[k] += (pigment - pixels[k]) * coverage
      }
    }
  }
  const tex = new THREE.DataTexture(pixels, width, height, THREE.RGFormat)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.anisotropy = 2
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}

// One metre per sample along the far bank. RGB holds pier lamps, alpha
// holds bands of darker glass. The river shader pulls them out into the tide.
export function quay() {
  const rand = rng(1777), width = 4096
  const pixels = new Uint8Array(4 * width)
  const halo = (x, color, size, gain) => {
    for (let dx = -size; dx <= size; dx++) {
      const offset = 4 * (x + dx + width / 2)
      if (offset<0 || offset>=pixels.length) continue
      const k = (1 - Math.abs(dx / size)) ** 2 * gain
      for (let i = 0; i < 3; i++)
        pixels[offset + i] = Math.min(255, pixels[offset + i] + (color >> (16 - 8 * i) & 255) * k)
    }
  }
  for (let i = 0; i < width;) {
    const glass = 255 * rand(), end = Math.min(width, i + 5 + Math.floor(68 * rand() ** 2))
    for (; i < end; i++) pixels[4 * i + 3] = glass
    if (rand() < .35) halo(i - width / 2, rand() < .66 ? 0xffb685 : 0xed91c8, 9, rand() * .48)
  }
  for (const [x, color, strength] of [
    [-1748, 0xf69a98, .65], [-1277, 0xffcc99, .7],
    [-810, 0x86ecff, .7], [-520, 0xff739f, .8], [-354, 0xffe9c9, .8], [-141, 0xff7366, 1],
    [-52, 0xffc977, .8], [18, 0x6bdad6, .7], [156, 0xffd695, 1], [299, 0xffc882, .76],
    [551, 0xff944f, 1], [925, 0xff708f, .7], [1140, 0xffaf6d, .72],
    [1478, 0xffbd96, .61], [1891, 0x9de1ff, .65]
  ]) {
    halo(x, color, 43, strength * .38)
    halo(x, color, 14, strength * .88)
  }
  const tex = new THREE.DataTexture(pixels, width, 1)
  tex.magFilter = tex.minFilter = THREE.LinearFilter
  tex.needsUpdate = true
  return tex
}

export const cutwater = /*glsl*/`
float soft(float x) { return exp2(-x*x); }
float stripe(float x, float width, float blur) {
  return 1. - smoothstep(width-blur, width+blur, abs(x));
}

// Project the cutwater and three piers onto the sightline. The span is
// diagonal and the near tower skews toward the Brooklyn bank.
float tower(vec2 towerPos, float skew, vec2 sight, float slope, float chop) {
  vec2 base = towerPos - water.xz;
  vec2 side = vec2(-sight.y,sight.x);
  vec2 gate = vec2(.707*(1.+skew),.707*(1.-skew));
  float offset = dot(base,side);
  float depth = dot(base,sight);
  float height = depth*slope;
  float x = abs(offset + chop*(1.5 + .57*max(0.,height)));
  float pitch = abs(dot(gate,side)) * 18.65;
  float width = pitch+5.+abs(dot(side,vec2(-.707,.707)))*6.;
  float plinth = stripe(x, width, 3.) * smoothstep(-12.,2.,depth);
  float leg = stripe(min(x,abs(x-pitch)),4.9,3.);
  float shape = mix(plinth,leg,smoothstep(24.,36.,height+7.*chop));
  return shape * (1. - smoothstep(19.,80.,height));
}

`

export const strokes = /*glsl*/`
  // A fixed fan centred on the neighbourhood. Keeps the broken strokes
  // close to horizontal and stops them shrinking to subpixels in the distance.
  vec2 mark = vec2(1130. * atan(p.x, -p.y), 27200. / length(p));
  vec2 uv = mark / vec2(825.,165.);
  vec2 drift = time * vec2(.004,.006);
  vec2 swell = texture2D(tide, uv * vec2(.32,.25) - .35*drift).rg - .5;
  vec2 a = texture2D(tide, uv + drift + swell * .012).rg - .5;
  vec2 b = texture2D(tide, uv * vec2(1.75,1.34) - drift).rg - .5;
  vec2 thin = texture2D(tide, uv * vec2(3.15,2.07) + .81*drift).rg - .5;
  float chop = dot(a,vec2(1.43,-.47)) + dot(b,vec2(.87,-.56)) + thin.x*.67 + swell.y*.54;
  float stroke = dot(swell,vec2(.53,.36)) + dot(a,vec2(.96,.47)) + .71*b.x + .65*thin.y;
  // High and oblique views reveal smaller cross-ripples in the current.
  // Both fields stay fixed in world space while the camera flies by.
  float closeUp = max(smoothstep(.13,.58,slope),1.-smoothstep(.29,.78,dist/length(p)));
  float oblique = 1.-smoothstep(.61,.98,dot(sight,normalize(p)));
  float detail = max(closeUp,oblique);
  vec2 eddy = texture2D(tide,p*vec2(.0017,.0045) + drift*.19).rg-.5;
  vec2 q = p + eddy*1.18;
  vec2 wash = texture2D(tide,q*vec2(.011,.024) - drift*1.08).rg-.5;
  vec2 crossWind = texture2D(tide,q.yx*vec2(-.012,.023)+drift*1.23).rg-.5;
  vec2 slant = .707*(q + vec2(1.,-1.)*q.yx*sign(sight.x));
  vec2 caps = texture2D(tide,slant*vec2(.017,.036) + drift*1.73).rg-.5;
  vec2 crests = mix(wash,crossWind,smoothstep(.36,.72,sight.x*sight.x));
  crests = mix(crests,caps,smoothstep(.23,.48,abs(sight.x*sight.y)));
  float current = dot(crests,vec2(1.16,-.73)) + .35*eddy.x;
  stroke = mix(stroke,stroke*.62+current,.17+.77*detail);
  chop = mix(chop,chop*.54+1.05*current,detail*.91);
  // Looking down from a great height, one foreshortened stroke can grow
  // into a broad smudge. Split those marks along the apparent waterline.
  float span = h * dot(p,p) / (24.*dist*dist);
  float flight = smoothstep(1.55,5.3,span);
  vec2 comb = texture2D(tide, uv*vec2(1.16,4.63) + drift*1.74 + swell*.018).rg-.5;
  stroke = mix(stroke,.43*stroke+dot(comb,vec2(.95,-.67)),flight);
  chop = mix(chop,.58*chop+dot(comb,vec2(.39,1.19)),flight);
`

const vertexShader = /*glsl*/`
varying vec3 water;
void main() {
  water = (modelMatrix * vec4(position,1.)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(water,1.);
}
`

const fragmentShader = /*glsl*/`
varying vec3 water;
uniform vec3 sun;
uniform float time, night, paint;
uniform sampler2D tide, harbor;
uniform vec4 boats[ROUTES];
uniform vec3 buoys[MARKERS];
${aerial}

${cutwater}
vec3 buoy(vec3 c, vec3 point, vec2 eye, vec2 ray, float h, float chop, float stroke) {
  float k = (point.y-eye.y)/ray.y;
  float height = (k-1.)*h;
  if (height < -.32 || height > 5.3) return c;
  float dx = eye.x + ray.x*k - point.x + (1.18+.55*height)*chop;
  float reach = smoothstep(-.32,.05,height) * (1.-smoothstep(1.,5.3,height));
  float shape = stripe(dx,1.2,1.);
  vec3 dye = point.z>0. ? vec3(1.,.23,.13) : vec3(.2,1.,.74);
  c = mix(c, vec3(.16,.11,.28),.64*shape*reach);
  return c + dye * reach * stripe(dx,1.7,1.) * smoothstep(-.1,.48,stroke) * (.26+.6*night);
}

void main() {
  vec2 eye = cameraPosition.xz;
  float h = max(.1,cameraPosition.y - water.y);
  vec2 p = water.xz, ray = p - eye;
  ray.y = min(ray.y,-.1);
  float far = -p.y;
  float dist = length(ray), slope = h/dist;
  vec2 sight = ray/dist;
  ${strokes}
  float brush = mix(.26,1.,paint);

  float angle = dot(sight, normalize(vec2(-sun.z,sun.x)));
  float path = 1.-smoothstep(.265,.88,slope);
  float glow = soft(angle*2.65) * (1.-night) * (.36+.64*path);
  float coast = smoothstep(325.,657.,far);
  float view = smoothstep(127.,288.,far);
  vec3 dusk = mix(vec3(.199,.243,.446),vec3(.516,.489,.662),view);
  vec3 blue = mix(vec3(.064,.103,.255),vec3(.212,.177,.31),view);
  vec3 c = mix(dusk,blue,night);
  c += vec3(.416,.112,-.068) * glow * mix(.6,1.,view);
  c += vec3(.163,.146,.122) * (1.-.49*night) * stroke * brush;
  c += vec3(.106,.103,.115)*smoothstep(.32,.57,stroke+.41*mix(thin.x,comb.y,flight)) * (1.-.55*night)*brush;

  // Reflected piers. Ray K=1 hits the waterline, K>1 looks up the quay.
  float k = (-647.-eye.y) / ray.y;
  float col = eye.x + ray.x*k + (4. + 14.*(k-1.)) * chop;
  vec4 lights = texture2D(harbor, vec2(.5+col/4096.,.5));
  c *= 1. - (.16+.23*mix(lights.a,.32,smoothstep(1650.,2048.,abs(col)))) * coast;
  c += lights.rgb * (1. - smoothstep(1.,2.9,k)) * (1.-smoothstep(14.,78.,h*(k-1.))) *
    (.25+.47*night) * max(.08, .82 + 1.85*stroke);

  // Broken shadow of the bridge and the lower reaches of the two towers.
  float along = ray.x+ray.y;
  float deck = (-252. - eye.x - eye.y) * sign(along) / max(.1,abs(along));
  float truss = stripe((deck-1.)*h - 34. + chop*8., 4.7, 2.7);
  float shadow = stripe(p.x+p.y+151.+chop*11., 23., 15.);
  float stone = max(tower(vec2(-70.,-182.),.72,sight,slope,chop),tower(vec2(273.,-525.),0.,sight,slope,chop));
  c *= (1.-.135*truss-.13*shadow)*(1.-.39*stone);
  vec2 landing = eye + ray*deck;
  float lamps = fract(((landing.x-landing.y-112.)*.707 + 568.)/31.25 + chop*.29);
  c += vec3(.31,.17,.025)*truss*stripe(lamps-.5,.11,.08) *
    smoothstep(.06,.49,stroke) * (.25+.75*night);

  // Unbroken underwash, broken paint, then a few pale hot flecks.
  float shine = (1.-night) * path * (1.-.79*coast) * (.33+.67*view) *
    (1.-.43*shadow)*(1.-.78*stone)*(1.-.55*truss);
  float flare = angle + .067 * chop;
  c += vec3(.37,.25,.031) * shine * soft(7.6*angle);
  c += vec3(.46,.42,.18) * shine * soft(21.*flare) *
    smoothstep(-.13,.24,stroke-.1*b.y) * brush;
  c += vec3(.81,.69,.48) * shine * soft(12.*flare) *
    smoothstep(.27,.51,stroke+.58*b.y) * brush;

  for (int i=0;i<MARKERS;i++) c = buoy(c,buoys[i],eye,ray,h,chop,stroke);

  // Stern wash and bow waves share the vessel's actual course. The reflected
  // hull and cabin windows follow the viewer along the bank.
  for (int i=0;i<ROUTES;i++) {
    vec4 boat = boats[i];
    float size = boat.z;
    vec2 d = p - boat.xy;
    float reflection = (boat.y-eye.y) / ray.y;
    float relative = (reflection-1.)*h;
    if (abs(d.y)>38. && (relative<0. || relative>9.)) continue;
    float spacing = abs(boat.w);
    d.x -= spacing*floor(d.x/spacing+.5);
    float aft = size - d.x * sign(boat.w);
    float tail = aft - size*2.;
    float width = abs(d.y + 1.41*chop);
    float contrast = smoothstep(-1.,3.,aft) * (1.-smoothstep(size*2.,size*6.9,aft));
    float entry = smoothstep(-1.,.61*size,aft);
    float bow = width - aft*.224 - 3.85*entry;
    float wedge = stripe(bow,1.84,1.72) + .53*stripe(bow+4.1,1.4,1.29);
    float foam = wedge + smoothstep(-5.,2.,tail) * soft(width/(4.+.085*max(0.,tail)));
    vec3 cream = mix(vec3(1.17,.95,.85),vec3(.41,.43,.68),night);
    c = mix(c,cream,clamp(foam*contrast*(.49+stroke+.31*wash.x),0.,.83));
    float dx = eye.x + ray.x*reflection - boat.x + (1.8+relative*.96)*chop;
    dx -= spacing*floor(dx/spacing+.5);
    float hull = stripe(dx,size-1.-.94*max(0.,relative),2.5);
    hull *= smoothstep(-.63,0.,relative) * (1.-smoothstep(1.,6.5,relative+stroke*2.7));
    float contact = stripe(d.x,.88*size,2.8) * stripe(d.y,4.92,2.4);
    c = mix(c,vec3(.118,.113,.26),.69*max(hull,contact));
    c += vec3(.73,.42,.18) * hull * smoothstep(1.5,3.,relative) * smoothstep(.05,.48,stroke);
    float spray = stripe(bow,1.06,.99)*smoothstep(-1.,4.,aft)*(1.-smoothstep(.38*size,1.33*size,aft));
    c = mix(c,cream,clamp(spray*(.9+stroke+.89*caps.y),0.,1.));
  }

  if (dist>585.) {
    float haze = smoothstep(585.,2250.,dist);
    vec3 sky = air(c,water) + vec3(.121,.071,.014)*(1.-night);
    c = mix(c,sky,.87*haze);
  }
  gl_FragColor = vec4(max(c,vec3(.002)),1.);
}
`

export function water(ctx, boats, buoys) {
  const { sun, night, paint, time } = ctx.u
  const material = new THREE.ShaderMaterial({
    vertexShader, fragmentShader,
    defines: {ROUTES:boats.length, MARKERS:buoys.length},
    uniforms: {
      sun, night, paint, time, boats: {value: boats}, buoys: {value: buoys},
      tide: {value: ripples()}, harbor: {value: quay()}
    }
  })
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(6400,570), material)
  surface.name = 'East River'
  surface.rotation.x = -Math.PI / 2
  surface.position.set(0,-22.2,-400)
  ctx.scene.add(surface)
}
