import {pens} from './pens.js'

// A brass shop clock at closing time. The ginkgo leaves, wheel teeth
// and bird's primaries are progressively looser cuts of the same shape.
export function vigil(c){
  const {arc,path,slab,line,star,wash,turn,daub,write}=pens(c)
  const ink='#1b2236',pine='#135865',jade='#2c9486',mint='#97d6b8',brass='#c77f38',
    gold='#ffbb48',red='#d73b2d',flame='#ff7733',cream='#ffe5a2',paper='#fff5d4'
  path(pine,'M6 99L54 32L81 18L74 41L139 7L130 26L216 17L213 51L239 41L217 160L236 158L209 219L135 233L113 225L28 240L27 203L4 211')
  path(ink,'M22 136L103 35L209 25L209 67L229 59L199 199L76 215L85 199L11 219')
  for(const [x,y,a,r] of [[43,32,-.6,.8],[219,181,1,.86],[31,184,-1,.75],[201,36,.58,1]]){
    turn(x,y,a,r)
    path(jade,'M0 28Q-3 6-29-13Q-17-26-4-29L0-16L3-30Q18-28 30-14Q4 0 0 28')
    path(mint,'M0 14L-26-15L-23-17L-13-15M0 4L-6-14L-1-11M4 4L24-18L29-14')
    c.restore()
  }
  const u=110,v=118
  for(let i=0;i<40;i++) {
    turn(u,v,i*Math.PI/20)
    slab(i%2?brass:gold,-4,-97,8,16)
    c.restore()
  }
  daub(brass,u,v,91)
  daub(wash(30,25,40,152,cream,gold,brass),u,v,88)
  daub(ink,u,v,84)
  daub(wash(58,19,106,134,paper,cream,gold),u,v,76)
  arc(cream,u,v,80,1.65)
  arc(brass,u,v,65,1.47)
  arc(ink,u,v,50,.86)
  for(let i=0;i<60;i++){
    turn(u,v,i*Math.PI/30)
    if(i%5)slab(ink,-.61,-74,1.2,6)
    else{
      path(ink,'M-3.5-74H3.5L2-58L0-52L-2-58')
      slab(brass,-1,-72,2,11)
    }
    c.restore()
  }
  write(ink,'VIGIL',89,80,31,7,1.53,4.2)
  line(brass,.85,'M90 90H120')
  daub(brass,110,142,13)
  daub(ink,110,142,11.2)
  for(let i=0;i<12;i++){
    turn(110,142,i*Math.PI/6)
    slab(cream,-.5,-10,1,3)
    c.restore()
  }
  line(red,1.9,'M103 140L114 144')
  path(ink,'M111 116L168 107L126 123L111 124L78 95L53 74L86 88')
  line(ink,5,'M108 119L168 106M109 119L83 93')
  path(red,'M99 133L109 113L134 61L114 117L111 131')
  daub(ink,u,v,7)
  daub(gold,u,v,4.7)
  daub(paper,u-1,v-1,2.11)
  for(let i=0;i<3;i++){
    const a=[.22,-.3,.72][i]
    turn(116+i*36,211-i*12,a,.53+i*.15)
    for(let j=0;j<11;j++){
      c.rotate(2*Math.PI/11)
      slab(i===2?brass:jade,-4,-29,8,12)
    }
    daub(ink,0,0,22)
    arc(i===2?brass:jade,0,0,18,8)
    line(i===2?brass:jade,5,'M18 0H-18M0-18V18')
    c.restore()
  }
  // A redstart standing on the minute hand.
  line(ink,2.6,'M144 90L155 107L142 111M164 97L168 105L175 107')
  path(ink,'M222 15L197 63L230 37L213 61L239 52Q194 93 190 93Q175 107 142 97Q119 87 124 55L104 47L124 43Q140 17 160 33L172 56')
  path(flame,'M136 58Q143 74 167 62L192 65L179 91L167 97L143 90L130 76')
  path(red,'M130 69L146 73L154 87L166 93L140 87')
  path(flame,'M146 29Q160 32 158 45L151 38L131 42L125 49L111 47L123 45L130 39')
  path(cream,'M137 62L146 65L150 77L136 74M116 48L126 47L126 49M141 32Q154 28 161 40L152 35')
  path(pine,'M146 57L160 50L177 56L213 28L176 76L221 47L186 82L226 60L174 93L182 83L168 90L156 76')
  path(mint,'M158 54L172 63L199 44L175 72L163 70M175 76L202 61L181 78M180 85L200 79L173 90')
  daub(paper,136,47,4.1)
  daub(ink,136,47,3)
  daub(paper,135,46,.96)
  star(paper,41,78,11,.56)
  star(paper,187,142,8,.61)
  star(cream,28,170,5,.72)
}

// The courier's front wheel is also the counterweight to the bag.
// Angular brush marks trail the rider, bent round the steering column.
export function courier(c) {
  const {path,line,arc,turn,daub,type,write,wash,star}=pens(c)
  const ink='#211d38',shade='#58345a',wine='#a83043',red='#ed4437',orange='#ff9048',
    brass='#f8b842',cream='#ffe7b8',caramel='#ab5a42',jade='#279393',mint='#8addc1'
  daub(wash(114,0,29,204,brass,orange,red),123,122,115)
  path(ink,'M4 94L170 48L28 103L137 79L0 134L38 110M14 146L201 90L93 151L231 97L221 135L186 168L158 223L9 225')
  path(cream,'M9 64L153 42L3 88L60 68M6 114L87 80L21 105M12 139L106 100L59 124M134 99L222 80L181 106')
  path(wine,'M1 155L58 130L15 161L85 150L23 187M117 218L162 195L168 213L184 202L161 225L93 236')
  // Two spoke wheels, a chain ring and the orange step-through frame.
  for(const [x,y,r] of [[50,179,35],[191,183,48]]){
    daub(ink,x,y,r)
    daub(jade,x,y,r-6)
    daub(ink,x,y,r-9)
    for(let i=0;i<7;i++){
      turn(x,y,i*Math.PI/7+.37,1)
      line(shade,1.6,'M0-'+(r-8)+'V'+(r-8))
      c.restore()
    }
    arc(mint,x,y,r-3.4,1.4,.68,3.88)
    daub(cream,x,y,r*.13)
  }
  line(ink,9,'M83 117L109 180L50 179L93 139L164 111L108 178M162 107L191 183')
  line(red,5,'M83 117L109 180L50 179L93 139L164 111L108 178M162 107L191 183')
  line(cream,1.18,'M50 176L94 135L162 107M166 110L191 178')
  daub(jade,108,178,13)
  daub(ink,108,178,10)
  line(cream,3.3,'M96 157L108 178L119 198')
  // Flyaway coat and the leather bag buckled around the ribs.
  path(ink,'M55 105L108 60L149 45L162 71L115 112L135 127L117 187L130 196L111 202L99 194L106 144L78 134L24 155L48 128L73 112L34 125M155 103L169 98L189 96L196 101L181 105L165 112')
  path(shade,'M80 99L131 70L111 110L129 130L119 156L112 146L120 133L106 125L101 134L78 123')
  path(ink,'M76 106L100 112L122 145L80 154L69 173L47 174L54 142L83 131')
  path(jade,'M69 109L104 69L146 52L155 72L137 80L126 70L129 88L112 103L77 121L52 115')
  path(mint,'M90 80L131 56L109 74L119 72L73 104M125 83L128 77L130 88L105 101')
  path(red,'M101 62L122 49L133 51L99 95L82 89')
  path(ink,'M42 76L89 53L106 95L49 109')
  path(wine,'M45 80L87 57L99 93L53 105')
  path(red,'M46 80L88 60L95 72L81 89L48 91')
  path(brass,'M70 84L79 81L83 90L73 92M87 61L93 72L84 80')
  path(cream,'M51 81L80 68L70 79L64 81L65 84L57 85M72 85L80 83L79 86')
  path(ink,'M130 59Q125 20 166 18L193 46L179 48L180 64L166 70L159 77L139 70')
  path(caramel,'M141 43L167 36L173 54L180 58L177 61L162 67L159 60L149 56L144 65L137 56')
  path(cream,'M152 45L168 39L171 49L165 47L162 53L158 51M165 61L174 60L170 63')
  path(ink,'M152 50L171 45L169 49L162 53M141 47L148 44L155 56L147 52')
  path(red,'M126 49Q127 17 157 16L178 22L181 33L203 39L153 39L149 34')
  path(orange,'M127 42Q135 7 175 23L157 25L145 27M156 36L182 33L192 36')
  path(cream,'M146 33L163 15L174 19L157 31M150 38L178 34L159 39')
  path(ink,'M129 78L143 65L157 88L184 88L189 103L144 108L128 94')
  path(caramel,'M136 82L145 76L157 92L180 90L184 99L149 102')
  path(orange,'M151 91L158 92L178 90L176 94L154 96')
  path(shade,'M91 116L106 137L76 143L60 159L57 151L64 140L94 130M114 139L124 146L113 186L105 188')
  path(wine,'M97 124L105 136L89 139L99 134M114 152L119 146L116 166')
  path(mint,'M126 78L140 67L150 75L136 88L125 82M109 189L119 183L119 190L130 196L108 196M49 158L62 148L63 163L73 166L65 170L48 171')
  turn(19,27,-.17)
  type(wine,'QUICK',1,2,93,34,1.45,.26)
  type(cream,'QUICK',0,0,93,34,1.45,.26)
  c.restore()
  path(ink,'M45 208L177 201L193 216L55 236')
  c.transform(1,-.084,0,1,64,215)
  write(cream,'MESSENGERS',0,0,106,12,2.57,3.1,.18)
  star(cream,112,5,5,.61)
}
