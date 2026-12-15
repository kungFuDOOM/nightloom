import { both, pi, mix, panel, ring, stroke, dark, ink, light, bronze, sidewalk } from './site.js'
import { bays } from '../fronts.js'
import { delivery, gate, planting, yardPatch } from './stock.js'
import { rng } from '../../batch.js'

// A row shares a pattern book of consoles and gables. The paint and
// occasional repairs follow each owner.
export function cornices(q, houses, book, metal, stone) {
  q.draw(125, b => {
    for (const { u, v, top, width, color, restored, peak } of houses) {
      const w = width - .06
      const tin = { color: restored ? stone : metal, kind: 'iron' }
      const reveal = { color: mix(metal, color, .28), kind: 'iron' }
      const face = { color: mix(stone, color, .34), kind: 'stone' }
      b.push(u, top, v, pi)
      b.box(0, .06, .055, w, .79, .32, face)
      b.box(0, .34, .23, w + .03, .21, .47, tin)
      b.box(0, -.32, .17, w, .14, .29, reveal)
      panel(b, 0, 0, .229, w - .52, .36, reveal)
      const count = book === 1 ? 6 : 4
      for (let i = 0; i < count; i++) {
        const x = (w - .64) * (i / (count-1) - .5)
        b.box(x, -.05, .29, i === 0 || i === count-1 ? .28 : .2, .61, .28, tin)
      }
      if (peak) {
        const r = w * (book === 2 ? .42 : .23)
        const rise = book === 1 ? .54 : .84
        b.tri([-r,.38,.24], [r,.38,.24], [0,.38+rise,.24], face)
        for (const s of both) {
          b.beam([s*(r+.13),.31,.23], [0,.39+rise,.23], .13, .42, tin, [0,0,1])
        }
      } else if (book !== 2) {
        for (const s of both) {
          b.box(s*(w/2-.33), .52, .07, .46, .23, .47, tin)
        }
      }
      b.pop()
    }
  })
  q.draw(65, b => {
    for (const { u, v, top, width, color, peak, restored } of houses) {
      const w = width - .06, mid = mix(metal, stone, restored ? .36 : .64)
      b.push(u, top, v, pi)
      const count = book === 1 ? 6 : 4
      for (let i = 0; i < count; i++) {
        const x = (w - .64) * (i / (count - 1) - .5)
        panel(b,x,.1,.443,.17,.065,stone)
        panel(b,x,-.19,.443,.13,.09,mid)
        b.box(x,.195,.384,.31,.095,.17,mid)
        if (i + 1 < count) {
          const bay = (w - .64) / (count - 1), off = x + bay / 2
          panel(b, off, .012, .247, bay-.48, .246, mid)
          panel(b, off, .012, .259, bay-.58, .18, color)
          if (book === 0 || book === 2) {
            for (const s of both) stroke(b,off,0,off+s*(bay-.76)*.42,.057,.274,.045,mid)
            panel(b, off, .01, .279, .11, .11, metal)
          }
        }
      }
      const n = Math.floor(w * 3.75)
      for (let j = 0; j < n; j++) panel(b, (j+.5-n/2)*w/n, .291, .48,.116,.09,mid)
      if (peak && book !== 1) {
        ring(b, 0, .633, .26, .214, mid, .054, 9)
        ring(b, 0, .633, .27, .152, metal, 0, 9)
        panel(b, 0, .64, .284, .19, .04, mid)
      }
      b.pop()
    }
  })
}

// A bowed wash line in the lee of the long row. The cloth gets its own
// silhouette and a darker hem so it holds up against bright window glass.
function washing(b, seed, span, start, end) {
  const rand = rng(seed)
  const sag = .3 + .055 * span
  const line = t => start + t*(end-start) - sag * 4 * t * (1-t)
  const pos = t => (t-.5) * span
  for (let i = 0; i < 7; i++) {
    const t = i / 7, u = (i+1) / 7
    b.beam([pos(t),line(t),0], [pos(u),line(u),0], .025, .025, dark)
  }
  for (const s of both) {
    const x=s*(span/2-.15), y=s<0?start:end
    b.box(x,y-.151,0,.33,.413,.071,dark)
    b.rod([x,y,-.08],[x,y,.069],.12,bronze,6)
  }
  const canvas = [0xe5c5ab,0xd8b593,0x587791,0x995260,0xf4d7be,0x516783,0xb3735e]
  let l = .64
  while (l < span - 1.2) {
    const w = Math.min(.56 + rand() * .72, span - .4 - l)
    const h = .71 + rand() * .78
    const shift = .055 + rand() * .18
    const color = canvas[Math.floor(rand() * canvas.length)]
    const shirt = rand() < .42 && w < 1
    const a = l - span/2, y = line(l / span), d = line((l+w)/span)
    const cloth = { color, kind: 'cloth' }
    const fold = { color: mix(color,0x574c67,.24), kind:'cloth' }
    const tip = [a+w*.63+.04, (y+d)/2-h+.037, shift*.66]
    const middle = [a+w*.64, line((l+w*.64)/span)-.058, 0]
    const toe = [a-.035, y-h, shift], hem = [a+w-.14, d-h*.97, shift*1.36]
    b.quad(toe,tip,middle,[a,y,0],cloth)
    b.quad(tip,hem,[a+w,d,0],middle,fold)
    if (shirt) {
      b.quad([a-.18,y-.35,.075], [a+.08,y-.29,.062], [a+.03,y,0], [a-.11,y-.07,.02], cloth)
      b.quad([a+w-.05,d-.28,.09], [a+w+.16,d-.35,.13], [a+w+.1,d-.06,.02], [a+w-.02,d,0], fold)
    } else if (rand() < .65) {
      for (const dy of [.08,.16]) b.quad(
        [toe[0],toe[1]+dy,toe[2]-.009], [tip[0],tip[1]+dy,tip[2]+.01],
        [tip[0],tip[1]+dy+.04,tip[2]+.015], [toe[0],toe[1]+dy+.04,toe[2]-.014], fold)
    }
    for (const t of [.08,.92]) {
      const u = line((l+w*t)/span)
      panel(b,a+w*t,u,.019,.035,.12,0xd9a570)
    }
    l += w + .13 + rand() * .53
  }
}

function bundles(b, x, y, z, h, flip, rand) {
  const w = flip ? .42 : .58, d = flip ? .58 : .42
  const paper = { color: rand() < .5 ? 0xd8c9ae : 0xaaa8a4, kind: 'paper' }
  b.box(x,y+h/2,z,w,h,d,paper)
  for (const s of both) b.box(x+s*w*.27, y+h/2,z,.018,h+.012,d+.015,0x8a6957)
  panel(b,x,y+h*.29,z+d*.5+.011,w*.92,.015,0x6b5e64)
  const top = y + h + .004
  const stripe = (a,c,w,d,col) => b.quad([a-w/2,top,c+d/2], [a+w/2,top,c+d/2],
    [a+w/2,top,c-d/2], [a-w/2,top,c-d/2], col)
  stripe(x,z-d*.31,w*.86,d*.135,0x6c5f65)
  stripe(x-w*.19,z+d*.1,w*.41,d*.41,0x8a7b72)
  for (let i = 0; i < 4; ++i) stripe(x+w*.23,z+i*d*.1,w*.31,.013,0x665e69)
}

function dispatch(b, seed, code) {
  const rand = rng(seed)
  // Papers tied up for collection and a dolly with rubbed red enamel.
  for (let i = -1; i <= 1; i++) {
    for (const z of [.39,1]) {
      const n = 1 + Math.floor(rand() * 3)
      for (let j = 0; j < n; j++) {
        bundles(b,i*.67+rand()*.03,.14+j*.25,z,.25,j%2,rand)
      }
    }
  }
  const parked = code%2===0 ? 1.792 : -1.792
  const paint = [0x994543,0x6a7765,0x3e5269,0xbd8846][code]
  for (const s of both) {
    const x = parked+s*.19
    b.beam([x,.13,.83],[x,1.1,.42],.048,.053,paint)
    b.rod([x-.045,.119,.74],[x+.045,.119,.74],.117,dark,7)
  }
  b.box(parked,1.1,.42,.45,.059,.068,ink)
  b.box(parked,.44,.707,.392,.055,.065,paint)
  b.box(parked,.791,.551,.392,.055,.065,paint)
  b.box(parked,.06,1.02,.51,.079,.42,paint)
}

function boxes(b, seed, code) {
  const rand = rng(seed)
  for (const s of both) b.box(s*1.64,.34,.965,.096,.65,.079,0x695249)
  planting(b,code,rand)
  yardPatch(b,code,rand)
  // A clay pot still upside down, last season's paint on the drain.
  b.rod([-2.31,0,.41],[-2.31,.41,.41],.24,0x924c40,8,.17)
  b.rod([-2.31,0,.41],[-2.31,.083,.41],.258,0xaf644c,8)
  b.rod([-2.31,.412,.41],[-2.31,.417,.41],.052,ink,6)
}

// Set back off a service street. The platform and light are present even
// when the small debris, paper and winter pots are culled.
export function markYard(q, x, v, half, sign = 1) {
  let level = sidewalk+6.521
  const [ax, az] = q.point(x,v)
  for (const m of q.p.masses) {
    if (!m.ground) continue
    const f = q.side(m,0,sign)
    if (!f) continue
    const u = (ax-f.x)*f.nz - (az-f.z)*f.nx
    const dz = (ax-f.x)*f.nx + (az-f.z)*f.nz
    if (Math.abs(dz) > .001 || Math.abs(u) > f.width/2+half) continue
    f.pressYard = true
    if (Math.abs(u)<f.width/2) {
      const grid = bays(f)
      if (grid.rows>1) level = grid.y0+grid.h+.18
    }
    if (half) {
      f.shopBlocks ??= []
      f.shopBlocks.push([u-half,u+half])
    }
  }
  return level
}

export function alley(q, x, v, far, seed, use = 'garden') {
  const start = markYard(q,x,v,3.18)
  const end = markYard(q,x+.68,far,0,-1)
  const code = Math.floor(rng(seed^0x26892)()*4)
  const papers = use === 'paper'
  const stock = use === 'storage'
  const span = far - v
  if (!papers && !stock && span < 13) {
    q.draw(88, b => {
      b.push(x+.68, 0, (v+far)/2, -pi/2)
      washing(b,seed,span,start,end)
      b.pop()
    })
  }
  const radius = stock ? 1.99 : papers ? .993 : 1.82
  const height = stock ? 1.02 : papers ? .66 : .74
  const depth = papers ? 1.243 : 1.037
  q.contact(x,v+depth*.55,radius*1.599,depth*1.09,.697)
  q.solid(x, sidewalk+height/2, v+depth/2, radius*2, height, depth, { roof:false, grip:false })
  q.draw(99, b => {
    b.push(x,sidewalk,v)
    const archColor = papers ? 0x5e707c : [0x834c42,0x59625f,0x865441,0x635065][code]
    if (stock || papers) {
      b.box(0,1.72,.051,5.4,3.46,.124,dark)
      panel(b,0,1.7,.14,5.1,3.37,archColor)
      if (papers && code>=2) {
        b.box(0,1.682,.183,.107,3.42,.063,dark)
        for(const s of both) {
          const u=s*1.23
          panel(b,u,2.378,.19,2.09,1.449,ink)
          for (let j=0;j<3;j++) {
            for (const t of both) {
              const color = j===code%3 && t===s ? 0x82665d : 0x414459
              panel(b,u+(j-1)*.656,2.383+t*.344,.217,.601,.611,{color,kind:'glass'})
            }
          }
          b.box(.184*s,1.46,.211,.088,.294,.118,bronze)
          panel(b,u,.387,.196,2.133,.696,0x53474c)
        }
      } else {
        for (let i = 0; i < 14; ++i) panel(b,0,.22*i+.16,.173,5.08,.039,dark)
      }
      for (const s of both) b.box(2.64*s,1.65,.19,.17,3.3,.21,dark)
      b.box(0,3.56,.27,5.85,.32,.58,{ color:0x5d605e, kind:'zinc' })
      b.box(0,3.79,.73,6.1,.11,1.58,dark)
      b.box(0,3.65,1.44,6.12,.23,.15,archColor)
      for (const s of both) b.beam([s*2.4,4.64,0],[s*2.4,3.86,1.42],.057,.069,dark)
      if (stock) delivery(b,seed,code,false)
      if (papers) b.box(0,.07,.71,2.185,.14,1.36,0x6e5045)
    } else {
      b.box(0,.311,.5,3.62,.61,.96,{color:0x936b50,kind:'wood'})
      b.box(0,.615,.5,3.7,.09,1.04,0x6c5349)
      b.box(0,.666,.5,3.5,.045,.88,0x473835)
      b.box(0,1.03,.056,5.66,2.1,.19,{color:0x806553,kind:'wood'})
      for (let j = -9; j <= 9; ++j) panel(b,j*.285,1.04,.163,.017,2.06,0x523d42)
      b.box(0,2.11,.11,5.84,.12,.32,bronze)
      for (const s of both) b.box(s*2.76,1.12,.16,.16,2.28,.22,0x694d42)
    }
    b.box(-1.5,3.533,.198,.117,.185,.498,dark)
    b.box(-1.5,3.45,.44,.62,.071,.28,dark)
    b.box(-1.5,3.379,.44,.44,.074,.15,light)
    b.pop()
  })
  q.draw(59, b => {
    b.push(x,sidewalk,v)
    const rand = rng(seed)
    if (stock || papers) gate(b,code,seed,papers)
    if (papers) dispatch(b,seed,code)
    else if (!stock) boxes(b,seed,code)
    else delivery(b,seed,code,true)
    for (let j = 0; j < 36; j++) {
      const x = 5.9*(rand()-.5), z = 2.6*rand()+.12, r = .046+rand()*.077
      const paint = j%5 ? (j%3 ? 0xb26039 : 0x853e37) : 0xd49048
      const a = [x+.35*r,.037+rand()*.035,z+.85*r], c=[x,.024,z-r*.62]
      b.tri(c,[x-r,.02,z+r*.11],a,paint)
      b.tri(c,a,[x+r*.86,.024,z-.37*r],mix(paint,0x582c2f,.323))
    }
    b.pop()
  })
}
