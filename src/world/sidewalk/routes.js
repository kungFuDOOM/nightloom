import { Frustum, Matrix4, Sphere } from 'three'
import { annex, sidewalks, walkY } from '../street/map.js'
import { rng } from '../batch.js'
import { cast, palette, ensemble } from './wardrobe.js'
import { clamp, pi } from './pattern.js'
import { furnish } from './places.js'
import { showtime } from './showtime.js'
import { column as avenue, row as street, islandBlocks } from './island.js'

const sin=Math.sin, cos=Math.cos
const smooth=x=>(x=clamp(x),x*x*(3-2*x))
const X=(e,u,v)=>e.x+e.c*u+e.s*v
const Z=(e,u,v)=>e.z-e.s*u+e.c*v

// Work in the street's coordinates, along each row of doors and out
// toward its kerb. The back of a bus shelter is considerably nearer than
// bins and signposts. Stoop steps need the opposite kind of clearance.
function footprints(shapes){
  const result=[]
  for(const o of shapes){
    const h=.5*(o.h+Math.abs(o.slope||0)*o.d)
    if(o.y-h>walkY+1.995||o.y+h<walkY+.018)continue
    const s=Math.abs(sin(o.yaw||0)),c=Math.abs(cos(o.yaw||0))
    result.push({x:o.x,z:o.z,w:(s*o.d+c*o.w)/2,d:(c*o.d+s*o.w)/2})
  }
  return result
}

// The city's faces run along its grid. A map's own may face any way (free).
function margin(e,props){
  const c=e.c=e.free?cos(e.yaw):Math.round(cos(e.yaw)),s=e.s=e.free?sin(e.yaw):Math.round(sin(e.yaw))
  e.obstacles=[]
  for(const o of props){
    const v=s*(o.x-e.x)+c*(o.z-e.z), r=e.free?Math.abs(s)*o.w+Math.abs(c)*o.d:c?o.d:o.w
    if(v+r<.22||v-r>(e.island?4.97:3.91))continue
    const u=c*(o.x-e.x)-s*(o.z-e.z),w=e.free?Math.abs(c)*o.w+Math.abs(s)*o.d:c?o.w:o.d
    if(Math.abs(u)>e.length/2+w)continue
    e.obstacles.push({u,w,min:v-r,max:v+r})
  }
  for(const u of e.trees)e.obstacles.push({u,w:.96,min:2.231,max:4})
}

function bounds(e,u){
  let low=e.island?.874:.675, high=e.island?4.336:3.355
  // A map's pavement may be narrower than the city's.
  if(e.room!==undefined)high=Math.min(high,e.room)
  for(const o of e.obstacles){
    const space=Math.max(0,Math.abs(o.u-u)-o.w-.57)
    if(space>5.6)continue
    const fall=.365*space*(.48+.52*smooth(space/1.36))
    if(o.min<(e.island?1.5:.65))low=Math.max(low,o.max+.434-fall)
    else high=Math.min(high,o.min-.451+fall)
  }
  // A handful of shop steps face the rear screen of a bus shelter.
  // Share the remaining width equally through this single-file stretch.
  if(high<low)high=low=.5*(high+low)
  return [low,high]
}

const step=7
function loop(edges,sign,seed){
  // Store lengths on the curved walk itself. Turning a corner or passing
  // a stoop does not change the distance planted shoes should travel.
  const subdivision=.43
  // Each edge shares its endpoints with the eight interior corner samples.
  // An inner corner of a map's block (turn) is cut straight, without them.
  const samples=edges.reduce((n,e)=>n+Math.ceil(e.length/subdivision)+(e.turn<=0?1:9),0)
  const pts=new Float32Array(samples*step)
  let lastX,lastZ,cursor=0,length=0,clearance=1
  function add(e,u,v,inside,outside){
    const x=X(e,u,v),z=Z(e,u,v)
    if(cursor)length+=Math.hypot(x-lastX,z-lastZ)
    pts[cursor]=length
    pts[cursor+1]=x
    pts[cursor+2]=z
    pts[cursor+5]=inside
    pts[cursor+6]=outside
    cursor+=step
    lastX=x
    lastZ=z
  }
  const island=edges[0].island
  const inner=island?1.345:1.091,outer=island?2.431:1.914,limit=outer+.049
  const middleLine=island?2.067:1.577
  const r=sign<0?inner:sign>0?outer:middleLine-.039
  const corners=edges.map((e,i)=>{
    const next=edges[(i+1)%edges.length]
    const [a,b]=bounds(e,e.length/2),[c,d]=bounds(next,-next.length/2)
    return clamp(r,Math.max(a,c),Math.min(b,d,limit))
  })
  for(const [i,e] of edges.entries()){
    const end=e.length/2,n=Math.ceil(e.length/subdivision)
    const entering=corners[(i+edges.length-1)%edges.length],leaving=corners[i]
    for(let j=0;j<=n;j++){
      const u=j*e.length/n-end, remain=end-Math.abs(u)
      const [low,high]=bounds(e,u)
      clearance=Math.min(clearance,Math.min(high,remain<1.5?limit-.003:high)-low)
      const gap=Math.min(island?.581:.478,(high-low)*.5)
      const drift=.114*sin(seed+u*.336)+.072*sin(seed*4.13-u*.71)
      const middle=clamp(middleLine+drift,low+gap,high-gap)
      const desired=middle+gap*sign
      const corner=u<0?entering:leaving
      const v=clamp(corner+(desired-corner)*smooth(remain*.51),low,high)
      add(e,u,v,Math.min(0,low-v),Math.max(0,Math.min(high,remain<1.3?limit-.009:high)-v))
    }
    // Round each corner; a map's faces may meet at other angles (turn),
    // and an inner corner is cut straight.
    for(let j=1;j<9&&!(e.turn<=0);j++){
      const a=e.turn===undefined?j*pi/18:j*e.turn/9
      add(e,end+leaving*sin(a),leaving*cos(a),(island?.874:.719)-leaving,limit+.005-leaving)
    }
  }
  length+=Math.hypot(pts[1]-lastX,pts[2]-lastZ)
  const len=pts.length
  for(let i=0;i<len;i+=step){
    const next=(i+step)%len, prev=(i+len-step)%len
    const x=pts[next+1]-pts[prev+1], z=pts[next+2]-pts[prev+2],r=1/Math.hypot(x,z)
    pts[i+3]=-z*r
    pts[i+4]=x*r
  }
  return {path:pts,length,clearance}
}

function place(a,t){
  const {path,length}=a.route
  const distance=t*a.speed+a.offset+.739*sin(a.seed+t*.173)+.46*sin(a.seed*2+t*.131)
  a.phase=distance/(a.stride*a.scale)+a.seed
  a.phase-=Math.floor(a.phase)
  let target=distance%length
  if(target<0)target+=length
  if(a.dir<0)target=length-target
  if(target>=length)target-=length
  let start=0,end=path.length/step
  while(end-start>1){
    const mid=(start+end)>>1
    if(path[mid*step]<=target)start=mid
    else end=mid
  }
  const k=start*step, m=end*step%path.length
  const f=(target-path[k])/((m===0?length:path[m])-path[k]),g=1-f
  a.x=g*path[k+1]+f*path[m+1]
  a.z=g*path[k+2]+f*path[m+2]
  a.nx=g*path[k+3]+f*path[m+3]
  a.nz=g*path[k+4]+f*path[m+4]
  a.yaw=Math.atan2(a.nz*a.dir,-a.nx*a.dir)
  a.inner=g*path[k+5]+f*path[m+5]
  a.outer=g*path[k+6]+f*path[m+6]
}

function stepAside(a,shift){
  const delta=shift-a.shift
  a.x+=a.nx*delta
  a.z+=a.nz*delta
  a.aside=shift*a.dir
  a.shift=shift
  if(a.route)a.yaw-=delta*a.turn
}

// A low pass catches a few eyes. A raised chin lingers for a beat,
// even when the player has already crossed above the doorway.
function notice(a,dx,dz,h,dt,reset){
  let target=0
  if(h>1.84&&h<8.9&&Math.abs(dx)<6.46&&Math.abs(dz)<6.46){
    const d=Math.hypot(dx,dz),s=sin(a.yaw),c=cos(a.yaw)
    const ahead=dx*s+dz*c
    target=smooth((h-1.84)*.68)*smooth((8.9-h)*.44)*smooth((6.46-d)*.56)*smooth((ahead+1.36)*.62)
    if(target>0){
      const yaw=clamp(Math.atan2(dx*c-dz*s,Math.max(.95,ahead)),-.916,.916)
      const up=Math.min(.68,.737*Math.atan2(h-.93,Math.max(.53,d)))
      const turn=reset||!a.notice?1:1-Math.exp(-dt*10.31)
      a.lookSide+=turn*(yaw-a.lookSide)
      a.lookHeight+=turn*(up-a.lookHeight)
    }
  }
  if(!a.notice&&!target)return
  a.notice+=(target-a.notice)*(reset?1:1-Math.exp(-dt*(target>a.notice?7.53:3.61)))
  if(a.notice<.002)a.notice=0
}

function mingle(a,player,dt,reset,nearby){
  const dx=player.x-a.x,dz=player.z-a.z,h=player.y-a.y
  a.aside=0
  a.glance=0
  if(reset||a.lastFrame===undefined)a.yield=0
  if(a.curious)notice(a,dx,dz,h,dt,reset)
  if(Math.abs(dx)>3.3||Math.abs(dz)>3.3||h>2.16||h< -1.61){
    a.yield=0
    return
  }
  a.unshiftedX=a.x
  a.unshiftedZ=a.z
  a.shift=0
  nearby.push(a)
  const d=Math.hypot(dx,dz),side=dx*cos(a.yaw)-dz*sin(a.yaw)
  const level=smooth((2.16-h)*1.24)*smooth((1.61+h)*1.57)
  a.glance=clamp(side,-1,1)*.56*smooth((3.16-d)*.67)*level
  if(!a.route&&!a.anchor)return
  const across=dx*a.nx+dz*a.nz,along=dx*a.nz-dz*a.nx
  if(!a.yield){
    const left=across-a.inner,right=a.outer-across
    a.yield=across>0?left<.693&&right>left?1:-1:right<.693&&left>right?-1:1
  }
  const desire=clamp(.87+a.yield*across,0,1.31)*smooth((2.31-Math.abs(along))*.631)
  a.turn=.28*clamp(along,-1,1)
  const approach=level*smooth((3.23-d)*.986)
  stepAside(a,approach*clamp(desire*a.yield,a.inner,a.outer))
}

// Passing the player can put both directions of traffic in the same
// lane. Give the next person room first on the side away from the
// player, then share any remaining squeeze through the doorway.
const spacing=along=>.704*smooth((1.63-along)*.83)
function giveRoom(nearby,player){
  // A newcomer can meet an oncoming walker right beside a curbside
  // conversation. Count the space still free after the couple sidestep.
  if(nearby.length>2&&nearby.some(a=>a.arriving)){
    for(const b of nearby){
      if(!b.anchor)continue
      for(const a of nearby){
        if(!a.route||Math.abs(a.y-b.y)>.5)continue
        const dx=b.x-a.unshiftedX,dz=b.z-a.unshiftedZ
        const room=spacing(Math.abs(dx*a.nz-dz*a.nx))
        if(!room)continue
        const across=dx*a.nx+dz*a.nz
        if(across>0)a.outer=Math.min(a.outer,Math.max(0,across-room))
        else a.inner=Math.max(a.inner,Math.min(0,across+room))
        if(a.shift>a.outer||a.shift<a.inner)stepAside(a,clamp(a.shift,a.inner,a.outer))
      }
    }
  }
  for(let i=0;i<nearby.length;i++){
    const a=nearby[i]
    if(!a.route)continue
    for(let j=0;j<nearby.length;j++){
      const b=nearby[j]
      if((b.route&&j<=i)||Math.abs(a.y-b.y)>.5)continue
      const dx=b.x-a.x,dz=b.z-a.z
      const along=Math.abs(dx*a.nz-dz*a.nx)
      if(along>1.63)continue
      const bx=b.unshiftedX-a.unshiftedX,bz=b.unshiftedZ-a.unshiftedZ
      const sign=bx*a.nx+bz*a.nz<0?-1:1
      const gap=sign*(dx*a.nx+dz*a.nz)
      const need=spacing(along)-gap
      if(need<=0)continue
      const alignment=b.route?sign*(b.nx*a.nx+b.nz*a.nz):0
      const roomA=sign>0?a.shift-a.inner:a.outer-a.shift
      const roomB=Math.abs(alignment)<.62?0:alignment>0?
        alignment*(b.outer-b.shift):-alignment*(b.shift-b.inner)
      const x=player.x-a.unshiftedX-.5*bx,z=player.z-a.unshiftedZ-.5*bz
      const share=smooth(.5+sign*(x*a.nx+z*a.nz))
      const push=Math.min(roomA,Math.max(need-roomB,need*share))
      if(push>0)stepAside(a,a.shift-sign*push)
      if(roomB>0&&need>push)stepAside(b,b.shift+Math.min(roomB,need-push)/alignment)
    }
  }
}

// The camera can pass behind a waiting passenger in a narrow street.
// Keep the silhouette of the player readable through that brief crossing.
function visibility(a,eye,player){
  const x=a.x-eye.x,z=a.z-eye.z
  const ground=a.y-eye.y
  const top=ground+(a.seatHeight??0)+(a.seatHeight===undefined?1.79:.952)*a.scale
  const near=x*x+z*z+Math.max(0,ground,-top)**2
  const u=player.x-eye.x,v=player.z-eye.z,len2=u*u+v*v
  const overlap=(x-u)**2+(z-v)**2+Math.max(0,Math.abs(player.y-a.y)-1.027)**2
  const crowded=overlap<.412
  if(!crowded&&near>1.2&&near>len2+3.6)return 1
  // Guests in a queue can't take a full sidestep. Clear their shoulders
  // a little earlier when the player cuts straight through the line.
  const space=!crowded?1:a.audience?smooth((Math.sqrt(overlap)-.372)*3.75):
    smooth((Math.sqrt(overlap)-.158)*2.16)
  const camera=Math.min(space,smooth((Math.sqrt(near)-.34)*3.42))
  if(!camera||len2<.16||len2>14*14)return camera
  const t=(x*u+z*v)/len2
  if(t<=0||t>=1.12)return camera
  const y=(player.y-eye.y)*t
  const vertical=Math.max(0,ground-y-1.505*t,y+.316*t-top)
  const d2=(x-u*t)**2+(z-v*t)**2+vertical**2
  if(d2>.43)return camera
  const clear=smooth((Math.sqrt(d2)-.116)*2.38)
  return Math.min(camera,1-.918*(1-clear)*smooth((1.06-t)*7.5))
}

function block(edges,random,k,j,skip){
  const people=[]
  const next=()=>Math.floor(random()*4)
  function build(design,role,x,z,yaw,side=1,tint){
    const scale=cast[design].height*(.974+.049*random())
    const phase=random(),seed=random()*16,dye=next()
    const a={design,role,x,y:walkY,z,yaw,scale,side,phase,seed,
      dyes:palette(design,tint??dye),yield:0,aside:0,glance:0,distance:0}
    a.curious=a.seed%1<.42&&['walk','wait','talk','sit','cafe'].includes(role)
    a.notice=a.lookSide=a.lookHeight=0
    people.push(a)
    return a
  }
  if(skip)return {people,build}
  const island=edges[0].island,own=edges[0].crowd
  const busy=own!==undefined?edges[0].busy:island?j>1&&k>=5&&k<=9:Math.abs(k)<=1&&j<=1
  const wave=random()*6.28
  const inner=loop(edges,-1,wave)
  const two=inner.clearance>.749
  const extended=edges[0].borough
  const waterfront=j<8&&k<-4
  const towers=j>=8&&k>=-2&&k<=4
  const arts=j>=8&&k>4
  const crowd=own??(island?(busy?22:j<=1?17:k>=10?19:15):extended?(towers?13:waterfront?6:arts?9:10):busy?11:6)
  const n=crowd+Math.floor(random()*5)
  const set=own!==undefined?edges[0].cast.slice():island?
    (j<=1?[0,1,2,3,5,6,7,9,10,11,13,17,18,21,23,24,25,28,31,31,33]:
     k>=10?[0,1,2,4,5,7,8,10,12,13,17,18,21,23,24,25,28,29,29,30,32,33]:
     [0,1,2,4,5,7,8,9,11,12,13,17,18,23,24,25,28,28,29,30,32,33]):
    !extended?Array.from({length:14},(_,i)=>i):
    waterfront?[3,6,9,11,23,1,10,18,21,2,4,17,7]:
    towers?[0,1,2,4,5,7,8,11,12,13,17,18,23,3,21,9]:
    arts?[1,2,3,6,7,9,10,11,12,13,17,18,21,23]:
    [0,1,2,3,4,5,6,7,8,9,10,11,12,13,17,18,21,23]
  for(let i=set.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1)),c=set[i]
    set[i]=set[j]
    set[j]=c
  }
  let cursor=0
  for(const lane of two?[-1,1]:[0]){
    const route=lane===-1?inner:loop(edges,lane,wave+random()*.17)
    const dir=lane||((k+j)%2?1:-1)
    const speed=(busy&&island?1.241:1.133)+random()*.302
    const walkers=two?Math.round(n*.5+lane*.13):n
    const interval=route.length/walkers
    const offset=route.length*random()
    const jitter=Math.min(.42,.5-1.714/interval)
    for(let i=0;i<walkers;i++){
      const design=set[cursor++%set.length], a=build(design,'walk',0,0,0)
      a.dir=dir
      a.speed=speed
      a.route=route
      a.offset=offset+interval*(i+(2*jitter*random()-jitter))
      a.stride=1.194+.133*random()+.21*(speed-1.13)
    }
  }
  function anchor(e,u,v,yaw,design,role,side) {
    const a=build(design,role,X(e,u,v),Z(e,u,v),e.yaw+yaw,side)
    if(role==='sit'){
      a.seatHeight=.618
      return
    }
    a.anchor={x:a.x,z:a.z}
    a.dir=1
    a.nx=e.c
    a.nz=-e.s
    function room(direction){
      if(role==='talk'&&direction===side)return 0
      let step=0
      while(step<.88&&clear(e,u+direction*(step+.11),v,.459))step+=.11
      return step*direction
    }
    a.inner=room(-1)
    a.outer=room(1)
  }
  function clear(e,u,v,r){
    return e.obstacles.every(o=>Math.abs(u-o.u)>o.w+r||v<o.min-r||v>o.max+r)
  }
  const pairs=busy?1:random()>(towers?.384:.58)?1:0
  for(let i=0;i<pairs;i++){
    const e=edges[next()%edges.length]
    const end=random()>.5?1:-1
    const v=island?3.932:3.103
    for(const u of [22.34,8.09,18.72,2.853,25.63,31.57]){
      if(u>e.length*.5-.81||!clear(e,u*end,v,1.34)||bounds(e,u*end)[0]>.943)continue
      anchor(e,u*end-.581,v-.007,1.865,[9,11,0,4][next()],'talk',1)
      anchor(e,u*end+.623,v+.014,-1.891,[8,13,1,7][next()],'talk',-1)
      break
    }
  }
  for(const e of edges){
    if(!e.shelter)continue
    const side=e.face==='E'?1:-1
    const seated=extended?[20,2,14,6,17,23][Math.floor(random()*6)]:busy||random()>.45?14:[2,6,11][Math.floor(random()*3)]
    anchor(e,15+.466*side,2.383,.082*side,seated,'sit',side)
    if(clear(e,12.492,2.969,.469))anchor(e,12.492,2.969,-.366,[2,3,5,12][next()],'wait',-1)
    if((busy||random()>.56)&&clear(e,17.521,3.06,.56)){
      anchor(e,17.521,3.06,.232,[9,8,10,11][next()],'wait',1)
    }
  }
  return {people,build}
}

// Every prop and bench belongs to a block. Index them once. Only blocks
// in and around the camera need the finer offset curves and walking cast.
const column=x=>Math.floor((x+29)/82)
const row=z=>Math.max(-1,Math.floor((z+39)/74))
const key=(k,j,island=false)=>j*64+k+(island?2048:0)
function districts(ctx,players){
  const grid=new Map()
  const expanded=ctx.borough===true,crossing=ctx.crossing===true
  function cell(k,j,island){
    const id=key(k,j,island)
    if(!grid.has(id))grid.set(id,{props:[],carts:[],benches:[],cafe:[],park:[],platform:[]})
    return grid.get(id)
  }
  for(const e of sidewalks(expanded))cell(e.k,e.j)[e.face]=e
  if(crossing)islandBlocks(cell)
  // The raised park has no kerbs of its own. Its rooms only hold the
  // people placed there by the park plan.
  const {park}=annex
  if(expanded)for(let k=park.west;k<=park.east;k++)for(let j=park.north;j<=park.south;j++){
    const g=cell(k,j),x=82*k+12,z=74*j-2
    const face=(x,z,yaw,length)=>({x,z,yaw,length,k,j,outer:true,borough:true,trees:[]})
    g.S=face(x,z+27,0,56)
    g.E=face(x+28,z,Math.PI*.5,54)
    g.N=face(x,z-27,Math.PI,56)
    g.W=face(x-28,z,-Math.PI*.5,54)
    g.skip=true
  }
  for(const g of grid.values()){
    g.sphere=new Sphere()
    const pier=g.S.island&&g.S.j===-1
    g.sphere.center.set(g.S.x,walkY+.907,pier?-644:g.E.z)
    g.sphere.radius=pier?81:g.S.island?67.5:46.7
  }
  for(const o of footprints(ctx.shapes??[])){
    const island=crossing&&o.z< -340
    if(!island&&o.z+o.d< -119)continue
    const index=island?avenue:column
    const left=index(o.x-o.w),right=index(o.x+o.w)
    const top=island?street(o.z+o.d):row(o.z-o.d)
    const bottom=island?street(o.z-o.d):row(o.z+o.d)
    for(let i=left;i<=right;i++)for(let j=top;j<=bottom;j++)grid.get(key(i,j,island))?.props.push(o)
  }
  const district=(x,z)=>z< -340?grid.get(key(avenue(x),street(z),true)):grid.get(key(column(x),row(z)))
  for(const type of ['carts','benches','cafe'])for(const seat of ctx[type]??[]){
    const [x,,z,yaw]=seat,g=district(x,z)
    if(!g)continue
    g[type].push(seat)
    if(type==='benches'){
      g.props.push({x:x+.299*sin(yaw),z:z+.299*cos(yaw),w:.428,d:.428})
    }else if(type==='cafe')g.props.push({x,z,w:.389,d:.389})
  }
  if(expanded)for(const pose of ctx.parkLife??[]){
    const [x,z]=pose.loop?.[0]??[pose.x,pose.z]
    const g=district(x,z)
    if(!g)continue
    g.park.push(players?.get(pose)??pose)
    if(g.S.island&&!pose.loop){
      const line=pose.role==='line'?(pose.count-1)*.485:0
      const w=.415+Math.abs(cos(pose.yaw||0))*line
      const d=.415+Math.abs(sin(pose.yaw||0))*line
      g.props.push({x,z,w,d})
    }
  }
  if(expanded)for(const p of ctx.platformLife??[])district(p.x,p.z)?.platform.push(p)
  return grid
}

function populate(g,crossing) {
  const {k,j}=g.S,edges=g.edges??[g.S,g.E,g.N,g.W]
  for(const e of edges)margin(e,g.props)
  const show=showtime(g)
  const {people,build}=block(edges,rng((g.S.island?842298:40073)+k*10935+j*241),k,j,g.skip)
  furnish(g,build)
  show?.(people,build,crossing)
  ensemble(people,crossing)
  for(const e of edges)e.obstacles=null
  return people
}

// A map with blocks of its own (ctx.mapBlocks) hands over those near a
// point in place of the city's grid: {near(x, z, reach)}, each block a
// cell as districts() makes them, with its faces in order round it (edges).
export function routes(ctx,players,outside) {
  const map=ctx.mapBlocks,grid=map?null:districts(ctx,players),resident=new Set()
  const guests=ctx.sidewalkGuests??=[],visitors=[],nearby=[]
  const frustum=new Frustum(),matrix=new Matrix4(),person=new Sphere(),list=[]
  const most=ctx.low?91:128
  let max=most,far=max*max
  const trail=new Sphere(undefined,5.31)
  const sun=ctx.u?.sun?.value
  let frame=0
  person.radius=1.21
  // One block in view: its people placed, and those in sight listed.
  function stroll(g,t,dt,pos,player,reset,sunset){
    if(!g.people){
      g.people=populate(g,ctx.crossing===true)
      resident.add(g)
    }
    g.frame=frame
    nearby.length=0
    for(const a of g.people){
      if(a.route)place(a,t)
      else if(a.anchor){a.x=a.anchor.x;a.z=a.anchor.z}
      mingle(a,player,dt,reset||a.lastFrame!==frame-1,nearby)
      a.lastFrame=frame
    }
    if(nearby.length>1)giveRoom(nearby,player)
    for(const a of g.people){
      person.center.set(a.x,a.y+.9,a.z)
      a.distance=person.center.distanceToSquared(pos)
      if(a.distance>far)continue
      if(frustum.intersectsSphere(person)){
        a.coverage=visibility(a,pos,player)*smooth((far-a.distance)/(far*.247))
        if(a.coverage>.001)list.push(a)
      }else if(sunset&&a.distance<73**2){
        // The walker can leave the shot several strides ahead of their
        // long shadow. Keep just the moving ground silhouette then.
        trail.center.set(a.x-4.17*sun.x,a.y,a.z-4.17*sun.z)
        if(!frustum.intersectsSphere(trail))continue
        a.coverage=visibility(a,pos,player)
        if(a.coverage>.001)outside.push(a)
      }
    }
  }
  return (t,dt,camera,player)=>{
    // The quality setting shortens how far away people walk.
    max=most*(ctx.quality?.crowd??1)
    far=max*max
    frame++
    list.length=0
    if(outside)outside.length=0
    const sunset=outside&&sun&&(ctx.u.night?.value??0)<.995
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const pos=camera.position,reset=t===0||dt===0
    if(map)for(const g of map.near(pos.x,pos.z,max)){
      if(g.sphere.center.distanceToSquared(pos)>(max+g.sphere.radius)**2||!frustum.intersectsSphere(g.sphere))continue
      stroll(g,t,dt,pos,player,reset,sunset)
    }
    else{
      const island=ctx.crossing===true&&pos.z< -340
      const reach=max+(island?(pos.z> -861?81:68):47),index=island?avenue:column
      const left=index(pos.x-reach),right=index(pos.x+reach)
      const top=island?street(pos.z+reach):row(pos.z-reach)
      const bottom=island?street(pos.z-reach):row(pos.z+reach)
      for(let i=left;i<=right;i++)for(let j=top;j<=bottom;j++){
        const g=grid.get(key(i,j,island))
        if(!g||g.sphere.center.distanceToSquared(pos)>reach**2||!frustum.intersectsSphere(g.sphere))continue
        stroll(g,t,dt,pos,player,reset,sunset)
      }
    }
    if(resident.size>(ctx.low?20:32)){
      for(const g of resident)if(g.frame<frame-1){
        g.people=null
        resident.delete(g)
      }
    }
    if(guests.length){
      visitors.length=0
      for(const visit of guests)visit(t,dt,camera,player,visitors)
      person.radius=1.41
      for(const a of visitors){
        person.center.set(a.x,a.y+.9,a.z)
        a.distance=person.center.distanceToSquared(pos)
        if(a.distance>far||!frustum.intersectsSphere(person))continue
        a.coverage=visibility(a,pos,player)*(a.alpha??1)*smooth((far-a.distance)/(far*.247))
        if(a.coverage>.001)list.push(a)
      }
      person.radius=1.21
    }
    return list.sort((a,b)=>a.distance-b.distance)
  }
}
