import { rng } from '../../batch.js'
import { object, pi, metal, enamel, ink, bronze, cream, gold, iron, mint, teak, vermilion,
  cap, panel, paving, disk, foot, tubing } from './form.js'

const mahogany=[teak,{kind:'wood',color:0x974e3b},{kind:'wood',color:0xca8052}]
const park=[metal(0x345658),metal(0x464657),metal(0x664853)]
const paper={color:0xffeedf,kind:'paper',glow:.12}
const groundMetal={color:0xfffbf4,kind:'iron',ao:.93}
const trim=metal(0x9c9a94)

// A slatted cast-end bench. Each plank follows the rake of its castings.
function seat(b,q) {
  const wood=mahogany[q.accent], edge=park[q.accent]
  for(const x of [-.824,.824]) {
    b.rod([x,0,.037],[x,.43,-.047],.082,edge,4,.056,false)
    b.rod([x,.42,-.23],[x,.963,-.34],.039,edge,4,.042,false)
  }
  b.box(0,.419,0,2.083,.053,.533,wood)
  b.quad([-1.05,.526,-.247],[1.05,.526,-.247],[1.05,.956,-.334],[-1.05,.956,-.334],wood)
}
function arms(b,q) {
  const edge=park[q.accent], wood=mahogany[(q.accent+2)%3]
  for(const x of [-.824,.824]) {
    b.box(x,.029,.035,.15,.056,.44,edge)
    b.box(x,.362,0,.083,.086,.51,edge)
    tubing(b,[[x,.43,.182],[x,.585,.225],[x,.674,.129],[x,.674,-.269]],.035,edge)
  }
  for(const z of [-.2,0,.2]) {
    b.box(0,.453,z,2.104,.016,.113,wood)
  }
  for(let j=0;j<3;j++) {
    const y=.544+j*.162,z=-.251-j*.033
    b.box(0,y,z,2.102,.095,.059,j===1?mahogany[q.accent]:wood)
  }
}
function benchDetail(b,q) {
  const x=q.seed%2?.63:-.73
  b.box(x,.608,-.222,.267,.086,.022,gold)
  for(const u of [-.109,.109]) disk(b,x+u,.608,-.209,.007,.007,ink,5)
  for (const y of [.596,.616]) panel(b,x,y,-.208,.126,.006,ink)
  b.box(0,.955,-.334,2.102,.035,.067,mahogany[q.accent])
  for(const x of [-.824,.824]) {
    b.rod([x,.674,-.245],[x,.674,.123],.038,bronze,5,.037,true)
    for(const y of [.544,.871]) disk(b,x,y,-.219-(y-.544)*.2,.013,.013,gold,6)
  }
  // Burnished front arris and old wear patches on the seat ends.
  b.box(0,.447,.263,2.062,.017,.012,mahogany[(q.accent+2)%3])
  const r=rng(q.seed)
  for(let i=0;i<5;i++) {
    const u=(i%2?1:-1)*(.47+r()*.35),v=.184+r()*.043
    b.tri([u,.464,v],[u+r()*.194,.464,v],[u+.079,.464,v+.011],0xdfa06d)
  }
}
function folded(b,q) {
  b.push(q.seed%2?-.66:.66,.466,-.028,q.seed%2?.23:-.178)
  paving(b,0,0,0,.279,.338,paper,'paper'+q.seed%6)
  b.pop()
}

export function bench(p,q) {
  const o=object(p,q)
  o.solid(0,.23,0,2.07,.461,.53)
  o.solid(0,.698,-.287,2.078,.522,.076)
  for(const x of [-.824,.824]) o.shade(x,.024,.294,.411,.58)
  o.seat(0,.012)
  o.draw(135,seat)
  o.draw(52,arms)
  o.draw(27,benchDetail)
  if(q.seed%9===2) o.draw(27,folded,true)
}

function plug(b,q) {
  const color=q.seed%3?vermilion:ink
  cap(b,.03,.158,.73,.143,color,7)
  cap(b,.73,.175,.88,.068,color,7)
  b.rod([-.244,.556,0],[.244,.556,0],.08,iron,6,.08,true)
}
function hydrantDetail(b,q) {
  const brass=q.seed%3?gold:trim
  foot(b,0,0,.236,.2)
  cap(b,.018,.197,.089,.164,iron,8)
  cap(b,.689,.177,.756,.182,brass,8)
  b.rod([0,.866,0],[0,.932,0],.061,brass,6,.055)
  b.rod([0,.55,-.079],[0,.55,-.225],.1,brass,7,.116)
  b.rod([0,.55,-.224],[0,.55,-.256],.052,iron,5)
  for(const a of [-1,1]) {
    b.rod([.209*a,.556,0],[.265*a,.556,0],.099,brass,6,.079)
    tubing(b,[[.209*a,.552,-.043],[.238*a,.32,-.081],[.15*a,.235,-.117],[0,.54,-.192]],.011,ink,3)
  }
}
export function hydrant(p,q) {
  const o=object(p,q)
  o.solid(0,.455,0,.38,.91,.38,{r:.19})
  o.draw(128,plug)
  o.draw(44,hydrantDetail)
}
function basket(b,q) {
  cap(b,.041,.26,.802,.318,q.seed%3?mint:iron,8)
  cap(b,.802,.328,.959,.211,iron,8)
  disk(b,0,.956,0,.21,.21,ink,8,true)
}
function mesh(b,q) {
  foot(b,0,0,.29,.295)
  cap(b,.021,.265,.084,.283,ink,8)
  cap(b,.765,.33,.841,.335,trim,8)
  cap(b,.931,.241,.967,.216,trim,8)
  b.box(0,.536,-.304,.239,.271,.06,iron)
  for(let j=0;j<12;j++) {
    const x=Math.sin(j*pi/6),z=Math.cos(j*pi/6)
    b.rod([.248*x,.065,.248*z],[.311*x,.79,.311*z],.018,iron,3,.016,false)
  }
  if (q.seed%3===0) {
    b.quad([.08,.945,-.15],[.143,.969,-.124],[.157,1.066,.08],[.014,1.035,.018],cream)
    b.tri([.014,1.035,.018],[.157,1.066,.08],[.056,.954,.124],paper)
  }
}
function clean(b) {
  b.push(0,.536,-.338,pi)
  panel(b,0,0,0,.22,.25,paper,'litter')
  b.pop()
}
export function bin(p,q) {
  const o=object(p,q)
  o.solid(0,.474,0,.602,.948,.602,{r:.301})
  o.draw(119,basket)
  o.draw(51,mesh)
  o.draw(34,clean,true)
}

function loops(b,q) {
  for (const x of [-1,1])
    tubing(b,[[x-.329,0,0],[x-.327,.715,0],[x-.209,.856,0],[x+.209,.856,0],[x+.327,.715,0],[x+.329,0,0]],
      .036,trim)
  if (!q.bike) return
  const paint=q.seed%3?enamel(0xc95d46):enamel(0x48778c)
  // The kickstand is tucked in. The frame leans against the left loop.
  b.push(-.624,0,.128,.075)
  const crank=[-.01,.278,0], saddle=[-.19,.846,0], crown=[.438,.721,0]
  const rear=[-.568,.333,0],front=[.568,.333,0]
  tubing(b,[rear,crank,crown,saddle,crank],.022,paint,4)
  tubing(b,[rear,saddle],.019,paint,4)
  tubing(b,[front,crown,[.356,1.046,0]],.025,iron)
  b.rod(saddle,[-.211,.977,0],.021,trim,4,.022,false)
  b.box(-.193,.971,0,.243,.053,.142,ink)
  b.rod([.42,1.054,-.293],[.42,1.054,.293],.021,ink,4)
  b.pop()
}
function spokes(b) {
  b.push(-.624,0,.128,.075)
  for (const x of [-.568,.568]) panel(b,x,.333,0,.689,.689,groundMetal,'hub')
  b.pop()
}
function wheels(b,q) {
  for(const x of [-1.329,-.671,.671,1.329]) {
    cap(b,.013,.092,.058,.05,ink,6,x,0)
    foot(b,x,0,.096,.1)
  }
  if (!q.bike) return
  b.push(-.624,0,.128,.075)
  for(const x of [-.568,.568]) {
    let l,r
    for(let i=0;i<=16;i++) {
      const a=i*pi/8, u=x+.33*Math.cos(a),v=.333+.33*Math.sin(a)
      const s=[u,v,.023],t=[u,v,-.023]
      if(i) b.quad(l,r,t,s,ink)
      l=s;r=t
    }
  }
  for(const s of [-1,1]) {
    b.rod([-.01,.278,.097*s],[.085*s,.278+.091*s,.097*s],.018,ink,4)
    b.box(.085*s,.278+.091*s,.14*s,.083,.03,.106,ink)
    b.rod([.422,1.054,.27*s],[.273,1.08,.285*s],.029,bronze,5)
  }
  // The tension and return runs meet the freewheel on the near side.
  b.rod([-.008,.278,.045],[-.008,.278,.079],.084,trim,8)
  b.rod([-.568,.333,.027],[-.568,.333,.068],.048,bronze,7)
  for(const s of [-1,1])
    b.rod([-.568,.333+s*.048,.063],[-.008,.278+s*.083,.063],.007,ink,3,.009,false)
  disk(b,-.008,.278,.081,.056,.056,iron)
  b.rod([-.013,.278,-.101],[-.013,.278,.106],.027,bronze,5)
  b.box(-.529,.714,0,.36,.048,.201,iron)
  b.rod([-.683,.711,0],[-.568,.333,0],.013,ink,3,.013,false)
  b.rod([.35,1.036,0],[.424,1.054,0],.027,iron,5,.022,false)
  b.rod([.42,1.076,-.118],[.42,1.126,-.118],.045,gold,6,.021)
  tubing(b,[[.378,1.056,.18],[.523,.983,.11],[.487,.841,.069],[.394,.902,0]],.007,ink,3)
  tubing(b,[[-.15,.82,.08],[-.257,.92,.039],[-.361,.92,-.173],[-.306,.727,-.22],[-.113,.768,.04]],.019,gold)
  if(q.seed%3===0) {
    // Waxed canvas courier pannier with a rolled flap and two straps.
    b.box(-.546,.576,-.129,.347,.316,.147,metal(0x735147))
    b.box(-.546,.724,-.13,.369,.084,.181,teak)
    for(const x of [-.649,-.447]) {
      b.box(x,.619,-.222,.026,.263,.016,ink)
      b.box(x,.617,-.236,.038,.039,.012,gold)
    }
  } else if(q.seed%3===1) {
    // An open front basket. The ends of the willow hoops wrap the bars.
    b.box(.604,.779,0,.264,.029,.339,bronze)
    for(const z of [-.159,.159]) {
      tubing(b,[[.427,1.042,z],[.478,.789,z],[.735,.789,z],[.771,.983,z],[.439,.983,z]],.013,ink)
      b.rod([.737,.788,z],[.575,.516,0],.012,bronze,3,.01,false)
    }
    for(let i=0;i<4;i++) {
      const x=.742+i*.011,y=.831+i*.052
      tubing(b,[[.464,y,-.159],[x,y,-.159],[x,y,.159],[.464,y,.159]],.009,bronze,3)
    }
  }
  b.pop()
}
export function rack(p,q) {
  const o=object(p,q)
  for(const x of [-1,1]) o.solid(x,.423,0,.707,.846,.081)
  if(q.bike) {
    o.solid(-.624,.474,.127,1.797,.948,.14,{yaw:.075})
    for(const x of [-1.19,-.058]) o.shade(x,.128,.422,.149,.64)
  }
  o.draw(106,loops)
  if(q.bike) o.draw(106,spokes,true)
  o.draw(42,wheels)
}

const leafColors=[0xdf9750,0xb44a42,0x87624b,0xf3b348,0xc27642,0xc65f52]
function fall(b,q) {
  const rand=rng(q.seed)
  const tree=q.type==='pit'
  const n=tree?5+Math.floor(rand()*8):2+Math.floor(rand()*4)
  const side=rand()>.5?1:-1
  for(let i=0;i<n;i++) {
    const u=side*((tree?.82:.33)+rand()**2*(tree?2.24:.36))
    const v=(rand()-.63)*(tree?1.84:.91)
    const size=.045+.055*rand(),roll=2*pi*rand()
    b.push(u,.024+.007*rand(),v,roll)
    const left=[-size,0,0],right=[size,.012,0]
    const leaf={color:leafColors[Math.floor(leafColors.length*rand())],kind:'leaf',ao:.89}
    b.tri(left,right,[size*.124,size*.112,-size*.61],leaf)
    b.tri(left,[size*.266,size*.41,size*.667],right,{...leaf,ao:.68})
    b.pop()
  }
}
function grate(b) {
  paving(b,0,.02,0,1.65,1.45,groundMetal,'grate')
}
function surround(b,q) {
  const color=metal(q.seed%2?0x786365:0x716158)
  for (const s of [-1,1]) {
    b.box(s*.824,.016,0,.034,.032,1.48,color)
    b.box(0,.016,s*.725,1.62,.032,.034,color)
  }
}
function lid(b) {
  paving(b,0,.018,0,.826,.826,groundMetal,'cover')
}

export function pit(p,q) {
  const o=object(p,q)
  o.draw(88,grate,true)
  o.draw(36,surround)
  if(q.seed%5===0) o.draw(26,fall)
}
export function cover(p,q) {
  q.yaw+=.053*(q.seed%27)
  const o=object(p,q)
  o.draw(77,lid,true)
  if(q.seed%3===0) o.draw(32,fall)
}
