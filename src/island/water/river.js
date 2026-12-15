// The Hudson, the East River and the harbour round the island at dusk, in
// the painted manner of the city's own river: broken brush strokes that
// slide past one another, a warm path under the low sun, pale flecks, the
// shore's dark reflection pulled into the tide with lamp streaks in it,
// a lighter line where the water meets the bulkheads, and each boat's
// wake, with lit decks drawn out toward the viewer after dark. One quad, one
// draw; the shore comes from a small distance field filled once from the
// game's own water test.
import * as T from 'three'
import {ripples,strokes} from '../../world/river/water.js'
import {WATER} from './kit.js'
import {WAKES} from './boats.js'

const vertexShader = /* glsl */`
varying vec3 water;
varying vec4 lens;
void main() {
  water = (modelMatrix*vec4(position,1.)).xyz;
  gl_Position = lens = projectionMatrix*viewMatrix*vec4(water,1.);
}
`

const fragment = air => /* glsl */`
varying vec3 water;
varying vec4 lens;
uniform sampler2D mirror;
uniform vec3 sun;
uniform float time, night, paint;
uniform sampler2D tide, shore;
uniform vec4 field;
uniform vec4 wakes[${WAKES}];
${air}
float soft(float x) { return exp2(-x*x); }
float hash(float n) { return fract(sin(n*12.9898)*43758.5453); }
void main() {
  vec2 eye = cameraPosition.xz;
  float h = max(.1,cameraPosition.y-water.y);
  vec2 rel = water.xz-eye;
  // The city's river is painted in a fan round a point well off in its
  // own water; here that point keeps its distance from the viewer, out
  // over the Hudson side, so the strokes stay broad and level.
  vec2 p = water.xz-eye+vec2(0.,1400.);
  vec2 ray = p;
  float dist = max(.5,length(rel)), slope = h/dist;
  vec2 sight = rel/dist;
  ${strokes}
  // The city's finer bristles toward the viewer, and their pale crests
  // (its channel.js), anchored on the water itself.
  float mid = 1.-smoothstep(21.,145.,dist), close0 = 1.-smoothstep(3.,36.,dist);
  vec2 fine = water.xz+.095*eddy-.084*crests;
  vec2 bias = .707*(fine+vec2(1.,-1.)*fine.yx*sign(-sight.x*sight.y));
  float athwart = smoothstep(.33,.67,sight.x*sight.x), corner = smoothstep(.13,.49,abs(sight.x*sight.y));
  vec2 r = texture2D(tide,fine*vec2(.037,.079)-drift*2.5).rg;
  r = mix(r,texture2D(tide,fine.yx*vec2(.037,-.079)-drift*2.).rg,athwart);
  r = mix(r,texture2D(tide,bias*vec2(.037,.079)-drift*2.5).rg,corner)-.5;
  vec2 vein = texture2D(tide,fine*vec2(.095,.157)+drift*5.).rg;
  vein = mix(vein,texture2D(tide,fine.yx*vec2(-.095,.157)+drift*4.5).rg,athwart);
  vein = mix(vein,texture2D(tide,bias*vec2(.095,.157)+drift*5.).rg,corner)-.5;
  vec2 quill = texture2D(tide,fine*vec2(.244,.295)-drift*8.).rg-.5;
  float nib = dot(r,vec2(1.18,-.77))+.71*vein.x-.48*vein.y+close0*dot(quill,vec2(.38,-.43));
  stroke = mix(stroke,stroke*.52+nib*.89,mid);
  chop = mix(chop,chop*.53+.81*nib+vein.y,mid);
  float crest = vein.x+quill.y+.79*r.y;
  float brush = mix(.26,1.,paint);
  // Distance to the shore in metres (0 at the bulkhead, 1 = 240 m or more).
  vec2 cell = (water.xz-field.xy)/field.zw;
  float bank = texture2D(shore,cell).r*240.;
  if (cell.x < 0. || cell.y < 0. || cell.x > 1. || cell.y > 1.) bank = 240.;
  float angle = dot(sight,normalize(vec2(-sun.z,sun.x)));
  float path = 1.-smoothstep(.265,.88,slope);
  float glow = soft(angle*2.65)*(1.-night)*(.36+.64*path);
  float view = smoothstep(127.,520.,dist);
  vec3 dusk = mix(vec3(.199,.243,.446),vec3(.516,.489,.662),view);
  vec3 blue = mix(vec3(.064,.103,.255),vec3(.212,.177,.31),view);
  vec3 c = mix(dusk,blue,night);
  c += vec3(.416,.112,-.068)*glow*mix(.6,1.,view);
  c += vec3(.163,.146,.122)*(1.-.49*night)*stroke*brush;
  c += vec3(.106,.103,.115)*smoothstep(.32,.57,stroke+.41*mix(thin.x,comb.y,flight))*(1.-.55*night)*brush;
  // The shore's reflection: the city dark in the water near it, broken by
  // the tide, with lamps drawn out toward the viewer.
  float near = 1.-smoothstep(10.,90.+60.*slope,bank+18.*chop);
  c *= 1.-.42*near;
  vec2 side = vec2(-sight.y,sight.x);
  float column = dot(water.xz,side)+chop*(3.+.06*dist);
  float lane = floor(column/5.3);
  float lamp = step(.8,hash(lane))*soft((fract(column/5.3)-.5)*4.);
  vec3 tint = hash(lane+.37) < .7 ? vec3(1.,.62,.32) : vec3(.95,.55,.8);
  c += tint*lamp*near*(1.-smoothstep(20.,120.,bank))*(.18+.6*night)*max(.1,.8+1.6*stroke);
  // The mirrored waterfront (mirror.js), within a kilometre and a half as
  // on the old river, read where this point is drawn and
  // broken into short strokes that stay put on the surface; toward the
  // viewer it thins into separate dabs.
  vec2 screen = .5+.5*lens.xy/lens.w;
  vec2 wave = vec2(chop*.017,(stroke+.46*b.y)*.048)*(.47+.53*view)*brush;
  vec4 ink = texture2D(mirror,screen+wave);
  float strength = (.73+.118*chop)*(1.-.43*smoothstep(.47,2.7,slope))*(1.-smoothstep(1460.,1590.,dist));
  float close = 1.-smoothstep(14.,150.,dist);
  strength *= mix(1.,.16+.84*smoothstep(.3,.56,stroke+.5*b.y),close)*(1.-.5*close*close);
  c = c*(1.-ink.a*strength)+ink.rgb*2.*strength;
  // Where the water slaps the bulkheads.
  float lip = soft(bank/2.2)*smoothstep(-.2,.3,stroke+.4*chop);
  c = mix(c,mix(vec3(.86,.72,.74),vec3(.36,.38,.6),night),.55*lip*(1.-smoothstep(300.,900.,dist)));
  // Unbroken underwash, broken paint, then a few pale hot flecks.
  float shine = (1.-night)*path*(.33+.67*view)*(1.-.6*near);
  float flare = angle+.067*chop;
  c += vec3(.37,.25,.031)*shine*soft(7.6*angle);
  c += vec3(.46,.42,.18)*shine*soft(21.*flare)*smoothstep(-.13,.24,stroke-.1*b.y)*brush;
  c += vec3(.81,.69,.48)*shine*soft(12.*flare)*smoothstep(.27,.51,stroke+.58*b.y)*brush;
  c += mix(vec3(.348,.43,.64),vec3(1.21,.993,.879),1.-night)*shine*close0*soft(2.81*angle)*smoothstep(.46,.71,crest)*.49;
  // Wakes: a pale vee spreading behind each boat at the wave angle, the
  // churned wash astern, and after dark a lit boat's reflection drawn as
  // a broken column toward the viewer.
  float foam = 0.;
  vec3 deck = vec3(0.);
  for (int i = 0; i < ${WAKES}; i++) {
    vec4 k = wakes[i];
    if (k.w <= 0.) continue;
    vec2 d = water.xz-k.xy;
    if (dot(d,d) > 90000.) continue;
    float lit = step(100.,k.w), v = k.w-100.*lit;
    vec2 fwd = vec2(cos(k.z),-sin(k.z));
    float along = -dot(d,fwd), across = abs(dot(d,vec2(-fwd.y,fwd.x)));
    float reach = 40.+22.*v, a = max(along,0.);
    float vee = soft((across-.36*a-3.)/(1.2+.05*a))*(1.-a/reach)*smoothstep(-12.,4.,along)*step(along,reach);
    float wash = soft(across/(2.5+.08*a))*smoothstep(-6.,2.,along)*(1.-smoothstep(0.,.55*reach,a));
    foam += (.8*vee+wash)*min(1.,v/5.)*(.55+.45*smoothstep(-.2,.4,stroke+.5*chop));
    if (lit > 0.) {
      vec2 u = normalize(k.xy-eye);
      float back = -dot(d,u), side = abs(dot(d,vec2(-u.y,u.x))+2.*chop);
      float column = soft(side/4.)*smoothstep(-6.,4.,back)*(1.-smoothstep(10.,40.+.04*dist,back));
      deck += vec3(1.,.66,.36)*column*(.5+.5*step(.35,fract(back/3.1+chop)))*(.25+.75*night)*(k.w > 101. ? 1. : .7);
    }
  }
  c = mix(c,mix(vec3(.86,.8,.82),vec3(.42,.45,.64),night),clamp(foam,0.,.75)*(1.-smoothstep(900.,2600.,dist)));
  c += deck*(1.-smoothstep(1500.,3000.,dist));
  if (dist > 585.) {
    float haze = smoothstep(585.,4200.,dist);
    vec3 sky = air(c,water)+vec3(.121,.071,.014)*(1.-night);
    c = mix(c,sky,.8*haze);
  }
  gl_FragColor = vec4(max(c,vec3(.002)),1.);
}
`

// Distance from the land, a byte per cell (240 m at 255), by a two-pass
// chamfer over the game's water test. [x0, z0, width, depth] in metres.
export function shoreField(waterAt,[x0,z0,w,d],cell=16) {
  const cols = Math.ceil(w/cell), rows = Math.ceil(d/cell)
  const big = 1e9, D = new Float32Array(cols*rows)
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
    D[r*cols+c] = waterAt(x0+(c+.5)*cell,z0+(r+.5)*cell) ? big : 0
  const s = cell, q = cell*Math.SQRT2
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r*cols+c
    let v = D[i]
    if (c > 0) v = Math.min(v,D[i-1]+s)
    if (r > 0) {
      v = Math.min(v,D[i-cols]+s)
      if (c > 0) v = Math.min(v,D[i-cols-1]+q)
      if (c+1 < cols) v = Math.min(v,D[i-cols+1]+q)
    }
    D[i] = v
  }
  for (let r = rows-1; r >= 0; r--) for (let c = cols-1; c >= 0; c--) {
    const i = r*cols+c
    let v = D[i]
    if (c+1 < cols) v = Math.min(v,D[i+1]+s)
    if (r+1 < rows) {
      v = Math.min(v,D[i+cols]+s)
      if (c+1 < cols) v = Math.min(v,D[i+cols+1]+q)
      if (c > 0) v = Math.min(v,D[i+cols-1]+q)
    }
    D[i] = v
  }
  const bytes = new Uint8Array(cols*rows)
  for (let i = 0; i < D.length; i++) bytes[i] = Math.min(255,Math.round(D[i]/240*255))
  return {bytes,cols,rows}
}

// bounds: [x0, z0, x1, z1] of the island. The surface reaches margin
// metres past it. add: false leaves it to the caller (the island takes it
// as its sea, in place of its own water).
// wakes: the boats' uniform (boats.js), or none; glass: the mirror's
// texture (mirror.js), or none.
export function river(ctx,air,bounds,{margin=7000,cell=16,add=true,wakes,glass} = {}) {
  const [x0,z0,x1,z1] = bounds
  const fx = x0-1200, fz = z0-1200, fw = x1-x0+2400, fd = z1-z0+2400
  const blank = new T.DataTexture(new Uint8Array([255]),1,1,T.RedFormat)
  blank.needsUpdate = true
  const field = new T.Vector4(fx,fz,fw,fd)
  const clear = new T.DataTexture(new Uint8Array([0,0,0,0]),1,1)
  clear.needsUpdate = true
  const u = ctx.u
  const material = new T.ShaderMaterial({
    name:'Island rivers',vertexShader,fragmentShader:fragment(air),
    uniforms:{sun:u.sun,night:u.night,paint:u.paint,time:u.time,...u.mist ? {mist:u.mist} : {},
      tide:{value:ripples()},shore:{value:blank},field:{value:field},
      mirror:{value:glass ?? clear},
      wakes:wakes ?? {value:Array.from({length:WAKES},() => new T.Vector4())}}
  })
  const w = x1-x0+2*margin, d = z1-z0+2*margin
  const surface = new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),material)
  surface.name = 'Island · rivers'
  surface.position.set((x0+x1)/2,WATER+.04,(z0+z1)/2)
  surface.updateMatrix()
  surface.matrixAutoUpdate = false
  surface.userData.dynamic = false
  if (add) ctx.scene.add(surface)
  // The shore field once the game knows where the water is.
  let done = false
  ctx.tick(() => {
    if (done || !ctx.waterAt) return
    done = true
    const {bytes,cols,rows} = shoreField(ctx.waterAt,[fx,fz,fw,fd],cell)
    const tex = new T.DataTexture(bytes,cols,rows,T.RedFormat)
    tex.magFilter = tex.minFilter = T.LinearFilter
    tex.needsUpdate = true
    material.uniforms.shore.value = tex
  })
  return surface
}
