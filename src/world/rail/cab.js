import { rng } from '../batch.js'

// A narrow service strip at the right of the atlas. Pixels run down the page.
export function frontPanels(c) {
  const random = rng(12556)
  function panel(y, width, height, draw) {
    c.save()
    c.translate(1864,y)
    c.beginPath()
    c.rect(-3,-3,width+6,height+6)
    c.clip()
    draw()
    c.restore()
  }
  const rect = (tint,x,y,w,h) => {
    c.fillStyle = tint
    c.fillRect(x,y,w,h)
  }
  const paint = (tint,path) => {
    c.fillStyle = tint
    c.fill(new Path2D(path))
  }
  const grad = (x,y,w,h,...colors) => {
    const g = c.createLinearGradient(x,y,w,h)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }
  const mottling = (w,h,n) => {
    for (let j = 0; j < n; j++) {
      const x = random()*w, y = random()*h
      rect(j%3 ? '#42333c28' : '#f5e5d72e',x,y,random()*6+.4,random()*3+.5)
      rect('#4734431b',x+1,y+1,random()*2,random()*17+.1)
    }
  }
  panel(8,176,156,()=>{
    rect(grad(0,0,0,156,'#ad999f','#807885','#6b6376','#9392a0','#62565e'),-4,-4,184,164)
    rect('#433949',2,6,172,120)
    rect('#26283a',5,9,166,115)
    rect('#767189',5,7,166,2)
    rect('#25212d',50,0,76,145)
    rect('#42394c',2,146,172,2)
    rect('#b4a6ab',2,148,172,2)
    mottling(176,156,176)
    for (const x of [2,173]) {
      for (let j = 0; j < 16; j++) rect('#211f32',x,j*9+6,1,2)
    }
  })
  panel(180,126,324,()=>{
    rect(grad(0,0,22,324,'#514958','#a59fa1','#8f98a2','#635161'),-4,-4,134,332)
    rect('#443749',10,25,106,178)
    rect('#2a293b',2,319,124,4)
    rect('#dfccbd',0,0,126,4)
    rect('#ddd2cb',4,0,2,320)
    rect('#695760',119,3,3,315)
    for (let i = 0; i < 4; i++) {
      rect('#5c535e',13,257+8*i,98,4)
      rect('#b7a5aa',13,261+8*i,98,2)
    }
    rect('#392d3e',17,224,42,15)
    rect('#c4936e',19,226,38,5)
    rect('#d7c5b7',22,233,24,2)
    mottling(126,324,252)
  })
  for (let n = 0; n < 3; n++) panel(520+n*234,132,220,()=>{
    const centre = n === 2
    const g = centre ? grad(0,0,0,220,'#bfbe80','#cfffbe','#74bcb0','#427780') :
      grad(0,0,12,220,'#272739','#676686','#507e88','#22334a')
    rect(g,-3,-3,138,226)
    if (centre) {
      rect('#fff9cc',-2,42,138,7)
      rect('#48626f',34,69,68,145)
      rect('#78aea2',37,72,62,138)
      rect('#688d90',44,80,48,106)
      rect('#76a499',48,84,40,98)
      rect('#bdcbb4',26,68,5,158)
    } else {
      rect('#2f3449',2,43,128,128)
      rect('#5e8c8b',5,49,122,118)
      for (let j = 0; j < 8; j++) {
        rect('#3d626c',8+15*j,126,13,-random()*63)
        rect('#94b29377',11+15*j,92,4,9)
      }
      rect('#2c364f',-2,14,136,9)
      rect('#9fcea8',0,24,132,5)
      rect('#25243a',-2,171,136,49)
      for (let j = 0; j < 6; j++) {
        rect(j%3?'#fcb167':'#2ecabb',14+15*j,176,7,3)
      }
    }
    if (n === 1) {
      // A cap brim, a collar and shoulders behind the controls.
      paint('#20213a', 'M16 200L20 157 Q21 145 50 137 L53 125 Q42 119 42 98 Q40 75 59 75 Q78 76 78 93 L75 113 L68 123 L69 137 L95 146 Q103 147 107 161 L111 200Z')
      paint('#33495a','M29 152 L15 196 L15 153 L55 136 L57 145 L69 140 L82 145 L63 155 L51 153')
      paint('#252943','M37 96L39 79Q42 69 55 68L70 69Q84 71 85 87L92 91L77 94Z')
      paint('#629590','M38 91L39 80Q47 67 59 69L48 76L43 91 M70 92L91 90L86 93Z')
      paint('#a1835e','M55 80L60 78L64 81L60 85L55 82Z')
      paint('#637969','M74 98L77 97L75 114L66 125L62 124L69 118Z')
    }
    paint('#e1b6ce3c','M0 0H132V44L0 139Z')
    paint('#f49d8a5c','M-4 106L132 17V38L0 118Z')
    paint('#bde8ff42','M10 0H36L10 220H3ZM98 0H112L90 190Z')
    for(let i=0;i<7;i++) {
      const h = random()*180
      rect('#e0d6dc2c',random()*127,h,random()*24,2)
    }
    c.lineWidth = 1.4
    c.strokeStyle = '#c9e6df40'
    c.beginPath()
    c.arc(30,201,174,-1.94,-.91)
    c.stroke()
    rect('#261a3655',0,0,132,11)
    rect('#dddce044',1,205,130,5)
    mottling(132,220,81)
  })
  for (let n = 0; n < 2; n++) panel(1224+n*58,176,39,()=>{
    rect('#16172c',-3,-3,182,46)
    rect('#7b7070',0,0,176,2)
    c.fillStyle = '#ffc367'
    c.textAlign='center'; c.textBaseline='middle'; c.font='bold 23px monospace'
    c.fillText(n ? 'V  RIVER AV' : 'K  EAST 15 ST',88,21,161)
    for(let x=2;x<176;x+=3) rect('#2c182477',x,3,1,34)
    for(let y=2;y<39;y+=3) rect('#2c182477',2,y,172,1)
  })
  for(let j=0;j<11;j++) panel(1360+j*46,108,32,()=>{
    rect('#262535',-4,-4,116,40)
    rect('#887280',0,0,108,2)
    c.fillStyle = '#fff1d9'
    c.textAlign='center'; c.textBaseline='middle'; c.font='900 27px Arial,sans-serif'
    c.fillText(String(j<6 ? 7468+j : 7623-j),54,17)
    rect('#ccac96',5,15,3,3)
    rect('#baa091',100,15,3,3)
  })
  panel(1896,176,80,()=>{
    rect('#474151',-3,-3,182,86)
    for (let j = 2; j < 80; j+=7) {
      rect('#251f34',0,j,176,4)
      rect('#b3a1a2',0,j+4,176,1)
    }
    for (let j = 0; j < 176; j+=35) rect('#705868',j,0,3,80)
    mottling(176,80,78)
  })
  panel(2000,176,260,()=>{
    rect('#978b90',-3,-3,182,266)
    for (let j = 1; j < 260; j+=8) {
      rect('#8e8084',0,j,176,4)
      rect('#b7a2a1',0,j+4,176,1)
    }
    rect('#423143',26,32,124,84)
    rect('#a75a40',28,34,120,28)
    rect('#f9d9c0',43,45,88,6)
    for(let j=76;j<107;j+=8) rect('#c0b8b7',35,j,random()*22+79,3)
    for(let j=144;j<250;j+=4) rect('#69545e',14,j,148,1)
    mottling(176,260,282)
  })
}
