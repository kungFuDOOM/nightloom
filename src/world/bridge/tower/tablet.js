const both=[-1,1]
const black={kind:'iron',color:0x392d3e}
const iron={kind:'iron',color:0x665357}
const bronze={kind:'zinc',color:0xb48058}
const gold={kind:'zinc',color:0xf2be76}
const lead={kind:'zinc',color:0x967468}
const teal={kind:'paint',color:0x396467}
const light={kind:'light',color:0xffb456,glow:-1.95}
const grille={kind:'paint',color:0x583f49,ao:.68}
const cast={kind:'paint',color:0x343044,ao:.57}
const brass={kind:'paint',color:0x94634a,ao:.77}
const steel={kind:'paint',color:0x54616a,ao:.81}

// A pressed bronze seal. Slim strips of raised brass describe a span,
// the river beneath it and the ridged rim of the casting.
function tablet(b,h,face) {
  const y=17.68
  b.rod([0,y,-.093],[0,y,.073],1.104,black,28,1.058)
  b.rod([0,y,.073],[0,y,.119],1.034,bronze,28,1.019)
  b.rod([0,y,.118],[0,y,.156],.937,teal,32,.92)
  // A backing slab extends to the bottom bed, so a runner can transfer
  // directly from the deck onto the stone below the medallion.
  b.box(0,17.094,-.043,1.62,2.736,.216,{kind:'stone',color:0x77575a})
  h.box(0,15.957,.083,1.688,.08,.127,bronze)
  face.solid(0,17.094,.037,1.62,2.736,.191,'bridgewall')
  const pt=(r,t,z) => [r*Math.cos(t),y+r*Math.sin(t),z]
  for (let j=0;j<48;j++) {
    const t=j*Math.PI/24
    h.quad(pt(.946,t,.127),pt(1.015,t,.127),
      pt(1.015,t+.026,.127),pt(.946,t+.018,.127),j%3 ? lead : gold)
    if (j%6===0) h.quad(pt(.843,t-.041,.17),pt(.87,t,.17),
      pt(.843,t+.041,.17),pt(.81,t,.17),gold)
  }
  const ink=(a,b,c,d,tone=bronze,z=.183) => h.quad([a,y+c,z],[b,y+c,z],[b,y+d,z],[a,y+d,z],tone)
  const stroke=(a,b,c,d,w,tone,z=.188) => h.quad([a,y+c,z],[b,y+d,z],
    [b,y+d+w,z],[a,y+c+w,z],tone)
  for (const sign of both) {
    const x=sign*.386
    ink(x-.084,x+.084,-.344,.337,gold)
    ink(x-.118,x+.118,.317,.398,bronze,.193)
    ink(x-.112,x+.112,-.348,-.278,bronze,.194)
    ink(x-.033,x+.033,-.082,.203,teal,.197)
    ink(x-.014,x+.014,.403,.529,gold)
    for (let j=0;j<5;j++) {
      const u=j*.077, v=u+.077
      stroke(sign*u,sign*v,.047+1.71*u*u,.047+1.71*v*v,.029,gold,.198)
      ink(sign*(u-.005),sign*(u+.005),-.116,.051+1.71*u*u,bronze,.179)
    }
    stroke(x,sign*.762,.323,.014,.036,gold,.196)
    ink(.58*sign,.593*sign,-.143,.162,bronze)
  }
  ink(-.763,.763,-.196,-.125,gold,.209)
  for (let j=0;j<3;j++) {
    const span=.69-j*.095
    for (let i=0;i<12;i++) {
      const u=i/6-1, v=u+1/6
      const level=t => -.407-.122*j+.029*Math.sin(t*7.14+j*.72)
      stroke(u*span,v*span,level(u),level(v),.029,j===1 ? gold : lead)
    }
  }
  h.rod([0,y+.589,.162],[0,y+.589,.196],.084,gold,12,.082)
  for (let j=-5;j<=5;j++) {
    if (!j) continue
    const t=Math.PI*.5+j*.169
    h.tri(pt(Math.abs(j)>3 ? .617 : .508,t,.174),pt(.756,t-.026,.174),pt(.726,t+.037,.174),bronze)
  }
}

// An iron fanlight and shutter sit on the lee face. Each wedge has a
// strip of polished metal where the grit has exposed the brass below.
function shutter(b,h) {
  const y=17.596
  b.box(0,16.64,-.032,1.91,1.974,.264,cast)
  b.box(0,16.687,.101,1.61,1.843,.093,{kind:'paint',color:0x204756,ao:.53})
  const pt=(r,t,z)=>[r*Math.cos(t),y+r*Math.sin(t),z]
  for (let j=0;j<14;j++) {
    const u=j*Math.PI/14,v=(j+1)*Math.PI/14
    b.tri(pt(0,0,.097),pt(.88,u,.097),pt(.88,v,.097),cast)
    h.quad(pt(.826,u,.16),pt(.962,u,.16),pt(.962,v,.16),pt(.826,v,.16),
      j%3 ? brass : steel)
    h.quad(pt(.961,u,.16),pt(.961,v,.16),pt(.961,v,-.06),pt(.961,u,-.06),grille)
    h.quad(pt(.205,u,.129),pt(.83,u,.129),pt(.83,u+.043,.129),pt(.205,u+.043,.129),brass)
    h.quad(pt(.195,u,.129),pt(.235,u,.129),pt(.235,v,.129),pt(.195,v,.129),gold)
  }
  h.box(0,y,.19,2.01,.085,.105,brass)
  for (const d of both) {
    const x=.86*d
    h.box(x,16.662,.147,.136,1.901,.121,grille)
    h.box(x,16.642,.212,.039,1.85,.012,brass)
    for (const v of [16.04,17.32]) h.box(x*.81,v,.206,.32,.083,.109,grille)
  }
  for (let i=0;i<8;i++) {
    const a=(i-3.5)*.174
    h.box(a,16.66,.165,.019,1.804,.031,cast)
    h.box(a+.011,16.68,.172,.009,1.742,.033,steel)
  }
  for (let i=0;i<7;i++) {
    const y=16.01+i*.218
    h.quad([-.76,y,.153],[.76,y,.153],[.76,y+.053,.153],[-.76,y+.053,.153],cast)
  }
  h.box(0,15.807,.182,1.52,.106,.044,steel)
}

// The service side has a straight ascent between the two cable bundles.
// Offset it by the rake of the face so a climber clears both saddles.
// Its top opens onto a small grate flush with the stone coping.
function access(b,h,face,site) {
  const x=site.skew ? -.625 : 0
  const z=1.4/site.scale, start=15.69, end=55.57
  const span=end-start, depth=z-.367
  b.push(x,0,depth)
  h.push(x,0,depth)
  shutter(b,h)
  b.pop()
  h.pop()
  b.box(x,16.636,depth*.46,1.846,1.958,depth,cast)
  for (const side of both) {
    const u=x+side*.924
    h.box(u,16.69,depth*.47,.053,1.855,depth*.78,grille)
    for (const y of [15.878,17.486]) h.box(u,y,depth*.5,.073,.086,depth*.98,brass)
  }
  face.solid(x,17.013,depth*.5,1.823,2.651,depth+.229,'bridgewall')
  // A steel duct backs the ladder. The stiles are fixed with iron straps.
  b.box(x,34.94,depth*.432,.81,34.72,depth+.08,grille)
  face.solid(x,34.94,depth*.432,.81,34.72,depth+.08,'bridgewall')
  for (const side of both) {
    const u=x+side*.453
    b.box(u,start+span/2,z,.087,span,.123,grille)
    h.box(u,start+span/2,z+.063,.036,span,.013,brass)
    for (let j=0;j<12;j++) {
      const y=18.891+j*3.075
      h.box(u,y,z-.279,.136,.095,.746,cast)
      h.box(u,y,z+.076,.116,.128,.06,steel)
    }
  }
  // Three faces on each rung. The underside stays dark even at noon.
  for (let j=0;j<107;j++) {
    const y=start+.352+j*.37, a=x-.426, c=x+.426
    const tone=j%9===0 ? gold : steel
    h.quad([a,y-.022,z+.034],[c,y-.022,z+.034],[c,y+.024,z+.034],[a,y+.024,z+.034],tone)
    for (const v of [-.022,.024]) h.quad([a,y+v,z+.034],[c,y+v,z+.034],
      [c,y+v,z-.029],[a,y+v,z-.029],v<0 ? cast : brass)
  }
  face.solid(x,start+span/2,z,.988,span,.123,'bridgewall')
  const land=.859/site.scale
  b.box(x,55.496,land,1.45,.148,1.344/site.scale,grille)
  h.box(x,55.536,z+.105,1.445,.092,.048,brass)
  face.solid(x,55.496,land,1.45,.148,1.344/site.scale)
}

function sconce(b,h,wire,face,x) {
  const y=19.15
  b.box(x,y+.087,.003,.32,.981,.203,iron)
  b.box(x,y+.467,.256,.24,.12,.549,black)
  b.box(x,y,.395,.37,.574,.304,light)
  b.box(x,y+.325,.39,.49,.107,.41,iron)
  b.box(x,y-.326,.384,.443,.127,.369,bronze)
  face.solid(x,y,.254,.428,.782,.553,'bridgewall')
  for (const sign of both) {
    h.box(x+sign*.178,y,.535,.031,.581,.032,black)
    h.box(x+sign*.176,y,.249,.031,.581,.032,black)
  }
  h.box(x,y+.112,.389,.421,.048,.357,bronze)
  h.box(x,y-.194,.394,.404,.036,.337,iron)
  h.box(x,y-.431,.392,.188,.106,.149,black)
  h.beam([x,y+.102,.076],[x,y+.44,.29],.063,.064,bronze)
  wire.bulb(face.point(x,y+.031,.38),.168,0xffb45d,.83)
  face.light(x,y-.299,.805,4.21,0xff8952,.77)
}

// Steel floodlights on hinged feet. Three protected apertures throw a
// wash up each outer shaft. Keep the glass below the lip of the hood.
function uplight(b,wire,face) {
  b.push(face.matrix)
  b.box(0,15.081,-.273,1.04,.395,.469,iron)
  b.box(0,15.196,0,1.34,.183,.717,black)
  b.box(0,15.294,0,1.24,.101,.692,bronze)
  b.box(0,15.374,0,1.082,.112,.492,{kind:'light',color:0xffb55a,glow:-1.47})
  for (const sign of both) {
    b.box(sign*.565,15.354,0,.113,.238,.59,black)
    b.box(sign*.184,15.404,0,.029,.083,.535,iron)
    b.box(0,15.363,sign*.263,1.183,.085,.079,iron)
    b.box(sign*.624,15.28,0,.059,.133,.121,bronze)
  }
  wire.bulb(face.point(0,15.354,.03),.092,0xff9958,.47)
  face.solid(0,15.237,-.04,1.32,.451,.762)
  b.pop()
}

// One relief faces each bank. Stand square to the wall so a round seal
// remains round even on the skew pier.
export function gallery(b,h,wire,site,near) {
  for (const side of both) for (const lamp of both) {
    uplight(b,wire,site.mount(18.65*side+1.39*lamp,3.953))
  }
  for (const sign of both) {
    const face=site.mount(0,3.17*sign,site.yaw+(sign===1 ? 0 : Math.PI))
    b.push(face.matrix)
    h.push(face.matrix)
    if ((sign===1)===near) tablet(b,h,face)
    else access(b,h,face,site)
    for (const side of both) {
      const x=1.39*site.scale*side
      sconce(b,h,wire,face,x)
      h.box(x,17.28,.042,.053,3.06,.066,iron)
      for (const y of [16.193,17.463,18.654]) h.box(x,y,.076,.119,.061,.042,bronze)
    }
    h.pop()
    b.pop()
  }
}
