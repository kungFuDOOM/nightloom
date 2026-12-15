const wood={kind:'wood',color:0xa16b48}
const pine={kind:'wood',color:0xd59b57}
const pewter={kind:'zinc',color:0xbfbcb6}
const cream={kind:'paper',color:0xffe3bb}
const coal={kind:'iron',color:0x312630}
const red={kind:'paint',color:0xbc3f33}
const teal={kind:'paint',color:0x337370}

function can(b,x,z,y,h,r,color,lip) {
  b.rod([x,y,z],[x,y+h,z],r,color,11)
  b.rod([x,y+h,z],[x,y+h+.013,z],r+.003,pewter,11)
  if(lip)b.rod([x,y+h+.013,z],[x,y+h+.016,z],r-.012,lip,11)
}

// A portable radio balanced on a crate. The face with the tuning scale
// looks into the terrace, the little aerial can be seen over the glass.
function radio(b,coat) {
  b.box(.064,.4,0,.441,.28,.145,coat)
  b.box(.064,.394,-.079,.423,.25,.022,coal)
  b.box(.064,.484,-.096,.374,.045,.017,cream)
  b.box(.138,.484,-.107,.013,.036,.01,red)
  for(let i=0;i<10;i++)b.box(-.1+.036*i,.496,-.105,.005,.021,.007,coal)
  for(let i=0;i<6;i++)b.box(.114,.308+.023*i,-.094,.263,.009,.014,pewter)
  for(const y of [.414,.333])b.rod([-.086,y,-.091],[-.086,y,-.127],.031,pewter,8)
  for(const x of [-.057,.185])b.box(x,.57,.03,.02,.104,.023,pewter)
  b.box(.064,.626,.03,.262,.027,.028,coal)
  b.rod([-.117,.54,-.014],[-.251,.931,.031],.009,pewter,6,.005)
  b.sphere(-.251,.931,.031,.014,.015,.014,coal,6,3)
}

function lunch(b) {
  b.box(.083,.269,.007,.371,.011,.273,cream,-.13)
  b.tri([.184,.278,-.092],[.32,.278,.164],[.12,.278,.148],0xe9bc75)
  for(const [i,col] of [0xd1854a,0x556135,0xc45339,0xf7c064].entries()) {
    const floor=.278+i*.019
    const a=[.031,floor,-.066],d=[.197,floor,-.066],e=[.083,floor,.097]
    const top=floor+.022
    const u=[a[0],top,a[2]],v=[d[0],top,d[2]],w=[e[0],top,e[2]]
    b.quad(a,d,v,u,col)
    b.quad(d,e,w,v,col)
    b.quad(e,a,u,w,col)
    b.tri(u,w,v,col)
  }
  b.sphere(.242,.31,.054,.043,.05,.046,red,8,5)
  b.rod([.239,.337,.055],[.249,.374,.052],.007,wood,5)
  b.rod([-.213,.264,-.04],[-.213,.414,-.04],.055,cream,10,.069)
  can(b,-.213,-.04,.308,.052,.066,teal)
  can(b,-.213,-.04,.417,.006,.07,coal)
}

function paper(b) {
  // A folded sports section and a vacuum flask.
  b.push(.098,.26,.014,-.16)
  b.box(0,.016,0,.413,.027,.287,cream)
  b.box(.006,.032,.089,.382,.006,.055,red)
  b.box(-.102,.032,-.021,.164,.005,.12,0x624652)
  for(let i=0;i<4;i++)b.box(.094,.032,.025-i*.025,.162,.006,.013,coal)
  b.box(.012,.032,-.113,.374,.006,.018,coal)
  b.pop()
  can(b,-.241,.031,.261,.253,.07,teal)
  can(b,-.241,.031,.526,.057,.06,pewter)
  can(b,-.123,-.118,.261,.065,.045,pewter,coal)
}

function tins(b,ink) {
  can(b,.202,.056,.259,.148,.096,coal,ink)
  can(b,-.14,-.022,.259,.224,.116,pewter,cream)
  can(b,.037,-.124,.259,.126,.065,ink)
  for(let i=0;i<3;i++) {
    if(i===1&&ink===teal)continue
    const x=-.14+.06*(i-1)
    const tip=x+.062*(i-1),y=.68-i*.041
    b.rod([x,.445,-.02],[tip,y,-.005],.013,pine,7,.009)
    b.rod([tip,y,-.005],[tip,y+.039,-.005],.021,ink,7,.017)
  }
  // The lid leans against the crate.
  b.rod([-.127,.103,-.262],[-.127,.109,-.278],.116,pewter,12)
  b.rod([-.127,.109,-.278],[-.127,.112,-.282],.091,cream,12)
  for(const [x,z,r] of [[.15,-.32,.047],[.063,-.37,.019],[.116,-.24,.023]])
    b.rod([x,.009,z],[x,.018,z],r,ink,6)
}

export function service(b,key) {
  // The glass towers keep clean maintenance walks.
  if(key==='hours'||key==='earth'||key==='drift'||key==='spin')return
  b.quad([-.41,.012,.226],[.41,.012,.226],[.41,.012,-.226],[-.41,.012,-.226],coal)
  b.box(0,.122,0,.755,.244,.387,wood)
  for(let j=-2;j<=2;j++)b.box(j*.156,.251,0,.152,.021,.409,j%2?pine:wood)
  for(const side of [-1,1]) {
    b.box(side*.36,.123,0,.059,.246,.436,pine)
    for(const y of [.039,.181])b.box(0,y,side*.198,.727,.026,.023,coal)
  }
  if(key==='radio'||key==='taxi') {
    radio(b,key==='radio'?teal:red)
    can(b,-.231,.089,.258,.145,.077,key==='radio'?red:cream,coal)
  } else if(key==='pies')lunch(b)
  else if(key==='weekend')paper(b)
  else tins(b,key==='jam'?red:teal)
}
