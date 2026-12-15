// Rook's sketchbook. Draw in ink, use the same shapes for the misregistered
// second pass, then dry-brush the notes and colour tests into the margin.
const ink = '#24213e', teal = '#098797', red = '#e74e3c', cream = '#fff1cd'
function cut(c, path, color, width) {
  const curve = new Path2D(path)
  if (width) {
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke(curve)
  } else {
    c.fillStyle = color
    c.fill(curve)
  }
}

function dot(c, x, y, r, color) {
  c.beginPath()
  c.arc(x, y, r, 0, 2*Math.PI)
  c.fillStyle = color
  c.fill()
}

function note(c, x, y, rand) {
  c.strokeStyle = '#443146ab'
  c.lineWidth = 1.9
  c.beginPath()
  c.moveTo(x, y)
  for (let i = 0; i < 35; i++) {
    x += rand()*6-1
    c.lineTo(x, y-rand()*15-i*.47)
  }
  c.stroke()
}

function study(c, key, w, h, rand) {
  c.fillStyle = '#f1d6b5'
  c.fillRect(0,0,w,h)
  c.fillStyle = '#fca574'
  c.fillRect(42,42,583,339)
  dot(c, 435,156,103,red)
  cut(c,'M42 247 Q160 177 338 274 T625 208 V381 H42', teal)
  cut(c,'M42 283 Q172 228 325 308 T625 231 L625 381 H42',ink)
  for (let i = 0; i < 59; i++) {
    const x = 45+rand()*511, y = 333+rand()*44
    c.fillStyle = i % 5 === 0 ? '#fbce94' : i % 3 ? '#149199' : '#191433'
    c.fillRect(x, y, 2+rand()*69, .4+rand()*3.2)
  }
  const wing = 'M313 240 Q290 165 72 86 Q103 84 166 94 L121 67 Q245 86 337 182 L289 104 L371 187 Q455 103 563 69 L551 86 L598 76 Q580 102 526 132 L548 129 Q454 213 380 243 Z'
  const head = 'M247 252 L297 219 C365 203 396 251 443 225 C421 182 448 140 487 153 L550 176 L482 175 Q454 165 478 217 Q497 267 357 263 L249 265 L287 248 Z'
  for (const path of [wing,head]) {
    cut(c,path,ink,11)
    c.save()
    c.translate(-2,-1)
    cut(c,path,cream)
    c.restore()
  }
  cut(c,'M129 91 Q211 118 281 177 L238 110 L291 156 L319 209 L224 142 Z M379 213 Q408 179 535 103 Q486 150 379 213', '#d69782')
  cut(c,'M290 243 L92 292 L237 271 L62 330',ink,7)
  cut(c,'M296 248 L117 288 M258 261 L95 321',cream,3)
  cut(c,'M485 155 L553 176 L486 174Z','#fb9950')
  dot(c,477,162,5,ink)
  cut(c,'M441 152 Q407 144 396 123 M458 145 Q436 132 428 98',ink,3)
  note(c,38,420,rand)
  note(c,150,413,rand)
  for (const [i, color] of [red,cream,teal,ink].entries()) dot(c,492+36*i,406,15,color)
}

function pose(c, key, w, h, rand) {
  c.fillStyle = cream
  c.fillRect(0,0,w,h)
  c.strokeStyle = '#baa9ac'
  c.lineWidth = .9
  c.beginPath()
  for (let y = 40; y < h; y += 25) { c.moveTo(0,y); c.lineTo(w,y) }
  c.stroke()
  const sketch = 'M319 273 Q242 230 170 245 C70 272 60 224 122 183 C208 126 256 111 203 91 Q177 82 49 97 Q140 68 189 62 Q239 47 298 23 Q279 45 242 62 C322 135 178 167 148 215 Q253 139 324 276 L286 264 M184 234 L141 320 L204 438 L168 448 M236 252 L240 302 L181 321 L115 366 L99 392'
  cut(c,'M140 224 Q233 124 318 277 L224 254 L277 252 L170 219 Z',teal)
  cut(c,'M141 234 Q252 132 324 268 Q251 217 201 218Z',ink)
  cut(c,sketch,ink,5)
  c.translate(6,-4)
  cut(c,sketch,'#64396f99',2.5)
  dot(c,176,73,7,red)
  cut(c,'M152 74 L37 103 L158 88',red)
  note(c,32,292,rand)
  note(c,220,436,rand)
  note(c,231,456,rand)
  for (let j = 0; j < 8; j++) {
    c.fillStyle = '#513e4cba'
    c.fillRect(-3, 34+j*61, 13, 18)
  }
}

function tag(c) {
  const sig = 'M39 160 C14 68 209 54 195 103 Q180 140 75 161 L214 217 M138 93 L70 217 L134 188 M231 112 C160 162 173 247 259 163 Q306 110 240 128 M342 97 C258 150 268 219 354 150 Q390 98 320 115 M366 139 L462 38 L356 207 M509 79 L413 135 L527 195 L483 192 M37 258 Q267 203 478 225 L355 239 M223 80 L212 29 L245 49 L266 23 L283 52 L314 42 L292 79 Z'
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.translate(0,8)
  cut(c,sig,ink,40)
  c.translate(6,-10)
  cut(c,sig,'#26cebd',26)
  c.translate(-5,-3)
  cut(c,sig,cream,16)
  for (const [x,y,d] of [[92,156,90],[78,175,58],[213,211,46],[488,175,71],[242,42,40]]) {
    c.fillStyle = cream
    c.fillRect(x,y,5,d)
    dot(c,x+2,y+d,3.5,cream)
  }
}

function decal(c) {
  const feather = 'M38 185 Q174 52 228 24 Q207 88 160 101 L179 108 L122 137 L133 144 Z'
  dot(c,122,106,94,cream)
  dot(c,122,106,83,red)
  cut(c,feather,ink,23)
  cut(c,feather,cream)
  cut(c,'M25 194 L207 49 L116 108',ink,8)
}

function label(c, key, w, h) {
  c.fillStyle = '#18132c'
  c.fillRect(0,0,w,h)
  cut(c,'M0 0 H320 V26 H0 M0 143 H320 V170 H0',cream)
  for (let i = 0; i < 4; i++) cut(c,`M${38+i*40} 115 l47 -61 l-26 43 h43 l-18 18 Z`,teal)
  dot(c,255,85,47,red)
  dot(c,255,85,15,ink)
}

function album(c) {
  c.fillStyle = teal
  c.fillRect(0,0,432,432)
  dot(c,220,167,127,'#ffad47')
  cut(c,'M0 432 V143 L188 320 L180 247 L253 311 L432 125 V432 Z',ink)
  cut(c,'M0 257 L187 366 L257 324 L258 358 L432 235 V432 H0Z',red)
  cut(c,'M79 114 Q213 176 176 310 Q224 198 365 71 Q236 123 206 189 Z',cream)
}

function journal(c, key, w, h, rand) {
  c.fillStyle = '#ffe9c5'
  c.fillRect(0,0,w,h)
  dot(c,72,57,36,'#f49471')
  cut(c,'M20 99 Q16 63 64 49 L107 38 L71 54 Q32 83 54 118 L28 136 L49 139',ink,2.4)
  cut(c,'M23 80 Q33 54 60 51 L92 43 L62 54 Q40 64 23 80',teal)
  cut(c,'M119 29 Q74 28 48 63 M103 38 L65 42 L71 53 M23 84 Q40 84 61 66','#873c43',1.6)
  dot(c,56,60,3,ink)
  c.scale(.77,.61)
  note(c,59,246,rand)
  note(c,42,264,rand)
}

// A first pass, almost lost to weather and overpainting on the river side.
export function wingStudy(c, rand) {
  c.save()
  c.translate(942,428)
  c.rotate(-.114)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  const wing = 'M40 199 Q103 150 113 111 L57 125 L101 92 L58 91 Q112 70 165 82 Q221 78 246 29 L242 61 Q288 48 341 12 Q314 51 279 71 L299 70 L195 148 L202 128 L151 157 L163 133 L92 183'
  cut(c,wing,'#533544cd',27)
  cut(c,wing,'#25646eb0')
  cut(c,wing,'#f2d8afbc',8)
  cut(c,'M26 194 Q170 95 278 83 M70 156 L90 141 M132 83 L81 90 M75 125 L92 110','#f8d2a3ad',5)
  cut(c,'M32 214 L129 158 L73 207 L197 156 L160 185 L291 107','#34213999',6)
  for (const [x,y] of [[182,110],[162,146],[245,68],[259,66],[288,37],[96,118],[83,160]]) {
    const len = 11 + rand()*67
    cut(c,`M${x} ${y} l${-len*.106} ${len}`,'#30224397',2+rand()*2)
    dot(c,x-len*.106,y+len,1.5+rand()*2,'#2b2849af')
  }
  c.restore()
}

export const drawings = {study, pose, tag, decal, label, album, journal}
