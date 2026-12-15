import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three'
import { turn, signs, iron, zinc, ink, steel, blue, oxide, lip, nut, bolt, polar } from './parts.js'

const brass = zinc(0xbd8353)
const body = iron(0x446367)
const cast = iron(0x496b6c)
const red = iron(0xc33d36)
const cover = zinc(0x967972)

function ring(b,y,r,h,color,n=16) {
  b.rod([0,y,0],[0,y+h,0],r,color,n)
}

function flange(b,y) {
  ring(b,y-.079,.152,.158,body)
  ring(b,y-.012,.212,.024,ink)
  for (const s of signs) {
    ring(b,y-.022+s*.031,.22,.044,s>0?cast:iron(0x62454b))
    for (let j=0;j<8;j++) {
      const t = turn*(j+.5)/8
      b.rod(polar(.184,y+.051*s,t),polar(.184,y+.079*s,t),.022,
        j%3?nut:lip,6)
    }
  }
}

function curve(b, points, r, color) {
  const end = points.pop()
  const bend = new CatmullRomCurve3(points.map(p=>new Vector3(...p)))
  b.mesh(new TubeGeometry(bend,points.length-1,r,12,false),color)
  b.rod(points.at(-1),end,r,color,12)
}

function valve(b,large) {
  const wheel = large?red:blue
  const radius = large ? .23 : .189
  b.rod([0,0,.011],[0,0,.218],.154,body,14,.121)
  b.rod([0,0,.19],[0,0,.24],.172,cast,14)
  b.rod([0,0,.23],[0,0,.247],.133,ink,12)
  b.rod([0,0,.247],[0,0,.341],.101,cast,12,.053)
  b.rod([0,0,.314],[0,0,.453],.04,brass,8)
  for (let j=0;j<8;j++) {
    const t = turn*j/8
    bolt(b,.138*Math.sin(t),.138*Math.cos(t),.239,.018)
  }
  for (const s of signs) b.beam([s*.071,0,.278],[s*.052,0,.395],.015,.033,steel)
  b.box(0,0,.386,.124,.04,.023,nut)
  const at = (a,r,z)=>[r*Math.sin(a),r*Math.cos(a),z]
  for (let i=0;i<5;i++) {
    const t = turn*(i+.11)/5
    const a = at(t,.033,.446), d = at(t+.211,radius*.69,.458)
    b.beam(a,d,.029,.026,wheel,[0,0,1])
    b.beam(d,at(t+.254,radius,.478),.031,.028,wheel,[0,0,1])
    b.rod(at(t+.256,radius*.91,.469),at(t+.256,radius*.996,.48),.022,wheel,6)
  }
  for (let i=0;i<40;i++) {
    const t = turn*i/40, d = turn*(i+1)/40
    b.rod(at(t-.004,radius,.48),at(d+.004,radius,.48),.021,
      i===11||i===19?nut:wheel,7,.021,false)
    if (i%2) b.sphere(...at(t,radius-.01,.472),.021,.02,.024,wheel,6,4)
  }
  b.rod([0,0,.424],[0,0,.479],.057,wheel,10)
  b.rod([0,0,.477],[0,0,.488],.044,ink,10)
  b.rod([0,0,.485],[0,0,.509],.034,brass,6)
  if (!large) return
  // A punched lead seal hangs from a twisted wire on the handwheel.
  const x = -.141
  b.line([[x,-.143,.467],[x-.02,-.21,.463],[x,-.308,.454],[x+.012,-.295,.472],
    [x-.012,-.217,.514],[x,-.166,.497]],.004,lip,4)
  b.box(x,-.346,.465,.063,.084,.009,brass,.2)
  bolt(b,x,-.317,.474,.008,ink)
  for (let i=0;i<3;i++) b.box(x-.005,-.342-.008*i,.472,.036-.006*i,.003,.003,oxide,.2)
}

function gauge(b) {
  // Brass elbow into a worn enamel dial.
  b.rod([0,-.199,0],[.22,-.199,0],.022,brass,10)
  b.rod([.22,-.221,0],[.22,-.061,0],.026,brass,10)
  b.push(.22,0,0,-.18)
  b.rod([0,-.162,0],[0,-.139,0],.04,oxide,6)
  b.rod([0,-.132,0],[0,-.089,0],.038,blue,6)
  b.rod([0,0,-.065],[0,0,.029],.117,ink,24)
  b.rod([0,0,.022],[0,0,.053],.122,cover,28)
  b.rod([0,0,.051],[0,0,.057],.109,steel,24)
  b.rod([0,0,.057],[0,0,.06],.098,{kind:'ceramic',color:0xfde5bc},24)
  const tick = (a,r,z=.061)=>[r*Math.sin(a),r*Math.cos(a),z]
  for (let i=0;i<=24;i++) {
    const a = -.39*turn+i*turn*.78/24
    b.quad(tick(a,.09),tick(a+.032,.09),tick(a+.038,i%4 ? .082 : .07),
      tick(a,i%4 ? .082 : .07),i>18?red:ink)
  }
  b.quad([-.014,-.029,.062],[.003,-.031,.062],[.029,.071,.062],[.024,.071,.062],ink)
  b.rod([0,0,.06],[0,0,.068],.012,red,8)
  b.pop()
}

function riser(ctx,b,cfg,rand) {
  const {x,y,z,deck,round} = cfg
  const dx = round ? -.686 : 1.035
  const dz = round ? -1.048 : 1.685
  const yaw = round ? -2.758 : .394
  const level = round ? 1.05 : 1.215
  b.push(dx,0,dz,yaw)
  ring(b,0,.274,.044,{kind:'tar',color:0x332d3d})
  b.rod([0,.045,0],[0,.168,0],.238,steel,18,.178)
  ring(b,.136,.188,.032,ink)
  ring(b,.165,.172,.034,nut)
  const elbow = deck-(round?1.53:1.084)
  b.rod([0,.172,0],[0,elbow,0],.13,blue,16,.13,false)
  // Lighter lagging with sharp flaked lines, one dark band, two bolted flanges.
  for (const t of [.352,level+.787,elbow-.16]) {
    ring(b,t-.009,.143,.086,ink)
    ring(b,t,.146,.044,t<1?oxide:lip)
  }
  for (let i=0;i<62;i++) {
    const angle = rand()*turn, width = .009+.12*rand()
    const yy = .213+rand()**1.65*(elbow-.41)
    const h = .009+rand()**2*.137
    b.quad(polar(.132,yy,angle),polar(.132,yy+.012,angle+width),
      polar(.132,yy+h,angle+width*.51),polar(.132,yy+h*.86,angle-.028), i%3?oxide:lip)
  }
  for (const s of signs) flange(b,level+.293*s)
  b.rod([0,level-.232,0],[0,level+.219,0],.158,body,14)
  for (const s of signs) ring(b,level+s*.191,.167,.031,cast)
  b.push(0,level,0)
  valve(b,!round)
  if (!round) gauge(b)
  b.pop().pop()

  // Route against one post to leave the center of the bay clear below head height.
  const angle = Math.atan2(dx,dz)
  const distance = Math.hypot(dx,dz)
  const R = .275
  const points=[]
  const start = round ? .004 : .342
  for (let i=0;i<=9;i++) {
    const t = i*turn/36
    points.push(polar(distance-R*(1-Math.cos(t)),elbow+R*Math.sin(t),angle))
  }
  points.push(polar(start,elbow+R,angle))
  curve(b,points,.133,body)
  const [px,,pz]=points.at(-1)
  b.sphere(px,elbow+R,pz,.136,.132,.131,body,10,6)
  b.rod([px,elbow+R,pz],[px,round?deck-.973:deck+.057,pz],.132,body,12)
  b.rod([px,elbow+R+.082,pz],[px,elbow+R+.154,pz],.154,steel,12)
  b.rod(polar(distance-.362,elbow+R,angle),polar(distance-.435,elbow+R,angle),.162,steel,12)
  ctx.disc(x+dx,y+elbow*.5,z+dz,.223,elbow)
  ctx.box(x+dx+.39*Math.sin(yaw),y+level,z+dz+.39*Math.cos(yaw),.44,.49,.343)
  ctx.contact(x+dx,y,z+dz,.51,.49,.79)
}

// Overflow line outside the tank, on two short saddles with visible draw bolts.
function scupper(ctx,b,cfg) {
  const {x,y,z,r,eave,round} = cfg
  const a = round ? 2.67 : 1.985
  const dist = r+(round ? .528 : .431)
  const top = eave-.712
  const R = .229
  const tint = round ? steel : iron(0x526d75)
  b.push(0,0,0,a)
  b.rod([0,0,dist],[0,top,dist],.077,tint,12)
  b.rod([0,-.004,dist],[0,.078,dist],.179,ink,12,.151)
  for (const h of [.058,.157,.522,2.96,4.155,top-1.048,top-.046]) {
    b.rod([0,h,dist],[0,h+.075,dist],h<.086 ? .152 : .097,h<.086?ink:nut,12)
  }
  for (const h of [4.95,top-1.04]) {
    b.box(0,h,r+.024,.21,.19,.091,oxide)
    b.box(0,h,(r+dist)/2,.043,.092,dist-r,steel)
    for (const side of signs) bolt(b,side*.069,h,r+.069,.019)
    b.box(0,h,dist,.23,.063,.07,ink)
    b.rod([0,h-.04,dist],[0,h+.043,dist],.091,lip,12)
  }
  const points=[]
  for (let j=0;j<=8;j++) {
    const t = j*turn/32
    points.push([0,top+R*Math.sin(t),dist-R*(1-Math.cos(t))])
  }
  points.push([0,top+R,r-.046])
  curve(b,points,.079,tint)
  b.rod([0,top+R,r-.029],[0,top+R,r+.098],.139,steel,12)
  b.rod([0,top+R,r+.021],[0,top+R,r+.065],.163,lip,12)
  b.pop()
  const u = x+dist*Math.sin(a), v = z+dist*Math.cos(a)
  ctx.disc(u,y+top*.5,v,.093,top)
  ctx.contact(u,y,v,.334,.334,.6)
}

function inspectionLight(ctx,b,{x,y,z,s}) {
  const level = 2.535
  b.push(s,level,s+.114)
  b.box(0,-.02,.031,.179,.254,.07,steel)
  for (const k of signs) bolt(b,.05*k,-.088,.066,.019)
  curve(b,[[0,.053,.039],[0,.053,.24],[-.04,.053,.36],
    [-.214,.053,.412],[-.351,.026,.412],[-.393,-.034,.412],[-.393,-.092,.412]],.027,blue)
  b.pop()

  const lx = s-.393, lz = s+.526
  const glass = {kind:'ceramic',color:0xffb260,glow:-2.26}
  b.push(lx,level,lz)
  ring(b,-.122,.057,.073,ink)
  ring(b,-.101,.066,.022,oxide)
  b.rod([0,-.173,0],[0,-.101,0],.145,cast,18,.061)
  ring(b,-.184,.153,.018,lip)
  ring(b,-.193,.122,.012,{kind:'iron',color:0xdf956c,glow:-1.09})
  b.sphere(0,-.262,0,.077,.108,.077,glass,14,9)
  // Bent wire guard around the glass, with a drain at the bottom.
  for (let i=0;i<8;i++) {
    b.push(0,0,0,i*turn/8)
    b.rod([0,-.188,.092],[0,-.324,.092],.006,steel,5)
    b.rod([0,-.324,.092],[0,-.386,.025],.006,steel,5)
    b.pop()
  }
  for (let j=0;j<16;j++) {
    b.rod(polar(.092,-.305,j*turn/16),polar(.092,-.305,(j+1)*turn/16),.006,nut,5)
  }
  ring(b,-.393,.029,.014,ink)
  b.pop()
  ctx.light(x+lx,y+level-.285,z+lz,2.89,0xff9b54,1.27)
}

export function plumbing(ctx,b,cfg,rand) {
  riser(ctx,b,cfg,rand)
  scupper(ctx,b,cfg)
  if (!cfg.round) inspectionLight(ctx,b,cfg)
}
