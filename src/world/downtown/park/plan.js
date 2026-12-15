import { rng } from '../../batch.js'
import { annex } from '../../street/map.js'

// The park is a terrace over five through streets. Plan coordinates are
// metres from its north-west corner: X east along the cross streets, Z
// inland. Heights are measured from the lawn.
const {park} = annex
export const west = 82*park.west-16, north = 74*park.north-29
export const width = 82*(park.east-park.west)+56, depth = 74*(park.south-park.north)+54
export const deck = -13.8, road = -19.2-deck, walk = -19.05-deck
export const tau = Math.PI*2

// Road cuttings below the terrace and the rooms of earth between them.
export const cuts = {x:[[59,79],[141,161]], z:[[57,71],[131,145],[205,219]]}
const between = (list, end) => list.map(([,b],i) => [b,list[i+1]?.[0] ?? end])
export const spans = {
  x:[[0,cuts.x[0][0]],...between(cuts.x,width)],
  z:[[0,cuts.z[0][0]],...between(cuts.z,depth)]
}

// Stairs are let into the terrace. [left, near, right, far, heading of
// the climb in quarter turns from inland].
export const gates = [
  {name:'north', rect:[100,0,120,11], turn:0},
  {name:'south', rect:[100,265,120,276], turn:2},
  {name:'west', rect:[0,91,11,111], turn:1},
  {name:'east', rect:[209,165,220,185], turn:3}
]

export const fountain = {x:110, z:62, r:17}
export const lake = {x:112, z:150, rx:57, rz:39}
export const isle = {x:131, z:147, r:7.5}
export const meadow = {x:48, z:222, rx:34, rz:24}
export const wheel = {x:170, z:236, r:21, hub:31, rim:26}
export const lookout = {x:38, z:48, r:9}
export const bandstand = {x:50, z:256, r:7}
export const boathouse = {x:181, z:150}
export const span = {x:72, a:119, c:181}

// The shore wanders in and out of an ellipse.
export function shore(angle, out = 0) {
  const wobble = 1+.085*Math.sin(3*angle+1.1)+.06*Math.sin(5*angle+.4)+.03*Math.sin(9*angle)
  return [lake.x+Math.sin(angle)*(lake.rx*wobble+out),lake.z+Math.cos(angle)*(lake.rz*wobble+out)]
}
export function inLake(x, z, out = 0) {
  const angle = Math.atan2((x-lake.x)/lake.rx,(z-lake.z)/lake.rz)
  const [u,v] = shore(angle,out)
  return Math.hypot(x-lake.x,z-lake.z) < Math.hypot(u-lake.x,v-lake.z)
}

const ring = (count, at) => Array.from({length:count+1},(_,i) => at(tau*i/count))
// Gravel walks: [width, ...points]. The first few are the formal axes.
export const walks = [
  [9,[110,11],[110,46]],
  [6,[110,78],[110,108]],
  [7,[110,265],[110,238],[110,194]],
  [4,...ring(40,a => shore(a,4.5))],
  [3.4,[14,7],[206,7],[213,14],[213,262],[206,269],[14,269],[7,262],[7,14],[14,7]],
  [4,[11,101],[34,104],[53,127]],
  [3.4,[106,30],[72,40],[46,49]],
  [4,[209,175],[194,168],[186,157]],
  [4.5,[114,238],[150,236]],
  [4,[106,240],[84,248],[58,252]],
  [2.6,[114,24],[140,30],[165,22],[188,40],[180,66],[196,88],[178,104],[163,113]],
  [3,[191,236],[213,236]],
  [3,[38,57],[30,80],[12,96]],
  [3,[60,198],[66,190],[72,182]]
]

function near(x, z, margin) {
  for (const [w,...points] of walks) {
    for (let i = 1; i < points.length; i++) {
      const [a,b] = points[i-1], [c,d] = points[i]
      const dx = c-a, dz = d-b
      const t = Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
      if (Math.hypot(x-a-dx*t,z-b-dz*t) < w*.5+margin) return true
    }
  }
  return false
}

export function open(x, z, margin = 2.2) {
  if (x < 3 || z < 3 || x > width-3 || z > depth-3) return false
  for (const {rect:[l,n,r,f]} of gates) if (x > l-3 && x < r+3 && z > n-3 && z < f+3) return false
  if (Math.hypot(x-fountain.x,z-fountain.z) < fountain.r+margin) return false
  if (Math.hypot(x-wheel.x,z-wheel.z) < wheel.r+margin) return false
  if (Math.hypot(x-lookout.x,z-lookout.z) < lookout.r+margin) return false
  if (Math.hypot(x-bandstand.x,z-bandstand.z) < bandstand.r+margin+2) return false
  if (Math.hypot((x-meadow.x)/(meadow.rx+margin),(z-meadow.z)/(meadow.rz+margin)) < 1) return false
  if (Math.abs(x-boathouse.x) < 11 && Math.abs(z-boathouse.z) < 9) return false
  if (inLake(x,z,margin+1)) return false
  return !near(x,z,margin)
}

// Colour families of the tree atlas: 0 honey, 1 persimmon, 2 red maple,
// 3 damson, 4 olive, 5 jade, 6 scarlet, 7 saffron, 8 celadon, 9 mulberry.
let planted
export function grove() {
  if (planted) return planted
  const random = rng(0x51f3a7), trees = []
  const far = (x, z, gap) => trees.every(t => Math.hypot(t[0]-x,t[1]-z) > gap)
  const add = (x, z, h, hue, gap = 6.5, margin) => {
    if (!open(x,z,margin) || !far(x,z,gap)) return
    trees.push([x,z,h,h*(.56+random()*.14),hue])
  }
  const pick = list => list[Math.floor(random()*list.length)]
  // Two ranks of tall elms either side of the mall.
  for (const side of [-1,1]) for (const out of [8,15]) {
    for (let z = 14; z <= 44; z += 7.5) add(110+side*out,z+(out > 10 ? 3.7 : 0),19+random()*4,pick([7,0,7]),5,.2)
  }
  // A belt inside the wall, different on every side.
  const belt = [[0,1,2],[2,6,1],[7,0,4],[9,3,6]]
  for (let i = 0; i < 4; i++) {
    const length = i%2 ? depth : width
    for (let t = 9; t < length-8; t += 9.5+random()*3) {
      const out = 12+random()*5, jitter = (random()-.5)*3
      const [x,z] = i === 0 ? [t+jitter,out] : i === 1 ? [width-out,t+jitter] : i === 2 ? [t+jitter,depth-out] : [out,t+jitter]
      add(x,z,14+random()*8,pick(belt[i]),7)
    }
  }
  // The dense wood in the north-east and the open grove around the tower.
  for (let i = 0; i < 420; i++) add(124+random()*90,10+random()*98,13+random()*10,pick([1,2,6,0,5,2,9]),5.6,1.2)
  for (let i = 0; i < 220; i++) add(8+random()*90,10+random()*94,13+random()*9,pick([0,7,4,1,5]),6.6,1.4)
  // Willows and alders at the water, maples round the meadow.
  for (let i = 0; i < 26; i++) {
    const [x,z] = shore(tau*(i+random()*.6)/26,7+random()*7)
    add(x,z,11+random()*6,pick([5,8,8,4]),8,1.2)
  }
  for (let i = 0; i < 22; i++) {
    const a = tau*(i+random()*.5)/22
    add(meadow.x+Math.sin(a)*(meadow.rx+5+random()*4),meadow.z+Math.cos(a)*(meadow.rz+5+random()*4),15+random()*7,pick([2,6,1]),8)
  }
  for (let i = 0; i < 14; i++) {
    const a = tau*(i+random()*.5)/14
    add(wheel.x+Math.sin(a)*(wheel.r+5+random()*3),wheel.z+Math.cos(a)*(wheel.r+5+random()*3),10+random()*4,pick([9,3,9,6]),7)
  }
  for (let i = 0; i < 260; i++) add(78+random()*134,192+random()*78,13+random()*8,pick([0,1,7,2,4]),6.4,1.4)
  for (let i = 0; i < 120; i++) add(8+random()*204,100+random()*100,12+random()*8,pick([5,8,0,4,2]),7,1.6)
  add(isle.x+2,isle.z-1,13,8,3,-40)
  planted = trees
  return trees
}

// World positions for the avenue tree planter: the same open-grown
// specimens as the old squares, standing on the terrace.
export function parkGrove() {
  return grove().map(([x,z,h,d,hue]) => [west+x,north+z,h,d,hue,deck+.05])
}
