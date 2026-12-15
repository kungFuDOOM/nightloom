import { bays } from '../fronts.js'
import { site, both, pi, levels, mix, gilding, bronze, dark, copper, light, panel, stroke, ring, around, lathe, taper } from './site.js'
import { palettes } from './streets.js'
import { alley } from './lanes.js'
import { compass, mansard } from './ridges.js'
import { loggia } from './courts.js'

// Lighting stays inside the channel of the rib. A shallow split in the
// masonry gives a sharp highlight and a deep shadow on either side.
export function fins(q, m, color, pairs = 2, width = .47) {
  const stone = { color, kind:'stone' }
  for (const f of m.faces) {
    if (f.width < 7.8) continue
    const grid = bays(f)
    q.p.face(f,146,b => {
      const span = f.width * .5, first = grid.y0+.16
      const top = m.top, h = top-first
      const w = Math.min((grid.w-grid.ww)*.61,width)
      const count = Math.min(pairs,Math.ceil(grid.cols*.5))
      for (const s of both) {
        for (let i = 0; i < count; i++) {
          const u = s * (span - (i ? grid.w*i : w*.47))
          const rib = w*(1-i*.14)
          b.box(u,first+h*.5,.088,rib,h,.353,stone)
          panel(b,u,top-h*.49,.313,rib*.348,h*.77,dark)
          const tip = h*(.067-.009*i)
          b.box(u,top-tip,.091,rib*1.14,tip*1.44,.416,gilding)
          panel(b,u,top-tip,.374,rib*.51,tip*1.16,{ color:0xecab6f,glow:-1.07 })
        }
      }
      // The top course keys into the body on the uppermost window line.
      b.box(0,top-.32,.077,span*2,.167,.354,stone)
      for (let i = 0; i < grid.cols; i++) {
        const u = grid.x0+i*grid.w
        panel(b,u,top-.444,.259,grid.w*.428,.143,gilding)
      }
    })
  }
}

function finial(q, x, z, base, peak, radius) {
  const h = peak-base
  taper(q,x,z,base,[[0,radius],[.21*h,radius*.92],[.57*h,radius*.27,8],
    [.61*h,radius*.36],[.71*h,.27,3],[h,.05]])
  const pier = radius*.751
  for (const s of both) for (const t of both) {
    q.solid(x+s*pier,base+3.58,z+t*pier,1.49,7.16,1.49)
  }
  q.draw(Infinity,b => {
    b.push(x,base,z)
    for (const s of both) for (const t of both) {
      b.box(s*pier,3.57,t*pier,1.45,7.14,1.45,0xc79770)
      b.box(s*pier,6.94,t*pier,1.651,.63,1.65,gilding)
    }
    lathe(b,[[radius,0,dark],[radius*.92,h*.21,copper],[radius*.27,h*.57,gilding],
      [radius*.36,h*.61,dark],[.27,h*.71,gilding],[0,h]])
    b.pop()
  })
  q.draw(221,b => {
    around(b,x,z,0,j => {
      b.push(0,base,0)
      b.beam([0,h*.213,radius*.857],[0,h*.569,radius*.253],.147,.155,gilding)
      b.beam([-1.92,0,7.174],[-1.51,h*.212,6.577],.364,.271,bronze)
      b.beam([1.92,0,7.174],[1.51,h*.212,6.577],.364,.271,bronze)
      const pane = j%3===0 ? {color:0xd08b5e,glow:-.944} : 0x586574
      b.quad([-1.54,1.06,7.11],[1.54,1.06,7.11],[1.24,6.17,6.731],[-1.24,6.17,6.731],pane)
      b.pop()
    },8)
  })
  q.draw(142,b => {
    around(b,x,z,0,() => {
      b.push(0,base,0)
      b.box(0,.526,7.084,5.57,.924,.645,bronze)
      b.box(0,6.647,6.659,5.414,.72,.6,gilding)
      for (const s of both) {
        b.beam([.536*s,.772,7.151],[.436*s,6.636,6.788],.137,.176,bronze)
        b.beam([2.363*s,7.127,6.552],[0,10.84,5.258],.151,.158,gilding)
      }
      b.box(0,4.943,6.878,2.79,.12,.216,dark)
      b.tri([-1.835,7.182,6.668],[1.835,7.182,6.668],[0,10.21,5.471],dark)
      b.tri([-.994,7.389,6.659],[.994,7.389,6.659],[0,9.079,5.991],0xa46a4a)
      b.box(0,20.32,2.209,.387,1.981,.631,gilding)
      b.pop()
    },8)
  })
}

// A slim ridge of publishing and union offices. Some have ziggurat caps
// while the less ornate ones still show paired ribs over the entire shaft.
export function shaft(turn, name, height, plan = 0) {
  return p => {
    const q = site(p,turn), { build,w,d } = q
    const [brick, faded, stone, accent, pale] = palettes[name]
    const top = height - (plan===1 ? 34 : plan===2 ? 12 : 17)
    const w0 = [35,36,41,31][plan], d0 = [32,36,29,28][plan]
    const to = [42,56,38,45][plan]
    const tone = plan % 2 ? mix(stone,brick,.25) : pale
    const detail = {accent,roof:false,mural:false}
    build(0,0,w0,d0,to,'deco',tone,{...detail,cut:plan===1?4:2.4})
    const a = [2,4,8,3][plan], v = [3,4,2,2][plan]
    const r = w0 - (plan===2?8:3.4), t = d0 - (plan===1?5:3.6)
    const shoulders = plan===1 ? top-25 : top
    const body = build(a,v,r,t,shoulders,'deco',tone,
      {...detail,base:to,cut:plan===0?4:2.67,trim:false})
    fins(q,body,mix(stone,tone,.22),plan===1?3:2)
    if (plan === 1) {
      const head = build(a+3.5,v+3.5,r-3.5,t-3.5,top,'deco',tone,
        {...detail,base:shoulders,cut:2,trim:false})
      fins(q,head,stone,1)
      finial(q,(a+r)/2,(v+t)/2,top,height,7.72)
    } else {
      compass(q,a+2.5,v+2.5,r-2.5,t-2.5,top,height,tone,accent)
    }
    // The remaining air rights stayed with a corner cafe and a hotel.
    const gap = plan===2 ? 0 : 4.23
    const wing = build(w0+gap,0,w,d0,plan===1 ? 36:height*.421,plan===2?'stack':'suite',
      plan===2?brick:faded,{accent})
    if (plan===3) mansard(q,wing,w0+gap,0,w,d0,6.33,true)
    const rear = d0+5.83, edge = [26,39,24,31][plan]
    build(0,rear,edge,d,height*.35,'mill',brick,{accent})
    build(edge+(plan===1?0:4.4),rear,w,d,height*(plan===0 ? .59 : .26),'suite',plan===1?pale:faded,{accent})
    alley(q,w0*.58,d0,rear,p.seed,plan===1?'paper':'storage')
  }
}

// Deep lots off the avenue contain a stripped-down late addition. The
// towers stay within their low curved base as the old street side survives.
export function curve(turn, name, height, plan = 0) {
  return p => {
    const q = site(p,turn), { build,w,d } = q
    const [brick, faded, stone, accent, pale] = palettes[name]
    const end = [35,31,32,37][plan]
    const low = [21,32,29,34][plan]
    const glazed = [0x546271,0x4a6367,0x674c5a,0x616270][plan]
    const opts = {round: [7,10,8,6][plan], roof:false, accent:mix(stone,accent,.52), mural:false}
    build(0,0,w,end,low,'office',mix(stone,accent,.43),opts)
    const seam = 28
    if (plan % 2 === 0) {
      build(2.3,1.55,seam,end-2.4,height,'glass',glazed,{...opts,base:low,round:10.82,roof:true})
      build(seam+4.15,3,w-1.7,end-3.15,height*.71,'glass',glazed,
        {...opts,base:low,round:5.96,roof:true})
    } else {
      const off = plan===1? 11:5
      build(2.52,2,w-2.52,end-2,height*.73,'office',pale,{...opts,base:low,round:opts.round*.83})
      build(off,4.6,w-7.77,end-5.1,height,'office',pale,
        {...opts,base:height*.73,round:opts.round*.616,roof:true})
    }
    const far = end+5.42, a = plan===1 ? 19 : 23
    build(0,far,a,d,height*.37,'stack',faded,{accent})
    build(a,far,a+14,d,height*.173,'home',pale,{accent})
    build(a+14,far,w,d,height*.25,'mill',brick,{accent})
    alley(q,w*.55,end,far,p.seed,'storage')
  }
}

// A pair linger over a proof. The worker on the far side of the hall
// has a delivery satchel and is already halfway to the next edition.
function changeOfShift(b, mid, pitch, next, last, side, odd) {
  const walking = !next && !last
  const dir = walking ? side : next ? 1 : -1
  const u = mid + (walking ? (odd ? -.614 : .614) : .237*pitch*dir)
  b.push(u,.579,.145,dir>0 ? 0 : pi)
  const shade = walking ? 0x483342 : next ? 0x373448 : 0x483946
  const leg = walking ? .359 : .143
  for (const s of both) {
    const knee = .047+s*leg*.68
    stroke(b,.066*s,.773,knee,.419,0,.137,dark)
    stroke(b,knee,.437,s*leg,.056,0,.112,dark)
    panel(b,s*leg+.038,.066,0,.199,.096,dark)
  }
  const h = next ? 1.546 : walking ? 1.369 : 1.453
  b.quad([-.244,.62,0],[.148,.62,0],[.208,h-.156,0],[-.164,h-.187,0],shade)
  panel(b,.049,h-.145,0,.159,.198,shade)
  ring(b,.088,h,0,.142,shade,0,10)
  panel(b,.223,h-.036,0,.057,.076,shade)
  if (walking) {
    panel(b,.14,h+.057,0,.406,.047,dark)
    ring(b,.062,h+.067,0,.117,dark,0,8)
    stroke(b,.11,1.18,.333,.944,0,.123,shade)
    stroke(b,.324,.956,.515,1.071,0,.107,shade)
    stroke(b,-.081,1.158,-.302,.748,0,.097,shade)
    panel(b,-.279,.739,0,.349,.284,0x2d3041)
  } else if (next) {
    stroke(b,.097,1.309,.29,1.04,0,.123,shade)
    stroke(b,.259,1.057,.48,1.207,0,.107,shade)
    b.quad([.447,1.067,0],[.616,1.081,0],[.724,1.451,0],[.57,1.389,0],0x725156)
  } else {
    ring(b,-.029,h+.107,0,.088,shade,0,9)
    stroke(b,.159,1.186,.286,.983,0,.127,shade)
    stroke(b,.273,.974,.401,1.241,0,.079,shade)
    panel(b,.411,1.301,0,.108,.12,dark)
  }
  b.pop()
}

// Steel-clad passages over the newspaper delivery route and service lanes.
export function parcelBridge(q, x, a, c, width, y, color, high = 4.44) {
  const z = (a+c)/2, d = c-a
  const steel = {color,kind:'iron'}
  q.solid(x,y+high*.5,z,width,high,d)
  q.draw(Infinity,b => {
    b.box(x,y+high*.5,z,width,high,d,{color:0x455463,kind:'glass'})
    b.box(x,y+.26,z,width+.43,.54,d,steel)
    b.box(x,y+high-.23,z,width+.5,.46,d,steel)
    for (const s of both) for (const edge of both) {
      const u=x+s*(width/2-.159)
      b.beam([u,y,z+edge*(d/2-3)],[u,y-2.84,z+edge*d/2],.297,.34,steel)
    }
  })
  q.draw(142,b => {
    const n = Math.ceil(d/2.93)
    for (const s of both) {
      b.push(x+s*width/2,y,z,s*pi/2)
      const pitch = d/n
      const lit = j => j>=0 && j<n && (j*23+s*5+7)%7 >= 4
      for (let j = 0; j < n; j++) {
        const mid = (j+.5-n/2)*pitch
        const bulb = lit(j)
        const warm = j%2 ? 0xd29164 : 0xca845a
        panel(b,mid,high*.5,.087,pitch-.145,high-1.11,bulb ? {color:warm,glow:-.91}:0x69657a)
        panel(b,mid,high*.77,.126,pitch-.26,.427,bulb?0x754d48:0x56556b)
        panel(b,mid,high*.35,.133,pitch-.26,.084,bulb?0x66443d:dark)
        if (bulb) {
          panel(b,mid,high*.83,.145,pitch*.63,.087,light)
          changeOfShift(b,mid,pitch,lit(j+1),lit(j-1),s,j%2)
        }
        panel(b,mid,high*.5,.193,.056,high-.84,dark)
        panel(b,mid,high*.68,.175,pitch,.069,dark)
        b.box(mid+pitch*.5,high*.5,.156,.168,high,.23,steel)
        const left = j%2 ? high-.48:.49, right = high-left
        b.beam([mid-pitch/2,left,.23],[mid+pitch/2,right,.23],.163,.14,steel,[0,0,1])
      }
      b.box(0,high-.24,.227,d,.18,.22,dark)
      b.box(0,.32,.219,d,.108,.21,mix(color,0xf2b584,.39))
      for (const edge of both) {
        b.box(edge*(d/2-.094),-2.758,-.174,.211,.622,.726,steel)
      }
      b.pop()
    }
    for (const s of both) b.box(x+s*(width/2-.18),y+high+.118,z,.18,.245,d,steel)
  })
  q.draw(59,b => {
    const n = Math.ceil(d/2.93)
    for (const s of both) {
      b.push(x+s*width/2,y,z,s*pi/2)
      b.box(0,-.142,-.74,d,.166,.406,dark)
      b.box(0,.063,-.681,d,.263,.215,steel)
      for (let j = 1; j < n; j++) {
        const u = (j/n-.5)*d
        b.box(u,-.116,-width*.25,.219,.244,width*.459,steel)
        b.box(u,high+.057,-width*.25,.063,.074,width*.5,steel)
        if (s===1) {
          b.box(u,-.268,-width*.5,.838,.168,.614,bronze)
          b.box(u,-.387,-width*.5,.639,.089,.318,light)
        }
        for (const h of [.46,high-.47]) {
          panel(b,u,h,.348,.343,.46,dark)
          for (const side of both) panel(b,u+side*.094,h+.03,.363,.054,.064,bronze)
        }
      }
      b.pop()
    }
    // A flush maintenance hatch and two bands of replacement glass.
    b.push(x,y+high,z)
    const run = d*.267
    b.box(-.379,.047,run,1.573,.139,1.403,steel)
    b.box(-.379,.123,run,1.391,.096,1.229,0x63636a)
    for (const s of both) {
      b.box(.322,.173,run+s*.421,.127,.077,.262,bronze)
      const edge=s*(width/2-.622)
      b.box(edge,.023,-d*.06,.453,.082,d*.326,dark)
      for (let j=-2;j<=2;j++) {
        const v=-d*.06+j*d*.064
        const glass={color:j===s?0x6f5e5c:0x59727a,kind:'glass'}
        b.box(edge,.073,v,.328,.074,d*.054,glass)
      }
    }
    b.box(-.943,.191,run,.087,.079,.309,dark)
    b.pop()
  })
}

export function parallels(turn, name, height, plan = 0) {
  return p => {
    const q = site(p,turn), { build,w,d } = q
    const [brick, faded, stone, accent, pale] = palettes[name]
    const left = [22,19,21,25][plan], right = w-[22,24,19,20][plan]
    const type = plan%2?'suite':'stack'
    const main = plan%2 ? pale:brick
    const style = {accent,familySeed:p.seed}
    const end = d - (plan===3?19:0)
    const a = build(0,0,left,end,height,type,main,style)
    const floor = levels(a)
    const c = build(right,0,w,end,floor(height*(plan===2 ? .956 : .771)),type,main,style)
    if (plan===1) {
      mansard(q,a,0,0,left,end,5.9,true)
      mansard(q,c,right,0,w,end,5.9,true)
    } else if (plan===3) {
      build(0,end+6,24,d,22,'mill',faded,{accent})
      build(24,end+6,w,d,14.48,'mill',brick,{accent})
    }
    if (plan===1 || plan===2) loggia(q,left,right,12,floor(height*.43)-.72,main,accent)
    else {
      // The covered span crosses the long side of this rotated lot.
      const cross = site(p,(turn+1)%4)
      parcelBridge(cross,end*.64,left,right,4.78,floor(height*.35)-.54,accent)
    }
    if (plan===0) {
      const cross = site(p,(turn+1)%4)
      parcelBridge(cross,end*.25,left,right,5.26,floor(height*.61)-.54,accent)
    }
  }
}
