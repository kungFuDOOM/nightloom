import { CanvasTexture } from 'three'
import { rng } from '../batch.js'
import { trades, surnames, baseColors, lightColors, proprietor, marquee, blade, poster } from './letter/marquees.js'
import { display } from './letter/displays.js'
import { doors, homes, houseNumber } from './letter/addresses.js'
import { edition, plaque } from './letter/editions.js'

const width=1600, height=1194

// Each face reuses references to these UVs. The atlas and the draw callbacks
// can be created independently, including when a street is streamed back in.
function tiles(x,y,w,h,n,count,draw,margin=2) {
  const uv=[]
  for(let i=0;i<count;i++) {
    const left=x+(i%n)*w, top=y+Math.floor(i/n)*h
    const a=(left+margin)/width, b=(left+w-margin)/width
    const c=1-(top+h-margin)/height, d=1-(top+margin)/height
    uv.push([[a,c],[b,c],[b,d],[a,d]])
  }
  return {x,y,w,h,n,draw,uv}
}

const glass=tiles(0,0,160,140,10,46,display)
const sash=tiles(960,560,80,140,8,8,homes)
const leaf=tiles(0,700,64,128,25,24,doors)
const digits=tiles(1536,700,21,32,3,12,houseNumber)
export const figures=digits.uv
const header=tiles(0,828,192,30,5,45,marquee)
const name=tiles(960,828,80,30,4,36,proprietor)
const box=tiles(1280,828,53,54,6,19,blade)
const notice=tiles(1333,990,53,54,5,5,poster)
const handbill=tiles(1280,1044,53,54,6,6,(c,i,r)=>poster(c,i+5,r))

const editions=tiles(0,1098,80,96,10,10,edition)
const plaques=tiles(800,1098,160,48,5,10,plaque)
export const prints=editions.uv, enamel=plaques.uv
export const counters=[38,1,44,4,10,11,26,27,16,33].map(i=>glass.uv[i])
export const backrooms=[43,32,44,30,37,11,45,28].map(i=>glass.uv[i])

export function makeLetter() {
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  for(const {x,y,w,h,n,draw,uv} of [glass,sash,leaf,digits,header,name,box,notice,handbill,editions,plaques]) {
    for(let i=0;i<uv.length;i++) {
      c.save()
      c.translate(x+w*(i%n),y+h*Math.floor(i/n))
      c.beginPath()
      c.rect(0,0,w,h)
      c.clip()
      draw(c,i,rng(7927*i+81911))
      c.restore()
    }
  }
  const texture=new CanvasTexture(canvas)
  texture.anisotropy=4
  return texture
}

const districts={slip:0,garden:1,press:2,mint:3,college:4}
const circulars=notice.uv.concat(handbill.uv.slice(0,4))
const trading=circulars.filter((_,i)=>i!==4)

function crop(uv,left,right) {
  const u=uv[0][0],w=uv[1][0]-u,lo=uv[0][1],hi=uv[2][1]
  return [[u+w*left,lo],[u+w*right,lo],[u+w*right,hi],[u+w*left,hi]]
}

// Long runs of glass share the light and trim of the building. Alternate
// crops preserve the size of the activity even in very thin sidelights.
const openings=glass.uv.concat(sash.uv).map(uv=>{
  const left=crop(uv,.01,.54), right=crop(uv,.46,.99)
  return {wide:[uv,crop(uv,1,0)],thin:[left,right,crop(left,1,0),crop(right,1,0)]}
})
const passages=[
  [43,45,33,44,45,43,33],
  [36,31,35,32,34,38,27],
  [38,27,39,37,32,31,36],
  [47,50,51,53,48,46,52,49]
]
// The first two extra panels have no type and can turn either corner.
// A few businesses also carry their neighbors' goods, such as fresh
// bread at the deli and baked goods at the cafe.
const service=[
  [30,43,18],[31,32,6],[32,31,3],[31,30,2],[31,38,18],
  [30,27],[33,32],[33,43],[32,31,4],[31,43,7],
  [33,38],[31,38,18],[38,31],[32,30],[33,43,44]
]
const food=new Set(['market','cafe','bakery','diner','deli','pizza'])
const group={mill:0,deco:1,office:2,home:3}
const trimPalette=[0x303344,0x3f373e,0x22444a,0x594051,0x38575a,0x693b37]
const doorSets=[14,11,8,18]
const glowLevels=[.72,.81,.65,.8,.89,.66,.68,.59,.73,.82,.85,.82,.7,.65,.63]
const lamp=[.42,.29,.25,.27,.87,.26,.19,.28,.37,.6,.62,.49,.31,.18,.23]
const steps=[1,2,4,7,8,11,13,14]

export function shopfront(f,index,seed,kind='shop',district='press') {
  const zone=districts[district] ?? 2
  const r=rng(Math.imul(seed,5813)+f.seed+54059*index)
  const pick=n=>Math.floor(r()*n)
  const role=group[kind]
  const first=rng(f.seed), draw=first()
  // Vary neighboring names together, preserving names with local resonance
  // without putting the same three words on every office along the street.
  const local=((index+Math.floor(draw*3))%3+3)%3
  const branch=(Math.floor(first()*5)+2*index+zone)%5
  const corner=surnames.length+(r()<.42 ? zone : Math.abs(branch))*3+local
  let sign,window,window2,window3,window4,door,door2,icon,category,glowWindow,glowSign,owner,quiet,narrow
  if(role!==undefined) {
    const order=passages[role], n=order.length
    const pane=openings[order[((Math.floor(first()*n)+index)%n+n)%n]]
    const orientation=pick(2)
    quiet=pane.wide[orientation]
    narrow=role===3 ? quiet : pane.thin[2*orientation+pick(2)]
    category=kind
    sign=30+role*4+pick(role===3 ? 3 : 4)
    icon=15+role
    door=doorSets[role]+pick(role===3 ? 6 : role===0 ? 4 : 3)
    door2=door
    owner=corner
    if(role===3) {
      const id=pick(8)
      window=sash.uv[id]
      window2=sash.uv[(id+1+pick(3))%8]
      window3=sash.uv[(id+4+pick(3))%8]
      glowWindow=.24+.57*r()
    } else if(role===0) {
      const id=pick(3)
      window=glass.uv[40+pick(3)]
      window2=glass.uv[43+id]
      window3=glass.uv[43+(id+1+pick(2))%3]
      glowWindow=.06
    } else {
      const id=pick(3), start=role===1 ? 34 : 37
      window=glass.uv[start+id]
      const sides=openings[start+1+pick(2)].thin
      window2=sides[0]
      window3=sides[1]
      glowWindow=.42+.39*r()
    }
    glowSign=role===0 ? .08 : .13+.32*r()
  } else {
    // Consecutive tenants of one building receive distinct trades.
    const stride=steps[f.seed>>>8&7]
    const id=kind==='shop' ? ((Math.floor(draw*15)+stride*index)%15+15)%15 : Math.max(0,trades.indexOf(kind))
    category=trades[id]
    icon=id
    sign=id+pick(2)*15
    const n=surnames.length
    owner=r()<.13 ? corner : ((Math.floor(first()*n)+5*index)%n+n)%n
    const side=pick(2)
    window=glass.uv[id*2+side]
    window2=glass.uv[id*2+1-side]
    const sideB=pick(2)
    const [near,far]=service[id]
    window3=openings[near].wide[sideB]
    window4=openings[far].wide[1-sideB]
    door=pick(8)
    if(door===6&&!food.has(category)) door=5
    door2=door%4
    glowWindow=glowLevels[id]+(r()-.5)*.31
    glowSign=lamp[id]*(.6+.75*r())
  }
  const bills=role===undefined ? trading : circulars
  return {
    category,trim:r()<.55 ? baseColors[sign] : trimPalette[pick(6)],accent:lightColors[sign],
    sign:header.uv[sign],blade:box.uv[icon],poster:bills[pick(bills.length)],
    quiet:quiet ?? window,narrow:narrow ?? window,
    news:handbill.uv[4+pick(2)],
    name:name.uv[owner],window,window2,window3,window4:window4 ?? quiet,
    doorId:door,door:leaf.uv[door],door2:leaf.uv[door2],
    glowWindow,glowSign,signature:role!==undefined || r()<.78,
    emblem:role===undefined && r()<.49
  }
}

// The planning pass knows which shop windows actually face the pavement.
// Keep each name local to one tenant per block and allow repeat trades only
// across long distances. Preserve every hand-placed corner business.
const localTrade={
  slip:[14,4,9,0,7], garden:[5,1,13,3,6], press:[2,8,4,11,9],
  mint:[1,6,4,9,3], college:[7,2,11,8,10]
}

// Each side of the street gets first refusal on half the businesses and
// names. Both blocks can derive that split independently while streaming.
function opposite(p,f) {
  const avenue=Math.abs(f.nx)>Math.abs(f.nz)
  const side=(avenue ? f.nx : f.nz)>0 ? 1 : 0
  if(!p) return {reserved:0,parity:side}
  const street=(avenue ? p.k : p.n)+side
  const reverse=(p.k+p.n)&1
  const roll=rng(131*street+(avenue ? 117 : 0))
  const rotation=Math.floor(roll()*15)
  const mix=0b101101001000111
  const mask=((mix<<rotation)|(mix>>(15-rotation)))&0x7fff
  return {reserved:reverse ? mask^0x7fff : mask,parity:reverse^Math.floor(roll()*2)}
}

export function lease(walls,district,p) {
  const chosen=[], names=new Set(), local=localTrade[district] ?? localTrade.press
  const displays=new Set()
  function keep(q,id,reserved=0) {
    const {f,x}=q
    chosen.push({x:f.x+x*f.nz,z:f.z-x*f.nx,id,f,q,reserved})
    displays.add(id*2)
    displays.add(id*2+1)
    names.add(q.front.name)
  }
  for(const t of walls) for(const q of t.parts) {
    if(q.role==='shop' && q.kind!=='shop') keep(q,trades.indexOf(q.front.category))
    else if(q.role==='hall'||q.role==='works') names.add(q.front.name)
  }
  for(const t of walls) {
    let index=0
    for(const q of t.parts) {
      if(q.role!=='shop') continue
      const ix=index++
      if(q.kind!=='shop') continue
      const {f,seed}=q
      const x=f.x+q.x*f.nz, z=f.z-q.x*f.nx
      let taken=0,nearby=0,usedDoors=0
      for(const prev of chosen) {
        taken|=1<<prev.id
        const visible=f.nx*prev.f.nx+f.nz*prev.f.nz>.35
        const d2=(x-prev.x)**2+(z-prev.z)**2
        if(visible||d2<46*46) nearby|=1<<prev.id
        if(visible&&d2<18*18) usedDoors|=1<<(prev.q.front.doorId&3)
      }
      const {reserved,parity}=opposite(p,f)
      // On a busy block allow a second shop around a distant corner
      // before repeating the windows directly across the road.
      let used=taken|reserved
      if(used===0x7fff) used=nearby|reserved
      if(used===0x7fff) used=taken
      if(used===0x7fff) used=nearby
      const id=trades.indexOf(q.front.category)
      let next=id
      if(used & (1<<id)) {
        const stride=steps[seed>>>12&7]
        next=local[(seed>>>9)%local.length]
        for(let j=0;j<15 && (used & (1<<next));j++) next=(next+stride)%15
        if(next!==id) q.front=shopfront(f,ix,seed,trades[next],district)
      }
      let k=name.uv.indexOf(q.front.name)
      if((k&1)!==parity) k=(k^1)
      for(let j=0;j<name.uv.length/2 && names.has(name.uv[k]);j++) k=(k+2)%name.uv.length
      if(names.has(name.uv[k])) {
        k^=1
        for(let j=0;j<name.uv.length/2 && names.has(name.uv[k]);j++) k=(k+2)%name.uv.length
      }
      q.front.name=name.uv[k]
      // Paired leaves omit the lettering. Keep even this smaller set
      // of doors varied along the same stretch of pavement.
      if(usedDoors!==15) {
        let d=q.front.doorId
        while(usedDoors & (1<<(d&3))) d=(d+3)&7
        if(d===6&&!food.has(q.front.category)) d=2
        q.front.doorId=d
        q.front.door=leaf.uv[d]
        q.front.door2=leaf.uv[d&3]
      }
      keep(q,next,reserved)
    }
  }
  // Rotate a secondary display into the front window when that scene
  // isn't already on the block. Keep the principal display in every shop.
  for(const {q,id,reserved} of chosen) {
    if((q.seed>>>8)%3) continue
    const [counter,,extra]=service[id]
    const swap=extra!==undefined && !displays.has(extra) &&
      !(reserved & (1<<(extra>>1))) && ((q.seed&64) || displays.has(counter))
    if(!swap && displays.has(counter)) continue
    const front=q.front, alternate=swap ? glass.uv[extra] : front.window3
    displays.add(swap ? extra : counter)
    front.window3=front.window2
    front.window2=alternate
  }
}

// All panes lie on the same face, abutting at the edge of the enamel.
export function fascia(b,front,x,y,z,w,h) {
  const a=x-w*.5,e=x+w*.5,low=y-h*.5,high=y+h*.5
  // A handful of internally lit boxes brighten as the sun goes down.
  const light=front.glowSign
  const style={color:0xffffff,kind:'paint',glow:light>.35&&light<.51 ? -Math.min(light*2.35,1.04) : light}
  const panel=(left,right,uv)=>b.quad(
    [left,low,z],[right,low,z],[right,high,z],[left,high,z],style,uv)
  const icon=front.emblem && w>h*8.5 ? h : 0
  const owner=front.signature && (w>h*5.45 || front.glowSign<.46) ? Math.min(h*3.9,(w-icon)*.35) : 0
  if(owner) panel(a,a+owner,front.name)
  panel(a+owner,e-icon,front.sign)
  if(icon) panel(e-icon,e,front.blade)
}
