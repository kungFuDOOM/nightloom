import {rng} from '../../batch.js'

const sides=[-1,1]
const ink={kind:'iron',color:0x282333,ao:.6}
const frame={kind:'iron',color:0x484355}
const flash={kind:'zinc',color:0xe1bf9b}
const tin={kind:'zinc',color:0x979390}
const oxide={kind:'iron',color:0xa34e38}
const bone={kind:'paint',color:0xe9cfaa}
const copper={kind:'zinc',color:0xad6650}

function face(b,x,y,z,w,h,c) {
  const l=x-w*.5,r=x+w*.5
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],c)
}

function flat(b,x,y,z,w,d,c) {
  const l=x-w*.5,r=x+w*.5
  b.quad([l,y,z+d*.5],[r,y,z+d*.5],[r,y,z-d*.5],[l,y,z-d*.5],c)
}

// The underside of each rolled hood covers the open top of its case.
// The skirt and expansion joint share walls with the case and roof.
function walls(b,w,d,lo,hi,metal) {
  for(const s of sides) {
    b.push(0,0,0,s===1?0:Math.PI)
    face(b,0,lo,d*.5,w,hi-lo,metal)
    const a=w*.5,z=d*.5
    b.quad([a,lo,z],[a,lo,-z],[a,hi,-z],[a,hi,z],metal)
    b.pop()
  }
}

function cabinet(b,x,y,w,d,casing,lid) {
  const a=w*.5+.038,z=d*.5+.044,h=y-.086
  b.push(x)
  walls(b,w,d,.321,h,casing)
  flat(b,0,.321,0,w,-d,frame)
  flat(b,0,h,0,a*2,-z*2,frame)
  flat(b,0,y,0,a*2-.074,2*z-.13,lid)
  for(const s of sides) {
    b.push(0,0,0,s===1?0:Math.PI)
    b.quad([-a,h,z],[a,h,z],[a-.037,y,z-.065],[-a+.037,y,z-.065],lid)
    b.quad([a,h,z],[a,h,-z],[a-.037,y,-z+.065],[a-.037,y,z-.065],tin)
    b.pop()
  }
  b.pop()
}

// Lift the leading edges out of a dark plenum. An interrupted highlight
// on a single vane keeps the banks from becoming a sheet of pinstripes.
function intake(b,x,y,w,h,count,metal) {
  const l=x-w*.5,r=x+w*.5,step=(h-.044)/count
  face(b,x,y,.006,w+.058,h,ink)
  for(let j=0;j<count;j++){
    const t=y+.03+j*step
    b.quad([l,t,.052],[r,t,.052],[r,t+step*.42,.008],[l,t+step*.42,.008],
      {...metal,ao:j===0 ? .64 : j===count-1 ? .69 : .83})
    if(j===count-2)face(b,x-.19*w,t-.008,.053,.46*w,.014,flash)
  }
  if(w>1.21)face(b,x+w*.132,y-.008,.058,.046,h+.026,frame)
  face(b,x,y-.018,.021,w+.086,.022,tin)
}

// Lettered wing on a chipped enamel badge.
function wing(b,x,y,size) {
  const p=(u,v,z=.025)=>[x+(u+v*.21)*size,y+v*size,z]
  const swash=(l,r,bottom,top,label,z)=>b.quad(
    p(l,bottom,z),p(r,bottom,z),p(r,top,z),p(l,top,z),label)
  swash(-2.14,1.55,-.76,.77,ink,.015)
  swash(-2.08,1.51,-.57,.76,oxide,.02)
  for(let j=0;j<3;j++)swash(-2.69+j*.33,-.84,.32-j*.28,.48-j*.28,bone)
  swash(-.72,-.47,-.38,.54,bone)
  b.quad(p(-.47,.07),p(-.21,.07),p(.26,.54),p(-.06,.54),bone)
  b.quad(p(-.08,-.38),p(.25,-.38),p(-.21,.07),p(-.47,.07),bone)
  swash(.37,1.23,.33,.54,bone)
  b.quad(p(.53,-.38),p(.83,-.38),p(1.23,.33),p(.95,.33),bone)
  b.tri(p(-1.95,-.47,.028),p(-1.71,-.21,.028),p(-1.22,.73,.028),frame)
}

function stains(b,u,x,y,z) {
  for(let i=0;i<4;i++) {
    const a=x-.038+u()*.052,depth=z+i*.001
    b.tri([a+.006,y-.042-.319*u()**2,depth],
      [a+.008+.019*u(),y,depth],[a,y,depth],i%2?copper:frame)
  }
  face(b,x,y-.048,z+.006,.073,.064,ink)
  face(b,x-.006,y-.034,z+.009,.039,.032,tin)
}

function door(b,x,y,w,h,casework,u,badge) {
  face(b,x,y,.008,w,h,frame)
  face(b,x,y+.026,.011,w-.046,h-.044,{...casework,ao:1.15})
  const a=x+.32*w,top=y+h
  face(b,x,top-.202,.018,w-.047,.117,oxide)
  face(b,x,top-.238,.019,w-.047,.022,bone)
  if(badge) {
    face(b,a,y+.21*h,.026,.088,.216,ink)
    face(b,a-.01,y+.21*h+.03,.047,.056,.154,tin)
    for(const t of [.18,.62])face(b,x-w*.5,y+t*h,.036,.053,.122,tin)
    wing(b,x,y+h*.43,Math.min(.149*w,.16*h))
  } else {
    for(let j=0;j<3;j++)face(b,x,y+.159+j*.069,.02,w*.661,.036,frame)
  }
  const chip=x-w*(.19+u()*.17)
  b.tri([chip,top-.27,.025],[chip+.028,top-.053,.025],[chip-.013,top-.133,.025],casework)
  b.tri([chip+.048,top-.163,.025],[chip+.074,top-.09,.025],[chip+.039,top-.12,.025],tin)
  stains(b,u,a,top-.037,.021)
}

function tag(b,x,y) {
  face(b,x,y,.023,.379,.151,bone)
  b.tri([x-.169,y+.027,.028],[x-.05,y+.027,.028],[x-.111,y+.134,.028],oxide)
  face(b,x-.11,y+.061,.032,.013,.034,ink)
  face(b,x-.11,y+.038,.032,.013,.013,ink)
  for(const t of [0,1,2])face(b,x+.066,y+.032+.04*t,.028,t===1 ? .128 : .185,.017,frame)
  face(b,x+.27,y+.029,.023,.121,.073,ink)
  face(b,x+.27,y+.048,.029,.089,.036,{color:0xff9048,glow:-.78})
}

// The enamel strip records the bay number in short stencil strokes.
function bayNumber(b,x,y,variant,finish) {
  face(b,x,y,.018,.269,.153,frame)
  for(const s of sides) {
    const a=x+s*.056
    if((s===-1?finish:variant)%2) {
      face(b,a,y+.105,.024,.084,.024,bone)
      b.quad([a-.032,y+.025,.024],[a,y+.025,.024],[a+.042,y+.105,.024],[a+.01,y+.105,.024],bone)
    } else {
      face(b,a+.009,y+.025,.024,.031,.104,bone)
      b.tri([a-.037,y+.096,.024],[a-.0065,y+.096,.024],[a-.0065,y+.129,.024],bone)
    }
  }
  face(b,x+.198,y+.022,.018,.089,.106,ink)
  face(b,x+.198,y+.043,.027,.052,.06,{color:0xff763e,glow:-.83})
}

function rotor(b,x,y,r,angle) {
  b.push(x,y,0,angle)
  const point=(a,radius,h)=>[r*radius*Math.sin(a),h,r*radius*Math.cos(a)]
  const n=12,step=Math.PI*2/n
  for(let i=0;i<n;i++) {
    const a=i*step
    b.quad(point(a,1,.001),point(a+step,1,.001),point(a+step,.88,.057),point(a,.88,.057),
      i===2||i===11?flash:i===5?copper:tin)
    if(i>0&&i<n-1)b.tri(point(0,.88,.057),point(a,.88,.057),point(a+step,.88,.057),ink)
  }
  for(let i=0;i<5;i++) {
    const a=i*Math.PI*.4
    b.quad(point(a,.12,.063),point(a+.36,.801,.061),point(a+1.06,.72,.061),
      point(a+.89,.15,.063),frame)
  }
  for(let i=1;i<5;i++)
    b.tri(point(0,.17,.066),point(2*i*step,.17,.066),point((2*i+2)*step,.17,.066),oxide)
  for(let i=-2;i<=2;i++) {
    const x=i*r*.312
    flat(b,x,.069,0,.028,Math.sqrt(r*r*.79-x*x)*2,tin)
  }
  for(const s of sides)flat(b,0,.073,s*.324*r,r*1.728,.034,frame)
  b.pop()
}

// A cross break in the sheet sheds water. The ridge has been worn down
// to bare zinc on one side by hands reaching for the catch.
function hatch(b,x,y,w,d,lid) {
  const l=x-w*.5,r=x+w*.5,z=d*.5
  flat(b,x,y+.007,0,w+.047,d+.048,frame)
  const corners=[[l,y+.014,z],[r,y+.014,z],[r,y+.014,-z],[l,y+.014,-z]]
  for(let j=0;j<4;j++)
    b.tri(corners[j],corners[(j+1)%4],[x,y+.079,0],{...lid,ao:[.83,.66,.98,.87][j]})
  b.tri([l,y+.019,z],[x,y+.084,0],[l,y+.021,z-.087],tin)
  for(const s of sides)flat(b,x+s*w*.33,y+.029,-z,.173,.065,tin)
  flat(b,x,y+.031,z-.085,.342,.095,ink)
  flat(b,x,y+.038,z-.056,.284,.044,tin)
}

export function machinery(b,w,d,h,variant,finish,fine,id) {
  const twin=variant===2||variant===5, single=variant===0||variant===3
  const casing={kind:'paint',color:[0x437877,0x945c50,0x516d82,0x997a60][finish]}
  const lid={kind:'zinc',color:[0x74868b,0x987975,0x728098,0x938476][finish]}
  const x=w*.5,z=d*.5,y=h+(twin ? .315 : .263)
  const width=twin ? w*.444 : w
  walls(b,w-.198,d-.175,0,.321,ink)
  if(twin) {
    flat(b,0,.719,0,.112*w,d,frame)
    for(const s of sides) {
      b.push(0,0,0,s===1?0:Math.PI)
      face(b,0,.321,z,.112*w,.398,frame)
      b.pop()
      cabinet(b,s*w*.278,y,width,d,casing,lid)
    }
  } else cabinet(b,0,y,w,d,casing,lid)
  fine(()=>{
    // Citrus and Copley have a second set of fittings in everyday().
    const copley=id==='Copley', extra=copley||id==='Citrus'
    const u=rng(Math.floor(w*1713+d*5317))
    for(const s of sides) {
      b.push(s*x,0,0,s*Math.PI*.5)
      face(b,0,.326,.011,d,.094,frame)
      face(b,0,y-.231,.01,d,.111,oxide)
      if(extra) {
        face(b,0,copley ? .611 : .464,.008,d-.38,copley ? .579 : .896,lid)
      } else {
        intake(b,0,.493,d-.35,y-.785,5,lid)
        stains(b,u,-.451*d,y-.129,.014)
        if(s===1)bayNumber(b,d*.281,y-.256,variant,finish)
      }
      b.pop()

      b.push(0,0,s*z,s===1?0:Math.PI)
      face(b,0,.318,.018,w,.114,frame)
      face(b,0,.336,.022,w,.026,oxide)
      const vent=(twin ? .278 : -.119)*w
      if(!copley)intake(b,vent,.521,(twin ? .317 : .63)*w,y-.926,4,lid)
      if(s===-1)tag(b,vent+.042,y-.325)
      door(b,(twin ? -.278 : .348)*w,.468,(twin ? .377 : .231)*w,y-.61,casing,u,!extra&&s===-1)
      b.pop()
    }
    if(twin) {
      hatch(b,-w*.278,y,width-.18,d-.31,lid)
      rotor(b,w*.278,y,Math.min(width*.43,d*.42),.25)
      for(const s of sides) {
        const z=s*d*.267
        b.rod([-.056*w,h-.025,z],[.056*w,h-.025,z],.128,copper,6,.128,false)
      }
    } else if(single) {
      rotor(b,-w*.167,y,Math.min(w*.273,d*.39),-.28)
      hatch(b,w*.286,y,w*.304,d*.76,lid)
    } else {
      for(const s of sides)rotor(b,s*w*.242,y,Math.min(w*.22,d*.38),s*.27)
    }
  })
}
