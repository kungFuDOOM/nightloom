import {CanvasTexture} from 'three'
import {rng} from '../../../batch.js'
import {caps,ink,oval,rect} from '../../type/letter.js'

const navy='#182446', pool='#217481', foam='#8ed6c1', linen='#ffefca'
const orange='#ff5c32', gold='#ffb340', wine='#9f3044'

// Cut as a pair of printing blocks. Sickle tail, swept-back pectorals,
// the little white flecks between the bars of vermilion.
function carp(c,body,back,spot,fin) {
  const fill=(color,path)=>ink(c,color,path)
  const brush=(color,w,path)=>ink(c,color,path,w)
  fill(fin,'M147 101Q182 67 233 59L222 63Q265 63 285 87L206 112ZM134 132Q103 168 76 151L65 153L96 115Z')
  fill(body,'M124 125C81 85 46 71 -12 99Q42 93 63 135Q47 174 -9 177C55 193 102 160 124 125')
  fill(fin,'M117 128C84 111 56 90 8 95Q56 92 76 127Q46 176 12 177Q62 183 117 128')
  brush(spot,3,'M43 102Q83 110 102 132M51 168Q90 152 110 126M50 98L94 118')
  fill(navy,'M83 132C185 45 346 39 406 102L412 110L403 114L411 119C330 230 178 95 83 132')
  fill(body,'M87 130C180 58 341 40 406 102L412 109L385 113L408 118C340 203 190 103 87 130')
  fill(back,'M91 128C169 69 318 33 381 85Q341 71 337 111Q320 134 296 117Q270 100 256 121Q220 133 205 113Q124 113 91 128')
  fill(spot,'M237 67Q274 57 293 63L307 76L294 91L300 101Q275 123 258 105Q268 89 238 84ZM347 82C358 67 391 89 400 98L390 102L378 97Q354 103 347 82')
  fill(spot,'M110 119Q137 94 160 95L177 101L173 122L147 119L139 124ZM216 126L229 122L256 139L242 141Z')
  brush(navy,4,'M340 85C355 126 325 127 333 144M389 114L408 112')
  brush(fin,3,'M385 115C416 119 404 152 434 144M398 118Q427 129 442 120')
  fill(fin,'M309 119Q280 136 246 183L254 180L247 191Q291 175 311 147Q323 132 309 119')
  brush(body,2,'M309 125Q298 151 262 177M312 129Q304 148 288 158M306 126L270 156')
  for(const [x,y] of [[273,91],[189,93],[211,90],[200,109],[223,108],[288,78],[144,113],[326,72],[316,85],[307,96]]) {
    brush(linen,2,'M'+x+' '+y+'q-13 8 0 13')
  }
  oval(c,linen,371,102,11)
  oval(c,navy,372,102,8)
  oval(c,gold,374,100,3)
  oval(c,linen,369,98,2)
}

// The original co-op mural sits on the exposed courses between the
// foundation and the first row of windows. The same thread winds around
// both fish, vanishing behind the big cream one and over the smaller one.
function tide(c,r) {
  rect(c,navy,0,0,1024,288)
  ink(c,pool,'M0 118Q145 -18 285 78T595 92T1024 38V288H0Z')
  oval(c,wine,633,149,143)
  oval(c,orange,629,143,140)
  oval(c,gold,615,113,90)
  for(let i=0;i<75;i++) {
    const x=r()*1024,y=14+r()*242
    rect(c,i%5? '#b7edf128':'#ffefca71',x,y,8+r()**2*116,1+r()*4)
  }
  for(let i=0;i<4;i++) {
    c.save()
    c.translate(i*9,-i*8)
    ink(c,i?foam:linen,'M-55 167C234 -71 335 254 565 136S880 36 1026 142',i?2:7)
    c.restore()
  }
  ink(c,navy,'M0 199C227 258 269 82 505 185S930 223 1024 103V288H0Z')
  for(let i=0;i<12;i++) {
    c.save()
    c.translate(55*i%71-76,i*6)
    ink(c,[pool,foam,navy,pool][i%4],'M0 166C191 296 361 51 561 163S938 266 1137 43',i%4?3:14)
    c.restore()
  }
  c.save()
  c.translate(967,94)
  c.rotate(.092)
  c.scale(-.647,.657)
  carp(c,orange,linen,wine,gold)
  c.restore()
  ink(c,gold,'M-10 189C254 78 465 269 722 109S991 57 1025 64',5)
  c.save()
  c.translate(20,28)
  c.rotate(-.11)
  c.scale(1.5,1.46)
  carp(c,linen,'#f7aa5d',orange,linen)
  c.restore()
  ink(c,gold,'M-10 189Q70 149 197 149',5)
  for(const [x,y,s] of [[49,51,10],[759,57,16],[832,92,10],[281,212,8],[499,222,12],[939,230,9],[96,237,8]]) {
    c.save()
    c.translate(x,y)
    c.scale(s,s)
    ink(c,linen,'M0 -1.55L.22 -.21L1 0L.16 .26L0 1.56L-.21 .21L-1 0L-.2 -.19Z')
    c.restore()
  }
  for(let i=0;i<23;i++)oval(c,foam,555+r()*132,152+r()*64,1+r()**3*5)
  caps(c,'78',960,240,37,25,linen)
}

function star(c,x,y,size,a,b) {
  c.save()
  c.translate(x,y)
  c.scale(size/100,size/100)
  for(let i=0;i<8;i++) {
    ink(c,i%2?a:b,'M0 -1L-27 -65L0 -99Z')
    ink(c,i%2?b:a,'M0 -1L27 -65L0 -99Z')
    c.rotate(Math.PI/4)
  }
  c.restore()
}

function pavement(c,r) {
  const chalk='#bca78c', red='#be6551', blue='#488a93',cyan='#518088'
  c.translate(368,368)
  for(const [radius,color] of [[346,blue],[343,navy],[337,chalk],[334,navy],[309,cyan],[304,navy],[298,red],[294,navy]]) {
    oval(c,color,0,0,radius)
  }
  for(let i=0;i<32;i++) {
    ink(c,i%2?blue:chalk,'M-24 -321L0 -330L24 -321L0 -311Z')
    c.rotate(Math.PI/16)
  }
  for(let i=0;i<8;i++){
    c.rotate(Math.PI/4)
    const a=i%2?red:cyan
    ink(c,a,'M0 -294L-109 -267L-48 -192Z')
    ink(c,i%2?blue:chalk,'M0 -294L109 -267L48 -192Z')
    ink(c,i%2?chalk:blue,'M0 -283L-42 -195L0 -131L42 -195Z')
    ink(c,navy,'M0 -245L-22 -195L0 -150L22 -195Z')
    ink(c,red,'M0 -227L-13 -195L0 -170L13 -195Z')
    star(c,85,-205,46,chalk,a)
    c.rotate(Math.PI/8)
    ink(c,cyan,'M0 -164L-35 -130L0 -70L35 -130Z')
    c.rotate(-Math.PI/8)
  }
  star(c,0,0,143,red,chalk)
  star(c,0,0,92,blue,navy)
  star(c,0,0,58,chalk,red)
  // Old rubber scuffs taking whole strips off the screen print.
  c.globalCompositeOperation='destination-out'
  for(let i=0;i<59;i++) {
    const x=r()*720-360,y=r()*720-360
    c.save()
    c.translate(x,y)
    c.rotate(r()*.24)
    for(let j=0;j<9;j++)rect(c,navy,r()*25,r()*51,1+r()*3,1+r()**3*51)
    c.restore()
  }
}

function bolt(c,i) {
  const [a,b,d]=[[navy,foam,linen],[wine,orange,gold],[pool,navy,foam],[linen,orange,navy]][i]
  rect(c,a,0,0,144,248)
  for(let j=0;j<9;j++)rect(c,j%2?b:d,0,228-j*3,144,1.7)
  if(i%2){
    for(let j=0;j<5;j++)for(let k=-1;k<3;k++) {
      const x=k*75+36*(j%2),y=16+j*43
      star(c,x,y,36,b,d)
      oval(c,a,x,y,7)
    }
  }else {
    for(let j=0;j<8;j++)for(let k=-1;k<3;k++){
      const x=k*72+36*(j%2),y=30+j*26
      for(let n=0;n<5;n++)oval(c,[d,b,a,b,a][n],x,y,36-5*n)
    }
  }
  rect(c,b,0,225,144,17)
  rect(c,d,0,230,144,4)
}

function signs(c) {
  rect(c,navy,0,0,288,80)
  caps(c,'OPEN LOOMS',9,9,270,39,linen)
  caps(c,'DYE COOPERATIVE',12,57,264,13,gold,29)
}

function pointer(c) {
  rect(c,orange,0,0,288,80)
  caps(c,'DYE YARD',79,12,198,54,linen)
  ink(c,navy,'M8 40L39 7V25H68V54H39V72Z')
}

function poster(c,i) {
  const [a,d,e]=[[linen,navy,orange],[navy,foam,gold],[orange,linen,wine]][i]
  rect(c,a,0,0,96,80)
  caps(c,['PRINT','MEND','DYE'][i],4,4,88,19,d)
  star(c,48,46,22,e,d)
  caps(c,['SATURDAY','OPEN SHOP','WITH US'][i],5,69,86,9,d)
}

// One plate for the whole yard. Missing ink is a cutout to the real
// aggregate or brick below, so directional relief carries across the edges.
export function prints(low) {
  const canvas=document.createElement('canvas'), scale=low?.5:1
  canvas.width=canvas.height=1024*scale
  const c=canvas.getContext('2d'),r=rng(7544)
  c.scale(scale,scale)
  function tile(x,y,w,h,draw,wear=0) {
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    c.save()
    draw(c,r)
    c.restore()
    if(wear>0) {
      c.globalCompositeOperation='destination-out'
      for(let i=0;i<wear;i++){
        const u=r()*w,v=r()*h
        rect(c,navy,u,v,.6+r()**4*9,1+r()**6*9)
      }
      for(let i=0;i<140;i++) {
        rect(c,navy,r()*w,r()*h,1+r()**3*2,2+r()**4*25)
      }
    }
    if(h<=80) {
      for(let i=0;i<w;i++)rect(c,i%3?'#1a1a3729':'#ffd68d5f',r()*w,r()*h,.7+r()*1.5,r()**3*15)
    }
    c.restore()
    const a=(x+3)/1024,b=(x+w-3)/1024,p=1-(y+h-3)/1024,q=1-(y+3)/1024
    return [[a,p],[b,p],[b,q],[a,q]]
  }
  const mural=tile(0,0,1024,288,tide,1480)
  const wheel=tile(0,288,736,736,pavement,4800)
  const sign=tile(736,288,288,80,signs)
  const arrow=tile(736,368,288,80,pointer)
  const notices=[0,1,2].map(i=>tile(736+96*i,448,96,80,c=>poster(c,i)))
  const silk=[0,1,2,3].map(i=>tile(736+i%2*144,528+(i>>1)*248,144,248,c=>bolt(c,i)))
  const map=new CanvasTexture(canvas)
  map.anisotropy=low?2:4
  return {map,mural,wheel,sign,arrow,notices,silk}
}
