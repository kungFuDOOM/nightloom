import { CanvasTexture } from 'three'
import { rng } from './atelier.js'
import { dusk, css, restain } from './wardrobe.js'

// Front and back panels are cut from the same indigo. Creases follow the
// individual knees, and the sky-coloured paint spatters collect on her left.
export function denim() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  weave(canvas)
  const tex = new CanvasTexture(canvas)
  tex.flipY = false
  return tex
}

// Dye the same cloth for another outfit, in the texture it already has.
// Once on the GPU the canvas is let go (render/release.js): paint it again
// at full size, and let it go again after this upload.
export function redye(texture,set) {
  const canvas = texture.image
  const released = canvas.width !== 1024
  canvas.width = canvas.height = 1024
  const g = weave(canvas)
  if (set && set.trousers !== dusk.trousers) {
    const image = g.getImageData(0,0,1024,1024)
    restain(image.data,set)
    g.putImageData(image,0,0)
  }
  texture.needsUpdate = true
  if (released) texture.onUpdate = () => {
    texture.onUpdate = null
    canvas.width = canvas.height = 1
  }
}

function weave(canvas) {
  const g = canvas.getContext('2d',{willReadFrequently:true})
  g.setTransform(1,0,0,1,0,0)
  const paint = (ink,d) => {
    g.fillStyle = ink
    g.fill(new Path2D(d))
  }
  const stroke = (ink,w,d,dash=[]) => {
    g.strokeStyle=ink
    g.lineWidth=w
    g.setLineDash(dash)
    g.stroke(new Path2D(d))
  }
  const rand=rng(38251)
  const valley='#11102d', fold='#272749', edge='#64628d'
  g.fillStyle=css(dusk.trousers)
  g.fillRect(0,0,1024,1024)

  function worn(x,y,w,h,light) {
    g.save()
    g.translate(x,y)
    g.scale(w,h)
    const grad=g.createRadialGradient(0,0,0,0,0,1)
    grad.addColorStop(0,light)
    grad.addColorStop(1,'rgba(91,98,173,0)')
    g.fillStyle=grad
    g.fillRect(-1,-1,2,2)
    g.restore()
  }
  for(const s of [-1,1]) {
    g.setTransform(s*1.28,0,0,-1.28,256,1280)
    worn(112,664,68,231,'rgba(96,94,153,.41)')
    worn(112,483,55,60,'rgba(98,108,171,.37)')
    worn(118,354,41,98,'rgba(87,95,154,.33)')
    paint(fold,'M24 779 Q98 821 126 810 L27 792L59 779L20 751Z')
    paint('#4e4e78','M41 772L117 795L52 768Z M52 759L103 771L72 765Z')
    stroke('#252547',2,'M104 896 Q120 841 176 815')
    stroke('#67617c',1,'M105 891 Q123 838 174 814',[5,2])
    paint('#272645','M125 831L158 821L165 843Q144 839 125 831Z')
    if(s>0){
      // Small brush wipe across the knee with a few tiny drops of paint.
      paint('#97b0c2','M84 547L120 536L131 537L125 535L134 530L118 533Z')
      paint('#6ce1cd','M92 549L125 536L113 545L136 537L101 555L114 547Z')
      paint('#8a8eb2','M117 542L125 536L95 544L112 538L106 534Z')
      for(let i=0;i<30;i++){
        const x=88+50*rand(), y=505+90*rand()
        g.beginPath()
        g.fillStyle=rand()<.46?'#b8d8db':'#62c6cb'
        g.ellipse(x,y,.45+1.94*rand(),.32+1.5*rand(),-.31,0,2*Math.PI)
        g.fill()
      }
      stroke('#6c6f9d',1.8,'M94 515L118 520 M101 506L128 509 M111 503L119 504')
    }
    g.translate(s>0?1:10,s>0?0:5)
    paint(valley,'M47 461L109 447L59 452L80 437L54 448Z M128 455L117 434L143 452L138 460Z')
    paint(edge,'M52 452L87 440L69 450Z M136 450L130 439L100 431Z')
    paint(fold,'M47 540L101 567L66 544L50 541Z M128 555L138 541L98 560Z')

    g.setTransform(s*1.28,0,0,-1.28,768,1280)
    worn(107,837,87,89,'rgba(110,108,156,.42)')
    worn(101,648,63,159,'rgba(92,97,151,.36)')
    worn(101,401,44,89,'rgba(123,124,180,.36)')
    const pocket='M38 903L47 790L95 766L151 790L159 905Z'
    stroke(valley,8,pocket)
    paint('#404165',pocket)
    stroke('#7474a3',2,pocket)
    stroke('#a38a9b',1.73,'M43 889L52 794L96 772L146 794L153 889',[5.4,2.7])
    stroke('#28284d',2,'M145 859L72 815L120 829L101 810L150 843')
    stroke('#777294',1.55,'M145 855L80 819L124 833L107 815L149 844',[5,2])
    if(s<0) stroke('#6abebf',2.4,'M53 815L55 802M58 808L59 802')
    paint(fold,'M34 805Q63 759 109 756Q58 767 77 749L31 764Z')
    paint('#5e5f87','M42 784Q53 750 117 751L76 758Z')
    stroke('#20203b',2.3,'M50 780Q64 755 129 753')
    g.translate(s>0?-5:6,s>0?7:-6)
    // Raking shafts along the raised folds and a narrow line in the hollow.
    paint(fold,'M51 540L66 516L137 546L107 523L146 520L126 497L139 471L74 485L58 453L46 477Z')
    paint(valley,'M49 522L109 491L67 501Z M112 509L143 523L123 508L145 490L105 505Z M73 485L121 486L54 475Z')
    paint('#7074a2','M51 519L102 492L62 506L75 504L69 497Z M112 508L137 518L107 500Z')
    paint(edge,'M77 523L123 545L107 534L118 536Z M125 478L147 484L137 474L144 468L121 466L133 473Z')
    paint('#595f90','M52 475L89 481L72 475L95 476L57 460Z M132 445L117 451L138 438L139 423L119 430Z')
    stroke('#24233c',1.9,'M50 482L94 490 M67 519L91 533 M136 459L105 476L119 461')
    paint('#63668c','M53 315L97 303L62 308L80 293L57 310Z M110 310L137 323L135 314Z')
  }
  g.setTransform(1,0,0,1,0,0)
  return g
}
