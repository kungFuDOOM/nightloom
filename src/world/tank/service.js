import { turn, signs, ink, steel, blue, nut, lip, oxide, bolt } from './parts.js'

function ladder(b, x, z, y, h, top, depth=.39) {
  const steps = Math.round(h/.298)
  b.push(x,y,z)
  for (const s of signs) {
    const u = s*.253
    b.box(u,h*.5,0,.038,h+.11,.079,steel)
    b.box(u,h*.5,.041,.042,h+.126,.011,nut)
    if (top) {
      let p = [u,h,0]
      for (let j=1;j<=10;j++) {
        const theta = turn*j/20
        const q = [u,h+.304*Math.sin(theta),.304*(Math.cos(theta)-1)]
        b.rod(p,q,.026,steel,6)
        p=q
      }
      b.rod(p,[u,h-.506,-.608],.026,steel,6)
    }
  }
  for (let i=0;i<=steps;i++) {
    const level = h*i/steps
    b.rod([-.282,level,0],[.282,level,0],.018,i%7===3?oxide:steel,7)
    if (top && y+level>4.21 && i%6===2) for (const s of signs) {
      b.box(s*.251,level,-depth*.5,.046,.043,depth,ink)
      b.box(s*.251,level,-depth,.089,.163,.029,steel)
      bolt(b,s*.251,level,.044,.018)
    }
  }
  b.pop()
}

function landing(ctx,b,cfg) {
  const {x,y,z,deck} = cfg
  b.push(0,deck,0)
  // The open grating casts a comb of small shadows across the steel.
  for (let j=0;j<30;j++)
    b.box(-.489+j*.081,-.027,2.963,.022,.041,1.16,blue)
  for (let j=0;j<8;j++)
    b.box(.68,-.05,2.412+j*.155,2.423,.029,.028,nut)
  b.box(0,-.524,1.933,3.88,.14,.145,ink)
  for (const side of [-.523,1.864]) {
    b.box(side,-.078,2.97,.076,.165,1.271,steel)
    b.beam([side,-.126,3.476],[side,-.513,1.933],.087,.077,ink)
    b.box(side,-.515,2.015,.171,.138,.032,steel)
    bolt(b,side,-.523,2.031,.025)
    for (const level of [.548,1.019]) {
      b.rod([side,level,2.364],[side,level,3.52],.025,steel,6)
    }
    for (const u of [2.384,3.519])
      b.rod([side,-.1,u],[side,1.046,u],.029,steel,7)
  }
  for (const side of [2.381,3.562]) {
    b.box(.67,-.088,side,2.454,.16,.068,ink)
    b.box(.67,-.017,side+.026,2.454,.043,.042,nut)
  }
  b.rod([.969,-.1,3.52],[.969,1.044,3.52],.029,steel,7)
  for (const level of [.548,1.019]) b.rod([-.55,level,3.52],[.988,level,3.52],.026,blue,7)
  b.pop()
  ladder(b,1.425,3.675,.31,deck-.31,false)
  for (const s of signs) {
    b.box(1.425+.253*s,deck-.064,3.627,.042,.108,.175,steel)
    b.rod([1.425+.253*s,0,3.675],[1.425+.253*s,.34,3.675],.028,ink,6)
    b.box(1.425+.253*s,.032,3.675,.137,.063,.144,steel)
  }
  ctx.solid(x+2.975,y+deck-.088,z-.671,1.24,.176,2.465,{tag:'platform'})
  ctx.box(x+3.675,y+deck*.5,z-1.425,.13,deck,.579)
  ctx.contact(x+3.675,y,z-1.425,.236,.58)
}

export function service(ctx,b,cfg) {
  const {x,y,z,r,round,eave} = cfg
  const yaw = round?-1.25:Math.PI*.5
  b.push(0,0,0,yaw)
  if (round) {
    const dist = r+.448
    ladder(b,0,dist,.29,eave+.43,true,.477)
    for (const s of signs) {
      b.rod([s*.253,0,dist],[s*.253,.299,dist],.028,ink,6)
      b.box(s*.253,.032,dist,.137,.063,.144,steel)
      b.box(s*.253,cfg.deck+.129,dist-.078,.064,.072,.166,ink)
    }
    const u = x+dist*Math.sin(yaw), v = z+dist*Math.cos(yaw)
    ctx.box(u,y+eave*.5,v,.31,eave,.59)
    ctx.contact(u,y,v,.24,.51)
  } else {
    landing(ctx,b,cfg)
    ladder(b,0,r+.361,cfg.deck+.114,eave+.63-cfg.deck,true)
  }
  b.pop()
  if (round) {
    const angle = Math.atan2(-2.2,-1.27)
    b.push(0,4.60,0,angle)
    b.box(0,.058,2.50,.19,.192,.081,steel)
    b.box(0,.012,2.542,.038,.076,.081,lip)
    for (const s of signs) bolt(b,s*.054,.091,2.54,.017)
    b.pop()
  }
}
