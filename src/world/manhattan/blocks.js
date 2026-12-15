import { MIRROR,RIBBON,WAREHOUSE,LOFT,PLAZA,SLATS,STONE,REEDS,CHECK,VENT,PAINT,TINT,GLOW,dice } from './glass.js'
import { swatch } from './masonry.js'
import { nightSteel,aerial } from './crowns.js'

const tones=[
  [0x403357,0x553457,0x483b62,0x613858,0x3b3459,0x3d385e,0x524163],
  [0x4f4570,0x534470,0x534c6e,0x393b62,0x51385f,0x4c496b,0x483b62],
  [0x3a3e69,0x404470,0x464775,0x433664,0x323c62,0x41365e,0x32365c],
]
const styles=[LOFT,REEDS,RIBBON,PLAZA,STONE,CHECK,MIRROR,SLATS,CHECK,WAREHOUSE,TINT,STONE]

const amber=swatch(0xffbf89,GLOW,0,0,.75,1.29)
const coral=swatch(0xfe8086,GLOW,0,0,.89,1.18)
const foil=swatch(0xfe6e95,GLOW,0,0,.31,.98)
const blue=swatch(0x79dbe1,GLOW,0,0,.21,.86)
const mullion=swatch(0x604d74,PAINT,.09,.49)

function plant(a,w,d,h,detail,r,metal){
  const side=r()>.5?-1:1, x=side*w*(.14+r()*.17)
  const vent=swatch(0x504362,VENT,.04,.32,a.seed)
  const z=d*(r()*.3-.21)
  const hutW=w*(.09+r()*.27)
  const hutH=Math.min(h*.17+3,2+r()*6.8)
  a.mass(hutW,d*.52,h,h+hutH,vent,x,z)
  if(!detail)return
  const count=Math.floor(w*.14+3)
  for(let i=0;i<count;i++){
    const px=w*(r()-.5)*.9,pz=d*(r()-.5)*.78,ht=h+.8+r()*4
    const broad=r()<.6?.92+r()*2:r()*.86
    a.mass(broad,1.03+r()*2,h,ht,r()<.75?nightSteel:metal,px,pz)
    if(r()<.09)aerial(a,px,ht,pz,6+r()*12,r()<.13)
  }
  if(r()<.46){
    const tx=-side*w*.28,tz=d*.12
    if(h>115 || w<22){
      const h1=h+5+r()*21
      aerial(a,tx,h,tz,h1-h,r()<.17)
      if(r()<.6)aerial(a,tx+3.4,h,tz,h1*.94-h+3)
    }else{
      // Roof tank with a conical head and splayed steel legs.
      const tone=swatch(0x44354f,SLATS,.02,.32,.69)
      a.mass(5.3,5.3,h+3,h+8.1,tone,tx,tz,1.6)
      a.mass(6,6,h+8.1,h+10.4,nightSteel,tx,tz,1.7,.08)
      for(const s of [-1,1])a.stroke([tx+s*2.6,h,tz],[tx+s*1.8,h+3,tz],.73,nightSteel)
    }
  }
}

export function derrick(a,x,y,z,dir){
  const o=nightSteel,st=swatch(0x794263,PAINT,.08,.62)
  const p=(u,v)=>[x+u*dir,y+v,z]
  for(let i=0;i<2;i++){
    const dx=i*2-1
    a.stroke(p(dx,0),p(dx,26),.53,o)
  }
  for(let i=-12;i<34;i+=3){
    a.stroke(p(i,25),p(i+1.5,27),.37,st)
    a.stroke(p(i+1.5,27),p(i+3,25),.37,o)
  }
  a.stroke(p(-12,25),p(36,25),.93,st,.6)
  a.stroke(p(-12,27),p(36,27),.84,o,.53)
  a.stroke(p(0,34),p(-12,26),.5,o)
  a.stroke(p(0,34),p(25,27),.42,o)
  a.stroke(p(0,22),p(0,34),1.28,st,.47)
  a.stroke(p(26,27),p(26,8),.47,o)
  a.stroke(p(26,8),p(26,6.7),1.45,st)
  a.mass(5,3,y+22,y+25,o,x-9*dir,z)
  a.mass(3,4,y+22,y+25,st,x+2*dir,z)
  a.stroke(p(35,27),p(36,27),1.24,coral)
}

export function tenement(a,w,d,h,k,flare,detail){
  const r=dice(147128333*a.seed|0)
  const pick=ar=>ar[Math.floor(r()*ar.length)]
  const skin=styles[k],glazed=skin===MIRROR||skin===RIBBON||skin===PLAZA||skin===TINT
  const color=pick(tones[glazed?2:k%2])
  const side=r()<.21?.06:.17+.73*r()
  const sheen=flare ?? (.014+r()**4*.125)
  const body=swatch(color,skin,sheen,side,a.seed)
  const roof=swatch(0x644770,PAINT,sheen+.065,side+.08,a.seed)
  const trim=swatch(0x806285,PAINT,sheen+.09,.8,.82)
  const vent=swatch(0x393457,VENT,sheen*.62,side*.83,a.seed)
  const dark=swatch(0x322e55,PAINT,.018,side*.56,a.seed)
  const bias=Math.max(1.24,.00000155*a.z*a.z)
  const lip=1+r()*2.4
  const s=r()<.5?-1:1
  const wall=(b,t)=>a.mass(w,d,b,t,body)
  let rw=w, rd=d
  if(k===1 || k===11){
    const shoulder=h*(.60+.19*r()),cap=Math.max(.22*h+.78*shoulder,h-lip*2.2)
    a.mass(w,d,-19,shoulder,body,0,0,2)
    a.mass(w+1,d+1,shoulder,shoulder+1.4,roof,0,0,2)
    rw=w*.78;rd=d*.73
    a.mass(rw,rd,shoulder,cap,body,0,0,2)
    a.mass(rw,rd,cap,h,vent,0,0,2)
    if(detail){
      for(const sign of [-1,1]){
        const x=sign*(rw*.43-1)
        a.mass(3,rd*.88,shoulder,h+.91,trim,x,rd*.12)
        a.mass(3.6,d*.59,shoulder*.5,shoulder+3.2,roof,sign*w*.4,d*.25)
      }
    }
    if(k===11){
      a.mass(rw*.72,rd*.78,h,h+7.1,body)
      a.mass(rw*.73,rd*.79,h+7,h+8.3,trim)
      a.mass(rw*.69,rd*.73,h+8,h+14,roof,0,0,2.2,.75)
      h+=14;rw*=.41;rd*=.46
    }
  }else if(k===4){
    // Pitched copper roof with a small lantern.
    wall(-19,h-14)
    a.mass(w+1.1,d+1,h-14,h-12,roof)
    a.mass(w,d,h-12,h,swatch(0x604965,PAINT,.18,.7),0,0,.01,.08)
    a.stroke([0,h,0],[0,h+5,0],1.24,trim,.49)
    return
  }else if(k===3 || k===8){
    const dz=d*(.1+r()*.1),u=w*(.4+r()*.26)
    const cut=h*(.64+.2*r())
    wall(-19,cut)
    a.mass(w,d,cut,h,body,0,0,k===3?2:0)
    if(k===8)a.mass(u,d*.34,-19,cut+4,swatch(color,REEDS,sheen+.05,side,a.seed),s*(w-u)*.4,d*.36+dz)
    if(detail && k===3){
      a.mass(w*1.02,d*1.04,cut,cut+1.9,trim)
      a.mass(w*1.02,d*1.03,h-4,h-1,vent)
      for(const u of [-.46,.46])a.panel(u*w,cut,d/2+bias,1.12,h-cut,trim)
    }
  }else if(k===6){
    // A slim service core and a canted crown of blue glass.
    a.mass(w,d,-19,h,body,0,0,3,1,.08*w*s)
    a.mass(w*.19,d*.91,-19,h+3,vent,s*w*.37,-d*.12)
    h-=.081*w+.1
  }else if(k===7){
    wall(-19,h-6)
    a.mass(w,d,h-6,h-1,vent)
    a.mass(w+1,d+1,h-1,h,trim)
    if(detail){
      const c=Math.floor(w/5.3)
      for(let j=1;j<c;j++){
        a.panel(w*(j/c-.5),-.3,d/2+bias,1.31,h-1,roof)
      }
    }
  }else{
    wall(-19,h-lip)
    a.mass(w+.6,d+.6,h-lip,h,r()<.48?dark:roof)
    if(detail && k===2){
      const span=11+r()*15
      for(let y=h-3;y>2;y-=span)a.panel(0,y,d/2+bias,w,1.07,r()<.84?roof:trim)
    }
    if(detail&&k===10){
      const rw=w*.48,x=s*w*.17
      a.mass(rw,d*.57,h,h+6,vent,x,0,1)
      a.mass(rw+1,d*.57+1,h+6,h+7,trim,x,0,1)
    }
  }
  if(detail&&r()<.56){
    const front=d*.5+bias*1.7
    const w1=(rw*.5-.5)*s
    const reach=Math.min(h-4,Math.max(h*.47+6,h-64))
    const glint=flare>.25||r()<.12?pick([coral,amber]):trim
    const out=[[w1,h,front],[w1+s*.7,h-3,front],[w1-s*.42,reach,front]]
    a.stroke(out[0],out[1],1.06,glint,.78)
    a.stroke(out[1],out[2],.8,glint,.25)
    if(k===2 || k===5)a.stroke(out[0],[w1-s*rw*.57,h+.1,front],1.2,glint,.34)
  }
  plant(a,rw,rd,h,detail,r,trim)
  if(detail&&h>=136&&k!==11)spandrels(a,rw,rd,h,k,vent,trim,r)

}

// Service decks and fins against the sky. A handful of broken lines stay
// bright after sunset along stainless steel seam caps.
function spandrels(a,w,d,h,k,vent,trim,r){
  const sign=r()<.5?1:-1
  const far=d*.5+Math.max(2,.0000022*a.z*a.z)
  const bright=r()<.61?foil:blue
  if(k===5 || k===8){
    a.mass(w*.79,d*.67,h,h+4,vent)
    a.mass(w*.57,d*.42,h+4,h+9,mullion,-w*.04,0,2)
    for(const s of [-1,1]){
      a.mass(w*.122,d*.62,h-.35,h+6.3,trim,s*w*.32,0)
      a.stroke([s*w*.4,h+2,d*.35],[s*w*.4,h+9.8,d*.35],.93,nightSteel,.56)
      a.panel(w*.4*s,h-35,far,.93,33,mullion)
      a.panel(w*.439*s,h-42,far,.89,40,mullion)
    }
    a.stroke([-w*.22,h+8,d*.25],[w*.18,h+8,d*.25],.9,bright,.5)
    aerial(a,sign*w*.17,h+9,0,13+r()*19,true)
  }else if(k===2||k===7){
    const capY=h+5+4*r()
    a.mass(w*.63,d*.57,h,capY,vent,sign*w*.05,0)
    for(const s of [-1,1]){
      const end=.395*w*s
      a.stroke([end,h,d*.28],[end,capY+1,d*.28],1,mullion,.76)
      a.stroke([end,h+5,d*.28],[end-s*w*.15,capY+2,d*.28],1.08,trim,.49)
    }
    if(k===2){
      a.stroke([w*.27,h+2,d*.33],[-w*.34,h+2.2,d*.33],1.03,bright,.59)
      a.stroke([-w*.32,h-11,far],[-w*.32,h+4,far],1,amber,.3)
    }
  }else if(k===3){
    a.mass(w*.82,d*.7,h,h+4.7,vent)
    for(let i=-3;i<=3;i++){
      const x=w*i*.121
      a.mass(1.41,1.2,h,h+5.07,trim,x,d*.36)
    }
    aerial(a,sign*w*.21,h+4,-d*.28,20+11*r(),false)
    if(r()<.53)aerial(a,sign*w*.16,h+4,-d*.26,19,true)
  }
  if(k!==6 && r()<.62){
    const facing=sign*w*.473,reach=r()*47+13
    a.stroke([facing,h-1,far],[facing-.34,h-reach,far],1.04,bright,.36)
    a.stroke([facing,h-1,far],[facing*.34,h-.6,far],.94,bright,.55)
    a.stroke([facing*.26,h-.69,far],[facing*.16,h-.66,far],.84,bright,.48)
  }
}
