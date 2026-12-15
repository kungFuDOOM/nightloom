import { CanvasTexture } from 'three'
import { rng } from '../batch.js'

// Four family resemblances. The same cobalt-black ink runs through all of
// them, even the chalky white flights on the pied racer.
const birds = [
  ['#485572','#41445f','#71a5a9','#935695','#9a9eb6','#b6bed3','#697594','#272c49','#555b79'],
  ['#f4efdf','#d4d1d6','#649894','#746095','#eae8df','#f9f5e7','#aaaaba','#404057','#dbd6cf'],
  ['#946058','#743f49','#c9886f','#aa5564','#c78a78','#e8baa1','#965653','#65384a','#b77c72'],
  ['#373555','#282a49','#428e8b','#72488a','#555a79','#787f9a','#413953','#201d39','#393958']
]

export function plumage() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const g = canvas.getContext('2d',{willReadFrequently:true})
  const ink = '#19192f', cream = '#fff7df'
  const random = rng(2651)
  function gradient(stops,x,y,x2,y2) {
    const wash = g.createLinearGradient(x,y,x2,y2)
    for (const [u,c] of stops) wash.addColorStop(u,c)
    return wash
  }
  function fill(color,d,alpha=1) {
    g.fillStyle = color
    g.globalAlpha = alpha
    g.fill(new Path2D(d))
  }
  function wash(paint,x,y,w,h,alpha=1) {
    g.fillStyle = paint
    g.globalAlpha = alpha
    g.fillRect(x,y,w,h)
  }

  birds.forEach(([cap,hood,jade,wine,breast,silver,slate,bar,tips],index) => {
    g.save()
    g.translate((index%2)*512, (index>>1)*512)
    // Throat. One clear prismatic edge, then dry flecks tapering off
    // into softer feathers on the breast.
    wash(cream,0,0,512,512)
    wash(gradient([[0,cap],[.21,cap],[.29,hood],[.43,bar],[.64,breast],[.89,slate],[1,bar]],0,21,0,226),0,0,254,239)
    fill(bar,'M0 49 Q46 56 75 52 L65 57 Q128 55 182 33 Q144 56 91 61 Q30 59 0 66Z',.42)
    fill(cream,'M36 39 Q77 19 165 24 L137 29 L165 30 Q76 25 36 39Z',.24)
    fill(ink,'M36 56 L82 66 L78 69 L131 66 L87 72 L104 74 L51 73Z',.33)
    fill(hood,'M0 66 Q55 81 108 72 T254 59 L254 110 Q121 151 0 139Z')
    fill(gradient([[0,hood],[.37,jade],[.84,jade],[1,hood]],0,80,245,82),
      'M0 81 Q44 84 96 70 L89 76 Q145 65 213 64 L193 69 L251 68 L251 95 Q174 90 104 105 L122 98 Q78 112 0 114Z')
    fill(gradient([[0,wine],[.74,wine],[1,bar]],26,0,170,0),
      'M0 98 Q51 108 100 92 L92 99 L145 92 L129 98 L172 92 L155 111 L183 107 Q134 129 50 128 L74 121 Q42 130 0 125Z',.92)
    fill(breast,'M0 132 Q19 145 48 134 L42 141 L86 130 L72 139 L150 117 L162 150 L0 179Z',.65)
    for(let row=0;row<9;row++) for(let i=0;i<18;i++){
      const x=14*i+random()*9,y=73+row*9+Math.cos(x*.014)*6+random()*7
      const h=5+random()*8, w=4+random()*6
      const shade = row>6 ? breast : row>3 ? wine : jade
      g.save()
      g.translate(x,y)
      g.rotate(-.62+.94*random())
      fill(random()<.6?ink:cream,`M-${w} 0 Q-1 ${h+3} ${w} 1 L1 ${h}Z`,.12+random()*.21)
      fill(random()<.13?cream:shade,`M-${w} 0 Q-1 ${h-2} ${w} 1 Q${w} ${h} 1 ${h-1}Z`,.34)
      g.restore()
    }
    if (index===1) {
      fill(cream,'M0 64 Q42 67 54 76 L44 77 L58 86 L49 83 L45 91 Q27 89 27 100 Q19 97 0 118Z')
      fill(silver,'M254 43 Q186 48 174 64 L194 61 L183 74 L200 69 L205 76 L254 73Z')
    }
    // Tail fan, dark terminal band and a narrow pale selvedge.
    wash(gradient([[0,slate],[.59,tips],[.63,bar],[.87,ink],[.91,breast],[1,slate]],0,18,0,199),260,0,221,233)
    for(let i=0;i<9;i++) {
      const x=277+i*23
      fill(ink,`M${x+6} 26 L${x-2} 193 L${x+5} 192Z`,.48)
      fill(silver,`M${x+9} 58 L${x+5} 184 L${x+7} 173Z`,.58)
    }
    // Flight feathers. This drawing is attached to the wing in both
    // positions, so the paired bars unroll with the arm.
    wash(gradient([[0,silver],[.22,breast],[.54,breast],[.68,slate],[.75,tips],[1,bar]],8,248,467,371),0,241,512,271)
    fill(silver,'M0 245 L400 245 L454 278 Q280 248 249 302 Q156 277 0 335Z',.6)
    for(let f=0;f<10;f++) {
      const y=258+22*f
      fill(ink,`M246 ${y-7} L507 ${y+3} L504 ${y+9} L341 ${y+4}Z`,.63)
      fill(cream,`M265 ${y-7} L505 ${y} L401 ${y-2}Z`,.36)
      fill(silver,`M250 ${y-2} Q302 ${y+2} 495 ${y+11} L491 ${y+21} Q341 ${y+6} 250 ${y+6}Z`,.22)
    }
    // Broken scallops on the coverts. A checked wing has a much heavier
    // dark thumbprint at each tip.
    for(let row=4;row>=0;row--) for(let i=0;i<10;i++) {
      g.save()
      g.translate(35+row*43+i*4+random()*9,252+24*i+random()*9)
      g.rotate(-.35+.62*random())
      fill(index===3?ink:slate,'M-25 -8 Q16 -15 26 1 Q19 20 -7 12Z',.55)
      fill(random()>.48?silver:breast,'M-26 -9 Q7 -15 23 -1 Q15 14 -12 11Z',.87)
      fill(cream,'M-6 9 Q9 10 22 0 L18 5 Q11 12 -6 9Z',.45)
      if(index===3 || random()<.1) fill(bar,'M-6 2 L8 2 L3 -9 L23 0 L9 10Z',.84)
      g.restore()
    }
    if(index!==1) {
      fill(bar,'M207 280 Q225 314 225 356 L231 342 L218 428 L223 419 L208 505 L256 504 L262 450 L258 452 L271 392 L267 401 Q261 314 207 280Z')
      fill(bar,'M262 250 Q298 284 307 361 L313 341 L308 404 L303 388 L284 505 L337 505 L336 466 L340 477 L343 382 L339 392 Q333 284 262 250Z')
      fill(ink,'M217 301 Q240 344 216 484 L220 503 Q250 364 217 301 M279 266 Q321 311 307 418 L314 408 Q323 307 279 266Z',.58)
    } else {
      fill(bar,'M186 355 Q227 358 219 397 L231 375 L253 447 L234 440 L230 467 L178 421 L195 423Z')
      fill(slate,'M268 261 L319 270 L315 296 L304 282 L289 308 L285 282 L247 273Z')
      fill(breast,'M369 358 L495 364 L493 399 L324 375 L371 372Z')
    }
    fill(ink,'M0 431 Q125 508 375 464 L345 512 L0 512Z',.46)
    fill(cream,'M53 272 Q90 238 192 267 L162 271 L180 273 L126 278 L135 271Z',.64)
    fill(cream,'M98 312 L172 300 L152 309 L176 308 L149 320Z',.4)
    for(let j=0;j<91;j++) {
      const x=30+random()*284, y=242+random()*228
      fill(random()<.72?silver:ink,`M${x} ${y} l${3+random()*17} -3 l-7 4Z`,.37)
    }
    wash('#fff',482,0,30,185)
    g.restore()
  })
  const tex = new CanvasTexture(canvas)
  tex.anisotropy=2
  return tex
}
