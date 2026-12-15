import { panel } from '../relief.js'
import { arch, cap, opening, leader, ventilator, leftRight, iron, stone, brick,
  mint, green, pearl, brass, buff, zinc, ink, alloy, basalt, ash } from './front.js'

// Old wire works. The spool is still painted on the wall facing the El.
// Windows on the party side begin above the adjoining house. The freight
// shaft has been opened up for studios on alternate floors.
export function wire(q) {
  const {f,n,m,w,base,top,pitch,rise,x,y,work,pier,set,print,course}=q
  const clay=brick(0xa86044), soot=brick(0x703942)
  const loading=f.nx>0, shaft=n-2, first=f.nx<0?8:0
  const sash={fill:.565,color:0x86423a,silver:.127}
  const loft={fill:.676,color:0x713d42,silver:.075}
  const hoist={fill:.646,color:0x562c38,type:'suite',silver:.15}
  const shut={color:0x5c3540}
  if(first)set({color:0x83413a},0,n,0,first)
  set(sash,0,n,first,m-2)
  set(loft,0,n,m-2)
  cap(q,soot,buff,clay)
  const door=j=>j===1||j===2||j===7||j===9||j===11
  if(loading){
    set(hoist,shaft,shaft+1,0,m-2)
    for(let j=0;j<m-2;j++)if(door(j))set(shut,shaft,shaft+1,j,j+1)
  }
  const shutters=loading?{1:{6:2,10:1},2:{5:-1},3:{8:-1},5:{3:-1,8:-1}}:
    {0:{10:1},2:{9:2},4:{11:-1}}
  for(let i=0;i<n;i++) {
    for(let j=first;j<m;j++){
      if(loading&&i===shaft&&j<m-2)continue
      const a=j>=m-2?loft:sash
      opening(q,i,j,a,ash,soot,shutters[i]?.[j])
    }
  }
  for(const s of leftRight)pier(s*(w*.5-.276),y(first)+.215,top-y(first)-.68,.519,.138,clay,soot)
  for(const j of first?[m-2]:[3,m-2]){
    course(y(j)-.18,.217,.171,soot,buff)
    course(y(j)+.05,.111,.211,clay,buff)
  }
  for(let i=1;i<n;i++) {
    if(loading&&(i===shaft||i===shaft+1))continue
    const u=x(i)
    for(let j=first+1;j<m-2;j++)if(j!==3)print('tie',u,y(j)-.246,.076,.47,.47,iron(0xe6cfb4),126)
  }
  if(!loading)return
  for(const [i,j] of [[0,7],[2,6],[2,10],[3,8],[5,7],[1,2]])ventilator(q,i,j,sash)
  const u=x(shaft+.5),v=y(m-2)
  for(const side of leftRight) {
    const edge=u+side*pitch*.482
    pier(edge,base+.212,v-base-.23,.372,.175,soot,basalt)
    pier(edge,base+.22,v-base-.35,.114,.193,clay,basalt,.022)
  }
  for(let j=0;j<m-2;j++) {
    const h=y(j)
    if(door(j)) {
      const width=pitch*.699
      work(276,b=>{
        panel(b,u,h+.212,.037,width+.195,rise-.457,ink)
        panel(b,u,h+rise-.312,.148,width+.556,.162,alloy)
        panel(b,u+.064,h+rise-.171,.161,width+.408,.042,zinc)
      })
      print('doors',u,h+.222,.089,width,rise-.642,
        iron(j===7||j===2?0xfff9d7:0xada9ac),Infinity,j===9)
      work(109,b=>{
        for(const side of leftRight){
          const a=u+side*.978
          panel(b,a,h+rise-.577,.175,.124,.346,ink)
          panel(b,a,h+rise-.325,.19,.273,.17,alloy)
          panel(b,a,h+rise-.316,.197,.205,.084,brass)
          b.box(u+side*.295,h+1.456,.131,.048,.29,.093,alloy)
        }
      })
    }
    course(h+.015,.171,.202,alloy,buff,u,pitch-.461,277)
  }
  leader(q,x(1)-.37,base+.242,top-.351)
}

// A shallow-bay refrigerated store with just a few windows on the ice
// floor. The narrow locker rooms above the fire stair are still occupied.
export function cold(q) {
  const {n,m,f,w,x,y,pitch,rise,base,top,work,set,print,pier,course}=q
  const marine=brick(0x59515a), ivory=stone(0xb09780)
  const south=f.nz<0,east=f.nx>0
  const white={color:0x997263,type:'home',fill:.374,silver:.197}
  const steel={color:0x4d5262,fill:.853,silver:.08}
  const clerestory={color:0x845d53,fill:.637,height:.396,silver:.144}
  set(white)
  set(steel,0,n,0,2)
  set(steel,0,n,m-1)
  set(clerestory,0,n,3,4)
  if(east) {
    const end=n-2, from=m-4
    const span=pitch*end,u=x(end*.5)
    set({color:0x544451},0,end,from,m-1)
    print('ice',u,y(from)+.42,.044,span-.715,rise*3-.697,
      {kind:'brick',color:0xe7ded5,ao:.88},Infinity)
    leader(q,x(end),base+.27,top-.46)
  }
  if(south){
    set(steel,1,2,2,m-1)
    for(let j=2;j<m-1;j++)opening(q,1,j,steel,marine,basalt)
  }
  for(const s of leftRight)pier(s*(w*.5-.343),base+.102,top-base-.364,.637,.144,ivory,ash)
  for(const j of [2,4,m-4,m-1]){
    course(y(j)-.254,.36,.158,marine,ivory)
    work(291,b=>panel(b,0,y(j)+.061,.193,w-.18,.14,ivory))
  }
  if(east||south) {
    const u=x(east?4.5:3.5),v=y(m-1)+rise*(1-f.yFill)*.5
    const size=rise*f.yFill
    work(210,b=>{
      panel(b,u,v,.038,size+.31,size,green)
      panel(b,u,v+.085,.058,size-.16,size-.17,ink)
    })
    print('fan',u,v+.096,.083,size-.19,size-.19,iron(0xe0ebeb),201,!east)
    const cold={kind:'glass',color:0x88b8bd,glow:-.45}
    const a=x(east?5.5:4.5)
    work(161,b=>{
      for(let i=-1;i<=1;i++){
        const f=a+.93*i
        panel(b,f,v+.17,.027,.86,.57,cold)
        panel(b,f,v+.81,.028,.86,.56,{...cold,ao:i===0?.91:.72})
        b.tri([f-.43,v+.17,.046],[f-.13,v+.17,.046],[f-.43,v+.74,.046],mint)
      }
      panel(b,a,v+.747,.061,2.78,.067,alloy)
      panel(b,a,v+.062,.089,2.93,.092,mint)
    })
  }
  if(south){
    leader(q,x(4),y(2)+.21,top-.43)
    for(const [i,j] of [[3,6],[4,8],[2,4]])ventilator(q,i,j,white)
    for(const j of [6,7,8])opening(q,3,j,white,ivory,basalt,j===7?-1:0)
  }
  cap(q,green,ivory,mint)
}

// The wool exchange was reskinned in two campaigns. Stone fluting and a
// clock face towards the water, tall paired lights on the receiving court.
export function exchange(q) {
  const {n,m,f,w,base,top,x,y,pitch,rise,set,pier,print,work,course}=q
  const brown=brick(0x78433e), lion=stone(0xbc875d)
  const water=f.nx>0
  const split=!f.street && f.nx<=0
  const glass={fill:split?.59:.405,type:'home',panes:split?2:1,color:0xa16449,silver:.213}
  const topLight={fill:.622,type:'deco',color:0xb5825b,height:.64,silver:.064}
  const den={fill:.723,color:0x774148,silver:.166}
  set(glass)
  set(den,0,n,0,2)
  set(topLight,0,n,m-3)
  const lo=Math.floor((n-1)*.5),hi=n-lo
  for(let i=0;i<=n;i++){
    const outer=i===0||i===n
    const u=outer?Math.sign(i-1)*(w*.5-.306):x(i)
    const trunk=i===lo||i===hi
    const girth=outer?.547:trunk?1.058:.413
    const v=y(2)+.192, stop=trunk||outer?top-.441:y(m-3)
    pier(u,v,stop-v,girth,.132,lion,brown)
    if(trunk) {
      work(302,b=>panel(b,u,v+.056,.159,.243,stop-v-.134,pearl))
      work(164,b=>{
        for(const s of leftRight)panel(b,u+s*.272,v+.524,.167,.07,stop-v-1.012,brown)
      })
    }
  }
  for(const j of [2,m-3]) {
    course(y(j)-.498,.468,.17,brown,buff)
    course(y(j)-.044,.247,.204,lion,pearl)
  }
  if(water){
    const width=(hi-lo)*pitch
    const size=Math.min(6.552,width-.57)
    const v=y(m-3)+.245
    set({color:0x673c42},lo,hi,m-3)
    work(457,b=>{
      panel(b,0,v+.042,.04,width-.95,top-v-.451,green)
      panel(b,0,top-.581,.156,width-.832,.212,brass)
      for(const side of leftRight) {
        const edge=side*(width*.5-.367)
        panel(b,edge,v,.161,.211,top-v-.555,pearl)
      }
    })
    const centre=top-size*.5-1.102
    print('clock',0,centre-size*.5,.107,size,size,{kind:'ceramic',glow:-.98},Infinity)
    const h=centre-size*.5-v-.763
    work(261,b=>{
      for(let j=-2;j<=2;j++){
        const u=j*width*.129
        panel(b,u,v+.226,.084,width*.083,h,ink)
        panel(b,u,v+.237,.105,width*.028,h-.042,brass)
      }
    })
  }
  for(let i=0;i<n;i++)if(!water||i<lo||i>=hi){
    const u=x(i+.5)
    const v=top-rise*(1-topLight.height)*.5
    arch(q,u,v,pitch*topLight.fill,true)
  }
  if(f.nz<0) {
    // Paired windows in the counting room. Bronze fan grilles below
    // the sills catch the last light in the recess between the piers.
    const count={...glass,type:'deco',fill:.619}
    set(count,lo,hi,2,m-3)
    const u=x(lo+.5)
    for(let j=2;j<m-3;j++){
      const v=y(j+.5)-rise*f.yFill*.5
      const a=pitch*count.fill
      course(v-.18,.18,.199,brick(0x744446),pearl,u,a+.28,168)
      work(172,b=>{
        panel(b,u,v-1.19,.044,a+.11,.93,green)
        for(const k of [-1,0,1]){
          const x=u+k*.45
          b.quad([x-.059,v-1.15,.062],[x+.059,v-1.15,.062],
            [x+k*.43+.062,v-.324,.062],[x+k*.43-.062,v-.324,.062],brass)
        }
        panel(b,u,v,.051,.114,rise*f.yFill,brass)
      })
    }
    for(const [i,j] of [[1,8],[5,4],[5,5],[6,8],[2,7],[1,2]]) {
      opening(q,i,j,glass,lion,basalt,i===6?1:i===2?-1:0)
    }
    for(const j of [2,4,8,9])for(const i of [1,2,5])
      print('tie',x(i)-.46,y(j)+.075,.045,.52,.52,iron(0xffebc6),120)
    leader(q,x(6)-.44,y(2)+.21,y(m-3)-.55)
  }
  cap(q,brown,pearl,lion)
}
