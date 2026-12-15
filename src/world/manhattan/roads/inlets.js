import { rng } from '../../batch.js'

const steel={kind:'iron',color:0x655861}
const patina={kind:'zinc',color:0x968173}
const black={kind:'iron',color:0x232237,ao:.65}
const water={kind:'asphalt',color:0x392d46,ao:.76}
const bone={kind:'paper',color:0xd8bd9c}
const print={kind:'paper',color:0x426674}
const rust={kind:'paper',color:0xc85842}
const gold={kind:'paper',color:0xf9bb46}
const season=[0xea9e42,0xd65d3a,0x9f4939,0xe4ad4b,0xa17546,0xa68e47]

// All details use the curb's local frame. Keep an uninterrupted trough
// for runoff between the inlet and the embossed cast-iron plate below.
function throat(b) {
  const front=(x0,y0,x1,y1,z,color)=>b.quad([x1,y0,z],[x0,y0,z],[x0,y1,z],[x1,y1,z],color)
  front(-.54,.016,.54,.141,-.009,steel)
  front(-.47,.019,.47,.111,-.012,black)
  front(-.544,.127,.544,.14,-.017,patina)
  b.quad([-.55,.14,0],[.55,.14,0],[.55,.127,-.02],[-.55,.127,-.02],steel)
  for(let i=-2;i<=2;i++) {
    const x=.16*i
    front(x-.018,.019,x+.018,.114,-.021,steel)
    front(x-.017,.034,x-.006,.108,-.024,patina)
  }
}

// Little folded chips of plane-tree gold sit in the sheltered lee of
// the curb. Each cluster leaves a few stragglers out on the gutter.
function fallen(b,r,x,z,yaw) {
  const s=.055+r()*.057, h=.013+r()*.028
  const paper={kind:'leaf',color:season[Math.floor(season.length*r())]}
  b.push(x,.009,z,yaw)
  const root=[0,.004,-s], tip=[.045*s,h*.64,s], ridge=[-.1*s,h,-.04*s]
  b.tri([-.5*s,0,.01],[s,0,.032],[.02,0,-s-.012],water)
  for(const side of [-1,1]) {
    const edge=[side*s*.56,.004,.29*s]
    const base=[side*s*.44,h*.37,-.56*s]
    const leaf=side<0?paper:{...paper,ao:.71}
    b.tri(root,base,ridge,leaf)
    b.tri(base,edge,ridge,leaf)
    b.tri(edge,tip,ridge,leaf)
  }
  b.pop()
}

function receipt(b,ink) {
  // A ticket folded twice, with a torn corner where the stub came away.
  b.quad([-.119,.009,.073],[.132,.009,.067],[.082,.009,-.058],[-.108,.009,-.047],water)
  for(let i=0;i<3;i++){
    const x=.074*i-.111
    const h=[.019,.028,.013,.041]
    const point=(u,v)=>[x+.074*u,h[i]+(h[i+1]-h[i])*u,v]
    const line=(a,d,v,w,t)=>{
      const p=(u,z)=>{const q=point(u,z);q[1]+=.002;return q}
      b.quad(p(a,v),p(d,v),p(d,w),p(a,w),t)
    }
    b.quad(point(0,.056),point(1,i===2?.035:.056),point(1,-.056),point(0,-.056),bone)
    line(0,1,-.043,-.022,ink)
    if(i===1){
      line(.15,.83,-.015,.023,ink===rust?gold:rust)
    } else for(let j=0;j<3;j++)line(.06,j===2?.49:.84,j*.013-.01,j*.013-.004,print)
  }
}

function boat(b) {
  const bow=[-.162,.097,0],stern=[.16,.086,0],mast=[.003,.166,-.009]
  b.quad([-.126,.009,.05],[.124,.009,.045],[.079,.009,-.046],[-.07,.009,-.045],water)
  for(const s of [-1,1]) {
    const a=[-.086,.012,.027*s],c=[.091,.012,.027*s],d=[.005,.056,.055*s]
    b.quad(bow,a,c,stern,s>0?bone:print)
    b.tri(bow,d,stern,rust)
    b.tri(bow,a,d,bone)
    b.tri(stern,d,c,gold)
    b.tri([-.074,.029,.017*s],[.071,.031,.019*s],mast,bone)
  }
}

function gutter(b,r,pier,drain) {
  throat(b)
  if(r()<.57) {
    const count=4+Math.floor(13*r()), offset=r()<.5?.49:-.51
    for(let i=0;i<count;i++) {
      const x=offset+(r()-.4)*(i<4?3.4:1.24)
      fallen(b,r,x,-.149-r()**2*(i<4?1.05:.35),r()*6.3)
    }
  }
  if(pier || r()<.21) {
    b.push(1.28+r()*.43,0,-.17-r()*.19,r()-.5)
    if(pier)boat(b)
    else receipt(b,drain%2?rust:print)
    b.pop()
  }
}

export function inlets(make,x,z,k,n,north,south) {
  const p=make(x-5,z-5,104,82)
  const seed=978421+k*1039+n*7927
  const inlets=[[5,0,0,94],[0,77,1,72],[99,82,2,94],[104,5,3,72]]
  p.draw(32,b=>{
    const random=rng(seed)
    for(const [u,v,i,length] of inlets){
      if((north&&i===0)||(south&&i===2))continue
      const boat=n===0&&i===2&&(k===2||k===7||k===13)
      const a=random()
      if(a<.16&&!boat)continue
      b.push(u,-19.2,v,i*Math.PI/2)
      if(a<.63||boat){
        b.push(1.62,0,0)
        gutter(b,random,boat,i)
        b.pop()
      }
      if(a>.52){
        b.push(length-3.26,0,0)
        gutter(b,random,false,i)
        b.pop()
      }
      b.pop()
    }
  })
}
