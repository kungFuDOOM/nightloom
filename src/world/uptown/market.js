import {atlas} from './market/atlas.js'
import {glaze} from './market/glass.js'
import {frontageStyle, shops} from './market/merchants.js'
import {layout} from './market/layout.js'

const pavement=-19.05
const kits=new WeakMap()
const coat=(color,kind='paint',ao=1)=>({color,kind,ao})
const light=(color,glow)=>({color,glow})
const shadow=coat(0x2c263c,'iron',.63), iron=coat(0x424355,'iron')
const stone=coat(0xa68170,'stone')
const sides=[-1,1]

// Face-local coordinates. Lower surrounds meet the pavement, plate glass
// sits beyond the door recess and each canopy closes on the supporting wall.
function front(b,x,y,z,w,h,material,uv) {
  const a=x-w*.5, c=x+w*.5
  b.quad([a,y,z],[c,y,z],[c,y+h,z],[a,y+h,z],material,uv)
}

function top(b,x,y,w,z,m,back=0) {
  const a=x-w*.5, c=x+w*.5
  b.quad([a,y,z],[c,y,z],[c,y,back],[a,y,back],m)
}

function soffit(b,x,y,w,z,m,back=0) {
  const a=x-w*.5, c=x+w*.5
  b.quad([a,y,back],[c,y,back],[c,y,z],[a,y,z],m)
}

function returns(b,x,y,w,h,z,m,back=0) {
  const a=x-w*.5,c=x+w*.5
  b.quad([a,y,back],[a,y,z],[a,y+h,z],[a,y+h,back],m)
  b.quad([c,y,z],[c,y,back],[c,y+h,back],[c,y+h,z],m)
}

function pier(b,x,y,w,h,z,m) {
  front(b,x,y,z,w,h,m)
  returns(b,x,y,w,h,z,m)
}

function pictures(b,unit,a) {
  for(const pane of [...unit.glasses,unit.entry]) {
    const {x,y,w,h,i,door,z,glow,gate,crop,flip}=pane
    let uv=(door?a.doors:a.glass)[i]
    if(crop) {
      const low=(uv[0][0]+uv[1][0])*.5
      const left=[low,uv[0][1]],right=[low,uv[2][1]]
      uv=crop===1?[uv[0],left,right,uv[3]]:[left,uv[1],uv[2],right]
    }
    if(flip)uv=[uv[1],uv[0],uv[3],uv[2]]
    front(b,x,y,z,w,h,{kind:gate?'iron':door&&(i===3||i===4||i===5)?'paint':'glass',glow,color:pane.color??0xffffff},uv)
  }
  if(unit.flyer) {
    const {x,y,w,h,sign}=unit.flyer
    const z=unit.kind==='shop' ? .18 : .042
    front(b,x,y,z,w,h,{color:0xffe2cb,kind:'paper',glow:unit.special?.74:.32},a.posters[sign])
  }
  const {x,w,h,depth:z,top:t,fold,sign,glow,tint}=unit.hood
  if(sign===undefined)return
  const l=x-w/2,r=x+w/2
  const mat={kind:fold?'cloth':'paint',color:tint,glow}
  if(fold) {
    b.quad([l,h+.16,z],[r,h+.16,z],[r,t,.11],[l,t,.11],mat,a.signs[sign])
  } else {
    front(b,x,h,z,w,t-h,mat,a.signs[sign])
  }
}

function canopy(b,u) {
  const {x,w,h,depth:z,top:t,fold,sign,lining}=u.hood
  const edge=coat(lining,fold?'cloth':'iron')
  const under=coat(lining,fold?'cloth':'iron',.61)
  if(fold) {
    const a=x-w*.5,c=x+w*.5
    // A lined canvas wedge. The drop hides a narrow rolling bar.
    b.tri([a,h,.11],[a,h,z],[a,t,.11],edge)
    b.tri([c,h,.11],[c,t,.11],[c,h,z],edge)
    front(b,x,h,z,w,.161,edge)
    soffit(b,x,h,w,z,under,.11)
  } else {
    if(sign===undefined)front(b,x,h,z,w,t-h,edge)
    const alloy=coat(u.edge,'zinc')
    if(sign===undefined||u.hood.night) {
      front(b,x,h,z+.028,w,.052,alloy)
      front(b,x,t-.064,z+.028,w,.064,alloy)
    }
    top(b,x,t,w,z,edge)
    soffit(b,x,h,w,z,under)
    returns(b,x,h,w,t-h,z,edge)
  }
}

// Above the hotel doors a rising sun of burnished metal repeats the
// curve of the tower arches. The pale band slips behind the dark cornice.
function fanlight(b) {
  const base=[0,3,.193],gold=light(0xffb45b,-1.19)
  const blush=coat(0xb16456,'zinc'), bronze=coat(0x67394a,'iron')
  const point=(j,r,z)=>[3.85*r*Math.cos(j*Math.PI/16),3+1.29*r*Math.sin(j*Math.PI/16),z]
  for(let j=0;j<16;j++) {
    b.tri(base,point(j,1,.193),point(j+1,1,.193),j%2?blush:bronze)
    b.tri([0,3,.218],point(j+.36,1,.218),point(j+.56,1,.218),gold)
    b.quad(point(j,.929,.235),point(j,1,.235),point(j+1,1,.235),point(j+1,.929,.235),gold)
  }
  for(let j=0;j<16;j+=2)b.tri([0,3,.257],point(j,.31,.257),point(j+2,.31,.257),gold)
}

function bones(b,u) {
  const {x,w,h,body,kind}=u
  const service=kind==='service',home=kind==='home'
  if(!service&&!home)front(b,x,0,.057,w,4.38,coat(body,kind==='shop'?'paint':'stone',.81))
  else front(b,x,0,.052,w,.38,coat(u.base,'stone'))
  if(!service) {
    const d=u.entry
    front(b,d.x,0,.071,d.w+.36,h+.16,shadow)
  }
  // The dense soot line at the foot of each sign settles on its backing.
  if(kind==='shop')front(b,x,h-.18,.181,w-.18,.19,shadow)
  if(u.grand)fanlight(b)
  canopy(b,u)
}

function shadeDetails(b,u) {
  const {x,w,h,depth:z,top:t,fold,night,sign,lining}=u.hood
  const edge=coat(u.edge,'zinc')
  if(fold) {
    const a=x-w*.5, c=x+w*.5
    // The visible side of the skirt is squared at the seam.
    b.tri([a,h,z],[a,h+.16,z],[a,t,.11],coat(lining,'cloth'))
    b.tri([c,h,z],[c,t,.11],[c,h+.16,z],coat(lining,'cloth'))
    front(b,x,h+.027,z+.019,w,.033,edge)
  }
  if(night) {
    const lamp=u.tenant===0?0xff5887:0xffbe71
    for(const d of [z-.11,z-.46])soffit(b,x,h-.023,w-.12,d,light(lamp,-1.47),d-.079)
    for(const dir of sides) {
      const a=x+dir*w*.5
      for(const y of [h+.126,t-.16]) {
        const l=dir<0?.16:z,r=dir<0?z:.16
        b.quad([a+.021*dir,y,l],[a+.021*dir,y,r],[a+.021*dir,y+.047,r],[a+.021*dir,y+.047,l],edge)
      }
    }
  } else if(sign===undefined||!fold) {
    soffit(b,x,h-.017,Math.min(w-.26,6),z-.155,light(0xffba7d,-1.23),z-.216)
  }
}

function shopWindow(b,p,u) {
  const {x,w,y,h}=p
  const frame=coat(u.frame,'iron'), rim=coat(u.edge,'zinc')
  front(b,x,0,.222,w,y,frame)
  top(b,x,y,w,.302,rim)
  front(b,x,y-.058,.302,w,.058,rim)
  if(u.special||w>4)front(b,x,.059,.241,w-.08,.038,shadow)
  if(w>4.2&&!u.special) {
    // Set a narrow mullion into a larger single pane.
    pier(b,x+w*.178,y,.049,h,.222,iron)
  }
}

// Fold each jamb out of two bevels. A narrow reveal against the pane,
// and a wider plane carrying the sightline back to the outer masonry.
function jambs(b,x,w,y,h,m) {
  const a=x-w/2, c=x+w/2
  for(const [x0,z0,x1,z1] of [
    [a-.088,.004,a-.029,.278],[a-.029,.278,a+.018,.161],
    [c-.018,.161,c+.029,.278],[c+.029,.278,c+.088,.004]
  ])b.quad([x0,y,z0],[x1,y,z1],[x1,y+h,z1],[x0,y+h,z0],m)
}

function domestic(b,p,u) {
  const {x,w,y,h}=p
  const surround=coat(u.frame,'stone'), lintel=coat(u.edge,'stone')
  jambs(b,x,w,y,h,surround)
  front(b,x,y-.145,.305,w+.24,.145,lintel)
  top(b,x,y,w+.24,.305,stone)
  front(b,x,y+h,.265,w+.26,.18,surround)
  soffit(b,x,y+h,w+.26,.265,shadow)
  top(b,x,y+h+.18,w+.26,.265,lintel)
}

function office(b,p,u) {
  const {x,y,w,h}=p
  const surround=coat(u.frame,'iron')
  const edge=coat(u.edge,'zinc')
  jambs(b,x,w,y,h,surround)
  top(b,x,y,w+.14,.274,edge)
  front(b,x,y-.078,.274,w+.14,.078,surround)
  if(u.deco)front(b,x,y+h,.19,w+.14,.053,edge)
}

function dock(b,p,u) {
  const {x,y,w,h,gate}=p
  for(const dir of sides) {
    const u=x+dir*w/2
    pier(b,u,y,.15,h,.264,iron)
    if(gate)front(b,u,.66,.282,.12,.18,coat(0xffb653))
  }
  front(b,x,y+h,.289,w+.25,.144,iron)
  soffit(b,x,y+h,w+.25,.289,shadow)
  if(gate)front(b,x,0,.232,w,.11,shadow)
  else {
    top(b,x,y,w+.17,.26,coat(u.edge,'stone'))
    front(b,x,y-.12,.26,w+.17,.12,iron)
  }
}

// A single chased ridge catches the light on each side of the pull.
function pull(b,x,y,h,m) {
  const low=[x,y,.199], high=[x,y+h,.199]
  b.quad([x-.018,y,.102],low,high,[x-.018,y+h,.102],m)
  b.quad(low,[x+.018,y,.102],[x+.018,y+h,.102],high,m)
}

function brassPull(b,x,h,m) {
  const y=h*.408
  front(b,x,y-.343,.115,.094,.686,iron)
  b.box(x,y,.211,.042,.624,.039,m)
  for(const dir of sides)b.box(x,y+dir*.265,.151,.029,.038,.112,m)
}

function intercom(b,x,m) {
  pier(b,x,1.11,.159,.346,.159,iron)
  top(b,x,1.456,.159,.159,m)
  front(b,x,1.353,.176,.117,.077,shadow)
  for(let j=0;j<3;j++)front(b,x-.011,1.152+j*.073,.178,.093,.034,m)
}

function entrance(b,u) {
  const {x,h,w,i}=u.entry
  const lobby=u.kind==='lobby', shop=u.kind==='shop'
  const f=coat(u.frame,lobby?'iron':'paint'), metal=coat(u.edge,'zinc')
  const a=lobby?.204:.124, z=shop?.292:.343
  top(b,x,.058,w+.27,.373,metal)
  front(b,x,.005,.373,w+.27,.053,iron)
  for(const dir of sides) {
    const j=x+dir*(w+a)/2
    pier(b,j,0,a,h,z,f)
    if(lobby) {
      const s=x+dir*(w/2+.445)
      pier(b,s,0,.283,h,.298,f)
      front(b,s,1.11,.33,.091,1.5,light(0xffcc86,-1.37))
      front(b,j,.064,z+.021,.041,h-.102,metal)
    }
    if(i!==5&&i!==3&&i!==4) {
      const grip=x+dir*w*.073
      if(u.special||u.grand)brassPull(b,grip,h,metal)
      else pull(b,grip,h*.31,h*.194,metal)
    }
  }
  if(u.kind==='home')intercom(b,x+1.134,metal)
  if(u.special||u.grand) {
    pier(b,x,h*.783,w,.052,.192,iron)
    front(b,x,.073,.161,w,.066,metal)
  }
  if(u.grand) {
    for(const dir of sides) {
      for(const x of [2.08,9.5,16.6]) {
        const a=dir*x
        const height=x===2.08?h:4.34
        pier(b,a,0,.52,height,.35,coat(0x91453e,'stone'))
        front(b,a,0,.378,.185,height,metal)
        front(b,a,.18,.401,.054,height-.33,light(0xffbb73,-1.03))
      }
    }
  }
  if(u.kind==='service') {
    pier(b,x,h,w+.37,.155,.296,iron)
    top(b,x,h+.155,w+.37,.296,iron)
    soffit(b,x,h,w+.37,.296,shadow)
    front(b,x,h,.308,.62,.098,light(0xffc287,-1.18))
  }
}

function details(b,u) {
  const {x,w,kind}=u
  shadeDetails(b,u)
  for(const pane of u.glasses) {
    if(kind==='shop')shopWindow(b,pane,u)
    else if(kind==='home')domestic(b,pane,u)
    else if(kind==='lobby')office(b,pane,u)
    else dock(b,pane,u)
  }
  entrance(b,u)
  if(kind==='shop') {
    for(const dir of sides) {
      const a=x+dir*(w-.198)/2
      pier(b,a,0,.171,u.hood.h,.318,coat(u.frame))
      front(b,a,0,.344,.18,.29,iron)
    }
  }
}

// Awnings carry a landing but never attract the line. The canvas falls
// towards the street while the lining underneath it stays level.
function support(ctx,f,{x,w,h,depth,fold,top}) {
  const {yaw}=f, nx=Math.sin(yaw),nz=Math.cos(yaw)
  const run=fold?depth-.11:depth, z=depth-run*.5
  const px=f.x+x*nz+z*nx, pz=f.z-x*nx+z*nz
  const thickness=fold?.16:top-h, y=pavement+h+thickness*.5
  if(depth<=.65){
    ctx.solid(px,y,pz,w,thickness,run,{tag:'trim',grip:false,roof:false,player:false,yaw})
    return
  }
  ctx.solid(px,y,pz,w,thickness,run,{tag:'awning',grip:false,yaw})
  if(!fold)return
  const rise=top-h-thickness
  ctx.solid(px,y+rise*.5,pz,w,thickness,run,{tag:'awning',grip:false,yaw,slope:-rise/run})
}

function pool(ctx,f,u) {
  if(!f.tenant||!u.special||![0,1,4,15,16,18].includes(u.tenant))return
  const dx=u.entry.x,dz=1.07, nx=Math.sin(f.yaw),nz=Math.cos(f.yaw)
  const color=u.tenant===0?0xff627c:u.tenant===4?0x74deee:0xff9655
  ctx.light(f.x+dx*nz+dz*nx,pavement+2.63,f.z-dx*nx+dz*nz,4.85,color,.84)
}

function prepare(kit) {
  if(kits.has(kit))return kits.get(kit)
  const a=atlas(kit.ctx.low)
  kit.layer('market',{map:a.map,shadow:false,finish:glaze})
  const businesses=shops.map(()=>[])
  for(const lot of kit.lots)for(const f of lot.faces) {
    if(f.tenant)businesses[shops.findIndex(([name])=>name===f.tenant)]?.push(f)
  }
  const state={a,businesses}
  kits.set(kit,state)
  return state
}

// The taller podiums can also fit their own surrounds to this glass.
export function marketArt(kit) {
  return prepare(kit).a
}

// The same ground floor language continues around the large corner towers.
export function frontage(kit,f,district,style) {
  const {a,businesses}=prepare(kit)
  const {units,p}=layout(f,district,style,businesses)
  const lip=coat(p.trim,'stone')
  const nx=Math.sin(f.yaw),nz=Math.cos(f.yaw)
  kit.ctx.solid(f.x+.195*nx,pavement+4.418,f.z+.195*nz,f.width-.08,.156,.39,
    {tag:'trim',grip:false,roof:false,player:false,yaw:f.yaw})
  for(const u of units) {
    pool(kit.ctx,f,u)
    support(kit.ctx,f,u.hood)
  }
  kit.face(f,f.range??Infinity,b=>{
    b.push(0,pavement,0)
    for(const u of units)pictures(b,u,a)
    b.pop()
  },'market')
  kit.face(f,f.range??Infinity,b=>{
    b.push(0,pavement,0)
    for(const u of units)bones(b,u)
    const w=f.width-.08
    front(b,0,4.34,.39,w,.156,lip)
    top(b,0,4.496,w,.39,lip)
    soffit(b,0,4.34,w,.39,shadow)
    returns(b,0,4.34,w,.156,.39,lip)
    front(b,0,4.298,.254,f.width-.14,.058,coat(p.edge,'zinc'))
    b.pop()
  })
  kit.face(f,76,b=>{
    b.push(0,pavement,0)
    for(const u of units)details(b,u)
    b.pop()
  })
}

export function market(kit) {
  for(const r of kit.lots)for(const f of r.faces) {
    if(f.street)frontage(kit,f,r.district,frontageStyle(f))
  }
}
