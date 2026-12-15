import {deck,edge,frame,gold,iron,lettersOn,line,paint,rail,salt,sides,soda,steel,tar} from './shop.js'
import {bitt,quay,slip,stripe} from './quay.js'
import {ring,rope} from './working.js'
import {bench} from './taxi.js'
import {skiff} from './loft.js'

const hull=paint(0x294f6d), cloud=paint(0xe2d7ba)
const reef=paint(0xb94335), marina=paint(0x467678)
const teak={kind:'wood',color:0xb27a56}, boards={kind:'wood',color:0x906c5d}
const pane={kind:'glass',color:0x457990}
const level=-20.91

export function yacht(ctx,b,n,x,z,size,yard,color) {
  const {solid}=frame(ctx,x,z,0,'pier')
  b.push(x,level,z)
  n.push(x,level,z)
  const profile=[.065,.69,1.25,1.68,2.01,2.26,2.34,2.34,2.26,2.09,1.82,1.61,1.4]
  const gunwale=(i,s,d=0)=>[profile[i]*s,d,size*(i/12-.5)]
  for(let j=0;j<12;++j) {
    for(const s of sides) {
      b.quad(gunwale(j,s),gunwale(j+1,s),gunwale(j+1,s,-.63),gunwale(j,s,-.63),cloud)
      b.quad(gunwale(j,s,-.63),gunwale(j+1,s,-.63),gunwale(j+1,s,-3),gunwale(j,s,-3),color)
      line(n,gunwale(j,s,-.47),gunwale(j+1,s,-.47),.067,color)
      line(n,gunwale(j,s,.03),gunwale(j+1,s,.03),.064,teak)
    }
    b.quad(gunwale(j,-1),gunwale(j+1,-1),gunwale(j+1,1),gunwale(j,1),teak)
    b.quad(gunwale(j,-1,-3),gunwale(j,1,-3),gunwale(j+1,1,-3),gunwale(j+1,-1,-3),tar)
    const width=profile[j]+profile[j+1]
    solid(0,level-1.5,size*((j+.5)/12-.5),width,3,size/12)
  }
  for(const i of [0,12]) {
    b.quad(gunwale(i,1),gunwale(i,-1),gunwale(i,-1,-3),gunwale(i,1,-3),color)
    n.box(0,-.12,size*(i/12-.5),profile[i]*2,.23,.13,cloud)
  }
  for(const s of sides) {
    for(const i of [1,3,5,9,11]) {
      line(n,gunwale(i,s),gunwale(i,s,.63),.028,edge)
      if(i!==5) line(n,gunwale(i,s,.63),gunwale(Math.min(i+2,12),s,.63),.022,edge)
    }
    line(n,gunwale(12,s),gunwale(12,s,.63),.034,edge)
    line(n,gunwale(1,s,.63),[0,.61,-size*.5],.028,edge)
    n.box(s*1.44,.091,-1.67,.24,.18,.49,edge)
    n.box(s*1.16,.24,size*.32,.47,.48,2.57,cloud)
    n.box(s*1.16,.47,size*.32,.52,.11,2.64,teak)
  }
  b.box(0,.56,-1.34,2.76,1.12,4.5,cloud)
  solid(0,level+.56,-1.34,2.76,1.12,4.5)
  n.box(0,1.09,-1.34,2.91,.19,4.74,edge)
  for(let i=0;i<4;++i) n.box(0,.67,-2.8+.97*i,2.85,.35,.78,pane)
  n.box(0,.44,.97,1.22,.88,.18,hull)
  n.box(0,1.23,-2.5,1.32,.17,1.35,steel)
  n.box(0,1.32,-2.5,.98,.094,1.16,pane)
  n.box(0,.39,3.92,.55,.78,.47,cloud)
  ring(n,0,.96,4.11,.36)
  line(n,[0,.77,3.91],[0,.96,4.11],.083,steel)
  for(let j=0;j<3;++j) {
    const u=.35*Math.cos(j*Math.PI/3), v=.35*Math.sin(j*Math.PI/3)
    line(n,[u,.96+v,4.11],[-u,.96-v,4.11],.029,teak)
  }
  ring(n,.59,-.51,size*.5+.14,.31,true)
  const top=[0,yard,-.91]
  b.rod([0,.94,-.91],top,.149,edge,7,.081)
  solid(0,level+(yard+1)*.5,-.91,.24,yard-1,.24,{r:.12})
  b.box(0,3.08,1.59,.23,.26,5.13,iron(0x775453))
  solid(0,level+3.08,1.59,.23,.26,5.13)
  // Furled mainsail in a long canvas cover, cinched to the boom.
  b.rod([0,3.37,-.92],[0,3.33,4.04],.31,color,7,.17)
  for(let j=0;j<5;++j) {
    const h=3.37-j*.008
    n.rod([0,h,-.67+j*1.06],[0,h,-.59+j*1.06],.32-j*.028,salt,7,.32-j*.028,false)
  }
  line(b,top,[0,.08,-size/2],.045,tar)
  line(b,top,[0,.14,size/2],.042,tar)
  b.box(0,yard*.55,-.91,3.51,.1,.15,steel)
  for(const s of sides) {
    line(b,top,[s*1.74,yard*.55,-.91],.046,steel)
    line(b,[s*1.74,yard*.55,-.91],[s*2.08,.07,-1.42],.046,steel)
    line(n,[s*1.74,yard*.55,-.91],[s*2.12,.09,.06],.036,tar)
    n.box(s*1.74,yard*.55,-.91,.12,.16,.13,soda)
  }
  n.box(0,yard,-.91,.23,.22,.24,soda)
  b.tri(top,[0,yard-1.2,-.91],[2.42,yard-.42,-.27],color===hull?reef:gold)
  b.tri([0,yard-1.36,-.91],[0,yard-2.23,-.91],[1.68,yard-1.71,-.41],cloud)
  n.pop()
  b.pop()
}

function moor(ctx,n,x,z,s) {
  const run=3.83,midpoint=x+run*.5*s
  const width=1.43, drop=deck-level
  ctx.solid(midpoint,(deck+level)*.5,z,width,.13,run,{yaw:s*Math.PI/2,slope:-drop/run,tag:'pier'})
  n.beam([x,deck,z],[x+run*s,level,z],width,.13,teak)
  for(let j=0;j<11;++j) {
    const t=j/10
    n.box(x+t*run*s,deck+.079-drop*t,z,.105,.084,width,edge)
  }
  for(const q of sides) {
    const v=z+q*(width*.5-.04)
    n.beam([x,deck,z+q*width*.5],[x+run*s,level,z+q*width*.5],.083,.21,hull)
    line(n,[x,deck+1.08,v],[x+run*s,level+1.08,v],.047,salt)
    for(const t of [0,.5,1]) {
      line(n,[x+t*run*s,deck-drop*t,v],[x+t*run*s,deck+1.09-drop*t,v],.038,steel)
    }
    bitt(ctx,n,x-.85*s,z+q*5.44)
    const cleat=x+3.88*s,at=z+q*4.01
    n.box(cleat,level+.09,at,.18,.19,.42,steel)
    rope(n,[x-.85*s,deck+.28,z+q*5.44],[cleat,level+.12,at],.38,.041,0xb39773)
  }
}

function clubhouse(ctx,b,n) {
  const x=760,z=-146.25
  const {solid,contact}=frame(ctx,x,z,0,'pier')
  b.push(x,deck,z)
  n.push(x,deck,z)
  // The lines of a tugboat wheelhouse carried up onto the boardwalk.
  b.box(0,2.24,0,14,4.48,10.3,cloud)
  solid(0,deck+2.24,0,14,4.48,10.3)
  b.box(0,4.39,0,15.12,.46,11.02,marina)
  solid(0,deck+4.39,0,15.12,.46,11.02)
  contact(0,deck,0,12,8.1,.51)
  n.box(0,.57,0,14.15,1.14,10.38,hull)
  n.box(0,1.11,0,14.26,.12,10.5,teak)
  for(const s of sides) {
    n.push(0,0,5.15*s,s>0?0:Math.PI)
    for(const q of sides) {
      n.box(q*4.21,2.28,.071,4.49,2.21,.14,marina)
      for(let i=-1;i<=1;++i) {
        n.box(q*4.21+i*1.414,2.28,.163,1.32,1.98,.09,
          q===1&&i<1 ? {kind:'glass',color:0xffc184,glow:-.94} : pane)
      }
      n.box(q*4.21,2.71,.24,4.31,.077,.11,cloud)
      n.box(q*4.21,1.28,.22,4.66,.19,.33,cloud)
      n.box(q*1.41,1.78,.17,.22,3.56,.38,teak)
      n.box(q*.63,1.53,.12,1.16,3.08,.26,marina)
      n.box(q*.63,2.02,.27,.89,1.59,.089,pane)
      n.box(q*.22,1.19,.34,.099,.43,.14,edge)
      n.box(q*1.61,2.89,.18,.25,.48,.25,soda)
    }
    n.box(0,3.79,.25,8.47,.91,.38,hull)
    lettersOn(n,'YACHT CLUB',0,3.79,.467,.59,salt)
    n.pop()
    for(let i=0;i<4;++i) {
      const v= -3.41+2.28*i
      n.rod([s*6.95,2.62,v],[s*7.17,2.62,v],.7,marina,10)
      n.rod([s*7.12,2.62,v],[s*7.21,2.62,v],.54,pane,10)
    }
    n.box(7.1*s,1.68,0,.16,.12,9.89,reef)
    rail(n,s*7.32,-5.35,s*7.32,5.35,4.63,salt,5)
    rail(n,-7.27,s*5.35,7.27,s*5.35,4.63,salt,7)
  }
  b.box(0,6.03,-1.03,9.47,2.83,5.81,cloud)
  solid(0,deck+6.03,-1.03,9.47,2.83,5.81)
  b.box(0,7.61,-1.03,10.18,.43,6.69,hull)
  solid(0,deck+7.61,-1.03,10.18,.43,6.69)
  n.box(0,6.4,-1.03,9.59,1.68,5.94,pane)
  for(let i=-4;i<=4;++i) n.box(i*1.09,6.4,-1.03,.076,1.83,6.06,cloud)
  n.box(0,5.61,-1.03,9.9,.19,6.17,reef)
  b.rod([0,7.83,-.32],[0,14.21,-.32],.116,tar,6,.059)
  solid(0,deck+11,-.32,.18,6.42,.18,{r:.09})
  for(const s of sides) {
    line(b,[0,14.09,-.32],[s*4.76,7.7,-.32],.04,tar)
    for(let j=1;j<=5;++j) {
      const u=s*.69*j,v=14.09-.93*j
      n.tri([u,v,-.32],[u+s*.46,v-.62,-.32],[u+.88,v-1.12,.41],[reef,gold,cloud][(j+s)%3])
    }
  }
  n.pop()
  b.pop()
}

function promenade(ctx,b,n) {
  for(const s of sides) {
    const x=760+s*7.34,z=-158.7
    b.push(x,deck+.47,z)
    n.push(x,deck+.47,z)
    skiff(b,n,s>0 ? marina : reef,ctx,x,z,.47)
    for(const q of sides) n.box(0,-.22,q*2.02,1.51,.5,.33,teak)
    n.pop()
    b.pop()
    ctx.contact(x,deck,z,2.35,4.88,.56)
    for(const v of [-171,-183,-196]) bench(ctx,n,x,v,s*Math.PI/2)
  }
  for(let j=0;j<90;++j) stripe(n,760,-136.19-j*.73,26.33,.043,0x6a504c)
  for(let i=0;i<20;++i) stripe(n,760,-153.62-i*2.43,.09,1.26,0xdfb789)
  for(const x of [747.18,772.82]) {
    for(const z of [-139.92,-150.81,-163.23,-181.98,-201.64]) {
      b.box(x,deck+1.06,z,.35,2.12,.35,marina)
      n.box(x,deck+2.26,z,.39,.24,.39,cloud)
      n.box(x,deck+2.55,z,.29,.38,.27,soda)
      ctx.solid(x,deck+1.19,z,.35,2.38,.35,{tag:'pier',grip:false})
    }
  }
}

export function club(ctx,b,n,edge=quay) {
  edge(ctx,b,n,746,774,-203,'01',boards)
  slip(ctx,b,n,755.64,-203)
  clubhouse(ctx,b,n)
  promenade(ctx,b,n)
  yacht(ctx,b,n,740.82,-175,14.4,22.6,hull)
  yacht(ctx,b,n,779.18,-189,18.27,28.77,reef)
  moor(ctx,n,746,-172.65,-1)
  moor(ctx,n,774,-186.65,1)
}
