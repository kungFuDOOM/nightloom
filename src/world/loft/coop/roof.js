import { Matrix4 } from 'three'
import { aged, bolt, green, iron, putty, red, tar, wood, zinc } from './timber.js'

const cx = -10.71, mid = 22.255
const half = 2.84, crown = .77
const eave = 2.88, high = 3.46
const slope = (high-eave)/(half-crown)

// A clipped gable leaves a flat crown and room for two slatted ventilators.
function gable({b,plank,pick,push,pop}, z, yaw) {
  push(cx,0,z,yaw)
  b.quad([half,2.67,0],[-half,2.67,0],[-crown,high-.12,0],[crown,high-.12,0],wood(0x452d34))
  for (let i = 0; i < 5; i++) {
    const y = 2.75+i*.13, width = 2*Math.min(2.59,crown+(high-.12-y)/slope)
    plank(0,y,-.02,width,.124,.054,green)
  }
  for (const s of [-1,1]) {
    const x = s*.555
    b.box(x,3.026,-.073,.871,.288,.038,tar)
    for (let j = 0; j < 4; j++) {
      b.beam([x-.421,2.946+j*.061,-.102],[x+.421,2.946+j*.061,-.102],
          .093,.022,wood(pick(aged)),[0,1,-.39])
    }
    for (const offset of [-.436,.436]) plank(x+offset,3.037,-.096,.053,.337,.08,putty)
    for (const y of [2.872,3.196]) plank(x,y,-.106,.97,.05,.111,putty)
  }
  plank(0,2.748,-.054,5.3,.124,.113,green)
  plank(0,2.707,-.116,5.36,.028,.024,putty)
  pop()
}

function sheet({b,pick,random}, width, rows, seams) {
  b.box(0,-.089,0,width,.103,3.315,wood(0x503039))
  for (let i = 0; i < rows; i++) {
    const x = width*((i+.5)/rows-.5), size = width/rows
    const shade = pick([0x606273,0x6c747b,0x756e76,0x6e6c77])
    b.box(x,-.025,0,size-.004,.049,3.359,iron(shade))
    for (let j = 0; j < seams; j++) {
      const u = x + size*((j+.5)/seams-.5)
      b.box(u,.007,0,j===0?.032:.014,j===0?.028:.016,3.361,zinc(0x83777a))
      if (j%2 === 0) for (const s of [-1,1]) {
        b.box(u,.024,s*(1.55+random()*.02),.029,.012,.027,bolt)
      }
    }
  }
  // Stacked fascia, drip edge and exposed rafter tails at the eaves.
  for (const s of [-1,1]) {
    b.box(0,-.078,s*1.676,width+.008,.137,.055,wood(pick(red)))
    b.box(0,-.015,s*1.699,width+.012,.055,.039,zinc(0x887777))
    b.box(0,-.132,s*1.705,width,.019,.012,wood(0xe9bd86))
  }
  for (let j = 0; j < rows+1; j++) {
    const x = width*(j/rows-.5)*.86
    b.box(x,-.163,0,.084,.09,3.286,wood(pick(aged)))
  }
}

// Two short repairs to the ridge are also free landing sites for birds
// leaving the lower shelves. Keep the nails outside their footholds.
function ridge({ b,shelf,random,pick }, z) {
  const finish = [0xaa8166,0xa6785e,0x886252,0x956f5c]
  b.box(cx,3.474,z,1.386,.044,.483,tar)
  shelf(cx-.716,cx+.716,3.534,z-.259,z+.259,3,.041,finish)
  for (const x of [cx-.654,cx-.09,cx+.654]) {
    for (const d of [-.17,0,.17]) {
      const u = x+random()*.015
      b.rod([u,3.532,z+d],[u,3.538,z+d],.021,iron(0x644240),7)
      b.rod([u,3.538,z+d],[u,3.544,z+d],.012,bolt,6)
    }
  }
  for (const s of [-1,1]) for (let i=0; i<17; i++) {
    const x = cx+s*(.31+random()*.273)
    const y = 3.536+random()*.002, v = z+(random()-.5)*.34
    const w = .046+random()*.073
    b.tri([x,y,v],[x+w,y,v+.011],[x+.027,y,v-.005],wood(pick([0xd7b989,0xae8f71,0x72524d])))
  }
}

export function roof(t, ctx) {
  const { b,push,pop } = t
  gable(t,20.85,0)
  gable(t,23.65,Math.PI)
  const length = Math.hypot(half-crown,high-eave)
  for (const s of [-1,1]) {
    const angle = -s*Math.atan(slope), x = cx+s*(half+crown)/2
    push(new Matrix4().makeRotationZ(angle).setPosition(x,(eave+high)/2,mid))
    sheet(t,length,3,4)
    b.box(s*(length/2-.017),-.064,0,.066,.153,3.398,zinc(0x644f55))
    b.box(s*(length/2-.008),.009,0,.083,.038,3.419,zinc(0x8e8180))
    if (s < 0) {
      // A mismatched galvanized repair sheet laid over last year's tar.
      b.box(.033,.029,.395,.97,.029,.83,tar)
      b.box(.048,.046,.416,.88,.021,.756,zinc(0x996d65),.021)
      for (const u of [-.34,.43]) {
        b.box(u,.062,.415,.029,.028,.74,iron(0x624552))
        for (const v of [.097,.73]) b.box(u,.08,v,.035,.015,.036,bolt)
      }
    }
    pop()
    b.box(cx+s*2.51,2.775,mid,.174,.252,2.84,wood(0x573438))
    b.box(cx+s*2.618,2.726,mid,.067,.116,2.898,wood(0x5f4144))
    // The foot collider extends half a step up the slope, so use the low
    // edge for each step. The rise from the pen to the eave stays walkable.
    const step = (half-crown)/3
    for (let j = 0; j < 3; j++) {
      const offset = step*(j+.5), y = high+.009-step*(j+1)*slope
      ctx.solid(cx+s*(crown+offset),y-.30,mid,step,.60,3.371,{tag:'loft'})
    }
  }
  push(cx,high,mid)
  sheet(t,crown*2,2,3)
  for (const s of [-1,1]) b.box(s*crown,.015,0,.098,.067,3.448,iron(0x754954))
  pop()
  for (const z of [20.90,22.12]) ridge(t,z)
  ctx.solid(cx,high-.38,mid,crown*2,.836,3.371,{tag:'loft'})
}
