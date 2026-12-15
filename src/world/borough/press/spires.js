import { site, both, pi, shut, levels, light, copper, dark, ink, gilding, bronze, tile, pillar, taper, lathe, panel, around, arch, ring, sidewalk } from './site.js'
import { bays } from '../fronts.js'
import { nave, lancet } from './glass.js'
import { door } from './courts.js'
import { mansard } from './ridges.js'

const masonry = 0xb17a58, sandstone = 0xd8aa78
const facade = { ...shut, kind:'brick' }

export function basilica(p) {
  const q = site(p), { build } = q
  build(11,3,45,44,16,'blank',masonry,facade)
  nave(q,28,34,3,44,16,12,masonry,true)
  for (const l of [0,45]) {
    build(l,0,l+11,16,52,'blank',masonry,facade)
    shaft(q,l+5.5,0,16,52,true,masonry)
    campanile(q,l+5.5,7.5,52,98,true)
    build(l,16,l+11,44,7,'arc',masonry,{...facade,roof:true})
  }
  build(0,44,56,54,13,'arc',masonry,{accent:0x496561,kind:'brick'})
}

export function parish(turn) {
  return p => {
    const q = site(p,turn), { w,d,build } = q
    const brick = turn ? 0x9d5040 : 0x81554b
    build(0,3,23,32,7,'blank',brick,facade)
    nave(q,11.5,23,3,32,7,8.35,brick,false)
    shaft(q,28.5,0,14,32,false,brick)
    campanile(q,28.5,7,32,turn?74:65,false)
    build(23,0,34,14,32,'blank',brick,facade)
    build(23,14,34,32,7,'arc',brick,{accent:0x575e57,kind:'brick'})
    const flat = build(39,0,w,32,turn?37:17,'suite',0xb78365,{accent:0x4b6266})
    if (turn) mansard(q,flat,39,0,w,32,5.6)
    build(0,38,24,d,14,'mill',0x70434a)
    build(24,38,w,d,23,'home',0x945645)
  }
}

export function carillon(p) {
  const q = site(p,3), { build,d } = q
  const color = 0xc39669, options = {accent:0x406665,kind:'brick'}
  const m = build(16,0,38,25,108,'arc',color,{...options,roof:false,mural:false,trim:false,cut:2.75})
  chamber(q,27,12.5,108)
  hallPiers(q,m)
  const floor = levels(m), wings = {...options,familySeed:m.familySeed}
  build(0,3,16,25,floor(54),'arc',color,wings)
  build(38,3,54,25,floor(54),'arc',color,wings)
  build(0,25,54,37,floor(39),'arc',color,wings)
  build(0,42,26,d,28,'stack',0x8e554c)
  build(26,42,54,d,42,'mill',0x855047)
}


const stone = {color:0xd1aa83,kind:'stone'}
const flesh = {color:0xae795b,kind:'stone'}
const patina = {color:0x578884,kind:'zinc'}
const night = {color:0x2a3847,kind:'iron'}

function bell(b, x, y, z, r, material = bronze) {
  b.push(x,y,z)
  lathe(b,[[r,0,material],[r*.944,r*.185,material],[r*.681,r*.476,material],
    [r*.593,r*1.06,material],[r*.373,r*1.285,material],[0,r*1.394]],9,0)
  // The player can stand inside the rim and see the clapper from below.
  lathe(b,[[r,0,gilding],[r*.891,0,bronze],[r*.805,r*.057,night],
    [r*.322,r*.105,ink],[0,r*.101]],9,0)
  b.rod([0,r*.261,0],[0,-r*.156,0],.063*r,night,6)
  lathe(b,[[r*.001,-r*.312,bronze],[r*.059,-r*.293,gilding],[r*.146,-r*.236,bronze],
    [r*.153,-r*.133,bronze],[r*.104,-r*.046,gilding],[r*.063,0,night]],6)
  b.pop()
}

function bellFillet(b,x,y,z,r) {
  b.push(x,y,z)
  const fillet = (h,r1,r2,width,paint) => {
    lathe(b,[[r*r1,r*h,paint],[r*r2,r*(h+width),paint]],9,0)
  }
  fillet(.134,.98,.963,.047,gilding)
  fillet(.719,.655,.65,.034,gilding)
  fillet(.762,.648,.644,.023,gilding)
  fillet(1.037,.608,.577,.054,bronze)
  fillet(.006,.887,.832,.034,0x694944)
  fillet(.066,.611,.584,.004,0x715045)
  b.push(0,0,0,pi/9)
  around(b,0,0,0,()=>{
    for (const s of both) {
      b.beam([0,.922*r,.586*r],[s*.079*r,.835*r,.597*r],.024*r,.027*r,bronze)
    }
  },9)
  b.pop().pop()
}

// A bronze and slate wind rose set in the tower floor. Its eight points
// run out towards the exposed arches, through the gaps between the piers.
function inlay(b,x,y,z,r,open) {
  const point = (angle,t,h) => [x+r*t*Math.sin(angle),y+h,z+r*t*Math.cos(angle)]
  const spokes = open ? 8 : 4
  const field = {color:open ? 0x49716d : 0x7b6861,kind:'stone'}
  const pale = {color:0xc6a17d,kind:'stone'}
  const clay = {color:0x8b534a,kind:'ceramic'}
  for (let i = 0; i < 24; i++) {
    const a = pi*i/12, c = pi*(i+1)/12
    b.tri([x,y+.016,z],point(a,1,.016),point(c,1,.016),field)
    b.quad(point(a,1,.027),point(c,1,.027),point(c,.97,.027),point(a,.97,.027),bronze)
    b.quad(point(a,.948,.028),point(c,.948,.028),point(c,.845,.028),point(a,.845,.028),i%2?clay:pale)
    b.quad(point(a,.833,.029),point(c,.833,.029),point(c,.796,.029),point(a,.796,.029),night)
  }
  const step = 2*pi/spokes
  for (let j=0; j<spokes; j++) {
    const a = j*step
    const low = point(a,.131,.038), high = point(a,.779,.038)
    b.tri(low,high,point(a+.218,.29,.038),pale)
    b.tri(low,point(a-.218,.29,.038),high,bronze)
    b.tri(point(a+.5*step,.17,.04),point(a+.375*step,.451,.04),point(a+.623*step,.451,.04),night)
    b.tri(point(a+.5*step,.619,.04),point(a+.375*step,.451,.04),point(a+.623*step,.451,.04),clay)
    b.quad(point(a,.148,.046),point(a+step,.148,.046),point(a+step,.095,.046),point(a,.095,.046),gilding)
  }
}

function bellBounds(q,x,z,bottom,r,high) {
  taper(q,x,z,bottom,[[0,r],[.476*r,.681*r,2],[1.06*r,.593*r],[1.39*r,.373*r]],9)
  pillar(q,x,z,bottom+1.39*r,high,.369)
}

function elevation(b, x, z, width, depth, fn) {
  for (const s of both) {
    b.push(x+s*width/2,0,z,s*pi/2)
    fn(depth,s===1?1:3)
    b.pop()
    b.push(x,0,z+s*depth/2,s===1?2*pi:pi)
    fn(width,s===1?2:0)
    b.pop()
  }
}

function shaft(q, x, near, depth, top, tall, wall) {
  const z = near+depth/2
  const brick = {color:wall,kind:'brick'}
  q.draw(219,b => {
    elevation(b,x,z,11,depth,(w,side)=>{
      const count = w<13?2:3
      for (let i = 0; i < count; i++) {
        const u = (i+.5-count/2)*3.19
        arch(b,u,top-5.36,.117,1.23,10.81,night,0,6)
        arch(b,u,top-5.36,.226,1.39,10.89,stone,.257,6)
      }
      b.box(0,top-.47,.166,w+.34,.886,.747,stone)
      b.box(0,top-17.46,.114,w+.39,.516,.584,flesh)
    })
  })
  q.draw(148,b => {
    elevation(b,x,z,11,depth,(w,side)=>{
      const end = w/2
      const internal = tall && (x>28?side===3:side===1)
      const ground = internal ? 16 : side===2?7:side===3&&!tall?7:sidewalk
      const count = w<13?2:3
      for (let i = 0; i < count; i++) {
        const u = (i+.5-count/2)*3.19
        for (let j = 0; j < 8; j++) {
          panel(b,u,top-5.84-j*1.34,.183,2.12,.205,j%3?0x77635c:0x9f7655)
        }
        const n = tall ? 2:1
        for (let k = 0; k < n; k++) {
          const bottom = top-17.7-(k+1)*(tall?13.42:16.66)
          if (bottom < ground) continue
          lancet(b,u,bottom,2.05,tall?10.39:12.52,2,false)
        }
        if (ground<0 && side!==0) lancet(b,u,-14.68,1.89,16.37,1,false)
      }
      for (const s of both) {
        const u = s*(end-.69)
        const h = top-ground
        b.box(u,ground+h/2,.116,1.04,h,.584,brick)
        b.box(u,top-1.23,.253,1.26,1.02,.73,stone)
        b.box(u,ground+.873,.162,1.37,1.75,.91,flesh)
      }
      b.box(0,6.55,.147,w+.24,.496,.58,stone)
      if (side===0) {
        arch(b,0,-13.47,.12,2.42,5.58,dark)
        arch(b,0,-13.47,.18,2.73,5.58,stone,.334)
        arch(b,0,-13.47,.22,2.12,0,{color:0xb87554,glow:-.827})
        door(b,0,sidewalk,.154,3.62,4.55,0x633333)
        ring(b,0,-3.37,.09,3.16,dark,0,16)
        ring(b,0,-3.37,.161,3.36,stone,.36,16)
        for (let j = 0; j < 8; j++) {
          const theta = pi*j/4
          ring(b,1.92*Math.cos(theta),-3.37+1.92*Math.sin(theta),.184,.64,
            j%2 ? 0xbc6c52:0x637993,0,7)
        }
        ring(b,0,-3.37,.219,1.01,light,.193,8)
      }
    })
  })
  q.draw(68,b => {
    elevation(b,x,z,11,depth,(w,side)=>{
      for (const s of both) {
        const u = s*(w/2-.69)
        for (let j = 0; j < 9; ++j) b.box(u,top-3.8-j*3.05,.385,1.07,.118,.135,flesh)
        if (side===0) {
          b.box(s*3.53,-14.75,.29,.33,.984,.49,light)
          b.box(s*3.53,-14.19,.28,.55,.184,.61,night)
          b.box(s*3.53,-15.29,.28,.51,.136,.59,night)
        }
      }
      const n = Math.round(w/.89)
      for (let i = 0; i < n; ++i) panel(b,(i+.5-n*.5)*w/n,top-1.21,.408,.354,.485,stone)
    })
  })
}

// Each tower contains a real open chamber. Its bell hangs far enough
// above the stone deck to leave a path through the crossing.
function campanile(q,x,z,base,peak,vintage) {
  const deck = base+11, roof = deck+2, rise = peak-roof
  const skin = vintage ? patina : tile, lip = vintage ? copper:night
  for (const a of both) for (const c of both) {
    q.contact(x+a*4.32,z+c*4.32,1.766,1.766,.59,base+.01)
    q.solid(x+a*4.32,base+5.6,z+c*4.32,1.65,11.2,1.65)
  }
  q.solid(x,deck+1,z,11.35,2,11.35)
  bellBounds(q,x,z,base+4.56,2.467,deck)
  taper(q,x,z,roof,[[0,5.84],[rise*.111,4.35,2],[rise*.762,.926,5],
    [rise*.885,.217],[rise,.178]])
  q.draw(Infinity,b => {
    for (const a of both) for (const c of both) {
      b.box(x+a*4.32,base+5.5,z+c*4.32,1.65,11,1.65,stone)
    }
    b.box(x,deck+1,z,11.26,2,11.26,stone)
    b.box(x,deck-1.04,z,.53,2.2,8.39,night)
    bell(b,x,base+4.56,z,2.467)
    b.rod([x,base+7.5,z],[x,deck-.93,z],.332,night,7)
    b.push(x,roof,z)
    lathe(b,[[5.84,0,lip],[4.35,rise*.111,skin],[.926,rise*.762,skin],
      [.217,rise*.885,gilding],[.178,rise*.99,gilding],[0,rise]])
    b.pop()
  })
  q.draw(Infinity,b => {
    around(b,x,z,4.32,()=>{
      const at = (i,depth) => [-3.54*Math.cos(i*pi/8),deck-3.52+3.52*Math.sin(i*pi/8),depth]
      for (let i = 0; i < 8; i++) {
        const a = at(i,.82), c = at(i+1,.82)
        b.quad(a,c,[c[0],deck+.02,.82],[a[0],deck+.02,.82],stone)
        const r = at(i,-.82), t=at(i+1,-.82)
        b.quad(a,r,t,c,flesh)
        b.quad(t,r,[r[0],deck+.02,-.82],[t[0],deck+.02,-.82],stone)
      }
      b.box(0,deck+.854,.994,11.63,.476,1.16,lip)
    })
  })
  q.draw(144,b => {
    around(b,x,z,0,()=>{
      b.beam([0,roof+.05,5.45],[0,roof+rise*.125,4.05],.166,.187,gilding)
      b.beam([0,roof+rise*.096,4.177],[0,roof+rise*.764,.868],.117,.202,
        vintage?0x76aba0:0x69747b)
    },8)
    inlay(b,x,base,z,4.89,false)
    bellFillet(b,x,base+4.56,z,2.467)
    b.rod([x,peak-1.641,z],[x,peak-.893,z],.416,gilding,8,.408)
    for (const a of both) for (const c of both) {
      const u=x+a*4.63, v=z+c*4.63
      b.box(u,roof+.561,v,1.46,1.126,1.46,flesh)
      b.rod([u,roof+1.1,v],[u,roof+5.44,v],1.06,skin,4,.113)
      b.box(x+a*4.32,deck-3.683,z+c*4.32,1.97,.61,1.97,flesh)
      b.box(x+a*4.32,base+.37,z+c*4.32,2.08,.77,2.08,stone)
    }
  })
}

function chamber(q,x,z,base) {
  const low=base+4.5, high=low+16, spring=high-3.47, dome=high+2.25
  const radius=8.77, chord=radius*Math.sin(pi/8)
  const axis=radius*Math.cos(pi/8)
  q.lamp(x,low+2.32,z,10.729,0xffb471,.689)
  pillar(q,x,z,base,base+1,10.871)
  pillar(q,x,z,base+1,low,9.98)
  bellBounds(q,x,z,low+6.48,3.79,high)
  for (let j=0; j<8; j++) {
    const a=(2*j+1)*pi/8
    pillar(q,x+radius*Math.sin(a),z+radius*Math.cos(a),low,high,.824)
  }
  pillar(q,x,z,high,dome,10.42)
  taper(q,x,z,dome,[[0,10.95],[.76,10.35],[4,10.01],[8.29,8.16,3]],12)
  pillar(q,x,z,dome+8.29,dome+12.36,3.14)
  // Narrower radial sectors keep the feet on the curved shoulder.
  // Recess the shallow course by six cm at the join so its outer lip
  // clears the steeper course on the way down.
  const apothem = Math.cos(pi/12), sectors = 18
  for (const [r,tip,lo,hi] of [[8.16,5.44,8.29,11.26],[5.44,3.22,11.2,12.36]]) {
    const reach = (r+tip)/2*apothem, run = (r-tip)*apothem
    const width = 2*r*apothem*Math.tan(pi/sectors)-.24, h = hi-8.29
    for (let i = 0; i < sectors; i++) {
      const yaw = i*2*pi/sectors
      q.solid(x+reach*Math.sin(yaw),dome+(hi+lo-h)/2,z+reach*Math.cos(yaw),
        width,h,run,{slope:(lo-hi)/run,yaw})
    }
  }
  taper(q,x,z,dome,[[12.36,3.22],[18.14,3.12],[21.3,1.31,3],[22.27,.393],[34,.169]],12)
  q.draw(Infinity,b => {
    b.push(x,0,z)
    lathe(b,[[11.1,base,stone],[11.56,base+.58,copper],[10.7,base+1.16,stone],
      [10.12,low-.72,stone],[10.73,low,copper],[0,low]])
    for (let j=0; j<8; j++) {
      const a=(2*j+1)*pi/8
      const u=radius*Math.sin(a),v=radius*Math.cos(a)
      b.rod([u,low,v],[u,high,v],.854,stone,6,.69,false)
    }
    b.rod([0,high,0],[0,dome,0],10.77,stone,8,10.79)
    bell(b,0,low+6.48,0,3.79,gilding)
    b.rod([0,low+10.71,0],[0,high,0],.468,night,6)
    lathe(b,[[11.12,dome,night],[10.35,dome+.76,patina],[10.01,dome+4,patina],
      [8.16,dome+8.29,patina],[5.44,dome+11.26,patina],[3.22,dome+12.36,copper],
      [3.31,dome+13.14,night],[2.96,dome+17.54,gilding],[3.37,dome+18.14,patina],
      [1.31,dome+21.3,patina],[.393,dome+22.27,gilding],[.169,dome+33.55,gilding],[0,dome+34]],12)
    b.pop()
  })
  q.draw(Infinity,b => {
    around(b,x,z,axis,()=>{
      b.box(0,high-6.68,0,2*chord,.356,.498,night)
      const at = (j,v) => [2.81*Math.cos(pi*j/7),spring+2.91*Math.sin(pi*j/7),v]
      for (let j=0;j<7;j++) {
        const a=at(j,.56), c=at(j+1,.56)
        b.quad(c,a,[a[0],high,.56],[c[0],high,.56],stone)
        const r=at(j,-.56), t=at(j+1,-.56)
        b.quad(a,c,t,r,flesh)
        b.quad(r,t,[t[0],high,-.56],[r[0],high,-.56],stone)
      }
    },8)
  })
  q.draw(232,b => {
    around(b,x,z,axis,i=>{
      const h = i%2 ? 2.75:1.51
      b.rod([0,high-8.26,0],[0,high-6.68,0],.117,night,6)
      bell(b,0,high-8.26-h,0,h*.804,gilding)
    },8)
  })
  q.draw(147,b => {
    inlay(b,x,low,z,7.16,true)
    bellFillet(b,x,low+6.48,z,3.79)
    around(b,x,z,axis,i=>{
      const h = i%2 ? 2.75:1.51
      lathe(b,[[h*.619,high-8.26-h*.679,bronze],[h*.559,high-8.26-h*.621]],9,0)
      const u = chord
      b.box(u,spring-.16,0,1.69,.62,1.69,flesh)
      b.box(u,low+1.16,0,1.86,2.326,1.86,stone)
      b.box(u,low+2.46,0,2.01,.34,2.01,flesh)
      for (const s of both) b.beam([u,low+6,.62*s],[u,spring-.37,.55*s],.144,.168,flesh)
      arch(b,0,spring,.72,3.24,0,flesh,.27)
      ring(b,0,high+1,2.83,.69,night,0,9)
      ring(b,0,high+1,2.911,.432,light,0,8)
    },8)
    around(b,x,z,0,()=>{
      const seam = [[10.85,.6],[9.77,4],[7.98,8.29],[5.32,11.26],[3.1,12.38]]
      for (let j=1;j<seam.length;j++) {
        const [u,h]=seam[j-1], [v,k]=seam[j]
        b.beam([0,dome+h,u],[0,dome+k,v],.135,.13,gilding)
      }
      panel(b,0,dome+15.18,3.246,.835,3.38,light)
      b.box(.588,dome+15.18,3.09,.12,3.85,.566,gilding)
    },12)
    b.rod([x,dome+25.84,z],[x,dome+26.53,z],1.03,gilding,9,.833)
    b.rod([x,dome+32.93,z],[x,dome+33.54,z],.47,light,7,.29)
  })
}

function hallPiers(q,m) {
  for (const f of m.faces) {
    if (f.width<9) continue
    const grid = bays(f)
    const from = grid.y0
    q.p.face(f,143,b=>{
      for (let i=0; i<=grid.cols; i++) {
        const u=(i-grid.cols/2)*grid.w
        const w=i===0 || i===grid.cols ? .794:.429
        b.box(u,(from+m.top)/2,.112,w,m.top-from,.63,stone)
        b.box(u,m.top-1.78,.259,w+ .245,3.47,.975,flesh)
        panel(b,u,m.top-1.78,.826,w*.65,2.04,gilding)
      }
      for (let j=3; j<grid.rows; j+=5) {
        const y=from+j*grid.h
        b.box(0,y,.167,f.width+.38,.41,.654,flesh)
        b.box(0,y+.196,.234,f.width+.38,.118,.66,stone)
      }
    })
  }
}
