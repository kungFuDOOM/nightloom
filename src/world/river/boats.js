import { Matrix4 } from 'three'
import { rng } from '../batch.js'

const ink = 0x19223b, rail = 0x424057, cream = 0xffeaca, scarlet = 0xf44530
const lamp = (color = 0xffcc7d, glow = 1.52) => ({ color, kind:'light', glow })
const glass = { color:0x314965, kind:'glass' }

// The bows point down local +X. Draw the starboard detail, then port.
function sides(b, fn) {
  fn(1)
  b.push(new Matrix4().makeScale(1,1,-1))
  fn(-1)
  b.pop()
}

// Each cross section controls the sheer and the flare of the side.
// The red boot stripe is just above the waterline.
function hull(b, sections, body, railColor, plating) {
  const rand = rng(body)
  const ring = [
    ...sections.map(([x,z,y]) => [x,y,z]),
    ...sections.slice().reverse().map(([x,z,y]) => [x,y,-z])
  ]
  const deck = []
  for (let i = 0; i < ring.length; i++) {
    const [x,y,z] = ring[i]
    const p = [x,y,z]
    const q = [x*.97,y-.43,z*.978]
    const r = [x*.936,.38,z*.846]
    const s = [x*.906,-.8,z*.77]
    deck.push([s,r,q,p])
  }
  for (let i = 0; i < deck.length; i++) {
    const a = deck[i], d = deck[(i+1)%deck.length]
    b.quad(a[0],d[0],d[1],a[1],0xa73a32)
    b.quad(a[1],d[1],d[2],a[2],body)
    b.quad(a[2],d[2],d[3],a[3],railColor)
    if (!plating) b.tri(a[3],d[3],[0,sections[2][2],0],0xa58076)
    if (Math.abs(d[3][0]-a[3][0]) < 1.5) continue
    // Drag the dry brush up each plate, following the flare of the hull.
    const edge = (u,v) => a[1].map((p,k) => {
      const left = p*(1-v)+a[2][k]*v
      const right = d[1][k]*(1-v)+d[2][k]*v
      return left*(1-u)+right*u+(k===2 ? Math.sign(p)*(plating ? .035 : .16) : 0)
    })
    for (let j=0;j<6;j++) {
      const u = .74*rand(), v = .1+.76*rand(), w = .07+rand()*.18
      const tint = j===0 ? 0xa45c51 : j%2 ? 0x4d5b7e : 0x12223c
      b.tri(edge(u,v),edge(u+w,v-.08),edge(u+.13*w,v+.14),tint)
    }
  }
  // The playable deck follows the sheer in cross-sections. A fan would
  // leave a hollow near the stem where the deck rises to meet the bow.
  if (plating) for (let i=1;i<sections.length;i++) {
    const [x,z,y] = sections[i-1], [u,w,v] = sections[i]
    b.quad([x,y,z],[u,v,w],[u,v,-w],[x,y,-z],plating)
  }
}

function handrail(b, start, end, y, z, color, spacing = 1.85) {
  const length = end - start, count = Math.ceil(length/spacing)
  for (let i = 0; i <= count; i++)
    b.box(start + length*i/count,y+.5,z,.115,1.03,.115,color)
  b.box((start+end)/2,y+1,z,length+.11,.12,.13,color)
  b.box((start+end)/2,y+.5,z,length,.085,.09,color)
}

function mast(b,x,y,flagColor) {
  b.push(x,y,0)
  b.beam([0,0,0],[-.38,4.65,0],.16,.16,rail)
  b.beam([-.16,1.68,0],[-1.2,0,0],.13,.13,ink)
  b.box(-.26,3.2,0,.2,.19,3.62,rail)
  b.box(.33,1.77,0,1.75,.19,.44,cream)
  b.box(.8,2,0,.32,.31,2,cream)
  b.box(-.37,4.7,0,.35,.39,.36,lamp(0xffedb0,2))
  // A forked cloth burgee on the yardarm.
  b.quad([-.33,3.42,0],[-1.62,3.73,.11],[-1.58,4.43,.11],[-.33,4.27,0],flagColor)
  b.tri([-1.61,4.42,.11],[-1.62,3.93,.11],[-2.74,4.17,-.22],flagColor)
  b.tri([-1.61,4.05,.11],[-1.62,3.74,.11],[-2.36,3.56,-.14],flagColor)
  b.pop()
}

function wheelhouse(b,x,y,halfWidth,body,live=false) {
  b.push(x,y,0)
  b.box(-.18,.57,0,4.8,1.23,halfWidth*2,body)
  b.box(.04,2.8,0,5.91,.34,halfWidth*2+.58,cream)
  b.box(.04,2.58,0,5.76,.15,halfWidth*2+.39,ink)
  b.quad([2.22,1.15,halfWidth],[2.22,1.15,-halfWidth],[2.74,2.55,-halfWidth],[2.74,2.55,halfWidth],glass)
  b.box(-2.52,1.83,0,.12,1.66,halfWidth*2,glass)
  for (const z of [-.93,-.32,.32,.93])
    b.beam([2.26,1.08,z*halfWidth],[2.8,2.58,z*halfWidth],.15,.15,body)
  sides(b,side=>{
    const z = halfWidth
    b.quad([-2.55,1.14,z],[2.22,1.14,z],[2.74,2.51,z],[-2.55,2.51,z],glass)
    const pane=z+(live ? .032 : .09), shade=z+(live ? .054 : .21)
    b.quad([.73,1.32,pane],[2.09,1.32,pane],[2.45,2.37,pane],[.73,2.37,pane],lamp(0xffba7a,1.59))
    b.box(-1.57,1.84,z+(live ? .021 : .07),1.38,.99,live ? .067 : .12,lamp(0xffd492,.93))
    b.tri([1.26,1.33,shade],[2.12,1.33,shade],[1.3,2.13,shade],rail)
    b.box(-.07,1.85,z+.046,.13,1.5,.12,body)
    b.box(-1.68,2.97,z,.51,.32,.36,lamp(side>0?0x62ffc7:0xff301b,2))
  })
  b.pop()
}

function passengerDeck(b, x, y, length, z, body, windows, rand, live) {
  b.box(x,y+1.53,0,length,2.98,z*2,body)
  b.box(x,y+1.72,0,length+.12,1.66,z*2+.18,ink)
  b.box(x,y+2.79,0,length+.56,.28,z*2+.73,rail)
  b.box(x,y+3.05,0,length+1.18,.35,z*2+1.28,cream)
  sides(b,()=>{
    const pitch = (length-.8)/windows
    for (let i = 0; i < windows; i++) {
      const xx = x + (i-(windows-1)/2)*pitch
      const tint = rand() < .26 ? glass : lamp(rand() < .21 ? 0xff9a66 : 0xffce87, .94+rand()*.87)
      b.box(xx,y+1.69,z+(live ? .107 : .21),pitch-.27,1.24,live ? .05 : .15,tint)
      const pane = z + (live ? .149 : .47)
      if (rand() < .32) {
        b.quad([xx-.49,y+1.06,pane],[xx+.19,y+1.06,pane],
          [xx+.02,y+1.44,pane],[xx-.34,y+1.4,pane],ink)
        b.rod([xx-.1,y+1.54,live?pane-.018:z+.39],[xx-.1,y+1.54,live?pane+.007:z+.48],.16,ink,6)
      } else if (i%3===1) {
        const r = live ? pane : z+.44
        b.tri([xx-.62,y+1.1,r],[xx+.24,y+2.28,r],[xx-.61,y+2.28,r],0x505c88)
      }
    }
    b.box(x,y+.76,z+.11,length-.14,.23,.17,0xb52d39)
  })
}

export function lifeRing(b,x,y,z) {
  const p = (j,r) => [x+r*Math.cos(j*Math.PI/8),y+r*Math.sin(j*Math.PI/8),z]
  for (let j=0;j<16;j++)
    b.quad(p(j,.61),p(j+1,.61),p(j+1,.35),p(j,.35),j%4 ? lamp(0xff4c2e,.85) : cream)
}

// Station, half-beam and height above water. Shared with the moving solids.
export const ferryLines = [[-20.4,3.85,2.3],[-18.3,5.1,2.3],[-12,5.45,2.3],[8,5.45,2.3],
  [14,4.7,2.57],[18,3.13,2.88],[21,.44,3.6]]
export const tugLines = [[-13.6,2.81,2.1],[-12,4.33,2.14],[-7,4.82,2.18],[2,4.82,2.5],
  [8.4,4.71,3.32],[11.9,3.33,4],[13.43,1.41,4.16]]

// A double-decker with a sheltered stern promenade and a raked funnel.
export function ferry(b, live=false) {
  const rand = rng(9213)
  hull(b,ferryLines,0x223052,0xdd583d,live && {color:0x8b6d68,kind:'paint'})
  if (live) passengerDeck(b,.135,2.22,26.83,4.49,cream,15,rand,true)
  else passengerDeck(b,-.8,2.22,28.7,4.49,cream,16,rand)
  passengerDeck(b,1.3,5.36,22.4,3.65,0xd75a31,12,rand,live)
  wheelhouse(b,9.93,8.54,2.68,cream,live)
  mast(b,6.13,8.58,scarlet)
  b.box(-2.82,8.71,0,4.72,.55,4.63,ink)
  b.beam([-2.55,8.67,0],[-3.6,12.57,0],3.13,2.57,0xd94431)
  b.beam([-3.41,11.89,0],[-3.67,12.9,0],3.18,2.69,ink)
  b.beam([-3.28,11.34,0],[-3.36,11.71,0],3.19,2.65,cream)
  if (live) return // Open stairwells and wraparound railings in decks.js.
  b.box(-16.52,5.21,0,5.59,.33,9.76,cream)
  b.box(-19.12,6.35,0,.13,.12,9.31,cream)
  b.box(-19.12,5.85,0,.1,.11,9.31,cream)
  for (const z of [-2.26,0,2.26]) b.box(-19.12,5.87,z,.13,1,.12,cream)
  sides(b,side=>{
    handrail(b,-19.07,-9.76,5.33,4.69,cream)
    handrail(b,-19.18,-14,2.26,4.81,rail)
    handrail(b,13.24,16.38,2.52,3.88,cream)
    for (const x of [-18.92,-16.25,-14.03])
      b.box(x,3.72,4.67,.19,3,.18,rail)
    for (const x of [-16.66,-12.84,9.52,12.6])
      b.rod([x,.45,5.22],[x,2.55,5.55],.29,ink,6)
    for (const x of [-8.62,.88,3.79])
      b.rod([x-.95,8.97,3.06],[x+.95,8.97,3.06],.42,cream)
    b.beam([-18.72,2.28,3.71],[-14.97,5.06,3.71],.86,.35,rail)
    lifeRing(b,-16.3,5.91,4.89)
    for (const x of side>0 ? [-17.75,-15.44,-14.84,-11.86] : [-16.66,-14.03,-12.84]) {
      const lean = (rand()-.5)*.34, h = 6.43 + rand()*.32
      b.rod([x,5.34,3.76],[x+lean,h,3.82],.22,rand()>.73 ? 0x784358 : 0x303455,5,.26)
      b.sphere(x+lean,h+.16,3.82,.172,.21,.19,ink,6,4)
      b.beam([x+lean,h-.05,3.83],[x-.2,h-.39,4.14],.13,.16,ink)
    }
    b.box(13.77,4.75,4.45,.49,.31,.61,lamp())
  })
}

// The express has twin hulls, a single long glasshouse and a wind deflector.
export function express(b, live=false) {
  const rand = rng(514)
  sides(b,()=>{
    b.push(0,0,3.5)
    hull(b,[[-17.4,1.21,2.13],[-9.8,1.65,2.13],[5,1.65,2.18],[14,1.37,2.27],[18.23,.13,2.44]],0x355c81,0xf8bc63,live&&0x7a726e)
    b.pop()
    if (live) return
    b.quad([-14.91,2.46,4.85],[15.22,2.46,4.85],[9.67,5.72,4.85],[-12.04,5.72,4.85],0xf7eedb)
    b.quad([-8.25,2.37,4.99],[2.15,2.37,4.99],[3.86,5.67,4.99],[-6.56,5.67,4.99],0x2d7893)
    b.quad([-13.15,3.59,5.11],[12.4,3.59,5.11],[10.06,5.31,5.11],[-11.54,5.31,5.11],ink)
    for (let x=-10.43;x<10.34;x+=1.73) {
      const tint = rand()<.29 ? glass : lamp(rand()<.45 ? 0xffdb96 : 0xffaa64,1.15+rand()*.93)
      b.box(x,4.39,5.26,1.41,1.26,.12,tint)
    }
    handrail(b,-12,2.91,5.91,4.31,0xdbdedb)
    lifeRing(b,-8.3,6.39,4.44)
    b.beam([-16.1,2.37,3.6],[-11.85,6.03,3.6],1.32,.31,rail)
    b.rod([-4.31,6.42,3.65],[-2.63,6.42,3.65],.45,cream)
    b.rod([-6.52,6.42,3.65],[-4.82,6.42,3.65],.45,cream)
  })
  b.box(-.73,2.21,0,33.87,.63,10.17,0x35658e)
  if (live) {
    wheelhouse(b,6.8,5.87,3.13,0x30829b,true)
    mast(b,3.15,5.94,0x4dd9df)
    return
  }
  b.box(-1.24,5.78,0,23.77,.44,10.02,cream)
  b.quad([15.51,2.49,4.85],[15.51,2.49,-4.85],[9.74,5.72,-4.85],[9.74,5.72,4.85],glass)
  b.quad([-14.91,2.46,-4.85],[-14.91,2.46,4.85],[-12.04,5.72,4.85],[-12.04,5.72,-4.85],rail)
  b.box(-7.83,6.76,0,6.97,1.56,5.68,rail)
  b.box(-7.83,7.67,0,7.41,.4,6,0xe8783c)
  wheelhouse(b,6.8,5.87,3.13,0x30829b)
  mast(b,3.15,5.94,0x4dd9df)
}

function tire(b,x,y,z) {
  // Cylindrical fenders viewed from the side, tied to the rub rail.
  b.box(x,y+.77,z,.12,1.68,.11,ink)
  b.rod([x,y,z-.15],[x,y,z+.33],.85,0x0c1729,10)
  b.rod([x,y,z+.34],[x,y,z+.46],.4,0x684246,8)
  b.rod([x,y,z+.42],[x,y,z+.55],.26,ink,6)
}

// A heavy harbour tug and a smaller workboat with stacks aft.
export function tug(b, small, live=false) {
  const trim = small ? 0x77cace : 0xff8c2f
  const cabin = small ? 0x256185 : 0xcf4534
  const lift = live && small ? .36 : 0
  hull(b,tugLines,0x1f2d49,ink,live && {color:small?0x4a6872:0x81575a,kind:'iron'})
  b.box(.35,3.62,0,12.91,2.95,live?6.38:7.14,cabin)
  b.box(.37,5.11,0,13.39,.36,live?6.62:7.45,trim)
  b.box(2.46,6.24+lift/2,0,6.23,2.27+lift,5.37,cream)
  b.box(2.42,7.39+lift,0,7.01,.41,6.62,rail)
  wheelhouse(b,2.9,7.59+lift,2.73,cabin,live)
  mast(b,2.5,10.53+lift,trim)
  b.rod([-9.5,3.3,-1.8],[-9.5,3.3,1.8],.93,0xa16647,9)
  sides(b,()=>{
    b.rod([-9.5,3.3,1.52],[-9.5,3.3,1.94],1.25,rail)
    b.rod([-9.5,3.3,1.88],[-9.5,3.3,2.26],.48,0xad6947)
    for (const x of [-10,-7.32,-1.72,1.17,6.86]) tire(b,x,x>4?1.68:1.18,4.72)
    b.rod([10.3,1.2,3.94],[10.5,4.28,3.98],.65,ink,7)
    b.rod([11.83,1.5,2.99],[12.18,4.49,3.01],.61,ink,7)
    if (!live) {
      handrail(b,-.87,5.72,7.58,3.28,trim,1.39)
      handrail(b,-5.61,6.7,5.28,3.74,cream)
      lifeRing(b,-4.45,5.78,3.89)
      b.beam([-3.2,2.21,3.84],[-.13,5.23,3.84],.78,.17,rail)
      for (const x of [-4.43,-2.41,1.66,4.95])
        b.rod([x,4.06,3.55],[x,4.06,3.81],.42,lamp(0xffc670,1.33),8)
    }
    for (const x of [1.06,2.67,4.04])
      b.box(x,6.44,2.79,.95,.91,.21,glass)
    const z = small ? .96 : 2.1, rise = small ? 3.1 : 4.79
    b.rod([-3.31,5.1,z],[-4.57,5.1+rise,z],.94,ink,9,.78)
    if (live) {
      const stripe = h=>[-3.31-1.26*h/rise,5.1+h,z]
      b.rod(stripe(rise-1.1),stripe(rise-.33),.91,trim,9,.903)
    } else b.rod([-4.13,4+rise,z],[-4.35,4.7+rise,z],.92,trim,9,.91)
    b.rod([-4.56,4.89+rise,z],[-4.74,5.52+rise,z],.89,ink,9)
    b.box(-5.22,live?5.43:5.94,live?2.94:3.13,.47,.39,.38,lamp())
  })
  b.rod([13.63,.97,-1.39],[13.63,.97,1.39],.91,ink)
  b.rod([13.54,3.67,-1.63],[13.54,3.67,1.63],.88,ink)
  if (small) {
    b.beam([-7.27,2,0],[-11.96,8.08,0],.53,.36,trim)
    b.beam([-8.5,2.25,0],[-9.73,5.31,0],.28,.32,rail)
    b.rod([-11.26,7.34,0],[-13.41,7.97,0],.19,cream,6)
  }
}
