import { panel } from '../relief.js'
import { arch, cap, leader, ventilator, leftRight, iron, brick,
  mint, green, buff, zinc, ink, alloy, basalt, ash } from './front.js'

// A long steel-framed loft above the paint shop. The boiler flues follow
// a blind bay to the roof. The two big exhaust fans beside the folding
// panes pull air through the old drying room.
export function varnish(q) {
  const {n,m,base,top,f,x,y,rise,pitch,w,pier,course,work,set,print}=q
  const high=!f.r.ground
  const east=f.nx>0
  const rib=brick(0x7f4955), frame=iron(0x36303e), band=brick(0x4c384a)
  const lower={fill:.518,color:0x6b3542,silver:.107}
  const upper={fill:.913,type:'office',color:0x47384c,silver:.038}
  const steel={fill:.785,color:0x394459,silver:.112}
  const quiet={fill:.375,type:'home',color:0x6d3545,silver:.176}
  const end=n-1
  set(high?upper:lower)
  set(high?lower:steel,0,n,0,1)
  set(steel,0,n,m-2)
  const start=high?1:0
  set(quiet,0,1,start,m-2)
  set(quiet,end,n,start,m-2)
  const vent=high&&east
  const k=4
  if(vent)set({color:0x472f43},k,k+1,1,m-2)
  for(const s of leftRight){
    const u=s*(w*.5-pitch)
    pier(u,base+.312,top-base-.64,.516,.159,rib,basalt)
    pier(s*(w*.5-.437),base+.25,top-base-.599,.794,.182,rib,basalt)
  }
  if(high)for(let j=1;j<m-2;j++){
    const v=y(j),span=pitch*(n-2)
    work(294,b=>{
      panel(b,0,v+.356,.041,span-.58,.375,band)
      panel(b,0,v+.322,.089,span-.58,.093,zinc)
      panel(b,0,v+.701,.098,span-.56,.135,frame)
      panel(b,0,v+rise-.762,.065,span-.54,.196,frame)
    })
  }
  for(const j of [1,m-2])course(y(j)-.14,.324,.217,frame,zinc)
  if(vent){
    const u=x(k+.5),v=y(1)+.166,h=y(m-2)-v
    const size=pitch*.698
    work(308,b=>{
      panel(b,u,v,.102,pitch-.146,h,band)
      for(const side of leftRight){
        panel(b,u+side*pitch*.405,v,.136,.197,h,frame)
        panel(b,u+side*pitch*.425,v,.143,.061,h,zinc)
      }
    })
    leader(q,u-pitch*.492,v,v+h)
    for(const [i,j] of [[2,6],[2,3],[3,5],[5,2],[6,7]])ventilator(q,i,j,upper)
    for(const j of [3,4]){
      const c=y(j+.5), r=size*.5
      work(279,b=>{
        panel(b,u,c-r-.148,.119,size+.227,size+.296,frame)
        panel(b,u,c-r-.076,.129,size+.093,size+.095,ink)
      })
      print('fan',u,c-r,.149,size,size,iron(j===4?0xdfc4b8:0xa1919a),390)
      course(c-r-.17,.108,.196,frame,zinc,u,size+.212,222)
      work(123,b=>{
        // Folded steel straps over the fan guards.
        for(const side of leftRight){
          const a=u+side*r*.57
          panel(b,a,c-r-.092,.182,.086,size+.188,frame)
          panel(b,a+.024,c-r-.092,.19,.025,size+.166,zinc)
        }
      })
    }
    for(const j of [1,2,5,6,7]){
      const c=y(j+.5)
      work(296,b=>{
        panel(b,u,c-.961,.115,size*.664,1.922,ink)
        panel(b,u,c-.904,.121,size*.601,1.811,alloy)
      })
      work(163,b=>{
        for(let a=-3;a<=3;a++){
          const t=c+.228*a
          panel(b,u,t-.044,.139,size*.61,.12,ink)
          panel(b,u,t+.069,.154,size*.61,.063,zinc)
        }
      })
    }
  }
  cap(q,frame,zinc,rib)
}

// The bonded stores beside the El have a narrow stair and lift in a
// fireproof enclosure. Punched lights on the exposed side of the tower,
// two little windows to a bay where the stock rooms became apartments.
export function bonded(q) {
  const {f,n,m,w,x,y,pitch,rise,top,base,work,set,pier,course}=q
  const short=n===3,track=f.nz<0
  const colour=short?0x843e35:0xa76846
  const trim=brick(short?0x763237:0x8c453e)
  const bays={type:'home',fill:f.street?.366:.538,color:colour,silver:.164,panes:f.street?1:2}
  const enclosure={type:'suite',fill:.344,color:0x673444,silver:.044}
  const attic={fill:.581,color:0x813f3e,silver:.082}
  const steel={fill:.763,color:0x56414a,silver:.137}
  const first=short?1:n-2,shoulder=m-(short?2:3)
  set(bays)
  set(steel,0,n,0,2)
  set(attic,0,n,shoulder)
  set(enclosure,first,first+1,2,shoulder)
  if(track){
    set({color:0x642d35,levels:2,height:.12,fill:.604,silver:.07},first,first+1,2,shoulder)
  }
  for(const j of [2,shoulder]){
    course(y(j)-.247,.302,.184,trim,buff)
    course(y(j)+.08,.11,.207,buff,buff)
  }
  for(const s of leftRight){
    const u=x(first+.5)+s*pitch*.47
    pier(u,y(2),top-y(2)-.36,.526,.146,trim,basalt)
    pier(s*(w*.5-.337),base+.105,top-base-.426,.636,.158,trim,ash)
    work(280,b=>panel(b,u,y(shoulder)-.67,.161,.613,.441,buff))
  }
  for(let i=0;i<n;i++){
    const u=x(i+.5),h=rise*f.yFill
    arch(q,u,top-(rise-h)*.5,pitch*attic.fill)
    if(i===first)continue
    work(169,b=>{
      for(let j=2;j<shoulder;j++){
        const a=y(j+.5)-h*.5-.23
        panel(b,u,a,.102,pitch*(f.street?.477:.836),.235,buff)
      }
    })
  }
  leader(q,x(first+1)+.344,y(2)+.26,top-.358)
  cap(q,trim,buff,basalt)
}

// Narrow piers and plain expanses of brick on the smaller stores, with
// room for a row of clerestories or a mezzanine below the cast cornice.
export function store(q) {
  const {f,n,m,w,base,top,pitch,rise,x,y,work,set,course,pier}=q
  const {body,edge,steel,flank,crown=2}=f.mill
  const tint=brick(edge)
  const clear={fill:steel?.817:.414,color:body,type:steel?'mill':'home',silver:steel?.102:.188}
  const fringe={fill:steel?.388:.593,color:edge,type:steel?'home':'mill',silver:.091}
  const hall={fill:.729,height:.507,color:edge,silver:.127}
  const attic=m-crown
  set(clear)
  set(fringe,0,n,attic)
  set(hall,0,n,0,1)
  if(flank!==undefined) {
    const k=flank<0?n+flank:flank
    set(fringe,k,k+1,1,attic)
    for(const j of [k,k+1])if(j>0&&j<n)pier(x(j),y(1),top-y(1)-.29,.51,.143,tint,basalt)
  }
  if(steel){
    for(let i=2;i<n-1;i+=3)pier(x(i),base+.19,top-base-.498,.624,.128,tint,ash)
    for(let j=3;j<attic-1;j+=4)course(y(j)-.272,.498,.153,green,zinc)
  }else {
    for(let i=0;i<n;i++){
      const u=x(i+.5)
      if(n<=5||f.street){
        const h=pitch*fringe.fill
        arch(q,u,top-rise*(1-f.yFill)*.5,h)
        work(178,b=>panel(b,u,top-rise*(1+f.yFill)*.5-.281,.1,h+.51,.242,buff))
      }
    }
  }
  for(const s of leftRight)pier(s*(w*.5-.334),base+.198,top-base-.525,.608,.169,tint,basalt)
  course(y(1)-.186,.304,.186,steel?alloy:ash,steel?mint:buff)
  course(y(attic)-.416,.35,.182,steel?green:basalt,steel?mint:buff)
  work(260,b=>panel(b,0,y(attic)-.067,.188,w-.082,.196,steel?mint:buff))
  cap(q,tint,steel?zinc:buff,steel?alloy:ash)
}
