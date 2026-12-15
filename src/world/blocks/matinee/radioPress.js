import {rng} from '../../batch.js'

const charcoal='#160f2e',warm='#441834',aubergine='#59183c',fire='#eb2447',pink='#fc7777'
const honey='#ffc252',cream='#fff2b4',sky='#77daca',steel='#2d516a'
const cerise='#c31551', russet='#8c2540'

// This booth relays the second set downstairs. The technician listens to
// the return through one ear and rides a pot with her right hand.
export function radioPress({panel,cut,box,type,oval,line,glint,wash,c}){
  const roll=rng(57413)
  const record=(x,y,r,ink=charcoal,label=fire)=>{
    oval(ink,x,y,r)
    oval(label,x,y,r*.34)
    oval(ink,x,y,Math.max(1,r*.072))
  }
  panel('radio',480,0,480,154,()=>{
    box(wash(charcoal,'#812042','#e04741','#ffa345'),0,0,480,157)
    const light=c.createRadialGradient(237,68,8,249,68,126)
    light.addColorStop(0,'#fff892')
    light.addColorStop(1,'#ff791000')
    box(light,0,0,480,150)
    // Pegboard and reels, a heavy tube amplifier and the corner clock.
    for(let j=0;j<4;j++) {
      const y=12+j*31
      box(warm,0,y,116,34)
      for(let x=1;x<110;){
        const w=1+roll()*5,v=(j===1?1:0)+roll()*5
        box([steel,fire,cerise,honey,cream,russet,sky][(roll()*7)|0],x,y+v,w,29-v)
        box(charcoal,x,y+24+roll()*2,w,2.1)
        x+=w+1.2
      }
      box(charcoal,0,y-2,120,4)
    }
    box(charcoal,9,0,5,145)
    box(charcoal,112,0,9,145)
    line(warm,4,'M141 61V16H183V61Z')
    box(cream,145,20,34,38)
    oval(cerise,163,37,11)
    cut(warm,'M145 20H153L176 55L166 53Z')
    box(warm,377,32,110,95)
    for(const x of [404,450]){
      oval(charcoal,x,53,21)
      oval(steel,x,53,18)
      for(let k=0;k<3;k++)oval(charcoal,x+8*Math.cos(k*2.094),53+8*Math.sin(k*2.094),5)
      oval(honey,x,53,3)
    }
    for(const x of [382,416,450]){
      box(charcoal,x,82,35,21)
      box(honey,x+2,84,30,9)
      line(warm,1.7,'M'+(x+15)+' 93l-4 -9')
      for(const d of [5,14,22,29])oval(d===14?pink:cream,x+d,98,1.6)
    }
    line(charcoal,1.8,'M145 4V25H179 M350 3V29 M315 0V20')
    oval(warm,350,34,16)
    oval(cream,350,34,14)
    line(aubergine,2.6,'M345 27L350 34L341 31')
    for(const x of [73,282]){
      box(charcoal,x-1,0,2,19)
      cut(warm,'M'+(x-16)+' 26l10 -10h12l11 10Z')
      oval(cream,x,26,16,3)
      cut('#ffe89745','M'+(x-15)+' 28l-52 80h134l-54 -80Z')
    }
    // Side profile with a mass of hair, hoop, wire and headphones.
    oval(charcoal,191,43,16,14,.32)
    oval(charcoal,205,51,23,20,.5)
    cut(warm,'M202 36Q223 38 224 54L231 64L226 65L222 78H213L211 86L189 78L196 60Z')
    cut(charcoal,'M197 66L206 55L209 43L218 54L224 51L216 36L195 37Z')
    cut(cream,'M216 55L224 55L221 58Z')
    line(honey,1.3,'M188 55Q202 19 220 45')
    cut(charcoal,'M168 119Q164 73 197 75L221 86L256 103L277 96L281 100L262 112Q251 118 206 107L212 133H166Z')
    cut(steel,'M172 114Q166 80 194 78L207 82L187 84L217 105L185 95L191 110Z')
    cut(pink,'M199 75L215 79L227 87L250 99L239 96L210 84Z')
    oval(charcoal,201,59,12,13)
    oval(fire,201,58,9,10)
    oval(cream,200,58,4)
    line(charcoal,2,'M201 65C221 89 198 88 234 114 M266 120V102L254 64L236 67')
    line(honey,1,'M197 47Q209 45 210 59 M176 43Q184 24 197 29')
    oval(warm,238,66,5,8,.3)
    box(warm,0,108,480,46)
    cut(charcoal,'M0 102H90L97 82H119L130 113H227L278 97H346L381 108H480V155H0Z')
    for(const [x,h] of [[20,12],[233,6],[367,11],[444,14]]){
      box(steel,x,118,55,h)
      for(let j=3;j<53;j+=4)box(roll()<.85?honey:fire,x+j,119,2,j%4?4:1)
    }
    // Window reflections. Different values on the panes facing the street.
    cut('#ffbf943d','M19 0H77L14 154H0V74Z M295 0H323L243 154H214Z M346 0H348L271 154H266Z')
    cut('#a2d9ff38','M382 0H472L410 154H369L451 0 M121 0H137L59 155H48Z')
  })
  panel('callsign',0,256,324,75,()=>{
    box(aubergine,1,2,321,71)
    box(warm,7,7,308,61)
    type('ROSE',cream,110,54,151,35)
    type('FM',honey,253,55,83,34,'sans-serif')
    for(const x of [14,307])glint(x,36,9)
    for(const x of [195,201])box(pink,x,16,2,40)
    line(pink,2,'M19 9H302 M19 65H302')
  })
  panel('onair',324,256,156,52,()=>{
    box(fire,2,2,152,48)
    type('ON AIR',cream,78,36,128,24,'sans-serif')
  })
  panel('bin',0,331,324,53,()=>{
    for(let x=0;x<321;){
      const w=1+6*roll()
      box([russet,honey,sky,cream,pink,warm,steel,cerise][roll()*8|0],x,2+14*roll(),w,48)
      if(roll()<.7)box(warm,x,22+11*roll(),w,3.4)
      x+=w+1
    }
    box(charcoal,0,38,324,15)
    type('LIVE TAKES   /   MAY TO SEPTEMBER',cream,157,48,219,7,'sans-serif')
  })
  panel('schedule',325,308,154,76,()=>{
    box(cream,2,2,151,72)
    type('AFTER HOURS',warm,77,22,137,15,'sans-serif')
    type('SUNDAY   •   10 PM',cerise,77,41,118,12,'sans-serif')
    type('RUBY VALE LIVE',charcoal,77,62,132,15)
  })
  panel('monitor',480,154,135,218,()=>{
    box(steel,2,2,132,214)
    box(charcoal,9,6,117,202)
    record(68,51,31,steel,charcoal)
    record(68,136,54,warm,charcoal)
    oval(steel,68,135,45)
    oval(charcoal,68,138,41)
    oval(warm,68,135,22)
    oval(charcoal,68,136,17)
    for(let y=10;y<209;y+=4)box('#090d1b89',11,y,113,1)
    box(honey,51,196,34,6)
    for(const x of [16,118])for(const y of [14,200])oval(cream,x,y,1.8)
  })
  panel('levels',480,372,135,12,()=>{
    box(charcoal,0,0,135,12)
  })
  panel('channel',615,154,110,220,()=>{
    box(steel,1,1,108,218)
    box('#18364d',5,5,100,209)
    type('33',honey,52,86,78,57,'sans-serif')
    type('1/3',cream,54,121,69,27,'sans-serif')
    type('RPM',sky,55,148,80,17,'sans-serif')
    for(let j=0;j<8;j++){
      const y=167+j*3
      line(sky,1.45,'M7 '+y+'q26 -16 50 1t45 1')
    }
    glint(87,23,12)
  })
  panel('single',726,154,232,230,()=>{
    box(cerise,0,0,232,230)
    oval('#ab123d',116,115,106)
    oval(fire,116,115,100)
    oval(honey,116,115,93)
    oval(fire,116,115,91)
    oval(charcoal,116,115,20)
    oval(honey,116,115,10)
    type('ROSE ROOM',cream,117,76,136,22)
    type('R E C O R D S',charcoal,116,92,96,10,'sans-serif')
    type('LATE BLOOM',cream,114,166,127,17)
    type('RUBY VALE',charcoal,114,181,85,10,'sans-serif')
    type('45',cream,52,122,28,17,'sans-serif')
    type('B',cream,176,123,17,19,'sans-serif')
    for(const x of [35,198])glint(x,89,11)
    cut('#cf336085','M49 28L170 222L210 212L68 11Z M81 10L214 204L223 197L93 10Z')
    for(let j=0;j<227;j++){
      const x=roll()*231,y=roll()*226
      box(j%4?'#16213455':'#e4aa8580',x,y,roll()*5,roll()*2.6)
    }
  })
}
