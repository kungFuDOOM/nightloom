// The rivers' mirror, in the manner of today's river (its reflection.js):
// plain silhouettes of the island's waterfront and tall towers, the far
// shores' blocks and the bridges, flipped about the water and drawn small
// into a texture from the viewer's own camera each frame. The river reads
// it where it is drawn, broken by its brush strokes. Windows come from
// each face's own metres, lit as the dusk deepens.
import {
  BufferAttribute,BufferGeometry,Color,DoubleSide,Mesh,Scene,ShaderMaterial,WebGLRenderTarget
} from 'three'
import {MIRROR} from './mirror-data.js'
import {SITES,TOWERS} from './shores-data.js'
import {STREET,WATER} from './kit.js'

const PALETTE = [0x874c44,0xbb876b,0xc8b8a0,0x56708a,0x6c6478,0x9a6a58,0x3f4f6a].map(c => new Color(c))

// Box sides (no roofs: from the water a mirrored roof is seldom seen).
// Each vertex: x, y, z; and along-the-face metres and height for windows.
export function silhouettes({boxes = MIRROR,sites = SITES,towers = TOWERS,extra = []} = {}) {
  const xyz = [], face = [], dye = []
  const box = (x,z,w,d,yaw,base,top,seed,tall) => {
    const c = Math.cos(yaw), s = Math.sin(yaw)
    const P = (u,v) => [x+u*c+v*s,z-u*s+v*c]
    const ring = [P(-w/2,-d/2),P(w/2,-d/2),P(w/2,d/2),P(-w/2,d/2)]
    const col = PALETTE[Math.floor((seed*.618034%1)*(tall ? 7 : 6)) % 7]
    let run = 0
    for (let i = 0; i < 4; i++) {
      const [ax,az] = ring[i], [bx,bz] = ring[(i+1)%4], L = Math.hypot(bx-ax,bz-az)
      const quad = [[ax,base,az,run,0],[bx,base,bz,run+L,0],[bx,top,bz,run+L,top-base],[ax,base,az,run,0],[bx,top,bz,run+L,top-base],[ax,top,az,run,top-base]]
      for (const [px,py,pz,fu,fv] of quad) {
        xyz.push(px,py,pz); face.push(fu,fv)
        dye.push(col.r*255,col.g*255,col.b*255,(seed*97)%255)
      }
      run += L
    }
  }
  for (let i = 0; i < boxes.length; i += 6) {
    const [x,z,w,d,yaw,h] = boxes.slice(i,i+6)
    box(x,z,w,d,yaw/100,WATER,STREET+h,i/6+1,h > 100)
  }
  for (let i = 0; i < sites.length; i += 6) {
    const [x,z,w,d,yaw,h] = sites.slice(i,i+6)
    if (h < 14) continue
    box(x,z,w,d,yaw/100,WATER,STREET+h,i/6+7001,h > 100)
  }
  for (let i = 0; i < towers.length; i += 4) {
    const [x,z,h,w] = towers.slice(i,i+4)
    box(x,z,w,w*1.15,.15,WATER,STREET+h,i/4+9001,true)
  }
  // Other geometry (the bridges' far forms): plain pigment, no windows.
  for (const g of extra) {
    const p = g.attributes.position, col = g.attributes.color, idx = g.index.array
    for (const k of idx) {
      xyz.push(p.getX(k),p.getY(k),p.getZ(k)); face.push(0,-1)
      dye.push(col.getX(k)*255,col.getY(k)*255,col.getZ(k)*255,0)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position',new BufferAttribute(new Float32Array(xyz),3))
  g.setAttribute('face',new BufferAttribute(new Float32Array(face),2))
  g.setAttribute('dye',new BufferAttribute(new Uint8Array(dye),4,true))
  return g
}

const vertexShader = /* glsl */`
attribute vec2 face;
attribute vec4 dye;
varying vec2 wall;
varying vec4 tint;
varying float over, presence;
void main() {
  vec3 p = position;
  over = p.y-(${WATER.toFixed(2)});
  // As the old river reflects only its quays and boats: what stands within
  // about a kilometre and a half (world/river/reflection.js).
  presence = 1.-smoothstep(685.,1570.,distance(p,cameraPosition));
  wall = face;
  tint = dye;
  p.y -= 2.*over;
  gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
}
`

const fragmentShader = /* glsl */`
uniform float night;
varying vec2 wall;
varying vec4 tint;
varying float over, presence;
float hash(vec2 p) { return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main() {
  if (over < 0.) discard;
  vec3 ambient = mix(vec3(.76,.68,.91),vec3(.32,.34,.59),night);
  vec3 c = tint.rgb*ambient;
  // The old river mirrors only its quays, cranes and boats, thin and
  // cool: a building here is a faint cool ghost with its lit windows, a
  // bridge keeps its pigment.
  float keep = 1.;
  if (wall.y >= 0.) {
    keep = .4;
    c = mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(.78,.86,1.2),.5);
    vec2 cell = floor(wall/vec2(3.3,3.7)+tint.a*31.);
    vec2 in_ = fract(wall/vec2(3.3,3.7));
    float pane = step(.18,in_.x)*step(in_.x,.82)*step(.25,in_.y)*step(in_.y,.8);
    float lit = step(.62-.22*night,hash(cell));
    vec3 room = hash(cell+.5) < .75 ? vec3(1.,.72,.42) : vec3(.95,.82,1.);
    c = mix(c,c*.6,pane*.5);
    c += room*pane*lit*(.35+.9*night);
  }
  gl_FragColor = vec4(.5*c*keep,keep)*presence;
}
`

// Returns the mirror texture, or null where nothing can render to one.
export function mirror(ctx,{extra = []} = {}) {
  const renderer = ctx.renderer
  if (!renderer?.setRenderTarget) return null
  const size = ctx.low ? 256 : 448
  const target = new WebGLRenderTarget(size,Math.round(size*9/16))
  target.texture.name = 'Island rivers · mirror'
  const scene = new Scene()
  const material = new ShaderMaterial({side:DoubleSide,vertexShader,fragmentShader,uniforms:{night:ctx.u.night}})
  const mesh = new Mesh(silhouettes({extra}),material)
  mesh.frustumCulled = false
  mesh.name = 'Island rivers · mirrored silhouettes'
  scene.add(mesh)
  const background = new Color()
  ctx.tick((t,dt,camera) => {
    if (!camera || camera.position.y > 900) return
    const active = renderer.getRenderTarget(), alpha = renderer.getClearAlpha()
    renderer.getClearColor(background)
    try {
      renderer.setRenderTarget(target)
      renderer.setClearColor(0x000000,0)
      renderer.clear()
      renderer.render(scene,camera)
    } finally {
      renderer.setRenderTarget(active)
      renderer.setClearColor(background,alpha)
    }
  })
  return target.texture
}
