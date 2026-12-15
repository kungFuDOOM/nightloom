import {rng} from '../batch.js'
import {court,skySills} from './belts/court.js'

function dye(h,v) {
  return [(h>>16)*v/255,((h>>8)&255)*v/255,(h&255)*v/255]
}
const stone = (c,v=1) => ({kind:'stone',color:dye(c,v)})
const metal = (c,v=1) => ({kind:'iron',color:dye(c,v)})

// A section through a cast cornice. The ends mitre precisely in plan.
function course(b,w,y,profile) {
  for(let i=1;i<profile.length;i++) {
    const [a,z]=profile[i-1], [h,t,style]=profile[i]
    b.quad([-w*.5-z,a+y,z],[w*.5+z,a+y,z],[w*.5+t,h+y,t],[-w*.5-t,h+y,t],style)
  }
}

function cap(b,f,palette) {
  const {r,width:w,shared}=f
  const {rail,sand,lip,shade,tile}=palette
  const y=r.top
  const pressed = !shared && (r.use==='home'||r.parapet==='crown')
  const base = [[-.44,0]]
  if (pressed) {
    base.push([-.42,.13,shade],[-.34,.13,sand],[-.31,.08,lip],
      [.04,.08,shade],[.15,.39,rail],[.24,.39,tile],[.26,.27,rail],[.29,.41,rail])
    const n=Math.floor(w/(r.near?.62:.89))
    for(let i=0;i<n;i++) {
      const x=w*((i+.5)/n-.5)
      const wide=i===0||i===n-1||i%4===2
      b.box(x,y-.064,.19,wide?.225:.11,.327,.256,wide?rail:tile)
      if (wide && r.near) b.box(x,y+.053,.231,.297,.105,.3,tile)
    }
  } else if (!shared && r.use==='deco') {
    base.push([-.4,.12,shade],[-.24,.12,sand],[-.23,.02,lip],[-.13,.02,rail],[-.09,.27,rail],
      [.18,.27,sand],[.21,.18,tile],[.31,.18,rail],[.33,.29,shade])
  } else if (!shared && r.use==='mill') {
    base.push([-.37,.085,shade],[.05,.085,sand],[.11,.26,sand],[.21,.26,sand],
      [.21,.19,rail],[.325,.19,shade],[.333,.275,shade])
  } else base.push([-.39,.056,shade],[.27,.056,rail],[.28,.099,sand])
  const z=base.at(-1)[1]
  course(b,w,y,[...base,[.414,z,tile],[.422,-.27,lip],[.291,-.27,rail],[.27,-.216,shade],[-.03,-.216,shade]])
}

function pier(b,x,bottom,top,span,d,c) {
  const a=x-span*.5, v=x+span*.5
  b.quad([a,bottom,d],[v,bottom,d],[v,top,d],[a,top,d],c)
  b.quad([a,bottom,0],[a,bottom,d],[a,top,d],[a,top,0],c)
  b.quad([v,bottom,d],[v,bottom,0],[v,top,0],[v,top,d],c)
}

function colonnade(b,f,p) {
  const {width:w,cols,pitch,r,store}=f
  const y=r.top-.13
  const deco=r.use==='deco', factory=r.use==='mill'
  const bottom=store?-14.97:-19.16
  let broad = deco?.48:factory?.53:.33
  for(let k=0;k<=cols;k++) {
    const edge=k===0||k===cols
    if (edge && f.letter==='blade') continue
    if (!edge && (!deco && !factory || f.letter==='wall')) continue
    let x=(k-.5*cols)*pitch
    if (edge) x=(k?1:-1)*(w*.5-broad*.54)
    if (f.escape && Math.abs(x)<4.1 && !factory) continue
    const paint=deco?p.sand:p.mould
    pier(b,x,bottom,y,broad,.115,paint)
    if(deco) {
      pier(b,x,bottom+.3,y+.03,.19,.184,p.lip)
      b.box(x,y+.182,.079,.62,.48,.448,p.sand)
      b.box(x,y+.411,.092,.665,.105,.49,p.lip)
    } else if(r.dist<113) b.box(x,y-.224,.117,broad+.14,.18,.161,p.sand)
  }
  if (store && f.letter!=='wall') {
    course(b,w,-14.95,[[0,0],[0,.237,p.shade],[.115,.237,p.sand],[.169,0,p.lip]])
  }
}

function edge(b,x,y,w,h,z,p) {
  const l=x-w*.5, r=x+w*.5
  b.quad([l,y-h,z],[r,y-h,z],[r,y,z],[l,y,z],p)
}

function castArch(b,x,y,w,p) {
  const span=w*.59, rise=w*.15
  const count=6
  const point=(i,h,d)=>{
    const t=(i/count)*2-1
    return [x+span*t,y-rise*t*t+h,d]
  }
  for (let i=0;i<count;i++) {
    const a=point(i,.014,.116),c=point(i+1,.014,.116)
    b.quad(a,c,point(i+1,.186,.123),point(i,.186,.123),i===1||i===4?p.sand:p.mould)
    b.quad(point(i,.011,0),point(i+1,.011,0),c,a,p.shade)
  }
  b.quad([x-.10,y,.17],[x+.10,y,.17],[x+.168,y+.23,.17],[x-.168,y+.23,.17],p.sand)
}

function lights(glass,f,atlas) {
  const {ww,wh,pitch,shape,r,seed,cols,sills,nx,nz}=f
  const random=rng(seed+241)
  const office=shape==='steel' || r.use==='deco'
  const soft=.45*random()+.38, dark=.025+.122*random()
  const flip=nz*.26+nx*.94>0
  const z=.047
  for(let row=0;row<sills.length;row++) {
    const y=sills[row], next=y+wh
    // An entire studio can stay up late. Apartment lights tend to repeat
    // in pairs on one floor, leaving broad runs of dark glass beside them.
    const on=office && random()<.13
    let carry
    for(let col=0;col<cols;col++) {
      const k=row*cols+col
      const x=(col-(cols-1)*.5)*pitch, l=x-ww*.5, h=x+ww*.5
      const t=random()
      let state= t<dark?'bright':(t>soft?'soft':'dark')
      if(on) state=t<.55?'soft':'bright'
      if(carry) state=carry
      carry = state==='bright' && random()<(office?.61:.26)?'bright':null
      const {uv,style}=atlas.pane(shape,state,seed+k,flip)
      // A few apartments turn on the kitchen light at blue hour.
      if(state==='soft' && (seed+17*k)%7<2) style.glow=-1.23
      glass.quad([l,y,z],[h,y,z],[h,next,z],[l,next,z],style,uv)
    }
  }
}

// Window modelling is kept separate from the glass so the narrow
// projected lips can be culled together when their block is far away.
export function trim(b,f) {
  court(b,f)
  const {ww,wh,pitch,cols,sills,r,street}=f
  const p=r.paint, h=.138, z=.199
  const hood=street && r.bonnet==='hood'
  const arch=street && r.bonnet==='arch'
  const broad = r.use==='mill'||r.use==='deco'
  if(!f.occupied || !street && r.dist>90) return
  for(let row=0;row<sills.length;row++) {
    const y=sills[row], end=y+wh
    if (broad) {
      const k=f.width*.5-.55
      b.quad([-k,y-h,z],[k,y-h,z],[k,y,z],[-k,y,z],p.sand)
      b.quad([-k,y,z],[k,y,z],[k,y,0],[-k,y,0],p.lip)
      if (r.use==='deco') edge(b,0,y-.14,k*2,.18,.097,p.shade)
      continue
    }
    for(let col=0;col<cols;col++) {
      const x=(col-(cols-1)*.5)*pitch, w=ww+.235
      const a=x-w/2, d=x+w/2
      b.quad([a,y-h,z],[d,y-h,z],[d,y,z],[a,y,z],p.sand)
      b.quad([a,y,z],[d,y,z],[d,y,0],[a,y,0],p.lip)
      if(street) {
        b.quad([a,y-h,0],[a,y-h,z],[a,y,z],[a,y,0],p.sand)
        b.quad([d,y-h,z],[d,y-h,0],[d,y,0],[d,y,z],p.sand)
        edge(b,x,y-h,w*.988,.084,.041,p.shade)
      }
      if (hood) {
        b.box(x,end+.08,.091,w,.15,.179,p.sand)
        b.box(x,end+.168,.114,w+.175,.077,.236,p.lip)
      } else if (arch) {
        castArch(b,x,end,ww,p)
      } else if(street && r.use==='home') {
        edge(b,x,end+.163,w,.158,.077,p.mould)
      }
    }
  }
}

export function shell(ctx,matte,r,washed) {
  const {color,top,w,d}=r, t=r.seed%4
  const warm = [0xa68a7f,0x8a615d,0x9e7873,0xb28f78][t]
  const neutral = [0x604858,0x514351,0x2d4d53,0x734c4b][(t+1)%4]
  const tile = r.use==='home'?neutral:r.use==='yard'?0x56606e:warm
  const s = r.use==='deco'?0xcdab8f: r.use==='mill'?color:warm
  r.paint = {
    mould:stone(color,1.14),rail:metal(tile,.86),tile:metal(tile,1.18),
    sand:stone(s),lip:stone(s,1.18),shade:stone(color,.59)
  }
  const roof=[0x615868,0x595564,0x675966,0x545567,0x615360][r.seed%5]
  matte.quad([-w/2,top,d/2],[w/2,top,d/2],[w/2,top,-d/2],[-w/2,top,-d/2],
    {kind:'tar',color:roof},washed.tiles[6+r.seed%2])
  ctx.solid(r.x,(top-19.27)*.5,r.z,w,top+19.27,d)
  // Keep the collision faces flush so a vault skims the outside masonry.
  const coping = {tag:'parapet',grip:false}
  for(const side of [-1,1]) {
    ctx.solid(r.x+side*(w*.5-.128),top+.21,r.z,.256,.42,d,coping)
    ctx.solid(r.x,top+.21,r.z+side*(d*.5-.128),w,.42,.256,coping)
  }
}

export function face(b,matte,glass,f,washed,atlas) {
  const {r,width:w,seed,shared}=f
  const y=r.top, half=w*.5
  const ceramic=r.use==='deco'
  const paint={kind:ceramic?'stone':'brick',color:dye(r.color,1.06)}
  matte.quad([-half,-19.27,0],[half,-19.27,0],[half,y,0],[-half,y,0],
    paint,washed.tiles[ceramic?5:seed%5])
  cap(b,f,r.paint)
  if (shared && f.letter!=='wall' && y>f.chimney+5.8) {
    const sills=skySills(f)
    const view={...f,sills}
    lights(glass,view,atlas)
    for (const t of [sills[0]-.16,y-.61])
      edge(b,0,t,w,.22,.086,r.paint.mould)
  }
  if (!shared) {
    if (f.occupied) lights(glass,f,atlas)
    if ((f.street || ceramic || r.near) && f.letter!=='wall' && f.sills.length) colonnade(b,f,r.paint)
    if (!f.store) {
      edge(b,0,-18.56,w,.72,.069,r.paint.shade)
    }
  }
}
