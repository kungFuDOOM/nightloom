import {
  buff, chalk, clay, cream, gold, jade, mint, oxide, shade, slate,
  facing, mould, pier, rect
} from './coronet/relief.js'
import {frontage} from './market.js'
import {hall} from './coronet/hall.js'
import {lantern} from './coronet/lantern.js'
import {terraces, waterTable} from './coronet/terraces.js'

// The Coronet. The concert hall, office floors and lantern share a single
// axis. Keep the outer two metres of each terrace free for running.
const X = -152, Z = 372, street = -19.05
const tiers = [
  // width, depth, top
  [54, 44, 5],
  [47, 37, 43],
  [39, 30, 80],
  [31, 24, 185],
  [24, 18, 221],
  [17, 12, 244],
  [10, 7, 265]
].map(([w,d,top],i,data) => ({w,d,top,base:i ? data[i-1][2] : -19.28}))

const pipes = []
const brackets = []
for (const i of [4,5]) {
  const {w,d,top,base} = tiers[i]
  for (const a of [-1,1]) for (const b of [-1,1]) {
    const x=a*(w/2+.7), z=b*(d/2-.18)
    pipes.push({x,z,base,top:top+(i===4 ? 7 : 9), finish:i===4 ? buff : mint})

    // Flying buttresses have three flat landings. Underneath the lowest
    // is a clear arch over the running lane, even at a diagonal.
    const next = tiers[i+1]
    // The lower arches spring from the next set of pipes. The upper
    // ones meet the lantern itself. Socket both ends into their supports.
    const u = a*(next.w/2+(i===4 ? 1.17 : -.39))
    const v = b*(next.d/2+(i===4 ? .64 : -.35))
    const dx=x-u-a*.34, dz=z-v-b*.36, yaw=Math.atan2(-dz,dx)
    const stops=i===4 ? [0,.33,.60,1] : [0,.35,.64,1]
    for (let j=0;j<3;j++) {
      const t=(stops[j]+stops[j+1])/2
      const length=Math.hypot(dx,dz)*(stops[j+1]-stops[j])
      brackets.push({x:u+t*dx,z:v+t*dz,yaw,length,
        base:top+[6.3,5.7,4.3][j],top:top+[15.16,10.94,i===4 ? 6.06 : 7.73][j]})
    }
  }
}
const lamps = [-23,-12,12,23]

export function solids(ctx) {
  ctx.solid(X,-19.165,368,56,.23,54,{grip:false,tag:'paving'})
  const summit=tiers.at(-1).top
  ctx.solid(X-2.12,summit+.078,Z-.22,1.68,.156,2.12,{tag:'prop',grip:false})
  ctx.box(X+1.92,summit+.32,Z,1.12,.64,1.12)
  ctx.box(X+1.92,summit+2.75,Z,.37,5.5,.37)
  // The upper rails follow the coping to its outer lip. Split the
  // clearance at the walls between glass and shallow pilasters.
  const coping={tag:'parapet',grip:false}
  for (const {w,d,top,base} of tiers) {
    ctx.solid(X,(base+top)/2,Z,w+.104,top-base,d+.104)
    for (const s of [-1,1]) {
      ctx.solid(X+s*(w/2-.07),top+.13,Z,.32,.26,d+.18,coping)
      ctx.solid(X,top+.13,Z+s*(d/2-.07),w+.18,.26,.32,coping)
    }
  }
  for (const {x,z,base,top} of pipes) {
    ctx.solid(X+x,(base+top)/2,Z+z,1.4,top-base,2.12)
    ctx.box(X+x,top+2.2,Z+z,.58,4.4,.86)
  }
  for (const {x,z,base,top,length,yaw} of brackets)
    ctx.solid(X+x,(top+base)/2,Z+z,length,top-base,1.1,{yaw})
  ctx.solid(X,-13.9,348.25,18,.8,3.5)
  for (const x of lamps) ctx.box(X+x,street+2.2,344.2,.96,4.4,.96)
}

// Office storeys get broader bays above the hall and slender paired
// windows on the shaft. The lantern floors use deep green glazed tile.
const elevations = [
  // front bays, flank bays, floors, wall, pier, cornice, type
  [17,13,4, 0xc5937e,buff,clay,'deco'],
  [16,12,10,0xd7b799,cream,buff,'deco'],
  [14,10,10,0xb3988f,buff,oxide,'suite'],
  [12,10,28,0xbd9e90,cream,jade,'deco'],
  [10,8,9,0x6d8986,mint,oxide,'deco'],
  [6,4,5,0x44636b,jade,mint,'deco'],
  [4,4,5,0x354c5f,oxide,gold,'deco']
]

function shell(kit, draw, r, i) {
  const {w,d,base,top} = r
  const [front,flank,rows,color,stone,cap,type] = elevations[i]
  const head = top - [2.84,1.22,1.14,1.95,1.52,1.38,1.25][i]
  const foot = i ? base+.78 : -14.5
  for (let j=0; j<4; ++j) {
    const yaw=j*Math.PI/2
    const h=(j%2 ? w : d)/2-.1
    const x=X+Math.sin(yaw)*h, z=Z+Math.cos(yaw)*h
    const width=(j%2 ? d : w)-.2
    const seed=3791+i*951+j*137
    if (!i) {
      if (j===2) continue
      frontage(kit,{x,z,yaw,width,seed,range:230,cafe:j===1},'opera',j===0 ? 'lobby' : 'shop')
    }
    const cols=j%2 ? flank : front
    const wall={x,z,yaw,width,base:foot,top:head,type,color,seed,
      cols, rows, xFill:i>=4 ? .62 : .57, yFill:i===3 ? .8 : .67}
    if (i===3) {
      // Cooler, closer-set pairs of windows run the length of the shaft.
      const size=width/cols
      let edge=-width/2
      for (const n of [2,2,cols-8,2,2]) {
        const u=edge+size*n/2
        const dark=Math.abs(u)>1 && Math.abs(u)<width/2-2*size
        kit.wall({...wall,cols:n,width:size*n,seed:seed+Math.round(edge*11),
          x:x+u*Math.cos(yaw),z:z-u*Math.sin(yaw),
          color:dark ? 0x5d7179 : color, xFill:dark ? .72 : .52})
        edge+=size*n
      }
    } else if (i===6) kit.wall({...wall,blank:true,kind:'iron'})
    else kit.wall(wall)
  }
  draw(Infinity,b=>{
    if (i) {
      mould(b,w,d,[[base,-.04],[foot-.16,.02,slate],[foot,-.1,chalk]])
    } else {
      mould(b,w,d,[[base,-.1],[foot,-.1,shade]])
    }
    mould(b,w,d,[
      [head,-.1],[head+.39,.33,shade],[top-.3,.33,cap],[top,.09,i>=3 ? mint : buff]
    ])
    facing(b,w,d,(width,j)=>{
      if (!i && j===2) return
      const span=(width-.2)/(j%2 ? flank : front)
      for (const a of [-1,1]) {
        const x=a*((width-.2)/2-span)
        pier(b,x,foot-.1,head+.36,i>=4 ? .84 : 1,.26,stone,i>=4 ? oxide : chalk)
      }
    })
  })
  const dark = i>=4
  const tint = dark ? oxide : i===3 ? clay : chalk
  if (i) draw(145,b=>waterTable(b,r,i,foot))
  draw(314,b=>{
    // Pencil fluting. Broad piers divide the facade into groups, narrow
    // ones subdivide each group. Leave space at the top for the lamps.
    facing(b,w,d,(width,j)=>{
      if ((!i && j===2) || i>=5) return
      const cols=j%2 ? flank : front
      const span=(width-.2)/cols
      for (let k=2; k<=cols-2; ++k) {
        const x=span*(k-cols/2), aisle=Math.min(k,cols-k)
        const prominent=i===3 ? aisle===2 || aisle===4 : aisle%3===0
        const w=prominent ? .74 : .28, z=prominent ? .22 : .076
        pier(b,x,foot-.08,head+.36,w,z,stone,tint,tint,-.104,prominent ? .15 : .085)
        if (prominent)
          rect(b,x,foot+.84,z+.061,.15,head-foot-1.82,dark ? gold : chalk)
      }
    })
    mould(b,w,d,[
      [top-.46,.30],[top-.285,.45,dark ? gold : chalk],[top-.22,.21,dark ? mint : cream]
    ])
    if (i===3 || i===4) {
      const y=foot+(head-foot)*(i===3 ? 25/rows : 7/rows)
      mould(b,w,d,[[y-.52,-.03],[y-.14,.32,shade],[y+.16,.32,dark ? gold : jade],[y+.44,-.1,slate]])
    }
  })
}

export function coronet(kit) {
  const draw = (range, fn, layer) => kit.draw(range,b=>{
    b.push(X,0,Z)
    fn(b)
    b.pop()
  },layer)
  for (const [i,r] of tiers.entries()) shell(kit,draw,r,i)
  terraces(draw,tiers)
  lantern(draw,tiers,pipes,brackets)
  hall(draw,lamps)
  kit.ctx.light(X,street+3.79,348.13,7.8,0xffad6c,1.36)
  for (const s of [-1,1]) kit.ctx.light(X+6*s,street+2.54,348.5,4.16,0xffbf74,.69)
}
