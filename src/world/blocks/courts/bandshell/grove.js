import {label} from '../../herald/stone.js'
import {face,panel,lightbox,leader,cellar,meter,cable,ground,drain,repair,shutter,diamond,
  stone,iron,ink,coal,brass,gilt,patina,nickel,ivory,plum,lamp,amber,ice,pair} from './common.js'

// The old Iris. Opal glass folded like the leaves of a fan, illuminated
// jambs and a pair of swing doors with worn brass kicking plates.
function iris({b,light},x) {
  const scarlet=lamp(0xff5533,1.34)
  panel(b,x,0,.102,4.49,3.467,coal)
  for(const k of pair) {
    const u=x+k*.538
    face(b,u,.068,.115,1.025,2.374,plum)
    face(b,u,.235,.12,.874,2.098,ink)
    face(b,u,.262,.125,.798,.634,plum)
    face(b,u,.073,.129,.914,.145,brass)
    face(b,u,1.04,.127,.788,1.232,lamp(0xdc8553,.647))
    for(let j=-1;j<=1;j++)face(b,u+j*.208,1.04,.134,.033,1.226,coal)
    for(const y of [1.27,2.07])face(b,u,y,.14,.79,.042,coal)
    b.box(u-.362*k,1.122,.171,.051,.535,.107,gilt)
    const a=x+k*1.33
    panel(b,a,0,.17,.41,2.49,patina)
    for(let j=-1;j<=1;j++)face(b,a+.103*j,.384,.175,.038,2.027,brass)
    panel(b,a,.098,.203,.49,.25,brass)
    for(let j=0;j<3;j++) {
      const v=x+k*(1.71+j*.252),h=3.79-j*.223
      panel(b,v,0,.155,.243,h,plum)
      face(b,v,.394,.16,.148,h-1.132,j===0?scarlet:brass)
      face(b,v,.68,.168,.08,h-1.624,j===1?amber:ivory)
      diamond(b,v,h-.427,.179,.087,.178,gilt)
    }
    ground(b,x+k*1.21,1.207,.079,2.123,brass,.017)
  }
  panel(b,x,2.466,.176,3.053,.529,plum)
  label(b,'IRIS',x,2.566,.181,1.394,.318,amber)
  for(const k of pair)for(let j=-1;j<=1;j++)face(b,x+k*1.15,2.711+j*.102,.182,.566-.123*Math.abs(j),.036,gilt)
  const ray=(i,r)=>[x+1.784*Math.cos(i*Math.PI/16)*r,3.014+1.11*Math.sin(i*Math.PI/16)*r,.181]
  for(let i=0;i<16;i++) {
    b.tri([x,3.014,.181],ray(i,1),ray(i+1,1),i%2?amber:plum)
    b.quad(ray(i,1),ray(i,1.068),ray(i+1,1.068),ray(i+1,1),brass)
  }
  b.rod([x,3.102,.188],[x,3.102,.207],.257,gilt,12)
  b.rod([x,3.102,.205],[x,3.102,.217],.18,scarlet,12)
  for(const y of [2.449,2.986])panel(b,x,y,.221,3.257,.062,brass)
  ground(b,x,1.187,2.346,2.083,stone(0x814249),.014)
  for(let j=-2;j<=2;j++)ground(b,x+j*.456,2.223,.287,.107,ivory,.018)
  light(x,2.61,1.21,6.2,0xff713c,1.81)
}

// A row of portholes under the laundry counter, soap and towels on
// the illuminated shelf. One unit is dark, its price card taped over.
function laundry(s,x) {
  const {b,tile}=s
  panel(b,x,.043,.084,5.733,3.268,ink)
  tile('signs',15,x,2.664,.108,5.507,.586,.59)
  tile('doors',6,x+2.017,.061,.113,1.366,2.539,.217)
  face(b,x-.699,.184,.096,3.824,2.411,patina)
  face(b,x-.699,1.329,.102,3.76,1.196,lamp(0x83bbb3,.53))
  for(let j=0;j<4;j++) {
    const u=x-2.101+.941*j
    face(b,u,.237,.12,.883,1.022,stone(0xb4c8bb))
    face(b,u,1.04,.125,.84,.164,ink)
    face(b,u+.22,1.088,.13,.209,.063,j===1?plum:amber)
    b.rod([u,.651,.129],[u,.651,.162],.365,nickel,12,.337)
    b.rod([u,.651,.167],[u,.651,.172],.284,coal,12)
    if(j===1)face(b,u,.476,.18,.33,.387,ivory)
    else {
      b.tri([u-.235,.71,.178],[u-.033,.432,.178],[u+.216,.537,.178],j===2?plum:patina)
      b.tri([u-.216,.726,.178],[u+.051,.886,.178],[u-.134,.838,.178],ice)
    }
    for(let k=0;k<=j;k++)face(b,u,1.347+k*.098,.126,.71-k*.055,.088,k===1?patina:ivory)
    panel(b,u-.463,.178,.145,.053,2.415,ink)
  }
  panel(b,x-.699,1.28,.204,3.92,.081,nickel)
  panel(b,x-.699,.128,.165,3.95,.107,coal)
  lightbox(s,x-.699,2.51,3.874,ice,0x48f6ec)
}

function hotel(s) {
  const {b,tile,w,light}=s
  panel(b,0,3.927,.127,w-.36,.116,ink)
  panel(b,0,4.031,.165,w-.35,.096,brass)
  panel(b,-2.21,0,.097,3.302,3.413,plum)
  tile('signs',9,-2.21,2.724,.113,3.212,.541,.613)
  tile('doors',3,-2.21,.041,.112,1.802,2.61,.441)
  for(const k of pair) {
    panel(b,-2.21+1.12*k,0,.166,.26,2.68,ink)
    face(b,-2.21+1.12*k,.848,.176,.131,1.422,amber)
    for(const j of [0,1])cellar(s,-2.21+k*(3.34+j*2.273),.633,1.8,j)
  }
  cable(b,3.518,3.813,9.61,.863)
  leader(b,2.24,4.033)
  light(-2.21,1.99,1.194,4.738,0xffbc51,1.227)
  meter(b,5.39)
  for(const k of pair) {
    ground(b,-2.21+1.054*k,1.11,.132,1.887,brass,.013)
    for(let i=0;i<8;i++)ground(b,-2.21+k*(1.762+i*.643),1.042,.594,1.43,
      stone((i+k)%2?0x544254:0x76616a),.012)
  }
  drain(b,2.24,.664,1.07)
  repair(b,2.171,3.378,5.173,1.02,721)
}

function flour(s) {
  const {b,w,tile}=s
  shutter(s,7.32,4.086,1,patina)
  panel(b,7.32,3.462,.099,4.066,.828,patina)
  for(const k of pair)for(let j=-1;j<=1;j++)
    face(b,7.32+k*1.291,3.834+j*.168,.112,1.098,.072,brass)
  // Ears of wheat on the lift housing, and the old numbering above.
  for(let i=0;i<3;i++) {
    const u=7.32+(i-1)*.235
    face(b,u,3.538,.117,.035,.672,gilt)
    for(let j=0;j<4;j++)for(const k of pair)
      diamond(b,u+k*.056,3.675+j*.127,.124,.048,.062,gilt)
  }
  tile('cards',2,4.472,1.49,.042,.537,.942,.136)
  for(const x of [-9.547,-4.375,.841]) {
    panel(b,x,1.394,.068,3.284,1.587,iron(0x58464c))
    tile('sashes',x<0?0:1,x,1.45,.079,3.129,1.48,x<0?.187:.596)
    for(let i=-2;i<=2;i++) face(b,x+.571*i,1.383,.085,.062,1.599,ink)
    panel(b,x,1.331,.126,3.392,.084,nickel)
  }
  cable(b,-4.493,4.711,15.876,1.143)
  meter(b,10.475)
  leader(b,11.64,21.58,iron(0x7a544a))
  lightbox(s,7.32,3.17,1.98,amber,0xffa45c,6.18)
  // Little flour spills, dragged away by the wheels of the hand truck.
  for(let i=0;i<2;i++) {
    const x=7.32+(i?1:-1)*.553
    for(let j=0;j<4;j++)
      ground(b,x+.023*j,.326+j*.619,.147-.013*j,.431,stone(j%3===0?0xa5988f:0x80767b),.014)
  }
  drain(b,4.71,1.46,1.12)
}

// Parallel barrow tracks, much more worn under the laundry windows.
export function grove(wall) {
  wall('Outpost','+z',s=>{
    iris(s,10.322)
    const {b}=s
    for(let j=0;j<4;j++) {
      const x=-11.784+j*4.307
      cellar(s,x,.657,2.811,j===2?1:3)
      panel(b,x,1.715,.134,3.04,.19,ivory)
      panel(b,x,2.031,.056,2.92,1.59,stone(0x8c6864))
      for(let i=0;i<7;i++)face(b,x,2.105+.207*i,.076,2.739,.117,ink)
    }
    leader(b,-5.711,4.34)
    for(let i=0;i<4;i++) {
      const u=4.2+.786*i
      face(b,u,.297,.079,.632,3.48,ink)
      face(b,u,.564,.082,.498,2.996,patina)
      diamond(b,u,2.577,.089,.224,.882,i%2?brass:nickel)
    }
    drain(b,-5.59,.643,2.118)
  })
  wall('Outpost','+x',s=>{
    const {b,tile}=s
    for(let i=0;i<5;i++) {
      const x=3.763*(i-2)
      if(i===2) {
        tile('doors',7,x,.039,.059,1.639,2.51,.213)
        panel(b,x,2.564,.128,1.836,.203,ink)
        face(b,x,2.551,.135,1.437,.064,amber)
        s.light(x,2.478,.648,4.253,0xffaa63,.895)
      } else {
        panel(b,x,.67,.066,2.825,1.701,ink)
        for(let j=0;j<8;j++)face(b,x,.762+.196*j,.074,2.647,.129,iron(0x736470))
        panel(b,x,2.399,.119,2.939,.082,ivory)
      }
      ground(b,x+1.383,.925,.034,1.543,ink,.011)
    }
    drain(b,-3.712,.586,1.041)
  })
  wall('Grove hotel','+x',s=>{
    const {b,w,tile}=s
    laundry(s,1.16)
    meter(b,-2.341)
    cable(b,-8.362,4.136,9.961,.713)
    leader(b,-3.114,4.35)
    leader(b,8.542,4.35,iron(0x8b584d))
    for(const x of [-11.841,-8.52,-5.276,6.306,10.287,12.514]) {
      cellar(s,x,.5,1.76,x>6?0:1)
      panel(b,x,2.11,.107,1.926,1.052,ink)
      for(let j=0;j<5;j++)face(b,x,2.166+j*.201,.123,1.752,.124,iron(0x63636a))
    }
    tile('cards',3,-7.031,1.396,.041,.486,.789)
    for(const k of pair) {
      for(let j=0;j<14;j++)ground(b,j*2-13,2.58+.981*k,1.779,.119,stone(0x63565d),.012)
    }
    // Pale diagonal hatch in front of the laundry entrance.
    for(let j=0;j<8;j++) {
      const x=-2.275+.624*j
      b.quad([x,.016,1.37],[x+.104,.016,1.37],[x+.552,.016,.572],[x+.448,.016,.572],stone(0xa4876e))
    }
    drain(b,-3.114,.724,1.93)
    drain(b,8.47,.67,.994)
    repair(b,-6.639,3.71,4.616,1.33,241)
    for(let i=0;i<7;i++) {
      const x=-12.761+4.283*i
      ground(b,x,2.562,.026,4.201,ink,.014)
    }
  })
  wall('Grove hotel','-z',hotel)
  wall('Flour','-x',flour)
  wall('Flour','+z',s=>{
    const {b,tile,top}=s
    for(let j=0;j<5;j++) {
      const x=(j-2)*4.96
      if(j===1||j===3)shutter(s,x,3.933,j===1?2:4,iron(0x4c5063))
      else cellar(s,x,1.65,2.993,j%3)
    }
    tile('cards',2,2.359,1.289,.075,.493,.899)
    leader(b,-2.44,top-.34)
    meter(b,8.103)
    drain(b,-2.44,.67,1.389)
    repair(b,3.279,1.646,8.313,1.559,323)
  })
}
