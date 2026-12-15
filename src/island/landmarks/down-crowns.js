// Two Financial District crowns that read against the evening sun from the
// bridge: the tower on Wall Street with its steep copper pyramid, dormers,
// lantern and spire, and the tower on Pine Street that steps in, setback
// over setback, to a glazed lantern and a needle. Seen from the river they
// are mostly backlit shapes, so they are drawn silhouette first: the
// setbacks, the crowns and the spires at their own proportions, the walls
// in the city's own glazing and the crowns lit after dark. Each replaces
// the data's footprint (its BIN) and stands on the plan's own centre and
// grain; heights are the buildings' own, scaled as the island scales
// height where they stand.
import {Strokes} from '../water/kit.js'
import {strokeMesh} from '../water/strokes.js'
import {islandAir} from '../water/index.js'
import {landmarkKit,items,box,pillar,turn,rims,rimCorners} from './down-kit.js'

const buff = {type:'deco',color:0xd8c2a2,tint:[1,1,1,0]}
const brick = {type:'office',color:0xc9a07e,tint:[1,1,1,0]}
const stone = {color:0xe0cdb0,kind:'stone'}, stoneShade = {color:0x9c8670,kind:'stone',ao:.8}
const copper = {color:0x3f7a6c,kind:'iron',glow:-.15}, copperDark = {color:0x2c5850,kind:'iron',ao:.8}
const gilt = {color:0xe8b462,kind:'zinc',glow:-.5}, steel = {color:0xc8ccd2,kind:'zinc',glow:-.35}
const lantern = {color:0xffd9a0,kind:'light',glow:-1.6}
// Far off, the crowns in their floodlights: what names them after dark.
const floodCopper = {color:0x5f9a84,kind:'iron',glow:-.55}, flood = {color:0xf2d4a2,kind:'stone',glow:-.7}
const window_ = {color:0xffd08a,kind:'light',glow:-1.4}

// A setback stage: glazed walls on the local rectangle [l, n, r, f] from
// y0 to y1, piers standing proud every `ribs` metres and a cornice.
function stage(kit,at,yaw,look,[l,n,r,f],y0,y1,{seed=0,ribs=4.2,blank=false} = {}) {
  const c = [[r,f],[l,f],[l,n],[r,n]].map(([x,z]) => at(x,z))
  for (let k = 0; k < 4; k++) {
    const [x0,z0] = c[k], [x1,z1] = c[(k+1)%4]
    kit.wall(x1,z1,x0,z0,y0,y1,{...look,seed:(look.seed ?? 1930)+seed+k,blank})
  }
  const S = kit.solid
  if (ribs && !blank) for (const [a,b,out] of [[[l,f],[r,f],[0,1]],[[l,n],[r,n],[0,-1]],[[l,n],[l,f],[-1,0]],[[r,n],[r,f],[1,0]]]) {
    const len = Math.hypot(b[0]-a[0],b[1]-a[1]), count = Math.max(1,Math.round(len/ribs))
    for (let i = 0; i <= count; i++) {
      const t = i/count, [wx,wz] = at(a[0]+(b[0]-a[0])*t+out[0]*.3,a[1]+(b[1]-a[1])*t+out[1]*.3)
      S.box(wx,(y0+y1)/2,wz,.6,y1-y0,.6,i%3 ? stoneShade : stone,yaw)
    }
  }
  const [cx,cz] = at((l+r)/2,(n+f)/2)
  S.box(cx,y1+.35,cz,r-l+1.2,.7,f-n+1.2,stone,yaw)
}

// A square pyramid (or frustum) on the local square of half size a about
// (u, v), from y0 to y1, narrowing to half size b.
function pyramid(S,at,u,v,a,b,y0,y1,st) {
  const ring = (h,y) => [[h,h],[-h,h],[-h,-h],[h,-h]].map(([x,z]) => { const [wx,wz] = at(u+x,v+z); return [wx,y,wz] })
  const lo = ring(a,y0), hi = ring(b,y1)
  for (let k = 0; k < 4; k++) {
    const j = (k+1)%4
    S.quad(lo[j],lo[k],hi[k],hi[j],st)
  }
  return lo
}

// Collision: a local rectangle as a box, grown to the face of the piers
// that stand out of its walls; a pyramid in steps as drawn.
const blockOf = (at,yaw,out = .4) => (l,n,r,f,y0,y1) => { const [x,z] = at((l+r)/2,(n+f)/2); return box(x,(y0+y1)/2,z,r-l+2*out,y1-y0+.7,f-n+2*out,yaw) }
function steps(block,u,v,a,b,y0,y1,out,size = 2.5) {
  const n = Math.max(1,Math.ceil((y1-y0)/size))
  for (let k = 0; k < n; k++) {
    const h = a+(b-a)*(k+1)/n
    out.push(block(u-h,v-h,u+h,v+h,y0+(y1-y0)*k/n,y0+(y1-y0)*(k+1)/n))
  }
}

// ---- The tower on Wall Street: an L of offices to the thirties, the tower
// in three setbacks, the copper pyramid with its rows of dormers, a lantern
// and the spire. ----
export const WALL40 = {bin:1001018,centre:[-5012,452],yaw:.0585}

export const wall40 = {
  id:'wall-40',
  name:'40 Wall Street',
  at:WALL40.centre,
  bins:[WALL40.bin],
  build(api) {
    const {STREET,heightAt} = api
    const [cx,cz] = WALL40.centre, yaw = WALL40.yaw, at = turn(cx,cz,yaw)
    const k = heightAt(283,cx,cz)/283, y = h => STREET+h*k
    const kit = landmarkKit(), S = kit.solid, strokes = new Strokes(), block = blockOf(at,yaw)
    const look = {...buff,seed:1930}
    const B = y(40), T1 = y(150), T2 = y(190), T3 = y(222), P = y(256), L = y(264), top = y(283)
    // The base: the L of the plan in two blocks.
    const base = [[-31,-20,26,23],[12,-40,34,-20]]
    for (const [i,r] of base.entries()) stage(kit,at,yaw,{...brick,seed:1929},r,STREET,B,{seed:i*4})
    // The tower and its setbacks, the last with its corner piers.
    const tiers = [[[-18,-14,18,18],B,T1],[[-15,-11,15,15],T1,T2],[[-12,-8,12,12],T2,T3]]
    tiers.forEach(([r,y0,y1],i) => stage(kit,at,yaw,look,r,y0,y1,{seed:10+5*i}))
    // The pyramid: copper, steep, with three rows of dormers on each face.
    const u = 0, v = 2, a = 12.6, b = 2.4
    const lo = pyramid(S,at,u,v,a,b,T3,P,copper)
    for (let row = 0; row < 3; row++) {
      const t = .18+.26*row, h = a+(b-a)*t, yy = T3+(P-T3)*t
      for (const [dx,dz,face] of [[0,1,0],[0,-1,Math.PI],[1,0,Math.PI/2],[-1,0,-Math.PI/2]])
        for (const s of row === 2 ? [0] : [-.4,.4]) {
          const [wx,wz] = at(u+dx*h+dz*s*h,v+dz*h-dx*s*h)
          S.box(wx,yy,wz,1.6,2.6,1.2,copperDark,yaw+face)
          S.rod([wx,yy+1.3,wz],[wx,yy+2.6,wz],.9,copper,4,0)
          strokes.bulb([wx,yy,wz],.32,0xffd08a,.75)
        }
    }
    // The lantern on the pyramid's top, and the spire.
    const [mx,mz] = at(u,v)
    S.box(mx,(P+L)/2,mz,4.6,L-P,4.6,lantern,yaw)
    pyramid(S,at,u,v,2.6,1,L,L+3,copper)
    S.rod([mx,L+3,mz],[mx,top,mz],.7,gilt,6,.05)
    strokes.bulb([mx,(P+L)/2,mz],1.6,0xffd89a,.8)
    for (const p of lo) strokes.bulb([p[0],p[1]+.8,p[2]],.5,0xffd49a,.7)

    const colliders = [
      ...base.map(([l,n,r,f]) => block(l,n,r,f,STREET,B)),
      ...tiers.map(([[l,n,r,f],y0,y1]) => block(l,n,r,f,y0,y1)),
      block(u-2.3,v-2.3,u+2.3,v+2.3,P,L),
      pillar(mx,(L+top)/2,mz,.9,top-L)
    ]
    steps(block,u,v,a,b,T3,P,colliders)
    const near = items(kit)
    const lamps = strokeMesh(api.ctx,strokes.list,islandAir,'40 Wall Street · lamps')
    if (lamps) near.push(lamps)

    const far = landmarkKit(), F = far.solid
    for (const r of base) stage(far,at,yaw,brick,r,STREET,B,{blank:true})
    stage(far,at,yaw,buff,[-18,-14,18,18],B,T1,{blank:true})
    stage(far,at,yaw,buff,[-15,-11,15,15],T1,T2,{blank:true})
    stage(far,at,yaw,buff,[-12,-8,12,12],T2,T3,{blank:true})
    for (const [r,y0,y1] of [[[-18,-14,18,18],B,T1],[[-15,-11,15,15],T1,T2],[[-12,-8,12,12],T2,T3]]) rimCorners(F,at,r,y0,y1)
    const farLo = pyramid(F,at,u,v,a,b,T3,P,floodCopper)
    rims(F,farLo.map(p => [p,[mx,P,mz]]),1)
    // The rows of dormers as lit windows on each face.
    for (const [row,frac] of [[0,.2],[1,.45],[2,.7]]) {
      const h = a+(b-a)*frac, yy = T3+(P-T3)*frac
      for (const [dx,dz,face] of [[0,1,0],[1,0,Math.PI/2],[0,-1,Math.PI],[-1,0,-Math.PI/2]])
        for (const s of row === 2 ? [0] : [-.4,.4]) {
          const [wx,wz] = at(u+dx*h+dz*s*h,v+dz*h-dx*s*h)
          F.box(wx,yy,wz,1.8,2.6,1.4,window_,yaw+face)
        }
    }
    F.box(mx,(P+L)/2,mz,4.8,L-P,4.8,lantern,yaw)
    F.rod([mx,L,mz],[mx,top,mz],1,gilt,4,.05)
    return {near,far:items(far,{shadow:false}),colliders}
  }
}

// ---- The tower on Pine Street: a slab that steps in again and again, each
// setback with its own parapet, to a slender shaft, a glazed lantern in a
// crown of stone fins, and a needle. ----
export const PINE70 = {bin:1001007,centre:[-4978,628],yaw:.15}

export const pine70 = {
  id:'pine-70',
  name:'70 Pine Street',
  at:PINE70.centre,
  bins:[PINE70.bin],
  build(api) {
    const {STREET,heightAt} = api
    const [cx,cz] = PINE70.centre, yaw = PINE70.yaw, at = turn(cx,cz,yaw)
    const k = heightAt(290,cx,cz)/290, y = h => STREET+h*k
    const kit = landmarkKit(), S = kit.solid, strokes = new Strokes(), block = blockOf(at,yaw)
    const look = {...buff,color:0xd9b896,seed:1932}
    // Setbacks: the slab, then narrower and narrower towards the crown.
    const tiers = [
      [[-16,-36,16,36],STREET,y(95)],
      [[-14,-26,14,26],y(95),y(150)],
      [[-12,-16,12,16],y(150),y(190)],
      [[-10,-11,10,11],y(190),y(222)],
      [[-8,-8,8,8],y(222),y(242)],
      [[-6,-6,6,6],y(242),y(252)]
    ]
    tiers.forEach(([r,y0,y1],i) => stage(kit,at,yaw,i ? look : {...look,type:'office'},r,y0,y1,{seed:3*i,ribs:i < 4 ? 3.2 : 2.2}))
    // The crown: stone fins round a glazed lantern, lit after dark.
    const L0 = y(252), L1 = y(266), top = y(290)
    const [mx,mz] = at(0,0)
    S.box(mx,(L0+L1)/2,mz,7.6,L1-L0,7.6,lantern,yaw)
    for (let i = 0; i < 12; i++) {
      const a = i*Math.PI/6, r = 4.6, [wx,wz] = at(Math.cos(a)*r,Math.sin(a)*r)
      S.box(wx,(L0+L1+3)/2,wz,.7,L1-L0+3,1.6,stone,yaw-a)
    }
    pyramid(S,at,0,0,4.4,1.2,L1,L1+6,steel)
    S.rod([mx,L1+6,mz],[mx,top,mz],.45,steel,6,.05)
    strokes.bulb([mx,(L0+L1)/2,mz],2.4,0xffe0a8,.85)
    strokes.bulb([mx,top+.3,mz],.5,0xff4a32,1,2.3)

    const colliders = [
      ...tiers.map(([[l,n,r,f],y0,y1]) => block(l,n,r,f,y0,y1)),
      block(-5.4,-5.4,5.4,5.4,L0,L1+3),
      pillar(mx,(L1+6+top)/2,mz,.6,top-L1-6)
    ]
    steps(block,0,0,4.4,1.2,L1,L1+6,colliders,2)
    const near = items(kit)
    const lamps = strokeMesh(api.ctx,strokes.list,islandAir,'70 Pine Street · lamps')
    if (lamps) near.push(lamps)

    const far = landmarkKit(), F = far.solid
    for (const [r,y0,y1] of tiers) { stage(far,at,yaw,look,r,y0,y1,{blank:true}); rimCorners(F,at,r,y0,y1) }
    // The top setbacks in their floodlight, the lantern in its fins.
    for (const [[l,n,r,f],y0,y1] of tiers.slice(4)) { const [bx,bz] = at((l+r)/2,(n+f)/2); F.box(bx,(y0+y1)/2,bz,r-l+.4,y1-y0,f-n+.4,flood,yaw) }
    F.box(mx,(L0+L1)/2,mz,7.6,L1-L0,7.6,lantern,yaw)
    for (let i = 0; i < 12; i++) {
      const a = i*Math.PI/6, r = 4.6, [wx,wz] = at(Math.cos(a)*r,Math.sin(a)*r)
      F.box(wx,(L0+L1+3)/2,wz,.9,L1-L0+3,1.8,stone,yaw-a)
    }
    pyramid(F,at,0,0,4.4,1.2,L1,L1+6,steel)
    F.rod([mx,L1+6,mz],[mx,top,mz],.9,steel,4,.05)
    return {near,far:items(far,{shadow:false}),colliders}
  }
}
