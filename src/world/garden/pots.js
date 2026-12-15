import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three'

const dark = {color:0x3b2832,kind:'sand',ao:.67}
const fired = {kind:'ceramic',color:0xd77355}
const bright = {kind:'ceramic',color:0xee9964}
export const earth = 0xbd654b
export const straw = 0xe39261
export const milk = 0xd8c79e
export const teal = 0x437e7b
export const iron = {color:0x2f394e,kind:'iron'}
export const brass = {color:0xe2a751,kind:'zinc'}
export const seam = {color:0xffcb85,kind:'zinc',glow:.24}

export function pot(b, x,y,z, radius, color=earth, fill=true, n=10) {
  const h = radius*1.42, body = {kind:'ceramic',color}
  const rim = color === earth ? fired : color === straw ? bright : body
  const band = (t,u,a,d,s,cap=false) => b.rod([x,y+h*t,z],[x,y+h*u,z],a*radius,s,n,d*radius,cap)
  band(0,.85,.65,.935,body)
  band(.79,1,1,1,rim)
  if (radius>.186) {
    band(.718,.746,.896,.903,{...body,ao:.57})
    band(.783,.814,1.012,1.009,{...body,ao:.76})
    band(.961,.994,1.007,1.008,color===teal ? {color:0x99d4bc,kind:'ceramic'} : bright)
    if (color===teal || color===milk) {
      band(.843,.863,1.007,1.007,color===teal ? {color:0xe2c990,kind:'ceramic'} : teal)
      band(.532,.58,.838,.851,color===teal ? {color:0xbcd6af,kind:'ceramic'} : iron)
    }
  }
  band(1,.992,1,.88,color === earth ? bright : body)
  band(.992,.94,.88,.87,{...body,ao:.64})
  if (fill) band(.91,.941,.89,.88,dark,true)
  else {
    band(.94,.1,.87,.6,{...body,ao:.51})
    band(.01,.12,.66,.62,{...body,ao:.48},true)
  }
  return y+h*.94
}

export function tube(b, points, radius, color, segments=18, sides=5) {
  const curve = new CatmullRomCurve3(points.map(a => new Vector3(...a)))
  b.mesh(new TubeGeometry(curve,segments,radius,sides,false),color)
}

export function wateringCan(b,x,y,z,angle) {
  b.push(x,y,z,angle)
  const zinc = {color:0x628b8b,kind:'paint'}
  const rim = {color:0x98bfb4,kind:'zinc'}
  b.rod([0,.008,0],[0,.289,0],.163,zinc,18,.147)
  b.rod([0,0,0],[0,.018,0],.167,iron,18,.167,false)
  b.rod([0,.276,0],[0,.294,0],.15,rim,18,.15,false)
  b.rod([0,.287,0],[0,.296,0],.112,iron,16)
  b.rod([-.145,.084,0],[-.407,.284,0],.041,zinc,12,.015)
  b.rod([-.407,.284,0],[-.436,.313,0],.014,brass,12,.051)
  b.rod([-.436,.313,0],[-.441,.317,0],.052,seam,12)
  tube(b,[[-.114,.278,0],[-.103,.381,0],[-.026,.419,0],[.11,.416,0],[.166,.364,0],[.161,.256,0]],.012,rim,12)
  tube(b,[[.136,.267,0],[.238,.262,0],[.245,.141,0],[.196,.039,0],[.15,.035,0]],.013,zinc,12)
  b.rod([0,.42,0],[.1,.416,0],.015,{color:0xb96e49,kind:'wood'},8)
  b.rod([-.142,.234,0],[-.311,.208,0],.006,rim,6)
  b.pop()
}
