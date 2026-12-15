import { Y, turn, tau, point, place, plate, prop, guest, trunk, flat, panel,
  metal, stone, lead, ink, gold, shell, lamp, glow } from './ground.js'

const enamel=metal(0x34555a), timber={color:0xb16e44,kind:'wood'}

export function bench(p,x,z,a=0,people=0) {
  for(let j=0;j<people;j++) {
    const [u,v]=point(x,z,a,people===1?.29:(j-.5)*.95,.048)
    guest(p,u,v,a,'sit',{seatHeight:.437})
  }
  prop(p,x,z,2.5,.476,.58,a)
  const [u,v]=point(x,z,a,0,-.276)
  prop(p,u,v,2.43,.47,.102,a,.47)
  place(p,118,x,z,a,b=>{
    flat(b,0,.073,0,2.36,.48,0x453742)
    b.box(0,.411,0,2.48,.115,.55,timber)
    b.box(0,.768,-.276,2.48,.334,.067,timber)
    for(const s of [-1,1]) b.box(s*.934,.191,0,.115,.38,.462,enamel)
  })
  place(p,46,x,z,a,b=>{
    for(const s of [-1,1]){
      b.box(s*.944,.537,-.294,.069,.834,.062,enamel)
      b.beam([s*.944,.432,.174],[s*.944,.66,.128],.047,.053,enamel)
      b.box(s*.944,.647,-.045,.08,.055,.452,enamel)
      for(let j=0;j<3;j++)flat(b,s*.948,.474,.16-j*.16,.019,.018,metal(shell))
    }
    for(let i=0;i<4;i++)flat(b,0,.472,-.166+.111*i,2.48,.012,ink)
    for(let i=0;i<2;i++)panel(b,0,.717+.115*i,-.238,2.48,.017,ink)
    panel(b,-.39,.82,-.229,.279,.086,gold)
    panel(b,-.39,.82,-.226,.21,.031,ink)
  })
}

// Ribbed lanterns on slender patinated iron stems; a few still carry
// concert banners. Each cap projects over the finial like a small roof.
export function beacon(p,x,z,a=0,poster=false,lit=false) {
  trunk(p,x,z,.13,4.92)
  if(lit)p.light(x,Y+4.31,z,8.8,0xffbe8a,1.41)
  place(p,204,x,z,a,b=>{
    b.rod([0,0,0],[0,4.04,0],.127,enamel,5,.069,false)
    b.rod([0,3.95,0],[0,4.64,0],.18,lamp,6,.31,false)
    b.rod([0,4.64,0],[0,4.96,0],.409,metal(0x425762),6,.04,false)
  })
  place(p,88,x,z,a,b=>{
    b.rod([0,.018,0],[0,.49,0],.264,enamel,7,.164)
    b.rod([0,3.8,0],[0,4.022,0],.111,metal(gold),6,.238)
    b.rod([0,4.6,0],[0,4.67,0],.33,metal(gold),6,.376,false)
    for(let i=0;i<6;i++) {
      const t=i*tau/6
      b.push(0,0,0,t)
      b.quad([-.021,4,.189],[.021,4,.189],[.022,4.64,.317],[-.022,4.64,.317],enamel)
      b.pop()
    }
    if(poster)for(const y of [2.037,3.71]) b.box(.626,y,0,1.26,.046,.052,metal(gold))
  })
  if(poster) plate(p,95,x,z,a,b=>{
    panel(b,.69,2.87,0,1.03,1.635,{color:0xffffff,kind:'cloth',glow:.14},'show')
    b.push(1.38,0,-.015,Math.PI)
    panel(b,.69,2.87,0,1.03,1.635,{color:0xffffff,kind:'cloth',glow:.14},'show')
    b.pop()
  })
}

// Older buildings have an inset bronze door, glazed side lights and
// a lit transom. The rain hood, casing and fittings belong to the tenant.
const doors={
  // portland stone, wood or enamel, glass, gold or nickel
  folio:[0xc49c78,0x396064,0x5c6b73,0xc68448],
  herb:[0x356558,0x31584e,0x3f635a,0xaea875],
  hotel:[0xdaaf84,0x345265,0x50677b,0xd09144],
  music:[0xba795c,0x884358,0x504974,0xf2ba6a],
  cafe:[0x90594d,0x692f46,0x72474b,0xd28a47],
  clock:[0xd9b89e,0x584847,0x425b6e,0xae7e54],
  pier:[0x588076,0x376267,0x417079,0xae9c7a],
  tickets:[0x995953,0x863143,0x533147,0xea9767]
}

export function entry(p,m,x,z,a,name,show=false) {
  for(const f of m.faces) if(Math.cos(f.yaw-a)>.993){
    f.shop=false
    f.art=true
  }
  const [pier,inkwell,glass,trim]=doors[name], frame=metal(inkwell), detail=metal(trim)
  const grand=name==='hotel', arts=name==='music', ticket=name==='tickets', cafe=name==='cafe'
  const l=grand?2.83:1.42, depth=grand?1.39:.643
  const sign=grand?[5.14,5.278,1.918,2.424]:cafe?[5.41,5.746,1.578,.221]:
    ticket?[3.69,4.451,.729,.821]:[4.16,4.899,1.471,.758]
  const [w,y,h,g]=sign
  const [cx,cz]=point(x,z,a,0,depth)
  const [tx,tz]=point(x,z,a,0,g)
  const [dx,dz]=point(x,z,a,0,.109)
  p.solid(cx,Y+4.118,cz,7.72,.316,l,{yaw:a,tag:'canopy',grip:false})
  prop(p,tx,tz,w,h,.273,a,y-h*.5)
  prop(p,dx,dz,7.26,4.05,.228,a)
  for(const side of [-1,1]){
    const [u,v]=point(x,z,a,side*3.35,.256)
    prop(p,u,v,.466,4,.446,a)
  }
  p.light(cx,Y+3.45,cz,6.7,name==='herb'?0xffd78c:0xffbd73,1.02)
  place(p,150,x,z,a,b=>{
    b.box(0,1.96,.11,7.26,4.05,.228,frame)
    b.box(0,4.118,depth,7.72,.316,l,frame)
    panel(b,0,4.13,depth+l*.5+.01,7.72,.073,detail)
    b.box(0,y,g,w,h,.273,frame)
    for(let j=-2;j<=2;j++) {
      const u=j*1.377
      panel(b,u,1.921,.243,1.208,3.65,{color:glass,kind:'glass',ao:j%2?.77:1,glow:-.32})
      panel(b,u,3.334,.257,1.136,.578,glow)
    }
    for(const side of [-1,1]){
      b.box(side*3.35,2,.253,.402,4,.45,stone(pier))
      b.box(side*3.35,.38,.253,.606,.75,.61,stone(0x856966))
      b.box(side*3.35,3.682,.253,.59,.43,.61,stone(pier))
    }
    if(arts || grand)for(const side of [-1,1]) {
      for(let i=0;i<4;i++){
        const u=side*(3.88+i*.237), high=arts?7.35-i*.834:5.97-.43*i
        b.box(u,high*.5,.148,.163,high,.264,i%2?frame:detail)
        panel(b,u,high-.59,.3,.092,.871,glow)
      }
      if(grand) {
        b.rod([side*3.281,4.13,2.594],[side*3.281,6.52,0],.046,detail,5,.046,false)
        b.rod([side*2.736,3.06,1.957],[side*2.736,3.944,1.957],.201,lamp,6,.231)
      }
    }
  })
  place(p,64,x,z,a,b=>{
    for(const side of [-1,1]){
      b.box(side*.36,1.416,.35,.036,.653,.104,detail)
      b.box(side*2.37,3.929,.964,1.2,.046,.22,lamp)
      panel(b,side*.25,1.24,.293,.16,.066,0xffdab8)
      panel(b,side*.25,1.24,.297,.098,.023,ink)
    }
    b.box(0,1.5,.249,.061,3,.071,detail)
    b.box(0,2.969,.254,6.34,.081,.066,detail)
    for(let j=-2;j<=2;j++) {
      const u=j*1.377
      // Along the base of the glass a staggered row of shop lights
      // reflects across all five panes. The sun only strikes a few.
      const step=((p.seed+(j+3)*63529)>>>3)%4
      panel(b,u,.746,.251,1.185,.368,{color:inkwell,kind:'glass',ao:.74})
      for(let i=0;i<3;i++){
        const v=u+.366*(i-1),h=.207+.11*((i+step)%4)
        panel(b,v,.84+h/2,.254,.319,h,{color:glass,kind:'glass',ao:.71})
        if(i===step || i+2===step)panel(b,v,.782+h,.26,.22,.047,{color:0xe6b386,kind:'glass',glow:-.72})
      }
      if(j===1||j===-2||j===0) {
        const x=u+(j===0?-.39:j===1?.078:-.105),y=1.24+.173*step
        b.tri([x,y,.257],[x+.36,2.872,.257],[x+.224,2.872,.257],
          {color:0x808e9e,kind:'glass',ao:.79})
        if(j===1)b.tri([x+.159,y+.492,.258],[x+.451,2.872,.258],[x+.384,2.872,.258],
          {color:0xabb4bd,kind:'glass',ao:.67})
      }
      panel(b,u,.358,.248,1.196,.425,detail)
      panel(b,u,2.23,.267,1.17,.066,frame)
      if(j)panel(b,u,1.77,.268,.054,2.45,detail)
      if(ticket)for(let k=0;k<3;k++)panel(b,u+.21*(k-1),3.334,.268,.052,.578,frame)
    }
    for(let j=0;j<11;j++)flat(b,0,.066,.375+j*.084,3.42,.039,ink)
    if(grand||name==='clock') {
      for(let i=0;i<13;i++)flat(b,(i-6)*.47,3.955,depth,.117,l*.92,detail)
      flat(b,0,.039,1.995,2.982,3.053,0x8b4449)
      for(const s of [-1,1])flat(b,1.317*s,.05,1.995,.056,3.053,0xcc934e)
    }
  })
  plate(p,152,x,z,a,b=>{
    panel(b,0,y,g+.154,w-.16,h-.083,{color:0xfff6da,kind:'paint',glow:-1.24},name)
    if(show)for(const s of [-1,1])panel(b,2.69*s,1.836,.283,.861,1.388,
      {color:0xffffff,kind:'paper',glow:-.67},'show')
    if(name==='clock'||name==='folio')for(const s of [-1,1])
      panel(b,s*2.617,1.791,.281,1.152,2.45,detail,'gate')
    if(name==='pier')panel(b,0,3.324,.281,6.14,.697,detail,'rail')
  })
}

// Street café with a turned pole, striped valance and open book or coffee.
export function table(p,x,z,a,shade,full=false) {
  trunk(p,x,z,.75,.796)
  if(shade){
    trunk(p,x,z,.047,1.96,.768)
    trunk(p,x,z,1.63,.105,2.307)
  }
  for(const side of [-1,1]){
    const [u,v]=point(x,z,a,1.104*side)
    prop(p,u,v,.48,.476,.47,a)
    if(full || side===1)guest(p,u,v,a-turn*side,'sit',{seatHeight:.433})
  }
  place(p,136,x,z,a,b=>{
    b.rod([0,.731,0],[0,.788,0],.754,stone(0xebc797),10)
    b.rod([0,.031,0],[0,.75,0],.106,enamel,5,.068,false)
    if(shade){
      b.rod([0,.78,0],[0,2.89,0],.043,metal(gold),5,.035,false)
      const apex=[0,2.88,0]
      const rim=t=>[1.631*Math.sin(t),2.4,1.631*Math.cos(t)]
      for(let i=0;i<12;i++){
        const A=rim(tau*i/12),B=rim(tau*(i+1)/12)
        const paint={color:i%2?shade:0xe9be86,kind:'cloth'}
        b.tri(apex,A,B,paint)
        b.quad([A[0],2.22,A[2]],[B[0],2.22,B[2]],B,A,paint)
      }
    }
    for(const side of [-1,1]) {
      const u=side*1.104
      b.box(u,.426,0,.465,.074,.46,metal(0x864a45))
      b.box(u,.23,0,.114,.41,.114,metal(lead))
    }
  })
  place(p,42,x,z,a,b=>{
    if(shade)for(let i=0;i<6;i++){
      b.push(0,0,0,tau*i/6)
      b.rod([0,2.846,0],[0,2.365,1.622],.022,enamel,3,.016,false)
      b.rod([0,2.029,0],[0,2.584,.857],.016,metal(gold),3,.012,false)
      b.pop()
    }
    for (const side of [-1,1]) {
      if(full||side===1){
        b.rod([.37*side,.79,.23],[.37*side,.806,.23],.096,0x338884,8,.101)
        b.rod([.37*side,.806,.23],[.37*side,.947,.23],.043,0xf8dfb8,7,.057)
        b.rod([.37*side,.947,.23],[.37*side,.949,.23],.047,0x69453d,7)
      }
      b.push(0,0,-.34,.189+Math.sin(x)*.34)
      flat(b,.081*side,.794,0,.158,.249,0x8b4143)
      flat(b,.077*side,.801,0,.15,.238,0xfedbb6)
      for(let j=0;j<5;j++)flat(b,.077*side,.805,-.051+.023*j,.106,.011,0x907276)
      b.pop()
    }
  })
}
