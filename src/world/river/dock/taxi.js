import {deck,edge,flare,frame,gold,iron,lettersOn,light,line,paint,rail,salt,sides,soda,steel,stencil,tar} from './shop.js'
import {bitt,quay,slip,stripe} from './quay.js'
import {ring} from './working.js'

const foam=paint(0xcce0ce), verdigris=iron(0x558f89), green=paint(0x285966)
const ox=paint(0xcd6741), amber={kind:'light',color:0xffb555,glow:-1.4}
const berth={kind:'stone',color:0x938582}
const waterGlass={kind:'glass',color:0x46738c}
const cedar={kind:'wood',color:0xb77651}

// Both glass-fibre wings are scored into shallow planar pitches. As on
// the loft roof, grade and visible roof come from the same profile.
function canopy(ctx,b,n) {
  const x=202,z=-153
  const {solid}=frame(ctx,x,z,0,'pier')
  const rise=u=>deck+5.19+.024*u*u
  b.push(x,0,z)
  n.push(x,0,z)
  for(let i=-6;i<6;++i) {
    const a=i*2,c=a+2,low=rise(a),high=rise(c)
    b.quad([a,low,-11.5],[a,low,11.5],[c,high,11.5],[c,high,-11.5],i===-1||i===0?green:verdigris)
    b.quad([a,low-.34,-11.5],[c,high-.34,-11.5],[c,high-.34,11.5],[a,low-.34,11.5],foam)
    solid(a+1,(low+high)*.5-.17,0,23,.34,2,{slope:(high-low)*.5,yaw:Math.PI/2})
    for(const s of sides) {
      const v=s*11.5
      b.quad([a,low-.47,v],[c,high-.47,v],[c,high,v],[a,low,v],foam)
      n.beam([a,low-.37,v],[c,high-.37,v],.15,.18,ox)
    }
    for(let j=-2;j<=2;++j) {
      const v=j*5.38
      n.beam([a,low-.4,v],[c,high-.4,v],.16,.19,green)
      n.beam([a,low+.024,v],[c,high+.024,v],.089,.09,edge)
    }
    if(i%3===0) n.box(a,low-.51,0,.095,.15,22.9,verdigris)
  }
  for(const s of sides) {
    const u=s*12
    b.box(u,rise(12)-.19,0,.19,.56,23.22,foam)
    n.box(u,rise(12)-.37,0,.24,.11,23.29,ox)
    for(const q of sides) {
      const p=q*7.87,v=s*3.02,h=deck+17.27
      b.rod([v,deck,p],[v,h,p],.26,foam,7,.175)
      solid(v,(deck+h)*.5,p,.44,h-deck,.44,{r:.22})
      b.box(v,deck+.65,p,1.04,1.3,1.06,green)
      solid(v,deck+.65,p,1.04,1.3,1.06)
      n.box(v,deck+1.28,p,1.07,.17,1.09,gold)
      n.box(v,h+.09,p,.31,.4,.31,flare)
      b.beam([v,deck+2.4,p],[s*7.63,rise(7.63)-.46,p],.23,.35,green)
      b.beam([v,deck+2.73,p],[s*.6,rise(0)-.52,p],.25,.31,green)
      for(const tip of [q*11.34,q*.38]) {
        line(b,[v,h-.27,p],[u,rise(12),tip],.071,steel)
        line(n,[v,h-1.08,p],[s*7.15,rise(7.15),tip],.047,steel)
      }
      if(s>0) line(b,[v,h-.27,p],[-v,h-.27,p],.079,green)
      n.box(v,h-.33,p,.53,.61,.51,green)
      n.box(u,rise(12),p,.25,.29,.47,soda)
    }
    n.box(s*4.32,deck+5.11,0,.19,.14,19.42,amber)
  }
  b.box(0,deck+4.77,0,.93,.62,22.73,green)
  n.box(0,deck+4.46,0,.67,.096,22.16,light(0xffd38f,-1.57))
  solid(0,deck+4.77,0,.93,.62,22.73)
  for(const s of sides) {
    const v=11.37*s
    b.box(0,deck+3.99,v,9.69,1.28,.37,green)
    solid(0,deck+3.99,v,9.69,1.28,.37)
    n.push(0,deck+3.99,v,s>0?0:Math.PI)
    lettersOn(n,'RIVER TAXI',0,.04,.235,.77,{...salt,glow:-.54})
    n.box(0,-.55,.21,9.53,.094,.13,gold)
    n.pop()
  }
  n.pop()
  b.pop()
}

function booth(ctx,b,n) {
  const x=194.46,z=-146.55
  const {solid,contact}=frame(ctx,x,z,0,'pier')
  b.push(x,deck,z)
  n.push(x,deck,z)
  b.box(0,1.61,0,5.18,3.21,3.19,green)
  b.box(0,3.27,0,5.61,.24,3.68,ox)
  solid(0,deck+1.7,0,5.25,3.4,3.21)
  contact(0,deck,0,4.81,3.13,.45)
  n.box(0,1.98,0,5.25,1.8,3.27,waterGlass)
  n.box(0,1.08,0,5.37,.13,3.44,foam)
  for(let i=-2;i<=2;++i) {
    for(const s of sides) n.box(i*1.24,2.03,s*1.65,.076,1.87,.095,green)
  }
  n.box(-1.22,1.95,1.71,2.31,1.53,.06,{kind:'glass',color:0xffba79,glow:-.91})
  n.box(-1.23,1.95,1.77,.08,1.68,.1,green)
  n.box(-1.21,1.09,1.97,2.61,.14,.64,cedar)
  solid(-1.21,deck+1.09,1.97,2.61,.14,.64,{grip:false})
  n.box(1.22,1.93,1.7,2.22,1.29,.16,tar)
  // Queue display, with the same pier numbers as the signs on the quay.
  for(let i=0;i<4;++i) {
    const y=2.34-i*.269
    const row=i===2 ? light(0xff6a41,-1.69) : amber
    lettersOn(n,['LOFT','PARK','CLUB','LOFT'][i],.61,y,1.817,.157,row)
    stencil(n,['19','02','01','19'][i],1.32,y,1.817,.138,row)
    stencil(n,['02','07','16','24'][i],2,y,1.817,.151,row)
    n.quad([.19,y-.12,1.811],[2.22,y-.12,1.811],[2.22,y-.112,1.811],[.19,y-.112,1.811],edge)
  }
  n.box(-1.26,1.89,1.82,.31,.43,.076,salt,.15)
  for(let j=0;j<4;++j) {
    const y=1.74+j*.076
    n.quad([-1.38,y,1.886],[-1.18,y,1.886],[-1.18,y+.022,1.886],[-1.38,y+.022,1.886],j===3 ? ox : green)
  }
  n.box(-1.99,1.25,1.91,.6,.21,.32,green)
  n.box(-1.97,1.37,1.88,.55,.053,.22,foam)
  n.box(-.73,1.29,1.99,.32,.29,.28,green)
  n.box(-.73,1.32,2.14,.18,.09,.064,soda)
  n.box(-.69,1.51,1.97,.19,.21,.027,salt)
  n.box(.49,1.08,1.81,.5,.39,.31,tar)
  n.box(.49,1.15,1.98,.35,.064,.069,amber)
  n.box(-1.95,.5,1.65,.92,.53,.13,ox)
  n.box(-1.94,.51,1.73,.61,.088,.059,salt)
  // The round station clock is visible along both boarding queues.
  n.rod([2.8,2.34,.12],[3,2.34,.12],.75,green,16)
  n.rod([2.95,2.34,.12],[3.04,2.34,.12],.659,light(0xf5ddbd,-.84),16)
  n.beam([3.09,2.36,.12],[3.09,2.74,-.22],.05,.054,tar)
  n.beam([3.09,2.36,.12],[3.09,2.17,.31],.08,.082,tar)
  n.box(2.67,2.36,.12,.41,.41,.36,green)
  for(let i=0;i<12;++i) {
    const a=Math.PI*i/6,p=Math.sin(a),v=Math.cos(a)
    line(n,[3.065,2.34+.51*p,.12+.51*v],[3.065,2.34+.61*p,.12+.61*v],.022,green)
  }
  n.box(0,1.96,-1.73,1.7,1.44,.15,green)
  n.box(0,1.96,-1.82,1.51,1.26,.061,foam)
  n.push(0,1.96,-1.89,Math.PI)
  lettersOn(n,'RIVER',0,.45,0,.19,green)
  for(let i=-2;i<=2;++i) {
    const k=i*.28
    n.box(k,-.04,0,.21,.061,.035,i===0 ? ox : green)
    n.box(k,-.24,0,.066,.32,.032,i===0 ? ox : green)
  }
  n.pop()
  n.box(0,3.37,0,5.39,.11,3.46,foam)
  n.pop()
  b.pop()
  ctx.light(x-1,deck+2.91,z+1.96,5.9,0xffbf73,.67)
}

export function bench(ctx,n,x,z,angle=0) {
  const {solid,contact}=frame(ctx,x,z,angle,'pier')
  n.push(x,deck,z,angle)
  for(const side of sides) {
    n.box(side*1.29,.25,0,.16,.48,.59,green)
    n.beam([side*1.29,.25,-.19],[side*1.29,.93,-.39],.097,.078,green,[0,0,1])
    n.box(side*1.29,.69,.02,.12,.07,.58,green)
    line(n,[side*1.29,.4,.27],[side*1.29,.68,.27],.045,green)
  }
  for(let i=-1;i<=1;i++) {
    n.box(0,.468,i*.18,3.12,.082,.159,cedar)
    n.box(0,.788+i*.149,-.33-i*.046,3.12,.136,.064,cedar)
  }
  n.pop()
  solid(0,deck+.257,0,3.06,.514,.56,{grip:false})
  solid(0,deck+.74,-.33,3.1,.51,.124,{grip:false})
  contact(0,deck,0,2.58,.79,.45)
}

function walk(ctx,n) {
  for(const s of sides) {
    for(let i=0;i<3;++i) bench(ctx,n,202+s*8.51,-152.4-i*3.88,-s*Math.PI/2)
    for(let i=0;i<16;i++) {
      stripe(n,202+s*1.93,-137.41-i*2.04,.11,1.09,0xd6ad61)
    }
    const x=202+s*16.86
    rail(n,x,-169.3,x,-137.11,deck,green,14)
    ctx.solid(x,deck+.526,-153.205,.091,1.05,32.19,{tag:'pier',grip:false})
    for(const z of [-139.58,-161.16]) {
      n.box(x,deck+1.22,z,.24,2.44,.24,green)
      n.box(x,deck+2.46,z,.39,.44,.44,soda)
      n.box(x,deck+2.74,z,.5,.14,.5,ox)
    }
  }
  for(const x of [186.5,196,205,217.26]) {
    bitt(ctx,n,x,-170.5)
    n.box(x,deck+.71,-169.93,.29,1.44,.31,green)
    n.box(x,deck+1.43,-169.93,.34,.15,.34,gold)
  }
  ring(n,196,deck+.91,-169.71,.35,true)
  for(let i=0;i<18;++i) {
    const u=186.23+i*1.87
    if(u>208 && u<212)continue
    stripe(n,u,-169.32,1.74,.36,0xeab864)
    stripe(n,u,-169.32,.92,.1,0xb38454,deck+.044)
  }
  for(let i=0;i<8;++i) stripe(n,202,-140.41-i*3.87,33,.037,0x75686d,deck+.014)
  for(let i=-3;i<=3;++i) stripe(n,202+i*4.28,-153.5,.048,34.15,0x7d6f71,deck+.014)
  // A case left beside the last bench.
  n.box(209.85,deck+.43,-162.97,.64,.77,.43,ox)
  n.box(209.85,deck+.77,-162.97,.7,.12,.46,cedar)
  n.box(209.85,deck+.91,-162.97,.35,.11,.09,green)
  ctx.solid(209.85,deck+.43,-162.97,.64,.81,.45,{tag:'pier',grip:false})
}

export function taxi(ctx,b,n,edge=quay) {
  edge(ctx,b,n,184,220,-172,'04',berth)
  slip(ctx,b,n,209.73,-172)
  canopy(ctx,b,n)
  booth(ctx,b,n)
  walk(ctx,n)
}
