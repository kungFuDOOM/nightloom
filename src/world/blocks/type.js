import { signAtlas } from './type/atlas.js'
import { blades } from './type/blades.js'

const iron = {color:0x383245,kind:'iron'}
const angle = {color:0x533f4c,kind:'iron'}
const zinc = {color:0x787483,kind:'zinc'}

function print(b, uv, w, h, z, style) {
  const x = w/2, y = h/2
  b.quad([-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],style,uv)
}

function support(ctx, f, x, y, z, w, h, d, platform=false) {
  const s = Math.sin(f.yaw), c = Math.cos(f.yaw)
  const X = f.x + x*c + z*s, Z = f.z - x*s + z*c
  if (platform) ctx.solid(X,y,Z,w,h,d,{yaw:f.yaw,tag:'sign'})
  else ctx.box(X,y,Z,Math.abs(w*c)+Math.abs(d*s),h,Math.abs(d*c)+Math.abs(w*s))
}

// Width to height and share of spare wall above the design. Keep the main
// script over the neighbouring roofline and the ferry over the street trees.
const layouts = [
  [.98,.05], [1.11,.3], [.71,.26], [1.42,.04], [1.15,.21], [.45,.2], [.7,.27],
  [.77,.19], [.55,.12], [.405,.13], [6.1,.38]
]

function wall(art,uv,f) {
  const high = f.r.top - .95, avail = high + 14.5
  const [ratio, inset] = layouts[f.design]
  const width = Math.min(f.width - 1.35, avail * ratio)
  const h = width/ratio
  art.push(0, high - h/2 - inset*(avail-h), 0)
  print(art,uv,width,h,.041,{kind:'brick',glow:f.design===8?-.89:0})
  art.pop()
}

function roundel(art,uv,h,style) {
  const [u] = uv[0], [r] = uv[1], [,v] = uv[2]
  const y = h*.5-.55, m = (r+u)*.5, n = v-.116*(v-uv[0][1])
  const pos = i=>[.505*Math.cos(i*Math.PI/9),y+.505*Math.sin(i*Math.PI/9),.19]
  const uvAt = i=>[m+(r-u)*.48*Math.cos(i*Math.PI/9),n+(v-uv[0][1])*.094*Math.sin(i*Math.PI/9)]
  for(let i=0;i<18;++i) art.tri([0,y,.19],pos(i),pos(i+1),style,[[m,n],uvAt(i),uvAt(i+1)])
}

function blade(b,art,uv,f,ctx) {
  const i = f.design, [,glass,edge,paint,returns] = blades[i]
  const h = [4.4,5.5,4.5,5.1,4.7,4.6,5.2,6.2][i]
  const x = -.5*f.width + .63, y = -14.7 + h*.5, z = .92
  const body = {kind:'paint',color:returns}
  const trim = {kind:'paint',color:edge}
  const tube = {kind:'light',color:glass,glow:-1.62}
  const style = {kind:'paint',glow:[1.18,1.17,.79,1.06,1.04,1.26,1.03,1.24][i]}
  const round = i===0 || i===4 || i===5
  const offset = round ? -.49 : 0, panel = h+2*offset
  const vTop = uv[0][1]+.778*(uv[2][1]-uv[0][1])
  const crop = round ? [uv[0],uv[1],[uv[2][0],vTop],[uv[3][0],vTop]] : uv
  b.push(x,y,z)
  b.box(0,offset,0,.27,panel,1.03,body)
  b.box(0,offset,.525,.24,panel-.22,.04,{kind:'paint',color:paint})
  b.box(0,offset,.552,.046,panel-.34,.02,tube)
  b.box(.083,offset,.546,.016,panel-.34,.014,trim)
  if (round) {
    const y = h*.5-.55
    b.rod([-.17,y,0],[.17,y,0],.56,trim,18)
    b.rod([-.148,y,0],[.148,y,0],.568,body,18)
  }
  for (const end of [-1,1]) {
    const v = end * h * .38
    b.box(0,v,-.902,.3,.61,.1,iron)
    b.box(0,v,-.706,.14,.11,.5,zinc)
    b.beam([0,v-end*.25,-.85],[0,v,-.52],.048,.055,angle)
    b.box(0,offset+end*(panel*.5-.072),0,.335,.148,1.09,trim)
    b.box(0,offset+end*(panel*.5-.032),0,.35,.063,1.11,body)
    for (const p of [-1,1]) b.box(.14*p,offset,.5*end,.04,panel-.12,.03,trim)
    art.push(x,y,z,end*Math.PI/2)
    if (round) roundel(art,uv,h,style)
    art.push(0,offset,0)
    print(art,crop,.98,panel-.24,.153,style)
    art.pop()
    art.pop()
  }
  // A small fluted crown on the music hall, radio repair and hotel signs.
  if (i===1 || i>5) for(let j=-1;j<=1;j++) {
    const fin = .39 - Math.abs(j)*.2
    b.box(0,h*.5+fin*.5,.19*j,.23,fin,.12,body)
    b.box(0,h*.5+fin*.5,.19*j,.24,fin,.06,trim)
  }
  b.pop()
  support(ctx,f,x,y,z,.33,h,1.06)
}

function flood(b,x,y) {
  b.box(x,y-.12,.82,.077,.3,.06,iron)
  b.beam([x,y-.035,.84],[x,y+.18,1.16],.063,.054,angle)
  b.beam([x,y+.18,1.18],[x,y+.4,1.28],.47,.17,iron)
  b.beam([x,y+.21,1.09],[x,y+.43,1.19],.43,.04,{kind:'glass',color:0xffdfab,glow:-1.45})
}

// Service ladder, fused switch and the slack between clips on the lamp feed.
function service(b,w,h,floor,direction) {
  const ladder = direction*(w*.5-.41)
  const cabinet = -direction*(w*.5-.47)
  for (const p of [-1,1]) {
    const x = ladder+p*.23
    b.box(x,h*.5,-.374,.068,h,.078,iron)
    for (const y of [1.56,h-.22]) b.box(x,y,-.25,.061,.12,.32,angle)
  }
  const steps = Math.floor(h/.36)
  for(let i=1;i<steps;i++) b.box(ladder,h*i/steps,-.398,.47,.041,.051,zinc)
  b.box(cabinet,2.25,-.23,.62,.94,.28,iron)
  b.box(cabinet,2.29,-.39,.56,.79,.05,{kind:'zinc',color:0x72717a})
  b.box(cabinet+.18,2.24,-.43,.036,.19,.05,angle)
  b.box(cabinet,2.73,-.28,.73,.069,.46,zinc)
  b.box(cabinet-.11,1.18,-.22,.044,1.48,.044,zinc)
  b.box(cabinet+.11,1.42,-.28,.046,.86,.046,iron)
  b.box(cabinet-.11,.33,-.22,.2,.25,.2,iron)
  for(let i=-2;i<2;++i) {
    const x = i*w*.22, low = floor-.45-.08*(i%2)
    b.line([[x,floor-.12,.17],[x+w*.09,low,.13],[x+w*.17,low+.075,.17],[x+w*.22,floor-.12,.17]],
      .018,iron,4)
  }
}

function board(b,art,uv,f,ctx) {
  const width = Math.min(f.width-1.6,[14.5,15,13,14][f.design])
  const h = width*.34, x = 0, y = f.r.top, z = -1.59
  const floor = 1.13, bottom = floor+.47, top = bottom+h
  b.push(x,y,z)
  // Ribbed sheet-metal backing and metal caps.
  const columns = 12, spacing = width / columns
  for (let j=0;j<=columns;++j) {
    const a = (j-columns/2)*spacing
    b.box(a,bottom+h*.5,-.098,.06,h,.062,iron)
    if (j===0 || j===columns) b.box(a,bottom+h*.5,.03,.08,h+.11,.22,angle)
    if (j===columns) continue
    const color = (j+f.design)%3 ? 0x756771 : j%2 ? 0x786c72 : 0x635d69
    b.box(a+spacing*.5,bottom+h*.5,0,spacing,h,.16,{kind:'zinc',color})
  }
  for (const t of [bottom,top]) {
    const center = t===top ? -.124 : 0, depth = t===top ? .6 : .34
    b.box(0,t,center,width+.15,.13,depth-.03,angle)
    b.box(0,t+.055,center,width+.21,.039,depth,zinc)
  }
  for (const t of [bottom+.45,bottom+h*.51,top-.45]) b.box(0,t,-.148,width,.111,.09,iron)
  // Front service walk, narrow toe board and the lights facing the print.
  b.box(0,floor-.1,.4,width+.18,.14,1.29,iron)
  for (let j=-2;j<=2;j++) b.box(0,floor-.02,.4+j*.267,width+.2,.04,.248,j===1?iron:angle)
  b.box(0,floor-.098,1.04,width+.22,.15,.066,zinc)
  b.box(0,floor-.28,.84,width,.11,.08,iron)
  for (let j=-1.5;j<2;++j) flood(b,j*spacing*3,floor)
  service(b,width,top,floor,f.design%2?1:-1)
  // Five pairs of legs, each on its own pair of roof shoes.
  for (let j=-2;j<=2;++j) {
    const a = j*spacing*2.65
    b.box(a,top*.5,-.24,.181,top,.17,iron)
    b.box(a,floor-.24,-.57,.17,.15,3.16,iron)
    for (const foot of [-.24,-2.06]) {
      b.box(a,.115,foot,.61,.23,.63,angle)
      b.box(a,.238,foot,.43,.036,.46,iron)
    }
    b.beam([a,.15,-2.06],[a,top-.43,-.25],.14,.12,angle)
    b.beam([a,.11,-.24],[a,floor-.23,.93],.118,.088,iron)
    b.box(a,top-.49,-.34,.28,.43,.08,iron)
    if (j<2) {
      const end = a+spacing*2.65
      b.beam([a,.24,-.36],[end,top-.46,-.36],.078,.055,angle,[0,0,1])
      b.beam([a,top-.46,-.42],[end,.24,-.42],.078,.055,iron,[0,0,1])
    }
    // Three narrow proxies follow each angled knee. Leave the gaps between
    // the frames open so the player can run right up to the back of the sign.
    const rise = (top-.43)/3
    for (let k=0;k<3;++k) {
      const t = k+.5
      support(ctx,f,a,y+rise*t,z-2.06+t*.6,.172,rise,k===0 ? .94 : .65)
    }
  }
  b.pop()
  art.push(x,y+bottom+h*.5,z)
  print(art,uv,width-.058,h-.07,.119,{kind:'paper',glow:-.44})
  art.pop()
  support(ctx,f,x,y+floor*.5,z+.4,width+.2,floor,1.3,true)
  support(ctx,f,x,y+(floor+top+.074)*.5,z-.124,width+.1,top-floor+.074,.60,true)
}

export function lettering(low = false) {
  const atlas = signAtlas(low)
  function sign(b,art,f,ctx) {
    const uv = atlas[f.letter][f.design]
    if (f.letter==='wall') wall(art,uv,f)
    else if (f.letter==='board') board(b,art,uv,f,ctx)
    else blade(b,art,uv,f,ctx)
  }
  return {map:atlas.map,sign}
}
