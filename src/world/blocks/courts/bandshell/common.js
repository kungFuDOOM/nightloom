import {face,pier,iron,stone,ink,brass,gilt,lamp} from '../../herald/stone.js'
import {rng} from '../../../batch.js'

export {face,pier,iron,stone,ink,brass,gilt,lamp}
export const coal=iron(0x141326), nickel=iron(0x8b8483), patina=iron(0x376662)
export const ivory=stone(0xe0b68c), plum=iron(0x662b43)
export const amber=lamp(0xffbf68,1.31), ice=lamp(0x8eefea,1.16)
export const pair=[-1,1]

// All depths are measured from the masonry. Even where the service bay
// is lit from inside, the glass sits behind the projecting steel frame.
export function panel(b,x,y,z,w,h,color,back=ink) {
  pier(b,x,y,y+h,w,z,color,back,0,true)
}

export function ground(b,x,z,w,d,p,y=.008) {
  const l=x-w/2,r=x+w/2,t=z-d/2,a=z+d/2
  b.quad([l,y,a],[r,y,a],[r,y,t],[l,y,t],p)
}

export function diamond(b,x,y,z,w,h,tint) {
  b.quad([x-w,y,z],[x,y-h,z],[x+w,y,z],[x,y+h,z],tint)
}

// A patch of older, lighter aggregate. Follow the saw cut with the
// irregular dark wet edge of a hot repair.
export function repair(b,x,z,w,d,seed) {
  const rand=rng(seed), pitch=w/12, tar={kind:'tar',color:0x252031}
  const point=(j,nudge=0)=>[x-w/2+j*pitch,.01,z+d/2+nudge]
  const inner=(j,t)=>[x-w/2+j*pitch,.01,z-d/2+t]
  let a=point(0),c=inner(0,0)
  for(let j=1;j<=12;j++) {
    const u=point(j,(rand()-.5)*.28),v=inner(j,(rand()-.5)*.184)
    b.quad(a,u,v,c,{kind:'asphalt',color:0x615c61})
    const lip=p=>[p[0],p[1],p[2]+.023+rand()*.044]
    b.quad(lip(a),lip(u),u,a,tar)
    a=u
    c=v
  }
  for(let j=0;j<10;j++) {
    const u=x+w*(rand()-.5)
    ground(b,u,z+d*(rand()-.5),.04+.24*rand(),.027,j%4?tar:stone(0x91837c),.015)
  }
}

export function drain(b,x,z,width) {
  ground(b,x,z,width+.19,.53,stone(0x746563),.019)
  ground(b,x,z,width+.05,.42,coal,.022)
  const n=Math.ceil(width/.09)
  for(let i=0;i<=n;i++)ground(b,x+width*(i/n-.5),z,.043,.405,iron(0x524956),.026)
  for(const k of pair)ground(b,x,z+k*.181,width,.037,nickel,.03)
}

// The outside edge of the alley darkens beneath the projecting base.
// Group sediment, curled paper and leaves at the foot of the wall.
export function gutter(b,x,w,seed) {
  const rand=rng(seed)
  ground(b,x,.237,w,.474,{kind:'asphalt',color:0x312d41},.006)
  ground(b,x,.11,w,.22,{kind:'asphalt',color:0x231c32},.009)
  for(let i=0;i<Math.ceil(w/5);i++) {
    const u=x+(rand()-.5)*(w-2)
    for(let j=0;j<7;j++) {
      const dx=u+rand()-.5,d=.23+rand()**2*.63
      const p=[dx,.022,d],a=[dx+.096,.026,d+.04],m=[dx+.11,.021+rand()*.05,d-.021]
      const tint={kind:'paper',color:[0x948170,0xc28d55,0x70504b,0x453646,0xd3b181][j%5]}
      b.tri(p,a,m,tint)
      b.tri(m,a,[dx+.139,.023,d+rand()*.11-.068],tint)
    }
  }
}

// Slip collars and little runs of rust below the rainwater leaders.
export function leader(b,x,top,paint=patina) {
  face(b,x-.061,0,.017,.171,top,{kind:'brick',color:0x533946,ao:.72})
  b.rod([x,0,.135],[x,top,.135],.071,paint,7,.071,false)
  for(let y=.25;y<top;y+=3.91) {
    panel(b,x,y,.103,.288,.085,ink)
    b.rod([x,y-.015,.135],[x,y+.123,.135],.078,nickel,6,.09,false)
    if(y<1)continue
    b.tri([x-.146,y,.022],[x-.161,y-.704,.022],[x-.107,y,.022],stone(0x794440))
  }
}

export function meter(b,x) {
  for(const k of pair)panel(b,x+.102*k,0,.091,.053,1.57,ink)
  panel(b,x,1.12,.171,.47,.714,iron(0x425061))
  face(b,x,1.193,.178,.396,.426,ink)
  for(let i=0;i<4;i++)face(b,x,1.264+i*.076,.18,.319,.031,nickel)
  b.rod([x,1.702,.17],[x,1.702,.216],.101,brass,8)
  face(b,x,1.68,.22,.116,.047,coal)
}

export function cellar(s,x,y,w,t=0) {
  const {b,tile}=s
  panel(b,x,y,.085,w,.96,coal)
  tile('sashes',t,x,y+.058,.094,w-.125,.847,t===1?.38:.08)
  panel(b,x,y-.079,.169,w+.13,.098,nickel)
  for(const k of pair)face(b,x+w*.27*k,y,.113,.043,.95,ink)
}

export function lightbox(s,x,y,w,tone,color,radius=5.9) {
  const {b,light}=s
  panel(b,x,y,.227,w+.16,.171,ink)
  panel(b,x,y-.055,.234,w,.1,tone)
  face(b,x,y+.118,.232,w+.104,.022,nickel)
  light(x,y-.18,1.16,radius,color,1.38)
}

export function bills({b,tile},x,y,n,seed) {
  const rand=rng(seed),paper={kind:'paper',color:0xc69674}
  for(let i=0;i<n;i++) {
    const u=x+(i-.5*(n-1))*.579,v=y+(rand()-.5)*.196
    face(b,u-.034,v-.048,.025,.568,1.043,stone(0x613b42))
    tile('cards',i%4===0?3:1,u,v,.032,.554,.981,.136)
    if(i%3===2)continue
    const h=.077+rand()*.231
    b.tri([u-.281,v,.038],[u+.102,v+.043,.036],[u-.27,v+h,.036],stone(0x8c5551))
    b.tri([u-.277,v+h,.039],[u-.107,v+h+.11,.109],[u+.102,v+.043,.039],paper)
    b.tri([u-.277,v+h,.039],[u+.102,v+.043,.039],[u-.107,v+h+.11,.109],ivory)
  }
}

// A heavy lintel, sheet-metal guides and the red rubber bump stops
// leave the whole width of the loading bay clear.
export function shutter(s,x,w,k,paint) {
  const {b,tile}=s
  panel(b,x,0,.084,w,3.26,coal)
  tile('grilles',k,x,.055,.097,w-.124,3.075,.07)
  panel(b,x,3.075,.215,w+.417,.316,paint)
  face(b,x,3.316,.22,w+.38,.041,nickel)
  for(const side of pair) {
    const u=x+side*w*.5
    panel(b,u,0,.158,.151,3.1,ink)
    face(b,u,0,.161,.074,3,paint)
    panel(b,u,.282,.211,.199,.62,coal)
    for(let j=0;j<3;j++) {
      const y=.332+.199*j
      b.quad([u-.075,y,.216],[u+.075,y+.085,.216],[u+.075,y+.154,.216],[u-.075,y+.069,.216],brass)
    }
  }
}

// Cloth-covered cable sagging between wall clips. Draw the little
// offset umbra in the same pass as the wire and let it pool at the ends.
export function cable(b,x,y,w,sag) {
  const arc=(t,z,drop)=>[x+w*(t-.5),y-4*sag*t*(1-t)-drop,z]
  for(const [z,drop,color,d] of [[.008,.072,stone(0x553842),.082],[.092,0,coal,.032]]) {
    for(let j=0;j<9;j++) {
      const a=j/9,c=(j+1)/9
      b.quad(arc(a,z,drop+d),arc(c,z,drop+d),arc(c,z,drop),arc(a,z,drop),color)
      if(drop===0)b.quad(arc(c,z,drop+d),arc(a,z,drop+d),arc(a,z,drop),arc(c,z,drop),color)
    }
  }
  for(const k of pair)panel(b,x+k*w*.5,y-.122,.127,.082,.185,nickel)
}
