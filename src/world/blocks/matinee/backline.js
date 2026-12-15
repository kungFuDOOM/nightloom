import {rng} from '../../batch.js'
import {sides,brass,bronze,teal,ruby,ink,panel,frame} from './joinery.js'

const steel={kind:'zinc',color:0xa7a2a4}
const bright={kind:'paper',color:0xfff4be,glow:.31}
const black={kind:'iron',color:0x151126,ao:.64}
const cord={kind:'iron',color:0x302133}
const maroon={kind:'paint',color:0xac3644}
const pine={kind:'wood',color:0xb47654}
const opal={kind:'light',color:0xffbe6a,glow:-2.21}

// A small broadcast cabinet and a wheeled trunk of records beside the booth.
// The cases face the centre of the floor. Their lids are level landings.
const stacks=[
  [100.37,129.58,.921,.872,.952,1.86],
  [102.35,129.18,.377,1.391,.809,1.126]
]

export function backline(ctx,sy){
  for(const [x,z,yaw,w,d,h] of stacks) {
    ctx?.solid(x,sy+h*.5,z,w,h,d,{tag:'freight',grip:false,yaw})
    ctx?.contact?.(x,sy,z,w+.242,d+.27,.79,yaw)
  }
  ctx?.light?.(102.02,sy+1.263,130.375,4.27,0xff9539,.87)
}

// Bent aluminium angles, recessed catches and a taped contents label.
function casework(b,w,h,d,paint){
  b.box(0,h*.5,0,w,h,d,paint)
  for (const x of [-.5,.5])for (const z of [-.5,.5]){
    b.box(x*w,h*.5,z*d,.038,h,.038,steel)
    for(const y of [.05,h-.05]){
      b.box(x*w,y,z*d,.069,.082,.063,bronze)
      b.box(x*(w-.057),y,z*(d+.008),.099,.063,.032,steel)
    }
  }
  for(const y of [.018,h-.147,h-.015]) {
    b.box(0,y,0,w+.03,.028,d+.03,steel)
  }
  for(const s of sides){
    const u=s*w*.268
    b.box(u,h-.172,d*.5,.131,.137,.052,ink)
    b.box(u,h-.172,d*.5+.025,.106,.119,.019,steel)
    b.box(u,h-.183,d*.5+.035,.063,.077,.02,black)
    b.box(u,h-.147,d*.5+.054,.054,.028,.021,brass)
    b.box(s*w*.5,.409*h,0,.027,.116,.226,ink)
    b.box(s*(w*.5+.018),.41*h,0,.031,.04,.186,steel)
  }
  panel(b,.22*w,.14,.186,.082,d*.5+.009,bright)
  for(let i=0;i<5;i++)panel(b,.22*w+.021*i-.055,.15,.009,.06,d*.5+.013,ink)
}

function trolley(b,paper,label){
  const roll=rng(361)
  const [,,,w,d]=stacks[1]
  for(const s of sides)for(const m of sides) {
    const x=.58*s,z=.287*m
    b.rod([x-.035,.082,z],[x+.031,.082,z],.08,black,8)
    b.rod([x-.043,.082,z],[x+.041,.082,z],.024,steel,7)
    b.box(x,.159,z-.047,.108,.068,.122,ink)
  }
  b.push(0,.189)
  paper.push(0,.189)
  casework(b,w,.588,d,teal)
  label('club',-.274,.13,.484,.088,d/2+.008,.14)
  label('stub',-.021,.192,.155,.095,d/2+.012,.33)
  // Each crate sits on the lid. The front slat covers the lower part of
  // a sleeve, including the bottom of the print.
  for(let i=0;i<3;i++){
    const x=.421*(i-1)
    for(const mesh of [b,paper])mesh.push(0,.588,0,.03*(1-i))
    b.box(x,.107,0,.381,.214,.527,i===2?maroon:pine)
    for(const k of [-1,1]){
      b.box(x,.044,k*.265,.401,.088,.028,i===2?ruby:bronze)
      b.box(x,.203,k*.265,.401,.044,.028,i===2?ruby:pine)
      b.box(x,.139,k*.267,.169,.043,.021,ink)
      for(const s of sides)b.box(x+.168*s,.112,k*.264,.032,.224,.033,ink)
    }
    const spines=[ink,maroon,teal,black,bright,ruby]
    for(let j=0;j<17;j++){
      const h=.307+roll()*.04
      const finish=spines[(roll()*spines.length)|0]
      b.box(x,.003+h/2,(j-8)*.028,.321,h,.027,finish)
      if(j===16)label(['ruby','single','ballet'][i],x,.007,.303,h-.011,.24,.28)
      if(j===3||j===11){
        const z=.028*(j-8)+.013
        b.box(x+.076,h-.018,z,.123,.119,.009,bright)
        for(let n=0;n<=i;n++)panel(b,x+.042+.021*n,h+.009,.013,.017,z+.006,ink)
      }
    }
    b.pop()
    paper.pop()
  }
  b.pop()
  paper.pop()
}

function loudspeaker(b,paper,label){
  const [,,,w,d]=stacks[0]
  casework(b,w,.615,d,ruby)
  label('stage',-.13,.134,.414,.087,d*.5+.008,.294)
  for(const s of sides)for(const m of sides)b.box(s*.342,.627,m*.329,.083,.031,.087,black)
  b.box(0,1.253,0,.846,1.23,.801,black)
  b.push(0,.655,.402)
  paper.push(0,.655,.402)
  frame(b,0,0,.817,1.17,[[0,0],[.031,.061,bronze],[.047,.025,ruby]])
  label('monitor',0,.045,.685,1.086,.019,.28)
  for(let j=0;j<12;j++)panel(b,0,.131+j*.085,.689,.007,.049,black)
  for(const s of sides){
    b.box(s*.38,.574,.054,.021,.982,.015,steel)
    b.box(s*.353,.092,.069,.076,.023,.022,s===-1?opal:ink)
  }
  paper.pop()
  b.pop()
  // The last two feet of the spare lead are looped onto the carrying handle.
  for(let k=0;k<3;k++){
    const line=[]
    for(let j=0;j<=15;j++)line.push([.436+.015*k,1.13+(.23+.008*k)*Math.cos(j*2*Math.PI/15),.138*Math.sin(j*2*Math.PI/15)])
    b.line(line,.012,cord)
  }
  b.box(.459,1.367,0,.08,.082,.166,steel)
  b.box(.456,1.26,0,.061,.063,.063,brass)
}

export function equipment(b,paper,label,sy){
  for(const [i,[x,z,a]] of stacks.entries()){
    for(const mesh of [b,paper])mesh.push(x,sy,z,a)
    if(i)trolley(b,paper,label)
    else loudspeaker(b,paper,label)
    for(const mesh of [b,paper])mesh.pop()
  }
  // A feeder runs out from the studio and under two strips of gaffer tape.
  b.push(100.5,sy,131.)
  b.line([[0,.306,.05],[0,.074,.017],[.138,.026,-.037],[.539,.026,-.137],[.76,.026,-.37],
    [.733,.026,-.558],[.624,.026,-.703],[.209,.026,-.901]],.021,cord)
  for(const k of [.284,.41])b.box(k,.047,-.087,.072,.013,.214,black,.179)
  b.pop()
}
