import { stations } from '../route.js'
import { Batch } from '../../batch.js'
import { keep } from '../../../render/keep.js'

const iron=color=>({color,kind:'iron'})
const night=iron(0x232232), seal=iron(0x171a27), ironwork=iron(0x394357)
const pewter=iron(0x746877), clip=iron(0x947b76)
const bands=[-2.64,-3.055,-3.47]
// Leave a continuous clear path for the player between the masts and
// the relay boxes along either grating, even when a train passes.
const mastOffset=4.403, boxOffset=5.762
const coreSites=[[-169,1],[-122,-1],[-84,1],[-41,-1],[-8,1],[40,-1],[77,1],[129,-1],[172,1],[218,-1],
  [-333,1],[-281,-1],[-245,1],[-201,-1],[249,1],[296,-1],[334,1],[376,-1]]

function hood(b,y) {
  b.rod([-.165,y,0],[-.242,y,0],.159,seal,8,.141,false)
  b.rod([-.242,y,0],[-.252,y,0],.141,ironwork,8,.091,false)
  // The lip above each lens extends further in the middle.
  let a,bottom
  for(let i=0;i<=6;i++) {
    const t=Math.PI*i/6, dy=.158*Math.sin(t), z=.158*Math.cos(t)
    const d=[-.246,y+dy,z], e=[-.353-dy*.53,y+dy,z]
    if(i) b.quad(a,d,e,bottom,night)
    a=d
    bottom=e
  }
}

function mast(b) {
  b.push(0,0,mastOffset)
  b.box(0,-5.513,0,.516,.145,.472,ironwork)
  b.box(0,-5.338,0,.302,.331,.291,night)
  b.rod([0,-5.222,0],[0,-2.41,0],.092,ironwork,8,.076,false)
  b.box(-.093,-3.058,0,.152,1.307,.438,night)
  b.box(-.103,-3.051,0,.122,1.19,.535,seal)
  b.box(-.071,-2.404,0,.232,.04,.396,pewter)
  b.box(.018,-3.054,0,.157,1.117,.328,ironwork)
  b.box(.098,-3.046,0,.025,.954,.256,night)
  for(const y of bands) hood(b,y)
  for(const d of [-1,1]) for(const y of [-2.491,-3.629]) {
    const z=d*.179
    b.quad([-.176,y-.02,z-.015],[-.176,y-.02,z+.023],[-.176,y+.019,z+.014],[-.176,y+.019,z-.023],pewter)
  }
  b.box(-.079,-4.166,0,.082,.401,.343,night)
  b.box(-.124,-4.166,0,.018,.353,.281,clip)
  b.box(-.134,-4.166,0,.014,.326,.25,iron(0x33303d))
  for(let i=0;i<3;i++) b.box(-.149,-4.096-i*.065,0,.016,.026,.153-i*.03,iron(0xd6c198))
  // Rear service ladder doubles as a rounded cage around the head.
  for(const d of [-1,1]) {
    const z=.208*d
    b.box(.358,-4.026,z,.053,3.036,.043,ironwork)
    const rail=[[.354,-2.511,z],[.308,-2.305,z],[.149,-2.206,z],[.007,-2.249,z],[-.062,-2.38,z]]
    for(let i=1;i<rail.length;i++) b.beam(rail[i-1],rail[i],.037,.042,ironwork)
    b.box(.182,-3.585,z,.398,.054,.047,ironwork)
    b.box(.182,-4.933,z,.398,.054,.047,ironwork)
    b.box(.356,-5.53,z,.146,.098,.121,pewter)
    b.box(.349,-4.934,z,.061,.183,.059,clip)
  }
  for(let i=0;i<10;i++) b.box(.36,-5.288+i*.305,0,.044,.036,.449,i%3===0?pewter:ironwork)
  b.box(.114,-4.592,.061,.043,1.514,.041,night)
  b.pop()
}

// Each signal protects a block in its own direction of travel. Only the
// little round lenses change. The steelwork stays in the shadow bake.
function lenses(ctx,trains,sites) {
  const lamps=new Batch()
  const colors=[[.174,1,.65],[1,.422,.096],[1,.088,.064]]
  const unlit=[.047,.049,.087]
  const states=[]
  for(const [x,side] of sites) {
    const cx=x-side*.256, cz=-42+mastOffset*side
    for(const y of bands) {
      const center=[cx,y,cz]
      let last
      for(let i=0;i<=8;i++) {
        const t=Math.PI*i/4
        const p=[cx,y+.099*Math.sin(t),cz+.099*Math.cos(t)]
        if(i) lamps.tri(center,last,p,{kind:'light',color:colors[0],glow:1.85})
        last=p
      }
    }
  }
  const obj=lamps.build(ctx,{dynamic:true,name:'El • signals'})
  const {color}=obj.geometry.attributes
  keep(color)
  const perLamp=color.count/(sites.length*3)
  const update=t=>{
    const traffic=trains?.(t)??[]
    let dirty=false
    for(let i=0;i<sites.length;i++) {
      const [x,side]=sites[i]
      let state=0
      for(const train of traffic) {
        if (train.direction!==side) continue
        const center=side*(train.x-x)
        if (center+train.w*.5<-2) continue
        const tail=center-train.w*.5
        state=Math.max(state,tail<56?2:tail<112?1:0)
      }
      if (states[i]===state) continue
      states[i]=state
      dirty=true
      for(let j=0;j<3;j++) {
        const lit=j===state
        const [r,g,b]=lit ? colors[j] : unlit
        const first=perLamp*(i*3+j)
        for(let k=0;k<perLamp;k++) {
          const hot=(k%3===0)
          const gain=lit ? (hot ? 1.48 : .68) : (hot ? .58 : .99)
          const gloss=k===5||k===7 ? .112 : 0
          color.setXYZ(first+k,r*gain+gloss,g*gain+gloss,b*gain+gloss)
        }
      }
    }
    if(dirty) color.needsUpdate=true
  }
  update(0)
  if(trains) ctx.tick(update)
}

function relay(b) {
  b.push(1.343,0,boxOffset)
  b.box(0,-5.449,0,.667,.248,.328,night)
  b.box(0,-4.921,0,.76,.994,.403,iron(0x6b747b))
  b.box(0,-4.448,0,.818,.089,.454,pewter)
  b.box(0,-4.914,-.199,.669,.826,.047,ironwork)
  b.box(0,-4.92,-.228,.634,.789,.033,iron(0x798491))
  b.box(-.257,-4.922,-.267,.033,.159,.055,night)
  for(let i=0;i<4;i++)
    b.box(.014,-5.092-i*.046,-.253,.341,.024,.028,ironwork)
  b.box(.459,-5.333,0,.038,.558,.037,seal)
  b.box(.411,-5.068,0,.094,.051,.044,seal)
  b.pop()
}

function distantSignal(b,p,atlas,x,side) {
  b.push(x,0,0,side>0?0:Math.PI)
  b.box(0,-3.86,mastOffset,.126,3.19,.128,ironwork)
  b.box(-.058,-3.058,mastOffset,.218,1.226,.386,night)
  b.box(1.343,-4.921,boxOffset,.726,.97,.38,iron(0x6b747b))
  b.pop()
  p.push(x+side*1.343,0,-42+boxOffset*side,side>0?0:Math.PI)
  p.quad([-.222,-4.857,-.253],[.222,-4.857,-.253],[.222,-4.67,-.253],[-.222,-4.67,-.253],iron(0xffffff),atlas.stripe)
  p.quad([-.33,-5.17,.21],[.33,-5.17,.21],[.33,-4.821,.21],[-.33,-4.821,.21],iron(0xffffff),atlas.panels[side>0?12:14])
  p.pop()
}

function downlight(b,x,z,warm,near) {
  const lens={color:warm?0xffbb7f:0xbde7e5,kind:'light',glow:-1.82}
  if(!near) {
    b.box(x,-9.293,z,.716,.346,.716,ironwork)
    b.quad([x-.334,-9.53,z-.334],[x+.334,-9.53,z-.334],[x+.334,-9.53,z+.334],[x-.334,-9.53,z+.334],lens)
    return
  }
  b.box(x,-9.133,z,.178,.274,.194,ironwork)
  b.rod([x,-9.25,z],[x,-9.438,z],.135,ironwork,8,.477,false)
  b.rod([x,-9.434,z],[x,-9.51,z],.482,pewter,8,.458,false)
  b.rod([x,-9.475,z],[x,-9.583,z],.373,lens,8,.211)
}

export function utility(b,near) {
  for(const x of [-14,3,21,38]) {
    downlight(b,x,-2.661,x===21||x===-14,near)
    downlight(b,x,2.661,x!==3,near)
  }
  for(const side of [-1,1]) {
    const z=6.365*side
    // A single rubber-covered cable bundle sags under the lower chord.
    for(const [left,right] of [[-44,-14],[-14,3],[3,21],[21,38]]) {
      let last
      for(let i=0;i<=6;i++) {
        const t=i/6, x=left+(right-left)*t
        const y=-8.319-(right-left)*.128*t*(1-t)
        const v=[x,y,z]
        if(i) b.quad(last,v,[x,y-.057,z],[last[0],last[1]-.057,z],night)
        last=v
      }
    }
    for(const d of [-1,1]) {
      const x=-29+d*11.92
      b.box(x,-7.777,z-.107*side,.316,.762,.344,ironwork)
      b.box(x,-7.533,z+.084*side,.238,.13,.083,{color:0xff5237,kind:'light',glow:1.44})
      b.box(x,-7.439,z+.11*side,.29,.052,.197,night)
    }
  }
}

export function signals(ctx,paint,atlas,trains,far,layout) {
  const sites=coreSites.slice()
  if (ctx.borough===true) for (let k=layout.first;k<layout.last;k++) {
    if (k>=-4 && k<=4) continue
    const jitter=5*Math.sin(k*10)
    sites.push([k*82-6+jitter,1],[k*82+34-jitter,-1])
  }
  if(ctx.borough===true) for(const S of stations) {
    for(let i=sites.length-1;i>=0;i--) if(Math.abs(sites[i][0]-S)<65)sites.splice(i,1)
    for(const sign of [-1,1]) {
      const x=S-sign*68
      if(!sites.some(([a,d])=>d===sign&&Math.abs(x-a)<20))sites.push([x,sign])
    }
  }
  const cages=new Batch()
  mast(cages)
  relay(cages)
  for (const [x,side] of sites) {
    distantSignal(far,paint,atlas,x,side)
    ctx.box(x,-3.85,-42+mastOffset*side,.821,3.332,.542)
    ctx.box(x+side*1.343,-4.957,-42+boxOffset*side,.837,1.113,.459)
  }
  for(let k=layout.first;k<layout.last;k++) for(const x of [-14,3,21,38])
    for (const z of [-44.661,-39.339]) ctx.box(x+k*82,-9.305,z,.66,.556,.66)
  lenses(ctx,trains,sites)
  return {sites,cages}
}
