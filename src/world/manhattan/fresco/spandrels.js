import {bays} from '../../borough/fronts.js'
import {pens} from './pens.js'
import {letter} from './plates.js'

// Paint only the brick between lintel and sill. Leave the projecting
// piers and the full windows, including the rooms behind them, intact.
export function imprint(p,f,row,first,keys) {
  const {x0,w,y0,h,wh,sill}=bays(f)
  const y=y0+row*h+sill-(h-wh)*.5, height=h-wh-.46
  const style={kind:f.m.kind,ao:.94}
  p.face(f,Infinity,b=>{
    keys.forEach((key,i)=>letter(b,key,x0+w*(first+i),y,.014,w-1.18,height,style))
  },'fresco')
}

export function starlingHotel(p,f) {
  // Slender enamel inlay in the first complete pier after the corner.
  const {x0,w,ww,h,y0}=bays(f)
  p.face(f,Infinity,b=>letter(b,'starling',x0+w*.5,y0+h*4.4,.014,w-ww-.30,4.36*h,{kind:'glass'}),'fresco')
}

// Deep Cuts puts up a fresh concert bill on the second bricked-up
// opening in the goods lift. Every third opening is a working vent.
export function openMic(p,f) {
  const {x0,w,y0,h,ww,wh,shaft,sill}=bays(f)
  if(shaft<0)return
  const x=x0+shaft*w,y=y0+2*h+sill+wh*.5
  p.face(f,Infinity,b=>letter(b,'booth',x,y,.014,ww-.29,1.63,{kind:'paper'}),'fresco')
}

const milk='#fff0bd', cream='#f6d493', gold='#ffb855', rust='#a8372b', tomato='#f45536',
  teal='#194957', mint='#69c7b5', blue='#374571', tar='#241f38'

// Gilt capitals on sea-green porcelain. The bird banks toward the star.
export function starling(c) {
  const {slab,path,line,wash,type,star}=pens(c)
  slab(wash(0,0,28,0,'#356878','#10263c','#184653'),0,0,28,504)
  line('#be7c4f',1.6,'M1 0V504M27 0V504')
  for(const y of [4,10,16,486,492,498])slab(gold,5,y,18,2)
  star(milk,18,33,13,.54)
  path(gold,'M3 32Q9 47 15 45L19 42L25 43L19 46Q18 51 12 53L5 63L8 53L4 54L8 50Q4 48 3 32')
  path(milk,'M4 54Q15 49 23 30Q23 49 4 54')
  const name='STARLING'
  for(let i=0;i<name.length;i++){
    const ch=name[i],w=ch==='I'?6:19,x=(28-w)/2,y=75+51*i
    type('#227683',ch,x+1,y+3,w,38)
    type('#ffdb92',ch,x,y,w,38)
  }
  star(milk,14,479,6)
}

// The bindery beside the library. An open book takes wing in the
// middle panel. Both words still show the red undercoat of the leaf.
function gilt(c,word) {
  const {type,path}=pens(c)
  path(teal,'M0 1H160V27H0')
  type(rust,word,12,5,140,22,4)
  type(milk,word,10,3,140,22,4)
}

export function gull(c){gilt(c,'GULL')}
export function press(c){gilt(c,'PRESS')}

export function book(c) {
  const {daub,line,path,slab}=pens(c)
  slab(teal,0,1,160,26)
  daub(tomato,80,14,13)
  line(gold,2,'M2 10H25M2 15H34M2 20H48M135 10H158M126 15H158M112 20H158')
  path(cream,'M24 6L72 15L80 23L88 15L136 6Q113 23 80 25Q47 23 24 6')
  path(teal,'M34 8Q72 8 80 17Q88 8 126 8L118 14Q93 13 80 22Q67 13 42 14')
  path(milk,'M32 2Q71 1 80 18Q89 1 128 2L114 10Q92 10 80 20Q68 10 46 10')
}

export function booth(c) {
  const {daub,type,slab,line,star,path,turn}=pens(c)
  path(tomato,'M2 5L152 1L149 62L0 64')
  path(rust,'M1 44L143 3L149 62L0 64')
  turn(32,32,-.27)
  c.translate(-32,-32)
  daub(milk,32,32,27)
  // Ribbon microphone in a horseshoe yoke.
  c.beginPath()
  c.roundRect(21,10,22,31,10)
  c.fillStyle=tar
  c.fill()
  for(let i=0;i<5;i++)slab(milk,25,15+i*5,14,2)
  line(tar,3,'M17 26V33C17 52 47 52 47 33V26M32 47V54M21 54H43')
  c.restore()
  type(tar,'OPEN',66,9,75,17,3,.07)
  type(tar,'MIC',67,30,71,29,2,.09)
  type(milk,'MIC',65,28,71,29,2,.09)
  star(cream,61,12,7)
  star(cream,143,49,8)
}

// Across the street, a ghost ad for the recording booth that
// used to cut one song for a quarter.
export function voice(c) {
  const {type,turn,path,line,star}=pens(c)
  path(teal,'M1 6L167 1L166 59L2 64')
  turn(6,10,-.038)
  line(mint,2,'M2 8H33M120 8H152')
  star(gold,24,8,8)
  star(gold,130,8,8)
  type(cream,'YOUR',40,0,72,15,4)
  type(tar,'VOICE',4,21,148,29,2,.09)
  type(milk,'VOICE',2,19,148,29,2,.09)
  c.restore()
}

export function disc(c) {
  const {daub,path,type,turn,arc,star,write,line}=pens(c)
  daub(tar,32,32,32)
  for(let i=0;i<4;i++)arc(blue,32,32,16+i*4,1.8)
  path('#94dacf99','M21 3L30 2L31 22M34 61L45 58L34 42')
  daub(tomato,32,32,13)
  daub(milk,32,32,3)
  star(milk,18,18,8)
  turn(50,11,-.082)
  path(rust,'M-6 15H108L113 49L-4 48')
  type(cream,'ON',12,-4,36,16,3,.08)
  type(tar,'WAX',2,21,104,29,2,.16)
  type(milk,'WAX',0,18,104,29,2,.16)
  type(gold,'25',65,-2,23,14)
  write(gold,'C',91,1,6,9,2.8)
  line(gold,1.2,'M95 -2L93 13')
  c.restore()
}
