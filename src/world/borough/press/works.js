import { word } from './type.js'
import { door } from './courts.js'
import { bays } from '../fronts.js'
import { stroke, ring, site, art, both, pi, light, copper, dark, ink, gilding, bronze, pillar, lathe, panel, around } from './site.js'
import { parcelBridge, fins } from './slabs.js'
import { alley } from './lanes.js'
import { flue, lights } from './ridges.js'

const brick = 0x934c43, sand = 0xca966f, accent = 0x39525a
const office = {trim:false, mural:false, roof:false, accent}

export function exchange(p) {
  const q = site(p), { build } = q
  const head = build(0,0,34,26,58,'deco',sand,{accent,roof:false,mural:false})
  const main = build(1.3,1.3,32.7,24.7,129,'deco',sand,{...office,base:58,cut:3.9})
  const lantern = build(3.7,3.1,30.3,22.9,169,'deco',sand,{...office,base:129,cut:3.1})
  build(5.82,4.68,28.18,21.32,183,'deco',sand,{...office,base:169,cut:2.61})
  masthead(q,head)
  folio(q,17,13,183)
  fins(q,main,0xecbd86,2,.67)
  fins(q,lantern,0xdab384,2,.51)
  const press = build(0,26,34,54,24,'mill',brick,{accent,trim:false})
  press.rows = 9
  art(press,q.side(press,-1,0),'tidings')
  build(39,0,56,27,71,'suite',0x9e7160,{accent})
  build(39,27,56,54,32,'stack',0x703b42,{accent})
  parcelBridge(q,20,54,74,5.8,10.83,accent,5.18)
}

export function printing(p) {
  const q = site(p), { build } = q
  const receiving = build(0,0,31,31,37,'mill',brick,{accent,trim:false,mural:false})
  receiving.rows = 12
  const floor = build(0,31,31,54,14,'mill',brick,{accent})
  pressRoom(q,receiving)
  lights(q,floor,.84,31.68,30.16,53.13,3)
  const end = build(36,0,56,25,17,'mill',0x8a5648,{accent,trim:false})
  art(end,q.side(end,1,0),'press')
  const boiler = build(36,25,56,54,41,'mill',0x703b3a,{accent})
  flue(q,boiler,42,47,23,brick)
  flue(q,boiler,49,47,18,brick)
}

export function relay(p) {
  const q = site(p), { build } = q
  const color = 0xa46559, edge = 0x547879
  build(0,0,56,38,42,'deco',color,{accent:edge,roof:false,cut:5.67,mural:false})
  const tower = build(8,2,48,35,118,'deco',color,{...office,base:42,cut:8.32})
  const middle = build(13,6,43,31,154,'deco',color,{...office,base:118,cut:5.64})
  const crown = build(17,8,39,29,177,'deco',color,{...office,base:154,cut:4.6})
  mast(q,28,18.5,177)
  fins(q,tower,0xd89568,3,.71)
  fins(q,middle,0xe3b183,2,.65)
  fins(q,crown,0xeabb8e,2,.54)
  build(0,44,23,54,26,'home',0x884437,{accent:edge})
  build(23,44,56,54,47,'mill',0x9f6f58,{accent:edge})
  alley(q,14,38,44,p.seed,'storage')
}


const basalt = { color:0x444452,kind:'stone' }
const cream = { color:0xe3b986,kind:'stone' }
const copperPlate = { color:0x3e6267,kind:'ceramic' }
const blinker = { color:0xff4728,glow:2.33 }
const marker = { color:0xffcc77,glow:-1.66 }

function mast(q,x,z,base) {
  const skirt = base+8, antenna = base+40
  for (const [y0, y1, r] of [[0,2,8.36],[2,8,7.25],[8,8.94,7.77],[8.94,21,1.06],
    [21,32,1.02],[32,40,.67],[40,48,.71],[48,56,.36],[56,61,.144]]) {
    pillar(q,x,z,base+y0,base+y1,r)
  }
  pillar(q,x,z,base+30,base+31,5.32)
  pillar(q,x,z,base+39,base+40,3.76)
  for (const s of both) for (const t of both) {
    for (let i = 0; i < 5; i++) {
      const r = 4.5-(i+.5)*.59
      q.solid(x+s*r,skirt+3.6+i*6.16,z+t*r,.58,6.16,.58)
    }
  }
  const wire = {color:0x8e5347,kind:'iron'}
  q.draw(Infinity,b => {
    b.push(x,base,z)
    lathe(b,[[8.56,0,cream],[9.03,1.47,basalt],[7.81,2.1,copperPlate],
      [7.42,7.57,gilding],[8.33,8,basalt],[7.98,8.947,dark],[0,8.947]])
    b.rod([0,8.86,0],[0,40,0],1.15,wire,7,.631,false)
    b.rod([0,30,0],[0,31,0],5.47,copperPlate,12,5.45)
    b.rod([0,39,0],[0,40,0],3.76,wire,10,3.71)
    lathe(b,[[.743,40,cream],[.652,44,wire],[.46,47.6,cream],[.41,50.3,wire],
      [.316,53.3,cream],[.271,56.1,wire],[.187,60.1,blinker],[.176,61,blinker],[0,61]],6)
    for (const s of both) for (const t of both) {
      b.beam([s*4.6,8.34,t*4.6],[s*1.55,40,t*1.55],.527,.576,wire)
    }
    around(b,0,0,0,()=>{
      for (let j=0;j<6;j++) {
        const h = 9.05+j*4.97, r = 4.58-j*.48, a = r-.49
        b.beam([-r,h,r],[a,h+4.97,a],.217,.22,dark)
        b.beam([r,h,r],[-a,h+4.97,a],.192,.186,wire)
      }
    })
    b.pop()
  })
  q.draw(223,b => {
    b.push(x,base,z)
    around(b,0,0,0,()=>{
      for (let j = 1; j < 6; j++) {
        const y = 9.05+j*4.97, r = 4.58-j*.48
        b.box(0,y,r,r*2,.139,.226,wire)
      }
      for (const j of [1,3,5]) {
        const y = 9.05+j*4.97, r = 4.58-j*.48
        b.box(0,y-.04,r+.1,3.43,.129,.472,cream)
        b.box(0,y+.354,r+.23,2.55,.593,.296,wire)
        b.box(0,y+.697,r+.27,1.92,.077,.28,marker)
      }
    })
    for (const [y,r,n=10] of [[30.67,5.544,12],[39.69,3.798],[44,1.36],[47.6,1.26],[53.26,.896]]) {
      b.rod([0,y,0],[0,y+.226,0],r,gilding,n,r-.046)
    }
    for (const y of [31,40]) around(b,0,0,y===31?5.1:3.38,()=>{
      b.box(0,y+.451,0,.283,.871,.337,dark)
      b.box(0,y+.94,0,.51,.285,.461,blinker)
    })
    b.pop()
  })
  q.draw(145,b => {
    around(b,x,z,0,()=>{
      for (const a of both) {
        b.beam([a*2.561,skirt+.88,7.026],[a*4.276,skirt+3.7,4.276],.219,.181,bronze)
        b.box(a*2.561,skirt+.99,7.026,.587,.316,.614,basalt)
      }
    })
    around(b,x,z,0,()=>{
      b.box(0,base+4.29,7.24,2.46,4.988,.43,basalt)
      for (let i = -1; i <= 1; i++) panel(b,.647*i,base+4.32,7.533,.378,4.05,light)
      b.box(0,base+1.693,7.86,4.06,.42,1.47,gilding)
      b.box(0,base+7.06,7.194,4.24,.39,.893,gilding)
    },8)
    for (const [y,r] of [[base+31,5.24],[antenna,3.51]]) {
      around(b,x,z,r,()=>{
        b.box(0,y+.47,0,.081,.95,.089,cream)
        const turn = 2*pi/15
        for (const i of [.391,.926]) {
          b.beam([0,y+i,0],[r*Math.sin(turn),y+i,r*(Math.cos(turn)-1)],.078,.089,cream)
        }
      },15)
    }
    for (const s of both) {
      const y = base+22.3
      b.beam([x+s*.78,y,z],[x+s*3.05,y+4.4,z+3.05],.147,.189,dark)
      b.rod([x+s*3.05,y+4.4,z+3.05],[x+s*4.13,y+4.75,z+3.88],.477,
        {color:0xac8c79,kind:'zinc'},9,1.23)
      b.rod([x+s*4.13,y+4.75,z+3.88],[x+s*4.22,y+4.78,z+3.939],1.203,dark,9,1.112)
      b.rod([x+s*4.13,y+4.75,z+3.88],[x+s*4.93,y+4.95,z+4.42],.128,gilding,6,.153)
    }
  })
  q.draw(62,b=>{
    mastDeck(b,x,base+31,z,5.24,2.418)
    mastDeck(b,x,antenna,z,3.51,1.55)
  })
}

// Bolted plates spread the weight of each strut over the platform. The
// outermost paint is worn through near the service hatch.
function mastDeck(b,x,y,z,r,leg) {
  const rust = {color:0x945546,kind:'iron'}
  b.push(x,y,z)
  const at = (a,k,h) => [Math.sin(a)*r*k,h,Math.cos(a)*r*k]
  for (let j=0; j<15; j++) {
    const a=j*2*pi/15, c=(j+1)*2*pi/15
    const edge = j===7 || j===10 ? bronze : gilding
    b.quad(at(a,.873,.014),at(c,.873,.014),at(c,.904,.014),at(a,.904,.014),edge)
    b.quad(at(a,.229,.021),at(a+.012,.229,.021),at(a+.012,.966,.021),at(a,.966,.021),dark)
    b.box(Math.sin(a)*r,.046,Math.cos(a)*r,.169,.098,.162,rust)
  }
  for (const s of both) for (const t of both) {
    const u=s*leg,v=t*leg
    b.box(u,.047,v,.907,.135,.861,bronze)
    b.box(u,.188,v,.652,.192,.638,rust)
    for (const a of both) for (const k of both) {
      b.rod([u+.37*a,.114,v+.346*k],[u+.37*a,.169,v+.346*k],.061,dark,5)
    }
  }
  b.box(-r*.527,.041,.19,r*.373,.132,1.19,dark)
  for (let i=0; i<6; i++) b.box(-r*.534,.121,-.231+i*.162,r*.319,.079,.068,bronze)
  b.pop()
}

// The crown is a row of folded copper leaves. The light-tight v-folds
// carry the same vertical slots as the glazed shaft all the way to the top.
function folio(q,x,z,base) {
  const leaves = []
  for (let i = -3; i <= 3; i++) {
    const k = Math.abs(i)
    const leaf = {u:x+i*2.57,h:19.48-4.12*k,d:14.33-1.78*k}
    leaves.push(leaf)
    q.solid(leaf.u,base+leaf.h/2,z,2.56,leaf.h,leaf.d)
    q.solid(leaf.u,base+leaf.h+.502,z,1.694,1.009,leaf.d-.74)
  }
  pillar(q,x,z,base+18.32,base+25,.41)
  q.draw(Infinity,b => {
    for (const {u,h,d} of leaves) {
      const high = base+h
      b.box(u,base+h/2,z,2.546,h,d,copperPlate)
      b.box(u,high-.67,z,2.733,1.262,d+.143,gilding)
      b.box(u,high+.47,z,1.693,1.094,d-.74,cream)
    }
    b.rod([x,base+19,z],[x,base+25,z],.566,gilding,8,.122)
  })
  q.draw(239,b => {
    for (const {u,h,d} of leaves) {
      for (const s of both) {
        b.push(u,base,z+s*d/2,s===1 ? 0:pi)
        panel(b,0,h*.371,.167,1.54,h*.709,dark)
        b.box(0,h*.566,.151,.656,h*.521,.323,gilding)
        panel(b,0,h*.538,.387,.316,h*.402,marker)
        b.pop()
      }
    }
    b.rod([x,base+23.117,z],[x,base+23.869,z],.67,gilding,8,.514)
  })
  q.draw(136,b => {
    for (const s of both) {
      for (let i = 0; i < leaves.length; i++) {
        const {u,h,d} = leaves[i]
        const thickness = s*(i-3)===3 ? d : 1.72
        b.push(u+s*1.277,base,z,s*pi/2)
        for (let j=0;j<5;j++) panel(b,0,h-2.13-.77*j,.118,thickness*.771,.187,dark)
        b.pop()
      }
      b.push(x,base,z+s*7.23,s===1 ? 0:pi)
      for (const k of both) {
        b.beam([0,20.23,0],[k*8.74,6.19,-3.159],.182,.23,gilding)
        b.beam([0,19.41,0],[k*8.74,5.37,-3.159],.107,.134,cream)
      }
      b.pop()
    }
  })
}

function masthead(q,m) {
  const f = q.side(m)
  f.art = true
  const span = f.width, layout = bays(f)
  const y = layout.y0+layout.h*5
  q.p.face(f,209,b=>{
    b.box(0,y,.056,span+.21,3.747,.281,copperPlate)
    b.box(0,y+1.98,.109,span+.42,.42,.36,cream)
    b.box(0,y-1.98,.109,span+.42,.42,.36,cream)
    word(b,'TIDINGS',0,y,.293,2.67,marker,.647,1.18,6.956)
    for (const s of both) {
      for (let i=-1;i<=1;i++) panel(b,s*14.041,y+i*.478,.296,4.62-1.61*Math.abs(i),.179,gilding)
    }
  })
  q.p.face(f,142,b=>{
    for (let i=0; i<=layout.cols; i++) {
      const u = (i-layout.cols*.5)*layout.w
      const a = i===0 || i===layout.cols
      for (const [lo, hi] of [[layout.y0,y-1.8],[y+1.8,m.top]]) {
        b.box(u,(lo+hi)/2,.129,a ? .565 : .341,hi-lo,.517,a?cream:0xb4815c)
        b.box(u,hi-.629,.186,a ? .71 : .46,1.28,.659,gilding)
      }
    }
    for (const s of both) {
      for (let i = 0; i < 5; i++) {
        const u = s*(11.82+1.085*i)
        b.box(u,57.43,.112,.737,4.21-.441*i,.349,cream)
        panel(b,u,57.33,.351,.284,3.79-.441*i,bronze)
      }
    }
  })
}

// Display windows give a sectional view of the printing works below
// the night desk. A strip of paper comes off the roll and turns upwards.
function pressRoom(q,m) {
  const f = q.side(m), grid = bays(f)
  f.shop = false
  const room = -19.05
  q.lamp(15.5,room+3.415,-1.223,8.1,0xffac70,.947)
  for (const x of [8.5,15.5,22.5]) q.contact(x,-.4,5.18,1.44,.414)
  q.solid(15.5,room+2.32,-.412,21.29,4.64,.824,{grip:false,roof:false})
  q.p.face(f,139,b=>{
    const n = grid.cols
    for (let i = 0; i <= n; i++) {
      const u = (i-n/2)*grid.w
      b.box(u,10.43,.152,.327,53.31,.472,0xa5614b)
      b.box(u,31.9,.273,.652,3.57,.558,0xd5a878)
      b.box(u,36.45,.336,1.23,.689,.686,cream)
    }
    b.box(0,36.79,.288,31.27,.422,.874,cream)
    b.box(0,-13.79,.278,31.44,.913,.734,copperPlate)
    word(b,'NIGHT EDITION',0,-13.823,.711,.51,marker,.67,1.159)
    for (const s of both) {
      b.box(s*10.09,-13.744,.407,8.73,.152,.749,gilding)
    }
    b.push(0,room,0)
    panel(b,0,2.41,.151,30.87,4.817,ink)
    for (const x of [-7,0,7]) {
      panel(b,x,2.574,.239,6.772,3.54,{color:0x7d4941,glow:-.66})
      panel(b,x,1.918,.335,6.73,2.29,0x344047)
      b.box(x,2.71,.367,5.6,.4,.17,bronze)
      panel(b,x+.292,2.119,.499,3.75,1.99,x===0 ? {color:0x508796,glow:-.712}:0x376367)
      b.push(x,0,0)
      reels(b,x)
      b.pop()
      b.box(x,.412,.339,7,.82,.94,copperPlate)
      b.box(x,4.336,.349,7,.2,.95,copperPlate)
      for (let j = -1; j <= 1; j++) b.box(x+j*2.33,2.49,.804,.077,3.727,.128,signIron)
      b.box(x,3.29,.79,6.92,.097,.158,signIron)
    }
    for (const s of both) {
      b.box(s*10.62,2.338,.448,.374,4.676,.89,signIron)
      door(b,s*13.113,0,.133,3.59,3.37,0x3f5b59)
      b.box(s*13.14,3.98,.422,4.46,.89,.896,copperPlate)
      word(b,s>0?'PRESS':'DESK',s*13.13,3.99,.922,.421,light)
    }
    b.pop()
  })
  q.p.face(f,69,b=>{
    b.push(0,room,0)
    for (const x of [-7,0,7]) {
      b.push(x,0,0)
      mechanism(b,x)
      b.pop()
      b.box(x,4.113,.636,3.17,.156,.263,light)
      for (let j = 0; j < 2; j++) {
        const u = x-2.847 + j*1.61
        b.box(u,3.821,.407,.614,.237,.157,signIron)
        panel(b,u-.176,3.86,.512,.109,.131,j===1?blinker:light)
        panel(b,u+.051,3.86,.512,.111,.136,0x9eaa74)
      }
      for (let j = 0; j < 3; j++) stroke(b,x-3.08+j*.21,3.44,x-2.72+j*.21,4.06,.738,.093,0xc0a389)
    }
    b.pop()
  })
}
const signIron = {color:0x282b3a,kind:'iron'}

// The three bays show successive parts of the process. A roll stand
// feeds the first unit, the operator watches the ink, folded copies
// collect on the last tray. Reflections lie across the muntins.
function reels(b, pos) {
  const out = pos > 0, feed = pos < 0
  const wheels = out ? [[-2.39,2.36,.66],[-1.07,2.45,.597]] :
    feed ? [[-1.83,1.94,1.05],[.55,1.89,.975],[2.56,2.631,.576]] :
    [[-1.81,1.52,.754],[-.45,2.79,.451],[.732,2.79,.451],[2.14,1.61,.763]]
  const loop = out ? [[-3.4,3.12],[-2.17,2.98],[-1.07,3.08],[.06,2.39],[1.56,1.92],[2.21,1.85]] :
    feed ? [[-2.75,2.34],[-1.93,2.99],[.43,2.91],[2.34,3.21],[3.48,3.12]] :
    [[-2.46,1.9],[-.776,3.19],[1.129,3.171],[2.629,2.06]]
  for (const [u,v,r] of wheels) {
    b.rod([u,v,.369],[u,v,.617],r*.979,feed ? 0xa39783 : 0x574953,10)
    ring(b,u,v,.631,r,feed ? 0xe0c7a1:0xb1816a,0,14)
    ring(b,u,v,.651,r*(feed ? .194 : .604),copperPlate,0,9)
    ring(b,u,v,.669,r*(feed ? .112 : .217),feed?dark:gilding,0,7)
  }
  for (let i = 1; i < loop.length; i++) {
    const [u,v] = loop[i-1], [k,h] = loop[i]
    stroke(b,u,v,k,h,.709,.114,cream)
  }
  if (out) {
    for (const u of [.633,1.655,2.64]) {
      const h = u<1 ? .69 : u>2 ? .45:.79
      b.box(u,.852+h/2,.463,.861,h,.559,{color:0xd2c8a4,kind:'paper'})
      for (let i=0;i<3;i++) panel(b,u,.977+h*.25*i,.754,.825,.017,0x84786a)
      panel(b,u+.132,.85+h/2,.762,.068,h,0x835d4e)
    }
    b.box(1.53,.89,.341,3.06,.149,.688,0x776155)
  }
}

function mechanism(b,pos) {
  for (let j=0;j<2;j++) {
    const v = j===0 ? 1.361:3.756
    b.box(-2.923,v,.493,.096,j===0?1.98:.653,.132,gilding)
    b.box(-2.676,v,.506,.084,j===0?1.98:.661,.139,bronze)
  }
  if (pos===0) {
    panel(b,1.243,3.708,.43,1.92,.61,0x394652)
    for (let i=0; i<3; i++) {
      const u=.676+.55*i
      ring(b,u,3.693,.456,.213,0xd4ad7b,0,12)
      stroke(b,u,3.681,u+.085*(i-1),3.864,.49,.034,dark)
    }
  } else if (pos>0) {
    panel(b,2.436,3.571,.534,.716,.69,0xd0bc93)
    for (let j=0;j<5;j++) panel(b,2.42,3.724-j*.077,.578,j===4 ? .31:.596,.029,0x634247)
    panel(b,2.436,3.815,.594,.122,.198,0xc68758)
  } else {
    b.box(1.066,3.713,.623,2.39,.179,.171,0x826552)
    for (let j=0;j<4;j++) b.box(.311+.51*j,3.671,.686,.254,.223,.194,j===2?copper:0xb98e5b)
  }
  if (pos<0) {
    for (const [u,v,r] of [[-1.83,1.94,1.05],[.55,1.89,.975]]) {
      for (const i of [.42,.763,.93]) ring(b,u,v,.672,r*i,0xc4aa8a,.021,19)
      for (let j=0;j<4;j++) stroke(b,u-.369+j*.125,v+.43,u-.344+j*.125,v+.297,.693,.027,0x88594c)
    }
  } else if (pos===0) {
    for (const [u,v,r] of [[-1.81,1.52,.754],[-.45,2.79,.451],[.732,2.79,.451],[2.14,1.61,.763]]) {
      for (let j=0;j<6;j++) {
        const a = j*pi/3
        ring(b,u+r*.406*Math.cos(a),v+r*.406*Math.sin(a),.69,r*.097,0x152e3e,0,6)
      }
    }
    // The press minder, behind glass, seen at elbow height.
    b.push(-.54,1.64,.737)
    const denim = {color:0x303a56,kind:'cloth'}
    b.quad([-.341,-.834,0],[.319,-.834,0],[.229,-.283,0],[-.295,-.237,0],denim)
    b.quad([-.111,-.297,0],[.131,-.256,0],[.169,-.105,0],[-.079,-.069,0],ink)
    ring(b,.052,0,.007,.155,0x624346,0,10)
    panel(b,.177,.01,.019,.107,.057,0x925945)
    b.quad([-.13,.007,.02],[.214,.061,.02],[.146,.18,.02],[-.046,.146,.02],dark)
    panel(b,.176,.086,.027,.268,.063,0x233447)
    stroke(b,.203,-.329,.392,-.647,.015,.145,denim)
    stroke(b,.368,-.633,.659,-.474,.019,.113,0x84534d)
    panel(b,.728,-.392,.022,.247,.199,0xab9682)
    b.pop()
  }
  // The two faint strokes reflected from an adjacent lintel are broken
  // at each mullion rather than running across the building.
  for (let j=0;j<3;j++) {
    const u = (j-1)*2.33
    stroke(b,u-.989,2.686,u-.448,3.149,.817,.059,0x886b65)
    stroke(b,u-.693,2.612,u-.374,2.936,.819,.019,0xc49272)
  }
}
