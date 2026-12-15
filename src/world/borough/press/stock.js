import { both, pi, mix, panel, stroke, ring, dark, ink, bronze } from './site.js'
import { rng } from '../../batch.js'

// Faded labels with dark residue from the old glue.
function shippingSlip(b,x,y,z,mark) {
  panel(b,x,y,z,.261,.169,0xf1d5a7)
  panel(b,x-.079,y+.022,z+.01,.071,.063,mark)
  for (let i=0;i<3;i++) panel(b,x+.036,y+.04-i*.038,z+.012,.125,.013,0x634b4d)
  panel(b,x-.097,y-.042,z+.017,.048,.01,bronze)
}

function paperDrum(b,x,h,z,detail,tint) {
  const barrel = {color:tint,kind:'paper'}
  if (!detail) {
    b.rod([x,.038,z],[x,h,z],.37,barrel,9)
    b.rod([x,h+.039,z],[x,h+.046,z],.116,ink,7)
  } else {
    for (const y of [.185,h-.187]) b.rod([x,y,z],[x,y+.036,z],.386,0x554548,9,.386,false)
    b.rod([x,h+.022,z],[x,h+.033,z],.154,0x987458,9)
    shippingSlip(b,x,h*.611,z+.381,0x7d4b4a)
    b.box(x-.116,h*.51,z+.361,.039,h,.023,0xae8362)
  }
}

function slats(b,x,h,detail,tint,fruit) {
  const wood={color:tint,kind:'wood'}
  if (!detail) {
    b.box(x,h*.5,.624,.751,h,.763,wood)
    panel(b,x,h*.448,1.042,.639,h*.761,0x624847)
    for (let j=0;j<4;j++) panel(b,x,h*(.151+j*.223),1.069,.683,h*.183,wood)
  } else {
    shippingSlip(b,x,h*.598,1.091,0x4b5a50)
    for (const s of both) b.box(x+s*.319,h*.496,1.064,.061,h-.02,.061,0x966345)
    if (fruit) {
      b.box(x,h+.015,.624,.717,.031,.733,0x604c43)
      for (let j=0;j<9;j++) {
        const u=x+.217*((j%3)-1), v=.408+Math.floor(j/3)*.21
        b.sphere(u,h+.087,v,.105,.096,.112,j%4?fruit:0xb67236,5,3)
      }
      for (const s of both) b.box(x,h+.072,.624+s*.349,.738,.147,.036,wood)
    }
  }
}

// Back doors belong to different trades. A commission agent has fruit
// cases, while the binder and the letterpress shop receive rolled stock.
export function delivery(b,seed,code,detail) {
  const rand = rng(seed + 73)
  for (let i=-2; i<=2; i++) {
    const x=.789*i, h=.834+.369*rand()
    const brown = mix(0x905444,0xdeaf7d,rand()*.87)
    if (code===1 || code===2&&i<1) {
      const color=mix(0x907265,0xdcc493,rand())
      paperDrum(b,x,h,.634,detail,color)
    } else if (code===0 || code===3) {
      const fruit=code===3 ? (i%2?0x97393a:0xd28f45):0
      slats(b,x,h,detail,brown,fruit)
    } else if (!detail) {
      b.box(x,h*.5,.64,.735,h,.794,{color:brown,kind:'wood'})
      stroke(b,x-.32,.1,x+.32,h-.1,1.069,.057,0x845039)
    } else {
      for (const s of both) panel(b,x+s*.313,h/2,1.071,.069,h,0x937052)
      shippingSlip(b,x,h*.616,1.095,0x4a5f55)
    }
  }
}

export function gate(b,code,seed,paper) {
  const rand = rng(seed^0x931b)
  for (const s of both) {
    b.box(s*2.48,.807,.246,.107,1.612,.228,bronze)
    for (let j=0;j<4;j++) panel(b,s*2.48,j*.37+.221,.372,.11,.149,dark)
  }
  if (paper && code%2===1) {
    // The clock hangs from the canopy, clear of the roll-up gate.
    const x=2.49
    b.box(x,3.505,1.141,.054,.561,.057,dark)
    b.rod([x,3.048,1.018],[x,3.048,1.218],.332,dark,14)
    ring(b,x,3.048,1.24,.298,0xe9cda4,0)
    for (let i=0; i<12; i++) {
      const a=i*pi/6
      panel(b,x+.25*Math.cos(a),3.048+.25*Math.sin(a),1.268,.022,.035,dark)
    }
    stroke(b,x,3.048,x+.081,2.899,1.281,.035,dark)
    stroke(b,x,3.048,x+.058,3.269,1.287,.028,dark)
  } else if (!paper || code===0) {
    const x = code%2 ? 1.74:-1.32
    b.box(x,2.144,.193,.61,.797,.062,0x423646)
    panel(b,x,2.144,.237,.557,.697,0xc7a179)
    for (let j = 0; j < 6; j++) panel(b,x,2.372-.084*j,.245,j===0 ? .413 : .322,j ? .019 : .063,j?0x62514b:0x903c3f)
    for (let j = 0; j < 32; j++) {
      const u = (rand()-.5)*4.64
      if (Math.abs(u-x)<.377) continue
      const w = .04 + rand()*.12, y = 1.03 + Math.floor(rand()*10)*.219
      b.tri([u,y,.187],[u+w,y-.018,.187],[u,y+.116*rand(),.187],0xa78368)
    }
  }
}

function squash(b,x,z,r,shade) {
  const y=.685+.774*r
  const vertex = (i,j) => {
    const t=i*pi/8
    const v=[-.79,-.69,-.24,.21,.67,.84,.69][j]
    const k=[.04,.61,.98,1,.71,.42,.074][j]*r*(i%2===0 ? .812 : 1)
    return [x+k*Math.sin(t),y+v*r,z+k*Math.cos(t)]
  }
  for (let i=0;i<16;i++) {
    const color = i%2===0 ? mix(shade,0x8c4235,.269) : mix(shade,0xe69241,.181)
    for (let j=0;j<6;j++) b.quad(vertex(i,j),vertex(i+1,j),vertex(i+1,j+1),vertex(i,j+1),color)
  }
  b.rod([x,y+.674*r,z],[x-.117*r,y+1.263*r,z],.127*r,0x6f6138,6,.099*r)
  b.tri([x-.11*r,y+1.179*r,z],[x-.41*r,y+1.58*r,z+.91*r],[x+.397*r,y+1.242*r,z+.829*r],0x566038)
}

export function planting(b,code,rand) {
  for (let i=0;i<5;i++) {
    const u=.72*(i-2)+rand()*.17
    const h=.48+rand()*.67
    const color = [0xcf643b,0x856337,0x926249,0xa83c36,0xc99a49][(i+code)%5]
    if (code===1 && i<4) {
      b.push(u,0,.584,(rand()-.5)*pi)
      squash(b,0,0,.244+rand()*.104,i%3?0xc16b2c:0x8e4833)
      b.pop()
      continue
    }
    const high = code===2 ? h+.483:h
    b.beam([u,.67,.45],[u+.067,.72+high,.43],.039,.04,0x63473c)
    for (let j=0;j<14;j++) {
      const a = rand()*2*pi, r = .09 + rand()*.36
      const v = .8 + high*(1-j/17)
      const x = u + r*Math.sin(a), z = .48 + r*Math.cos(a)
      const leaf = {color:mix(color,0x555a41,rand()*.55),kind:'leaf'}
      const under = {color:mix(leaf.color,0x472f30,.32),kind:'leaf'}
      const hinge = [x+.018,v+.091,z+.052]
      const out = [x+.173,v-.036,z+.09]
      b.tri([u,v-.15,.45], [x-.113,v-.078,z+.01],hinge,under)
      b.tri([u,v-.15,.45],hinge,out,leaf)
      b.tri([x-.113,v-.078,z+.01], [x-.016,v+.186,z-.021],hinge,leaf)
      b.tri(out,hinge,[x+.199,v+.074,z+.137],under)
      if (j%2===0) b.tri([x-.125,v,z],[x+.13,v-.196,z+.017],[x+.068,v-.03,z+.186],leaf)
    }
    if (code===0) {
      const paint = {color:i%2?0xcc7044:0xf2bb64,kind:'leaf'}
      for (let j=0;j<7;j++) {
        const a=2.2*j
        const v=.744+high+Math.sin(a)*.11, x=u+Math.cos(a)*.16
        b.tri([x,v,.457],[x+.042,v+.104,.57],[x+.131,v,.541],paint)
      }
    }
  }
}

export function yardPatch(b,code,rand) {
  if (code%2) {
    const u = code===3 ? -2.114:2.097
    panel(b,u,1.48,.219,.751,.95,0x684238)
    panel(b,u,1.495,.233,.657,.858,0xd5ae82)
    for (let j=0;j<4;j++) panel(b,u,1.69-j*.095,.251,.467,.041,j?0x60403d:0x7b4c34)
    panel(b,u,1.191,.274,.284,.105,0xa34f44)
  }
  if (code===2) {
    for (const s of both) {
      for (let j=0;j<4;j++) {
        const x=s*1.18+.24*j, y=1.61+j*.186
        stroke(b,x,y,x+.27,y+.25,.242,.054,0x986d4b)
      }
    }
  }
  // Tarnished nail heads along the back rail.
  for (let i=0;i<11;++i) {
    const u = (rand()-.5)*5.46, v=1.58+rand()*.41
    panel(b,u,v,.188,.067,.071,0x624941)
  }
}
