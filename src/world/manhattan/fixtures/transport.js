import { object, pi, metal, enamel, bronze, gold, iron, cap, panel, disk, foot, tubing } from './form.js'

const copper=metal(0x447575), filigree=metal(0xb58a65)
const crest=enamel(0x286378)
const shade={kind:'glass',color:0x487785}
const pearly={kind:'glass',color:0xf7d7b4,glow:-.9}
const light={kind:'light',color:0xffda95,glow:1.37}
const translucent={kind:'glass',color:0xffffff,glow:-1.03}
const name={kind:'paint',color:0xffffff,glow:.57}
const slats={kind:'wood',color:0xc58052}

function arch(u) {
  return [2.411+.313*Math.sin(u),-.913*Math.cos(u)+.061]
}

function platform(b) {
  // A curved roof with a step at each drip rail. Before the small ribs
  // stream in its upper profile still casts the right shape of shadow.
  for(let i=0;i<6;i++) {
    const [y,z]=arch(pi*i/6),[v,w]=arch(pi*(i+1)/6)
    b.quad([-2.426,y,z],[-2.426,v,w],[2.426,v,w],[2.426,y,z],
      i===0 || i===5?copper:shade)
    for(const x of [-2.424,2.424]) b.tri([x,2.392,.061],[x,y,z],[x,v,w],copper)
  }
  for(const x of [-2.13,.812,2.144]) {
    b.rod([x,0,-.635],[x,2.416,-.635],.085,iron,5,.066,false)
  }
  b.box(1.471,1.341,-.623,1.214,1.927,.151,copper)
}

function station(b) {
  for(const x of [-2.13,.812,2.144]) {
    b.rod([x,2.126,-.619],[x,2.428,.63],.056,bronze,4,.034,false)
    b.box(x,2.383,.059,.113,.129,1.807,bronze)
  }
  b.box(0,2.376,-.783,4.89,.161,.142,iron)
  b.box(0,2.395,.915,4.91,.24,.143,copper)
  b.box(0,2.511,.923,4.964,.037,.184,gold)
  b.box(0,2.267,.918,4.927,.031,.176,gold)
  b.box(-.6,2.41,.988,1.982,.315,.076,crest)
  b.box(2.143,1.358,.034,.132,1.856,1.199,iron)
  b.box(0,2.293,.306,3.922,.068,.141,pearly)
  // Waist rail and seat behind it are open to the breeze.
  b.rod([-2.103,1.029,-.625],[.809,1.029,-.625],.047,bronze,5,.041,false)
  b.box(-.636,.41,-.169,2.037,.086,.456,slats)
  b.box(-.636,.739,-.46,2.037,.273,.089,slats)
  for(const x of [-1.348,.078]) {
    b.box(x,.182,-.167,.083,.41,.318,iron)
    b.box(x,.539,-.439,.081,.733,.062,iron)
  }
  b.rod([-3.413,0,.649],[-3.413,3.265,.649],.062,iron,6,.049,false)
  b.box(-3.413,2.955,.649,1.283,.337,.095,crest)
}

function timetable(b,q) {
  panel(b,-.6,2.413,1.033,1.951,.288,name,'route')
  panel(b,-3.413,2.955,.704,1.248,.296,name,'loop')
  for(const a of [0,pi]) {
    b.push(1.471,1.341,-.623,a)
    panel(b,0,0,.086,1.147,1.833,translucent,a?'map':q.north?'trio':'ferry')
    b.pop()
    b.push(2.143,1.358,.034,a+pi/2)
    panel(b,0,0,.074,1.086,1.774,translucent,a?'map':q.north?'ferry':'trio')
    b.pop()
  }
  b.push(-3.413,1.575,.648,pi)
  panel(b,0,0,.102,.312,.48,name,'map')
  b.pop()
}
function trim(b) {
  for(const x of [-2.13,.812,2.144]) {
    cap(b,.023,.153,.223,.089,bronze,7,x,-.635)
    foot(b,x,-.634,.206,.183)
  }
  for(const x of [-2.433,-1.627,-.817,0,.817,1.627,2.433]) {
    const path=[]
    for(let i=0;i<=6;i++) {
      const [y,z]=arch(pi*i/6)
      path.push([x,y+.012,z])
    }
    tubing(b,path,.027,filigree,3)
  }
  b.box(0,2.248,.311,3.847,.037,.11,light)
  for(const x of [-2.13,.812]) {
    b.rod([x,.626,-.61],[x,1.044,-.61],.083,gold,7)
    b.rod([x,2.238,-.61],[x,2.446,-.61],.136,filigree,7)
    b.tri([x,2.112,-.603],[x,2.384,-.606],[x,2.383,.587],copper)
  }
  for(const x of [-1.348,.078]) {
    b.box(x,.027,-.191,.176,.051,.477,copper)
    tubing(b,[[x,.418,.018],[x,.613,.035],[x,.673,-.045],[x,.673,-.385]],.03,bronze)
  }
  for(let i=0;i<5;i++) b.box(-.636,.452,-.371+.098*i,2.071,.018,.072,i%2?bronze:slats)
  for(let i=0;i<3;i++) b.box(-.636,.636+.101*i,-.425,2.072,.08,.064,i%2?bronze:slats)
  b.box(-3.413,1.575,.585,.369,.557,.065,iron)
  cap(b,0,.112,.322,.071,copper,7,-3.413,.649)
  foot(b,-3.413,.649,.152,.143)
  b.rod([-3.413,3.098,.649],[-3.413,3.304,.649],.134,gold,7,.027)
  for (let j=0;j<2;j++) disk(b,-4.012+j*1.2,2.96,.714,.016,.016,bronze,6)
  for(const s of [-1,1]) {
    for(let j=0;j<3;j++) {
      const length=.249+j*.074
      b.box(s*(1.072+.5*length)-.603,2.356+j*.045,.994,length,.013,.019,gold)
    }
    for(let i=0;i<3;i++) disk(b,1.476+s*.561,.456+i*.89,-.531,.022,.022,gold,6)
  }
  b.box(-.621,1.024,-.618,2.944,.042,.162,iron)
}

export function shelter(p,q) {
  const o=object(p,{...q,north:q.yaw===0})
  for(const x of [-2.13,.812,2.144]) o.solid(x,1.202,-.635,.166,2.405,.166,{r:.083})
  o.solid(1.471,1.341,-.623,1.214,1.927,.151)
  o.solid(2.143,1.358,.034,.132,1.856,1.199)
  o.solid(-.621,1.026,-.625,2.944,.09,.108)
  o.solid(-.636,.23,-.169,2.037,.461,.456)
  o.solid(-.636,.677,-.442,2.037,.4,.109)
  for(const x of [-1.348,.078]) o.shade(x,-.164,.439,.433)
  o.solid(-3.413,1.623,.649,.124,3.245,.124,{r:.062})
  o.solid(-3.413,2.955,.649,1.283,.337,.095)
  o.solid(0,2.425,.061,4.91,.21,1.844,{grip:true})
  o.solid(0,2.604,.061,4.866,.244,1.328,{grip:true})
  o.seat(-.636,-.169)
  o.lamp(.294,2.082,.451,4.61,0xffc18d,.69)
  o.draw(Infinity,platform)
  o.draw(163,station)
  o.draw(105,timetable,true)
  o.draw(57,trim)
}
