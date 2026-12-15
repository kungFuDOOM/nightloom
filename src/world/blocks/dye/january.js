import {airbox,brass,brick,bulb,course,door,first,grade,ink,ledge,metal,pair,pale,pier,plate,rim,service,steel,stone} from './architecture.js'
import {cafeChair,landing,rail,towel,windowbox} from './landings.js'

const green=metal(0x376762), copper=metal(0x629987), shadow=metal(0x2d444c)
const tile=stone(0x985354), cream=stone(0xd6a078), blush=brick(0xbc7662)
const step=3.127, roof=first+16*step+.648, attic=roof+3*step+.664
const finish={wall:brick(0xbb7361),roof:0x675566}

// A pressed copper oriel. The two cheek windows look up and down the
// avenue. The panel widths are measured on the folded metal, not in plan.
function oriel(face,x,side) {
  const {b,glass,near,pane,solid,f}=face
  const end=roof-.916, base=first+.648
  const points=[[-1.548,0],[-.759,.917],[.759,.917],[1.548,0]]
  const key=side>0?260:360
  for(let j=0;j<3;j++) {
    const [l,z]=points[j], [r,t]=points[j+1]
    const a=x+(l+r)*.5, c=(z+t)*.5, yaw=-Math.atan2(t-z,r-l)
    const w=Math.hypot(t-z,r-l)
    b.push(a,0,c,yaw)
    glass.push(a,0,c,yaw)
    plate(b,0,base,0,w,end-base,green)
    pier(b,-w*.5+.048,base,.113,.093,end-base,copper,shadow)
    for(let i=0;i<16;i++) {
      const y=first+i*step
      const light=i===5&&side>0||i===11&&side<0||i===8&&f.nx
      pane(0,y+.934,w-.169,1.981,key+i*3+j,'home',.049,light?(j===1?'bright':'soft'):undefined)
      if(i===0) continue
      plate(b,0,y+.099,.026,w-.273,.567,shadow)
      plate(b,0,y+.173,.051,w-.36,.393,green)
      near(g=>{
        g.push(a,0,c,yaw)
        plate(g,0,y+.749,.09,w,.095,copper)
        if(j===1) {
          const v=y+.373
          g.quad([-.287,v,.079],[0,v-.148,.079],[.287,v,.079],[0,v+.148,.079],i%4?copper:brass)
        }
        g.pop()
      })
    }
    if(j===2) pier(b,w*.5-.047,base,.111,.085,end-base,copper,shadow)
    glass.pop()
    b.pop()
  }
  // A continuous section over the three folded faces. The upper hood
  // turns back to meet the wall. The base tapers onto stone corbels.
  function joint(y,scale,v,tint,paint) {
    const p=(j,h,k)=>[x+k*points[j][0],h,points[j][1]*k]
    for(let j=0;j<3;j++)
      b.quad(p(j,y,scale),p(j+1,y,scale),p(j+1,v,tint),p(j,v,tint),paint)
  }
  joint(first+.059,.128,base,1,shadow)
  joint(base,1,base+.106,1.098,copper)
  joint(base+.106,1.098,base+.257,1.098,brass)
  joint(base+.257,1.098,base+.274,1,cream)
  joint(end,1,end+.073,1.169,green)
  joint(end+.073,1.169,end+.191,1.169,copper)
  joint(end+.191,1.169,roof+.52,.098,green)
  for(const s of pair) ledge(b,x+s*.708,first,.545,.27,.674,cream,pale)
  solid(x,(base+end+.15)/2,.466,2.101,end-base+.37,.932)
  // The copper hood pitches down towards the street. Rotate the solid's
  // local Z along that fall on both the avenue and the cross street.
  const low=end+.191,high=roof+.52,front=.917*1.169,back=.917*.098
  const depth=front-back,width=1.332
  solid(x,(low+high-.23)/2,(front+back)/2,f.nx?depth:width,.23,f.nx?width:depth,
    {slope:(low-high)/depth,yaw:f.yaw})
  near(g=>{
    for(const i of [2,6,11,14]) {
      const y=first+step*i
      if((i+f.seed+side)%3) windowbox(g,x,y+.68,1.091,1.069,f.seed+i+side,i===6)
    }
  })
}

function sash(face,x,j,start=0,count=16,w=1.282) {
  const {b,near,pane,f}=face
  for(let i=start;i<count;i++) {
    const y=first+step*i
    const key=i+19*j
    const arch=i===count-1||i===0||i===8
    pane(x,y+.806,w,2.054,key,arch?'arch':'home')
    if(arch) {
      // Hand-cut, splayed lintels over the slightly arched transoms.
      const a=y+2.843
      b.quad([x-w*.554,a-.096,.115],[x+w*.554,a-.096,.115],
        [x+w*.617,a+.221,.115],[x-w*.617,a+.221,.115],cream)
      plate(b,x,a-.074,.146,.281,.357,pale)
    }
    if((key+f.seed)%21===8) near(g=>airbox(g,x-.074,y+.844))
    if((key+f.seed)%29===6) near(g=>windowbox(g,x,y+.73,.289,w*.88,key,true))
    near(g=>{
      plate(g,x,y+.672,.186,w+.22,.138,cream)
      const l=x-w*.5-.11,r=x+w*.5+.11
      g.quad([l,y+.81,.186],[r,y+.81,.186],[r,y+.81,0],[l,y+.81,0],pale)
      plate(g,x,y+.56,.084,w+.196,.107,tile)
    })
  }
}

function street(face) {
  const {b,f,dir,top,width:w,near}=face
  const narrow=!!f.nx
  const start=f.shared?6:0
  if(f.street) {
    for(const side of pair) {
      oriel(face,side*(narrow?3.14:5.63),side)
      if(!narrow) {
        sash(face,side*8.313,side+2)
        sash(face,side*2.54,side+6)
      }
    }
    sash(face,0,9)
    if(narrow) {
      for(const i of [1,4,5,7,10,13,14]) {
        const v=first+i*step+.44
        landing(face,0,v,2.559,1.25,green)
        if(i===4||i===13) near(g=>towel(g,.49,v+.961,1.267,.706,.917,i===4?0xd95f48:0xe9b574))
        if(i===1||i===5||i===10) near(g=>windowbox(g,-.429,v+.746,1.311,1.202,i,true))
      }
    } else {
      for(const i of [3,8,12]) {
        const v=first+i*step+.41
        landing(face,0,v,6.838,1.412,green)
        near(g=>{
          windowbox(g,-1.548,v+.768,1.478,1.6,i,true)
          if(i!==8) cafeChair(g,1.531,v,.609,-.51)
        })
      }
    }
  } else {
    if(!f.shared) service(face,[2.67],[-2.814])
    const xs=narrow?[-3.88,-1.5,1.5,3.88]:[-8.05,-5.66,-2.209,0,2.209,5.66,8.05]
    for(const [j,x] of xs.entries()) sash(face,x,j,start)
    if(!narrow) {
      for(const x of [-4.31,4.31]) {
        const v=first+step*start
        b.box(x,(v+top)/2,.122,.128,top-v,.14,green)
        near(g=>{
          for(let i=start;i<16;i++) g.box(x,first+i*step,.14,.22,.16,.2,steel)
        })
      }
      for(const i of [6,9,12]) {
        const v=first+step*i+.389
        landing(face,-6.95,v,4.82,1.174,steel)
        if(i===6) {
          towel(b,-7.991,v+.948,1.239,.706,1.037,0x708090)
          towel(b,-7.196,v+.948,1.244,.647,.816,0xd14e4d)
        }
      }
    }
  }
  const bottom=first+step*start
  for(const s of pair) {
    const x=s*(w*.5-.272)
    pier(b,x,bottom,.194,.43,top-bottom-.47,tile)
    pier(b,x,bottom,.251,.189,top-bottom-.475,cream,blush,.19)
    ledge(b,x,top-.946,.339,.736,.3,cream,pale)
  }
  for(const i of [0,8,15]) {
    if(i<start) continue
    course(face,first+i*step,[[.08,0],[.128,.254,tile],[.299,.254,cream],[.316,0,pale]])
  }
  rim(face,shadow,green,copper)
  near(g=>{
    const n=Math.round(w/.857)
    for(let i=0;i<n;i++) {
      const x=(i+.5-n*.5)*w/n
      pier(g,x,roof-.683,.323,.182,.296,green)
      plate(g,x,roof-.659,.351,.094,.214,copper)
    }
  })
}

function pavilion(face) {
  const {b,pane,f,top,bottom,width,solid}=face
  const n=f.nx?3:6, pitch=(width-1.04)/n
  if(!f.nx) door(b,.5*pitch,bottom,0,1.188,green)
  for(let i=0;i<3;i++) {
    const y=bottom+i*step
    for(let j=0;j<n;j++) {
      if(!f.nx && !i && j===n/2) continue
      const x=(j+.5-n*.5)*pitch
      pane(x,y+.691,pitch*.682,2.24,i*n+j,'arch',.07,i===1&&j%3?'soft':undefined)
      ledge(b,x,y+.57,.181,pitch*.756,.131,cream,pale)
    }
  }
  for(let i=0;i<=n;i++) {
    if(i%2 && i!==n) continue
    pier(b,(i-n*.5)*pitch,bottom,.173,.329,top-bottom,tile)
  }
  course(face,top,[[-.742,0],[-.613,.28,tile],[-.392,.28,cream],[-.371,.125,pale],
    [-.262,.125,green],[-.108,.363,shadow],[.067,.363,copper],[.091,-.22,copper]])
  solid(0,top-.036,.17,width,.197,.337)
}

function slope({b,mass,near,glass,atlas,r},w,d) {
  const high=attic+2.69
  for(let j=0;j<4;j++) {
    const a=(j%2?d:w)*.5+.246, c=(j%2?w:d)*.5+.246
    const yaw=j*Math.PI/2
    b.push(0,0,0,yaw)
    b.quad([-a,attic,c],[a,attic,c],[a-1.627,high,c-1.627],[-a+1.627,high,c-1.627],green)
    for(const s of pair) b.beam([a*s,attic,c],[(a-1.627)*s,high,c-1.627],.094,.109,copper)
    const n=j%2?1:3
    for(let k=0;k<n;k++) {
      const x=(k-(n-1)/2)*4.134
      const z=c-.331
      ledge(b,x,attic+.175,z,1.667,1.641,shadow,copper,z-1.056)
      plate(b,x,attic+.34,z+.06,1.391,1.33,k===1?bulb:steel)
      plate(b,x,attic+.335,z+.11,.093,1.362,green)
      plate(b,x,attic+1.033,z+.091,1.4,.08,green)
      const s=Math.sin(yaw), t=Math.cos(yaw)
      mass(x*t+(z-.495)*s,attic+1.362,(z-.495)*t-x*s,1.709,1.483,1.144,{yaw})
      b.tri([x-1,attic+1.794,z+.156],[x+1,attic+1.794,z+.156],[x,attic+2.271,z+.156],copper)
      for(const s of pair) b.beam([x,attic+2.302,z-.602],[x+s*1.021,attic+1.79,z-.602],.114,1.579,green,[0,0,1])
    }
    b.pop()
    near(g=>{
      g.push(0,0,0,yaw)
      const count=Math.floor(a*2)
      for(let k=1;k<count;k++) {
        const t=k/count*2-1
        const r=a*t, u=(a-1.627)*t
        g.quad([r-.024,attic,c+.036],[r+.024,attic,c+.036],[u+.024,high,c-1.591],[u-.024,high,c-1.591],copper)
      }
      g.pop()
    })
  }
  for(let j=0;j<5;j++) mass(0,attic+(j+.5)*.538,0,w+.15-.65*j,.538,d+.15-.65*j)
  b.box(0,high,0,w-2.559,.149,d-2.559,copper)
  b.box(0,high+.085,0,w-2.894,.086,d-2.894,shadow)
  mass(0,high+.064,0,w-2.68,.128,d-2.68)
  const flue=5.067
  b.box(flue,high+1.36,0,1.528,2.72,1.121,brick(0x935054))
  b.box(flue,high+.236,0,1.595,.306,1.19,green)
  b.box(flue,high+2.427,0,1.622,.342,1.223,tile)
  b.box(flue,high+2.683,0,1.795,.221,1.39,cream)
  mass(flue,high+1.38,0,1.56,2.76,1.2)
  mass(flue,high+3.08,0,1.06,.66,.433)
  for(const s of pair) {
    const x=flue+.349*s
    b.rod([x,high+2.73,0],[x,high+3.36,0],.251,tile,7,.196)
    b.rod([x,high+3.327,0],[x,high+3.41,0],.218,ink,7)
  }
  const x=-4.662
  b.box(x,high+.28,0,1.23,.56,1.135,shadow)
  mass(x,high+.28,0,1.23,.56,1.135)
  b.rod([x,high+.54,0],[x,54,0],.097,brass,5,.034)
  for(let i=0;i<4;i++) b.box(x,52.266+i*.373,0,1.796-i*.21,.041,.049,steel,.785)
  for(const s of pair) b.beam([x,52,0],[x+s*1.241,high,1.114],.032,.046,ink)
  mass(x,(high+54)/2,0,.223,54-high,.223)
  // Flush skylight over the stair landing.
  b.box(.341,high+.224,0,3.377,.216,1.934,green)
  mass(.341,high+.224,0,3.377,.216,1.934,{tag:'skylight'})
  for(let j=0;j<4;j++) {
    const x=-1.211+j*.79
    const {style,uv}=atlas.pane('steel',j===2?'soft':'dark',r.seed+j,false)
    glass.quad([x,high+.357,.833],[x+.719,high+.357,.833],[x+.719,high+.357,-.833],[x,high+.357,-.833],style,uv)
  }
}

// Dinner for two on the wraparound terrace. The lights hang from a pair
// of wall clips to the two corner posts above the table.
function terrace({b,mass,near,patch}) {
  const post=[[-7.395,2.787,3.457],[-6.335,2.453,5.161],[-2.211,2.573,5.161],[-1.401,2.917,3.457]]
  for(const [x,h,z] of post.slice(1,3)) {
    b.box(x,roof+h/2,z,.066,h,.069,green)
    mass(x,roof+h/2,z,.083,h,.086,{tag:'prop',grip:false})
  }
  for(const sign of pair) {
    b.push(0,roof,0,sign<0?Math.PI:0)
    rail(b,18.941,.41,0,5.265,8,green)
    b.pop()
    b.push(0,roof,0,sign*Math.PI/2)
    rail(b,10.528,.41,0,9.473,5,green)
    b.pop()
    mass(0,roof+.896,sign*5.265,18.941,.963,.096,{tag:'rail',grip:false})
    mass(sign*9.473,roof+.896,0,.096,.963,10.528,{tag:'rail',grip:false})
  }
  patch(-4.321,roof,4.263,1.62,.892)
  const seat={tag:'prop',grip:false}
  mass(-4.321,roof+.765,4.263,.877,.071,.877,{...seat,r:.439})
  mass(-4.321,roof+.37,4.263,.079,.74,.097,seat)
  mass(-5.417,roof+.288,4.193,.524,.576,.496,{...seat,yaw:.891})
  mass(-3.229,roof+.288,4.073,.524,.576,.496,{...seat,yaw:-1.144})
  near(g=>{
    g.push(0,roof,0)
    for(let j=0;j<post.length-1;j++) {
      const a=post[j],c=post[j+1],count=j===1?6:2
      const at=t=>a.map((u,k)=>u+(c[k]-u)*t-(k===1?.94*t*(1-t):0))
      for(let i=0;i<count;i++) {
        const [x,h,z]=at(i/count)
        g.beam([x,h,z],at((i+1)/count),.023,.023,ink)
        g.box(x,h-.037,z,.042,.074,.043,ink)
        g.rod([x,h-.178,z],[x,h-.069,z],.063,bulb,4,.046)
      }
    }
    windowbox(g,-3.613,0,4.921,3.229,237,true)
    windowbox(g,2.512,0,-4.913,3.139,121)
    // These three blooms are seen in profile from the kitchen door.
    for(const [x,y,z,color] of [[-4.425,.463,4.863,0xdc5c4e],[-3.038,.521,4.887,0xe38857],[-2.711,.421,4.872,0xbf4549]]) {
      const a=[x-.07,.28,z-.03], c=[x+.047,.28,z+.051], tip=[x,y,z]
      g.tri(a,c,tip,0x698454)
      g.tri(c,a,tip,0x536c4b)
      g.sphere(x,y,z,.088,.082,.081,{kind:'leaf',color},4,3)
    }
    cafeChair(g,-5.417,0,4.193,.891)
    cafeChair(g,-3.229,0,4.073,-1.144)
    g.box(-4.321,.38,4.263,.079,.76,.097,steel)
    g.rod([-4.321,.74,4.263],[-4.321,.8,4.263],.446,green,8)
    for(const s of pair) {
      const x=-4.321+s*.204
      g.rod([x,.797,4.263],[x,.816,4.263],.141,pale,8)
      g.rod([x,.799,4.055],[x,.976,4.055],.054,tile,5,.069)
    }
    towel(g,4.392,1.35,5.316,.984,1.268,0xd89446)
    towel(g,5.231,1.35,5.316,.456,.861,0x559a99)
    g.pop()
  })
}

export function january(house) {
  const {level,r,cut}=house
  level(grade,roof,r.w,r.d,finish,face=>{
    street(face)
    if(face.f.nx) cut()
  })
  const w=15.14,d=6.942
  level(roof,attic,w,d,finish,pavilion)
  terrace(house)
  slope(house,w,d)
  cut()
}
