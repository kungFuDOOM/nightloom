import { BufferGeometry, CanvasTexture, Float32BufferAttribute, Vector4 } from 'three'
import { Batch, rng } from '../batch.js'
import { aerial } from '../../render/aerial.js'

const roof = -2.55, baseX = 26.4
const { sin, cos, PI } = Math
const iron = {kind:'iron', color:0x4c5062}, cotton = {kind:'cloth', color:0xd3aa8b}

// Distance down the line runs west to east. Leave a little sideways bow in the cord.
function line(z) {
  const t = (z - 1.6) / 5.95, bow = t * (1 - t)
  return [baseX + .028 - .045*t + .19 * bow, 2.8 + .13 * t - 1.13 * bow, z]
}

function rig(ctx, b) {
  const zinc = {kind:'zinc', color:0x929197}
  for (const z of [1.6, 7.55]) {
    const [x, h] = line(z)
    const mast = y => [baseX + (x-baseX)*y/h, y, z]
    ctx.disc(baseX, roof + (h+.1)*.5, z, .08, h+.1)
    ctx.contact(baseX, roof, z, .29, .25, .66)
    b.box(baseX, .024, z, .29, .048, .29, iron)
    for (const dx of [-.1,.1]) for (const dz of [-.1,.1]) {
      b.rod([baseX+dx, .047, z+dz], [baseX+dx, .074, z+dz], .017, zinc, 5)
    }
    b.rod(mast(.043), mast(.155), .087, iron, 9, .062)
    b.rod(mast(.145), mast(h + .08), .046, {kind:'paint', color:0x657779}, 9, .037)
    b.rod(mast(.148), mast(.185), .061, zinc)
    b.rod(mast(h + .066), mast(h + .1), .046, iron, 9, .04)
    b.rod(mast(h - .04), mast(h + .034), .042, iron)
    for (const dy of [-.018, 0, .016]) {
      b.rod(mast(h + dy), mast(h + dy + .013), .049, cotton, 9)
    }
    b.line([[x-.044,h, z], [x-.065,h-.048,z], [x-.061,h-.115,z+.02], [x-.048,h-.17,z+.026]],
      .007, cotton, 4)
    b.rod([baseX-.015,.18,z-.045], [x-.011,h-.042,z-.036], .004, {color:0xffb781, glow:.55}, 3)
  }
}

function cord(b) {
  let prev = line(1.6)
  for (let i=1; i<=30; i++) {
    const p = line(1.6 + i * 5.95 / 30)
    b.rod(prev, p, .008, cotton, 5, .008, false)
    prev = p
  }
  // Beech clips with a few painted replacements. One is waiting for the next load.
  for (const [z, angle, color = 0xd7a579] of [
    [2.105,-.23], [2.99,.12,0x7ba9af], [3.505,.15], [4.025,-.31], [4.475,.18],
    [5.02,.46,0xc95741], [5.59,-.14], [6.26,.29], [6.57,.17], [6.91,-.23,0xb85445]
  ]) {
    const [x,y] = line(z)
    b.push(x,y,z)
    const dz = .076 * angle
    for (const s of [-1,1]) {
      b.beam([s*.006,-.023,-dz*.3], [s*.02,.076,dz], .013, .02, {kind:'wood',color}, [0,0,1])
    }
    b.box(0,.026,dz*.35,.041,.009,.022,iron)
    b.pop()
  }
}

const visitor = 'uniform vec4 atLine;\n'
// The breeze ripples the cotton below the pegs. On contact, the hem
// swings about the cord, and a high jump also bows the cord itself.
const breeze = `
  float along = (wp.z - 1.6) / 5.95;
  vec2 peg = vec2(26.428 + along * (.19 * (1. - along) - .045),
                   .25 + along * (.13 - 1.13 * (1. - along)));
  float drop = surface.y > .05 ? max(0., peg.y - .03 - wp.y) : 0.;
  vec2 phase = vec2(2.2, 5.8)*time - vec2(.99, 3.7)*wp.z - vec2(1.45,5.7)*drop;
  vec2 scale = vec2(.152,.042) * wind;
  vec2 wave = scale*sin(phase), slope = scale*cos(phase);
  float sway = wave.x + wave.y;
  vec3 push = vec3(1., .245, .31);
  vec3 grad = vec3(0., drop*dot(slope,vec2(1.45,5.7)) - sway, -drop*dot(slope,vec2(.99,3.7)));
  norm = normalize(norm - grad * dot(norm,push)/(1.+dot(grad,push)));
  wp += push * drop * sway;
  vec3 offset = vec3(peg,wp.z) - atLine.xyz;
  if (abs(offset.x)<10. && abs(offset.z)<11.) {
    float side = atLine.w;
    float touch = (1.-smoothstep(.45,1.43,abs(offset.x))) *
      smoothstep(-.76,-.06,offset.y) * (1.-smoothstep(2.37,3.17,offset.y));
    float bow = (1.-smoothstep(.28,2.5,abs(offset.z))) *
      smoothstep(0.,.72,min(wp.z-1.6,7.55-wp.z)) * touch;
    float bend = (1.-smoothstep(.35,1.52,abs(offset.z))) * touch;
    float stretch = 1. - smoothstep(1.65,2.28,offset.y);
    // Lift the hem on a gust when the orbit passes behind the line. Use
    // the horizontal closest point to the eye-to-chest ray, so the whole
    // length of each pleat rolls together, even from a high viewpoint.
    vec3 sight = atLine.xyz + vec3(0.,1.18,0.) - cameraPosition;
    float u = clamp(dot(vec2(peg.x,wp.z)-cameraPosition.xz,sight.xz)/
      max(.001,dot(sight.xz,sight.xz)),0.,1.);
    vec3 airGap = vec3(peg,wp.z) - cameraPosition - u*sight;
    float gust = (1.-smoothstep(.29,1.43,length(airGap.xz))) *
      smoothstep(-.47,.29,airGap.y) * (1.-smoothstep(1.66,2.16,airGap.y)) *
      (1.-smoothstep(.8,1.,u));
    // The cord stays attached to the mast ends. Leave slack for the
    // shoulders to clear it even when Rook rises past the clothespins.
    vec2 lift = vec2(side*(.12+.61*stretch),.15*stretch)*bow;
    float angle = mix(1.19*gust,side*(1.65-.66*stretch)-.24,bend);
    mat2 turn = mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
    wp.xy = peg + lift + turn*(wp.xy-peg);
    norm.xy = turn*norm.xy;
  }
  // Warm light through the reverse, strongest on the steep pleats.
  float silk = dot(norm,sun)*sign(dot(norm,wp-cameraPosition));
  pigment += vec3(.37,.136,.033)*paint*(1.-night)*smoothstep(.02,.73,silk);
`

// A cloth can still pass between the eye and Rook during an orbit. Print
// a soft stippled edge only where the view of the body would be obscured.
const clearView = `
  vec3 sight = atLine.xyz + vec3(0.,1.,0.) - cameraPosition;
  float towards = clamp(dot(p-cameraPosition,sight)/max(.001,dot(sight,sight)),0.,1.);
  vec3 gap = p-cameraPosition-towards*sight;
  gap.y -= clamp(gap.y,-.68*towards,.62*towards);
  float radius = mix(.115,.30,towards);
  float visibility = smoothstep(radius,radius+.17,length(gap));
  visibility *= smoothstep(.19,.64,dist);
  float stipple = fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));
  if (visibility<stipple) discard;
`

// The pattern pieces, in pixels. The shirt has a distinct front and back.
const sheet = [8,8,584,476], towel = [608,8,408,476]
const front = [8,500,436,388], back = [460,500,436,388], sock = [912,500,104,154]

// Indexed panels with continuous normals across the creases.
function panel(batch, tile, cols, rows, sample, flip = false, tint = 0xffffff) {
  const [x,y,w,h] = tile, xyz = [], uv = [], indices = []
  for (let j=0; j<=rows; j++) {
    for (let i=0; i<=cols; i++) {
      const u = i/cols, v = j/rows
      const [point, s=u, t=v] = sample(u,v,i,j)
      xyz.push(...point)
      uv.push((x+w*s)/1024, 1-(y+h*t)/896)
      if (i && j) {
        const d = j*(cols+1)+i, c = d-1, a = c-cols-1, b = a+1
        if (flip) indices.push(a,b,d, a,d,c)
        else indices.push(a,c,d, a,d,b)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(xyz,3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv,2))
  geometry.setIndex(indices)
  batch.mesh(geometry,{kind:'cloth', color:tint, glow:.11})
}

function drape(z, down, ripple, thickness=0) {
  const [x,y] = line(z)
  return [
    x + .245*down + ripple + thickness,
    y - .956*down + .24*ripple,
    z + .083*down + .18*ripple
  ]
}

function linen(batch, tile, left, width, length, cols, rows) {
  const large = tile === sheet
  function sample(u,v) {
    const z = left + u*width
    const loose = v * (.42 + v*.58)
    const crest = 14*z - 1.45*v + 1.1*sin(3.5*u+3*v)
    const ripple = (.022*sin(2.47*crest) + .052*sin(crest) +
      .052*cos(5.4*z+v*3.5) + .016*cos(11*v+5*u)) * (1-(1-v)**3)
    const rise = large ? .026*sin(7*u) + .038*sin(11*u-.6) : .02*sin(8*u)
    const down = length*v - loose*rise
    return drape(z-.022*loose*cos(7*z), down, ripple)
  }
  panel(batch,tile,cols,rows,(u,v)=>[sample(u,v)])
  // Uneven narrow turn-over at the top, folded over the cord.
  panel(batch,tile,cols,4,(u,v)=>{
    const p = sample(u,Math.max(0,(v-.5)*4/rows))
    p[0] += .022*v + .009*sin(v*PI)
    p[1] += v<.5 ? .017*sin(2*PI*v) : .008*sin(13*u)*v
    return [p,u,v*.065]
  },true,0xd5c9ca)
}

function workShirt(batch) {
  // Shape the neck, dropped shoulders and sleeves in pattern space before draping.
  for (const side of [-1,1]) {
    const tile = side === -1 ? front : back
    function body(u,v,arm=0) {
      const a = u*2-1, chest = .225+.043*sin(v*2.5)
      const neck = Math.sqrt(Math.max(0,1-(a/.43)**2))
      const sleeve = v/.375
      const z = 4.25 + a*(chest+arm*(.223-.09*sleeve))
      const top = neck*(side===-1 ? .086 : .027)+.022*(1-a*a)
      const down = top*(1-v)**3+.78*v + arm*(.148-.083*sleeve)+.023*v*v*cos(5*a+.34)
      const fold = Math.min(1,down*5)*(.027*sin(21*z-1.8*v)+.018*sin(34*z+4*v))
      const puff = arm ? (.052*arm-.027*arm*arm)*sin(PI*sleeve) :
        (1-a*a)*(.058*sin(PI*v)+.026*v)+.019*neck*(1-v)**4
      return [drape(z,down,fold,side*puff), .5+(z-4.25), down/.83]
    }
    panel(batch,tile,16,16,(u,v)=>body(u,v),side===1)
    for (const arm of [-1,1]) {
      panel(batch,tile,5,6,(u,v)=>body(arm<0?0:1,v*.375,u),side===arm)
    }
  }
}

function stockings(batch) {
  // Cuff, ankle, heel and toe. The pair hang at slightly different angles.
  const profile = [[-.057,.057,0],[-.055,.057,.04],[-.05,.053,.085],[-.049,.05,.15],
    [-.054,.045,.218],[-.065,.046,.243],[-.073,.058,.264],[-.075,.104,.29],
    [-.057,.15,.321],[-.016,.174,.35],[.049,.179,.378],[.095,.167,.401],[.125,.144,.409]]
  for (const z of [6.57,6.91]) {
    for (const side of [-1,1]) {
      panel(batch,sock,6,profile.length-1,(u,v,i,j)=>{
        const [l,r,d] = profile[j], s = l+(r-l)*u
        const lean = z<6.8 ? -.12 : .045
        return [drape(z+s+lean*d,d-lean*s*v,.014*sin(d*17),side*.012*sin(PI*u)*sin(PI*v)),
          (s+.08)/.264,d/.415]
      },side===1)
    }
  }
}

export function textiles(ctx,b) {
  rig(ctx,b)
  const pieces = new Batch().push(0,roof,0)
  cord(pieces)
  linen(pieces, sheet, 2.05,1.51,1.21,36,21)
  workShirt(pieces)
  linen(pieces, towel, 5.54,.77,.91,21,16)
  stockings(pieces)
  // The shadow bake takes the resting position of each garment.
  const near = new Vector4(0,0,0,1)
  const mesh = pieces.pop().build(ctx,{name:'Wash day',map:printCotton(),bendDecl:visitor,bend:breeze,
    aerial:visitor+aerial,finish:clearView})
  if (mesh.material.uniforms) mesh.material.uniforms.atLine = {value:near}
  const {surface,uv} = mesh.geometry.attributes
  // Rope and pegs share the same moving batch, using the undyed swatch.
  for (let i=0; i<uv.count; i++) if (surface.getY(i)<.05) uv.setXY(i,.94,.12)
  let approaching = false, previous = -1
  ctx.tick((t,dt,camera,p) => {
    if (!p) return
    const close = Math.abs(p.x-26.45)<1.49 && p.z>-.9 && p.z<10.06 && p.y>-3.3 && p.y<1.2
    // Keep the same sweep direction all the way through the line.
    if (close && (!approaching || t<previous || t-previous>.25)) near.w = p.x>26.58 ? -1 : 1
    approaching = close
    previous = t
    near.set(p.x,p.y,p.z,near.w)
  })
  mesh.geometry.computeBoundingSphere()
  mesh.geometry.boundingSphere.radius += 1.65
  return mesh
}

// A single little dye atlas, painted once. Work inside each swatch with a bleed for mipmaps.
function printCotton() {
  const canvas = document.createElement('canvas'), random = rng(1907)
  canvas.width = 1024
  canvas.height = 896
  const c = canvas.getContext('2d',{willReadFrequently:true})
  c.fillStyle = '#fff'
  c.fillRect(912,686,112,210)
  const fill = (ink,path) => {
    c.fillStyle = ink
    c.fill(new Path2D(path))
  }
  const stroke = (ink,width,path) => {
    c.strokeStyle = ink
    c.lineWidth = width
    c.stroke(new Path2D(path))
  }
  function print([x,y,w,h], high, low, draw) {
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(-8,-8,w+16,h+16)
    c.clip()
    const wash = c.createLinearGradient(0,0,w*.34,h)
    wash.addColorStop(0,high)
    wash.addColorStop(1,low)
    c.fillStyle = wash
    c.fillRect(-8,-8,w+16,h+16)
    draw()
    // A few interrupted hatch marks where the pigments have worn away.
    for (let i=0; i<w*h/2000; i++) {
      c.save()
      c.translate(random()*w,random()*h)
      c.rotate(.55+random()*.2)
      c.fillStyle = i%4 ? '#fff0c913' : '#4f425311'
      for (let j=0; j<9; j++) c.fillRect(j*2,random()*6,1,random()*13)
      c.restore()
    }
    stroke('#ffffe594',2,`M2 0V${h}H${w}M0 2H${w}`)
    c.restore()
  }

  // Part of a woodblock, repeated at different scales. Leave islands of unprinted cotton.
  function leaf(x,y,angle,size,color) {
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.scale(size,size)
    fill(color,'M0 0Q-6 -21 16 -42C28 -51 49 -59 66 -63L62 -47L72 -54Q68 -26 50 -8Q30 10 0 0')
    fill('#fff2d9a3','M-1 2Q10 -6 16 -14L20 -31L19 -16Q31 -22 41 -34L38 -43L43 -36L61 -54L38 -24L54 -27L35 -21Q17 -4 12 -6Z')
    c.restore()
  }
  function blossom(x,y,angle,size,ink) {
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.scale(size,size)
    for (let i=0; i<5; i++) {
      c.rotate(1.2566)
      fill(ink,'M0 2Q-27 -9 -29 -29Q-30 -45 -6 -51L-5 -44L3 -51Q26 -54 23 -33Q23 -11 0 2')
      fill('#f9b965','M-3 0L-19 -26L-7 -15L-8 -38L1 -17L10 -33L6 -17L16 -22L2 1')
      fill('#8a464a','M0 4Q-12 -3 -9 -13Q3 -16 4 -3Z')
    }
    fill('#ffdf93','M-8 6L-11 0L-6 -9L3 -7L10 -2L8 8L0 11')
    c.restore()
  }
  print(sheet, '#fff0d0','#d9c0b2',()=>{
    fill('#fff1c862','M14 0L334 0Q158 12 80 169L151 46L113 52Z')
    fill('#7654741d','M566 0Q531 141 442 176L522 128L455 330L544 119Z')
    fill('#fff1cb55','M584 250L510 474H573L562 406Z')
    const blue = '#48597b', green = '#73918c', red = '#d55646'
    stroke(blue,5,'M32 425Q162 356 151 284C145 222 69 224 115 131M111 358Q209 372 264 272Q300 216 378 237')
    stroke(green,3,'M35 428Q126 367 109 283M148 268Q203 221 179 151M209 331Q276 309 345 342T474 320')
    leaf(72,403,-1.42,.66,green)
    leaf(97,369,.81,.87,blue)
    leaf(133,323,-1.98,1.04,blue)
    leaf(151,285,.16,.74,green)
    leaf(119,214,-1.55,.77,green)
    leaf(99,176,.08,.66,blue)
    leaf(180,208,-.43,.58,green)
    leaf(180,164,.26,.41,blue)
    leaf(218,328,-.94,.94,green)
    leaf(266,273,.72,.86,blue)
    leaf(286,255,-1.14,.63,green)
    leaf(325,333,1.1,.85,blue)
    leaf(400,350,-.32,.61,green)
    leaf(424,346,.55,.8,green)
    blossom(119,114,-.25,1.09,red)
    blossom(373,239,.44,.77,'#c65341')
    blossom(478,318,-.9,.46,'#e6804f')
    stroke(blue,4,'M18 -1V457H594')
    stroke(red,3,'M25 428H593')
    stroke(red,1.7,'M-8 436H590')
    c.setLineDash([4,4,2,3])
    stroke(blue,1.35,'M10 -4V467H585M575 0V443')
  })
  print(towel,'#df7258','#a43e3e',()=>{
    fill('#92354b70','M15 9Q111 101 122 245L51 35L39 49Z')
    fill('#f4a66557','M371 -4Q349 78 284 127L352 67L334 118Z')
    for (const y of [355,424]) {
      stroke('#e9ae7f',7,`M-9 ${y}h430`)
      stroke('#fee6b9',2,`M-9 ${y+9}h430`)
    }
    stroke('#f5c795',23,'M-9 396H420')
    stroke('#ba5846',4,'M-9 398H420')
    stroke('#f7b477',6,'M16 -1V480M392 -4V480')
    c.setLineDash([3,4])
    stroke('#ffd8a0',2,'M-1 466H410')
  })
  for (const tile of [front,back]) print(tile,'#abd1d4','#6d8ca9',()=>{
    fill('#4460857a','M105 0Q132 47 146 99L132 45L164 107L140 27L191 14L189 0ZM331 4Q304 59 300 102L298 51L278 93L309 7Z')
    fill('#52668495','M83 154L101 121L142 187L116 168L158 238Z')
    fill('#4d65874a','M350 129L279 282L315 186L271 219L313 129Z')
    fill('#f5ebc766','M64 34L95 136L83 54L113 -1Z')
    stroke('#426786',3.5,'M16 0L73 218M420 0L363 218M90 342Q223 371 355 342')
    stroke('#d7e2de',2,'M20 0L77 218M416 0L359 218M90 338Q223 367 355 338')
    if (tile === back) {
      stroke('#426786',3.8,'M114 69Q218 82 322 69M168 0Q214 54 268 0')
      stroke('#d7e2de',1.6,'M114 73Q218 86 322 73')
      fill('#49679070','M205 77L198 231L217 95L227 122L229 77')
      return
    }
    stroke('#4c6a86',16,'M218 59V380')
    stroke('#a0bfce',14,'M216 56V380')
    for (let i=88; i<352; i+=48) {
      c.beginPath()
      c.arc(216,i,3,0,2*PI)
      c.fillStyle = '#fff3d5'
      c.fill()
      c.lineWidth = 1.4
      c.strokeStyle = '#4e5474'
      c.stroke()
    }
    fill('#50718b','M156 0L154 24L190 86L218 62L248 84L284 18L281 0Z')
    fill('#a7c2cc','M151 1L169 1L219 55L187 74ZM284 2L269 2L218 55L246 74')
    stroke('#e7e8d2',2,'M155 0L187 72L218 54L246 72L280 0')
    fill('#779bac','M242 120H302V177L271 189L242 177')
    stroke('#4f7191',5,'M241 121H303')
    c.setLineDash([3,2])
    stroke('#dae0ca',1.5,'M242 127H301V174L271 186L242 174Z')
    fill('#e8be86','M139 258L152 271L147 263L160 274L157 276L165 282L147 276L163 287L126 266L143 271ZM154 292L158 295L153 296M137 287L141 288L143 293L138 293')
  })
  print(sock,'#41577d','#283556',()=>{
    fill('#e49467','M-6 86L34 99L11 139H-6ZM94 112Q74 136 74 164H110V103Z')
    stroke('#ffe6c3',6,'M-6 17H110M-6 29H110')
  })
  const map = new CanvasTexture(canvas)
  map.anisotropy = 4
  return map
}
