import { MILL,PIER,FLUTE,LEDGE,GLASS,PANEL,BALCONY,BRACE,LOUVRE } from './panes.js'

// The second row of towers, on the streets that cut across each ridge.
// The heights still follow the neighbourhood, leaving the peaks clear.
const corners={
  '14,18':'radio', '15,17':'terraces', '13,18':'atrium', '16,17':'prism',
  '13,17':'ticker', '14,17':'relay', '13,23':'steps', '26,21':'prism', '27,20':'steps',
  '17,5':'prism', '17,8':'relay', '16,7':'terraces', '17,6':'atrium',
  '16,9':'ticker', '18,9':'steps',
  '0,21':'prism', '3,21':'atrium', '1,22':'steps',
  '-5,22':'terraces', '-7,23':'relay', '-7,22':'ticker',
  '-18,6':'steps', '-19,8':'relay', '-17,5':'prism'
}

const onyx=0x343556, enamel=0x28616b, brass=0xf1b472, jade=0x68ffde, lamp=0xffb652

export function corner(site,k,n,h,colors){
  const shape=corners[[k,n]]
  if(!shape)return false
  const {block,box,mast,pick,step}=site
  const {walls,office,metal,coping,cap}=colors
  const turn=n<14, side=k<0?-1:1

  // Local -Z faces the avenue. Leave room for a shorter neighbour on
  // the side of the shared podium, and a return on the cross street.
  function wall(x,z,b,t,w,d,dye,kind=0,u=w,v=d){
    if(turn)block(side*z,x-9,b,t,d,w,dye,kind,v,u)
    else block(side*(x-9),z,b,t,w,d,dye,kind,u,v)
  }
  function aerial(x,z,y,height,flash=false){
    if(turn)mast(side*z,x-9,y,height,flash)
    else mast(side*(x-9),z,y,height,flash)
  }
  function slab(x,z,y,w,t,d,tint){
    if(turn)box(side*z,y,x-9,d,t,w,tint)
    else box(side*(x-9),y,z,w,t,d,tint)
  }
  function light(x,z,y,w,t,d,hue,power=1.54){
    slab(x,z,y,w,t,d,{kind:-1,color:hue,ao:power})
  }

  const b=h*step(.17,.31), wing=h*step(.44,.7), skin=pick(office)
  block(0,0,-19.56,b,55,51,pick(walls),MILL)
  wall(26,4,b,wing,16,33,pick(walls),pick([BALCONY,PANEL,PIER]))
  wall(26,4,wing,wing+1.2,17,34,metal)
  wall(25,7,wing+1.2,wing+5,8,14,cap,LOUVRE)
  if(shape==='radio'){
    // A copper broadcast room above the setbacks of a limestone tower.
    const stone=0xcd916d
    wall(0,0,b,h-51,33,38,stone,FLUTE)
    wall(0,0,h-51,h-49,34,39,brass)
    wall(0,0,h-49,h-22,28,32,0x835065,PIER)
    wall(0,0,h-22,h-9,24,25,stone,FLUTE)
    for(const s of [-1,1]){
      wall(s*14,0,b,h-35,5.6,21,stone,PIER)
      wall(s*14,0,h-35,h-29,5.6,21,enamel,0,3,13)
      wall(0,s*17,b,h-34,17,5,stone,PIER)
      wall(0,s*17,h-34,h-26,17,5,enamel,0,12,3)
      wall(s*9,-9,h-49,h-5,4.5,11,brass,FLUTE)
      wall(s*9,-9,h-5,h,4.5,11,enamel,0,2,5)
    }
    wall(0,0,h-9,h-4,25,26,enamel,0,21,22)
    wall(0,0,h-4,h+6,18,19,onyx,GLASS)
    for(let j=-2;j<=2;j++){
      light(j*3.5,-9.55,h,1.85,8-Math.abs(j)*1.3,.24,lamp,2.02)
      light(-9.05,j*3.5,h,.24,8-Math.abs(j)*1.3,1.85,lamp,2.02)
    }
    wall(0,0,h+6,h+8,20,21,brass)
    wall(0,0,h+8,h+18,20,21,enamel,0,8,9)
    wall(0,0,h+18,h+21,8,9,brass)
    wall(0,0,h+21,h+33,3,3,metal,0,1.2,1.2)
    aerial(0,0,h+33,13,true)
  }else if(shape==='terraces'){
    // Full-depth apartments stepping away from the avenue. The larger
    // suites have deep balconies, with their own winter gardens above.
    wall(0,0,b,h-62,34,38,skin,LEDGE)
    const hue=pick([jade,lamp])
    for(let i=0;i<3;i++){
      const y=h-62+i*21, x=i*2.8, z=i*2.4
      const w=34-5.6*i, d=38-4.8*i
      wall(x,z,y,y+20,w,d,skin,i===1?GLASS:BALCONY)
      slab(x,z,y+20.5,w+2,1,d+2,coping)
      if(i===2)for(const a of [4,7,10])light(x-w*.5+a,z-d*.5,y+17.7,2.1,2.6,.3,hue)
      if(i===0)for(const a of [7,10])light(x-w*.5,z-d*.5+a,y+14,.3,2.4,2,hue)
    }
    wall(12,6,h-60,h+6,8,30,metal,PIER)
    wall(4,4,h+1,h+5,8,14,cap,LOUVRE)
    aerial(12,0,h+6,12)
  }else if(shape==='atrium'){
    // Rooftop club with a canopy held clear of the glass.
    wall(0,0,b,h-21,32,39,0x417888,GLASS)
    wall(0,0,h-21,h-18,33,40,metal,LOUVRE)
    wall(1,1,h-18,h-4,28,35,0x538490,PANEL)
    wall(1,1,h-4,h+6,21,25,onyx,GLASS)
    slab(0,0,h+7,34,2,40,coping)
    for(const s of [-1,1]){
      wall(-15,16*s,b,h+6,3.3,3,metal)
      wall(15,16*s,b,h+6,3.3,3,metal)
      for(let j=-1;j<=1;j++)light(-9.61,7*s+j*3,h+1,.3,4.1,2,jade)
    }
    for(const x of [-6,-3,3])light(x,-11.55,h+1,1.9,3.6,.3,jade,1.18)
    wall(10,0,h+8,h+12,8,26,metal,LOUVRE)
    for(const z of [-8,8])aerial(10,z,h+12,17,z>0)
  }else if(shape==='prism'){
    // The sloping glass cap wraps around the exposed lift shaft.
    wall(0,0,b,h-37,32,36,skin,PANEL)
    wall(0,0,h-37,h+4,32,36,0x58909f,GLASS,13,31)
    wall(-5,0,b,h+12,4.5,37,metal,BRACE)
    wall(-5,0,h+12,h+16,4.5,37,coping,0,2,31)
    wall(2,0,h+4,h+9,8,17,metal,LOUVRE)
    for(const i of [-1,0,1])light(5+i*3,-18,h-39,2.3,2.4,.3,jade)
    aerial(-5,-8,h+15,12,true)
  }else if(shape==='ticker'){
    // The two stepped wings of the marquee meet on the corner.
    wall(0,0,b,h-8,33,35,skin,LEDGE)
    slab(0,0,h-4,34,8,36,onyx)
    slab(0,0,h+.8,36,1.6,38,coping)
    wall(5,2,h+1.6,h+6,18,22,cap,LOUVRE)
    const tint=site.seed>.5?lamp:jade
    for(let j=0;j<4;j++){
      const a=3+3.55*j, y=h-4.4+j*.43, height=5.2-.92*j
      light(-17+a,-18,y,2.15,height,.35,tint,1.83)
      light(-17,-18+a,y,.35,height,2.15,tint,1.83)
    }
    wall(-13,-14,b,h-8,8,8,metal,PIER)
    wall(-13,-14,h+1.6,h+4,8,8,metal,0,5,5)
  }else if(shape==='relay'){
    wall(0,0,b,h-24,34,36,skin,GLASS)
    wall(0,0,h-24,h-19,34.4,36.4,metal,LOUVRE)
    wall(-4,0,h-19,h,26,36,skin,PANEL)
    wall(10,0,b,h+4,4,37,cap,FLUTE)
    wall(-14,-15,b,h+5,4,8,metal,BRACE)
    wall(-14,-15,h+5,h+7,4,8,coping)
    for(const z of [-8,-5,3,6])light(-17.23,z,h-21.5,.32,1.9,2.4,lamp,1.22)
    wall(-4,0,h,h+2,27,37,coping)
    wall(-3,4,h+2,h+8,13,17,metal,LOUVRE)
    aerial(-6,5,h+8,21,true)
    aerial(-1,8,h+8,10)
  }else{
    wall(0,0,b,h-34,33,38,skin,PIER)
    wall(0,0,h-34,h-33,34.5,39,coping)
    wall(0,0,h-33,h,26,29,skin,FLUTE)
    wall(0,0,h,h+8,27,30,cap,0,17,20)
    wall(0,0,h+8,h+12,17,20,coping,GLASS)
    for(const x of [-8,8])wall(x,0,h-33,h+7,3,31,metal,PIER)
    if(h>200)aerial(0,3,h+12,17,true)
  }
  return true
}

// Farther back there is only room in the silhouette for a few marks.
// Centre the pitched roofs over the masonry. On curtain walls, follow
// the lift shaft up one or two floors beyond the parapet.
export function penthouse(site,x,h,w,d,face,dye,colors){
  const {block,mast,roll,step}=site
  const {cap,coping,metal}=colors
  const side=roll()>.5?1:-1, top=h+step(6,13)
  if(face===PIER || face===FLUTE){
    block(x,0,h,h+2,w+1,d+1,coping)
    block(x,0,h+2,top,w*.77,d*.74,dye,PIER)
    block(x,0,top,top+step(4,11),w*.8,d*.76,cap,0,w*.4,d*.24)
  }else if(face===PANEL || face===GLASS){
    const core=x+w*.32*side
    block(core,0,h-48,top,w*.14,d+1.4,metal,FLUTE)
    block(x-side*w*.11,1,h,top-3,w*.61,d*.78,dye,GLASS)
    if(roll()<.55)mast(core,-5,top,step(9,21),true)
  }else{
    const z=d*.22*side
    block(x,z,h,top,w*.67,d*.39,dye,BALCONY)
    block(x,z,top,top+1.6,w*.71,d*.43,metal)
    block(x-6,-z,h,h+4,9,d*.28,cap,LOUVRE)
  }
}
