import {metal,ink,iron,alloy,pewter,brass,copper,lamp,sides,floor,flat,sill,coping,fold} from './metal.js'

const nacre=metal(0xe3aa83,-1.25)
const teal=metal(0x355665)
const brown=metal(0x7c5050)
const signal={kind:'light',color:0xff3933,glow:2.75}

const masts=[[1.52,-2.4,16.04,.227],[-2.37,1.21,9.45,.151]]
const fins=Array.from({length:5},(_,i)=>[-2.36+i*.73,2.75-i*.98,4.6+i*1.57])

// Follow each tapered screen up to the folded tip. The supporting masts
// stand separately, with a clear path between their feet and the parapet.
export function beaconSolids(ctx,top) {
  for(const [x,z,h,r] of masts) ctx.disc(265+x,top+h/2,372+z,r,h)
  for(const [x,z,h] of fins) {
    ctx.disc(265+x+.149,top+.265*h,372+z-.04,.435,.53*h)
    ctx.disc(265+x+.411,top+.758*h,372+z-.162,.222,.454*h)
  }
}

// The head house is also a lantern. An off-axis spine of folded bronze
// screens shelters the aerials, rising clear of the roof walk on all sides.
function beacon(b,top) {
  b.push(265,top,372)
  const fire=(x,z,h,rad)=>{
    b.rod([x,0,z],[x,h,z],rad,alloy,5,.065)
    b.box(x,h,z,.19,.326,.19,signal)
  }
  for(const mast of masts) fire(...mast)
  for(const [i,[x,z,h]] of fins.entries()) {
    const p=[x-.12,0,z+.7],q=[x+.78,0,z-.56],r=[x-.52,0,z-.19]
    const s=[x+.315,h-.91,z+.12],t=[x+.683,h,z-.407]
    b.quad(p,q,t,s,i%2 ? nacre : copper)
    b.tri(q,r,t,brown)
    b.quad(r,p,s,t,i%2 ? brass : teal)
  }
  b.pop()
}

function plant(b,top) {
  b.push(265,top,372)
  for(const [x,z,h] of masts) {
    const side=Math.sign(x)
    b.rod([x,0,z],[x,1.39,z],.288,teal,8,.236)
    for(const y of [1.4,h-.62]) b.box(x,y,z,.46,.085,.46,brass)
    for(const j of [-1,1]) {
      b.beam([x,h-6.1,z],[x+side*.72,.29,z+j*.77],.038,.038,pewter)
      b.box(x+side*.72,.16,z+j*.77,.34,.32,.34,teal)
    }
    b.beam([x,h-2.4,z],[x+side*.52,h-2.4,z],.083,.084,iron)
    b.box(x+side*.52,h-2.4,z,.194,1.43,.21,alloy)
  }
  // All five fins bolt to one folded steel curb. The copper strip runs
  // down the outside of the curb and across the roof to the mast bases.
  b.push(-.76,0,.78,.931)
  b.box(0,.161,0,6.51,.32,1.408,iron)
  b.box(0,.327,0,6.56,.083,1.46,pewter)
  b.box(0,.146,.711,6.43,.056,.047,brass)
  for(let j=-2;j<=2;j++) for(const side of [-1,1]) {
    b.box(j*1.22,.397,side*.523,.43,.072,.221,darkBracket)
    b.rod([j*1.22,.413,side*.523],[j*1.22,.481,side*.523],.058,alloy,6)
  }
  b.pop()
  b.pop()
}

const darkBracket=metal(0x455368)

function hatch(b,top) {
  b.push(265,top,372)
  for(let i=-4;i<=4;i++) floor(b,-5.9,5.9,1.19*i-.021,1.19*i+.021,.047,ink)
  for(const s of [-1,1]) {
    floor(b,s*3.43-.025,s*3.43+.025,-5.778,5.778,.057,brown)
    b.box(0,.114,s*5.84,11.78,.13,.166,pewter)
    b.box(s*5.89,.114,0,.16,.131,11.733,pewter)
  }
  b.box(2.46,.11,-2.367,1.852,.063,.07,brass)
  b.box(3.358,.11,.093,.071,.063,4.991,brass)
  for(let j=-2;j<=2;j++) b.box(3.358,.089,j*1.069,.18,.103,.108,ink)
  b.push(2.33,0,2.421)
  floor(b,-.952,.952,-1.19,1.19,.071,ink)
  b.box(0,.127,0,1.614,.174,2.016,darkBracket)
  b.box(0,.232,0,1.669,.074,2.052,teal)
  for(let j=-3;j<=3;j++) b.box(0,.264,j*.234,1.303,.031,.063,iron)
  for(const s of [-1,1]) {
    b.box(.767,.272,s*.623,.293,.089,.171,ink)
    b.box(.784,.32,s*.623,.172,.041,.126,brass)
    b.box(-.623,.316,s*.159,.079,.089,.076,brass)
    b.box(.054,.274,s*.907,1.18,.018,.057,brown)
  }
  b.box(-.623,.38,0,.079,.057,.392,copper)
  flat(b,-.641,.611,.123,.166,1.021,ink)
  b.pop()
  b.pop()
}

function entrance(b,y) {
  for(const j of [-1,1]) {
    const x=j*.521
    flat(b,x-.486,x+.486,y+.014,y+2.6,.339,teal)
    flat(b,x-.279,x+.279,y+1.67,y+2.41,.37,ink)
    flat(b,x-.229,x+.229,y+1.72,y+2.36,.381,metal(0x3e7786,-.59))
    b.box(j*.157,y+1.186,.427,.067,.72,.067,copper)
    flat(b,x-.451,x+.451,y+.034,y+.24,.38,brown)
  }
  sill(b,-1.26,1.26,y+2.85,.16,.54,brass)
  flat(b,-.86,.86,y+2.587,y+2.657,.37,lamp)
}

export function crown(kit,lantern) {
  const [x0,x1,z0,z1,y0,y1]=lantern
  kit.draw(Infinity,b=>{
    b.box(265,(y0+y1)/2,372,x1-x0,y1-y0,z1-z0,ink)
    floor(b,x0-.17,x1+.17,z0-.17,z1+.17,y1+.032,iron)
    beacon(b,y1)
  })
  kit.draw(134,b=>plant(b,y1))
  kit.draw(89,b=>hatch(b,y1))
  kit.ctx.contact(267.33,y1+.048,374.421,1.536,1.41,.51)
  kit.ctx.contact(264.24,y1+.048,372.78,4.86,1.437,.59,.931)
  for(const [i,f] of sides(lantern).entries()) {
    const l=-f.width/2,r=-l
    kit.face(f,Infinity,b=>{
      flat(b,l,r,y1-2.64,y1-.51,.093,nacre)
      coping(b,r,y1,.387,.244,brass,copper)
    })
    kit.face(f,268,b=>{
      for(let j=l;j<=r;j++) fold(b,j,y0+.23,j,y1-.28,.41,.29,brown,pewter,.071)
      flat(b,l,r,y1-.66,y1-.52,.17,lamp)
      sill(b,l,r,y1-2.69,.23,.251,teal)
      sill(b,l,r,y0+.33,.33,.19,ink,iron)
      if(i===0) flat(b,-1.18,1.18,y0,y0+2.78,.31,ink)
    })
    kit.face(f,104,b=>{
      for(let j=0;j<15;j++) {
        const y=y0+.48+j*.298
        flat(b,l,r,y,y+.129,.138,j%5 ? iron : teal)
      }
      for(let j=l+.5;j<r;j+=2) {
        const y=y1-3.12
        flat(b,j-.261,j+.261,y,y+.093,.189,nacre)
      }
      if(i===0) entrance(b,y0)
    })
  }
}
