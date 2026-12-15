import { HOME,MILL,PIER,FLUTE,LEDGE,GLASS,PANEL,BALCONY,BRACE,LOUVRE } from './panes.js'

// Palettes travel out along the avenues. Eaves, metal and windows take on
// different hues as well as the underlying masonry.
const quay={
  walls:[0xa45644,0xb46b45,0x814853,0xdba266,0xb67c60,0x855154,0x996555],
  stone:[0xe2aa6b,0xc38c6a,0xcaa98a,0x9b6751],
  office:[0xaa665d,0xbc8a6a,0x744761,0x485475],
  panes:[HOME,MILL,MILL,PIER,LEDGE],
  metal:0x593449, coping:0xd7a172, cap:0xa95240
}
const parks={
  walls:[0x50697c,0xb6aea3,0x5e736c,0xbf9385,0x6f6772,0x4a5c74],
  stone:[0xc2af95,0xe0b88e,0xccccbb,0xa19595],
  office:[0x548083,0x749490,0x977886,0x474566],
  panes:[PIER,PIER,FLUTE,BALCONY,HOME],
  metal:0x395269, coping:0xdfc9a4, cap:0x377d77
}
const hotel={
  walls:[0xc77762,0xc88573,0xcc9d70,0x783f53,0xa6575e,0xb66560,0xaf886e],
  stone:[0xd19b5b,0xf0bf83,0xbd8273,0xf2c5ad],
  office:[0xc27466,0x985b75,0x826c87,0xc39588],
  panes:[PIER,FLUTE,LEDGE,PIER,HOME],
  metal:0x6f3b55, coping:0xe6af76, cap:0xb77644
}
const harbor={
  walls:[0x72919c,0x636786,0x9ba6b3,0x716792,0x599299,0x506380],
  stone:[0xb8b6a7,0x9ea6c3,0xa48fa1,0x848cb0],
  office:[0x355c7d,0x44818a,0x575985,0x60879d,0x50747f],
  panes:[PANEL,BALCONY,GLASS,LEDGE,BRACE,GLASS],
  metal:0x314968, coping:0xa2bec0, cap:0x50818a
}
const ceramics={
  walls:[0xb79284,0xc49673,0xc2a085,0xc79889,0x549697,0xcdba9e,0x827685],
  stone:[0xc7b79e,0xefce9a,0xad9f9c,0x9899a7],
  office:[0xb69781,0x508288,0xad7578,0x715f78,0x3f586b],
  panes:[GLASS,FLUTE,PIER,BALCONY,MILL],
  metal:0x335263, coping:0xe2bd83, cap:0x3f8886
}

const press={
  walls:[0xb95645,0xbd725a,0xac7958,0x936961,0x704059,0x7c5253,0xa84f43],
  stone:[0xd5a581,0xb6937f,0x927278,0xbc785a],
  office:[0x8d5c67,0xb0776a,0x825059,0x577475],
  panes:[PIER,HOME,HOME,MILL,PIER],
  metal:0x4a4159,coping:0xd3a475,cap:0x528474
}
const campus={
  walls:[0xb57859,0xd19b59,0x5b796f,0x939787,0xcca977,0x5f8987,0x965665],
  stone:[0x8d9194,0x557173,0xdcb889,0xb2805f],
  office:[0x698c81,0x529290,0xc6ac87,0xc37754,0x54668a],
  panes:[PIER,BALCONY,MILL,FLUTE,PANEL],
  metal:0x344d60,coping:0xdbaf82,cap:0x35666e
}

export function boroughColors(k,n){
  if(n<8)return k<0?quay:(n%3===0?ceramics:harbor)
  if(k< -2)return n>19 && k%5===1?parks:press
  return k<5?hotel:campus
}

export function palette(k,n){
  if(n<4)return k<0?quay:ceramics
  if(k< -1)return parks
  if(k<2)return hotel
  return harbor
}

// Roof additions follow a single set of stacked bays. Small steps in the
// wall line let the glass, masonry and deep cornice read from high above.
export function addition(site,tone,x,z,w,d,b,top,form){
  const {block,box,drum,pick,mast,brickStack,cistern,edge}=site
  const wall=pick(tone.walls), trim=tone.coping, iron=tone.metal
  const deck=(y,t,width,depth,material,kind,dx=0,dz=0)=>
    block(x+dx,z+dz,y,t,width,depth,material,kind)
  const lip=(y,width,depth,dye=trim,h=.37,dx=0)=>
    box(x+dx,y,z,width,h,depth,dye)
  const mid=b+.58*(top-b)
  const near=edge<130
  if(form===0){
    deck(b,top,w,d,wall,MILL)
    lip(top+.43,w+.84,d+.84,iron,.86)
    deck(top+.86,top+5,w*.45,d*.45,tone.cap,LOUVRE,w*.15)
    lip(top+5.13,w*.45+.52,d*.45+.51,trim,.26,w*.15)
    if(near){
      for(const dir of [-1,1]){
        deck(b,top+1.3,1.6,d+.76,wall,0,dir*(w*.5-1.6))
        deck(top+1.3,top+1.74,2,d+1.1,trim,0,dir*(w*.5-1.6))
      }
      lip(top-1.6,w+.72,d+.72)
      if(top-b>39)lip(mid,w+1,d+1,iron,.61)
    }
    brickStack(x-w*.31,z-d*.31,top+.86,13.1)
    cistern(x-w*.28,z+d*.27,top+.86)
  }else if(form===1){
    deck(b,mid,w,d,wall,PIER)
    deck(mid,mid+1.1,w+.44,d+.44,trim)
    if(near){
      lip(mid-.4,w+.83,d+.83,iron,.49)
      lip(mid+1.1,w+1.52,d+1.52)
      for(const dir of [-1,1])deck(mid+.3,top+2,1.4,d*.9,trim,0,dir*w*.32)
    }
    deck(mid+1.1,top,w*.73,d*.87,pick(tone.stone),FLUTE)
    deck(top,top+1.2,w*.75,d*.91,trim)
    const size=Math.min(w,d)*.63
    drum(x,z,top+1.2,top+8,size,size,wall,PIER,1,10)
    drum(x,z,top+8,top+12,size*1.1,size*1.1,tone.cap,0,.51,10)
    drum(x,z,top+12,top+13,size*.58,size*.58,trim,0,.69,10)
    if(near)drum(x,z,top+7.5,top+8,size*1.18,size*1.18,trim,0,1,10)
    mast(x,z,top+13,6)
  }else if(form===2){
    deck(b,mid,w,d,wall,PIER)
    deck(mid,top-6,w*.87,d*.8,pick(tone.stone),FLUTE)
    deck(top-6,top,w*.64,d*.56,wall,PIER)
    deck(top,top+1.1,w*.65,d*.57,trim)
    deck(top+1.1,top+3,w*.44,d*.41,tone.cap,LOUVRE)
    if(near){
      lip(mid,w+1,d+1,trim,.52)
      lip(mid-1.66,w+.59,d+.6,iron,.49)
      lip(top-6,w*.87+.73,d*.8+.73)
    }
    for(const dir of [-1,1]){
      deck(mid-3,top-4,w*.12,d*.27,trim,FLUTE,w*.41*dir)
      deck(mid-3,top-4,w*.26,d*.12,trim,FLUTE,0,d*.37*dir)
      if(near){
        const h=mid+(top-mid)*.27
        box(x+w*.41*dir,h,z,w*.085,top-mid+2,d*.083,trim)
        box(x,h,z+d*.37*dir,w*.083,top-mid+2,d*.084,trim)
      }
    }
  }else if(form===3){
    deck(b,mid,w,d,iron,GLASS)
    deck(mid,mid+3,w+.55,d+.55,iron,LOUVRE)
    deck(mid+3,top,w*.76,d,pick(tone.office),PANEL,-w*.12)
    deck(mid+3,top+5,w*.17,d*.96,tone.cap,BRACE,w*.36)
    deck(top,top+1.12,w*.8,d+.63,trim,0,-w*.12)
    if(near){
      const line={kind:-1,color:site.seed<.55?0xffab6d:0xa6eeff,ao:1.3}
      lip(top+.18,w*.8+.25,d+.84,line,.22,-w*.12)
      lip(mid-.31,w+1,d+1,tone.cap,.65)
      lip(mid+3,w+.92,d+.92,trim)
      for(const side of [-1,1]){
        const zz=z+side*d*.43
        box(x-w*.47,(b+top)*.5,zz,w*.099,top-b+1.81,d*.056,tone.cap)
        box(x+w*.44,(b+top)*.5,zz,w*.067,top-b+6.27,d*.059,iron)
      }
      deck(top+1.12,top+4.6,w*.41,d*.62,iron,LOUVRE,-w*.13)
    }
    mast(x+w*.34,z+d*.22,top+5,8,true)
  }else{
    deck(b,top,w,d,wall,BALCONY)
    deck(b,top+4,w*.22,d+.69,iron,PIER,w*.26)
    deck(top,top+1,w+1,d+.64,trim)
    deck(top+1,top+6,w*.46,d*.6,tone.cap,LOUVRE,-w*.19)
    if(near){
      lip(top+6,w*.46+.71,d*.6+.71,iron,.41,-w*.19)
      const levels=Math.max(1,Math.round((top-b)/3.38))
      for(let i=2;i<levels;i+=3){
        const h=b+i*(top-b)/levels
        const tone=i%2===0?trim:wall
        lip(h,w*.59,d+1.76,tone,.41,-w*.21)
      }
      deck(b,top+1.7,.76,d+1.08,iron,0,-w*.37)
      deck(top+4,top+4.92,w*.23,d+1.1,trim,0,w*.26)
    }
    if(d>15)cistern(x-w*.31,z-d*.38,top+1)
  }
}
