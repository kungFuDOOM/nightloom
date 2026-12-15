import {
  patch, stripe, cover, skin, contour, arches, mirrorShell, ink, chrome, rubber, windowTint
} from '../../street/motors/sheet.js'
import { profile } from '../../street/motors/passengers.js'
import { decal } from './livery.js'
import {
  body, bright, bronze, pewter, twoTone, tail, turn, registration,
  headlight, driver, runningGear, roofBoard, distant
} from './metal.js'

const steps=[8,3,5,3,8,3,5,3], coarse=[3,1,2,1,3,1,2,1]
const axle=1.58, height=.361

function grille(b,face,close) {
  const n=close?6:2
  stripe(b,face,bright,.186,.333,.628,.59,.031,n,undefined,.01,.608,close?3:1)
  stripe(b,face,ink,.202,.359,.596,.535,.043,n,undefined,.014,.568,close?3:1)
  stripe(b,face,windowTint,.222,.372,.556,.503,.05,n,decal('grille'),.014,.528,close?3:1)
  if(close) {
    stripe(b,face,bright,.487,.319,.026,.624,.065,1,undefined,.006,.015,3)
    for(const x of [.338,.661])stripe(b,face,chrome,x,.36,.012,.486,.064,1,undefined,x<.5?.023:-.023,.012,3)
    stripe(b,face,bronze,.448,.67,.104,.161,.078,1,undefined,.025,.054)
    stripe(b,face,bright,.289,.744,.423,.048,.087,4)
  }
}

function ends(b,i,side,top,close) {
  const front=i===0, n=close?8:3
  stripe(b,side,pewter,0,.083,1,.209,.021,n)
  stripe(b,side,bright,0,.169,1,.086,.108,n)
  stripe(b,side,chrome,.018,.126,.964,.041,.109,n)
  const tag=front?.087:.44
  if(close)registration(b,side,.378,tag+.02,.244,.206,.121)
  else stripe(b,side,windowTint,.378,tag+.02,.244,.206,.121,2,decal('plate'))
  if(front)grille(b,side,close)
  else {
    stripe(b,side,chrome,.047,.791,.906,.045,.027,n)
    stripe(b,side,bright,.41,.742,.18,.131,.046,3,undefined,.05,.08)
    if(close) {
      stripe(b,side,bronze,.455,.746,.09,.099,.051)
      stripe(b,side,ink,.139,.381,.719,.016,.018,6)
      stripe(b,top,ink,.128,.39,.744,.06,.021,6)
    }
  }
  for(const d of [-1,1]){
    const x=front ? .703:.731
    if(front) {
      if(close)b.rod([d*x,.718,2.144],[d*x,.714,2.413],.193,body,11,.155)
      headlight(b,d,x,.714,2.447,.118,close)
    }
    else {
      b.rod([d*x,.694,-2.337],[d*x,.695,-2.427],.127,chrome,close?9:5,.104)
      b.rod([d*x,.695,-2.426],[d*x,.695,-2.472],.093,tail,close?10:5,.086)
      if(close) {
        for(const y of [.664,.693,.722])b.box(d*x,y,-2.473,.151,.008,.011,0xc63a37)
        b.box(d*x,.729,-2.481,.103,.013,.01,0xffb378)
      }
    }
    if(close){
      const y=front?.494:.513, dir=front?1:-1
      b.box(d*.493,.336,dir*2.484,.093,.218,.147,chrome)
      b.box(d*.493,.321,dir*2.559,.069,.162,.026,rubber)
      b.rod([d*.712,y,dir*2.323],[d*.712,y,dir*2.398],.076,pewter,8)
      b.rod([d*.712,y,dir*2.397],[d*.712,y,dir*2.428],.057,turn,8)
      b.box(d*.73,y-.069,dir*2.411,.167,.031,.079,chrome)
    }
  }
}

function flank(b,i,skin,round,glassLine,close) {
  const right=i===2
  const mark=(at,color,x,y,w,h,z,n=1,map,shift=0,tip=w,m=1)=>{
    stripe(b,at,color,right ? x:1-x-w,y,w,h,z,n,map,right?shift:w-shift-tip,tip,m)
  }
  // Split front vent glass and a long, swept C pillar.
  mark(glassLine,windowTint,.016,.034,.437,.912,.009,close?4:2,decal('window'),.02,.412,close?2:1)
  mark(glassLine,windowTint,.477,.034,.473,.912,.009,close?4:2,decal('window',true),.008,.389,close?2:1)
  mark(glassLine,ink,.451,.002,.029,.973,.019,1,undefined,-.018,.036,close?2:1)
  if(close) {
    mark(glassLine,chrome,.141,.033,.012,.881,.027,1,undefined,-.022,.009,2)
    mark(glassLine,chrome,.471,.022,.011,.911,.031,1,undefined,-.014,.011,2)
    mark(glassLine,bright,.016,.018,.929,.033,.018,4)
    const inside=(u,v,d=0)=>glassLine(u,v,d+.012)
    if(right)profile(b,inside,i,.31,.43,'driver',true)
    else profile(b,inside,i,.66,.48,'turned',true)
  }
  // A thin fender spear starts behind each lamp, dipping towards the
  // rear wheel house. The medallion follows the crown of each door.
  mark(round,bright,0,.213,1,.243,.015,close?5:2,undefined,0,1)
  mark(skin,chrome,.211,.133,.572,.056,.016,2)
  if(!close)return
  mark(skin,windowTint,.374,.523,.315,.396,.022,3,decal('check'),0,.315,2)
  mark(skin,bright,.028,.883,.381,.041,.018,3,undefined,.035,.396)
  mark(skin,pewter,.034,.857,.363,.023,.018,3,undefined,.025,.404)
  mark(skin,chrome,.621,.89,.362,.039,.018,3,undefined,-.017,.361)
  for(const [u,s] of [[.286,-.023],[.517,.001],[.729,.028]]) {
    mark(skin,ink,u,.168,.004,.828,.012,1,undefined,s,.003,4)
    mark(round,ink,u+s,.014,.003,.961,.013,1,undefined,-s*.425,.004,2)
  }
  for(const u of [.443,.665]) {
    mark(skin,ink,u,.799,.051,.062,.028)
    mark(skin,chrome,u+.004,.823,.049,.035,.034)
    mark(skin,bright,u+.004,.858,.035,.013,.039)
  }
  for(const x of [.171,.197,.223])mark(skin,pewter,x,.694,.011,.114,.033,1,undefined,.006)
  const dir=right?1:-1
  b.beam([.821*dir,.993,.799],[1.015*dir,1.124,.741],.027,.028,chrome)
  b.push(1.032*dir,1.125,.747,.29*dir)
  mirrorShell(b,.081,pewter)
  b.pop()
  b.rod([dir*.917,.292,1.053],[dir*.917,.292,-1.082],.038,pewter,5)
}

function lid(b,close) {
  // The old pressings swell over the radiator and drop again at the
  // scuttle. Fold the centre seam into a tiny pair of swept wings.
  const hood=(u,v,d=0)=>{
    const x=u*2-1, dome=(1-x*x)*(.079-.018*v)
    return [x*(.558+.184*v),.927+.031*v+.141*v*(1-v)+dome+d,
      2.352-.093*x*x-v*1.544]
  }
  const n=close?9:4
  patch(b,hood,n,close?5:2,body)
  patch(b,(u,v)=>{
    const top=hood(u,0)
    return [top[0],.867+(top[1]-.867)*v,top[2]+(1-v)*.097]
  },n,1,body)
  if(close){
    stripe(b,hood,chrome,.494,.079,.012,.79,.011,1,undefined,0,.012,5)
    for(const u of [.244,.577])for(let i=0;i<3;i++)
      stripe(b,hood,pewter,u,.753+i*.019,.184,.009,.009,3)
    for(const d of [-1,1]) {
      b.tri([0,1.018,2.056],[.117*d,1.118,2.102],[.011*d,1.041,2.26],bronze)
      b.tri([0,1.043,2.145],[.117*d,1.118,2.102],[.076*d,1.079,2.167],bright)
    }
  }
  for(const dir of [-1,1]){
    // The fin's ridge runs the other way from the hood highlight.
    const crest=u=>[dir*(.824-.061*u),.954+.116*u,-1.476-.807*u]
    const flank=(u,v,side)=>{
      const x=dir*(.83+.131*(2*side-1)*(1-.13*u)-.0091*u)
      const y=.736+.03952*u, top=crest(u)
      return [x+(top[0]-x)*v,y+(top[1]-y)*v,top[2]]
    }
    for(const side of [0,1])patch(b,(u,v)=>flank(u,v,side),close?3:1,1,body)
    b.tri(flank(1,0,0),flank(1,1,0),flank(1,0,1),body)
    b.beam(crest(.02),crest(1.028),.035,.02,bright)
  }
}

export function brougham(b,lod) {
  if(lod>1)return distant(b,false,lod)
  const close=!lod, stepsPerEdge=close?steps:coarse
  const foot=contour(.893,.166,2.373,2.365,.221,2.056,2.056,.053)
  const shoulder=contour(.97,(x,z)=>.847+.007*z+.031*x*x,2.432,2.431,.192,2.056,2.056,.062)
  const belt=contour(.861,(x,z)=>.991-.017*z-.022*x*x,2.299,2.263,.224,1.971,1.945,.058)
  const sill=contour(.846,(x,z)=>.981-.017*z-.022*x*x,1.061,1.716,.16,.848,1.417,.121)
  const crown=contour(.772,1.502,.644,1.182,.18,.461,1.022,.081)
  const roof=contour(.609,1.607,.487,1.057,.146,.327,.87,.052)
  for(let i=0;i<8;i++) {
    const flankPanel=i===2||i===6
    const n=stepsPerEdge[i], side=skin(foot,shoulder,i,.047)
    const roll=skin(shoulder,belt,i,.021,.508)
    const window=skin(sill,crown,i,.026,.127)
    if(flankPanel) {
      arches(b,side,[2.056,2.056],[axle,-axle],height,body,close)
      patch(b,window,n,close?2:1,body)
      flank(b,i,side,roll,window,close)
    } else {
      patch(b,side,n,close?3:1,body,decal('scuff'))
      if(i===0||i===4) {
        ends(b,i,side,roll,close)
        patch(b,window,n,close?3:1,windowTint,decal(i?'rear':'front'))
        if(close && !i)driver(b,window,false)
        stripe(b,window,chrome,.494,.016,.013,.976,.019,1,undefined,0,.011,close?3:1)
      } else {
        patch(b,window,n,close?3:1,body)
        if(close){
          stripe(b,side,pewter,0,.088,1,.177,.041,n)
          stripe(b,side,bright,0,.153,1,.11,.086,n)
          stripe(b,window,bright,0,.036,1,.029,.018,n)
        }
      }
    }
    patch(b,roll,n,close?2:1,body)
    patch(b,skin(crown,roof,i,0,.731),n,close?3:1,twoTone)
    if(close)stripe(b,window,chrome,0,.948,1,.043,.024,n)
  }
  cover(b,belt,stepsPerEdge,body,.015)
  cover(b,roof,stepsPerEdge,twoTone,.047,false,close)
  cover(b,foot,coarse,rubber,0,true)
  if(close) {
    for(const z of [-axle,axle])b.box(0,.18,z,1.739,.153,.217,rubber)
    b.box(0,.144,0,1.419,.054,3.915,rubber)
    b.rod([.517,.176,-2.17],[.517,.177,-2.505],.054,pewter,7)
  }
  runningGear(b,.939,axle,height,close)
  lid(b,close)
  roofBoard(b,lod)
}
