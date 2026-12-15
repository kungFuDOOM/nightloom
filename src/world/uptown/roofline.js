import {rng} from '../batch.js'
import {choose,palette,lid,ink,iron} from './roofline/metal.js'
import {cistern,chimney,northlights} from './roofline/foundry.js'
import {stair,lantern,glasshouse} from './roofline/houses.js'
import {mast,lift,pots,pipes,plant} from './roofline/machines.js'
import {supper,washday,umbrella,orchard} from './roofline/terraces.js'
import {recital,cinema} from './roofline/gatherings.js'
import {pigeonLoft,potting,uplink} from './roofline/shelters.js'
import {wharf} from './roofline/wharf.js'
import {dockWorks} from './roofline/iceworks.js'

// Uses tied to individual parcels, in plan coordinates.
const addresses=new Map([
  ['-254,86',[pigeonLoft,washday]],
  ['277,-98',[potting,orchard]],
  ['-138.5,457.5',[recital,stair]],
  ['1.5,501',[cinema,stair]],
  ['340,428',[uplink,lift,plant]],
  ['-221,57',[northlights,cistern]],
  ['325,308.5',[mast,plant]],
  ['-86,532',[glasshouse,umbrella]],
  ['-301.5,297.5',[lift,plant]],
  ['-160.5,428',[glasshouse,orchard]]
])

// Roof uses follow the buildings beneath them. Pair the big silhouettes
// with one smaller cluster and leave a path to the street-facing ledge.
function uses(r,u) {
  const program=addresses.get(r.x+','+r.z)
  if(program)return program
  const home=r.type==='home', mill=r.type==='mill'
  if(r.district==='docks') {
    if(mill) return choose(u,[
      [chimney,northlights],[cistern,plant],[northlights,pipes,pots],
      [cistern,northlights],[northlights,stair],[chimney,plant,pipes]
    ])
    if(home) return choose(u,[[stair,washday],[cistern,pots],[stair,pots,pipes],[washday,plant]])
    return choose(u,[[stair,mast],[lift,pipes],[cistern,plant],[glasshouse,pots]])
  }
  if(r.district==='opera') {
    if(mill) return choose(u,[[glasshouse,plant],[northlights,pots],[cistern,northlights]])
    if(home) return choose(u,[[stair,orchard],[glasshouse,pots],[stair,washday]])
    if(r.type==='suite') return choose(u,[[supper,orchard],[lantern,pots],[glasshouse,orchard],[stair,umbrella]])
    return choose(u,[[lantern,orchard],[lift,plant],[lantern,plant],[lantern,stair],[glasshouse,mast]])
  }
  if(r.district==='parade') {
    if(home) return choose(u,[[stair,washday],[cistern,pipes],[stair,umbrella],[orchard,stair]])
    if(mill) return choose(u,[[northlights,supper],[cistern,stair],[stair,plant,pots]])
    return choose(u,[[supper,umbrella],[supper,orchard],[mast,stair],[lift,umbrella],[glasshouse,plant]])
  }
  if(r.district==='exchange') {
    if(home||mill) return choose(u,[[stair,pipes,plant],[cistern,plant],[northlights,plant],[stair,orchard]])
    if(r.type==='suite') return choose(u,[[glasshouse,orchard],[supper,plant],[stair,umbrella]])
    return choose(u,[[mast,plant],[lift,plant],[mast,lift],[lift,pipes,plant],[glasshouse,plant]])
  }
  if(home) return choose(u,[[stair,washday],[glasshouse,orchard],[stair,orchard],[cistern,pots],[washday,orchard]])
  if(mill) return choose(u,[[northlights,plant],[stair,cistern],[northlights,orchard]])
  return choose(u,[[lantern,orchard],[glasshouse,orchard],[supper,umbrella],[stair,plant],[lift,orchard]])
}

// Width, depth and a little space for overhanging eaves.
function size(fn,u) {
  const a=u(),b=u()
  switch(fn){
    case cistern: return [5.1+1.42*a,5.1+1.42*a,.16]
    case chimney: return [3.24+a,3.24+a,.18]
    case northlights: return [7.41+6.54*a, b<.49?4.61:7.33,.18]
    case stair: return [4.83+2.06*a,3.41+1.21*b,.58]
    case lantern: return [6+2.51*a,6+2.51*a,.15]
    case glasshouse: return [6.36+4.06*a,4.08+2.41*b,.18]
    case mast: return [3.28+1.72*a,3.28+1.72*a,.18]
    case lift: return [6.76+3.17*a,3.96+2.88*b,.18]
    case pots: return [1.74+a,.84,.16]
    case pipes: return [3.16+3.04*a,1.81,.16]
    case plant: return [3.29+2.46*a,1.87+.85*b,.14]
    case supper: return [7.15+2.92*a,4.85+1.26*b,1.09]
    case orchard: return [3.76+2.48*a,1.74,.36]
    case washday: return [6.5+3.29*a,1.51,.18]
    case umbrella: return [3.8+a,3.8+a,.11]
    case recital: return [8.8,5.65,.1]
    case cinema: return [9.6,9.58,.1]
    case pigeonLoft: return [4.62,2.68,.63]
    case uplink: return [6.28,6.28,.1]
    case potting: return [6.556,3.82,.1]
  }
}

// Draw one roof as four ranges. Only the fine fastenings, scratches,
// seams and other narrow pen marks are allowed to disappear up close.
const ranges=[Infinity,234,127,78]

// Follow the roof's service runs. Metal conduit returns to the switchgear,
// and the worn square pads outside a door lead toward the laundry or garden.
function connections(layers,placed,r) {
  const power=placed.filter(o=>[mast,plant,uplink,lift,chimney].includes(o.fn))
  const stairs=placed.find(o=>o.fn===stair)
  const work=placed.find(o=>[orchard,washday,potting].includes(o.fn))
  const add=(i,draw)=>layers[i].push({x:0,z:0,yaw:0,draw})
  for(let j=1;j<power.length;j++){
    const a=power[j-1], c=power[j]
    const joint=[a.x,.073,c.z]
    add(1,b=>{
      b.rod([a.x,.073,a.z],joint,.074,iron,4,.074,false)
      b.rod(joint,[c.x,.073,c.z],.074,iron,4,.074,false)
      lid(b,a.x,.027,c.z,.32,.32,ink)
      b.box(a.x,.079,c.z,.214,.174,.212,iron)
    })
    add(3,b=>{
      for(const q of [.25,.5,.75]){
        const x=a.x+q*(c.x-a.x),z=a.z+q*(c.z-a.z)
        if(Math.abs(c.z-a.z)>6)lid(b,a.x,.152,z,.186,.074,iron)
        if(Math.abs(c.x-a.x)>6)lid(b,x,.152,c.z,.074,.186,iron)
      }
    })
  }
  if(!stairs||!work||r.seed%3===1)return
  const {nx,nz,w,d,x,z}=stairs
  const side=nx?d:w, depth=nx?w:d
  const a=x+nx*(depth*.5+1.24)+nz*(1.09-.5*side)
  const c=z+nz*(depth*.5+1.24)-nx*(1.09-.5*side)
  add(2,b=>{
    const rubber={kind:'tar',color:0x484052}
    function run(x,z,dx,dz) {
      const n=Math.floor(Math.hypot(dx,dz)/1.048)
      for(let i=0;i<n;i++)lid(b,x+dx*i/n,.022,z+dz*i/n,.967,.944,rubber)
    }
    const q=nx?work.x:a,s=nx?c:work.z
    run(a,c,q-a,s-c)
    run(q,s,work.x-q,work.z-s)
  })
}

function furnish(kit,r) {
  const u=rng(r.seed^0x75eb90), p=palette(r,u)
  const layers=ranges.map(()=>[])
  const placed=[]
  const inset=dir=>r.board===dir ? 4.58:3.08
  const l=r.x-r.w*.5+inset('-x'),right=r.x+r.w*.5-inset('+x')
  const k=r.z-r.d*.5+inset('-z'),front=r.z+r.d*.5-inset('+z')
  const cx=(l+right)*.5,cz=(k+front)*.5
  const long=right-l<front-k, side=u()<.5 ? 1:-1, end=u()<.5 ? 1:-1
  const program=uses(r,u)

  function place(fn) {
    const [width,depth,margin]=size(fn,u)
    const ordinal=placed.length
    const along=ordinal&&u()<.41 ? !long:long
    for(let i=0;i<14;i++){
      const spin=i%2 ? !along:along
      const ax=spin?depth:width,az=spin?width:depth
      const a=Math.min(ax,right-l-2*margin),c=Math.min(az,front-k-2*margin)
      if(a<ax*.76||c<az*.76)continue
      const sx=.5*(right-l-a)-margin,sz=.5*(front-k-c)-margin
      const x=cx+side*(ordinal===1||i%4>=2?-1:1)*sx*(.45+.55*u())
      const z=cz+end*(ordinal===1||ordinal===2&&i%4<2?-1:1)*sz*(.32+.68*u())
      if(placed.some(o=>Math.abs(x-o.x)<(a+o.w)*.5+1.5 && Math.abs(z-o.z)<(c+o.d)*.5+1.5))continue
      const nx=spin?(x>cx?-1:1):0,nz=spin?0:(z>cz?-1:1)
      const yaw=Math.atan2(nx,nz)
      const add=i=>draw=>layers[i].push({x,z,yaw,draw})
      const solid=(dx,dz,w,d,top,base=0,radius=0,tag='building')=>{
        const grip=top>.6 && Math.min(w,d)>.27 && tag!=='prop'
        kit.ctx.solid(x+dx*nz+dz*nx,r.top+(base+top)*.5,z+dz*nz-dx*nx,
          spin?d:w,top-base,spin?w:d,{r:radius,grip,tag})
      }
      const light=(dx,y,dz,radius,tint,gain)=>{
        kit.ctx.light?.(x+dx*nz+dz*nx,r.top+y,z+dz*nz-dx*nx,radius,tint,gain)
      }
      const contact=(dx,y,dz,a,c,density,angle=0)=>{
        kit.ctx.contact?.(x+dx*nz+dz*nx,r.top+y,z+dz*nz-dx*nx,a,c,density,yaw+angle)
      }
      placed.push({fn,x,z,nx,nz,w:a,d:c})
      fn({sky:add(0),mid:add(1),near:add(2),fine:add(3),solid,light,contact,r,p,
        w:spin?c:a,d:spin?a:c,u:rng(r.seed*139+ordinal*2801)})
      return true
    }
    return false
  }
  for(const fn of program) place(fn)
  if(placed.length<2) place(choose(u,[pots,pipes,plant]))
  if(!placed.length) place(pots)
  connections(layers,placed,r)
  if(r.z===-97&&(r.x===-216||r.x===-246))dockWorks(kit,r)
  const deck=wharf(r)
  if(deck) for(const i of [1,2,3])layers[i].push({x:0,z:0,yaw:0,draw:b=>deck(b,i)})
  for(let i=0;i<layers.length;i++) {
    if(!layers[i].length) continue
    kit.draw(ranges[i],b=>{
      for(const {x,z,yaw,draw} of layers[i]){
        b.push(x,r.top,z,yaw)
        draw(b)
        b.pop()
      }
    })
  }
}

export function roofline(kit) {
  for(const r of kit.lots){
    if(r.free && !r.low && r.top<=180) furnish(kit,r)
    if(r.free)continue
    const deck=wharf(r)
    if(deck)for(const i of [1,2,3])kit.draw(ranges[i],b=>{
      b.push(0,r.top,0)
      deck(b,i)
      b.pop()
    })
  }
}
