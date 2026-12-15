import { aged, bolt, cedar, ink, iron, wood, zinc } from './timber.js'

// A racing basket fits under the trap. Two leather straps cinch the lid shut.
function carrier(t,ctx) {
  const { b,push,pop,plank,pick } = t
  const x = -8.928, z = 20.347
  push(x,0,z,-.142)
  const cane = [0xb2855b,0x946347,0xa77856,0x886454]
  b.box(0,.248,0,.937,.399,.508,wood(0x332533,.6))
  for (const h of [.036,.402,.464]) {
    b.box(0,h,0,1.016,.058,.588,wood(pick(cedar)))
  }
  for (let i=0; i<5; i++) {
    plank(0,.499,.116*(i-2),.962,.025,.108,cane,true)
  }
  for (const s of [-1,1]) {
    for (const d of [-1,1]) b.box(.471*s,.263,.27*d,.053,.489,.053,wood(pick(aged)))
    for (let j=-9; j<=9; j++) {
      b.box(j*.047,.222,.263*s,.027,.344,.019,wood(pick(cane)))
    }
    for (let j=-4; j<=4; j++) {
      b.box(.483*s,.226,j*.051,.024,.338,.03,wood(pick(cane)))
    }
    for (const y of [.092,.125,.321,.353]) {
      b.box(0,y,.281*s,.996,.023,.024,wood(pick(cane)))
      b.box(.493*s,y,0,.026,.023,.582,wood(pick(cane)))
    }
    const a = s*.312
    const strap = wood(0x5b3a37)
    b.box(a,.265,-.302,.053,.49,.021,strap)
    b.box(a,.518,0,.053,.016,.638,strap)
    b.box(a,.265,.302,.053,.49,.021,strap)
    b.box(a,.321,-.318,.084,.078,.018,bolt)
    b.box(a,.321,-.329,.053,.043,.013,strap)
    b.box(a,.194,-.322,.043,.128,.022,strap)
    for (const y of [.161,.185,.201]) b.box(a,y,-.336,.012,.011,.009,ink)
    b.box(s*.135,.53,0,.061,.023,.089,zinc(0x906654))
  }
  b.line([[-.134,.53,0],[-.071,.602,0],[.088,.604,0],[.137,.53,0]],.021,wood(0x67403c),6)
  pop()
  ctx.box(x,.263,z,1.019,.526,.622)
  ctx.contact(x,0,z,.831,.483,.67,-.142)
}

function light(t) {
  const { b,push,pop } = t
  push(-12.427,2.525,20.598)
  const shade = iron(0x27565b), brass = zinc(0xb28261)
  b.rod([0,0,.111],[0,0,-.041],.079,ink,9,.093)
  b.line([[0,0,.03],[0,.077,-.099],[0,.107,-.237],[0,.081,-.35],[0,.017,-.397],[0,-.074,-.397]],.018,iron(0x44323e))
  b.rod([0,-.098,-.397],[0,-.037,-.397],.051,brass,8,.041)
  b.rod([0,-.21,-.397],[0,-.091,-.397],.201,shade,12,.061,false)
  b.rod([0,-.227,-.397],[0,-.206,-.397],.214,ink,12,.203,false)
  b.rod([0,-.238,-.397],[0,-.227,-.397],.214,brass,12,.214,false)
  b.rod([0,-.229,-.397],[0,-.219,-.397],.199,
        {color:0xffaa5b,kind:'paint',glow:-.74},12)
  b.sphere(0,-.261,-.397,.072,.086,.072,{color:0xffbb6b,kind:'light',glow:-1.74},10,7)
  for (let i=0; i<4; i++) {
    const a = i*Math.PI/2+.53
    const point = (r,y) => [r*Math.cos(a),y,-.397+r*Math.sin(a)]
    b.line([point(.116,-.23),point(.09,-.339),point(0,-.365)],.006,iron(0x744543),4)
  }
  // Conduit sagging between the two brackets.
  b.line([[.035,.044,.058],[.374,.013,.034],[.644,-.019,.051],[.74,-.012,.062]],.011,ink,5)
  b.box(.775,-.003,.141,.132,.146,.178,iron(0x47343a))
  b.box(.775,-.003,.047,.155,.161,.027,zinc(0x765856))
  for (const x of [.723,.827]) b.box(x,.046,.028,.016,.015,.014,bolt)
  b.box(.393,.022,.062,.021,.061,.089,zinc(0x86684d))
  pop()
}

export function equipment(t,ctx) {
  carrier(t,ctx)
  light(t)
  ctx.light(-12.427,2.204,19.969,2.74,0xff9a4e,.845)
}
