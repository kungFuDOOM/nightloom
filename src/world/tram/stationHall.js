import {seal} from './cabin.js'
import {
  sides, ink, navy, steel, nickel, brass, gold, red, oxide, cream, teal, copper, mint,
  glass, sky, warm, lamp, neon, dot, granite, stone, type, plate, tread, pin
} from './stationKit.js'

const gate={grip:false,roof:false,tag:'prop'}
const pad={kind:'stone',color:0xab9680}
const dim={kind:'glass',color:0x2d364b,ao:.78}

// Main girders below the floor. The platform wraps each shallow receiving
// pit on three sides. Rope tails continue inside to the two head sheaves.
function deck({b,t,solid,island,floor}) {
  const color=island?teal:oxide
  b.box(0,-1.026,.1,17.44,.912,13.8,ink)
  solid(0,floor-1.026,.1,17.44,.912,13.8)
  function pier(x,z,w,d) {
    b.box(x,-.298,z,w,.596,d,pad)
    solid(x,floor-.298,z,w,.596,d,{tag:'platform'})
    for(let k=1;k<d/1.32;k++)tread(t,x,.005,z-d/2+1.32*k,w,.031,granite)
    for(let k=1;k<w/1.48;k++)tread(t,x-w/2+k*1.48,.005,z,.025,d,granite)
  }
  pier(0,-.78,4.34,12.04)
  pier(0,6.12,17.44,1.76)
  for(const s of sides){
    pier(s*7.525,-.78,2.39,12.04)
    for(const j of sides) {
      const x=s*(4.25+2.08*j),u=x+s*j*.224
      b.box(x,-.308,-.78,.103,.6,12.04,color)
      tread(t,u,.012,-.78,.392,11.99,gold)
      tread(t,u+s*j*.206,.011,-.78,.047,11.99,ink)
      for(let k=-19;k<=15;k++)tread(t,u,.019,k*.325,.263,.05,ink)
      // Handrail sections stop at the double doors.
      for(const [z,d] of [[-3.962,5.43],[3.199,3.91]]) {
        t.box(x,1.12,z,.102,.08,d,brass)
        t.box(x,.727,z,.052,.044,d,steel)
        t.box(x,.167,z,.093,.207,d,navy)
        solid(x,floor+.565,z,.1,1.13,d,gate)
        for(let k=-1;k<=1;k++)t.box(x,.571,z+d*k*.49,.078,1.142,.084,k?navy:steel)
      }
      t.box(x,.615,1.26,.166,1.23,.209,navy)
      t.box(x,1.244,1.26,.174,.067,.227,lamp)
      t.box(x,.623,-1.272,.166,1.246,.209,navy)
      t.box(x,1.254,-1.272,.174,.067,.227,dot)
    }
    b.box(0,-1.064,s*6.908+.1,17.57,.989,.116,color)
    t.box(0,-1.451,s*6.962+.1,17.71,.173,.277,brass)
    b.box(s*8.702,-1,.1,.115,.948,13.83,color)
    t.box(s*8.724,-1.426,.1,.243,.148,13.94,brass)
    b.box(s*4.25,-.547,-.808,3.94,.093,11.97,steel)
    for(const j of sides) {
      t.box(s*4.25+j*1.566,-.428,-1.081,.127,.121,11.191,ink)
      t.box(s*4.25+j*1.566,-.366,-1.081,.156,.044,11.191,nickel)
    }
    for(let k=0;k<8;k++) {
      t.box(s*4.25,-.472,-6.32+k*1.43,3.97,.082,.202,ink)
      t.box(s*4.25,-1.537,-6.23+k*1.803,8.43,.282,.258,color)
    }
    for(const x of [3.1,6.21,8.45]) t.box(s*x,-1.677,.1,.258,.16,13.65,steel)
  }
  for(const u of [-7.5,0,7.5]) {
    const w=u?2:4.317,z=-6.627
    t.box(u,1.094,z,w,.096,.107,brass)
    t.box(u,.69,z,w,.058,.061,steel)
    for(let i=-2;i<=2;i++)t.box(u+i*w*.24,.55,z,.083,1.1,.084,navy)
    solid(u,floor+.55,z,w,1.1,.11,gate)
  }
}

function nameBoard(b,t,word,x,y,z,w,h,symbol=true) {
  b.box(x,y,z,w,h,.259,navy)
  t.push(x,y,z+.13)
  const a=symbol?h*1.057:.17
  for(const s of sides) {
    t.box(0,s*(h*.5-.049),.016,w+.037,.071,.093,brass)
    plate(t,0,s*(h*.5-.151),.022,w-.146,.03,cream)
    if(symbol)seal(t,s*(w*.5-a*.536),0,.04,h*.289)
    for(const k of sides)pin(t,s*(w*.5-.086),k*(h*.5-.145),.03,.028,nickel,6)
  }
  type(t,word,.015,-.044,.027,w-2*a,h*.549,ink,.18)
  type(b,word,x,y,z+.169,w-2*a,h*.549,lamp)
  t.pop()
}

// Four iron half-height returns lead into a tall bank of windows. Open
// bays at eye level keep the river visible through and between the cars.
function wall({b,t,solid,island,floor},s) {
  const yaw=s*Math.PI*.5
  b.push(s*8.508,0,.1,yaw)
  t.push(s*8.508,0,.1,yaw)
  const girder=island?teal:oxide
  const edge=island?stone:copper
  const lite=island?neon:lamp
  const top=11.107
  b.box(0,.546,0,13.82,1.092,.282,teal)
  t.box(0,1.096,0,13.9,.114,.368,brass)
  b.box(0,7.806,0,13.66,6.57,.162,dim)
  solid(s*8.508,floor+.556,.1,.331,1.112,13.804,gate)
  solid(s*8.508,floor+7.806,.1,.166,6.57,13.66)
  for(let i=-2;i<=2;i++) {
    const x=3.328*i
    b.box(x,top/2,0,island?.45:.302,top,.44,girder)
    solid(s*8.508,floor+top/2,.1-s*x,island?.548:.457,top,.39)
    t.box(x,top/2,.222,.233,top,.126,edge)
    t.box(x,6.386,.295,.104,island?8.912:6.9,.04,island?cream:brass)
    t.box(x,.784,0,.487,1.563,.583,navy)
    t.box(x,1.591,0,.534,.094,.65,brass)
    t.box(x,4.53,0,.591,.236,.667,steel)
    if(i===2)continue
    const mid=x+1.664
    for(const d of sides) {
      for(let j=-1;j<=1;j++){
        const u=mid+j*.982
        const lit=(j+3*i+s)%5===0
        plate(t,u,7.91,d*.103,.912,6.062,lit?warm:(i+j)%2?sky:glass)
        plate(t,u-.311,8.32,d*.112,.155,3.294,lit?cream:nickel,.324)
        plate(t,u,8.91,d*.114,.92,.063,ink)
        plate(t,u,5.826,d*.114,.92,.087,ink)
      }
      plate(t,mid,9.616,d*.133,3.114,.133,navy)
      plate(t,mid,.47,d*.16,2.742,.606,navy)
      plate(t,mid,.476,d*.17,2.649,.521,girder)
    }
    if(island) {
      for(const q of sides)t.box(mid+q*.621,7.9,.2,.113,5.844,.265,brass)
      t.box(mid,7.825,.2,.168,6.284,.267,stone)
      t.box(mid,7.826,.357,.077,5.485,.092,lite)
    } else {
      for(const q of sides) {
        t.beam([mid+q*1.59,4.74,.152],[mid-q*1.59,10.73,.152],.105,.145,teal,[0,0,1])
        t.beam([mid+q*1.62,3.303,0],[mid+q*.664,4.584,0],.148,.194,girder)
      }
      t.box(mid,7.689,.181,.385,.526,.199,oxide)
      pin(t,mid,7.689,.29,.122,brass,8)
    }
  }
  b.box(0,4.563,0,13.961,.344,.59,teal)
  t.box(0,4.357,0,13.997,.087,.649,brass)
  b.box(0,10.674,0,13.94,.608,.531,girder)
  b.box(0,10.617,.282,13.88,.079,.136,lite)
  t.box(0,9.97,0,13.88,.294,.464,navy)
  // A sign on the open part of the wall faces the avenue approaches.
  nameBoard(b,t,'RIVER TRAM',0,3.654,.319,9.738,1.11)
  solid(s*8.827,floor+3.654,.1,.259,1.11,9.738)
  b.pop()
  t.pop()
}

function machinery(b,t,x) {
  const y=6.24
  b.push(x,y,5.333)
  t.push(x,y,5.333)
  // Wheel faces run parallel to the ropes. The guides take up the
  // remaining 96 cm between the two returning strands.
  for(const s of sides) {
    b.rod([s*.48,1.36,0],[s*.48,1.36,-5.333],.09,steel,6)
    b.rod([s*.48,-1.36,0],[s*.48,-1.36,-1.005],.071,ink,5)
    t.push(s*.48,0,0,s*Math.PI/2)
    t.rod([0,0,-.188],[0,0,.188],1.349,ink,20,1.349,false)
    for(const a of sides) {
      const rim=(j,r)=>[r*Math.sin(j*Math.PI/12),r*Math.cos(j*Math.PI/12),.19*a]
      for(let i=0;i<24;i++) {
        t.quad(rim(i,1.353),rim(i+1,1.353),rim(i+1,1.136),rim(i,1.136),red)
        if(i%3===0)t.quad(rim(i-.33,1.152),rim(i+.33,1.152),rim(i+1,.2),rim(i-1,.2),brass)
      }
      pin(t,0,0,.203*a,.292,oxide,12)
    }
    t.pop()
    t.box(s*.987,-.21,0,.21,.874,.982,brass)
    t.box(s*.987,-1.467,0,.31,1.775,.361,teal)
  }
  t.rod([-1.253,0,0],[1.253,0,0],.182,nickel,8)
  t.box(0,-2.23,0,3.441,.266,1.264,steel)
  b.pop()
  t.pop()
}

function terminus({b,t,solid,floor,island}) {
  const girder=island?teal:oxide
  const city=island?'MANHATTAN':'BROOKLYN'
  const dest=island?'BROOKLYN':'MANHATTAN'
  b.box(0,5.483,6.876,17.164,10.966,.281,dim)
  solid(0,floor+5.483,6.876,17.164,10.966,.281,{tag:'bridge'})
  for(let i=-5;i<=5;i++) {
    const x=i*1.525
    for(const [y,h] of [[2.48,3.93],[7.46,5.5]]) {
      plate(t,x,y,7.038,1.378,h,(i+1)%5===0?warm:i%3===0?sky:glass)
      plate(t,x-.522,y+.061,7.051,.19,h-.22,i%2?sky:nickel,.56)
      plate(t,x+.328,y+.47,7.054,.091,h*.57,i%2?mint:sky,.212)
      plate(t,x,y,7.057,1.378,.09,navy)
      plate(t,x,y,6.719,1.398,h,(i+1)%3===0?warm:glass)
      plate(t,x,y+.827,6.703,1.398,.092,steel)
    }
    t.box(x+.731,5.487,6.91,.117,10.964,.461,teal)
    plate(t,x+.739,5.49,7.161,.058,10.334,brass)
  }
  b.box(0,4.567,6.957,17.224,.428,.48,girder)
  b.box(0,10.476,6.951,17.295,.689,.51,girder)
  t.box(0,.283,6.953,17.135,.598,.356,teal)
  for(const s of sides) {
    const x=s*4.25
    machinery(b,t,x)
    b.box(x,1.79,5.94,3.72,3.58,1.681,teal)
    solid(x,floor+1.79,5.94,3.72,3.58,1.681)
    t.box(x,3.528,5.874,3.87,.281,1.73,brass)
    t.box(x,3.866,5.293,3.841,.262,.233,navy)
    t.box(x,3.855,5.161,3.457,.086,.075,lamp)
    t.push(x,1.796,5.074,Math.PI)
    plate(t,0,0,.01,3.408,3.199,ink)
    for(let k=0;k<8;k++)plate(t,0,.45-k*.211,.021,2.918,.119,steel)
    for(const d of sides)t.box(d*1.219,-.17,.136,.251,2.235,.322,ink)
    type(t,(s>0)===island?'01':'02',0,1.067,.041,1.06,.71,cream)
    t.pop()
    b.box(x,10.953,-.066,.28,.42,13.562,navy)
    t.box(x,10.749,-.066,.146,.114,13.61,brass)
    for(const q of sides) {
      const u=x+1.883*q
    t.box(u,11.078,.01,.148,.561,13.432,steel)
      for(let k=-1;k<=1;k++)b.box(u,10.723,4.134*k,.166,.11,3.781,lamp)
    }
  }
  nameBoard(b,t,city,0,5.4,7.272,14.426,1.533)
  solid(0,floor+5.4,7.272,14.426,1.533,.259)
  b.box(0,2.137,4.369,3.06,4.274,4.721,teal)
  solid(0,floor+2.137,4.369,3.06,4.274,4.721)
  t.push(0,0,2.01,Math.PI)
  for(const s of sides){
    t.box(s*.491,1.302,.067,.955,2.604,.185,steel)
    plate(t,s*.49,1.446,.171,.713,1.714,glass)
    plate(t,s*.53,1.463,.186,.137,1.574,sky,.243)
    t.box(s*1.094,1.363,.143,.161,2.726,.236,brass)
    plate(t,s*.569,.44,.166,.726,.121,nickel)
  }
  t.box(0,2.785,.127,2.454,.478,.229,navy)
  type(t,'EXIT',0,2.785,.25,1.77,.274,lamp)
  t.box(0,3.214,.064,3.131,.145,.481,brass)
  seal(t,0,3.785,.041,.397)
  t.pop()
  for(const s of sides) {
    b.push(s*7.264,0,5.997,Math.PI)
    t.push(s*7.264,0,5.997,Math.PI)
    nameBoard(b,t,dest,0,2.948,0,2.397,.592,false)
    t.pop()
    b.pop()
    for(const k of sides)t.box(s*7.264+.914*k,1.53,6.076,.075,3.064,.088,navy)
  }
  b.push(0,0,0,Math.PI)
  t.push(0,0,0,Math.PI)
  nameBoard(b,t,city,0,-1.325,7.036,15.715,1.477)
  t.pop()
  b.pop()
  solid(0,floor-1.325,-7.036,15.715,1.477,.259,{tag:'pier'})
}

// Flared knees turn from the water-side uprights into the head beam.
// The metal section is cut parallel to the ceiling at each break, so
// the slope used by the player follows the visible underside.
function portal({b,t,solid,island,floor},s) {
  const color=island?teal:oxide
  const band=island?stone:copper
  const light=island?neon:lamp
  const x=s*8.438
  b.box(x,5.427,-6.709,.531,10.854,.413,color)
  t.box(x,5.478,-6.988,.297,10.937,.215,band)
  t.box(x,6.112,-7.112,.119,8.367,.111,island?neon:brass)
  t.box(x,2.834,-7.069,.488,1.669,.259,navy)
  t.box(x,2.828,-7.206,.296,1.375,.072,light)
  for(const q of sides)t.box(x,2.838+q*.812,-7.11,.627,.138,.348,brass)
  const path=island?[[8.301,5.88],[7.458,8.724],[6.259,10.191],[5.222,10.694]]
    :[[8.334,5.39],[7.953,7.833],[7.221,9.343],[6.186,10.251],[5.177,10.687]]
  for(let i=0;i<path.length-1;i++){
    const [a,y]=path[i],[c,h]=path[i+1]
    const u=s*a,v=s*c
    const rise=Math.min(11.058-h,[1.322,.798,.546,.471][i])
    b.quad([u,y,-6.886],[v,h,-6.886],[v,h,-6.45],[u,y,-6.45],band)
    for(const z of [-6.886,-6.45]) {
      b.quad([u,y,z],[v,h,z],[v,h+rise,z],[u,y+rise,z],color)
      const front=z< -6.5?z-.017:z+.017
      t.quad([u,y+.082,front],[v,h+.082,front],[v,h+.198,front],[u,y+.198,front],light)
      t.quad([u,y+rise-.114,front],[v,h+rise-.114,front],[v,h+rise,front],[u,y+rise,front],brass)
    }
    solid((u+v)/2,floor+(h+y+rise)*.5,-6.668,.427,rise,a-c,{yaw:s*Math.PI*.5,slope:(h-y)/(c-a),grip:false})
    if(i>0) {
      t.box(u,y+.416,-6.651,.207,.691,.506,steel)
      for(const k of sides)pin(t,u,y+.409+k*.191,-6.921,.058,brass,8)
    }
  }
  if(island) {
    for(let j=0;j<3;j++) {
      const h=1.491+j*.295
      t.box(s*(7.422+.227*j),10.701-h/2,-6.647,.16,h,.32,brass)
      t.box(s*(7.422+.227*j),10.701-h/2,-6.825,.068,h,.076,light)
    }
  }else{
    const u=s*7.635
    t.rod([u,9.914,-6.511],[u,9.914,-6.857],.52,teal,16)
    pin(t,u,9.914,-6.869,.445,brass)
    pin(t,u,9.914,-6.877,.351,ink)
    for(let j=0;j<6;j++) {
      const a=j*Math.PI/3
      pin(t,u+.259*Math.sin(a),9.914+.259*Math.cos(a),-6.891,.069,lamp,7)
    }
    pin(t,u,9.914,-6.896,.123,oxide,9)
  }
  for(let i=0;i<9;i++) {
    const u=(i+.5)*.931*s
    t.box(u,-1.153,-6.899,.103,.984,.114,brass)
    t.box(u,-1.646,-6.921,.144,.125,.189,steel)
  }
  for(const [offset,w] of [[1.089,2.036],[7.521,2.296]]){
    const u=s*offset
    t.box(u,-.303,-6.797,w,.48,.087,teal)
    plate(t,u,-.464,-6.851,w-.07,.058,brass)
    for(let i=-3;i<=3;i++) {
      const x=u+i*.264
      plate(t,x,-.227,-6.864,.185,.106,ink)
      plate(t,x,-.183,-6.881,.134,.025,copper)
    }
  }
  // The departure gantry hangs outside the loading gauge of the car.
  t.box(s*6.993,5.331,-6.881,1.235,.864,.212,navy)
  t.box(s*6.993,5.81,-6.881,1.312,.116,.244,brass)
  for(const k of sides)t.box(s*6.993+k*.42,8.217,-6.844,.063,4.83,.071,steel)
  t.push(s*6.993,5.331,-6.999,Math.PI)
  type(t,(s>0)===island?'01':'02',0,0,.018,.87,.534,lamp)
  t.pop()
}

export function hall(site) {
  const {b,t,floor}=site
  b.push(0,floor,0)
  t.push(0,floor,0)
  deck(site)
  for(const s of sides){
    wall(site,s)
    portal(site,s)
  }
  terminus(site)
  b.pop()
  t.pop()
}
