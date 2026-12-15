import { CanvasTexture } from 'three'
import { rng } from '../batch.js'

// Five stages of leaf drop. The root of every painted offshoot is at
// (.5,0), so the stem can start precisely on a fork in the wood.
const tile = 256, variants = 5
const bunches = [0, 3, 7, 12, 18]
// The last row holds individual falling leaves, at the same scale per tile.
const rows = bunches.length+1

export function sprayUV(row, flip, column) {
  if (row===0 && column===4) column=0
  const l = (column + .01) / variants, r = (column + .99) / variants
  const v = 1 - (row + 1) / rows, t = 1 - (row + .01) / rows
  const [a,b] = flip ? [r,l] : [l,r]
  return [[a,v],[b,v],[b,t],[a,t]]
}

// Worn enamel tree numbers share the last cell of the bare row. On
// the island the bottom right stamp holds four little fan leaves.
export function numberUV(i,fans) {
  if (fans && i===8) i=0
  const w=1/(variants*3), h=1/(rows*3)
  const u=(12+i%3)*w, v=1-(1+Math.floor(i/3))*h
  return [[u,v],[u+w,v],[u+w,v+h],[u,v+h]]
}

export function fanUV(i) {
  const w=1/(variants*6), h=1/(rows*6)
  const u=(28+i%2)*w, v=1-(5+Math.floor(i/2))*h
  return [[u,v],[u+w,v],[u+w,v+h],[u,v+h]]
}

function numbers(c) {
  c.clearRect(tile*4,0,tile,tile)
  for (let i=0;i<9;i++) {
    c.save()
    c.translate(tile*(4+(i%3+.5)/3),tile*(Math.floor(i/3)+.5)/3)
    c.rotate(.053*Math.sin(i*5))
    for (const [r,color] of [[36,'#522b39'],[34,'#dfb47c'],[31,i%2?'#3b7773':'#335361'],[27,'#1c383e']]) {
      c.fillStyle = color
      c.beginPath()
      c.arc(0,0,r,0,Math.PI*2)
      c.fill()
    }
    c.fillStyle = '#ffedb8'
    c.font = 'bold 23px sans-serif'
    c.textAlign = 'center'
    c.fillText(String(131+i*79),0,10)
    c.fillRect(-11,16,22,1.5)
    c.beginPath()
    c.arc(0,-19,4,0,Math.PI*2)
    c.fill()
    c.fillStyle = '#774f47'
    c.fillRect(-3,-20,6,2)
    c.restore()
  }
}

export function sprays(fans=false) {
  const canvas = document.createElement('canvas')
  canvas.width = variants * tile
  canvas.height = rows * tile
  const brush = canvas.getContext('2d',{willReadFrequently:true})
  const random = rng(5011723), bristle = rng(169718)
  const pick = (a,b) => a + (b-a) * random()

  function dab(ink, ...vertices) {
    brush.fillStyle = ink
    brush.beginPath()
    brush.moveTo(...vertices[0])
    for (let i = 1; i < vertices.length; i++) brush.lineTo(...vertices[i])
    brush.fill()
  }

  function stroke(a,b,width,nib) {
    const [x,y] = a, [u,v] = b
    const length = Math.hypot(u-x,v-y)
    if (length < .01) return
    const dx = (v-y)/length, dy = (x-u)/length
    dab('#513746',
      [x+dx*width,y+dy*width], [x-dx*width,y-dy*width],
      [u-dx*nib,v-dy*nib], [u+dx*nib,v+dy*nib])
    if (width > 1.15) {
      dab('#925253', [x+dx*width,y+dy*width], [x+dx*width*.58,y+dy*width*.58], [u+dx*nib,v+dy*nib])
    }
  }

  // The warm and pale washes take their final colour from each bough.
  const ochre = ['#703547','#a25643','#cd7749','#ee9c3d','#ffb644','#ffcd63','#ffe293']
  const straw = ['#593344','#956052','#c68958','#f1b871','#ffcf7b','#ffe298','#fff3bc']
  function leaf(x,y,angle,size,light,palette) {
    brush.save()
    brush.translate(x,y)
    brush.rotate(angle)
    brush.scale(size*pick(.59,1.21),size)
    const corner = pick(-.4,.37), tip = [corner,-.98]
    const tone = Math.min(6,Math.max(1,Math.round(light*5)))
    const a = palette[tone], b = palette[Math.max(0,tone-2)]
    const vein = [.02,-.05], left = [-.51,pick(-.89,-.46)]
    if (random() < .48) {
      dab(b,vein,[-.48,-.44],[-.25,-.48],left,[-.12,-.71],tip,[.4,-.7],[.32,-.27])
      dab(a,vein,tip,[.28,-.67],[.49,-.78],[.34,-.53],[.55,-.45],[.16,-.09])
    } else {
      dab(b,vein,[-.37,-.26],left,tip,[.23,-.56])
      dab(a,vein,[-.17,-.58],tip,[.33,-.78],[.39,-.37])
    }
    if (light > .88) dab('#fff7ce', tip, [corner+.08,-.92], [.27,-.63])
    if (bristle()<.55) {
      dab(palette[tone-1],tip,vein,[.1,-.16])
      dab(a,[-.08,-.27],[-.32,-.86],[-.01,-.47])
    }
    brush.restore()
  }

  // Block in the light and dark planes of a cluster with a loaded square
  // brush. Broken strokes over the edges resolve into leaves at eye level.
  function patch(x,y,r,light,palette) {
    brush.save()
    brush.translate(x,y)
    brush.rotate(pick(-.47,.53))
    brush.scale(r,r*pick(.58,.96))
    const tone = Math.min(4,Math.max(1,Math.floor(light*4)))
    dab(palette[tone-1],[-1,.08],[-.41,-.81],[.41,-.6],[.9,-.13],[.76,.43],
      [.46,.36],[.06,.86],[-.48,.59],[-.61,.67])
    dab(palette[tone],[-1,.12],[-.7,-.64],[-.4,-.72],[-.32,-.99],[.64,-.7],
      [1,-.22],[.37,-.16],[.16,.14],[-.32,.21],[-.54,.46])
    for (let j=0;j<6;j++) {
      const a = pick(-.86,.58), b = pick(-.78,-.1)
      dab(palette[tone+1], [a,b], [a+.28,b-.14], [a+.19,b-.01], [a-.11,b+.11])
    }
    // A little drag on the loaded edge leaves parallel trails of paint.
    for (let i=0;i<15;i++) {
      const a = bristle()*1.27-.67, b = bristle()*1.35-.67
      const w = .18+bristle()*.32
      dab(palette[bristle()<.64 ? tone-1 : tone+1],
        [a,b],[a+w,b-w*.66],[a+.18,b-.04],[a-.03,b+.061])
    }
    brush.restore()
  }

  function paint(col,row) {
    brush.save()
    brush.translate(col*tile,(row+1)*tile)
    brush.beginPath()
    brush.rect(4,-252,248,252)
    brush.clip()
    const buds = []
    function shoot(start,end,width,nodes,order) {
      let a = start
      const [x,y] = start, [u,v] = end
      let sign = random()<.5 ? -1 : 1
      for (let i=1;i<=nodes;i++) {
        const t = i/nodes, s = 1-t
        const j = i === nodes ? 0 : (order===0 ? 10 : 5)
        const b = [x*s+u*t+pick(-j,j),y*s+v*t+pick(-j,j)]
        stroke(a,b,width*(s+1/nodes)+.54,width*s+.54)
        if (order < 2 && i < nodes && (order===0 || random()<.67)) {
          const w = order===0 ? pick(43,94) : pick(13,34)
          const h = order===0 ? pick(45,116) : pick(21,53)
          const c = [Math.max(22,Math.min(234,b[0]+w*sign)),Math.max(-234,b[1]-h)]
          shoot(b,c,order===0 ? 1.09 : .3,order===0 ? 3 : 2,order+1)
          sign = -sign
        }
        if (order>0 || i>=nodes-1) buds.push(b)
        a = b
      }
    }
    shoot([128,1],[pick(85,175),pick(-236,-207)],2.3,6,0)
    const groups = []
    for (let j=0;j<bunches[row];j++) {
      const index = Math.floor(random()*buds.length)
      const [[u,v]] = buds.splice(index,1)
      const r = pick(.64,1.14)*(3+row*5.82)
      const x = Math.max(18+r,Math.min(238-r,u)), y = Math.max(-235+r,v)
      const light = pick(.17,.76)-y*.00113
      const palette = col===1 || col===3 || random()<.39 ? straw : ochre
      if (row>1) patch(x,y,r,light,palette)
      groups.push({x,y,r,light,palette})
    }
    for (const {x,y,r,light,palette} of groups) {
      const angle = pick(-3.14,3.14), count = Math.floor(pick(4,9)+row*2.3)
      for (let k=0;k<count;k++) {
        const d = k<2 ? 1 : r*pick(.59,1.24)
        const a = angle+k*2.4+pick(-.45,.45)
        const X = x+Math.sin(a)*d, Y=y-Math.cos(a)*d
        const size = Math.min(X-5,251-X,Y+251,pick(8,21))
        if (size<5 || Y>-21) continue
        leaf(X,Y,a+pick(-.43,.69),size,light+(y-Y)*.006+pick(-.11,.43),palette)
      }
    }
    brush.restore()
  }

  for (let row=0;row<bunches.length;row++) {
    for (let col=0;col<variants;col++) paint(col,row)
  }
  numbers(brush)
  if (fans) {
    const step = tile/6
    brush.clearRect(variants*tile-step*2,tile-step*2,step*2,step*2)
    for (let i=0;i<4;i++) {
      const shadow = ['#c97c2c','#ae432e','#9a862e','#d87921'][i]
      const bright = ['#ffdf61','#ffa343','#efe465','#ffc538'][i]
      brush.save()
      brush.translate(tile*5-step*(1.5-i%2),tile-step*(1.5-Math.floor(i/2))+3)
      const vein = [0,3]
      dab(shadow,[-1,1],[1,1],[i*3-5,15],[i*3-7,15])
      for (const side of [-1,1]) {
        brush.scale(side,1)
        const top = i===1 ? -18 : -15
        const notch = i%2 ? -9 : -6
        dab(shadow,vein,[0,notch],[3,top],[10,top-1],[15,-11],[17,-5],[9,-1])
        dab(bright,vein,[2,top+1],[6,top-1],[13,top+2],[17,-8],[14,-4])
        dab(shadow,vein,[6,top],[8,top+1])
        dab('#fff3ab',vein,[13,top+3],[14,top+5])
        dab('#fff3ab',[1,notch],[3,top],[7,top-1],[3,top+3])
        brush.scale(side,1)
        brush.rotate(-.12)
      }
      brush.restore()
    }
  }
  // Larger, curled plane leaves beside the grates. Separate lights and
  // underside shadows trace five lobes folding along a network of veins.
  const tones = [
    ['#6a263d','#91333c','#cf5d3d','#f9b36a'],
    ['#9b5530','#cd7e36','#ffb83b','#ffe0a6'],
    ['#7c2228','#ae3432','#e85729','#ffac5c'],
    ['#632f40','#964047','#d75937','#ff8b36'],
    ['#bc5227','#e8792e','#ffa431','#ffcd69']
  ]
  for (let col=0;col<variants;col++) {
    brush.save()
    brush.translate(col*tile+128,canvas.height-54)
    const tone = tones[col], base = [0,0]
    const tip = [pick(-28,31),-181], f = col%2 ? .77 : 1
    stroke([pick(-11,23),48],base,3,1.5)
    for (const side of [-1,1]) {
      const w = side * f * pick(.83,1.03)
      const center = [11*w,-36]
      const outline = [[62,-15],[54,-28],[84,-43],[79,-51],[115,-66],
        [87,-69],[91,-79],[57,-67],[73,-106],[64,-99],[79,-137],
        [53,-120],[56,-132],[26,-101],[18,-144],[12,-138]]
        .map(([x,y])=>[x*w+pick(-5,5),y+pick(-11,13)])
      const mid = side<0 ? 0 : 1
      dab(tone[mid],base,...outline,tip)
      dab(tone[mid+1],center,...outline.slice(1,6))
      dab(tone[mid+1],center,...outline.slice(7,11))
      dab(tone[mid+1],base,...outline.slice(13),tip)
      dab(tone[3],...outline.slice(9,12))
      for (const i of [4,10]) {
        dab(tone[2],base,[4*w,-26],outline[i])
        dab(tone[0],base,[17*w,-24],outline[i])
      }
    }
    dab(tone[3],base,tip,[2,-42])
    for (let i=0;i<16;i++) {
      const x = pick(-38,38), y = pick(-89,-34)
      dab(i%3?tone[0]:tone[3],[x,y],[x+pick(-4,5),y+5],[x+5,y+pick(-6,4)])
    }
    brush.restore()
  }
  const map = new CanvasTexture(canvas)
  map.name = 'November • twig studies'
  map.anisotropy = 4
  return map
}
