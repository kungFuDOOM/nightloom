import { ink, iron, lamp, chalk, brass, gold, verdigris, panel, tile } from './stone.js'
import { boards } from './recital.js'

const ruby={kind:'cloth',color:0xb72643}
const duck={kind:'cloth',color:0xffbf82}
const sea={kind:'cloth',color:0x287779}
const navy={kind:'paint',color:0x1a4151}
const warm={kind:'glass',color:0xe99351,glow:.61}
const oak={kind:'wood',color:0xa34c35}
const umber={kind:'wood',color:0x643743}

// Each corner has a little potted sweetgum. Rust, scarlet and the last
// green leaves are grouped into a few lit masses rather than a solid cone.
function tree(t,x,y,z,hue) {
  const {b,ctx,rand}=t
  ctx.box(x,y+.411,z,1.47,.793,1.47)
  ctx.disc(x,y+1.54,z,.107,1.62)
  ctx.disc(x,y+2.354,z,.899,1.324)
  ctx.disc(x,y+3.255,z,.57,.616)
  b.push(x,y,z)
  tile(b,0,.062,0,1.79,1.83,ink)
  b.box(0,.415,0,1.41,.69,1.41,verdigris)
  b.box(0,.695,0,1.493,.11,1.493,brass)
  tile(b,0,.772,0,1.28,1.28,ink)
  b.rod([0,.735,0],[0,2.75,0],.089,umber,5,.052)
  const colors=hue?[0x93203c,0xb9382a,0xd65832,0xf78d33]:[0x345454,0x647449,0xa67a27,0xf4a635]
  for(const s of [-1,1]) b.beam([0,1.32,0],[s*.48,2.27,.13*s],.083,.082,umber)
  for(let i=0;i<7;i++) {
    const a=i*2.4,u=.64-.091*i
    const p=Math.cos(a)*u,q=Math.sin(a)*u,v=2.069+i*.157
    b.sphere(p,v,q,.56,.5,.54,{kind:'leaf',color:colors[i>>1]},5,3)
    for(let j=0;j<40;j++) {
      const r=j*2.399+a, k=rand()-.5,l=Math.sqrt(.27-k*k)
      const c=Math.cos(r),s=Math.sin(r), w=.088+rand()*.1
      const x=p+l*c, z=q+l*s, y=v+k
      b.tri([x-w*s,y-.071,z+w*c],[x+w*s,y-.13,z-w*c],[x+.055*c,y+w,z+.055*s],
        colors[Math.min(3,(i>>1)+j%3)])
    }
  }
  for(let j=0;j<29;j++) {
    const a=j*2.399, r=1.03+rand()*.64
    const u=r*Math.cos(a),v=r*Math.sin(a)
    b.tri([u-.101,.063,v],[u,.065,v+.083],[u+.148,.06,v-.076],colors[1+j%3])
  }
  b.pop()
}

function lantern(t,x,y,z) {
  const {b,ctx}=t
  ctx.box(x,y+.774,z,.323,1.478,.323)
  b.push(x,y,z)
  tile(b,0,.064,0,.473,.5,ink)
  b.box(0,.658,0,.274,1.219,.274,navy)
  b.box(0,1.228,0,.264,.48,.264,lamp)
  b.box(0,.984,0,.34,.081,.34,brass)
  b.box(0,1.459,0,.34,.113,.34,gold)
  b.pop()
}

// A roller shade above the little serving hatch. Each stripe turns round
// the front into a valance with a centre point picked out in piping.
function awning(t,x,y,z,w,cafe) {
  const {b,ctx}=t
  const apron=cafe?sea:ruby
  ctx.solid(x,y+3.397,z-.645,w,.157,1.179)
  for(let i=0;i<3;i++) ctx.solid(x,y+3.268-.137*i,z-1.347-.24*i,w,.157,.24)
  ctx.box(x,y+2.72,z-1.949,w,.394,.093)
  b.push(x,y,z,Math.PI)
  const n=cafe?19:15
  for(let i=0;i<n;i++) {
    const a=w*(i/n-.5), c=a+w/n
    const style=i%4===1 ? duck : i%2 ? cafe?navy:0x80203a : apron
    const edge=[[3.458,.061],[3.336,1.226],[2.925,1.948]]
    for(let j=0;j<2;j++) {
      const [h,d]=edge[j],[v,u]=edge[j+1]
      b.quad([a,v,u],[c,v,u],[c,h,d],[a,h,d],style)
      b.quad([a,h,d],[c,h,d],[c,v,u],[a,v,u],style)
    }
    panel(b,(a+c)/2,2.68,1.95,c-a,.248,style)
    b.tri([a,2.684,1.95],[(a+c)/2,2.563,1.95],[c,2.684,1.95],style)
    panel(b,(a+c)/2,2.692,1.955,c-a,.034,chalk)
  }
  for(const s of [-1,1]) {
    const u=s*(w/2-.045)
    b.tri([u,2.89,1.95],[u,3.336,1.226],[u,3.458,.061],apron)
    b.tri([u,3.458,.061],[u,3.336,1.226],[u,2.89,1.95],apron)
  }
  b.box(0,2.923,1.91,w,.074,.101,gold)
  b.box(0,3.334,.37,w,.069,.11,lamp)
  b.pop()
}

function entrance(t,x,y,z) {
  const {b,ctx}=t
  b.push(x,y,z,Math.PI)
  ctx.box(x,y+1.423,z-.171,1.864,2.77,.342)
  b.box(0,1.416,.161,1.827,2.764,.316,ink)
  for(const s of [-1,1]) {
    const u=s*.432
    panel(b,u,.115,.33,.825,2.59,brass)
    panel(b,u,.228,.346,.71,2.42,verdigris)
    panel(b,u,.619,.367,.61,1.953,warm)
    for(const yy of [1.27,2.1]) panel(b,u,yy,.382,.706,.055,gold)
    panel(b,s*.223,.923,.395,.065,.81,ink)
  }
  tile(b,0,.065,.729,1.98,.822,navy)
  tile(b,0,.069,.977,1.861,.062,gold)
  b.pop()
}

// A hand-printed prospect of the river. The lobby and the print workshop
// hang different colour runs of the very same bill.
export function bill(b,x,y,z,fresh) {
  const page=fresh?0xeb5c42:0xf5ae65
  panel(b,x,y,z,1.52,2.23,0xffd5a1)
  panel(b,x,y+.088,z+.01,1.37,2.067,page)
  const sun=i=>[x+.15+.436*Math.cos(i*.393),y+1.464+.436*Math.sin(i*.393),z+.021]
  for(let i=0;i<16;i++) b.tri([x+.15,y+1.464,z+.021],sun(i),sun(i+1),fresh?0xffc144:ruby)
  for(let i=-4;i<=4;i++) {
    const h=[.51,.64,.83,1.13,.58,.515,.649,.42,.53][i+4]
    const u=x+i*.151
    panel(b,u,y+.53,z+.033,.153,h,navy)
    panel(b,u+.05,y+.612,z+.043,.024,h-.13,verdigris)
  }
  for(let j=0;j<5;j++) panel(b,x,y+.147+.064*j,z+.056,1.203-j*.087,j%2?.04:.026,navy)
}

function coffee(t,x,y,z) {
  const {b,ctx}=t
  ctx.box(x,y+.55,z-.624,4.07,1.063,.965)
  ctx.box(x-.93,y+1.39,z-.6,1.057,.62,.57)
  b.push(x,y,z,Math.PI)
  b.box(0,.542,.617,3.914,.963,.871,oak)
  for(let j=-10;j<=10;j++) panel(b,j*.182,.174,1.065,.05,.747,umber)
  b.box(0,1.027,.616,4.09,.123,.971,brass)
  b.box(.93,1.348,.597,1.04,.514,.551,ink)
  b.box(.93,1.533,.598,1.09,.22,.604,verdigris)
  panel(b,.93,1.538,.912,.887,.051,gold)
  for(const s of [-1,1]) {
    const u=.93+s*.233
    b.box(u,1.213,.892,.183,.191,.16,chalk)
    b.box(u,1.368,.91,.069,.088,.09,brass)
  }
  for(const u of [-1.37,-.23]) {
    ctx.disc(x-u,y+.388,z-1.58,.285,.69)
    b.rod([u,.056,1.58],[u,.719,1.58],.073,navy,6)
    b.rod([u,.668,1.58],[u,.769,1.58],.29,ruby,8)
    b.rod([u,.054,1.58],[u,.102,1.58],.243,brass,6)
  }
  b.pop()
}

export function veranda(t,{hall,stage,patio}) {
  const {b,ctx}=t
  boards(b,-2.91,hall,121.64,23.82,3.454,12)
  entrance(t,-6.7,hall,123.73)
  awning(t,-8.312,hall,123.73,6.39,false)
  b.push(-9.89,hall,123.73,Math.PI)
  b.box(0,1.407,.179,1.99,2.574,.34,ink)
  bill(b,0,.317,.368,false)
  b.pop()
  ctx.box(-9.89,hall+1.407,123.54,1.99,2.574,.389)
  for(const x of [-13.76,7.84]) {
    tree(t,x,hall,121.57,true)
    lantern(t,x,hall,123.32)
    lantern(t,x,hall,134.36)
  }
  t.cut()
  boards(b,22.34,stage,122.29,15.56,4.52,16)
  entrance(t,23.82,stage,125.05)
  awning(t,21.6,stage,125.05,7.21,true)
  coffee(t,20.47,stage,125.05)
  tree(t,15.36,stage,121.655,false)
  for(const z of [123.58,129.96,136.42]) lantern(t,14.71,stage,z)
  for(let j=0;j<18;j++) tile(b,15.748,stage+.054,125.21+j*.711,1.724,.686,j%3?0xac7972:0x94636a)
  boards(b,28.36,patio,127.35,18.76,3.84,12)
  t.cut()
}
