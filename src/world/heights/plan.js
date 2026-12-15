import { rng } from '../batch.js'
import { annex } from '../street/map.js'
import { parksPlan } from '../borough/parks/locations.js'

// The row-house quarter west of the towers. Every block is planned here
// as plain data, so the trees in the back gardens can be planted before
// the houses are built. Local coordinates: X east from the avenue, Z
// inland from the cross street, metres. Y is elevation, as everywhere.
export const ground = -19.25
const {west, east} = annex.heights

// R rows, A apartment court, T tall apartment house, C church,
// G community garden, B ball courts, S school.
const layout = [
  ['R','R','A','R','R','T'],
  ['R','G','R','R','A','T'],
  ['A','R','C','R','R','A'],
  ['R','R','R','A','R','T'],
  ['R','A','R','B','S','A'],
  ['R','R','R','R','R','T']
]

// Facings: [type, body, trim, surface]. Brownstone, three red bricks,
// painted brick in the paler colours, and the odd limestone front.
const brownstone = [
  ['home',0x6f4a45,0xd9b48a,'stone'], ['home',0x7d5448,0xcfa57e,'stone'],
  ['home',0x8b5a49,0xe0bb8e,'stone'], ['home',0x5e4048,0xd8b08a,'stone']
]
const brick = [
  ['home',0x9a4a42,0xe3c39b,'brick'], ['home',0xa65d45,0xd9c09a,'brick'],
  ['home',0x7f3c40,0xd6b58f,'brick'], ['home',0xb9705e,0x5d6f78,'brick']
]
const painted = [
  ['home',0xd8c2a0,0x4f6b73,'paint'], ['home',0x93a08a,0xe7d6b5,'paint'],
  ['home',0xc98a80,0xf0dcc0,'paint'], ['home',0x7d7890,0xe9c99c,'paint'],
  ['home',0xd9b46e,0x5a5f7a,'paint'], ['home',0x6f8fa0,0xf1dcb8,'paint']
]
const limestone = [['home',0xcdb79c,0x6b5a63,'stone'], ['home',0xa9a29c,0x5d4b57,'stone']]
const corners = [
  ['stack',0x92464a,0xb38568,'brick'], ['stack',0xba7652,0x6d8674,'brick'],
  ['stack',0x997463,0x54616f,'brick'], ['stack',0x957880,0xa9987e,'brick'],
  ['stack',0x6c5a6e,0xd7b07a,'brick'], ['stack',0xa8835e,0x4c6878,'brick']
]
const flats = [
  ['suite',0xc9876b,0x904a46,'brick'], ['suite',0xaa655a,0xc29964,'brick'],
  ['suite',0xd4b99d,0x4c7f7e,'sand'], ['deco',0x956153,0xd7ac6f,'brick'],
  ['suite',0x8c9a7c,0x7a4a55,'brick'], ['deco',0xb19884,0x5d8484,'stone']
]

function mix(a, b, t) {
  const f = n => Math.round((a>>n&255)*(1-t)+(b>>n&255)*t)
  return f(16)<<16 | f(8)<<8 | f(0)
}
const pick = (random, list) => list[Math.floor(random()*list.length)]
const storeys = (n, floor = 3.25, raised = 3.9) => ground+raised+n*floor

// A builder's run of identical houses, one after another along a street.
// Neighbouring runs differ in height, depth, width and material.
function terrace(plan, random, x0, x1, side, tall) {
  const families = [brownstone,brownstone,brick,brick,painted,limestone]
  let x = x0, previous
  while (x1-x > 3.5) {
    let family = pick(random,families)
    if (family === previous) family = pick(random,families)
    previous = family
    const skin = pick(random,family)
    const count = 2+Math.floor(random()*4)
    const width = 5.4+random()*1.9
    const floors = tall ? 4+Math.floor(random()*2) : 3+Math.floor(random()*1.7)
    const depth = 12+random()*3
    const seed = Math.floor(random()*1e9)
    for (let i = 0; i < count && x1-x > 3.5; i++) {
      let w = Math.min(width,x1-x)
      if (x1-x-w < 4.2) w = x1-x
      const top = storeys(floors)+(random()-.5)*.24
      const age = random()*.12-.05
      const color = mix(skin[1],age < 0 ? 0x2a1630 : 0xffe8c8,Math.abs(age))
      const [n,f] = side < 0 ? [0,depth] : [54-depth,54]
      plan.houses.push({rect:[x,n,x+w,f],top,skin:[skin[0],color,skin[2],skin[3]],familySeed:seed,role:'house'})
      // Two-storey kitchens push out into about half the gardens.
      if (random() < .5 && w > 4.8) {
        const back = 2.8+random()*1.6
        const rear = side < 0 ? [x+.7,depth,x+w-.7,depth+back] : [x+.7,54-depth-back,x+w-.7,54-depth]
        plan.houses.push({rect:rear,top:ground+6.2+random()*.6,skin:[skin[0],color,skin[2],skin[3]],
          familySeed:seed+1,role:'rear'})
      }
      x += w
    }
  }
  return plan
}

// Mixed buildings at the corners and along the avenues: shops below,
// five to nine floors of flats with tanks on the roofs.
function avenueSide(plan, random, x0, x1, n0, n1, floors) {
  let z = n0
  while (n1-z > 3) {
    let d = 9+random()*9
    if (n1-z-d < 7) d = n1-z
    const skin = pick(random,corners)
    const f = floors[0]+Math.floor(random()*(floors[1]-floors[0]+1))
    plan.houses.push({rect:[x0,z,x1,z+d],top:storeys(f,3.13,4.1),skin,role:'flats'})
    z += d
  }
}

function rows(plan, random, k, near = 0, far = 54) {
  const tall = k >= east-1
  // Elevator flats line the avenues: walls tall enough to swing from
  // above the brownstone roofs of the side streets.
  const span = tall ? [7,9] : k <= west+1 ? [5,7] : [6,8]
  const deep = 12+random()*3
  const cw = 13+random()*3
  // Corner buildings turn the avenue corners, shallower flats fill the
  // avenue between them. A short remainder joins the corner building.
  for (const side of [0,1]) {
    const [l,r] = side ? [56-cw,56] : [0,cw]
    const [a0,a1] = side ? [56-deep,56] : [0,deep]
    let a = near === 0 ? 15+random()*4 : near
    let c = far === 54 ? 54-15-random()*4 : far
    if (c-a < 8) far === 54 ? c = a : a = c
    if (near === 0) avenueSide(plan,random,l,r,0,a,span)
    if (c > a) avenueSide(plan,random,a0,a1,a,c,span)
    if (far === 54) avenueSide(plan,random,l,r,c,54,span)
  }
  if (near === 0) terrace(plan,random,cw,56-cw,-1,tall)
  if (far === 54) terrace(plan,random,cw,56-cw,1,tall)
  plan.yards.push([deep,near === 0 ? 11 : near+1,56-deep,far === 54 ? 43 : far-1])
}

function apartment(plan, random, k) {
  const skin = pick(random,flats)
  const floors = 6+Math.floor(random()*3)
  const top = storeys(floors,3.4,4.2), seed = Math.floor(random()*1e9)
  const add = (rect, role = 'court') => plan.houses.push({rect,top,skin,familySeed:seed,role})
  add([0,0,56,13])
  add([0,13,13,30])
  add([43,13,56,30])
  plan.court = [13,13,43,30]
  rows(plan,random,k,30,54)
}

function tower(plan, random) {
  const skin = pick(random,flats), seed = Math.floor(random()*1e9)
  const a = storeys(8,3.5,4.5), b = storeys(13,3.5,4.5), c = storeys(15+Math.floor(random()*3),3.5,4.5)
  plan.houses.push({rect:[0,0,56,30],top:a,skin,familySeed:seed,role:'tower'})
  plan.houses.push({rect:[3,2.5,53,27.5],base:a,top:b,skin,familySeed:seed,role:'tower'})
  plan.houses.push({rect:[11,5,45,25],base:b,top:c,skin,familySeed:seed,role:'crown'})
  rows(plan,random,east,30,54)
}

export function block(k, n) {
  const random = rng(0x5eed1ab+k*7919+n*104729)
  const use = layout[n-annex.north][k-west]
  const plan = {k,n,use,houses:[],yards:[],trees:[]}
  switch (use) {
    case 'A': apartment(plan,random,k); break
    case 'T': tower(plan,random); break
    case 'C': plan.church = true; rows(plan,random,k,30,54); break
    case 'S': plan.school = true; rows(plan,random,k,32,54); break
    case 'G': plan.square = 'allotments'; break
    case 'B': plan.square = 'pickup'; break
    default: rows(plan,random,k)
  }
  // Back gardens: a few trees, kept clear of the kitchens.
  for (const [l,n0,r,f] of plan.yards) {
    const count = Math.floor((r-l)*(f-n0)/150)+1+Math.floor(random()*2)
    for (let i = 0, placed = 0; i < count*4 && placed < count; i++) {
      const x = l+3+random()*(r-l-6), z = n0+3+random()*(f-n0-6)
      const h = 8.5+random()*5, hue = Math.floor(random()*10)
      const clear = plan.houses.every(({rect:[a,b,c,d]}) => x < a-2.2 || x > c+2.2 || z < b-2.2 || z > d+2.2)
      if (!clear || plan.trees.some(t => Math.hypot(t[0]-x,t[1]-z) < 6.5)) continue
      plan.trees.push([x,z,h,h*(.56+random()*.12),hue])
      placed++
    }
  }
  return plan
}

// The two squares reuse the plantings their designs were drawn around.
export const squares = {pickup:parksPlan['-6,4'][1], allotments:parksPlan['-10,6'][1]}

// World positions for the tree planter, which runs before the houses.
export function heightsGrove() {
  const trees = []
  for (let n = annex.north; n <= annex.south; n++) for (let k = west; k <= east; k++) {
    const plan = block(k,n), x0 = 82*k-16, z0 = 74*n-29
    for (const [x,z,h,d,hue,yaw] of plan.square ? squares[plan.square] : plan.trees) {
      trees.push([x0+x,z0+z,h,d,hue,-19.05,yaw])
    }
  }
  return trees
}
