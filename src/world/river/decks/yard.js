import { Matrix4 } from 'three'
import { rng } from '../../batch.js'
import { ink, blue, steel, ivory, brass, red, metal, paint,
         plate, strip, stroke, wire, patch, name, lanes } from './paint.js'
import { hatch, pane, port, vent } from './house.js'
import { bitts, coil, light, tideMarks } from './outfit.js'

const oil=0x343145, zinc=0xc7ac8b
function towingDrum(b,rand,small,band) {
  const paintColor=small?0x476881:0xa24d35
  b.push(-9.5,3.3,0)
  patch(b,0,-1.106,0,1.619,2.449,oil)
  // Lift the axle on triangular bolsters. Short lines on the wire rope
  // place the glints on different facets, keeping a single heavy value.
  for(const s of [-1,1]) {
    const z=2.106*s
    b.box(0,-.996,z,2.266,.231,.432,metal(blue))
    for(const j of [-1,1]) {
      b.beam([j*.847,-.96,z],[j*.222,.142,z],.256,.214,metal(paintColor))
      b.box(j*.918,-.852,z,.112,.099,.12,steel)
    }
    b.push(0,0,1.96*s,s>0?0:Math.PI)
    const p=(i,r,z)=>[r*Math.cos(i*Math.PI/6),r*Math.sin(i*Math.PI/6),z]
    for(let i=0;i<12;i++){
      b.quad(p(i,1.199,0),p(i+1,1.199,0),p(i+1,.939,0),p(i,.939,0),i%4===0?band:paintColor)
      b.quad(p(i,.964,.009),p(i+1,.964,.009),p(i+1,.85,.009),p(i,.85,.009),ink)
      if(i%2===0) {
        const [x,y]=p(i,.68)
        stroke(b,x*.647,y*.647,x*1.472,y*1.472,.036,.153,steel)
        const [u,v]=p(i,1.067)
        plate(b,u,v,.024,.052,.057,ivory)
      }
    }
    b.rod([0,0,.28],[0,0,.382],.335,metal(ink),9)
    b.rod([0,0,.378],[0,0,.414],.196,metal(steel),8)
    b.pop()
  }
  const points=(a,z,r)=>[r*Math.cos(a),r*Math.sin(a),z]
  for(let j=0;j<23;j++){
    const z=-1.542+j*.134
    const k=Math.floor(rand()*9), c=j%3===1?0x895449:0x6b4445
    for(let i=0;i<9;i++) {
      const a=(i+.16)*Math.PI*2/9,q=a+Math.PI*2/9
      const color=i===k?zinc:c
      b.quad(points(a,z,.943),points(q,z+.015,.943),points(q,z+.059,.943),points(a,z+.043,.943),color)
    }
  }
  b.pop()
  b.push(-7.717,2.147,-2.63)
  b.box(0,.47,0,.297,.963,.318,metal(ink))
  b.box(0,1.061,0,.386,.355,.81,paint(paintColor))
  for(const s of [-1,1]){
    wire(b,[0,1.175,.14*s],[-.061,1.394,.146*s],.025,zinc)
    b.rod([-.059,1.372,.146*s],[-.059,1.464,.146*s],.058,s===1?red:ink,5)
  }
  b.pop()
}

function jib(b) {
  for(const s of [-1,1]){
    const p=.266*s
    wire(b,[-8.187,2.53,p],[-10.327,6.34,p],.091,steel)
    wire(b,[-8.187,2.53,p],[-9.196,4.34,p],.134,blue)
    b.rod([-11.845,7.936,.164*s],[-11.845,7.936,.355*s],.267,metal(blue),9)
    wire(b,[-10.157,3.852,.174*s],[-11.758,8.136,.18*s],.036,oil)
    wire(b,[-11.758,8.136,.18*s],[-13.321,8.107,.108*s],.037,oil)
    wire(b,[-13.321,8.107,.108*s],[-13.289,5.37,.055*s],.036,oil)
    b.push(-13.301,5.329,.103*s,s>0?0:Math.PI)
    b.rod([0,0,-.107],[0,0,.038],.189,metal(brass),8)
    b.box(0,-.172,.014,.271,.274,.083,ink)
    b.pop()
  }
  b.rod([-13.268,7.978,-.228],[-13.268,7.978,.228],.218,metal(steel),8)
  wire(b,[-13.28,5.146,0],[-13.29,4.762,0],.067,oil)
  wire(b,[-13.29,4.762,0],[-13.074,4.635,0],.072,steel)
  wire(b,[-13.074,4.635,0],[-12.925,4.875,0],.056,steel)
  wire(b,[-13.07,4.665,0],[-12.675,2.317,0],.025,0xdd9154)
  b.rod([-12.675,2.097,0],[-12.675,2.339,0],.114,metal(blue),7)
  b.box(-12.675,2.318,0,.174,.083,.439,metal(steel))
  for(const s of [-1,1]) {
    const from=[-12.004,7.866,.275*s],to=[-7.29,2.061,.275*s]
    wire(b,from,to,.033,ink)
    b.push(0,0,.275*s,s>0?0:Math.PI)
    for(const i of [0,.47,.94]){
      const x=(-7.27-4.69*(5.184-i)/6.08)*s
      stroke(b,x-.105*s,7.096-i,x+.105*s,7.272-i,.009,.119,ivory)
    }
    b.pop()
  }
}

// The tender has a pair of shorter, salt-stained black stacks.
function funnels(b,small,accent) {
  const rise=small?3.1:4.79, z=small ? .96:2.1
  for(const s of [-1,1]){
    const u=s*z
    patch(b,-3.477,5.315,u,1.36,1.045,oil)
    for(const t of small?[.137,.47]:[.137,.47,.736]) {
      const x=-3.31-1.26*t,y=5.1+t*rise
      wire(b,[x,y,u],[x-.029,y+.098,u],.982-.157*t,t===.137?steel:0x343951,10)
    }
    b.push(-4.74,5.52+rise,u)
    b.push(new Matrix4().makeRotationZ(.278))
    b.rod([0,0,0],[0,.037,0],.787,metal(steel),9)
    b.rod([0,.025,0],[0,.056,0],.708,0x121221,9)
    for (const offset of [-.32,0,.32])strip(b,offset,.072,0,.051,1.017,0x302e42)
    b.pop()
    b.pop()
    // Fold the double chevron over the two facets facing the rail.
    function crest(offset,h) {
      const a=Math.atan2(1.26,rise), r=.94-.16*h/rise
      // Nine radial segments put the outermost vertex at 80 degrees.
      const x=offset+r*Math.cos(4*Math.PI/9)
      const depth=r*Math.sin(4*Math.PI/9)-Math.max(.57735*offset,-.17633*offset)
      return [-3.31-1.26*h/rise+x*Math.cos(a),5.1+h+x*Math.sin(a),u+s*(depth+.018)]
    }
    const y=rise*.37
    for(const side of [-1,1]) {
      const tip=.37*side
      b.quad(crest(tip,y),crest(0,y+.266),crest(0,y+.427),crest(tip,y+.161),small?accent:0xe15a3d)
      b.quad(crest(tip,y-.191),crest(0,y+.075),crest(0,y+.166),crest(tip,y-.1),ivory)
    }
    wire(b,[-2.689,5.288,u+.218*s],[-3.623,4.312+rise,u+.376*s],.044,steel)
  }
}

function end(b,small,front,rand) {
  const tone=small?0x387790:0xcf5140
  const trim=small?0x84d2c8:0xff9b41
  const y=front?3.127:2.227
  b.push(front?6.824:-6.124,y,0,(front?1:-1)*Math.PI/2)
  if(!front){
    hatch(b,-1.66,0,.019,tone,true)
    vent(b,.511,1.627,.027,1.491,.782)
    port(b,2.175,1.649,.024,.447,true)
    light(b,-1.674,2.411,.082)
    plate(b,1.23,2.261,.035,2.752,.248,ink)
    name(b,small?'KIT':'NELL',1.199,2.184,.048,.153,zinc,.21)
    b.box(1.208,.53,.121,2.266,.657,.247,metal(tone))
    for(const i of [0,1,2]) {
      const u=.434+.814*i
      plate(b,u,.535,.251,.723,.567,blue)
      plate(b,u,.535,.264,.627,.471,paint(tone))
      plate(b,u,.605,.279,.224,.06,ink)
    }
    for(const s of [-1,1]) {
      const u=2.88*s
      wire(b,[u,.11,.144],[u,2.819,.144],.072,steel)
      for(const v of [.258,1.914]) b.box(u,v,.093,.198,.107,.168,ink)
    }
  } else {
    for(const s of [-1,1]) {
      port(b,s*1.989,1.163,.069,.48,s>0)
      wire(b,[.68*s,.493,.171],[2.86*s,.493,.171],.041,trim)
      for(const i of [.68,2.86])wire(b,[i*s,.493,.171],[i*s,.493,.011],.047,steel)
      plate(b,s*2.789,.992,.03,.197,1.951,tone)
    }
    b.box(0,1.072,.069,2.422,1.32,.135,metal(blue))
    plate(b,0,1.108,.149,2.244,1.131,ink)
    name(b,small?'KIT':'NELL',0,.932,.169,.414,ivory,.197)
    plate(b,0,.767,.182,1.389,.056,trim)
    light(b,0,1.753,.045)
  }
  tideMarks(b,rand,0,.389,.017,5.812,.524,small?0x6e949d:0xab3d39)
  b.pop()

  b.push(front?5.589:-.669,5.29,0,(front?1:-1)*Math.PI/2)
  plate(b,0,.133,.017,5.291,.177,blue)
  if (front) {
    pane(b,-1.668,.682,.026,1.201,.817,true,1)
    pane(b,-.158,.682,.026,1.241,.817,false,0)
    vent(b,1.485,1.016,.039,.997,.592)
    plate(b,0,1.684,.053,5.312,.079,tone)
  } else {
    vent(b,-1.405,1.034,.048,1.679,.969)
    vent(b,1.405,1.034,.048,1.679,.969)
    wire(b,[-.313,.02,.114],[-.313,1.944,.114],.042,blue)
    wire(b,[.313,.02,.114],[.313,1.944,.114],.042,blue)
    for(let j=0;j<6;j++)wire(b,[-.312,.241+.281*j,.114],[.312,.241+.281*j,.114],.029,blue)
  }
  b.pop()
}

export function workboats(b,index) {
  const small=index===3, rand=rng(3812+index), band=small?0x77cace:0xff8c2f
  const dark=small?0x335169:0x903838
  towingDrum(b,rand,small,band)
  if (small) jib(b)
  else {
    coil(b,-11.732,2.177,-1.12,.641)
    wire(b,[-10.323,3.815,.509],[-12.789,2.485,.697],.074,0xc38156)
    bitts(b,-12.73,2.124,.825,0xa34a3d)
  }
  for (const dir of [false,true])end(b,small,dir,rand)
  funnels(b,small,band)
  lanes(b,rand,-.897,6.803,5.29,0,8.783)
  for(const s of [-1,1]) {
    // A pair of brass towing posts and the painted cheek of the winch.
    b.push(8.923,3.416,s*2.361)
    b.push(new Matrix4().makeRotationZ(.183))
    bitts(b,0,0,0,small?0x547c8e:0xb84d30)
    b.pop()
    b.pop()
    b.push(0,0,s*3.208,s>0?0:Math.PI)
    for (const x of [1.642,4.889])port(b,x*s,4.092,.011,.468,x>3||small)
    plate(b,.421*s,4.693,.013,12.759,.082,dark)
    plate(b,.421*s,4.831,.017,12.758,.031,ivory)
    for(const x of [-4.786,-3.483,-2.213])vent(b,x*s,4.16,.013,.891,.69)
    vent(b,3.243*s,4.049,.026,1.218,.545)
    tideMarks(b,rand,.48,3.467,.023,11.434,.244,small?0x4b8b9a:0xe47945)
    b.pop()
    b.push(0,0,2.93*s,s>0?0:Math.PI)
    for(const x of [1.06,2.67,4.04]) {
      pane(b,x*s,.049+5.99,.012,.813,.813,x===2.67,s===1&&x===2.67?1:0)
    }
    b.pop()
    for (const x of [-10,-7.32,-1.72,1.17,6.86]) {
      const y=x>4?1.68:1.18,deck=x>4?3.13:x>0?2.469:2.218
      const h=5.084*s
      // Tires are tied in pairs to welded tabs, with irregular buffed tread.
      for(const u of [-1,1]) {
        wire(b,[x+.428*u,y+.571,h],[x+.644*u,deck-.028,4.772*s],.046,0x6d5761)
        b.box(x+.64*u,deck-.017,4.743*s,.122,.084,.176,metal(steel))
      }
      for(let j=0;j<4;j++) {
        const a=rand()*Math.PI*2
        const p=(r,t)=>[x+r*Math.cos(a+t),y+r*Math.sin(a+t),h]
        b.tri(p(.57,0),p(.73,.146),p(.72,.425),j===1?0x403848:0x252541)
      }
    }
    wire(b,[7.16,3.26,4.455*s],[10.386,4.175,3.859*s],.086,steel)
    wire(b,[12.047,4.301,3.184*s],[13.589,4.274,1.704*s],.079,steel)
  }
  // The forward deck slopes under a pair of nesting hatches.
  b.push(9.963,3.623,0)
  b.push(new Matrix4().makeRotationZ(.193))
  strip(b,0,.017,0,2.679,3.03,oil)
  for (const s of [-1,1]){
    const x=.648*s
    b.box(x,.097,0,1.18,.183,2.793,metal(small?0x466179:0x7c5050))
    strip(b,x,.196,0,1.029,2.609,metal(small?0x58818a:0x9a6960))
    strip(b,x,.216,0,.28,.48,ink)
    strip(b,x,.227,0,.068,.493,zinc)
    for (let i=0;i<3;i++)strip(b,x+.208*i-.186,.203,1.141,.114,.119,band)
  }
  b.pop()
  b.pop()
}
