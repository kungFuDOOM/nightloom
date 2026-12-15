// THE INTERFACE between the screens' geometry (times.js, the layout here)
// and their content (the material). The screens are one geometry, built in
// world coordinates, every screen one quad (4 vertices, wound lower left,
// lower right, upper right, upper left as seen from in front), and carry:
//   screen (vec4 attribute): x, y the place within the screen, 0 to 1 from
//          its lower left corner; z the screen's id (0, 1, 2 ... unique in
//          the square; -1 on anything that is not a screen: neon edges and
//          rails, the ball's facets); w its aspect, width over height;
//   normal: its facing, the outward normal in world space (screens stand
//          upright, so the facing's yaw is atan2(normal.x, normal.z));
//   surface.x (kind): what it plays: 0 still, 1 cycle, 2 ticker, 3 flood,
//          15 neon (see the list below); surface.y (glow): its phase, 0-1;
//   color: white on pictures, the colour of a flood or neon;
//   uv:    for pictures, the cell of the sheet below it starts on (a ticker:
//          the run of its news band, TICKER metres to the sheet's width).
// A curved screen is several quads with one id, x running on across them.
// A material for the same geometry may read any of these and ignore the
// rest; screenLook below reads uv, kind, glow and colour.
//
// The screens of Times Square: one sheet of pictures, painted once with the
// city's own sign art (the rooftop boards and posters of uptown's marks,
// the theatre and harbour posters of the old island's murals, the enamel
// blades) and its sign painter's letters, and one material that plays it.
// Every screen is a quad on the sheet; what it does is chosen by its kind
// and done on the card, so a square of moving screens costs one draw and
// no work a frame:
//   still  (kind 'plain')  one picture, with the sheen of a screen;
//   cycle  (kind 'brick')  slides on to the next picture of its row now
//                          and then, each screen at its own pace;
//   ticker (kind 'stone')  a news band scrolling sideways;
//   flood  (kind 'paint')  a field of its own colour, rippling;
//   neon   (kind 'light')  a lit edge or letter, with chasing lights.
// A screen's glow carries its phase (0 to 1), so no two keep time.
import {BufferAttribute,CanvasTexture,FrontSide,RepeatWrapping} from 'three'
import {caps,dot,glint,rect,wash} from '../../world/uptown/marks/ink.js'
import {ferry,goldfin,skates,garden} from '../../world/uptown/marks/paper.js'
import {lark,echo} from '../../world/uptown/marks/posters.js'
import {enamel,faces} from '../../world/uptown/marks/neon.js'
import {heron,claw,liner,pearl,vigil,courier,dancer,avery,salt,ink,encore} from '../../world/manhattan/fresco/art.js'

// The sheet, in its own pixels: bands of cells of one shape each, the
// cells of a row side by side across the whole sheet (so a slide to the
// next cell is a step of one cell's width).
export const SHEET = 2048
export const BANDS = {
  wide:{y:0,w:512,h:192,rows:2},       // 8:3 boards
  tall:{y:384,w:256,h:512,rows:2},     // 1:2 posters and blades
  square:{y:1408,w:256,h:256,rows:2},  // square screens
  ticker:{y:1920,w:2048,h:64,rows:2}   // two news bands, 64 m long each
}
// The ticker's metres per sheet width.
export const TICKER = 64

// Made-up headlines in the sign painter's letters (A to Z, 3, 9, stops).
const NEWS = [
  'CITY SWINGS HIGH TONIGHT . RAIN CLEARS BY NINE . FERRY RUNS LATE . SKATES OUT ON THE POND . ',
  'NEW SHOW OPENS ON FORTY SEVENTH . BRIDGE LIGHTS UP AT NINE . WARM NIGHT AHEAD . HOLD ON TIGHT . '
]
const WORDS = ['TONIGHT','LIVE','ENCORE','OPEN LATE','DANCE','SHOW','THE BIG SWING','MIDNIGHT','STARS','ROOFTOP',
  'MATINEE','GLITTER','SKYLINE','JAZZ','NEON NIGHTS','ZIPPER']
const INKS = [['#ff3d7f','#ffd25a'],['#1fb6ff','#fff4d0'],['#7a3cff','#84ffeb'],['#ff7a1a','#2a1438'],
  ['#18d68c','#101426'],['#ffd23a','#d61f3a'],['#d61f3a','#fff0c8'],['#2848ff','#ffb25a']]

// A word board: a lit ground, the word in tubes, stars round it.
function board(c,w,h,i) {
  const [ground,tube] = INKS[i%INKS.length], word = WORDS[i%WORDS.length]
  rect(c,wash(c,0,0,w*.3,h,ground,'#140f24',ground),0,0,w,h)
  rect(c,'#0000002a',0,h*.72,w,h*.28)
  const lw = Math.min(w*.86,h*.42*word.length*.9), lh = Math.min(h*.42,lw/word.length*1.6)
  caps(c,word,(w-lw)/2,(h-lh)/2,lw,lh,tube+'55',Math.max(10,lh*.32))
  caps(c,word,(w-lw)/2,(h-lh)/2,lw,lh,tube,Math.max(6,lh*.16))
  caps(c,word,(w-lw)/2,(h-lh)/2,lw,lh,'#fffbea',Math.max(2,lh*.05))
  for (let k = 0; k < 9; k++) glint(c,'#fff6d0',w*((k*.37+.11*i)%1),h*((k*.61+.23*i)%1)*.9,3+(k%3)*2)
  for (let k = 0; k < w; k += 14) dot(c,k%28 ? tube : '#fffbea',k+7,h-6,2.6)
}

// Draw `art` (drawn in sw by sh of its own units) to fill w by h, centred,
// on a ground for any margin.
function fit(c,w,h,sw,sh,art,ground = '#120d22') {
  rect(c,ground,0,0,w,h)
  const s = Math.min(w/sw,h/sh)
  c.save()
  c.translate((w-sw*s)/2,(h-sh*s)/2)
  c.scale(s,s)
  c.beginPath()
  c.rect(0,0,sw,sh)
  c.clip()
  art(c)
  c.restore()
}

const square = [heron,claw,liner,pearl,vigil,courier,dancer,avery]

function paintSheet(scale) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SHEET*scale
  const c = canvas.getContext('2d')
  c.scale(scale,scale)
  rect(c,'#120d22',0,0,SHEET,SHEET)
  const cell = (band,i,draw) => {
    const b = BANDS[band], n = SHEET/b.w
    const x = (i%n)*b.w, y = b.y+Math.floor(i/n)*b.h
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,b.w,b.h)
    c.clip()
    draw(b.w,b.h)
    c.restore()
  }
  // Wide: the rooftop boards, the harbour boards, a word board.
  for (const [i,art] of [ferry,goldfin,skates,garden].entries()) cell('wide',i,(w,h) => fit(c,w,h,800,300,art))
  for (const [i,art] of [salt,ink,encore].entries()) cell('wide',4+i,(w,h) => {
    board(c,w,h,i+3)
    c.save()
    c.translate(w-h*244/148-8,0)
    fit(c,h*244/148,h,244,148,art)
    c.restore()
  })
  cell('wide',7,(w,h) => board(c,w,h,6))
  // Tall: the two posters, the enamel blades on a ground, and the square
  // posters over a word.
  cell('tall',0,(w,h) => fit(c,w,h,400,800,lark))
  cell('tall',1,(w,h) => fit(c,w,h,400,800,echo))
  for (let i = 0; i < faces.length; i++) cell('tall',2+i,(w,h) => {
    board(c,w,h,i)
    fit(c,w*.5,h,100,760,cc => enamel(cc,i),'#0000')
  })
  for (let i = 0; i < 6; i++) cell('tall',10+i,(w,h) => {
    board(c,w,h,i+8)
    fit(c,w,w,244,244,square[(i+2)%square.length])
  })
  // Square: the murals' posters, then word boards.
  for (const [i,art] of square.entries()) cell('square',i,(w,h) => fit(c,w,h,244,244,art))
  for (let i = 0; i < 8; i++) cell('square',8+i,(w,h) => board(c,w,h,i+2))
  // The tickers: amber letters on black, white on blue, a stop between items.
  for (const [i,text] of NEWS.entries()) cell('ticker',i,(w,h) => {
    rect(c,i ? '#0d1a4a' : '#0b0a12',0,0,w,h)
    const items = text.split(' . ').filter(Boolean)
    let x = 8
    const unit = (w-16)/text.length
    for (const item of items) {
      const lw = unit*item.length
      caps(c,item,x,10,lw,h-20,i ? '#f4f8ff' : '#ffc23a',7)
      x += lw+unit*3
      dot(c,i ? '#ff3d5a' : '#ff7a1a',x-unit*1.5,h/2,7)
    }
    rect(c,'#ffffff22',0,0,w,3)
    rect(c,'#00000044',0,h-3,w,3)
  })
  return canvas
}

// The corners [u,v] of cell i of a band, for a quad wound as the batch's
// rectangles are (lower left, lower right, upper right, upper left); a
// ticker cell gives a run `len` metres long from a place along its band.
export function cellUV(band,i,{len = 0,from = 0} = {}) {
  const b = BANDS[band], n = SHEET/b.w, inset = 2
  const x0 = (i%n)*b.w, y0 = b.y+Math.floor(i/n)%b.rows*b.h
  let u0 = (x0+inset)/SHEET, u1 = (x0+b.w-inset)/SHEET
  if (band === 'ticker') { u0 = from; u1 = from+len/TICKER }
  const top = 1-(y0+inset)/SHEET, bottom = 1-(y0+b.h-inset)/SHEET
  return [[u0,bottom],[u1,bottom],[u1,top],[u0,top]]
}

// How many cells a band has.
export const cells = band => SHEET/BANDS[band].w*BANDS[band].rows

export const play = /* glsl */`
{
  // Times Square's screens: the sheet played by kind (times-screens.js).
  float phase=vSurface.y;
  vec2 uv=vCard;
  vec2 gx=dFdx(vCard), gy=dFdy(vCard);
  float row=(1.-uv.y)*${SHEET}.;
  float n=row<${BANDS.tall.y}.?${SHEET/BANDS.wide.w}.:(row<${BANDS.ticker.y}.?${SHEET/BANDS.tall.w}.:1.);
  vec3 ink=mark.rgb;
  if(k==1){
    float f=time/(4.2+3.*phase)+phase*17.;
    float slide=floor(f)-1.+smoothstep(0.,.06,fract(f));
    uv.x=fract(uv.x+slide/n);
    ink=textureGrad(card,uv,gx,gy).rgb;
    // The new picture comes in bright.
    ink*=1.+.6*(1.-smoothstep(.06,.12,fract(f)))*step(.06,fract(f));
  } else if(k==2){
    uv.x=fract(uv.x+time*.085+phase);
    ink=textureGrad(card,uv,gx,gy).rgb;
  }
  if(k==3){
    float wave=sin(dot(p,vec3(.23,.31,.23))-time*(1.6+phase)+phase*6.283);
    ink=vTint*(.5+.55*smoothstep(-.35,.35,wave));
  } else if(k==15){
    float run=fract(dot(p,vec3(.17,.11,.17))-time*(1.+phase)+phase);
    ink=vTint*(.62+.6*step(.55,run));
  } else if(k<3) ink*=vTint;
  // Close by, the rows of lamps; a broad sheen sweeps the glass.
  float near=1.-smoothstep(12.,44.,dist);
  ink*=1.-.2*near*(.5+.5*sin(vCard.y*${SHEET}.*3.1416));
  float sheen=smoothstep(.97,1.,sin(dot(p.xz,vec2(.045))+p.y*.07-time*.8+phase*6.283));
  lit=ink*(1.18+.55*night)*(1.+.3*sheen);
}
`

let painted = null
// The material every screen of the square wears.
export function screenLook(ctx) {
  painted ??= paintSheet(ctx.low ? .5 : 1)
  const map = new CanvasTexture(painted)
  map.wrapS = RepeatWrapping
  return ctx.material({name:'Times Square screens',side:FrontSide,map,finish:play,
    opacity:1,transparent:false,depthWrite:true,alphaTest:0})
}

// Screen styles: a still, a cycle, a ticker; a flood or a neon of a colour.
export const still = phase => ({color:0xffffff,kind:'plain',glow:phase})
export const cycle = phase => ({color:0xffffff,kind:'brick',glow:phase})
export const ticker = phase => ({color:0xffffff,kind:'stone',glow:phase})
export const flood = (color,phase) => ({color,kind:'paint',glow:phase})
export const neon = (color,phase) => ({color,kind:'light',glow:phase})

// The screens' own attribute (see the interface above): mark(S) before a
// screen's quad and done(S, w, h) after it; neon and other parts are left
// at id -1. place(S, geometry) writes the attribute once S is built.
export function tracker() {
  const list = []
  let start = 0, id = 0
  return {
    mark(S) { start = S._count },
    // part [k, n]: quad k of n across one curved screen (its x runs on).
    done(S,w,h,{part} = {}) {
      if (part && part[0] > 0) id--
      list.push([start,S._count,id++,part ? w*part[1]/h : w/h,part])
    },
    place(geometry) {
      const n = geometry.getAttribute('position').count, a = new Float32Array(4*n)
      for (let i = 0; i < n; i++) a[4*i+2] = -1
      const corners = [[0,0],[1,0],[1,1],[0,1]]
      for (const [s,e,k,aspect,part] of list) for (let v = s; v < e; v++) {
        const [u,w] = corners[(v-s)%4]
        a.set([part ? (part[0]+u)/part[1] : u,w,k,aspect],4*v)
      }
      geometry.setAttribute('screen',new BufferAttribute(a,4))
      return list.length
    }
  }
}
