// One World Trade Center and the memorial pools beside it.
//
// The tower: a square base of glass fins, then eight tall glass triangles,
// alternately standing on the base's edges and hanging from the roof's,
// that turn the square into a smaller square set at forty-five degrees;
// a lit parapet; and the spire on its ring, with a beacon at the top. It
// replaces the data's footprint (BIN 1088469, a 62 m square, roof 429 m).
// Heights are the building's own: base 57 m, roof 417 m, parapet to the
// data's roof, spire 541 m.
//
// The pools: two squares where the twin towers stood, set between the
// tower and the transit hall, each with a bronze parapet, a curtain of
// falling water round its edge and a smaller square void at its centre.
// Each is cut out of the island's land; the water stands below the street
// and the void drops away into darkness.
import {Strokes} from '../water/kit.js'
import {strokeMesh} from '../water/strokes.js'
import {islandAir} from '../water/index.js'
import {landmarkKit,items,box,pillar,turn,rims} from './down-kit.js'

export const ONE_WTC = {bin:1088469,centre:[-4567.3,-125.95],half:31.1,yaw:-.0068}
// Pool centres in the site's open plaza, either side of the museum's
// pavilion (no footprints under them); sizes the memorial's own.
export const POOLS = [[-4642,-60],[-4775,-40]]

const glass = {type:'glass',color:0x6c8aa6,tint:[.82,.98,1.2,.12],seed:1776}
const fins = {type:'office',color:0xb7c0c8,blank:true,seed:541}
const steel = {color:0x9aa3ad,kind:'zinc'}, deck = {color:0x55596a,kind:'tar'}
const lit = {color:0xdfe8f2,kind:'light',glow:-.55}
const bronze = {color:0x6a5546,kind:'iron'}, granite = {color:0x6d6670,kind:'stone'}

// The tower's eight faces between heights y0 and y1: base square half a,
// top square (turned) with corners at distance b from the centre.
function faces(kit,at,a,b,y0,y1) {
  const base = [[a,a],[-a,a],[-a,-a],[a,-a]].map(([x,z]) => [...at(x,z)])
  // Top corners stand over the middle of each base edge.
  const mid = [[0,1],[-1,0],[0,-1],[1,0]].map(([x,z]) => [...at(x*b,z*b)])
  const P = ([x,z],y) => [x,y,z]
  const height = y1-y0
  for (let k = 0; k < 4; k++) {
    const c0 = base[k], c1 = base[(k+1)%4], m = mid[k], mPrev = mid[(k+3)%4]
    // Standing triangle on the edge from corner k+1 to corner k, seen from outside.
    kit.face(P(c1,y0),P(c0,y0),P(m,y1),P(m,y1),{...glass,width:2*a,height,uv:[[0,0],[1,0],[.5,1],[.5,1]]})
    // Hanging triangle from the roof edge over corner k.
    const w = Math.hypot(m[0]-mPrev[0],m[1]-mPrev[1])
    kit.face(P(c0,y0),P(c0,y0),P(mPrev,y1),P(m,y1),{...glass,width:w,height,uv:[[.5,0],[.5,0],[1,1],[0,1]],seed:1777})
  }
  return mid
}

// The section at height t (0 base, 1 roof) is the base square cut by the
// turned square; four boxes (two square, two turned) fill it.
export function sections(cx,cz,yaw,a,b,y0,y1,step=12) {
  const out = []
  const n = Math.ceil((y1-y0)/step)
  for (let i = 0; i < n; i++) {
    const t = (i+.5)/n, h = (y1-y0)/n, y = y0+h*(i+.5)
    // Distance from the centre to the turned square's edge.
    const d = a*Math.SQRT2*(1-t)+(b/Math.SQRT2)*t
    const lim = d*Math.SQRT2
    const s1 = Math.min(a,lim-a), s2 = Math.min(d,a*Math.SQRT2-d)
    if (s1 > 0) { out.push(box(cx,y,cz,2*a,h,2*s1,yaw)); out.push(box(cx,y,cz,2*s1,h,2*a,yaw)) }
    if (s2 > 0) { out.push(box(cx,y,cz,2*d,h,2*s2,yaw+Math.PI/4)); out.push(box(cx,y,cz,2*s2,h,2*d,yaw+Math.PI/4)) }
  }
  return out
}

// The pools' outline, cut from the land.
export const POOL_HALF = 30
export const poolHoles = () => POOLS.map(([px,pz]) => [px-POOL_HALF,pz-POOL_HALF,px+POOL_HALF,pz-POOL_HALF,px+POOL_HALF,pz+POOL_HALF,px-POOL_HALF,pz+POOL_HALF])

function pools(kit,api,strokes) {
  const {STREET,WATER} = api
  const S = kit.solid, colliders = []
  // The pool's surface just above the rivers' (which lie under all the
  // land); the void's floor in shadow just above that.
  const water = STREET-2.6, floor = WATER+.1, H = POOL_HALF, V = 8.5
  for (const [px,pz] of POOLS) {
    const ring = (half,yy,style,inner) => {
      // A frame of four quads from half to inner, facing up.
      const P = (x,z) => [px+x,yy,pz+z]
      for (const [a,b,c,d] of [[[-half,half],[half,half],[inner,inner],[-inner,inner]],[[half,half],[half,-half],[inner,-inner],[inner,inner]],
        [[half,-half],[-half,-half],[-inner,-inner],[inner,-inner]],[[-half,-half],[-half,half],[-inner,inner],[-inner,-inner]]])
        S.quad(P(...a),P(...b),P(...c),P(...d),style)
    }
    // Granite coping round the cut.
    ring(33,STREET+.05,granite,H)
    // The curtain of falling water down each inner face, lit from within.
    const curtain = (half,y0,y1,style) => {
      for (const [ax,az,bx,bz] of [[-half,half,half,half],[half,half,half,-half],[half,-half,-half,-half],[-half,-half,-half,half]])
        S.quad([px+ax,y0,pz+az],[px+bx,y0,pz+bz],[px+bx,y1,pz+bz],[px+ax,y1,pz+az],style)
    }
    curtain(H,water,STREET-.05,{color:0xd7e2ee,kind:'light',glow:-.45})
    // The pool, and the second curtain into the void at its centre.
    ring(H,water,{color:0x1b2746,kind:'glass'},V)
    curtain(V,floor,water,{color:0xb8c6d8,kind:'light',glow:-.3})
    S.quad([px-V,floor,pz+V],[px+V,floor,pz+V],[px+V,floor,pz-V],[px-V,floor,pz-V],{color:0x07060f,kind:'tar'})
    // Stand on the water, as on a shallow pool; not in the void.
    for (const [dx,dz,w,d] of [[0,(H+V)/2,2*H,H-V],[0,-(H+V)/2,2*H,H-V],[(H+V)/2,0,H-V,2*V],[-(H+V)/2,0,H-V,2*V]])
      colliders.push(box(px+dx,water-.5,pz+dz,w,1,d))
    // The bronze parapet, waist high, to lean on.
    for (const [dx,dz,w,d] of [[0,30.6,62,1.2],[0,-30.6,62,1.2],[30.6,0,1.2,60],[-30.6,0,1.2,60]]) {
      S.box(px+dx,STREET+.55,pz+dz,w,1.1,d,bronze)
      colliders.push(box(px+dx,STREET+.55,pz+dz,w,1.1,d))
    }
    for (let i = 0; i < 24; i++) {
      const t = (i+.5)/24*4, side = Math.floor(t), u = (t%1)*56-28
      const p = [[u,31.4],[31.4,u],[-u,-31.4],[-31.4,-u]][side]
      strokes.bulb([px+p[0],STREET+.3,pz+p[1]],.16,0xfff1d6,.7)
      const q = [[u,H-.4],[H-.4,u],[-u,-H+.4],[-H+.4,-u]][side]
      strokes.bulb([px+q[0],water+.3,pz+q[1]],.22,0xe8f0ff,.6)
    }
  }
  return colliders
}

export const oneWtc = {
  id:'one-wtc',
  name:'One World Trade Center',
  at:ONE_WTC.centre,
  bins:[ONE_WTC.bin],
  holes:poolHoles(),
  build(api) {
    const {STREET,heightAt} = api
    const [cx,cz] = ONE_WTC.centre, a = ONE_WTC.half, yaw = ONE_WTC.yaw
    const at = turn(cx,cz,yaw)
    // Its parts in proportion to its top as built where it stands.
    const k = heightAt(541,cx,cz)/541, y = h => STREET+h*k
    const kit = landmarkKit(), strokes = new Strokes(), S = kit.solid
    const yLobby = y(14), yBase = y(57), yRoof = y(417), yTop = y(429.3), ySpire = y(541)
    const corner = [[a,a],[-a,a],[-a,-a],[a,-a]].map(([x,z]) => at(x,z))
    // Base: a lit lobby, then the screen of glass fins.
    for (let k = 0; k < 4; k++) {
      const [x0,z0] = corner[k], [x1,z1] = corner[(k+1)%4]
      kit.wall(x1,z1,x0,z0,STREET,yLobby,{type:'glass',color:0x8f9fb0,seed:11+k,storey:7})
      kit.wall(x1,z1,x0,z0,yLobby,yBase,{...fins,seed:541+k})
      for (let i = 1; i < 31; i++) {
        const t = i/31, x = x1+(x0-x1)*t, z = z1+(z0-z1)*t
        const [nx,nz] = [(z0-z1)/(2*a),-(x0-x1)/(2*a)]
        S.box(x+nx*.35,(yLobby+yBase)/2,z+nz*.35,.25,yBase-yLobby,.25,steel,yaw)
      }
    }
    S.box(cx,yLobby+.3,cz,2*a+1.6,.6,2*a+1.6,steel,yaw)
    // The tower's eight faces.
    const b = a*1.02
    const mid = faces(kit,at,a,b,yBase,yRoof)
    // Parapet: a ring of lit fins round the turned roof square.
    for (let k = 0; k < 4; k++) {
      const [x0,z0] = mid[k], [x1,z1] = mid[(k+3)%4]
      kit.wall(x0,z0,x1,z1,yRoof,yTop,{...fins,color:0xc6d0da,seed:900+k})
      const len = Math.hypot(x1-x0,z1-z0)
      for (let i = 0; i <= 12; i++) {
        const t = i/12
        strokes.bulb([x0+(x1-x0)*t,yTop+.4,z0+(z1-z0)*t],.3,0xe8f2ff,.8)
      }
      void len
    }
    S.quad([mid[0][0],yRoof+.5,mid[0][1]],[mid[1][0],yRoof+.5,mid[1][1]],[mid[2][0],yRoof+.5,mid[2][1]],[mid[3][0],yRoof+.5,mid[3][1]],deck)
    // The spire: a ring on the roof, a tapering mast with lit rings, the beacon.
    S.rod([cx,yRoof,cz],[cx,yRoof+5,cz],9,steel,16)
    S.rod([cx,yRoof+5,cz],[cx,yRoof+7,cz],7,lit,16)
    S.rod([cx,yRoof+7,cz],[cx,ySpire-4,cz],1.6,steel,8,.55)
    for (let i = 0; i < 7; i++) {
      const h = yRoof+16+i*(ySpire-yRoof-26)/6
      const r = 1.6-1.05*(h-yRoof-7)/(ySpire-yRoof-11)
      S.rod([cx,h,cz],[cx,h+1.1,cz],r+1.3,i%2 ? steel : lit,10)
    }
    S.rod([cx,ySpire-4,cz],[cx,ySpire,cz],.45,lit,6,.15)
    strokes.bulb([cx,ySpire+.6,cz],1.1,0xffffff,1,0)
    strokes.bulb([cx,yRoof+60,cz],.7,0xff4a32,1,1.7)
    const colliders = [
      box(cx,(STREET+yBase)/2,cz,2*a,yBase-STREET,2*a,yaw),
      ...sections(cx,cz,yaw,a,b,yBase,yRoof),
      pillar(cx,yRoof+3.5,cz,9,7),
      pillar(cx,(yRoof+7+ySpire)/2,cz,1.2,ySpire-yRoof-7)
    ]
    colliders.push(...pools(kit,api,strokes))
    const near = items(kit)
    const lamps = strokeMesh(api.ctx,strokes.list,islandAir,'One World Trade Center · lamps')
    if (lamps) near.push(lamps)

    // The far silhouette: the same outline in a few painted faces.
    const far = landmarkKit()
    for (let k = 0; k < 4; k++) {
      const [x0,z0] = corner[k], [x1,z1] = corner[(k+1)%4]
      far.wall(x1,z1,x0,z0,STREET,yBase,{...fins,blank:true})
    }
    const farMid = faces(far,at,a,b,yBase,yRoof)
    // The lit parapet round the roof and the lit ring at the spire's foot.
    for (let k = 0; k < 4; k++) {
      const [x0,z0] = farMid[k], [x1,z1] = farMid[(k+3)%4]
      far.solid.quad([x0,yRoof,z0],[x1,yRoof,z1],[x1,yTop,z1],[x0,yTop,z0],lit)
    }
    far.solid.rod([cx,yRoof+5,cz],[cx,yRoof+7,cz],7,lit,8)
    // Its sloping edges, for the sun's rim.
    rims(far.solid,corner.flatMap(([x,z],k) => [farMid[k],farMid[(k+3)%4]].map(([mx,mz]) => [[x,yBase,z],[mx,yRoof,mz]])),2.2)
    far.solid.rod([cx,yRoof,cz],[cx,ySpire,cz],1.6,steel,4,.4)
    const farItems = items(far,{shadow:false})
    const beacon = strokeMesh(api.ctx,[{a:[cx,ySpire+.6,cz],b:[cx,ySpire+.6,cz],color:0xffffff,endColor:0xffffff,spec:[1.4,1,2,0]}],
      islandAir,'One World Trade Center · far beacon')
    if (beacon) farItems.push(beacon)
    return {near,far:farItems,colliders}
  }
}
