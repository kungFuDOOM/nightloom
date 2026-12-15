import { Matrix4 } from 'three'
import { bridges, sticks } from './rig.js'
import { ink, blue, steel, ivory, brass, bulb, red, metal, paint,
         plate, strip, stroke, wire, patch, name } from './paint.js'

const names=['LARK','TERN','NELL','KIT']
const colors=[0xd84830,0x237792,0xcd3e30,0x2a6485]
const pearl=0xeed2ac, gasket=0x2f293c

// Flat cut-paper commuters caught in a pool of incandescent light.
export function silhouette(b,x,y,z,s=1,hat=false) {
  b.push(x,y,z)
  const coat=hat?0x282741:0x353149
  const p=(x,y)=>[s*x,s*y,0]
  b.quad(p(-.35,0),p(.34,0),p(.21,.308),p(-.17,.354),coat)
  b.quad(p(-.165,.312),p(.126,.227),p(.186,.538),p(-.141,.56),gasket)
  b.quad(p(-.172,.511),p(.186,.488),p(.11,.667),p(-.112,.675),gasket)
  b.tri(p(.162,.51),p(.218,.427),p(.138,.423),coat)
  if(hat)b.quad(p(-.199,.525),p(.302,.535),p(.201,.61),p(-.169,.594),ink)
  b.tri(p(-.32,.01),p(-.176,.354),p(-.118,.332),0x90595a)
  b.pop()
}

// Position by the sill centre in the outer plane of the glass.
export function pane(b,x,y,z,w,h,warm=false,passenger=0) {
  const body=warm?bulb(0xffb875,.88):{kind:'glass',color:0x415674}
  const shade=warm?0xb26656:0x303d62
  plate(b,x,y+h/2,z,w+.071,h+.081,ink)
  plate(b,x,y+h/2,z+.013,w,h,body)
  plate(b,x,y+h*.92,z+.022,w,h*.16,shade)
  b.tri([x-w*.49,y+h*.76,z+.026],[x+w*.095,y+h*.87,z+.026],[x-w*.48,y+h*.15,z+.026],
    warm?bulb(0xffd596,.99):0x657197)
  b.tri([x+w*.492,y+h*.69,z+.027],[x+w*.49,y+.005,z+.027],[x-w*.146,y+.014,z+.027],
    warm?0xcb705a:0x314567)
  if (passenger) silhouette(b,x-w*.119,y,z+.046,Math.min(1,w),passenger>1)
  if (w>1.45) plate(b,x+w*.17,y+h*.5,z+.054,.048,h,blue)
  plate(b,x,y+.008,z+.059,w+.068,.043,steel)
}

// A sealed companionway with enamel inset, a glazed port, the dog and
// its handle, and shiny wear on the sill. Local outward direction is +Z.
export function hatch(b,x,y,z,color,lit) {
  b.push(x,y,z)
  plate(b,0,1.096,.012,1.22,2.19,ink)
  b.box(0,1.09,.053,1.12,2.117,.08,paint(color))
  plate(b,0,.618,.099,.931,.999,blue)
  plate(b,0,.612,.11,.861,.895,paint(color))
  pane(b,0,1.261,.098,.754,.627,lit)
  b.box(0,.083,.09,1.217,.123,.23,metal(steel))
  strip(b,0,.148,.106,1.06,.147,brass)
  plate(b,.389,1.062,.116,.12,.257,ink)
  b.box(.31,1.079,.19,.239,.044,.121,ivory)
  for (const q of [.34,1.71]) b.box(-.577,q,.076,.153,.221,.094,steel)
  plate(b,-.14,.925,.131,.34,.183,pearl)
  for(let i=0;i<3;i++) plate(b,-.17,.962-i*.045,.143,i===1 ? .131 : .229,.018,i===0?red:ink)
  b.pop()
}

// Louvered machinery vents and brass-rimmed cabin ports.
export function vent(b,x,y,z,w,h) {
  plate(b,x,y,z,w+.08,h+.08,steel)
  plate(b,x,y,z+.018,w,h,ink)
  const n=Math.max(4,Math.round(h/.126))
  for(let i=0;i<n;i++) {
    const yy=y-h/2+h*(i+.23)/n
    b.quad([x-w*.46,yy,z+.064],[x+w*.46,yy,z+.064],
      [x+w*.46,yy+.048,z+.025],[x-w*.46,yy+.048,z+.025],i%2?0x656481:0x545777)
  }
}
export function port(b,x,y,z,r,lit) {
  const p=(i,q,u)=>[x+q*r*Math.cos(i*Math.PI/6),y+q*r*Math.sin(i*Math.PI/6),z+u]
  const glass=lit?bulb(0xffb66d,1.03):{color:0x253957,kind:'glass'}
  for(let i=0;i<12;i++) {
    b.quad(p(i,1,.01),p(i+1,1,.01),p(i+1,.773,.083),p(i,.773,.083),i<6?ink:steel)
    b.tri(p(i,.775,.082),p(i+1,.775,.082),[x,y,z+.078],glass)
  }
  b.tri([x-r*.32,y+r*.45,z+.087],[x+r*.33,y+r*.41,z+.087],[x-r*.54,y-r*.14,z+.087],lit?ivory:0x5e6883)
}

function rigging(b,index) {
  const [x,y] = sticks[index]
  b.push(x,y,0)
  for(const s of [-1,1]) {
    wire(b,[-.32,4.24,0],[-.26,3.22,s*1.72],.017,ink)
    wire(b,[-.26,3.22,s*1.62],[.005,.134,s*1.3],.02,blue)
    b.box(.005,.077,s*1.3,.168,.159,.147,metal(blue))
    wire(b,[-.24,3.25,s*1.32],[-.28,4.19,s*1.37],.029,ivory)
    wire(b,[-.31,3.26,s*1.77],[-.31,3.63,s*1.77],.053,ink)
    b.rod([-.31,3.62,s*1.77],[-.31,3.712,s*1.77],.071,s>0?bulb(0x75faea):bulb(red),5)
  }
  b.box(-.14,.097,0,.53,.185,.48,metal(ink))
  b.box(.817,2.14,0,.338,.074,1.52,metal(steel))
  b.box(-.24,3.11,0,.22,.162,.456,brass)
  b.pop()
}

export function house(b,index) {
  const [cx,cy,z]=bridges[index]
  const color=colors[index],ferry=!index
  const id=names[index], warm=index===1||index===2
  rigging(b,index)
  b.push(cx,cy,0)
  // Pilothouse rear. Keep the door clear of the radar mast.
  b.push(-2.588,0,0,-Math.PI/2)
  hatch(b,z-.99,.075,0,ferry?0x397084:color,true)
  pane(b,-z*.52,1.32,.016,z*.7,.982,warm,1)
  pane(b,.19,1.32,.016,1.03,.982,!warm,0)
  vent(b,-z*.55,.717,.015,1.08,.544)
  plate(b,-.453,2.433,.065,2*z-1.04,.093,pearl)
  b.pop()

  b.push(2.228,0,0,Math.PI/2)
  plate(b,0,.213,.012,z*2,.129,ink)
  plate(b,0,.69,.023,3.21,.763,blue)
  plate(b,0,.683,.032,3.13,.687,paint(ferry?0x8f3937:ink))
  name(b,id,0,.472,.057,.417,ivory,.29)
  for(const s of [-1,1]){
    const x=(z-.485)*s
    vent(b,x,.668,.013,.643,.438)
  }
  b.pop()

  // Lay reflections and the wipers directly on the raked windscreen.
  b.push(0,0,0,Math.PI/2)
  b.push(new Matrix4().set(1,0,0,0,0,1,0,0,0,.37143,1,1.808,0,0,0,1))
  for (const side of [-1,0,1]){
    const x=side*z*.623
    const half=z*.251
    const q=side===1
    b.quad([x-half,1.295,.01],[x+half,1.295,.01],[x+half,2.39,.01],[x-half,2.39,.01],
      q?bulb(0xf7a767,.691):0x46567a)
    b.tri([x-half,2.382,.025],[x+half,2.382,.025],[x-half,1.34,.025],q?0xd08469:0x697399)
    b.tri([x+half,1.292,.029],[x+half,1.713,.029],[x-half*.61,1.292,.029],0x353459)
    if(q)silhouette(b,x-.08,1.3,.042,1.04,true)
    stroke(b,x+.29,2.456,x-.23,1.533,.079,.051,ink)
    stroke(b,x+.136,2.07,x-.62,1.358,.084,.035,ink)
  }
  b.pop()
  b.pop()

  for(const side of [-1,1]){
    b.push(0,0,z*side,side>0?0:Math.PI)
    plate(b,-.098*side,.208,.012,4.55,.083,ink)
    plate(b,-.49*side,1.06,.021,3.85,.083,ferry?color:ivory)
    vent(b,-1.55*side,.65,.016,1.18,.489)
    plate(b,1.36*side,.648,.02,.842,.304,ink)
    for(let i=0;i<3;i++) {
      const u=(1.071+.204*i)*side
      stroke(b,u,.541,u+.108*side,.743,.044,.095,i===1?brass:ivory)
    }
    plate(b,-1.57*side,2.262,.065,1.38,.149,index<2?0xae7462:blue)
    plate(b,1.191*side,1.866,.076,.048,1.067,blue)
    if ((index+(side>0?1:0))%2===0)
      silhouette(b,-1.55*side,1.364,.079,.834,index===2)
    b.pop()
  }
  // Roof: contrasting caulk, oval inspection plate, horn and aerial.
  strip(b,0,2.985,0,5.31,z*2-.19,paint(0xb9b6af))
  for(const s of [-1,1]) strip(b,.04,2.996,z*.64*s,5.33,.034,steel)
  patch(b,-1.18,3.007,.44,1,.728,steel)
  b.rod([-1.17,2.99,.47],[-1.17,3.138,.47],.566,metal(blue),10,.507)
  b.rod([-1.17,3.135,.47],[-1.17,3.164,.47],.467,metal(0xaf9980),10)
  b.box(-1.17,3.18,.47,.48,.061,.069,ink)
  b.box(1.52,3.1,-1.1,.39,.29,.24,ink)
  b.rod([1.06,3.31,-1.1],[2.31,3.31,-1.1],.088,metal(brass),8,.243)
  b.rod([2.3,3.31,-1.1],[2.335,3.31,-1.1],.208,ink,8)
  wire(b,[-1.8,2.991,1.6],[-1.917,4.66,1.6],.019,blue)
  b.pop()
}
