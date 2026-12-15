import {seal} from './cabin.js'
import {
  sides, ink, navy, steel, nickel, brass, gold, red, oxide, cream, teal, copper,
  mint, glass, sky, warm, lamp, neon, dot, stone, type, plate, tread, pin
} from './stationKit.js'

const lead={kind:'zinc',color:0x576377}
const wash={kind:'paint',color:0x977566}
const felt={kind:'tar',color:0x544e5a}
const paper={kind:'paint',color:0xffdfae,glow:.21}
const half=Math.PI/2

// The riverside clock hangs from the central rain trough, with two
// concentric copper hoops. The minute hand is longer and split at its tip.
function dial(b,t,solid,y) {
  const v=-7.417
  b.rod([0,0,v+.475],[0,0,v-.117],1.395,teal,24)
  solid(0,y,v+.17,2.59,2.595,.586)
  t.push(0,0,v-.119,Math.PI)
  t.rod([0,0,0],[0,0,.071],1.337,brass,32)
  pin(t,0,0,.074,1.246,navy,36)
  pin(b,0,0,v-.2,1.15,{kind:'light',color:0xffdda4,glow:-1.146},36)
  for(let i=0;i<60;i++) {
    const a=i*Math.PI/30,dx=Math.cos(a),dy=Math.sin(a)
    const tick=(u,r)=>[dx*r-u*dy,dy*r+u*dx,.093]
    const w=i%5?.012:.049,r=i%5?1.029:i%15?.909:.827
    t.quad(tick(-w,r),tick(-w,1.097),tick(w,1.097),tick(w,r),navy)
    if(i%3===0)pin(t,dx*1.281,dy*1.281,.081,.03,cream,6)
  }
  type(t,'PIER 04',0,.413,.105,.752,.141,oxide)
  for(const [a,len,w] of [[2.857,.671,.087],[.854,.928,.051]]) {
    const at=(u,r)=>[r*Math.cos(a)-u*Math.sin(a),r*Math.sin(a)+u*Math.cos(a),.11]
    b.quad(...[at(-w,-.21),at(-w*.7,len),at(w*.7,len),at(w,-.21)].map(([u,h])=>[-u,h,v-.229]),navy)
    t.tri(at(-w*.7,len),at(0,len+.106),at(w*.7,len),navy)
  }
  pin(t,0,0,.116,.103,red)
  pin(t,0,0,.131,.039,cream,8)
  t.pop()
}

function vault({b,t,solid},x,y) {
  const arch=[[-2.94,0],[-2.58,.649],[-1.95,1.125],[-1.11,1.436],[-.41,1.53],
    [.41,1.53],[1.11,1.436],[1.95,1.125],[2.58,.649],[2.94,0]]
  const z=6.803
  for(let i=0;i<arch.length-1;i++) {
    const [u,a]=arch[i],[v,h]=arch[i+1]
    const l=x+u,r=x+v
    const at=(q,k=0)=>[l,a+k,q],to=(q,k=0)=>[r,h+k,q]
    b.quad(at(z),to(z),to(-z),at(-z),i%2?sky:glass)
    const d=v-u
    solid((l+r)/2,y+(a+h)/2-.167,0,2*z,.334,d,{slope:(h-a)/d,yaw:half})
    t.box(l,a+.028,0,.083,.112,2*z+.22,copper)
    for(let j=-4;j<4;j++) {
      const c=j*z/4,g=c+z/4
      const lit=(i===4&&j===2)||(i===3&&(j===-2||j===3))||(i===6&&j===-4)
      if(lit||((i+j+Math.sign(x))%4===0)) {
        t.quad(at(g,.01),to(g,.01),to(c,.01),at(c,.01),lit?warm:sky)
      }
      t.quad(at(c+.49,.016),to(c+.788,.016),to(c+.617,.016),at(c+.406,.016),i%2?sky:nickel)
      t.quad(at(c+.031,.028),to(c+.031,.028),to(c-.031,.028),at(c-.031,.028),brass)
    }
    for(const s of sides) {
      const p=z*s,q=p+s*.038
      b.tri([x,0,p],at(p),to(p),i%2?warm:sky)
      b.beam(at(p,.025),to(p,.025),.166,.155,teal,[0,0,1])
      t.beam(at(q,.041),to(q,.041),.074,.127,brass,[0,0,1])
      t.beam([x,0,q],at(q),.064,.083,navy,[0,0,1])
    }
  }
  t.box(x+2.94,.028,0,.083,.112,2*z+.22,copper)
  t.box(x,1.571,0,.849,.122,2*z+.19,teal)
  for(const s of sides) {
    t.box(x+s*.371,1.63,0,.061,.07,2*z+.19,brass)
    for(let j=-12;j<=12;j++){
      tread(t,x+s*.178,1.64,j*.514,.174,.316,ink)
      tread(t,x+s*.167,1.649,j*.514-.139,.171,.028,copper)
    }
  }
}

function worksRoof(site,y) {
  const {b,t,solid}=site
  for(const s of sides){
    vault(site,s*4.19,y)
    for(let j=-6;j<7;j++) {
      const z=.984*j
      tread(t,s*.563,.018,z,.989,.762,lead)
      tread(t,s*.563,.026,z,.966,.052,steel)
    }
    t.box(s*1.141,.073,0,.147,.162,13.961,copper)
    t.box(s*1.14,.162,0,.111,.047,14.047,brass)
    t.box(s*7.214,.052,0,.217,.165,14.296,teal)
    t.box(s*7.245,.144,0,.126,.041,14.349,copper)
    b.beam([0,-1.619,-7.12],[s*3.161,-.374,-7.12],.334,.3,oxide,[0,0,1])
    t.beam([0,-1.408,-7.12],[s*3.16,-.264,-7.12],.113,.351,brass,[0,0,1])
    for(let k=0;k<4;k++) {
      const h=1.197-.199*k
      t.box(s*(.866+.491*k),-h*.5-.203,-7.131,.133,h,.253,teal)
    }
  }
  dial(b,t,solid,y)
  // Galvanized service hatch with a replacement cover and two hinges.
  t.box(0,.065,4.891,1.827,.139,2.412,ink)
  t.box(0,.136,4.891,1.681,.134,2.264,lead)
  solid(0,y+.097,4.891,1.771,.21,2.342)
  for(const s of sides)t.box(-.839,.194,4.891+s*.762,.199,.092,.29,brass)
  for(let j=-4;j<=4;j++)tread(t,-.071,.211,4.891+j*.216,.985,.109,steel)
  tread(t,.666,.218,4.92,.127,.431,ink)
}

// A stepped signal lantern over the ferry slip. Three banks of fins
// continue the uprights on the street entrance, with milk glass between.
function crown({b,t,solid},y) {
  for(const s of sides) {
    b.box(s*4.622,.33,.704,3.972,.677,10.571,teal)
    solid(s*4.622,y+.336,.704,3.972,.69,10.571)
    b.box(s*4.622,.749,.704,4.208,.227,10.884,copper)
    solid(s*4.622,y+.749,.704,4.208,.227,10.884)
    t.box(s*4.622,.623,.704,4.273,.091,10.992,brass)
    for(let j=-2;j<=2;j++) {
      const z=.7+j*2.028
      tread(t,s*4.622,.872,z,3.783,1.893,ink)
      for(const q of sides) {
        const x=s*4.622+q*.931
        tread(t,x,.881,z,1.758,1.762,(j+q+s)%3===0?sky:glass)
        tread(t,x,.901,z+.273,1.752,.094,nickel)
        tread(t,x,.904,z+.372,1.752,.038,mint)
        tread(t,x,.908,z-.34,1.778,.047,navy)
      }
    }
    t.box(s*6.588,.453,.702,.12,.073,10.481,neon)
    t.box(s*4.62,.452,-4.561,3.912,.073,.135,neon)
    t.box(s*7.211,.073,.437,.144,.161,13.828,brass)
    t.box(s*7.414,.071,.437,.076,.138,13.774,teal)
  }
  b.box(0,.737,1.053,4.882,1.486,8.798,teal)
  solid(0,y+.737,1.053,4.882,1.486,8.798)
  b.box(0,1.522,1.053,5.171,.313,9.042,stone)
  solid(0,y+1.522,1.053,5.171,.313,9.042)
  t.box(0,1.315,1.053,5.228,.084,9.1,brass)
  b.box(0,2.786,.82,3.759,2.285,5.897,navy)
  solid(0,y+2.786,.82,3.759,2.285,5.897)
  for(const s of sides) {
    t.push(s*1.881,0,.82,s*half)
    for(let i=-3;i<=3;i++) {
      const u=i*.783
      plate(t,u,2.772,.021,.688,1.973,i%2?glass:warm)
      plate(t,u-.161,3.144,.038,.102,.774,cream,.188)
      t.box(u+.367,2.794,.046,.089,2.31,.154,brass)
    }
    t.box(0,2.72,.054,5.77,.108,.181,teal)
    t.pop()
    for(let k=0;k<3;k++) {
      const x=s*(1.928-.492*k),h=2.251+k*.604
      b.box(x,1.668+h/2,.82,.41,h,2.37,stone)
      t.box(x,1.69+h/2,.82,.275,h+.091,2.586,brass)
      t.box(x,1.762+h/2,.82,.112,h+.124,2.661,neon)
      t.box(x,1.634+h,.82,.475,.24,2.664,teal)
      solid(x,y+1.668+h/2,.82,.41,h+.108,2.445)
    }
    for(const a of [0,1,2]) {
      t.box(s*(1.53-.51*a),-.733+a*.181,-7.204,2.463,.167,.375,brass)
      t.box(s*(1.53-.51*a),-.744+a*.181,-7.411,2.288,.072,.073,neon)
    }
  }
  b.box(0,4.432,.82,1.526,1.765,2.606,teal)
  b.box(0,5.477,.82,1.239,.448,2.286,brass)
  b.box(0,5.732,.82,.748,.39,1.791,neon)
  solid(0,y+4.731,.82,1.493,1.641,2.598)
  solid(0,y+5.696,.82,.904,.461,1.841)
  for(const s of sides) {
    t.push(0,0,.82+s*2.956,s<0?Math.PI:0)
    t.rod([0,2.791,-.126],[0,2.791,.223],1.059,brass,24)
    seal(t,0,2.791,.232,.949)
    t.pop()
    for(let k=-2;k<=2;k++)t.box(k*.227,4.615,.82+s*1.326,.097,1.202,.094,k%2?copper:lamp)
  }
  b.rod([0,-.423,-7.126],[0,-.423,-7.551],1.075,brass,24)
  b.push(0,-.423,-7.555,Math.PI)
  seal(b,0,0,.015,.944)
  b.pop()
  solid(0,y-.423,-7.337,1.989,1.997,.431)
}

function stripe(t,x,z,w,d,c) {
  tread(t,x,.016,z,w,d,c)
}

// Enamel arrow boards lie flush with both outside walks. The sight line
// from a board passes just outside the tower on that side of the channel.
function markers(t,s,island) {
  t.push(s*8.237,0,-4.947,-s*.03)
  stripe(t,0,0,1.672,4.423,ink)
  tread(t,0,.022,0,1.523,4.281,navy)
  for(const q of sides){
    tread(t,q*.721,.029,0,.044,4.236,brass)
    tread(t,0,.029,q*2.073,1.463,.088,brass)
    for(let k=0;k<3;k++){
      const z=-1.923+k*.572
      t.quad([0,.041,z],[q*.563,.041,z+.386],[q*.563,.041,z+.678],[0,.041,z+.307],k===0?red:k===1?gold:cream)
    }
    tread(t,q*.343,.035,1.803,.556,.073,red)
    tread(t,q*.421,.036,1.677,.371,.043,cream)
  }
  // Rotate the lettering flat without introducing a separate decal atlas.
  const flat={quad:(a,b,c,d,color)=>t.quad(...[a,b,c,d].map(([u,v,w])=>[u,w,-v]),color)}
  type(flat,island?'BKN':'NYC',0,-.535,.037,1.232,.631,lamp)
  type(flat,island?'PIER':'EAST',0,-1.029,.037,1.112,.244,paper)
  type(flat,island?'04':'RIVER',0,-1.375,.037,island?.683:1.118,.287,gold)
  t.pop()
  // White abrasive edge paint, scuffs and staggered metal covers inland.
  for(let k=0;k<6;k++) {
    const z=-1.884+1.508*k
    tread(t,s*8.267,.012,z,1.498,1.342,k%2?lead:steel)
    tread(t,s*8.266,.019,z+.684,1.372,.05,brass)
    for(let j=0;j<7;j++)tread(t,s*8.265,.023,z-.576+j*.188,1.132,.042,k%3?nickel:ink)
    tread(t,s*9.163,.026,z,.082,1.196,k%3===2?gold:cream)
  }
  for(let k=0;k<9;k++) {
    const x=s*(7.741+.113*k),z=2.264+.75*Math.sin(k)
    t.tri([x,.03,z],[x+s*.097,.03,z-.145],[x+s*.118,.03,z-.614],k%2?wash:paper)
  }
}

export function roof(site) {
  const {b,t,solid,island,wire}=site
  const y=wire+3.84
  b.push(0,y,0)
  t.push(0,y,0)
  b.box(0,-.353,0,18.9,.706,14.9,island?teal:oxide)
  solid(0,y-.353,0,18.9,.706,14.9)
  b.box(0,-.581,0,19.03,.112,15.031,brass)
  t.box(0,-.451,0,18.951,.066,14.951,navy)
  t.box(0,-.076,0,19.042,.124,15.066,copper)
  tread(t,0,.006,0,18.796,14.795,island?lead:felt)
  for(const s of sides){
    markers(t,s,island)
    const x=s*8.768
    t.box(x,-.318,0,.518,.412,15.16,navy)
    t.box(x,-.312,0,.249,.171,15.19,island?neon:lamp)
    t.box(s*9.481,-.368,0,.086,.11,14.551,island?neon:cream)
    for(let k=-6;k<=6;k++)t.box(s*9.501,-.317,k*1.085,.073,.388,.092,brass)
    for(const end of sides) {
      // The light fittings return under the eaves to leave the top clear.
      t.box(x,-.827,end*6.832,.578,.336,.535,navy)
      b.box(x,-.985,end*6.855,.368,.192,.341,end===1?dot:lamp)
      t.box(x,-1.074,end*6.855,.419,.079,.394,brass)
    }
  }
  if(island)crown(site,y)
  else worksRoof(site,y)
  b.pop()
  t.pop()
}
