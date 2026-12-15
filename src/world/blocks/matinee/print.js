import {CanvasTexture} from 'three'
import {radioPress} from './radioPress.js'

const ink='#201535', plum='#551841', scarlet='#d52347', coral='#fa604d'
const cream='#fff3b9', gold='#ffb44b', blue='#266188', mint='#8ee6cf'

// One small sheet for the illustrated bills and all the lettering on the street.
// Keep the frames and fine brasswork off the sheet so their edges catch the light.
export function print(low) {
  const sheet=document.createElement('canvas')
  const scale=low?.5:1
  const width=960,height=384
  sheet.width=width*scale
  sheet.height=height*scale
  const c=sheet.getContext('2d',{alpha:false})
  c.scale(scale,scale)
  const uv={}
  const box=(color,x,y,w,h)=>{
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  function panel(key,x,y,w,h,draw) {
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    box(ink,0,0,w,h)
    draw()
    c.restore()
    const u=(x+1)/width,r=(x+w-1)/width,t=1-(y+1)/height,b=1-(y+h-1)/height
    uv[key]=[[u,b],[r,b],[r,t],[u,t]]
  }
  function oval(color,x,y,r,h=r,a=0) {
    c.fillStyle=color
    c.beginPath()
    c.ellipse(x,y,r,h,a,0,Math.PI*2)
    c.fill()
  }
  function cut(color,d) {
    c.fillStyle=color
    c.fill(new Path2D(d))
  }
  function line(color,w,d) {
    c.strokeStyle=color
    c.lineWidth=w
    c.stroke(new Path2D(d))
  }
  function wash(...colors) {
    const g=c.createLinearGradient(0,0,0,80)
    colors.forEach((color,j)=>g.addColorStop(j/(colors.length-1),color))
    return g
  }
  function type(word,color,x,y,w,h,face='serif') {
    c.save()
    c.font='bold 96px '+face
    const m=c.measureText(word)
    c.translate(x,y)
    c.scale(w/m.width,h/(m.actualBoundingBoxAscent||70))
    c.fillStyle=color
    c.fillText(word,-m.width/2,0)
    c.restore()
  }
  function glint(x,y,r) {
    c.save()
    c.translate(x,y)
    c.scale(r,r)
    cut(cream,'M0 -1 Q.06 -.08 .72 0 Q.05 .05 0 1 Q-.05 .05 -.72 0 Q-.05 -.07 0 -1')
    c.restore()
  }

  // The singer's earrings and an old ribbon microphone share a crescent of foil.
  panel('ruby',0,0,172,224,()=>{
    box(wash(plum,scarlet,coral),2,2,168,218)
    oval(gold,74,83,66)
    oval('#ffda7d',74,83,59)
    cut(cream,'M-4 50L145 93L-4 37 M-3 21L138 93L4 -6 M52 0L142 90L80 0')
    cut(scarlet,'M116 4L149 85L139 0 M166 99L65 148L171 124')
    for(let j=0;j<19;j++)box('#93173845',0,65+j*4,172,1)
    cut(ink,'M-6 147Q16 121 44 119L62 107Q22 123 15 93Q11 77 28 66Q27 32 64 27Q85 21 103 39L110 52L111 62L121 70L113 74L116 80L111 83L114 86L112 94Q108 99 90 95L87 112Q124 123 130 150L163 182H-7Z')
    cut('#9f1744','M65 59Q93 60 104 42L110 64L118 70L110 71L113 77L100 79L111 85Q113 97 92 92L76 79L86 99L77 114L52 119L75 107L70 80Z')
    cut(coral,'M73 58L103 43L105 53L90 54L82 68L85 81L72 73 M106 63L118 70L108 70 M90 86L109 89L108 93L97 92')
    cut(ink,'M80 51Q89 47 103 51Q93 50 82 55 M86 55L99 59L106 56L101 63L91 62Z')
    cut(gold,'M89 61Q95 65 102 63L99 66 M83 56L87 52L97 52 M103 38L107 41L109 56')
    cut('#ff3859','M100 78L111 76L119 78L111 81L117 82L109 86Z')
    cut(cream,'M106 79L115 78L112 80Z')
    for(const [x,y,r] of [[42,47,14],[58,37,10],[25,58,9]]) {
      oval(scarlet,x,y,r)
      oval(coral,x-2,y-1,r*.73)
      oval(plum,x+1,y-2,r*.51)
      line(gold,1.5,`M${x-3} ${y}q4 -5 7 0q-3 6 -8 4`)
    }
    oval(gold,66,74,4)
    line(cream,1.4,'M66 74Q55 84 67 96Q77 87 66 74')
    oval(coral,66,89,2,5)
    glint(65,74,8)
    cut(blue,'M18 143Q39 119 56 121L91 156L57 142L33 155Z')
    cut(mint,'M17 144L34 128L47 124L29 144L57 139L24 153')
    for(let k=0;k<14;k++){
      const a=k*.19
      oval(cream,91-29*Math.cos(a),114+22*Math.sin(a),1.72)
    }
    // The polished shell of the microphone, its grille and the stand.
    box(ink,143,92,6,62)
    box(cream,144,96,1.6,57)
    line(ink,4,'M127 79V96Q127 114 145 114Q164 114 164 94V78')
    line(gold,1.8,'M128 83V97Q128 112 146 112Q162 112 162 96V81')
    oval(ink,145,87,13,21)
    oval(cream,144,87,11,19)
    oval(blue,146,87,9,18)
    for(let i=0;i<7;i++)box(ink,135,74+i*4,20,2)
    box(gold,142,68,3,38)
    glint(138,70,10)
    cut(ink,'M0 144L172 136V222H0Z')
    type('R U B Y',gold,86,163,133,17,'sans-serif')
    type('VALE',coral,87,198,142,32)
    type('VALE',cream,85,196,142,32)
    type('&  HER  QUARTET',gold,86,212,128,8,'sans-serif')
    box(plum,2,2,168,22)
    type('T H E    R O S E    R O O M',cream,86,17,144,9,'sans-serif')
    line(cream,1,'M6 24H166 M6 218H166')
    glint(18,103,8)
    glint(125,43,5)
  })
  panel('club',0,224,172,32,()=>{
    box(plum,1,2,170,28)
    type('ROSE  ROOM',cream,86,23,149,15)
    for(const x of [6,166])glint(x,15,5)
  })

  // A pair of pointe shoes caught in the wings. Their ribbons turn into
  // the ship's wake on the programme for the Clipper's summer ballet.
  panel('ballet',172,0,132,168,()=>{
    box(wash(blue,'#34a4ab',mint),2,2,128,163)
    oval(cream,69,76,49)
    oval(gold,75,83,44)
    cut(coral,'M6 136L117 44L98 132 M29 117L14 42L48 104')
    cut(ink,'M0 28Q30 28 47 41Q15 42 45 76Q17 57 4 125Z M132 30Q91 27 83 40Q112 41 88 65Q111 62 127 125Z')
    cut(ink,'M2 133Q30 120 69 125Q96 124 132 94V168H2Z')
    line(plum,4,'M29 39C57 24 92 51 67 74S42 108 50 119M111 46Q93 31 76 65T43 90')
    line(cream,1.6,'M29 37C57 22 90 49 66 72S41 106 49 117M111 44Q93 29 75 63T42 88')
    for(const [x,y,angle] of [[74,88,.34],[53,75,-.42]]) {
      c.save()
      c.translate(x,y)
      c.rotate(angle)
      cut(ink,'M1 -23C21 -22 10 24 7 28L-6 28C-11 10 -16 -24 1 -23')
      cut(scarlet,'M0 -21C13 -25 10 6 6 25L-4 25Q-15 -20 0 -21')
      oval(plum,0,-7,5,14)
      line(cream,1.6,'M-7 -12L6 2M7 -12L-6 1M-7 2Q-7 12 -4 23H4')
      line(coral,2,'M7 -8Q9 6 4 19')
      c.restore()
    }
    line(cream,2,'M-1 104Q30 126 63 119Q110 112 134 73 M16 122Q83 143 130 99')
    glint(82,59,9)
    glint(35,101,7)
    box(ink,0,0,132,29)
    type('CLIPPER',gold,66,20,110,15)
    type('SEA  SILK',cream,66,147,114,17)
    type('S U M M E R   B A L L E T',mint,66,160,112,7,'sans-serif')
  })
  panel('atelier',172,168,132,56,()=>{
    type('Rutherford',cream,66,27,119,19)
    type('STAGE  COSTUMES',mint,66,46,111,10,'sans-serif')
    line(gold,1.2,'M5 33H127 M5 52H127')
  })
  panel('stage',172,224,132,32,()=>{
    type('STAGE  DOOR',gold,66,22,114,13,'sans-serif')
  })

  panel('piano',304,0,176,80,()=>{
    box(wash('#471735',coral,gold,plum),0,0,176,80)
    for(let i=0;i<22;i++){
      const x=i*8
      cut('#48153549',`M${x} 0l-3 57 7 14 1 -71Z`)
    }
    cut('#ffdd7a6b','M150 0L46 64L114 78L158 0 M26 0L63 68L137 72L39 0')
    // The brazed-iron frame, lid prop and open case. Two moving
    // silhouettes play against the warm diffusion of the glass.
    cut(ink,'M35 60H114V79H107V66H58V80H52V65H35Z M56 61V55H113L102 51L57 32L111 42L120 54L116 63Z')
    line(ink,2,'M63 54L73 38')
    line(gold,1,'M38 59H73 M61 34L108 43')
    cut('#31143c','M21 70H40L37 73H34V81H31V73H25V81H22V73Z')
    cut('#651c38','M58 36L107 48L110 50L74 42Z M60 62H102V64H65Z M102 67H109V80H107Z')
    line('#c74542',1,'M64 53L78 39 M78 79V67H74 M56 60H113 M89 65H100')
    for(let i=1;i<12;i++)box(i%3?cream:gold,38+i*1.43,58.71,1.05,1.15)
    glint(99,41,3.45)
    // Backlight through the curtain, and the gold fringe at the sides.
    for(let i=0;i<18;i++){
      const x=9+((i*91)%155)
      oval(i%2?'#ffe78085':'#c2453f41',x,8+(i*23)%44,.57+i%2,.64)
    }
    for(const x of [3,9,12,161,164])line('#e9473863',2,'M'+x+' 0q8 20 0 51l-3 27')
    cut(ink,'M0 0Q17 31 0 52V80H176V0L158 2L152 57L164 34L169 79H5L20 4Z')
    for(const [x,y] of [[15,13],[87,23],[133,10]]) {
      box(ink,x-1,0,2,y)
      oval(plum,x,y,8,5)
      oval(cream,x,y+2,8,2)
      oval('#ffd46430',x,y+6,13,11)
    }
  })
  panel('booth',304,80,176,88,()=>{
    box(wash('#331738','#e25a48','#ffab55',plum),0,0,176,88)
    for(let i=0;i<6;i++){
      box(plum,3,12+i*10,50,8)
      for(let j=0;j<4;j++){
        const x=5+j*12,y=14+i*10
        box('#98544d',x,y,10,6)
        box((i+j)%3?gold:cream,x+2,y+1,6,2)
      }
    }
    box(ink,52,0,4,76)
    box(ink,134,0,4,72)
    oval('#ff944439',98,24,36)
    box(plum,96,0,3,13)
    cut(plum,'M81 20L91 10H105L117 20Z')
    oval(cream,99,20,18,3)
    cut(ink,'M147 73V45Q153 38 164 48L168 73Z M0 64H34V76H176V88H0Z')
    for(let i=0;i<3;i++)box(i%2?scarlet:gold,123+2*i,73-4*i,21,3)
    cut('#bffaff28','M45 0H72L40 88H16Z M118 0H151L112 88H91Z M76 0H79L46 88H43Z')
  })
  panel('tickets',304,168,176,32,()=>{
    box('#6d143a',0,0,176,32)
    type('T I C K E T S',cream,88,24,134,16,'sans-serif')
    for(const x of [10,166])glint(x,16,9)
  })
  panel('prices',304,200,96,56,()=>{
    box(cream,1,1,94,54)
    type('EVENINGS',plum,48,15,79,10)
    type('ORCHESTRA    $25',ink,48,31,80,8,'sans-serif')
    type('BALCONY     $15',ink,48,45,80,8,'sans-serif')
    line(scarlet,1.6,'M6 20H90M6 50H90')
  })
  panel('stub',400,200,80,28,()=>{
    box(gold,0,0,80,28)
    box(cream,3,3,53,22)
    type('CLIPPER',ink,29,13,46,8)
    type('ADMIT ONE',scarlet,29,22,39,6,'sans-serif')
    type('A7',ink,69,18,16,11,'sans-serif')
    for(let i=2;i<26;i+=4)box(plum,59,i,1.4,2.3)
  })
  panel('hours',400,228,80,28,()=>{
    box(scarlet,0,0,80,28)
    type('8 & 10',cream,40,21,36,14)
    for(const x of [11,69])glint(x,14,6)
  })
  radioPress({panel,cut,box,type,oval,line,glint,wash,c})
  const map=new CanvasTexture(sheet)
  map.anisotropy=4
  return {map,uv}
}
