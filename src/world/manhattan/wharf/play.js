import { coat,lamp,black,ink,steel,edge,brass,iron,planks,copper,pine,shade,canvas,ruby,wine,
  sunlight,navy,flat,pane,stroke,stripe,arc,oval } from './kit.js'
import { seat,basket,routeMap } from './furniture.js'
import { guard,ringBuoy } from './quay.js'
import { mark,stamp } from './press.js'
import { festoon } from './market.js'

const lemon=coat(0xffc661)
const chalk=coat(0xf1dec1)
const terra=coat(0xad5747,'asphalt')
const court=coat(0x437877,'asphalt')
const midnight=coat(0x3d536a,'asphalt')
const rubyGlass=lamp(0xf46b69,-1.46)
const music=coat(0x703457,'cloth')

// An actual cutout mesh behind the end line. Leave a passage around it
// and an aisle outside each long edge so the court has four entrances.
function fence(p,w,h){
  const n=Math.ceil(w/3.66)
  p.solid(0,h*.5,0,w,h,.109,{grip:h>3})
  p.draw(Infinity,b=>{
    stroke(b,[-w/2,h,0],[w/2,h,0],.093,ink)
    for(let i=0;i<=n;i++){
      const u=w*(i/n-.5)
      stroke(b,[u,0,0],[u,h,0],.148,iron)
    }
  })
  p.draw(122,b=>{
    for(let i=0;i<=n;i++){
      const x=w*(i/n-.5)
      b.box(x,h*.5,0,.098,h,.119,ink)
      b.box(x,.163,0,.173,.327,.169,iron)
    }
    b.box(0,.216,0,w,.13,.126,iron)
    b.box(0,h*.574,0,w,.074,.068,ink)
  })
  p.draw(85,b=>{
    const count=Math.ceil(w/2.82),m=coat(0x434656,'iron'),x=w/count
    for(let i=0;i<count;i++)for(let j=0;j<3;j++){
      stamp(b,30,-w/2+(i+.5)*x,(j+.5)*h/3,0,x,h/3,m)
    }
  },'wharf')
}

function hoop(p){
  p.solid(0,1.639,0,.211,3.277,.19)
  p.solid(0,3.458,1.216,1.858,1.217,.148)
  p.draw(Infinity,b=>{
    b.box(0,1.638,0,.211,3.277,.19,iron)
    stroke(b,[0,3.17,0],[0,3.538,1.213],.162,iron)
    b.box(0,3.458,1.216,1.858,1.217,.148,ivory)
  })
  p.draw(137,b=>{
    for(const s of [-1,1]){
      stroke(b,[0,2.63,0],[s*.763,3.249,1.114],.113,iron)
      pane(b,s*.307,3.246,1.31,.065,.456,terra)
      pane(b,s*.851,3.459,1.314,.061,1.128,ink)
    }
    for(const y of [3.034,3.46])pane(b,0,y,1.311,.672,.061,terra)
    for(const y of [2.918,3.993])pane(b,0,y,1.316,1.743,.057,ink)
    b.box(0,3.052,1.347,.174,.087,.189,ruby)
    arc(b,0,3.053,1.662,.225,.053,0,Math.PI*2,ruby,14)
    b.box(0,.836,0,.332,1.677,.349,midnight)
    flat(b,0,.02,0,.608,.631,shade)
  })
  p.draw(51,b=>{
    const d=Math.PI/6
    for(let i=0;i<12;i++){
      const x=Math.cos(d*i),z=Math.sin(d*i),x1=Math.cos(d*(i+1)),z1=Math.sin(d*(i+1))
      stroke(b,[x*.228,3.049,1.662+z*.228],[x1*.141,2.64,1.662+z1*.141],.021,canvas)
    }
    arc(b,0,2.763,1.662,.158,.023,0,Math.PI*2,canvas,12)
    arc(b,0,2.933,1.662,.197,.022,0,Math.PI*2,canvas,12)
  })
}
const ivory=coat(0xd5c4ac)

function basketball(p){
  p.draw(Infinity,b=>{
    flat(b,0,.023,0,18.284,30.771,terra)
    flat(b,0,.069,0,15.172,28.309,court)
  })
  p.draw(208,b=>{
    for(const s of [-1,1]){
      b.push(0,0,0,s>0?Math.PI:0)
      flat(b,7.5,.086,0,.122,28.09,chalk)
      flat(b,0,.086,-14,15,.115,chalk)
      flat(b,0,.081,-11.128,4.929,5.781,midnight)
      for(const x of [-2.405,2.405])flat(b,x,.099,-11.084,.099,5.835,chalk)
      flat(b,0,.104,-8.217,4.91,.116,chalk)
      arc(b,0,.096,-12.611,6.683,.108,0,Math.PI,chalk,28)
      arc(b,0,.096,-8.198,1.847,.108,0,Math.PI,chalk,14)
      for(const x of [-6.732,6.732])flat(b,x,.091,-13.311,.107,1.403,chalk)
      for(let j=0;j<4;j++)for(const x of [-2.539,2.539])flat(b,x,.107,-12.241+j*.913,.321,.092,chalk)
      b.pop()
    }
    flat(b,0,.093,0,15,.099,chalk)
    oval(b,0,.102,0,3.63,3.63,terra,24)
    arc(b,0,.113,0,1.817,.113,0,Math.PI*2,chalk,27)
  })
  p.draw(69,b=>mark(b,29,0,.127,0,3.111,1.127),'wharf')
  for(const s of [-1,1]){
    hoop(p.at(0,0,s*14.271,s>0?Math.PI:0))
    fence(p.at(0,0,s*16.189),18.27,4.937)
    fence(p.at(9.42*s,0,0,Math.PI/2),25.208,3.112)
    seat(p.at(10.77*s,0,-3.584,Math.PI*.5*s),3.076)
    for(const z of [-10.479,10.479])floodlight(p.at(10.54*s,0,z,-Math.PI*.5*s))
    basket(p.at(s*10.79,0,7.452))
  }
}

function floodlight(p){
  const color=lamp(0xffefbe,-1.984)
  p.solid(0,4.714,0,.218,9.428,.218,{r:.109})
  p.draw(Infinity,b=>{
    stroke(b,[0,0,0],[0,9.543,0],.22,iron)
    b.box(0,9.046,0,2.538,.816,.361,ink)
    pane(b,0,9.041,.203,2.427,.627,color)
  })
  p.draw(149,b=>{
    b.rod([0,.026,0],[0,8.862,0],.174,steel,6,.122)
    for(let i=-2;i<=2;i++)pane(b,i*.469,9.052,.217,.084,.782,ink)
    b.box(0,.497,0,.428,.994,.429,iron)
  })
}

function handball(p){
  p.solid(0,3.322,0,20.68,6.644,.376)
  p.draw(Infinity,b=>{
    b.box(0,3.322,0,20.68,6.644,.376,midnight)
    flat(b,0,.026,-8.971,22.93,17.877,court)
    pane(b,0,3.211,.261,20.33,6.219,terra)
    pane(b,0,3.241,-.256,20.331,6.192,navy)
  })
  p.draw(145,b=>{
    for(const x of [-9.731,0,9.731]){
      flat(b,x,.043,-8.14,.091,15.883,chalk)
      pane(b,x,3.24,-.274,.099,5.872,chalk)
    }
    for(const z of [-16.092,-13.31,-8.019])flat(b,0,.046,z,19.473,.119,chalk)
    for(const y of [6.127,1.019])pane(b,0,y,-.276,19.442,.1,chalk)
    for(const u of [-8.079,-1.488,1.488,8.079])flat(b,u,.048,-11.233,.091,6.391,chalk)
    for(const x of [-9.788,-4.817,0,4.817,9.788])b.box(x,3.347,.217,.174,6.609,.311,wine)
  })
  // The slip side is a long two-colour cut-paper mural. The sun and
  // herons can also be picked out from the water.
  p.draw(183,b=>{
    const plane=.388
    pane(b,0,3.236,plane,20.226,5.876,terra)
    const feather=(x,y,z)=>{
      b.tri([x-1.8*z,y+.83*z,.439],[x,y,.439],[x-.51*z,y+.8*z,.439],ivory)
      b.tri([x-.21*z,y+.19*z,.441],[x+.873*z,y+.863*z,.441],[x+1.972*z,y+1.043*z,.441],ivory)
      b.tri([x-.84*z,y+.28*z,.444],[x,y-.142*z,.444],[x+.639*z,y+.149*z,.444],salt)
    }
    for(let i=0;i<23;i++){
      const a=i*Math.PI*2/23,t=(i+1)*Math.PI*2/23
      b.tri([-2.48,3.276,.405],[-2.48+2.341*Math.cos(a),3.276+2.341*Math.sin(a),.405],
        [-2.48+2.341*Math.cos(t),3.276+2.341*Math.sin(t),.405],lemon)
    }
    for(let i=0;i<6;i++){
      const x=1.436*Math.sin(2*i)
      pane(b,x,1.44-.169*i,.428,16.96-.696*i,.081,court)
    }
    feather(-5.6,3.56,1.139);feather(-1.147,2.551,1.83)
    feather(4.126,4,.974);feather(6.48,2.94,.69)
  })
  p.draw(134,b=>{
    stamp(b,29,6.51,1.907,.452,3.839,1.417)
  },'wharf')
  for(const s of [-1,1]){
    floodlight(p.at(11.063*s,0,-.411,Math.PI))
    fence(p.at(11.729*s,0,-7.627,Math.PI/2),14.731,4.182)
    seat(p.at(13.453*s,0,-7.331,Math.PI*.5*s))
    seat(p.at(5.256*s,0,5.828),3.226)
  }
}
const salt=coat(0xf5d6a9,'paint')

export function courts(p,w,d,n){
  if(n===7)basketball(p.at(0,0,20.411))
  else handball(p.at(0,0,22.05))
  guard(p.at(0,0,d-.571),w-4.61,0)
  routeMap(p.at(-w*.5+1.708,0,2.071,Math.PI),n)
  ringBuoy(p.at(6,0,d-1.157,Math.PI))
  p.light(9,6.422,11.51,15.6,0xffe7c6,.868)
}

function cabinet(p){
  p.solid(0,.927,0,1.293,1.855,.962,{grip:false})
  p.draw(205,b=>{
    b.box(0,.927,0,1.293,1.855,.962,black)
    pane(b,0,.935,-.51,1.178,1.718,iron)
    b.rod([0,.691,-.512],[0,.691,-.57],.45,black,10)
    b.rod([0,1.476,-.512],[0,1.476,-.576],.211,black,7)
    pane(b,0,.69,-.58,.25,.211,ink)
  })
}

function organ(p){
  p.solid(0,.678,0,2.016,1.355,.768,{grip:false})
  p.draw(124,b=>{
    b.box(0,.678,.062,2.016,1.355,.617,coat(0x724142,'wood'))
    b.box(0,.893,-.31,1.99,.144,.324,planks)
    flat(b,0,.969,-.318,1.73,.255,ivory)
    for(let i=1;i<26;i++)if(i%7!==3&&i%7!==0)flat(b,(i-13)*.067,.983,-.255,.041,.127,ink)
    for(let j=0;j<6;j++)pane(b,(j-2.5)*.251,1.113,-.255,.13,.115,brass)
  })
}

export function dance(p,w,d){
  const stage=p.at(0,0,32.06)
  stage.solid(0,.38,0,14.46,.76,7.372)
  stage.solid(0,6.019,0,14.853,.464,7.866)
  stage.solid(0,3.302,3.292,14.122,5.376,.466)
  for(let j=0;j<2;j++)stage.solid(0,(j+1)*.126,-4.528+j*.559,11.317,(j+1)*.252,.562)
  for(const s of [-1,1]){
    stage.solid(s*6.624,3.481,-3.36,.391,5.442,.426)
    cabinet(stage.at(s*5.596,.76,-2.19))
    for(const z of [7.181,29.759]){
      p.solid(s*8.59,3.36,z,.139,6.722,.144)
      p.draw(Infinity,b=>stroke(b,[s*8.59,0,z],[s*8.59,6.753,z],.149,iron))
      p.draw(94,b=>{
        b.box(s*8.59,.316,z,.282,.632,.282,pine)
        b.box(s*8.59,6.708,z,.263,.183,.261,brass)
      })
    }
    festoon(p.at(s*8.59,6.67,18.47,Math.PI/2),22.578,2.25,24,rubyGlass)
    guard(p.at(s*10.988,0,20,Math.PI/2),37.961,1)
    seat(p.at(s*9.385,0,12,-s*Math.PI*.5),3.938)
    seat(p.at(s*9.385,0,21.516,-s*Math.PI*.5),3.938)
  }
  organ(stage.at(-2.77,.76,.411,.473))
  stage.draw(Infinity,b=>{
    b.box(0,.38,0,14.46,.76,7.372,planks)
    b.box(0,6.019,0,14.853,.464,7.866,pine)
    b.box(0,3.302,3.292,14.122,5.376,.466,music)
    for(let j=0;j<2;j++)b.box(0,(j+1)*.126,-4.528+j*.559,11.317,(j+1)*.252,.562,planks)
    for(const s of [-1,1])b.box(s*6.624,3.481,-3.36,.391,5.442,.426,copper)
    pane(b,0,5.916,-3.971,14.643,.187,rubyGlass)
  })
  stage.draw(148,b=>{
    for(let i=-10;i<=10;i++){
      const x=i*.628
      pane(b,x,3.313,3.035,.17,4.98,wine)
      b.tri([x-.238,5.625,2.978],[x,4.911,2.965],[x+.23,5.625,2.978],brass)
    }
    b.box(0,4.177,2.915,7.685,2.477,.239,ink)
    for(let k=0;k<8;k++){
      b.rod([(k-3.5)*1.472,5.883,-2.175],[(k-3.5)*1.472,5.463,-1.759],.21,iron,6)
      b.rod([(k-3.5)*1.472,5.452,-1.736],[(k-3.5)*1.472,5.395,-1.653],.196,k%2?rubyGlass:sunlight,6)
    }
    for(let i=0;i<17;i++)flat(b,(i-8)*.821,6.267,0,.118,7.79,steel)
    const mic=0
    stroke(b,[mic,.76,-1.81],[mic,2.439,-1.81],.059,steel)
    b.rod([mic,2.31,-1.885],[mic+.29,2.411,-1.699],.087,ink,6)
    oval(b,mic,.776,-1.81,.446,.46,black)
    arc(b,1.05,.787,-.769,1.332,.036,-2.5,1.64,black,16)
    stripe(b,.967,.557,-1.624,.758,.784,.037,black)
  })
  stage.draw(154,b=>{
    b.push(0,0,0,Math.PI)
    stamp(b,14,0,4.164,-2.736,7.521,2.287,lamp(0xffdbca,-1.47))
    b.pop()
  },'wharf')
  p.draw(192,b=>{
    oval(b,0,.022,16.536,15.794,15.794,planks,32)
    for(let i=0;i<4;i++)arc(b,0,.034,16.536,6.748+i*.348,.168,0,Math.PI*2,i%2?wine:brass,32)
    for(let i=0;i<12;i++){
      b.push(0,0,16.536,i*Math.PI/6)
      b.tri([0,.031,5.92],[-.61,.031,1.08],[.61,.031,1.08],i%2?copper:lemon)
      b.pop()
    }
    oval(b,0,.042,16.536,3.298,3.298,pine,12)
  })
  festoon(p.at(0,6.635,7.181),17.18,1.953,18,rubyGlass)
  p.light(-3,4.716,31.52,6.164,0xf94a72,1.34)
  p.light(3,4.716,31.52,6.164,0xffc284,1.16)
}
