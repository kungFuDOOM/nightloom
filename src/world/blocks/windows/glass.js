import { room } from './interiors.js'
import { reflection } from './reflections.js'

// From the strip of sky at the head of the window down to the sill.
const glass = [
  [
    ['#393451','#302448','#512e55'], ['#477491','#273d61','#193353'],
    ['#615594','#303252','#39355c'], ['#315572','#193849','#2c274c'],
    ['#653554','#351e3f','#573954'], ['#344d72','#26315e','#192045'],
    ['#7283b3','#383966','#493257'], ['#302d4b','#182139','#171c35']
  ], [
    ['#574876','#854265','#fb985a'], ['#534e84','#886586','#dda17a'],
    ['#406e98','#555782','#8495ad'], ['#ab6570','#c87059','#693044'],
    ['#6f456b','#923857','#f99657'], ['#347194','#549c99','#3b4667'],
    ['#5a3754','#e67f51','#a44c56'], ['#675989','#603655','#ef7e86']
  ], [
    ['#c45a4b','#ffe69a','#ef824f'], ['#cc666a','#f19b60','#ffc669'],
    ['#f49d5e','#ffc776','#eb7346'], ['#bc545b','#ff9661','#ffbf86'],
    ['#fb954d','#ffda84','#fd9954'], ['#9985a4','#f9d2a5','#ffb575'],
    ['#ffb376','#ffd387','#ff9055'], ['#6287b0','#85cec8','#b4c894']
  ]
]

function shade(d, y, w, light, slats) {
  const { c, rect, poly, fade, random } = d
  const cloth = ['#585678','#806078','#cc715b'][light]
  const fold = ['#272642','#51344e','#803349'][light]
  const edge = ['#a3bbdb72','#ff989680','#ffe39cc9'][light]
  c.save()
  c.translate(0,y)
  c.rotate((random() - .5)*.045)
  rect(fade(0,-120,0,0,fold,cloth),0,-200,w,200)
  if (slats) {
    const t = 12 + 9*random()
    for (let h = -6; h > -y; h -= 6) {
      rect('#1913314a',0,h,w,2)
      rect(edge,0,h+2,w,.8)
    }
    for (const x of [t,w-t]) {
      rect('#20153866',x,-190,1.5,190)
      rect('#fff0af36',x+1.5,-190,.9,190)
    }
  } else {
    const x = w * (.45 + random() * .1)
    rect(fold,x,0,1,18)
    poly(fold,x+.5,15,x+3,20,x-2,20)
    rect('#e5bcaa24',0,-6,w,3)
  }
  rect(fold,0,-3,w,4)
  rect(edge,0,.7,w,1.2)
  c.restore()
}

function curtain(d, x, side, light) {
  const { c, random, poly, path, fade } = d
  c.save()
  c.translate(x,0)
  c.scale(side * (.55 + random() * .9),1)
  const ink = fade(0,0,23,82,'#1e183c',['#282041','#632849','#ab4953'][light])
  path(ink,'M-3 0 L35 0 Q34 75 12 119 Q27 166 24 200 L-4 200Z')
  poly('#ff73903a',9,0,24,0,10,110,9,124,17,195,10,186,6,125)
  poly('#2b0f375e',15,0,19,0,8,101,8,124,15,195,11,186,7,125)
  path('#ffb98942','M29 0 L35 0 Q34 75 12 119 Q29 166 24 200 L18 196 Q20 166 11 119 Q30 50 29 0Z')
  path('#ffccb359','M35 20 Q34 75 12 119 Q30 52 35 20Z')
  poly('#ffcd9445',-2,118,14,116,13,119,-2,122)
  c.restore()
}
function ceiling({ poly, rect, random }, w, idx, light) {
  const y = 28 + random()*44
  const end = y + 22*random() - 11
  poly(light===2 ? '#72264e59' : '#3120447a',0,0,w,0,w,end,0,y)
  poly('#ffd69d43',0,y,w,end,0,y+3)
  if (w===200 && idx%3===0) {
    const x = 33+random()*86
    const h = y-10
    poly('#391e3e5d',x-17,0,x-5,0,x+42,h,x+39,h)
    rect('#24133770',0,h-2,w,3)
    rect('#eb78598e',0,h+1,w,1)
  }
}

export function glasswork(d, type, idx, light, w) {
  const { rect, fade, random } = d
  const steel = type === 'steel'
  const hues = glass[light]
  // Shift hues between rows so the same drape can catch different light.
  // Keep long runs of illuminated factory windows in one warm family.
  const shift = (type === 'arch' ? 2 : 0) + 3*Math.floor(idx/8)
  const paint = hues[(idx + shift) % hues.length]
  rect(fade(5,10,w*.6,191,...paint),0,0,w,200)
  if (light && (idx%3===0 || steel && idx===5)) ceiling(d,w,idx,light)
  room(d,type,idx,w,light)
  if (!steel) {
    const drape = (idx + (type === 'arch' ? 2 : 0)) % 8
    if (drape === 1 || drape === 7) {
      curtain(d,8,1,light)
      if (drape === 1) curtain(d,84,-1,light)
    } else if (drape === 0 || drape === 4 || drape === 6) {
      shade(d, 57 + (drape === 0 ? 120 : 63)*random(),w,light,drape !== 4)
    }
  }
  reflection(d,w,light,idx)
  rect(fade(0,7,0,36,'#1813317d','#18133100'),0,7,w,29)
  rect(fade(0,163,0,191,'#23163200','#2316324f'),0,163,w,28)
}
