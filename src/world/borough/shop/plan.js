import {covers} from './cover.js'
import {rng} from '../../batch.js'
import {bays,trim} from '../fronts.js'
import {lease,shopfront} from '../letter.js'
import {GRADE,clamp,mix,paint} from './joinery.js'

const civic = m=>m.type==='arc'||m.type==='deco'
const tower = m=>m.type==='office'||m.type==='glass'||m.type==='suite'
const campus = p=>p.k>=5&&p.k<=8&&p.n>=8&&p.n<=11
const green = (p,f)=>(7-p.k)*f.nx+(9-p.n)*f.nz>.8&&Math.abs(p.k-7)+Math.abs(p.n-9)===1

// Project the available depth in front of both jambs. Stoops eat into the
// setback first. Only their last few treads can extend onto the sidewalk.
function depth(p,f,x,w) {
  let d=f.street ? 2.65 : 1.04
  for(const u of [x-w*.5,x+w*.5]) {
    const a=f.x+f.nz*u, c=f.z-f.nx*u
    if (f.nx>.01) d=Math.min(d,(p.width+1.235-a)/f.nx)
    if (f.nx<-.01) d=Math.min(d,(-1.235-a)/f.nx)
    if (f.nz>.01) d=Math.min(d,(p.depth+1.235-c)/f.nz)
    if (f.nz<-.01) d=Math.min(d,(-1.235-c)/f.nz)
  }
  return Math.max(.35,d)
}

function position(q,x,z) {
  const {f}=q
  return [f.x+f.nz*(x+q.x)+f.nx*z, f.z-f.nx*(x+q.x)+f.nz*z]
}

function solid(p,q,x,y,z,w,h,d,roof=false,slope=0) {
  const [a,c]=position(q,x,z)
  p.solid(a,GRADE+y,c,w,h,d,{yaw:q.f.yaw,tag:'threshold',grip:false,roof,slope})
}

// A player's foot cylinder is wider than a single tread. Follow the
// stringers with a continuous slope and leave the landing flat. The two
// meet just inside the top tread so the leading foot can reach the landing
// without a vertical impact at running speed.
function stairs(p,q) {
  const {f,w,role}=q
  const house=role==='stoop', grand=role==='hall'
  const width=Math.min(w-.15,house ? 1.87 : 4.4)
  const reach=q.byStation ? .25 : depth(p,f,q.x,width)
  const heritage=grand&&civic(f.m)
  const landing=house ? clamp(.48+(reach-1.2)*.28,.48,.88) : .55
  const rise=house ? .166 : .142
  const tread=house ? .268 : .32
  const count=house ? 6 : heritage ? 3 : 1
  const n=clamp(Math.floor((reach-landing)/tread)+1,1,count)
  const step=q.step={w:width,h:rise*n,n,landing,tread,d:landing+tread*(n-1)}
  if (n===1) {
    step.h=.085
    step.d=step.landing=.405
  } else {
    const rear=Math.max(.095,landing-.5*tread-.215)
    const low=.5*rise, high=step.h+.072
    const slope=(low-high)/(step.d-rear)
    if(n===6) {
      const [x,z]=position(q,0,step.d*.513)
      p.contact(x,GRADE,z,width*.91,step.d*.749,.617,f.yaw)
    }
    solid(p,q,0,step.h/2,rear/2,width,step.h,rear,true)
    solid(p,q,0,(high+low-step.h)*.5,(step.d+rear)*.5,width,step.h,step.d-rear,true,slope)
  }
}

// Number the two sides of each avenue in the same direction, odd on
// one side and even on the other. The number follows the actual portal.
function streetNumber(p,f,x) {
  const avenue=Math.abs(f.nx)>.707
  const block=avenue ? p.n+1 : p.k+11
  const along=avenue ? f.z-x*f.nx : f.x+x*f.nz
  const side=(avenue ? f.nx : f.nz)>0 ? 1 : 0
  return 2+block*42+2*Math.floor(along*.367)+side
}

function activity(p,f) {
  if(!f.street||f.m.type==='blank') return 0
  const avenue=Math.abs(f.nx)>.8
  const elevated=(p.n===-1&&f.nz>.6)||(p.n===0&&f.nz<-.6)
  if (elevated) return .88
  if (p.activity) return p.activity(f,avenue)
  if(p.district==='press') {
    if(p.n<=9 && p.k>=-7 || avenue && (p.k===-5 || p.k===-9)) return .91
    if(p.k===-11 || p.n===16) return .07
    return avenue ? .63 : .22
  }
  if(p.district==='college') {
    if(campus(p)&&civic(f.m)) return 0
    return avenue ? .52 : .26
  }
  if(p.district==='slip') return p.n===-1&&f.nz<-.8 ? .67 : avenue ? .36 : .13
  if(p.district==='garden') return p.n===-1&&f.nz<-.8 ? .85 : avenue ? .62 : .35
  if(p.district==='mint') return civic(f.m) ? .21 : avenue ? .73 : .43
  return .09
}

function address(p,f,width) {
  const m=f.m, row=m.type==='home'
  // Rows turn their narrow ends to the street. Large institutions orient
  // toward a square or present their longest side.
  const normal=f.street ? 20 : 0
  const fit=row ? 6-Math.min(6,Math.abs(width-8)*.42) : Math.min(5,width*.21)
  const facing=campus(p)&&green(p,f) ? 6 : Math.abs(f.nx)>.9 ? .65 : 0
  return normal+fit+facing+(f.arcWidth ? -8 : 0)+(width<2.2 ? -6 : 0)+(f.seed%997)*.0005
}

function span(p,f,a,b,palette) {
  const g=bays(f)
  const w=b-a
  if(g.ground<2.98 || w<(f.arcWidth ? .4 : 1.42)) return
  // Keep complete bays next to party walls and allow a half-pier at the ends.
  const first=Math.max(0,Math.ceil((a+g.w*.24-g.x0)/g.w))
  const last=Math.min(g.cols-1,Math.floor((b-g.w*.24-g.x0)/g.w))
  const count=Math.max(1,last-first+1)
  const pitch=first>last ? w : g.w
  const x0=first>last ? (a+b)/2 : g.x0+first*pitch
  return {f,a,b,palette,g,pitch,x0,count,first,parts:[],score:address(p,f,w)}
}

function divide(p,t,primary,corner) {
  const {f,g,pitch,x0,count,palette,a,b}=t
  const m=f.m
  // Keep the two elevated station stairs clear on both sides of the track.
  const trainFace=Math.abs(p.k)===9&&((p.n===-1&&f.nz>.4&&f.z>p.depth-1.35)||
    (p.n===0&&f.nz<-.4&&f.z<1.35))
  const stationX=p.k<0 ? -726 : 750
  const seed=(f.seed+Math.imul(5067013,t.first))|0
  const random=rng(seed)
  const hand=random()<.5 ? -1 : 1
  const busy=g.ground>3.51 ? activity(p,f) : 0
  const residence=m.type==='home'||m.type==='stack'
  const industry=m.type==='mill'||m.type==='blank'
  const publicHall=campus(p)&&civic(m)
  const quietKind=residence ? 'home' : industry ? 'mill' : civic(m) ? 'deco' : 'office'
  let number=0

  function add(role,kind,i,n) {
    const pos=x0+i*pitch
    const l=Math.max(a,pos-pitch*.5), r=Math.min(b,pos+(n-.5)*pitch)
    const s=seed+Math.imul(i+17,1570079)
    const retail=role==='shop'
    const index=retail ? number++ : i
    const q={role,kind,seed:s,f,palette,g,pitch,x:(l+r)/2,w:r-l,n,hand,
      x0:pos-(l+r)/2,first:t.first+i,publicHall,front:null}
    q.byStation=trainFace&&Math.abs(p.x+f.x+q.x*f.nz-stationX)<q.w*.5+13
    if(role!=='light') {
      f.shopfront=true
      q.front=shopfront(f,index,s,kind,p.district)
      if(role==='stoop'||role==='hall') {
        stairs(p,q)
        q.number=streetNumber(p,f,q.x)
        if(f.street) m.address=q.number
        if(publicHall&&green(p,f)) {
          q.crest=p.k===6 ? 'mural' : p.k===8 ? 'library' :
            p.n===10 ? 'observatory' : f.x<p.width*.5 ? 'ivy' : 'oxblood'
        }
      }
    }
    t.parts.push(q)
    return q
  }

  // Round corners are glazed continuously, with the same divisions as the
  // upper storeys. A stand-alone cylindrical building still gets real doors.
  if(f.arcWidth && !(primary&&b-a>2.15)) {
    t.parts.push({role:'light',kind:quietKind,seed:m.seed,f,palette,g,pitch:g.w,
      x:(a+b)/2,w:b-a,n:g.cols,x0:g.x0-(a+b)/2,first:0,byStation:trainFace})
    return
  }
  if(f.arcWidth) {
    add('service',quietKind,0,count)
    return
  }

  function run(i,n,retail=0) {
    if(n<=0) return
    let start=i
    const end=i+n
    if(retail>0) {
      // Put adjacent leases on a common pier line. A two-storey shop can
      // inherit the whole house. Long ground floors break into smaller lots.
      while(i<end) {
        const left=end-i
        const min=Math.max(1,Math.ceil(4.45/pitch))
        if(left<min) break
        if(random()>retail) {
          i+=Math.min(left,Math.max(1,Math.round(6/pitch)))
          continue
        }
        let size=clamp(Math.round((5.65+4.25*random())/pitch),min,left)
        if(left-size<min&&(left*pitch)<11.8) size=left
        if(i>start) add('light',quietKind,start,i-start)
        const kind=corner?.shift()||'shop'
        add('shop',kind,i,size)
        i+=size
        start=i
      }
    }
    if(end>start) add('light',quietKind,start,end-start)
  }

  if(b-a<2.05) {
    run(0,count)
    return
  }
  const frontage=b-a
  if(corner?.length && frontage>=5.4 && f.street) {
    run(0,count,1)
    return
  }
  if(primary && (tower(m)||civic(m))) {
    const n=clamp(pitch<2.65&&count%2 ? 3 : pitch<3.1||count%2===0&&pitch<3.65 ? 2 : 1,1,count)
    const i=Math.floor((count-n)/2)
    const retail=!publicHall&&random()<busy ? .77 : 0
    run(0,i,retail)
    add('hall',quietKind,i,n)
    run(i+n,count-i-n,retail)
    return
  }
  if(primary && residence) {
    if(frontage<11.5 && f.street && random()<busy*.47 && frontage>5.1) {
      run(0,count,1)
      return
    }
    const terrace=m.type==='home'&&frontage<22
    const i=terrace ? (hand>0 ? count-1 : 0) : Math.floor(count*.5)
    const retail=random()<busy*(terrace ? .47 : .96) ? .94 : 0
    run(0,i,retail)
    add(terrace ? 'stoop' : 'hall','home',i,1)
    run(i+1,count-i-1,retail)
    return
  }
  if(industry&&(primary||f.street&&random()<.42)) {
    if(f.street&&random()<busy*.88&&frontage>=5.2) {
      run(0,count,.97)
      return
    }
    const n=Math.min(count,2)
    const i=hand>0 ? count-n : 0
    run(0,i)
    add('works','mill',i,n)
    run(i+n,count-i-n)
    return
  }
  if(f.street&&random()<busy && frontage>=5.3) {
    run(0,count,.9)
  } else if(frontage>4 && !publicHall && (!f.street&&random()<.47||industry||random()<.18)) {
    const i=hand>0 ? count-1 : 0
    run(0,i)
    add('service',industry ? 'mill' : quietKind,i,1)
    run(i+1,count-i-1)
  } else {
    run(0,count)
  }
}

// Put the newsstand, flowers or fruit under the display window. Leave both
// the door and the pedestrian through-route clear.
function furnishings(p,walls) {
  const goods=[]
  const blades=[]
  for(const t of walls) for(const q of t.parts) {
    if(q.role!=='shop') continue
    const random=rng(q.seed^0xfb3968)
    const c=q.front.category
    q.hand=random()<.5 ? -1 : 1
    q.wide=q.w>6.6 && random()<.35
    q.blade=q.w>=4.5&&random()<.32
    if(q.blade) {
      const {f}=q, u=q.x+(q.w*.5-.24)*q.hand
      const x=f.x+u*f.nz+.62*f.nx, z=f.z-u*f.nx+.62*f.nz
      if(blades.some(([a,b])=>(a-x)**2+(b-z)**2<3.25)) q.blade=false
      else {
        blades.push([x,z])
        q.front.emblem=false
      }
    }
    q.canopy=random()<.58||c==='market'||c==='florist'
    q.motif=random()
    const food=['market','deli','diner','pizza','bakery'].includes(c)
    const design=rng(q.seed+319997)
    const folded=design()<(food ? .5 : .175)
    const hanging=design()<.295 && !food
    q.header=folded ? 'slope' : hanging ? 'hanging' : 'sign'
    if(folded||hanging) q.canopy=false
    if(q.byStation) continue
    const trade=c==='market'||c==='florist'||c==='books'||c==='records'
    const score=random()+(trade ? .49 : c==='hardware'||c==='cycles' ? .19 : 0)
    if(score>.45 && q.w>4.4) goods.push({q,score})
  }
  goods.sort((a,b)=>b.score-a.score)
  const cap=Math.min(4,1+((goods.length+1)>>1))
  for(const {q} of goods.slice(0,cap)) {
    const c=q.front.category
    const x=(q.w*.5-1.4)*-q.hand
    const board=['pizza','cafe','diner','bakery','barber','laundry','tailor','studio'].includes(c)
    const width=board ? .69 : c==='cycles' ? 1.78 : 1.63
    const z=board ? .71 : .56
    const d=board ? .51 : c==='cycles' ? .37 : .66
    const h=board ? 1.05 : .86
    q.goods={x,z,w:width,d,h,board}
    solid(p,q,x,h*.5,z,width,h,d)
    if(c==='market'&&q.w>=7.4) {
      const [a,b]=position(q,x,z)
      p.contact(a,GRADE,b,width*.958,d*.992,.562,q.f.yaw)
    }
  }
}

// Only a few pools of tungsten reach out over the pavement. The late
// produce stalls, the mural court and the observatory stay lit.
const lateStalls={'-9,6':-1,'7,-1':-1,'-11,16':1,'-1,9':-1}
function evening(p,walls) {
  const side=lateStalls[p.k+','+p.n]
  const west=p.k===6&&p.n===9
  const north=p.k===7&&p.n===10
  if(!side&&!west&&!north) return
  let best=null,priority=-Infinity
  for(const t of walls) for(const q of t.parts) {
    if(!q.f.street) continue
    let score
    if(side) {
      if(!q.goods||q.f.nx*side<.85) continue
      score=q.w+(q.front.category==='market' ? 16 : 0)
    } else {
      if(q.role!=='hall'||(west ? q.f.nx : -q.f.nz)<.8) continue
      const [x,z]=position(q,0,0)
      score=-Math.abs(west ? z-p.depth/2 : x-p.width/2)
    }
    if(score>priority) {
      priority=score
      best=q
    }
  }
  if(!best) return
  if(side) {
    const [x,z]=position(best,best.goods.x,.735)
    best.lamp=true
    p.light(x,GRADE+2.161,z,4.687,0xffaa54,.813)
  } else {
    const [x,z]=position(best,0,1.317)
    p.light(x,GRADE+2.29,z,5.38,0xffbc79,.745)
  }
}

// A district may occupy only a portion of a street wall with its own
// service stair, loading bay, garden or theatre entrance.
function available(f) {
  let spans=f.openings
  if(f.shopBlocks) for(const [l,r] of f.shopBlocks) {
    const clipped=[]
    for(const [a,b] of spans) {
      if(a<l) clipped.push([a,Math.min(l,b)])
      if(b>r) clipped.push([Math.max(r,a),b])
    }
    spans=clipped
  }
  return spans
}

export function floorplans(p) {
  const walls=[]
  // Corner grocery and slice counter on the last quiet residential block.
  const corner=p.k===-11&&p.n===16 ? ['market','pizza'] : null
  for(const m of p.masses) {
    if(!m.shop||!m.ground) continue
    const {stone,metal}=trim(m)
    const palette={stone:paint(stone,'stone'),rail:paint(metal,'iron'),
      pale:paint(mix(stone,0xffd9ab,.32),'stone'),base:paint(mix(stone,m.color,.46),'stone',.82),
      accent:paint(m.accent,'paint')}
    let best=null
    const start=walls.length
    for(const f of m.faces) {
      if(f.hidden||f.shop===false) continue
      if(!f.street) f.quiet=[]
      for(const [a,b] of available(f)) {
        const t=span(p,f,a,b,palette)
        if(!t) continue
        walls.push(t)
        if(!best||t.score>best.score) best=t
      }
    }
    for(let i=start;i<walls.length;i++) divide(p,walls[i],walls[i]===best,corner)
  }
  for(const t of walls) if(!t.f.street) {
    for(const q of t.parts) if(q.role==='light') t.f.quiet.push([q.x-q.w/2,q.x+q.w/2,q])
  }
  lease(walls,p.district,p)
  furnishings(p,walls)
  covers(p,walls)
  evening(p,walls)
  return walls
}
