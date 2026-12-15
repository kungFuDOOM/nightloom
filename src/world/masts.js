import {Matrix4} from 'three'
import {Batch} from './batch.js'
import {crossingAir,wires} from './bridge/wires.js'

// Mooring masts standing in the river, with a hawser strung between the
// tops of neighbours. They give a swinger something to catch where the
// water is widest: off the corner of the near shore, out past the air
// tram and back toward the shore, and upstream of the bridge. All stand
// between the boat lanes (z -240, -298, -365, -437) and clear of the
// tram's line.
const water = -22.2
export const masts = [
  [100,-190,52], [150,-262,56],
  [330,-272,55], [400,-322,58], [452,-262,54], [470,-190,50],
  [-110,-388,52], [-168,-412,55]
].map(([x,z,height]) => ({x,z,top:water+height}))
export const spans = [[0,1],[2,3],[3,4],[4,5],[6,7]]
export const sag = 6, rope = .2, hang = 2.2
const pieces = 8

const red = 0xd8473a, cream = 0xf3e3c8, steel = 0x2f3346, stone = 0x5d6270
const lamp = {kind:'light', color:0xffc26b, glow:2.2}
const beacon = {kind:'light', color:0xff4a2e, glow:2.6}

// Points along one hawser, from the top of mast i to the top of mast j.
export function hawser(i, j) {
  const a = masts[i], b = masts[j], ya = a.top-hang, yb = b.top-hang
  const points = []
  for (let k = 0; k <= pieces; k++) {
    const t = k/pieces
    points.push([a.x+(b.x-a.x)*t, ya+(yb-ya)*t-4*sag*t*(1-t), a.z+(b.z-a.z)*t])
  }
  return points
}

function mast(b, {x,z,top}) {
  b.push(x,0,z)
  // A stone dolphin at the waterline, then a tapered steel pole.
  b.rod([0,water-3,0],[0,water+2.4,0],2.3,stone,10,2.1)
  b.rod([0,water+2.4,0],[0,water+2.9,0],2.45,steel,10)
  b.rod([0,water+2.9,0],[0,top-5,0],.62,steel,8,.42)
  // Red and cream bands below the yard read from the shore.
  const bands = 6, from = top-17, step = 2
  for (let i = 0; i < bands; i++)
    b.rod([0,from+i*step,0],[0,from+(i+1)*step,0],.5-.01*i,i%2 ? cream : red,8)
  b.rod([0,top-5,0],[0,top,0],.4,red,8,.3)
  // The yard with a lamp at each end, and a beacon on top.
  b.rod([-4.2,top-3.2,0],[4.2,top-3.2,0],.2,steel,6)
  for (const u of [-4.2,4.2]) {
    b.rod([u*.25,top-.4,0],[u,top-3.2,0],.07,steel,4)
    b.sphere(u,top-3.6,0,.42,.42,.42,lamp,6,4)
  }
  b.rod([0,top,0],[0,top+.7,0],.5,steel,8)
  b.sphere(0,top+1.2,0,.6,.6,.6,beacon,8,5)
  b.pop()
}

export function riverMasts(ctx) {
  if (!ctx.crossing) return
  const b = new Batch(), cord = wires(ctx,new Matrix4())
  for (const m of masts) {
    mast(b,m)
    const height = m.top-water+4
    ctx.solid(m.x,water-3+height*.5,m.z,1.3,height,1.3,{r:.65,tag:'mast'})
    ctx.solid(m.x,water,m.z,4.6,6,4.6,{r:2.3,tag:'pier'})
    ctx.solid(m.x,m.top-3.2,m.z,8.6,.4,.4,{tag:'mast',roof:false})
    cord.bulb([m.x,m.top+1.2,m.z],.9,0xff4a2e,1.5,masts.indexOf(m)*.37)
  }
  spans.forEach(([i,j],n) => {
    const points = hawser(i,j)
    for (let k = 1; k < points.length; k++) {
      const p = points[k-1], q = points[k]
      b.rod(p,q,rope,0x3b3140,6,rope,false)
      cord.line(p,q,rope*2,0x3b3140,.9,.3)
      // Like the tram's track ropes, each piece is a thin sloped solid.
      const dx = q[0]-p[0], dz = q[2]-p[2], run = Math.hypot(dx,dz)
      ctx.solid((p[0]+q[0])*.5,(p[1]+q[1])*.5,(p[2]+q[2])*.5,rope*2,rope*2,run+.01,
        {yaw:Math.atan2(dx,dz),slope:(q[1]-p[1])/run,grip:true,tag:'bridge'})
    }
    // Pennants and lamps hang from the hawser.
    for (let k = 1; k < points.length; k++) {
      const [x,y,z] = points[k-1], t = k-1
      if (t === 0) continue
      if (t%2) {
        const flag = (n+t)%3 ? 0xf2b13c : 0xe0523f
        b.tri([x-.9,y,z],[x+.9,y,z],[x,y-2.4,z],{color:flag})
        b.tri([x,y,z-.9],[x,y,z+.9],[x,y-2.4,z],{color:flag})
      } else {
        b.sphere(x,y-.6,z,.32,.32,.32,lamp,6,4)
        cord.bulb([x,y-.6,z],.4,0xffc26b,1.1)
      }
    }
  })
  b.build(ctx,{name:'River masts and hawsers',aerial:crossingAir})
  cord.draw()
}
