import { rose, buff, chalk, plinth, slate, iron, pitch, blue, green, copper,
  brass, gold, milk, glass, inset, slash, heron, both } from './relief.js'
import { gate } from './tubes.js'

const windowLit={kind:'glass',color:0xecaf68,glow:-1.144,ao:.78}
const windowCold={kind:'glass',color:0x4b717e,glow:-.43,ao:.66}
const wireGlass={kind:'paint',color:0x475168,ao:.78}
const edge=16.81

// Air for the tubes comes in through the long grilles of the two shafts.
// The little ridge lantern behind each one lights its inspection gallery.
function shaft({b,d,place,bulb},side) {
  const x=side*11.513, q=gate-4.218
  const tier=(y,w,h,c)=>place(x,y,q,w,h,w,c)
  tier(-2.008,7.412,.86,plinth)
  tier(-1.451,7.761,.384,buff)
  tier(1.781,6.812,6.258,rose)
  tier(4.774,6.931,.651,buff)
  tier(5.123,7.258,.219,chalk)
  tier(5.495,6.758,.641,green)
  tier(5.925,6.016,.371,copper)
  tier(6.22,5.139,.278,brass)
  tier(6.742,4.233,.871,green)
  tier(7.317,3.17,.343,copper)
  tier(7.582,1.949,.222,brass)
  tier(7.981,.379,.722,green)
  bulb(x,8.481,q,.212,0xff604a,.94,side)
  for (let j=0;j<4;j++) {
    for (const batch of [b,d]) batch.push(x,0,-q,j*Math.PI/2)
    inset(b,0,1.624,3.447,5.932,5.218,plinth)
    inset(b,0,1.638,3.503,5.37,4.911,green)
    inset(d,0,1.614,3.532,4.989,4.678,pitch)
    for (let k=-6;k<=6;k++) {
      const h=1.602+k*.339
      inset(d,0,h,3.572,4.731,.148,copper)
      inset(d,0,h+.097,3.583,4.731,.051,k===2||k===-4?brass:green)
    }
    for (const u of both) {
      b.box(u*3.161,1.557,3.531,.443,5.97,.369,buff)
      d.box(u*1.321,1.564,3.652,.173,4.867,.301,copper)
      inset(d,u*1.321,1.564,3.821,.061,4.829,brass)
    }
    d.box(0,3.977,3.664,2.03,.496,.367,green)
    inset(d,0,4.014,3.872,1.669,.221,milk)
    b.pop()
    d.pop()
  }
}

function flat(site,side) {
  const {b,d,place}=site
  const center=9.573*side
  for (const x of [side*16.559,side*2.571]) {
    place(x,-2.227,gate/2,.56,.423,gate,plinth)
    place(x,-1.978,gate/2,.609,.167,gate+.17,chalk)
    place(x,-1.609,gate/2,.489,.646,gate,copper)
    b.box(x,-1.321,-gate/2,.592,.135,gate+.083,brass)
  }
  for (const q of [0,gate]) {
    place(center,-2.008,q,14.821,.928,.742,buff)
    place(center,-1.419,q,14.99,.279,.864,green)
    place(center,-1.224,q,15.167,.119,.952,brass)
    b.box(center,-2.681,-q,14.974,.349,1.188,chalk)
    for (let i=-8;i<=8;i++) {
      const u=center+i*.826
      d.box(u,-3.064,-q,.353,.489,1.012,rose)
    }
  }
  const q=side===1?18.7:13.9
  for (let k=0;k<13;k++) d.box(center,-2.39,-(1.731+3.241*k),13.58,.052,.089,green)
  place(center,-2.086,q,5.539,.691,20.271,iron)
  place(center,-1.623,q,5.748,.291,20.623,copper)
  const gable=(sign,t)=>[center+sign*2.667,-1.508,-q+t]
  for (const sign of both) {
    const x=center+sign*2.641
    const h=-.593
    b.tri(gable(-1,sign*9.961),gable(1,sign*9.961),[center,h,-q+sign*9.961],green)
    b.quad(gable(sign,-9.961),gable(sign,9.961),
      [center,h,-q+9.961],[center,h,-q-9.961],windowCold)
    // Thin caps catch the sky even at the far end of the bridge.
    for (let i=0;i<6;i++) {
      const u=(i+.5)/6
      site.solid(center+sign*2.66*u,-1.488+(1-u)*.46,q,.446,.077+(1-u)*.92,19.92)
    }
    for (let j=0;j<=12;j++) {
      const t=9.942*(j/6-1)
      d.beam([x,-1.462,-q+t],[center,h+.065,-q+t],.099,.101,copper)
    }
  }
  place(center,-.523,q,.316,.226,20.071,brass)
  // A low run of ductwork from the intake to the tube underneath.
  const intake=13.97*side
  place(intake,-2.058,18.112,.74,.714,27.49,green)
  for (const t of [4.911,11.12,16.71,25.776,31.46])
    d.box(intake,-1.749,-t,.83,.201,.321,brass)
  for (const t of [4.911,31.46]) {
    place(intake,-1.662,t,1.682,1.521,1.938,blue)
    place(intake,-.821,t,1.864,.196,2.062,copper)
    for (let j=0;j<5;j++) d.box(intake+side*.842,-1.984+j*.228,-t,.117,.104,1.61,brass)
  }
}

// The fan windows are made from individual glass lights instead of an
// opaque repeat. The centre lantern is inset behind its bronze sunshade.
export function fanlight(b,d,x,y,z,r,random,emblem=0) {
  const rise=emblem?2.778:1.932
  const bottom=emblem?-13.971:-14.224
  const count=emblem?20:12
  const pt=(j,t,w=0,h=z)=>[x+(r*t+w)*Math.cos(Math.PI*j/count),
    y+(rise*t+w)*Math.sin(Math.PI*j/count),h]
  inset(b,x,(bottom+y)/2,z,2*r,y-bottom,green)
  for (let i=0;i<count;i++) {
    const c=random()>.67?windowLit:random()>.57?windowCold:wireGlass
    b.tri([x,y,z+.026],pt(i,1,0,z+.026),pt(i+1,1,0,z+.026),c)
    b.quad(pt(i,1,0,z+.216),pt(i,1,.417,z+.216),
      pt(i+1,1,.417,z+.216),pt(i+1,1,0,z+.216),i%4===3?chalk:buff)
    d.quad(pt(i,1,0,z+.036),pt(i+1,1,0,z+.036),
      pt(i+1,1,0,z+.219),pt(i,1,0,z+.219),plinth)
    d.quad(pt(i,.64,0,z+.091),pt(i,.64,.096,z+.091),
      pt(i+1,.64,.096,z+.091),pt(i+1,.64,0,z+.091),copper)
    const [a,v]=pt(i,1)
    if (i) slash(d,x,y,a,v,z+.116,.081,green,.146)
  }
  const n=emblem?9:5
  const width=2*r/n, h=(y-bottom)/3
  for (let j=0;j<n;j++) {
    const u=x-r+(j+.5)*width
    const light=random()>.51
    for (let row=0;row<3;row++) {
      const v=bottom+(row+.5)*h
      const c=light&&random()>.25?windowLit:random()>.6?wireGlass:windowCold
      inset(b,u,v,z+.054,width-.099,h-.124,c)
      inset(d,u,v,z+.081,width-.071,.056,green)
      if (row===0 || random()>.58)
        slash(d,u-width*.336,v-h*.39,u+width*.32,v+h*.39,z+.072,.087,blue,.035)
    }
  }
  b.box(x,y,z+.198,2*r+1.173,.291,.431,chalk)
  d.box(x,y-.184,z+.142,2*r+.861,.162,.267,brass)
  for (const side of both) {
    const u=x+side*(r+.201)
    d.box(u,y-2.271,z+.136,.42,4.377,.355,buff)
  }
  if (emblem) {
    b.box(x,y-.205,z+.461,3.419,2.414,.363,brass)
    b.box(x,y-.205,z+.674,3.11,2.161,.091,green)
    heron(d,x,y-.442,z+.741,1.146,emblem,gold,brass)
  }
}

// The longer elevations contain a mix of grilles, service shutters and
// lit windows. The awning line steps out between the tall fluted piers.
function elevation(site,side,random) {
  const {b,d,place}=site
  const q0=11.37, step=(gate-q0-.258)/5, length=step*5
  for (const [h,w,c] of [[-3.582,.291,chalk],[-4.129,.711,copper],[-4.696,.289,brass],[-10.487,.474,buff]]) {
    b.box(side*(edge+.048),h,-gate/2,.572,w,gate,c)
  }
  for (const [h,w,c] of [[-14.031,.392,chalk],[-14.313,.199,green],[-18.721,.784,plinth]]) {
    b.box(side*(edge+.128),h,-q0-length/2,.491,w,length,c)
  }
  for (let i=0;i<=5;i++) {
    const q=q0+i*step
    place(side*(edge+.131),-10.601,q,.548,17.13,.901,buff)
    d.box(side*(edge+.437),-9.186,-q,.109,12.321,.453,rose)
    d.box(side*(edge+.517),-9.541,-q,.082,10.871,.185,brass)
    d.box(side*(edge+.312),-16.932,-q,.496,4.196,1.145,plinth)
    d.box(side*(edge+.35),-14.881,-q,.622,.263,1.31,chalk)
    d.box(side*(edge+.246),-3.047,-q,.761,.853,1.227,chalk)
    if (i===5) break
    const t=q+step*.5, lit=(i+side)%3!==0
    for (const batch of [b,d]) batch.push(side*edge,0,-t,side*Math.PI/2)
    fanlight(b,d,0,-7.679,.058,2.222,random)
    inset(b,0,-16.427,.046,4.914,3.831,iron)
    inset(d,0,-16.581,.09,4.521,3.485,green)
    if (lit) {
      for (let k=-2;k<=2;k++) {
        const u=k*.859
        inset(d,u,-16.494,.11,.752,2.998,k%2===0?windowLit:glass)
        inset(d,u,-16.833,.143,.72,.125,blue)
        if (k===0) inset(d,u,-16.753,.155,.057,2.945,copper)
      }
      d.box(0,-14.633,.397,4.826,.144,.697,green)
      d.box(0,-14.713,.395,4.513,.086,.63,brass)
      d.box(0,-14.774,.441,2.446,.072,.23,milk)
      inset(d,0,-17.959,.197,4.319,.529,blue)
    } else {
      for (let j=0;j<14;j++) {
        const y=-14.987-j*.223
        inset(d,0,y,.148,4.399,.16,blue)
        if (random()>.62) inset(d,random()*2-1,y-.061,.159,random()*1.31+.31,.059,brass)
      }
      d.box(0,-16.903,.182,.61,.858,.219,copper)
      inset(d,0,-16.881,.301,.422,.624,slate)
    }
    b.pop()
    d.pop()
  }
  d.push(side*edge,0,-5.63,side*Math.PI/2)
  inset(d,0,-7.431,.092,10.183,4.827,plinth)
  inset(d,0,-7.431,.121,9.651,4.338,green)
  for (let j=-9;j<=9;j++) inset(d,j*.492,-7.431,.162,.361,3.972,blue)
  for (let j=-1;j<=1;j++) heron(d,j*2.482,-8.012,.19,.861,-side)
  d.pop()
}

export function pavilion(site,random) {
  for (const side of both) {
    flat(site,side)
    shaft(site,side)
    elevation(site,side,random)
  }
}
