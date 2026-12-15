import {metal,ink,iron,alloy,pewter,brass,copper,lamp,floor,flat,sill,fold} from './metal.js'
import {bench,benchSolids,drift} from './plaza.js'

const dark=metal(0x37445b), jade=metal(0x388080), mint=metal(0x74a198)
const charcoal={color:0x22273d,kind:'iron'}
const glass={kind:'glass',color:0x4f8292,glow:-.39}
const amber={kind:'glass',color:0xf2a968,glow:-.97}
const pine={kind:'wood',color:0xa96e52}
const wear={kind:'paint',color:0xb68042}
const turn=Math.PI/2
const lounges=[
  [273.94,344.95,372,-turn],
  [246.35,292.95,378.9,turn],
  [236.39,2.95,356,0]
]
const coolers=[
  [266.5,236.95,386.52,0],
  [234.65,2.95,377,turn],
  [281.5,2.95,369.26,turn]
]
const hoods=[
  [258.6,180.95,354.5],
  [277.17,2.95,355.33]
]
const viewer=[255.81,344.95,361.56,-.26]

export function terraceSolids(ctx) {
  const hit=(a,w,h,d)=>{
    const [x,y,z,yaw]=a
    if(yaw) [w,d]=[d,w]
    ctx.box(x,y+h*.5,z,w,h,d)
  }
  for(const place of lounges) benchSolids(ctx,...place)
  for(const place of coolers) hit(place,6.52,1.52,2.53)
  for(const place of hoods) {
    hit(place,7.68,.681,1.824)
    hit(place,7.62,1.033,.816)
  }
  hit(viewer,.6,1.64,.6)
  // Two heights keep the player on the seat when stepping up to the table.
  hit([244.94,292.95,369.9],2.47,.516,2.19)
  hit([244.94,293.466,369.9],2.46,.315,.948)
}

// The tower viewer points out over the river, toward the brightest gap
// between distant rooftops. Its small bronze compass is flush with the deck.
function lookout(kit) {
  kit.ctx.contact(viewer[0],viewer[1]+.024,viewer[2],1.31,.85,.67)
  kit.draw(162,b=>{
    b.push(...viewer)
    b.rod([0,0,0],[0,.126,0],.395,pewter,10,.313)
    b.rod([0,.118,0],[0,1.16,0],.127,jade,8,.097)
    b.rod([0,1.12,0],[0,1.26,0],.173,brass,8)
    b.sphere(0,1.484,0,.237,.284,.198,mint,12,8)
    for(const s of [-1,1]){
      b.beam([s*.08,1.182,0],[s*.24,1.433,0],.069,.092,brass)
      b.box(s*.236,1.461,0,.052,.113,.122,alloy)
    }
    b.pop()
  })
  kit.draw(53,b=>{
    b.push(...viewer)
    b.rod([0,0,0],[0,.024,0],1.194,{kind:'stone',color:0x485267},24,1.193)
    const spoke=(a,x,z)=>[x*Math.cos(a)+z*Math.sin(a),.036,-x*Math.sin(a)+z*Math.cos(a)]
    for(let i=0;i<32;i++) {
      const a=i*Math.PI/16, t=a+Math.PI/16
      b.quad(spoke(a,0,1.187),spoke(t,0,1.187),spoke(t,0,1.119),spoke(a,0,1.119),brass)
      const r=i%8===0?.59:i%4===0?.853:1.011
      const d=i%4===0?.067:.026
      b.tri(spoke(a,-d,1.09),spoke(a,d,1.09),spoke(a,0,r),i%4===0?pewter:brass)
    }
    b.rod([0,1.543,.149],[0,1.543,.194],.201,pewter,12,.188)
    b.rod([0,1.536,.191],[0,1.536,.204],.17,iron,12)
    b.rod([0,1.432,.201],[0,1.432,.264],.043,copper,9)
    b.rod([0,1.432,.257],[0,1.432,.269],.032,ink,9)
    for(const s of [-1,1]) {
      const x=.083*s
      b.rod([x,1.481,-.183],[x,1.461,-.267],.081,pewter,8,.093)
      b.rod([x,1.461,-.254],[x,1.461,-.271],.068,glass,8)
      b.rod([x,1.521,.19],[x,1.54,.269],.052,ink,7,.044)
      b.rod([x,1.539,.238],[x,1.54,.253],.066,brass,8)
      b.rod([x,1.54,.264],[x,1.539,.271],.031,glass,7)
      b.rod([.23*s,1.463,0],[.329*s,1.463,0],.087,pewter,7,.068)
      b.beam([.32*s,1.461,0],[.391*s,1.33,.181],.043,.042,brass)
      b.rod([.391*s,1.334,.181],[.391*s,1.222,.177],.032,ink,6)
    }
    b.rod([0,.153,0],[0,.201,0],.178,brass,10,.168)
    b.box(0,1.303,.14,.126,.132,.197,iron)
    flat(b,-.04,.04,1.319,1.338,.244,copper)
    b.pop()
  })
}

function cooler(kit,where) {
  kit.ctx.contact(where[0],where[1],where[2],4.263,2.241,.62,where[3])
  kit.draw(212,b=>{
    b.push(...where)
    b.box(0,.146,0,6.54,.292,2.54,dark)
    b.box(0,.82,0,6.12,1.17,2.25,pewter)
    b.box(0,1.407,0,6.31,.172,2.405,iron)
    for(let i=-1;i<=1;i++)
      b.rod([i*2,1.46,0],[i*2,1.617,0],.833,ink,9)
    b.pop()
  })
  kit.draw(93,b=>{
    b.push(...where)
    for(let i=-1;i<=1;i++) {
      const x=i*2
      b.rod([x,1.608,0],[x,1.65,0],.19,pewter,6)
      for(let j=0;j<6;j++) {
        b.push(x,0,0,Math.PI*j/3+i)
        floor(b,-.04,.037,.071,.726,1.631,iron)
        b.pop()
      }
    }
    for(const yaw of [0,Math.PI]) {
      b.push(0,0,0,yaw)
      flat(b,-2.86,2.17,.31,1.269,1.137,ink)
      for(let j=-2;j<=2;j++) {
        const y=.762+j*.176
        flat(b,-2.88,2.19,y,y+.065,1.162,iron)
      }
      for(const x of [-1.67,-.41,.85]) b.box(x,.78,1.154,.067,1.02,.105,pewter)
      flat(b,2.39,2.58,1.009,1.213,1.162,wear)
      flat(b,2.417,2.558,1.071,1.122,1.168,ink)
      flat(b,2.71,2.79,.451,.528,1.148,lamp)
      b.pop()
      b.push(0,0,0,yaw+turn)
      flat(b,-.947,.961,.352,1.236,3.099,dark)
      for(let j=-2;j<=2;j++) {
        const y=.704+j*.145
        flat(b,-.802,.27,y,y+.069,3.122,iron)
      }
      flat(b,.473,.752,.866,1.058,3.136,wear)
      flat(b,.489,.737,.951,.978,3.15,ink)
      flat(b,.667,.726,.542,.604,3.117,lamp)
      b.pop()
    }
    b.pop()
  })
}

function clerestory(kit,where) {
  kit.ctx.contact(where[0],where[1],where[2],4.893,1.61,.58)
  kit.draw(247,b=>{
    b.push(...where)
    b.box(0,.25,0,7.72,.5,1.9,iron)
    for(const yaw of [0,Math.PI]) {
      b.push(0,0,0,yaw)
      b.quad([-3.8,.5,.857],[3.8,.5,.857],[3.8,1.106,0],[-3.8,1.106,0],glass)
      b.tri([3.8,.5,.857],[3.8,.5,-.857],[3.8,1.106,0],dark)
      b.pop()
    }
    b.box(0,1.096,0,7.661,.092,.101,pewter)
    b.pop()
  })
  kit.draw(107,b=>{
    b.push(...where)
    for(const yaw of [0,Math.PI]) {
      b.push(0,0,0,yaw)
      for(let j=-3;j<=3;j++) {
        const x=1.263*j
        b.quad([x-.048,.484,.92],[x+.048,.484,.92],[x+.048,1.124,.022],[x-.048,1.124,.022],pewter)
      }
      b.quad([-1.222,.5,.89],[-.032,.5,.89],[-.032,1.106,.03],[-1.222,1.106,.03],amber)
      flat(b,-3.81,3.81,.286,.36,.989,brass)
      b.pop()
    }
    b.pop()
  })
}

// The small roof terrace still has the lunch table laid out by the windows.
function lunch(b) {
  b.push(244.94,292.95,369.9)
  b.box(0,.777,0,2.463,.101,.948,pine)
  for(const s of [-1,1]) {
    b.box(0,.469,.891*s,2.47,.092,.416,pine)
    b.box(.83*s,.269,0,.107,.116,2.012,iron)
    for(const k of [-1,1]) {
      b.beam([.84*s,.03,.876*k],[.84*s,.762,.186*k],.1,.097,jade)
      b.box(.838*s,.356,.891*k,.131,.165,.193,jade)
    }
  }
  for(const s of [-1,1]) {
    floor(b,-1.23,1.23,s*.17-.009,s*.17+.009,.831,{kind:'wood',color:0x76423b})
    floor(b,-1.231,1.231,s*.89-.007,s*.89+.007,.52,{kind:'wood',color:0x774627})
  }
  // A paper sleeve, a lidded cup and the page tucked under it.
  floor(b,-.48,-.14,-.112,.18,.839,{color:0xffd8aa,kind:'paper'})
  for(const y of [-.03,.007,.044]) floor(b,-.446,-.224,y,y+.013,.844,brass)
  b.rod([-.4,.843,-.06],[-.4,1.017,-.06],.046,wear,8,.064)
  b.rod([-.4,1.015,-.06],[-.4,1.039,-.06],.069,ink,8)
  b.rod([-.4,.89,-.06],[-.4,.965,-.06],.055,{kind:'paper',color:0xe9d6b2},8,.061)
  b.push(.561,.834,.04,.193)
  b.box(0,.023,0,.373,.041,.218,jade)
  b.box(.01,.058,0,.341,.029,.201,{kind:'paper',color:0xfcdbb3})
  b.box(0,.086,0,.369,.026,.219,{kind:'cloth',color:0x925366})
  b.box(.094,.102,0,.017,.011,.228,charcoal)
  b.pop()
  b.pop()
}

function landing(kit,where,seed) {
  const [x,y,z,yaw]=where
  kit.draw(132,b=>{
    b.push(...where)
    floor(b,-3.387,3.387,-1.493,1.433,.017,iron)
    for(let j=-6;j<=6;j++) {
      const l=.214*j-.132
      floor(b,-3.32,3.32,l,l+.196,.037,j%3?pine:wear)
    }
    b.pop()
  })
  bench(kit,x,y,z,yaw,seed)
}

// Each terrace leads back to a glazed double door. An eye-level strip
// and a wash of light underneath distinguish the lintel from a floor beam.
function threshold(kit,x,y,z,yaw) {
  const f={x,z,yaw}
  kit.face(f,207,b=>{
    flat(b,-1.318,1.318,y,y+3.1,.21,dark)
    for(const s of [-1,1]){
      const u=s*1.315
      fold(b,u,y,u,y+3.1,.249,.363,pewter,brass)
      flat(b,.56*s-.527,.56*s+.527,y+.161,y+2.692,.264,glass)
    }
    sill(b,-1.585,1.585,y+3.171,.206,.761,brass,copper)
    flat(b,-1.18,1.18,y+2.824,y+2.921,.29,lamp)
  })
  kit.face(f,83,b=>{
    for(const s of [-1,1]){
      const u=.56*s
      flat(b,u-.52,u+.52,y+1.547,y+1.586,.295,alloy)
      flat(b,u-.52,u+.52,y+.014,y+.196,.301,iron)
      b.box(.123*s,y+1.162,.34,.052,.669,.074,copper)
    }
    b.box(0,y+1.382,.296,.081,2.713,.053,pewter)
    floor(b,-1.243,1.243,0,.494,y+.034,pewter)
  })
}

export function terraces(kit) {
  threshold(kit,251,292.95,369.6,-turn)
  threshold(kit,257.6,236.95,382,0)
  threshold(kit,253.31,180.95,358,Math.PI)
  threshold(kit,245,2.95,354.69,-turn)
  threshold(kit,277,2.95,376.87,turn)
  kit.ctx.contact(244.94,292.95,369.9,1.88,1.5,.67)
  kit.ctx.contact(244.54,293.784,369.84,.21,.24,.75)
  kit.draw(52,b=>{
    drift(b,239.44,292.974,371.1,413)
    drift(b,242.77,292.974,383.27,219)
  })
  lookout(kit)
  for(const place of coolers) cooler(kit,place)
  for(const place of hoods) clerestory(kit,place)
  for(const [i,place] of lounges.entries()) landing(kit,place,4203+i*791)
  kit.draw(132,lunch)
}
