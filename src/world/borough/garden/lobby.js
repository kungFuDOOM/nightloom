import { rng } from '../../batch.js'
import { fascia, shopfront } from '../letter.js'
import { bone, brass, bronze, curb, deep, glaze, lamp, mix, panel, paving, sides } from './parcel.js'

const shadow={kind:'tar',color:0x453342}
const clay={kind:'ceramic',color:0xa75a43}
const vermilion={kind:'cloth',color:0x953049}
const leaves=[0x507061,0x8e8550,0x4e7252,0x75854e,0x466157]
const blooms=[0xde6435,0xf6ba4f,0xdb3444,0xf4d39a,0xc05179,0xeea252]

function card(b,x,y,z,w,h,glow,uv) {
  b.quad([x-w*.5,y,z],[x+w*.5,y,z],[x+w*.5,y+h,z],[x-w*.5,y+h,z],
    {kind:'paper',color:0xffffff,glow},uv)
}

function reception(b,front,other,f,y0,trade) {
  const random=rng(f.seed)
  const windows=trade
    ? [front.window3,front.window,other.window4,front.window2,front.window4,other.window3]
    : [front.window,other.quiet,front.quiet,other.window]
  const hi=y0-curb-.5, full=f.width
  const run=(full-3.35)*.5, n=Math.max(1,Math.round(run/3.16)), pitch=run/n
  const light=front.glowWindow
  b.push(0,curb,0)
  for(const s of sides) {
    for(let j=0;j<n;j++){
      const x=s*(1.675+pitch*(.5+j))
      const t=((s>0?2:0)+j)%windows.length
      const intensity=light*(.64+.45*random())
      if(!trade&&j%3===1) {
        const scene=s>0?front:other
        card(b,x-pitch*.25,.516,.196,pitch*.5-.164,hi-1.25,intensity,scene.window2)
        card(b,x+pitch*.25,.516,.196,pitch*.5-.164,hi-1.25,intensity,scene.window3)
      }else{
        card(b,x,.516,.196,pitch-.287,hi-1.25,intensity,windows[t])
      }
      if(trade&&j===1&&random()>.54)card(b,x+.33,1.22,.261,.38,.52,.29,front.poster)
    }
    card(b,s*.69,.1,.299,1.24,2.33,light*.81,s>0?front.door:front.door2)
  }
  if(trade) {
    fascia(b,{...front,signature:false,emblem:false},0,hi+.106,.654,4.48,.606)
  }else {
    card(b,0,hi-.117,.654,1.81,.457,.61,front.name)
  }
  b.pop()
}

function bowl(b,x,z,tint) {
  b.push(x,0,z)
  paving(b,0,.038,0,.819,.796,shadow)
  b.rod([0,.043,0],[0,.146,0],.267,deep,8)
  b.rod([0,.145,0],[0,.671,0],.207,tint,9,.363)
  b.rod([0,.644,0],[0,.723,0],.38,brass,9)
  b.rod([0,.716,0],[0,.748,0],.331,shadow,9)
  b.pop()
}

function sprays(b,x,z,seed,flower) {
  const rand=rng(seed)
  b.push(x,.738,z)
  const tall=flower?.76:1.12
  for(let j=0;j<37;j++){
    const t=j*2.4, a=Math.sin(t), c=Math.cos(t), h=tall*(.4+.65*rand())
    const r=.386-.19*h, tip=r*(1.17+.11*rand())
    const reach=tip*(flower?.97:1.41)
    const u=a*reach,v=c*reach
    const style={kind:'leaf',color:leaves[j%leaves.length]}
    b.tri([a*.073,-.08,c*.073],[a*r-c*.102,h*.62,c*r+a*.102],[u,h,v],style)
    b.tri([a*.073,-.08,c*.073],[u,h,v],[a*r+c*.111,h*.61,c*r-a*.111],
      {kind:'leaf',color:mix(style.color,0x283d40,.29)})
    if(j%3===0)b.tri([u,h,v],[a*r-.014,h*.59,c*r],[a*.073,.04,c*.073],
      {kind:'leaf',color:0x999656})
    if(flower && j%2===0){
      const tint=blooms[Math.floor(rand()*blooms.length)]
      b.push(u,h,v,t)
      b.quad([-.061,-.07,0],[.071,-.058,.031],[.102,.085,0],[-.081,.092,.044],{kind:'leaf',color:tint})
      b.tri([0,-.085,.02],[.06,.09,.114],[-.057,.051,.106],{kind:'leaf',color:mix(tint,0xffdfa4,.42)})
      b.pop()
    }
  }
  b.pop()
}

function cart(b,x,z,full) {
  b.push(x,.04,z)
  if(!full) {
    paving(b,0,.025,0,1.51,.98,shadow)
    b.box(0,.17,0,1.29,.16,.74,vermilion)
    b.box(0,.23,0,1.34,.058,.78,brass)
    for (const s of sides) {
      for(const t of sides) b.rod([s*.532,.096,t*.32],[s*.532,.096,t*.4],.097,deep,7)
      b.rod([s*.537,.21,0],[s*.537,1.45,0],.039,brass,6)
      b.rod([s*.537,1.45,0],[s*.282,1.78,0],.039,brass,6)
    }
    b.rod([-.282,1.78,0],[.282,1.78,0],.039,brass,6)
    b.rod([0,1.752,0],[0,1.89,0],.065,brass,6)
    b.box(-.235,.594,.02,.41,.68,.54,{kind:'cloth',color:0x584257})
    b.box(.201,.503,-.061,.381,.497,.61,{kind:'cloth',color:0xb15a3c})
  }else{
    for (const s of sides){
      b.box(-.235+.126*s,.604,.298,.041,.654,.029,bronze)
      b.box(.201+.123*s,.503,.262,.034,.45,.022,brass)
      b.box(-.235+.107*s,.978,0,.028,.117,.041,deep)
      b.box(.201+.11*s,.792,-.044,.028,.102,.039,deep)
    }
    b.box(-.235,1.027,0,.242,.038,.064,bronze)
    b.box(.201,.832,-.044,.241,.031,.053,deep)
    panel(b,-.23,.676,.312,.15,.084,bone)
    panel(b,.077,.541,.287,.114,.101,glaze)
  }
  b.pop()
}

function barrow(b,x,z,seed,full){
  const wood={kind:'wood',color:0xb07d50}
  const rand=rng(seed)
  b.push(x,0,z)
  const heights=Array.from({length:6},(_,i)=>(i<3?.891:.71)+.236*rand())
  if(!full){
    paving(b,0,.027,0,3.11,1.27,shadow)
    b.box(0,.351,0,2.81,.69,1.03,wood)
    for(let j=0;j<5;j++)panel(b,0,.11+j*.116,.537,2.81,.025,bronze)
    for(let i=0;i<6;i++) {
      const a=(i%3-1)*.89,c=i<3?-.24:.21
      const y=heights[i]
      b.rod([a,.69,c],[a,y+.18,c],.211,i%2?glaze:clay,7,.243)
      b.sphere(a,y+.304,c,.354,.302,.297,{kind:'leaf',color:leaves[i%leaves.length]},5,3)
    }
  }else{
    for(let i=0;i<6;i++) {
      const a=(i%3-1)*.89,c=i<3?-.24:.21
      const y=heights[i]
      const tint=blooms[(seed+i)%blooms.length]
      for(let j=0;j<23;j++) {
        const v=j*2.4,t=.14+.24*rand(),u=t*Math.sin(v),z=t*Math.cos(v)
        const style={kind:'leaf',color:mix(tint,0xfacb8f,rand()*.39)}
        const h=y+.78-t*.69+rand()*.143
        b.tri([a,y+.23,c],[a+u-.06,h,c+z-.048],[a+u+.056,h,c+z+.071],glaze)
        b.quad([a+u-.06,h-.09,c+z],[a+u+.073,h-.05,c+z],
          [a+u+.081,h+.066,c+z+.073],[a+u-.073,h+.078,c+z+.106],style)
      }
    }
    for(let i=-1;i<=1;i++) {
      panel(b,i*.88,.419,.562,.27,.163,bone)
      panel(b,i*.88,.452,.576,.19,.021,deep)
      panel(b,i*.88,.396,.576,.124,.021,deep)
    }
    for(let j=0;j<19;j++){
      const x=1.23-rand()*2.34,u=.69+rand()**2*.71
      const tint=blooms[Math.floor(rand()*blooms.length)]
      b.tri([x,.031,u],[x+.063,.032,u-.044],[x+.086,.029,u+.032],{kind:'leaf',color:tint})
    }
  }
  b.pop()
}

export function lobby(p,f,y0,out,kind) {
  const trade=kind!=='deco' && kind!=='office'
  const front=shopfront(f,0,f.seed,kind,'garden')
  const other=shopfront(f,1,f.seed+179,trade?kind:kind==='deco'?'office':'deco','garden')
  if(p.letterAtlas) {
    p.face(f,70,b=>reception(b,front,other,f,y0,trade),'letter')
  }
  const market=p.k===7&&p.n===-1, hotel=p.k===8&&p.n===0
  const boxes=market&&f.nz<0
  const stalls=boxes ? [[7.2,1.97,(f.seed+37)>>>0],[-7.85,1.49,(f.seed-37)>>>0]] : []
  const pots=f.width>10
  const flower=trade||f.seed%3===0
  const solid=(x,z,w,h,d)=>{
    const a=f.x+f.nz*x+f.nx*z, c=f.z-f.nx*x+f.nz*z
    p.solid(a,curb+h*.5,c,w,h,d,{yaw:f.yaw,grip:false,roof:false,tag:'prop'})
    p.contact(a,curb+.071,c,w*.88,d*.91,.62,f.yaw)
  }
  if(out>2.7)p.light(f.x+f.nx*out*.63,curb+2.62,f.z+f.nz*out*.63,6.85,0xffbc78,1.06)
  if(pots)for(const s of sides)solid(s*2.44,.754,.71,.89,.71)
  if(hotel)solid(-4.31,1.91,1.29,1.69,.76)
  for(const [x,z] of stalls)solid(x,z,2.81,1.21,1.05)
  p.face(f,70,b=>{
    b.push(0,curb,0)
    const w=trade?4.67:1.98
    if(p.letterAtlas)b.box(0,y0-curb-.393,.42,w,trade?.73:.557,.408,bronze)
    for(const s of sides){
      if(pots)bowl(b,s*2.44,.754,s<0&&flower?clay:glaze)
      if(out>2.7) {
        b.box(s*4.44,1.82,.419,.25,1.13,.331,deep)
        b.box(s*4.44,1.82,.621,.19,.84,.092,lamp)
      }
    }
    for(const [x,z,seed] of stalls)barrow(b,x,z,seed,false)
    if(hotel)cart(b,-4.31,1.91,false)
    if(out>2.7){
      paving(b,0,.049,(out+1.11)*.5,3.18,out-1.11,vermilion)
      for(const s of sides)paving(b,s*1.44,.069,(out+1.11)*.5,.043,out-1.21,brass)
    }
    b.pop()
  })
  p.face(f,42,b=>{
    b.push(0,curb,0)
    for(const s of sides) {
      if(pots)sprays(b,s*2.44,.754,f.seed+5*s,flower)
      if(out>2.7) {
        for(const j of sides)b.box(s*4.44+j*.057,1.82,.696,.022,.84,.043,bronze)
      }
    }
    for(const [x,z,seed] of stalls)barrow(b,x,z,seed,true)
    if(hotel)cart(b,-4.31,1.91,true)
    b.pop()
  })
}
