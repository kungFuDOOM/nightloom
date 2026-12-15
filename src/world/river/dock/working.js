import {bicycle} from './bicycle.js'
import {rng} from '../../batch.js'
import {deck,edge,flare,frame,gold,iron,light,line,paint,salt,sides,soda,steel,tar} from './shop.js'
import {bitt,stripe} from './quay.js'

const ochre=paint(0xcd793f), orange=paint(0xe75836), oxide=iron(0x8a4342)
const petrol=paint(0x347075), pine={kind:'wood',color:0xae7b5b}
const cord=iron(0x5f4752)

export function rope(n,a,c,drop,r=.037,color=cord,segments=5) {
  let start=a
  for(let i=1;i<=segments;++i) {
    const t=i/segments, end=[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t-4*t*(1-t)*drop,a[2]+(c[2]-a[2])*t]
    line(n,start,end,r,color)
    start=end
  }
}

// Saw-cut staves on cable drums. The cradle, axle hole and wound line
// distinguish brand-new cable from a spent reel awaiting collection.
export function reel(rig,b,n,x,y,z,size,color,payout=false) {
  const r=size*.5, dx=.62*r
  const at=y+r+.13
  const radius=(payout ? .41 : .82)*r
  b.rod([x-dx,at,z],[x+dx,at,z],radius,tar,12,radius,false)
  for(const s of sides) {
    const u=x+s*dx
    b.rod([u,at,z],[u+s*.095,at,z],r,color,14)
    n.rod([u+s*.08,at,z],[u+s*.12,at,z],r*.83,pine,14)
    n.rod([u+s*.1,at,z],[u+s*.159,at,z],r*.27,steel,8)
    n.rod([u+s*.14,at,z],[u+s*.18,at,z],r*.11,tar,8)
    n.box(x,y+.09,z+s*r*.41,r*1.77,.18,.38,pine)
    // Triangular chocks oppose the flanges on both sleepers.
    for(const q of sides) {
      const a=x+q*(dx+.06)-.164,c=a+.328
      const p=z+s*r*.29,v=z+s*r*.67,t=y+.164+r*.22
      n.tri([a,y+.16,p],[a,y+.16,v],[a,t,v],pine)
      n.tri([c,y+.16,p],[c,y+.16,v],[c,t,v],pine)
      n.quad([a,y+.16,p],[a,t,v],[c,t,v],[c,y+.16,p],0xc38f62)
      n.quad([a,t,v],[a,y,v],[c,y,v],[c,t,v],0x805242)
    }
    if(r>=1) {
      for(let j=-2;j<=2;++j) {
        const v=j*.31*r
        n.quad([u+s*.136,at-.63*r,z+v],[u+s*.136,at-.63*r,z+v+.02],
          [u+s*.136,at+.63*r,z+v+.02],[u+s*.136,at+.63*r,z+v],0x6e4343)
      }
    }
  }
  for(let i=-2;i<=2;++i) {
    const u=x+dx*i*.3
    n.rod([u-.051,at,z],[u+.051,at,z],radius+.047,cord,12,radius+.047,false)
  }
  const sections=payout ? [x-dx-.05,x+dx+.05] : [x]
  const span=payout ? .15 : dx*2+.19
  for(const u of sections) {
    rig.solid(u,at,z,span,r*1.35,size*.91,{grip:false})
    rig.solid(u,at+r*.81,z,span,r*.38,size*.49,{grip:false})
  }
  if(payout) rig.solid(x,at,z,dx*2,radius*2,radius*1.77,{grip:false})
  rig.contact(x,y,z,1.44*r,1.44*r,.61)
}

// Four white tapes on a lifebuoy. For old tyres the lashing is left on.
export function ring(n,x,y,z,r,buoy=false) {
  let previous=[x+r,y,z]
  for(let i=1;i<=12;++i) {
    const angle=i*Math.PI/6
    const p=[x+r*Math.cos(angle), y+r*Math.sin(angle), z]
    line(n,previous,p,buoy ? r*.235 : r*.326,buoy ? (i%3===1 ? salt : orange) : tar)
    previous=p
  }
}

const loadLine=-20.77
function gangway(ctx,n) {
  const x=-15.6, upper=deck+.075,lower=loadLine+.075
  const run=3.5, drop=upper-lower, width=1.84, z=-165-run*.5
  ctx.solid(x,(upper+lower)*.5-.075,z,width,.15,run,{tag:'pier',slope:drop/run})
  n.quad([x-width*.5,upper,-165],[x+width*.5,upper,-165],
    [x+width*.5,lower,-165-run],[x-width*.5,lower,-165-run],steel)
  for(let i=0;i<=10;++i) {
    const t=i/10,y=upper-drop*t,v=-165-run*t
    n.box(x,y+.025,v,width,.063,.096,i===0||i===10 ? gold : edge)
  }
  for(const s of sides) {
    const u=x+s*width*.5
    n.beam([u,upper-.08,-165],[u,lower-.08,-165-run],.13,.19,tar)
    for(const h of [.57,1.06]) line(n,[u,upper+h,-165],[u,lower+h,-165-run],.042,gold)
    for(const t of [0,.5,1]) {
      const y=upper-drop*t,v=-165-run*t
      line(n,[u,y,v],[u,y+1.09,v],.049,steel)
    }
  }
}

// A stumpy work lighter, held to the quay by two breast lines and a spring.
function lighter(ctx,b,n) {
  const x=-22.3,z=-171.17,y=loadLine
  const rig=frame(ctx,x,z,0,'pier')
  b.push(x,0,z)
  n.push(x,0,z)
  b.box(0,y-2.06,0,19.5,3.12,7.8,oxide)
  b.box(0,y-.39,0,19.62,.69,7.87,iron(0x38414c))
  b.box(0,y-.11,0,19.26,.224,7.34,iron(0x685761))
  rig.solid(0,y-1.81,0,19.5,3.62,7.8)
  for (const s of sides) {
    const u=9.75*s
    // Raked ends beyond the square tank.
    const a=[u,y-1.67,-3.89], c=[u+s*.92,y,-3.89], d=[c[0],y,3.89], e=[u,y-1.67,3.89]
    b.quad(a,c,d,e,oxide)
    b.tri(a,c,[u,y,-3.89],oxide)
    b.tri(e,d,[u,y,3.89],oxide)
    b.quad([u,y,-3.89],c,d,[u,y,3.89],steel)
    rig.solid(u+s*.45,y-.31,0,.9,.62,7.78)
    b.box(u+s*.72,y+.112,0,.3,.24,7.86,ochre)
    n.box(u+s*.74,y+.189,0,.32,.092,7.95,salt)
    n.box(0,y-.33,s*3.96,19.96,.19,.125,tar)
    n.box(0,y-.77,s*3.95,19.59,.11,.2,tar)
    n.box(0,y-.57,s*3.94,19.68,.063,.071,edge)
    for (const q of sides) {
      const p=q*8.64,v=s*3.16
      n.box(p,y+.12,v,.98,.24,.66,tar)
      n.rod([p,y+.24,v],[p,y+.64,v],.18,steel,7)
      n.rod([p,y+.58,v],[p,y+.73,v],.24,gold,7)
      n.box(p,y+.19,s*3.72,.36,.59,.41,tar)
      n.box(p,y+.52,s*3.72,.22,.19,.22,q>0 ? soda : flare)
    }
    for(let i=0;i<5;++i) {
      const p=-7.7+i*3.8
      ring(n,p,y-.79,s*4.12,.374)
      for(const q of sides) line(n,[p+q*.16,y-.53,s*4.18],[p+q*.39,y+.04,s*3.78],.039,edge)
    }
    n.box(s*8.27,y+.035,0,.065,.047,6.91,0x342e42)
    n.box(s*5.45,y+.035,0,.065,.047,6.91,0x342e42)
  }
  n.box(.2,y+.057,-3.64,19.22,.11,.21,ochre)
  for(const side of [[-5.57,7.4],[2.75,7.45],[9.36,1.49]]) {
    n.box(side[0],y+.062,3.62,side[1],.12,.21,ochre)
  }
  for(const at of [-7.25,-4.62,-2.02]) reel(rig,b,n,at,y,-.26,3.03,at===-4.62 ? ochre : petrol)
  n.box(2.77,y+.09,-.43,5.24,.18,2.75,pine)
  for(const s of sides) {
    n.box(2.77,y+.29,-.43+s*1.29,5.08,.43,.22,tar)
    n.box(2.77+s*2.31,y+.21,-.43,.22,.19,2.25,edge)
  }
  // Bundle of long steel piles with open, blackened ends.
  for(let j=0;j<2;++j) for(let i=0;i<3-j;++i) {
    const v=-1.21+i*.79+j*.39,h=y+.69+j*.68
    b.rod([-.04,h,v],[5.78,h,v],.385,j===1?steel:iron(0x8c706a),10)
    for(const u of [-.071,5.808]) {
      n.rod([u-.012,h,v],[u+.012,h,v],.309,tar,10)
    }
    for(const u of [.36,4.98]) n.rod([u,h,v],[u+.13,h,v],.407,gold,10,.407,false)
  }
  rig.solid(2.87,y+.71,-.42,5.78,1.54,2.15,{grip:false})
  rig.contact(2.4,y,-.4,4.38,2.85,.48)
  n.pop()
  b.pop()
  for(const [a,c] of [[-8.64,-9.7],[8.64,10.88],[8.64,4.01]]) {
    rope(n,[x+a,y+.5,z+3.11],[x+c,deck+.31,z+7],.47,.055,0xc6a277)
    bitt(ctx,n,x+c,z+7)
  }
  gangway(ctx,n)
}

// Old enamel mural on the broad water side of the parts office. The
// exposed undercoat follows the seams and the splash zone at its base.
function waterfront(n) {
  const random=rng(5378)
  n.push(0,0,-2.23,Math.PI)
  n.quad([-2.97,.49,0],[2.88,.49,0],[2.88,3.4,0],[-2.97,3.4,0],paint(0x3a6270))
  const sun=i=>[-.69+Math.cos(i*Math.PI/10)*1.09,1.99+Math.sin(i*Math.PI/10)*1.09,.025]
  for(let i=0;i<20;i++) n.tri([-.69,1.99,.025],sun(i),sun(i+1),i<10?0xffbc68:0xeb7444)
  const sails=0xf2ce99
  n.tri([-.61,2.92,.044],[-1.72,1.61,.044],[-.61,1.75,.044],sails)
  n.tri([-.53,3.22,.044],[-.53,1.78,.044],[.72,1.67,.044],0xf8e4bd)
  n.quad([-1.93,1.56,.053],[1.05,1.56,.053],[.49,1.18,.053],[-1.62,1.19,.053],0x294559)
  for(const [a,c,v] of [[-2.59,-1.4,2.13],[.96,2.66,2.37],[.26,1.92,2.58],[-2.41,-1.97,2.28]]) {
    n.tri([a,v,.043],[c,v,.043],[a+.31,v+.11,.043],sails)
  }
  for(let j=0;j<3;j++) {
    const y=.71+.23*j
    for(let i=0;i<12;i++) {
      const x=-2.76+i*.45,d=(i%2)*.12
      n.quad([x,y+d,.061],[x+.45,y+.12-d,.061],[x+.45,y+.21-d,.061],[x,y+d+.12,.061],j===0?0x90b39c:0xefd4a9)
    }
  }
  for(let j=0;j<42;++j) {
    const x=-2.8+5.39*random(),y=.49+(j%3 ? random()*.42 : random()*2.54)
    n.tri([x,y,.079],[x+.33*random(),y-.04,.079],[x+.17,y+.095*random(),.079],j%4?0x476271:0xaa7356)
  }
  n.box(0,3.61,0,6.49,.12,.21,steel)
  n.box(1.54,3.58,.13,1.42,.19,.34,tar)
  n.box(1.54,3.46,.16,1.22,.07,.28,soda)
  n.pop()
}

function lockup(ctx,b,n) {
  const x=-28,z=-159.89,y=deck
  const rig=frame(ctx,x,z,0,'pier')
  b.push(x,y,z)
  n.push(x,y,z)
  // Ochre shutters roll over a recessed parts window and enamel counter.
  b.box(0,1.84,0,6.6,3.68,4.42,petrol)
  b.box(0,3.79,0,6.95,.24,4.83,tar)
  rig.solid(0,y+1.95,0,6.6,3.9,4.42)
  rig.contact(0,y,0,5.89,4.57,.47)
  n.box(0,.21,0,6.74,.42,4.55,steel)
  n.box(0,3.9,0,6.94,.13,4.9,edge)
  n.box(.41,4.04,-.1,5.82,.17,3.52,iron(0x7b8284))
  for(let i=-4;i<=4;++i) n.box(i*.68+.41,4.14,-.1,.073,.076,3.5,edge)
  n.box(-2.21,4.16,-.98,.92,.71,.95,tar)
  n.box(-2.21,4.54,-.98,1.09,.16,1.07,steel)
  for(const s of sides) {
    for(let i=0;i<7;++i) n.box(3.31*s,1.97,-1.83+i*.61,.11,3.21,.052,0x285058)
    n.box(3.41*s,3.31,-.41,.34,.47,1.21,tar)
    n.box(3.55*s,3.26,-.41,.15,.26,1.02,soda)
    n.box(3.2*s,1.83,2.24,.21,3.63,.29,steel)
    line(n,[s*3.27,3.85,-2.16],[s*3.27,.24,-2.16],.14,steel)
    n.box(3.27*s,2.81,-2.16,.4,.13,.45,ochre)
  }
  n.box(-.95,1.93,2.24,4.24,2.17,.137,tar)
  for (let j=0;j<4;++j) {
    const p=-2.52+1.04*j
    n.box(p,1.89,2.34,.955,1.73,.06,
      {kind:'glass',color:[0xe29861,0xffc180,0xfca968,0xffce90][j],glow:-1.03})
    n.box(p,2.46,2.39,.979,.08,.11,oxide)
    for(let k=0;k<3;++k) {
      const h=.16+.071*((j+3*k)%5)
      const t=p+(k-1)*.29
      n.box(t,1.03+h*.5,2.4,.26,h,.091,k%2?0x7a4a47:0x8e5546)
      n.quad([t-.08,1.12,2.46],[t+.06,1.12,2.46],[t+.06,1.19,2.46],[t-.08,1.19,2.46],0xd0a775)
    }
  }
  n.box(-.95,3.04,2.39,4.48,.38,.17,ochre)
  n.box(-.95,1.04,2.56,4.6,.1,.74,pine)
  n.box(-.95,.87,2.39,4.44,.19,.37,oxide)
  rig.solid(-.95,y+.99,2.56,4.6,.19,.74,{grip:false})
  for(const s of sides) {
    n.beam([-.95+s*1.81,.49,2.22],[-.95+s*1.81,1,2.86],.067,.089,steel)
  }
  // A thermos, two mugs, and the afternoon's hand-written collection slips.
  for(const [p,h,c] of [[-2.7,.38,0x408988],[-2.44,.13,0xf3d7b6],[.82,.15,0xab5138]]) {
    n.rod([p,1.08,2.68],[p,1.08+h,2.68],.072,c,7)
    n.rod([p,1.08+h,2.68],[p,1.1+h,2.68],.075,h>.2 ? tar : edge,7)
  }
  n.box(-1.06,1.108,2.67,.43,.033,.31,salt,.17)
  n.box(-1.07,1.128,2.71,.27,.013,.02,0x415873,.19)
  n.box(1.99,1.39,2.26,1.34,2.82,.16,tar)
  n.box(2,1.31,2.36,1.17,2.62,.12,0x477c81)
  n.box(2,1.91,2.45,.91,.93,.083,0x29435a)
  n.box(1.61,1.16,2.48,.28,.057,.16,salt)
  n.box(2.99,1.55,2.32,.37,.47,.19,gold)
  n.box(2.99,1.51,2.43,.13,.13,.109,orange)
  // Hand changes to the tide sheet pinned inside the door glass.
  n.box(2.09,1.84,2.53,.47,.57,.045,salt)
  n.box(2.14,2.14,2.55,.24,.09,.057,0xa08862)
  const strokes=[.38,.23,.33,.36,.21,.18,.31]
  for(let i=0;i<7;++i) {
    const y=2.047-i*.061
    n.quad([1.91,y,2.574],[1.91+strokes[i],y,2.574],[1.91+strokes[i],y+.027,2.574],
      [1.91,y+.027,2.574],i===4?orange:tar)
  }
  n.box(2.06,.43,2.48,.94,.14,.05,steel)
  n.box(2.06,.089,2.61,1.27,.18,.77,0x756568)
  rig.solid(2.06,y+.089,2.61,1.27,.18,.77,{grip:false})
  for(let i=0;i<4;++i) stripe(n,2.03,2.43+i*.137,1.12,.057,edge,.19)
  n.box(-2.75,1.94,2.44,.42,.61,.053,0x476477)
  n.box(-2.74,2.16,2.48,.34,.057,.037,0xefd199)
  n.box(-2.73,1.75,2.48,.34,.066,.037,0xcda079)
  line(n,[-2.72,1.8,2.51],[-2.57,2.08,2.51],.028,0xefd199)
  line(n,[-2.72,1.8,2.51],[-2.85,2.08,2.51],.028,0xefd199)
  n.box(.74,2.32,2.46,.67,.29,.072,0xb14b38)
  n.box(.74,2.31,2.51,.46,.084,.045,salt)
  b.beam([-.64,3.45,2.13],[-.64,3.16,3.53],4.94,.12,ochre)
  rig.solid(-.64,y+3.305,2.83,4.94,.13,1.4,{slope:-.29/1.4})
  n.box(-.64,3.1,3.55,5.02,.21,.14,oxide)
  for(const s of sides) {
    n.beam([-.64+2.19*s,2.49,2.29],[-.64+2.19*s,3.09,3.51],.058,.083,tar)
  }
  n.box(-.88,3.013,3.42,2.68,.088,.146,light(0xffdfa1,-1.76))
  waterfront(n)
  n.box(3.45,1.65,-1.06,.23,1.31,.89,steel)
  rig.solid(3.47,y+1.65,-1.06,.28,1.31,.89,{grip:false})
  n.push(3.66,1.73,-.98,Math.PI/2)
  ring(n,0,0,0,.31,true)
  n.pop()
  n.box(3.47,1.79,1.11,.25,.28,1.51,tar)
  rig.solid(3.49,y+1.38,1.11,.3,1.09,1.51,{grip:false})
  for(let j=0;j<3;++j) {
    const v=.52+.56*j
    line(n,[3.64,1.88,v],[3.64,.85,v],.094,j===2?0xe69842:0x496b81)
    n.box(3.64,1.31,v,.26,.09,.21,j===2?salt:gold)
  }
  ctx.light(x-.88,y+2.6,z+3.45,5.5,0xffb56d,.83)
  n.pop()
  b.pop()
}

function pavement(n) {
  const random = rng(33621)
  for(const u of [-32.7,-25.64,-18.01,-11.08,-4.36,2.72]) stripe(n,u,-149.8,.042,27.2,0x5e5260,deck+.016)
  for(let v=-161.3;v<-135;v+=5.22) stripe(n,-15,v,35,.051,0x5f525d,deck+.016)
  for(let j=0;j<38;++j) {
    const p=-31+random()*33,v=-163.7+random()*26.2
    const color=j%3 ? 0x736469 : 0x887575
    const d=.044+random()*.12
    n.tri([p,deck+.018,v],[p+random()*1.78,deck+.018,v-.44],[p,deck+.018,v+d],color)
  }
  // Unevenly worn exclusion markings around the recessed crane rails.
  for(const q of sides) {
    const v=-150+q*5.94
    stripe(n,-15.5,v,28.4,.146,0xdc9d4b)
    for(let j=0;j<23;++j) {
      const x=-29.21+j*1.22
      if(j===7 || j===19) continue
      n.quad([x,deck+.027,v],[x+.27,deck+.027,v],[x+.76,deck+.027,v-.65*q],[x+.49,deck+.027,v-.65*q],
        j%3 ? 0xc58a47 : 0xb68554)
    }
    for(let i=0;i<13;++i) stripe(n,-29+random()*27.1,v,random()*.39,.186,0x827071,deck+.038)
    for(let i=0;i<14;++i) stripe(n,-30.8+30.19*(q+1)/2,-162.1+i*1.95,.12,1.21,0xe1b477)
  }
  stripe(n,-25.4,-161.64,10.71,.11,0xe1b477)
  stripe(n,-25.4,-140.21,10.71,.11,0xe1b477)
  for (let i=0;i<4;++i) {
    const v=-160.8+i*6.2
    stripe(n,1.8,v,.63,1.49,tar)
    for(let j=0;j<7;++j) stripe(n,1.8,v-.65+j*.21,.73,.084,steel,deck+.043)
  }
}

export function cargoWharf(ctx,b,n) {
  bicycle(n)
  rose(n)
  pavement(n)
  lighter(ctx,b,n)
  lockup(ctx,b,n)
  const rig=frame(ctx,0,0,0,'pier')
  reel(rig,b,n,-27.51,deck,-141.83,2.19,ochre,true)
  reel(rig,b,n,-25.69,deck,-141.83,2.19,petrol)
  for(const z of [-157.2,-149.1,-141.11]) bitt(ctx,n,2.9,z)
  bitt(ctx,n,-33.12,-140.44)
  bitt(ctx,n,-33.13,-160.82)
}

// A survey rose inlaid flush with the brick walk. Its long point sights
// the first bridge tower. Small blue and ochre stones edge the brasswork.
function rose(n) {
  const jade={kind:'stone',color:0x396069}, chalk={kind:'stone',color:0xe6be89}
  const verdigris=iron(0x739592), brass=iron(0xc6884b)
  n.push(-57,deck,-132,Math.atan2(13,50))
  const p=(i,r,y=.011)=>[Math.sin(i*Math.PI/16)*r,y,-Math.cos(i*Math.PI/16)*r]
  for(let i=0;i<32;i++) {
    n.tri([0,.011,0],p(i+1,1.72),p(i,1.72),i%4?jade:petrol)
    const ring=(r,s,color,gap=0)=>n.quad(p(i+gap,r,.016),p(i+1-gap,r,.016),
      p(i+1-gap,s,.016),p(i+gap,s,.016),color)
    ring(1.66,1.72,brass)
    ring(1.459,1.631,i%2?verdigris:chalk,.045)
    ring(1.37,1.409,brass)
    if(i%2===0) {
      const tip=p(i,i%4?1.19:1.368,.02)
      n.tri(p(i-1,.426,.02),tip,p(i,.12,.02),i%4?brass:chalk)
      n.tri(p(i,.12,.02),tip,p(i+1,.426,.02),i%4?oxide:brass)
    } else n.tri(p(i-.22,1.372,.02),p(i,1.208,.02),p(i+.22,1.372,.02),brass)
  }
  n.rod([0,.014,0],[0,.025,0],.23,brass,12,.19)
  n.rod([0,.026,0],[0,.029,0],.14,orange,12)
  n.pop()
}
