import { rng } from '../batch.js'
import { canvas, texture } from './paint.js'

// The pigeon and its neighbouring shutters at the paper mill. The small
// pieces at the foot of the sheet also turn up on the other loading docks.
const width=432,height=320
const tiles={
  pigeon:[0,0,232,216], post:[232,0,200,146], plane:[232,146,126,70],
  stamp:[358,146,74,70], clear:[240,216,104,40], rub:[344,216,88,40],
  zip:[0,256,144,64], rust:[144,256,144,64], pad:[288,256,48,64], ticket:[336,256,96,64]
}

export function detailUV(name,l=0,b=0,r=1,t=1) {
  const [x,y,w,h]=typeof name==='number'?[name*24,216,24,40]:tiles[name]
  const u=s=>(x+2+s*(w-4))/width, v=s=>1-(y+2+(1-s)*(h-4))/height
  return [[u(l),v(b)],[u(r),v(b)],[u(r),v(t)],[u(l),v(t)]]
}

const black='#20142f',blue='#344f9d',ice='#9ad7ef',mint='#40e4ca',red='#ff405e',
  warm='#ff9e42', paper='#fff3c9',violet='#90469a'

function path(g,d,tint,weight=0) {
  const p=new Path2D(d)
  if(weight) {
    g.lineWidth=weight
    g.strokeStyle=tint
    g.stroke(p)
  } else {
    g.fillStyle=tint
    g.fill(p,'evenodd')
  }
}

function spot(g,x,y,r,tint) {
  g.beginPath()
  g.arc(x,y,r,0,Math.PI*2)
  g.fillStyle=tint
  g.fill()
}

function drips(g,tint,points) {
  for (const [x,y,d] of points) {
    g.fillStyle=tint
    g.fillRect(x,y,1,d)
    spot(g,x+.45,y+d,1.1,tint)
  }
}

function dots(g,x,y,w,h,tint) {
  for(let j=0;j<h;j++){
    for(let i=0;i<w;i++){
      spot(g,x+4*i+j%2*2,y+3*j,1.3*(1-i/w*.75),tint)
    }
  }
}

function pigeon(g,rnd) {
  // A fast wheel left, mail held by one corner. Two inks peep out from
  // under the flight feathers, and the beak breaks the big red circle.
  spot(g,109,108,71,'#d32955')
  spot(g,109,104,67,'#fa6042')
  path(g,'M19 119 L195 49 L144 99 L220 92 L96 165 L124 131 L22 157 L71 118Z',warm)
  drips(g,red,[[114,162,25],[42,118,29],[47,120,10],[138,134,53],[146,135,23]])
  for(let i=0;i<75;i++) {
    const a=rnd()*6.28,r=68+rnd()*21
    spot(g,109+Math.sin(a)*r,108+Math.cos(a)*r,.5+2.2*rnd()**3,i%3?red:warm)
  }
  dots(g,39,68,12,7,paper)
  dots(g,114,162,13,6,red)
  const farWing='M90 100 Q106 44 42 19 Q38 28 64 47 Q47 33 33 32 Q38 47 64 56 L41 51 Q48 69 70 73 L54 71 L77 98 Z'
  const body='M42 93 C43 63 86 53 101 87 Q106 98 122 100 L147 127 L215 132 Q213 140 193 143 L211 145 L158 167 L141 157 C113 180 44 171 57 122 L59 115 L42 108Z'
  const wing='M94 132 C110 89 141 38 216 14 Q213 27 178 51 Q207 33 223 33 Q213 53 176 66 Q203 56 215 58 Q205 74 175 81 L205 78 Q195 93 171 95 L191 96 Q183 107 173 107 Q163 130 111 150Z'
  const mail='M22 101 L65 122 L46 159 L7 136 Z'
  for(const [shape,c] of [[farWing,blue],[body,blue],[wing,ice],[mail,paper]]){
    g.save()
    g.translate(1,4)
    path(g,shape,red,13)
    g.translate(-2,-6)
    path(g,shape,mint,10)
    g.restore()
    path(g,shape,black,7)
    path(g,shape,c)
  }
  path(g,'M45 24 Q83 37 89 58 L69 40 L74 46Z M46 41 L72 53 L79 61Z M54 59 L75 66 L82 73Z',ice)
  // Three pairs of bars, two torn primaries, a patch of iridescent neck.
  path(g,'M112 107 Q137 56 201 24 L159 56 L175 50 L150 71 L177 65 L147 89 L170 85 L139 108Z',paper)
  path(g,'M109 120 Q145 100 166 97 L147 114 L167 110 Q143 137 113 140Z',blue)
  path(g,'M183 28 Q158 54 171 100 L160 106 Q148 61 170 34Z M157 43 Q136 71 152 107 L143 113 Q126 78 144 53Z',black)
  path(g,'M136 79 Q148 84 128 100 Q136 99 121 123 L133 118 Q125 133 103 138 Q107 111 136 79Z',mint)
  path(g,'M190 44 L170 57 M199 56 L176 67 M176 84 L154 91 M130 84 L110 117 M127 127 L135 123 M154 106 L173 96',black,2)
  path(g,'M154 137 L208 135 L184 142 L201 146 L160 158 L146 153 L174 152 L151 148Z',ice)
  path(g,'M164 136 L176 153 L169 157 L156 135 Z M180 135 L191 149 L186 152 L173 134Z',black)
  path(g,'M60 130 Q55 154 90 163 L78 151 L91 157 L84 142Z',ice)
  path(g,'M62 109 Q90 115 103 90 Q84 96 80 108 L102 100 L93 116 L106 113 L94 138 L101 141 L81 144 L66 133Z',mint)
  path(g,'M66 117 L80 132 L83 124 L93 132 L87 144 L67 136 Z M107 147 L123 152 Q95 165 89 148Z',violet)
  path(g,'M70 110 L81 112 L74 118 M96 116 L87 120 L82 116 M96 147 L105 151 L111 153',black,2)
  dots(g,71,129,6,4,paper)
  // Orange iris, white cere, flying envelope and a wax seal.
  path(g,'M45 92 Q49 67 78 70 L61 79 L71 77 L56 93 L56 99Z',ice)
  path(g,'M46 97 L32 108 L50 111 L57 101 L52 96Z',black,5)
  path(g,'M46 97 L32 107 L50 104 L58 99Z',warm)
  path(g,'M44 96 L48 92 L55 95 L54 100 L46 99Z',paper)
  spot(g,69,88,12,black)
  spot(g,69,88,9,warm)
  spot(g,68,88,5.5,black)
  spot(g,66,85,2.2,paper)
  path(g,'M22 105 L32 132 L61 123 M10 134 L27 126 M45 154 L42 130',black,1.9)
  spot(g,32,131,6.8,red)
  path(g,'M29 129 Q30 125 33 129 Q39 128 31 134Z',paper)
  path(g,'M17 84 L30 92 M32 76 L36 86 M16 96 L26 97 M122 39 L130 24 M117 28 L138 34',paper,3.5)
  path(g,'M71 187 Q121 169 198 166 L161 175 M154 182 L183 178 M179 114 L221 104 M192 118 L218 113',mint,2.5)
  drips(g,mint,[[66,156,16],[92,182,19],[170,154,29],[193,75,19],[142,171,17]])
  drips(g,paper,[[13,133,19],[37,150,12],[204,33,18]])
}

function post(g,rnd) {
  const letters=[
    'M15 59 Q42 36 60 49 C80 66 55 84 45 86 L49 112 L22 122 L24 77 L14 80 Z M41 61 L42 74 Q56 60 41 61Z',
    'M53 81 C49 49 93 29 103 58 C125 107 57 134 53 81 Z M76 78 C77 103 93 73 82 64 Q76 64 76 78Z',
    'M145 41 C142 23 94 35 100 65 Q100 73 123 78 Q119 84 99 79 L95 100 C126 112 163 80 134 65 L121 58 L142 55Z',
    'M134 31 L184 19 L189 47 L171 47 L165 95 L139 101 L151 52 L135 55Z'
  ]
  path(g,'M9 92 L38 34 L79 44 L98 15 L112 31 L179 11 L168 27 L193 35 L165 108 L112 115 L74 133 L48 122Z',red)
  g.save()
  g.translate(-1,7)
  for(const d of letters)path(g,d,mint,16)
  g.translate(4,-2)
  for(const d of letters)path(g,d,black,14)
  g.restore()
  for(const d of letters) {
    path(g,d,black,8)
    path(g,d,ice)
    g.save()
    g.clip(new Path2D(d),'evenodd')
    path(g,'M5 104 L176 53 L189 97 L12 135 Z',blue)
    path(g,'M21 112 L187 69 L182 117 L24 134Z',violet)
    dots(g,10,73,48,13,red)
    g.restore()
  }
  path(g,'M19 60 Q44 43 54 51 M27 82 V92 M62 67 Q72 44 90 51 M107 57 Q111 44 129 41 M142 34 L177 26 L178 31',paper,3)
  path(g,'M68 121 Q132 109 185 79 L171 94 L190 91 Q153 114 67 131 L88 121Z',black)
  path(g,'M67 126 Q136 113 179 93 L163 105 M122 123 L160 111',warm,3.5)
  path(g,'M31 36 L22 23 M40 33 L40 16 M51 34 L58 23 M184 63 L192 58 M181 71 H189',warm,3)
  drips(g,mint,[[46,112,22],[110,101,29],[148,95,18],[182,44,19],[30,120,18]])
  for(let i=0;i<30;i++)spot(g,68+rnd()*98,112+rnd()*24,.5+rnd()**3*2.7,i%2?red:warm)
}

function plane(g) {
  const d='M8 22 L97 7 L69 36 L65 54 L43 42 L27 51Z'
  path(g,d,red,10)
  path(g,d,black,6)
  path(g,d,paper)
  path(g,'M10 22 L65 54 L69 36Z',ice)
  path(g,'M12 23 L48 37 L27 51 L36 34Z',mint)
  path(g,'M8 22 L69 36 L89 15 M27 49 L48 37 L16 25 M65 53 L48 37',black,2)
  path(g,'M84 36 L120 26 M78 43 L108 40 M89 50 H117',red,3)
  path(g,'M53 15 L72 12 L65 18Z',warm)
  drips(g,paper,[[80,23,15],[57,43,17]])
}

function zip(g) {
  const script='M12 32 C13 19 72 5 68 18 L28 51 Q86 26 130 37 M61 40 L82 21 L75 36 M82 15 L86 10 M82 43 L107 14 M91 24 C139 -8 131 17 92 27 M20 55 L106 42 L80 51 M124 28 L134 22'
  g.lineCap='round'
  path(g,script,black,10)
  g.translate(0,-2)
  path(g,script,red,6)
  g.translate(-1,-1)
  path(g,script,paper,3)
  drips(g,paper,[[38,42,11],[99,14,20]])
}

function stamp(g) {
  spot(g,37,35,30,paper)
  spot(g,37,35,27,red)
  path(g,'M14 55 Q44 4 58 15 Q56 38 38 38 L42 40 L27 46 L29 48Z',black,6)
  path(g,'M14 55 Q44 4 58 15 Q56 38 38 38 L42 40 L27 46 L29 48Z',paper)
  path(g,'M14 55 L46 24',black,2)
}

function label(g,text,x,y,w,h) {
  g.save()
  g.font='900 50px sans-serif'
  g.fillStyle=paper
  g.translate(x,y)
  const m=g.measureText(text)
  g.scale(w/m.width,h/m.actualBoundingBoxAscent)
  g.fillText(text,0,0)
  g.restore()
}

function clear(g) {
  g.fillStyle='#a43a38'
  g.fillRect(0,0,104,40)
  label(g,'KEEP CLEAR',7,24,90,13)
  path(g,'M7 8 H97 M7 29 H97',paper,1)
}

function ticket(g) {
  g.fillStyle='#fbe6c2'
  g.fillRect(0,0,96,64)
  g.fillStyle='#4e3142'
  g.fillRect(4,6,88,22)
  label(g,'LARK  PRESS',8,23,80,12)
  path(g,'M8 35 H64 M8 40 H54 M8 45 H60 M8 50 H39 M8 55 H54',black,2)
  g.translate(60,28)
  g.scale(.45,.45)
  stamp(g)
}

function pad(g,rnd) {
  // Rubbed-through plies of a vulcanised fender and two recessed nuts.
  g.fillStyle='#302736'
  g.fillRect(0,0,48,64)
  for(let y=0;y<65;y+=4) {
    g.fillStyle=y%3?'#584956':'#443c4d'
    g.fillRect(0,y,48,1.4)
    g.fillStyle='#1a1832'
    g.fillRect(0,y-1.4,48,1.4)
  }
  for(let i=0;i<60;i++) {
    const x=12+21*rnd(),y=16+32*rnd()
    path(g,'M'+x+' '+y+'l'+(2+rnd()*12)+' -3',i%4?'#aaa19f80':'#211b35',1)
  }
  for(const y of [12,52]){
    spot(g,23,y,5,black)
    spot(g,24,y,3,'#817581')
    path(g,'M22 '+y+'l4 -1',black,1.5)
  }
}

function rub(g,rnd,w,h) {
  for(let i=0;i<38;i++) {
    const x=rnd()*w,y=h*.45+(rnd()-.5)*h*.54
    path(g,'M'+x+' '+y+'l'+(rnd()**3*31)+' -2',
      ['#a47258','#402037','#4b3346','#ffd698'][i%4],.6+1.6*rnd())
  }
}

function rust(g,rnd) {
  for(let i=0;i<34;i++) {
    const x=3+rnd()*113,y=7+15*rnd()
    g.fillStyle=rnd()<.4?'#b46d47':'#71414b'
    for(let j=0;j<8;j++)g.fillRect(x+rnd()*15,y+rnd()*6,1+rnd()*7,1+rnd()*3)
    if(i%4===1)g.fillRect(x+3,y,1+rnd(),14+22*rnd())
    g.fillStyle='#e3a36f'
    g.fillRect(x,y-1,2+14*rnd(),1.6)
  }
}

function stencil(g,rnd,w,h,i) {
  label(g,String(i),1,36,22,32)
  if(i!==1)g.clearRect(0,19,24,2)
  if(i===0||i>5)g.clearRect(11,0,2,40)
}

export function postOffice() {
  const g=canvas(width,height),rnd=rng(5931)
  function print([x,y,w,h],draw,id) {
    g.save()
    g.translate(x,y)
    g.beginPath()
    g.rect(0,0,w,h)
    g.clip()
    g.lineJoin='round'
    g.save()
    draw(g,rnd,w,h,id)
    g.restore()
    g.globalCompositeOperation='destination-out'
    const wear=draw===stencil?11:Math.round(w*h/160)
    for(let i=0;i<wear;i++) {
      const a=rnd()*w,b=rnd()*h
      for(let j=0;j<4;j++){
        g.globalAlpha=.35+rnd()*.65
        g.fillRect(a+rnd()*6,b+rnd()*3,.5+rnd()*2,.6+rnd())
      }
    }
    g.restore()
  }
  for(const [key,draw] of Object.entries({pigeon,post,plane,stamp,clear,rub,zip,rust,pad,ticket})) print(tiles[key],draw)
  for(let i=0;i<10;i++)print([24*i,216,24,40],stencil,i)
  return texture(g)
}
