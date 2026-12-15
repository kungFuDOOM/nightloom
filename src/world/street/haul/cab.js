import {
  enamel, glass, ink, lamp, rubber, chrome, windowTint,
  patch, stripe, contour, skin, cover, arches
} from '../motors/sheet.js'
import { profile } from '../motors/passengers.js'
import { tile } from './paint.js'

const body=enamel(0xffffff)
const print=enamel(0xfcfafa)
const shade=enamel(0xffffff,.54)

function dash(b,pane) {
  // A ball cap, the driver leaning into the wheel. The material takes the
  // driver out of parked trucks but leaves the dashboard and steering wheel.
  const p=(x,y)=>pane(.774+x*.064,.553+y*.133,.016)
  const inside=glass(0x131932), jacket=glass(0x262e46)
  const riderUV=Array(4).fill([1,-4])
  function slice(a,z,y,l,r,k,style=inside) {
    b.quad(p(a,y),p(z,y),p(r,k),p(l,k),style,riderUV)
  }
  slice(-2.18,1.73,-3.34,-1.87,1.66,-1.94,jacket)
  slice(-1.87,1.66,-1.94,-.46,.15,-1.112,jacket)
  slice(-.64,.32,-1.19,-.61,.268,-.417)
  slice(-.627,.39,-.968,-1,.748,-.216)
  slice(-1,.748,-.216,-.897,.81,.593)
  slice(-.897,.81,.593,-.525,.512,1.054)
  slice(-.512,.523,1.054,-.261,.364,1.17)
  slice(-1.4,.738,.342,-1.06,.809,.556,glass(0x47253c))
  slice(-1.02,-.633,.601,-.574,-.41,1.011,glass(0x70536b))
  patch(b,(u,v)=>{
    const a=(u-.5)*Math.PI*.96
    return pane(.754+(.109+.012*v)*Math.sin(a),.153+(.157+.021*v)*Math.cos(a),.023)
  },8,1,glass(0x414263))
  stripe(b,pane,inside,.719,.134,.129,.082,.026)
  stripe(b,pane,ink,.487,.86,.02,.105,.012)
  stripe(b,pane,ink,.429,.782,.132,.09,.021)
  stripe(b,pane,glass(0x6c5473),.435,.831,.111,.024,.029)
  // A little scented pine on a string.
  stripe(b,pane,ink,.493,.626,.004,.174,.023)
  b.tri(pane(.474,.565,.026),pane(.515,.564,.026),pane(.491,.655,.026),glass(0x488079))
  stripe(b,pane,glass(0xa68569),.489,.544,.009,.025,.025)
  for(const x of [.023,.504]) {
    stripe(b,pane,ink,x,.084,.415,.019,.023,5,undefined,.057)
    stripe(b,pane,ink,x+.244,.005,.052,.096,.026,2,undefined,-.184,.018)
  }
  stripe(b,pane,ink,.022,.012,.959,.022,.016,7)
}

function nose(b,at,close,light) {
  const layer=(color,x,y,w,h,d,n=1,uv,shift=0,top=w)=>
    stripe(b,at,color,x,y,w,h,d,n,uv,shift,top)
  const n=close?6:2
  layer(shade,.152,.264,.696,.471,.012,n,undefined,.057,.582)
  layer(ink,.164,.281,.672,.417,.028,n,undefined,.052,.568)
  layer(chrome,.151,.681,.698,.032,.042,n)
  if(close) {
    for(let i=0;i<4;i++) {
      const t=i/4
      layer(0x555463,.193+t*.041,.316+t*.341,.614-t*.082,.033,.041,6)
      layer(chrome,.19+t*.039,.339+t*.341,.62-t*.078,.013,.044,6)
    }
    layer(ink,.017,.792,.966,.012,.006,7)
    layer(ink,.206,.887,.588,.064,.009,6)
    // Cast chrome insignia.
    layer(ink,.439,.414,.122,.197,.049,2)
    layer(chrome,.483,.456,.022,.113,.056,1,undefined,-.053,.032)
    layer(chrome,.49,.456,.029,.113,.058,1,undefined,.031,.056)
    b.box(0,.357,3.054,1.803,.132,.214,rubber)
    b.box(0,.373,3.161,1.736,.031,.029,0x58596b)
  } else {
    for(const y of [.412,.56]) layer(0x777181,.228,y,.544,.036,.041,2)
  }
  layer(ink,.001,.025,.998,.192,.033,n)
  layer(0x88838a,.006,.168,.988,.038,.051,n)
  layer(print,.409,.04,.182,.168,.067,2,tile('plate'))
  layer(print,.446,.08,.049,.081,.076,1,tile('number'))
  for(const u of [.004,.795]) {
    layer(rubber,u,.234,.201,.477,.038,close?3:1)
    layer(light.head,u+.014,.311,.173,.219,.052,close?3:1,tile('lamp'))
    layer(light.amber,u+.014,.552,.173,.077,.051,close?3:1)
    if(!close) continue
    // Return the projecting lamp cluster into the curved corner. These dark
    // reveals catch the otherwise paper-thin side view beside the bumper.
    for(const x of [u,u+.201]) b.quad(at(x,.224,-.002),at(x,.224,.039),
      at(x,.711,.039),at(x,.711,-.002),rubber)
    b.quad(at(u,.711,.039),at(u+.201,.711,.039),at(u+.201,.711,-.002),at(u,.711,-.002),ink)
    b.quad(at(u,.224,.039),at(u+.201,.224,.039),at(u+.201,.224,-.002),at(u,.224,-.002),ink)
    const edge=u<.5?.002:.998
    b.quad(at(edge,.022,0),at(edge,.022,.037),at(edge,.22,.037),at(edge,.22,0),ink)
    layer(chrome,u+.018,.258,.163,.023,.057,3)
    layer(0x867a7a,u+.102,.303,.009,.235,.063)
    layer(0x313246,u+.043,.067,.116,.069,.058)
    layer(chrome,u+.051,.099,.099,.019,.065)
  }
}

function badge(b,at,x,close) {
  const glyph=tile('seal')
  const n=close?14:6
  const xy=i=>[Math.cos(i*Math.PI*2/n),Math.sin(i*Math.PI*2/n)]
  const pos=(i,r,d)=>{
    const [u,v]=xy(i)
    return at(x+.097*u*r,.746+.163*v*r,d)
  }
  const uv=i=>{
    const [u,v]=xy(i)
    return glyph(.5+u*.5,.5+v*.5)
  }
  for(let i=0;i<n;i++) {
    if(close) b.tri(at(x,.746,.013),pos(i,1.097,.013),pos(i+1,1.097,.013),0xecc079)
    b.tri(at(x,.746,.02),pos(i,1,.02),pos(i+1,1,.02),print,[glyph(.5,.5),uv(i),uv(i+1)])
  }
}

function door(b,lower,pane,i,close) {
  const flip=i===6
  const at=(u,w)=>flip?1-u-w:u
  stripe(b,pane,windowTint,at(.016,.889),.021,.889,.957,.016,
    close?3:1,tile('door'),0,.889,close?3:1)
  badge(b,lower,flip?.68:.32,close)
  if(!close) return
  stripe(b,pane,ink,at(.219,.014),.066,.014,.869,.032,1,undefined,0,.014,3)
  if(!flip) {
    // Project the profile into the window, keeping the driver's head centred
    // just behind the lower mirror arm.
    profile(b,(u,v,d)=>pane(.594+(u-.594)*1.22,.073+v*.776,d+.023),i,.594,.619,'driver',true)
    for(const q of [
      [[.522,.31],[.588,.313],[.575,.38],[.537,.376]],
      [[.397,.238],[.495,.199],[.548,.35],[.502,.341]],
      [[.278,.359],[.418,.219],[.452,.265],[.299,.408]]
    ]) b.quad(...q.map(([u,v])=>pane(u,v,.045)),glass(0x1d2339),Array(4).fill([1,-4]))
    stripe(b,pane,ink,.337,.113,.017,.334,.048,1,undefined,-.087)
    stripe(b,pane,glass(0x4f4057),.294,.318,.021,.057,.05,1,()=>[1,-4],.017)
    stripe(b,pane,ink,.266,.349,.046,.051,.055,1,()=>[1,-4],-.017)
  }
  for(const u of [.024,.941]) {
    stripe(b,lower,shade,at(u,.012),.432,.012,.568,.011,1,undefined,0,.012,3)
    stripe(b,pane,shade,at(u,.009),.003,.009,.992,.018,1,undefined,0,.009,3)
  }
  stripe(b,lower,shade,at(.706,.176),.73,.176,.126,.013)
  stripe(b,lower,ink,at(.729,.132),.751,.132,.074,.021)
  stripe(b,lower,chrome,at(.713,.156),.794,.156,.031,.028)
  stripe(b,lower,shade,at(.026,.909),.928,.909,.012,.012,3)
  stripe(b,lower,0xe3bc83,at(.054,.061),.354,.061,.033,.026)
  stripe(b,lower,print,at(.048,.084),.424,.084,.108,.026,1,tile('number'))
}

function mirrors(b,s,close) {
  const x=s*1.164,z=2.912
  if(!close) {
    b.quad([s*.959,1.724,z],[s*1.188,1.724,z],[s*1.185,1.762,z],[s*.966,1.762,z],ink)
    b.quad([x-.077,1.489,z],[x+.077,1.489,z],[x+.077,1.876,z],[x-.077,1.876,z],ink)
    return
  }
  b.beam([s*.955,1.346,z-.067],[x,1.442,z],.038,.041,ink)
  b.beam([s*.934,1.913,z-.108],[x,1.881,z],.028,.026,ink)
  b.push(x,1.664,z,s*.312)
  b.box(0,0,0,.056,.474,.045,ink)
  b.box(0,0,0,.172,.404,.09,rubber)
  const mirror=(u,v)=>[.071-.142*u,v,-.052-.009*u*(1-u)]
  stripe(b,mirror,glass(0x7688a1),0,-.065,1,.243,0,2)
  stripe(b,mirror,glass(0x525679),0,-.168,1,.082,0,2)
  b.quad([-.073,.141,.048],[.073,.141,.048],[.073,.164,.048],[-.073,.164,.048],lamp(0xe5843c,.95))
  b.pop()
}

function farCab(b,lod,light) {
  const ghost=lod===3
  const top=2.344, floor=.362
  const front=3.234,rear=1.45,sill=1.307
  const faceZ=y=>front-.16*(ghost?(top-sill)*(y-floor)/(top-floor):Math.max(0,y-sill))
  for(const s of [-1,1]) {
    const side=(u,v,d=0)=>{
      const y=floor+(top-floor)*v
      return [s*(1+d),y,rear+(s>0?1-u:u)*(faceZ(y)-rear)]
    }
    patch(b,side,1,ghost?1:[0,(sill-floor)/(top-floor),1],body)
    if(!ghost) {
      stripe(b,side,windowTint,.124,.449,.731,.436,.017,1,tile('door'))
      stripe(b,side,ink,s>0?.012:.811,.027,.177,.115,.027)
    }
  }
  const face=(u,v,d=0)=>[2*u-1,v,faceZ(v)+d]
  stripe(b,face,body,0,floor,1,sill-floor,0)
  stripe(b,face,windowTint,0,sill,1,top-sill,0,1,tile('screen'))
  b.quad(face(0,top),face(1,top),[1,top,rear],[-1,top,rear],body)
  if(ghost) stripe(b,face,light.head,.024,.634,.952,.252,.048,1,tile('pair'))
  else {
    stripe(b,face,ink,.196,.546,.608,.511,.02)
    stripe(b,face,chrome,.039,.415,.922,.123,.029)
    stripe(b,face,chrome,.216,.908,.568,.037,.031)
    stripe(b,face,body,0,2.212,1,.131,.025)
    for(const u of [.037,.786]) stripe(b,face,light.head,u,.684,.177,.211,.03)
  }
}

export function cab(b,lod,light) {
  if(lod>1) return farCab(b,lod,light)
  const close=lod===0
  const base=contour(.97,.393,3.19,-1.522,.134,2.987,-1.567,.031)
  const sill=contour(1.012,1.238,3.215,-1.49,.123,2.987,-1.567,.034)
  const header=contour(.946,2.174,3.068,-1.483,.106,2.912,-1.573,.033)
  const roof=contour(.856,2.328,2.983,-1.532,.134,2.765,-1.728,.038)
  const steps=close?[8,4,4,2,3,2,4,4]:[3,1,2,1,1,1,2,1]
  for(let i=0;i<8;i++) {
    const lower=skin(base,sill,i,.016),screen=skin(sill,header,i,.019)
    if(i===2||i===6) {
      arches(b,lower,i===2?[2.987,-1.567]:[-1.567,2.987],
        [i===2?2.04:-2.04],.409,body,close)
      patch(b,screen,steps[i],close?3:1,body)
      door(b,lower,screen,i,close)
      mirrors(b,i===2?1:-1,close)
    } else {
      patch(b,lower,steps[i],close?3:1,body,tile('wear'))
      patch(b,screen,steps[i],close?3:1,i===0?windowTint:body,i===0?tile('screen'):null)
      if(i===0) {
        nose(b,lower,close,light)
        if(close) dash(b,screen)
        else {
          const rider=Array(4).fill([1,-4])
          b.quad(screen(.627,.091,.027),screen(.901,.091,.027),
            screen(.83,.438,.027),screen(.699,.438,.027),glass(0x1d2339),rider)
          b.quad(screen(.727,.415,.027),screen(.811,.415,.027),
            screen(.823,.62,.027),screen(.709,.62,.027),glass(0x131932),rider)
          b.quad(screen(.709,.62,.027),screen(.823,.62,.027),
            screen(.797,.696,.027),screen(.734,.696,.027),glass(0x131932),rider)
        }
      } else if(i===1||i===7) {
        stripe(b,lower,ink,.001,.024,.998,.19,.019,steps[i])
        stripe(b,lower,light.amber,.012,.543,.966,.098,.028,steps[i])
      }
    }
    patch(b,skin(header,roof,i,0,.726),steps[i],close?2:1,body)
  }
  cover(b,roof,steps,body,.04)
  if(!close) return
  cover(b,base,steps,rubber,0,true)
  for(const x of [-.652,-.476,.476,.652]) {
    b.quad([x-.024,2.328,2.772],[x,2.354,2.772],[x,2.354,1.716],[x-.024,2.328,1.716],shade)
    b.quad([x,2.354,2.772],[x+.024,2.328,2.772],[x+.024,2.328,1.716],[x,2.354,1.716],body)
  }
}
