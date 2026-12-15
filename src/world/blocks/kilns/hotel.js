import {iron,oxide,shadow,bronze,brass,lime,led,stone,basalt,both,service,flat,eave,pier} from './fabric.js'

const marble=stone(0xd3ae86), satin=stone(0xf3d5a5), sand=stone(0xba8762)
const copper={kind:'zinc',color:0x578b87}
const opal={kind:'light',color:0xffc885,glow:1.08}
const green={kind:'iron',color:0x354956}
const script={kind:'light',color:0xffd8aa,glow:1.38}

function entrance(K,solid) {
  const {b,decal}=K
  b.box(0,-16.43,.17,9.1,5.38,.38,green)
  decal('lobby',0,-18.89,.414,8.01,2.97,{kind:'glass',color:0xffdfcc,glow:.98})
  for(let i=-2;i<=2;i++) {
    const x=i*1.6
    b.box(x-.79,-17.27,.43,.14,3.51,.23,brass)
    b.box(x,-18.64,.468,1.5,.57,.11,bronze)
    b.box(x+.39,-17.81,.52,.11,.73,.13,brass)
  }
  b.box(4.04,-17.27,.43,.14,3.51,.23,brass)
  b.box(0,-15.81,.43,8.22,.26,.17,bronze)
  b.box(0,-18.96,.53,8.47,.148,.79,basalt)
  for (const i of both) {
    const x=i*4.76
    b.box(x,-15.69,.33,1.24,6.94,.68,satin)
    b.box(x,-16.5,.68,.67,3.89,.21,green)
    b.box(x,-16.12,.84,.46,2.3,.23,opal)
    for(const j of both)b.box(x+j*.21,-16.12,.98,.06,2.3,.11,bronze)
    decal('fan',x,-14.07,.73,1.21,1.79)
  }

  // Deep illuminated canopy facing the cross street.
  const y=-14.97
  solid(0,y,.93,9.2,.86,1.86)
  b.box(0,y,.95,9.2,.86,1.87,green)
  b.box(0,y-.436,1,9.38,.106,1.96,brass)
  b.box(0,y+.438,1,9.38,.106,1.96,bronze)
  b.box(0,y-.482,1.1,8.82,.069,1.57,opal)
  decal('hotel',0,y-.318,1.94,4.79,.643,script)
  for (const i of both) {
    for(let k=0;k<3;k++)b.box(i*3.51,y-.17+k*.17,1.916,1.64,.057,.073,brass)
    b.beam([i*3.65,y+.43,1.72],[i*3.65,y+2.21,.11],.094,.109,bronze)
    for(let k=0;k<4;k++)b.box(i*4.64,y,.81+.28*k,.09,.17,.17,led)
  }
}

function blade(K) {
  const {b,faces,decal}=K
  const x=-154.37,z=118.6,y=2
  const R=K.mass(x,z,.47,1.93,y+5.44,green,y-5.44)
  faces(R,(w,dir)=>{
    if(w<1)return
    decal('blade',0,y-4.54,.049,1.56,9.08,script)
    for(const i of both) {
      b.box(i*.913,y,.07,.089,10.89,.15,bronze)
      for(let j=0;j<3;j++)b.box(0,y+i*(4.67+j*.23),.082,1.56-j*.34,.058,.094,
        dir==='E'?brass:bronze)
    }
  })
  for(const i of both) {
    b.box(x,y+i*5.38,z,.75,.33,2.08,copper)
    b.box(x,y+i*4.81,119.3,.24,.27,.92,iron)
    b.beam([x,y+i*5.48,z-.54],[x,y+i*6.6,119.61],.124,.119,bronze)
  }
}

function podium(K) {
  const {b,band,faces,pane,decal}=K
  const R=K.mass(-165.76,132.3,27.2,25.52,13.52,marble)
  band(R,-15.8,6.8,.086,satin)
  band(R,-18.66,1.08,.16,basalt)
  band(R,-12.42,.41,.4,sand)
  band(R,-12.13,.14,.45,bronze)
  band(R,-9,.28,.238,satin)
  band(R,12.52,.83,.33,sand)
  band(R,12.32,.116,.385,copper)
  K.roof(R,marble,bronze)
  faces(R,(w,dir,solid)=>{
    // Party wall at the neighboring loft. A narrow band of guestrooms
    // starts just above the loft parapet.
    const n=8, step=(w-1.2)/n
    for(let k=0;k<n;k++) {
      const x=step*(k-3.5)
      if (dir!=='E') {
        if(dir==='N'&&k>=2&&k<=5) {
          if(k===2)entrance(K,solid)
        } else if(dir==='S'&&k===2)service(K,x,-19.05,2.18)
        else {
          pane(x,-18.06,.17,step*.78,4.08,'home',k%3===0?'soft':'bright')
          b.box(x,-18.14,.18,step*.85,.23,.35,lime)
          b.box(x,-13.56,.19,step*.8,.73,.24,green)
          b.box(x,-13.56,.33,step*.64,.087,.079,bronze)
          b.box(x+.5*step,-15.23,.16,.32,5.74,.42,marble)
        }
      }
      for (let j=dir==='E'?7:0;j<7;j++) {
        const y=-11.64+j*3.49
        pane(x,y,.073,1.64,2.55,j===6?'arch':'home')
        flat(b,x,y-.18,.174,1.81,.17,satin)
      }
      if(dir!=='E')decal('fan',x,11.92,.418,1.15,1.05)
    }
    for (const i of both) {
      const left=i*(w/2-.39)
      b.box(left,2,.123,.68,20.55,.31,satin)
      b.box(left-i*.31,2,.268,.083,20.55,.098,sand)
    }
  })
  blade(K)
  terrace(K,R.top+.057)
}

// The extra depth on the east side of the setback lets guests spill
// outside after breakfast. A few of the umbrellas have been furled.
function terrace({b,ctx,detail,decal},floor) {
  const x=-154.62,canvas={kind:'cloth',color:0xaf4555}
  const linen={kind:'cloth',color:0xf2cf9d}
  for(let i=0;i<4;i++){
    const z=123.21+i*5.61, folded=i%3===0
    const rim=folded?.223:1.38, hem=folded?1.12:2.11
    const edge=(angle,y,r)=>[x+Math.sin(angle)*r,floor+y,z+Math.cos(angle)*r]
    const tip=[x,floor+2.71,z]
    b.box(x,floor+1.34,z,.079,2.71,.079,brass)
    ctx.box(x,floor+.384,z,1.12,.768,1.12)
    ctx.box(x,floor+1.712,z,.14,1.886,.14)
    for(let j=0;j<10;j++){
      const a=Math.PI*j/5, c=Math.PI*(j+1)/5
      const p=edge(a,hem,rim), q=edge(c,hem,rim)
      const ink=j%2?canvas:linen
      b.tri(tip,p,q,ink)
      b.tri(q,p,tip,j%2?sand:green)
      b.quad(edge(a,hem-.14,rim),edge(c,hem-.14,rim),q,p,ink)
    }
    b.rod([x,floor+.686,z],[x,floor+.784,z],.609,marble,9)
    b.rod([x,floor,z],[x,floor+.69,z],.388,green,7,.136)
    detail(()=>{
      for(const sign of both) {
        b.push(x,floor,z+.91*sign,sign<0?.29:Math.PI-.091)
        b.box(0,.439,0,.459,.086,.447,copper)
        b.box(0,.801,-.213,.461,.239,.055,green)
        for(const s of both) {
          b.box(s*.179,.453,-.213,.064,.904,.06,bronze)
          b.box(s*.179,.227,.19,.064,.448,.06,bronze)
        }
        b.pop()
      }
      if(i===2||i===0){
        b.rod([x-.311,floor+.78,z],[x-.311,floor+.89,z],.064,satin,7,.089)
        b.box(x+.19,floor+.804,z-.13,.224,.044,.317,marble,.032)
      }
    })
  }
  // A narrow rail along the rear drop, above the stone parapet.
  for(let i=0;i<8;i++)decal('rail',-177.28+3.29*i,floor+.441,144.961,3.29,.636)
  b.box(-165.76,floor+1.076,144.96,26.46,.073,.083,brass)
  b.box(-152.26,floor+1.076,132.3,.083,.073,25.06,brass)
  for(let i=0;i<9;i++)b.box(-152.26,floor+.737,119.86+3.11*i,.094,.69,.084,green)
}

// The crest flares outward on approach to the lantern, with a facet
// turned toward the western sun on each of the overlapping bronze leaves.
function crest(b,x,y,z,w,h) {
  const root=[x,y,z-.21], l=[x-w*.49,y+h*.68,z], r=[x+w*.49,y+h*.68,z]
  const point=[x,y+h,z], spine=[x,y+h*.67,z+.46]
  b.tri(root,spine,l,bronze)
  b.tri(root,r,spine,brass)
  b.tri(l,spine,point,satin)
  b.tri(spine,r,point,brass)
  b.tri(l,point,root,copper)
  b.tri(root,point,r,green)
}

function rise(K,x,z,size,base,n,levels,crowned) {
  const {b,band,faces,pane,decal}=K
  const top=base+levels*3.44+.79
  const R=K.mass(x,z,size,size,top,marble,base,.4)
  band(R,base+.36,.68,.3,sand)
  const lip=n===6||crowned?1.05:.68
  K.ctx.solid(x,top-.2,z,size+2*lip,.4,size+2*lip)
  faces(R,(w,dir,solid,trim)=>{
    const step=(w-1.13)/n
    const tint=dir==='N'?[1.17,.98,.89]:dir==='E'?[.93,1.14,1.09]:[.95,1,1.07]
    eave(b,w,top,[[-.74,0],[-.71,.48,shadow],[-.56,.61,copper],[-.47,.61,bronze],
      [-.34,lip,green],[-.17,lip,copper],[-.12,lip+.04,brass],[.01,lip+.04,satin],[.01,0,marble]])
    if(n===6||crowned) {
      // A thin open balustrade around each of the two observation floors.
      for(const side of both) {
        const u=w*.25*side
        K.decal('rail',u,top+.02,lip-.18,w*.5,.82)
      }
      b.box(0,top+.84,lip-.18,w+1.86,.092,.092,brass)
    }
    for(let j=0;j<n;j++) {
      const x=(j-(n-1)*.5)*step
      const fluted=j===0||j===n-1
      const wd=step*(fluted?.58:.66)
      flat(b,x,base+.51,.14,wd+.23,top-base-1,fluted?sand:green)
      for(let i=0;i<levels;i++){
        const y=base+1.01+i*3.44
        const ballroom=i===levels-1&&(crowned||n===6)
        if(n===7&&dir==='E'&&i===0&&j===3){
          b.box(x,base+1.51,.18,2.12,3.02,.4,green)
          decal('lobby',x,base+.23,.412,1.84,2.62,{kind:'glass',color:0xffe1b7,glow:.97})
          b.box(x,base+1.43,.452,.074,2.81,.063,brass)
          for(const sign of both)b.box(x+sign*.144,base+1.16,.493,.043,.426,.086,brass)
          continue
        }
        pane(x,y,.218,wd,2.53,ballroom?'arch':'home',ballroom&&j%3!==2?'bright':undefined,tint)
        flat(b,x,y-.13,.265,wd+.13,.126,fluted?satin:copper)
        if(i===levels-1||i===0||i%4===2) {
          flat(b,x,y-.55,.226,wd*.76,.313,fluted?marble:oxide)
        }
      }
    }
    for(let j=0;j<=n;j++) {
      const u=(j-.5*n)*step
      const key=j===0||j===n||j*2===n
      const h=top-base+(key?.91:.46)
      const wd=key?.91:.41
      pier(b,u,base,base+h,wd,.409,satin)
      flat(b,u,base,.45,wd*.36,h,marble)
      if(!key)b.box(u,base+h,.215,wd+.061,.12,.53,bronze)
      if(key) {
        const z=lip+.1
        b.box(u,top+.161,z*.5,wd+.33,1.67,z,marble)
        b.box(u,top+1.19,.302,wd+.13,.61,.94,satin)
        decal('fan',u,top-.54,z+.058,wd+.07,1.39)
        crest(b,u,top+.68,.82,1.25,n===7?1.87:3.1)
        trim(()=>{
          for(const sign of both) {
            const a=u+sign*.387
            flat(b,a,top-4.52,.506,.128,3.89,bronze)
            flat(b,a,top-3.79,.539,.064,2.88,brass)
          }
        })
      }
      if(crowned||n===5) {
        flat(b,u,top-5.27,.516,.12,4.58,opal)
        if(!key)crest(b,u,top-.13,.44,.91,1.84)
      }
    }
  })
  return top
}

function lantern(K,x,z,base) {
  const {b,faces,band,ctx}=K
  const top=base+5.66
  const R=K.mass(x,z,7.63,7.63,top,green,base)
  band(R,base+.4,.69,.78,copper)
  band(R,top-.42,.69,.52,bronze)
  band(R,top-.08,.32,.7,copper)
  faces(R,(w,dir,solid,trim)=>{
    for(let j=-2;j<=2;j++) {
      const u=1.274*j
      flat(b,u,base+.96,.146,.846,3.74,opal)
      flat(b,u,base+.96,.207,.081,3.74,bronze)
      for(const i of both) {
        flat(b,u,base+2.83+i*1.27,.27,.89,.12,bronze)
      }
    }
    for(let j=-3;j<=3;j++)b.box(1.16*j,base+2.96,.28,.179,5.26,.64,brass)
    for (const i of both) {
      b.box(i*3.55,base+3,.192,.53,6,.68,copper)
      crest(b,i*3.59,base+.61,.59,.98,6.9)
    }
    trim(()=>{
      for(let j=-2;j<=2;j++)crest(b,j*1.27,base+3.73,.57,1.19,2.42-Math.abs(j)*.31)
    })
  })
  // Hip roof with seams converging at the beacon's pedestal.
  const h=4.36
  for (let j=0;j<4;j++) {
    b.push(x,top,z,Math.PI/2*j)
    b.quad([-4.21,0,4.21],[4.21,0,4.21],[1.03,h,1.03],[-1.03,h,1.03],copper)
    for(let k=-4;k<4;k++)b.beam([k*1.047,.05,4.21],[k*.26,h,1.047],.092,.129,k===-4?brass:green)
    b.pop()
  }
  for(let j=0;j<20;j++){
    const t=(j+.5)/20, d=8.42-6.36*t
    ctx.solid(x,top+h*t,z,d,h/20,d)
  }
  const y=top+h
  b.box(x,y,z,2.28,.48,2.28,bronze)
  b.box(x,y+.49,z,1.52,.75,1.52,green)
  b.rod([x,y+.77,z],[x,y+8.72,z],.27,brass,10,.075)
  b.rod([x,y+.86,z],[x,y+2.75,z],.75,copper,10,.32)
  for(let j=0;j<3;j++)b.rod([x,y+2.5+j*.32,z],[x,y+2.63+j*.32,z],.52-.07*j,bronze,10)
  b.sphere(x,y+8.75,z,.17,.22,.17,{kind:'light',color:0xff4841,glow:2.5})
  ctx.solid(x,y+.36,z,1.81,1.02,1.81)
  ctx.solid(x,y+4.75,z,.47,7.85,.47)
}

export function hotel(K) {
  podium(K)
  const x=-168, z=131
  let y=rise(K,x,z,21.68,13.52,7,11,false)
  y=rise(K,x,z,18.64,y,6,15,false)
  y=rise(K,x,z,15.38,y,5,6,false)
  y=rise(K,x,z,11.57,y,4,4,true)
  lantern(K,x,z,y)
}
