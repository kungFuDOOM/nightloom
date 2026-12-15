import { corners, slip } from './prints.js'

const milk=0xffedc6, amaro=0x613039, espresso=0x351f2e
const foam={kind:'ceramic',color:milk}
const oak={kind:'wood',color:0xd48446}
const silver={kind:'zinc',color:0xc8bcaf}
const circle=(j,n,r,y)=>[Math.sin(j*6.283185/n)*r,y,Math.cos(j*6.283185/n)*r]

function contact(b,x,y,z,rx,rz,tone=0x513349) {
  const edge=j=>[x+Math.sin(j*.7854)*rx,y,z+Math.cos(j*.7854)*rz]
  for(let j=0;j<8;j++)b.tri([x,y,z],edge(j),edge(j+1),tone)
}

function coffee(b,i,x,z,angle) {
  const tea=i===2, n=10
  const band=[0x258689,0xcf4c3d,0x328276,0x832b45][i]
  const y=tea?.079:.095
  b.push(x,0,z,angle)
  // The saucer, a rolled lip and a heart dragged through the foam.
  contact(b,-.007,.001,.007,.098,.095)
  b.rod([0,.002,0],[0,.015,0],.069,{kind:'ceramic',color:band},n,.093,false)
  b.rod([0,.013,0],[0,.018,0],.091,foam,n,.09)
  contact(b,-.003,.019,.004,.045,.042,0xa67d74)
  b.rod([0,.018,0],[0,.048,0],.035,foam,n,.051,false)
  b.rod([0,.048,0],[0,y,0],.051,tea?{color:0x3c9185,kind:'ceramic'}:foam,n,.055,false)
  b.rod([0,y-.014,0],[0,y-.009,0],.0555,band,n,.055,false)
  const texture=slip(tea?4:0)
  const uv=p=>texture(.5+p[0]/.098,.5-p[2]/.098)
  for(let j=0;j<n;j++){
    const a=circle(j,n,.048,y-.004), d=circle(j+1,n,.048,y-.004)
    b.tri([0,y-.004,0],a,d,{kind:'glass'},[texture(.5,.5),uv(a),uv(d)])
    b.quad(a,circle(j,n,.055,y),circle(j+1,n,.055,y),d,j===4&&!tea?0xc24153:milk)
  }
  if(!tea){
    b.tri(circle(4,n,.056,y),circle(5,n,.056,y),circle(4.29,n,.056,y-.014),0xbd3e52)
    const loop=[[.048,.081,0],[.071,.082,0],[.081,.069,0],[.073,.052,0],[.045,.04,0]]
    for(let j=0;j<4;j++)b.rod(loop[j],loop[j+1],.0065,foam,5,.0065,false)
    b.rod([-.075,.024,.019],[-.018,.026,.113],.0036,silver,4,.004,false)
    contact(b,-.072,.024,.024,.011,.016,silver)
    b.tri([-.072,.025,.015],[-.074,.025,.026],[-.077,.025,.029],milk)
  }
  b.pop()
  return [x,.755+y,z]
}

function crumbTrail(b,random,x,z,n) {
  for(let i=0;i<n;i++){
    const scale=.003+random()*.007
    const a=x+.064*random(),d=z+.124*random()
    b.tri([a,.003,d],[a+scale,.005,d+.003],[a+.002,.004,d+scale],i%3?0xe5a750:amaro)
  }
}

// The loose corner curls up where the wrapper meets the tall side of
// the plate. The pencil sits across the open page at an oblique angle.
function paper(b,i,w,d,y=.003) {
  const a=w/2,c=d/2
  b.quad([-a-.004,.001,c+.006],[a-.002,.001,c+.004],[a-.002,.001,-c],[-a-.004,.001,-c],0x733c4b)
  b.quad([-a,y,c],[a,y,c],[a,y,-c],[-a,y,-c],{kind:'paper'},corners(slip(i)))
  const high=i===6?.023:.012
  b.tri([a*.68,y,c],[a,y,c*.46],[a+.003,y+high,c-.002],milk)
}

function pencil(b) {
  b.push(.019,.009,-.018,.287)
  b.rod([-.075,0,0],[.066,0,0],.0056,{kind:'paint',color:0xffba37},5,.0056,false)
  b.rod([.066,0,0],[.082,0,0],.0056,milk,5,.001,false)
  b.rod([-.087,0,0],[-.075,0,0],.0064,0xde4961,5)
  b.pop()
}

function pastry(b) {
  paper(b,6,.231,.198)
  b.tri([-.087,.004,-.06],[-.077,.004,.084],[.074,.004,-.017],0x822c38)
  function layer(y,h,color) {
    const a=[-.083,y,-.059], c=[-.069,y,.076], d=[.075,y,-.023]
    const p=[-.084,y+h,-.06],q=[-.073,y+h,.077],r=[.077,y+h,-.022]
    b.tri(p,q,r,color)
    b.quad(a,c,q,p,color)
    b.quad(c,d,r,q,color)
    b.quad(d,a,p,r,color)
  }
  layer(.005,.013,0xe79b4c)
  layer(.018,.012,0xbe313d)
  layer(.03,.015,0xf2a648)
  for(let i=0;i<4;i++){
    const x=-.072+i*.028
    b.tri([x,.046,-.038],[x+.012,.049,-.032],[x+.016,.046,.041-i*.014],0xffdf81)
    b.tri([x+.012,.046,-.03],[x+.018,.046,-.035],[x+.018,.046,.041-i*.016],0xb76239)
  }
  b.tri([-.055,.023,.073],[-.009,.027,.049],[-.036,.006,.081],0x9c3648)
}

function bagel(b,random) {
  paper(b,6,.207,.215)
  contact(b,-.008,.004,.009,.087,.078,amaro)
  b.rod([0,.006,0],[0,.031,0],.067,oak,10,.084)
  b.rod([0,.031,0],[0,.047,0],.082,0xff835c,8,.076,false)
  b.rod([0,.047,0],[0,.055,0],.088,foam,9,.081,false)
  for(let j=0;j<10;j++){
    const edge=(k,r,y)=>circle(j+k,10,r,y)
    const a=edge(0,.049,.089), d=edge(1,.049,.089)
    const m=edge(0,.073,.079), p=edge(1,.073,.079)
    b.quad(edge(0,.081,.055),edge(1,.081,.055),p,m,j%2?0xbd632d:0xce6c36)
    b.quad(m,p,d,a,j%2?0xe19b3a:0xe79a52)
    b.quad(a,d,edge(1,.016,.061),edge(0,.016,.061),0xf4ad55)
    b.tri(edge(.43,.047,.091),edge(.69,.05,.091),edge(.32,.054,.089),random()<.8?milk:espresso)
    b.tri(edge(.04,.062,.086),edge(.23,.061,.086),edge(.17,.067,.085),j%2?milk:espresso)
    if(j%2===0)b.tri(edge(0,.076,.037),edge(1,.083,.031),edge(.77,.108,.052),0x9db460)
  }
}

function steamer(b) {
  contact(b,-.008,.001,.007,.103,.105,amaro)
  b.rod([0,.002,0],[0,.066,0],.094,oak,12,.095,false)
  b.rod([0,.04,0],[0,.052,0],.093,0xe5b078,12,.094)
  b.rod([0,.058,0],[0,.066,0],.098,0x915044,12,.098,false)
  for(const [x,z] of [[-.035,-.021],[.013,.044],[.039,-.031]]){
    contact(b,x,.053,z,.039,.036,0xa76443)
    b.rod([x,.055,z],[x,.082,z],.037,foam,7,.031,false)
    b.rod([x,.082,z],[x,.091,z],.031,foam,7,.012)
    b.tri([x-.007,.092,z],[x+.011,.093,z-.007],[x,.093,z+.009],oak)
  }
  for(const d of [-.009,.009]){
    b.rod([-.104,.008,.121+d],[.083,.007,.123+d],.0026,0xce6541,4,.005,false)
  }
}

function votive(b) {
  contact(b,-.007,.001,.004,.046,.044)
  b.rod([0,.003,0],[0,.087,0],.037,{kind:'glass',color:0xe06a3b,glow:-.697},8,.045)
  b.rod([0,.081,0],[0,.088,0],.047,0xffb869,8,.047,false)
  b.rod([0,.079,0],[0,.124,0],.024,{kind:'light',color:0xffcf80,glow:-2.22},5,.001,false)
  for(const j of [0,4,5,7])b.tri(circle(j,8,.046,.081),circle(j+.16,8,.049,.08),
    circle(j,8,.039,.011),{kind:'light',color:0xffbc72,glow:-1.12})
}

function recordSleeve(b) {
  // A seven-inch hauled out for signing. The record peeks out underneath.
  b.rod([.025,.002,0],[.025,.004,0],.092,espresso,14)
  b.rod([.025,.005,0],[.025,.006,0],.037,0xd04742,10)
  b.box(-.059,.008,0,.198,.006,.198,0x395472)
  b.rod([-.058,.012,-.018],[-.058,.014,-.018],.071,0xe16752,10)
  for(let j=0;j<6;j++){
    const x=-.145+.026*j
    b.tri([x,.016,.089],[x+.039,.017,-.046+j*.007],[x+.025,.016,.083],j%2?0x784062:0xffcd76)
  }
}

// Positions are relative to the centre of each top. Leave the outer
// third on either side clear for elbows and hands.
export function serve(b,i,second,random) {
  b.push(0,.755,0)
  let plume
  if(!second){
    plume=coffee(b,i,-.163,-.104,.113)
    b.push(.124,0,.123,-.263)
    if(i===0)pastry(b)
    else if(i===1)bagel(b,random)
    else if(i===2)steamer(b)
    else {
      paper(b,2,.191,.192)
      pencil(b)
    }
    b.pop()
    b.push(-.018,0,-.264,.156)
    if(i===3)votive(b)
    else paper(b,5,.081,.108)
    b.pop()
    if(i<2)crumbTrail(b,random,-.076,.189,12)
  }else{
    b.push(.085,0,.14,-.407)
    if(i===3)recordSleeve(b)
    else {
      paper(b,i===1?1:3,.197,.211)
      pencil(b)
    }
    b.pop()
    b.push(-.084,0,-.172,-.092)
    votive(b)
    b.pop()
    b.push(.147,0,-.137,.174)
    paper(b,5,.077,.114)
    b.pop()
    if(i===2)coffee(b,i,-.175,.092,2.1)
  }
  b.pop()
  return plume
}
