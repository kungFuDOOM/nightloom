import { rose, buff, chalk, plinth, slate, green, blue, copper, brass, gold,
  milk, tile, inset, slash, heron, ring, both } from './relief.js'

const sidewalk=-19.05
const toe=2.32
const flight=18*.47, rest=1.8
const blanket={kind:'ceramic',color:0xb6aa90}
const wave={kind:'ceramic',color:0x43818a}

// In the long stairwell four panels trace an evening over the water.
// The dark ferry hulls and tiled crests lead the eye down to the landing.
function mural(d,side,k,mid,y,random) {
  d.push(side*toe,y,-mid,-side*Math.PI/2)
  const end=(flight+rest)*.5
  inset(d,0,4.274,.022,2*end-.27,6.16,green)
  inset(d,0,4.347,.036,2*end-.58,5.749,blanket)
  const bank=(x,width,h,z,c)=>inset(d,x,2.762+h*.5,z,width,h,c)
  ring(d,side*(k%2===0?1.94:2.641),5.11,.047,1.29,0,k%2===0?gold:rose,20)
  for (let left=-end+.31;left<end-.39;) {
    const width=Math.min(end-.3-left,.31+random()*.67)
    const h=random()*1.71+.32
    bank(left+width*.5,width,h,.058,random()>.44?tile:wave)
    if (h>1.48) bank(left+width*.37,width*.38,h+.26,.067,green)
    left+=width
  }
  for (let i=0;i<13;i++) {
    const x=-4.19+random()*8.34
    inset(d,x,2.807+random()*.521,.077,.045+random()*.315,.069,gold)
  }
  // Long tapering pieces with a glint along the curl.
  for (let i=-3;i<=3;i++) {
    const x=i*1.389, h=2.823+.147*Math.sin(1.76*i+side*k)
    d.tri([x-.68,h-.56,.089],[x+.67,h-.43,.089],[x+.43,h+.62,.089],green)
    slash(d,x-.72,h-.61,x+.42,h+.61,.098,.096,chalk,.049)
  }
  inset(d,0,2.135,.107,2*end-.603,.447,wave)
  for (let i=0;i<3;i++) {
    const size=.51+.26*i
    heron(d,(i-1)*2.061,5.559-.282*i,.114,size,side,i===2?copper:green,brass)
  }
  for (let i=-4;i<=4;i++) inset(d,i*.962,5.113,.146,.018,4.15,{...green,ao:1.33})
  for (let i=0;i<3;i++) inset(d,0,4.331+i*.949,.158,2*end-.621,.016,tile)
  d.pop()
}

function balustrade(d,side,start,end,top,low) {
  const x=side*toe
  const band=(o,a,h,c)=>{
    d.quad([x-side*o,top+a,-start],[x-side*o,low+a,-end],
      [x-side*o,low+a+h,-end],[x-side*o,top+a+h,-start],c)
  }
  band(.068,-.18,2.121,green)
  band(.096,.297,1.317,tile)
  band(.119,.447,.896,wave)
  band(.131,1.439,.069,brass)
  band(.142,1.664,.182,brass)
  band(.163,1.766,.074,chalk)
  band(.133,.096,.121,slate)
  const rail=x-side*.107
  d.beam([rail,top+1.011,-start],[rail,low+1.011,-end],.098,.117,brass)
  d.beam([rail,top+1.071,-start],[rail,low+1.071,-end],.119,.048,
    {kind:'wood',color:0xba674c})
  const n=Math.ceil((end-start)/1.7)
  for (let j=0;j<n;j++) {
    const f=(j+.5)/n, t=start+(end-start)*f, y=top+(low-top)*f
    d.box(rail+side*.033,y+.911,-t,.143,.14,.09,green)
  }
}

function lantern({b,d,light},side,t,y,long) {
  const x=side*toe
  const h=-2.32-y
  d.box(x-side*.049,y+h/2,-t,.127,h,.401,green)
  d.box(x-side*.118,y+h/2,-t,.08,h,.114,brass)
  d.box(x-side*.179,y+2.621,-t,.319,1.228,.51,blue)
  b.box(x-side*.315,y+2.676,-t,.106,.959,.293,milk)
  d.box(x-side*.259,y+3.245,-t,.381,.224,.581,copper)
  d.box(x-side*.241,y+1.964,-t,.413,.181,.588,brass)
  if (long) light(x-side*.759,y+2.65,t,7.92,0xffba77,.862)
}

// Centre the collision ramp in the tread profile. Its slope stays below
// 0.35, the landings are truly flat and both edges meet the next walk.
export function walk(site,length,random) {
  const {b,d,grade,solid,place}=site
  const high=grade(0)+1.42, drop=(high-sidewalk)/4
  for (let k=0;k<=4;k++) {
    const y=high-k*drop
    const start=(flight+rest)*k, end=k===4?length:start+rest
    // The foot solver tests the flat slab with the whole sole but the
    // incline on its centreline. Tuck the lip back one sole radius.
    b.box(0,y-.117,-(start+end)/2,toe*2,.234,end-start+.005,slate)
    const lip=k===4?0:.347
    solid(0,y-.117,(start+end-lip)/2,toe*2,.234,end-start-lip+.003,false)
    if (lip) solid(0,y-.294,end-lip*.5,toe*2,.15,lip,false)
    for (const side of both) {
      balustrade(d,side,start,end,y,y)
      lantern(site,side,start+.691,y,k%2===0?side===1:side===-1)
      for (let i=0;i<5;i++) d.quad(
        [side*.23,y+.014,-start-i*.302],[side*1.922,y+.014,-start-i*.302],
        [side*1.922,y+.014,-start-i*.302-.051],[side*.23,y+.014,-start-i*.302-.051],brass)
    }
    if (k===4) break
    const low=y-drop, slab=.28
    solid(0,(y+low-slab)*.5,end+flight/2,2*toe,slab,flight+.003,false,drop/flight)
    // The service passage sees a continuous soffit under the treads.
    // Use the same vertical thickness as the sloping collision surface.
    b.quad([-toe,y-slab,-end],[-toe,low-slab,-end-flight],
      [toe,low-slab,-end-flight],[toe,y-slab,-end],slate)
    b.quad([-toe,low-slab,-end-flight],[toe,low-slab,-end-flight],
      [toe,low-.23,-end-flight],[-toe,low-.23,-end-flight],plinth)
    b.box(0,y-.299,-end+lip*.5,2*toe,.14,lip,green)
    for (let j=0;j<18;j++) {
      const a=end+j*.47, c=a+.47, h=y-(j+.5)*drop/18
      const face=(u,l,q)=>[u,h+l,-q]
      b.quad(face(-toe,0,a),face(toe,0,a),face(toe,0,c),face(-toe,0,c),
        j%5===1?rose:buff)
      b.quad(face(-toe,-drop/18,c),face(toe,-drop/18,c),face(toe,0,c),face(-toe,0,c),plinth)
      d.quad(face(-toe,.009,c-.093),face(toe,.009,c-.093),
        face(toe,.009,c-.018),face(-toe,.009,c-.018),brass)
      for (const side of both) {
        const x=side*2.075
        d.quad(face(x,.017,c-.094),face(x-side*.563,.017,c-.094),
          face(x-side*.563,.017,c-.038),face(x,.017,c-.038),chalk)
      }
    }
    for (const side of both) {
      mural(d,side,k,end+flight*.5,(y+low)*.5,random)
      balustrade(d,side,end,end+flight,y,low)
    }
    if (k%2===0) {
      const q=start+1.121
      place(0,-2.512,q,4.718,.612,.52,copper)
      d.box(0,-2.795,-q,4.718,.129,.941,brass)
      d.box(0,-2.944,-q,1.889,.212,.387,milk)
    }
  }
}
