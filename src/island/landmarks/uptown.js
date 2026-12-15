// Uptown icons. On Central Park West: the old gabled apartment house round
// its courtyard, and the twin-towered one with temples on its towers. On
// Fifth Avenue: the museum's columned front with its steps and fountains,
// and the white spiral gallery widening as it rises. On Morningside: the
// unfinished cathedral with its twin towers, rose window and crossing.
import {Batch} from '../../world/batch.js'
import {above,inside,Layer,STREET,WATER,paint,facade,rect,prism,walls,lid,loft,drum,ngon,ccw,scale,bounds,
  block,column,footprint,lofted,turned,dome,finish,cornice,fins,bands,outline,every,done,edges} from './kit.js'

const lit = (color,glow = 1.2) => ({color,kind:'light',glow})
const copper = {color:0x5d9a86,kind:'iron'}

// ---- The gabled apartment house round its court. ----
const DAKOTA = ccw([3174.9,-821.3,3174.8,-786.7,3111.6,-787,3111.9,-848.3,3128.3,-848.3,3128.3,-846,3158.5,-845.9,3158.5,-848.4,3175.1,-848.3])
const COURT = ccw([3128,-829.9,3128,-804.9,3158,-804.8,3158.1,-829])
// Where each stands, for its heights.
const DAKOTA_AT = [3143.4,-817.5]
function dakota() {
  // Heights inside the building, from the street to its top.
  const at = inside(48.9,...DAKOTA_AT)
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch(), shapes = []
  const sandstone = paint(0xc9a27a,'brick'), eave = at(36), ridge = at(50.9)
  const look = facade('home',{pitch:2.6,floor:3.8,seed:1884,family:[2,14]})
  walls(W,DAKOTA,STREET-.4,eave,sandstone,{face:look})
  walls(W,COURT,STREET-.4,eave,sandstone,{face:look})
  lid(T,[DAKOTA,COURT],eave,paint(0x6a5a5a,'zinc'))
  cornice(T,DAKOTA,eave,paint(0xa98a68,'stone'),{out:.8,h:1.2})
  bands(b,DAKOTA,[at(4),at(14),at(26)],{color:0xb08a66,kind:'stone'},{h:.7,d:.35})
  // The steep roofs: a ring of slate between the outer wall and the court.
  const mid = scale(DAKOTA,.86), {x0,x1,z0,z1} = bounds(DAKOTA)
  loft(T,DAKOTA,mid,eave,ridge-4,paint(0x5a6474,'zinc'),{cap:false})
  lid(T,[mid,COURT],ridge-4,paint(0x5a6474,'zinc'))
  // Gables, dormers, chimneys and finials along every front.
  edges(b,DAKOTA,(b,len) => {
    for (let x = -len/2+4; x < len/2-3; x += 7.5) {
      b.box(x,eave+2.5,-1.4,3,5,1.4,{color:0xc9a27a,kind:'brick'})
      b.tri([x-1.7,eave+5,-.65],[x+1.7,eave+5,-.65],[x,eave+8,-.65],{color:0xc9a27a,kind:'brick'})
      b.box(x,eave+2.8,-.65,1.4,2.4,.1,{color:0xffd9a6,kind:'glass',glow:-1.1})
    }
    for (let x = -len/2+8; x < len/2; x += 15) b.box(x,ridge-2,-4.5,1.6,6,1.2,{color:0xa86a50,kind:'brick'})
  },12)
  for (const [cx,cz] of [[x0+5,z0+5],[x1-5,z0+5],[x0+5,z1-5],[x1-5,z1-5]]) {
    loft(T,rect(cx,cz,6,6),rect(cx,cz,1,1),eave,ridge+3,paint(0x5a6474,'zinc'))
    b.rod([cx,ridge+3,cz],[cx,ridge+7,cz],.1,{color:0x3a3434,kind:'iron'},4)
    lofted(shapes,rect(cx,cz,6,6),rect(cx,cz,1,1),eave,ridge+3,2)
  }
  // The arched carriage entrance on 72nd Street.
  b.box((x0+x1)/2,STREET+4,z0-.2,8,8,.4,{color:0x3a2a28,kind:'stone'})
  b.box((x0+x1)/2,STREET+3,z0-.45,5,6,.1,lit(0xffcf8a,.8))
  // The block and its mansard collide as drawn, the courtyard left open.
  lofted(shapes,DAKOTA,mid,eave,ridge-4,2,[COURT])
  footprint(shapes,[DAKOTA,COURT],WATER,eave)
  prism(F,DAKOTA,STREET,eave,{color:[.78,.63,.48],kind:'brick'},{cap:false})
  loft(F,DAKOTA,mid,eave,ridge-4,{color:[.35,.39,.45],kind:'zinc'})
  return finish({walls:W,trim:T,detail:done(b),far:F,shapes})
}

export const dakota72 = {
  key:'dakota',name:'The gabled apartment house on the park',
  bins:['1028637'],ids:[2997715879],center:DAKOTA_AT,radius:46,top:above(48.9,...DAKOTA_AT),build:dakota
}

// ---- Twin towers with temples on Central Park West. ----
const REMO = {x0:3274,x1:3335,z0:-832,z1:-788,base:68,top:120.5}
const REMO_AT = [3304.5,-810]
function remo() {
  // Heights inside the building, from the street to its top.
  const at = inside(REMO.top,...REMO_AT)
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch(), shapes = []
  const {x0,x1,z0,z1} = REMO
  const lot = rect((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2)
  const look = facade('home',{pitch:2.4,floor:3.4,seed:1930,family:[8,1]})
  const stone = paint(0xe0d2bc,'stone')
  walls(W,lot,STREET-.4,at(REMO.base),stone,{face:look})
  lid(T,[lot],at(REMO.base),paint(0x6a6470,'stone'))
  cornice(T,lot,at(REMO.base),paint(0xcfc0a8,'stone'),{out:.6,h:1})
  bands(b,lot,[at(10),at(54)],{color:0xcfc0a8,kind:'stone'},{h:.8,d:.4})
  footprint(shapes,[lot],WATER,at(REMO.base))
  for (const tx of [x0+11,x1-11]) {
    const tz = z1-10
    const t1 = rect(tx,tz,9,9), t2 = rect(tx,tz,7,7)
    walls(W,t1,at(REMO.base),at(88),stone,{face:look})
    lid(T,[t1],at(88),paint(0x6a6470,'stone'))
    walls(W,t2,at(88),at(98),stone,{face:look})
    lid(T,[t2],at(98),paint(0x6a6470,'stone'))
    cornice(T,t2,at(98),paint(0xcfc0a8,'stone'),{out:.5,h:.8})
    // The temple: a ring of columns round a lit drum, a copper cupola,
    // a lantern.
    drum(T,tx,tz,at(98),at(107),4.2,4.2,12,paint(0xfff0d0,'light',-1.1))
    for (let k = 0; k < 12; k++) {
      const a = k*Math.PI/6
      b.rod([tx+5.4*Math.cos(a),at(98),tz+5.4*Math.sin(a)],[tx+5.4*Math.cos(a),at(106.5),tz+5.4*Math.sin(a)],.32,{color:0xece2d0,kind:'stone'},6)
    }
    b.rod([tx,at(106.5),tz],[tx,at(108),tz],6,{color:0xe0d2bc,kind:'stone'},16)
    b.sphere(tx,at(108),tz,5.2,5,5.2,copper,12,6)
    b.rod([tx,at(112.5),tz],[tx,at(117),tz],1,{color:0xe0d2bc,kind:'stone'},8)
    b.rod([tx,at(117),tz],[tx,at(REMO.top),tz],.8,copper,8,.05)
    block(shapes,tx,tz,9,9,WATER,at(88))
    block(shapes,tx,tz,7,7,WATER,at(98))
    column(shapes,tx,tz,WATER,at(112),5.4)
    column(shapes,tx,tz,WATER,at(REMO.top),.8)
    prism(F,t1,at(REMO.base),at(98),{color:[.88,.82,.74],kind:'stone'},{cap:false})
    drum(F,tx,tz,at(98),at(REMO.top),5,.3,6,{color:[.6,.7,.62],kind:'iron',glow:.4})
  }
  prism(F,lot,STREET,at(REMO.base),{color:[.88,.82,.74],kind:'stone'},{cap:false})
  return finish({walls:W,trim:T,detail:done(b),far:F,shapes})
}

export const remo75 = {
  key:'twintemples',name:'The twin-towered apartment house on the park',
  bins:['1028714'],ids:[2589697940],center:REMO_AT,radius:44,top:above(REMO.top,...REMO_AT),build:remo
}

// ---- The white spiral gallery. ----
const SPIRAL = {x:4440,z:122,r:15.5,grow:1.15,turns:6,storey:4.6}
const SPIRAL_AT = [4454,124]
function spiral() {
  // Heights inside the building, from the street to its top.
  const at = inside(3+SPIRAL.turns*SPIRAL.storey,...SPIRAL_AT)
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch(), shapes = []
  const white = paint(0xf0ece4,'stone'), {x,z} = SPIRAL
  // The ramps: bands of white wall, each wider than the one below, with a
  // dark slot of glass under each band.
  let y = at(3)
  for (let k = 0; k < SPIRAL.turns; k++) {
    const r = SPIRAL.r+SPIRAL.grow*k, y1 = at(3+(k+1)*SPIRAL.storey)
    drum(T,x,z,y,y+.9,r-.8,r-.8,32,paint(0x3a3e4a,'glass',-.6),{cap:false})
    drum(T,x,z,y+.9,y1,r,r,32,white,{cap:k === SPIRAL.turns-1})
    lid(T,[ngon(x,z,r,32)],y+.9,white,{down:true})
    column(shapes,x,z,WATER,y1,r)
    y = y1
  }
  // The skylight dome over the rotunda.
  b.sphere(x,y,z,SPIRAL.r+3,3.2,SPIRAL.r+3,{color:0xbfe2f0,kind:'glass',glow:.25},16,4)
  dome(shapes,x,y,z,SPIRAL.r+3,3.2,{step:.8})
  for (let k = 0; k < 12; k++) {
    const a = k*Math.PI/6
    b.line([[x+(SPIRAL.r+3)*Math.cos(a),y+.1,z+(SPIRAL.r+3)*Math.sin(a)],[x,y+3.3,z]],.12,{color:0xe8e8ec,kind:'zinc'},4)
  }
  drum(T,x,z,STREET-.4,at(3),SPIRAL.r-1,SPIRAL.r-1,24,paint(0xffd9a6,'glass',.8))
  // The small rotunda and the office block behind, on the rest of the lot.
  for (let k = 0; k < 3; k++) {
    const r = 8+.9*k
    drum(T,4466,125,at(3+k*4.6),at(3+(k+1)*4.6),r,r,24,white)
  }
  column(shapes,4466,125,WATER,at(16.8),10)
  const block10 = rect(4475,128,9.5,14)
  prism(W,block10,STREET-.4,above(30,...SPIRAL_AT),paint(0xe4e0d8,'stone'),{face:facade('office',{pitch:3,floor:3.8,seed:1992,family:[1,1]})})
  footprint(shapes,[block10],WATER,above(30,...SPIRAL_AT))
  // The sign band along the avenue, letters left plain.
  b.box(x+8,at(4.6),z+SPIRAL.r+.6,34,1.1,.3,{color:0xe8e4da,kind:'stone'})
  drum(F,x,z,STREET,y,SPIRAL.r+SPIRAL.grow*SPIRAL.turns,SPIRAL.r+SPIRAL.grow*SPIRAL.turns,12,{color:[.94,.93,.9],kind:'stone'})
  prism(F,block10,STREET,above(30,...SPIRAL_AT),{color:[.9,.88,.85],kind:'stone'},{cap:false})
  return finish({walls:W,trim:T,detail:done(b),far:F,shapes})
}

export const spiral89 = {
  key:'spiral',name:'The spiral gallery on Fifth Avenue',
  bins:['1046946'],ids:[2503094175],center:SPIRAL_AT,radius:40,top:above(3+SPIRAL.turns*SPIRAL.storey,...SPIRAL_AT),build:spiral
}

// ---- The museum's Fifth Avenue front, added before the data's walls. ----
const MET = {x:3921,z:63.4,w:92,h:30}
function museumFront() {
  const F = new Layer(), b = new Batch(), shapes = []
  const stone = {color:0xe2dccf,kind:'stone'}, shade = {color:0xbdb4a4,kind:'stone',ao:.85}
  const {x,z,w,h} = MET, at = inside(h,x,z), y0 = at(3.2), top = at(h)
  // A part from one real height to another: its middle and its height.
  const span = (a,c) => [(at(a)+at(c))/2,at(c)-at(a)]
  // The facade: a wall with three great arched bays, paired columns before
  // the piers, each pair carrying an uncarved block; the attic above.
  b.box(x,(STREET+top)/2,z+.8,w,top-STREET,1.6,stone)
  for (const [i,bx] of [-16,0,16].entries()) {
    const [my,mh] = span(3.2,17.2), ay = at(17.2)
    b.box(x+bx,my,z+1.65,8,mh,.1,{color:0x2e2834,kind:'stone',ao:.7})
    for (let k = 0; k < 10; k++) {
      const a0 = Math.PI*k/10, a1 = Math.PI*(k+1)/10
      b.tri([x+bx,ay,z+1.66],[x+bx+4*Math.cos(a1),ay+4*Math.sin(a1),z+1.66],[x+bx+4*Math.cos(a0),ay+4*Math.sin(a0),z+1.66],{color:0x2e2834,kind:'stone',ao:.7})
    }
    const [dy,dh] = span(3.2,10.2)
    b.box(x+bx,dy,z+1.7,4,dh,.1,i === 1 ? lit(0xffd9a6,1) : {color:0x5a4034,kind:'wood'})
  }
  for (const px of [-24,-8,8,24]) for (const d of [-1.4,1.4]) {
    b.rod([x+px+d,y0,z+3.4],[x+px+d,at(21.2),z+3.4],.75,stone,10)
    b.box(x+px+d,y0+.3,z+3.4,2,.6,2,shade)
    b.box(x+px+d,at(21.2)+.4,z+3.4,2,.8,2,shade)
  }
  const [by,bh] = span(22,26.4)
  for (const px of [-24,-8,8,24]) b.box(x+px,by,z+3.2,5.4,bh,3,stone)
  b.box(x,at(21.8),z+2.2,w-14,1.6,3,shade)
  b.box(x,top-.6,z+1.4,w+.8,1.2,2.8,shade)
  // Wings either side: tall windows.
  for (const s of [-1,1]) for (let k = 0; k < 4; k++) {
    const wx = x+s*(32+k*3.8)
    const [wy,wh] = span(7.7,14.7)
    b.box(wx,wy,z+1.65,2.2,wh,.1,{color:0xffd9a2,kind:'glass',glow:-.9})
  }
  // The steps down to the avenue, fountains either side.
  for (let i = 0; i < 8; i++) b.box(x,(STREET+at(3.2*(i+1)/8))/2,z+1.6+5.6-i*.7,56,at(3.2*(i+1)/8)-STREET,.72,shade)
  shapes.push({x,y:(STREET+y0)/2,z:z+4.4,w:56,h:y0-STREET,d:5.6,yaw:0,tag:'building',grip:true})
  for (const s of [-1,1]) {
    const fx = x+s*40, fz = z+10
    b.rod([fx,STREET,fz],[fx,STREET+.7,fz],5,shade,20)
    b.rod([fx,STREET+.7,fz],[fx,STREET+.72,fz],4.6,{color:0x7fb4c8,kind:'glass',glow:.2},20)
    for (let k = 0; k < 8; k++) {
      const a = k*Math.PI/4
      b.rod([fx+3*Math.cos(a),STREET+.7,fz+3*Math.sin(a)],[fx+2.6*Math.cos(a),STREET+2.2,fz+2.6*Math.sin(a)],.08,lit(0xeaf6ff,.9),4,.02)
    }
    shapes.push({x:fx,y:STREET+.35,z:fz,w:10,h:.7,d:10,yaw:0,r:5,tag:'building',grip:true})
  }
  shapes.push({x,y:(STREET+top)/2,z:z+.8,w,h:top-STREET,d:1.6,yaw:0,tag:'building',grip:true})
  // The paired columns, the blocks over them and the entablature, as drawn.
  for (const px of [-24,-8,8,24]) {
    for (const d of [-1.4,1.4]) column(shapes,x+px+d,z+3.4,y0,at(21.2)+.8,.75)
    block(shapes,x+px,z+3.2,2.7,1.5,at(22),at(26.4))
  }
  block(shapes,x,z+2.2,(w-14)/2,1.5,at(21.8)-.8,at(21.8)+.8)
  F.quad([x-w/2,STREET,z+1.6],[x+w/2,STREET,z+1.6],[x+w/2,top,z+1.6],[x-w/2,top,z+1.6],[0,0,1],paint(0xe2dccf,'stone'))
  return finish({detail:done(b),far:F,shapes})
}

export const museumFront5 = {
  key:'museumfront',name:"The museum's front on Fifth Avenue",adds:true,
  bins:[],ids:[],center:[MET.x,MET.z+6],radius:62,top:above(MET.h,MET.x,MET.z),build:museumFront
}

// ---- The cathedral on Morningside: twin towers, rose, crossing. ----
const SJ = {x:6356,z0:-1286,z1:-1112,hx:16,cross:-1165,tx:34}
const DIVINE = [6356,-1199]
function divine() {
  // Heights inside the building, from the street to its top.
  const at = inside(70,...DIVINE)
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch(), shapes = []
  const granite = paint(0xc2b6a0,'stone'), roof = {color:0x6f7a6e,kind:'zinc'}
  const {x,z0,z1,hx} = SJ, wall = at(36), ridge = at(52)
  const nave = rect(x,(z0+16+z1-20)/2,hx,(z1-20-z0-16)/2)
  const front = rect(x,z0+8,30,8)
  const trans = rect(x,SJ.cross,SJ.tx,14)
  for (const r of [nave,trans]) { walls(T,r,STREET-.4,wall,granite); lid(T,[r],wall,paint(0x6f7a6e,'zinc')) }
  // Roofs: nave along z, transept along x.
  const nz0 = z0+16, nz1 = z1-20
  b.quad([x-hx,wall,nz1],[x-hx,wall,nz0],[x,ridge,nz0],[x,ridge,nz1],roof)
  b.quad([x+hx,wall,nz0],[x+hx,wall,nz1],[x,ridge,nz1],[x,ridge,nz0],roof)
  b.quad([x-SJ.tx,wall,SJ.cross-14],[x+SJ.tx,wall,SJ.cross-14],[x+SJ.tx,ridge-2,SJ.cross],[x-SJ.tx,ridge-2,SJ.cross],roof)
  b.quad([x+SJ.tx,wall,SJ.cross+14],[x-SJ.tx,wall,SJ.cross+14],[x-SJ.tx,ridge-2,SJ.cross],[x+SJ.tx,ridge-2,SJ.cross],roof)
  // The crossing's low dome.
  b.sphere(x,ridge-2,SJ.cross,15,9,15,{color:0x8a8c84,kind:'zinc'},16,6)
  // Apse with radiating chapels.
  drum(T,x,z1-20,STREET-.4,wall,hx,hx,14,granite)
  drum(T,x,z1-20,wall,ridge-6,hx,2,14,paint(0x6f7a6e,'zinc'))
  for (let k = -2; k <= 2; k++) {
    const a = Math.PI/2+k*.55
    drum(T,x+Math.sin(a-Math.PI/2)*(hx+5),z1-20+Math.cos(a-Math.PI/2)*(hx+5),STREET-.4,at(18),5,5,8,granite)
  }
  // The west front: twin square towers, the portals, the rose.
  walls(T,front,STREET-.4,at(44),granite)
  lid(T,[front],at(44),paint(0x6f7a6e,'zinc'))
  for (const s of [-1,1]) {
    const tw = rect(x+s*22,z0+8,8,8)
    walls(T,tw,at(44),at(70),granite)
    lid(T,[tw],at(70),paint(0x6f7a6e,'zinc'))
    for (const [px,pz] of [[1,1],[1,-1],[-1,1],[-1,-1]]) b.rod([x+s*22+px*7.5,at(70),z0+8+pz*7.5],[x+s*22+px*7.5,at(75),z0+8+pz*7.5],.6,{color:0xc2b6a0,kind:'stone'},4,.05)
    b.box(x+s*22,(at(48)+at(66))/2,z0-.05,3,at(66)-at(48),.1,{color:0xffc983,kind:'glass',glow:-1.1})
    block(shapes,x+s*22,z0+8,8,8,WATER,at(70))
  }
  // The rose: stained glass in deep blue and ruby, read by day against the
  // pale stone, behind a ring of stone spokes and two rims.
  b.push(x,at(30),z0-.1)
  const R = 8.5
  for (let k = 0; k < 32; k++) {
    const a0 = k*Math.PI/16, a1 = (k+1)*Math.PI/16
    b.tri([0,0,0],[R*Math.cos(a1),R*Math.sin(a1),0],[R*Math.cos(a0),R*Math.sin(a0),0],k%2 ? lit(0x3a58c8,.9) : lit(0xb8304a,.8))
  }
  for (let k = 0; k < 16; k++) {
    const a = k*Math.PI/8
    b.rod([1.6*Math.cos(a),1.6*Math.sin(a),-.15],[R*Math.cos(a),R*Math.sin(a),-.15],.18,{color:0x8a806e,kind:'stone'},4)
  }
  for (const rr of [1.6,R*.62]) for (let k = 0; k < 16; k++) {
    const a0 = k*Math.PI/8, a1 = (k+1)*Math.PI/8
    b.rod([rr*Math.cos(a0),rr*Math.sin(a0),-.15],[rr*Math.cos(a1),rr*Math.sin(a1),-.15],.2,{color:0x8a806e,kind:'stone'},4)
  }
  for (let k = 0; k < 24; k++) {
    const a0 = k*Math.PI/12, a1 = (k+1)*Math.PI/12
    b.rod([(R+.4)*Math.cos(a0),(R+.4)*Math.sin(a0),-.2],[(R+.4)*Math.cos(a1),(R+.4)*Math.sin(a1),-.2],.5,{color:0x9a8f7c,kind:'stone',ao:.8},4)
  }
  b.pop()
  // Coursed stone: a darker joint every course and a deeper string course
  // at the sills, on every wall.
  const joint = {color:0x9d927e,kind:'stone',ao:.9}
  for (const r of [nave,trans,front]) bands(b,r,every(STREET+1.4,wall-1,2.2),joint,{h:.12,d:.05})
  bands(b,front,every(wall,at(44)-1,2.2),joint,{h:.12,d:.05})
  // The nave's bays: a buttress between each, a tall lancet in each with a
  // mullion and a pointed head, a pinnacle on every buttress.
  const glass = {color:0x2c3550,kind:'glass',glow:-1}, mull = {color:0xb3a894,kind:'stone'}
  for (const sx of [-1,1]) for (let bz = nz0+6; bz < nz1-4; bz += 11) {
    const fx = x+sx*(hx+.05)
    b.box(x+sx*(hx+1.4),(STREET+wall-4)/2,bz-5.5,2.8,wall-4-STREET,2.2,{color:0xbdb29e,kind:'stone',ao:.85})
    block(shapes,x+sx*(hx+1.4),bz-5.5,1.4,1.1,WATER,wall-4)
    b.rod([x+sx*(hx+1.4),wall-4,bz-5.5],[x+sx*(hx+1.4),wall+5,bz-5.5],.9,{color:0xbdb29e,kind:'stone'},4,.05)
    const y0 = STREET+8, y1 = wall-7
    b.push(fx,0,bz,sx*Math.PI/2)
    b.quad([-2,y0,0],[2,y0,0],[2,y1,0],[-2,y1,0],glass)
    b.tri([-2,y1,0],[2,y1,0],[0,y1+3.2,0],glass)
    b.box(0,(y0+y1)/2,.08,.3,y1-y0,.12,mull)
    for (const yy of [y0+(y1-y0)/3,y0+2*(y1-y0)/3]) b.box(0,yy,.08,4,.25,.12,mull)
    b.pop()
  }
  // The towers' belfry openings, louvred.
  for (const s2 of [-1,1]) for (const [fz,yaw] of [[z0-.05,Math.PI],[z0+16.05,0]]) {
    b.push(x+s2*22,0,fz,yaw)
    for (const ox of [-3,3]) {
      b.quad([ox-1.4,at(56),0],[ox+1.4,at(56),0],[ox+1.4,at(66),0],[ox-1.4,at(66),0],{color:0x2a2630,kind:'stone',ao:.7})
      b.tri([ox-1.4,at(66),0],[ox+1.4,at(66),0],[ox,at(68),0],{color:0x2a2630,kind:'stone',ao:.7})
      for (let yy = at(57); yy < at(66); yy += 1.1) b.box(ox,yy,.1,2.8,.2,.15,{color:0x6a6050,kind:'wood'})
    }
    b.pop()
  }
  for (const px of [-10,0,10]) {
    b.box(x+px,STREET+6,z0-.15,5,12,.2,{color:0x3a2a26,kind:'stone',ao:.7})
    b.box(x+px,STREET+3.5,z0-.3,3,7,.1,px ? {color:0x7a5a2e,kind:'wood'} : lit(0xffcf8a,.9))
  }
  block(shapes,x,(nz0+nz1)/2,hx,(nz1-nz0)/2,WATER,wall)
  block(shapes,x,SJ.cross,SJ.tx,14,WATER,wall)
  // The roofs, apse, chapels and dome collide as drawn, from the same shapes.
  lofted(shapes,nave,rect(x,(nz0+nz1)/2,.5,(nz1-nz0)/2),wall,ridge,2)
  lofted(shapes,trans,rect(x,SJ.cross,SJ.tx,.5),wall,ridge-2,2)
  dome(shapes,x,ridge-2,SJ.cross,15,9,{whole:true})
  turned(shapes,x,z1-20,WATER,wall,hx,hx)
  turned(shapes,x,z1-20,wall,ridge-6,hx,2)
  for (let k = -2; k <= 2; k++) {
    const a = Math.PI/2+k*.55
    turned(shapes,x+Math.sin(a-Math.PI/2)*(hx+5),z1-20+Math.cos(a-Math.PI/2)*(hx+5),WATER,at(18),5,5)
  }
  block(shapes,x,z0+8,30,8,WATER,at(44))
  prism(F,nave,STREET,wall,{color:[.8,.77,.72],kind:'stone'},{cap:false})
  prism(F,front,STREET,at(44),{color:[.8,.77,.72],kind:'stone'},{cap:false})
  for (const s of [-1,1]) prism(F,rect(x+s*22,z0+8,8,8),at(44),at(70),{color:[.8,.77,.72],kind:'stone'},{cap:false})
  return finish({walls:W,trim:T,detail:done(b),far:F,shapes})
}

export const divine112 = {
  key:'divine',name:'The cathedral on Morningside',
  bins:['1082706'],ids:[2171032545],center:DIVINE,radius:96,top:above(70,...DIVINE),build:divine
}
