import {CanvasTexture} from 'three'
import {rng} from '../../../batch.js'

const night='#211d3c',coral='#ec5046',orange='#ffac52',ivory='#ffe0a0',green='#53b9a9'
const tau=2*Math.PI

// Actual ink, the old enamel lettering and the dial share a single small
// plate. Leave the gaps between brush strokes open to the brick underneath.
export function poster(low) {
  const sheet=document.createElement('canvas')
  const scale=low?.5:1
  sheet.width=768*scale
  sheet.height=384*scale
  const c=sheet.getContext('2d',{willReadFrequently:true})
  c.scale(scale,scale)
  const random=rng(771)
  function cut(x,y,w,h,draw) {
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    draw()
    c.restore()
    return [[x/768,1-(y+h)/384],[(x+w)/768,1-(y+h)/384],[(x+w)/768,1-y/384],[x/768,1-y/384]]
  }
  function path(color,d) {
    c.fillStyle=color
    c.fill(new Path2D(d))
  }
  function disc(color,x,y,r) {
    c.fillStyle=color
    c.beginPath()
    c.arc(x,y,r,0,tau)
    c.fill()
  }
  function bar(color,x,y,w,h) {
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  function text(color,t,x,y,w,h,font='bold sans-serif') {
    c.save()
    c.translate(x,y)
    c.fillStyle=color
    c.textAlign='center'
    c.font=font.replace(/(sans-serif|serif)$/,'100px $1')
    c.scale(w/c.measureText(t).width,h/73)
    c.fillText(t,0,0)
    c.restore()
  }
  function wear(w,h,n) {
    c.globalCompositeOperation='destination-out'
    for(let i=0;i<n;i++) {
      const x=w*random(),y=h*random()
      const size=random()**4
      bar('#000',x,y,.65+size*8,1+random())
      if(i%7===0)bar('#000',x,y,1,size*14)
    }
  }

  const jazz=cut(4,4,504,216,()=>{
    path('#963347','M4 44L375 13L350 27L503 19L476 38L501 42L468 185L350 180L356 190L35 209Z')
    for(let i=0;i<6;i++)bar(i===1?orange:coral,7+i*5,132+i*10,418,4)
    disc(night,132,109,103)
    disc(orange,132,109,95)
    disc(coral,132,109,90)
    for(let j=0;j<12;j++) {
      c.save()
      c.translate(132,109)
      c.rotate(j*tau/12)
      bar(ivory,-2,-87,4,13)
      c.restore()
    }
    // A drummer in profile. The two sticks pick up the hands on the
    // clock, with the hi-hat and snare printed slightly out of register.
    path(night,'M43 201L61 119Q69 106 98 98L106 78L102 49L153 52L156 70L166 79L156 81L149 96L129 98L161 122L180 205Z')
    path(green,'M49 187L63 115L102 100L84 117L113 166L73 126L61 184Z')
    path('#a0433a','M114 64L152 60L153 71L162 78L152 81L147 92L127 89L123 82L119 101L104 93L111 85Z')
    path(orange,'M138 62L151 66L152 74L160 78L150 79L147 89L139 89L144 84L135 82L140 79L134 70Z')
    path(night,'M114 64L126 76L136 63L144 66L140 74L130 75L127 70Z M143 64L155 62L154 71L147 72Z M133 81Q144 76 150 83Z')
    disc(coral,118,72,5)
    path(night,'M68 64Q100 46 104 46L108 25L133 30L153 26L157 48L184 55L144 60Z')
    path(green,'M104 43L154 40L156 47L103 51Z')
    path(ivory,'M103 98L121 111L128 100L141 149Z M86 54L118 50L84 58Z')
    path(coral,'M115 107L138 103L136 116L115 119Z')
    path(night,'M75 139L134 154L171 123L181 129L144 179L75 162Z M145 131L178 131L205 109L216 117L181 156L156 154Z')
    path(ivory,'M174 131L114 60L181 126Z M206 118L253 42L213 119Z')
    for(const [x,y] of [[174,128],[207,115]]) {
      disc('#a0433a',x,y,9)
      bar(orange,x-6,y-4,11,3)
    }
    path(night,'M150 165L230 156L234 196L155 205Z M14 128L94 133L48 138L46 211L41 211L45 137Z')
    path(orange,'M151 168L230 159L230 166L151 173Z M15 127L98 131L48 134Z')
    path(green,'M161 177L176 191L182 171L195 188L203 170L218 185L223 169L223 192L157 200Z')
    path('#27475d','M243 49L486 29L465 172L219 180Z')
    c.save()
    c.translate(363,95)
    c.transform(1,-.065,-.133,1,0,0)
    text(night,'KEEP',2,5,205,53)
    text(ivory,'KEEP',0,1,205,53)
    text(night,'TIME',0,68,212,58)
    text(orange,'TIME',-3,64,212,58)
    text(ivory,'T H E   M I D N I G H T   F I V E',-3,84,206,10)
    c.restore()
    for(const [x,y] of [[62,88],[212,28],[470,165]]) {
      c.save()
      c.translate(x,y)
      path(ivory,'M0 -14L2 -2L12 0L2 2L0 14L-2 2L-12 0L-2 -2Z')
      c.restore()
    }
    wear(504,216,680)
  })
  const dial=cut(516,4,248,248,()=>{
    c.translate(124,124)
    for(const [r,col] of [[123,night],[119,orange],[115,night],[108,'#3c696d'],[102,ivory],[83,night],[79,'#30334c']])disc(col,0,0,r)
    for(let i=0;i<60;i++){
      c.rotate(tau/60)
      bar(night,-1,-100,2,6)
      if(i%5===0)bar(coral,-4,-101,8,16)
    }
    for(let i=1;i<=12;i++)text(ivory,''+i,65*Math.sin(i*tau/12),8-65*Math.cos(i*tau/12),i>9?22:11,16,'bold serif')
    path(orange,'M-1 5L-43 -23L-47 -34L-35 -34L4 -4Z')
    path(green,'M-3 1L39 -50L52 -58L45 -42L4 6Z')
    path(coral,'M-12 -26L28 72L-8 -25Z')
    disc(ivory,0,0,7)
  })
  const ghost=cut(4,228,504,96,()=>{
    text('#ffd09b','HORSE  CAR',251,63,469,57,'bold serif')
    text('#ffc383','B R O O K L Y N     •     C A R R I A G E     W O R K S',252,87,409,13)
    wear(504,96,1420)
  })
  const repairs=cut(4,332,504,48,()=>{
    text(ivory,'C L O C K S    &    W A T C H E S',252,38,490,29)
  })
  const door=cut(516,262,248,54,()=>{
    text('#ffcd66','STAGE   DOOR',124,41,226,30)
  })
  const delivery=cut(516,326,248,54,()=>{
    text('#f5b364','PAPER',121,44,224,36)
    wear(248,54,294)
  })
  const map=new CanvasTexture(sheet)
  map.anisotropy=4
  return {map,jazz,dial,ghost,repairs,door,delivery}
}
