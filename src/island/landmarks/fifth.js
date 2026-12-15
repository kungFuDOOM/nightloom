// Fifth Avenue's signs, from 34th Street to the library: the canyon the
// race drops into off the summit tower. Lit blades stand out from the
// walls over the pavements, each with a word reading down both its faces
// and a lit front edge; higher up, boards with a lit rim and a word; neon
// runs up the corners of the taller walls. The words are made up. In the
// evening's light they are colour on the walls; down in the canyon's
// shade, after a long drop, they blaze. At night the signs throw their
// colours into the air of the avenue (lights()).
//
// The faces the signs hang on are the data's own walls fronting the
// avenue, as [ax, az, bx, bz, built height], west side then east.
import {Batch} from '../../world/batch.js'
import {STREET,Layer,paint,finish,done} from './kit.js'

const WEST = [
  [61.4,69.4,95.3,69.3,97],[95.3,69.3,121.3,69.3,90],[140.5,69.1,170.8,69,90],[170.8,69,179.9,68.9,76],
  [179.9,68.9,200.4,68.9,85],[224.3,69.8,259.3,69.5,260],[259.3,69.5,279,69.3,87],[298.1,69.6,356.9,69.6,173],
  [377.4,71.9,423,71.9,100],[423,70.2,435.6,70.2,100],[454.4,70,498.8,69.6,194],[498.8,69.6,514.1,69.6,87]
]
const EAST = [
  [12.8,100.1,30.7,100.3,77],[62,100.1,121.4,100.2,92],[147.3,100.2,177.2,100.3,67],[185.2,100.4,200.1,100.4,103],
  [218.4,99.8,243.1,99.8,93],[243.1,98.6,279.9,98.6,85],[296.9,99.9,319.4,99.9,86],[319.4,99.9,356.5,100,88],
  [375.6,100.4,398.7,100.4,264],[405.6,100.9,434.6,101.3,87],[454.1,100.7,479.6,100.6,145],[479.6,100.6,514.6,100.6,75]
]
// Each wall with its outward normal, into the avenue (the west side faces
// +z, the east side -z).
const FACES = [...WEST.map(f => [...f,0,1]),...EAST.map(f => [...f,0,-1])]

// Made-up words, none a name.
const WORDS = ['ZEMBA','QUIRRA','NOXI','FENDLE','LOMBO','VASHU','TOOVA','GLIMM','DUSKO','BRAVV','LATE','OPEN',
  'LIVE','SHOW','NIGHT','DANCE','HOTEL','ROOMS','SETS','DINER']
// Sign colours: saturated grounds, deep enough to carry light letters.
const GROUNDS = [0xff2d6f,0x1fb6ff,0x7a3cff,0x00c2b8,0xd61f3a,0x2848ff,0xff4fd8,0x18d68c,0xff7a1a]
// A blocky letter: five rows of five.
const FONT = Object.fromEntries(Object.entries({
  A:'.###. #...# ##### #...# #...#',B:'####. #...# ####. #...# ####.',C:'.#### #.... #.... #.... .####',D:'####. #...# #...# #...# ####.',
  E:'##### #.... ####. #.... #####',F:'##### #.... ####. #.... #....',G:'.#### #.... #..## #...# .###.',H:'#...# #...# ##### #...# #...#',
  I:'##### ..#.. ..#.. ..#.. #####',K:'#...# #..#. ###.. #..#. #...#',L:'#.... #.... #.... #.... #####',M:'#...# ##.## #.#.# #...# #...#',
  N:'#...# ##..# #.#.# #..## #...#',O:'.###. #...# #...# #...# .###.',P:'####. #...# ####. #.... #....',Q:'.###. #...# #.#.# #..#. .##.#',
  R:'####. #...# ####. #..#. #...#',S:'.#### #.... .###. ....# ####.',T:'##### ..#.. ..#.. ..#.. ..#..',U:'#...# #...# #...# #...# .###.',
  V:'#...# #...# #...# .#.#. ..#..',W:'#...# #...# #.#.# ##.## #...#',X:'#...# .#.#. ..#.. .#.#. #...#',Y:'#...# .#.#. ..#.. ..#.. ..#..',
  Z:'##### ...#. ..#.. .#... #####'
}).map(([k,v]) => [k,v.replaceAll(' ','')]))

const lit = (color,glow = 1.25) => ({color,kind:'light',glow})
const frame = {color:0x22202e,kind:'iron',ao:.8}

function rng(seed) {
  let s = seed >>> 0
  return () => (s = (s*1664525+1013904223) >>> 0)/4294967296
}

// A word in lamps on the plane z = 0, centred at (cx, cy), each lamp px
// metres; across, or reading down.
function word(b,text,cx,cy,px,st,down = false) {
  const n = text.length
  for (const [k,ch] of [...text].entries()) {
    const g = FONT[ch]
    if (!g) continue
    const ox = down ? -2.5*px : (k-n/2)*6*px+.5*px, oy = down ? (n/2-k)*6*px-.5*px : 2.5*px
    for (let r = 0; r < 5; r++) {
      let c = 0
      while (c < 5) {
        if (g[r*5+c] !== '#') { c++; continue }
        let e = c
        while (e < 5 && g[r*5+e] === '#') e++
        const xa = cx+ox+c*px, xb = cx+ox+e*px, ya = cy+oy-(r+1)*px, yb = cy+oy-r*px
        b.quad([xa,ya,0],[xb,ya,0],[xb,yb,0],[xa,yb,0],st)
        c = e
      }
    }
  }
}

// The frame of a face: u along it, zc out from it, y up; a collider's box.
const frameOf = (mx,mz,nx,nz) => {
  const yaw = Math.atan2(nx,nz), c = Math.cos(yaw), s = Math.sin(yaw)
  return (u,zc,y,w,h,d) => ({x:mx+nx*(.9+zc)+u*c,y,z:mz+nz*(.9+zc)-u*s,w,h,d,yaw,tag:'building',grip:true})
}

// A blade standing out square from the wall at u, P metres, h tall from y:
// a lit panel on each side with a word reading down it, a lit front edge.
function blade(b,u,y,h,P,r,shapes,world) {
  const ground = GROUNDS[Math.floor(r()*GROUNDS.length)], text = WORDS[Math.floor(r()*WORDS.length)]
  b.box(u,y+h/2,P/2,.34,h+.5,P+.2,frame)
  const px = Math.min(P*.7/5,(h*.86)/(text.length*6))
  for (const s of [-1,1]) {
    b.push(u+s*.19,0,P/2,s*Math.PI/2)
    b.quad([-P/2+.15,y,0],[P/2-.15,y,0],[P/2-.15,y+h,0],[-P/2+.15,y+h,0],lit(ground,1.15))
    b.push(0,0,.03)
    word(b,text,0,y+h/2,px,lit(0xfff4e6,1.8),true)
    b.pop()
    b.pop()
  }
  b.rod([u,y-.15,P+.16],[u,y+h+.15,P+.16],.14,lit(0xfff0f6,1.9),4)
  shapes.push(world(u,P/2-.9,y+h/2,.5,h+.5,P+.2))
}

// A board flat on the wall, w by h with its lower left corner at (u, y): a
// field of colour, a word across it and a lit rim.
function board(b,u,y,w,h,r) {
  const ground = GROUNDS[Math.floor(r()*GROUNDS.length)], text = WORDS[Math.floor(r()*WORDS.length)]
  b.box(u+w/2,y+h/2,.25,w+.6,h+.6,.5,frame)
  b.quad([u,y,.52],[u+w,y,.52],[u+w,y+h,.52],[u,y+h,.52],lit(ground,1.05))
  b.push(0,0,.56)
  word(b,text,u+w/2,y+h/2,Math.min(h*.55/5,w*.84/(text.length*6)),lit(0xfff6ea,1.8))
  b.pop()
  const rim = lit(GROUNDS[Math.floor(r()*GROUNDS.length)],1.9), e = .25, z = .58
  b.quad([u-e,y-e,z],[u+w+e,y-e,z],[u+w+e,y,z],[u-e,y,z],rim)
  b.quad([u-e,y+h,z],[u+w+e,y+h,z],[u+w+e,y+h+e,z],[u-e,y+h+e,z],rim)
  b.quad([u-e,y,z],[u,y,z],[u,y+h,z],[u-e,y+h,z],rim)
  b.quad([u+w,y,z],[u+w+e,y,z],[u+w+e,y+h,z],[u+w,y+h,z],rim)
}

// The signs of the faces whose middles lie between x0 and x1.
function build(x0,x1,seed) {
  const F = new Layer(), b = new Batch(), shapes = []
  const r = rng(seed)
  for (const [ax,az,bx,bz,built,nx,nz] of FACES) {
    const mx = (ax+bx)/2, mz = (az+bz)/2
    if (mx < x0 || mx >= x1) continue
    const len = Math.hypot(bx-ax,bz-az), yaw = Math.atan2(nx,nz), world = frameOf(mx,mz,nx,nz)
    b.push(mx+nx*.9,0,mz+nz*.9,yaw)
    // Blades over the pavement, a few metres apart.
    for (let u = -len/2+2.5+r()*3; u < len/2-2; u += 8+r()*6) {
      const y = 5.5+r()*3, h = Math.min(built-y-4,10+r()*11)
      if (h > 6) blade(b,u,STREET+y,h,2.6+r()*1.5,r,shapes,world)
    }
    // Boards higher up, where the wall is tall enough for one.
    if (len > 12 && built > 45) {
      const w = Math.min(len-4,24), h = Math.min(11,w*.42)
      const y = 26+r()*Math.min(40,built-h-34)
      board(b,-w/2,STREET+y,w,h,r)
      shapes.push(world(0,-.6,STREET+y+h/2,w+.6,h+.6,.5))
      if (built > 140 && len > 20) {
        const y2 = y+h+18+r()*30, w2 = Math.min(len-6,18), h2 = w2*.45
        if (y2+h2 < built-4) board(b,-w2/2,STREET+y2,w2,h2,r)
      }
    }
    // Neon up the face's corners on the taller walls.
    if (built > 80) {
      const top = Math.min(built-2,140), st = lit(GROUNDS[Math.floor(r()*GROUNDS.length)],1.9)
      for (const u of [-len/2+.5,len/2-.5]) b.rod([u,STREET+4,.3],[u,STREET+top,.3],.2,st,4)
    }
    b.pop()
    // Far: the lit band of the face.
    const ox = nx*1.2, oz = nz*1.2
    F.quad([ax+ox,STREET+6,az+oz],[bx+ox,STREET+6,bz+oz],[bx+ox,STREET+28,bz+oz],[ax+ox,STREET+28,az+oz],[nx,0,nz],
      paint(GROUNDS[Math.floor(r()*GROUNDS.length)],'light',2))
  }
  return finish({detail:done(b),far:F,shapes})
}

// Their colours in the air of the avenue after dark.
function lights(x0,x1,seed) {
  return ctx => {
    const r = rng(seed)
    for (const [ax,az,bx,bz,,nx,nz] of FACES) {
      const mx = (ax+bx)/2, mz = (az+bz)/2, len = Math.hypot(bx-ax,bz-az)
      if (mx < x0 || mx >= x1 || len < 8) continue
      ctx.glow?.(mx+nx*7,STREET+14,mz+nz*7,Math.min(26,len*.7+8),GROUNDS[Math.floor(r()*GROUNDS.length)],.9)
    }
  }
}

// Two entries, each shown while its own tile is near: 34th to 37th Street
// and 37th to the library.
// Their top: the highest sign's collider.
const part = (key,x0,x1,seed) => ({
  key,name:'Fifth Avenue signs',adds:true,mounted:true,bins:[],ids:[],
  center:[(x0+x1)/2,85],radius:(x1-x0)/2+12,
  get top() { return Math.max(...build(x0,x1,seed).shapes.map(s => s.y+s.h/2)) },
  build:() => build(x0,x1,seed),lights:lights(x0,x1,seed+1)
})
export const fifthSouth = part('fifth-south',0,256,5101)
export const fifthNorth = part('fifth-north',256,530,5303)
