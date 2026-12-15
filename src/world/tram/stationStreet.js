import {seal} from './cabin.js'
import {
  ground, sides, ink, navy, steel, nickel, brass, gold, red, oxide, cream, teal, copper,
  mint, glass, warm, lamp, neon, granite, type, plate, tread, pin
} from './stationKit.js'

const half=Math.PI/2
const mahogany={kind:'wood',color:0x904934}
const window={kind:'glass',color:0x43334b,glow:.15}
const white={kind:'paper',color:0xffefc4,glow:.21}

// Paper announcements are pasted on the pier glass, where salt has got
// under the corners. The same trumpet player is billed on both shores.
function concert(t,x,y,z) {
  t.push(x,y,z)
  plate(t,0,0,0,1.137,1.586,ink)
  plate(t,.016,.017,.012,1.03,1.482,red,-.024)
  pin(t,-.059,.041,.019,.405,gold,24)
  type(t,'JAZZ',0,.565,.025,.933,.264,cream)
  type(t,'PIER 04',0,-.545,.025,.896,.155,cream)
  type(t,'FRIDAY',0,-.675,.028,.508,.056,white)
  t.tri([-.486,-.418,.026],[.183,-.414,.026],[-.253,.063,.026],navy)
  pin(t,-.222,.106,.029,.144,navy,9)
  plate(t,-.223,.217,.034,.254,.087,ink,-.052)
  plate(t,-.196,.176,.038,.422,.039,ink)
  plate(t,-.157,.121,.041,.121,.045,red)
  t.tri([-.143,.113,.043],[-.063,.07,.043],[-.12,.054,.043],navy)
  plate(t,.103,.02,.044,.403,.032,navy)
  t.tri([.166,.021,.044],[.426,.188,.044],[.426,-.119,.044],navy)
  plate(t,.096,-.081,.046,.251,.031,navy)
  for(let j=0;j<3;j++)plate(t,j*.047,.005,.047,.027,.194,navy,.014)
  t.tri([-.277,-.193,.049],[.122,-.039,.049],[-.137,-.252,.049],navy)
  t.tri([-.495,-.72,.052],[-.32,-.702,.052],[-.464,-.544,.052],white)
  for(const s of sides)plate(t,s*.323,.742,.061,.151,.056,cream,.071*s)
  t.pop()
}

function doors(t,x,y,z,k) {
  t.push(x,y,z)
  plate(t,0,1.329,0,k*1.52,2.658,ink)
  t.box(0,2.584,.047,k*1.51,.153,.164,brass)
  for(const s of sides) {
    const a=s*k*.339
    plate(t,a,1.257,.013,.653*k,2.452,teal)
    plate(t,a,1.495,.019,.537*k,1.896,navy)
    plate(t,a,1.495,.025,.485*k,1.776,glass)
    plate(t,a,2.204,.032,.477*k,.32,warm)
    plate(t,a-.169*k,1.455,.034,.094,1.189,nickel,.226)
    plate(t,a+.013*k,1.431,.035,.037,1.142,mint,.222)
    t.box(s*k*.715,1.279,.055,.078,2.51,.119,brass)
    t.box(a,.96,.085,.618*k,.073,.073,brass)
    t.box(s*.092*k,1.099,.087,.047,.422,.061,nickel)
    plate(t,a,.209,.044,k*.486,.192,steel)
    for(let i=0;i<3;i++)plate(t,a,.161+.052*i,.048,k*.407,.024,ink)
  }
  t.box(0,.043,.072,k*1.536,.074,.18,granite)
  t.pop()
}

// Cut-paper portrait behind the wire screen. The attendant on the late
// shift is pencilling fares on the back of a concert handbill.
function attendant(t,island) {
  const skin={kind:'paint',color:island?0xca7855:0xe9996e,glow:.32}
  const face={kind:'paint',color:island?0x8b493e:0xa05446}
  const uniform={kind:'cloth',color:0x305072}
  const hair={kind:'paint',color:island?0x282035:0x553145}
  t.push(-.091,1.539,.062)
  for(const s of sides) {
    t.tri([s*.083,-.081,0],[s*.347,-.491,0],[-s*.199,-.507,0],navy)
    pin(t,s*.157,-.261,.003,.123,uniform,10)
    t.quad([s*.284,-.5,.008],[-s*.031,-.474,.008],[s*.039,-.107,.008],[s*.247,-.18,.008],uniform)
    if(island)for(let j=0;j<4;j++)pin(t,s*(.128+.018*j),.029-.072*j,.014,.081,hair,9)
  }
  plate(t,0,-.11,.015,.119,.149,face)
  for(const s of sides) {
    t.tri([0,-.174,.019],[s*.11,-.086,.019],[s*.097,-.227,.019],cream)
    t.tri([s*.021,-.209,.02],[s*.14,-.16,.02],[s*.019,-.318,.02],navy)
  }
  plate(t,0,-.241,.021,.032,.127,red)
  plate(t,.156,-.257,.023,.103,.036,brass)
  pin(t,.018,.029,.021,.153,face,14)
  pin(t,.034,.018,.023,.13,skin,13)
  pin(t,-.127,.014,.026,.049,skin,8)
  pin(t,-.129,-.029,.03,.018,lamp,8)
  pin(t,-.035,.115,.03,.144,hair,12)
  t.tri([-.124,.124,.032],[.052,.135,.032],[-.072,.019,.032],hair)
  if(island) {
    for(const s of sides)pin(t,s*.153,.139,.033,.074,hair,8)
    plate(t,-.041,.174,.041,.271,.041,red,-.022)
  }else{
    t.quad([-.151,.117,.041],[.16,.119,.041],[.201,.225,.041],[-.218,.205,.041],uniform)
    plate(t,.051,.122,.043,.338,.037,ink)
    plate(t,.015,.151,.045,.247,.018,brass)
    pin(t,.014,.193,.048,.026,gold,6)
  }
  for(const s of sides) {
    const x=.044+s*.066
    pin(t,x,.038,.05,.046,ink,10)
    pin(t,x,.038,.053,.035,cream,10)
    pin(t,x+.009,.03,.056,.022,ink,8)
    pin(t,x+.015,.038,.059,.006,lamp,6)
  }
  plate(t,.046,.038,.062,.047,.012,ink)
  plate(t,-.079,.052,.062,.077,.012,ink)
  t.tri([.047,.024,.063],[.069,-.018,.063],[.038,-.013,.063],face)
  t.tri([.004,-.044,.063],[.085,-.039,.063],[.037,-.072,.063],oxide)
  t.tri([.017,-.044,.066],[.068,-.041,.066],[.038,-.055,.066],cream)
  plate(t,.176,-.349,.084,.198,.176,white,.061)
  for(let k=0;k<3;k++)plate(t,.166,-.342+k*.023,.089,.077,.009,mahogany)
  pin(t,.227,-.41,.091,.068,skin,10)
  pin(t,.029,-.419,.093,.059,skin,9)
  plate(t,-.014,-.354,.097,.017,.183,gold,.076)
  t.pop()
}

function booth(t,island) {
  plate(t,0,1.403,.006,1.536,2.78,teal)
  plate(t,0,1.632,.026,1.457,1.38,window)
  plate(t,0,1.632,.036,1.308,1.266,warm)
  type(t,'FARES',.051,2.034,.046,.511,.116,navy)
  plate(t,.052,1.938,.048,.362,.014,oxide)
  plate(t,0,1.414,.045,1.304,.71,{...mahogany,glow:-.44})
  for(const s of sides) {
    for(let i=0;i<8;i++){
      const x=.465*s,y=1.224+i*.124
      plate(t,x,y,.048,.286,.102,i%3?navy:oxide)
      plate(t,x,y,.052,.159,.05,i%2?white:gold)
    }
  }
  attendant(t,island)
  for(const s of sides) {
    t.box(s*.68,1.697,.15,.088,1.376,.28,brass)
    t.box(s*.369,1.673,.224,.041,1.219,.04,steel)
    plate(t,s*.502-.066,1.816,.238,.091,.862,mint,.103)
    plate(t,s*.527-.056,1.792,.241,.036,.644,cream,.077)
    for(let j=0;j<4;j++)plate(t,s*(.403+.073*j),1.634,.248,.011,1.162,ink)
    plate(t,s*.362,.519,.024,.632,.712,navy)
    plate(t,s*.361,.52,.034,.536,.616,copper)
    plate(t,s*.36,.494,.044,.454,.49,teal)
  }
  t.box(0,2.437,.136,1.493,.324,.273,navy)
  type(t,'TICKETS',0,2.439,.279,1.317,.158,lamp)
  t.box(0,2.241,.174,1.458,.063,.246,cream)
  t.box(0,1.061,.225,1.571,.123,.48,mahogany)
  t.box(0,1.073,.455,1.589,.069,.049,brass)
  t.box(0,1.124,.287,.43,.026,.277,steel)
  tread(t,0,1.138,.297,.341,.204,ink)
  tread(t,.013,1.14,.317,.139,.093,white)
  tread(t,-.003,1.143,.328,.084,.008,red)
  t.box(.497,1.19,.292,.224,.136,.207,navy)
  plate(t,.494,1.204,.399,.162,.056,neon)
  plate(t,0,.237,.058,1.444,.058,brass)
}

function marquee({b,t,solid,island},z) {
  const depth=island?1.34:.992,w=island?4.692:4.052
  // The two outer lugs stand proud of the roof. Everything below is
  // tucked under the glass soffit, clear of pedestrians.
  b.box(0,3.229,depth*.5,w,.697,depth,navy)
  solid(0,ground+3.229,z+depth*.5,w,.697,depth)
  b.box(0,3.561,depth*.5,w+.237,.144,depth+.124,copper)
  t.box(0,3.464,depth*.5,w+.168,.061,depth+.179,brass)
  t.box(0,2.948,depth*.5,w+.078,.084,depth+.114,brass)
  type(t,'TRAM',.439,3.19,depth+.021,w*.619,.354,lamp)
  t.rod([-1.336,3.213,depth-.051],[-1.336,3.213,depth+.112],.464,brass,24)
  seal(t,-1.336,3.213,depth+.116,.386)
  for(let j=-7;j<=7;j++)t.box(j*w*.061,2.872,depth*.849,.055,.077,.055,lamp)
  t.box(0,2.865,depth*.43,w*.77,.074,.131,island?neon:lamp)
  for(const s of sides) {
    const x=s*(w/2-.121)
    t.box(x,3.214,depth+.05,.065,.361,.046,gold)
    t.beam([x*.861,2.55,.048],[x*.861,2.892,depth*.88],.087,.084,brass)
    if(island) {
      t.box(x,3.657,depth-.129,.225,.196,.21,navy)
      t.sphere(x,3.884,depth-.133,.184,.211,.184,lamp,9,5)
      t.box(x,4.076,depth-.134,.128,.067,.129,brass)
    }
  }
}

function transfer(t,island) {
  t.box(0,1.49,.067,2.98,2.167,.127,teal)
  t.box(0,1.53,.141,2.841,1.951,.054,brass)
  plate(t,0,1.523,.178,2.718,1.833,navy)
  t.push(0,1.54,.203)
  type(t,'EAST RIVER',0,.717,.018,2.057,.19,cream)
  type(t,'BROOKLYN',-.727,-.632,.047,.899,.106,cream)
  type(t,'MANHATTAN',.716,-.632,.047,.989,.106,cream)
  plate(t,-.621,0,.023,.845,1.063,teal,-.307)
  plate(t,.817,0,.023,.965,1.063,copper,-.376)
  for(let i=0;i<10;i++) {
    const x=i*.231-1.153
    if(Math.abs(x)<.299)continue
    plate(t,x,0,.029,.017,1.014,brass,-.116)
  }
  for(let i=0;i<7;i++) {
    plate(t,-.821,.371-i*.121,.031,.554,.021,brass)
    plate(t,.801,.398-i*.115,.031,.534,.019,brass)
  }
  plate(t,0,0,.038,1.431,.105,red)
  for(const s of sides) {
    pin(t,s*.714,0,.045,.166,ink)
    pin(t,s*.714,0,.048,.121,s===(island?1:-1)?lamp:cream)
    pin(t,s*.714,0,.052,.057,navy)
  }
  const x=island?.714:-.714
  type(t,'HERE',x,.311,.054,.436,.126,lamp)
  t.tri([x,.134,.054],[x+.057,.218,.054],[x-.057,.218,.054],lamp)
  seal(t,0,0,.058,.137)
  t.pop()
  t.box(0,2.653,.174,3.094,.141,.444,brass)
  t.box(0,2.577,.27,2.79,.056,.129,lamp)
}

export function street(site) {
  const {b,t,solid,island}=site
  const z=island?3.225:2.04,w=island?3.919:3.353
  const to=island?'BROOKLYN':'MANHATTAN'
  for(let i=0;i<4;i++) {
    const a=i*half
    b.push(z*Math.sin(a),ground,z*Math.cos(a),a)
    t.push(z*Math.sin(a),ground,z*Math.cos(a),a)
    b.box(0,1.787,.006,w,3.574,.058,navy)
    t.box(0,.09,.067,w,.179,.126,granite)
    t.box(0,2.784,.058,w,.142,.222,copper)
    if(i===0) {
      marquee(site,z)
      t.push(-.824,0,.05)
      booth(t,island)
      t.pop()
      solid(-.824,ground+1.061,z+.292,1.578,.128,.489,{tag:'prop',grip:false})
      doors(t,.827,0,.074,1)
      type(t,to,.813,2.59,.212,1.199,.12,navy)
      if(island) {
        for(const s of sides) {
          t.box(s*1.748,1.337,.116,.164,2.458,.143,brass)
          t.box(s*1.757,1.486,.194,.091,1.771,.057,lamp)
        }
      }
    }else{
      t.box(0,3.192,.081,w-.032,.676,.123,teal)
      type(t,i===2?'RIVER TRAM':i===1?'LIFT':island?'SHOWS':'PIER 04',0,3.193,.161,2.516,.323,cream)
      for(const s of sides)t.box(0,3.191+s*.275,.146,w,.04,.068,brass)
      if(i===2) transfer(t,island)
      if(i===1) {
        doors(t,-.74,0,.064,1.024)
        t.box(.826,1.492,.079,1.414,2.373,.094,brass)
        plate(t,.826,1.492,.133,1.343,2.278,glass)
        concert(t,.836,1.586,.154)
        type(t,'LIVE',.836,.593,.154,.736,.158,cream)
      }
      if(i===3) {
        t.box(0,1.299,.052,3.061,2.556,.079,steel)
        plate(t,0,1.322,.105,2.766,2.324,ink)
        for(let j=0;j<22;j++) {
          plate(t,0,.219+j*.103,.118,2.643,.061,j%4?steel:glass)
          plate(t,0,.249+j*.103,.124,2.645,.014,nickel)
        }
        t.box(.199,1.42,.151,1.354,1.786,.066,mahogany)
        concert(t,.199,1.408,.193)
        for(let k=0;k<4;k++) {
          const x=-.947+k*.141
          plate(t,x,.469,.129,.129,.191,k%2?red:cream)
          for(let j=0;j<3;j++)plate(t,x,.455+j*.021,.141,.074,.012,ink)
        }
      }
    }
    t.pop()
    b.pop()
  }
}
