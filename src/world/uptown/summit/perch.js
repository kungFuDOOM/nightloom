import { Matrix4 } from 'three'
import { plate } from './plate.js'
import { around, capFace, mould, panel } from './trim.js'

const steel=(color,glow=0)=>({color,kind:'iron',glow})
const brass=steel(0xc48656), copper=steel(0x955348), worn=steel(0xbd6958)
const ivory=steel(0xd0b397), dark=steel(0x262940), blue=steel(0x425065)
const red=steel(0xff422a,1.73), coral=steel(0xf53c27,1.23), gold=steel(0xffbc72,-1.28)
const paint={kind:'paint',color:0x943e51}
const oct=(h,y,style)=>[h,h*Math.SQRT2,y,style]

// One continuous climbing face up to the plate. The narrow collars are
// flush with it so a high-speed approach from below can run right through.
const radius=1.095
export const mastScale=radius/2.05
export const upperMast=[430,460,radius,radius*Math.SQRT2]
const section=new Matrix4().makeScale(mastScale,1,mastScale)

function steelwork(draw) {
  draw(Infinity,b=>{
    mould(b,[
      oct(2,430),oct(2.023,430.314,brass),oct(1.989,430.997,copper),
      oct(1.933,444.931,paint),oct(2.052,445.295,copper),oct(2.046,445.653,dark),
      oct(2.059,445.834,brass),oct(1.988,446,worn),oct(1.973,446.48,brass),
      oct(1.943,458.64,dark),oct(1.994,458.816,copper),
      oct(2.013,459.152,brass),
      oct(2.051,459.404,dark),oct(2.047,459.52,copper),
      oct(2.052,459.734,red),oct(2.067,459.811,copper),
      oct(2.051,459.924,dark),oct(2.049,459.986,brass),
      oct(2.024,460,ivory),oct(1.98,460,brass),oct(1.976,459.969,dark)
    ])
    capFace(b,1.976,1.976*Math.SQRT2,459.969,blue)
  })
  draw(277,b=>{
    for(const diag of [false,true])around(b,()=>{
      panel(b,-.522,430.808,.522,444.956,2.011,blue)
      panel(b,-.334,431.008,.334,444.846,2.029,dark)
      panel(b,-.539,446.64,.539,458.588,1.991,paint)
      panel(b,-.316,446.836,.316,458.312,2.013,blue)
      for(const s of [-1,1]){
        const x=s*.628
        b.quad([x-.048,430.072,2.079],[x+.048,430.072,2.079],
          [x+.048,445.137,2.035],[x-.048,445.137,2.035],ivory)
        panel(b,x-.064,446.058,x+.064,458.733,2.023,brass)
        const a=s*.625
        panel(b,a-.216,459.501,a+.218,459.775,2.063,dark)
        panel(b,a-.105,459.48,a+.107,459.827,2.076,copper)
      }
      panel(b,-.403,459.553,.403,459.713,2.072,coral)
      panel(b,-.27,445.348,.27,445.508,2.076,gold)
    },0,diag)
  })
  draw(79,b=>{
    for(const diag of [false,true])around(b,()=>{
      for(let j=0;j<9;j++){
        const x=(j-4)*.089
        panel(b,x-.016,459.514,x+.016,459.736,2.079,red)
      }
      for(let j=0;j<16;j++){
        const z=2.019-j*.001
        panel(b,-.364,457.652+j*.063,.364,457.678+j*.063,z+.021,blue)
      }
      for(const s of [-1,1]){
        panel(b,s*.456-.032,459.444,s*.456+.032,459.843,2.078,brass)
        b.rod([s*.628,459.603,2.074],[s*.628,459.603,2.113],.056,ivory,6)
      }
    },0,diag)
  })
}

// The flush inspection plate and all its fittings stop at y=460. The
// rim is continuous all the way round, even above the maintenance ladder.
export function perch(kit,drawWorld,x,z){
  perchParts(drawWorld,paint=>{
    kit.layer('hatch',{map:plate(),shadow:false})
    kit.draw(115,paint,'hatch')
  },x,z)
}

// The same mast top and plate through any batches: drawWorld(range,fn)
// draws about the mast's axis, face(fn) draws the plate's painted top face
// in place, for a layer that carries plate() as its map.
export const perchTop=460
export function perchParts(drawWorld,face,x,z){
  // Close the shoulder where the mast steps down to the inspection plate.
  drawWorld(Infinity,b=>mould(b,[oct(2,430),oct(2*mastScale,430,brass)]))
  const draw=(range,paint)=>drawWorld(range,b=>{
    b.push(section)
    paint(b)
    b.pop()
  })
  steelwork(draw)
  const height=perchTop
  const surface={kind:'iron',color:0xf5e7e4}
  face(b=>{
    const corner=i=>{
      const a=(i-.5)*Math.PI/4,r=1.978/Math.cos(Math.PI/8)
      return [Math.sin(a)*r,0,Math.cos(a)*r]
    }
    const uv=v=>[.5+v[0]*.25,.5-v[2]*.25]
    b.push(x,height-.006,z).push(section)
    for(let i=0;i<8;i++){
      const u=corner(i),v=corner(i+1)
      b.tri([0,0,0],u,v,surface,[[.5,.5],uv(u),uv(v)])
    }
    b.pop()
    b.pop()
  })
  draw(48,b=>{
    b.push(0,height,0)
    for(const diag of [true,false])around(b,()=>{
      for(const s of [-1,1]){
        b.rod([s*.591,-.011,1.656],[s*.591,0,1.656],.028,ivory,6,.023)
      }
      b.box(0,-.006,1.95,1.531,.012,.022,dark)
      if(!diag) {
        b.box(0,-.003,1.864,.704,.006,.023,brass)
        b.box(0,-.004,1.918,.294,.008,.042,gold)
      }
    },0,diag)
    for(let j=0;j<16;j++){
      b.push(0,0,0,j*Math.PI/8)
      b.rod([0,-.009,1.048],[0,-.002,1.048],.034,j%3?brass:ivory,6,.028)
      b.box(0,-.001,1.048,.029,.002,.007,dark,j*.72)
      b.pop()
    }
    for(const s of [-1,1]) {
      b.box(s*.662,-.004,0,.042,.008,.302,ivory)
      for(const a of [-1,1]){
        b.box(s*.662,-.005,a*.154,.083,.008,.047,copper)
        b.box(s*.662,-.003,a*.155,.072,.006,.014,brass)
      }
      b.box(s*.266,-.005,-.968,.224,.009,.092,dark)
      b.rod([s*.266-.104,-.031,-.969],[s*.266+.104,-.031,-.969],.031,worn,8)
    }
    b.pop()
  })
}
