// Rockefeller Center between Fifth and Sixth Avenues, 49th to 50th: the
// limestone slab of 30 Rockefeller Plaza, sheer on its east face and
// stepping in from north and south and from its Sixth Avenue end, with
// its observation terraces on top; the sunken plaza with its rink, gilt
// sculpture and ring of flagpoles; the Channel Gardens between the two
// low buildings on Fifth Avenue; and the International Building across
// 50th Street.
//
// Heights are the data's: 30 Rockefeller Plaza's roof is 254.4 m there
// (259 m in the building's own records), and the low buildings keep theirs.
import {Batch} from '../../world/batch.js'
import {above,inside,Layer,STREET,WATER,paint,facade,rect,prism,walls,lid,box,rod,drum,
  block,footprint,finish,cornice,parapet,ccw} from './kit.js'

// Where it stands, for its heights.
const PLACE = [1318,-70]
const ROOF = 254.4
// Heights inside the slab, from the street to its roof's rail, and inside
// the International Building, to its roof.
const at = inside(ROOF+4,...PLACE), intl = inside(155.9,...PLACE)
// The slab: long east to west (along z), narrow north to south (along x).
const MX = 1288.1, EAST = -49.3
const BASE = ccw([1318,-189.1,1317.2,-49.1,1259.9,-49.4,1260.7,-190.4,1258.1,-190.4,1258.3,-210.4,1311.3,-210.1,1311.3,-189.1])
// Tiers: half width along x, west end, top.
const TIERS = [
  {hx:27.5,west:-206,top:52},
  {hx:27,west:-168,top:78},
  {hx:23.5,west:-160,top:118},
  {hx:20,west:-151,top:165},
  {hx:17,west:-141,top:208},
  {hx:14.5,west:-131,top:246},
  {hx:11,west:-119,top:ROOF,east:EAST-6,lit:true}
]
const PODIUM = 30

const limestone = paint(0xd8cbb7,'stone')
const limestoneShade = paint(0xb9ab98,'stone',0,.85)
const terrace = paint(0x7d7078,'stone',0,.9)
const gilt = paint(0xf0b45a,'zinc',.25)
const ice = paint(0xcfe6ff,'glass',.35)
const leaf = paint(0x4f7a4a,'leaf')
const flood = paint(0xffe3bd,'stone')
const looks = facade('deco',{pitch:2,floor:3.9,xFill:.5,yFill:.72,seed:1933,family:[7,23]})
const low = facade('suite',{pitch:3.4,floor:4.1,seed:1935,family:[7,23]})

// The two low buildings on Fifth Avenue and the International Building.
const MAISON = ccw([1258.1,9.6,1279.1,9.5,1279.2,69.6,1258.2,69.7])
const EMPIRE = ccw([1297.4,9.5,1318.5,9.5,1318.5,69.7,1297.4,69.7])
const INTL = ccw([1398,69.9,1377,69.9,1377,56.7,1358.6,56.7,1358.6,69.8,1337.7,69.8,1337.7,9.5,1342.3,9.5,1342.3,-.5,1347.3,-.5,1347.3,-23.4,1393.9,-23.4,1397.9,-18.6,1398,69.9])

function tier(W,T,shapes,t,y0) {
  const east = t.east ?? EAST
  const r = ccw(rect(MX,(t.west+east)/2,t.hx,(east-t.west)/2))
  const y1 = at(t.top)
  if (t.lit) walls(T,r,y0,y1,flood,{glow:[1.1,.55]})
  else walls(W,r,y0,y1,limestone,{face:looks})
  lid(T,[r],y1,terrace)
  parapet(T,r,y1,1.1,t.lit ? paint(0xffe6c4,'stone',.6) : limestone)
  block(shapes,MX,(t.west+east)/2,t.hx,(east-t.west)/2,WATER,y1)
  return y1
}

// A low limestone block with a set-back top storey and a garden roof.
function lowBlock(W,T,shapes,ring,h,inset) {
  // Each low block is its own building, h tall.
  const at = inside(h,...PLACE)
  prism(W,ring,STREET-.4,at(h-4.5),limestone,{face:low})
  cornice(T,ring,at(h-4.5),limestoneShade,{out:.35,h:.6})
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
  for (let i = 0; i < ring.length; i += 2) { x0 = Math.min(x0,ring[i]); x1 = Math.max(x1,ring[i]); z0 = Math.min(z0,ring[i+1]); z1 = Math.max(z1,ring[i+1]) }
  const top = rect((x0+x1)/2,(z0+z1)/2,(x1-x0)/2-inset,(z1-z0)/2-inset)
  prism(W,top,at(h-4.5),at(h),limestone,{face:low,top:leaf})
  footprint(shapes,[ring],WATER,at(h-4.5))
  block(shapes,(x0+x1)/2,(z0+z1)/2,(x1-x0)/2-inset,(z1-z0)/2-inset,WATER,at(h))
}

export function build() {
  const W = new Layer(true), T = new Layer(), F = new Layer()
  const shapes = []

  // The slab's podium on the data's footprint, then the tiers.
  prism(W,BASE,STREET-.4,at(PODIUM),limestone,{face:looks})
  cornice(T,BASE,at(PODIUM),limestoneShade,{out:.4,h:.8})
  lid(T,[BASE],at(PODIUM)-.02,terrace)
  footprint(shapes,[BASE],WATER,at(PODIUM))
  let y0 = at(PODIUM)
  for (const t of TIERS) y0 = Math.max(y0,tier(W,T,shapes,t,t === TIERS[0] ? at(PODIUM) : y0))
  // The rooftop's railings and a small lit pavilion.
  box(T,MX,at(ROOF),-84,8,at(ROOF+4)-at(ROOF),14,paint(0xfff1d6,'glass',1))
  block(shapes,MX,-84,4,7,at(ROOF),at(ROOF+4))
  // The entrance on the plaza: a tall lit doorway under a gilt panel.
  box(T,MX,STREET,EAST+.6,12,16,1.2,limestoneShade)
  box(T,MX,STREET,EAST+1.25,7,9,.2,paint(0xffcf8a,'light',1.1))
  box(T,MX,STREET+10,EAST+1.3,9,4,.3,gilt)

  // The plaza: the sunken rink, the gilt ring at its west end, the
  // flagpoles round its rim.
  const rink = rect(MX,-22,18,15)
  lid(T,[rink],STREET+.08,ice)
  parapet(T,rect(MX,-22,20,17),STREET,1,limestoneShade)
  const gz = -40.5
  box(T,MX,STREET,gz,6,3,3,limestoneShade)
  for (let k = 0; k < 14; k++) {
    const a0 = k*Math.PI*2/14, a1 = (k+1)*Math.PI*2/14
    rod(T,[MX+4*Math.cos(a0),STREET+7+4*Math.sin(a0),gz+.3],[MX+4*Math.cos(a1),STREET+7+4*Math.sin(a1),gz+.3],.32,gilt,{glow:.3})
  }
  drum(T,MX,gz+.3,STREET+3,STREET+8.5,1.1,.5,6,gilt,{glow:[.3,.5]})
  const colours = [0xd8464b,0x3f6fc4,0xf0c64c,0x4da866,0xf2f0ea,0x9a5bc7]
  let n = 0
  for (const [sx,sz,len] of [[1,0,30],[-1,0,30],[0,1,36]]) {
    const count = Math.round(len/3.2)
    for (let i = 0; i <= count; i++) {
      const u = -len/2+i*len/count
      const x = sx ? MX+sx*21 : MX+u, z = sz ? -22+sz*17.5 : -22+u
      rod(T,[x,STREET,z],[x,STREET+11,z],.07,paint(0xd8d8e0,'zinc'))
      box(T,x+(sx ? 0 : .8),STREET+9.4,z+(sx ? .8 : 0),sx ? .05 : 1.6,1.1,sx ? 1.6 : .05,paint(colours[n++%colours.length],'cloth'))
    }
  }

  // The Channel Gardens: planted beds running up from Fifth Avenue.
  for (let i = 0; i < 6; i++) {
    const z = 15+i*9
    box(T,MX,STREET,z,8,.8,6,limestoneShade)
    lid(T,[rect(MX,z,3.6,2.6)],STREET+.82,leaf)
    lid(T,[rect(MX,z+4.5,2,.9)],STREET+.5,paint(0x8fc7ff,'glass',.5))
  }
  shapes.push({x:MX,y:STREET+.4,z:37.5,w:8,h:.8,d:51,yaw:0,tag:'building',grip:true})

  lowBlock(W,T,shapes,MAISON,39.6,3.5)
  lowBlock(W,T,shapes,EMPIRE,38.9,3.5)

  // The International Building: a podium on its lot, the tower above it
  // in two steps.
  prism(W,INTL,STREET-.4,intl(40),limestone,{face:low})
  cornice(T,INTL,intl(40),limestoneShade,{out:.4,h:.7})
  lid(T,[INTL],intl(40)-.02,terrace)
  footprint(shapes,[INTL],WATER,intl(40))
  for (const [hx,hz,y0,y1] of [[22,28,40,112],[17,22,112,155.9]]) {
    const r = rect(1368,18,hx,hz)
    walls(W,r,intl(y0),intl(y1),limestone,{face:looks})
    lid(T,[r],intl(y1),terrace)
    parapet(T,r,intl(y1),1,limestone)
    block(shapes,1368,18,hx,hz,WATER,intl(y1))
  }

  far(F)
  const b = new Batch()
  piers(b)
  const detail = b.geometry()
  detail.computeBoundingBox()
  detail.computeBoundingSphere()
  return finish({walls:W,trim:T,detail,far:F,shapes})
}

// The slab's limestone piers, running unbroken up every tier between the
// window columns, and the glass rails of the decks on the top three tiers.
function piers(b) {
  const pier = {color:0xe6dbc8,kind:'stone'}, spandrel = {color:0x8f8478,kind:'stone',ao:.8}
  const rail = {color:0xcfe6f2,kind:'glass',glow:.15}
  let y0 = at(PODIUM)
  for (const [k,t] of TIERS.entries()) {
    const east = t.east ?? EAST, y1 = at(t.top)
    if (!t.lit) {
      for (const s of [-1,1]) {
        // Long faces (along z), a pier every 4 m.
        for (let z = t.west+2; z < east-1; z += 4) b.box(MX+s*(t.hx+.2),(y0+y1)/2,z,.4,y1-y0,.7,pier)
        // Narrow faces (along x), every 2.5 m.
        const zf = s < 0 ? t.west : east
        for (let x = -t.hx+1.25; x < t.hx; x += 2.5) b.box(MX+x,(y0+y1)/2,zf+s*.2,.6,y1-y0,.4,pier)
      }
      b.box(MX,y1-1.6,(t.west+east)/2,2*t.hx+.5,.5,east-t.west+.5,spandrel)
    }
    if (k >= TIERS.length-3) {
      const r = [[MX-t.hx,t.west],[MX+t.hx,t.west],[MX+t.hx,east],[MX-t.hx,east]]
      for (let i = 0; i < 4; i++) {
        const [ax,az] = r[i], [cx,cz] = r[(i+1)%4]
        b.quad([ax,y1+1.1,az],[cx,y1+1.1,cz],[cx,y1+2.6,cz],[ax,y1+2.6,az],rail)
        b.rod([ax,y1+2.65,az],[cx,y1+2.65,cz],.06,{color:0x8e96a8,kind:'zinc'},4)
      }
    }
    y0 = Math.max(y0,y1)
  }
}

function far(F) {
  prism(F,rect(MX,-130,30,80),STREET,at(PODIUM),limestone)
  for (const t of [TIERS[1],TIERS[3],TIERS[5]]) prism(F,rect(MX,(t.west+EAST)/2,t.hx,(EAST-t.west)/2),at(PODIUM),at(t.top),limestone)
  const t = TIERS.at(-1)
  prism(F,rect(MX,(t.west+t.east)/2,t.hx,(t.east-t.west)/2),at(TIERS[5].top),at(t.top),flood,{glow:[1.6,1]})
  prism(F,rect(1368,18,22,28),STREET,at(155.9),limestone)
}

export const rockefeller = {
  key:'rockefeller',
  name:'Rockefeller Center',
  bins:['1076262','1082656','1075692','1083860'],
  ids:[3218617265,3864662433,3303974313,2100570974],
  center:PLACE,
  radius:160,
  top:above(ROOF+4,...PLACE),
  build
}
