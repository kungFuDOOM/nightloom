import {terrace} from './terrace.js'
import {signs,iron,ink,pine,sea,rim,yellow,red,paper,bulb,face,flat} from './shop.js'
import {uv} from './paint.js'

const orange={kind:'paint',color:0xff6135,glow:.18}
const rope={kind:'iron',color:0xeed8b8}
const oak={kind:'wood',color:0x8f5254}
const ivory={kind:'paint',color:0xffefc7}
const steel={kind:'iron',color:0x61878a}
const cross=Math.PI*.5
const pick=.028

function hoop(b) {
  // Regulation height, with a pair of opposing spirals in the chain net.
  function pt(i,y,r) {
    const a=i*Math.PI/6
    return [r*Math.cos(a),y,2.17+r*Math.sin(a)]
  }
  for(let i=0;i<12;i++){
    b.beam(pt(i,3.05,.24),pt(i+1,3.05,.24),.029,.026,orange)
    for(const a of signs)b.rod(pt(i,3.03,.237),pt(i+a*1.8,2.665,.139),.009,rope,3,.006,false)
    b.rod(pt(i,2.666,.139),pt(i+1,2.666,.139),.008,rope,3,.008,false)
  }
  b.box(0,3.041,1.866,.12,.049,.166,orange)
  b.box(0,2.977,1.831,.22,.173,.06,orange)
  b.box(0,3.028,1.975,.14,.038,.246,orange)
  for(const s of signs){
    b.beam([0,3.39,.95],[s*.717,3.873,1.547],.056,.074,rim)
    b.beam([0,3.39,.85],[s*.717,3.008,1.547],.061,.065,steel)
    face(b,s*.306,3.286,1.771,.052,.508,red)
    face(b,0,3.286+s*.228,1.771,.571,.053,red)
    face(b,s*.831,3.46,1.77,.049,1.017,iron)
    face(b,0,3.46+s*.49,1.77,1.66,.039,iron)
    b.box(s*.154,.095,0,.094,.213,.46,rim)
  }
  b.box(0,.158,0,.38,.314,.38,iron)
  b.box(0,1.055,0,.281,1.7,.271,sea)
  b.box(0,1.762,0,.289,.089,.28,yellow)
}

function ends({draw,shade,solid,light}) {
  for(const s of signs) {
    const turn=s>0?Math.PI:0
    const post=14.52*s,net=15.27*s
    solid(0,1.82,post,.256,3.64,.26,0,false)
    solid(0,3.464,post-1.63*s,1.85,1.116,.277,0,false)
    solid(0,1.995,net,15.7,3.99,.095,0,false)
    shade(0,post,.79,.65,.76,0,pick)
    draw(Infinity,b=>{
      b.push(0,0,post,turn)
      b.box(0,1.794,0,.19,3.58,.184,steel)
      b.box(0,3.407,.88,.145,.159,1.63,steel)
      b.box(0,3.46,1.629,1.87,1.147,.155,sea)
      b.box(0,3.46,1.674,1.773,1.076,.146,ivory)
      b.beam([0,2.589,0],[0,3.365,1.19],.121,.112,iron)
      b.pop()
      for(const y of [.171,3.97])b.box(0,y,net,15.64,.094,.099,iron)
      for(const x of [-7.8,-2.6,2.6,7.8])b.box(x,2.06,net,.114,4.09,.11,ink)
    })
    draw(Infinity,b=>{
      b.push(0,0,net,turn)
      for(const x of [-5.2,0,5.2])b.box(x,2.05,0,.079,4.08,.079,iron)
      b.box(0,2.11,0,15.64,.055,.06,iron)
      for(const x of [-6.5,6.5]){
        b.beam([x-1.32,.17,0],[x+1.32,2.11,0],.05,.06,iron)
      }
      b.box(2.6,5.24,0,.146,2.56,.13,iron)
      b.box(2.6,6.47,.47,.134,.123,1.12,iron)
      b.box(2.6,6.38,1.05,1.45,.38,.52,ink)
      b.box(2.6,6.177,1.05,1.28,.07,.46,bulb)
      b.pop()
    })
    light(s*-2.6,5.97,net-s*1.05,12,0xffcb80,1.16)
    draw(125,b=>{
      b.push(0,0,net,turn)
      for(let i=-3;i<3;i++)for(const y of [1.13,3.045]) {
        for(const a of signs)face(b,(i+.5)*2.6,y,0,a*2.589,1.89,steel,uv.wire)
      }
      b.pop()
    },true)
    draw(91,b=>{
      b.push(0,0,post,turn)
      hoop(b)
      b.pop()
    })
  }
}

// Seats cut from old planks, laid on the stepped base of a freight dock.
function stands({draw,shade,solid}) {
  const x=9.52,z=.7
  for(let i=0;i<4;i++)solid(x+.789*i,.214*(i+1),z,.795,.428*(i+1),11.8,0,true,'prop')
  shade(x+1,z,3.42,8.4,.67,0,.015)
  draw(Infinity,b=>{
    for(let i=0;i<4;i++) {
      const y=.428*(i+1),u=x+i*.789
      b.box(u,y*.5-.061,z,.776,y-.122,11.67,i%2?iron:sea)
      b.box(u,y-.082,z,.48,.166,11.81,i%2?pine:oak)
      b.box(u+.294,y-.159,z,.214,.113,11.72,iron)
    }
    b.box(x+2.76,2.18,z,.077,.081,11.85,sea)
    for(const k of [-5.71,-1.97,1.97,5.71]) {
      b.box(x+2.761,1.113,z+k,.126,2.22,.114,iron)
    }
  })
  draw(142,b=>{
    b.push(x+2.792,0,z,cross)
    face(b,0,.807,0,9.06,1.403,paper,uv.ocean)
    b.pop()
  },true)
  draw(89,b=>{
    for(let i=0;i<4;i++) {
      const y=.428*(i+1),u=x+i*.789
      for(const a of signs) {
        b.box(u,y-.061,z+a*2.95,.523,.126,5.84,i%2?oak:pine)
        b.box(u,y-.046,z+a*5.824,.546,.194,.116,steel)
      }
      b.box(u-.232,y-.021,z,.073,.037,11.66,rim)
      for(const q of [-5.875,5.875])b.box(u,y/2-.055,z+q,.083,y-.111,.081,iron)
    }
    for(const a of signs)b.beam([x-.18,.143,z+a*5.913],[x+2.67,.56,z+a*5.913],.077,.083,steel)
  })
  // Light sheet-metal canopies over two places to watch the pick-up games.
  for(const side of signs) {
    const z=side*8.9,x=-10.72
    solid(x,3.094,z,2.89,.193,6.31)
    solid(x,.232,z,.55,.46,5.75)
    for(const q of signs)solid(x-.79,1.53,z+2.38*q,.144,3.06,.139,0,false)
    shade(x,z,1.51,4.64,.65,0,.015)
    draw(Infinity,b=>{
      b.box(x,3.094,z,2.89,.193,6.33,sea)
      b.box(x,.389,z,.58,.142,5.74,pine)
      for(const k of signs) {
        b.box(x-.79,1.531,z+2.38*k,.141,3.06,.139,iron)
        b.box(x,.193,z+2.14*k,.49,.376,.12,iron)
      }
    })
    draw(90,b=>{
      for(const k of signs) {
        b.beam([x-.79,2.05,z+2.38*k],[x+.68,3.031,z+2.38*k],.073,.081,iron)
        b.box(x-.34,.654,z+2.38*k,.089,.51,.067,iron)
      }
      b.box(x+1.44,3.024,z,.095,.121,6.34,yellow)
      b.box(x-.346,.772,z,.084,.234,5.71,pine)
      b.box(x-.066,2.972,z,.19,.089,2.71,iron)
      b.box(x-.066,2.925,z,.122,.041,2.52,{kind:'light',color:0xffd58b,glow:-1.12})
    })
  }
}

function sideline({draw,shade}) {
  const x=8.973,z=-3.43
  shade(x,z,.31,.268,.79,0,.015)
  shade(x+.53,z+.33,.19,.21,.6,0,.43)
  draw(46,b=>{
    // A loose ball has rolled into the first riser.
    b.push(x,.137,z,.27)
    b.sphere(0,0,0,.123,.123,.123,{kind:'cloth',color:0xec6935},14,8)
    for(const side of [-1,0,1]){
      function seam(i) {
        const a=i*Math.PI/8
        const y=.123*Math.cos(a),r=.122*Math.sin(a)
        const tilt=side*(.57+.57*Math.sin(a))
        return side?[Math.cos(tilt)*r,y,Math.sin(tilt)*r]:[Math.sin(a)*.123,0,y]
      }
      for(let i=0;i<16;i++)b.rod(seam(i),seam(i+1),.0037,ink,3,.0037,false)
    }
    b.pop()
    b.push(x+.53,.428,z+.33)
    b.rod([0,0,0],[0,.267,0],.052,sea,8,.056)
    b.rod([0,.266,0],[0,.293,0],.059,ivory,8)
    b.rod([0,.071,0],[0,.125,0],.055,yellow,8,.055,false)
    b.pop()
    // A striped towel dropped over the lip, still rumpled in the middle.
    b.push(10.312,.863,-3.434,-cross)
    for(let i=0;i<7;i++){
      const l=.092*(i-3.5),r=l+.092
      const p=(x,k)=>[x,.025*(k%2),.394]
      const q=(x,k)=>[x+.06,.054*((k+1)%2),-.226]
      const e=(x,k)=>[x-.053,-.279+.024*(k%2)-x*.12,.454]
      const tone={kind:'cloth',color:i===1||i===5?0xffc25d:i%2?0xcc533b:0xf16b48}
      b.quad(p(l,i),p(r,i+1),q(r,i+1),q(l,i),tone)
      b.quad(e(l,i),e(r,i+1),p(r,i+1),p(l,i),tone)
    }
    b.pop()
  })
}

function canteen({draw,solid,shade,light}) {
  const x=-11.43,z=.42
  // The canteen occupies a retired box. The cut side folds up to shelter
  // the counter, between an enamel coffee urn and the handwritten menu.
  solid(x,1.374,z,2.52,2.748,6.16)
  solid(x+1.47,2.533,z,1.82,.16,4.74)
  solid(x+2.257,2.99,z,.161,.856,3.39,0,false)
  solid(x+1.421,1.062,z,.522,.123,4.57,0,false)
  shade(x,z,2.96,4.81,.66,0,.015)
  light(x+1.92,1.99,z,5.86,0xffa562,1.64)
  draw(Infinity,b=>{
    b.push(x,0,z,cross)
    b.box(0,1.336,-.372,6.08,2.667,1.74,ink)
    b.box(0,.509,.85,6.08,1.02,.78,sea)
    b.box(0,2.532,.85,6.08,.28,.78,sea)
    for(const side of signs)b.box(side*2.58,1.33,.82,.92,2.66,.729,sea)
    b.box(0,2.67,0,6.17,.158,2.52,sea)
    b.box(0,1.062,1.165,4.52,.126,1.115,pine)
    b.box(0,2.507,1.681,4.74,.129,1.387,red)
    b.box(0,1.781,.514,4.231,1.456,.099,{kind:'glass',color:0xffb562,glow:-.79})
    b.box(0,2.99,2.257,3.39,.856,.161,iron)
    b.pop()
  })
  draw(Infinity,b=>{
    b.push(x,0,z,cross)
    face(b,0,2.99,2.355,3.33,.806,{...paper,glow:-.52},uv.grill)
    face(b,0,1.338,-1.266,-6.077,2.64,sea,uv.ribs)
    face(b,0,.553,1.269,6.072,.944,sea,uv.ribs)
    for(const side of signs) {
      b.push(0,0,0,side*cross)
      face(b,0,1.346,3.063,2.455,2.681,sea,uv.doors)
      b.pop()
    }
    b.pop()
  },true)
  draw(145,b=>{
    b.push(x,0,z,cross)
    for(const k of signs) {
      b.beam([k*2.14,1.791,1.12],[k*2.14,2.465,2.335],.051,.054,iron)
      b.box(k*2.5,1.79,1.202,.71,1.254,.076,steel)
      b.box(k*1.09,2.414,1.581,1.58,.059,.131,bulb)
      b.box(k*1.9,.51,1.332,.07,1,.079,iron)
    }
    b.box(0,.356,1.356,4.04,.066,.101,iron)
    b.box(0,1.856,.646,4.19,.069,.133,oak)
    b.box(0,2.421,2.34,4.683,.161,.079,red)
    b.box(1.192,1.753,1.036,.817,1.27,.138,ink)
    b.box(0,1.076,1.72,4.56,.127,.112,yellow)
    b.pop()
  })
  draw(92,b=>{
    b.push(x,0,z,cross)
    for(let i=0;i<13;i++) {
      b.box(-2.22+i*.37,2.58,1.652,.176,.03,1.36,ivory)
      b.box(-2.22+i*.37,2.419,2.391,.176,.164,.038,ivory)
    }
    for(let i=0;i<14;i++) {
      const x=-1.93+i*.29,h=[.182,.26,.234][i%3]
      b.box(x,1.89+h*.5,.672,.162,h,.111,[red,sea,oak,yellow][i%4])
      face(b,x,1.904+h*.43,.737,.129,h*.44,i%4?ivory:ink)
      face(b,x,1.919+h*.43,.741,.106,.016,oak)
      face(b,x,1.887+h,.737,.163,.027,rim)
    }
    // Biscuit tins and nested takeout bowls sit back from the hot plate.
    for(const x of [-1.23,-.952,.213]){
      const h=x>0?1.39:1.53+x*.12
      b.rod([x,1.132,.789],[x,h,.789],.117,x>0?iron:sea,8)
      b.rod([x,h,.789],[x,h+.049,.789],.129,rim,8)
      face(b,x,1.264,.921,.132,.095,ivory)
    }
    for(let i=0;i<5;i++)b.rod([-.479,1.128+i*.047,.886],[-.479,1.216+i*.047,.886],.105,i%2?ivory:rim,8,.154,false)
    b.box(-.9,1.232,1.365,.258,.21,.179,iron)
    b.box(-.9,1.27,1.464,.194,.079,.035,ivory)
    b.box(.483,1.27,1.243,.289,.277,.204,oak)
    b.box(.483,1.42,1.243,.307,.054,.164,pine)
    b.box(.49,1.244,1.351,.14,.084,.018,yellow)
    b.rod([-1.337,1.124,1.476],[-1.337,1.253,1.476],.041,sea,8,.062)
    b.rod([-1.337,1.253,1.476],[-1.337,1.264,1.476],.064,ivory,8)
    for(const s of signs){
      b.rod([1.8+s*.093,1.124,1.38],[1.8+s*.093,1.265,1.38],.056,ivory,7,.077)
      b.rod([1.8+s*.093,1.189,1.38],[1.8+s*.093,1.233,1.38],.067,red,7,.074,false)
      b.rod([1.8+s*.093,1.25,1.38],[1.8+s*.138,1.365,1.38],.009,red,4)
    }
    b.box(-.119,2.3,1.046,3.86,.036,.034,ink)
    for(const [i,u] of [-1.452,-1.222,-.748,.38,.552].entries()){
      const h=.168+i*.014
      b.box(u,2.286-h*.5,1.046,.14,h,.017,i%2?paper:ivory)
      face(b,u,2.22,1.063,.09,.019,iron)
    }
    b.rod([-1.77,1.126,1.22],[-1.77,1.69,1.22],.174,rim,9)
    b.rod([-1.77,1.687,1.22],[-1.77,1.786,1.22],.192,ink,9,.091)
    b.box(-1.77,1.254,1.456,.06,.081,.176,iron)
    for(let i=0;i<3;i++) {
      const x=-.32+i*.128
      b.rod([x,1.137,1.368],[x,1.321,1.368],.045,[red,yellow,sea][i],6,.051)
      b.rod([x,1.32,1.368],[x,1.378,1.368],.035,ivory,4,.014)
    }
    for(const q of signs)b.box(2.58,1.806+q*.58,1.249,.819,.061,.068,ivory)
    b.pop()
  })
  draw(115,b=>{
    b.push(x,0,z,cross)
    face(b,1.185,1.794,1.123,.764,.746,paper,uv.menu)
    face(b,-2.546,1.562,1.262,.649,.327,paper,uv.cup)
    face(b,2.58,1.85,1.262,.614,.336,paper,uv.game)
    face(b,2.58,1.592,1.262,.56,.035,ivory)
    face(b,2.51,1.523,1.262,.427,.024,ivory)
    face(b,0,.554,1.301,3.61,.579,paper,uv.ocean)
    b.pop()
  },true)
}

export function court(yard) {
  yard.solid(0,pick*.5,0,16,pick,30,0,true,'paving')
  yard.draw(Infinity,b=>{
    b.push(0,0,0,cross)
    flat(b,0,pick,0,30,16,paper,uv.game)
    b.pop()
  },true)
  ends(yard)
  stands(yard)
  sideline(yard)
  canteen(yard)
  terrace(yard)
}
