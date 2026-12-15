// Four linked panels of a river mural. The lower, warm fish passes
// around the Exchange corner, while the silver fish rides the current.
const blue='#142356', berry='#801548'
const pool='#137bcc', foam='#60f8e8', sun='#ffdf90'

function carp(g,x,y,a,scale,side,pearl=false) {
  const {c,shape,line,spot,fade}=g
  c.save()
  c.translate(x,y)
  c.rotate(a)
  c.scale(side*scale,scale)
  const red=pearl?'#0ac6bb':'#f43241',shadow=pearl?'#53398c':berry
  const wash=pearl?fade(0,-19,0,115,'#fff4b4','#b9f4ec','#5299d1',blue)
    :fade(-29,13,16,81,'#ffeca8','#ff7621','#ee1e51',berry)
  const tail='M 16 85 Q 66 124 32 166 Q 14 192 62 239 Q 15 223 10 175 Q -9 208 -43 202 Q -12 187 10 150 Q 37 117 12 90 Z'
  shape(shadow,tail)
  shape(red,'M 17 81 Q 72 124 22 174 Q 32 152 26 150 Q 22 166 -25 195 Q 7 165 14 146 Q 41 112 17 81')
  shape(wash,'M 20 87 Q 52 115 30 151 Q 46 131 33 124 Q 36 152 -31 199 Q 7 155 18 132 Q 29 116 6 88')
  line(sun,2,'M 20 90 Q 47 123 18 156 Q 5 172 -13 187 M 33 160 Q 20 195 55 232')
  line('#ffb89a',1.1,'M 23 175 Q 20 201 41 220 M 24 141 Q 10 169 -29 196')
  // Pectoral fins, back ridge and tapering body.
  shape(shadow,'M -21 23 Q -69 35 -67 79 L -51 65 L -53 74 L -10 45 M 16 12 Q 63 31 47 70 L 24 44')
  shape(red,'M -18 25 Q -66 34 -66 73 Q -54 54 -18 48 M 21 18 Q 53 19 46 64 L 27 41')
  shape(wash,'M -7 -27 Q -29 -25 -34 10 Q -42 46 3 84 Q 36 109 24 137 Q 61 92 26 44 Q 13 26 17 0 Q 10 -24 -7 -27')
  shape(shadow,'M -28 -5 Q -48 44 6 83 L 18 88 Q -24 48 -18 16 L -8 7')
  shape(pearl?'#ffc039':sun,'M -23 -19 Q -7 -42 12 -14 L 8 10 L -2 16 L -19 10 L -14 1 L -29 3')
  shape(blue,'M -11 11 L 4 17 Q 3 28 -14 31 L -22 22 Z M -4 62 L -2 55 L 9 49 L 7 63')
  shape(red,'M -20 -10 Q -11 -26 3 -14 Q 9 -3 -1 4 L -17 3 Z M 5 33 Q 31 39 28 70 L 16 67 L 6 52')
  line(sun,2,'M -32 5 Q -36 -19 -5 -27 M -27 3 Q -17 22 16 8 M -50 59 Q -39 43 -27 40 M 27 29 L 46 54')
  for(let i=0;i<5;i++) {
    const v=i*7
    line('#ffd99b',1.4,'M '+(-14+i*3)+' '+(34+v)+' q 4 8 10 1 q 4 8 10 1')
  }
  for(const [u,v] of [[-25,-10],[10,-10]]){
    spot('#fff5cb',u,v,5.3)
    spot(blue,u,v-1,3.9)
    spot('#fff4c9',u+1.4,v-2.2,1.4)
  }
  line(sun,1.6,'M -15 -25 Q -45 -37 -42 0 M 0 -23 Q 29 -41 27 -17')
  c.restore()
}

export function current(g) {
  const {c,shape,line,spot,fade,random}=g
  c.fillStyle=fade(0,0,0,1024,blue,'#064578','#131758','#0b487f',blue)
  c.fillRect(0,0,256,1024)
  for(let j=0;j<5;j++){
    c.save()
    const s=j%2?-1:1
    c.translate(128+38*s,213*j-82)
    c.scale(s,1)
    const arc=fade(0,40,40,224,pool,'#09e6ed','#3674c9','#212056')
    shape(arc,'M -159 259 Q -7 288 16 174 Q 21 126 -76 37 Q -13 74 1 97 Q -17 18 -194 -6 L -132 -40 Q 63 19 62 156 Q 109 98 82 -17 Q 149 123 72 211 Q -30 314 -159 259')
    shape(blue,'M 118 65 Q 129 191 -10 235 Q 145 152 100 -1 L 155 20')
    shape('#0875bf','M 30 38 L 45 147 Q 75 194 2 208 Q 42 169 30 38')
    shape(foam,'M -153 225 Q -81 247 -20 198 Q -67 264 -153 225 M 14 49 Q 74 93 69 147 Q 67 104 14 49')
    line('#26d4f0',3,'M -190 207 Q -67 257 -8 179 Q 15 148 -73 65 M 19 -12 Q 138 77 79 155')
    line('#96fff4',1.3,'M -184 196 Q -3 261 -4 142 M -157 108 Q -32 28 -56 137 M -88 240 Q 31 250 19 147')
    // Dry, broken edges to the eddies, interrupted by the next pool.
    for(let i=0;i<16;i++){
      const u=random()*270-170, v=174+random()*32
      c.fillStyle=i%3?'#308bf79c':'#92eff3cd'
      c.fillRect(u,v,random()*38+3,random()*4+.5)
    }
    c.restore()
  }
  for(const [x,y,r] of [[148,118,68],[26,546,70],[198,810,54]]){
    spot('#13abd2',x,y,r+5)
    spot('#5df6ef',x,y,r)
    spot(blue,x-5,y+10,r-3)
  }
  carp(g,174,88,.38,1.08,1,true)
  carp(g,65,353,-.22,1.09,-1)
  carp(g,116,631,.63,.77,1,true)
  carp(g,186,835,.39,.88,1)
  // Water flecks gather in short runs beside the fish.
  for(const [x,y] of [[30,677],[88,973],[102,229],[222,403],[51,52],[181,744]]){
    for(let j=0;j<15;j++){
      const u=x+(random()-.5)*38+13*Math.cos(j*.3),v=y+j*3.1
      const r=1+random()**2*6
      spot(j%5?foam:sun,u,v,r)
      if(r>4)spot(blue,u+.6,v+1,r*.68)
    }
  }
}
