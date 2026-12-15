import { bays } from '../../borough/fronts.js'
import { brass,gold,charcoal,bronze,oyster,jade,slate,pearl,
  umber,lit,glint,pane,panel,mark } from './materials.js'
import { shops,panes,galleries,tracery,counter } from './windows.js'

const street=-19.05
const pi=Math.PI
// The masonry course bonds the entry to the wall behind it. The outer
// surface sits just proud of the facade and continues the climb above.
const course=2, lining=.134-course/2
const wine={color:0x763543,kind:'ceramic'}
const blue={color:0x36516a,kind:'ceramic'}
const canvas={color:0x9e414b,kind:'cloth'}
const green={color:0x266260,kind:'cloth'}
const rail={color:0x916349,kind:'iron'}
const line={color:0xeadabf,kind:'paint'}

// Central lease, width in bays and number of extra storeys in the order.
// The windows to either side contain objects made or traded on this block.
const venues=[
  ['arch',7,2,jade], ['fan',5,1,wine], ['awning',5,0,blue],
  ['case',5,0,jade], ['awning',3,0,wine],
  ['fan',7,2,slate], ['arch',5,1,wine], ['fan',9,2,bronze],
  ['awning',5,0,blue], ['case',5,0,bronze], ['arch',5,2,slate],
  ['arch',9,2,jade], ['case',5,0,blue],
  ['fan',7,2,jade], ['case',3,0,bronze], ['arch',7,1,bronze],
  ['fan',5,2,wine], ['awning',5,0,jade]
]

function dimensions(f,id) {
  const [type,baysWide,upper,paint]=venues[id]
  const g=bays(f)
  let count=Math.min(g.cols,baysWide)
  if((g.cols-count)%2)count++
  if(count>=g.cols-1)count=g.cols
  const w=g.w*count
  const arch=type==='arch',fan=type==='fan',shop=!arch&&!fan
  const top=g.ground+g.h*upper-.15
  const gate=Math.min(shop?3.8:arch?7.1:6.17,w*(shop?.32:.39))
  const inset=Math.max(0,Math.min(4,
    f.nx>.5?94-f.x:f.nx<-.5?f.x:f.nz>.5?72-f.z:f.z))
  const depth=Math.min(arch?3.15:fan?4.2:1.75,1.30+inset)
  const rise=arch||fan?Math.min(.48,.26+.14*Math.floor(inset)):.108
  const cornice=shop?g.ground-.21:top-.12
  // Keep the rear of the canopy below the top of a running leap.
  const lintel=shop?Math.min(type==='awning'?3.58:3.91,cornice-.76):3.84
  return {w,gate,depth,top,arch,fan,shop,paint,type,id,rise,lintel,cornice,
    sill:shop?.61:.91,stone:id%3===1?pearl:id%3===2?umber:oyster}
}

function install(p,f,q) {
  const {w,gate,depth,arch,fan,shop,top,rise,lintel,type}=q
  function solid(x,y,z,width,h,d,tag='threshold',slope=0) {
    p.solid(f.x+x*f.nz+z*f.nx,street+y,f.z-x*f.nx+z*f.nz,
      width,h,d,{yaw:f.yaw,grip:tag==='building',slope,tag})
  }
  solid(0,top/2,lining,w-.04,top,course,'building')
  for(const side of [-1,1])solid((w+gate)*.25*side,q.sill/2,.18,(w-gate)*.5,q.sill,.36)
  const steps=q.steps=shop?1:rise>.29?3:2
  const tread=q.tread=Math.min(depth-.07,shop?.58:1.25+(steps-2)*.32)
  for(let i=0;i<steps;i++) {
    const d=tread-i*.29
    solid(0,rise*(i+.5)/steps,d/2,gate-.38,rise/steps,d)
  }
  const posts=q.posts=[]
  for(const side of [-1,1]) {
    posts.push(side*(w/2-(shop?.18:.4)),side*gate/2)
  }
  const width=q.pier=shop?.33:arch?.72:.65
  const section=q.section=shop?.36:arch?.93:.7
  for(const x of posts)solid(x,top*.5,section*.5,width,top,section,'building')
  if(arch||fan)solid(0,lintel+.19,depth/2,gate+1.34,.38,depth,depth>1.8?'building':'awning')
  if(shop) {
    const d=type==='case'?1.05:depth
    if(type==='case')solid(0,lintel+.12,d/2,w-.3,.24,d,'awning')
    else solid(0,lintel+.25,(d+.15)/2,w-.3,.08,d-.15,'awning',-.58/(d-.15))
  }
  if(q.id===2||q.id===8) {
    q.clock=-(w/2-.72)
    solid(q.clock,2.82,1.08,.18,.84,.8)
  }
  if(q.id===0||q.id===2||q.id===7||q.id===11||q.id===16) {
    const d=Math.min(2,depth)
    p.light(f.x+f.nx*d,street+3.42,f.z+f.nz*d,5.6,0xffb369,.72)
  }
}

export function portal(p,m,side,id) {
  const f=m.faces.reduce((best,wall)=>{
    const angle=side*pi*.5
    const at=a=>a.nx*Math.sin(angle)+a.nz*Math.cos(angle)
    return at(wall)>at(best)?wall:best
  })
  const q=dimensions(f,id)
  f.alley=f.mural=false
  f.art=f.shopfront=true
  m.mural=false
  f.shopBlocks=[[-q.w*.5,q.w*.5]]
  install(p,f,q)
  q.cases=shops(q)
  const draw=(range,fn,layer)=>p.face(f,range,b=>{
    b.push(0,street,0)
    fn(b,q)
    b.pop()
  },layer)
  draw(202,stonework)
  draw(142,panes,'bourse')
  draw(118,facings)
  draw(68,details)
  draw(37,joinery)
}

function stonework(b,q) {
  const {w,gate,top,stone,posts,pier,section,paint,shop,lintel,depth,type,cornice}=q
  // The dark lining sits proud of the regular street storeys. The height
  // and width of the cut coincide with whole bays in that construction.
  b.box(0,top*.5,lining,w-.04,top,course,paint)
  for(const x of posts)b.box(x,top*.5,section*.5,pier,top,section,shop?paint:stone)
  b.box(0,cornice-.105,.39,w+.08,.42,.83,shop?bronze:stone)
  if(!shop) {
    b.box(0,lintel+.19,depth*.5,gate+1.34,.38,depth,paint)
    b.box(0,lintel+.19,depth+.026,gate+1.4,.168,.085,brass)
  } else if(type==='case'){
    b.box(0,lintel+.12,.525,w-.3,.24,1.05,paint)
    b.box(0,lintel+.028,1.052,w-.26,.11,.065,brass)
  } else {
    const c=q.id%2?green:canvas
    const a=w/2-.15, h=lintel+.58
    b.quad([-a,lintel,depth],[a,lintel,depth],[a,h,.15],[-a,h,.15],c)
    b.quad([-a,h-.074,.15],[a,h-.074,.15],[a,lintel-.074,depth],[-a,lintel-.074,depth],bronze)
    b.box(0,lintel-.046,depth-.022,w-.3,.243,.078,c)
    for(const x of [-a,a])b.tri([x,lintel,.16],[x,lintel,depth],[x,h,.16],c)
  }
}

function facings(b,q) {
  const {w,gate,steps,rise,tread,stone,posts,section,pier,paint,top,
    lintel,fan,arch,depth,sill,shop}=q
  for(let i=0;i<steps;i++) {
    const d=tread-i*.29
    b.box(0,rise*(i+.5)/steps,d/2,gate-.38,rise/steps,d,stone)
    panel(b,0,rise*(i+.77)/steps,d+.018,gate-.38,.034,brass)
  }
  for(const s of [-1,1]) {
    const x=(w+gate)*.25*s
    b.box(x,sill*.5,.18,(w-gate)*.5,sill,.36,shop?paint:slate)
    b.box(x,sill,.23,(w-gate)*.5,.086,.44,brass)
    b.box(x,lintel-.044,.17,(w-gate)*.5,.2,.31,bronze)
    const width=(gate-pier-Math.min(3.04,gate-pier-.12))*.5
    if(width>.27) {
      const x=(gate-pier-width)*.5*s
      panel(b,x,(lintel+rise)/2,.184,width-.023,lintel-rise-.14,pane)
      panel(b,x,lintel*.62,.216,.11,lintel*.65,lit)
    }
  }
  for(const x of posts){
    b.box(x,.38,section/2,pier+.1,.77,section+.065,shop?bronze:slate)
    b.box(x,top-.59,section/2,pier+.15,.49,section+.142,shop?brass:stone)
    panel(b,x,top*.5,section+.028,pier*.36,top-1.72,shop?brass:rail)
  }
  if(arch||fan) {
    const aw=gate+1.54
    b.box(0,lintel+.422,depth*.5,aw,.105,depth+.13,brass)
    b.box(0,lintel-.036,depth*.49,gate+.83,.085,depth-.16,bronze)
  }
  galleries(b,q)
  if(q.clock)b.box(q.clock,2.82,1.08,.18,.84,.8,brass)
}

function details(b,q) {
  const {w,gate,top,posts,pier,section,shop,fan,arch,depth,lintel,stone,type,rise}=q
  const door=Math.min(3.04,gate-pier-.12)
  const h=lintel-.25-rise
  b.box(0,rise+h,.217,door+.09,.096,.18,brass)
  for(const x of [-door/2,0,door/2])b.box(x,rise+h/2,.226,.094,h,.096,charcoal)
  for(const x of [-door/4,door/4]){
    panel(b,x,rise+.18,.292,door/2-.065,.36,bronze)
    panel(b,x,rise+2.31,.279,door/2-.065,.176,brass)
    panel(b,x,rise+1.074,.274,door/2-.065,.072,rail)
  }
  for(const x of posts) {
    b.box(x,.87,section*.5,pier+.084,.11,section+.081,brass)
    if(shop)continue
    for(const s of [-1,1]) {
      const u=x+s*pier*.3
      panel(b,u,top*.5,section+.023,.07,top-2.14,brass)
      mark(b,x,top*.5-.18,u,top*.5,section+.038,.09,gold,.034)
      mark(b,u,top*.5,x,top*.5+.18,section+.038,.034,gold,.09)
    }
  }
  if(arch||fan) {
    const j=lintel+1.37,h=top-j-.81
    const radius=Math.min(gate/2-.34,h*.53)
    const crown=j+h-radius
    if(arch) {
      const n=14
      const point=(i,r,z)=>[Math.sin(i*pi/n-pi*.5)*r,crown+Math.cos(i*pi/n-pi*.5)*r,z]
      for(let i=0;i<n;i++) {
        const a=point(i,radius,.58),d=point(i,radius+.285,.58)
        const u=point(i+1,radius,.58),v=point(i+1,radius+.285,.58)
        b.quad(a,u,v,d,i%2?stone:umber)
        b.quad(a,u,point(i+1,radius,.14),point(i,radius,.14),bronze)
        b.quad(d,v,point(i+1,radius+.285,.14),point(i,radius+.285,.14),stone)
      }
      for(const x of [-1,1])b.box(x*(radius+.14),(j+crown)/2,.355,.29,crown-j,.445,stone)
      b.box(0,top-.71,.46,.47,.67,.37,brass)
    } else {
      for(let i=-3;i<=3;i++) {
        const x=i*gate*.097
        const y=j+h-Math.abs(i)*.51
        b.box(x,y-.23,.25,.25,.84,.34,brass)
        if(Math.abs(i)===3)mark(b,x,y-.65,x*1.36,j-.81,.366,.074,brass,.146)
      }
    }
    tracery(b,q)
    if([0,7,11,16].includes(q.id))standards(b,q)
    for(let i=-3;i<=3;i++){
      b.box(i*gate/7.3,lintel-.096,depth*.6,.16,.066,.16,glint)
    }
  } else {
    if(type==='awning'){
      const n=Math.round(w*2.3)
      for(let i=0;i<=n;i++) {
        const x=(w-.48)*(i/n-.5)
        if(i%3===1) {
          b.quad([x-.077,lintel+.02,depth+.02],[x+.077,lintel+.02,depth+.02],
            [x+.077,lintel+.598,.165],[x-.077,lintel+.598,.165],line)
          panel(b,x,lintel-.068,depth+.031,.154,.196,line)
        }
      }
    }
  }
  if(q.clock) {
    b.box(q.clock,3.302,.78,.12,.099,1.34,brass)
    b.box(q.clock,3.21,1.08,.093,.21,.11,bronze)
  }
}

function joinery(b,q){
  const {gate,rise,lintel,shop,arch,depth}=q
  for(const s of [-1,1]){
    const x=s*.22
    b.rod([x,rise+.91,.348],[x,rise+1.44,.348],.029,gold,6)
    for(const y of [.95,1.4])b.box(x,rise+y,.296,.058,.049,.106,brass)
    const a=s*gate*.5
    const y=shop?2.45:2.95
    b.box(a,y,q.section+.05,.24,.91,.22,bronze)
    b.box(a,y,q.section+.153,.169,.79,.12,lit)
    for(const h of [-.42,.42])b.box(a,y+h,q.section+.14,.26,.108,.18,brass)
    if(arch&&depth>2.1)b.beam([a,lintel+1.61,.76],[a,lintel+.36,depth-.29],.066,.066,brass)
  }
  counter(b,q)
  // Frequently used kick plates are bright at the middle of each leaf.
  for(const s of [-1,1]) {
    mark(b,.23*s,.145+rise,.63*s,.131+rise,.308,.022,brass,.013)
    mark(b,.25*s,.254+rise,.55*s,.25+rise,.308,.013,gold,.007)
  }
}

// Stiffened street pennants project over a few of the grand steps.
// Each sewn length is held on two crossbars. A shallow fold catches
// the last western light as you look along the pavement.
function standards(b,q) {
  const reach=q.depth-.1, heel=q.section+.088
  const h=Math.min(3.65,q.top-q.lintel-1.94)
  const w=Math.min(1.38,reach-heel)
  if(w<.8||h<1.9)return
  const y=q.top-1.27
  const c=q.id%2?canvas:green
  const foot=y-h
  for(const x of [q.posts[0],q.posts[2]]){
    b.box(x,y,q.section,.218,.31,.182,brass)
    b.box(x,foot,q.section,.218,.31,.182,brass)
    for(const t of [y,foot]){
      b.box(x,t,heel+w*.5,.086,.071,w+.37,bronze)
      b.rod([x,t,heel+w+.105],[x,t,heel+w+.247],.074,gold,5)
    }
    b.push(x,0,heel+.5*w,pi*.5)
    const at=(u,v)=>[(u-.5)*w,foot+v*h,.073*Math.sin(pi*u)*Math.sin(pi*v)]
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      const a=i/3,d=(i+1)/3,l=j*.5,t=(j+1)*.5
      b.quad(at(a,l),at(d,l),at(d,t),at(a,t),c)
    }
    for(const s of [-1,1]){
      const z=s>0?.102:-.037
      panel(b,0,foot+h*.106,z,w*.9,.067,brass)
      panel(b,0,foot+h*.851,z,w*.9,.083,brass)
      const k=w*.292
      mark(b,-k,foot+h*.463,0,foot+h*.648,z,.085,gold)
      mark(b,k,foot+h*.463,0,foot+h*.648,z,.085,gold)
      mark(b,-k,foot+h*.463,0,foot+h*.266,z,.045,gold)
      mark(b,k,foot+h*.463,0,foot+h*.266,z,.045,gold)
    }
    b.pop()
  }
}
