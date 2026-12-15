import {
  enamel, glass, lamp, chrome, ink, rubber, windowTint,
  patch, stripe, plate, contour, skin, arches, cover, wheels, bumper, wingMirror
} from './sheet.js'
import { backGlass, dashboard, profile } from './passengers.js'

// A compact illuminated fairing with a removable ad panel on each side.
function fairing(b,y,close,parked,high) {
  const print=parked ? windowTint : lamp(0xfff5e8,.93)
  const base=contour(.238,y,.4,.77,.034,.324,.693,.011)
  const ridge=contour(.065,y+.288,.32,.69,.014,.263,.638,.007)
  const steps=[1,1,1,1,1,1,1,1]
  const pad=contour(.257,(x,z)=>high(x,z)-.026,.417,.784,.034,.324,.693,.011)
  for (let i=0;i<8;i++) {
    const face=skin(base,ridge,i)
    patch(b,face,1,1,i%2 ? 0x3f3547 : ink)
    if (close) patch(b,skin(pad,base,i),1,1,rubber)
    if (i===2||i===6) stripe(b,face,print,.014,.134,.972,.833,.009,1,'ad')
    if (close && (i===0||i===4)) stripe(b,face,print,.142,.15,.716,.647,.012,1,'medallion')
  }
  cover(b,ridge,steps,0xe3c295)
  if (close) {
    for (const x of [-.235,.235]) b.box(x,y+.047,-.185,.036,.031,1.148,chrome)
  }
}

// Each end turns the light around the fender. A warm lens is set into the
// bright reflector, above the separate clear reversing strip on the rear.
function fascia(b,i,show,light,square,type,close,classic) {
  const van=type==='van', sedan=type==='sedan', wagon=type==='wagon'
  const front=i===0
  const stroke=(color,x,v,w,h,d,shift=0,top=w,n=1,map)=>
    stripe(b,show,color,x,v,w,h,d,n,map,shift,top)
  if (front) {
    const u=van ? .16 : classic ? .235 : sedan ? .258 : .216, trim=1-2*u
    const taper=classic ? -.014 : sedan ? .078 : square ? .014 : -.034
    const fall=classic ? -.075 : sedan ? .068 : 0
    stroke(wagon||van ? rubber : chrome,u,.425+fall,trim,.429-fall,.022,taper,trim-2*taper,close ? 6 : 2)
    stroke(glass(square ? 0x484559 : 0x737581),u+.016,.461+fall,trim-.032,.362-fall,.031,
      taper,trim-.032-2*taper,close ? 6 : 2,'louver')
    if (close) {
      const num=square ? 4 : 2
      for (let j=0;j<num;j++) {
        const slot=j/(num-1), inset=.03+taper*slot
        if (classic) stroke(chrome,.39+.204*slot,.414,.025,.391,.048,.008,.023,6)
        else stroke(square ? 0x656674 : chrome,u+inset,.545+.215*slot,trim-2*inset,.021,.049,0,trim-2*inset,6)
      }
      if (wagon) for (let j=0;j<7;j++)
        stroke(0x7a7988,.308+.062*j,.493,.012,.319,.028,-.027)
      stroke(chrome,.453,.577,.094,.164,.054,.021,.052)
      stroke(ink,.472,.608,.056,.071,.061,.009,.038)
      stroke(windowTint,.156,.076,.688,.224,.027,.045,.598,6,'louver')
      plate(b,show,.379,.131,.242,.225,.053)
    }
  } else {
    stroke(ink,.194,.277,.612,.068,.012,0,.612,close ? 6 : 2)
    if (close) plate(b,show,.387,.283,.226,.266,.023)
    else stroke(windowTint,.387,.283,.226,.266,.023,0,.226,1,'plate')
    if (close) {
      stroke(chrome,.248,.592,.504,.024,.008,0,.504,5)
      stroke(chrome,.469,.675,.062,.083,.017,.012,.038)
      if (!van) {
        const trim={color:0xffedd7,kind:'zinc',glow:.193}
        // A stamped fender badge and its short blue enamel insert.
        stroke(ink,.648,.461,.101,.047,.018,.008,.091)
        stroke(trim,.652,.47,.095,.028,.022,.007,.082)
        stroke(0x394564,.674,.468,.041,.014,.026,.006,.039)
        stroke(trim,.731,.517,.021,.027,.024,.006,.016)
      }
      stroke(ink,.068,.075,.864,.08,.02,.041,.782,7)
      if (sedan) {
        stroke(0x4d2038,.201,.74,.598,.094,.021,0,.598,7)
        stroke(light.tail,.201,.784,.598,.022,.028,0,.598,7)
      }
      if (van) {
        stroke(ink,.215,.118,.57,.027,.027,0,.57,7)
        for (let j=0;j<9;j++)
          stroke(j%2 ? 0xfbe6aa : 0xa5313f,.25+.056*j,.079,.05,.049,.029,.007)
      }
    }
  }
  for (const left of [true,false]) {
    const spread=front ? (van ? .163 : classic ? .214 : sedan ? .292 : .21) : .213
    const u=left ? .004 : .996-spread
    const w=front&&!square&&!classic ? spread*.718 : spread*.94
    const bottom=left ? .004 : .996-w
    const high=front ? .882 : .861, low=front ? (sedan&&!classic ? .66 : .552) : (sedan ? .558 : .442)
    const reflect=front ? light.head : light.tail
    const n=close ? 3 : 1
    const bevel=front ? .017 : .009
    stroke(front ? ink : 0x582439,bottom,low-.045,w,high-low+.084,.019,u-bottom,spread,n)
    stroke(reflect,bottom+bevel,low,w-2*bevel,high-low,.032,u-bottom,spread-2*bevel,n,front ? 'lens' : 'tail')
    if (!close) continue
    if (front) {
      stroke(ink,bottom+w*.46,low,.012,high-low,.039,(u-bottom)*.49,.011)
      stroke(chrome,u+.016,high+.006,spread-.032,.016,.039,.018,spread-.066)
      if (sedan) stroke(light.head,u+.03,.872,spread-.067,.016,.041,0,spread-.067,n)
      stroke(light.amber,bottom+.016,low-.023,w-.032,.027,.038,0,w-.032,n,'marker')
      stroke(ink,u+.029,.135,spread-.058,.161,.013,.004,spread-.067)
      stroke(square ? chrome : light.head,u+.055,.195,spread-.11,.058,.018)
    } else {
      stroke(0x592033,u+.002,.58,spread-.004,.025,.037,0,spread-.004,3)
      stroke(chrome,u+(left ? .112 : .025),sedan ? .644 : .493,.076,.054,.039)
      stroke(light.amber,u+.012,.758,spread-.024,.057,.038,0,spread-.024,3,'marker')
    }
  }
}

function pressedHood(b,front,back,height,body,close) {
  const hood=(u,v,d=0)=>{
    const x=(u*2-1)*(.593+.117*v), z=front+(back-front)*v-.061*(u*2-1)**2
    return [x,height(x,z)+.01+d+.036*(1-(u*2-1)**2)+.045*v*(1-v),z]
  }
  patch(b,hood,close ? 8 : 3,close ? 3 : 1,body,close ? 'bonnet' : undefined)
  for (const u of [.006,.984]) {
    stripe(b,hood,enamel(body.color,.583),u,.024,.009,.95,.004,1,undefined,0,.004,close ? 3 : 1)
    if (close) {
      stripe(b,hood,enamel(body.color,1.18),u===.006 ? .017 : .971,.067,.009,.57,.006,1,undefined,0,.012,2)
      stripe(b,hood,enamel(body.color,.88),u===.006 ? .051 : .934,.11,.012,.825,.004,1,undefined,0,.002,3)
    }
  }
}

function doors(b,side,shoulder,i,type,body,close) {
  const van=type==='van', cab=type==='taxi', flip=i===6
  const mark=(color,x,y,w,h,d=.011,n=1,map)=>stripe(b,side,color,flip ? 1-x-w : x,y,w,h,d,n,map)
  const seam=enamel(body.color,.48)
  if (cab) {
    mark(ink,.25,.478,.5,.093)
    if (close) {
      for (let j=0;j<11;j++)mark(0xeeb342,.25+.04545*j,.459,.0227,.1,.019)
      mark(windowTint,.306,.596,.091,.279,.018,1,'medallion')
      mark(windowTint,.521,.591,.09,.236,.018,1,'fare')
    }
  }
  if (!close) return
  if (type==='wagon'||van) {
    mark(rubber,.262,.028,.476,.187,.012)
    mark(0x70727a,.272,.155,.449,.039,.017)
  }
  mark(ink,.265,.237,.47,.057)
  mark(chrome,.288,.27,.425,.014,.018)
  for (const x of van ? [.239,.383] : [.264,.498,.727]) {
    // A door gap follows the curved rocker almost to the very bottom.
    stripe(b,side,seam,flip ? 1-x : x,.196,.004,.78,.011,1,undefined,0,.004,4)
  }
  if (van) mark(seam,.922,.512,.004,.458)
  patch(b,(u,v)=>shoulder(u,v,.004),5,2,
    {color:0xfff4e7,kind:'zinc',glow:.39},'glaze')
  for (const x of van ? [.305,.407] : [.416,.627]) {
    mark(windowTint,x-.004,.778,.061,.091,.012,1,'pull')
    const at=(u,v)=>side((flip ? 1-x-.048 : x+.002)+.046*u,
      .802+v*.041+.004*u,.016+.059*u*(1-u))
    patch(b,at,3,1,{color:0xfceaf2,kind:'zinc',glow:.16},'handle')
  }
}

function mirrors(b,w,y,z,body,close,van) {
  const x=w+.034
  for (const sign of [-1,1]) {
    if (!close) {
      b.box(sign*x,y+.098,z,.279,.117,.154,body)
      continue
    }
    b.push(sign*x,y+.123,z,sign*.242)
    // Taper the rubber hinge into the triangular quarter-light.
    patch(b,(u,v)=>{
      const a=2*Math.PI*u
      return [sign*(-.254+.173*v),-.092+.064*v+(.047-.024*v)*Math.cos(a),
        .052+(.056-.033*v)*Math.sin(a)]
    },7,1,ink)
    wingMirror(b,van ? .123 : .079,body,sign)
    b.pop()
  }
}

function greenhouse(b,type,body,close,parked,sill,crown,roof,steps,light,camber,classic) {
  const van=type==='van', cab=type==='taxi', wagon=type==='wagon'
  for (let i=0;i<8;i++) {
    const side=i===2||i===6, glassPane=!(i%2) && (!van||i===0)
    const pane=skin(sill,crown,i,van ? .028 : classic ? .036 : .032)
    const map=glassPane ? (i===0 ? 'screen' : i===4 ? 'back' : 'side') : null
    patch(b,pane,steps[i],close ? 3 : 2,glassPane ? windowTint : body,map)
    patch(b,skin(crown,roof,i,0,.78),steps[i],close ? 2 : 1,body)
    if (close && (i===1 || i===7)) {
      const left=i===1
      stripe(b,pane,ink,left ? .52 : .01,.004,.47,.327,.012,2,undefined,left ? .41 : 0,.06)
      stripe(b,pane,ink,left ? .927 : .006,0,.067,1,.011,1,undefined,0,.067,3)
    }
    if (i===0 && close) dashboard(b,pane,false,parked)
    if (i===4 && !van) {
      if (close) backGlass(b,pane)
      stripe(b,pane,light.tail,.398,.033,.204,.061,.018,close ? 3 : 1)
      if (wagon&&close) {
        stripe(b,pane,ink,.202,.182,.337,.033,.023,4)
        stripe(b,pane,ink,.486,.059,.025,.129,.024,2,undefined,-.059)
      }
    }
    if (i===4 && van) {
      for (const x of [.038,.544]) {
        stripe(b,pane,windowTint,x,.341,.418,.519,.013,close ? 3 : 1,'back',0,.418,close ? 2 : 1)
        if (close) {
          stripe(b,pane,ink,x+.244,.184,.107,.034,.012)
          stripe(b,pane,light.tail,x+.084,.921,.251,.04,.012)
          for (const y of [.218,.741])
            stripe(b,pane,chrome,x<.5 ? .012 : .943,y,.045,.024,.017)
        }
      }
      stripe(b,pane,ink,.495,0,.01,1,.012,1,undefined,0,.01,close ? 3 : 1)
    }
    if (!side)continue
    const flip=i===6
    if (van) {
      stripe(b,pane,windowTint,flip ? .695 : .011,.045,.294,.915,.015,close ? 3 : 1,'side',0,.294,close ? 3 : 1)
      stripe(b,pane,windowTint,flip ? .105 : .37,.308,.525,.392,.016,close ? 3 : 1,'express',0,.525,close ? 2 : 1)
      if (close) {
        const seam=enamel(body.color,.61)
        for (const y of [.101,.861])stripe(b,pane,seam,flip ? .064 : .323,y,.613,.012)
        for (const x of [.321,.933])stripe(b,pane,seam,flip ? 1-x : x,.1,.003,.773,.011,1,undefined,0,.003,3)
        stripe(b,pane,ink,flip ? .238 : .38,.194,.382,.025)
        stripe(b,pane,chrome,flip ? .289 : .412,.203,.299,.011,.022)
        if (!parked && i===2) profile(b,pane,i,.148,.387,'driver',true,true)
      }
      continue
    }
    const split=wagon ? .32 : classic ? .519 : .413
    stripe(b,pane,cab ? body : ink,flip ? 1-split-.046 : split,0,.046,1,.016,1,undefined,
      (flip ? -1 : 1)*(classic ? -.024 : .07),.046,close ? 3 : 2)
    if (wagon) stripe(b,pane,body,flip ? .288 : .662,0,.05,1,.017,1,undefined,flip ? -.033 : .033,.05,close ? 3 : 1)
    stripe(b,pane,chrome,.011,.026,.978,.033,.018,close ? 5 : 2)
    if (!close) continue
    stripe(b,pane,ink,.011,.931,.978,.04,.019,6)
    stripe(b,pane,ink,flip ? .061 : .859,.06,.025,.861,.015,1,undefined,flip ? -.06 : .06,.014,3)
    if (!parked && i===2) profile(b,pane,i,.236,.512,'driver',true)
    if (!parked && cab && i===6)profile(b,pane,i,.657,.478,'reading',true)
  }
  cover(b,roof,steps,body,camber,false,close)
}

// Keep the same axle centres, cabin and hood across changes of detail.
export function carShape(type,variant) {
  const van=type==='van', wagon=type==='wagon'
  const square=variant===0, sleek=variant===1, classic=variant===3
  const w=van ? 1.05 : .932, length=van ? 2.75 : 2.30
  const radius=van ? .363 : wagon ? .348 : .334, axle=van ? 1.75 : square ? 1.37 : 1.41
  const waist=van ? 1.046 : wagon ? .981 : square ? .934 : .946
  const pitch=van ? .015 : square ? .023 : classic ? .015 : .034
  const roofY=van ? 2.244 : wagon ? 1.601 : square ? 1.503 : classic ? 1.458 : sleek ? 1.44 : 1.478
  const wind=van ? 2.15 : square ? 1.232 : sleek ? 1.475 : classic ? 1.155 : 1.324
  const back=van||wagon ? length-.19 : classic ? 1.569 : square ? 1.659 : 1.921
  const reach=van ? 1.586 : square ? .562 : sleek ? .315 : classic ? .681 : .474
  const trail=van ? 2.47 : wagon ? 1.868 : square ? 1.102 : classic ? 1.161 : 1.016
  const crownW=w-(van ? .145 : square||classic ? .204 : .239)
  return {w,length,axle,radius,waist,pitch,roofY,wind,back,reach,trail,crownW}
}

export function car(b,type,paint,lod,light,parked,variant) {
  const close=lod===0, van=type==='van', wagon=type==='wagon', cab=type==='taxi'
  const square=variant===0, sleek=variant===1, classic=variant===3
  const body=enamel(paint)
  const {w,length,axle,radius,waist,pitch,roofY,wind,back,reach,trail,crownW}=carShape(type,variant)
  const front=length-(van ? .493 : .442),rear=length-.417
  const corner=van ? .22 : square||classic ? .167 : .195
  // The hood drops between the two wheel houses. Press the shoulders
  // outward over each tire, then tuck the rocker panels back underneath.
  const height=(x,z)=>{
    const side=x*x/(w*w), axleGap=(Math.abs(z)-axle)*2.28
    const fender=.095*side/(1+axleGap*axleGap)
    const slope=Math.max(0,(z-axle)/(length-axle))
    const nose=(classic ? .072 : square ? .111 : .157)*slope*slope
    const trunk=.101*Math.max(0,(-z-axle)/(length-axle))**2
    return waist-pitch*z-.074*side+fender-nose-trunk
  }
  const beltHeight=(x,z)=>height(x,z)-.094-.018*x*x

  const base=contour(w-.123,.17,length-.187,length-.164,corner,front,rear,.083)
  const belt=contour(w-.04,beltHeight,length-.062,length-.072,corner,front,rear,.123)
  const deck=contour(w-.132,height,length-.196,length-.156,.154,front-.061,rear-.047,.114)
  const steps=close ? [8,4,5,4,6,4,5,4] : [3,2,2,2,3,2,2,2]
  for (let i=0;i<8;i++) {
    const show=skin(base,belt,i,.077)
    const shoulder=skin(belt,deck,i,.014,.725)
    if (i===2||i===6) {
      const ends=i===2 ? [front,rear] : [rear,front]
      arches(b,show,ends,[axle,-axle],radius,body,close,close ? 'flank' : 'scuff')
      doors(b,show,shoulder,i,type,body,close)
    } else {
      patch(b,show,steps[i],close ? 3 : 2,body,'scuff')
      if (i===0||i===4) fascia(b,i,show,light,square,type,close,classic)
      if (i===0) bumper(b,show,close,van||wagon ? rubber : enamel(paint,.84))
      if (i%2) {
        const nose=i===1||i===7
        const low=nose ? .666 : sleek ? .559 : .45
        stripe(b,show,nose ? light.amber : light.tail,i===1||i===5 ? 0 : .262,low,
          .738,(nose ? .819 : .82)-low,.017,close ? 4 : 1,nose ? 'marker' : 'wrap')
        if (close) {
          stripe(b,show,ink,.022,.392,.956,.047,.01,4)
          if (!nose) stripe(b,show,light.amber,0,.736,1,.075,.024,4,'marker')
        }
      }
    }
    patch(b,shoulder,steps[i],close ? 2 : 1,body,close ? 'ledge' : undefined)
  }
  if (close) cover(b,base,[3,1,1,1,3,1,1,1],rubber,0,true)
  cover(b,deck,steps,enamel(paint,.886))

  const camber=van ? .043 : classic ? .054 : wagon ? .065 : .091
  const middle=(reach-trail)*.5, half=(reach+trail)*.5
  const high=(x,z)=>roofY-.129*x*x-camber*((z-middle)/(half-.105))**2
  const rail=(x,z)=>roofY-.096-.127*x*x-camber*.78*((z-middle)/half)**2
  const sill=contour(w-.15,height,wind,back,.128,wind-.252,back-.285,.16)
  const crown=contour(crownW,rail,reach,trail,.122,reach-.258,trail-.209,.114)
  const roof=contour(crownW-.118,high,
    reach-.103,trail-.111,.109,reach-.283,trail-.254,.077)
  greenhouse(b,type,body,close,parked,sill,crown,roof,steps,light,camber,classic)
  if (close) pressedHood(b,length-.231,wind-.032,height,body,close)
  if (cab)fairing(b,roofY,close,parked,high)
  if (wagon) {
    for (const x of [-.548,.548]) b.box(x,roofY+.032,-.7,.054,.082,1.832,ink)
    if (close)for (const z of [.087,-1.38]) {
      b.box(0,roofY+.075,z,1.205,.041,.072,chrome)
      for (const x of [-.548,.548]) b.box(x,roofY-.049,z,.072,.115,.121,ink)
    }
  }
  if (van && close) for (const x of [-.536,-.27,0,.27,.536])
    patch(b,(u,v)=>{
      const z=1.305-v*3.481, s=x+(u-.5)*.065
      return [s,high(s,z)+.017,z]
    },1,5,enamel(paint,.713))
  if ((sleek||classic)&&!van&&!cab&&!wagon) {
    const moonroof=(u,v,d=0)=>{
      const x=(u-.5)*.938,z=middle+(.5-v)*.613
      return [x,high(x,z)+.008+d,z]
    }
    patch(b,moonroof,close ? 4 : 2,2,ink)
    stripe(b,moonroof,glass(0x8babbf),.018,.024,.964,.95,.003,close ? 4 : 2,'pane1',0,.964,2)
  }
  mirrors(b,w,height(0,wind-.298)+(van ? .118 : 0),wind-.298,body,close,van)
  wheels(b,w,axle,radius,close,type)
  wheels(b,w,-axle,radius,close,type)
}
