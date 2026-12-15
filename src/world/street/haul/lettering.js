// Sign-painter's originals, in a 276 × 116 field between the corner posts.
// The door sticker uses the same print as the box, including the drawn type.
export function type(c,text,color,x,y,w,h,weight='bold') {
  c.save()
  c.font=weight+' 48px sans-serif'
  c.translate(x,y+h)
  c.scale(w/c.measureText(text).width,h/35)
  c.fillStyle=color
  c.fillText(text,0,0)
  c.restore()
}

export function wash(c,h,...tones) {
  const g=c.createLinearGradient(0,0,0,h)
  tones.forEach((t,i)=>g.addColorStop(i/(tones.length-1),t))
  return g
}

export function line(c,ink,d,width=0) {
  const path=new Path2D(d)
  if(width) {
    c.lineWidth=width
    c.strokeStyle=ink
    c.stroke(path)
  } else {
    c.fillStyle=ink
    c.fill(path,'evenodd')
  }
}

function disc(c,color,x,y,rx,ry=rx,a=0) {
  c.fillStyle=color
  c.beginPath()
  c.ellipse(x,y,rx,ry,a,0,7)
  c.fill()
}

function shadow(c,d,face,dark,dx=2,dy=3) {
  c.save()
  c.translate(dx,dy)
  line(c,dark,d)
  c.restore()
  line(c,face,d)
}

const cream='#ffefbb', navy='#1c243d', marigold='#ffb438'
function octave(c) {
  c.fillStyle=wash(c,116,'#44738d','#2d4e75','#1d2748')
  c.fillRect(0,0,276,116)
  // Rush of air through a polished grand, the keys exaggerated into a stripe.
  for(const y of [22,27,88,93]) line(c,'#70a5ac','M19 '+y+'h234',1)
  disc(c,'#df6c46',212,57,49)
  disc(c,marigold,212,55,41)
  line(c,navy,'M177 86l92-3 -22 10 -46 6z M176 58l31 8 33-16 -6 8 -24 14 -2 23 -3 1 -4-25 -19-5 -2 21 -3-2z M219 48l6-19 2 1 -6 23 -1 25 -4-1z')
  line(c,'#141d34','M175 53l51-18 26-22q-2 10-7 15l-24 17z M181 50l40-7q6 0 10 2t16-1l-1 10 -38 12 -30-6z')
  line(c,'#644353','M187 54l31-7 16 3 -26 11z M177 59l27 9 3 4 -30-10z')
  line(c,cream,'M179 52l37-16 35-23 M180 59l26 7 M210 66l22-7 M219 48l-1 17',1.25)
  line(c,cream,'M177 55l29 4 -3 5 -31-6z')
  for(let i=0;i<12;i++) if(i%5!==2) {
    c.fillStyle=navy
    c.fillRect(178+i*2.3,55+i*.31,1.25,2.4)
  }
  c.save()
  c.transform(.922,-.048,-.125,1,23,40)
  shadow(c,'M0 14Q0 0 12 0H16Q27 0 27 14V20Q27 34 15 34H12Q0 34 0 20Z M9 12V22Q9 27 13.5 27T18 22V12Q18 7 13.5 7T9 12Z M56 13H47Q47 6 43 7Q39 7 39 14V21Q39 27 43 27Q47 27 47 20H56Q56 34 43 34T30 20V14Q30 0 43 0T56 13 M58 1H84V9H75V33H66V9H58Z M78 33L89 1H100L109 33H99L98 27H89L87 33Z M90 21H97L94 8Z M103 1H113L118 23L124 1H133L123 33H112Z M135 1H157V8H144V13H155V20H144V26H158V33H135Z',cream,navy)
  type(c,'P I A N O    M O V E R S',marigold,2,41,154,10)
  type(c,'LOCAL   &   LONG DISTANCE','#9fd6c9',12,-13,131,6)
  c.restore()
}

function seaBell(c) {
  c.fillStyle=wash(c,116,'#afd9cf','#7ac9c1','#47a4ac')
  c.fillRect(0,0,276,116)
  disc(c,'#ea654a',57,50,48)
  disc(c,'#ffad43',56,48,41)
  line(c,'#247d97','M0 62Q15 72 36 69T80 73Q103 97 172 89L276 84V116H0Z')
  line(c,'#194365','M0 81Q28 81 43 91T114 102L276 91V116H0Z')
  line(c,cream,'M0 67Q21 77 33 74L20 77Q39 78 58 89Q25 80 10 81Z M57 94L139 98L86 100Z M54 103L91 107H35Z')
  // A striped bass breaking the water.
  line(c,navy,'M8 52Q20 81 37 84L34 75Q60 78 74 65Q96 59 113 37L100 39L109 29Q96 19 76 23L65 13L38 31L47 34Q36 40 28 66Z')
  line(c,'#f3e7b1','M32 69Q46 37 75 29Q89 26 107 31L94 43L106 40Q74 73 32 69')
  line(c,'#438b97','M32 69Q60 25 93 30Q76 31 76 46L69 45L71 50L61 49L66 54L37 66L55 55Z')
  line(c,navy,'M82 34Q67 48 81 57Q64 53 82 34 M74 49L52 64L67 59Z M39 60L63 37L53 49Z M38 65L70 34L58 50Z M78 26l-14-8 -16 11z')
  disc(c,navy,89,37,4.1)
  disc(c,cream,90,36,1.45)
  for(const [x,y,s] of [[30,80,4],[35,52,3],[16,41,2],[49,87,4],[85,72,2],[100,56,2]])
    disc(c,cream,x,y,s,s*.42,.8)
  c.save()
  c.transform(.94,-.085,-.23,1,116,40)
  // S E A   B E L L
  shadow(c,'M24 11L15 14Q18 5 12 7Q6 10 17 16Q26 20 22 28Q17 37 3 33Q-3 31 0 23L9 20Q6 27 11 27Q18 26 9 21Q-3 16 3 6Q9-3 22 1Q27 3 24 11Z M28 1L49 0V7L36 9V13L46 12V19L36 20V26L49 24V32L27 34Z M49 33L59 1L70 0L77 32L68 33L67 27L59 28L58 33Z M61 20L66 19L64 8Z M82 3Q111-5 106 11L101 16Q110 18 105 27Q102 33 82 34Z M91 9V15Q101 8 91 9 M91 21V27Q103 20 91 21 M110 2L128 0V7L118 9V13L127 12V19L118 20V26L129 24V32L109 34Z M132 2L140 1V26L151 25V33L132 34Z M153 1L161 0V26L172 25V33L153 34Z',navy,'#dbebbd',1,2)
  line(c,'#e14941','M-3 37Q86 35 133 38L178 36L96 41Z')
  type(c,'F R E S H    S E A F O O D',navy,9,44,144,10)
  c.restore()
}

function rubys(c) {
  c.fillStyle=wash(c,116,'#8a213b','#bd3541','#982a38')
  c.fillRect(0,0,276,116)
  line(c,'#e8664b','M0 103L158 94L218 29L276 4V116H0Z')
  line(c,'#3c5c4b','M157 85L183 69L150 53Q186 49 195 62Q175 40 173 14Q186 16 205 40Q210 20 219 14Q229 20 224 38Q254 9 276 8V116H148Z')
  line(c,'#90aa54','M160 57L194 61L174 60L191 74Z M182 21L205 47L187 37L198 56Z M218 21L219 42L212 54Z M233 41L271 16L249 37L245 33Z')
  disc(c,'#de5730',223,65,37,42,-.5)
  disc(c,'#ffaa32',226,62,34,39,-.5)
  line(c,'#ffdd6a','M196 36Q215 14 240 33L227 30L236 35Q214 30 208 44Q191 53 193 70Q185 49 196 36')
  line(c,'#d44535','M215 22Q242 34 232 87Q250 28 215 22')
  line(c,'#204b46','M218 26Q235 8 258 13Q238 36 218 26M216 26L203 25L205 20Z')
  line(c,'#779951','M221 24L251 15L236 23Z')
  disc(c,'#942939',198,75,27,28,.6)
  disc(c,'#ea5331',200,72,24,26,.6)
  line(c,'#ff9370','M180 61Q189 43 209 50L202 54L199 53L195 61L182 66Z')
  line(c,'#224c45','M179 51Q196 65 207 49L194 51Q209 38 205 26Q188 36 193 49Q185 37 163 45L189 52Z')
  line(c,cream,'M166 43L183 56L177 59Z')
  c.save()
  c.transform(.97,-.065,-.03,1,15,36)
  type(c,'BROOKLYN','#ffb65a',37,-13,72,7)
  shadow(c,'M0 0H18C34 0 34 19 24 21L33 31V36H21L13 23V30H16V36H0V30H3V6H0Z M13 7V17C24 17 24 7 13 7 M33 0H49V6H46V24Q46 30 51 30T56 24V6H53V0H68V6H65V24Q65 37 51 37Q36 37 36 24V6H33Z M70 0H87Q101 0 101 9Q101 16 95 17Q103 18 103 26Q103 36 89 36H70V30H73V6H70Z M83 7V14Q98 11 83 7 M83 21V29Q100 25 83 21 M102 0H118V6H116L120 15L124 6H121V0H136V6H133L124 22V30H128V36H111V30H114V22L105 6H102Z M138-3H147L141 10H136Z M172 1V12H164Q162 5 157 7Q150 10 163 15Q178 21 170 32Q165 39 148 35L146 36V24H154Q157 32 162 29Q166 26 156 23Q142 18 147 6Q151-2 167 2Z',cream,'#731f32',2,4)
  type(c,'F R U I T    &    P R O D U C E',cream,11,45,151,10)
  c.restore()
}

function luna(c) {
  c.fillStyle=wash(c,116,'#ffe6a6','#ffe6b7','#eeb377')
  c.fillRect(0,0,276,116)
  disc(c,'#b6493b',64,62,48)
  disc(c,'#e56c34',62,59,42)
  line(c,'#fcc44c','M75 21C11 17 9 93 64 97C86 99 97 82 100 69C71 101 32 31 75 21')
  // Wheat stalks drawn through the crescent.
  for(const [x,a] of [[59,-.32],[63,.12],[74,.53]]) {
    c.save()
    c.translate(x,87)
    c.rotate(a)
    line(c,'#ffefd2','M-1 2L0 -44L1 2Z')
    for(const s of [-1,1]) for(let j=0;j<5;j++)disc(c,'#fff2cd',s*4,-20-j*6,2.1,5.2,-s*.72)
    disc(c,cream,0,-52,2,6)
    c.restore()
  }
  c.save()
  c.transform(1,-.08,-.23,1,124,39)
  shadow(c,'M9 33Q0 18 15 6Q30-6 35 5Q39 13 22 29Q19 40 15 42Q28 47 38 45L45 47Q33 59 6 50Q-3 51-1 43Q4 37 10 38L12 32Z M16 29Q18 8 27 8Q34 8 16 29 M37 24L48 22Q39 46 46 41L55 22L65 20L59 42Q64 42 69 23L78 22L77 27Q92 12 94 27Q85 48 94 38Q101 20 113 22L118 25L120 22L130 21Q118 50 137 36Q130 59 115 47Q103 55 98 45Q77 58 79 42Q89 20 78 35L72 49L61 51L63 46Q54 54 49 46Q37 57 32 47Z M115 28Q108 27 105 42Q110 46 115 28', '#932a3e','#ffa434',2,3)
  line(c,'#c34631','M8 63Q57 49 132 57L118 61Q70 57 8 63')
  type(c,'PAN    DULCE','#6e3744',49,4,84,10)
  c.restore()
}

export const signs=[octave,seaBell,rubys,luna]
