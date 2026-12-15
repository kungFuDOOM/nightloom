import {
  patch, stripe, skin, contour, cover, arches, ink, chrome, rubber, windowTint, lamp, enamel
} from '../../street/motors/sheet.js'
import { profile } from '../../street/motors/passengers.js'
import { decal, door } from './livery.js'
import {
  body, shell, bright, pewter, bronze, tail, turn, registration,
  headlight, mirrored, driver, runningGear, distant
} from './metal.js'

const steps=[8,3,4,3,8,3,4,3], coarse=[3,1,2,1,3,1,2,1]
const header=lamp(0xfff3cc,1.32), cabin=lamp(0xffdaad,.81)
const teal=enamel(0x214354), copper=enamel(0xdb8a49)
const axle=2.73, tire=.463, front=4.63, rear=4.56, end=3.59

function welcome(b,close) {
  // Two pairs of narrow leaves meet above the painted step. The first
  // tread, pole and fare box remain visible through the open doors.
  b.box(-.824,1.406,4.11,.041,2.44,1.049,ink)
  if(close) {
    const back=(u,v,d=0)=>[-.863-d,.483+1.889*v,3.623+.95*u]
    b.box(-.938,.323,4.11,.462,.112,1.026,pewter)
    b.box(-.92,.527,4.11,.216,.297,1.026,rubber)
    b.box(-1.165,.364,4.11,.029,.042,1.019,copper)
    b.box(-1.039,.67,4.11,.044,.044,1.009,shell)
    for(const x of [-1.081,-1.117,-1.146])b.box(x,.384,4.11,.014,.015,.936,rubber)
    for(const y of [.308,.565]) {
      const step=(u,v)=>[y<.4?-1.177:-1.031,y+v*.036,3.66+u*.903]
      stripe(b,step,cabin,0,0,.24,1)
    }
    b.box(-1.076,1.362,3.602,.323,2.245,.036,teal)
    b.box(-1.076,1.362,4.612,.323,2.245,.036,teal)
    b.line([[-1.012,.662,3.691],[-1.122,1.007,3.691],[-1.122,1.551,3.691],
      [-1.092,1.612,3.686],[-.874,1.676,3.684]],.024,bronze,6)
    b.rod([-.979,.656,4.481],[-.979,2.496,4.481],.022,bronze,6)
    b.rod([-.916,.653,3.901],[-.916,2.442,3.901],.015,chrome,6)
    b.rod([-.928,1.273,3.884],[-.928,1.273,4.387],.019,bright,6)
    b.rod([-.922,.877,3.887],[-.922,.877,4.448],.016,pewter,6)
    b.box(-.937,1.021,4.303,.174,.719,.22,teal)
    b.box(-.946,1.391,4.303,.179,.049,.224,chrome)
    b.box(-.949,1.424,4.303,.117,.031,.036,ink)
    b.box(-1.029,1.313,4.304,.019,.04,.137,cabin)
    b.box(-.861,2.372,4.11,.08,.053,.926,cabin)
    stripe(b,back,enamel(0x213552),0,0,1,1)
    stripe(b,back,enamel(0x344457),.2,.244,.8,.372,.019)
    stripe(b,back,enamel(0x8b5355),.338,.203,.478,.224,.023)
    stripe(b,back,bronze,.327,.599,.496,.293,.024)
    stripe(b,back,lamp(0xffd196,.624),.354,.618,.44,.261,.031,1,decal('diagram'))
    stripe(b,back,enamel(0x664852),.043,.562,.171,.331,.029)
    stripe(b,back,shell,.066,.814,.142,.012,.034)
  }
  for(let j=0;j<4;j++) {
    const z=end+j*.26+.004
    const pane=(u,v,d=0)=>[-1.224-d,.247+2.287*v,z+.252*u]
    stripe(b,pane,ink,0,0,1,1,0,1,door)
    stripe(b,pane,windowTint,.086,.401,.828,.557,.011,1,decal('bay2',false,10))
    if(close) {
      stripe(b,pane,windowTint,.086,.146,.828,.232,.012,1,decal('bay0',true,10))
      stripe(b,pane,bright,0,.064,.07,.895,.016,1,door)
      stripe(b,pane,bronze,.19,.522,.062,.251,.018,1,door)
      stripe(b,pane,chrome,.097,.057,.822,.023,.015,1,door)
    }
  }
  b.box(-1.208,2.576,4.11,.085,.126,1.047,body)
  if(close)b.box(-1.237,2.562,4.11,.031,.043,.849,cabin)
}

function sides(b,i,side,pane,close){
  const left=i===6, extent=left?end:front, full=extent+rear
  const n=left?7:8
  const face=(u,v,d)=>left?side(u*full/(rear+front),v,d):side(u,v,d)
  face.normal=(u,v)=>side.normal(left?u*full/(rear+front):u,v)
  const window=(u,v,d)=>left?pane(u*full/(rear+front),v,d):pane(u,v,d)
  const ad=(at,paint,x,y,w,h,lift,n=1,map,shift=0,top=w,m=1)=>{
    const pos=(extent-x-w)/full
    stripe(b,at,paint,left ? (rear+x)/full:pos,y,w/full,h,lift,n,map,
      (left?shift:w-shift-top)/full,top/full,m)
  }
  arches(b,face,left?[rear,extent]:[extent,rear],[axle,-axle],tire,body,close)
  patch(b,window,close?4:2,close?3:1,shell)
  for(let j=0;j<n;j++) {
    const w=full/n,x=j*w/full,trim=.058*w/full
    stripe(b,window,windowTint,x+trim,.084,w/full-2*trim,.782,.021,close?2:1,
      decal('bay'+((i+j)%3),!!(j%2)),j%2?.003:.001,w/full-2*trim,close?3:1)
    stripe(b,window,cabin,x+trim*2,.772,w/full-4*trim,.018,.036)
    if(close){
      stripe(b,window,teal,x+trim,.628,w/full-2*trim,.019,.043)
      stripe(b,window,bright,x+trim,.616,w/full-2*trim,.012,.039)
      stripe(b,window,chrome,x+trim*.42,.142,.002,.69,.014,1,undefined,0,.002,2)
    }
  }
  if(close) {
    const p=(u,v,d=0)=>window(u,v,d+.032)
    profile(b,p,i,left?.359:.064,.335,left?'reading':'driver')
    profile(b,p,i,left?.787:.529,.416,left?'standing':'turned')
  }
  const mark=left?-1.93:-2.079
  ad(face,teal,mark-.056,.159,4.046,.671,.026,2,undefined,0,4.046,3)
  ad(face,windowTint,mark,.185,3.928,.606,.038,2,decal('poster'),0,3.928,3)
  for(const [x,w] of [[-rear,1.19],[-2.177,4.354],[3.327,extent-3.327]]) {
    ad(face,teal,x,.016,w,.109,.013)
    if(close)ad(face,bright,x,.084,w,.036,.022)
  }
  stripe(b,face,bronze,0,.934,1,.062,.02,close?4:1)
  stripe(b,window,teal,0,.013,1,.029,.039,close?4:1)
  stripe(b,window,body,0,.903,1,.068,.029,close?4:1)
  if(!close)return
  for(const [x,w] of [[-rear,1.131],[3.327,extent-3.327]]){
    if(w>.6){
      ad(face,ink,x+.103,.253,w-.217,.46,.033)
      ad(face,windowTint,x+.157,.287,w-.317,.401,.049,1,decal('grille'))
    }
    for(let j=0;j<3;j++)ad(face,bright,x,.747+.063*j,w,.024,.026)
  }
  for(const x of [-3.37,-2.111,2.117,3.324]) {
    ad(face,teal,x,.114,.016,.789,.013,1,undefined,0,.016,3)
    ad(face,chrome,x+.041,.701,.116,.029,.023)
  }
  if(left) {
    ad(window,ink,2.462,.592,1.08,.314,.059)
    ad(window,header,2.493,.657,1.012,.185,.071,1,decal('blind'))
  }
}

function nose(b,side,wind,close) {
  const n=close?8:3
  patch(b,wind,n,close?4:2,windowTint,decal('coach'))
  stripe(b,wind,ink,0,.774,1,.226,.033,n)
  stripe(b,wind,header,.054,.799,.892,.173,.053,n,decal('blind'))
  stripe(b,wind,shell,.483,.009,.035,.765,.037,1,undefined,0,.034,close?3:1)
  stripe(b,wind,teal,0,.002,1,.065,.034,n)
  stripe(b,side,ink,.209,.263,.582,.436,.018,n,undefined,.079,.424,close?3:1)
  stripe(b,side,windowTint,.23,.289,.54,.396,.031,n,decal('grille'),.068,.404,close?3:1)
  stripe(b,side,windowTint,.439,.682,.122,.291,.025,2,decal('seal'))
  if(close) {
    const glass=(u,v,d=0)=>wind(u,v*.786,d+.009)
    driver(b,glass,true)
    registration(b,side,.415,.12,.17,.164,.074)
    stripe(b,side,bright,.067,.811,.363,.046,.033,3,undefined,.21,.174)
    stripe(b,side,bright,.57,.811,.363,.046,.033,3,undefined,-.028,.174)
    stripe(b,side,chrome,.476,.197,.049,.521,.039,1,undefined,.011,.027,3)
    for(const d of [-1,1]) {
      mirrored(b,d,1.113,2.17,4.656,1.817)
      b.box(.687*d,.326,5.048,.217,.169,.153,rubber)
    }
  }
  for(const d of [-1,1]) {
    headlight(b,d,.846,.748,5.031,.13,close)
    if(close)b.rod([.821*d,.972,4.946],[.821*d,.972,5.015],.053,turn,7)
  }
}

function stern(b,side,pane,close) {
  const n=close?7:3
  patch(b,pane,n,close?4:1,shell)
  stripe(b,pane,windowTint,.085,.04,.83,.332,.024,n,decal('grille'),0,.83,close?2:1)
  stripe(b,pane,windowTint,.113,.429,.774,.494,.024,n,decal('rear'),.097,.58,close?2:1)
  stripe(b,side,windowTint,.272,.323,.456,.394,.023,n,decal('grille'),0,.456,close?2:1)
  for(const u of [.026,.861]) {
    stripe(b,side,ink,u,.227,.113,.663,.019)
    stripe(b,side,tail,u+.021,.315,.071,.419,.028)
    if(close) {
      stripe(b,side,chrome,u+.011,.421,.092,.042,.031)
      stripe(b,side,turn,u+.021,.768,.071,.068,.037)
      stripe(b,pane,tail,u+.022,.876,.071,.078,.038)
    }
  }
  if(close) {
    stripe(b,pane,ink,.629,.546,.297,.242,.052,3)
    stripe(b,pane,header,.649,.598,.259,.136,.066,2,decal('blind'))
    registration(b,side,.412,.104,.176,.164,.073)
    stripe(b,side,bright,.124,.818,.752,.042,.026,n)
    stripe(b,side,ink,.217,.264,.571,.016,.029,n)
    for(const x of [-.746,.746])b.box(x,.345,-5.046,.209,.113,.139,rubber)
  }
}

function skylights(b,close) {
  // Raised skylights. Leave foot room between the front hatch and grille.
  for(const z of [-2.776,-.136,2.49]){
    b.box(0,3.006,z,.941,.114,.786,teal)
    b.box(0,3.079,z,.856,.076,.721,bright)
    if(close) {
      b.box(0,3.119,z,.716,.021,.58,pewter)
      for(const x of [-.231,0,.231])b.box(x,3.13,z,.021,.018,.609,chrome)
    }
  }
  if(close){
    for(const x of [-.599,.599])b.beam([x,2.978,-4.157],[x,2.978,4.133],.047,.046,chrome)
    for(const x of [-.18,0,.18])b.box(x,3.022,-4.03,.066,.062,.655,pewter)
  }
}

export function coach(b,lod) {
  if(lod>1)return distant(b,true,lod)
  const close=!lod, count=close?steps:coarse
  const base=contour(1.179,.215,5.007,5.009,.209,front,rear,.051)
  const sill=contour(1.194,1.302,5.048,5.043,.208,front,rear,.073)
  const brow=contour(1.174,2.622,4.933,4.94,.227,front,rear,.089)
  const roof=contour(.817,2.989,4.546,4.566,.186,4.24,4.234,.051)
  for(let i=0;i<8;i++) {
    const side=skin(base,sill,i,.017)
    const window=skin(sill,brow,i,.016)
    const m=count[i]
    if(i===2||i===6)sides(b,i,side,window,close)
    else {
      patch(b,side,m,close?3:1,body,decal('scuff'))
      stripe(b,side,chrome,0,.072,1,.131,.056,m)
      if(!i)nose(b,side,window,close)
      else if(i===4)stern(b,side,window,close)
      else {
        patch(b,window,m,close?3:1,shell)
        stripe(b,side,bronze,0,.94,1,.058,.021,m)
        stripe(b,window,teal,0,.022,1,.029,.031,m)
        stripe(b,window,body,0,.893,1,.079,.032,m)
        if(close)stripe(b,side,i<2||i===7?turn:tail,.262,.408,.402,.095,.019,2)
      }
    }
    const roll=skin(brow,roof,i,.023,.719)
    patch(b,roll,m,close?4:1,shell)
    if(close) {
      stripe(b,roll,chrome,0,.047,1,.059,.022,m)
      if(i%4===0)for(const u of [.088,.413,.503,.593,.862])
        stripe(b,roll,i?tail:turn,u,.201,.047,.107,.024)
    }
  }
  welcome(b,close)
  runningGear(b,1.185,axle,tire,close,true)
  cover(b,base,coarse,rubber,0,true)
  cover(b,roof,count,shell,.049)
  if(close) {
    b.box(0,.162,0,1.86,.119,9.632,rubber)
    for(const z of [-axle,axle])b.box(0,.226,z,2.091,.183,.238,rubber)
  }
  skylights(b,close)
}
