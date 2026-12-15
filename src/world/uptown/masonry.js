import { passages } from './plan.js'
import { course, panel, pilaster } from './relief.js'
import { terrace } from './terraces.js'
import { dye } from './shells.js'

const metal=(color,glow=0)=>({kind:'iron',color,glow})
const dark=metal(0x312638), rivet=metal(0x8f7569)
const lamp=metal(0xffbc78,-1.48)
const enamel=[metal(0x508585),metal(0x925252),metal(0x345063),metal(0x8d735a)]

// Clearances around each elevation. Don't decorate a blocked party wall,
// and keep known paths through the piers clear for the sky galleries.
function streetFace(f,sites) {
  const {r,x,z,nx,nz,width}=f
  let ground=f.grid.base, space=Infinity
  for(const q of sites) {
    if(q===r||q.k!==r.k||q.n!==r.n||q.top<=ground)continue
    const dx=q.x-x,dz=q.z-z
    const depth=(nx?q.w:q.d)*.5
    const gap=dx*nx+dz*nz-depth
    if(gap<-.01)continue
    const overlap=(width+(nx?q.d:q.w))*.5-Math.abs(dx*nz-dz*nx)
    if(overlap<=.01)continue
    if(gap<.01 && overlap>width*.55)ground=Math.max(ground,q.top+.416)
    if(overlap>width*.15)space=Math.min(space,gap)
  }
  for(const q of passages) {
    const dx=q.x-x,dz=q.z-z
    const along=dx*nz-dz*nx, out=dx*nx+dz*nz
    const half=(nx?q.w:q.d)*.5
    if(Math.abs(out-half)<.01 && Math.abs(along)<width*.5 && q.top>r.base && q.base<r.top) {
      f.portal={id:passages.indexOf(q),x:along,w:nx?q.d:q.w,base:q.base,top:q.top,open:q.open}
    }
  }
  f.clearance=space
  f.foot=ground
}

function casing(kit,f) {
  const {r,grid:g,width,foot,portal}=f
  const {type,top,palette:p}=r
  const key=r.key
  const steel=type==='office'||type==='glass'
  const office=type==='office', classic=type==='deco'
  const lofty=type==='mill', house=type==='home', suite=type==='suite'
  const heir=key%7, stock=key%4
  const pigment=steel ? enamel[stock] : p.lintel
  const skin={kind:steel?'zinc':'stone',color:dye(r.color,1.13)}
  const radius=width*.5
  const shaft=classic||lofty||steel||suite&&heir%3===1
  const stride=lofty||classic&&stock===1 ? 1 : steel ? (office?2:2+heir%4) : suite?3:2
  const reach=steel?.146:classic?.213:lofty?.163:.124
  const girth=steel?(office?.184:.139):Math.min(g.pitch*(1-g.xFill)*.57,lofty?.63:classic?.71:.49)
  const topY=top-(classic?.37:.255), start=foot+.03
  if(topY<=start)return
  const clear=x=> !portal||Math.abs(portal.x-x)>portal.w*.5+.94
  // The corner posts read across an avenue. The middle ribs resolve
  // as the player approaches the light and shade between the windows.
  kit.face(f,410,b=>{
    for(const sign of [-1,1]) {
      const offset=steel?.103:Math.min((1-g.xFill)*g.pitch*.21,.27)
      const x=sign*(radius-offset)
      pilaster(b,x,start,topY,offset*2-.025,reach,skin,p.rail,offset*.19)
    }
    if(!shaft || f.flat || f.blank)return
    const pitch=g.pitch
    for(let j=1;j<g.cols;j++){
      const x=j*pitch-radius
      if(Math.min(j,g.cols-j)%stride || !clear(x)) continue
      const bold=classic && j===1 || key%5===4 && j%4===2
      const front=bold?p.coping:lofty?skin:pigment
      pilaster(b,x,start,topY,girth*(bold?1.17:1),reach,front,p.base,steel?0:girth*.109)
    }
  })
  if(f.flat||f.blank)return
  const interval=lofty ? 4+stock : suite ? 3+stock : classic?5+heir%4:office?2+stock:6+heir
  kit.face(f,218,b=>{
    if(topY-start>2.4)course(b,0,width-.08,start,.175,reach+.075,p.shade,p.lintel)
    if(!house || key%2){
      for(let j=interval;j<g.rows;j+=interval){
        const y=g.base+g.rise*j
        if(y<start+.72 || portal && y>portal.base-.8 && y<portal.top+4)continue
        const steelband=steel&&key%3!==0
        const broad=lofty||classic
        const h=steelband?.29:(broad?.238:.163)
        const sty=steelband?p.shade:classic&&heir%2?p.rail:p.lintel
        course(b,0,width-.033,y-h*.54,h,reach+.042,sty,p.coping)
        if(broad)panel(b,0,y-h*.53-.094,.083,width-.081,.095,p.shade)
        if(steelband && j%2===0)panel(b,0,y-.043,reach+.062,width-.19,.052,p.rail)
      }
    }
    if(shaft && classic){
      for(let j=1;j<g.cols;j++)if(Math.min(j,g.cols-j)%stride===0) {
        const x=g.pitch*j-radius
        if(!clear(x))continue
        panel(b,x,start,reach+.025,.142,topY-start,p.rail)
      }
    }
  })
}

// The attic story, right up to the sharp edge of the roof. Brick ribs,
// cast corbels and small gilded fronts each follow the window spacing.
function attic(kit,f) {
  const {r,width,grid:g,foot}=f
  const {top,palette:p,type,key}=r
  if(f.flat||f.blank||top-foot<3)return
  const hotel=type==='deco', mill=type==='mill', home=type==='home'
  const tin=type==='office'||type==='glass'
  const gilded={kind:'zinc',color:key%2?0xbe885b:0xae7754}
  if(tin || type==='suite' && key%3!==0){
    kit.face(f,204,b=>{
      const plain=key%3
      course(b,0,width-.045,top-.375,.191,.218,plain?p.rail:p.lintel,p.lip)
      if(!plain||!r.free)panel(b,0,top-.166,.249,width-.093,.047,plain?dark:gilded)
    })
    return
  }
  kit.face(f,170,b=>{
    const y=top-(hotel?.49:.427)
    course(b,0,width-.056,y,.138,.205,p.base,p.lintel)
    if(home && key%3!==2){
      panel(b,0,y+.141,.217,width-.12,.113,p.shade)
      panel(b,0,y+.264,.264,width-.127,.088,p.coping)
    }
    if(!hotel && !mill && !home)return
    const step=mill?g.pitch:home?g.pitch*.5:g.pitch
    const count=Math.floor((width-.33)/step+.31)
    for(let j=1;j<count;j++){
      const x=(j-count*.5)*step
      if(hotel) {
        const extent=key%3===2?.417:.241
        const corner=(j===1||j===count-1)
        const h=corner?.77:.43, w=corner?.386:.194
        panel(b,x,top-.42,.264,w*1.93,h,p.coping)
        panel(b,x,top-.38,.283,w*.69,h-.081,gilded)
        if(corner)course(b,x,w*2.4,top+.195,.185,extent,p.rail,p.lip)
      }else if(mill) {
        const span=Math.min(.79,g.pitch*.31)
        panel(b,x,top-.81,.195,span,.394,p.lintel)
        course(b,x,span+.092,top-.578,.161,.227,p.rail,p.lip)
      }else{
        const w=j%2?.224:.347
        const hi=top-.047,lo=top-.427
        b.quad([x-w/2,lo,.216],[x+w/2,lo,.216],[x+w/2,hi,.39],[x-w/2,hi,.39],p.rail)
      }
    }
  })
}

function door(b,x,base,w,d,p,industrial) {
  const h=industrial?2.68:2.4
  const head=base+h
  const brass={kind:'zinc',color:0xbe8852}
  const steel=industrial?metal(0x4a535a):metal(0x455066)
  panel(b,x,base,.065,w+.51,h+.34,p.shade)
  panel(b,x,base,.084,w+.23,h+.13,dark)
  panel(b,x,base+.035,.115,w,h-.066,steel)
  for(const sign of [-1,1]){
    const a=x+sign*(w*.5+.116)
    pilaster(b,a,base,head+.18,.19,d,p.rail,p.shade,.022)
    panel(b,x+sign*(w*.5-.07),base+.11,.143,.061,h-.235,p.lintel)
  }
  if(industrial){
    for(let i=0;i<8;i++)panel(b,x,head-.7+i*.061,.138,w*.69,.035,dark)
    panel(b,x,head-.94,.151,.28,.112,p.lintel)
  }else{
    panel(b,x,head-1.018,.14,w*.68,.858,dark)
    panel(b,x,head-.967,.156,w*.68-.073,.766,{color:0xd99673,kind:'glass',glow:-.94})
    panel(b,x,head-.962,.171,.052,.758,rivet)
    panel(b,x,head-.442,.185,w*.68,.043,rivet)
  }
  const hand=x+w*.293
  panel(b,hand,base+.86,.171,.103,.39,dark)
  b.box(hand,base+1.073,.194,.052,.316,.081,brass)
  course(b,x,w+.57,head+.155,.114,d+.084,p.lintel,p.lip)
  panel(b,x,head+.073,d+.025,.446,.067,lamp)
  course(b,x,w+.33,base,.063,d+.084,dark,rivet)
}

function service(kit,r) {
  if(r.ground){
    for(const f of r.faces) {
      if(f.street||f.clearance<1.1||f.foot> -14||f.blank)continue
      const {width,seed}=f
      const p=r.palette,h=-19.19
      kit.face(f,109,b=>{
        const dx=(seed%5-2)*width*.089
        const side=dx>0?-1:1
        const opening=side*width*.29
        const cover=Math.min(width*.21,4.6)
        panel(b,0,h,.044,width,.41,p.shade)
        panel(b,0,-14.57,.062,width,.21,p.rail)
        door(b,dx,h,1.26,.179,p,true)
        panel(b,opening,h+.35,.073,cover,2.19,dark)
        for(let j=0;j<5;j++)panel(b,opening,h+.49+j*.416,.117,cover-.06,.3,p.base)
        const pipe=side*width*.433
        f.service={dx,opening,cover,pipe}
        pilaster(b,pipe,h,-14.39,.14,.139,p.rail,dark,.032)
        for(let j=0;j<3;j++)panel(b,pipe,h+.27+j*1.915,.16,.237,.105,rivet)
      })
    }
    return
  }
  // Staff doors, flanking vents and a strip of old bituminous flashing
  // on the terrace with the most standing room.
  let f,room=-1
  for(const q of r.faces) {
    if(q.portal||q.clearance<1.4)continue
    if(q.terrace>room){room=q.terrace;f=q}
  }
  if(!f||room<2.3)return
  const {grid:g,width}=f
  const p=r.palette
  const x=(Math.floor(g.cols*.54)+.5)*g.pitch-width*.5
  terrace(kit,f,x)
  const service=r.type==='mill'||r.type==='office'
  const base=r.base
  kit.face(f,255,b=>{
    panel(b,x,base,.038,g.pitch-.028,g.rise,p.base)
    panel(b,x,base+.054,.057,g.pitch-.331,g.rise-.207,p.shade)
    course(b,x,g.pitch-.033,base+g.rise-.182,.141,.162,p.rail,p.lip)
  })
  kit.face(f,120,b=>{
    door(b,x,base,Math.min(1.31,g.pitch*.61),.185,p,service)
    for(const side of [-1,1]){
      const u=x+side*(g.pitch*.5-.146)
      panel(b,u,base+.058,.105,.094,g.rise-.25,p.rail)
      for(let j=0;j<3;j++)panel(b,u,base+.483+j*.87,.124,.136,.056,rivet)
    }
    if(width>22) {
      const a=x-2*g.pitch
      const w=Math.min(2.3,g.pitch*.83)
      panel(b,a,base+.115,.143,w,g.rise-.237,p.rail)
      panel(b,a,base+.295,.171,w-.12,g.rise-.638,dark)
      const n=13, step=(g.rise-.784)/n
      for(let k=0;k<n;k++)panel(b,a,base+.38+k*step,.187,w-.25,step*.53,p.base)
    }
  })
}

export function masonry(kit) {
  const groups=new Map()
  for(const r of kit.lots) {
    const id=r.k*100+r.n
    if(!groups.has(id))groups.set(id,[])
    groups.get(id).push(r)
    for (const f of r.upper?.faces??[]) {
      f.terrace=(f.nx?r.w:r.d)*.5-(f.x-r.x)*f.nx-(f.z-r.z)*f.nz
    }
  }
  for(const group of groups.values())for(const r of group){
    for(const f of r.faces){
      streetFace(f,group)
      if(f.mill)continue
      if(r.k===0&&r.n===5 || r.k===2&&r.n===6 || r.k===1&&r.n===4)continue
      casing(kit,f)
      attic(kit,f)
    }
    service(kit,r)
  }
}
