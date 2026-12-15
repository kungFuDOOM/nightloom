// More harbour craft in the manner of today's city's boats (bows down
// local +x, the waterline at y 0): a sloop under sail, a deck barge for
// the tugs to push and tow, and a party boat strung with bulbs.
import {rng} from '../../world/batch.js'

const ink = 0x19223b, cream = 0xffeaca, canvas = 0xf3e3cf
const lamp = (color = 0xffcc7d, glow = 1.52) => ({color,kind:'light',glow})

// A pointed hull from half-breadths [x, half width] at the sheer, with
// a chine below it and a keel line.
function hull(b,lines,sheer,body,boot,deck) {
  const top = lines.map(([x,w]) => [[x,sheer,w],[x,sheer,-w]])
  const chine = lines.map(([x,w]) => [[x*.97,.15,w*.86],[x*.97,.15,-w*.86]])
  const keel = lines.map(([x,w]) => [x*.92,-.7,0])
  for (let i = 1; i < lines.length; i++) {
    for (const s of [0,1]) {
      const flip = s ? (a,b,c,d) => [d,c,b,a] : (a,b,c,d) => [a,b,c,d]
      b.quad(...flip(chine[i-1][s],chine[i][s],top[i][s],top[i-1][s]),body)
      b.quad(...flip(keel[i-1],keel[i],chine[i][s],chine[i-1][s]),boot)
    }
    b.quad(top[i-1][1],top[i][1],top[i][0],top[i-1][0],deck)
  }
  // The transom.
  b.quad(top[0][0],top[0][1],chine[0][1],chine[0][0],body)
}

// A sloop of about 11 m: white hull, a tall mast, main and jib drawn full.
export function sloop(b) {
  hull(b,[[-5,1.3],[-2.5,1.75],[0,1.8],[2.5,1.4],[4.6,.5],[5.6,0]],1.1,0xf1ede3,0x1f3b67,0xb88b62)
  b.box(-.8,1.55,0,3.2,.9,2.1,cream)
  b.box(-.8,1.6,0,2.4,.4,2.15,{color:0x314965,kind:'glass'})
  b.rod([.6,1.1,0],[.6,14.6,0],.11,ink,5)
  b.rod([.6,2.6,0],[-4.2,2.6,0],.08,ink,4)
  // Sails as two facets each, bellied a little to leeward.
  const belly = .7
  b.tri([.55,2.7,0],[-2,7.5,belly],[.55,14.2,0],canvas)
  b.tri([.55,2.7,0],[-4.2,2.7,0],[-2,7.5,belly],canvas)
  b.tri([.7,13.2,0],[2.6,6,belly*.8],[5.4,1.5,0],0xe8d8c8)
  b.tri([.7,13.2,0],[.7,1.9,0],[2.6,6,belly*.8],0xe8d8c8)
  b.box(.6,14.9,0,.18,.4,.18,lamp(0xfff1d8,1.6))
}

// A deck barge of about 58 m: a rusted box with a raked bow, coamings,
// and a load of stone, sand or boxed cargo by seed.
export function barge(b,seed = 1) {
  const r = rng(seed)
  const L = 58, W = 15, H = 2.6
  const rust = 0x6b3d36, rim = 0x8a5a44
  b.box(-2,H/2-.6,0,L-4,H+1.2,W,rust)
  // Raked bow.
  for (const s of [1,-1]) b.quad([L/2-4,-.6,s*W/2],[L/2+1,H,s*W/2],[L/2+1,H,0],[L/2-4,-.6,0],rust)
  b.quad([L/2-4,-.6,W/2],[L/2-4,-.6,-W/2],[L/2+1,H,-W/2],[L/2+1,H,W/2],rim)
  b.quad([L/2-4,H,W/2],[L/2+1,H,W/2],[L/2+1,H,-W/2],[L/2-4,H,-W/2],0x4e3a3e)
  b.box(-2,H+.35,W/2-.3,L-4,.7,.6,rim)
  b.box(-2,H+.35,-W/2+.3,L-4,.7,.6,rim)
  b.box(-L/2+.3,H+.35,0,.6,.7,W,rim)
  const load = r()
  if (load < .45) {
    // Heaps of stone.
    for (let i = 0; i < 4; i++) b.sphere(-20+i*12,H,0,6.5,2.6+r()*1.4,5.6,i%2 ? 0x7e7470 : 0x8d827a,8,4)
  } else if (load < .75) {
    b.sphere(-4,H,0,22,3.2,6.2,0xc2a06e,10,4)
  } else {
    const tints = [0x3d6a8a,0xb5523d,0x4f7d5a,0xc9a14a,0x6c4f7a]
    for (let i = 0; i < 4; i++) for (const z of [-3.1,3.1]) {
      const n = 1+Math.floor(r()*2)
      for (let k = 0; k < n; k++) b.box(-20+i*12.4,H+1.3+k*2.6,z,12,2.5,2.4,tints[Math.floor(r()*tints.length)])
    }
  }
  // Running lights at the corners.
  b.box(L/2,H+1,W/2-.4,.3,.3,.3,lamp(0x7dff9a,1.4))
  b.box(L/2,H+1,-W/2+.4,.3,.3,.3,lamp(0xff5a3a,1.4))
}

// A party boat of about 40 m: two glass decks lit warm, an open top deck
// under strings of bulbs, and a dark hull.
export function party(b) {
  const r = rng(77)
  hull(b,[[-19,4.6],[-10,5],[4,5],[13,4],[18,2],[20,0]],2.2,0x1d2440,0x6d2b3a,0x6b5560)
  for (const [y,len,half] of [[2.2,30,4.3],[5,25,3.9]]) {
    b.box(-3,y+1.45,0,len,2.9,half*2,0x26304f)
    for (let x = -3-len/2+1.2; x < -3+len/2-1; x += 1.9) for (const s of [1,-1]) {
      const warm = r() < .8
      b.box(x,y+1.55,s*(half+.02),1.5,1.7,.08,warm ? lamp(r() < .5 ? 0xffc977 : 0xffa65c,1.25+r()*.5) : lamp(0xe486ff,1.35))
    }
    b.box(-3,y+2.95,0,len+.6,.2,half*2+.4,cream)
  }
  // Wheelhouse forward on the top deck.
  b.box(6.5,9.1,0,3.2,1.8,4.2,cream)
  b.box(8.05,9.3,0,.1,.9,3.6,{color:0x314965,kind:'glass'})
  // Strings of bulbs from bow to stern over the top deck.
  const rail = 0x424057
  for (const x of [-15,-3,9]) b.rod([x,8,0],[x,11.5,0],.08,rail,4)
  const bulbs = [0xfff0c8,0xffcf6e,0xff8fb0,0x8fe0ff]
  for (const s of [-1,1]) {
    let k = 0
    for (let x = -17; x <= 16; x += 1.25) {
      const sag = 11.2-.9*Math.sin(((x+17)/12)*Math.PI)**2
      b.box(x,sag,s*3.6,.22,.22,.22,lamp(bulbs[k++%4],1.8))
    }
  }
}
