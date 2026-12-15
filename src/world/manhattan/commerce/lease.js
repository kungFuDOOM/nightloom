import { rng } from '../../batch.js'
import { bays, trim } from '../../borough/fronts.js'

// The shop number is also the index of its painted display. The lower
// shelf changes independently of the room behind the glass.
export const trades = [
  ['bakery','RYE HOUSE','THE SPONGE','TWIN CRUST','MORNING LOAF','PETIT OVEN','FIG & FLOUR'],
  ['coffee','THE URN','RIVET COFFEE','BLUE CUP','CUP & CRUMB','BAY ROAST','LAST SIP'],
  ['fish','LUCKY CLAM','BRINE & BARLEY','OYSTER BAR','DORY FISH','CLAM KITCHEN','SIX KNOTS'],
  ['flowers','SUNDROP','BUD & BELL','FLOR DE LUZ','BECK FLORAL','THE BRIAR','WILD IVY'],
  ['tailor','PINK SHEARS','MR BIX','HAND & HEM','SUIT NO 7','WELL CUT','MADE TO FIT'],
  ['records','DEEP CUTS','ORBIT SOUND','SIDE TWO','TINY RADIO','LOW TIDE','NEW GROOVE'],
  ['music','FIFTH NOTE','ALTO ROOM','THE BLUE FINCH','CLUB 617','HIGH BRASS','THE CODA'],
  ['jewels','RUBY & KITE','FIREFLY','PEARL HOUSE','INLAY','AURIC','NINE GEMS'],
  ['strings','HILL VIOLINS','BOW & KEY','GOLD STRINGS','THE LOW END','TEMPO','ROOT MUSIC'],
  ['gallery','PRINT NO 9','RAW SIENNA','BLUE WALL','SUNSPOT ART','INK & LINEN','OIL ON OAK'],
  ['books','PAPER DOCK','READ & REST','WILD TYPE','THE SPINE','FINE BOOKS','VIOLET INK'],
  ['watches','MINUTE HAND','HOUR & SON','WIND & SET','SECOND HAND','CLOCK HOUSE','TIME KEEP'],
  ['supper','RED LANTERN','SAFFRON','EAST SUPPER','THE NARROWS','TABLE FOR TWO','MINT LEAF'],
  ['hotel','HOTEL JULEP','THE CHARLES','MORN HOTEL','GOLD HOUSE','CASA NUBE','SABLE INN'],
  ['workshop','SAIL & ROPE','FIX IT','BAY TOOL CO','THE TINKER','NUT & BOLT','MARINE SHOP'],
  ['ceramics','PETAL & ASH','TEA & CLAY','BONE WHITE','HEARTH','THE POTTERY','SHAPED EARTH']
]

// Zinc, wood, enamel and cloth. The first colour is the sign ground,
// the second is the leaf or paint on it, the last is the joinery.
export const paints = [
  [0x2c595b,0xfad9a8,0x24404a],[0x702e46,0xeabf88,0x492b38],
  [0xeec797,0x962e35,0xb1493f],[0x30436c,0xede2c6,0x2b3549],
  [0x658984,0xffe0b6,0x435654],[0x322c41,0xdca261,0x443d45],
  [0xd69963,0x643433,0x92423c],[0x488088,0xf2e9ca,0x323b50],
  [0x943840,0xffdaa1,0x503338],[0xe8c3ae,0x343647,0x74453d],
  [0x392f54,0xffc4a3,0x2d2e40],[0x264745,0xcead78,0x293c40],
  [0x3b3d4c,0xf1e2c3,0x1f2635],[0xc05d48,0xffe7bd,0x693538],
  [0x4b3444,0x95e4e4,0x392636],[0x255870,0xeed4a6,0x2a4450]
]
const districts = [
  {mix:[0,0,1,1,2,2,2,2,3,5,6,10,12,13,14,14,14,15], enamel:[0,2,3,4,6,7,8,13,15], rate:.84},
  {mix:[0,1,1,3,3,4,7,7,9,9,9,10,12,12,13,15,15], enamel:[0,4,5,7,9,10,11,12], rate:.48},
  {mix:[0,1,1,4,4,7,7,7,8,9,10,11,11,11,12,13,15], enamel:[0,1,3,5,5,6,9,11,12], rate:.63},
  {mix:[0,1,3,4,5,5,5,6,6,6,6,8,8,9,10,12,12,13], enamel:[1,2,3,5,8,9,10,13,14], rate:.78}
]
export const GRADE = -19.05
const pick=(a,r)=>a[Math.floor(r()*a.length)]
const distance=(f,x,z)=>[f.x+f.nz*x+f.nx*z,f.z-f.nx*x+f.nz*z]

// Rows of party walls and reserved entrances interrupt a run of shops.
// Each lease starts and ends on a pier, except for clipped end bays.
function spans(f) {
  let gaps=f.openings
  if (f.shopBlocks) for (const [l,r] of f.shopBlocks) {
    const kept=[]
    for (const [a,b] of gaps) {
      if (a<l) kept.push([a,Math.min(l,b)])
      if (b>r) kept.push([Math.max(a,r),b])
    }
    gaps=kept
  }
  return gaps
}

// Test the actual rotated footprint against near-ground obstructions.
// Also used for the waiting line just beside a theatre entrance.
function clear(p,f,x,z,w,d,low,high) {
  const [cx,cz]=distance(f,x,z)
  const ax=f.nz, az=-f.nx
  for (const o of p.obstacles) {
    if (o.y+o.h*.5<=GRADE+low || o.y-o.h*.5>=GRADE+high) continue
    const dx=o.x-cx, dz=o.z-cz
    if (Math.abs(dx)+Math.abs(dz)>(o.w+o.d+w+d)) continue
    const u=Math.abs(dx*ax+dz*az), v=Math.abs(-dx*az+dz*ax)
    if (o.r) {
      if (Math.max(0,u-w*.5)**2+Math.max(0,v-d*.5)**2<o.r*o.r) return false
      continue
    }
    const c=Math.cos(o.yaw), s=Math.sin(o.yaw)
    const a=Math.abs(ax*c-az*s), b=Math.abs(az*c+ax*s)
    if (2*u>w+a*o.w+b*o.d-.003 || 2*v>d+b*o.w+a*o.d-.003) continue
    if (Math.abs(dx*c-dz*s)*2>o.w+a*w+b*d-.003) continue
    if (Math.abs(dx*s+dz*c)*2>o.d+b*w+a*d-.003) continue
    return false
  }
  return true
}

function cover(p,f,q,mode,w,front,drop,depth) {
  // Leave a shoulder's clearance beside the portico of a larger entrance.
  if (f.shopBlocks?.length) w=Math.min(w,q.w-.76)
  // Keep the high edge in reach of a running leap, even from the street.
  const rise=mode===1?Math.min(.84,q.h-front-.1,4.18-front):mode===4?(depth-.07)*.43:0
  const z=.035+depth*.5,d=depth-.07
  if (!clear(p,f,q.x,z,w,d,front-drop-.03,front+rise+.1)) return false
  const section=mode===4?[[.07,front+rise],[.07+d*.38,front+rise*.91],
    [.07+d*.72,front+rise*.58],[depth,front]]:[[.07,front+rise],[depth,front]]
  const thickness=rise?.075:drop
  for(let j=1;j<section.length;j++) {
    const [z0,y0]=section[j-1],[z1,y1]=section[j]
    const [x,v]=distance(f,q.x,(z0+z1)*.5)
    p.solid(x,GRADE+(y0+y1-thickness)*.5,v,w,thickness,z1-z0,{
      yaw:f.yaw,grip:false,tag:'awning',slope:(y1-y0)/(z1-z0)
    })
  }
  q.cover={w,front,drop,rise,depth,mode,section}
  // Fire-escape landings need standing room above a climbable shop roof.
  f.awningTop=Math.max(f.awningTop??GRADE,GRADE+front+rise)
  return true
}

// Do not put the same shop window around the corner or directly across
// a courtyard. Resolve the whole block before any of its graphics load.
function tenant(q,state,r) {
  const [x,z]=distance(q.f,q.x,0)
  const local=state.area.mix
  let best=-1, free=-1
  for (let i=0;i<local.length;i++) {
    const id=pick(local,r)
    if (q.w<6.05 && (id===6 || id===13)) continue
    let gap=2304
    const locations=state.where[id]
    for (let j=0;j<locations.length;j+=2) {
      gap=Math.min(gap,(x-locations[j])**2+(z-locations[j+1])**2)
    }
    if (gap>free) {best=id;free=gap}
    if (gap>=2304) break
  }
  const id=best<0?1:best
  state.where[id].push(x,z)
  return id
}

function blade(p,q,state) {
  const {f,w,dx,h,seed}=q
  const local=(w*.5-.307)*(dx>0?1:-1)
  const pos=q.x+local
  const radius=(seed%3===0?.395:.456)
  const y=Math.min(3.72,h-.54)
  if (y-radius<2.62 || !clear(p,f,pos,.76,.29,1.27,y-radius,y+radius+.16)) return
  const [x,z]=distance(f,pos,.872)
  if (state.blades.some(([u,v])=>(x-u)**2+(z-v)**2<12.25)) return
  state.blades.push([x,z])
  p.solid(x,GRADE+y,z,.124,2*radius,2*radius,{yaw:f.yaw,grip:false,tag:'sign'})
  f.awningTop=Math.max(f.awningTop??GRADE,GRADE+y+radius)
  q.blade={x:local,y,radius}
}

function shop(p,q,r,state) {
  const {f,x,w,h}=q
  const {area}=state
  const id=q.id=tenant(q,state,r)
  // Six different inscriptions for each trade. A tenant only acquires
  // its neighbour's name after all six local shop signs have been used.
  const choice=(p.k*5+p.n*3+id*11+state.count[id]++)%6
  q.label=id*6+choice
  const cafe=id===0 || id===1 || id===2 || id===12
  const stage=id===6 || id===13
  const finery=id===4 || id===7 || id===9 || id===11
  q.ink=paints[pick(area.enamel,r)]
  if (id===3 && r()<.5) q.ink=paints[0]
  if (stage) q.ink=paints[pick([1,3,5,8,10,12,14],r)]
  if (finery && r()<.6) q.ink=paints[pick([1,5,9,11,12],r)]
  if (state.lastPaint===q.ink) q.ink=paints[pick(area.enamel,r)]
  state.lastPaint=q.ink
  q.lit=stage || r()<(cafe?.62:.29)
  q.pair=stage||w>7.5&&r()<.32
  q.center=q.pair&&w>6.6&&r()<.58
  q.door=q.pair?1.86:1.05
  q.dx=q.center?0:(w*.5-q.door*.5-.36)*(r()<.5?-1:1)
  q.fan=stage || finery&&r()<.49
  q.sill=stage?.14:finery?.49:.27+r()*.19
  q.sash=stage?.13:.082
  q.awning=r()<.43
  q.bead=r()<.49
  const bottom=Math.min(3.67,Math.max(stage?2.94:2.65,h-.86-r()*.58))
  q.lintel=bottom
  const chute=stage?2:cafe||id===3||id===10?1:r()<.54?3:1
  if (stage || r()<(cafe?.79:finery?.41:.48)) {
    const curved=chute===1 && h>4.27 && (q.seed%3===0 || q.seed%7===1)
    const depth=curved?1.416:.98+r()*.455
    const front=curved?2.89:chute===1?Math.max(2.85,bottom-.06):bottom-.006
    const drop=chute===1?.245:chute===2?.334:.17
    if (front-drop>2.582 && h-front>.41)
      cover(p,f,q,curved?4:chute,w-.41,front,drop,depth)
    if(q.cover?.mode===4) q.lintel=front+q.cover.rise+.017
  }
  if (!q.cover && r()<(finery?.48:.33)) blade(p,q,state)
  f.shopfront=true
  ;(f.doors??=[]).push([x+q.dx-q.door*.5,x+q.dx+q.door*.5])
  const windowWidth=q.center?(w-q.door)*.5-.36:w-q.door-.63
  const windowX=x-(q.dx>0?1:-1)*(w*.5-windowWidth*.5-.22)
  if (windowWidth>2.72 && clear(p,f,windowX,.88,windowWidth,.94,.1,2.33)) {
    if (cafe) p.cafeFronts.push({f,x:windowX,w:windowWidth})
    else if (p.parkLife && state.tickets>0 && (stage || id===5&&r()<.2 || id===8&&r()<.22)) {
      const [xx,zz]=distance(f,windowX,.88)
      const count=Math.min(4,Math.floor(windowWidth/.97))
      p.parkLife.push({role:'line',x:p.x+xx,z:p.z+zz,y:GRADE,yaw:f.yaw+Math.PI,count})
      state.tickets--
    }
  }
  if (q.lit && state.lamp && h>3.4 && (stage || cafe&&r()<.41)) {
    const [xx,zz]=distance(f,x+q.dx,.62)
    p.light(xx,GRADE+2.61,zz,4.3,stage?0xff8b70:0xffba76,.68)
    state.lamp=false
  }
}

function address(p,q) {
  const {x,f}=q
  const avenue=Math.abs(f.nx)>.706
  const offset=avenue?p.n:p.k
  const along=avenue?p.depth-(f.z-x*f.nx):f.x+x*f.nz
  return 2*(1+offset*22+Math.floor(along*.215))+((avenue?f.nx:f.nz)>0?1:0)
}

// The stone sill and metal return follow the same cut as the glass.
function proportions(q) {
  const {wall,f,w,h,n}=q
  if(q.type==='pane' && !wall.modern && !f.arcWidth) {
    const iron=f.m.type==='mill'||f.m.type==='blank'
    const pitch=w/n
    const width=Math.min(pitch-.15,pitch*(iron?.78:wall.home?.58:f.street?.77:.61))
    const y=wall.home?.89:iron?.95:f.street?.4:.76
    const t=Math.min(h-.16,y+(iron?2.32:f.street?3.16:2.6))
    q.window={iron,pitch,width,y,t}
  } else if (q.type==='house'||q.type==='lobby') {
    const home=q.type==='house'
    q.lintel=Math.min(home?2.43:2.8,h-.38)
    q.span=home?Math.min(w*.5-.18,1.04):w*.5-.24
    q.cap=home?Math.min(h,q.lintel+.71):h-.05
    q.above=Math.min(h-.12,q.lintel+(home?.65:1.25))
  }
}

function divide(p,wall,first,state) {
  const {f,a,b,grid,h}=wall
  const m=f.m, frontage=b-a
  const seed=(f.seed^Math.imul(Math.round(8*a),76541))>>>0
  const random=rng(seed)
  const arc=!!f.arcWidth
  const home=m.type==='home'||m.type==='stack'
  const mill=m.type==='mill'||m.type==='blank'
  const onStreet=f.street && !arc
  const busy=onStreet && h>3.3 && m.type!=='blank' ?
    state.area.rate*(Math.abs(f.nx)>.81?.94:1)*(home?.71:1):0
  const n=Math.max(1,Math.round(frontage/grid.w))
  const step=frontage/n
  const cut=i=>i===0?a:i===n?b:Math.max(a+(i-.33)*step,
    Math.min(a+(i+.33)*step,grid.x0+(Math.round((a+step*i-grid.x0)/grid.w+.5)-.5)*grid.w))

  function open(type,start,end) {
    const l=cut(start), u=cut(end)
    const q={wall,f,x:(l+u)*.5,w:u-l,h,type,seed:(seed+154367*start)>>>0,n:end-start}
    const r=rng(q.seed^0x2b8b)
    if (type==='store' && q.w<4.15) q.type='pane'
    if (q.type==='store') shop(p,q,r,state)
    else if (type==='lobby'||type==='house'||type==='bay'||type==='back') {
      q.address=address(p,q)
      const wide=type==='lobby'&&q.w>3.3
      q.door=Math.min(q.w-.52,type==='bay'?4.15:wide?2.12:1.12)
      q.dx=0
      q.pair=wide
      q.fan=type==='house' || m.type==='arc' || type==='lobby'&&r()<.4
      ;(f.doors??=[]).push([q.x-q.door*.5,q.x+q.door*.5])
      if (wide && onStreet && h>3.85 && r()<.66)
        cover(p,f,q,wall.modern?3:2,Math.min(4.52,q.w-.3),Math.min(3.54,h-.62),wall.modern?.18:.34,1.42)
    }
    proportions(q)
    wall.bays.push(q)
    return q
  }
  const small=frontage<2.16 || h<2.91
  if (arc && !(first&&!small) || small) {
    open('pane',0,n)
    return
  }
  function wing(i,end) {
    while (i<end) {
      const remain=end-i
      if (busy && remain*step>4.25 && random()<busy) {
        let count=Math.min(remain,Math.max(1,Math.ceil((4.9+random()*3.5)/step)))
        if ((remain-count)*step<4.02 && remain*step<13.1) count=remain
        open('store',i,i+count)
        i+=count
      } else {
        const count=busy?Math.min(remain,Math.max(2,Math.round(9/step))):remain
        open('pane',i,i+count)
        i+=count
      }
    }
  }
  if (first) {
    if (onStreet && frontage>4.5 && frontage<10.7 && random()<busy) return open('store',0,n)
    const type=home?'house':mill?'bay':'lobby'
    const size=Math.max(1,Math.min(n,Math.round((home?3:mill?5.12:6.75)/step)))
    const start=home || mill ? (seed%2?0:n-size):Math.floor((n-size)/2)
    wing(0,start)
    open(type,start,start+size)
    wing(start+size,n)
  } else if (!arc && frontage>3.1 && (!onStreet ? random()<.61 : mill&&random()<.29)) {
    const size=Math.min(n,Math.max(1,Math.round(4.43/step)))
    const start=Math.floor(random()*(n-size+1))
    wing(0,start)
    open(mill || step*size>3.94 && random()<.38?'bay':'back',start,start+size)
    wing(start+size,n)
  } else wing(0,n)
}

export function lease(p) {
  const district=p.n<2?0:p.k<5?1:p.k<10?2:3
  const state={area:districts[district],where:Array.from({length:16},()=>[]),blades:[],
    count:new Uint8Array(16),tickets:district===3?3:2,lamp:true}
  const walls=[]
  p.cafeFronts??=[]
  for (const m of p.masses) {
    if (!m.ground || !m.shop) continue
    let first, score=-Infinity
    const style=trim(m)
    const start=walls.length
    for (const f of m.faces) {
      if (f.hidden || f.shop===false || !f.openings?.length) continue
      const grid=bays(f)
      const h=Math.min(grid.ground-.31,5.35)
      if (h<1.35) continue
      for (const [a,b] of spans(f)) {
        if (b-a<(f.arcWidth?.4:1.04)) continue
        const wall={a,b,f,grid,h,style,bays:[],district,
          modern:m.type==='glass'||m.type==='office',home:m.type==='home'||m.type==='stack'}
        walls.push(wall)
        if (b-a<2.15 || h<2.9) continue
        const rank=(f.street?15:0)+(f.arcWidth?-6:0)+(f.nz>.91?.85:0)+
          Math.min(6,(b-a)*.28)+(f.seed%47)*.013
        if (rank>score) {
          score=rank
          first=wall
        }
      }
    }
    for (let i=start;i<walls.length;i++) divide(p,walls[i],first===walls[i],state)
  }
  return walls
}
