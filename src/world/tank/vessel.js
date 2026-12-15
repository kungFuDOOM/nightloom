import { Batch } from '../batch.js'
import { turn, signs, iron, zinc, ink, steel, blue, oxide, nut, lip, polar, skin, hoop, bolt } from './parts.js'
import { cedarMap, steelMap, flashing } from './paint.js'

// Closer spacing low down, where the water exerts the most pressure.
const bindings = [.032,.069,.117,.183,.27,.353,.54,.682,.826,.958]

function drawBolt(b, a, y, r, i) {
  b.push(0,0,0,a).push(0,y,r+.029)
  const cast = i%3 ? nut : oxide
  b.box(0,0,0, .277,.082,.036, cast)
  for (const s of signs) {
    b.box(s*.065,0,.032,.029,.084,.092,cast)
    b.rod([s*.078,0,.039],[s*.109,0,.039],.033,lip,6)
  }
  b.rod([-.175,0,.039],[.19,0,.039],.016,steel,6)
  b.pop().pop()
}

function cedar(ctx,b,cfg,random) {
  const {x,y,z,r,deck,eave} = cfg
  const wall = new Batch().push(x,y,z)
  const n = 88, start = .61 - Math.PI
  const tone = {kind:'wood',color:0xffffff}
  for (let i=0;i<n;i++) {
    const a = start + i*turn/n, d = a + turn/n
    const bottom = deck-.03+random()*.041
    const radius = r+random()*.01
    const u = i/n, v = (i+1)/n
    wall.quad(polar(radius,bottom,a),polar(radius,bottom,d),
      polar(radius,eave+.024,d),polar(radius,eave+.024,a),tone,
      [[u,0],[v,0],[v,1],[u,1]])
    b.quad(polar(radius,bottom,d),polar(radius,bottom,a),polar(r-.142,bottom,a),
      polar(r-.142,bottom,d),iron(i%5?0x594550:0x755351))
    b.quad(polar(radius,bottom,a),polar(r-.105,bottom,a),polar(r-.105,eave,a),
      polar(radius,eave,a),ink)
  }
  wall.pop().build(ctx,{name:'Canal Ice • painted cedar',map:cedarMap(n,bindings)})
  for (let i=0;i<bindings.length;i++) {
    const level = deck + (eave-deck)*bindings[i]
    const coat = [steel,iron(0x603f48),ink,iron(0x544856)][i%4]
    const width = i===0 ? .061 : i>=7 ? .042 : .035
    hoop(b,level-width*.5,r+.044,width,coat,72)
    // Turnbuckles alternate so neighboring bands can be tensioned independently.
    const line = [1.46,-.41,1.17,-.24][i%4]+random()*.079
    for (let j=0;j<2;j++) drawBolt(b,line+Math.PI*j,level,r,j+i)
    // Raised flakes on the side nearest the afternoon light.
    for (let j=0;j<8;j++) {
      const t = random()*turn, length = .015+random()*.08
      b.tri(polar(r+.051,level-.004,t),polar(r+.051,level+.007,t+length),
        polar(r+.051,level+.015,t),j%2?oxide:lip)
    }
  }
}

function riveted(ctx,b,cfg) {
  const {x,y,z,r,deck,eave} = cfg
  const wall = new Batch().push(x,y,z)
  const start = deck+.12
  const n = 64
  for (let i=0;i<n;i++) {
    const a = i*turn/n, d = (i+1)*turn/n
    const u = i/n, v = (i+1)/n
    wall.quad(polar(r,start,a),polar(r,start,d),polar(r,eave+.04,d),polar(r,eave+.04,a),
      {kind:'iron',color:0xffffff},[[u,0],[v,0],[v,1],[u,1]])
  }
  wall.pop().build(ctx,{name:'Garden • riveted tank',map:steelMap()})
  const basin = [[.018,-1.04],[.48,-1.0],[.93,-.84],[1.18,-.64],[1.36,-.28],[1.93,.014],[r,.16]]
  for (let j=1;j<basin.length;j++) {
    const [lo,dy] = basin[j-1], [hi,top] = basin[j]
    skin(b,48,deck+dy,lo,deck+top,hi,j%2?iron(0x505666):iron(0x5e6771))
  }
  for (const t of [0,.25,.5,.75]) {
    const level = start + (eave+.04-start)*t
    hoop(b, level-.036,r+.02,.025,t===0?ink:iron(0x625361),n)
  }
  // Shallow riveted inspection plinth and its top edge.
  const rim = r+.35
  skin(b,n,deck-.028,r-.32,deck-.028,rim,ink)
  skin(b,n,deck-.028,rim,deck+.274,rim,iron(0x63747e))
  skin(b,n,deck+.274,rim,deck+.274,r,blue)
  hoop(b,deck-.039,rim+.032,.062,steel,n)
  hoop(b,deck+.244,rim+.024,.04,lip,n)
  for (let i=0;i<32;i++) {
    b.push(0,deck,0,turn*i/32+turn/128)
    for (const y of [.048,.191]) bolt(b,0,y,rim-.001,.018)
    if (i%4===0) {
      b.box(0,.114,rim,.095,.271,.027,steel)
      b.tri([0,-.02,rim-.012],[0,-.02,r-.316],[0,-.263,r-.531],ink)
    }
    b.pop()
  }
}

function cover(ctx,b,cfg,random) {
  const {x,y,z,eave,rise,r,round} = cfg
  const metal = new Batch().push(x,y,z)
  const tip = eave+rise
  const rim = r+.212
  const n = round ? 18 : 24
  const palette = round?[0x775f63,0x6b6168,0x755f5f,0x756565]:
    [0x65908a,0x63858c,0x5e747d,0x648482,0x64737b,0x796d6c,0x5c797e]
  const at = (radius,a,h=0)=>polar(radius,tip-(radius-.35)*(rise-.094)/(rim-.35)+h,a)
  const uv = p => [.5+p[0]/(rim*2),.5-p[2]/(rim*2)]
  skin(b,72,eave,r-.02,eave-.024,rim-.01,ink)
  skin(b,72,eave-.026,rim-.008,eave+.094,rim,blue)
  hoop(b,eave-.037,rim+.01,.04,steel,72)
  hoop(b,eave+.067,rim+.022,.044,lip,72)
  for (let i=0;i<n;i++) {
    const t = turn*i/n, d = turn*(i+1)/n
    const pigment = palette[Math.floor(random()*palette.length)]
    for (let j=0;j<3;j++) {
      const a = t+j*turn/(3*n), q = a+turn/(3*n)
      const face = [at(rim,a),at(rim,q),at(.32,q),at(.32,a)]
      metal.quad(...face,zinc(pigment),face.map(uv))
      if (j===0) {
        b.beam(at(.366,a,.016),at(rim+.018,a,.018),.022,.041,blue)
        b.beam(at(.38,a,.038),at(rim+.016,a,.041),.034,.01,lip)
      }
      const end = rim-.017-random()*.63
      for (let k=0;k<2;k++) {
        const v = a+random()*(q-a), width = random()*.032
        const far = end-random()**2*1.25
        b.quad(at(end,v,.012),at(end,v+width,.012),at(far,v+width*.61,.012),
          at(far,v+.004,.012),k===0 ? nut : blue)
      }
    }
    if (i%4===0) b.tri(at(rim,t,.019),at(rim,t+.074,.018),at(rim-.27,t+.012,.016),oxide)
  }
  b.rod([0,tip-.05,0],[0,tip+.026,0],.478,ink,32,.452)
  b.rod([0,tip+.025,0],[0,tip+.126,0],.418,steel,32,.403)
  b.rod([0,tip+.116,0],[0,tip+.186,0],.501,zinc(0x958688),32,.425,false)
  skin(b,32,tip+.116,.403,tip+.116,.501,ink)
  for (let i=0;i<32;i++) {
    const p=polar(.425,tip+.186,turn*i/32)
    const q=polar(.425,tip+.186,turn*(i+1)/32)
    metal.tri([0,tip+.186,0],p,q,zinc(0x9f8d8c),[[.5,.5],uv(p),uv(q)])
  }
  for (let i=0;i<12;i++) {
    b.push(0,tip,0,i*turn/12)
    b.box(0,.076,.397,.131,.049,.02,ink)
    b.box(0,.072,.411,.103,.032,.012,ink)
    b.rod([0,.185,.367],[0,.19,.367],.03,oxide,8)
    b.rod([0,.18,.367],[0,.201,.367],.018,nut,6)
    b.pop()
  }
  metal.pop().build(ctx,{name:round?'Garden • copper roof':'Studio • zinc roof',map:flashing(n)})
  // Service hatch tilted along the pitch beside the ladder.
  b.push(0,0,0,round?-1.25:Math.PI*.5)
  const a = at(.945,0,.053), c = at(1.776,0,.053)
  b.beam(a,c,.756,.145,steel)
  b.beam([0,a[1]+.083,a[2]],[0,c[1]+.083,c[2]],.794,.044,zinc(0x778890))
  b.beam([0,a[1]+.104,a[2]],[0,c[1]+.104,c[2]],.703,.021,blue)
  const rib = (x,z) => [x,at(z,0,.181)[1],z]
  for (let j=-1;j<=1;j++) {
    const t = .105*j
    b.beam(rib(t,a[2]+.143),rib(t,c[2]-.188),.032,.034,zinc(0x829095))
  }
  for (const s of signs) {
    b.box(s*.23,a[1]+.104,a[2]+.061,.137,.022,.134,ink)
    b.rod([s*.23-.083,a[1]+.102,a[2]],[s*.23+.083,a[1]+.102,a[2]],.04,ink,8)
    b.box(s*.083,c[1]+.138,c[2]-.094,.021,.104,.026,ink)
    for (const p of [a,c]) {
      b.rod([s*.315,p[1]+.089,p[2]],[s*.315,p[1]+.135,p[2]],.024,nut,6)
    }
  }
  b.box(0,c[1]+.189,c[2]-.094,.19,.021,.026,steel)
  b.pop()
}

export function vessel(ctx,b,cfg,random) {
  if (cfg.round) riveted(ctx,b,cfg)
  else cedar(ctx,b,cfg,random)
  cover(ctx,b,cfg,random)
}
