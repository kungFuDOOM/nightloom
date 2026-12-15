import {ground,sides,pi,iron,stone,zinc,lamp,ink,brass,gilt,filament,warning,roof,
  face,pier,cap,course,circle,cornice,label,fan} from './stone.js'

const flint=stone(0x708187), limestone=stone(0xbab393), warm=stone(0xdfd5a5)
const tide=iron(0x295064), foam=zinc(0x71a499), bottle=iron(0x34555a)
const reed=lamp(0xffd391,.84), beacon=lamp(0xffcf81,1.68)
const rust=iron(0xb95045)
const hallTop=ground+11.54, roofline=hallTop+3.954*45

// The green revolving vestibule repeats the curve of the roof gallery.
// Glass on either side shows the lit lobby through the two leaves.
function bankDoor({b,art,tiles,part,detail}) {
  const r=1.153,d=.121,y=ground+.025
  face(b,0,y,.073,3.64,3.233,tide)
  const p=i=>[Math.sin((i-3)*pi/6)*r,d+Math.cos((i-3)*pi/6)*r]
  for(let i=0;i<6;i++) {
    const [a,u]=p(i),[c,v]=p(i+1)
    const w=Math.hypot(c-a,u-v)
    const angle=Math.atan2(u-v,c-a)
    b.push((a+c)/2,0,(u+v)/2,angle)
    art.push((a+c)/2,0,(u+v)/2,angle)
    face(art,0,y+.169,0,w,2.69,lamp(i===2||i===3?0xffd898:0x849895,.88),tiles.sashes[i%3])
    for(const [base,h,color] of [[0,.224,brass],[.229,.041,gilt],[1.138,.08,brass],[2.47,.091,bottle],
      [2.58,.29,brass],[2.891,.233,tide],[3.106,.116,gilt]])face(b,0,y+base,.063,w+.034,h,color)
    pier(b,-w/2,y+.167,y+2.902,.075,.088,brass,ink)
    art.pop()
    b.pop()
    b.tri([a,y+3.227,u],[c,y+3.227,v],[0,y+3.227,0],tide)
  }
  part(0,ground+1.635,.671,1.89,3.268,1.227)
  for(const j of sides) {
    pier(b,j*1.512,ground,ground+3.359,.296,.294,warm,flint)
    b.rod([j*1.514,y+1.647,.415],[j*1.514,y+2.048,.415],.086,brass,6,.158)
    b.sphere(j*1.514,y+2.17,.415,.178,.194,.178,filament,8,4)
  }
  pier(b,0,y+3.245,y+4.079,4.028,.373,bottle,flint,0,true)
  label(b,'TIDE BANK',0,y+3.493,.41,3.398,.377,filament)
  detail(g=>{
    for(const h of [3.307,3.947])face(g,0,y+h,.413,3.923,.041,brass)
    for(const j of sides) {
      g.box(j*.216,y+1.186,1.301,.207,.081,.106,gilt)
      g.box(j*1.514,y+1.966,.338,.292,.043,.227,tide)
    }
  })
}

function bankingHall(s,i,seed) {
  const {w,b,wash,tiles,art,window,detail}=s
  const count=i===0?5:i===1||i===10?2:1, span=w/count
  wash(ground,hallTop,flint)
  for(let j=0;j<count;j++) {
    const x=(j-(count-1)/2)*span, inner=span-1.149
    const entry=i===0 && j===2
    if(entry)bankDoor(s)
    else if(i===0||i===1) {
      face(art,x,ground+.658,.114,inner,2.894,lamp(0xe2dbc2,.92),tiles.glass[j%2?10:12])
      pier(b,x,ground+.417,ground+.66,inner+.419,.315,limestone,flint,0,true)
      face(b,x,ground+3.556,.152,inner,.423,bottle)
      detail(g=>{
        // Brass compass rose set into each street-facing sash.
        const y=ground+1.955
        for(let n=0;n<8;n++) {
          const a=n*pi/4,r=n%2?.315:.592
          g.tri([x+Math.sin(a)*r,y+Math.cos(a)*r,.23],
            [x-Math.cos(a)*.104,y+Math.sin(a)*.104,.23],
            [x+Math.cos(a)*.104,y-Math.sin(a)*.104,.23],n%2?brass:gilt)
        }
        for(const u of sides) {
          pier(g,x+u*inner*.188,ground+.665,ground+3.561,.046,.173,brass,tide,.095)
          face(g,x+u*inner*.382,ground+1.076,.179,.026,2.082,gilt)
        }
      })
    } else if(i===10||i===5) {
      face(art,x,ground+.096,.112,inner,3.451,0xb2a9a2,tiles.grilles[(j+i)%8])
      face(art,x,ground+3.547,.115,inner,.402,0xc4c9b1,tiles.bands[7])
    } else {
      window(x,ground+.758,.091,inner,3.09,'steel','soft',seed+i+j)
    }
    window(x,ground+4.154,.097,inner,4.579,'steel',(i+j)%3?'soft':'bright',seed+64+i+j)
    fan(b,x,ground+8.782,.18,inner*.52,1.856,reed,limestone,8)
    const col=x-span*.5+.322
    pier(b,col,ground,hallTop,.664,.387,limestone,flint)
    pier(b,col,ground,ground+.903,.86,.502,flint,tide,0,true)
    pier(b,col,ground+8.219,ground+8.752,.842,.479,warm,flint,0,true)
    face(b,col,ground+1.354,.424,.157,6.373,brass)
    detail(g=>{
      for(const a of sides)face(g,col+a*.169,ground+.999,.41,.051,7.213,warm)
    })
  }
}

// A parked window-cleaning stage below the west window, its two falls
// running up to davits screwed to the coping.
function cradle({b,w,part,detail}) {
  const y=hallTop+18*3.954, span=w*.806
  const yellow=iron(0xe49239)
  b.box(0,y-.124,1.394,span,.247,1.189,tide)
  part(0,y-.124,1.394,span,.247,1.189)
  part(0,y+.556,1.914,span,1.111,.084,{grip:false,tag:'parapet'})
  for(const a of sides) {
    const x=a*span*.416
    b.box(x,y+.29,1.417,.331,.588,.956,yellow)
    b.box(x,y+.724,1.41,.147,.767,.137,tide)
    b.box(x,roofline+.775,.427,.18,.158,2.348,flint)
    b.beam([x,roofline-1.246,.263],[x,roofline+.788,1.507],.149,.139,brass)
    b.rod([x,y+.85,1.405],[x,roofline+.85,1.405],.034,tide,4,.034,false)
    b.box(a*(span/2-.037),y+.526,1.397,.071,1.097,1.114,bottle)
  }
  for(const h of [.064,.594,1.067])b.box(0,y+h,1.931,span,h===.064?.221:.074,.076,yellow)
  detail(g=>{
    for(let j=-3;j<=3;j++)g.box(j*span*.152,y+.557,1.923,.041,.978,.052,tide)
    for(let j=0;j<9;j++) {
      const x=span*(j/9-.478)
      g.quad([x,y-.167,2.007],[x+.214,y-.167,2.007],[x+.293,y+.136,2.007],[x+.079,y+.136,2.007],ink)
    }
    g.rod([-.518,y,1.41],[-.518,y+.348,1.41],.141,rust,8,.177)
    g.rod([-.518,y+.347,1.41],[-.518,y+.376,1.41],.18,brass,8)
    g.beam([.14,y+.212,1.289],[.755,y+1.371,1.268],.062,.061,limestone)
    g.box(.74,y+1.378,1.268,.364,.073,.096,bottle)
  })
}

function quay(s,i,seed) {
  const {b,w,panel,detail}=s
  const count=i===0?7:i===1||i===10?2:1
  const step=w/count
  const levels=[0,4,20,36,45]
  for(let k=0;k<levels.length-1;k++) {
    const a=levels[k], t=levels[k+1]
    panel(0,0,w,hallTop+a*3.954,hallTop+t*3.954,count,t-a,4,
      k===0?[.78,.845,.889]:k===3?[.974,1.016,1.002]:[.836,.948,.994],seed+i*83+k*149)
  }
  for(let j=0;j<count;j++) {
    const x=(j-count/2)*step+.183
    const strong=i===0||i===1||i===10||i%2===0
    pier(b,x,hallTop,roofline,.366,.378,strong?limestone:foam,bottle)
    pier(b,x,hallTop+.117,roofline-.239,.148,.497,strong?warm:brass,tide,.372,true)
    face(b,x,hallTop+3.954*36,.522,.106,34.978,reed)
    if(strong) {
      for(const n of [4,20,36]) {
        const y=hallTop+n*3.954
        b.quad([x-.21,y-2.85,.413],[x+.21,y-2.85,.413],[x+.53,y-.09,.69],[x-.53,y-.09,.69],limestone)
        b.tri([x-.315,y-.216,.746],[x,y-2.789,.479],[x+.315,y-.216,.746],brass)
      }
    }
  }
  detail(g=>{
    for(let j=1;j<45;j++) {
      const y=hallTop+j*3.954-.039
      face(g,0,y,.108,w,.059,brass)
    }
  })
  if(i===6)cradle(s)
}

function rotunda(q,dome) {
  const {b,block,round,around}=q
  const a=roofline+8.83, t=a+9.184
  const salon=circle(16,8.384)
  cornice(b,dome,a,[[-.82,-.481],[-.715,.58,tide],[-.302,.58,limestone],[-.119,.742,foam],
    [0,.742,gilt],[0,-1.13,warm]])
  cap(b,dome,a,roof)
  around(salon,({w,b,window,detail},i)=>{
    face(b,0,a,0,w,t-a,tide)
    window(0,a+.383,.067,w-.648,6.79,'steel',i%4===0?'soft':'bright',252+i)
    fan(b,0,a+7.117,.14,w*.446,1.312,reed,gilt,6)
    pier(b,-w/2+.127,a,t,.252,.217,limestone,flint)
    const z=1.474
    for(const h of [.39,1.08])pier(b,0,a+h,a+h+.076,w+.611,z,brass,bottle,z-.101,true)
    detail(g=>{
      for(let j=-2;j<=2;j++)pier(g,j*.77,a,a+1.1,.044,z,foam,bottle,z-.064)
    })
  })
  const drum=circle(16,8.715)
  cornice(b,drum,t,[[-.57,-.641],[-.472,.416,tide],[-.254,.416,limestone],[-.069,.513,foam],
    [0,.513,gilt],[0,-.37,warm]])
  cap(b,drum,t,roof)
  round(8.31,a,t)
  round(9.625,a-.732,a)
  round(9.039,t-.475,t)
  // Hand-rolled copper ribs over blue-green glass. The dome follows a
  // flattened ellipse at its base before gathering under the finial.
  const rings=[[0,8.347],[4.7,8.04],[8.6,6.9],[11.95,5.21],[14.672,2.484],[15.232,1.149]]
  for(let k=0;k<rings.length-1;k++) {
    const [h,r]=rings[k],[u,s]=rings[k+1], f=circle(16,r), g=circle(16,s)
    course(b,f,t+h,g,t+u,[tide,bottle,iron(0x52747b),bottle])
    // Keep the walkable cap within one footstep per ring. The near
    // vertical drum below it only needs the radial silhouette.
    const rise=u-h
    const levels=Math.ceil(rise<2.5*(r-s)?rise/.23:(r-s)/.71)
    for(let j=0;j<levels;j++)
      round((r+(s-r)*(j+.5)/levels)*.989,t+h+(u-h)*j/levels,t+h+(u-h)*(j+1)/levels)
    for(let j=0;j<16;j++) {
      const [x,z]=f[j],[y,v]=g[j]
      b.beam([x,t+h,z],[y,t+u,v],.137,.198,j%4===0?gilt:brass)
    }
  }
  const lantern=t+15.232
  b.rod([0,lantern-.24,0],[0,lantern+.268,0],1.536,brass,12)
  b.rod([0,lantern+.192,0],[0,lantern+3.258,0],.953,beacon,12)
  for(let j=0;j<6;j++) {
    const a=j*pi/3, x=Math.cos(a),z=Math.sin(a)
    b.rod([x,lantern,z],[x,lantern+3.451,z],.077,ink,4,.082,false)
  }
  b.rod([0,lantern+3.214,0],[0,lantern+4.554,0],1.433,foam,10,.196)
  b.rod([0,lantern+4.421,0],[0,224.816,0],.252,brass,8,.087)
  block(1.97,1.97,lantern,lantern+4.135)
  block(.342,.342,lantern+4.135,225)
  // Maritime signal ball on the sighting mast.
  b.sphere(0,216.186,0,1.022,1.022,1.022,rust,12,6)
  b.rod([0,216.047,0],[0,216.318,0],1.046,gilt,12)
  b.beam([-2.714,219.854,0],[2.714,219.854,0],.138,.153,brass)
  for(const j of sides)b.beam([j*2.56,219.854,0],[0,218.14,0],.049,.051,ink)
  b.sphere(0,224.79,0,.194,.21,.194,warning,6,3)
}

export function tideBank(q) {
  const {b,r,kit,around,solid}=q
  const radius=r.w/2, half=r.d/2,z=radius-half, height=roofline-ground
  const plan=[[-radius,half],[radius,half]]
  for(let i=0;i<=8;i++)plan.push([radius*Math.cos(i*pi/8),z-radius*Math.sin(i*pi/8)])
  solid(0,ground+height/2,(half+z)/2,r.w,height,half-z)
  // A narrow rectangle reaches from each chord to the centre. Neighbouring
  // rectangles overlap in the core without sticking out through the glass.
  for(let j=0;j<8;j++) {
    const yaw=(j+.5)*pi/8+pi/2, depth=radius*Math.cos(pi/16)
    solid(Math.sin(yaw)*depth/2,ground+height/2,z+Math.cos(yaw)*depth/2,
      radius*2*Math.sin(pi/16),height,depth,yaw)
  }
  around(plan,(s,i)=>bankingHall(s,i,r.seed))
  cornice(b,plan,hallTop,[[-.742,0],[-.58,.403,tide],[-.218,.403,limestone],[0,.574,brass],[.08,0,warm]])
  kit.cut()
  around(plan,(s,i)=>quay(s,i,r.seed))
  for(const k of [4,20,36]) {
    const y=hallTop+k*3.954
    cornice(b,plan,y,[[-.736,0],[-.42,.656,tide],[-.202,.656,foam],
      [-.117,.712,brass],[.068,.712,limestone],[.113,0,bottle]])
  }
  cornice(b,plan,roofline,[[-.679,0],[-.554,.627,tide],[-.226,.627,limestone],[0,.719,gilt],[.059,0,foam]])
  const dome=circle(16,9.212), h=roofline+8.83
  const top=[[-radius,half],[-radius/2,half],[0,half],[radius/2,half],[radius,half],
    [radius,(half+z)/2],...plan.slice(2),[-radius,(half+z)/2]]
  const aligned=dome.map((v,i)=>dome[(i+14)%16])
  // The rectilinear parapet opens onto a circular gallery. Running the
  // copper in courses lets its folded corners turn through the taper.
  q.round(8.966,roofline,h)
  const count=6, step=(h-roofline)/count
  const cut=f=>top.map(([x,z],i)=>[x+(aligned[i][0]-x)*f,z+(aligned[i][1]-z)*f])
  for(let j=0;j<count;j++) {
    const f=(j+.5)/count, y=roofline+j*step, rim=cut(f)
    course(b,cut(j/count),y,cut((j+1)/count),y+step,[bottle,tide,iron(0x34636c),tide])
    for(let i=0;i<16;i++) {
      const [x,z]=rim[i], [u,v]=rim[(i+1)%16], yaw=Math.atan2(z-v,u-x)
      const midX=(x+u)/2,midZ=(z+v)/2
      const d=Math.min(5.271,Math.hypot(midX,midZ)-7.5)
      solid(midX-d*.5*Math.sin(yaw),y+step*.5,midZ-d*.5*Math.cos(yaw),
        Math.hypot(x-u,z-v),step,d,yaw)
    }
  }
  for(let i=0;i<16;i++) {
    const [x,z]=top[i],[u,v]=aligned[i]
    b.beam([x,roofline,z],[u,h,v],.256,.289,brass)
  }
  kit.cut()
  rotunda(q,dome)
}
