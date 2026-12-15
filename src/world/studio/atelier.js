import { Matrix4 } from 'three'
import { hanging, panel, wrapLabel } from './surfaces.js'
import { chair } from './chair.js'
import { desk } from './desk.js'

const iron = color => ({kind:'iron', color})
const wood = color => ({kind:'wood', color})
const ink = iron(0x2e263e), metal = iron(0x927372)
const teal = 0x16aeac, cream = 0xffebc8, vermilion = 0xea4738
const pigment = [teal, cream, vermilion, 0x516084, 0xffad49, 0x254053]

function pot(b, x, y, z, color, full = true) {
  b.push(x, y, z)
  const drum = (h, r, end, c) => b.rod([0,h,0],[0,end,0],r,c,18)
  drum(0,.116,.021,ink)
  drum(.012,.115,.247,iron(0xecceb0))
  drum(.023,.118,.082,ink)
  drum(.092,.118,.205,color)
  drum(.24,.119,.261,metal)
  drum(.256,.114,.265,ink)
  if (full) {
    drum(.262,.109,.269,color)
    for (const [i, len] of [[0,.085],[1,.041],[2,.066]]) {
      const a = .579 + i*.222, x = .118*Math.sin(a), z = .118*Math.cos(a)
      b.rod([x,.254-len,z], [x,.261,z], .005, color, 6, .012)
    }
  }
  b.line([[-.124,.172,0],[-.121,.122,.095],[-.079,.106,.135],[.078,.106,.135],[.126,.122,.09],[.124,.172,0]], .005, metal)
  b.rod([-.049,.106,.135],[.051,.106,.135],.01, ink, 6)
  b.pop()
}

function spray(b, print, x, y, z, color, cap, ang = 0) {
  b.push(x,y,z,ang)
  print.push(x,y,z,ang)
  const band = (lo,hi,r,c,rt = r) => b.rod([0,lo,0],[0,hi,0],r,c,12,rt)
  band(0,.012,.042,metal)
  band(.009,.185,.041,ink)
  band(.022,.075,.042,color)
  band(.178,.187,.043,metal)
  if (cap) band(.186,.235,.042,color)
  else {
    band(.186,.206,.041,iron(0xd8bfac),.017)
    band(.206,.22,.015,color)
    b.box(0,.214,.015,.005,.004,.004,ink)
  }
  wrapLabel(print)
  print.pop()
  b.pop()
}

function brushes(b, rand, x, y, z) {
  b.push(x,y,z)
  b.rod([0,0,0], [0,.157,0], .064, iron(0xc1a693), 12, .073)
  b.rod([0,.153,0], [0,.162,0], .073, ink, 12)
  for (let i = 0; i < 10; i++) {
    const a = 2.4*i, r = .028 + .054*rand(), dx = r*Math.sin(a), dz = r*Math.cos(a), h = .217 + .138*rand()
    const base = [dx*.57,.14,dz*.57], tip = [dx,h,dz], color = pigment[i%6]
    b.rod(base, tip, .007, wood(color), 6)
    if (i%2 === 0) {
      b.rod(tip,[dx,h+.04,dz],.012,metal,6,.014)
      b.rod([dx,h+.04,dz],[dx,h+.079,dz],.014,color,6,.002)
    } else {
      b.box(dx,h+.017,dz,.024,.041,.013,metal,a)
      b.box(dx,h+.056,dz,.027,.037,.015,color,a)
    }
  }
  b.pop()
}

function pin(b,p,wire,x,y,z,w,h,key,a) {
  const m = new Matrix4().makeRotationZ(a).setPosition(x,y,z)
  b.push(m)
  p.push(m)
  hanging(p,key,w,h)
  for (const s of [-1,1]) {
    const aX = s*(w/2-.035), aY = h/2 + .019
    b.box(aX,h/2,.012,.025,.072,.015,wood(0x9f6654))
    b.box(aX,h/2-.024,.023,.023,.009,.007,iron(0xfed092))
    b.box(aX,aY,-.005,.021,.033,.026,wood(0x6a4646))
    wire.push([x + aX*Math.cos(a) - aY*Math.sin(a), y + aY*Math.cos(a) + aX*Math.sin(a), z-.008])
  }
  b.pop()
  p.pop()
}

function casement(b,p) {
  b.push(1.648,2.444)
  p.push(1.648,2.444)
  b.box(0,0,.029,2.465,1.22,.12,ink)
  panel(p,'casement',0,0,.102,2.352,1.1,{kind:'glass',color:0xffffff,glow:.32})
  for (const i of [-3,-2,-1,0,1,2,3]) {
    b.box(i*.389,0,.124,i%3===0 ? .067 : .036,1.13,.082,iron(0x443850))
    b.box(i*.389+.017,0,.166,.008,1.08,.008,metal)
  }
  for (const y of [-.544,.019,.544]) b.box(0,y,.131,2.372,.043,.093,iron(0x534055))
  b.box(0,-.614,.063,2.647,.111,.374,{kind:'stone',color:0xbd8871})
  b.box(.009,-.564,.165,2.676,.037,.181,iron(0xc29172))
  b.box(0,.624,.04,2.561,.113,.164,{kind:'stone',color:0x905d59})
  b.pop()
  p.pop()
}

function table(b) {
  for (const [i,c] of [0x955a48,0xb77c5c,0xb87558].entries()) {
    b.box(.977,.827,.233+i*.203,1.642,.063,.199,wood(c))
  }
  for (const x of [.321,1.612]) {
    b.box(x,.77,.433,.116,.094,.647,wood(0x7b4542))
    b.box(x,.291,.434,.074,.074,.682,wood(0xa26751))
    for (const d of [-1,1]) {
      b.beam([x,.014,.433+d*.374],[x,.78,.433+d*.045],.071,.064,wood(0x96604e),[0,0,1])
      b.box(x,.029,.433+d*.364,.08,.059,.081,ink)
    }
  }
  b.box(.964,.288,.356,1.327,.085,.067,wood(0x785250))
}

export function workbench(b, p, ctx, rand, papers) {
  casement(b,p)
  table(b)
  const wire = [[.218,1.734,.112]]
  pin(b,papers,wire,.735,1.439,.139,.636,.438,'study',-.042)
  pin(b,papers,wire,1.318,1.397,.142,.398,.545,'pose',.085)
  pin(b,papers,wire,1.794,1.541,.131,.316,.315,'album',-.068)
  wire.push([2.186,1.757,.126])
  for (const [x,y,z] of [wire[0],wire.at(-1)]) {
    b.rod([x,y,0],[x,y,z],.008,metal,6)
    b.rod([x,y,z-.004],[x,y,z+.011],.021,metal,6)
  }
  b.line(wire,.006,ink)
  brushes(b,rand,.363,.859,.423)
  for (let i = 0; i < 4; i++) spray(b,p,.543+.104*i,.859,.215+.028*Math.sin(i*2),pigment[i],i!==1,.25-i*.257)
  desk(b,p,rand)
  pot(b,.718,0,.449,0x17275b,false)
  pot(b,.988,0,.528,teal)
  pot(b,1.283,0,.41,cream)
  chair(b,p,rand)
  ctx.contact(11.812,0,6.19,.663,1.04,.58)
  ctx.contact(11.943,0,4.667,.759,.712,.61)
  ctx.box(11.717,.512,6.238,.82,1.024,1.661)
  ctx.box(11.625,1.342,6.954,.566,.664,.521,'camera')
  ctx.box(11.938,.498,4.671,1.142,.996,1.197)
}

function stepStool(b,rand) {
  b.push(10.911,0,7.617,.27)
  for (const s of [-1,1]) {
    const x = .199*s
    for (const d of [-1,1]) {
      b.beam([x*1.19,.019,d*.256],[x,.634,d*.062],.053,.057,wood(0xb4876c),[0,0,1])
      b.box(x*1.19,.021,d*.256,.061,.046,.066,ink)
      b.rod([x,.502,d*.098],[x*1.27,.502,d*.098],.013,metal,8)
    }
    b.box(x*1.095,.244,0,.031,.018,.372,metal)
    b.box(0,.063,s*.238,.448,.05,.026,wood(0x7e5146))
  }
  b.box(0,.189,.212,.483,.031,.112,wood(0x986654))
  b.box(0,.404,.137,.449,.031,.131,wood(0xaa7256))
  b.box(0,.088,-.18,.436,.041,.021,wood(0x8d5544))
  b.box(0,.634,0,.508,.045,.271,wood(0xad6d50))
  b.box(0,.651,.06,.504,.015,.142,wood(0xcd9266))
  for (let i = 0; i < 19; i++) {
    const x = rand()*.482-.241
    const color = pigment[i%5]
    const r = .004+rand()*.014
    b.box(x,.661,.124-r,r,.004,r*1.6,color,.18)
    if (rand()>.41) b.box(x,.664-r,.137,r*.8,r*2,.004,color)
  }
  // The nap sits clear of the handle's wire yoke.
  b.push(.027,.659,-.026,-.134)
  b.rod([-.137,.043,0],[.094,.043,0],.041,{kind:'cloth',color:cream},14)
  b.rod([-.144,.043,0],[.117,.043,0],.018,metal,10)
  b.line([[.11,.043,0],[.132,.043,0],[.132,.031,.071],[.116,.032,.086],[-.011,.022,.086],[-.011,.021,.13]],.006,metal)
  b.rod([-.012,.021,.12],[-.012,.021,.247],.019,iron(0x5a4c5f),8,.022)
  b.rod([-.012,.021,.247],[-.012,.021,.262],.023,vermilion,8)
  for (let i = 0; i < 23; i++) {
    const a = rand()*6.28, x = rand()*.211-.13
    b.sphere(x,.043+.039*Math.sin(a),.039*Math.cos(a),.011,.005,.006,0xf1d5a2,6,3)
  }
  b.pop()
  b.pop()
}

export function finishing(b,p,ctx,rand) {
  stepStool(b,rand)
  b.push(10.076,0,7.551,-.217)
  p.push(10.076,0,7.551,-.217)
  pot(b,0,0,0,cream)
  pot(b,.294,0,.051,teal)
  spray(b,p,-.236,0,.057,vermilion,false)
  spray(b,p,.132,0,.245,teal,true,-.557)
  for (let i = 0; i < 32; i++) {
    const a = rand()*6.28, r = .17+.16*rand(), k = rand()**3
    const x = Math.sin(a)*r + (i%2 ? .294 : 0), z = Math.cos(a)*r
    b.sphere(x,.004,z,.004+.032*k,.003,.007+.021*k,i%2 ? teal : cream,7,3)
  }
  p.pop()
  b.pop()
  ctx.contact(10.142,0,7.624,.56,.413,.65,-.22)
  ctx.contact(10.915,0,7.671,.542,.456,.59,.27)
  ctx.box(10.16,.135,7.551,.808,.269,.563,'player')
  ctx.box(10.911,.351,7.617,.681,.702,.66)
}
