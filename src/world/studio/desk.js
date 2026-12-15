import { Matrix4 } from 'three'
import { panel } from './surfaces.js'

const iron = color => ({kind:'iron',color})
const glaze = color => ({kind:'paint',color})
const oil = iron(0x282437), black = iron(0x211a2f), nickel = iron(0xaf9289)
const verdigris = glaze(0x365762), brass = iron(0xc59561), paper = {kind:'paper',color:0xf6d8aa}

function springArm(b, a, z) {
  for (const d of [-1,1]) {
    const lo = [a[0]+d*.018,a[1],a[2]], hi = [z[0]+d*.018,z[1],z[2]]
    b.beam(lo,hi,.013,.017,verdigris,[0,0,1])
  }
  b.rod(a,z,.006,oil)
  for (let i = 0; i < 12; i++) {
    const pt = t => a.map((x,j) => x+t*(z[j]-x))
    b.rod(pt(.041+i*.018),pt(.052+i*.018),.009,nickel,6)
  }
}

function lamp(b) {
  b.push(.22,.859,.222)
  b.rod([0,0,0],[0,.046,0],.086,oil,14,.067)
  b.rod([0,.039,0],[0,.139,0],.035,verdigris,12)
  const hinge = [[0,.141,0],[-.156,.528,.057],[.086,.793,.268]]
  springArm(b,hinge[0],hinge[1])
  springArm(b,hinge[1],hinge[2])
  for (const [x,y,z] of hinge) {
    b.rod([x,y,z-.023],[x,y,z+.026],.039,oil,12)
    b.rod([x,y,z+.014],[x,y,z+.031],.027,verdigris,12)
    b.rod([x,y,z+.021],[x,y,z+.033],.012,brass,6)
  }
  b.line([[-.022,.063,0],[-.093,.012,.023],[-.128,-.064,.051],[-.096,-.223,.053],
    [.021,-.31,.006],[.246,-.341,-.067],[.393,-.301,-.145]], .0065, oil, 6)
  b.box(.396,-.258,-.169,.116,.157,.09,iron(0x806c70))
  b.box(.396,-.284,-.145,.062,.062,.071,oil)
  // A folded green enamel shade. The inner rim catches the bulb's light.
  b.push(new Matrix4().makeRotationZ(.575).setPosition(...hinge[2]))
  const ring = (h0,h1,r,t,c) => b.rod([0,h0,0],[0,h1,0],r,c,18,t)
  ring(.021,.053,.033,.023,oil)
  ring(-.102,-.014,.048,.043,verdigris)
  ring(-.195,-.072,.157,.057,verdigris)
  ring(-.199,-.19,.164,.164,brass)
  ring(-.203,-.197,.147,.147,{kind:'light',color:0xffad51,glow:1.38})
  b.sphere(0,-.208,0,.054,.027,.054,{kind:'light',color:0xffe896,glow:2.36})
  b.pop()
  b.pop()
}

function deck(b,p) {
  b.push(1.458,.86,.347,-.142)
  p.push(1.458,.86,.347,-.142)
  const dial = (x,y,z,r,h,c,n=14) => b.rod([x,y,z],[x,y,z+h],r,c,n)
  b.box(0,.132,0,.479,.244,.167,oil)
  b.box(0,.127,.076,.49,.241,.038,iron(0x5a464e))
  b.box(0,.128,.095,.48,.228,.012,glaze(0xa57352))
  for (const x of [-.148,.148]) {
    b.box(x,.014,0,.093,.028,.158,black)
    dial(x,.114,.101,.087,.01,black,20)
    dial(x,.114,.111,.082,.006,nickel,20)
    dial(x,.114,.117,.078,.005,iron(0x443649),20)
    dial(x,.114,.122,.064,.004,oil,20)
    dial(x,.114,.126,.034,.006,iron(0x514455))
    dial(x,.114,.132,.026,.005,black)
    for (let i = -4; i <= 4; i++) {
      const size = 2*Math.sqrt(.071*.071-(i*.015)**2)
      b.box(x,.114+i*.015,.139,size,.004,.004,iron(0x423342))
    }
    b.box(x,.219,.103,.142,.027,.014,oil)
    for (let i = -5; i <= 5; i++) {
      b.box(x+i*.012,.224,.111,.002,i%3 === 0 ? .016 : .009,.003,brass)
    }
    b.box(x+.016,.219,.111,.004,.021,.004,{kind:'light',color:0xfe5334,glow:1.2})
    b.box(x,.307,-.027,.019,.137,.036,black)
  }
  b.box(0,.372,-.027,.309,.027,.037,black)
  b.box(0,.372,-.027,.213,.033,.043,glaze(0x5f4a46))
  b.box(0,.118,.109,.126,.147,.034,oil)
  b.box(0,.106,.129,.106,.097,.011,nickel)
  b.box(0,.115,.135,.097,.058,.007,iron(0x463147))
  b.box(0,.137,.142,.086,.008,.005,glaze(0xe6a969))
  for (const x of [-.024,.024]) {
    dial(x,.111,.14,.012,.006,glaze(0xe2c6a5))
    dial(x,.111,.146,.006,.004,oil,6)
  }
  for (let i = -2; i <= 2; i++) {
    b.box(i*.021,.21,.111,.017,.032,.025,i < 2 ? nickel : glaze(0xb73937))
  }
  for (const x of [-.206,-.176,.176,.206]) b.rod([x,.255,.024],[x,.277,.024],.012,nickel)
  for (const x of [-.167,-.061,.06,.167]) for (const z of [-.04,.049]) b.box(x,.251,z,.033,.013,.029,oil)
  b.rod([.196,.228,-.054],[.426,.641,-.091],.005,nickel)
  b.rod([.416,.619,-.093],[.517,.811,-.122],.003,nickel)
  b.sphere(.517,.811,-.122,.008,.008,.008,black)
  p.push(new Matrix4().makeRotationZ(.23).setPosition(.19,.058,.144))
  panel(p,'decal',0,0,0,.071,.057)
  p.pop()
  p.pop()
  b.pop()
}

function notebook(b,p) {
  b.push(.839,.861,.507,.111)
  p.push(.839,.861,.507,.111)
  b.box(0,.006,0,.426,.011,.31,oil)
  b.box(.102,.025,0,.203,.034,.294,paper)
  b.box(-.104,.018,0,.198,.022,.296,paper)
  p.push(new Matrix4().makeRotationX(-Math.PI/2).setPosition(.102,.045,0))
  panel(p,'journal',0,0,0,.203,.286)
  p.pop()
  b.box(-.109,.03,.007,.188,.006,.284,{kind:'paper',color:0xffe9c5})
  for (let i = 0; i < 13; i++) {
    b.box(.002,.033,-.132+i*.022,.032,.021,.004,oil)
    b.box(.002,.053,-.132+i*.022,.029,.004,.004,nickel)
  }
  for (let i = 0; i < 4; i++) {
    const c = [0xf06d47,0x159e9d,0x42537d,0x483042][i]
    b.box(-.176+i*.039,.034,-.1,.03,.004,.036,glaze(c),-.085)
  }
  b.line([[-.178,.035,.015],[-.071,.035,.001],[-.126,.035,.029],[-.094,.035,.027],[-.158,.035,.068]],.0016,oil,4)
  b.rod([-.119,.043,-.061],[-.191,.043,.11],.005,glaze(0xf58d3a),6)
  b.rod([-.191,.043,.11],[-.197,.043,.125],.005,oil,6,.0005)
  p.pop()
  b.pop()
}

export function desk(b,p,rand) {
  lamp(b)
  notebook(b,p)
  deck(b,p)
  // The paint cup has left old rings in the top plank.
  b.push(1.169,.86,.561)
  b.rod([0,0,0],[0,.134,0],.046,glaze(0xd9675a),16,.063)
  b.rod([0,.129,0],[0,.138,0],.065,paper,16)
  b.rod([0,.131,0],[0,.139,0],.058,glaze(0x623d3b),16)
  b.line([[.05,.111,0],[.082,.113,0],[.099,.101,0],[.093,.066,0],[.054,.045,0]],.009,glaze(0xdc7360))
  for (const s of [-1,1]) {
    const arc = []
    for (let n = 0; n < 13; n++) {
      const a = .417*n
      arc.push([.051*Math.sin(a)+.027*s, .001, .052*Math.cos(a)+.026*s])
    }
    b.line(arc,.0025,woodStain,4)
  }
  b.pop()
  for (let i = 0; i < 24; i++) {
    const x = .189+rand()*.38
    const color = [0xe4984b,0x934233,0x318989,0xffcd88][i%4]
    const size = rand()*.02
    if (i%3 === 1) b.box(x,.851-size,.74,.013,.021+2*size,.005,glaze(color))
    else b.box(x,.861,.296+rand()*.426,.002+size,.002,.004+size*.53,glaze(color),.72)
  }
}
const woodStain = {kind:'wood',color:0x8f4f40}
