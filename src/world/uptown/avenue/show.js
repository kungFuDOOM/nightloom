const wine='#311333', plum='#641338', poppy='#f21e39'
const lit='#fff3af', blush='#ff9792', apricot='#ff9651'

// A bent tube follows the same path as the gilt channel underneath it.
// The slab-serif profile is large enough to read across the intersection.
const letters=[
  'M31 109V24L64 82L97 24V109',
  'M30 110L64 17L98 110 M44 79H84',
  'M35 109V23H72C103 23 102 67 71 67H35 M63 67L95 109',
  'M34 109V23H71C103 23 101 62 72 62H36 M70 62C108 62 107 109 72 109H34',
  'M35 21V109H98',
  'M96 23H35V109H96 M35 65H82'
]
function rose(g,x,y,r) {
  const {c,shape,line}=g
  c.save()
  c.translate(x,y)
  c.scale(r/75,r/75)
  for(let i=0;i<8;i++){
    c.rotate(.7854)
    shape(i%2?plum:poppy,'M0 0 Q-14 -47 -43 -37 Q-43 -71 -12 -69 L4 -59 Q15 -55 0 0')
    line(apricot,2.9,'M-28 -44 Q-33 -68 -9 -67 Q10 -62 1 -33')
  }
  shape(plum,'M-36 14 L-44 -25 Q-4 -64 40 -19 L35 18 L2 42 Z')
  line(blush,6,'M-39 -16 Q-32 -52 14 -35 Q-36 -25 -12 10 Q-4 -25 32 -16 M-37 3 Q-15 43 15 27 Q13 15 35 -1')
  line(lit,3,'M-24 -13 Q-25 -41 16 -32 Q-15 -28 -10 -2 M-7 13 Q21 12 35 -11')
  c.restore()
}

export function hotel(g) {
  const {c,rect,line,shape,spot,fade}=g
  rect(fade(0,0,0,1024,plum,'#ce1c3a',wine,'#ad1334',plum),0,0,128,1024)
  rect(wine,10,16,108,990)
  for(const x of [6,122]){
    rect(apricot,x-1,0,2,1024)
    for(let j=2;j<1024;j+=12)spot(j%4?lit:blush,x,j,2.6)
  }
  for(let j=0;j<6;j++){
    c.save()
    c.translate(0,110+j*134)
    shape(j%2?'#5b1132':'#76122f','M14 2H114V111L64 142L14 111Z')
    line(poppy,2.4,'M15 99L64 132L113 99')
    // The first belt of stone crosses just above the B.
    if(j===3){
      c.translate(0,8)
      c.scale(1,.938)
    }
    line('#bc1932',18,letters[j])
    line(apricot,11,letters[j])
    line(wine,5.5,letters[j])
    line(lit,3.6,letters[j])
    c.restore()
  }
  rose(g,64,58,53)
  shape(poppy,'M18 916L64 946L110 916L64 997Z')
  line(lit,4,'M22 912L64 943L106 912 M22 930L64 966L106 930')
}

// A brass gramophone opening into the petals of a rose.
export function poster(g) {
  const {c,rect,spot,fade,shape,line,type}=g
  rect(wine,0,0,384,400)
  rect(fade(0,0,0,400,poppy,'#d4154f','#591555'),6,6,372,388)
  spot(apricot,190,157,136)
  for(let i=0;i<12;i++) {
    rect(poppy,4,108+i*17,376,1.3+i*.49)
  }
  shape(wine,'M6 117Q83 215 184 192L359 78L378 65V394H6Z')
  // A stack of records. The last disc doubles as the turntable.
  for(let i=0;i<3;i++){
    c.save()
    c.translate(199,284-i*12)
    c.scale(1,.22)
    spot(blush,0,0,151)
    spot(wine,0,-10,148)
    if(i===2){
      spot(poppy,0,-11,65)
      spot(lit,0,-15,16)
    }
    c.restore()
  }
  shape('#ffc85c','M66 264Q189 263 205 198Q211 162 153 91L238 58L321 89Q244 138 231 181Q229 260 136 260Z')
  shape(poppy,'M112 263Q211 248 224 191L254 125Q202 170 204 206Q190 249 112 263')
  line(lit,4,'M123 253Q212 232 202 180 M229 175Q244 124 291 106')
  rose(g,197,108,102)
  // Tone arm and its two hard glints.
  line('#d8505e',9,'M318 201L275 263L210 274')
  line(lit,3,'M315 197L271 259L210 271')
  spot(wine,319,199,21)
  spot(apricot,319,199,12)
  shape(wine,'M10 143L144 132L156 138L189 238L27 249L10 235Z')
  line(apricot,1.6,'M12 149L154 137 M38 245L189 237')
  type('ROSE',23,145,135,52,lit,'serif')
  type('ROOM',26,201,156,40,blush,'serif')
  type('L A T E   S E T S',39,322,306,37,lit)
  type('EVERY  NIGHT     8  AND  10 PM',73,369,236,13,apricot)
}

export function tickets(g) {
  const {type,rect,line,shape,spot,fade}=g
  rect(wine,0,0,384,190)
  rect(plum,6,7,372,175)
  rose(g,62,77,52)
  type('ROSE',122,24,233,43,apricot,'serif')
  type('ROOM',107,76,260,47,lit,'serif')
  rect(wine,0,133,384,52)
  type('SETS AT  8  &  10 PM',54,145,272,25,blush)
  rect('#101741',0,190,384,206)
  for(let j=0;j<6;j++){
    g.c.save()
    g.c.translate(-2,-j*9)
    line(j?'#0a78ad':'#25fbfa',3,'M0 265 Q32 234 106 244T255 236T438 233')
    g.c.restore()
  }
  const tide='M19 265H113 M66 265V335 M146 262V335 M189 331V263H219C284 263 285 331 219 331Z M363 263H298V331H363 M301 296H350'
  line('#186fd1',22,tide)
  line(fade(0,245,0,339,'#f5ffc5','#31fbf3','#47a2fd'),14,tide)
  line('#f7eed9',4,tide)
  type('EXCHANGE    GALLERY',44,354,296,22,'#ffd3ad')
  rect('#ca5b28',0,396,384,114)
  rect('#351933',9,404,365,97)
  line(apricot,2,'M19 481V423H365V481H19 M39 415H345 M39 490H345')
  for(const x of [35,349]) {
    spot('#ff9862',x,452,8)
    spot(lit,x,452,4)
  }
  type('HIGH   TEA',54,433,276,39,lit,'serif')
  rect('#172941',0,510,384,114)
  shape('#0c527c','M0 540L198 573L384 540V620L192 591L0 620Z')
  type('TIDE',30,525,189,53,'#57fff6','serif')
  type('AFTER  DARK',32,588,192,17,'#95acec')
  line('#ff518b',8,'M250 561H342 M312 531L342 561L312 591')
  for(let j=0;j<4;j++) spot('#ffe4bb',244+j*12,593,2.8)
}
