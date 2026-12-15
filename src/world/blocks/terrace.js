import { rng } from '../batch.js'

// The ledges are inhabited. Each one gets a little of the building's paint
// colour, weathered wood, and evidence of the last person to come outside.
const colours=[
  [0x346478,0xe68b49],[0xa84937,0xf2bc72],[0x963945,0xe7994d],
  [0x4c526a,0xdb754a],[0x317469,0xf3c568],[0xcb924e,0x296569],[0x903d35,0xe6a261]
]
const material=(color,kind,ao=1)=>({color,kind,ao})
const iron=material(0x3d3843,'iron'), black=material(0x231d32,'iron',.74)
const pine=material(0xb17747,'wood'), oak=material(0x724336,'wood')
const gold=material(0xd59646,'zinc'), zinc=material(0x7f8781,'zinc')
const linen=material(0xffdfb3,'cloth'), china=material(0xf4cea5,'ceramic')
const lacquer=material(0x423145,'wood')
const lamp={color:0xffca74,glow:1.82}, signs=[-1,1]
const TAU=2*Math.PI

// FrontSide batch. Two thin surfaces are visible on a turned leaf or cloth.
function sheet(b,c,...pts){
  if(pts.length===4){
    b.quad(...pts,c)
    b.quad(...pts.reverse(),c)
  }else{
    b.tri(...pts,c)
    b.tri(...pts.reverse(),c)
  }
}

function floor(b,x,y,z,w,d,c){
  const a=x-w*.5,r=x+w*.5,v=z+d*.5,f=z-d*.5
  b.quad([a,y,v],[r,y,v],[r,y,f],[a,y,f],c)
}
function wire(b,p,q,r=.017,c=iron){
  b.rod(p,q,r,c,4,r,false)
}
function tube(b,x,y,z,r,h,c,t=r,n=7){
  b.rod([x,y,z],[x,y+h,z],r,c,n,t)
}
function rug({b,tint,accent},x,z,w,d){
  floor(b,x,.013,z,w,d,tint)
  const motif=(x,y,w,d,c)=>b.quad([x-w,y,z],[x,y,z+d],[x+w,y,z],[x,y,z-d],c)
  for(const j of signs){
    floor(b,x,.021,z+j*(d*.5-.08),w,.029,accent)
    floor(b,x+j*(w*.5-.13),.023,z,.063,d-.219,linen)
    for(let k=0;k<9;k++)floor(b,x+j*w*.5,.018,z+d*(k-4)/10,.167,.046,linen)
  }
  for(let i=-1;i<=1;i++){
    const u=x+i*w*.266
    motif(u,.023,.118*w,.304*d,accent)
    motif(u,.029,.086*w,.219*d,oak)
    motif(u,.033,.038*w,.125*d,linen)
  }
}

// Each folded blade catches the sun on just one edge.
function rosette({b,rand},x,y,z,size,n){
  const leaf=[0x77954f,0x387563,0x41613d,0x9a972e]
  for(let k=0;k<n;k++){
    const a=k*2.4, ux=Math.sin(a),uz=Math.cos(a)
    const h=size*(1.122+1.327*rand()),r=size*(.462+.731*rand())
    const rim=(u,v,w)=>[x+ux*r*u+uz*w*size,y+h*v,z+uz*r*u-ux*w*size]
    const start=rim(0,0,0),tip=rim(1,k%3?.83:.45,0),fold=rim(.58,.84,0)
    const c=material(leaf[k%4],'leaf')
    for(const j of signs){
      const edge=rim(.47,.61,j*.288)
      sheet(b,c,start,edge,fold)
      sheet(b,j===1?c:material(leaf[(k+3)%4],'leaf'),fold,edge,tip)
    }
  }
}
function planter(t,x,z,w=1.46,trellis=false){
  const {b,rand,tint,accent,solid}=t
  b.box(x,.244,z,w,.418,.542,tint)
  b.box(x,.461,z,w+.048,.064,.604,pine)
  floor(b,x,.506,z,w-.085,.454,oak)
  for(const j of signs){
    b.box(x+j*(w/2-.166),.253,z,.068,.501,.572,iron)
    b.box(x,.214,z+j*.282,w,.039,.023,accent)
  }
  if(trellis){
    for(const j of signs)b.box(x+j*w*.447,.914,z-.221,.056,1.825,.071,pine)
    for(let k=0;k<4;k++)b.box(x,.823+k*.288,z-.247,w+.014,.049,.039,oak)
    for(let k=-1;k<=1;k++){
      let a=[x+w*.236*k,.492,z]
      for(let j=0;j<5;j++){
        const l=j%2?1:-1
        const p=[x+w*(k*.261+l*.084),.678+j*.243,z-.167]
        wire(b,a,p,.02,0x617043)
        sheet(b,material(j%2?0x688251:0x4b7459,'leaf'),p,[p[0]+.234*l,p[1]+.144,p[2]],[p[0]+.187*l,p[1]-.066,p[2]+.16])
        if(rand()<.55)b.sphere(p[0],p[1]-.064,p[2]+.053,.066,.081,.065,j%2?0xc8492b:0xe9903c,4,2)
        a=p
      }
    }
    solid(x,z-.215,w,.082,1.83)
  }
  const count=Math.max(1,Math.floor(w/.48))
  for(let i=0;i<count;i++)rosette(t,x+w*((i+.5)/count-.5),.505,z,.27+rand()*.109,6)
  if(t.flowers){
    for(let j=0;j<6;j++){
      const a=[x+(rand()-.5)*w*.77,.506,z+(rand()-.5)*.316]
      const p=[a[0]+rand()*.23-.102,.88+.489*rand(),a[2]+.07]
      wire(b,a,p,.019,0x5b833d)
      b.sphere(...p,.119,.083,.128,j%2?t.accent:0xc14b4f,6,3)
    }
  }
  solid(x,z,w,.59,.501)
}

function bistroChair({b,solid,tint},x,z,yaw){
  b.push(x,0,z,yaw)
  for(const j of signs){
    wire(b,[j*.21,.02,.229],[j*.21,.43,-.163],.026)
    wire(b,[j*.21,.02,-.233],[j*.21,.441,.182],.026)
    wire(b,[j*.21,.42,-.17],[j*.21,.898,-.284],.02)
  }
  b.box(0,.453,0,.497,.051,.437,tint)
  b.box(0,.839,-.269,.496,.115,.047,tint)
  b.box(0,.724,-.247,.442,.04,.04,pine)
  b.pop()
  solid(x,z,.497,.492,.878,0,yaw)
}

function cup(b,x,y,z){
  tube(b,x,y,z,.041,.105,china,.058,6)
  tube(b,x,y+.098,z,.042,.015,oak,.042,5)
  wire(b,[x+.048,y+.092,z],[x+.071,y+.035,z],.011,china)
}

function table({b,solid},x,z,w,d=.676){
  for(const j of signs)for(const k of signs){
    const u=x+j*(w/2-.107),v=z+k*(d/2-.081)
    wire(b,[u,.016,v],[u,.728,v],.047,oak)
  }
  b.box(x,.657,z,w-.196,.124,d-.157,oak)
  b.box(x,.752,z,w,.071,d,pine)
  solid(x,z,w,d,.792)
}

function festoon({b,solid,accent},x,z,w){
  const at=k=>[x+w*(k/8-.5),2.34-.372*(1-((k-4)/4)**2),z]
  for(const j of signs){
    const u=x+j*w*.5
    b.box(u,1.205,z,.055,2.41,.056,iron)
    b.box(u,.147,z,.227,.29,.227,accent)
    solid(u,z,.094,.094,2.404)
  }
  for(let k=1;k<=8;k++){
    const p=at(k)
    wire(b,at(k-1),p,.014,black)
    if(k<8){
      tube(b,p[0],p[1]-.088,z,.032,.09,iron,.026,4)
      b.sphere(p[0],p[1]-.125,z,.071,.092,.071,k%3?lamp:{color:0xff7846,glow:1.6},5,3)
    }
  }
}

// Red striped linen over a narrow supper table. A corner lifts in the wind.
function dinner(t,x,z){
  const {b,tint,accent}=t
  table(t,x,z,1.704)
  floor(b,x,.809,z,1.718,.696,linen)
  for(const j of signs){
    bistroChair(t,x+j*1.094,z+j*.113,-j*1.78)
    const u=x+j*.56
    tube(b,u,.817,z,.164,.019,china,.182)
    cup(b,u-.147,.821,z+j*.203)
    const v=z+j*.344
    const at=(n,lo)=>[x+(n-3)*.287,lo?.593+.048*Math.sin(n*3):.811,v+j*(lo?.044+.047*Math.cos(n*2):0)]
    for(let k=0;k<6;k++){
      sheet(b,linen,at(k,1),at(k+1,1),at(k+1,0),at(k,0))
      const hem=u=>{const p=at(u,1);p[2]+=j*.012;return p}
      const high=u=>{const p=hem(u);p[1]+=.053;return p}
      sheet(b,tint,hem(k),hem(k+1),high(k+1),high(k))
    }
    floor(b,x,.82,z+j*.283,1.719,.058,tint)
  }
  tube(b,x,.81,z,.089,.152,accent,.121)
  tube(b,x,.956,z,.121,.124,accent,.049)
  tube(b,x,1.077,z,.039,.068,china,.059)
  for(let j=-2;j<=2;j++){
    const p=[x+j*.052,1.274+.085*Math.cos(j*2),z+j*.034]
    wire(b,[x,1.098,z],p,.01,0x638244)
    b.sphere(...p,.052,.058,.056,j%2?0xe96745:0xe6bd48,4,2)
  }
}

// Feathered lap of timber over the practice room. The cover has been
// pulled back from the keyboard and weighted with the loose score.
function piano(t,x,z){
  const {b,solid,tint}=t
  rug(t,x,z+.205,2.54,1.41)
  b.box(x,.652,z-.12,1.637,1.238,.449,lacquer)
  b.box(x,1.27,z-.119,1.754,.101,.533,oak)
  b.box(x,.7,z+.12,1.691,.109,.603,oak)
  b.box(x,.778,z+.243,1.539,.071,.352,china)
  for(let i=0;i<36;i++){
    if(i%7===2||i%7===6)continue
    const u=x+(i-17.5)*.041
    b.box(u,.831,z+.202,.024,.066,.201,black)
  }
  for(const j of signs){
    b.box(x+.792*j,.454,z+.313,.087,.818,.1,oak)
    b.box(x+.796*j,.874,z+.216,.081,.123,.343,lacquer)
    b.box(x+.781*j,.094,z,.132,.097,.713,oak)
    b.box(x+j*.081,.105,z+.189,.06,.027,.22,gold)
    b.box(x+j*.112,1.035,z+.15,.218,.297,.021,linen,-j*.1)
    for(let n=0;n<3;n++){
      const y=1.101-n*.083
      b.quad([x+j*.112-.084,y,z+.178],[x+j*.112+.082,y,z+.178],
        [x+j*.112+.082,y+.016,z+.178],[x+j*.112-.084,y+.016,z+.178],iron)
    }
  }
  for(let k=0;k<9;k++)floor(b,x+(k-4)*.173,1.331,z-.127,.171,.636,tint)
  const fold=k=>[x+(k-4)*.189,1.224-.086*Math.cos(k*1.64),z+.245-.053*Math.sin(k*1.64)]
  for(let k=0;k<8;k++)if(k<2||k>5){
    sheet(b,tint,fold(k),fold(k+1),[x+(k-3)*.188,1.336,z+.185],[x+(k-4)*.188,1.336,z+.185])
  }
  sheet(b,tint,[x-.38,1.333,z+.18],[x+.38,1.333,z+.18],[x+.38,1.21,z+.2],[x-.38,1.21,z+.2])
  for(const j of signs){
    sheet(b,tint,[x+.774*j,1.335,z-.445],[x+.774*j,1.335,z+.19],
      [x+.926*j,.855,z+.24],[x+.936*j,.71,z-.436])
    b.box(x+j*.253,.266,z+.847,.063,.43,.353,oak)
  }
  b.box(x,.488,z+.847,.682,.1,.387,lacquer)
  solid(x,z,1.71,.809,1.328)
  solid(x,z+.847,.682,.387,.538)
}

function pergola({b,solid,accent},x,z,w){
  const h=2.481
  for(const k of signs){
    const v=z+k*.688
    for(const j of signs){
      const u=x+j*(w/2-.211)
      b.box(u,h*.5,v,.123,h,.124,oak)
      b.box(u,.157,v,.147,.307,.147,iron)
      b.beam([u,h-.448,v],[u-j*.51,h-.029,v],.082,.067,pine)
      solid(u,v,.14,.14,h)
    }
    b.box(x,h,v,w-.135,.147,.147,pine)
  }
  const n=Math.round(w/.406)
  for(let k=0;k<n;k++){
    const u=x+(k/(n-1)-.5)*(w-.151)
    b.box(u,h+.115,z,.127,.128,1.768,oak)
    b.box(u,h+.11,z+.892,.124,.103,.024,accent)
  }
  solid(x,z,w,1.768,.249,h-.068,0,true)
}

function parasol({b,tint,solid},x,z){
  const h=2.415
  const point=(i,r,y)=>[x+r*Math.sin(i*TAU/12),h+y,z+r*Math.cos(i*TAU/12)]
  for(let i=0;i<12;i++){
    const p=point(i,.897,-.352),q=point(i+1,.897,-.352)
    const c=i%2?tint:linen
    sheet(b,c,[x,h,z],p,q)
    sheet(b,c,p,q,point(i+1,.891,-.453),point(i,.891,-.453))
    wire(b,[x,h-.655,z],point(i,.638,-.264),.013,iron)
  }
  tube(b,x,.013,z,.187,.083,iron,.142)
  tube(b,x,.094,z,.026,h-.043,pine)
  tube(b,x,h-.017,z,.071,.085,gold,.044)
  solid(x,z,.111,.111,h)
  solid(x,z,1.63,1.63,.339,h-.357)
}

// Work set aside on a cloth. Vessels run from dry terracotta to glazed cobalt.
function pots(t,x,z){
  const {b,tint,accent}=t
  table(t,x,z,2.294)
  floor(b,x-.28,.806,z,1.307,.679,linen)
  for(let i=0;i<6;i++){
    const u=x+(i-2.5)*.34,v=z+.111*Math.sin(i*4)
    const r=.083+.056*Math.sin(i*2)**2,h=(1.94+Math.cos(2*i))*r
    const color=[tint,accent,china,0xa2482b,0x47716f,0x4e6289][i]
    b.rod([u,.808,v],[u,.837+h,v],r*.65,color,7,r,false)
    b.rod([u,.837+h,v],[u,.89+h+.09*(i%2),v],r,color,7,r*.524,false)
    tube(b,u,.886+h+.09*(i%2),v,r*.511,.051,color,r*.617)
    const lip=j=>[u+Math.sin(j*TAU/5)*r*.461,.942+h+.09*(i%2),v+Math.cos(j*TAU/5)*r*.461]
    for(let k=1;k<4;k++)b.tri(lip(0),lip(k),lip(k+1),black)
  }
  for(let k=0;k<3;k++){
    const u=x-.709+.359*k
    tube(b,u,.037,z,.163,.255,0xb46b48,.203)
    tube(b,u,.286,z,.207,.055,china,.215)
  }
}

function telescope(t,x,z){
  const {b,solid}=t
  for(let j=0;j<3;j++){
    const a=TAU*j/3-.193, v=[Math.sin(a)*.653,Math.cos(a)*.653]
    const p=k=>[x+k*v[0],1.134-k*1.095,z+k*v[1]]
    b.beam(p(0),p(1),.071,.061,pine)
    wire(b,p(.546),[x,.743,z],.02)
    wire(b,p(.92),p(1),.06,iron)
  }
  tube(b,x,1.067,z,.191,.167,iron,.122)
  tube(b,x,1.232,z,.076,.242,gold)
  const axis=u=>[x+u*.502,1.445+u*.467,z+u*.728]
  for(const [a,c,r,s] of [[-.736,.845,.124,china],[-.898,-.711,.053,iron],
    [-.885,-.824,.072,gold],[.727,.921,.16,iron],[.883,.94,.163,gold],[.935,.946,.147,black],[-.21,.12,.153,iron]]){
    b.rod(axis(a),axis(c),r,s,9,r,a===-.885||a===.935)
  }
  b.rod([x-.164,1.314,z],[x+.165,1.314,z],.093,iron)
  solid(x,z,.773,.812,1.549)
}

function luggage({b,solid,tint},x,z){
  b.box(x,.273,z,1.323,.498,.677,tint)
  b.box(x,.527,z,1.361,.094,.709,lacquer)
  for(const j of signs){
    b.box(x+j*.409,.312,z,.085,.561,.735,oak)
    b.box(x+j*.408,.377,z+.384,.117,.153,.041,gold)
  }
  b.box(x,.385,z+.366,.248,.041,.095,gold)
  solid(x,z,1.36,.716,.573)
}

function condenser({b,solid,tint},x,z){
  b.box(x,.681,z,1.624,1.132,.889,zinc)
  b.box(x,1.253,z,1.657,.075,.936,tint)
  b.box(x-.209,.671,z+.451,1.072,.941,.028,black)
  for(let k=0;k<5;k++){
    const a=k*TAU/5,c=Math.cos(a),s=Math.sin(a)
    const p=(u,v)=>[x-.211+u*c-v*s,.671+u*s+v*c,z+.488]
    b.quad(p(0,-.068),p(.418,-.158),p(.399,.032),p(.044,.107),zinc)
  }
  b.rod([x-.211,.671,z+.491],[x-.211,.671,z+.527],.121,iron)
  for(let j=0;j<7;j++)wire(b,[x-.739,.229+.14*j,z+.537],[x+.303,.229+.14*j,z+.537],.018,zinc)
  for(let j=0;j<6;j++)b.box(x+.56,.718+.067*j,z+.463,.314,.031,.038,black)
  for(const j of signs)b.box(x+j*.483,.081,z,.217,.161,.819,iron)
  b.box(x+.561,.494,z+.451,.263,.146,.05,0xde8a37)
  for(let j=0;j<2;j++){
    const c=j?gold:zinc
    const a=[x+.969,.428+j*.157,z+j*.127]
    wire(b,[x+.795,a[1],a[2]],a,.043,c)
    wire(b,a,[a[0],.022,a[2]],.039,c)
    tube(b,a[0],.021,a[2],.064,.066,black,.06,4)
  }
  solid(x,z,1.665,.991,1.287)
}

function laundry({b,solid,tint,accent,rand},x,z){
  const n=6,w=4.181
  for(const j of signs){
    const u=x+j*w/2
    b.box(u,1.02,z,.057,2.041,.059,iron)
    b.box(u,.092,z,.187,.182,.544,zinc)
    solid(u,z,.126,.11,2.043)
  }
  const p=u=>[x+u,1.725+.043*u*u,z+.058*(1-(2*u/w)**2)]
  for(let j=0;j<n;j++){
    const u=w*(j/n-.5)
    wire(b,p(u),p(u+w/n),.017,iron)
    const a=u+.097,span=.496+rand()*.091,h=.509+rand()*.582
    const at=(k,v)=>{
      const [x0,y0,z0]=p(a+k*span)
      return [x0+v*.096,y0-v*h+.047*v*Math.cos(k*8+j),z0+v*(.247+.074*Math.cos(k*10))]
    }
    for(let k=0;k<3;k++){
      if(j===2&&k===1)continue
      const c=[linen,tint,0x3c5368,accent,linen,0x9a594e][j]
      sheet(b,c,at(k/3,0),at(k/3,1),at((k+1)/3,1),at((k+1)/3,0))
      if(j===0||j===3){
        const front=(k,v)=>{const p=at(k,v);p[2]+=.027;return p}
        sheet(b,oak,front(k/3,.78),front(k/3,.87),front((k+1)/3,.87),front((k+1)/3,.78))
      }
    }
    for(const k of [.067,.933])b.box(...at(k,0),.03,.112,.059,pine)
  }
}

// A folding easel with a half-finished study of late sun over the river.
function easel({b,solid,tint,accent},x,z){
  b.beam([x,.028,z-.421],[x,1.67,z],.093,.08,oak)
  for(const j of signs)b.beam([x+j*.549,.034,z+.393],[x+j*.107,2.001,z-.212],.062,.078,pine)
  b.box(x,.89,z+.176,1.251,.074,.241,oak)
  const at=(u,v,offset=0)=>[x+u,.922+v,z+.178-.281*v+offset]
  const mark=(a,c,y,h,col,d=.016)=>b.quad(at(a,y,d),at(c,y,d),at(c,y+h,d),at(a,y+h,d),col)
  sheet(b,linen,at(-.583,0),at(.583,0),at(.583,.912),at(-.583,.912))
  mark(-.514,.513,.072,.774,accent)
  mark(-.514,.514,.062,.267,tint,.025)
  for(let i=0;i<7;i++){
    const u=-.514+i*.145
    mark(u,u+.145,.286,.24+.127*Math.sin(i*8),i%2?oak:iron,.033)
    mark(u,u+.119,.306,.047,linen,.042)
  }
  b.rod(at(.251,.691,.021),at(.251,.691,.054),.107,linen,9)
  tube(b,x-.439,.928,z+.21,.063,.126,tint,.077)
  for(let k=-1;k<=1;k++)wire(b,[x-.439,.993,z+.207],[x-.439+k*.08,1.28-.14*k*k,z+.221],.012,gold)
  solid(x,z,1.195,.68,1.891)
}

// Pull a shade over the slats, with a loose hem on the open side.
function fly({b,tint},x,z,w){
  const L=x-w/2
  for(let k=0;k<8;k++){
    const c=k%2?tint:0x496964
    const hem=(j,h,y)=>[L+w*j/8,2.699+h,z+y]
    const low=j=>hem(j,-.338+.069*Math.sin(j*2.78),1+.048*Math.cos(j*3.83))
    sheet(b,c,hem(k,0,-.874),hem(k+1,0,-.874),hem(k+1,0,.923),hem(k,0,.923))
    sheet(b,c,low(k),low(k+1),hem(k+1,0,.923),hem(k,0,.923))
  }
}

function pendant({b,accent},x,z,h){
  wire(b,[x,2.484,z],[x,h,z],.016,black)
  tube(b,x,h,z,.216,.186,accent,.077,6)
  tube(b,x,h-.033,z,.186,.036,lamp,.196,6)
  b.sphere(x,h-.054,z,.096,.102,.098,lamp,5,2)
}

function vine({b,rand},x,z){
  const leaf=[0x608c46,0x376954,0x53754f,0xa7a237]
  let last
  for(let k=0;k<16;k++){
    const p=[x+k*.227-1.694,2.624+rand()*.151,z+.733+rand()*.14]
    if(last)wire(b,last,p,.046,0x534838)
    for(let j=0;j<7;j++){
      const a=TAU*rand(),r=.176+.214*rand()
      const l=(s,h,d)=>[p[0]+s*Math.sin(a)+d*Math.cos(a),p[1]+h,p[2]+s*Math.cos(a)-d*Math.sin(a)]
      const h=j%3?-.269:.21
      sheet(b,material(leaf[j%4],'leaf'),p,l(r*.62,h*.3,.139),l(r,h,0),l(r*.54,h*.3,-.117))
    }
    if(k%3===1){
      const y=p[1]-.428
      wire(b,p,[p[0],y,p[2]+.134],.018,0x4e745f)
      b.sphere(p[0],y+.037,p[2]+.137,.127,.228,.134,k%2?0xe59e57:0xb64b52,5,3)
    }
    last=p
  }
}

function basket({b,tint},x,z){
  tube(b,x,.013,z,.232,.368,pine,.287,9)
  for(const y of [.067,.186,.334])b.rod([x,y,z],[x,y+.035,z],.235+y*.155,oak,9,.242+y*.155,false)
  for(let j=0;j<4;j++){
    const a=TAU*j/4
    b.sphere(x+.124*Math.sin(a),.369,z+.124*Math.cos(a),.147,.149+.047*Math.cos(j*4),.135,j%2?linen:tint,5,3)
  }
}

function atAngle(t,item,x,z,r,...args){
  const c=Math.cos(r),s=Math.sin(r)
  function solid(u,v,w,d,h,y,yaw=0,grip){
    t.solid(x+c*u+s*v,z+c*v-s*u,w,d,h,y,yaw+r,grip)
  }
  t.b.push(x,0,z,r)
  item({...t,solid},0,0,...args)
  t.b.pop()
}

// Use the same local axes as the wall. Only the more substantial objects
// get collision proxies. A pergola roof can take the weight of a landing.
export function terrace(ctx,b,scene){
  const {r,w,d,x,y,z,sort,name,yaw}=scene
  const rand=rng(r.seed+7831)
  const [face,trim]=colours[sort]
  const c=Math.cos(yaw),s=Math.sin(yaw)
  function solid(u,v,width,depth,h,foot=0,angle=0,grip=false){
    const a=x+c*u+s*v,p=z+c*v-s*u
    ctx.solid(a,y+foot+h/2,p,width,h,depth,{tag:'terrace',yaw:yaw+angle,grip})
    if(!foot&&width>.29)ctx.contact?.(a,y,p,width*.676,depth*.697,.59,yaw+angle)
  }
  const flowers=name==='Ledger'||name==='Sullivan'||name==='Eyrie'
  const t={b,rand,solid,flowers,tint:material(face,'paint'),accent:material(trim,'paint')}
  const v=-d*.5+Math.min(1.415,d*.475),a=w*.24
  switch(name){
    case 'Ledger':
      pergola(t,-a,v,3.97)
      fly(t,-a,v,3.819)
      piano(t,-a,v-.263)
      pendant(t,-a-1.19,v+.683,1.879)
      atAngle(t,planter,.62,v,-.219,1.629)
      bistroChair(t,1.133,v+.842,-.776)
      break
    case 'Lustre':
      atAngle(t,pots,a,v,-.131)
      for(let j=-1;j<=1;j++){
        wire(b,[a+.467,.881,v+.274],[a+.487+j*.128,1.339-.06*j*j,v+.266],.014,pine)
        tube(b,a+.487+j*.128,1.324-.06*j*j,v+.266,.036,.094,j?oak:iron,.015,4)
      }
      tube(b,a+.467,.789,v+.274,.078,.153,t.tint,.098)
      bistroChair(t,a-1.568,v+.164,1.823)
      parasol(t,a+1.478,v)
      planter(t,-a,v-.422,1.636)
      luggage(t,-a+1.797,v+.32)
      break
    case 'Clipper':
      planter(t,-a,v,2.21,true)
      atAngle(t,luggage,-a+2.054,v+.39,.235)
      planter(t,a,v-.287,1.58)
      bistroChair(t,a-1.425,v,.867)
      break
    case 'Sullivan':
      atAngle(t,dinner,-a,v+.156,.139)
      rug(t,-a,v+.107,3.303,1.519)
      festoon(t,-a,v-.539,4.092)
      planter(t,a,v,1.761)
      break
    case 'Outpost':
      telescope(t,1.784,v+.61)
      rug(t,1.784,v+.47,2.91,1.504)
      atAngle(t,luggage,-.381,v+.143,-.262)
      bistroChair(t,.861,v-.391,.854)
      table(t,-a,v,1.415)
      for(let j=0;j<3;j++)b.box(-a+.255,.805+j*.041,v-.081,.467,.036,.311,j%2?linen:t.tint,-.37+j*.194)
      cup(b,-a-.456,.789,v)
      planter(t,-a-1.414,v-.15,1.069)
      break
    case 'Grove':
      pergola(t,a,v,3.831)
      dinner(t,a,v)
      for(const j of signs)pendant(t,a+j*1.081,v+.668,2.058)
      parasol(t,-a,v)
      bistroChair(t,-a+.776,v+.496,.663)
      bistroChair(t,-a-.811,v+.173,-.56)
      break
    case 'Spindle':
      planter(t,a,v,2.41,true)
      pergola(t,-1.129,v,3.479)
      vine(t,-1.129,v)
      planter(t,-1.129,v-.213,1.762)
      bistroChair(t,.043,v+.131,.921)
      break
    case 'Wingate':
      laundry(t,-a,v-.185)
      basket(t,-a-1.182,v+.361)
      condenser(t,1.963,v)
      luggage(t,.301,v+.064)
      bistroChair(t,-a+.733,v+.773,-.892)
      break
    case 'Yarn':
      laundry(t,-a,v)
      basket(t,-a+.913,v+.541)
      rug(t,.793,v,2.782,1.468)
      luggage(t,.763,v-.288)
      planter(t,4.52,v+.116,.859)
      break
    case 'Marina':
      parasol(t,-a,v)
      bistroChair(t,-a+.91,v+.402,.289)
      bistroChair(t,-a-.494,v+.655,-.564)
      rug(t,-a,v,3.119,1.783)
      luggage(t,a-1.564,v+.656)
      planter(t,a,v,1.471)
      break
    case 'Juno':
      atAngle(t,telescope,-a,v,-.794)
      pergola(t,a,v,3.021)
      bistroChair(t,a-.75,v+.292,1.028)
      luggage(t,a+.427,v)
      break
    case 'Moorings':
      planter(t,a,v+.097,2.018,true)
      condenser(t,-a,v)
      luggage(t,-a+1.738,v+.242)
      break
    case 'Telegraph':
      atAngle(t,easel,-a,v-.249,-.545)
      bistroChair(t,-a+.798,v+.318,-2.212)
      pots(t,a,v)
      break
    case 'Yellowbird':
      dinner(t,a,v)
      parasol(t,a,v-.45)
      planter(t,-a,v,1.252)
      break
    case 'Mercantile':
      luggage(t,.006,v+.47)
      easel(t,a-1.124,v)
      atAngle(t,telescope,-a,v+.424,-.791)
      rug(t,-a,v,2.95,1.6)
      break
    case 'Purslane':
      planter(t,-a,v-.248,1.619,true)
      pots(t,a,v)
      break
    case 'Eyrie':
      pergola(t,a,v,3.89)
      easel(t,a,v-.267)
      pendant(t,a+.859,v+.682,2.077)
      planter(t,-a,v,1.822)
      break
    case 'Cocoa':
      laundry(t,-a,v-.405)
      rug(t,a,v,2.907,1.485)
      parasol(t,a,v)
      bistroChair(t,a+.551,v+.49,.912)
      break
    case 'Lantern':
      atAngle(t,condenser,-4.979,v,Math.PI/2)
      table(t,a,v,2.117)
      cup(b,a+.649,.789,v)
      b.box(a-.235,.806,v,.612,.035,.41,linen,.178)
      bistroChair(t,a+1.347,v-.132,-1.297)
      festoon(t,a,v-.559,3.721)
      break
    case 'Charter':
      pergola(t,-a,v,4.31)
      dinner(t,-a,v)
      pendant(t,-a,v+.686,2.021)
      luggage(t,a,v-.421)
      break
    case 'Boxcar':
      rug(t,a,v,2.991,1.587)
      atAngle(t,dinner,a,v+.021,-.142)
      planter(t,-a,v,1.918)
      break
    case 'Peaches':
      planter(t,-a,v-.297,1.945,true)
      table(t,.252,v,1.412)
      cup(b,.703,.789,v)
      bistroChair(t,1.355,v,-1.432)
      parasol(t,.252,v-.451)
      break
    case 'Jacquard':
      atAngle(t,pots,-a,v,.134)
      laundry(t,a,v-.56)
      luggage(t,a,v+.284)
      break
    case 'Rutherford':
      telescope(t,-a,v+.342)
      festoon(t,1.208,v-.469,3.905)
      bistroChair(t,2.185,v,-1.225)
      atAngle(t,luggage,.627,v,.224)
      break
  }
}
