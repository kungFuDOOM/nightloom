// The Woolworth Building: a cream terracotta Gothic tower on Broadway. A
// thirty-storey block round a light court, the tower rising from its
// Broadway side with ribbed piers to two setbacks, four corner turrets with
// pinnacles, and the steep copper crown with its lantern and spire, lit
// warm after dark. Replaces the data's footprint (BIN 1087167, its U-shaped
// plan and a 238 m top); the plan's own corners place and turn it.
import {Strokes} from '../water/kit.js'
import {strokeMesh} from '../water/strokes.js'
import {islandAir} from '../water/index.js'
import {landmarkKit,items,box,pillar,turn,rimCorners} from './down-kit.js'

export const WOOLWORTH = {bin:1087167,centre:[-4423,261],yaw:-.0369}

const cream = {type:'deco',color:0xe2d0b0,tint:[1,1,1,0],seed:1913}
const terracotta = {color:0xe8d8bc,kind:'ceramic'}, shade = {color:0xa8957f,kind:'ceramic',ao:.8}
const copper = {color:0x4f8a7c,kind:'iron',glow:-.18}, gilt = {color:0xe7b466,kind:'zinc',glow:-.3}
// The crown in its floodlight: warm terracotta, copper caught by the lamps,
// and the lantern lit from within.
const flood = {color:0xf4d6a4,kind:'ceramic',glow:-.75}, floodCopper = {color:0x6fa08a,kind:'iron',glow:-.5}
const lantern = {color:0xffd9a0,kind:'light',glow:-1.6}

// A box of glazed walls on a local rectangle, with ribbed piers and a
// cornice, from y0 to y1. Returns the four corners in world space.
function stage(kit,at,[l,n,r,f],y0,y1,{ribs=3.1,seed=0,blank=false,yaw=WOOLWORTH.yaw}={}) {
  const c = [[r,f],[l,f],[l,n],[r,n]].map(([x,z]) => at(x,z))
  for (let k = 0; k < 4; k++) {
    const [x0,z0] = c[k], [x1,z1] = c[(k+1)%4]
    kit.wall(x1,z1,x0,z0,y0,y1,{...cream,seed:cream.seed+seed+k,blank})
  }
  const S = kit.solid
  // Ribs: thin piers standing proud of the wall, full height.
  if (ribs) for (const [a,b,out] of [[[l,f],[r,f],[0,1]],[[l,n],[r,n],[0,-1]],[[l,n],[l,f],[-1,0]],[[r,n],[r,f],[1,0]]]) {
    const len = Math.hypot(b[0]-a[0],b[1]-a[1]), count = Math.round(len/ribs)
    for (let i = 0; i <= count; i++) {
      const t = i/count, x = a[0]+(b[0]-a[0])*t+out[0]*.35, z = a[1]+(b[1]-a[1])*t+out[1]*.35
      const [wx,wz] = at(x,z)
      S.box(wx,(y0+y1)/2,wz,.55,y1-y0,.55,i%4 === 0 ? terracotta : shade,yaw)
    }
  }
  // A cornice and a pinnacled parapet.
  const [cx,cz] = at((l+r)/2,(n+f)/2)
  S.box(cx,y1+.4,cz,r-l+1.4,.8,f-n+1.4,terracotta,yaw)
  return c
}

export const woolworth = {
  id:'woolworth',
  name:'Woolworth Building',
  at:WOOLWORTH.centre,
  bins:[WOOLWORTH.bin],
  build(api) {
    const {STREET,heightAt} = api
    const [cx,cz] = WOOLWORTH.centre, yaw = WOOLWORTH.yaw
    const at = turn(cx,cz,yaw)
    // Its parts in proportion to its top as built where it stands.
    const k = heightAt(241,cx,cz)/241, y = h => STREET+h*k
    const kit = landmarkKit(), S = kit.solid, strokes = new Strokes()
    const fix = at
    const B = y(100), T1 = y(170), T2 = y(186), T3 = y(200), P = y(226), L = y(233), top = y(241)
    // The block round its court (open to the west), and the court's walls.
    stage(kit,fix,[-23,-30,-6,30],STREET,B,{seed:1})
    stage(kit,fix,[6,-30,23,30],STREET,B,{seed:5})
    stage(kit,fix,[-6,0,6,30],STREET,B,{seed:9,ribs:0})
    // A lit arcade along Broadway.
    const [ax,az] = at(0,30.3)
    S.box(ax,STREET+5,az,44,.3,.3,{color:0xffd59a,kind:'light',glow:-.9},yaw)
    // The tower and its two setbacks.
    stage(kit,fix,[-13,4,13,30],B,T1,{seed:20})
    stage(kit,fix,[-11,6,11,28],T1,T2,{seed:30})
    stage(kit,fix,[-9.5,7.5,9.5,26.5],T2,T3,{seed:40})
    // Corner turrets with pinnacles.
    for (const [x,z] of [[-9.5,7.5],[9.5,7.5],[-9.5,26.5],[9.5,26.5]]) {
      const [wx,wz] = at(x,z)
      S.box(wx,(T3+T3+10)/2,wz,3.2,10,3.2,terracotta,yaw)
      S.rod([wx,T3+10,wz],[wx,T3+17,wz],1.7,copper,4,0)
      S.rod([wx,T3+17,wz],[wx,T3+19,wz],.25,gilt,4,.05)
      strokes.bulb([wx,T3+10.4,wz],.35,0xffd49a,.85)
    }
    // Pinnacles along each setback's parapet.
    for (const [[l,n,r,f],yy] of [[[-13,4,13,30],T1],[[-11,6,11,28],T2],[[-23,-30,23,30],B]]) {
      for (const [x,z] of [[l,n],[r,n],[l,f],[r,f],[(l+r)/2,n],[(l+r)/2,f],[l,(n+f)/2],[r,(n+f)/2]]) {
        const [wx,wz] = at(x,z)
        S.box(wx,yy+2,wz,1.4,4,1.4,terracotta,yaw)
        S.rod([wx,yy+4,wz],[wx,yy+7,wz],.8,copper,4,0)
      }
    }
    // The copper crown: a steep pyramid with dormers, the lantern, the spire.
    const [mx,mz] = at(0,17)
    const ring = (half,yy) => [[half,half],[-half,half],[-half,-half],[half,-half]].map(([x,z]) => { const [wx,wz] = at(x,17+z); return [wx,yy,wz] })
    const lo = ring(9,T3), hi = ring(2.6,P)
    for (let k = 0; k < 4; k++) {
      const j = (k+1)%4
      S.quad(lo[j],lo[k],hi[k],hi[j],copper)
      // A dormer half way up each face.
      const m = lo[k].map((v,i) => (v+lo[j][i]+hi[k][i]+hi[j][i])/4)
      S.box(m[0],m[1],m[2],2.4,4,2.4,terracotta,yaw)
      S.rod([m[0],m[1]+2,m[2]],[m[0],m[1]+4.5,m[2]],1.4,copper,4,0)
    }
    S.box(mx,(P+L)/2,mz,4.4,L-P,4.4,lantern,yaw)
    S.rod([mx,L,mz],[mx,top-2,mz],2.4,copper,4,0)
    S.rod([mx,top-2,mz],[mx,top,mz],.3,gilt,4,.05)
    // Floodlight on the crown after dark.
    for (const p of lo) strokes.bulb([p[0],p[1]+1,p[2]],.5,0xffd8a0,.7)
    strokes.bulb([mx,top+.4,mz],.5,0xff4a32,1,2.3)

    // Collision: a box of local rectangle [l, n, r, f] from y0 to y1.
    const block = (l,n,r,f,y0,y1) => { const [x,z] = at((l+r)/2,(n+f)/2); return box(x,(y0+y1)/2,z,r-l,y1-y0,f-n,yaw) }
    const colliders = [
      block(-23,-30,-6,30,STREET,B), block(6,-30,23,30,STREET,B), block(-6,0,6,30,STREET,B),
      block(-13,4,13,30,B,T1), block(-11,6,11,28,T1,T2), block(-9.5,7.5,9.5,26.5,T2,T3),
      block(-2.2,14.8,2.2,19.2,P,L),
      pillar(mx,(L+top)/2,mz,1.2,top-L)
    ]
    // The crown as drawn: steps of about two metres, each as wide as the
    // pyramid at its top; the corner turrets.
    const steps = Math.ceil((P-T3)/2)
    for (let k = 0; k < steps; k++) {
      const h = 9+(2.6-9)*(k+1)/steps
      colliders.push(block(-h,17-h,h,17+h,T3+(P-T3)*k/steps,T3+(P-T3)*(k+1)/steps))
    }
    for (const [x,z] of [[-9.5,7.5],[9.5,7.5],[-9.5,26.5],[9.5,26.5]]) colliders.push(block(x-1.6,z-1.6,x+1.6,z+1.6,T3,T3+10))
    const near = items(kit)
    const lamps = strokeMesh(api.ctx,strokes.list,islandAir,'Woolworth Building · lamps')
    if (lamps) near.push(lamps)

    // Far off, the shape that names it: the tower and its setbacks, the
    // floodlit top stage with its four turrets, the copper crown with its
    // dormers, the lit lantern and the spire.
    const far = landmarkKit(), F = far.solid
    stage(far,fix,[-23,-30,23,30],STREET,B,{ribs:0,blank:true})
    stage(far,fix,[-13,4,13,30],B,T1,{ribs:0,blank:true})
    stage(far,fix,[-11,6,11,28],T1,T2,{ribs:0,blank:true})
    rimCorners(F,fix,[-13,4,13,30],B,T1)
    rimCorners(F,fix,[-11,6,11,28],T1,T2)
    const [sx,sz] = at(0,17)
    F.box(sx,(T2+T3)/2,sz,19,T3-T2,19,flood,yaw)
    for (const [x,z] of [[-9.5,7.5],[9.5,7.5],[-9.5,26.5],[9.5,26.5]]) {
      const [wx,wz] = at(x,z)
      F.box(wx,T3+5,wz,3.2,10,3.2,flood,yaw)
      F.rod([wx,T3+10,wz],[wx,T3+19,wz],1.7,floodCopper,4,0)
    }
    for (let k = 0; k < 4; k++) {
      const j = (k+1)%4
      F.quad(lo[j],lo[k],hi[k],hi[j],floodCopper)
      const m = lo[k].map((v,i) => (v+lo[j][i]+hi[k][i]+hi[j][i])/4)
      F.box(m[0],m[1],m[2],2.4,4,2.4,flood,yaw)
    }
    F.box(mx,(P+L)/2,mz,4.4,L-P,4.4,lantern,yaw)
    F.rod([mx,L,mz],[mx,top,mz],1.6,floodCopper,4,0)
    return {near,far:items(far,{shadow:false}),colliders}
  }
}
