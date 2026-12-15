// Folded flashing and pipework. Dimensions here and in the shop drawings are metres.
import { Matrix4, TorusGeometry } from 'three'

export const zinc = color => ({ color, kind: 'zinc' })
export const iron = color => ({ color, kind: 'iron' })
export const enamel = color => ({ color, kind: 'paint' })
export const ink = iron(0x202339), rubber = { color: 0x302739, kind: 'tar' }
export const steel = iron(0x465264), tin = zinc(0x92a8a8), rim = zinc(0xd6bca0)
export const rust = iron(0x965346), ox = iron(0x603f47)
export const turn = Math.PI * 2
export const radial = (r, a, y) => [r * Math.sin(a), y, r * Math.cos(a)]

export function pipe(b, bottom, top, radius, color, endRadius = radius, cap = false, n = 24) {
  b.rod([0,bottom,0], [0,top,0], radius, color, n, endRadius, cap)
}

// Rolled seams catch paired light and dark lines even when seen in silhouette.
export function collar(b, y, r, h, color = tin) {
  const s = r + .012
  pipe(b, y - h * .5 - .006, y - h * .5, r, ink, s)
  pipe(b, y - h * .5, y + h * .5, s, color)
  pipe(b, y + h * .5, y + h * .5 + .006, s, rim, r)
}

export function boot(b, r, color, bolts = 6) {
  // Overlapping knife marks where hot pitch was trowelled onto the flashing.
  const edge = a=>radial(r+.131+.013*Math.sin(7*a+131*r)+.009*Math.cos(19*a),a,.004)
  for (let j=0;j<36;j++) {
    const a=turn*j/36,bend=a+turn/36
    b.quad(radial(r+.061,a,.004),edge(a),edge(bend),radial(r+.061,bend,.004),rubber)
    if (Math.sin(731*r+j*6.7)>.93) b.tri(radial(r+.119,a,.005),radial(r+.17,bend,.005),
      radial(r+.134,bend,.005),rubber)
  }
  pipe(b, -.015, .038, r + .115, rubber, r + .09, true)
  pipe(b, .035, .055, r + .088, steel, r + .075, true)
  pipe(b, .055, .109, r + .05, color, r + .005)
  pipe(b, .109, .127, r + .005, tin, r)
  for (let j = 0; j < bolts; j++) {
    const a = 1.31 + j * turn / bolts
    b.rod(radial(r + .063, a, .054), radial(r + .063, a, .067), .012, j % 2 ? ox : tin, 6)
  }
}

export function flue(ctx, labels, b, x, y, z, r, height, color) {
  b.push(x,y,z)
  boot(b, r, color)
  pipe(b,.12,height,r,color)
  // A real rolled-over lip around a blackened bore.
  pipe(b,height,height + .002,r,tin,r - .014)
  pipe(b,height + .002,height - .095,r - .014,ox)
  pipe(b,height - .098,height - .095,r - .013,ink,r - .013,true)
  collar(b, height - .035, r, .022)
  if (height > .55) collar(b, .29, r, .049, rust)
  b.pop()
  labels.push(x,y,z)
  labels.wrap('drip',r,.32,height-.126,.27,.154)
  labels.wrap('patina',r,2.54,height-.142,.24,.209)
  if (height>.55) labels.wrap('scrape',r,1.67,.196,.34,.119)
  labels.pop()
  ctx.contact(x,y,z,r+.32,r+.32,.67)
  ctx.disc(x,y + height/2,z,r+.009,height,height < .5 ? 'player' : undefined)
}

// The shop-fabricated elbow turns quarter-circle from +X down through the roof.
export function duct(ctx, labels, b, x, y, z, length, r, height, color, yaw = 0) {
  const bend = r * 1.42
  const run = length - bend, heel = height - bend
  b.push(x, y, z, yaw)
  labels.push(x,y,z,yaw)
  b.rod([-.04,height,0],[run,height,0],r,color,24,r,false)
  const curve = new TorusGeometry(bend, r, 24, 14, Math.PI/2)
  b.mesh(curve, color, new Matrix4().makeTranslation(run, heel, 0))
  curve.dispose()
  b.push(length)
  boot(b,r,color)
  pipe(b, .119, heel, r, color)
  collar(b, heel, r, .023, steel)
  b.pop()
  labels.push(length)
  labels.wrap('nick',r,.91,.205,.43,.15)
  labels.wrap('drip',r,1.91,heel-.085,.21,.147)
  labels.pop()

  const count = Math.max(2, Math.round(run/1.35))
  const horizontal = new Matrix4().makeRotationZ(-Math.PI/2)
  labels.push(horizontal.setPosition(0,height,0))
  labels.wrap('plume',r,-1.09,run*.705,.175,run*.3)
  labels.wrap('chip',r,.3,run*.815,.2,.26)
  if (r>.23) labels.wrap('flow',r,-.56,run*.78,.159,.234)
  for (let j = 0; j <= count; j++) {
    const pos = .042 + (run - .042) * j / count
    b.push(horizontal.setPosition(pos,height,0))
    if (j === count || j === 0) {
      const width = j === 0 ? .039 : .018
      pipe(b,-width-.01,-width,r+.015,ink,r+.025)
      pipe(b,-width,width+.003,r+.025,steel)
      pipe(b,width+.003,width+.012,r+.025,tin,r+.004)
      for (let k = 0; k < 6; k++) {
        const a = .1+k*turn/6
        b.rod(radial(r+.023,a,0),radial(r+.039,a,0),.012,k%3===0?ox:tin,6)
      }
    } else collar(b,0,r,.034,tin)
    if (j) {
      labels.wrap('nick',r,.677-j*.46,pos-.096,.336,.146)
      labels.wrap('scrape',r,2.24-j*.11,pos-.083,.39,.164)
    }
    b.pop()
  }
  labels.pop().pop()
  // A folded longitudinal lock along the less exposed side.
  b.box(run/2,height-.073,r-.008,run-.12,.016,.034,steel)
  b.box(run/2,height-.064,r+.001,run-.12,.005,.018,tin)
  for (let j = 1; j < 3; j++) {
    const a = j*Math.PI/6
    b.push(new Matrix4().makeRotationZ(a).setPosition(run + bend*Math.cos(a),heel + bend*Math.sin(a),0))
    collar(b, 0, r, .012, color)
    b.pop()
  }
  // A slung pipe bears on a block and a saddle under its longest span.
  if (run > 1.7) {
    const pos = run * .43
    b.push(pos)
    b.box(0, .047,0,.32,.09,r*2.5,rubber)
    b.box(0, .124,0,.23,.068,r*2.3,ox)
    for (const k of [-1,1]) {
      b.box(0,(height+.135)/2,k*(r-.044),.07,height-.135,.047,steel)
      b.box(0,.16,k*(r-.044),.124,.04,.085,tin)
    }
    b.push(new Matrix4().makeRotationZ(-Math.PI/2).setPosition(0,height,0))
    collar(b,0,r,.084,steel)
    b.pop().pop()
  }
  b.pop()
  const c = Math.cos(yaw), s = Math.sin(yaw)
  ctx.contact(x+c*length,y,z-s*length,r+.35,r+.35,.72)
  ctx.contact(x+c*length*.5,y,z-s*length*.5,length*.7,r+.3,.37,yaw)
  ctx.solid(x+c*length*.5, y+(height+r)*.5, z-s*length*.5, length+.08,height+r,r*1.88,{yaw,tag:'duct',grip:false})
  ctx.disc(x+c*length,y+height*.5,z-s*length,r,height)
}
