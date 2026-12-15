import {rng} from '../../batch.js'
import {shops, trades, folds, marquee} from './merchants.js'

const ink = 0x343344
const palettes = {
  // architrave, edge, window frame, kick plate
  docks:    [0x6a5662,0xb97557,0x485066,0x774c4a],
  parade:   [0xaf6e61,0xf6ab66,0x68384c,0x572b3f],
  opera:    [0xae9583,0xe0b16c,0x394356,0x393b49],
  exchange: [0x8491a1,0xffbb8e,0x52657e,0x294559],
  park:     [0xa88c78,0xe3b379,0x3c6568,0x6d514e]
}
const tints=[0xffffff,0xffd6b6,0xb1ddd6,0xe9c2da,0xcee0ff,0xe5ecc2]
const cloth=['#9b373f','#2e6d63','#6c4658','#2f4360','#9a5642','#47587b']

// A preference for the least recent tenant within a few streets of this lot.
// Keep recognizable places from appearing twice across one intersection.
function trade(f,businesses,options,rnd,here) {
  let nearest=-1, best
  const nearby=new Set()
  for(let i=0;i<shops.length;i++) {
    for(const other of businesses[i]) {
      if((other.x-f.x)**2+(other.z-f.z)**2>28**2)continue
      const images=other===f ? here : nearby
      for(const pane of shops[i][1])images.add(pane)
    }
  }
  const offset=Math.floor(rnd()*options.length)
  for(let j=0;j<options.length;j++) {
    const slot=options[(j+offset)%options.length]
    let d2=Infinity
    for(const other of businesses[slot]) {
      d2=Math.min(d2,(other.x-f.x)**2+(other.z-f.z)**2)
    }
    // An identical display right next door reads as a continuation of
    // the same room. Keep it across the street or farther down the block.
    const [a,b]=shops[slot][1]
    d2=Math.min(d2,155**2)
    if(here.has(a)||here.has(b))d2*=.001
    if(nearby.has(a)||nearby.has(b))d2*=.45
    if(d2>nearest) {
      best=slot
      nearest=d2
      if(nearest>154**2)break
    }
  }
  businesses[best].push(f)
  return best
}

function door(x,w,h,i) {
  return {x,y:0,z:.102,w,h,i,door:true,glow:i===5?.11:i===4?.42:.71}
}
function windowPane(x,y,w,h,i,glow,color,flip=false) {
  return {x,y,w,h,i,z:.162,glow,color,flip}
}

function counter(f,businesses,a,w,tenant,p,random) {
  const pick=list=>list[Math.floor(random()*list.length)]
  const special=tenant>=0
  const i=special?tenant:trade(f,businesses,trades[p.district],random,p.displays)
  const [,exhibits,base]=shops[i]
  const house=i===18, night=marquee.has(i)
  const fold=!night&&folds.has(i)&&random()>.28
  const h=night?2.87:fold?2.91+random()*.18:3.04+random()*.21
  const depth=night?1.25:fold?.94+random()*.29:.39+random()*.26
  const tint=special?0xffffff:pick(tints)
  const lining=night?p.dark:fold?pick([base,base,...cloth]):pick([p.dark,base,p.frame])
  const s=w*.5, x=a+s
  const hood={x,w:w-.06,h,fold,depth,night,sign:i,tint,lining,
    top:night?4.18:4.02+random()*.2, glow:night?-1.46:fold?.14+random()*.24:-.55-random()*.4}
  const sw=night?2.26:1.6+random()*.22
  const head=night||fold?h+.09:h+.02
  const sill=night?.31:.34+random()*.20
  const n=w>=13.8 ? 4 : w>11.9 ? 3 : 2
  const side=special ? Math.floor(n/2) : random()<.32 ? (random()>.5?n:0) : Math.floor((n+random())/2)
  const unit=(w-sw-.37)/n, glasses=[]
  const entry=door(a+.185+unit*side+sw/2,sw,head,house?1:night?7:pick([6,6,0,7]))
  const windows={
    0:[23,0,8,7],1:[22,1,13,14],4:[9,4,16,19],10:[18,6,6,18],
    11:[19,24,18,14],15:[11,3,7,19],16:[8,1,22,7],18:[13,12,14,18]
  }[i]
  const theme=special&&windows ? windows : exhibits
  const extra=[18,14,19,16].filter(index=>!theme.includes(index)&&!p.displays.has(index))
  if(!extra.length)extra.push(19)
  for(let j=0;j<n;j++) {
    const index=theme[j]??extra[(i+j)%extra.length]
    const center=a+.185+unit*(j+.5)+(j>=side?sw:0)
    const lit=night?1.13:random()<.23?-.94:.73+.30*random()
    const pane=windowPane(center,sill,unit,head-sill,index,lit,tint)
    if(!special&&j>=2) {
      pane.flip=j===2
      if(index!==19)pane.crop=j===2?-1:1
    }
    if(special&&i===10) {
      pane.flip=j>1
      if(j===0||j===3)pane.crop=j===0?1:-1
    }
    p.displays.add(pane.i)
    glasses.push(pane)
  }
  let flyer
  if(random()<.36||special&&night) {
    const ix=side===0?0:side-1
    const pane=glasses[ix]
    const sign=night ? i===1?1:0 : i===19||i===6||i===13 ? 2 : pick([0,1,5,7])
    flyer={x:pane.x+pane.w/2-.38,y:.65+random()*.32,w:.45,h:.66,sign}
  }
  return {kind:'shop',tenant:i,entry,x,w,h:head,hood,glasses,special,flyer,
    body:lining,edge:night?p.edge:pick([p.trim,p.edge,p.frame]),frame:lining,base:lining}
}

function portal(x,w,kind,p,random) {
  const {district,trim,edge,frame,dark}=p
  const deco=district==='opera'||district==='parade'
  const modern=district==='exchange'
  const home=kind==='home'
  const dock=district==='docks'
  const n=Math.max(1,Math.round((w-3.1)/(home?7:deco?10.4:9.7)))
  const porch=home?2.9:deco?3.91:3.72
  const unit=(w-porch)/(2*n)
  const glasses=[],h=home?2.89:3.29
  const entry=door(x,home?1.7:2.26,h,home?random()<.55?3:4:deco?1:modern?0:2)
  const hood={x,h,w:Math.min(w-.25,home?2.59:modern?7.76:deco?6.31:4.21),
    depth:home?.71+random()*.37:1.24,top:h+(home?.32:modern?.22:.44),lining:home?trim:frame}
  const wall=home?trim:modern?dark:random()<.7?trim:frame
  const windows=modern?[18,19,19,14,19,19,18,19,14,19,19,19]
    :district==='opera'?[12,13,19,19,14,18,12,14,19,19,13,12]
    :district==='parade'?[13,12,14,22,19,19,18,14,19,18,19,19]
    :[18,6,19,19,14,18,19,19,14,6,19,19]
  const arrangement=Math.floor(random()*3)
  const reverse=random()<.5
  let cat=!home||random()<.43
  const palette=tints[Math.floor(random()*tints.length)]
  for(let j=0;j<n;j++)for(const dir of [-1,1]) {
    const width=home?Math.min(unit-.76,2.65):unit-(modern?.18:.53)
    const mid=x+dir*(porch/2+unit*(j+.5))
    const rank=j*2+((dir<0)===reverse?1:0)
    const index=rank<2&&arrangement===0 ? rank+4 : rank
    const type=home ? !cat&&random()<.32 ? 20 : 21 : dock ? 16 : windows[index%windows.length]
    const b=home?.78:modern?.29:.48
    const height=home?2.21:modern?3.70:3.29
    const lit=home?type===20?-1.12:random()*.52
      :type===19?-.32-random()*.49:deco?.69+random()*.36:.39+random()*.38
    const color=random()<.52?palette:tints[Math.floor(random()*tints.length)]
    const pane=windowPane(mid,b,width,height,type,lit,color,type!==22&&random()<.5)
    if(type===19&&random()<.38)pane.crop=dir<0?1:-1
    if(type===14&&width<3)pane.crop=dir
    if(type===18&&j>=1)pane.crop=dir
    if(type===20)cat=true
    // A curtain or half bay instead of a whole window repeated again.
    if(type===21&&random()<.59)pane.crop=random()<.5?1:-1
    glasses.push(pane)
  }
  const flyer=home&&random()<.63 ? {x:x-1.24,y:1.16,w:.3,h:.46,sign:random()<.5?3:4} : null
  return {kind,x,w,h,entry,hood,glasses,flyer,body:wall,base:dark,frame:home?trim:frame,edge,deco,modern}
}

function loading(x,w,p,random) {
  const count=Math.max(2,Math.round((w-3.6)/5.42))
  const width=(w-3.6)/count
  const first=random()<.5?0:count, a=x-w/2
  const entrance=a+first*width+1.8
  const entry=door(entrance,1.63,2.57,5)
  const glasses=[]
  let tag=random()<.16
  for(let j=0;j<count;j++) {
    const mid=a+width*(j+.5)+(j>=first?3.6:0)
    if(j%3===0||random()<.21) {
      glasses.push(windowPane(mid,.93,width-.84,2.28,16,-.54-random()*.4,0xffffff,random()<.5))
    } else {
      const blue=!tag&&random()<.48
      if(blue)tag=true
      const gate=windowPane(mid,.04,width-.63,3.34,blue?15:17,.09,tints[Math.floor(random()*6)])
      gate.gate=true
      glasses.push(gate)
    }
  }
  const hood={x,w:w-.46,h:3.53,top:3.76,depth:.87,lining:p.frame}
  const flyer={x:entrance+(first?1:-1)*1.33,y:.88,w:.67,h:.997,sign:random()>.55?6:random()<.5?3:4}
  return {kind:'service',x,w,h:3.39,entry,hood,glasses,flyer,frame:p.frame,edge:p.edge,base:ink}
}

export function layout(f,district,style,businesses) {
  const [trim,edge,frame,dark]=palettes[district]
  const p={district,trim,edge,frame,dark,displays:new Set()}
  const random=rng(f.seed+57733)
  const units=[]
  const width=f.width-.24
  const featured=shops.findIndex(([name])=>name===f.tenant)
  const cafe=f.cafe ? 33 : f.x===258&&f.z===45 ? 31 : f.x===12&&f.z===321 ? 30
    : f.x===94&&f.z===469 ? 32 : f.x===-215.5&&f.z===173 ? 16 : null
  if(f.r?.k===1&&f.r.n===4) {
    // Three wider steps of rose stone carry the piers at the hotel base.
    // A brass fan under the centre arch lights a paired entry.
    const glasses=[],h=2.79
    const edge=0xecaf69, frame=0x603245, body=0x813c48
    for(const side of [-1,1]) {
      const wing=side<0?[12,14,13,19]:[13,18,12,19]
      for(const [j,offset] of [4.01,7.56,11.4,14.7].entries()) {
        const pane=windowPane(offset*side,.4,3.13,3.57,wing[j],j===3?-.66:1.01,0xffd598,side<0)
        if(j>0)pane.crop=side
        glasses.push(pane)
      }
    }
    units.push({
      x:0,w:33.86,h,kind:'lobby',entry:door(0,2.53,h,2),glasses,deco:true,grand:true,
      hood:{x:0,h,w:7.74,depth:1.25,top:3,lining:frame},body,frame,edge,base:frame
    })
    for(const x0 of [-width/2,16.93]) {
      const size=width/2-16.93
      units.push(counter(f,businesses,x0,size,-1,p,random))
    }
  } else if(cafe!==null) {
    // Keep the inner dining room and its tables on the same axis.
    const start=-width/2
    for(const pane of shops[cafe][1])p.displays.add(pane)
    if(width<24) {
      units.push(counter(f,businesses,start,10.26,cafe,p,random))
      units.push(portal(5.13,width-10.26,'home',p,random))
    } else if(f.cafe) {
      const size=width/4
      for(let j=0;j<4;j++) {
        const a=start+j*size
        if(j===1)units.push(portal(a+size/2,size,'lobby',p,random))
        else units.push(counter(f,businesses,a,size,j===3?cafe:-1,p,random))
      }
    } else {
      const bounds=[start,-14.25,-4.75,4.75,14.25,-start]
      for(let j=0;j<5;j++) {
        const a=bounds[j],size=bounds[j+1]-a
        if(j===2)units.push(portal(0,size,'lobby',p,random))
        else units.push(counter(f,businesses,a,size,j===3?cafe:-1,p,random))
      }
    }
  } else if(style==='service')units.push(loading(0,width,p,random))
  else if(style==='shop') {
    let cursor=-width*.5, span=width
    if(featured>=0) {
      // Marquees nearest a blade occupy the end bay at the corner.
      const size=span<25?width/2:14.76
      const bay=counter(f,businesses,cursor,size,featured,p,random)
      units.push(bay)
      cursor+=size
      span-=size
    }
    // Break long rows with the foyer leading to upstairs flats and offices.
    const n=Math.max(1,Math.round(span/10.94))
    const hasEntry=n>=3||n===2&&featured<0&&random()<.34
    const at=hasEntry?Math.floor(random()*n):-1
    const uniform=span/n
    for(let j=0;j<n;j++) {
      const end=j===n-1?width/2:width/2-(n-j-1)*uniform+(random()-.5)*1.46
      const size=end-cursor
      if(j===at)units.push(portal(cursor+size/2,size,f.r?.type==='home'?'home':'lobby',p,random))
      else units.push(counter(f,businesses,cursor,size,-1,p,random))
      cursor=end
    }
  } else units.push(portal(0,width,style,p,random))
  return {units,p}
}
