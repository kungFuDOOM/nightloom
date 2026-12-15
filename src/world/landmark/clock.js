import { FrontSide, InstancedMesh, Matrix4 } from 'three'
import { Batch, rng } from '../batch.js'
import { dialUV, sheet } from './sheet.js'

const tau = Math.PI * 2
const gilt = { color: 0xdba769, kind: 'zinc' }
const bronze = { color: 0x865040, kind: 'iron' }
const black = { color: 0x231d32, kind: 'paint', ao:.61 }
const bevel = { color: 0x526b73, kind: 'iron' }

// The fine lettering, leadwork and minute track should average down together
// when a dial is barely forty pixels across.
function enamel(c) {
  c.translate(256, 256)
  function round(r, color, width) {
    c.beginPath()
    c.arc(0, 0, r, 0, tau)
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  function path(color, ...xy) {
    c.fillStyle = color
    c.beginPath()
    for (let i = 0; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1])
    c.fill()
  }
  const glass = c.createRadialGradient(18, 32, 15, 0, 0, 255)
  glass.addColorStop(0, '#ffd29b')
  glass.addColorStop(.47, '#ffe2ac')
  glass.addColorStop(.84, '#ffdfac')
  glass.addColorStop(.94, '#efb67e')
  glass.addColorStop(1, '#925a50')
  c.fillStyle = glass
  c.fillRect(-256, -256, 512, 512)
  const random = rng(1928)
  for (let i = 0; i < 24; ++i) {
    c.rotate(tau / 24)
    path(i % 2 ? '#95474127' : '#fffde533', 0, 0, -7, -255, 60, -248)
    path('#9149526b', 0, -54, -3, -138, 2, -138)
    path('#fff8cf64', 1, -85, 2, -138, 9, -138)
  }
  for (let i = 0; i < 4400; i++) {
    c.fillStyle = i % 2 ? '#81414e13' : '#ffffed29'
    c.fillRect(random() * 512 - 256, random() * 512 - 256, 1 + 4 * random(), 1 + random())
  }
  const ink = '#352039'
  round(232, ink, 6)
  round(213, '#9b5f49', 3)
  round(138, '#804745', 4)
  round(130, '#c07954', 2)
  round(58, '#a16852', 5)
  round(51, '#96634c', 2)
  for (let i = 0; i < 60; i++) {
    c.rotate(tau / 60)
    c.fillStyle = ink
    if (i % 5) c.fillRect(-2, -230, 4, 13)
    else {
      c.fillRect(-8, -231, 16, 18)
      if (i % 15) {
        path(ink, -12, -207, 12, -207, 8, -159, 0, -145, -8, -159)
        path('#ebac63', -4, -198, 4, -198, 0, -166)
      }
    }
  }
  // Bespoke condensed, upright quarter-hour figures.
  c.lineWidth = 11
  c.lineJoin = 'bevel'
  c.strokeStyle = ink
  for (const [x, y, data] of [
    [-23, -176, 'M-9 -19 L2 -25 V30'],
    [12, -176, 'M-14 -11 V-17 Q-14 -26 0 -26 Q14 -26 14 -14 V-9 L-14 19 V25 H20'],
    [176, 0, 'M-15 -17 Q-10 -26 0 -26 Q14 -26 14 -13 Q14 -1 0 -1 H-6 M0 -1 Q15 -1 15 12 Q15 26 0 26 Q-12 26 -15 15'],
    [0, 176, 'M10 -24 Q-15 -30 -15 11 Q-15 27 0 27 Q15 27 15 11 Q15 -4 0 -4 Q-8 -4 -14 3'],
    [-176, 0, 'M-10 24 Q15 30 15 -11 Q15 -27 0 -27 Q-15 -27 -15 -11 Q-15 4 0 4 Q8 4 14 -3']
  ]) {
    c.save()
    c.translate(x, y)
    c.stroke(new Path2D(data))
    c.restore()
  }
}

// Rings laid in section from masonry to dial. A few facets of the folded
// brass lip catch sunlight even when most of the bezel is in shadow.
export function clock(b, faces, sunward) {
  const dial = 4.03, steps = 80
  const rings = [
    [4.57, -.25], [4.57, .12, black], [4.43, .27, bevel],
    [4.32, .27, bronze], [4.30, .56, black], [4.18, .69, gilt],
    [4.08, .69, gilt], [4.01, .63, bronze], [4.01, .42, black]
  ]
  const glass = {color:sunward ? 0xffefd8 : 0xd8def7, kind:'plain', ao:sunward ? .59 : .48, glow:-.71}
  for (let i = 0; i < steps; i++) {
    const a = i * tau / steps, next = (i + 1) * tau / steps
    const point = (t, [r, z]) => [Math.sin(t) * r, Math.cos(t) * r, z]
    const uv = t => dialUV(.5 + .5 * Math.sin(t), .5 + .5 * Math.cos(t))
    for (let k = 1; k < rings.length; k++) {
      const prev = rings[k - 1], p = rings[k]
      const flash = sunward && k === 5 && ((i > 63 && i < 70) || i === 71 || i === 15)
      b.quad(point(a, p), point(next, p), point(next, prev), point(a, prev),
        flash ? {color:[1.45,1.06,.65],kind:'zinc'} : p[2])
    }
    const edge = [dial, .445]
    faces.tri([0, 0, .445], point(next, edge), point(a, edge), glass, [dialUV(.5,.5), uv(next), uv(a)])
    if (i % 5 === 0) {
      const x = 4.41 * Math.sin(a), y = 4.41 * Math.cos(a)
      b.rod([x,y,.21], [x,y,.33], .115, black, 8)
      b.rod([x,y,.31], [x,y,.41], .082, gilt, 6)
    }
  }
  b.rod([0,0,.4], [0,0,.98], .32, black, 16)
  b.rod([0,0,.95], [0,0,1.035], .255, bevel, 20, .21)
  b.rod([0,0,1], [0,0,1.115], .189, gilt, 12, .14)
  b.rod([0,0,1.08], [0,0,1.16], .093, bronze, 6, .079)
}

export function movement(ctx, faces, origins) {
  faces.build(ctx, {name:'Clock enamel and pressroom glass', side:FrontSide, map:sheet(enamel), shadow:false})
  const hands = new Batch()
  hands.box(0,.255,0, .17,.932,.086, black)
  const tip = [[0,.62],[.147,.79],[0,1],[-.147,.79]]
  hands.quad(...tip.map(p=>[...p,.064]), black)
  hands.quad(...tip.slice().reverse().map(p=>[...p,-.064]), black)
  tip.forEach((p,i)=>{
    const q = tip[(i+1)%4]
    hands.quad([...p,-.064],[...q,-.064],[...q,.064],[...p,.064],bevel)
  })
  hands.tri([0,.68,.096], [.063,.79,.096], [0,.94,.096], gilt)
  hands.tri([0,.68,.096], [0,.94,.096], [-.063,.79,.096], bronze)
  hands.box(0,.37,.056, .029,.47,.034, bevel)
  hands.rod([0,-.22,-.05],[0,-.22,.05], .118, black, 10)
  hands.rod([0,-.22,.045],[0,-.22,.087], .069, bronze, 10)
  const arbor = new InstancedMesh(hands.geometry(), ctx.material({side:FrontSide,dynamic:true}), origins.length * 2)
  arbor.name = 'Clock hands'
  arbor.userData.dynamic = true
  ctx.scene.add(arbor)
  const local = new Matrix4()
  let tick
  function advance(t) {
    if (Math.floor(t) === tick) return
    tick = Math.floor(t)
    const seconds = 17 * 3600 + 40 * 60 + tick
    origins.forEach((base, i) => {
      for (let hand = 0; hand < 2; ++hand) {
        const angle = -tau * (seconds / (hand ? 3600 : 43200) % 1)
        local.makeRotationZ(angle).scale(hand ? {x:1.42,y:3.37,z:1} : {x:2.03,y:2.31,z:1})
        local.setPosition(0,0, hand ? .86 : .68)
        arbor.setMatrixAt(2 * i + hand, local.premultiply(base))
      }
    })
    arbor.instanceMatrix.needsUpdate = true
    arbor.computeBoundingSphere()
  }
  advance(0)
  ctx.tick(advance)
}
