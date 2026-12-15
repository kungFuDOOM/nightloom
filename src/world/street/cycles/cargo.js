import {frame,bars,axle,radius,sides,iron,ink,chrome,leather,pack,reflective} from './cut.js'

function basket(b,flowers){
  if(!b.near){
    b.box(bars,0xc5824d,.656,.908,0,.334,.237,.351,6)
    b.box(bars,flowers?0xed9948:0xe7bd84,.683,1.071,0,.201,.138,.23)
    return
  }
  for(const s of sides){
    b.tube(bars,iron,[.436,.855,s*.021],[.597,.774,s*.116],.009,4)
    b.tube(bars,iron,[axle,radius,s*.054],[.737,.78,s*.106],.007,4)
    const face=(x,y)=>[x,y,(.149+(y-.78)*.168)*s]
    b.patch(bars,0xffffff,[face(.518,.778),face(.789,.778),face(.832,1.016),face(.484,1.016)],'wicker',6)
    const end=(z,y)=>[.655+(.136+(y-.78)*.162)*s,y,z]
    b.patch(bars,0xffffff,[end(-.149,.778),end(.149,.778),end(.189,1.016),end(-.189,1.016)],'wicker',6)
    b.tube(bars,leather,face(.477,1.012),face(.838,1.012),.013,5)
    b.tube(bars,leather,end(-.19,1.012),end(.19,1.012),.013,5)
  }
  b.box(bars,0x674141,.654,.778,0,.288,.024,.309,6)
  b.loft(bars,0xab704a,7,[
    [.799,.652,.126,.127,0,.71],[.996,.655,.144,.149],[1.044,.65,.128,.139]
  ],{k:11,top:true,shape(p,i,u,v){if(i===2)p.y+=v*u*.083}})
  if(flowers){
    // A paper cone, wide leaves and four bunches of autumn marigolds.
    for(const [x,y,z,r,c] of [[.72,1.22,.118,.068,0xec6d32],[.62,1.162,.055,.078,0xffbd45],
      [.568,1.193,-.063,.068,0xed8142],[.727,1.136,-.105,.08,0xe64b44]]){
      b.tube(bars,0x486459,[.644,.964,0],[x,y,z],.007,3)
      b.loft(bars,c,7,[[y-r,x,r*.31,r*.32,z,.6],[y,x,r,r,z],[y+r*.76,x,r*.84,r*.82,z]],
        {top:true,shape(p,i,u,v){
          if(i===2){p.y+=v*u*.04;p.ao=.92+.16*u}
          if(i===1)p.ao=.94+.18*v
        }})
      b.patch(bars,0xe49236,[[x-.03,y+.052,z],[x,y+.059,z+.042],[x+.04,y+.061,z+.002],[x,y+.058,z-.039]])
      b.patch(bars,0xffce61,[[x+.037,y,z+.021],[x+.064,y+.047,z+.016],[x+.056,y+.022,z+.033]])
      b.patch(bars,0x658054,[[x-.015,y-.089,z],[x+.097,y+.073,z*1.47],[x+.063,y-.036,z*1.3]],null,10)
      b.patch(bars,0x38594a,[[x+.003,y-.089,z],[x-.081,y+.051,z*1.64],[x-.036,y-.044,z*1.45]],null,10)
    }
  }else{
    for(const [z,len] of [[.077,.187],[-.038,.234]]){
      b.tube(bars,0xdf985a,[.601,.964,z],[.631+len*.35,.987+len,z],.043,7,.035,11,true)
      for(let i=0;i<3;i++){
        const y=1.05+.041*i,x=.633+(y-.987)*.35
        b.patch(bars,0xffdda1,[[x+.022,y-.007,z-.028],[x+.042,y+.013,z+.009],[x+.036,y-.004,z+.022]],null,11)
      }
    }
    b.oval(bars,0xad343c,.565,1.046,-.079,.06,.062,.062,6)
    for(const z of [-.113,.082,.154]){
      b.patch(bars,0x526849,[[.622,.99,z],[.59,1.086,z-.041],[.532,1.184,z+.013],[.613,1.092,z+.06]],null,10)
    }
  }
}

function rack(b,type){
  b.box(frame,iron,-.609,.734,0,.466,.041,.273)
  for(const s of sides){
    b.tube(frame,iron,[-axle,radius,.059*s],[-.798,.73,.113*s],.009,4)
    b.tube(frame,iron,[-.253,.791,.021*s],[-.665,.736,.123*s],.01,4)
  }
  if(type==='meals'){
    b.box(frame,pack,-.614,.987,0,.445,.481,.416,9)
    if(!b.near)return
    b.box(frame,ink,-.614,1.207,0,.466,.073,.435,9)
    b.box(frame,pack,-.61,1.235,0,.475,.059,.447,9)
    b.box(frame,reflective,-.614,.838,0,.454,.034,.424,9)
    for(const s of sides){
      const z=.211*s
      b.patch(frame,0xffffff,[[-.777,.867,z],[-.473,.867,z],[-.473,1.161,z],[-.777,1.161,z]],'bowl')
      b.box(frame,ink,-.79,.996,z,.033,.429,.019,9)
      b.box(frame,ink,-.419,.996,z,.033,.429,.019,9)
      b.box(frame,chrome,-.792,1.104,z,.045,.05,.023)
    }
    b.patch(frame,0xffffff,[[-.842,.879,-.154],[-.842,.879,.154],[-.842,1.161,.154],[-.842,1.161,-.154]],'bowl')
    b.box(frame,iron,-.608,1.272,0,.039,.021,.176,9)
  }else if(type==='post'){
    b.box(frame,0xbf8560,-.62,.842,0,.407,.194,.387,11)
    b.box(frame,0xe1ad77,-.588,1.013,.019,.292,.143,.236,11,.01)
    if(!b.near)return
    for(const s of sides){
      b.box(frame,leather,-.659,.588,.183*s,.28,.31,.125,9)
      const z=.248*s
      b.patch(frame,0xffffff,[[-.797,.44,z],[-.518,.44,z],[-.518,.735,z],[-.797,.735,z]],'canvas')
      b.box(frame,0xeac38a,-.632,.861,s*.196,.044,.154,.006,11)
      b.tube(frame,ink,[-.718,.721,s*.132],[-.651,1.092,s*.101],.008,4)
      b.tube(frame,ink,[-.455,.726,s*.138],[-.502,1.092,s*.099],.008,4)
    }
    for(const x of [-.651,-.502])b.tube(frame,ink,[x,1.092,-.101],[x,1.092,.101],.008,4)
    b.patch(frame,0xffffff,[[-.825,.825,-.131],[-.825,.818,.045],[-.825,.911,.049],[-.825,.918,-.13]],'label',11)
    b.patch(frame,0xffffff,[[-.618,1.087,.086],[-.53,1.087,.081],[-.536,1.087,-.009],[-.624,1.087,-.008]],'label',11)
  }else{
    b.box(frame,pack,-.621,.882,0,.375,.262,.394,9)
    if(!b.near)return
    for(let i=0;i<4;i++){
      const x=-.692+i*.031
      b.box(frame,[0xd9a673,ink,0xb85843,0xf3d29b][i],x,.981,0,.028,.321+i*.006,.31,11)
    }
    b.box(frame,iron,-.618,.992,0,.391,.036,.411)
    for(const s of sides){
      const z=.201*s
      b.patch(frame,0xffffff,[[-.804,.761,z],[-.437,.761,z],[-.437,.975,z],[-.804,.975,z]],'canvas')
      b.tube(frame,leather,[-.761,.738,s*.185],[-.78,1.031,s*.156],.013,4)
      b.tube(frame,leather,[-.489,.738,s*.185],[-.457,1.031,s*.156],.013,4)
    }
    b.patch(frame,ink,[[-.706,1.014,-.039],[-.706,1.014,.079],[-.706,1.111,.042],[-.706,1.111,-.065]],null,11)
  }
}

export function cargo(b,d){
  if(d.basket)basket(b,d.basket==='flowers')
  if(d.rack)rack(b,d.rack)
}
