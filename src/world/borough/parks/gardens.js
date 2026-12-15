import { rng } from '../../batch.js'
import { drain, circular } from './traces.js'
import { ground, pi, turn, tau, iron, brass, patina, steel, stone, timber, warm,
  flat, wall, pole, oval, clump, pave, lawn, bed, understory } from './site.js'
import { bench, board, lamp, sign, fence, bin, bubbler } from './furniture.js'

// The young arbor is still square enough to show the joinery. The older one
// has a grape canopy, copper bowls and several exposed runs of training wire.
function arbor(s,x,z,w,d,mature) {
  const y = mature ? 3.56 : 3.27
  const post = mature ? steel(0x42665f) : timber(0x81503d)
  const beam = mature ? steel(0x697d62) : timber(0xb07746)
  const z1=z-d*.5,z2=z+d*.5
  const n=Math.ceil(d/4.74), count=Math.ceil(d/.713)
  s.solid(x,y,z,w+.66,.286,d+.68)
  s.view(Infinity,b=>{
    for (const side of [-1,1]) b.box(x+side*w*.5,y-.081,z,.226,.328,d+.72,post)
    for(let i=0;i<=n;i++) b.box(x,y+.164,z1+i*d/n,w+.67,.196,.184,beam)
  })
  for (const side of [-1,1]) {
    const u=x+side*w*.5
    // The intermediate uprights share the long planting strip.
    s.block(u,y*.5,z,.419,y,d+.44)
    s.view(125,b=>{
      b.box(u,.241,z,.587,.392,d+.74,stone(0x9a7565))
      flat(b,u,.459,z,.446,d+.67,0x50413f)
      for(let i=0;i<=n;i++) {
        const v=z1+i*d/n
        b.box(u,y*.5,v,.191,y,.197,post)
        b.box(u,y-.373,v,.286,.259,.319,beam)
        b.beam([u,y-1.136,v],[u-side*1.16,y+.082,v],.14,.141,beam)
        if(i<n) b.beam([u,y-1.136,v],[u,y-.12,v+1.05],.141,.145,beam)
        if(i>0) b.beam([u,y-1.136,v],[u,y-.12,v-1.05],.141,.145,beam)
        b.box(u-side*.124,2.415,v,.154,.313,.147,post)
        b.box(u-side*.23,2.415,v,.163,.227,.141,warm)
      }
    })
    s.paint(95,b=>{
      const r=rng(9342+side*52)
      for(let j=0;j<d*1.74;j++) {
        const v=z1+r()*d
        clump(b,u,.427,v,.58,.74+r()*.66,r()<.49?0x869c49:0xb48c45,j%2?'nettle':'aster',r()*tau)
      }
      for(let i=0;i<=n;i++) {
        const v=z1+i*d/n
        for(let j=0;j<5;j++) {
          const h=.667+j*.529
          clump(b,u+.093*Math.sin(h*4),h,v,.424,.91,r()<.52?0x769253:0x69824a,'nettle',r()*tau)
        }
      }
    })
  }
  s.view(70,b=>{
    for(let i=0;i<count;i++) b.box(x,y+.217,z1+(i+.5)*d/count,w+.726,.197,.131,beam)
    for(let i=-1;i<=1;i++) b.box(x+i*w*.283,y+.119,z,.057,.085,d+.77,post)
  })
  // The hanging baskets are suspended beneath the crossbeams. Each foot
  // of the sling is riveted to the lip of the spun copper bowl.
  for(let i=0;i<=n;i++) {
    const u=x+(i%2?1:-1)*w*.283, v=z1+i*d/n, h=y-.818
    if(!mature && i%2)continue
    s.view(85,b=>{
      pole(b,u,v,h,.209,.127,steel(0xb06e46),8,.334)
      pole(b,u,v,h+.194,.059,.358,steel(0xc38a52),8)
      oval(b,u,h+.259,v,.314,.314,0x534031,8)
      for(let j=0;j<3;j++) {
        const a=j*tau/3
        b.rod([u+.331*Math.cos(a),h+.222,v+.331*Math.sin(a)],[u,y+.081,v],.016,steel(iron),4,.016,false)
      }
    })
    s.paint(85,b=>{
      clump(b,u,h+.239,v,.42,.526,0x809047,'aster',i)
      for(let j=0;j<4;j++) {
        const a=j*turn
        clump(b,u+.305*Math.cos(a),h+.289,v+.305*Math.sin(a),.153,-.337-.082*((i+j)%3),0x739759,'nettle',a)
      }
    })
  }
  s.paint(70,b=>{
    const r=rng(499)
    for (let i=0;i<(mature ? 105 : 55);i++) {
      const u=x+(r()-.5)*w, v=z1+(Math.floor(r()*count)+.5)*d/count
      clump(b,u,y+.114,v,.62+r()*.467,.37+r()*.42,i%3===0?0xb18f3f:0x769053,'fern',r()*tau)
      if (i%3===0) clump(b,u,y+.156,v,.32,-.38-r()*.399,0x799b64,'nettle',i*.87)
    }
  })
  for (const v of [z1+.7,z2-.7]) bench(s,x+w*.5-.858,v+Math.sign(z-v)*1.65,-turn,v>z,0x896044)
}

function allotment(s,x,z,kind) {
  const tint=[0x6d9349,0x4d825f,0xa4873e,0x768c4d,0x8a6c65][kind]
  const leaf=['nettle','fern','sedge','wild','aster'][kind]
  const h=[.58,.46,1.24,.76,.69][kind]
  const cedar=timber(0x995f40)
  s.view(125,b=>{
    b.box(x,.174,z,3.62,.276,7.74,0x5d3e35)
    for(const side of [-1,1]) {
      b.box(x+side*1.811,.226,z,.123,.39,8.02,cedar)
      b.box(x,.225,z+side*3.878,3.56,.397,.132,timber(0xbe7e46))
      for(const v of [-3.78,0,3.78]) b.box(x+side*1.72,.278,z+v,.151,.461,.164,timber(0xbc8a54))
    }
  })
  s.view(70,b=>{
    for(let j=-1;j<=1;j++) b.box(x+j*1.08,.326,z,.916,.14,7.26,0x574133)
    b.box(x+1.232,.679,z-3.765,.062,.681,.056,timber(0xc39669))
    b.box(x+1.23,.929,z-3.805,.55,.265,.047,0xe3be78)
    b.push(x+1.23,.919,z-3.834,pi)
    // An enamel swatch matches the crop. The name has worn to short marks.
    wall(b,-.157,.013,0,.119,.147,tint)
    wall(b,-.157,.012,.005,.069,.07,kind===0?0xc44631:0xf6d48a)
    for(let j=0;j<2;j++) wall(b,.07,-.028+j*.075,0,.235-.057*j,.024,0x755039)
    b.pop()
  })
  s.paint(99,b=>{
    const random=rng(431991+Math.floor(x*701+z*183))
    for(let j=0;j<9;j++) for(let i=-1;i<=1;i++) {
      const u=x+i*1.08+(random()-.5)*.218
      const v=z+(j-4)*.842+(random()-.5)*.169
      clump(b,u,.371,v,.594+random()*.237,h*(.78+random()*.449),tint,leaf,random()*tau)
    }
  })
  if(kind===2 || kind===0) {
    s.block(x,1.073,z,1.084,2.06,6.79)
    s.view(125,b=>{
      for(const v of [-3.34,0,3.34]) for (const side of [-1,1]) {
        b.rod([x+side*.685,.379,z+v],[x-side*.082,2.26,z+v],.044,cedar,4)
      }
      b.rod([x,2.065,z-3.674],[x,2.065,z+3.674],.068,timber(0x996842),5)
    })
    s.view(70,b=>{
      const r=rng(5632+Math.floor(x*31+z*991))
      for(let j=-5;j<=5;j++) {
        const v=z+j*.589
        b.rod([x,2.057,v],[x,.319,v],.016,0xe6c18a,3,.016,false)
        if (kind===0) for(let i=0;i<4;i++) {
          if (r()<.19) continue
          const side=(i+j)%2?1:-1, t=.064+r()*.06
          const u=x+side*(.136+r()*.162), w=v+(r()-.5)*.29, h=.753+i*.246+(r()-.5)*.168
          const fruit=[0xd65b34,0xc9422d,0x9f3529,0xd28d42,0xa3a14b][Math.min(4,Math.floor(i*.54+r()*3))]
          b.rod([x,h+.169,v],[u,h+t*.54,w],.018,0x6d843a,3,.012,false)
          b.sphere(u,h,w,t,t*.93,t,fruit,6,3)
          b.tri([u-.066,h+t*.681,w],[u,h+t*.92,w+.044],[u+.066,h+t*.681,w-.021],0x527243)
        }
      }
    })
    s.paint(70,b=>{
      for(let j=-6;j<=6;j++) {
        clump(b,x,.853,z+j*.515,.571,1.201,0x748e4e,'nettle',j*2.4)
      }
    })
  }
}

function tools(s,x,z) {
  s.view(70,b=>{
    const green=steel(0x50837b)
    pole(b,x,z,.045,.37,.178,green,9,.199)
    pole(b,x,z,.405,.044,.209,steel(patina),9)
    b.rod([x+.121,.153,z],[x+.51,.539,z],.068,green,6,.029)
    b.rod([x+.461,.492,z],[x+.558,.594,z],.038,steel(0x879595),8,.092)
    for(let j=0;j<7;j++) {
      const at=a=>[x-.174-.091*Math.sin(a),.232+.128*Math.cos(a),z]
      b.rod(at(j*pi/7),at((j+1)*pi/7),.018,green,4,.018,false)
    }
    b.box(x+.881,.142,z+.176,.501,.164,.38,{kind:'cloth',color:0xd8b978},-.27)
    b.box(x+.891,.273,z+.176,.485,.108,.362,{kind:'cloth',color:0xc49452},.126)
    flat(b,x+.874,.341,z+.18,.255,.172,0x5b7650)
    for(let i=0;i<4;i++) {
      pole(b,x+.189+i*.29,z+.571,.048,.231,.112,0xb25f43,7,.141)
      pole(b,x+.189+i*.29,z+.571,.258,.059,.15,0xd87e56,7)
      oval(b,x+.189+i*.29,.323,z+.571,.117,.117,0x543931,7)
    }
  })
}

function rainBarrel(s,x,z) {
  s.disc(x,z,.447,1.174)
  s.view(125,b=>{
    pole(b,x,z,.067,1.148,.426,steel(0x517f80),10,.465)
    for(const y of [.12,.68,1.18]) pole(b,x,z,y,.07,.481,steel(0x434954),10)
    b.box(x,.381,z+.51,.097,.108,.199,steel(brass))
    b.box(x,.447,z+.587,.157,.037,.058,0xb84737)
  })
  s.view(70,b=>{
    const at = j=>[x+.523+j*.046*Math.cos(j*.466),.096+j*.0008,z+1.394+j*.039*Math.sin(j*.466)]
    for(let j=0;j<38;j++) b.rod(at(j),at(j+1),.033,0x2b5755,4,.033,false)
    b.rod([x,.359,z+.583],at(0),.035,0x2b5755,5)
  })
}

export function allotments(s) {
  pave(s,0x98785b,'lawn')
  understory(s,'wild')
  s.p.mass(40.21,4.44,53.25,19.24,ground+6.67,'mill',0x985841,
    {roof:false,mural:false,shop:false,trim:false,ledge:false})
  // Roof undersides descend to the brickwork inside the gable. A thin
  // second skin extends over the walls, matching the overhang exactly.
  for(const side of [-1,1]) {
    const rise=-side*2.83/6.88
    s.p.solid(46.73+side*3.44,ground+7.965,11.83,15.52,.2,6.88,{yaw:turn,slope:rise})
    s.p.solid(46.73+side*3.25,ground+6.637,11.84,14.79,2.906,6.501,{yaw:turn,slope:rise})
  }
  s.view(Infinity,b=>{
    for(const side of [-1,1]) b.quad([46.73,9.48,4.071],[46.73+side*6.88,6.65,4.071],[46.73+side*6.88,6.65,19.59],[46.73,9.48,19.59],steel(0x487276))
    for(const z of [4.448,19.238]) b.tri([40.219,6.651,z],[53.251,6.651,z],[46.73,9.48,z],timber(0x935a42))
  })
  s.view(125,b=>{
    for(let j=-10;j<=10;j++) {
      const u=46.73+j*.65, y=9.48-Math.abs(j)*.268
      b.box(u,y+.02,11.83,.083,.095,15.508,steel(0x789182))
    }
    for(const v of [4.083,19.582]) for (const side of [-1,1]) {
      b.beam([46.73,9.48,v],[46.73+side*6.88,6.65,v],.168,.191,steel(0x9c8066))
    }
    b.box(46.78,1.728,19.332,3.492,3.46,.25,timber(0x435652))
    for(const u of [-1,1]) {
      b.box(46.78+u*1.652,1.725,19.488,.1,3.41,.088,0xc79b62)
      b.box(46.78+u*.803,2.255,19.482,1.172,1.396,.066,{kind:'glass',color:0x79949b})
      b.box(46.78+u*.268,1.309,19.542,.069,.443,.068,steel(brass))
    }
    b.box(46.78,3.715,19.915,5.435,.127,1.557,steel(0x3d6b60))
  })
  sign(s,46.78,5.225,19.461,0,6.273,1.481,'garden')
  s.zone('yard')
  // Lead the runoff from the two eaves to the collecting barrels.
  s.view(85,b=>{
    for(const side of [-1,1]) {
      const u=46.73+side*6.667, v=side===1?52.1:41.33
      b.box(u,6.623,11.84,.287,.171,15.615,steel(0x426364))
      b.rod([u,6.624,19.481],[u,1.88,19.481],.082,steel(patina),6)
      b.rod([u,1.88,19.481],[v,1.37,20.109],.081,steel(patina),6)
      pole(b,v,20.109,1.174,.215,.084,steel(patina),6)
    }
  })
  rainBarrel(s,41.33,20.12)
  rainBarrel(s,52.1,20.17)
  for(const [i,x] of [10.42,16.37,25.16,31.15].entries()) for (let j=0;j<3;j++) {
    s.zone(x>20?'east':'west')
    allotment(s,x,12+j*11.9,[[1,0,4],[2,1,3],[0,4,1],[3,2,0]][i][j])
  }
  s.zone('arbor')
  arbor(s,43.03,36.37,8.154,14.694,false)
  s.zone('yard')
  for(const [x,z] of [[14.74,16.81],[26.49,28.77],[7.12,36.5],[38.76,20.74]]) tools(s,x,z)
  for(const x of [34.51,52.11]) lamp(s,x,43.41)
  lamp(s,18.77,42.13)
  board(s,16.38,43.79,0,'garden')
  fence(s,1.48,2.35,1.48,49.85,.788)
  fence(s,4.12,1,17.98,1,.79)
  fence(s,24.12,1,38.82,1,.79)
  bench(s,11.88,44.61,pi,true)
  bed(s,3.85,30.81,2.842,4.871,0x858944,'wild',1.39)
  s.walk([[20.8,5.35],[20.8,45.76],[36.8,45.76],[36.8,15.29],[36.8,5.35]],2)
  s.talk(45.85,24.29,turn)
  s.person(13.54,27.34,-turn)
}

const leafMetal=steel(0x417775)
function foldedRoof(s) {
  const x=30.46
  const z1=25.86,z2=50.66
  s.p.mass(17.62,z1,43.3,z2,ground+11.816,'glass',0x427477,
    {trim:false,mural:false,shop:false,roof:false,ledge:false,accent:0xb78c69})
  for(const side of [-1,1]) {
    const slope=side*3.98/13.681
    s.p.solid(x+side*6.8405,ground+13.98,38.26,26.58,.24,13.681,{yaw:turn,slope})
    for(let i=0;i<3;i++) {
      const u=(i+.5)*4.28
      const top=12.11+u*Math.abs(slope)-.04
      const depth=top-11.104
      s.p.solid(x+side*u,ground+top-depth*.5,38.26,24.8,depth,4.28,{yaw:turn,slope})
    }
    s.view(Infinity,b=>{
      const u=x+side*13.681
      b.quad([x,12.11,z1-.89],[u,16.09,z1-.89],[u,16.09,z2+.89],[x,12.11,z2+.89],{kind:'glass',color:0x4c8e9b})
      b.box(u,15.995,38.26,.441,.624,26.84,leafMetal)
      for(const v of [z1,z2]) {
        b.tri([x,11.78,v],[x+side*12.861,11.78,v],[x+side*12.861,15.796,v],steel(0x568991))
      }
      b.box(x+side*12.829,13.636,38.26,.213,3.933,24.85,steel(0x507f84))
      b.box(x+side*12.894,5.851,25.79,.43,11.745,.526,leafMetal)
    })
    s.view(125,b=>{
      for(let j=0;j<9;j++) {
        const v=z1+3.097*j
        b.beam([x,12.118,v],[x+side*13.733,16.123,v],.183,.168,leafMetal)
        b.box(x+side*12.961,6.583,v,.327,13.35,.18,leafMetal)
        b.beam([x+side*12.82,12.4,v],[x+side*13.72,15.84,v],.123,.123,steel(0x997c5a))
      }
      for(let i=0;i<9;i++) {
        const u=x+i*1.499*side, h=12.119+i*.436
        b.box(u,h,38.26,.085,.164,26.535,steel(0x60888b))
        for(const v of [z1-.19,z2+.19]) b.box(u,(h+11.64)*.5,v,.076,h-11.57,.103,leafMetal)
      }
      for(const v of [z1-.73,z2+.73]) b.beam([x,12.021,v],[x+side*13.724,16.07,v],.248,.241,steel(0xcd9d67))
      for(const v of [z1-.136,z2+.136]) {
        b.box(x+side*6.34,11.808,v,12.8,.442,.35,leafMetal)
        b.box(x+side*6.337,11.61,v,12.801,.092,.42,steel(brass))
      }
      const u=x+side*3.415
      b.box(u,2.54,z1-.201,.417,5.179,.413,steel(0x426360))
      b.box(x+side*1.673,2.408,z1-.13,3.06,4.772,.093,{kind:'glass',color:0x65939b})
      b.box(x+side*.537,1.612,z1-.256,.091,1.561,.125,steel(0xcba765))
      b.beam([u,2.79,z1-.24],[u,5.15,z1-2.94],.144,.123,steel(0x56817d))
    })
  }
  s.view(95,b=>{
    const frame=steel(0x365956)
    for(const side of [-1,1]) {
      const u=x+side*1.673, z=z1-.238
      for(const v of [-1.479,0,1.479]) b.box(u+v,2.54,z,.081,4.955,.092,frame)
      for(const h of [.438,1.279,3.866,4.73]) b.box(u,h,z,3.032,.089,.124,frame)
      b.box(u,.26,z-.028,2.912,.379,.111,steel(0xa57a54))
      b.box(u,1.227,z-.094,2.865,.052,.088,steel(0xd5a260))
      b.box(x+side*.537,1.586,z-.137,.089,1.344,.099,steel(brass))
      const flank=x+side*4.678
      b.box(flank,2.473,z-.057,1.873,4.938,.136,frame)
      b.box(flank,2.568,z-.144,1.674,4.647,.089,steel(0x4b776a))
      b.box(flank,2.579,z-.206,1.534,4.479,.039,steel(0x285051))
      for (let j=-2;j<=2;j++) b.box(flank+j*.22,1.239,z-.246,.045,1.407,.051,steel(0xc9a460))
      b.box(flank,4.148,z-.249,.281,.607,.189,warm)
    }
    for(let j=-3;j<=3;j++) b.box(x+j*1.794,5.063,z1-1.884,.092,.113,3.711,frame)
  })
  s.paint(95,b=>{
    for(const side of [-1,1]) {
      b.push(x+side*4.678,2.779,z1-.507,pi)
      wall(b,0,0,0,1.292,1.292,0xebb876,'rose')
      b.pop()
    }
  })
  s.view(240,b=>{
    b.box(x,5.214,z1-1.885,11.933,.228,3.874,leafMetal)
    b.box(x,5.328,z1-3.706,12.114,.27,.264,steel(0xc19b5d))
    b.box(x,5.04,z1-3.706,11.516,.101,.112,warm)
  })
  sign(s,x,7.985,z1-.318,pi,9.931,2.284,'glass',true)
}

function orchid(s,x,z,angle,tint) {
  s.disc(x,z,.806,1.166)
  s.contact(x,z,1.53,1.35,0,z<19?.107:.03)
  s.view(125,b=>{
    pole(b,x,z,.044,.266,.722,stone(0xcc9964),9,.739)
    pole(b,x,z,.302,.778,.611,stone(0xa95e40),9,.819)
    pole(b,x,z,1.027,.137,.866,stone(0xcc8054),9,.832)
    oval(b,x,1.173,z,.772,.772,0x51383b,10)
  })
  s.paint(125,b=>{
    for(let i=0;i<5;i++) {
      const a=angle+i*tau/5
      clump(b,x+.326*Math.sin(a),1.132,z+.326*Math.cos(a),.706,.893+(i%3)*.567,tint,i%2===0?'aster':'fern',a)
    }
  })
  s.view(70,b=>{
    for(let i=0;i<6;i++) {
      const a=angle+i*tau/6
      b.push(x,1.146,z,a)
      const h=1.869+(i%3)*.424
      b.rod([0,0,.177],[0,h*.658,.41],.028,0x54754a,4,.024,false)
      b.rod([0,h*.658,.41],[0,h,.87],.024,0x54754a,4,.021,false)
      for(const side of [-1,1]) {
        const t=h*(side===-1?.46:.597)
        b.quad([0,t,.321],[.234*side,t+.217,.494],[.531*side,t+.571,.655],[.178*side,t+.322,.247],0x71874b)
      }
      const petals=i%2?[0xe5967a,0xb75252]:[0xefbd60,0xd77b34]
      for(let j=0;j<6;j++) {
        const a=(j+.43)*tau/6, dx=Math.cos(a), dy=Math.sin(a)
        const end=j===1?.352:.287
        b.quad([0,h,.854],[dx*.18-dy*.115,h+dy*.18+dx*.115,.913],
          [dx*end,h+dy*end,1.008],[dx*.18+dy*.115,h+dy*.18-dx*.115,.948],petals[j%2])
      }
      b.rod([0,h,.857],[0,h,.986],.085,0xffd777,5,.04)
      b.pop()
    }
  })
}

export function winterGarden(s) {
  pave(s,0xb19275)
  understory(s)
  foldedRoof(s)
  s.zone('alley')
  drain(s,26.448,21.77)
  drain(s,34.462,21.77)
  circular(s,17.568,18.934,.727)
  s.zone('arbor')
  arbor(s,8.4,25.49,8.017,17.721,true)
  s.zone()
  lawn(s,15.8,7.55,26.47,17.65,0x849054)
  lawn(s,34.47,7.55,45.15,17.65,0x849054)
  for(const side of [-1,1]) {
    const x=30.46+side*9.85
    bed(s,x,12.721,5.842,5.968,side===1?0x669558:0x839452,side>0?'aster':'wild',1.12)
    for (const z of [8.946,16.47,20.68]) orchid(s,30.46+side*5.325,z,z*.2,0x729658)
    bench(s,x,19.38,pi,side<0,0x8f6240)
    lamp(s,x+side*4.43,21.23,'deco')
    lamp(s,30.46+side*3.3,3.34,'deco')
    s.view(125,b=>{
      flat(b,30.46+side*2.911,.059,12.214,.185,23.679,steel(0x628076))
      for(let j=0;j<9;j++) flat(b,30.46+side*2.628,.064,1.332+j*2.555,.591,.18,steel(brass))
    })
  }
  board(s,15.49,19.96,turn)
  bin(s,15.471,32.527)
  bubbler(s,15.28,29.378)
  s.walk([[14.26,6.91],[14.26,23.36],[46.57,23.36],[46.57,6.91],[29.64,6.91]],3)
  s.talk(30,17.694,turn)
  s.person(24.16,24.81,1.97)
}
