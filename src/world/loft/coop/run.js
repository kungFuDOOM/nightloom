import { Matrix4 } from 'three'
import { foot } from './house.js'
import { aged, bolt, cedar, green, ink, iron, putty, red, wood, zinc } from './timber.js'

// Wire flight pen. A keeper can reach it through the tall door in the end bay.
function fence(t,width,door = false) {
  const { b,cladding,plank,screen } = t
  const left = -width/2, right = width/2
  const divider = door ? -.451 : -.05
  cladding(left,right,.312,.714,.008,aged,3)
  for (const y of [.302,.717,2.529]) plank(0,y,-.036,width+.113,.112,.136,green)
  for (const x of [left,divider,right]) plank(x,1.437,-.032,.115,2.263,.125,green)
  screen(left,right,.704,2.544,-.015)
  plank(door ? right/2+divider/2 : 0,1.593,-.056,door ? right-divider : width,.058,.088,aged)
  if (door) {
    const x = (left+divider)/2, half = (divider-left)/2-.119
    for (const u of [x-half,x+half]) plank(u,1.617,-.096,.085,1.623,.086,cedar)
    for (const y of [.839,2.39]) plank(x,y,-.097,half*2,.086,.09,cedar)
    b.beam([x-half,.819,-.104],[x+half,2.401,-.104],.084,.061,wood(0xab684a),[0,0,1])
    for (const y of [.957,2.262]) {
      b.box(x-half-.042,y,-.151,.221,.074,.032,iron(0x584546))
      b.rod([left+.061,y-.056,-.161],[left+.061,y+.056,-.161],.021,ink,6)
      b.box(x-half+.029,y,-.172,.023,.024,.019,bolt)
    }
    b.box(x+half+.042,1.526,-.141,.207,.073,.056,ink)
    b.rod([x+half,1.578,-.169],[x+half+.166,1.478,-.186],.017,zinc(0xc1936d),6)
  }
}

// V-shaped roosts hang down over the back plank, with a gap in each pair
// for the narrow batten that ties them to the side of the loft.
function roosts(t) {
  const { b,plank,push,pop,shelf,pick } = t
  push(-8.058,0,22.17,-Math.PI/2)
  for (const x of [.013,.531,1.047]) {
    plank(x,1.541,-.033,.086,1.784,.092,aged)
    for (let j = 0; j < 3; j++) {
      const y = 1.011 + j*.523
      for (const side of [-1,1]) {
        b.beam([x,y,-.183],[x+.172*side,y-.148,-.183],.287,.038,wood(pick(cedar)))
      }
      b.box(x,y+.028,-.177,.108,.058,.326,wood(0xc69b6c))
    }
  }
  b.box(-.612,1.768,-.025,.523,.666,.096,wood(0x221824,.56))
  for (const x of [-.926,-.312]) plank(x,1.731,-.078,.092,.74,.137,green)
  plank(-.617,2.105,-.074,.731,.088,.129,green)
  shelf(-1.071,-.17,1.479,-.527,-.036,3,.042,cedar)
  for (const s of [-.911,-.331]) b.beam([s,1.146,-.033],[s,1.451,-.467],.052,.061,wood(0x88533c))
  pop()
}

function waterer({ b }) {
  // Inverted earthenware waterer on a glazed saucer.
  const glaze = { color:0xad503b, kind:'ceramic' }
  const tin = zinc(0xd3c9bd)
  b.rod([0,.335,0],[0,.453,0],.229,glaze,12,.293)
  b.rod([0,.447,0],[0,.47,0],.296,glaze,12)
  b.rod([0,.468,0],[0,.476,0],.269,{color:0x728090,kind:'glass'},12)
  b.rod([0,.473,0],[0,.549,0],.132,tin,12,.193)
  b.rod([0,.544,0],[0,.822,0],.193,tin,12,.176)
  b.rod([0,.815,0],[0,.873,0],.178,tin,12,.122)
  b.rod([0,.869,0],[0,.898,0],.122,tin,12)
  b.rod([0,.568,0],[0,.587,0],.194,iron(0x346569),12)
  b.rod([0,.751,0],[0,.768,0],.185,iron(0x346569),12)
  b.line([[-.08,.883,0],[-.05,.958,0],[.059,.958,0],[.092,.885,0]],.015,ink,6)
}

export function pen(t,ctx) {
  const { b,push,pop,shelf,screen,plank } = t
  for (const x of [-7.982,-6.139]) for (const z of [20.306,23.354]) foot(t,ctx,x,z)
  b.box(-7.048,.267,21.823,2.271,.137,3.511,wood(0x55353a))
  shelf(-8.141,-5.968,.365,20.108,23.544,17,.053,aged)
  push(-7.048,0,20.143)
  fence(t,2.195)
  pop()
  push(-7.048,0,23.49,Math.PI)
  fence(t,2.195)
  pop()
  push(-5.962,0,21.818,-Math.PI/2)
  fence(t,3.31,true)
  pop()
  push(-8.097,0,20.532,Math.PI/2)
  fence(t,.811)
  pop()
  roosts(t)
  push(-6.582,0,22.83)
  waterer(t)
  pop()
  for (const z of [20.767,21.678,22.589,23.421]) {
    b.box(-7.049,2.554,z,2.208,.113,.081,wood(0x6f453e))
  }
  // Exposed wire in the roof behind the broad take-off pad.
  push(new Matrix4().makeRotationX(Math.PI/2).setPosition(-7.041,2.61,20.771))
  screen(-1.137,1.137,-.116,2.745,0)
  pop()
  for (const x of [-8.09,-7.003,-5.959]) {
    b.box(x,2.558,21.811,.096,.115,3.52,wood(0x714238))
  }
  shelf(-8.226,-5.784,2.68,19.826,20.87,5,.069,cedar)
  plank(-7.008,2.596,19.859,2.449,.128,.099,green)
  for (const x of [-8.107,-7.072,-5.959]) {
    b.beam([x,2.323,20.067],[x,2.568,19.894],.062,.071,wood(0x8b4a3f))
    b.box(x,2.579,19.799,.023,.022,.016,bolt)
  }
  ctx.solid(-7.043,1.33,21.817,2.324,2.66,3.504,{tag:'loft'})
  ctx.box(-7.039,2.579,19.947,2.426,.153,.283)
  ctx.contact(-7.028,0,21.835,1.755,2.519,.56)
}
