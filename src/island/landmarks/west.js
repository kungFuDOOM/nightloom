// The west side of Midtown: the glass tower behind a screen of thin white
// ceramic rods that runs past its roof, with a mast; the arena's round
// drum over the station, ribbed in precast and ringed with light; and the
// music hall's lit marquee wrapping its corner under a tall blade sign.
import {Batch} from '../../world/batch.js'
import {above,inside,Layer,STREET,WATER,paint,facade,rect,notched,prism,walls,lid,drum,ccw,ngon,
  block,column,footprint,finish,cornice,fins,bands,outline,every,done,edges} from './kit.js'

const lit = (color,glow = 1.2) => ({color,kind:'light',glow})

// ---- The tower behind its rods. ----
const RODS = {x:562.5,z:-698,hx:24,hz:26,notch:5,top:228,screen:238,mast:319}
const PODIUM8 = ccw([590.3,-637.3,534.4,-637.2,533,-684,533,-709.5,542.6,-709.5,542.6,-725.5,533.7,-725.5,533.7,-743.8,541.5,-743.9,
  541.4,-758.4,586.9,-758.5,586.9,-744.6,592.2,-744.6,592.3,-726.4,586.5,-726.4,586.6,-710.9,591.2,-710.9,591.4,-638.3])
// Where it stands, for its heights.
const RODS_AT = [562.5,-698]
function rods() {
  // Heights inside the building, from the street to its top.
  const at = inside(RODS.mast,...RODS_AT)
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch(), shapes = []
  prism(W,PODIUM8,STREET-.4,at(20),paint(0xc8ccd0,'glass'),{face:facade('glass',{pitch:3,floor:5,seed:2007,family:[3,17]})})
  lid(T,[PODIUM8],at(20),paint(0x5f7a4e,'leaf'))
  footprint(shapes,[PODIUM8],WATER,at(20))
  const {x,z,hx,hz,notch} = RODS, y0 = at(20), y1 = at(RODS.top)
  const tower = notched(x,z,hx,hz,notch)
  walls(W,tower,y0,y1,paint(0x8a9cb0,'glass'),{face:facade('glass',{pitch:1.5,floor:4.2,seed:2008,coat:[.86,.94,1.06,.08],family:[3,17]})})
  lid(T,[tower],y1,paint(0x5a6070,'tar'))
  block(shapes,x,z,hx,hz-notch,WATER,y1)
  block(shapes,x,z,hx-notch,hz,WATER,y1)
  // The screen: white rods across each broad face, standing off the
  // glass, rising past the roof; lit from below after dark.
  const rod = {color:0xf2efe8,kind:'ceramic'}
  for (const [ux,uz,half,depth] of [[1,0,hz-notch,hx],[-1,0,hz-notch,hx],[0,1,hx-notch,hz],[0,-1,hx-notch,hz]]) {
    b.push(x+ux*(depth+.9),0,z+uz*(depth+.9),Math.atan2(ux,uz))
    for (let y = y0+1; y < at(RODS.screen); y += 1.15)
      b.quad([-half,y,0],[half,y,0],[half,y+.18,0],[-half,y+.18,0],rod)
    for (const u of [-half,-half/3,half/3,half]) b.box(u,(y0+at(RODS.screen))/2,-.45,.15,at(RODS.screen)-y0,.9,{color:0xb8bcc4,kind:'zinc'})
    b.quad([-half,at(RODS.screen)-10,.05],[half,at(RODS.screen)-10,.05],[half,at(RODS.screen),.05],[-half,at(RODS.screen),.05],
      {color:0xfff4e0,kind:'light',glow:-1.3})
    b.pop()
  }
  // The mast.
  b.rod([x,y1,z],[x,at(RODS.mast),z],1,{color:0xd8dce4,kind:'zinc'},8,.2)
  b.sphere(x,at(RODS.mast)+.3,z,.4,.4,.4,lit(0xff3a2a,2),6,4)
  column(shapes,x,z,WATER,at(RODS.mast),.9)
  prism(F,PODIUM8,STREET,at(20),{color:[.75,.78,.8],kind:'glass'},{cap:false})
  prism(F,rect(x,z,hx+1,hz+1),at(20),at(RODS.screen),{color:[.86,.86,.84],kind:'ceramic'},{cap:false,glow:[0,.3]})
  drum(F,x,z,y1,at(RODS.mast),.8,.1,3,{color:[.85,.86,.9],kind:'zinc'})
  return finish({walls:W,trim:T,detail:done(b),far:F,shapes})
}

export const rods8 = {
  key:'rods',name:'The tower behind white rods on Eighth Avenue',
  bins:['1087186'],ids:[796309206],center:RODS_AT,radius:62,top:above(RODS.mast,...RODS_AT),build:rods
}

// ---- The arena drum over the station. ----
const ARENA = {x:-116.4,z:-681.9,r:66,top:46}
const ARENA_LOT = [-116.4,-681.9]
function arena() {
  // Heights inside the building, from the street to its top.
  const at = inside(ARENA.top+5,...ARENA_LOT)
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch(), shapes = []
  const {x,z,r} = ARENA, y1 = at(ARENA.top), n = 48
  const ring = ngon(x,z,r,n)
  // The low concourse building round its foot, then the drum.
  const foot = ngon(x,z,r+9,n)
  walls(W,foot,STREET-.4,at(9),paint(0x9a9894,'stone'),{face:facade('glass',{pitch:3,floor:4.5,seed:1968,family:[12,5]})})
  lid(T,[foot],at(9),paint(0x6a6670,'stone'))
  walls(T,ring,at(9),y1,paint(0xb8b4ac,'stone'))
  // The cable-hung roof: a shallow dish with a lit rim.
  const dish = at(ARENA.top+5)
  drum(T,x,z,y1,dish,r,r*.45,n,paint(0x8a8c94,'zinc'))
  lid(T,[ngon(x,z,r*.45,n)],dish,paint(0x8a8c94,'zinc'))
  outline(b,ngon(x,z,r+.6,n),y1-.6,lit(0xbfe0ff,1.4),.3)
  outline(b,ngon(x,z,r+.6,n),at(14),lit(0xffd9a6,1),.25)
  // Precast ribs all round, a glazed band between them near the top.
  for (let i = 0; i < 96; i++) {
    const a = i*2*Math.PI/96, c = Math.cos(a), s = Math.sin(a)
    b.box(x+c*(r+.5),(at(9)+y1)/2,z+s*(r+.5),1.2,y1-at(9),1,{color:0xd6d2ca,kind:'stone'},Math.atan2(c,s))
  }
  walls(T,ngon(x,z,r+.15,n),at(30),at(38),paint(0x7a9ab4,'glass',.5))
  // Entrances under canopies, with a big lit screen.
  for (const a of [Math.PI*.95,Math.PI*1.25]) {
    const c = Math.cos(a), s = Math.sin(a)
    b.push(x+c*(r+9.5),0,z+s*(r+9.5),Math.atan2(c,s))
    b.box(0,at(7),2,16,.6,4,{color:0x30303c,kind:'iron'})
    b.box(0,at(6.7),2,16.2,.15,4.2,lit(0xffe0b0,.8))
    b.quad([-7,at(10),.3],[7,at(10),.3],[7,at(17),.3],[-7,at(17),.3],lit(0x3a7cff,1.3))
    b.quad([-6,at(12),.35],[6,at(12),.35],[6,at(15),.35],[-6,at(15),.35],lit(0xff4a7a,1.4))
    b.pop()
  }
  // Collision as drawn: the concourse round the foot, the drum with its
  // ribs, and the dish roof in half-metre rings climbing to its lid.
  column(shapes,x,z,WATER,at(9),r+9)
  column(shapes,x,z,at(9),y1,r+.4)
  const step = (at(ARENA.top+5)-y1)/10
  for (let k = 0; k < 10; k++) column(shapes,x,z,y1+k*step,y1+(k+1)*step,r-r*.55*(k+.5)/10)
  prism(F,ngon(x,z,r+9,16),STREET,at(9),{color:[.6,.6,.6],kind:'stone'},{cap:false})
  prism(F,ngon(x,z,r,16),at(9),y1,{color:[.78,.76,.72],kind:'stone'},{cap:false})
  drum(F,x,z,y1,at(ARENA.top+5),r,r*.45,16,{color:[.55,.56,.6],kind:'zinc'})
  return finish({walls:W,trim:T,detail:done(b),far:F,shapes})
}

export const arena33 = {
  key:'arena',name:'The arena drum over the station',
  bins:['1082908'],ids:[541947384],center:ARENA_LOT,radius:100,top:above(ARENA.top+5,...ARENA_LOT),build:arena
}

// ---- The music hall's marquee: added to the data's building. ----
const HALL = {x:1337.2,z:-209.6}
const LETTERS = {
  S:'.#####.....###.....#####.',H:'#...##...#######...##...#',O:'.###.#...##...##...#.###.',W:'#...##...##.#.###.###...#',
  P:'####.#...#####.#....#....',L:'#....#....#....#....#####',A:'.###.#...#######...##...#',C:'.#####....#....#.....####',
  E:'######....####.#....#####',M:'#...###.###.#.##...##...#',U:'#...##...##...##...#.###.',I:'#####..#....#....#..#####',
  T:'#####..#....#....#....#..',N:'#...###..##.#.##..###...#',G:'.#####....#..###...#.###.',Y:'#...#.#.#...#....#....#..'
}
function letters(b,text,cx,cy,px,st,vertical) {
  const n = text.length
  for (const [k,ch] of [...text].entries()) {
    const g = LETTERS[ch]
    if (!g) continue
    const ox = vertical ? -2.5*px : (k-n/2)*6*px, oy = vertical ? (n/2-k)*6*px : 2.5*px
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) if (g[r*5+c] === '#') {
      const xa = cx+ox+c*px, ya = cy+oy-(r+1)*px
      b.quad([xa,ya,0],[xa+px*.9,ya,0],[xa+px*.9,ya+px*.9,0],[xa,ya+px*.9,0],st)
    }
  }
}
function marquee() {
  const F = new Layer(), b = new Batch(), shapes = []
  const {x,z} = HALL
  // The band round the corner: along 50th Street (facing -x) and along
  // the avenue (facing -z), lit on its fascia, with chaser bulbs.
  const red = {color:0xb0202e,kind:'light',glow:1.1}
  for (const [px,pz,yaw,len] of [[x-1.6,z+20,-Math.PI/2,40],[x+20,z-1.6,Math.PI,40]]) {
    b.push(px,0,pz,yaw)
    b.box(0,STREET+7,0,len,3.4,2.4,{color:0x2a1e2a,kind:'iron'})
    b.quad([-len/2,STREET+5.4,1.25],[len/2,STREET+5.4,1.25],[len/2,STREET+8.6,1.25],[-len/2,STREET+8.6,1.25],red)
    for (let u = -len/2+.4; u < len/2; u += .8) for (const y of [STREET+5.6,STREET+8.4]) b.box(u,y,1.3,.18,.18,.1,lit(0xfff0c0,1.8))
    letters(b,'SHOWPLACE',0,STREET+7,.42,lit(0xfff6e0,1.7))
    b.box(0,STREET+5.15,0,len,.2,2.6,lit(0xffe2b0,.9))
    b.pop()
    shapes.push({x:px,y:STREET+7,z:pz,w:len,h:3.4,d:2.4,yaw,tag:'building',grip:true})
  }
  // The tall blade at the corner, letters reading down it.
  b.push(x-1.2,0,z-1.2,Math.PI*1.25)
  b.box(0,STREET+19,1.6,2.6,20,1.2,{color:0x2a1e2a,kind:'iron'})
  for (const s of [-1,1]) {
    b.push(0,0,1.6,s < 0 ? Math.PI : 0)
    b.quad([-1.2,STREET+9.4,.62],[1.2,STREET+9.4,.62],[1.2,STREET+28.6,.62],[-1.2,STREET+28.6,.62],red)
    b.push(0,0,.64)
    letters(b,'MUSIC',0,STREET+19,.36,lit(0xfff6e0,1.8),true)
    b.pop()
    b.pop()
  }
  b.pop()
  shapes.push({x:x-2.3,y:STREET+19,z:z-2.3,w:2.6,h:20,d:2.6,yaw:Math.PI*1.25,tag:'building',grip:true})
  F.quad([x-1.4,STREET+5,z],[x-1.4,STREET+5,z+40],[x-1.4,STREET+9,z+40],[x-1.4,STREET+9,z],[-1,0,0],paint(0xb0202e,'light',2))
  F.quad([x,STREET+5,z-1.4],[x+40,STREET+5,z-1.4],[x+40,STREET+29,z-1.4],[x,STREET+29,z-1.4],[0,0,-1],paint(0xb0202e,'light',2))
  return finish({detail:done(b),far:F,shapes})
}

export const marquee6 = {
  key:'marquee',name:'The music hall marquee',adds:true,
  // Hung on the data building's wall over the sidewalk, not standing on it.
  mounted:true,
  bins:[],ids:[],center:[1352,-195],radius:38,top:STREET+29,build:marquee
}
