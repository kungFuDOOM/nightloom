import { course, panel, pilaster } from './relief.js'

const metal=(color,glow=0)=>({kind:'zinc',color,glow})
const ink=metal(0x32273b), heel=metal(0x463747), bronze=metal(0x99574c)
const copper=metal(0xba7457), ceramic={kind:'ceramic',color:0xd4916a}
const honey=metal(0xefad60,-.52), glow=metal(0xffab52,-1.55)
const jade=metal(0x477477), nickel=metal(0xa29597), steel=metal(0x455a74)
const teal=metal(0x438a91), rim=metal(0xacc2c2), black=metal(0x2b374a)
const ivory=metal(0xe1b38a,-.47), opal=metal(0x74dae2,-1.15)
const flint=metal(0x68778e), redLight=metal(0xff5039,1.48)
const pair=[-1,1]

// Metered strips run up the corners of the hotel, then fold out over
// the vents. A projecting spine is visible from below each transfer floor.
function fold(b,x,y,z,y1,w,side,front) {
  const u=x-w*.5,v=x+w*.5
  b.quad([u,y,.083],[x,y,z],[x,y1,z],[u,y1,.083],side)
  b.quad([x,y,z],[v,y,.083],[v,y1,.083],[x,y1,z],front)
}

export function carmine(kit,r) {
  for(const f of r.faces){
    if(f.blank)continue
    const {top}=r, {base,pitch,rise,rows,cols}=f.grid
    const half=f.width*.5
    const head=top-.327
    const pier=Math.min(1.1,pitch*.39)
    kit.face(f,Infinity,b=>{
      pair.forEach(s=>{
        const x=s*(half-pitch)
        const w=.87*pitch
        const d=top-Math.min(21,rise*(rows-1))
        fold(b,x,base+.16,.243,head,pier,bronze,ceramic)
        // Terracotta pinstripes frame a long pavilion, lighter towards
        // the sky. On the last two floors they sweep up to the finial.
        fold(b,s*(half-.39),base+.07,.241,head,.742,heel,copper)
        if(cols<6)return
        const u=s*(half-2*pitch)
        b.quad([x-pier*.28,d,.172],[x+pier*.28,d,.172],
          [u+w*.147,head,.212],[u-w*.147,head,.212],honey)
      })
      // The bronze top of one wing forms the shadowed sill of the next.
      panel(b,0,head-.98,.147,f.width-.34,1.04,heel)
      course(b,0,f.width-.053,head-.219,.195,.238,copper,ceramic)
      panel(b,0,head-.9,.252,f.width-.51,.123,glow)
    })
    kit.face(f,343,b=>{
      for(let j=1;j<cols;j++){
        const x=pitch*j-half
        const height=.71+1.14*Math.abs(2*j/cols-1)
        fold(b,x,head-height,.275,head,.436,copper,honey)
        if(j<=1||j>=cols-1){
          panel(b,x,base+.18,.269,.122,head-base-.23,ivory)
          continue
        }
        const y=top-height*.46-.67
        // Inverted fans under the coping, studded with a little lamp.
        b.tri([x-.36,head-.11,.263],[x,y-.65,.274],[x+.36,head-.11,.263],bronze)
        panel(b,x,head-.42,.286,.111,.238,glow)
      }
      for(let j=9;j<rows-2;j+=11) {
        const y=base+j*rise
        panel(b,0,y-.73,.224,f.width-2*pitch,.89,ink)
        panel(b,0,y+.149,.237,f.width-2*pitch,.112,copper)
        panel(b,0,y-.727,.237,f.width-2*pitch,.106,bronze)
      }
    })
    kit.face(f,151,b=>{
      for(let j=9;j<rows-2;j+=11) {
        const y=base+j*rise, w=f.width-2*pitch
        for(let k=1;k<=3;k++)panel(b,0,y-.64+k*.187,.251,w,.053,bronze)
        for(let i=2;i<cols-1;i++)panel(b,i*pitch-half,y-.64,.26,.17,.73,honey)
      }
    })
  }
}

// A stepped copper cupola: the bands widen under the eaves and bunch
// together at the lantern. Each landing is level all the way round.
export function cupola(site) {
  const {draw,block,extent,around,rod}=site
  const steps=[
    [0,5.15,8.5,7.65,bronze],
    [5.15,9.36,7.26,6.39,heel],
    [9.36,11.58,5.88,5.06,copper],
    [11.58,13.06,4.47,3.76,bronze],
    [13.06,14.13,3.07,2.83,honey],
    [14.13,17.25,2.1,1.93,ink]
  ]
  for(const [base,y,w,d,paint] of steps){
    block(0,0,base,y,w,d,paint)
    draw(Infinity,b=>{
      b.box(0,y-.143,0,w+.35,.38,d+.35,copper)
      if(y<11) b.box(0,y-.54,0,w+.16,.17,d+.16,honey)
      around(b,w,d,width=>{
        if(base>13) {
          panel(b,0,base+.13,.086,.96,2.39,glow)
          return
        }
        const columns=base<5.16?5:3, pitch=width/columns
        for(let j=0;j<columns;j++){
          const x=(j+.5)*pitch-width*.5
          const hot=base>0&&base<9
          const span=y-base
          if(base<9){
            panel(b,x,base+.24,.068,pitch*.67,span-.97,hot?glow:ink)
            panel(b,x,base+.29,.131,.089,span-.98,copper)
          }
          if(j)fold(b,x-.5*pitch,base,.216,y-.3,.35,bronze,honey)
        }
      })
    })
  }
  rod(0,0,17.25,20.3,.674,.414,bronze,true)
  rod(0,0,20.3,27.6,.258,.098,honey)
  draw(Infinity,b=>{
    b.rod([0,17.31,0],[0,17.68,0],1.23,honey,8)
    b.rod([0,19.73,0],[0,20.2,0],.681,glow,8)
    b.rod([0,26.83,0],[0,27.62,0],.127,redLight,6)
  })
  draw(189,b=>{
    around(b,8.5,7.65,width=>{
      // The lower grille has one accessible door. A sunray cast into
      // each leaf repeats the pattern of the lobby two blocks below.
      const h=4.22
      for(const side of pair) {
        for(let j=0;j<4;j++){
          const a=side*(width*.49-j*.378)
          const v=h-j*.58
          b.quad([-.061,.34,.214],[.061,.34,.214],[a+.063,v,.196],[a-.063,v,.196],j===1?honey:bronze)
        }
      }
      panel(b,0,.036,.219,1.357,2.313,heel)
      panel(b,0,.107,.227,1.108,2.168,bronze)
      panel(b,0,1.117,.238,.849,.916,metal(0xe0975a,-.76))
      panel(b,0,1.357,.254,.949,.056,honey)
      panel(b,0,.041,.261,.063,2.191,honey)
      panel(b,.292,.911,.26,.067,.341,honey)
      course(b,0,1.585,2.313,.106,.306,honey,ivory)
      panel(b,0,2.42,.211,.26,.11,glow)
    })
  })
  draw(97,b=>{
    for(const s of pair){
      // Painted copper conduits and the scuffed rings around their shoes.
      const x=s*4.63
      b.box(x,.065,0,.173,.13,6.84,heel)
      for(let i=0;i<5;i++)b.box(x,.13,i*1.48-3,.226,.091,.097,bronze)
      b.box(s*3.15,.056,-4.132,1.29,.112,.351,ink)
      for(let i=-3;i<=3;i++)b.box(s*3.15+i*.143,.135,-4.14,.067,.051,.31,copper)
      b.box(s*(extent-.51),.021,0,.125,.042,11.43,jade)
    }
  })
}

// The Exchange. Real piers carry the long diagonals at the corners,
// interrupting a pair of clerestory stripes at each transfer level.
export function trellis(kit,r) {
  for(const f of r.faces){
    const {base,rows,rise}=f.grid
    const count=Math.max(2,Math.round(rows/5))
    const half=f.width*.5
    const run=f.width*.342
    const height=r.top-base-.57
    kit.face(f,Infinity,b=>{
      for(const s of pair) {
        const gate=s*(half-.61)
        pilaster(b,gate,base+.089,r.top-.16,1.053,.237,flint,steel,.281)
        panel(b,gate,base+.087,.251,.139,height,opal)
      }
      for(let j=0;j<count;j++){
        const lo=base+.16+j*height/count,hi=base+.16+(j+1)*height/count
        for(const side of pair){
          const h=side*(half-.644-run*(j%2)),k=side*(half-.644-run*(1-j%2))
          b.quad([h-.37,lo,.162],[h+.37,lo,.162],[k+.37,hi,.162],[k-.37,hi,.162],steel)
          b.quad([h-.258,lo,.226],[h-.042,lo,.234],[k-.042,hi,.234],[k-.258,hi,.226],rim)
        }
        if(j%2===0)panel(b,0,hi-.36,.191,f.width-1.28,.74,black)
      }
      panel(b,0,r.top-.82,.152,f.width,.689,nickel)
    })
    kit.face(f,228,b=>{
      for(let j=1;j<=count;j++) {
        const y=base+.16+j*height/count
        for(const s of pair) {
          const x=s*(half-.644-run*(j%2))
          panel(b,x,y-.49,.261,.81,.813,teal)
          panel(b,x,y-.172,.267,.82,.135,opal)
        }
        if(j%2===1){
          const w=f.width-2.71
          for(let n=0;n<3;n++)panel(b,0,y-.284+n*.196,.21,w,.083,flint)
          panel(b,0,y-.381,.219,w-.21,.098,opal)
        }
      }
    })
  }
}

// Twin cooling stacks enclosed behind a raked screen. The view from
// the upper service balcony looks lengthways along the folded ridge.
export function sail(site) {
  const {draw,block,rod}=site
  const heights=[4.31,8.8,13.29,17.78,22.27]
  for(let j=0;j<5;j++) {
    const x=j*3.36-6.72,h=heights[j]
    const d=15-j*1.68
    block(x,0,0,h,3.36,d,black)
    draw(Infinity,b=>{
      b.push(x,0,0)
      b.box(0,h-.193,0,3.55,.47,d+.266,rim)
      for(const s of pair){
        b.push(0,0,s*d*.5,s<0?Math.PI:0)
        panel(b,0,.28,.108,2.94,h-.76,teal)
        panel(b,0,h-1.037,.16,2.91,.369,opal)
        for(const a of pair)fold(b,1.376*a,.013,.289,h,.409,steel,nickel)
        b.pop()
      }
      b.pop()
    })
    // Each riser is a bank of intake grilles turned up the long side.
    // The cap is one uninterrupted walkway with a raised drain at each end.
    draw(272,b=>{
      if(j>0){
        b.push(x-1.684,heights[j-1],0,-Math.PI*.5)
        const clear=d-.73, n=Math.floor(d/2)
        panel(b,0,.416,.084,clear,3.569,steel)
        panel(b,0,.764,.136,clear-.351,2.921,black)
        for(let i=1;i<8;i++)panel(b,0,.562+i*.403,.184,clear-.417,.144,flint)
        for(let i=1;i<n;i++){
          const u=clear*(i/n-.5)
          panel(b,u,.61,.206,.162,3.145,steel)
          panel(b,u+.012,.752,.22,.044,2.917,rim)
        }
        panel(b,0,3.772,.172,clear-.21,.077,opal)
        b.pop()
      }
      for(const s of pair){
        b.box(x+.071,h+.086,s*(d*.5-.375),2.198,.079,.474,steel)
        for(let i=-3;i<=3;i++)b.box(x+.071+i*.306,h+.143,s*(d*.5-.375),.101,.069,.43,black)
        b.box(x+s*1.197,h+.072,0,.105,.054,d-.36,flint)
      }
    })
    draw(177,b=>{
      for(const s of pair){
        b.push(x,0,s*d*.5,s<0?Math.PI:0)
        const n=5+j*8
        for(let i=0;i<n;i++)panel(b,0,.442+i*.506,.184,2.34,.264,steel)
        panel(b,0,.23,.211,.27,h-1.15,flint)
        b.pop()
      }
    })
  }
  draw(Infinity,b=>{
    for(const s of pair){
      b.beam([-8.28,.68,s*8.057],[8.27,22.22,s*4.183],.504,.37,nickel)
      b.beam([-8.28,.44,s*8.057],[8.27,21.98,s*4.183],.142,.406,opal)
    }
    b.push(8.4,0,0,Math.PI*.5)
    panel(b,0,.426,.045,7.13,20.646,steel)
    for(let j=0;j<5;j++)fold(b,j*1.52-3.04,.52,.28,21.62,.46,black,flint)
    b.pop()
  })
  rod(6.72,1.91,22.27,24.36,.77,.47,black,true)
  rod(6.72,1.91,24.36,32.18,.154,.067,rim)
  draw(203,b=>{
    b.rod([6.72,31.77,1.91],[6.72,32.23,1.91],.157,redLight,7)
    for(const s of pair){
      b.push(0,0,s*9.936,s<0?Math.PI:0)
      b.box(0,.098,0,7.1,.196,1.47,steel)
      for(let i=0;i<11;i++)b.box(i*.584-2.918,.243,0,.283,.099,1.26,nickel)
      for(let j=0;j<3;j++)b.box((j-1)*2.14,.285,0,.12,.134,1.38,ivory)
      b.pop()
    }
    b.push(-8.41,0,0,-Math.PI*.5)
    for(const s of pair){
      panel(b,s*4.079,.446,.085,5.048,2.779,steel)
      for(let j=0;j<8;j++)panel(b,s*4.079,.636+.321*j,.181,4.78,.156,black)
    }
    panel(b,0,.065,.137,1.718,2.617,teal)
    panel(b,0,1.217,.161,1.418,.992,opal)
    panel(b,0,.065,.182,.086,2.658,flint)
    course(b,0,1.96,2.698,.093,.33,nickel,rim)
    b.pop()
  })
}
