import { FrontSide, Matrix4 } from 'three'
import { Batch, rng } from './batch.js'
import { clock, movement } from './landmark/clock.js'
import { crown, domeSteps } from './landmark/crown.js'
import { decks } from './landmark/roof.js'
import { plateUV, windowUV } from './landmark/sheet.js'

const brick = {color:0x975852, kind:'brick'}
const clay = {color:0xad715d, kind:'brick'}
const stone = {color:0xc88c6f, kind:'stone'}
const shell = {color:0xdba77c, kind:'stone'}
const terra = {color:0x865555, kind:'ceramic'}
const umber = {color:0x613843, kind:'stone'}
const shadow = {color:0x442d40, kind:'iron'}
const copper = {color:0x4d7173, kind:'iron'}
const gilt = {color:0xecad5f, kind:'zinc'}
const sash = {color:0x352f46, kind:'iron'}
const skylight = [0xb1a8c6,0x8788ae,0xc6b1ad,0x99bbdd,0x7582a2,0x7f709a,0x9ad6da]
const lamps = [0xffdaa2,0xf9bdab,0xd1a8b8,0xffeddd,0xffe0c7]
const pi = Math.PI
const centerX = -67.5, centerZ = 69.5

// Thin, front-facing elements sit in the deep returns of the piers.
function panel(b, x, y, z, w, h, paint, uv) {
  const l = x - w/2, r = x + w/2, bottom = y - h/2, top = y + h/2
  b.quad([l,bottom,z],[r,bottom,z],[r,top,z],[l,top,z],paint,uv)
}

function windowBay(b, faces, random, x, y, w, h, light) {
  b.push(x,y,0)
  panel(b,0,0,.045, w+.24,h+.22, sash)
  const palette = light ? lamps : skylight
  const color = palette[Math.floor(random()*palette.length)]
  const glow = light ? .67 + random() * .51 : .15
  const cell = (light ? 6 : 0) + Math.floor(random()*6)
  panel(faces,x,y,.094,w,h,{color,kind:'glass',glow}, windowUV(cell,random()<.5))
  const columns = w > 1.7 ? 3 : 2
  for (let i = 1; i < columns; i++) {
    const u = w*(i/columns-.5)
    b.box(u,0,.13, .071,h+.095,.087, sash)
  }
  b.box(0,h*.21,.14,w+.09,.094,.136,sash)
  panel(b,0,h*.21+.038,.231,w+.1,.023, terra)
  panel(b,0,-h*.23,.218,w+.1,.069,sash)
  b.box(0,-h/2-.1,.13, w+.45,.18,.39, stone)
  b.pop()
}

function coping(b, courses) {
  for (const [r,y1,y2,finish] of courses)
    b.box(0, (y1+y2)*.5, 0, 2*r, y2-y1, 2*r, finish)
}

function portal(b, faces) {
  b.box(0,-16.21,.12, 3.65,5.49,.48, shadow)
  for (const side of [-1,1]) {
    b.box(side*1.37,-16.72,.39, .51,4.73,.48, stone)
    b.box(side*1.37,-14.5,.54, .72,.24,.6, shell)
    b.box(side*.53,-17.25,.39, 1.01,3.63,.13, copper)
    panel(faces,side*.53,-16.94,.49, .83,2.57, {color:0xebc386,glow:.76},windowUV(9,side<0))
    for (const y of [-16.1,-17.73])
      b.box(side*.53,y,.515,.89,.09,.09,shadow)
    b.box(side*.53,-16.94,.51,.048,2.61,.07,copper)
    b.box(side*.53,-18.69,.48,.87,.41,.08,shadow)
    b.box(side*.53,-18.69,.52,.69,.25,.07,copper)
    b.box(side*.15,-17.38,.59, .064,.78,.12, gilt)
    for (const y of [-17.68,-17.03]) b.box(side*.15,y,.54, .097,.09,.23, gilt)
    b.box(side*1.36,-15.69,.71, .28,1.1,.35, copper)
    b.box(side*1.36,-15.69,.86, .22,.91,.18, {color:0xffc584,glow:1.28})
    b.box(side*1.36,-15.69,.96, .042,.92,.04, shadow)
    for (const y of [-15.31,-16.07]) b.box(side*1.36,y,.89,.31,.046,.2, shadow)
    b.box(side*1.36,-18.75,.53, .67,.73,.39, terra)
    b.box(side*1.36,-18.41,.55, .71,.098,.44, stone)
  }
  b.box(0,-14.03,.42, 4.09,.56,.88, stone)
  b.box(0,-14.33,.78, 4.23,.16,.39, copper)
  b.box(0,-14.02,.862, 3.83,.49,.049, shadow)
  panel(faces,0,-14.02,.916, 3.78,.441, {color:0xffd08c,kind:'zinc',glow:.55},plateUV(0))
  panel(b,0,-14.85,.5, 2.09,.83, {color:0xfecf72,glow:.74})
  for (let i = -2; i <= 2; i++)
    b.box(.36*i,-14.86,.52, .064,.92,.13, sash)
}

function receiving(b,faces) {
  b.push(4.65,0,0)
  b.box(0,-16.43,.15, 5.64,5.41,.41,shadow)
  for (const sign of [-1,1]) {
    b.box(2.57*sign,-16.53,.29, .47,5.1,.46,terra)
    b.box(2.29*sign,-16.65,.41, .12,4.83,.24,sash)
    b.box(2.48*sign,-18.68,.51, .45,.96,.37,copper)
    b.box(2.48*sign,-18.31,.64, .34,.11,.17,gilt)
  }
  for (let i=0;i<25;++i) {
    const y = -19.01+i*.176
    b.box(0,y,.37,4.48,.155,.095, i%7 ? copper : {color:0x566477,kind:'iron'})
    if (i%2) panel(b,0,y+.053,.45,4.45,.031, {color:0x819190,kind:'iron'})
  }
  b.box(0,-14.7,.48, 4.86,.44,.53,copper)
  b.box(0,-14.24,.43, 3.41,.46,.31,shadow)
  panel(faces,4.65,-14.24,.65,3.21,.41,{color:0xffcd8e,kind:'paint'},plateUV(1))
  for (let i = 0; i<12; ++i) {
    const x = (i - 5.5)*.385
    b.quad([x-.14,-14.87,.79],[x+.05,-14.87,.79],[x+.22,-14.62,.79],[x+.03,-14.62,.79],i%3 ? gilt : stone)
  }
  for (const x of [-1.36,1.36]) {
    b.box(x,-18.38,.47,.43,.161,.11,sash)
    b.box(x,-18.36,.53,.34,.069,.1, copper)
    b.box(x,-18.4,.55,.25,.064,.089,shadow)
  }
  b.pop()
}

function pressHall(b, faces, random, yaw) {
  faces.push(0,0,11.5)
  b.push(0,0,11.5)
  for (let j = -3; j <= 3; ++j) {
    const x = j * 3.1
    if (yaw === pi && j === 0) portal(b,faces)
    else if (yaw === pi/2 && (j === 1 || j === 2)) {
      if (j === 1) receiving(b,faces)
    } else windowBay(b,faces,random,x,-16.58, 2.19,3.21,random()<.35)
    for (let k = 0; k < 5; k++) {
      const y = -11.63 + 3.385*k
      const active = (k === 3 && j >= -1 && j <= 1 && yaw !== 0) || random()<.137
      windowBay(b,faces,random,x,y, 2.22,2.39,active)
      if (k !== 4) {
        panel(b,x,y+1.68,.12, 2.23,.57,terra)
        panel(b,x,y+1.68,.18, 1.67,.32,brick)
      }
    }
  }
  for (let j = -3.5; j <= 3.5; j++) {
    const x = j * 3.1
    b.box(x,-5,.17, .56,16.69,.46, clay)
    b.box(x,2.88,.27, .73,.64,.57, stone)
    b.box(x,-13,.22, .68,.27,.67, stone)
    b.box(x,4.84,.11, .76,.58,.82, stone)
    b.box(x,5.18,.15, .85,.15,.84, shell)
  }
  for (let j = -15; j <= 15; j++)
    b.box(.755*j,3.78,.49, .38,.3,.47, stone)
  b.box(0,4.83,-.06, 23.12,.6,.39, terra)
  b.box(0,5.1,-.06, 23.36,.13,.5, stone)
  b.pop()
  faces.pop()
}

function service(b,faces,x) {
  b.box(x,6.14,.15, 1.68,3.16,.39, shadow)
  b.box(x,6.14,.33, 1.45,3.02,.17, copper)
  b.box(x,6.62,.42, .82,.253,.13, shadow)
  b.box(x+.45,5.57,.44, .31,.082,.19, gilt)
  b.box(x,7.67,.34, 1.81,.13,.58, stone)
  panel(faces,x,6.62,.521, .79,.139,{color:0xfcde9a,glow:.73},plateUV(2))
  for (let k=0;k<5;k++) b.box(x,4.96+k*.09,.412,1.14,.062,.113,sash)
  for (const y of [5.05,6.26,7.21])
    b.rod([x-.736,y,.412],[x-.736,y+.179,.412], .039, umber, 7)
  b.box(x+.55,5.59,.432,.146,.31,.08, shadow)
  b.rod([x+.56,5.68,.469],[x+.56,5.68,.509], .046, gilt,8)
  b.box(.01,6.05,.57, .35,.54,.212, sash)
  b.box(.01,6.04,.68, .29,.49,.077, copper)
  b.box(.01,6.11,.721, .16,.08,.034, {color:0xe1b284,kind:'paint'})
  b.line([[.01,6.31,.593],[.01,7.29,.593],[-.06,7.39,.593],[x,7.39,.593]],.027,shadow)
  b.box(x,7.36,.504, .31,.173,.27, sash)
  b.rod([x-.296,7.26,.65],[x+.296,7.26,.65],.086,{color:0xffc673,glow:1.19},8)
  b.box(x,7.375,.62, .72,.102,.34, copper)
  for (const u of [-.29,.29]) b.box(x+u,7.27,.647,.052,.174,.23,shadow)
}

function shaft(b, faces, random, yaw) {
  faces.push(0,0,6.18)
  b.push(0,0,6.18)
  for (const x of [-3.48,-1.16,1.16,3.48]) {
    for (let j = 0; j < 3; j++) {
      const y = 6.85 + j * 3.32
      if (j === 0 && x === -1.16 && yaw === 0) service(b,faces,x)
      else windowBay(b,faces,random,x,y, 1.52,2.32,random() < .19)
      panel(b,x,y+1.66,.11, 1.69,.71, umber)
      for (const u of [-.53,-.27,0,.27,.53])
        panel(b,x+u,y+1.66,.17, .15,.61, terra)
    }
  }
  for (let i = -2; i <= 2; i++) {
    const x = i*2.32
    b.box(x,10.64,.15, .45,11.83,.53, stone)
    b.box(x,15.1,.29, .65,.46,.54, shell)
    b.box(x,9.77,.42, .21,9.47,.13, clay)
    b.box(x,5.26,.29, .65,1.56,.61, stone)
  }
  b.box(0,15.58,.19, 10.14,.48,.66, stone)
  b.box(0,15.93,.28, 10.22,.22,.64, terra)
  b.box(0,16.16,.17, 9.91,.26,.58, shell)
  b.box(0,20.99,.036, 9.88,9.51,.23, clay)
  for (const s of [-1,1]) {
    b.box(s*4.87,20.99,.17, .26,9.65,.43, terra)
    for (const row of [-1,1]) {
      for (let i = 0; i < 3; i++) {
        const x = s*(4.28 - .56*i), y = 21 + row*(3.46 + .37*i)
        const height = 2.53 - .74*i
        b.box(x,y,.1, .44,height,.31, stone)
        panel(b,x,y,.31, .17,height-.22, terra)
      }
    }
  }
  for (let i = -8; i <= 8; i++)
    b.box(i*.626,26.39,.54, .36,.33,.61, stone)
  b.pop()
  faces.pop()
}

function corners(b) {
  for (const side of [-1,1]) for (const end of [-1,1]) {
    const x = side*5.93, z = end*5.93
    b.box(x,15.94,z, 1.76,22.53,1.76, clay)
    b.box(x,10.44,z, 2.18,11.88,2.18, brick)
    b.box(x,5.67,z, 2.5,2.27,2.5, stone)
    b.box(x,6.71,z, 2.58,.24,2.58, shell)
    b.box(x,16.22,z, 2.3,.43,2.3, stone)
    b.box(x,16.47,z, 2.03,.19,2.03, shell)
    b.box(x,25.97,z, 1.92,.28,1.92, stone)
    for (const dir of [side*pi/2, end > 0 ? 0 : pi]) {
      b.push(x,0,z,dir)
      b.box(0,11.4,1.1, .95,9.81,.34, clay)
      b.box(0,12.08,1.24, .48,8.22,.31, stone)
      b.box(0,21.54,.93, .63,10.23,.32, stone)
      b.box(0,21.14,1.08, .24,8.81,.16, terra)
      b.box(0,26,1.09, .92,.77,.37, shell)
      b.pop()
    }
  }
}

function collision(ctx) {
  function mass(y0, y1, w, d=w, x=0, z=0, yaw=0) {
    ctx.solid(centerX+x, (y0+y1)/2, centerZ+z, w, y1-y0, d, {yaw})
  }
  mass(-19.2, 3.42, 23.38)
  ctx.box(centerX,-16.43,centerZ-11.92,3.29,5.61,.47)
  ctx.box(centerX,-14.09,centerZ-12.06,4.13,.75,.68)
  for (const side of [-1,1]) ctx.box(centerX+1.36*side,-15.69,centerZ-12.28,.28,1.1,.39)
  ctx.box(centerX+11.85,-16.53,centerZ-4.65,.31,5.31,5.57)
  ctx.box(centerX+12.09,-14.54,centerZ-4.65,.34,.79,4.86)
  mass(3.42, 4.6, 24.8)
  mass(4.6, 16.32, 12.84)
  mass(16.32, 26.12, 13.04)
  // Cross the core in both directions for each pair of opposite dials.
  // Narrowing the upper and lower bands follows the curve of the bezel.
  for (const [halfHeight,halfWidth] of [[1.56,4.28],[2.82,3.51],[3.78,2.48],[4.31,1.33]]) {
    mass(21-halfHeight,21+halfHeight, 2*halfWidth,13.78)
    mass(21-halfHeight,21+halfHeight, 13.78,2*halfWidth)
  }
  mass(26.12, 27.53, 14.45)
  for (const sign of [-1,1]) {
    ctx.box(centerX,21,centerZ+7.24*sign, .64,.64,.52,'camera')
    ctx.box(centerX+7.24*sign,21,centerZ, .52,.64,.64,'camera')
    ctx.box(centerX,4.89,centerZ+11.46*sign, 23.58,.58,.57)
    ctx.box(centerX+11.46*sign,4.89,centerZ, .57,.58,23.58)
    for (const end of [-1,1]) {
      mass(4.6,16.55, 2.45,2.45, 5.93*sign,5.93*end)
      mass(16.55,26.12, 2.5,2.5, 5.59*sign,5.59*end)
      mass(27.53,29.62, 1.69,1.69, 5.97*sign,5.97*end)
      ctx.disc(centerX+5.97*sign,30.93,centerZ+5.97*end, .18,2.68)
    }
  }
  // Four crossing rectangles bound each octagonal course. The broad cap at
  // the top supports a landing next to the lightning conductor.
  for (const [a,b,r] of [[27.53,31.47,5.12],[34.92,35.15,1.9]]) {
    for (let i = 0; i < 4; ++i) mass(a,b,r*1.848,r*.766,0,0,(i+.5)*pi/4)
  }
  ctx.disc(centerX,31.38,centerZ,5.21,.18)
  domeSteps(ctx,centerX,centerZ)
  ctx.disc(centerX,35.27,centerZ,.53,.24)
  ctx.disc(centerX,35.99,centerZ,.31,1.2)
  ctx.disc(centerX,37.34,centerZ,.064,1.54)
}

function weather(mesh) {
  // Give the long raking-light facade a cooler wash. Painting this into the
  // static vertex colours leaves the glazing, pin lights and cap metals bright.
  const {normal,position,color,surface} = mesh.geometry.attributes
  for (let i=0; i<position.count; i++) {
    const kind = surface.getX(i)
    if (kind!==1 && kind!==2 && kind!==14) continue
    const slip = Math.max(0,normal.getX(i))
    const upper = Math.max(0,Math.min(1,(position.getY(i)-2)/24))
    color.setXYZ(i,color.getX(i)*(1-.34*slip),color.getY(i)*(1-.17*slip),color.getZ(i)*(1+.09*slip))
    surface.setZ(i,surface.getZ(i)*(.8+.07*upper-.21*slip))
  }
}

export function landmark(ctx) {
  const tower = new Batch(), faces = new Batch(), origins = []
  const random = rng(9637)
  const base = new Matrix4().makeTranslation(centerX,0,centerZ)
  tower.push(base)
  coping(tower, [
    [11.5,-19.25,3.52,brick], [11.74,-19.25,-18.68,terra],
    [11.75,-13.73,-13.38,stone], [11.95,-13.38,-13.16,shell],
    [11.84,3.15,3.41,stone], [12.04,3.41,3.61,terra],
    [11.95,3.6,3.92,umber], [12.3,3.91,4.31,stone], [12.44,4.3,4.48,shell],
    [12.12,4.47,4.6,{color:0x665061,kind:'tar'}], [6.18,4.39,26.27,clay],
    [6.39,25.66,25.97,terra], [6.66,25.97,26.19,stone], [6.49,26.18,26.54,umber],
    [6.95,26.53,26.85,shell], [7.26,26.84,27.13,stone],
    [7.39,27.12,27.28,copper], [6.86,27.27,27.53,terra]
  ])
  corners(tower)
  for (const yaw of [pi,pi/2,0,-pi/2]) {
    tower.push(0,0,0,yaw)
    faces.push(base).push(0,0,0,yaw)
    pressHall(tower,faces,random,yaw)
    shaft(tower,faces,random,yaw)
    faces.pop().pop()
    tower.pop()
    const local = new Matrix4().makeRotationY(yaw)
      .multiply(new Matrix4().makeTranslation(0,21,6.36))
    const position = base.clone().multiply(local)
    origins.push(position)
    clock(tower.push(local),faces.push(position),yaw === pi)
    tower.pop()
    faces.pop()
  }
  crown(tower)
  decks(tower,ctx,centerX,centerZ)
  tower.pop()
  weather(tower.build(ctx, {name:'Municipal print lofts',side:FrontSide}))
  movement(ctx,faces,origins)
  ctx.light(centerX-1.16,7.16,centerZ+7.04,3.58,0xffa555,.61)
  collision(ctx)
}
