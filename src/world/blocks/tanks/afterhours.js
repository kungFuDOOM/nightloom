import { bench } from './halfCourtBench.js'
import { citrus, courtPaint } from './halfCourtPaint.js'

const turn = Math.PI*2
const pale = {kind:'paint', color:0xe5d3ae}
const tube = {kind:'zinc', color:0x9b9e9c}
const ink = {kind:'iron',color:0x333043}
const hoop = {kind:'paint',color:0xf4622c}
const jade = {kind:'paint',color:0x1c575a}
const clay = {kind:'paint',color:0xec742b}

function patch(b, x, y, z, w, d, paint) {
  const l=x-w*.5, r=x+w*.5, top=z-d*.5, base=z+d*.5
  b.quad([l,y,base],[r,y,base],[r,y,top],[l,y,top],paint)
}

function radial(a,y,z,r) {
  return [r*Math.sin(a),y,z+r*Math.cos(a)]
}

function hoopStand(b,hit) {
  const board = {...pale,ao:.9}
  // The counterweight, upright and green crash pad are three different
  // widths. Leave room to run between the support and the net.
  b.box(0,.173,-6.51,.787,.346,.812,ink)
  b.box(0,.343,-6.51,.801,.061,.831,tube)
  hit(0,.187,-6.51,.8,.374,.83)
  b.box(0,1.384,-6.51,.338,2.022,.343,jade)
  b.box(0,3.084,-6.51,.155,1.397,.159,tube)
  hit(0,1.384,-6.51,.338,2.022,.343)
  hit(0,3.084,-6.51,.155,1.397,.159)
  for(const y of [.552,2.15]){
    b.box(0,y,-6.51,.357,.071,.362,clay)
    b.box(0,y+.081,-6.51,.352,.022,.358,pale)
  }
  // Horizontal outriggers, joined by a spine immediately behind the glass.
  b.box(0,3.165,-5.818,.142,.123,1.389,ink)
  hit(0,3.165,-5.818,.142,.123,1.389)
  for (const s of [-1,1]) {
    const dx=s*.624,run=1.373
    b.beam([0,3.65,-6.51],[dx,3.65,-6.51+run],.089,.087,tube)
    hit(dx/2,3.65,-6.51+run/2,.089,.087,Math.hypot(dx,run),Math.atan2(dx,run))
    b.box(s*.61,3.53,-5.13,.072,.94,.087,ink)
    hit(s*.61,3.53,-5.13,.072,.94,.087)
    for(const z of [-6.747,-6.266])b.rod([s*.276,.37,z],[s*.276,.406,z],.039,ink,5)
  }
  b.box(0,3.48,-5.06,1.86,1.15,.099,ink)
  b.box(0,3.48,-5.00,1.75,1.04,.045,board)
  b.box(0,3.28,-4.97,.666,.51,.036,hoop)
  b.box(0,3.28,-4.94,.566,.41,.036,board)
  hit(0,3.48,-5.024,1.86,1.15,.166,0,true)
  b.box(0,3.055,-4.853,.17,.096,.21,hoop)
  hit(0,3.055,-4.853,.17,.096,.21)
  citrus(b,(u,v)=>[u*.017,3.781-v*.017,-4.957],jade)
  for(const s of [-1,1]){
    b.box(s*.662,3.788,-4.971,.294,.04,.024,clay)
    b.box(s*.679,3.723,-4.971,.257,.024,.026,jade)
  }
  const z=-4.54
  for(let i=0;i<16;i++){
    b.rod(radial(i*turn/16,3.05,z,.238),radial((i+1)*turn/16,3.05,z,.238),.023,hoop,5,.023,false)
  }
  for(let i=0;i<8;i++){
    const a=(i+.5)*turn/8
    hit(...radial(a,3.05,z,.224),.204,.046,.054,a)
  }
  // Knotted, slightly crooked net with a broken cord.
  for(let i=0;i<10;i++){
    const a=i*turn/10,mid=radial(a+turn/20,2.85,z,.167)
    for(const j of [i,i+1]){
      b.rod(radial(j*turn/10,3.05,z,.235),mid,.009,pale,3,.009,false)
      if(i!==6||j!==i)b.rod(mid,radial(j*turn/10,2.67+Math.cos(a)*.036,z,.14),.009,pale,3,.009,false)
    }
  }
}

function pennant(b) {
  // The year stitched on an old team banner with a swallowtail hem.
  const p=(x,y,d=.049)=>[x-3,y,-8.72+d]
  const band=(lo,hi,c,z)=>b.quad(p(-.667,lo,z),p(.667,lo,z),p(.667,hi,z),p(-.667,hi,z),c)
  band(1.259,3.018,jade,.067)
  b.quad(p(.667,1.259),p(-.667,1.259),p(-.667,3.018),p(.667,3.018),clay)
  for(const s of [-1,1]){
    const a=p(s*.667,1.26,.067),c=p(s*.667,.919,.067),d=p(0,1.26,.067)
    b.tri(a,c,d,jade)
    b.tri(a,d,c,jade)
    b.box(-3+s*.591,3.192,-8.663,.037,.353,.032,pale)
    b.box(-3+s*.589,2.12,-8.641,.037,1.652,.023,pale)
  }
  for(const y of [1.338,2.554,2.94])band(y,y+.063,clay,.081)
  citrus(b,(u,v)=>p(u*.018,2.768-v*.019,.092),pale)
  const stroke=(x,y,w,h)=>b.quad(p(x,y,.094),p(x+w,y,.094),p(x+w,y+h,.094),p(x,y+h,.094),pale)
  for(const h of [1.562,1.957,2.354])stroke(-.493,h,.426,.124)
  stroke(-.205,2.081,.138,.273)
  stroke(-.493,1.686,.138,.271)
  stroke(.311,1.568,.144,.923)
  stroke(.069,1.906,.242,.132)
  stroke(.069,2.038,.132,.451)
}

// The backstop sits tight to the far parapet. Clip each diamond strand
// against the outer rails so runners can see the street through it.
function backstop(b,hit) {
  const z=-8.72, chain={...ink,ao:.54}
  hit(0,1.912,z+.012,8.113,3.151,.114,0,true)
  for (const x of [-4,-2,0,2,4]) {
    b.box(x,.176,z,.161,.352,.175,ink)
    hit(x,.176,z,.161,.352,.175)
    b.box(x,1.73,z,.069,3.46,.073,ink)
    b.box(x,3.463,z,.104,.048,.107,tube)
  }
  pennant(b)
  for (const y of [.37,3.36]) b.box(0,y,z,8.1,.068,.083,ink)
  for (const s of [-1,1]) {
    for (let i=0;i<59;i++) {
      const q=-6.45+i*.18
      const lo=Math.max(0,(-4-q)/.82), hi=Math.min(2.99,(4-q)/.82)
      if (lo>=hi) continue
      const point=(t,k)=>[s*(q+t*.82+k),.37+t,z+.016*s]
      const a=point(lo,-.009), c=point(lo,.009), d=point(hi,.009), e=point(hi,-.009)
      b.quad(a,c,d,e,chain)
      b.quad(e,d,c,a,chain)
    }
  }
}

export function halfCourt(b,r,ctx){
  b.push(5,r.top,0,Math.PI)
  courtPaint(b)
  const hit=(x,y,z,w,h,d,yaw=0,grip=false)=>{
    ctx?.solid(r.x+5-x,r.top+y,r.z-z,w,h,d,{yaw,grip,tag:'prop'})
  }
  hoopStand(b,hit)
  backstop(b,hit)
  bench(b,hit)
  b.pop()
  ctx?.contact?.(r.x+12.614,r.top,r.z-.686,.677,2.398,.543)
  ctx?.contact?.(r.x+12.396,r.top,r.z+1.661,.191,.188,.633)
  ctx?.contact?.(r.x+5,r.top,r.z+6.51,.84,.76,.46)
  ctx?.solid(r.x+5,r.top+.018,r.z,13.6,.036,12.8,{grip:false})
}

function chair(b, color) {
  const cloth={kind:'cloth',color}, trim={kind:'cloth',color:0xe2c398}
  for (const s of [-1,1]) {
    const x=.286*s
    b.beam([x,.033,.265],[x,.453,-.211],.035,.043,tube)
    b.beam([x,.447,-.205],[x,1.035,-.39],.035,.043,tube)
    b.beam([x,.033,-.272],[x,.465,.264],.035,.043,tube)
    b.box(x,.643,-.022,.067,.047,.556,ink)
    b.box(x,.538,.193,.038,.23,.036,tube)
    b.rod([-.285,.034,.257*s],[.285,.034,.257*s],.021,tube,6)
  }
  b.box(0,.443,0,.562,.049,.525,cloth)
  b.beam([0,.47,-.207],[0,1.037,-.39],.562,.046,cloth,[0,0,1])
  for (const x of [-.21,-.167,.167,.21]) {
    b.beam([x,.48,-.207],[x,1.04,-.39],.025,.054,trim,[0,0,1])
    patch(b,x,.476,.025,.025,.469,trim)
  }
}

function endgame(b) {
  const dark={kind:'wood',color:0x453138}, light={kind:'wood',color:0xe1c393}
  b.box(0,.667,0,.473,.035,.473,dark)
  for (let j=0;j<8;j++) for (let i=j%2;i<8;i+=2) {
    patch(b,(i-3.5)*.054,.688,(j-3.5)*.054,.054,.054,light)
  }
  // Files, ranks and heights of the remaining men.
  for (const [file,rank,h] of [[5,1,7],[2,3,4],[1,7,6],[6,4,4],[5,6,-7],[6,5,-4],[0,7,-5],[7,3,-4]]) {
    const x=(file-3.5)*.054, z=(rank-3.5)*.054, top=.69+Math.abs(h)*.01, piece=h<0?dark:light
    b.rod([x,.687,z],[x,top-.012,z],.021,piece,7,.008)
    if (h===-5) {
      b.box(x,top-.005,z,.037,.019,.036,piece)
      for (const s of [-1,1]) b.box(x+s*.013,top+.007,z,.009,.009,.036,piece)
    } else b.sphere(x,top-.009,z,.014,.014,.014,piece,7,4)
    if (h===6) b.rod([x,top-.013,z],[x,top+.003,z],.010,piece,7,.018)
    if (Math.abs(h)===7) {
      b.box(x,top+.008,z,.007,.024,.007,piece)
      b.box(x,top+.014,z,.021,.006,.007,piece)
    }
  }
}

export function chess(b, r, ctx) {
  b.push(-5,r.top,-2)
  for (const side of [-1,1]) {
    b.push(side*.075,0,side*.927,side===1 ? 2.95 : -.06)
    chair(b,side===1?0xb55244:0x347278)
    b.pop()
  }
  const wood = {kind:'wood',color:0x995f42}
  for (const x of [-.411,.411]) for (const z of [-.285,.285]) {
    b.box(x,.308,z,.048,.613,.048,ink)
    ctx?.contact?.(r.x-5+x,r.top,r.z-2+z,.15,.15,.52)
  }
  b.box(0,.615,0,.955,.069,.715,wood)
  endgame(b)
  // Radio, telescoping antenna and a paper cup.
  b.push(-.348,.647,-.095,1.12)
  b.box(0,.103,0,.302,.209,.107,ink)
  b.box(0,.099,.05,.286,.187,.03,0xb35d45)
  b.rod([-.063,.104,.064],[-.063,.104,.078],.068,ink,12)
  b.box(.067,.135,.068,.105,.028,.013,{color:0xffba76,glow:1.21})
  b.rod([.067,.065,.053],[.067,.065,.08],.025,tube)
  b.rod([-.113,.196,-.02],[-.247,.54,-.01],.006,tube,5)
  b.pop()
  b.rod([.358,.65,.144],[.358,.776,.144],.034,pale,8,.048)
  b.rod([.358,.759,.144],[.358,.781,.144],.051,ink)
  b.pop()
  for (const s of [-1,0,1]) {
    ctx?.contact?.(r.x-5,r.top,r.z-2+.93*s,.81,.67,.28)
    const h=s ? .925 : .68
    ctx?.solid(r.x-5,r.top+h*.5,r.z-2+.93*s,s ? .59 : .94,h,s ? .64 : .73,{grip:false})
  }
}
