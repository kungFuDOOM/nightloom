import {rng} from '../../batch.js'
import {bay,grade,iron,lamp,local,plate,red,sage,shell,soot,strip,tin,wine,wood} from './metal.js'

const sail={kind:'cloth',color:0xf5d4ab}
const caulk={kind:'wood',color:0x592d30}
const flags=[0xe17749,0x208687,0xceb571,0x854451,0xffd28d]
const navy={kind:'paint',color:0x315779}
const persimmon={kind:'paint',color:0xc25a3d}
const pea={kind:'paint',color:0x51684f}

// The string is slack and the wind lifts the points of the pennants.
// It is fine enough to see over the roofs without catching the player.
export function pennants(p,x1,z1,x2,z2,y,fall=1.36) {
  const seed=p.seed^Math.trunc(3371*x1+73*z1)
  const w=Math.hypot(x1-x2,z1-z2),yaw=Math.atan2(z1-z2,x2-x1)
  const count=Math.ceil(w/1.13)
  const at=i=>[w*i/count,fall*(2*i/count-1)**2-fall,0]
  local(p,x1,y,z1,yaw,125,b=>{
    const rand=rng(seed)
    for(let i=0;i<count;i++){
      const a=at(i),c=at(i+1)
      b.quad(a,c,[c[0],c[1]+.043,0],[a[0],a[1]+.043,0],soot)
      if(i%4===3) {
        b.box(c[0],c[1]-.083,0,.13,.177,.13,lamp)
        continue
      }
      const mid=(a[0]+c[0])*.5,v=(a[1]+c[1])*.5
      const dx=.5*rand()-.135
      const ink={kind:'cloth',color:flags[~~(rand()*flags.length)]}
      const tail=[mid+dx,v-.41-rand()*.39,.081+rand()*.29]
      const top=[mid,v,.018],tilt=.242*(c[1]-a[1])/(c[0]-a[0])
      b.tri([mid-.242,v-tilt,0],tail,top,ink)
      b.tri(top,tail,[mid+.242,v+tilt,0],{...ink,ao:.76})
    }
  })
}

function fish(b,x,z,s,ink){
  const nose=[x+s*.18,.038,z-.04],tail=[x-s*.19,.024,z+.033]
  const ridge=[x,.111,z],a=[x-.018,.05,z-.071],c=[x+.027,.05,z+.078]
  b.tri(nose,ridge,a,ink)
  b.tri(nose,c,ridge,shell)
  b.tri(ridge,c,tail,ink)
  b.tri(a,ridge,tail,tin)
  b.tri([x-s*.28,.074,z-.004],tail,[x-s*.239,.079,z+.112],ink)
  b.tri([x+s*.092,.084,z-.006],[x+s*.117,.078,z-.03],[x+s*.139,.069,z+.002],soot)
}

function boxGoods(b,rand,type){
  // Three slatted boxes, one hand-painted price card per case.
  for(let i=-1;i<=1;i++){
    b.push(i*1.05,1.014,-.034,i*.021)
    b.box(0,.074,0,.964,.146,.684,caulk)
    b.box(0,.152,0,.874,.055,.622,type===0?0x97bec2:soot)
    for(const s of [-1,1]){
      b.box(0,.166,.319*s,.951,.12,.06,wood)
      b.box(.456*s,.137,0,.061,.237,.692,wood)
    }
    for(const u of [-.38,.38])plate(b,u,.117,.36,.064,.2,tin)
    const label=(i===1?.243:-.17)+rand()*.133
    plate(b,label,.179,.379,.27,.181,shell)
    for(let j=-1;j<2;j++)plate(b,label+j*.053,.187,.391,.024,.037+rand()*.063,wine)
    b.push(0,.174)
    if(type===0){
      for(let j=-1;j<=1;j++){
        fish(b,-.18,j*.176,-1,j===0?0xb55c48:0x407d86)
        fish(b,.18,j*.176,1,i===1?0xc17a71:0x5784a4)
      }
    }else if(type===1){
      for(let u=-1;u<=1;u++) {
        b.push(u*.234,0,.008,rand()*.18-.08)
        b.sphere(0,.071,0,.111,.111,.263,{color:i<0?0xc68147:0xe3a548},5,3)
        for(const z of [-.125,0,.126])b.tri([-.072,.156,z-.02],[.06,.172,z+.062],[.008,.196,z],0xf9d697)
        b.pop()
      }
    }else{
      const colors=[0xe97539,0x5c8e4d,0xbd4556,0xf7ad3e]
      for(let j=0;j<8;j++){
        const x=.202*((j%4)-1.5),z=j<4?-.131:.114
        b.sphere(x,.071,z,.11,.127,.113,colors[i+(rand()<.26?2:1)],5,2)
        b.tri([x,.178,z],[x+.069,.227,z+.032],[x+.032,.249,z],0x547347)
      }
    }
    b.pop()
    b.pop()
  }
}

function badge(b,type) {
  const at=(x,y)=>[x,y+.567,.55]
  if(type===0) {
    b.tri(at(-.412,.151),at(-.412,-.146),at(-.121,0),shell)
    b.tri(at(-.28,0),at(.027,-.151),at(.411,0),tin)
    b.tri(at(-.28,0),at(.102,.167),at(.411,0),shell)
    plate(b,.217,.621,.559,.049,.043,iron)
  }else if(type===1) {
    for(let i=-2;i<=2;i++) {
      const x=i*.111, y=.581-.015*Math.abs(i)
      strip(b,x-.045,y-.12,x+.026,y+.107,.554,.066,shell)
    }
  }else {
    for(let i=0;i<9;i++){
      const a=Math.PI*i/8
      strip(b,.226*Math.cos(a),.448+.176*Math.sin(a),.349*Math.cos(a),.448+.281*Math.sin(a),.551,.033,shell)
    }
    plate(b,0,.44,.56,.43,.063,tin)
  }
}

// Dented wooden fish lugs and the oiled canvas pitch below a stall.
function sideCase(b,h,type,s) {
  b.push(2.29*s,0,-.141)
  for(let i=0;i<3;i++) {
    const y=(i+.5)*h/3
    b.box(0,y,0,.878,h*.273,.766,type===0?sage:wood)
    plate(b,0,y,.389,.237,.046,soot)
  }
  for(const u of [-.379,.379])plate(b,u,h/2,.393,.067,h,tin)
  b.box(0,h-.027,0,.906,.054,.801,wood)
  b.box(0,h+.028,0,.451,.054,.422,{kind:'paper',color:0xdfbf9a},s*.13)
  b.pop()
}

// Cart with a striped roll-out canvas, brass scale and old chalk
// prices tucked under the slats. Rotate the entire stall for side lanes.
export function stall(p,x,z,a,type,paint){
  const seed=p.seed+Math.trunc(x*1093+z*334)
  const s=Math.sin(a),c=Math.cos(a)
  const side=seed%2?-1:1,h=seed%3?.603:.923
  paint??=(seed%3?[sage,red,wine]:[navy,persimmon,pea])[type]
  const assistant=seed%4?.31:-.64
  p.parkLife.push({role:'newsstand',x:p.x+x-s*.881+assistant*c,
    z:p.z+z-c*.881-assistant*s,y:grade,yaw:a})
  p.solid(x,grade+.601,z,3.64,1.202,1.04,{yaw:a,grip:false,tag:'prop'})
  p.solid(x+s*.327,grade+2.604,z+c*.327,4.18,.08,1.328,{yaw:a,slope:-.306/1.328,grip:false,tag:'canopy'})
  p.solid(x-s*.7535,grade+2.674,z-c*.7535,4.18,.08,.833,{yaw:a,slope:.166/.833,grip:false,tag:'canopy'})
  p.solid(x+c*side*2.29-s*.141,grade+h*.5,z-s*side*2.29-c*.141,.88,h,.765,{yaw:a,grip:false,tag:'prop'})
  for(const d of [-1,1]) {
    p.solid(x+d*c*1.726-s*.41,grade+1.911,z-d*s*1.726-c*.41,.079,1.792,.079,{yaw:a,grip:false,tag:'prop'})
  }
  local(p,x,grade,z,a,125,b=>{
    b.box(0,.54,0,3.52,.935,.95,paint)
    b.box(0,.973,0,3.76,.113,1.12,wood)
    b.box(2.29*side,h*.5,-.141,.825,h,.717,type===0?navy:caulk)
    for(const d of [-1,1]){
      b.box(d*1.726,1.89,-.41,.079,1.8,.079,bay)
      b.box(d*1.49,.087,0,.235,.174,.77,soot)
    }
    for(let i=0;i<11;i++) {
      const u=(i-5.5)*.38,v=u+.38,tone=i%2?sail:paint
      b.quad([u,2.491,.991],[v,2.491,.991],[v,2.797,-.337],[u,2.797,-.337],tone)
      b.quad([u,2.797,-.337],[v,2.797,-.337],[v,2.631,-1.17],[u,2.631,-1.17],tone)
      plate(b,(u+v)*.5,2.392,.991,.38,.2,tone)
      b.tri([u,2.299,.991],[(u+v)*.5,2.234,1.027],[v,2.299,.991],tone)
    }
    for(const d of [-1,1])b.tri([d*2.09,2.631,-1.17],[d*2.09,2.797,-.337],[d*2.09,2.491,.991],paint)
  })
  local(p,x,grade,z,a,67,b=>{
    for(const d of [-1,1]){
      b.box(0,.271,d*.474,3.53,.064,.08,caulk)
      b.box(d*1.661,.563,0,.118,.801,1.017,bay)
      b.beam([d*1.73,2.55,.9],[d*1.73,2.76,-.48],.07,.064,wood)
    }
    b.box(0,2.476,.929,4.18,.081,.081,iron)
    b.box(0,2.705,-.329,4.18,.094,.089,iron)
    b.box(0,2.494,-.108,2.175,.079,.238,soot)
    b.box(0,2.445,-.108,2.131,.041,.218,lamp)
    for(const u of [-1.23,-.766,.766,1.23]) {
      plate(b,u,.573,.485,.053,.366,caulk)
      plate(b,u,.562,.493,.021,.239,shell)
    }
    badge(b,type)
    sideCase(b,h,type,side)
    b.quad([-1.89,.012,.682],[1.81,.012,.73],[1.856,.012,-.687],[-1.824,.012,-.646],{kind:'stone',color:0x504552,ao:.72})
    b.quad([side*1.78,.016,.27],[side*2.78,.016,.264],[side*2.816,.016,-.655],[side*1.784,.016,-.631],0x5a4a56)
    // Small marine scale over one end, suspended from a brass hook.
    b.box(1.3,2.48,-.014,.031,.304,.028,iron)
    b.rod([1.3,2.175,-.061],[1.3,2.175,.017],.19,red,10)
    b.rod([1.3,2.175,.017],[1.3,2.175,.036],.149,shell,10)
    b.beam([1.3,2.175,.041],[1.36,2.279,.041],.017,.024,iron)
    b.rod([1.3,1.455,0],[1.3,1.53,0],.161,tin,9,.237)
    for(const d of [-1,1])b.beam([1.3,1.991,0],[1.3+d*.218,1.498,0],.016,.016,tin)
  })
  local(p,x,grade,z,a,38,b=>{
    const rand=rng(seed)
    boxGoods(b,rand,type)
    for(let i=0;i<5;i++) {
      const u=rand()*3.32-1.66,v=.311+rand()*.53,l=.13+rand()*.31
      b.tri([u-l,v,.485],[u+.04,v-.009,.485],[u+.01,v+.012,.485],wood)
    }
    for(let i=0;i<7;i++){
      const k=i*.492+.087
      b.tri([1.3,2.175,.045],[1.3+.128*Math.cos(k),2.175+.128*Math.sin(k),.045],
        [1.3+.115*Math.cos(k+.122),2.175+.115*Math.sin(k+.122),.045],0x9b7062)
    }
    for(let i=0;i<4;i++) {
      const u=side*(2.108+i*.042)
      b.quad([u,h+.058,.009],[u+.012,h+.058,.009],[u+.012,h+.058,-.243],[u,h+.058,-.243],iron)
    }
  })
}
