// The far shores across the rivers, as a painted backdrop: Brooklyn and
// Queens from the city's footprints (each building a block), the Bronx's
// land, and New Jersey's Hudson shore (its waterfront towns, the towers
// at the river's mouth and the Palisades' cliffs). The blocks are drawn
// as the island's far tier draws its own (walls with the city's lit
// windows, its roofs), built in a worker, one draw for walls and one for
// roofs, and the land the data leaves empty is filled; the ground,
// quays and cliffs share the crossings' material; a lamp every 60 m along
// every far waterline. The ground can be stood on, the blocks cannot.
import {Mesh,ShapeUtils,Vector2} from 'three'
import {fillLots} from '../far.js'
import {heightAt} from '../scale.js'
import {WALKUP,PREWAR,SETBACK,MODERN,SUPERTALL,LOFT,HOUSING} from '../classify.js'
import {Batch,Strokes,STREET,WATER,rng,amber,warm,red} from './kit.js'
import {strips} from './isles.js'
import {onParkPier} from './parks.js'
import {LAND,SITES,JERSEY,RIM,TOWERS} from './shores-data.js'

const FOOT = STREET-.35
const ground = {color:0x4a4557,kind:'asphalt'}, quay = {color:0x6d5a62,kind:'stone'}
const cliff = {color:0x5b4a55,kind:'stone',ao:.85}, ledge = {color:0x3f4a3a,kind:'leaf'}
const copper = {color:0x6fae9a,kind:'iron',glow:-.12}, brick = {color:0x8a5048,kind:'stone'}
const clockFace = {color:0xffe2a8,kind:'light',glow:-1.4}

// A rectangle's ring, counter-clockwise in plan (x right, z down).
export function rect(x,z,w,d,yaw) {
  const c = Math.cos(yaw), s = Math.sin(yaw), out = []
  for (const [u,v] of [[-w/2,-d/2],[-w/2,d/2],[w/2,d/2],[w/2,-d/2]]) out.push(x+u*c+v*s,z-u*s+v*c)
  let a = 0
  for (let i = 0; i < 8; i += 2) a += out[i]*out[(i+3)%8]-out[(i+2)%8]*out[i+1]
  if (a < 0) for (let i = 0, j = 6; i < j; i += 2, j -= 2) { [out[i],out[j]] = [out[j],out[i]]; [out[i+1],out[j+1]] = [out[j+1],out[i+1]] }
  return out
}

// A family for a block by height: low streets of brick walk-ups and
// lofts, mid-rise housing and prewar blocks, glass only among the tall.
function family(h,seed) {
  if (h > 150) return SUPERTALL
  if (h > 60) return seed < .55 ? MODERN : seed < .75 ? SETBACK : HOUSING
  if (h > 25) return seed < .35 ? PREWAR : seed < .6 ? LOFT : seed < .8 ? HOUSING : MODERN
  return seed < .5 ? WALKUP : seed < .85 ? LOFT : HOUSING
}

// The Palisades' height behind a point of the Jersey shore: the rim's
// where the point lies beside it (within 1.5 km), nothing south of where
// the cliffs begin.
export function rimAt(x,z) {
  let best = Infinity, h = 0
  for (let i = 0; i+3 < RIM.length; i += 3) {
    const [ax,az,ah] = RIM.slice(i,i+3), [bx,bz,bh] = RIM.slice(i+3,i+6)
    const ux = bx-ax, uz = bz-az, l2 = ux*ux+uz*uz
    const raw = ((x-ax)*ux+(z-az)*uz)/l2
    if (i === 0 && raw < 0) continue
    const t = Math.max(0,Math.min(1,raw))
    const d = Math.hypot(ax+ux*t-x,az+uz*t-z)
    if (d < best) { best = d; h = ah+(bh-ah)*t }
  }
  return best < 1500 ? h : 0
}

// The Jersey shore as a polyline and its inland normal (away from the
// island: toward -z).
function jersey() {
  const pts = []
  for (let i = 0; i < JERSEY.length; i += 2) pts.push([JERSEY[i],JERSEY[i+1]])
  return pts.map((p,i) => {
    const a = pts[Math.max(0,i-1)], b = pts[Math.min(pts.length-1,i+1)]
    const l = Math.hypot(b[0]-a[0],b[1]-a[1])
    let nx = (b[1]-a[1])/l, nz = -(b[0]-a[0])/l
    if (nz > 0) { nx = -nx; nz = -nz }
    return {x:p[0],z:p[1],nx,nz}
  })
}

// Do edge a-b lie along a clip box's straight cut (not a waterline)?
const cut = (ax,az,bx,bz) => (ax === bx || az === bz) && Math.hypot(bx-ax,bz-az) > 40

export function shores() {
  const near = new Batch(), far = new Batch(), strokes = new Strokes(), solids = []
  const land = (ring,y=STREET) => {
    const pts = []
    for (let i = 0; i < ring.length; i += 2) pts.push([ring[i],ring[i+1]])
    for (const [a,b,c] of ShapeUtils.triangulateShape(pts.map(([x,z]) => new Vector2(x,z)),[])) {
      const [p,q,r] = [pts[a],pts[b],pts[c]]
      const up = (q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]) < 0
      near.tri(...(up ? [p,q,r] : [p,r,q]).map(([x,z]) => [x,y,z]),ground)
    }
    let run = 0
    for (let i = 0; i < pts.length; i++) {
      const [ax,az] = pts[i], [bx,bz] = pts[(i+1)%pts.length]
      if (cut(ax,az,bx,bz)) continue
      const len = Math.hypot(bx-ax,bz-az)
      near.quad([bx,WATER-1,bz],[ax,WATER-1,az],[ax,y,az],[bx,y,bz],quay)
      for (let t = (60-run)/len; t < 1; t += 60/len) strokes.bulb([ax+(bx-ax)*t,y+4,az+(bz-az)*t],.3,amber,.45)
      run = (run+len)%60
    }
    for (const [x,z0,z1] of strips(ring,30)) solids.push({x,y:(y+WATER-1)/2,z:(z0+z1)/2,w:30.2,h:y-WATER+1,d:z1-z0,yaw:0,r:0,slope:0,tag:'pier',grip:false,roof:true,camera:true})
  }

  // Brooklyn, Queens and the Bronx.
  for (const ring of LAND) land(ring)
  // New Jersey: a strip of land back from the waterline, its towns in
  // blocks, and the cliffs behind them from Weehawken north.
  const shore = jersey(), back = 2600
  const ring = []
  for (const p of shore) ring.push(p.x,p.z)
  for (let i = shore.length-1; i >= 0; i--) ring.push(shore[i].x+shore[i].nx*back,shore[i].z+shore[i].nz*back)
  land(area(ring) < 0 ? reverse(ring) : ring)
  // Their buildings are shoreBlocks(), built in a worker (meshes).
  // The towers' red lamps.
  for (let i = 0; i < TOWERS.length; i += 4) {
    const [x,z,h] = TOWERS.slice(i,i+4)
    if (h > 120) strokes.bulb([x,STREET+heightAt(h,x,z)+2,z],.9,red,1,1.7)
  }
  // The Palisades: a dark face, ledged and wooded, from the rim to a talus
  // slope 60 m out, with a lawn on top.
  for (let i = 0; i+3 < RIM.length; i += 3) {
    const [ax,az,ah] = RIM.slice(i,i+3), [bx,bz,bh] = RIM.slice(i+3,i+6)
    const len = Math.hypot(bx-ax,bz-az), nx = (bz-az)/len, nz = -(bx-ax)/len, sx = nz > 0 ? -nx : nx, sz = nz > 0 ? -nz : nz
    // Out toward the river is -s.
    const steps = Math.ceil(len/60)
    for (let k = 0; k < steps; k++) {
      const t0 = k/steps, t1 = (k+1)/steps
      const p0 = [ax+(bx-ax)*t0,az+(bz-az)*t0], p1 = [ax+(bx-ax)*t1,az+(bz-az)*t1]
      const h0 = ah+(bh-ah)*t0, h1 = ah+(bh-ah)*t1
      const jag = (t) => 6*Math.sin((i*7+k+t)*1.7)
      const top = (p,h,t) => [p[0]+sx*jag(t)*.3,STREET+h,p[1]+sz*jag(t)*.3]
      const brow = (p,h,t) => [p[0]-sx*(6+jag(t)),STREET+h*.55,p[1]-sz*(6+jag(t))]
      const foot = (p,t) => [p[0]-sx*(60+jag(t)),STREET,p[1]-sz*(60+jag(t))]
      const q = (a,b,c,d,style) => near.quad(a,b,c,d,style)
      q(brow(p0,h0,0),brow(p1,h1,1),top(p1,h1,1),top(p0,h0,0),cliff)
      q(foot(p0,0),foot(p1,1),brow(p1,h1,1),brow(p0,h0,0),ledge)
      const back0 = [p0[0]+sx*1200,STREET+h0,p0[1]+sz*1200], back1 = [p1[0]+sx*1200,STREET+h1,p1[1]+sz*1200]
      q(top(p0,h0,0),top(p1,h1,1),back1,back0,ledge)
    }
  }

  // A few that the eye looks for: the old savings bank's clock tower over
  // Brooklyn, the sugar refinery's brick and chimney at Williamsburg, and
  // the Hoboken rail terminal's copper clock tower.
  const tower = (x,z) => {
    near.push(x,0,z,-.56)
    near.box(0,STREET+20,0,36,40,52,{color:0x9a7a66,kind:'stone'})
    near.box(0,STREET+84,0,27,90,27,{color:0x9a7a66,kind:'stone'})
    near.box(0,STREET+134,0,29,12,29,{color:0xb08a72,kind:'stone'})
    for (const [u,v,yaw] of [[0,14.6,0],[0,-14.6,0],[14.6,0,Math.PI/2],[-14.6,0,Math.PI/2]]) {
      near.push(u,STREET+134,v,yaw)
      near.box(0,0,0,7,7,.3,clockFace)
      near.pop()
    }
    near.box(0,STREET+142,0,22,4,22,{color:0xb08a72,kind:'stone'})
    near.sphere(0,STREET+146,0,10,10,10,copper,12,6)
    near.rod([0,STREET+155,0],[0,STREET+166,0],.6,copper,6,.1)
    near.pop()
    strokes.bulb([x,STREET+167,z],.8,red,1,1.4)
  }
  tower(-5833,3872)
  const refinery = (x,z) => {
    near.push(x,0,z,.2)
    near.box(0,STREET+22,0,60,44,34,brick)
    near.box(-18,STREET+50,0,24,12,30,brick)
    near.rod([22,STREET,8],[22,STREET+84,8],3.2,brick,10,2.6)
    near.pop()
  }
  refinery(-2580,3060)
  const terminal = (x,z,nx,nz) => {
    const yaw = Math.atan2(nx,nz)
    near.push(x,0,z,yaw)
    near.box(0,STREET+9,-30,120,18,40,{color:0x7d8f86,kind:'stone'})
    near.box(0,STREET+28,-48,14,56,14,copper)
    near.box(0,STREET+60,-48,10,8,10,copper)
    near.rod([0,STREET+64,-48],[0,STREET+74,-48],3,copper,8,.4)
    near.pop()
  }
  const hob = shore.reduce((b,p) => Math.abs(p.x+2967)+Math.abs(p.z+2393) < Math.abs(b.x+2967)+Math.abs(b.z+2393) ? p : b)
  terminal(hob.x,hob.z,hob.nx,hob.nz)

  return {name:'Far shores',near,far,solids,strokes:strokes.list,centre:[0,0,0],reach:1e6,shadow:false,
    // The buildings arrive from a worker and are added when built.
    // tier: {walls, decks, cell}, the island's far materials; build(message):
    // runs a job in the island's workers. Without them nothing is added.
    meshes(ctx,{tier,build,collide} = {}) {
      if (!tier || !build) return []
      build({kind:'shores',cell:tier.cell}).then(r => {
        // Every block as solid as the island's own: walls to run, a roof to land on.
        if (r.shapes) collide?.(r.shapes)
        for (const [g,m,name] of [[r.walls,tier.walls,'Far shores · walls'],[r.decks,tier.decks,'Far shores · roofs']]) {
          if (!g) continue
          const mesh = new Mesh(g,m)
          mesh.name = name
          mesh.matrixAutoUpdate = false
          mesh.userData.dynamic = false
          mesh.frustumCulled = false
          ctx.scene.add(mesh)
        }
      }).catch(error => console.warn('far shores',error))
      return []
    }}
}

// The buildings across the rivers, as the far tier draws buildings
// (farCity.js buildFarBlocks): Brooklyn's and Queens' footprints, the
// Jersey towns, the houses on the cliff top and the towers at the river's
// mouth, then plain blocks over the land the data leaves empty. Heights go
// through heightAt, as the island's. Seeded: the same every time.
// Walls turned square away from the island are left out (no one on it
// sees them): the way from the island's long axis to a point.
const awayAt = (x,z) => {
  const dx = x-Math.min(15162,Math.max(-5878,x)), l = Math.hypot(dx,z) || 1
  return [dx/l,z/l]
}

export function shoreBlocks() {
  const out = [], random = rng(4127)
  let id = 1
  const add = (x,z,w,d,yaw,h,base = 0,fam = null) => {
    const ring = Float32Array.from(rect(x,z,w,d,yaw)), seed = (id*.6180339)%1
    out.push({id,ring,height:heightAt(h,x,z),family:fam ?? family(h,seed),base,away:awayAt(x,z)})
    id++
  }
  for (let i = 0; i < SITES.length; i += 6) {
    const [x,z,w,d,yaw,h] = SITES.slice(i,i+6)
    if (Math.hypot(x+5833,z-3872) < 2 || onParkPier(x,z)) continue
    add(x,z,w,d,yaw/100,h)
  }
  const shore = jersey(), back = 2600
  for (let k = 0; k+1 < shore.length; k++) {
    const a = shore[k], b = shore[k+1], len = Math.hypot(b.x-a.x,b.z-a.z)
    const ux = (b.x-a.x)/len, uz = (b.z-a.z)/len
    for (let s = 0; s < len; s += 34+random()*22) {
      const x0 = a.x+ux*s, z0 = a.z+uz*s, nx = a.nx, nz = a.nz
      const cliffH = rimAt(x0,z0)
      // At the cliff's foot a single row; elsewhere streets to 700 m back.
      const depth = cliffH > 0 ? 90 : 700
      for (let t = 40+random()*20; t < depth; t += 40+random()*30+t*.08) {
        if (random() < .3) continue
        const w = 18+random()*26, d = 16+random()*22, h = 9+random()**2*(cliffH > 0 ? 34 : 26)
        add(x0+nx*t,z0+nz*t,w,d,Math.atan2(ux,uz)+(random()-.5)*.1,h)
      }
      // Houses and flats along the cliff top.
      if (cliffH > 0) for (let t = 320+random()*40; t < 900; t += 80+random()*60) {
        if (random() < .45) continue
        const w = 16+random()*24, d = 14+random()*22, h = 8+random()**3*30
        add(x0+nx*t,z0+nz*t,w,d,Math.atan2(ux,uz),h,cliffH-.5)
      }
    }
  }
  for (let i = 0; i < TOWERS.length; i += 4) {
    const [x,z,h,w] = TOWERS.slice(i,i+4), rim = Math.max(0,rimAt(x,z))
    add(x,z,w,w*1.15,.15,h,h > 100 ? 0 : rim,h > 150 ? SUPERTALL : MODERN)
  }
  // The land behind, wherever the data drew nothing.
  const sites = new Set()
  for (let i = 0; i < SITES.length; i += 6) sites.add(Math.floor(SITES[i]/50)+','+Math.floor(SITES[i+1]/50))
  const nearSite = (x,z) => {
    const i = Math.floor(x/50), j = Math.floor(z/50)
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (sites.has((i+a)+','+(j+b))) return true
    return false
  }
  const fromShore = (x,z) => shore.reduce((m,p) => Math.min(m,Math.hypot(x-p.x,z-p.z)),Infinity)
  const ring = []
  for (const p of shore) ring.push(p.x,p.z)
  for (let i = shore.length-1; i >= 0; i--) ring.push(shore[i].x+shore[i].nx*back,shore[i].z+shore[i].nz*back)
  const lots = [...fillLots(LAND,{skip:nearSite,seed:11}),
    ...fillLots([area(ring) < 0 ? reverse(ring) : ring],{skip:(x,z) => rimAt(x,z) > 0 || fromShore(x,z) < 760,seed:12})]
  for (const l of lots) out.push({id:1e6+id++,ring:l.ring,height:l.height,family:l.family,base:0,away:awayAt(l.ring[0],l.ring[1])})
  return out
}

function area(r) { let a = 0; for (let i = 0; i < r.length; i += 2) { const j = (i+2)%r.length; a += r[i]*r[j+1]-r[j]*r[i+1] } return a/2 }
function reverse(r) { const out = []; for (let i = r.length-2; i >= 0; i -= 2) out.push(r[i],r[i+1]); return out }
