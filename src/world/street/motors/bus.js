import {
  enamel, glass, lamp, chrome, ink, rubber, windowTint,
  patch, stripe, plate, bumper, contour, skin, arches, cover, wheels
} from './sheet.js'
import { dashboard, profile } from './passengers.js'

const navy=enamel(0x214476), blue=enamel(0x24698a), aqua=enamel(0x55afa9)
const ochre=enamel(0xf6af50)
const routeLight=lamp(0xfff6da,1.38)
const stepsNear=[8,4,5,4,8,4,5,4], stepsMid=[4,2,2,2,3,2,2,2]

function destination(b,face,close,parked) {
  const paint=parked ? windowTint : routeLight
  stripe(b,face,ink,.001,.757,.998,.242,.011,close ? 8 : 3)
  stripe(b,face,paint,.087,.794,.188,.156,.023,close ? 3 : 1,'number')
  stripe(b,face,paint,.317,.795,.603,.153,.026,close ? 6 : 2,'destination')
}

function frontEnd(b,apron,screen,light,parked,close) {
  destination(b,screen,close,parked)
  stripe(b,screen,ink,.479,.016,.037,.742,.022,1,undefined,0,.037,close ? 4 : 1)
  if (close) {
    dashboard(b,screen,true,parked)
    stripe(b,screen,0x1e2942,.133,.134,.306,.174,.009,4,undefined,-.013,.278)
    stripe(b,screen,glass(0x9b6956),.148,.263,.254,.034,.015,3,undefined,.002,.239)
    stripe(b,screen,ink,.327,.612,.011,.151,.019)
    stripe(b,screen,0x19182a,.261,.578,.138,.052,.026,2)
  }
  stripe(b,apron,navy,0,.016,1,.194,.009,close ? 8 : 3)
  bumper(b,apron,close,ink,true)
  stripe(b,apron,ink,.195,.299,.61,.268,.017,close ? 7 : 2,undefined,.065,.48)
  stripe(b,apron,windowTint,.251,.33,.498,.192,.028,close ? 7 : 2,'louver',.047,.404)
  stripe(b,apron,windowTint,.384,.661,.232,.261,.028,close ? 3 : 1,'company')
  for (const x of [.009,.791]) {
    const taper=x<.5 ? .009 : -.041
    stripe(b,apron,ink,x,.359,.2,.342,.018,close ? 3 : 1,undefined,taper,.232)
    stripe(b,apron,light.head,x+.022,.417,.156,.218,.029,close ? 3 : 1,'lens',taper,.186)
    if (!close)continue
    stripe(b,apron,ink,x+.091,.397,.016,.255,.038,1,undefined,taper+.014,.019)
    stripe(b,apron,light.amber,x+.036,.674,.11,.04,.025)
    stripe(b,apron,chrome,x+.024,.254,.146,.042,.026,2)
  }
  if (close) {
    plate(b,apron,.423,.139,.154,.138,.081)
    stripe(b,apron,chrome,.221,.56,.558,.019,.025,6)
    for (const x of [.19,.626]) stripe(b,apron,ink,x,.822,.184,.026,.025,3)
    for (const x of [.029,.225,.932])stripe(b,apron,chrome,x,.742,.051,.059,.018)
  }
}

function stern(b,apron,back,light,parked,close) {
  stripe(b,back,windowTint,.076,.064,.848,.412,.018,close ? 8 : 3,'louver',0,.848,close ? 3 : 1)
  stripe(b,back,ink,.581,.631,.368,.26,.024,close ? 4 : 1)
  stripe(b,back,parked ? windowTint : routeLight,.647,.67,.218,.18,.034,close ? 3 : 1,'number')
  stripe(b,apron,navy,0,.025,1,.233,.012,close ? 8 : 3)
  if (close) plate(b,apron,.421,.323,.158,.136,.022)
  else stripe(b,apron,windowTint,.421,.323,.158,.136,.022,1,'plate')
  for (const u of [.022,.864]) {
    stripe(b,apron,ink,u,.303,.114,.632,.01,close ? 3 : 1)
    stripe(b,apron,light.tail,u+.018,.361,.078,.477,.021,close ? 2 : 1)
    if (close) {
      stripe(b,apron,chrome,u+.019,.418,.076,.046,.028)
      stripe(b,apron,0x883449,u,.593,.114,.029,.03)
      stripe(b,apron,light.amber,u+.015,.783,.084,.104,.034)
      stripe(b,back,light.tail,u,.909,.075,.061,.023)
    }
  }
  if (close) {
    stripe(b,back,windowTint,.09,.644,.289,.173,.023,3,'company')
    stripe(b,back,chrome,.084,.548,.829,.016,.022,8)
    stripe(b,apron,ink,.178,.591,.643,.033,.019,7)
    stripe(b,apron,windowTint,.288,.742,.423,.17,.02,6,'louver')
    for (const x of [-.931,.931]) b.box(x,.386,-5.46,.247,.091,.162,rubber)
  }
}

function doors(b,side,glassLine,x,close) {
  const rows=close ? 3 : 2
  stripe(b,side,rubber,x,.033,.099,.967,.049,1,undefined,0,.099,rows)
  stripe(b,glassLine,ink,x,.003,.099,.971,.018,1,undefined,0,.099,rows)
  for (const offset of [.006,.053]) {
    const u=x+offset
    stripe(b,glassLine,windowTint,u,.018,.04,.812,.033,1,'pane0',0,.04,close ? 3 : 1)
    if (close) {
      stripe(b,side,windowTint,u,.236,.04,.764,.064,1,'pane2',0,.04,rows)
      stripe(b,glassLine,0xcc984e,u+.007,.042,.002,.547,.042)
      stripe(b,side,chrome,u+.006,.106,.027,.043,.081)
    }
  }
}

function windows(b,glassLine,side,i,close,parked) {
  const onboard=parked ? 0x807979 : lamp(0xffdea2,.876)
  const flip=i===6
  for (let j=0;j<9;j++) {
    const x=.013+j*.109, u=flip ? 1-x-.097 : x
    if (flip && (j===0||j===5)) {
      doors(b,side,glassLine,u,close)
    } else if (j===8) {
      stripe(b,glassLine,windowTint,u,.062,.096,.834,.018,1,'louver',0,.096,close ? 4 : 1)
    } else {
      stripe(b,glassLine,windowTint,u,.059,.097,.832,.015,close ? 2 : 1,'pane'+((j+i)%3),0,.097,close ? 3 : 1)
      stripe(b,glassLine,onboard,u+.011,.782,.074,.034,.031)
      if (close) {
        stripe(b,glassLine,0x2d394f,u,.622,.097,.026,.034)
        stripe(b,glassLine,chrome,u,.598,.097,.012,.036)
      }
    }
  }
  if (flip) {
    stripe(b,glassLine,ink,.786,.607,.093,.286,.051)
    stripe(b,glassLine,parked ? windowTint : routeLight,.802,.675,.061,.158,.061,1,'number')
  }
  if (!close||parked)return
  // Keep the faces in front of the tinted reflection and behind the rail.
  const cabin=(u,v,d)=>glassLine(u,v,d+.015)
  if (flip) {
    profile(b,cabin,i,.162,.276,'seated')
    profile(b,cabin,i,.391,.452,'standing')
    profile(b,cabin,i,.717,.331,'reading')
  } else {
    profile(b,cabin,i,.058,.343,'driver')
    profile(b,cabin,i,.271,.311,'reading')
    profile(b,cabin,i,.61,.353,'turned')
    profile(b,cabin,i,.821,.294,'seated')
  }
}

function livery(b,side,i,close) {
  const flip=i===6
  const swash=(color,x,v,w,h,slide,d,top=w)=>{
    stripe(b,side,color,flip ? 1-x-w : x,v,w,h,d,close ? 3 : 1,undefined,flip ? w-slide-top : slide,top,close ? 2 : 1)
  }
  // Follow the gaps in the rocker panel so no paint crosses a wheel.
  for (const [x,w] of [[.001,.135],[.245,.489],[.842,.157]])
    swash(navy,x,.013,w,.204,0,.011)
  swash(blue,.009,.817,.982,.183,0,.012)
  swash(aqua,.312,.146,.278,.843,.223,.016,.136)
  swash(blue,.391,.149,.313,.838,.161,.023,.186)
  swash(navy,.447,.147,.282,.843,.145,.029,.137)
  swash(ochre,.529,.144,.053,.846,.15,.035,.025)
  if (!close) return
  stripe(b,side,windowTint,flip ? .633 : .278,.271,.088,.377,.015,2,'company',0,.088,2)
  for (const x of [flip ? .133 : .101,.342,.862,.923]) {
    stripe(b,side,0x53576b,x,.149,.0017,.827,.027,1,undefined,0,.0017,3)
    stripe(b,side,chrome,x+.012,.69,.021,.036,.046)
  }
  for (const x of [.049,.409,.897]) stripe(b,side,chrome,x,.239,.067,.019,.015)
}

function roofPlant(b,body,close) {
  const curb=contour(.948,2.881,-.387,4.778,.147,-.572,4.567,.049)
  const cowl=contour(.832,3.371,-.593,4.549,.131,-.767,4.313,.037)
  const steps=close ? [4,2,4,2,4,2,4,2] : [1,1,1,1,1,1,1,1]
  for (let i=0;i<8;i++) patch(b,skin(curb,cowl,i,.018),steps[i],close ? 2 : 1,
    i===0 ? ink : enamel(body.color,.822),i===0 ? 'louver' : null)
  cover(b,cowl,steps,body,.018)
  for (const z of [.786,3.251]) {
    b.box(0,3.051,z,.951,.08,.79,0x44475a)
    if (close) b.box(0,3.104,z,.867,.084,.712,0xb5b6bf)
  }
  if (!close)return
  const lid=(u,v,d=0)=>[(u-.5)*1.507,3.401+d,-2.135-v*1.091]
  patch(b,lid,1,1,windowTint,'louver')
  for (const x of [-.396,.396]) {
    b.rod([x,3.37,-3.83],[x,3.401,-3.83],.332,0x42475c,9)
    for (let j=0;j<3;j++) {
      b.push(x,3.411,-3.83,j*Math.PI/3)
      b.quad([-.009,0,.303],[.009,0,.303],[.009,0,-.303],[-.009,0,-.303],0x95909e)
      b.pop()
    }
  }
  for (const x of [-.798,.798]) b.box(x,2.956,2.41,.029,.092,4.719,0x898592)
}

export function transit(b,paint,lod,light,parked) {
  const close=lod===0, body=enamel(paint)
  const arch=(h,a,b)=>(x,z)=>h-a*x*x-b*(z/5.5)**4
  const floor=contour(1.084,.149,5.371,5.359,.189,5.01,5.054,.073)
  const sill=contour(1.179,arch(1.26,.064,.045),5.449,5.442,.196,5.01,5.054,.137)
  const head=contour(1.113,arch(2.836,.08,.046),5.31,5.358,.187,4.936,4.983,.127)
  const roof=contour(.913,arch(3.046,.123,.068),5.097,5.139,.142,4.816,4.851,.096)
  const steps=close ? stepsNear : stepsMid
  for (let i=0;i<8;i++) {
    const side=skin(floor,sill,i,.071)
    const screen=skin(sill,head,i,.05)
    const crown=skin(head,roof,i,.015,.772)
    if (i===2||i===6) {
      const right=i===2
      arches(b,side,right ? [5.01,5.054] : [5.054,5.01],right ? [3.15,-2.95] : [2.95,-3.15],
        .474,body,close,'scuff')
      livery(b,side,i,close)
      patch(b,screen,steps[i],close ? 3 : 2,ink)
      windows(b,screen,side,i,close,parked)
    } else {
      patch(b,side,steps[i],close ? 3 : 2,body,'scuff')
      patch(b,screen,steps[i],close ? 4 : 2,i===0 ? windowTint : i===4 ? body : ink,i===0 ? 'windshield' : null)
      if (i===0) frontEnd(b,side,screen,light,parked,close)
      else if (i===4) stern(b,side,screen,light,parked,close)
      else {
        const rear=i===3||i===5
        stripe(b,side,navy,0,.016,1,.204,.013,steps[i])
        stripe(b,side,rear ? light.tail : light.amber,i===1||i===5 ? 0 : .319,
          .489,.681,rear ? .239 : .122,.018,steps[i])
      }
    }
    patch(b,crown,steps[i],close ? 3 : 1,body)
    if (close && i%2===0) {
      const width=i===2||i===6 ? .014 : .049
      for (const u of [.044,.471,.906]) stripe(b,crown,i===4 ? light.tail : light.amber,u,.11,width,.313,.039)
    }
  }
  cover(b,roof,steps,body,.051,false,close)
  if (close) {
    const pan=contour(1.059,.103,5.324,5.307,.154,4.989,5.021,.068)
    for (let n=0;n<8;n++) patch(b,skin(pan,floor,n),1,1,rubber)
    cover(b,pan,stepsMid,rubber,0,true)
    for (const z of [3.15,-2.95]) {
      b.box(0,.138,z,2.09,.112,.2,rubber)
      for (const x of [-1.042,1.042])
        b.quad([x+.126,.054,z-.484],[x-.126,.054,z-.484],
          [x-.126,.252,z-.451],[x+.126,.252,z-.451],rubber)
    }
    for (const dir of [-1,1]) {
      b.beam([dir*1.126,2.365,5.064],[dir*1.381,2.437,5.228],.07,.068,ink)
      b.box(dir*1.384,2.207,5.241,.116,.514,.189,ink)
      b.box(dir*1.384,2.236,5.139,.096,.369,.021,glass(0x998a9c))
    }
  }
  roofPlant(b,body,close)
  wheels(b,1.195,3.15,.474,close,'bus')
  wheels(b,1.195,-2.95,.474,close,'bus')
}
