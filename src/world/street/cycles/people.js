import {sides,thigh,coat,head,scarf,ponytail,lids,dye,lining,denim,leather,skin,hair,cap,pack,
  ink,dark,iron,chrome,reflective} from './cut.js'

// Each set of nine colours belongs to one rider. A second jacket, complexion
// and enamel on the longer waterfront keep neighbours distinct in silhouette.
function rider(details,first,second){
  const {lean,width}=details
  return {...details,first,second,shoulderX:lean-.218,shoulderY:1.052+Math.sqrt(.48**2-lean**2),shoulder:width}
}
export const riders=[
  rider({basket:'bread',step:true,bar:1.099,reach:.375,width:.175,lean:.218,tail:true,flow:true},
    [0xb74544,0xffb15c,0x41394e,0x693c3a,0xa44f42,0x2a1b28,0x79a6a2,0x4b9993,0xdf8752],
    [0x387472,0xf78659,0x3e3347,0x68394a,0xe68f65,0x3d252c,0xdd9153,0xc17c58,0x576075]),
  rider({rack:'meals',bar:1.056,reach:.448,width:.194,lean:.302,beard:true,smock:true},
    [0x365269,0xa4bd7a,0x343249,0x442e38,0xc27956,0x281a25,0xe04f3c,0x418586,0xd04b37],
    [0x47344d,0xe0b355,0x525066,0x503a44,0x80403e,0x251e2d,0xe7c878,0x6085a6,0xa93246]),
  rider({rack:'post',bar:1.104,reach:.413,width:.202,lean:.244,flow:true,glasses:true},
    [0x384363,0xd88146,0x5a4c50,0xa26749,0xf0ab78,0xa2867b,0xf3d09a,0xffdeaa,0xa16f4d],
    [0x815059,0xeac88a,0x2d364f,0x41273c,0xb5634a,0x2a1e31,0x90b2b8,0x5fa6bb,0x674f5c]),
  rider({bar:.983,reach:.466,width:.165,lean:.344,bottle:true,folio:true},
    [0xa87555,0xeeccac,0x2a334a,0x482f3a,0x794139,0x291d2e,0x364655,0xe8764c,0x375067],
    [0x446979,0xdb9d4a,0x3a283b,0x723d37,0xf5b887,0x592d3b,0xd8ba9f,0xf3be64,0x7e374c]),
  rider({basket:'flowers',step:true,bar:1.126,reach:.369,width:.183,lean:.195,tail:true,glasses:true},
    [0x708569,0xf58b58,0x523346,0x68343c,0xe2966e,0x44242d,0xfed1a6,0x89a1c2,0xb77948],
    [0x974559,0x74b6b7,0x374061,0x452a3c,0x8b443f,0x2e1f2e,0x389394,0xc18650,0x8c513d]),
  rider({rack:'records',step:true,bar:1.077,reach:.392,width:.198,lean:.247,flow:true,beard:true},
    [0x684e71,0xe58352,0x39384a,0x885643,0x81403b,0x221d30,0xcf8d4d,0xc86741,0xa04c50],
    [0xbd7b43,0x99b1b9,0x263756,0x483446,0xcf8155,0x6c3931,0x497786,0xd97c43,0x457172]),
  rider({bar:1.023,reach:.45,width:.177,lean:.317,tail:true,bottle:true,smock:true},
    [0xbf943c,0x446986,0x302c48,0x463242,0xe6a278,0x743b38,0xc0dad6,0x498593,0xb14242],
    [0x467b85,0xfae4c2,0x49384f,0x4c2d33,0x965241,0x302238,0xe97d52,0x893d4b,0x4f5a68])
]

function profile(b,d){
  if(!b.near){
    b.loft(head,skin,5,[[.014,0,.066,.066],[.13,.048,.097,.089],[.224,.03,.117,.1]])
    b.loft(head,cap,6,[[.168,.024,.139,.122,0,.83,.042],[.293,.033,.082,.076]],{top:true})
    if(d.tail)b.tube(ponytail,hair,[-.094,.158,0],[-.164,.057,0],.054,5,.058,9)
    return
  }
  b.loft(head,skin,10,[
    [.008,-.013,.053,.059,0,.74],[.081,.008,.063,.064,0,.72],
    [.072,.096,.051,.051,0,.86],[.12,.06,.094,.083],
    [.167,.047,.103,.094],[.212,.039,.101,.092,0,.75]
  ])
  b.loft(head,hair,8,[
    [.131,-.042,.058,.068,0,.81,.027],[.191,-.006,.107,.099,0,.96,.027],[.234,.022,.108,.087]
  ],{bottom:true})
  if(d.beard)b.loft(head,hair,8,[
    [.054,.081,.057,.047],[.089,.086,.084,.082],[.147,.057,.093,.091,0,.92,-.032]
  ],{bottom:true})
  for(const s of sides){
    const cheek=[.145,.117,.022*s],bridge=[.151,.161,0],nose=[.176,.121,0]
    b.patch(head,skin,[cheek,bridge,nose],null,9,0,s===1 ? .97 : .86)
    b.patch(head,dark,[cheek,[.144,.112,0],nose])
    b.patch(head,hair,[[.151,.17,.019*s],[.149,.163,.018*s],[.116,.171,.068*s],[.132,.179,.052*s]])
    b.patch(lids,ink,[[.15,.149,s*.021],[.142,.143,s*.046],[.122,.154,s*.065],[.143,.157,s*.043]])
    b.patch(lids,0xe4b5a0,[[.147,.146,s*.04],[.138,.146,s*.053],[.132,.152,s*.058],[.144,.152,s*.047]])
    b.patch(lids,ink,[[.149,.145,s*.032],[.145,.145,s*.044],[.143,.154,s*.047],[.149,.154,s*.032]])
    b.patch(head,skin,[[.138,.139,s*.054],[.123,.138,s*.069],[.128,.135,s*.064]],null,9,0,.71)
    if(!d.beard)b.patch(head,0x703043,[[.156,.098,0],[.143,.099,.033*s],[.155,.103,0]])
    else b.patch(head,dark,[[.166,.1,0],[.155,.096,.038*s],[.163,.106,0]])
    if(d.glasses){
      b.patch(head,0x503345,[[.159,.14,.012*s],[.122,.131,.086*s],[.136,.163,.079*s],[.169,.167,.011*s]],null,8)
      b.patch(head,chrome,[[.156,.153,.04*s],[.137,.138,.062*s],[.145,.163,.064*s]],null,8)
      b.tube(head,ink,[.131,.159,.078*s],[.027,.15,.1*s],.004,3)
    }
    b.loft(head,skin,5,[
      [.119,.021,.009,.007,.092*s],[.143,.027,.016,.012,.094*s],[.16,.029,.018,.009,.091*s]
    ])
    // V-shaped webbing under the chin, with an adjuster behind the ear.
    const top=[.09,.213,.111*s],a=[.071,.101,.076*s],low=[.095,.064,.046*s]
    b.tube(head,ink,top,a,.006,3)
    b.tube(head,ink,[-.04,.183,.107*s],a,.006,3)
    b.tube(head,iron,a,low,.006,3)
    b.patch(head,ink,[low,[.089,.062,0],[.099,.065,0],[.107,.069,.043*s]])
    b.patch(head,reflective,[[.043,.128,.104*s],[.055,.144,.097*s],[.053,.125,.102*s]],null,5)
  }
  if(d.tail){
    b.loft(ponytail,hair,7,[
      [.029,-.173,.044,.049],[.097,-.135,.064,.061],[.157,-.089,.048,.049]
    ],{bottom:true,top:true})
    b.tube(head,lining,[-.109,.146,0],[-.09,.167,0],.052,6,.047)
  }
  b.loft(head,ink,10,[[.168,.019,.143,.114,0,.82,.041],[.202,.02,.148,.115,0,.85,.042]],{bottom:true})
  const racing=d.bottle
  b.loft(head,cap,10,[
    [.186,.017,.151,.12,0,.97,.036],[.243,.014,.147,.122,0,1,.026],
    [.284,.013,.103,.095,0,1.05,.011],[.304,.008,.043,.053]
  ],{tex:'lid',k:3,top:true,shape(p,i,u){
    if(racing){p.x-=.055*(1-u)*.5;p.y-=i*.006}
    if(d.beard)p.y+=i*.003
  }})
  if(!racing)b.patch(head,cap,[[.111,.224,-.091],[.203,.217,-.062],[.201,.215,.068],[.112,.221,.093]],null,3)
  else for(const s of sides){
    b.patch(head,lining,[[.152,.237,.031*s],[.123,.271,.034*s],[.131,.266,.018*s],[.158,.235,.016*s]],null,3)
  }
  b.patch(head,reflective,[[-.137,.164,-.031],[-.137,.164,.031],[-.137,.177,.025],[-.137,.177,-.025]],null,5,-1.12)
}

function jacket(b,d){
  const {shoulderX:x,shoulderY:y,width:w}=d
  const hem=d.step ? .924 : .959
  const collar=()=>b.loft(coat,lining,8,[
    [y-.033,x+.025,.114,.135],[y+.011,x+.027,.142,.134,0,1,-.014],
    [y+.066,x+.05,.104,.107,0,1,.016]
  ],{top:true,tex:'wool'})
  if(!b.near){
    b.loft(coat,dye,6,[[hem,-.224,.172,w],[1.154,-.176,.13,w*.86],[y,x,.13,w],[y+.03,x+.032,.096,.087]],{top:true})
    if(d.flow)b.patch(scarf,lining,[[0,.045,0],[-.417,-.041,.051],[-.362,-.106,.058],[0,-.029,0]])
    if(d.smock)b.loft(coat,lining,6,[[y-.161,x-.087,.154,w*1.13],[y-.024,x,.151,w*1.08]])
    if(d.folio)b.tube(coat,pack,[-.265,1.184,0],[-.035,1.473,0],.133,5,.146,9,true)
    collar()
    return
  }
  b.loft(coat,dye,10,[
    [hem,-.226,.171,w*1.08,0,.65,.036],[hem+.032,-.226,.178,w*1.074,0,.96,.036],
    [1.08,-.193,.168,w*1.03,0,.91,.018],[1.104,-.181,.153,w*.964,0,.72,.01],
    [1.12,-.178,.158,w*.978,0,1,.006],[1.204,-.23+d.lean*.439,.141,w*.89,0,.93,-.034],
    [y-.122,x-.058,.158,w*1.03,0,.99,-.055],
    [y-.031,x,.142,w*1.087,0,1.02,-.04],[y+.031,x,.107,.126]
  ],{bottom:true,top:true,tex:'creases',shape(p,i,u,v){
    if(i<2)p.y+=.03*v*v-.01*u*v
    if(i===2)p.x-=.016*v
    if(i===3||i===4)p.y+=.023*v
    if(i===5)p.ao+=.081*u*v
  }})
  const top=y-.072
  if(d.smock)b.loft(coat,lining,10,[
    [y-.186,x-.087,.162,w*1.05,0,1,-.059],[top,x-.025,.166,w*1.1,0,1,-.046],
    [y-.021,x+.006,.143,w*1.088,0,1,-.029]
  ])
  for(const s of sides){
    const z=s*(w+.002)
    b.patch(coat,dark,[[-.294,1.012,z*.962],[-.21,1.08,z],[-.205,1.102,z*.977],[-.299,1.032,z*.969]])
    b.patch(coat,lining,[[-.289,1.026,z*.98],[-.214,1.096,z*.985],[-.263,1.052,z*1.007]])
  }
  const slope=[-.089+d.lean*.439,1.169,0],lapel=[x+.143,y-.072,.001]
  b.tube(coat,dark,lapel,[x+.102,y-.175,0],.007,3)
  b.tube(coat,dark,[x+.102,y-.175,0],slope,.007,3)
  b.tube(coat,dark,slope,[-.021,1.117,.006],.007,3)
  b.tube(coat,dark,[-.021,1.117,.006],[-.047,1.006,.006],.007,3)
  b.tube(coat,chrome,lapel,[x+.136,y-.124,.006],.007,3)
  collar()
  if(d.flow){
    for(const s of sides){
      const p=[0,s*.029,0],q=[-.134,.021+s*.034,.037],r=[-.291,s*.041-.014,.03]
      const tip=[-.388-.036*s,-.049+s*.039,.079]
      const edge=a=>[a[0],a[1]-.041,a[2]-.038]
      b.patch(scarf,lining,[p,q,edge(q),edge(p)],'wool')
      b.patch(scarf,lining,[q,r,edge(r),edge(q)],'wool')
      b.patch(scarf,lining,[r,tip,edge(tip),edge(r)],'wool')
    }
  }
  if(d.folio){
    b.loft(coat,pack,6,[
      [1.148,-.287,.105,.137],[1.264,-.207,.148,.178],[1.451,-.016,.117,.163]
    ],{top:true,bottom:true})
    b.patch(coat,0xffffff,[[-.392,1.193,-.099],[-.392,1.193,.096],[-.134,1.45,.124],[-.134,1.45,-.126]],'canvas')
    b.tube(coat,0xe8cead,[-.261,1.34,.04],[-.034,1.636,.223],.044,7,.041,11,true)
    b.tube(coat,ink,[-.094,1.556,.173],[-.076,1.578,.185],.045,7)
    for(const s of sides){
      b.tube(coat,leather,[-.045,1.434,.124*s],[x+.029,y+.031,.11*s],.026,5)
      b.tube(coat,leather,[x+.029,y+.031,.11*s],[x+.125,y-.107,.113*s],.027,5)
      b.tube(coat,leather,[x+.125,y-.107,.113*s],[-.151,1.156,.155*s],.025,5)
    }
  }
}

function limbs(b,d,s){
  const l=thigh(s),shirt=b.id===5?lining:dye
  if(!b.near){
    for(const part of [l,l+1,l+3,l+4]){
      const leg=part<=l+1
      b.loft(part,leg?denim:shirt,5,[[leg?-.46:-.31,0,.067,.062],[.026,0,leg ? .094 : .077,leg ? .084 : .078]])
    }
    b.loft(l+2,leather,5,[[.008,-.027,.147,.061],[.105,-.073,.094,.063]],{bottom:true,top:true})
    return
  }
  const w=d.width/.189
  b.loft(l,denim,7,[
    [-.494,.001,.056,.055,0,.81],[-.434,.009,.084,.077],[-.356,-.003,.076,.073,0,.88],
    [-.137,.005,.099,w*.076],[.026,.001,.086,.073,0,.74]
  ],{bottom:true,tex:'creases'})
  b.loft(l+1,denim,7,[
    [-.415,-.008,.059,.057],[-.36,-.009,.063,.062,0,.87],[-.212,-.018,.073,.066],
    [-.079,-.004,.067,.068,0,.91],[.019,.004,.076,.074]
  ],{top:true})
  b.loft(l+1,b.id%2?iron:lining,7,[
    [-.425,-.006,.06,.058],[-.381,-.01,.069,.064,0,1,.006]
  ],{bottom:true})
  b.loft(l+2,leather,8,[
    [.022,-.031,.139,.057],[.062,-.046,.137,.064],[.093,-.091,.077,.059],[.138,-.096,.054,.05]
  ],{top:true})
  b.loft(l+2,reflective,8,[[.003,-.031,.134,.056],[.031,-.029,.144,.061]],{bottom:true})
  b.patch(l+2,0xecc192,[[-.116,.063,.063*s],[-.023,.071,.065*s],[-.068,.09,.064*s]])
  for(const [x,y] of [[-.04,.086],[-.019,.078],[.001,.072]]){
    b.patch(l+2,reflective,[[x-.006,y,-.037],[x+.005,y,.033],[x+.012,y-.003,.028],[x,y-.003,-.035]])
  }
  b.loft(l+3,shirt,7,[
    [-.339,0,.054,.049],[-.279,.001,.08,.074,0,.84],[-.236,.007,.071,.073,0,.86],
    [-.218,.01,.081,.078],[-.126,.006,.082,w*.079],
    [.02,.006,.083,w*.082],[.062,.007,.046,.049]
  ],{bottom:true,top:true,tex:'creases'})
  if(d.smock||b.id===0)b.loft(l+3,d.smock?reflective:lining,7,[
    [-.175,.009,.084,w*.086],[-.153,.009,.085,w*.087]
  ],{glow:d.smock?-.56:0})
  b.loft(l+4,shirt,7,[
    [-.276,.002,.048,.051],[-.198,-.002,.062,.064],[-.141,.009,.06,.062,0,.74],
    [-.114,.009,.07,.067,0,.97,-.018],[-.046,.008,.075,.071],[.015,0,.071,.069]
  ],{tex:'creases'})
  b.loft(l+4,lining,7,[[-.278,.003,.047,.048],[-.234,.001,.062,.062]],{bottom:true})
  b.loft(l+4,leather,6,[
    [-.356,-.015,.033,.034],[-.316,.006,.054,.043],[-.274,.002,.04,.039],[-.244,.002,.033,.032]
  ],{bottom:true})
  b.patch(l+4,reflective,[[-.032,-.248,.058*s],[.021,-.248,.054*s],[.013,-.239,.059*s]],null,5,-.66)
}

export function person(b,d){
  jacket(b,d)
  profile(b,d)
  for(const s of sides)limbs(b,d,s)
}
