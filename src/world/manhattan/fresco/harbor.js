import {pens} from './pens.js'

// The bent neck of the night heron follows the tidal curl. Leave the
// brick untouched between the tips of the reeds and the spray.
export function heron(c) {
  const {path,line,wash,daub,turn,star,arc}=pens(c)
  const black='#1b1a36',blue='#32385e',amber='#ffaa41',sun='#ffdb82',red='#e05043',
    pine='#16526b',jade='#389690',foam='#91e1bc',white='#ffedd2',sky='#a5c1cd'
  path(wash(132,1,0,225,pine,blue,black),'M20 83Q46 13 137 11Q221 20 228 94L234 72L221 152L238 138L211 208L99 235L27 214L12 134L3 145')
  daub(wash(65,11,0,162,sun,red),121,88,76)
  arc(amber,121,88,81,1.1,3.2,5.8)
  path(sun,'M53 41L16 56L73 47M78 11L49 4L64 21M11 80L62 61L4 72M173 30L211 13L186 35')
  path(jade,'M226 45L180 121L224 83L183 138L229 102M4 109L55 76L17 124L45 98L53 147L11 129')
  path(pine,'M24 136L34 114L51 136L143 144L224 110L171 148L224 131L137 177')
  // Distant boathouses and a lit tug in the reeds.
  path(black,'M131 153L152 134L170 134L172 125L196 129L194 136L216 135L194 150Z')
  path(foam,'M160 141L203 138L182 142M171 133L174 127L193 130L190 133')
  line(black,2,'M171 132L175 116L183 116M185 136L186 121')
  line(amber,2,'M154 137L211 136M173 131L178 131M180 131L184 131')
  path(jade,'M6 164L97 142L130 146L215 140L122 155L204 150L199 155L9 174M127 167L237 149L216 166L137 181')
  path(foam,'M153 147L196 144L171 148M162 156L207 151L186 157M16 149L38 145L14 153M163 173L203 167L195 171')
  for(const [x,y,h] of [[27,131,47],[20,153,31],[214,143,59],[201,157,51],[223,136,40]]){
    turn(x,y,(x>50?.36:-.33),h/40)
    path(black,'M0 4L-2-30L0-41L1-27M0-3Q12-21 12-18L1 1M0 4Q-9-20-14-26Q-11-8 0 5')
    path(jade,'M-1-9L0-40L.6-31M0-3L11-17L5-8')
    c.restore()
  }
  // Long ochre shins, doubled by the dark water.
  line(black,5,'M86 156L96 192L95 215M106 150L131 181L113 204')
  line(amber,2.4,'M86 156L96 192L95 215M106 150L131 181L113 204')
  path(amber,'M94 207L73 219L118 215L98 211M113 201L132 205L109 206')
  path(black,'M13 179Q52 114 87 105C153 87 60 63 124 33L68 17L142 23Q163 24 178 48L208 75L166 65C140 60 181 105 154 134Q146 151 119 155L121 170L99 164L97 178L70 161')
  path(white,'M121 40Q150 27 172 49L160 57C132 68 180 91 149 132Q137 149 113 151L117 143L88 151L109 107Q149 100 115 77Q100 57 121 40')
  path(sky,'M127 48L114 61Q112 65 120 69L141 66L121 73C159 91 140 110 120 121L104 143L123 135L119 148Q152 121 147 89L143 68L161 54')
  path(black,'M166 47L176 44L202 48L239 89L176 64L149 51')
  path(red,'M166 54L198 52L232 84L174 61')
  path(amber,'M167 51L190 49L231 81L187 59')
  line(black,1.7,'M176 55L192 58L222 77')
  path(black,'M160 51Q146 29 95 27L65 31L104 35L57 52L124 43L106 54L138 47L152 55')
  daub(black,152,45,9)
  daub(amber,152,45,6)
  daub(black,153,45,3.6)
  daub(white,155,43,1.48)
  line(white,1.2,'M162 39Q148 24 126 28M62 23L117 26')
  path(blue,'M18 171Q66 99 112 107Q142 106 124 123L106 141L86 152L80 146L60 168L67 154L35 170L46 159')
  path(pine,'M23 166L63 123L88 113Q123 106 118 121L82 144L88 135L54 156L70 139L36 164')
  path(jade,'M44 144L77 116L97 111M48 151L74 130L110 116L75 136L87 125M103 135L124 118L113 130')
  path(foam,'M76 116L112 105L119 110L92 113M45 146L66 125L76 123')
  path(white,'M145 122L154 104Q159 121 132 137M122 64L134 54L119 58')
  path(pine,'M9 182Q189 156 233 188L195 184L216 201L177 205L221 211L112 228L219 223L117 237L45 227L85 223L15 213L75 194')
  path(foam,'M18 198L105 185L47 199L74 197L43 203M99 221L192 209L153 218L170 218L150 221M21 217L57 216L86 221')
  path(black,'M56 202L152 189L121 204L186 200L161 210L99 211L137 206L35 210M44 225L99 219L157 224L116 223')
  line(amber,2,'M111 191L108 202L132 205L91 208M96 187V210L84 214L115 215')
  for(const [x,y,r] of [[22,180,6],[189,190,8],[174,220,3],[40,207,3],[231,93,5],[51,72,7],[188,27,4]])star(white,x,y,r,.5)
}

export function claw(c) {
  const {path,line,wash,daub,turn,arc,type,write}=pens(c)
  const black='#2c1c36',shell='#ffe7b5',dusk='#a6313d',lobster='#f24e33',red='#df3634',orange='#ff964c',
    gold='#edaf59',pine='#22545b',pool='#68b2a1'
  daub(shell,122,116,113)
  daub(wash(30,24,12,188,pine,pool,pine),122,116,107)
  arc(pine,122,116,110,.88)
  for(let i=0;i<19;i++){
    turn(122,121,(Math.PI*2*i)/19)
    path('#fae6bd36','M0 0L-7-100L7-100')
    c.restore()
  }
  arc(shell,122,116,95,1.7)
  arc(black,122,116,99,1.3)
  turn(72,33,-.075)
  type(black,'THE RED',1,3,108,25,2.1)
  type(shell,'THE RED',0,0,107,25,2.1)
  c.restore()
  // Deep red shore crab with one chipped claw.
  for(const s of [-1,1]){
    c.save()
    c.translate(122,116)
    c.scale(s,1)
    for(let i=0;i<4;i++){
      turn(20,5,.36*i-.265,1-i*.077)
      path(black,'M13 2L64-4L78 0L92 26L74 12L43 15L17 12')
      path(red,'M16 5L64-1L76 2L87 18L74 8L47 13L20 10')
      path(orange,'M27 5L58 1L68 4L55 5L62 6L41 8M76 4L82 12L72 6')
      c.restore()
    }
    c.rotate(s*.1)
    path(black,'M29-15L75-2Q110-4 106-36Q119-57 100-82L94-44L77-72L61-65Q40-34 73-25L75-19L42-30')
    path(lobster,'M35-15L75-6Q102-7 102-36Q114-56 101-72L96-34L76-69L65-63Q47-36 78-28L79-15L43-26')
    path(dusk,'M79-14L86-24L99-26Q96-11 79-9M62-57Q61-41 86-34C69-31 57-43 62-57M44-21L73-11L65-9')
    path(orange,'M66-62L75-65L85-46L73-57L71-46M103-66L106-57L101-40M82-12L99-22L95-15')
    line(shell,2,'M59-55Q63-69 79-64M101-72L105-63')
    c.restore()
  }
  path(black,'M58 93L80 95Q120 65 160 95L185 87L176 108L186 110L160 126Q122 168 86 128L60 117L71 109')
  path(wash(110,91,0,49,orange,red,dusk),'M64 97L79 99Q122 69 164 99L177 95L171 111L179 111Q121 168 66 115L74 111')
  path(lobster,'M75 104L110 93L152 100L168 111Q127 143 79 114')
  for(const x of [102,140]){
    daub(black,x,89,10,11)
    daub(gold,x,88,8,9)
    daub(black,x+1,87,6)
    daub(shell,x-1,84,2.6)
  }
  path(black,'M104 113Q127 123 147 109Q130 133 104 113')
  path(shell,'M109 115L136 115L142 113Q128 123 109 115M83 100Q109 84 128 90L107 91')
  // The script and long swash cut across the hot enamel drum.
  c.save()
  c.transform(1,-.13,-.035,1,4,20)
  path(black,'M9 151L226 151L242 202L1 202')
  path(red,'M10 148L223 147L237 198L4 198')
  const signature='M71 155C103 107 26 137 24 181C22 222 79 186 101 139Q105 124 97 128Q85 132 75 189Q74 200 94 179M116 166Q111 153 101 162C86 171 85 211 116 164Q105 210 136 158Q121 210 151 163Q140 210 176 160Q190 149 185 162Q181 172 168 172M48 200Q126 185 217 190L204 195'
  c.lineCap=c.lineJoin='round'
  line(black,10,signature)
  c.translate(-2,-2)
  line(shell,6.8,signature)
  write(shell,'CO.',191,161,29,16,1.47,3.4,.22)
  c.restore()
  type(black,'STEAMED TO ORDER',47,216,150,11,2)
  type(shell,'STEAMED TO ORDER',46,214,150,11,2)
}
