import {
  CatmullRomCurve3, CircleGeometry, CylinderGeometry, Matrix4, RingGeometry, TubeGeometry, Vector3
} from 'three'
import { sample, patch } from './prints.js'

const pi=Math.PI
const tar=0x221826
const iron={color:0x394155,kind:'iron'}
const tin={color:0x99a19f,kind:'zinc'}
const rubber={color:0x27243c,kind:'tar'}
const copper={color:0xb16637,kind:'iron'}
const plywood={color:0xab6841,kind:'wood'}
const cord={color:0x2a5362,kind:'paint'}
const jacket={color:0xffffff,kind:'paint',glow:.195}
const flash={color:0xffffff,kind:'light',glow:1.63}

function print(b,g,key,style) {
  if(key){
    const {uv}=g.attributes
    for(let i=0;i<uv.count;i++)uv.setXY(i,...sample(key,uv.getX(i),uv.getY(i)))
  }
  b.mesh(g,style)
}

function sleeve(b,bottom,top,r,s,n,key,style) {
  const g=new CylinderGeometry(s,r,top-bottom,n,1,true)
  print(b,g.translate(0,(top+bottom)/2,0),key,style)
}

function disc(b,y,r,n,key,style,hole=0) {
  const g=hole?new RingGeometry(hole,r,n,1,pi/2):new CircleGeometry(r,n,pi/2)
  if(key==='spool')g.rotateZ(pi)
  print(b,g.rotateX(-pi/2).translate(0,y,0),key,style)
}

function tube(b,y,h,r,style,n=8,top=r,caps=true) {
  b.rod([0,y,0],[0,y+h,0],r,style,n,top,caps)
}

export function flat(b,key,x,z,y,w,d,style=0xffffff){
  const l=x-w*.5, r=x+w*.5, f=z+d*.5, a=z-d*.5
  b.quad([l,y,f],[r,y,f],[r,y,a],[l,y,a],style,key?patch(key):undefined)
}

export function plate(b) {
  flat(b,'plate',0,0,.035,2.98,1.75,{color:0xfff6dc,kind:'iron'})
  if(!b.close)return
  // Sealant worked in around the corners, still soft at the edges.
  for(const angle of [0,pi]){
    b.push(0,0,0,angle)
    b.quad([-1.49,0,.875],[1.49,0,.875],[1.49,.035,.875],[-1.49,.035,.875],iron)
    b.quad([1.49,0,.875],[1.49,0,-.875],[1.49,.035,-.875],[1.49,.035,.875],iron)
    b.quad([-1.54,.007,.89],[.715,.007,.94],[1.53,.007,.894],[-1.49,.007,.78],rubber)
    b.tri([1.51,.008,.86],[1.58,.008,-.36],[1.44,.008,-.935],rubber)
    b.tri([-1.48,.038,.88],[-.46,.038,.859],[-1.129,.038,.883],0xe2ab68)
    b.pop()
  }
}

export function wrench(b){
  // Red cast-iron shank, ground-flat handle, a toothed jaw and thumbwheel.
  const enamel={color:0xe55327,kind:'paint'}
  b.box(-.065,.023,0,.502,.041,.063,enamel)
  flat(b,null,-.09,0,.047,.346,.033,0x8e2b2b)
  b.box(.126,.027,-.008,.127,.053,.129,enamel)
  b.box(.185,.023,.026,.037,.048,.087,iron)
  b.box(.166,.026,-.06,.26,.041,.035,tin)
  b.box(.29,.026,-.01,.049,.053,.135,iron)
  b.box(.276,.026,.047,.053,.051,.041,iron)
  b.rod([.093,.032,-.06],[.145,.032,-.06],.033,iron,8)
  for(const x of [.1,.117,.134])b.rod([x,.032,-.06],[x+.005,.032,-.06],.035,tin,8,.035,false)
  for(let i=0;i<5;i++){
    flat(b,null,.203,-.009+i*.017,.05,.017,.009,tin)
  }
  flat(b,null,-.281,0,.047,.035,.026,tar)
}

export function stack(b,h) {
  const n=b.close?20:16
  // Weighted, stepped foot, then a hollow upper pipe with a rolled rim.
  tube(b,0,.167,.591,iron,n,.53)
  sleeve(b,.15,h-.019,.365,.343,n,'stack',jacket)
  if(!b.close){
    disc(b,h,.347,n,null,rubber)
    for(const t of [.315,.762])tube(b,.103+t*(h-.17),.061,.379-.022*t,iron,n,.379-.022*t,false)
    return
  }
  const label=new CylinderGeometry(.36,.362,.272,4,1,true,.8*pi,.4*pi)
  print(b,label.translate(0,.286+.344*(h-.169),0),'hot',jacket)
  tube(b,.159,.147,.472,copper,16,.386,false)
  for(const a of [0,pi/2,pi,pi*1.5]){
    b.push(0,0,0,a)
    b.box(0,.235,.427,.081,.236,.123,iron)
    b.box(0,.328,.395,.112,.059,.096,tin)
    b.rod([0,.252,.49],[0,.252,.514],.033,copper,6)
    b.pop()
  }
  // A pair of compression collars. A bolt and its folding lug show
  // how the two halves fit together.
  for(const t of [.315,.762]){
    const y=.15+t*(h-.17), r=.366-.022*t
    tube(b,y-.047,.067,r+.012,iron,n,r+.012,false)
    tube(b,y-.026,.029,r+.013,tin,n,r+.013,false)
    b.push(0,y,0,2.233)
    b.box(0,0,r+.011,.143,.072,.072,iron)
    b.rod([-.105,0,r+.051],[.105,0,r+.051],.019,tin,6)
    b.pop()
  }
  tube(b,h-.062,.062,.36,copper,n,.374,false)
  disc(b,h,.374,n,null,tin,.304)
  sleeve(b,h-.407,h,.31,.304,n,null,iron)
  disc(b,h-.404,.31,n,null,rubber)
}

export function cone(b,fallen) {
  if(fallen)b.push(new Matrix4().makeRotationZ(-pi/2-.269).setPosition(0,.241,0))
  b.box(0,.032,0,.462,.064,.462,rubber)
  sleeve(b,.054,.756,.206,.038,b.close?12:6,'cone',jacket)
  if(b.close){
    tube(b,.063,.037,.214,0xe0481c,8,.201,false)
    disc(b,.756,.039,6,null,0xfcad5e,.024)
    disc(b,.751,.025,6,null,rubber)
    if(fallen){
      disc(b,-.003,.184,12,null,0xa83522,.142)
      disc(b,-.002,.142,12,null,tar)
    }
    // Worn through to the pale compound on the heel of the shoe.
    b.tri([-.22,.066,.21],[-.06,.066,.216],[-.212,.066,.19],0x84676a)
  }
  if(fallen)b.pop()
}

function lantern(b){
  // Two cast Fresnel faces share a weathered battery housing.
  b.box(0,.013,0,.244,.211,.157,0xd57523)
  b.rod([0,.23,-.059],[0,.23,.059],.128,0x9a4223,b.close?12:8)
  if(b.close){
    b.box(0,.012,0,.259,.074,.162,0xab461f)
    b.box(.008,.009,0,.136,.057,.166,0x723b29)
    b.box(0,.09,0,.217,.026,.174,{color:0xfa9c34,kind:'light',glow:.68})
    b.box(0,.364,0,.125,.017,.035,iron)
    for(const side of [-1,1])b.box(.058*side,.34,0,.017,.059,.035,iron)
  }
  for(const angle of [0,pi]){
    b.push(0,0,0,angle)
    // The lens bulges slightly beyond the iron lip.
    if(b.close)b.rod([0,.23,.049],[0,.23,.072],.12,iron,12,.116,false)
    const z=b.close?.073:.061
    b.push(new Matrix4().makeRotationX(pi/2).setPosition(0,.23,z))
    disc(b,0,.109,b.close?12:8,'lens',flash)
    b.pop()
    b.pop()
  }
}

export function barricade(b) {
  // A-frame, safety rails splayed with the legs, captive top hinge.
  for(const side of [-1,1]){
    for(const x of [-.624,.624]){
      b.beam([x,.02,.34*side],[x,1.146,0],.087,.053,tin,[0,0,1])
      if(b.close)b.box(x,.038,.334*side,.156,.076,.126,rubber)
    }
    for(const [y,w,h,key] of [[.91,1.576,.333,'stripe'],[.364,1.434,.27,'lower']]){
      const z=.303*(1.146-y)+.042
      b.push(new Matrix4().makeRotationX(-side*.294).setPosition(0,y,side*z))
      b.push(0,0,0,side===1?0:pi)
      if(b.close)b.box(0,0,0,w,h,.045,key==='stripe'?0xd66335:0xb68862)
      const a=w*.5, t=h*.5
      b.quad([-a,-t,.026],[a,-t,.026],[a,t,.026],[-a,t,.026],jacket,patch(key))
      b.pop()
      b.pop()
    }
  }
  if(b.close){
    for(const x of [-.624,.624]){
      b.rod([x-.068,1.114,0],[x+.068,1.114,0],.056,iron,6)
      b.rod([x-.075,1.114,0],[x+.075,1.114,0],.031,tin,5)
      b.box(x,.39,0,.041,.022,.489,iron)
    }
    b.box(.521,1.024,0,.086,.179,.298,iron)
  }
  b.push(-.616,1.163,0,-.068)
  lantern(b)
  b.pop()
}

function breakTime(b,cup) {
  for(const [x,z,yaw,y] of [[-.21,.14,-.44,.002],[-.142,.172,.56,.024]]){
    b.push(x,y,z,yaw)
    flat(b,'glove',0,0,0,.168,.29,{color:0xe9a055,kind:'cloth',ao:.34})
    // Bend the printed leather over the knuckles.
    const point=(u,v)=>[(u-.5)*.16,.002+Math.sin(pi*u)*Math.sin(pi*v)*.032,(.5-v)*.279-.008]
    for(const u of [0,.5]){
      for(const v of [0,.25,.5,.75]){
        const s=u+.5, t=v+.25
        b.quad(point(u,v),point(s,v),point(s,t),point(u,t),{color:0xfff3dc,kind:'cloth'},
          [sample('glove',u,v),sample('glove',s,v),sample('glove',s,t),sample('glove',u,t)])
      }
    }
    b.pop()
  }
  if(!cup)return
  // Tiny paper cup on the improvised lunch table, lid ajar.
  b.push(.307,0,-.105,-.55)
  disc(b,.002,.055,10,null,0x623333)
  sleeve(b,0,.166,.041,.055,10,'coffee',{color:0xf7fff9,kind:'paper'})
  tube(b,.163,.011,.059,0xf7ddc7,10)
  b.push(new Matrix4().makeRotationZ(.068))
  tube(b,.172,.014,.056,0xefefdb,10,.05)
  flat(b,null,.033,0,.187,.014,.026,tar)
  b.pop()
  b.pop()
}

export function reel(b,upright) {
  // The holed flanges sit either side of a tightly wound bundle.
  const n=b.close?20:10
  if(upright)b.push(new Matrix4().makeRotationX(pi/2).setPosition(0,.588,-.438))
  sleeve(b,.068,.81,.449,.449,n,'hose',{color:0xffffff,kind:'paint'})
  for(const top of [false,true]){
    if(!top)b.push(new Matrix4().makeRotationX(pi).setPosition(0,.876,0))
    tube(b,.804,.072,.588,plywood,n,.588,false)
    disc(b,.876,.588,n,'spool',{color:0xffffff,kind:'wood'},.062)
    if(b.close)disc(b,.804,.588,n,null,plywood,.434)
    if(!top)b.pop()
  }
  if(b.close){
    sleeve(b,.003,.875,.062,.062,8,null,rubber)
    // In raking light the gaps between turns read as ink lines. Two
    // straps hold the rest of the bundle behind the free, crossing end.
    for(let i=1;i<8;i+=2)tube(b,.068+i*.092-.009,.013,.452,0x19172c,n,.452,false)
    for(const a of [1.668,-2.586]){
      b.push(0,0,0,a)
      b.box(0,.443,.454,.041,.717,.009,0xf5a738)
      b.box(0,.573,.458,.06,.055,.018,iron)
      b.box(0,.582,.471,.045,.017,.018,tin)
      b.pop()
    }
    if(!upright){
      b.push(0,.877,0)
      breakTime(b,true)
      b.pop()
    }
  }
  if(upright){
    b.pop()
    if(b.close){
      for(const x of [-.381,.381])b.box(x,.056,.023,.162,.112,1.102,plywood,x*.2)
    }
  }
}

export function spoolLead(b,upright) {
  // The loose turn crossing the bundle continues out along the plate.
  const path=[]
  for(let i=0;i<=16;i++){
    const t=i*pi/8, r=i===0?.434:.471
    path.push(upright?new Vector3(r*Math.cos(t),.588-r*Math.sin(t),-.239+i*.019)
      :new Vector3(r*Math.sin(t),.492-.019*i,r*Math.cos(t)))
  }
  if(upright)path.push(new Vector3(.531,.321,.193),new Vector3(.683,.121,.418))
  else path.push(new Vector3(.297,.143,.516),new Vector3(.513,.092,.644))
  path.push(new Vector3(.817,.067,.55),new Vector3(1.081,.071,.417),
    new Vector3(1.265,.069,.18),new Vector3(1.219,.069,-.193),
    new Vector3(1.295,.069,-.368),new Vector3(1.537,.069,-.455))
  b.mesh(new TubeGeometry(new CatmullRomCurve3(path),38,.031,5,false),cord)
  b.rod([1.507,.069,-.447],[1.61,.069,-.485],.044,copper,6)
  b.rod([1.594,.069,-.482],[1.687,.069,-.508],.035,tin,6)
}

export function pail(b,brush) {
  const color={color:brush?0x327980:0xd06432,kind:'paint'}
  tube(b,.012,.434,.175,color,b.close?12:8,.21,!b.close)
  if(!b.close)return
  tube(b,.314,.078,.207,0xe1dac4,12,.215,false)
  tube(b,.424,.031,.221,tin,12,.221,!brush)
  tube(b,.004,.019,.18,iron,12,.18,false)
  // Wire handle, rubber grip and paint down the side.
  for(const side of [-1,1]){
    b.rod([side*.203,.357,0],[side*.115,.175,-.223],.009,tin,4)
    b.rod([side*.202,.35,0],[side*.218,.35,0],.023,iron,6)
  }
  b.rod([-.125,.175,-.223],[.125,.175,-.223],.021,rubber,6)
  if(brush){
    disc(b,.455,.221,12,null,tin,.192)
    sleeve(b,.32,.455,.181,.192,12,null,{color:0x27374c,kind:'iron'})
    disc(b,.321,.186,12,null,{color:0x55bfed,kind:'paint',glow:.18})
    b.tri([-.163,.324,.022],[-.077,.324,.12],[.016,.324,.146],0xdce1d9)
    b.beam([.127,.392,.046],[.298,.738,-.025],.044,.029,plywood)
    b.beam([.109,.357,.055],[.156,.448,.034],.094,.038,tin)
    b.beam([.08,.32,.065],[.112,.391,.05],.093,.039,0x42788f)
    b.tri([.041,.456,-.21],[.076,.455,-.206],[.07,.129,-.177],0x5dbef2)
    b.tri([-.151,.436,-.162],[-.124,.44,-.172],[-.133,.271,-.157],0x61a2c9)
  }else{
    b.push(.156,.453,-.125)
    breakTime(b,false)
    b.pop()
  }
}
