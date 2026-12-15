import { site, mix, art, levels } from './site.js'
import { alley, cornices, markYard } from './lanes.js'
import { flue, mansard, lights } from './ridges.js'
import { barrel, entry, loggia } from './courts.js'

// Warm masonry, the adjacent older stock, stone, metal, and the pale
// apartment brick. Keep a street together even when the building ages vary.
export const palettes = {
  oak:    [0x96594b,0x704347,0xd49c75,0x414a52,0xc9916b],
  currant:[0x863e4b,0x604153,0xd8ab8d,0x496d72,0xb46b61],
  print:  [0x985044,0x773836,0xe0b289,0x326264,0xc48861],
  lilac:  [0x876674,0x664d5f,0xdabab2,0x4d5065,0xba8583],
  cane:   [0xbf8457,0x8d5346,0xe6c193,0x64514d,0xd5a871],
  bay:    [0x9f7055,0x63434b,0xcdb294,0x43636a,0xa6927a],
  bottle: [0x947161,0x634449,0xd8a77c,0x416c62,0xc09f7c],
  apricot:[0xb96351,0x8c4a3d,0xd6a97e,0x485662,0xd7875c],
  dusk:   [0x7f5363,0x5f4253,0xc29995,0x45546d,0x9f7978]
}

function housing(q, p, palette, n, v, rear, pitch, floors, book) {
  const [brick, faded, stone, trim, pale] = palette
  const homes = []
  const raised = (p.seed >>> 2) % n
  for (let i = 0; i < n; i++) {
    const restored = p.random() < .13, terminal = i === 0 || i+1 === n
    const tint = restored ? pale : mix(brick,faded,p.random()*.71)
    const color = mix(tint,stone,p.random()*.19)
    const peak = (book === 3 && i%2 === 0) || (book < 3 && (i === raised || book === 1 && terminal))
    const top = -15.25 + 3.25*(floors + (i===raised ? 1 : 0)) + .16*p.random()
    const home = q.build(pitch*i,v,pitch*(i+1),rear,top,'home',color,{accent:trim})
    q.side(home).cols = 3
    q.side(home,0,1).cols = 3
    homes.push({ u:(i+.5)*pitch, v, width:pitch, top, color, peak, restored })
  }
  cornices(q,homes,book,trim,stone)
}

// Tight rows share a continuous street wall. Walk in from the next street
// through a slot between the old corner mill and a taller apartment house.
export function row(turn, name, height, plan = 0) {
  return p => {
    const q = site(p,turn), { w,d,build } = q
    const palette = palettes[name], [brick, faded, stone, trim, pale] = palette
    const n = [7,5,4,7,5,4][plan], pitch = w/7
    const rear = [23,25,21,22,24,23][plan], alleyWidth = [6,7,8,10,9,7][plan]
    const v = 1.42 + p.random()*.86
    const floors = [4,5,6,5,6,5][plan]
    housing(q,p,palette,n,v,rear,pitch,floors,(p.seed>>>5)%4)
    if (n < 7) {
      const corner = n === 4
      const top = plan >= 4 ? height : Math.max(10, height*.52)
      const m = build(pitch*n,.15,w,rear,top,corner?'arc':'stack',corner?pale:brick,{accent:trim})
      if (plan === 5) mansard(q,m,pitch*n,.15,w,rear,5.36,true)
    }
    const far = rear + alleyWidth
    const seam = [28,19,33,22,29,22][plan]
    const leftTop = plan === 2 || plan === 3 ? height : height*.55
    const rightTop = plan < 2 ? height : Math.max(11,height*.41)
    const a = build(0,far,seam,d,leftTop,plan===3?'suite':'mill',plan===2?pale:faded,{accent:trim})
    if (plan === 2) flue(q,a,4,far+5,13.2,faded)
    if (plan === 3) mansard(q,a,0,far,seam,d,4.83)
    const l = seam + (plan%2 ? 5.62 : 0)
    if (plan === 4) {
      build(l,far,w,far+10,rightTop,'mill',brick)
      build(l,far+10,w,d,rightTop-4.1,'home',pale)
    } else {
      const h = build(l,far,w,d,rightTop,plan===0?'suite':'stack',plan===0?pale:brick,{accent:trim})
      if (plan===0 && height>36) mansard(q,h,l,far,w,d,4.62)
    }
    alley(q,pitch*1.45,rear,far,p.seed)
    if (plan === 3) alley(q,w-8,rear,far,p.seed+901,'storage')
  }
}

export function printYard(turn, name, height, plan = 0) {
  return p => {
    const q = site(p,turn), { w,d,build } = q
    const [brick, faded, stone, accent, pale] = palettes[name]
    const seam = [30,23,33,23][plan], end = [29,25,21,33][plan]
    const row = plan === 2
    if (row) housing(q,p,palettes[name],4,1.63,end,seam/4,6,3)
    else {
      const m = build(0,0,seam,end,height*.53,'mill',brick,{accent})
      if (plan !== 3) lights(q,m,1,1,seam-1,end-1,3)
      else flue(q,m,seam*.4,end-4,27.62,faded)
    }
    const a = seam+(row?0:5.1)
    if (plan===3) {
      const mill = build(a,0,w,end,height,'mill',faded,{accent})
      lights(q,mill,a+.86,.89,w-.83,end-.92,4)
    } else {
      const low = height*.77
      build(a,0,w,end,low,'mill',row?faded:pale,{accent,roof:false})
      const high = build(a+1.3,2,w-1.32,end-2.1,height,'mill',row?faded:pale,{accent,base:low})
      if (!row) flue(q,high,a+4.24,end-5,13.85,brick)
    }
    const back = end+7.3
    const edge = plan===2 ? w*.622 : w*.41
    const garage = build(0,back,edge,d,height*.39,'mill',faded,{accent})
    const annex = build(edge+(plan%2 ? 0:4.2),back,w,d,height*(row ? .84 : .28),'mill',row?pale:brick,{accent})
    if (plan===3) flue(q,garage,4,back+4,22.36,brick)
    if (row) lights(q,annex,edge+5.1,back+.83,w-.87,d-.84,3)
    alley(q,13,end,back,p.seed,'paper')
    if (plan===0 || row) alley(q,w-9,end,back,p.seed+1,'storage')
  }
}

// The central slab and wings are one building, sharing a bond, sash
// paint and storey height across the light court.
export function court(turn, name, height, plan, residence) {
  return p => {
    const q = site(p,turn), { w,d,build } = q
    const [brick, faded, stone, accent, pale] = palettes[name]
    const wing = [17,21,19,15][plan]
    const end = plan===0 ? w-17 : w-19
    const mid = [24,23,29,30][plan]
    const family = {accent, familySeed:p.seed}
    const tone = plan===1 ? brick : pale, type = plan===1 ? 'stack' : 'suite'
    const a = build(0,0,wing,mid,height,type,tone,family)
    const floor = levels(a)
    const b = build(end,0,w,mid,floor(plan===3 ? height : height*.89),type,tone,family)
    const bridge = plan===2 ? mid+14 : d
    build(0,mid,w,bridge,floor(height*.62),type,tone,family)
    if (plan === 0 || plan === 3) {
      mansard(q,a,0,0,wing,mid,5.12,true)
      mansard(q,b,end,0,w,mid,5.12,true)
    }
    if (plan === 0 || plan === 2) loggia(q,wing,end,8,floor(Math.min(14,height*.29))-.72,tone,accent,true)
    if (plan === 2) {
      const back = bridge+4.64
      build(0,back,32,d,14,'mill',brick)
      build(32,back,w,d,22,'stack',faded)
    }
    markYard(q,(wing+end)*.5,mid,(end-wing)*.5,-1)
    entry(q,(wing+end)*.5,mid,end-wing,stone,accent,residence)
  }
}

export function hotel(turn, name, height, plan = 0) {
  return p => {
    const q = site(p,turn), { w,d,build } = q
    const [brick, faded, stone, accent, pale] = palettes[name]
    const seam = [26,32,23,26][plan], end = [27,25,28,32][plan]
    const plaster = plan===1 || plan===3 ? brick:pale
    const type = plan===2 ? 'deco':'suite'
    const main = build(0,0,seam,end,height,type,plaster,{accent})
    mansard(q,main,0,0,seam,end,plan===3?9.32:6.89,plan===1 || plan===2)
    if (plan===1) {
      build(seam,0,w,end,levels(main)(height*.68),'suite',plaster,{accent,familySeed:main.familySeed})
    } else if (plan===2) {
      const back = build(seam+5.25,.18,w,end,height*.59,'arc',brick,{accent,round:5.63})
      back.kind = 'brick'
    } else {
      const l = seam+5
      const n = 3
      // A short run preserved while the end lot was redeveloped.
      for (let i = 0; i < n; i++) build(l+(w-l)*i/n,1.8,l+(w-l)*(i+1)/n,end,
        i===1 ? 7.55:4.27,'home',i===0?brick:faded,{accent})
    }
    const far = end + 6.63
    const offset = [22,38,18,32][plan]
    build(0,far,offset,d,height*.387,'mill',faded,{accent})
    build(offset+(plan===1?0:4.16),far,w,d,height*.647,plan===0?'arc':'stack',plan===3?pale:brick,{accent})
    alley(q,seam*.5,end,far,p.seed,plan===1?'storage':'garden')
  }
}

export function hall(turn, name, height, plan = 0) {
  return p => {
    const q = site(p,turn), { w,d,build } = q
    const [brick, faded, stone, accent, pale] = palettes[name]
    const edge = [32,36,29,34][plan], end = [31,27,36,24][plan]
    const hall = build(0,0,edge,end,height*.34,'arc',plan===0?pale:brick,{accent})
    barrel(q,hall,0,edge,0,end,edge*.172)
    const a = edge + (plan%2 ? 0 : 4.87)
    const wing = build(a,0,w,end,height,'suite',pale,{accent})
    if (plan===2 || plan===1) mansard(q,wing,a,0,w,end,5.72,plan===2)
    const far = end+6.9
    const seam = [24,29,37,19][plan]
    const shop = build(0,far,seam,d,height*.51,plan===2?'stack':'mill',faded,{accent})
    if (plan===1) flue(q,shop,5,far+5,18.4,brick)
    build(seam,far,w,d,height*.26,'home',brick,{accent})
    alley(q,edge*.58,end,far,p.seed,plan%2?'paper':'storage')
  }
}

export function parkWall(turn, name, height, which) {
  return p => {
    const q = site(p,turn), { w,d,build } = q
    const [brick, faded, stone, accent, pale] = palettes[name]
    const wall = build(0,0,26,24,14.1,'mill',brick,{trim:false,accent})
    art(wall,q.side(wall),which)
    const n = build(26,0,w,24,height,'suite',pale,{accent})
    if (which==='ballpark') mansard(q,n,26,0,w,24,6.38)
    build(0,31,18,d,21,'mill',faded,{accent})
    build(23,31,39,d,28.61,'stack',brick,{accent})
    build(39,31,w,d,11,'home',pale,{accent})
    alley(q,11,24,31,p.seed)
  }
}
