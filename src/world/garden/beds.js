import { rng } from '../batch.js'
import { pot, teal, earth, milk, straw, iron, brass, tube, wateringCan } from './pots.js'
import { keepsakes, tomato } from './keepsakes.js'

const Y = -2.55
const cedar = {kind:'wood',color:0xb86b51}
const shadow = {kind:'wood',color:0x58333a}
const rim = {kind:'wood',color:0xe49163}
const dirt = {kind:'sand',color:0x452731}
const rose = 0xff5f68, butter = 0xffc445, shell = 0xffe6d7

export function beds(ctx,b,plants) {
  const r = rng(44)
  const props = keepsakes(ctx,b)
  function bed(x,z,w,d,h=.52) {
    props.casing(x,z,w,d,h)
    b.push(x,0,z)
    b.box(0,.067,0,w-.086,.117,d-.086,shadow)
    b.box(0,h*.5,0,w-.11,h-.057,d-.11,dirt)
    for (const s of [-1,1]) {
      for (let k=0; k<3; k++) {
        const a = (h-.147)/3, cy = .097 + a*(k+.5)
        const board = k === 2 ? cedar : {kind:'wood',color:k===1 ? 0x974839 : 0x793a39}
        b.box(s*(w-.063)*.5,cy,0,.067,a-.004,d,board)
        b.box(0,cy,s*(d-.063)*.5,w-.14,a-.004,.067,board)
      }
      b.box(s*(w-.055)*.5,h-.027,0,.099,.057,d+.032,rim)
      b.box(0,h-.027,s*(d-.055)*.5,w-.148,.054,.099,rim)
      for (const u of [-1,1]) {
        const dx = s*(w-.087)*.5, dz = u*(d-.273)*.5
        b.box(dx,.097+h*.35,dz,.124,h*.75,.084,shadow)
        b.rod([dx,h,dz],[dx,h+.006,dz],.012,iron,6)
      }
    }
    for (let j=0; j<42; j++) {
      const px = (r()-.5)*(w-.21), pz = (r()-.5)*(d-.21)
      const k = r()*.035+.01
      b.tri([px-k,h-.027,pz],[px+k*.8,h-.027,pz+k*.71],[px+k,h-.013,pz-.6*k],j%3 ? 0x714138 : 0x9b664a)
    }
    b.pop()
    ctx.contact(x,Y,z,w*.83,d*.75,.56)
    ctx.box(x,Y+h*.5,z,w,h,d)
    return h-.037
  }

  // The line stands between herbs and greens that like its shade.
  const greens = ['rosemary','mint','chard','basil','iris','mint','chard','basil','rosemary']
  for (const [z,id] of [[3.09,0],[6.06,5],[-3.05,2]]) {
    const x = 26.42, y = bed(x,z,1.54,2.58)
    props.marker(x+.574,y,z-.944,1.51+r()*.23,id===0 ? 1 : id===5 ? 0 : 2)
    if (id!==2) props.marker(x+.601,y,z+.887,.86,id===0 ? 5 : 1)
    for (let j=0;j<4;j++) for (let k=0;k<3;k++) {
      const px = x+(k-1)*.43+r()*.085-.041, pz = z+(j-1.5)*.594+(r()-.5)*.063
      const herb = greens[j+id], len = (.307+r()*.114)*(herb==='iris' ? 1.61 : 1)
      plants.tuft(px,y,pz,len,herb)
      if (herb==='rosemary') plants.sprig(px,y,pz,len*1.5,'sage',0xb7acf5)
      if (herb==='mint') plants.sprig(px,y,pz,len*1.39)
    }
  }
  const y = bed(34.56,6.58,4.16,1.42)
  props.marker(32.71,y,6.998,-.53,4)
  // The opposite end of the lights is hooked to the ridge finial.
  b.rod([36.34,0,6.41],[36.34,3.374,6.41],.041,iron,8,.03)
  for (const h of [.55,.68,3.2,3.28,3.36]) {
    b.rod([36.34,h,6.41],[36.34,h+.033,6.41],.046,brass,9)
  }
  b.sphere(36.34,3.415,6.41,.055,.066,.055,brass,9,5)
  ctx.disc(36.34,Y+1.685,6.41,.055,3.37)
  ctx.light(35.13,Y+2.051,2.51,3.38,0xffac56,1.12)
  plants.vine([[36.34,y,6.41],[36.278,1.06,6.38],[36.408,1.434,6.54],[36.31,1.69,6.41],
    [36.309,1.832,6.304],[36.4,2.013,6.42],[36.27,2.233,6.492]],.133,'ivy')
  for (const [dx,dz,h,a] of [[-1.55,-.21,1.48,-1],[-1.23,.22,1.04,.53],[-.87,-.26,1.83,-.45],[-.43,.16,1.2,.32],[.05,-.22,1.48,-.32],[.91,-.24,1.12,.5],[1.42,.04,1.51,.69]]) {
    plants.sunflower(34.56+dx,y,6.58+dz,h,a)
  }
  for (let j=0;j<9;j++) {
    const x = 32.816+.443*j
    plants.tuft(x,y,6.22,.54,j<4 ? 'iris' : 'mint')
    plants.patch(x,y,6.9,.365+r()*.22,j<4 ? rose : j<7 ? shell : butter,10)
  }
  // The outermost boxes are short enough to see over from the stairs.
  const low = bed(34.52,9.22,3.66,.76,.33)
  for (let i=0;i<8;i++) {
    const x = 33.04+.425*i
    plants.tuft(x,low,9.19,.354,'grass')
    plants.sprig(x,low,9.31,.453,'fennel',i<3 ? 0xffdb9b : shell)
  }

  const crop = bed(34.48,-11.42,4.86,1.47)
  for (let j=0;j<8;j++) {
    const px = 34.48+(j-3.5)*.613
    plants.tuft(px,crop,-11.7,.63,j%3 ? 'chard' : 'canna',14)
    plants.patch(px,crop,-11.1,.476+r()*.25,j<4 ? rose : shell,11,'poppy')
  }
  const soil = bed(26.81,-10.15,2.46,1.47)
  props.marker(27.816,soil,-9.666,.8,3)
  vines(ctx,b,plants,soil)

  const largePot = (x,z,radius,color=earth) => {
    const h = pot(b,x,0,z,radius,color,true,14)
    ctx.contact(x,Y,z,1.47*radius,1.47*radius,.71)
    ctx.disc(x,Y+h*.56,z,radius,h*1.12)
    return h
  }
  for (const [x,z,a,c,kind] of [
    [32.45,-.31,.365,teal,'iris'],[33.02,-.21,.226,milk,'mint'],
    [36.17,-.24,.414,earth,'canna'],[36.82,.052,.283,teal,'basil'],
    [26.12,-1.26,.321,earth,'iris'],[26.68,-1.26,.237,straw,'rosemary'],
    [37.06,-4.21,.382,straw,'canna'],[37.1,-4.945,.261,earth,'mint']
  ]) {
    const h = largePot(x,z,a,c)
    plants.tuft(x,h,z,a*(kind==='canna' && x<37 ? 3.29 : 2.12),kind,22)
    if (kind==='mint' || kind==='rosemary') plants.sprig(x,h,z,a*3.13,'bells',rose,6)
  }
  const h = largePot(31.428,-1.246,.369,earth)
  plants.tuft(31.428,h,-1.246,.56,'mint')
  plants.vine([[31.43,h,-1.23],[31.66,1.24,-.93],[31.7,1.85,-.834],[31.768,2.31,-.79],
    [32.32,2.369,-.69],[32.64,2.273,-.626],[32.97,2.38,-.665],[33.337,2.392,-.71]],.224,'ivy',true)
  plants.vine([[31.59,1.19,-.931],[31.67,2.164,-1.031],[31.618,2.41,-1.31],[31.649,2.39,-2.014],
    [31.628,2.35,-2.74],[31.564,2.23,-2.881],[31.608,1.716,-2.872]],.207)
  plants.vine([[31.67,1.793,-.917],[31.74,2.37,-.75],[31.942,2.5,-.699],[32.477,2.731,-.690],
    [32.772,2.78,-.61],[32.891,2.63,-.57],[32.979,2.211,-.607],[33.052,1.958,-.571]],.18,'heart',true)
  wateringCan(b,27.531,0,5.846,1.309)
  ctx.contact(27.531,Y,5.846,.32,.32,.63)
  const hose = {kind:'paint',color:0x3c6f67}
  tube(b,[[31.37,.214,-7.011],[30.993,.054,-7.302],[30.414,.028,-7.711],
    [29.603,.028,-8.194],[29.261,.027,-8.678],[29.423,.026,-9.012],[29.956,.027,-8.81],
    [29.886,.027,-8.385],[29.37,.083,-8.371],[28.278,.042,-8.027],[27.822,.027,-8.241],
    [27.7,.031,-8.572]],.024,hose,60)
  b.rod([27.7,.031,-8.572],[27.66,.038,-8.74],.033,brass,8,.026)
  b.rod([31.32,.214,-6.88],[31.37,.214,-7.011],.036,brass,8)
  return props.finish()
}

function vines(ctx,b,plants,y) {
  const r = rng(789), bamboo = {kind:'wood',color:0xd5a356}
  const jute = {kind:'cloth',color:0xe6cd95}
  const leaf = {kind:'leaf',color:0x77954c}
  const z = -10.15
  const high = y+1.624
  b.rod([25.603,high,z],[28.056,high,z],.022,bamboo,6)
  for (const x of [25.97,26.808,27.615]) {
    for (const sign of [-1,1]) {
      b.rod([x,y-.028,z+sign*.403],[x+.027*sign,high+.18+r()*.099,z-.069*sign],.021,bamboo,7,.017)
      plants.tuft(x,y,z+sign*.381,.411,'mint',7)
    }
    for (let j=0;j<3;j++) {
      const dx = x-.034+j*.019
      b.rod([dx,high,z],[dx+.016,high-.002,z],.051,jute,8,.049,false)
    }
    b.rod([x,high-.035,z],[x+.092,high-.16,z-.024],.008,jute,4)
    const a = [[x,y,z+.39],[x+.15,y+.42,z+.211],[x-.109,y+.797,z+.17],
      [x+.105,y+1.071,z+.108],[x-.031,y+1.27,z-.12],[x+.064,y+1.548,z-.007]]
    const back = [[x,y,z-.39],[x-.112,y+.38,z-.21],[x+.027,y+.68,z-.17],
      [x-.031,y+1.036,z-.168],[x+.146,y+1.112,z-.114]]
    plants.vine(a,.334,'tomato')
    plants.vine(back,.327,'tomato')
    plants.tuft(x,y,z,.434,'basil',11)
    for (let k=0;k<4;k++) {
      const s = k%2 ? 1 : -1, bend = (r()-.5)*.467
      const v = (s>0 ? a : back)[k+1]
      const p = [x+bend,v[1]-.018-r()*.085,z+s*(.347+r()*.12)]
      plants.vine([v,p],.174,'tomato')
      for(let j=0;j<4;j++) {
        const px = p[0]+.066*Math.sin(j*1.848), py = p[1]-.071-j*.039, pz = p[2]+.064*Math.cos(j*1.848)
        b.rod(p,[px,py,pz],.004,leaf,3,.003,false)
        tomato(b,px,py,pz,.043+.019*r(),j+Math.floor(16*r()))
      }
    }
  }
  ctx.box(26.81,Y+1.3,z,1.79,1.61,.307)
}
