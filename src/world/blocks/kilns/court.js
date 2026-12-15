import {iron,oxide,shadow,bronze,brass,lime,basalt,brick,service,freight,both,flat,eave,pier,stone} from './fabric.js'
import {tanks} from '../tanks.js'
import {mansard,gallery} from './gallery.js'

const mint={kind:'paint',color:0x5f9994}, bone=stone(0xdec2a0)

function awning({b,decal},x,w,corner,index,door) {
  const c={kind:'cloth',color:corner?0x9c3441:0x317477}
  decal('shop'+index%2,x,-18.4,.094,w,2.51,{kind:'glass',color:corner?0xfff7e3:0xcfd7e9,glow:.91})
  b.box(x,-18.62,.11,w+.14,.52,.26,iron)
  if(door){
    b.box(x,-17.68,.163,1.66,2.74,.22,iron)
    decal('lobby',x,-18.66,.294,1.31,2.11,{kind:'glass',color:0xffcda8,glow:1})
    for(const sign of both) {
      const u=x+sign*.56
      b.box(u,-17.69,.29,.12,2.57,.18,c)
      b.box(x,-17.68+sign*.969,.34,1.2,.16,.12,c)
    }
    b.box(x+.39,-17.85,.45,.063,.39,.098,brass)
    b.box(x,-19,.27,1.58,.13,1.02,basalt)
    flat(b,x,-17.33,.37,.61,.42,shadow)
    for(let j=0;j<4;j++)
      flat(b,x,-17.26+j*.076,.387,j===3?.29:.434,.028,brass)
  }
  for(const i of both)b.box(x+i*w/2,-17.55,.11,.16,3.21,.29,iron)
  b.box(x,-15.32,.12,w+.13,1.19,.25,shadow)
  b.quad([x-w/2,-15.81,1.28],[x+w/2,-15.81,1.28],[x+w/2,-15.11,0],[x-w/2,-15.11,0],c)
  b.quad([x-w/2,-15.11,0],[x+w/2,-15.11,0],[x+w/2,-15.81,1.28],[x-w/2,-15.81,1.28],shadow)
  b.box(x,-16,1.22,w,.41,.16,c)
  b.box(x,-16.14,1.31,w,.044,.032,0xd2a080)
  for(const i of both) {
    const u=x+i*w/2
    b.beam([u,-15.12,.12],[u,-15.88,1.29],.07,.07,iron)
    b.beam([u,-16.48,.11],[u,-15.88,1.29],.057,.057,bronze)
  }
  if(corner&&(index===1||index===3))decal('cafe',x,-16.085,1.344,1.23,.28,{color:0xffdfca,glow:1.1})
  else for(const i of both)flat(b,x+i*(w/2-.22),-16.17,1.33,.133,.36,bone)
}

// A few homes still have window boxes of late asters and others have
// quilts hanging over the rail. Separate cloth laps catch the warm rim.
function flowerBox(b,x,y,v,k) {
  const box=k%2?bronze:oxide
  const dark=0x254753, sage=0x809767
  const petal=[0xd2979e,0xeb7958,0xffb944][k%3]
  b.box(x,y-.11,v,1.18,.27,.34,box)
  b.box(x,y+.02,v,1.25,.066,.39,iron)
  for(let i=-2;i<=2;i++){
    const u=x+i*.227, h=.18+.116*Math.sin(5*k+i*8)
    const l=[u-.198,y+.015,v+.11], r=[u+.162,y+.031,v+.08]
    const head=[u+.072,y+h+.12,v+.14]
    b.tri(l,r,head,i%2?dark:sage)
    b.tri(l,head,[u-.16,y+.27,v+.19],i%2?sage:dark)
    b.tri(head,r,l,sage)
    b.tri(head,l,[u-.16,y+.27,v+.19],dark)
    if(i%2===0) {
      b.box(u+.045,y+h+.119,v+.134,.132,.105,.134,petal)
      b.tri([u+.018,y+h+.184,v+.207],[u+.144,y+h+.17,v+.178],[u+.037,y+h+.209,v+.145],bone)
    }
  }
}

function quilt(b,x,y,k) {
  const main={kind:'cloth',color:k%2?0xb24362:0x4698a6}
  const end=[0xf2d2a1,0xed9b73,0xffcb89][k%3]
  const rib=(u,t)=>[x+u,y+1.07-.94*t,1.319+.043*Math.cos(13*u)+.14*t*t]
  for(let i=0;i<7;i++){
    const a=(i-3.5)*.18,c=a+.18
    b.quad([x+a,y+.99,1.08],rib(a,0),rib(c,0),[x+c,y+.99,1.08],main)
    for(const [t,f,ink] of [[1,.91,main],[.91,.83,end],[.83,.78,main],[.78,.75,end],[.75,0,main]])
      b.quad(rib(a,t),rib(c,t),rib(c,f),rib(a,f),ink)
  }
}

// Chunky cream corbels, teal painted iron and paired morning balconies
// distinguish the apartment frontage from the printer's lofts opposite.
function balconies(K,u,pitch,h,trim,solid,seed) {
  const {b,decal,panel}=K
  const span=pitch*1.96
  for(let j=1;j<=11;j+=2) {
    const y=-13.82+j*h
    b.box(u,y,.62,span,.19,1.37,oxide)
    solid(u,y,.62,span,.19,1.37)
    for(let k=-1;k<=1;k++)
      decal('rail',u+k*span/3,y+.08,1.25,span/3,.94)
    for(const i of both) {
      const x=u+i*span*.49
      panel('rail',[x,y,.65+i*.62],[x,y,.65-i*.62],[x,y+1,.65-i*.62],[x,y+1,.65+i*.62],0xe0cbc9,0xc1b6c4)
    }
    trim(()=>{
      b.box(u,y+1,1.25,span,.081,.081,mint)
      for(const i of both) {
        const x=u+i*span*.39
        b.beam([x,y-.81,.1],[x,y-.07,1.13],.13,.19,iron)
      }
    })
    trim(()=>{
      const k=seed+(j-1)/2, v=u+Math.sin(k*9.7)*1.81
      if(k%5===0)quilt(b,v,y,k)
      else if(k%2===0||k%7===0)flowerBox(b,v,y+1.02,1.24,k)
    },false)
  }
}

function press(K,R) {
  const {b,ctx,pane,mass,band,faces,decal,panel}=K
  const x=-135,z=161.67,top=75.4
  const house=mass(x,z,13.7,16.28,top,brick(0xa37964),R.top)
  band(house,top-.51,.42,.39,oxide)
  band(house,top-.11,.22,.6,bone)
  band(house,top-4.5,.36,.36,mint)
  band(house,top-4.33,.138,.43,bone)
  faces(house,(w,dir,solid,trim)=>{
    for(let j=-2;j<=2;j++) {
      const u=w/5*j
      if(j===0&&dir==='W')service(K,u,R.top,2.03,'office')
      else {
        pane(u,R.top+.67,.068,w*.153,4.54,'arch')
        flat(b,u,R.top+.49,.117,w*.17,.186,bone)
      }
      decal('slats',u,top-3.69,.082,w*.159,2.65)
      if(j!==-2)pier(b,u-w/10,R.top,top-.48,.18,.2,mint)
    }
    for(const i of both){
      const u=i*(w/2-.14)
      pier(b,u,R.top,top-.55,.43,.43,mint)
      b.box(u,top-.69,.19,.73,.64,.69,bone)
      b.box(u,R.top+.34,.19,.69,.66,.66,oxide)
      trim(()=>flat(b,u,R.top+.73,.461,.092,4.42,brass))
    }
  })
  const upper=mass(x-3.5,z+1.34,5.8,9.1,top+4.6,oxide,top)
  band(upper,top+4.6,.35,.33,shadow)
  faces(upper,w=>decal('slats',0,top+.74,.056,w*.89,2.7))

  // The glass letters stand free of the truss, readable from the avenue.
  // Reverse faces are the unlit backs of the stamped metal channels.
  const lo=top+1.5, hi=lo+6.73, edge=x+6.19
  const a=[edge,lo,z+8.5],c=[edge,hi,z-8.5],d=[edge,hi,z+8.5],r=[edge,lo,z-8.5]
  panel('pica',a,r,c,d,{kind:'light',color:0xffdacc,glow:1.24},{kind:'iron',color:0x443d55})
  ctx.solid(edge-.094,(lo+hi)/2,z,.237,hi-lo,16.4)
  for(const y of [lo+1.12,lo+3.46,hi-.87])
    b.box(edge-.22,y,z,.19,.15,16.3,iron)
  for(let i=-2;i<=2;i++) {
    const v=z+3.53*i
    b.box(edge-.41,top+3.72,v,.17,7.44,.24,shadow)
    b.beam([edge-4.33,top,v],[edge-.41,hi-1.13,v],.2,.17,oxide)
    b.box(edge-4.33,top+.17,v,.73,.34,.76,basalt)
    if(i<2)b.beam([edge-.42,top+1.12,v],[edge-.42,top+6.62,v+3.53],.071,.071,iron)
  }
  // Electrician's ladder on the north end. Its handrails curve in over the coping.
  K.detail(()=>{
    const u=x+3.97, v=z-9.04
    for(const i of both) {
      const a=u+i*.392
      b.box(a,R.top+5.59,v,.069,11.21,.087,iron)
      b.beam([a,top+1.09,v],[a,top+.92,v+1.15],.081,.082,brass)
      for(let h=0;h<4;h++)b.box(a,R.top+.65+h*2.82,v+.5,.078,.076,1.03,oxide)
    }
    for(let j=0;j<31;j++)b.box(u,R.top+.33+j*.32,v,.79,.062,.062,j%7?iron:bronze)
  },true)
}

function loft(K,x,z,w,d,top,n,color,party,seed,use,tank) {
  const {b,ctx,faces,roof,pane,band,random}=K
  const apt=use==='home'
  const R=K.mass(x,z,w,d,top,brick(color))
  roof(R,basalt,lime)
  band(R,top-.82,.18,.37,bronze)
  band(R,-14.66,.31,.34,lime)
  band(R,-14.91,.24,.21,shadow)
  band(R,-18.87,.58,.09,basalt)
  faces(R,(w,dir,solid,trim)=>{
    const cols=Math.round((w-1)/(apt?3.15:4.03)), pitch=(w-.98)/cols
    const h=(top+13.87)/n, ww=pitch*(apt?.5:.69)
    const alley=dir===(z<145?'S':'N')
    const flank=party===dir
    if(flank&&party==='E')return
    const cornice=apt?oxide:tank?mint:bronze
    eave(b,w,top,[[-1.08,0],[-.96,.29,shadow],[-.78,.51,basalt],[-.61,.51,cornice],
      [-.52,.76,cornice],[-.31,.78,iron],[-.21,.94,bone],[-.12,.94,cornice],[-.02,.12,cornice]])
    if(apt&&!alley&&!flank) {
      const k=dir==='E'?5:12
      balconies(K,(1-cols*.5)*pitch,pitch,h,trim,solid,k)
      balconies(K,(cols*.5-1)*pitch,pitch,h,trim,solid,k+6)
    }
    if(tank&&(dir==='S'||dir==='E')){
      b.box(0,-14.53,.39,11.34,1.04,.48,iron)
      K.decal('print',0,-14.93,.68,10.4,.84,{color:0xfbf1e1,glow:.96})
    }
    if(!flank) {
      const steps=apt?[2,10]:tank?[4,13,17]:[4,10]
      for(const step of steps) {
        const y=-14.02+h*step
        eave(b,w,y,[[-.38,0],[-.27,.35,shadow],[-.19,.56,basalt],
          [.01,.56,cornice],[.09,.67,bone],[.14,0,bronze]])
      }
    }
    for(let i=0;i<cols;i++) {
      const u=(i-(cols-1)/2)*pitch
      if(flank&&!(tank&&i===0)) {
        // Only these upper windows clear the neighboring roof.
        for(let j=apt?8:13;j<n;j++)pane(u,-13.65+j*h,.059,ww,h*.696,apt?'home':'steel')
        continue
      }
      if(i===(cols>>1))service(K,u,-19.04,1.84,alley?'staff':!apt?'office':null)
      else if((alley||!apt)&&i%3===0)freight(K,u,pitch*.76,alley?i/3:null)
      else if(apt&&!alley)awning(K,u,pitch*.91,i<(cols>>1),i,i===0||i===cols-2)
      else {
        pane(u,-18.08,.09,pitch*.7,2.51)
        b.box(u,-18.15,.078,pitch*.73,.18,.24,basalt)
      }
      for(let j=0;j<n;j++) {
        const y=-13.87+j*h+.18
        const strip=tank&&j>3&&j<13
        if(strip)flat(b,u,y-.76,.057,ww+.86,h,iron)
        pane(u,y,.112,strip?ww+.66:ww,h*(strip?.8:.696),
          apt?(j===n-1?'arch':'home'):'steel',strip&&j===11&&i%3?'soft':undefined,
          tank?[.82,1.23,1.21]:apt?[1.11,.97,.94]:[1,.98,1.02])
        flat(b,u,y-.12,.16,ww+.24,.14,tank?mint:lime)
        if(apt&&random()<.04&&i>1&&i<cols-2) {
          b.box(u,y+.29,.286,.99,.57,.56,iron)
          K.decal('slats',u,y+.06,.612,.89,.44)
        }
      }
      const v=u-pitch/2
      if(!apt||i%2===0)pier(b,v,-14.7,top-.68,tank?.56:.37,.35,tank?bone:brick(color))
      if(tank&&i%2===0) {
        pier(b,v,-13.65+4*h,top+1.43,.73,.54,mint)
        b.box(v,top+1.22,.21,.98,.52,.96,bone)
        b.box(v,top+.32,.12,.76,1.52,.79,oxide)
      }
      trim(()=>{
        for(const side of both)pier(b,u+side*.44,top-1.12,top-.48,.24,.607,bone)
      })
    }
  })
  const fine=[]
  b.push(x,0,z)
  tanks(b,{...R,tank,seed,color,use},ctx,fine)
  b.pop()
  K.detail(()=>{
    b.push(x,0,z)
    for(const draw of fine)draw()
    b.pop()
  })
  if(tank)press(K,R)
  else if(apt)mansard(K,R.top)
  else gallery(K,R.top)
}

export function court(K) {
  loft(K,-138.25,131.54,27.39,23.85,30.62,13,0xb96551,'W',923,'home',false)
  loft(K,-168.16,163.77,22.43,17.5,35.73,12,0x66455f,'E',173,'mill',false)
  loft(K,-140.52,161.67,31.96,21.58,65.29,19,0xbba37c,'W',1733,'mill',true)
}
