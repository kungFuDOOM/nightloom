import {
  doors, seats, fanUV, logoUV, roofUV, sideUV, cabUV, doorUV, screenUV,
  numberUV, signUV, ventUV, grilleUV
} from './paint.js'

import { platformSide, vestibules } from './doors.js'

export { pitch } from './route.js'

const zinc = color => ({ color, kind:'zinc' })
const iron = color => ({ color, kind:'iron' })
const light = (color, glow) => ({ color, kind:'light', glow })
const charcoal = iron(0x333044)
const spring = iron(0x41364a)
const satin = zinc(0xbfb6bc)
const mapped = zinc(0xffffff)
const aluminium = iron(0xe8dfe6)
const guard = iron(0xd5d0da)
const edge = zinc(0xd6c3c7)

function side(b, x, y, z, width, height, style, uv) {
  const l = x - .5 * width, r = l + width, t = y + height
  b.quad([l,y,z],[r,y,z],[r,t,z],[l,t,z],style,uv)
}

function trucks(b,detail) {
  b.box(0,.73,0,18.15,.18,2.77,charcoal)
  b.box(0,.49,0,8.44,.42,2.1,iron(0x29253a))
  for (const x of [-6.25,6.25]) {
    b.box(x,.63,0,3.89,.32,1.86,iron(0x252437))
    for (const s of [-1,1]) {
      const wheel = x+s*1.08
      b.rod([wheel,.39,-.76],[wheel,.39,.76],.103,spring,7,.103,false)
    }
  }
  for (const yaw of [0,Math.PI]) {
    detail.push(0,0,0,yaw)
    runningGear(detail)
    detail.pop()
  }
}

function runningGear(b) {
  for (const x of [-3.4,-1.28,.3,2.55]) {
    b.box(x,.495,1.03,1.48,.435,.35,iron(0x39384f))
    side(b,x,.61,1.217,1.45,.019,0x716279)
    side(b,x+.49,.49,1.23,.115,.075,0x997357)
  }
  for (const x of [-6.25,6.25]) {
    b.box(x,.508,1,3.29,.264,.26,iron(0x453950))
    for (const s of [-1,1]) {
      const wheel = x + s*1.08
      b.rod([wheel,.39,.65],[wheel,.39,.875],.39,charcoal,14)
      b.box(wheel,.394,1.098,.42,.389,.284,spring)
      b.rod([wheel,.39,1.244],[wheel,.39,1.284],.116,0x574c5f,9)
      b.box(wheel-s*.46,.48,1.15,.29,.19,.07,iron(0x201e30))
      for (let n=0;n<3;n++) side(b,wheel-s*.46,.398+.066*n,1.195,.28,.035,0x655b6e)
    }
    b.box(x,.464,1.07,.58,.372,.526,iron(0x2a283c))
    side(b,x,.5,1.34,.5,.035,0x5e566f)
  }
}

// Section of the rolled steel roof. The side tapers in below the sill.
const profile = [
  [-1.4,.75], [-1.515,.8], [-1.515,3.3], [-1.467,3.372],
  [-1.32,3.493], [-1.04,3.566], [-.56,3.588], [0,3.595],
  [.56,3.588], [1.04,3.566], [1.32,3.493], [1.467,3.372], [1.515,3.3],
  [1.515,.8], [1.4,.75]
]
// The round-backed roof sits just below the walking plane. Two shallow
// wells let the fan guards sit flush with it, including during a run.
const panels = [-9,-8.37,-8.26,-4.7,-4.59,4.59,4.7,8.26,8.37,9]
function shell(b, print, glass, image, line, index, stops, detail) {
  const l = -9, r = 9
  const at = (x, i) => {
    const [z,h] = profile[i]
    const well = Math.abs(Math.abs(x)-6.48) < 1.79
    return [x,well ? Math.min(h,3.452) : h,z]
  }
  const roofMark = (x,i) => {
    const u = .5 + profile[i][0] / 3.03
    const v = .5 + x / 18
    return [
      roofUV[0][0] + u * (roofUV[1][0] - roofUV[0][0]),
      roofUV[0][1] + v * (roofUV[2][1] - roofUV[0][1])
    ]
  }
  for (let n = 0; n < 14; n++) {
    if (n === 1 || n === 12) {
      const yaw = n === 1 ? Math.PI : 0
      print.push(0,0,0,yaw)
      glass.push(0,0,0,yaw)
      const moves=stops && (line===0 ? n===12 : n===1)
      const direction=line ? -1 : 1
      if(moves) {
        platformSide(print,image)
        detail.push(0,0,0,yaw)
        vestibules(glass,detail,image,direction)
        detail.pop()
      } else {
        side(print,0,.8,1.515,18,2.5,mapped,sideUV(image))
        side(glass,0,1.23,1.484,17.68,1.8,[image,direction,0],
          [[-8.84,1.23],[8.84,1.23],[8.84,3.03],[-8.84,3.03]])
      }
      side(print,0,3.015,1.553,1,.216,light(0xffffff,1.14),signUV(line))
      for(const x of [-4.6,4.6]) side(print,x,3.008,1.553,.686,.204,light(0xffffff,.76),numberUV(line,index))
      print.pop()
      glass.pop()
    } else if (n >= 2 && n < 12) {
      for (let j = 1; j < panels.length; j++) {
        const a = panels[j-1], c = panels[j]
        print.quad(at(a,n),at(a,n+1),at(c,n+1),at(c,n),aluminium,[
          roofMark(a,n), roofMark(a,n+1), roofMark(c,n+1), roofMark(c,n)
        ])
      }
    } else b.quad(at(l,n),at(l,n+1),at(r,n+1),at(r,n),iron(0x555265))
  }
  for (const s of [-1,1]) {
    b.box(0,.813,s*1.493,18,.085,.081,spring)
    b.box(0,3.29,s*1.514,18,.041,.047,edge)
    b.box(0,3.235,s*1.521,18,.027,.032,0x33283c)
    b.box(0,3.457,s*1.356,18,.047,.045,edge)
  }
  for (const yaw of [0,Math.PI]) {
    detail.push(0,0,0,yaw)
    for (const x of doors) {
      detail.box(x,3.195,1.55,1.77,.046,.106,zinc(0x9b8b97))
      detail.box(x,.861,1.534,1.8,.029,.08,edge)
      for (const s of [-1,1]) detail.box(x+.863*s,2,1.518,.026,2.335,.042,iron(0x262135))
    }
    for (const x of seats) {
      detail.box(x,2.425,1.527,2.164,.028,.046,zinc(0x60566a))
      side(detail,x+.18,2.427,1.552,.92,.015,light(0xdecadd,.7))
      side(detail,x,1.748,1.537,2.004,.017,edge)
      detail.box(x,3.11,1.526,x === 0 ? 1.031 : .714,.231,.038,spring)
      for (const s of [-1,1]) {
        const lip = x + 1.098*s
        detail.quad([lip,1.845,1.534],[lip,2.865,1.534],[lip+s*.024,2.831,1.516],[lip+s*.024,1.874,1.516],s>0?satin:zinc(0x968895))
      }
    }
    detail.pop()
  }

  for (const s of [-1,1]) {
    for (let i = 0; i < profile.length; i++) {
      const j = (i+1)%profile.length
      const hem = k => [s*9.109, 2.17+(profile[k][1]-2.17)*.975, profile[k][0]*.938]
      const a = at(9*s,i), d = at(9*s,j), p = hem(i), q = hem(j)
      b.quad(...(s < 0 ? [a,p,q,d] : [d,q,p,a]),zinc(0xb3a6ae))
      b.tri([s*9.109,2.17,0],s>0?p:q,s>0?q:p,iron(0x797584))
    }
  }
}

function cooling(b, print, image, detail) {
  for (const s of [-1,1]) {
    const x = s*6.48
    b.box(x,3.47,0,3.57,.078,2.146,iron(0x4f4a61))
    b.box(x,3.529,0,3.37,.053,1.965,zinc(0x978d97))
    for (const dz of [-1,1]) {
      detail.box(x,3.566,dz*.922,3.34,.033,.08,edge)
      detail.box(x,3.529,dz*.995,3.06,.045,.026,iron(0x4e485c))
      for (let i = 0; i < 11; i++) side(detail,x-1.45+i*.29,3.509,1.018*dz,.018,.044,0x9b8c98)
    }
    for (const dx of [-.734,.734]) {
      const cx = x + dx
      const y = 3.6, r = .688
      b.box(cx,3.566,0,1.401,.032,1.401,iron(0x554f65))
      print.quad([cx-r,y,r],[cx+r,y,r],[cx+r,y,-r],[cx-r,y,-r],guard,fanUV)
    }
    for (const dx of [-1.605,1.605]) detail.box(x+dx,3.564,0,.045,.027,1.776,edge)
  }
  const x = image%2 ? 2.94 : -2.94
  const placard = x > 0 ? -3 : 3
  detail.box(placard,3.585,.39,.753,.038,.5,iron(0x5a5168))
  print.quad([placard-.361,3.613,.619],[placard-.361,3.613,.16],[placard+.361,3.613,.16],[placard+.361,3.613,.619],mapped,grilleUV)
  detail.box(x,3.579,-.22,.82,.043,.65,zinc(0x827987))
  detail.box(x,3.601,-.22,.76,.018,.57,iron(0x393446))
  for (let n = 0; n < 8; n++) detail.box(x-.312+n*.089,3.615,-.22,.036,.016,.52,zinc(0xa2959f))
  for (const k of [-4.25,.05,4.25]) {
    for (let n=2;n<12;n++) {
      const [u,y] = profile[n], [v,h] = profile[n+1]
      detail.quad([k-.037,y+.014,u],[k-.037,h+.014,v],[k+.037,h+.014,v],[k+.037,y+.014,u],satin)
    }
  }
}

function coupler(b,fine) {
  b.box(0,.569,.07,.469,.19,.242,charcoal)
  b.box(0,.839,.047,2.8,.104,.19,spring)
  b.box(0,.851,.142,2.8,.02,.021,satin)
  b.box(0,1.88,.046,.86,1.966,.113,iron(0x434252))
  side(b,0,1.656,.111,.55,1.093,light(0x72a091,.58))
  b.box(0,2.05,.125,1.023,2.244,.117,charcoal)
  b.box(0,3.16,.084,1.104,.068,.214,spring)
  // Flexible cover across the gangway. The impression from above stays
  // dark while the walking surface continues across the joint.
  b.box(0,3.43,.078,1.06,.203,.226,charcoal)
  for (const z of [.046,.124]) fine.box(0,3.539,z,1.066,.034,.031,spring)
  for (const s of [-1,1]) {
    fine.box(s*.505,2.068,.163,.066,2.114,.062,spring)
    for (const y of [1.244,1.47,1.702]) fine.beam([s*1.38,y+.035,.023],[s*1.32,y,.194],.031,.035,iron(0x584958))
    fine.box(s*1.326,1.66,.109,.035,1.33,.049,zinc(0x8d8798))
  }
  for (const x of [-1.06,1.06]) {
    side(fine,x,1.78,.02,.475,.89,iron(0x3e4755))
    fine.box(x,1.766,.083,.536,.042,.12,satin)
    fine.box(x,1.28,.071,.036,.513,.075,charcoal)
    fine.box(x,3.073,.029,.168,.1,.059,light(0xffd8b1,.78))
  }
}

function bevel(b, cx, cy, z, w, h, r, material) {
  const pts = [[-w/2+r,-h/2],[w/2-r,-h/2],[w/2,-h/2+r],[w/2,h/2-r],[w/2-r,h/2],[-w/2+r,h/2],[-w/2,h/2-r],[-w/2,-h/2+r]]
  for (let n = 0; n < 8; n++) {
    const p = pts[n], q = pts[(n+1)%8]
    b.tri([cx,cy,z],[cx+p[0],cy+p[1],z],[cx+q[0],cy+q[1],z],material)
  }
}

function cab(b,print,leading,line,index) {
  side(print,0,.882,.023,2.78,2.419,mapped,cabUV)
  b.box(0,1.958,.066,.949,2.237,.101,iron(0x1b1928))
  b.box(0,1.956,.122,.846,2.211,.038,zinc(0x817782))
  side(print,0,.866,.146,.83,2.182,mapped,doorUV)
  bevel(b,0,2.31,.158,.638,1.149,.052,spring)
  side(print,0,1.78,.168,.556,1.061,light(0xffffff,1),screenUV(2))
  b.box(.235,1.556,.16,.192,.039,.066,edge)
  b.box(0,.833,.081,2.822,.13,.21,spring)
  b.box(0,.871,.194,2.828,.03,.04,satin)
  b.box(0,.622,.071,.44,.319,.342,charcoal)
  b.box(0,.535,.185,.391,.145,.163,iron(0x604650))
  b.box(0,.519,.27,.209,.068,.026,iron(0x332439))
  for (const s of [-1,1]) {
    const x = s*.912
    bevel(b,x,2.262,.052,.779,1.24,.075,zinc(0x737078))
    bevel(b,x,2.25,.063,.734,1.19,.051,spring)
    side(print,x,1.676,.077,.668,1.145,light(0xffffff,1.018),screenUV(leading&&s<0?1:0))
    b.box(x,1.626,.088,.749,.039,.092,satin)
    b.box(x,2.852,.089,.748,.015,.049,edge)
    b.box(x,1.56,.066,.55,.074,.037,iron(0x20202c))
    if (leading) {
      b.beam([x-.251,1.655,.111],[x+.071,2.315,.111],.023,.023,charcoal)
      b.beam([x-.008,2.002,.133],[x+.199,2.730,.133],.019,.029,spring)
      b.box(x-.251,1.657,.134,.059,.049,.031,edge)
    }
    b.box(s*1.307,1.021,.062,.072,.212,.081,light(0xffbf68,.91))
    b.rod([x,1.236,.023],[x,1.236,.123],.196,0x272434,16)
    b.rod([x,1.236,.125],[x,1.236,.147],.163,satin,16)
    b.rod([x,1.236,.149],[x,1.236,.187],.132,leading ? light(0xffefc9,2.46) : light(0xff3049,2.14),16)
    b.rod([1.207*s,3.082,.024],[1.207*s,3.082,.066],.102,satin,12)
    b.rod([1.207*s,3.082,.069],[1.207*s,3.082,.084],.077,leading? light(0xffb54f,1.36) : light(0xfc323c,1.43),12)
    for (const h of [1.014,1.856,2.774]) b.box(s*.407,h,.167,.04,.14,.049,satin)
    b.box(s*.46,1.216,.152,.029,.445,.042,edge)
    b.box(s*1.31,2.28,.08,.023,.744,.035,spring)
    b.beam([s*1.285,.966,.064],[s*.549,.901,.064],.016,.026,charcoal)
    b.beam([s*.45,.75,.083],[s*.622,.36,.1],.049,.059,charcoal)
    b.beam([s*.62,.36,.09],[s*.327,.49,.156],.041,.044,spring)
  }
  side(print,0,3.08,.065,.352,.352,light(0xffffff,1.15),logoUV(line))
  side(print,-.688,3.052,.071,.714,.16,light(0xffffff,1.34),signUV(line))
  side(print,.687,3.047,.079,.557,.165,light(0xffffff,.9),numberUV(line,index))
  side(print,-.556,1.226,.056,.141,.202,iron(0x79717e),ventUV)
}

export function coach(b, print, glass, image, line, index, last, stops, detail) {
  const direction = line ? -1 : 1
  trucks(b,detail)
  shell(b,print,glass,image,line,index,stops,detail)
  cooling(b,print,image,detail)
  for (const s of [-1,1]) {
    b.push(s*9.109,0,0,s*Math.PI*.5)
    print.push(s*9.109,0,0,s*Math.PI*.5)
    detail.push(s*9.109,0,0,s*Math.PI*.5)
    if ((index === 0 && s === direction) || (index === last && s !== direction)) cab(b,print,index===0,line,index)
    else coupler(b,detail)
    detail.pop()
    b.pop()
    print.pop()
  }
}

export function distantCoach(b, image, direction, index, last) {
  b.box(0,2.034,0,18.2,2.588,3.02,iron(0x888190))
  b.box(0,3.452,0,18.2,.261,2.75,iron(0x99919c))
  b.box(0,.573,0,16.036,.433,2.154,charcoal)
  for (const s of [-1,1]) {
    b.box(s*6.4,3.55,0,3.4,.16,1.891,iron(0x756c7e))
    for (const dx of [-.734,.734]) {
      const a = s*6.48 + dx
      b.quad([a-.56,3.69,.56],[a+.56,3.69,.56],[a+.56,3.69,-.56],[a-.56,3.69,-.56],iron(0x585160))
    }
    if ((index===0&&s===direction)||(index===last&&s!==direction)) {
      b.push(9.115*s,0,0,s*Math.PI/2)
      side(b,0,1.546,.088,2.68,1.692,iron(0x34344c))
      for (const x of [-.912,.912]) side(b,x,1.1,.159,.24,.251,light(index===0?0xffefc9:0xff3049,2.16))
      b.pop()
    }
  }
  for (const yaw of [0,Math.PI]) {
    b.push(0,0,0,yaw)
    if (image===1 || image===4) side(b,0,1.58,1.556,18,1.32,iron(image===1 ? 0x485766 : 0x783d52))
    const lamp = light(direction>0 ? 0xb1e3ae : 0xbfe1b1,.84)
    for (const x of seats) side(b,x,1.791,1.618,2.1,1.12,lamp)
    for (const x of doors) for (const dx of [-.4,.4]) side(b,x+dx,1.4,1.618,.5,1.5,lamp)
    for (const x of [-8.3,8.3]) side(b,x,1.4,1.618,.53,1.5,lamp)
    b.pop()
  }
}
