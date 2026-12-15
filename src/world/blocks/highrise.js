import {weather} from './details.js'
import {terrace} from './terrace.js'
import {design,normals} from './plans.js'
import {finial} from './roofline.js'

const dim={kind:'iron',color:0x372e42}
const warm={kind:'glass',color:0xffb571,glow:-1.26}
const patina={kind:'iron',color:0x49776e}
const gold={kind:'zinc',color:0xe0a059}
const leaf={kind:'leaf',color:0x5b855b}
const terracotta={kind:'ceramic',color:0xba5550}

// Material of the structural bays, the reveal, the crown caps and the metal
// trim. The same order continues through every offset in a facade.
const order=[
  [0x4d707a,0x27394c,0xaac1b7,0xe69961,3.54,3.9],
  [0xa96651,0x713f3c,0xe5b281,0x537975,3.16,3.54],
  [0xa45049,0x503643,0xd98e64,0xf0a348,4.36,4.13],
  [0x534a60,0x282840,0x998886,0xb17453,3.52,3.91],
  [0x457a76,0x274653,0x94b7ab,0xd8a967,3.69,4.2],
  [0xbe997e,0x745464,0xebd6af,0xb47539,3.12,3.6],
  [0xa35446,0x673947,0xd59678,0x509286,3.34,3.52]
]
const stain=[[1,.95,.87],[1.05,1.03,.97],[.91,.98,1.03],[.84,1,.9],[1.09,.9,.84]]

function wall(b,x,l,u,w,z,paint) {
  const a=x-w/2,d=x+w/2
  b.quad([a,l,z],[d,l,z],[d,u,z],[a,u,z],paint)
}

function pier(b,x,l,u,w,z,paint,shade) {
  const a=x-w/2,d=x+w/2
  wall(b,x,l,u,w,z,paint)
  b.quad([a,l,0],[a,l,z],[a,u,z],[a,u,0],shade)
  b.quad([d,l,z],[d,l,0],[d,u,0],[d,u,z],shade)
  b.quad([a,u,z],[d,u,z],[d,u,0],[a,u,0],paint)
  b.quad([a,l,0],[d,l,0],[d,l,z],[a,l,z],shade)
}

function ledge(b,w,y,h,d,c) {
  const a=w*.5
  b.quad([-a,y,0],[a,y,0],[a+d,y,d],[-a-d,y,d],c)
  b.quad([-a-d,y,d],[a+d,y,d],[a+d,y+h,d],[-a-d,y+h,d],c)
  b.quad([-a-d,y+h,d],[a+d,y+h,d],[a,y+h,0],[-a,y+h,0],c)
}

function sill(b,w,y,p,wide) {
  const a=wide?.41:.23
  ledge(b,w,y-.47,.19,a*.79,p.shade)
  ledge(b,w,y-.31,.26,a,p.coping)
  ledge(b,w,y-.11,.119,a+.068,p.glaze)
}

// Above the double-height lobby an enclosed elevator rides one glazed bow.
// Narrow radial metal ribs, also used to carry the lamps on the top deck.
function drum(q) {
  const {b,kit,h,y,p,n,fw,seed,hit}=q
  const w=fw*2
  const r=Math.min(3.09,w*.368), x=(seed%2?1:-1)*w*.119
  const reach=Math.min(1.285,r*.75)
  const offset=r-reach, a=Math.acos(offset/r), count=6
  const point=(k,t,z=0)=>{
    const alpha=a*(2*k/count-1)
    return [x+Math.sin(alpha)*(r+z),t,Math.cos(alpha)*(r+z)-offset+.035]
  }
  const lo=y+.34, high=y+h-.062
  // Continue the stair glazing around the bow. A room spans three ribs,
  // with a new bank of windows wherever the tower steps back.
  const u=3+(seed+100)%59,v=4+((seed+100)>>3)%43
  for(let i=0;i<count;i++) {
    const left=u+i/3,right=u+(i+1)/3
    const A=point(i,lo),B=point(i+1,lo),C=point(i+1,high),D=point(i,high)
    kit.upper.quad(A,B,C,D,{kind:p.sort===4?0:4,color:[.93,1.09,1.04]},
      [[left,v],[right,v],[right,v+n],[left,v+n]])
    b.beam(A,D,.093,.112,i%3?p.mass:p.glaze)
    for(let k=0;k<=n;k+=n>12?2:1) {
      const t=lo+(high-lo)*k/n
      b.beam(point(i,t,.04),point(i+1,t,.04),.128,.154,k%3?p.coping:p.glaze)
    }
    b.tri([x,high,.02],D,C,p.mass)
    b.tri([x,lo,.02],B,A,p.shade)
  }
  b.beam(point(count,lo),point(count,high),.133,.142,p.coping)
  hit(x,(lo+high)/2,.035-offset,2*r,high-lo,2*r,{r,tag:'bay'})
}

function braces(q) {
  const {b,p,n,w,h,y,seed}=q
  const section=Math.round(n/(p.model==='split'?7:5))||1, rise=(h-.97)/section
  const glass=p.model==='split', a=w*.424
  for(let i=0;i<section;i++) {
    const lo=y+.35+i*rise, hi=lo+rise, v=(i+seed)%2===1
    const foot=[v?a:-a,lo,.242], top=[v?-a:a,hi,.242]
    b.beam(foot,top,glass?.228:.417,.298,glass?p.coping:p.shade,[0,0,1])
    b.beam([foot[0],lo,.421],[top[0],hi,.421],.098,.095,p.glaze,[0,0,1])
    if(!glass){
      const x=-foot[0]
      b.beam([x,lo,.295],[0,(lo+hi)*.5,.295],.246,.183,p.mass,[0,0,1])
      b.box(0,(lo+hi)*.5,.336,.65,.65,.348,p.glaze)
    }
    wall(b,foot[0],lo-.28,lo+.65,.745,.455,p.glaze)
    b.box(0,lo,.23,w*.938,.278,.342,p.mass)
  }
}

function arcade(q) {
  const {b,p,pitch,cols,h,y,floor}=q
  const rise=Math.min(1.3,pitch*.326)
  const lo=y+h-floor*1.03-rise
  for(let i=0;i<cols;i++) {
    const c=pitch*(i+.5-cols/2)
    const point=(j,x,z)=>[c+(.416*pitch+x)*Math.cos(Math.PI*j/7),
      lo+(rise+x)*Math.sin(Math.PI*j/7),z]
    for(let j=0;j<7;j++) {
      b.quad(point(j,0,.355),point(j,.273,.354),point(j+1,.273,.354),point(j+1,0,.355),j===3?p.glaze:p.coping)
      b.quad(point(j,0,.355),point(j+1,0,.355),point(j+1,0,.03),point(j,0,.03),p.shade)
    }
    b.box(c,lo+rise+.18,.322,.341,.476,.23,p.coping)
  }
}

function balcony(q) {
  const {b,p,front,rows,cols,y,floor,pitch,hit,seed}=q
  const spread=Math.max(2,Math.round(rows/5)), n=cols>4?2:1
  for(let i=1;i<rows-1;i+=spread) {
    const x=((i+seed)%3?1:-1)*(cols-n)*.5*pitch
    const a=pitch*n*.93, z=front?1.18:1.09
    const l=y+i*floor+.376
    b.box(x,l-.123,z*.45,a,.249,z*1.105,p.coping)
    b.box(x,l-.157,z,a+.03,.101,.075,p.shade)
    hit(x,l-.127,z*.5,a,.254,z,{tag:'platform'})
    // Broad pierced castings on the older apartments, glass on late additions.
    for(const side of [-1,1]) {
      const px=x+side*(a*.5-.035)
      b.box(px,l+.536,z,.06,1.062,.06,p.shade)
      b.box(px,l+1.03,z*.5,.072,.08,z,p.glaze)
      b.beam([px,l-.74,.11],[px,l-.188,z*.83],.082,.103,p.shade)
    }
    b.box(x,l+1.03,z,a,.08,.074,p.glaze)
    b.box(x,l+.253,z,a,.083,.065,p.shade)
    const count=Math.round(a/.32)
    for(let j=1;j<count;j++) {
      const pos=x+(j/count-.5)*a
      b.quad([pos-.03,l,z],[pos+.03,l,z],[pos+.044,l+1.04,z],[pos-.044,l+1.04,z],p.shade)
    }
    if((i+seed)%3!==1) {
      const cx=x+a*.14
      b.box(cx,l+.81,z+.072,1.3,.229,.24,(i+seed)%2?terracotta:patina)
      for(let j=-2;j<=2;j++){
        const height=.208+.081*((j+3)%3)
        b.quad([cx+j*.204-.105,l+.884,z+.13],[cx+j*.204+.124,l+.884,z+.137],
          [cx+j*.228+.228,l+.878+height,z+.22],[cx+j*.196-.171,l+.879+height*.79,z+.18],leaf)
      }
    } else {
      const c=x-.18*a
      b.quad([c-.64,l+.21,z+.174],[c+.65,l+.19,z+.141],[c+.57,l+1.09,z+.085],[c-.56,l+1.08,z+.04],
        {kind:'cloth',color:i%3?0xe79754:0x905269})
    }
  }
}

function reeds(q) {
  const {b,p,h,w,y,cols,pitch}=q
  for(let i=0;i<=cols;i++) {
    const x=(i-cols*.5)*pitch
    const tall=i===1||i===cols-1
    const width=tall?.58:.38
    const step=Math.min(h*.11,3.26)
    const apex=y+h-.81-step*(tall?.1:.55+.41*Math.abs(x)/w)
    pier(b,x,y+.6,apex,width,.331,p.coping,p.mass)
    wall(b,x,apex-1.08,apex-.027,width*.67,.337,p.glaze)
    b.tri([x-width*.5,apex,.333],[x+width*.5,apex,.333],[x,apex+.65,.235],p.glaze)
    b.quad([x-width*.29,y+1.1,.344],[x+width*.29,y+1.09,.344],
      [x+.047,apex-1.44,.344],[x-.047,apex-1.44,.344],p.mass)
    if(tall) b.box(x,apex-.35,.335,.184,.638,.129,gold)
  }
}

function shopBay(q,f) {
  const {b,kit,p,w}=q
  const paint=p.sort===2||p.sort===6?'brick':'stone'
  kit.matte.quad([-w/2,-19.27,0],[w/2,-19.27,0],[w/2,-14.84,0],[-w/2,-14.84,0],
    {kind:paint,color:p.mass.color},kit.washed.tiles[paint==='brick'?0:5])
  ledge(b,w,-14.95,.147,.228,p.shade)
  ledge(b,w,-14.82,.213,.311,p.coping)
  ledge(b,w,-14.6,.051,.323,p.glaze)
  if(!f.store)wall(b,0,-19.21,-18.74,w,.023,p.shade)
}

function wallGlazing(q,f) {
  const {b,p,fw,w,y,h,kit,cols,rows,pitch,floor,seed,shared,front}=q
  const cap=y+h, mark=f?.letter==='wall'
  let skip=0
  const [R,G,B]=p.tint
  const tint=[R,G,B]
  if(mark) {
    skip=Math.max(1,Math.round((p.signLevel-y+.48)/floor))
    const top=y+skip*floor
    kit.matte.quad([-fw,y,0],[fw,y,0],[fw,top,0],[-fw,top,0],
      {kind:'brick',color:p.mass.color},kit.washed.tiles[1])
    ledge(b,w,top-.319,.241,.23,p.coping)
  }
  const lo=y+skip*floor
  const bayStart=(width,left,s,fade,shift)=>{
    const n=Math.round(width/pitch)
    kit.upper.push(left+width/2,0,0)
    kit.panel(width,lo,cap,n,rows-skip,s,tint.map(a=>a*fade),seed+shift)
    kit.upper.pop()
  }
  // A daylit stair and elevator share a narrower ribbon of fenestration.
  // The corner piers match, without repeating a single card across the wall.
  if(cols>4 && !shared && (p.model==='press' || p.sort===0 || p.sort===4 || p.sort===3)) {
    const rail=front?1:cols-2
    const fraction=rail*pitch
    bayStart(fraction,-fw,p.sort,1,0)
    bayStart(pitch,-fw+fraction,p.sort===2?3:0,.835,8)
    bayStart(w-fraction-pitch,-fw+fraction+pitch,p.sort,1,rail+16)
    wall(b,-fw+fraction+pitch*.5,lo+.05,lo+.53,pitch,.058,p.shade)
  } else kit.panel(w,lo,cap,cols,rows-skip,p.sort,tint,seed+(front&&p.model==='drum'?6:0))
  if(!shared) {
    for(let i=0;i<=cols;i++) {
      const end=i===0||i===cols
      const heavy=p.model==='reeds'||p.model==='arcade'||p.model==='press'
      if(!end&&!heavy&&!front&&i%2)continue
      const width=end?.483:heavy?.32:.127
      const x=end?(i?1:-1)*(fw-width*.5):(i-cols*.5)*pitch
      pier(b,x,end?y:lo+.31,cap-.152,width,end?.264:.131,
        end||p.model==='arcade'?p.coping:p.mass,p.shade)
      if(end)wall(b,x,lo+.18,cap-.388,.124,.266,p.glaze)
    }
    const strut=p.model==='press'||p.model==='truss'
    const rhythm=p.sort===4?2:strut?4:5
    for(let j=skip+rhythm;j<rows;j+=rhythm) {
      const level=y+floor*j
      ledge(b,w,level-.07,strut?.296:.16,strut?.287:.178,strut?p.mass:p.coping)
      if(strut)wall(b,0,level-.11,level+.02,w,.294,p.glaze)
    }
  }
  if(mark || shared)return
  if(front && p.model==='drum')drum(q)
  if(front && p.model==='reeds')reeds(q)
  if(front && p.model==='arcade')arcade(q)
  if(front && p.model==='truss')braces(q)
  if(front && p.model==='split')braces(q)
  if(p.model==='loggia' && (front || f?.street && f.dir!==['+z','+x','-z','-x'][p.side]))balcony(q)
}

function facade(ctx,b,r,kit,p,shape,i,base) {
  const {x,z,w:span,d:depth,y,high}=shape
  const h=high-y, [nx,nz]=normals[i]
  const dx=x+nx*span*.5,dz=z+nz*depth*.5
  const width=nx?depth:span, angle=i*Math.PI*.5
  const f=kit.faces[i]
  const shared=f.shared && f.chimney>high-1
  const main=i===p.front
  const cols=Math.max(2,Math.round(width/p.spacing))
  const rows=Math.max(1,Math.round(h/p.height))
  const hit=(u,h,t,w,l,d,opt)=>{
    ctx.solid(r.x+dx+nz*u+nx*t,h,r.z+dz-nx*u+nz*t,nx?d:w,l,nz?d:w,opt)
  }
  const q={b,p,kit,y,h,w:width,n:rows,fw:width*.5,cols,rows,floor:h/rows,pitch:width/cols,
    hit,seed:r.seed+i*29+(base?0:11+Math.round(x*117+z*79)),shared,front:main}
  for(const k of [b,kit.upper,kit.matte])k.push(dx,0,dz,angle)
  if(base)shopBay(q,f)
  wallGlazing(q,base?f:null)
  weather(q,f,base)
  sill(b,width,high,p,!base)
  if(!base && i===p.side) {
    // Door and transom from the elevator lobby to the roof garden.
    const doorX=width*.276
    hit(doorX,y+1.47,.136,2.37,2.94,.3,{tag:'trim',grip:false,roof:false,player:false})
    hit(doorX,y+2.56,.583,2.614,.115,1.25,{tag:'trim',grip:false,roof:false,player:false})
    b.box(doorX,y+1.47,.136,2.37,2.94,.3,p.mass)
    wall(b,doorX,y+.05,y+2.52,1.81,.299,p.shade)
    for(const k of [-1,1]) {
      wall(b,doorX+.443*k,y+.831,y+2.22,.74,.322,k===1?warm:dim)
      b.box(doorX+.146*k,y+1.17,.37,.053,.398,.09,gold)
    }
    b.box(doorX,y+2.56,.583,2.614,.115,1.25,p.glaze)
  }
  for(const k of [b,kit.upper,kit.matte])k.pop()
  kit.cut()
}

function level(ctx,b,r,kit,p,shape,base) {
  const {x,z,w,d,y,high}=shape
  const floor=base?-19.27:y
  ctx.solid(x+r.x,(high+floor)*.5,z+r.z,w,high-floor,d)
  for(let i=0;i<4;i++)facade(ctx,b,r,kit,p,shape,i,base)
  const glaze={kind:'tar',color:base?0x695b64:0x635862}
  kit.matte.quad([x-w/2,high,z+d/2],[x+w/2,high,z+d/2],[x+w/2,high,z-d/2],[x-w/2,high,z-d/2],
    glaze,kit.washed.tiles[6+r.seed%2])
}

function rail(ctx,b,r,p) {
  const {side,level:y}=p
  const [nx,nz]=normals[side]
  const length=nx?r.d:r.w, d=nx?r.w:r.d
  b.push(nx*(d*.5-.137),y,nz*(d*.5-.137),side*Math.PI*.5)
  b.box(0,.125,0,length,.25,.26,p.mass)
  b.box(0,.934,0,length,.082,.084,p.glaze)
  b.box(0,.622,0,length,.046,.05,p.shade)
  const n=Math.ceil(length/1.61)
  for(let j=0;j<=n;j++)b.box((j/n-.5)*(length-.194),.53,0,.069,.86,.069,p.shade)
  b.pop()
  ctx.solid(r.x+nx*(d*.5-.12),y+.442,r.z+nz*(d*.5-.12),nx?.24:length,.884,nz?.24:length,
    {tag:'parapet',grip:false})
}

export function highrise(ctx,r,b,kit) {
  const p=design(r)
  const [mass,shade,coping,glaze,spacing,height]=order[p.sort]
  const metal=p.sort===0||p.sort===3||p.sort===4
  const kind=metal?'iron':'stone'
  Object.assign(p,{mass:{kind,color:mass},shade:{kind:'iron',color:shade},coping:{kind,color:coping},
    glaze:{kind:'zinc',color:glaze},spacing,height,tint:stain[r.seed%5],signLevel:r.top})
  const base={x:0,z:0,w:r.w,d:r.d,y:-14.85,high:p.level}
  level(ctx,b,r,kit,p,base,true)
  for(const f of kit.faces) {
    const face=f.letter==='board'?{...f,r:{...r,top:p.level}}:f
    kit.signsAndStores(face)
  }
  rail(ctx,b,r,p)
  const scene=p.scene
  b.push(scene.x-r.x,p.level,scene.z-r.z,scene.yaw)
  terrace(ctx,b,scene)
  b.pop()
  kit.cut()
  const [nx,nz]=normals[p.side]
  const head={x:-nx*p.cut*.5,z:-nz*p.cut*.5,
    w:r.w-Math.abs(nx)*p.cut,d:r.d-Math.abs(nz)*p.cut,y:p.level,high:p.top}
  if(r.board==='-z') {
    head.z+=2.62
    head.d-=5.24
  }
  if(p.model==='split') {
    const gap=3.29
    const w=(head.w-gap)*.5
    const a={...head,w,x:head.x-(w+gap)/2},c={...head,w,x:head.x+(w+gap)/2,high:p.top-13.23}
    level(ctx,b,r,kit,p,a,false)
    level(ctx,b,r,kit,p,c,false)
    const y=(p.level+c.high)*.5
    b.box(head.x,y,head.z,gap+.05,3.82,head.d*.65,p.shade)
    for(const s of [-1,1]) {
      b.box(head.x,y,head.z+s*head.d*.328,gap,2.96,.19,patina)
      b.box(head.x,y+.59,head.z+s*head.d*.335,gap,.136,.25,gold)
      for(let j=-1;j<=1;j++)b.box(head.x+j*.79,y,head.z+s*head.d*.335,.084,3,.27,p.mass)
    }
    ctx.solid(r.x+head.x,y,r.z+head.z,gap,3.82,head.d*.65)
    finial(ctx,b,r,kit,p,a)
    finial(ctx,b,r,kit,{...p,cap:'machine'},c)
  } else {
    level(ctx,b,r,kit,p,head,false)
    finial(ctx,b,r,kit,p,head)
  }
}
