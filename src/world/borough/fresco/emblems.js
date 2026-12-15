const brass={color:0xc39362,kind:'zinc'}
const shadow={color:0x292631,kind:'iron'}

function lark(b,x,y,w) {
  const sun={color:0xe59738,kind:'zinc',glow:-.96}
  const gilt={color:0xffdc8a,kind:'zinc',glow:-1.31}
  const a=(u,v,z=.59)=>[x+w*u,y+w*v,z]
  b.box(x,y,.32,w*.48,.11,.62,brass)
  b.beam(a(0,-.11,.46),a(0,.32,.46),.11,.12,brass)
  b.rod(a(0,.239,.439),a(0,.239,.615),.053,brass,8)
  b.tri(a(-.22,.28),a(.24,.23),a(.11,.4),sun)
  b.tri(a(-.22,.28),a(-.054,.147),a(.26,.257),gilt)
  b.tri(a(-.18,.26),a(-.424,.23),a(-.37,.108),gilt)
  b.tri(a(.2,.24),a(.342,.286),a(.163,.316),gilt)
  b.tri(a(.11,.31),a(.24,.44),a(.24,.339),gilt)
  b.tri(a(.072,.25,.65),a(-.26,.427,.66),a(-.393,.78,.66),gilt)
  b.tri(a(.072,.25,.65),a(-.393,.78,.66),a(-.1,.578,.66),sun)
  b.tri(a(.057,.36,.633),a(.007,.574,.633),a(-.14,.727,.633),gilt)
  b.rod(a(.173,.31,.587),a(.173,.31,.621),w*.019,shadow,6)
}

export function emblem(b,word,x,y,w,lamp,rim,skin) {
  if(word==='LARK')return lark(b,x,y,w)
  const a=(u,v,z=.51)=>[x+w*u,y+w*v,z]
  const bar=(x0,y0,x1,y1,t,coat,z)=>b.beam(a(x0,y0,z),a(x1,y1,z),t*w,.088,coat)
  const disc=(u,v,r,z,coat)=>b.rod(a(u,v,z),a(u,v,z+.053),r*w,coat,16)
  b.box(x,y,.302,w*.72,.092,.596,brass)
  const support=word==='HORN'?.433:word==='PARK'?.252:.187
  bar(0,-.065,0,support,.063,shadow,.324)
  b.box(x,y+w*support,.423,.105,.12,.207,shadow)
  if(word==='HORN') {
    // A radio mast in miniature, with two pairs of radiant curves.
    bar(-.32,.406,.32,.406,.011,shadow,.455)
    for(const s of [-1,1]) {
      bar(s*.167,0,0,.47,.049,rim,.534)
      for(const radius of [.192,.318]) {
        b.box(x+s*w*radius,y+.406*w,.482,.083,.087,.099,shadow)
        const pt=t=>a(s*radius*Math.cos(t),.406+radius*Math.sin(t))
        for(let i=0;i<6;i++) {
          const t=(i-3)*.282
          b.rod(pt(t),pt(t+.282),.037,rim,5,.037,false)
        }
      }
    }
    bar(-.082,.201,.082,.201,.034,brass)
    disc(0,.438,.071,.591,lamp)
  } else if(word==='GROVE') {
    // A fluted shell built in narrow alternating folds.
    const pt=(t,r)=>a(r*Math.sin(t),r*Math.cos(t)+.047,.53+.055*Math.cos(13*t))
    for(let j=-6;j<6;j++) {
      const angle=j*.195
      const r=.524-.022*Math.abs(j)
      const left=pt(angle,r),mid=pt(angle+.098,r+.059),right=pt(angle+.195,r)
      b.tri(a(0,.03,.54),left,mid,lamp)
      b.tri(a(0,.03,.54),mid,right,brass)
      b.rod(left,mid,.021,rim,5,.021,false)
      b.rod(mid,right,.021,rim,5,.021,false)
    }
    disc(0,.069,.092,.566,rim)
  } else if(word==='SUPPLY') {
    // Crossed pencil and brush.
    bar(-.24,-.015,.194,.384,.074,lamp,.45)
    b.rod(a(.194,.384,.45),a(.313,.495,.45),w*.052,rim,7,.003)
    bar(.265,-.012,-.102,.316,.069,rim,.56)
    bar(-.092,.302,-.169,.371,.14,brass,.56)
    b.rod(a(-.169,.371,.56),a(-.231,.43,.56),w*.072,lamp,7,w*.113)
    b.rod(a(-.231,.43,.56),a(-.24,.606,.56),w*.113,lamp,7,.004)
  } else if(word==='PARK') {
    // A bright room key above the violet enamel spine.
    disc(.188,.368,.163,.487,lamp)
    disc(.188,.368,.082,.546,skin)
    bar(.127,.308,-.29,.055,.08,lamp,.522)
    bar(-.237,.08,-.313,.212,.071,lamp,.522)
    bar(-.138,.152,-.19,.24,.06,lamp,.522)
  } else {
    // A dial on the old vault. The painted stripes reappear on the rim.
    disc(0,.275,.307,.382,rim)
    disc(0,.275,.264,.44,skin)
    for(let i=0;i<12;i++) {
      const t=i*Math.PI/6,dx=Math.cos(t),dy=Math.sin(t)
      bar(dx*.203,.275+dy*.203,dx*.251,.275+dy*.251,.018,rim,.513)
    }
    for(const t of [0,2.095,4.189])bar(0,.275,.155*Math.sin(t),.275+.155*Math.cos(t),.039,lamp,.514)
    disc(0,.275,.061,.57,brass)
  }
}
