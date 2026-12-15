import { pi,turn,tau,Y,place,plate,prop,trunk,guest,pair,walk,pave,lawn,path,flowers,
  flat,panel,strip,arc,metal,stone,lamp,glow,lead,gold,ink } from './ground.js'
import { grove } from './grove.js'
import { bench,beacon } from './street.js'
import { vault } from './grovehouse.js'

const blue=metal(0x345673), goldleaf=metal(0xe7ad65), brick=stone(0xb57160)
const floor=.768
const maple={kind:'wood',color:0xb28059}
const brass={kind:'zinc',color:0xbf8751}

function drumKit(p,x,z) {
  trunk(p,x,z,.448,.859,floor)
  for(const s of [-1,1])trunk(p,x+s*.852,z-.26,.102,1.6,floor)
  trunk(p,x+.595,z+.117,.28,.763,floor)
  trunk(p,x,z-.93,.247,.566,floor)
  place(p,94,x,z,0,b=>{
    b.push(0,floor,0)
    b.rod([0,.456,-.32],[0,.456,.32],.469,metal(0x513044),12)
    b.rod([0,.456,.32],[0,.456,.341],.426,0xebd4b4,12)
    b.rod([.594,.343,.116],[.594,.754,.116],.278,metal(0x954d46),8)
    b.rod([0,.47,-.93],[0,.566,-.93],.252,metal(ink),8)
    b.rod([0,0,-.93],[0,.473,-.93],.088,metal(lead),5,.031,false)
    for(const s of [-1,1]){
      b.rod([s*.852,0,-.26],[s*.852,1.626,-.26],.023,metal(lead),4)
      const h=s>0?1.515:1.393
      b.rod([s*.852,h,-.26],[s*.852,h+.093,-.26],.357,brass,10,.047)
      b.rod([s*.273,.913,-.097],[s*.273,1.242,-.15],.236,metal(0x863e47),7)
      b.rod([s*.273,1.241,-.15],[s*.273,1.267,-.152],.245,metal(0xd6bf99),7)
      b.rod([s*.365,0,.158],[s*.361,.317,.135],.034,metal(lead),4)
      b.rod([.594+s*.201,0,.116],[.594+s*.18,.462,.116],.021,brass,4)
    }
    b.pop()
  })
  place(p,43,x,z,0,b=>{
    for(let i=0;i<9;i++) {
      const t=tau*i/9
      b.box(.441*Math.sin(t),.456+floor+.441*Math.cos(t),0,.022,.023,.686,brass)
    }
    panel(b,0,floor+.499,.348,.21,.11,ink)
    for(let i=0;i<5;i++){
      const s=i<2?1:-1
      const a=2.4*i
      b.rod([s*.852,floor+.389,-.26],[s*.852+.333*Math.cos(a),floor,-.26+.34*Math.sin(a)],.016,metal(lead),4)
    }
  })
}

function monitors(p) {
  const cloth={kind:'cloth',color:0x322739}
  for(const side of [-1,1]){
    const x=47+side*10.85,a=-side*.25
    prop(p,x,24.23,1.168,2.14,.913,a,floor)
    place(p,118,x,24.23,a,b=>{
      b.box(0,floor+1.07,0,1.168,2.14,.913,metal(lead))
      panel(b,0,floor+1.07,.462,1.014,1.944,cloth)
      for(const s of [-1,1])b.box(s*.519,floor+1.07,.457,.046,1.999,.067,brass)
      panel(b,0,floor+2.023,.47,.38,.064,gold)
    })
    place(p,54,x,24.23,a,b=>{
      for(const [y,r] of [[.649,.447],[1.542,.338]]){
        b.rod([0,floor+y,.463],[0,floor+y,.48],r,metal(0x66505a),12)
        b.rod([0,floor+y,.482],[0,floor+y,.496],r*.91,metal(ink),12,.68*r)
        b.rod([0,floor+y,.498],[0,floor+y,.517],r*.366,cloth,8)
      }
      for(let i=0;i<3;i++)panel(b,0,floor+1.172+.026*i,.476,.76,.012,brass)
      panel(b,0,floor+1.044,-.462,.18,.21,cloth)
    })
  }
  // A low wedge and a loop of cable face the soloist. Leave the
  // middle of the apron free for the stairs and the aisle.
  const x=44.83,z=25.94
  p.solid(x,Y+floor+.149,z,1.2,.298,.695,{slope:.241,tag:'prop',grip:false})
  place(p,82,x,z,0,b=>{
    b.push(0,floor,0)
    b.box(0,.099,0,1.192,.198,.694,metal(ink))
    b.beam([0,.162,-.345],[0,.327,.345],1.204,.106,cloth)
    panel(b,0,.213,.351,1.199,.317,metal(lead))
    for(const s of [-1,1]){
      const a=s*.596
      b.tri([a,.137,-.347],[a,.136,.347],[a,.373,.347],metal(lead))
    }
    panel(b,.385,.272,.354,.203,.066,brass)
    strip(b,-.6,-.11,-2.651,-.49,.025,.024,ink)
    strip(b,-2.651,-.49,-6.488,-1.022,.025,.024,ink)
    strip(b,-6.488,-1.022,-8.51,-1.663,.025,.024,ink)
    arc(b,-2.666,.026,-.907,.436,.028,ink,17,-1.52,4.81)
    arc(b,-2.651,.027,-.921,.384,.026,ink,17,-.86,5.59)
    b.pop()
  })
}

function babyGrand(p,x,z) {
  const ebony={kind:'wood',color:0x352a3a}
  prop(p,x,z,1.61,1.016,1.26,0,floor)
  trunk(p,x-.12,z-.802,.57,1.064,floor)
  prop(p,x,z+1.078,.873,.505,.423,0,floor)
  // A partly raised lid with brass prop underneath it.
  p.solid(x,Y+floor+1.265,z-.17,1.712,.064,1.66,{slope:.23,grip:false,tag:'prop'})
  place(p,103,x,z,0,b=>{
    b.push(0,floor,0)
    b.box(0,.861,0,1.61,.306,1.259,ebony)
    b.rod([-.12,.699,-.802],[-.12,1.04,-.802],.57,ebony,9)
    for(const [x,z] of [[-.677,.423],[.677,.423],[-.121,-1.067]]) {
      b.rod([x,.075,z],[x,.72,z],.044,ebony,5,.099,false)
      b.rod([x,0,z],[x,.105,z],.063,brass,5)
    }
    b.box(0,.783,.677,1.514,.089,.223,0xf9e2be)
    b.beam([0,1.072,-.999],[0,1.453,.659],1.718,.067,ebony)
    b.rod([.716,1.004,.336],[.716,1.388,.336],.026,brass,4)
    b.box(0,.464,1.079,.873,.09,.423,metal(ink))
    for(const s of [-1,1])b.box(.344*s,.224,1.079,.052,.448,.279,ebony)
    b.pop()
  })
  place(p,49,x,z,0,b=>{
    b.push(0,floor,0)
    for(let j=1;j<35;j++){
      flat(b,j*.042-.737,.829,.675,.005,.218,ink)
      if(j%7 && j%7!==3) b.box(j*.042-.737,.848,.637,.023,.037,.11,ink)
    }
    panel(b,0,.927,.634,.235,.052,brass)
    for(let j=0;j<14;j++)flat(b,j*.095-.63,1.036,-.091,.016,.98,brass)
    for(const s of [-1,1]) {
      panel(b,s*.137,1.221,.429,.262,.336,0xffe4c4)
      for(let j=0;j<9;j++)panel(b,s*.137,1.332-j*.029,.434,.218,.006,ink)
    }
    b.pop()
  })
}

function shellHouse(p) {
  const x=47,z=19,span=30,depth=18,h=8.25
  const q=vault(p,x,z,span,depth,h,5.27,12,.56,false)
  p.solid(x,Y+floor*.5,z,30,floor,depth,{})
  // Full-height rear wall. Its stepped tops are inside the acoustic lining.
  for(let i=1;i<q.length;i++) {
    const A=q[i-1],B=q[i],high=Math.min(A.y,B.y)-.27
    p.solid(x+(A.u+B.u)/2,Y+high*.5,10.245,B.u-A.u,high,.49,{})
  }
  for(let i=0;i<3;i++){
    const y=(3-i)*.192
    p.solid(x,Y+y*.5,28.312+.625*i,30,y,.625,{tag:'prop',grip:false})
  }
  place(p,Infinity,x,z,0,b=>{
    b.box(0,floor*.5,0,30,floor,depth,maple)
    for(let i=1;i<q.length;i++) {
      const A=q[i-1],B=q[i]
      const skin=i%3?metal(0x476468):metal(0x557374)
      b.quad([A.u,A.y,9],[B.u,B.y,9],[B.u,B.y,-9],[A.u,A.y,-9],skin)
      b.quad([A.u,A.y-.56,9],[B.u,B.y-.56,9],[B.u,B.y,9],[A.u,A.y,9],goldleaf)
      b.quad([A.u,A.y-.56,-9],[B.u,B.y-.56,-9],[B.u,B.y-.56,9],[A.u,A.y-.56,9],maple)
      for(const edge of [-9,-8.51])b.quad([A.u,floor,edge],[B.u,floor,edge],[B.u,B.y,edge],[A.u,A.y,edge],
        edge< -8.7?brick:stone(0x5b3047))
    }
  })
  place(p,187,x,z,0,b=>{
    for(let i=1;i<q.length;i++){
      const A=q[i-1],B=q[i]
      for(const j of [-7.5,-3.69,.12,3.94,7.76]) {
        b.beam([A.u,A.y-.62,j],[B.u,B.y-.62,j],.182,.202,blue)
        b.quad([A.u,A.y+.082,j-.05],[B.u,B.y+.082,j-.05],[B.u,B.y+.082,j+.05],[A.u,A.y+.082,j+.05],blue)
      }
      for(const v of [.162,.465]) {
        b.quad([A.u,A.y-v,9.027],[B.u,B.y-v,9.027],[B.u,B.y-v+.068,9.027],[A.u,A.y-v+.068,9.027],glow)
      }
      b.box(A.u,A.y+.057,0,.11,.136,18.018,blue)
    }
    for(let j=0;j<3;j++){
      const height=(3-j)*.192
      b.box(0,height*.5,9.312+.625*j,30,height,.625,stone(0xc69e85))
      flat(b,0,height+.013,9.566+.625*j,30,.073,metal(gold))
    }
    for(let j=-5;j<=5;j++){
      const x=j*2.42,y=h+5.27*(1-(x/15)**2)
      b.rod([x,y-1.447,6.099],[x,y-.42,6.099],.052,blue,4,.052,false)
      b.rod([x,y-1.281,6.087],[x,y-1.546,6.366],.229,metal(ink),7,.266)
      b.rod([x,y-1.55,6.369],[x,y-1.58,6.4],.218,lamp,7,.215)
    }
    // Splayed timber diffusers and a muted fan of mottled copper rays.
    for(const s of [-1,1]) for(let i=0;i<6;i++){
      const u=s*(7.13+i*1.337),height=9.47-i*.496
      b.box(u,floor+height*.5,-8.128,1.221,height,.27,maple,.284*s)
      b.box(u+.514*s,floor+height*.5,-7.747,.154,height,.231,goldleaf)
      b.box(u,1.59,-7.987,1.291,1.634,.56,blue)
    }
    for(let i=0;i<20;i++){
      const a=i*pi/20,q=(i+.86)*pi/20,r=6.19
      b.tri([0,3.49,-8.392],[r*Math.cos(a),3.49+r*Math.sin(a),-8.44],[r*Math.cos(q),3.49+r*Math.sin(q),-8.431],
        i%2?metal(0xb06a4d):metal(0x8b4041))
    }
    b.box(0,3.21,-8.33,13.69,1.746,.346,blue)
  })
  plate(p,147,x,z,0,b=>{
    panel(b,0,3.177,-8.13,13.363,1.564,metal(gold),'rail')
    panel(b,0,8.889,9.78,9.74,3.51,{kind:'cloth',color:0xfff4ea,glow:-1.31},'band')
    for(const side of [-1,1]) panel(b,21*side,2.162,9.144,5.626,3.788,metal(0xe1b775),'gate')
  })
  place(p,179,x,z,0,b=>{
    for(const s of [-1,1]) {
      b.rod([s*4.325,10.42,9.57],[s*4.325,12.939,8.75],.063,metal(ink),6)
      b.box(s*21,2.112,9.018,6.14,4.224,.202,metal(lead))
      b.box(s*21,4.281,9.209,6.311,.242,.641,metal(gold))
    }
    b.box(0,8.88,9.559,10.17,3.924,.284,blue)
  })
  p.solid(x,Y+8.88,z+9.559,10.17,3.924,.284,{})
  place(p,87,x,z,0,b=>{
    for(let j=0;j<49;j++){
      const v=9-j*.371
      flat(b,0,floor+.015,v,30,.016,0x684749)
    }
    for(const s of [-1,1]){
      panel(b,s*21,2.292,9.149,5.19,.081,gold)
      for(let i=0;i<5;i++)flat(b,s*(1.24+i*2.71),floor+.023,8.673,.382,.182,lamp)
    }
  })
  for(const side of [-1,1])p.light(x+5.57*side,Y+5.61,z+5.64,10,0xffbd84,1.3)
  p.light(x,Y+3.71,z-.74,10.2,0xff8971,1.12)
}

export function concerts(p) {
  pave(p,0xb7a28d)
  const trim={mural:false,shop:false,accent:0xc88d51}
  p.mass(32,2,62,10,Y+8.25,'mill',0x995e52,trim)
  for(const u of [20,62]){
    p.mass(u,4,u+12,28,-3.16,'arc',0xb5846e,trim)
    p.mass(u+1,8,u+11,24,3.116,'deco',0xb6806c,{base:-3.16,cut:2.89})
  }
  shellHouse(p)
  drumKit(p,42.56,18.72)
  babyGrand(p,52.371,20.25)
  monitors(p)
  guest(p,47.17,24.8,.033,'busker',{y:Y+floor,minZ:p.z+10,maxZ:p.z+28})
  path(p,47,51,41.6,5.09,turn)
  for(const s of [-1,1]) {
    const x=47+s*15
    lawn(p,x,48.96,23.17,32.42,0,0x8b964f)
    lawn(p,47+s*37.249,35.19,13.66,64.69,0,0x78834a)
    for(let j=0;j<3;j++) {
      const a=pi+s*(.31-j*.038)
      const u=47+s*(6.64+.647*j),v=36.28+j*4.758
      bench(p,u,v,a,j===0?2:j===1?1:0)
      bench(p,u+s*5.663,v-1.36,a,j===1?1:0)
    }
    flowers(p,x,63,18.26,1.49)
    for(const z of [34.05,45.47,56.9])beacon(p,47+s*24.82,z,-s*turn,true,z===45.47)
  }
  grove(p,[
    [7.11,7.74,18.76,2],[11.28,19.27,13.66,1],[5.28,32.27,15.84,0],
    [12.88,42.73,17.56,4],[8.38,54.51,14.82,0],[11.96,63.31,12.81,3],
    [84.72,8.66,15.86,0],[82.62,19.91,16.73,2],[86.16,31.53,14.96,1],
    [80.72,43.49,18.2,4],[86.46,53.72,15.75,1],[82.26,64.3,13.31,2]
  ])
  pair(p,66.63,53.22,1.34)
  guest(p,43.23,57.92,2.71)
  walk(p,[[18.25,31.25],[75.84,31.25],[75.84,68.99],[18.25,68.99]],5)
}
