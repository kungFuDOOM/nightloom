import { rng } from '../batch.js'
import { archAt, bays, trim } from './fronts.js'
import { cutOut } from './plan.js'
import { deckLevel, mix } from './iron/shapes.js'
import { landing } from './iron/landings.js'
import { relief } from './iron/relief.js'
import { rooms } from './iron/windows.js'
export { makeIron } from './iron/atlas.js'

// Establish all the addresses first. A window box, the run of a cornice,
// and a flight of stairs must agree on the positions of the same openings.
function elevations(p) {
  const all = []
  for (const m of p.masses) {
    if (!m.trim || !m.face || m.type === 'blank') continue
    const type=m.type, {stone,metal}=trim(m)
    const modern = type==='glass' || type==='office'
    const home = type==='home' || type==='stack'
    const old = home || type==='mill' || type==='arc'
    const family = rng(m.familySeed ^ 0x85c764)
    const pattern = Math.floor(family()*12)
    const oxide = [0x724345,0x2e635d,0x493944,0x98332e,0x384455,0x313249][pattern%6]
    const rail = mix(oxide,metal,.26)
    const ashlar = type==='arc' ? .57 : type==='mill' ? .19 : .36
    const c = {
      stone: {color:stone,kind:'stone'},
      rim: {color:mix(m.cornice,stone,.36),kind:'stone'},
      pier: {color:mix(m.color,stone,ashlar),kind:m.kind},
      dark: {color:mix(stone,0x322a3d,.57),kind:'stone',ao:.74},
      accent: {color:m.accent,kind:'ceramic'},
      metal: {color:metal,kind:'iron'},
      rail: {color:rail,kind:'iron'},
      lip: {color:mix(rail,0xc7b4a1,.28),kind:'iron'},
      black: {color:mix(rail,0x1b1726,.38),kind:'iron',ao:.77},
      cap: {color:mix(m.accent,0xe2b072,.44),kind:'zinc'},
    }
    for (const f of m.faces) {
      if (f.hidden || f.art || f.mural || f.arcWidth || f.width<2.45) continue
      const grid = bays(f)
      if (!grid.rows || grid.w<1.5) continue
      const free = [[-f.width/2,f.width/2]]
      for (const other of p.masses) {
        if (other!==m && other.base<f.top-.05 && other.top>grid.y0+.02)
          cutOut(f,other.points,1.32,free)
      }
      // A map whose fronts stand on narrow lots (p.lotWidth) gives each
      // lot of a long run its own address.
      const runs = p.lotWidth ? free.flatMap(([a,z]) => {
        const n = Math.max(1,Math.round((z-a)/p.lotWidth))
        return Array.from({length:n},(_,i) => [a+(z-a)*i/n,a+(z-a)*(i+1)/n])
      }) : free
      for (const [left,right] of runs) {
        const first = Math.max(0,Math.ceil((left-grid.x0+grid.ww/2+.04)/grid.w))
        const last = Math.min(grid.cols-1,Math.floor((right-grid.x0-grid.ww/2-.04)/grid.w))
        if (last<first || right-left<2.42) continue
        const seed = f.seed ^ (first*9689) ^ 0x924175
        const score = (f.street ? 2.5 : 0) + (m.ground ? .64 : 0) + rng(seed)()*2 +
          Math.min(1,(right-left)*.08) + Math.min(1,grid.rows*.15)
        const end = f.top - (p.district==='garden' ? 1.37 : m.ledge ? .45 : .12)
        all.push({...grid,f,m,c,type,modern,home,old,pattern,seed,score,
          first,last,left,right,end,level:0,units:[],deck:null})
      }
    }
  }
  return all.sort((a,b)=>b.score-a.score)
}

// Landings are structural, including real floors players can stand on.
// Small French balconies barely clear the wall and have no floor to stand on.
function attach(p,s,mode,rows) {
  const {f,first,last,ww,w,type}=s
  const mill=type==='mill', modern=type==='suite' || type==='stack'
  const stairs=mode==='escape', shallow=mode==='juliet'
  const random=rng(s.seed^0x5990)
  const count = !mill && !shallow && first<last && w<4.05 ? 2 : 1
  const width = Math.min(6.18,s.right-s.left-.38,count*w-.12,ww+(count-1)*w+(mill ? .97 : .83))
  if (width<(stairs?3.85:1.52)) return false
  let start = Math.floor(first + random()*(last-first+2-count))
  if (start<=s.shaft && s.shaft<start+count) {
    if (s.shaft-count>=first) start=s.shaft-count
    else if (s.shaft+count<=last) start=s.shaft+1
    else return false
  }
  const x = s.x0+(start+(count-1)*.5)*w
  if (x-width/2<s.left+.12 || x+width/2>s.right-.12) return false
  const depth = stairs ? 1.195 : shallow ? .39 : modern ? 1.19 : 1.09
  if (!shallow && f.awningTop!=null) {
    rows=rows.filter(r=>deckLevel(s,r,mode)>f.awningTop+2.25)
    if (!rows.length) return false
  }
  const guard = stairs || mill ? 'pickets' : modern ? 'glass' : 'scrolls'
  const turn = random()<.5 ? 1 : -1
  const story = rows[Math.floor(random()*rows.length)]
  s.deck = {x,width,depth,mode,guard,turn,rows,start,count,story}
  f.landing={left:Math.min(x-width/2,f.landing?.left??Infinity),
    right:Math.max(x+width/2,f.landing?.right??-Infinity)}
  if (!shallow) {
    for (const r of rows) {
      const y = deckLevel(s,r), thick = stairs ? .125 : .195
      p.solid(f.x+f.nz*x+f.nx*depth*.5, y-thick*.5, f.z-f.nx*x+f.nz*depth*.5,
        width,thick,depth,{yaw:f.yaw,tag:'balcony'})
    }
  }
  return true
}

function chooseLandings(p,views,random) {
  const slip=p.district==='slip'
  const room = s => s.rows - (s.m.ground&&!s.m.shop?1:0)
  // A map may set its own escapes (p.escapes): {rooms(s), the most
  // storeys a front stands under one; where(s), which fronts may; odds,
  // that a block has any; each, that a front of it does; floors, the
  // landings a block stops at}.
  const own = p.escapes
  const most = s => own?.rooms ? own.rooms(s) : 10
  const options = views.filter(s=>s.m.ground && (s.home || s.type==='mill') &&
    room(s)>=2 && room(s)<=most(s) && s.h>2.66 && s.h<5 && s.right-s.left>4.55 && (!own?.where || own.where(s)))
  let floors=0
  if (random() < (own?.odds ?? (p.district==='press' ? .97 : slip ? .83 : .78))) {
    for (const s of options) {
      if (s.type==='mill' && slip && random()<.51) continue
      if (own?.each != null && random() >= own.each) continue
      const first = s.m.shop ? 0 : 1
      const levels = Array.from({length:room(s)},(_,i)=>first+i)
      if (attach(p,s,'escape',levels)) {
        floors += s.deck.rows.length
        if (floors>=(own?.floors ?? 4) || !own && random()<.7) break
      }
    }
  }
  if (floors<6 || (slip && floors<9)) {
    for (const s of views) {
      if (s.deck || room(s)<2 || s.h<2.7) continue
      const upper=s.rows-1, maxN=Math.min(room(s),Math.max(1,6-floors))
      if (s.type==='mill' && (slip || random()<.24)) {
        const rows = maxN>=3 && random()<.52 ? [upper-2,upper] : [upper]
        if (attach(p,s,'hoist',rows)) break
      }
      if (!(s.type==='suite' || s.home) || floors>=5) continue
      const n=Math.min(maxN,2+Math.floor(random()*5))
      const start = random()<.5 ? upper-n+1 : s.rows-room(s)
      if (attach(p,s,'balcony',Array.from({length:n},(_,i)=>start+i))) break
    }
  }
  let small=0
  for (const s of views) {
    if (s.deck || room(s)<2 || !s.home && s.type!=='suite' || s.h<2.62) continue
    if (random()<.37 && attach(p,s,'juliet',[s.rows-room(s),s.rows-1]) && ++small>=2) break
  }
}

function furnish(s,max) {
  const random=rng(s.seed^0x27141)
  const {first,last,deck,rows,w,x0,ww}=s
  const lower=s.m.ground && !s.m.shop ? 1 : 0
  if (rows<=lower || ww<.79 || s.wh<1.2) return 0
  const cluster = Math.floor(random()*(last-first+1))+first
  const laundry = s.home && last>first && random()<.22
  for (let i=0;i<max+6 && s.units.length<max;i++) {
    const linen = i===0 && laundry
    const row = lower + Math.floor(random()*(i>1 ? rows-lower : Math.min(12,rows-lower)))
    const col = (!linen && i<2) ? cluster : first+Math.floor(random()*(last-first+(linen?0:1)))
    const span = linen ? 2 : 1
    if (col<=s.shaft && s.shaft<col+span) continue
    if (deck && deck.rows.includes(row) && col<deck.start+deck.count && col+span>deck.start) continue
    if (s.units.some(u=>u.row===row && col<u.col+u.span && col+span>u.col)) continue
    const x = x0+w*(col+(span-1)*.5), y = s.y0+s.sill+s.h*row
    const plant = s.type==='arc' || s.type==='suite' || random()<(s.home ? .47 : .16)
    const code = Math.floor(random()*10000)
    const awning=(s.home || s.type==='suite') && !archAt(s,row) &&
      s.f.nz<.42 && code%6===1 && s.level>1
    const kind = linen ? 'line' : awning ? 'awning' : plant ? 'pot' : 'ac'
    s.units.push({x,y,kind,code,row,col,span})
  }
  return s.units.length
}

function paint(b,views,range,textured) {
  for (const s of views) {
    const {f} = s
    b.push(f.x,0,f.z,f.yaw)
    if (s.deck) landing(b,s,range,textured)
    if (range<=135) {
      relief(b,s,range,textured)
      if (s.units.length) rooms(b,s,range,textured)
    }
    b.pop()
  }
}

// Draw up to three groups per material at each distance. Join the pair
// whose combined bounds grow least, giving a full flight of stairs more
// weight than a few sills. This keeps the whole block from appearing at
// once when the camera comes around a corner or clears a roof.
function groups(views) {
  const sites=views.map(s=>{
    const {f,left,right,deck}=s
    const center=(left+right)*.5, half=(right-left)*.5
    const x=f.x+f.nz*center, z=f.z-f.nx*center
    const w=Math.abs(f.nz)*half, d=Math.abs(f.nx)*half
    const units=4+(s.last-s.first+1)*s.level
    const weight=units+(deck ? 12+deck.rows.length*(deck.mode==='escape' ? 24 : 8) : 0)
    return {x0:x-w,x1:x+w,y0:s.y0,y1:s.end,z0:z-d,z1:z+d,weight,items:[s]}
  })
  const span=(a,b)=>Math.max(a.x1,b.x1)-Math.min(a.x0,b.x0)+
    Math.max(a.y1,b.y1)-Math.min(a.y0,b.y0)+Math.max(a.z1,b.z1)-Math.min(a.z0,b.z0)
  for (const s of sites) s.span=span(s,s)
  while (sites.length>3) {
    let best=Infinity, at=0, next=1
    for (let i=0;i<sites.length;i++) {
      const x=sites[i]
      for (let j=i+1;j<sites.length;j++) {
        const y=sites[j], size=span(x,y)
        const cost=(size-x.span)*x.weight+(size-y.span)*y.weight
        if (cost<best) {
          best=cost
          at=i
          next=j
        }
      }
    }
    const x=sites[at], y=sites[next]
    x.x0=Math.min(x.x0,y.x0)
    x.x1=Math.max(x.x1,y.x1)
    x.y0=Math.min(x.y0,y.y0)
    x.y1=Math.max(x.y1,y.y1)
    x.z0=Math.min(x.z0,y.z0)
    x.z1=Math.max(x.z1,y.z1)
    x.weight+=y.weight
    x.span=span(x,x)
    x.items.push(...y.items)
    sites.splice(next,1)
  }
  return sites.map(s=>s.items)
}

export function iron(p) {
  const views = elevations(p)
  if (!views.length) return
  const random = rng(p.seed^0x681351)
  chooseLandings(p,views,random)
  let homes=0
  const chosen=[]
  for (let i=0;i<views.length;i++) {
    const s=views[i]
    s.level = i<5 ? 3 : i<10 ? 2 : i<16 ? 1 : 0
    if (!s.level && !s.deck) continue
    chosen.push(s)
    if (homes<24 && (s.old || s.type==='suite')) {
      const count=s.level===3 && s.last-s.first>5 ? 4 : s.level>1 ? 3 : 2
      homes+=furnish(s,Math.min(24-homes,count))
    }
  }
  const decks = views.filter(s=>s.deck)
  if (decks.length) {
    for (const r of [Infinity,240]) p.draw(r,b=>paint(b,decks,r,false))
  }
  // Stream neighbouring details together. All style choices are frozen
  // above, so rebuilding a batch after flying away gives identical geometry.
  for (const group of groups(chosen)) {
    for (const r of [135,68,40]) {
      p.draw(r,b=>paint(b,group,r,false))
      p.draw(r,b=>paint(b,group,r,true),'iron')
    }
  }
}
