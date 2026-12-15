// The two river cars. Coordinates in metres from the centre of the belly pan.
// Facing +Z, flat roof at 3, two carrying ropes 96 cm apart at 7.6.
const paint = (color,glow=0)=>({kind:'paint',color,glow})
const steel = color=>({kind:'iron',color})
const shine = (color,glow)=>({kind:'light',color,glow})
const glass = color=>({kind:'glass',color,glow:.33})
const red=paint(0xe7442b,.13), vermilion=paint(0xf15b36,.16), oxblood=paint(0x952a32)
const lip=paint(0xff9260,.12), cream=paint(0xffe3ac,.2), white=paint(0xffefd1,.25)
const ink=steel(0x1e2038), rubber=steel(0x191c2a), blue=steel(0x283451)
const slate=steel(0x495674), silver=steel(0xbcb8b5), bright=steel(0xf1dcc7)
const brass=steel(0xcf8245), amber=shine(0xff9a36,1.48), lamp=shine(0xffde91,1.23)
const signs=[-1,1]

function decal(b,x,y,z,w,h,color,shift=0,top=w) {
  b.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],
    [x+shift+top/2,y+h/2,z],[x+shift-top/2,y+h/2,z],color)
}

function deck(b,x,y,z,w,d,color) {
  b.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],color)
}

function disc(b,x,y,z,rx,ry,color,n=12) {
  const at=i=>[x+rx*Math.cos(i*2*Math.PI/n),y+ry*Math.sin(i*2*Math.PI/n),z]
  for(let i=1;i<n-1;i++) b.tri(at(0),at(i),at(i+1),color)
}

// Raised vitreous enamel. The slash climbs like the rope behind a car.
export function seal(b,x,y,z,r) {
  disc(b,x,y,z,r*1.06,r*1.06,ink,20)
  disc(b,x,y,z+.005,r,r,white,20)
  decal(b,x-.39*r,y,z+.01,.475*r,1.56*r,paint(0x154382,.16),.78*r)
  decal(b,x,y,z+.014,1.54*r,.49*r,0xac2939,.04*r)
  decal(b,x,y+.04*r,z+.017,1.54*r,.4*r,red,.04*r)
  decal(b,x-.15*r,y+.17*r,z+.02,1.12*r,.055*r,lip)
}

function digit(number,mark) {
  if(number===1) {
    mark(.023,0,.205,1)
    mark(-.134,.318,.173,.248,.173)
    mark(0,-.418,.546,.164)
  } else {
    mark(0,.409,.432,.182)
    mark(-.224,.33,.175,.211,.109)
    mark(.208,.33,.189,.202,-.104)
    mark(-.202,-.05,.21,.594,.397)
    mark(-.206,-.37,.203,.259)
    mark(0,-.41,.61,.18)
  }
}

function numeral(b,number,x,y,z,h,style) {
  digit(number,(dx,dy,w,d,s=0)=>decal(b,x+dx*h,y+dy*h,z,w*h,d*h,style,s*h))
}

// Rounded quarter panels return further down the sides than across the ends.
// The width and depth at the four window posts stay fixed through the rolls.
const half=1.744, length=4.124, sideRun=3.54, endRun=1.32
function skin(b,far) {
  const steps=far?1:4
  function hoop(y,inset) {
    const out=[]
    for(let i=0;i<4;i++) {
      const sx=i<2?1:-1, sz=i===0||i===3?1:-1
      for(let j=0;j<=steps;j++) {
        const a=(i+j/steps)*Math.PI/2
        out.push([sx*endRun+(half-endRun-inset)*Math.sin(a),y,
          sz*sideRun+(length-sideRun-inset)*Math.cos(a)])
      }
    }
    return out
  }
  function courses(bottom,rows,top,hollow=false) {
    let previous
    for(const [y,inset,tone] of rows) {
      const rim=hoop(y,inset)
      for(let i=0;i<rim.length;i++) {
        const j=(i+1)%rim.length
        if(previous)b.quad(previous[i],previous[j],rim[j],rim[i],tone)
        else b.tri([0,y,0],rim[j],rim[i],bottom)
      }
      previous=rim
    }
    if(hollow) {
      const sill=hoop(1,.102), floor=hoop(.267,.102)
      for(let i=0;i<sill.length;i++){
        const j=(i+1)%sill.length
        b.quad(previous[i],previous[j],sill[j],sill[i],slate)
        b.quad(sill[i],sill[j],floor[j],floor[i],blue)
      }
      previous=floor
    }
    const y=previous[0][1]
    for(let i=0;i<previous.length;i++)b.tri([0,y,0],previous[i],previous[(i+1)%previous.length],top)
  }
  courses(ink,far?[
    [0,.18],[.22,0,blue],[.751,0,red],[.94,0,cream],[1,0,ink]
  ]:[
    [.027,.244],[.071,.146,blue],[.109,.075,slate],[.174,.043,ink],
    [.211,.028,oxblood],[.265,0,red],[.312,0,vermilion],[.333,.004,oxblood],
    [.358,0,lip],[.747,0,red],[.777,0,white],[.805,0,red],[.946,0,cream],
    [.963,-.017,bright],[.987,-.017,ink],[1,.001,blue]
  ],slate,!far)
  courses(paint(0x9c6354,.41),far?[
    [2.49,0],[2.785,0,red],[3,.18,vermilion]
  ]:[
    [2.49,0],[2.548,-.008,ink],[2.594,0,oxblood],[2.761,0,red],
    [2.794,-.023,lip],[2.823,-.023,oxblood],[2.891,.012,red],
    [2.953,.079,vermilion],[2.986,.179,lip],[3,.243,paint(0xbf795e)]
  ],paint(0xbf7462))
}

function corner(b,s) {
  const at=(a,y,r=0)=>[s*(endRun+(.424+r)*Math.sin(a)),y,sideRun+(.584+r)*Math.cos(a)]
  // A single bent pane between each pair of red posts.
  for(let i=0;i<4;i++){
    const a=i*Math.PI/8,c=a+Math.PI/8
    b.quad(at(a,2.002+.106*i),at(c,2.108+.106*i),at(c,2.5),at(a,2.5),glass(i<2?0x425e78:0x6e8d9d))
    b.quad(at(a,1),at(c,1),at(c,1.204-.04*i),at(a,1.244-.04*i),glass(0x445675))
    b.quad(at(a,2.374,.008),at(c,2.374,.008),at(c,2.407,.008),at(a,2.407,.008),blue)
    b.rod(at(a,1.162,-.094),at(c,1.162,-.094),.022,brass,5,.022,false)
  }
  b.quad(at(.04,1.641),at(.15,1.664),at(.836,2.51,.009),at(.58,2.51,.009),glass(0x9cc2cb))
  b.tri(at(.22,1.56),at(1.04,2.51,.016),at(.966,2.51,.016),glass(0xbfdfdb))
}

function pane(b,x,z,w,k) {
  const l=x-w/2, r=x+w/2
  // Leave real daylight between the reflected cuts of sky and river.
  const a=[2.12,2.318,2.198,2.334][k%4]
  b.quad([l,a,z],[r,2.363,z],[r,2.504,z],[l,2.504,z],glass(k%2?0x35546d:0x536886))
  b.quad([l,1,z],[r,1,z],[r,1.021+.054*(k%3),z],[l,1.103,z],glass(0x415473))
  if(k%3===0) {
    decal(b,l+w*.224,1.97,z+.005,.049*w,.999,glass(0x7199b5),.385*w,.179*w)
    b.tri([l+.37*w,1.58,z+.009],[l+.753*w,2.473,z+.009],[l+.703*w,2.473,z+.009],glass(0x9dc8d6))
  } else {
    b.tri([r-.42*w,2.132,z+.004],[r-.22*w,2.478,z+.004],[r-.396*w,2.478,z+.004],glass(0x89acc1))
  }
  // Dark rubber strips knit the sightline into one long window.
  decal(b,x,2.461,z+.011,w,.079,rubber)
  decal(b,x,2.42,z+.014,w,.017,slate)
  decal(b,x,1.021,z+.01,w,.048,rubber)
  for(const s of signs) {
    const edge=x+s*(w/2-.085)
    b.tri([edge,2.432,z+.017],[edge+s*.097,2.315,z+.017],[edge+s*.097,2.433,z+.017],ink)
    b.tri([edge,1.044,z+.017],[edge+s*.094,1.04,z+.017],[edge+s*.094,1.124,z+.017],ink)
  }
}

function jamb(b,x,z,w,finish) {
  b.box(x,1.744,z-.028,w,1.521,.092,rubber)
  decal(b,x,1.742,z+.022,w*.717,1.506,finish)
  decal(b,x-w*.318,1.754,z+.026,.015,1.48,finish===red?lip:silver)
}

function chip(b,x,y,z,scale) {
  b.quad([x,y,z],[x+.067*scale,y-.021,z],[x+.284*scale,y+.011,z],[x+.086*scale,y+.013,z],oxblood)
  b.tri([x+.015*scale,y-.004,z+.002],[x+.069*scale,y-.022,z+.002],[x+.166*scale,y-.009,z+.002],silver)
  b.tri([x+.11*scale,y-.021,z+.003],[x+.21*scale,y-.013,z+.003],[x+.186*scale,y-.032,z+.003],lip)
}

function end(b,number,far) {
  const z=length
  if(far) {
    for(const x of [-endRun,0,endRun])decal(b,x,1.742,z,.124,1.52,x===0?ink:red)
    decal(b,0,2.657,z+.022,.731,.13,amber)
    decal(b,0,2.343,z-.04,2.65,.311,glass(0x415473))
    return
  }
  for(const s of signs) {
    jamb(b,s*endRun,z,.145,red)
    pane(b,s*endRun*.5,z,endRun,s>0?3:1)
    // The waist stripe dips in two wings to meet the badge.
    b.quad([s*1.302,.806,z+.005],[s*.105,.471,z+.005],[s*.106,.758,z+.005],[s*1.298,.915,z+.005],cream)
    b.quad([s*1.23,.755,z+.009],[s*.21,.424,z+.009],[s*.21,.448,z+.009],[s*1.23,.775,z+.009],cream)
    const x=s*1.119
    b.rod([x,.541,z-.005],[x,.541,z+.052],.112,ink,12,.1)
    disc(b,x,.541,z+.056,.085,.085,brass)
    disc(b,x,.541,z+.061,.073,.073,amber)
    disc(b,x-.01,.556,z+.065,.047,.033,lamp,8)
    decal(b,x,2.658,z+.007,.174,.097,oxblood)
    decal(b,x,2.658,z+.016,.144,.076,shine(0xff6244,1.35))
    b.rod([x,1.169,z-.203],[x,1.169,z-.047],.023,slate,5)
    // Wipers parked together over the lower edge.
    const pivot=s*.131
    b.rod([pivot,1.048,z+.034],[s*.736,1.136,z+.043],.014,ink,5)
    b.beam([s*.361,1.118,z+.044],[s*1.182,1.18,z+.046],.024,.018,rubber)
  }
  jamb(b,0,z,.081,blue)
  b.rod([-1.33,1.166,z-.144],[1.33,1.166,z-.144],.026,brass,6)
  seal(b,0,.676,z+.017,.303)
  numeral(b,number,.698,.462,z+.018,.211,white)
  chip(b,-.968,.377,z+.009,.774)
  // The beacon is recessed under a rain hood with amber shoulders.
  b.box(0,2.667,z+.024,.86,.218,.083,blue)
  decal(b,0,2.668,z+.07,.774,.156,amber)
  decal(b,0,2.675,z+.072,.514,.115,lamp)
  for(const x of [-.281,-.189,.189,.281])decal(b,x,2.667,z+.074,.016,.154,brass)
  b.box(0,2.787,z+.02,.945,.039,.11,oxblood)
}

function leaves(b) {
  const z=half+.028
  b.box(0,.231,z-.026,2.172,.068,.098,ink)
  decal(b,0,.24,z+.028,2.079,.035,bright)
  b.box(0,2.565,z-.02,2.172,.111,.09,oxblood)
  decal(b,0,2.56,z+.028,1.818,.034,brass)
  for(const s of signs) {
    const x=.496*s
    decal(b,x,.617,z,.99,.721,ink)
    decal(b,x,.63,z+.005,.942,.704,oxblood)
    decal(b,x,.633,z+.009,.866,.684,vermilion)
    decal(b,x,.476,z+.012,.763,.353,red)
    decal(b,x,.866,z+.015,.94,.132,cream)
    decal(b,x,.756,z+.015,.94,.034,white)
    decal(b,x,.334,z+.016,.75,.049,oxblood)
    pane(b,x,z-.011,.921,s>0?4:2)
    jamb(b,.969*s,z-.004,.126,red)
    jamb(b,.039*s,z,.073,oxblood)
    for(const e of [.033,.966])decal(b,s*e,.623,z+.018,.043,.728,ink)
    b.box(1.044*s,1.366,z-.028,.046,2.204,.087,blue)
    const u=.133*s
    b.box(u,1.088,z-.004,.08,.267,.048,blue)
    decal(b,u,1.09,z+.024,.041,.201,silver)
    decal(b,s*.714,1.241,z+.008,.211,.151,cream)
    decal(b,s*.714,1.272,z+.011,.19,.063,oxblood)
    for(let i=0;i<3;i++)decal(b,s*.712,1.186+i*.016,z+.013,.128,.009,slate)
    decal(b,x,1.362,z+.017,.873,.019,silver)
  }
}

function side(b,number,k,far) {
  const z=half
  if(far) {
    for(const x of [-sideRun,-2.286,-1.022,0,1.022,2.286,sideRun])decal(b,x,1.75,z,.115,1.54,Math.abs(x)===2.286?blue:red)
    decal(b,0,1.369,z+.004,.047,2.23,ink)
    decal(b,0,2.343,z-.04,7.08,.311,glass(0x475775))
    decal(b,0,2.636,z+.022,.362,.071,amber)
    return
  }
  leaves(b)
  for(const s of signs) {
    const a=2.286*s
    jamb(b,sideRun*s,z,.154,red)
    jamb(b,a,z,.094,blue)
    pane(b,2.913*s,z,1.254,s>0?0:k+1)
    pane(b,1.668*s,z,1.236,s>0?k+2:3)
    // Rail, little stanchions and a return to the end posts.
    b.rod([1.04*s,1.159,z-.108],[sideRun*s,1.159,z-.108],.024,brass,6)
    for(const x of [a,1.06*s,3.52*s])b.rod([x,1.159,z-.108],[x,1.159,z-.02],.018,slate,5)
    decal(b,a,.539,z+.008,.016,.418,oxblood)
    decal(b,a+.016,.539,z+.008,.015,.391,lip)
    for(const y of [.419,.699])disc(b,a-.056,y,z+.015,.015,.015,silver,6)
    for(let j=0;j<9;j++) {
      const u=(2.968+j*.051)*s
      decal(b,u,.502,z+.011,.031,.186,oxblood,.032)
      decal(b,u+.008,.508,z+.014,.014,.169,0x602438,.032)
    }
    decal(b,1.879*s,2.703,z+.009,1.486,.026,lip)
    decal(b,2.84*s,2.677,z+.008,.438,.018,oxblood)
    decal(b,2.623*s,.357,z+.011,.243,.024,bright)
    chip(b,3.381*s,.317,z+.014,-1.38*s)
    chip(b,1.229*s,.408,z+.014,.773*s)
    chip(b,2.751*s,.718,z+.014,-1.43*s)
  }
  numeral(b,number,1.617,.553,z+.018,.331,white)
  seal(b,-1.557,.581,z+.015,.252)
  // A small re-painted service panel with its shop plate still attached.
  decal(b,1.941,.532,z+.012,.242,.132,blue)
  decal(b,1.941,.554,z+.016,.196,.037,brass)
  decal(b,1.922,.503,z+.016,.149,.016,cream)
  decal(b,0,2.692,z+.008,.456,.126,oxblood)
  decal(b,0,2.694,z+.015,.359,.062,amber)
}

function tubing(b,points,r,color) {
  for(let i=1;i<points.length;i++)b.rod(points[i-1],points[i],r,color,5,r,false)
}

// Two enamelled steel forks pivot below a short walking beam. Each end of
// that beam carries a pair of closely spaced wheels on each track rope.
function hanger(b,far) {
  b.box(0,3.085,0,.932,.171,2.278,blue)
  for(const s of signs) {
    for(const t of signs) {
      const x=.332*s
      b.beam([x,3.143,1.006*t],[x,6.891,.057*t],.16,.209,blue)
      if(far)continue
      b.box(x,3.192,1.018*t,.247,.137,.369,slate)
      b.beam([x,3.245,1.023*t],[x,6.631,.174*t],.192,.052,slate)
      b.beam([x,3.315,.923*t],[x,6.721,.076*t],.216,.048,ink)
      b.beam([x,3.316,.948*t],[x,3.536,.9*t],.173,.236,brass)
      b.beam([x,3.422,.941*t],[x,3.448,.928*t],.18,.241,cream)
      b.push(x,0,0,s*Math.PI/2)
      const e=-s*t
      decal(b,e*.945,5.015,.084,.032,3.222,0x6e7c91,-e*.806)
      decal(b,e*.924,3.356,.098,.084,.31,ink,-e*.08,.044)
      decal(b,e*.918,3.265,.117,.034,.074,silver)
      b.pop()
    }
    if(far)continue
    b.box(0,3.261,1.008*s,.914,.157,.137,blue)
    b.box(0,4.853,.578*s,.79,.083,.105,slate)
    b.box(0,6.545,.172*s,.776,.106,.126,slate)
    b.beam([-.32,3.25,.969*s],[.332,4.855,.578*s],.061,.057,blue)
    b.beam([.332,4.855,.578*s],[-.319,6.532,.177*s],.049,.049,blue)
    // Flex conduit. Leave a short loop at the bearing.
    tubing(b,[[.489*s,3.031,1.187*s],[.509*s,3.329,1.081*s],[.49*s,4.872,.688*s],
      [.458*s,6.411,.344*s],[.516*s,6.614,.322*s],[.424*s,6.938,.234*s],[.262*s,7.028,.188*s]],.025,ink)
    b.box(.479*s,4.872,.685*s,.056,.058,.067,silver)
    b.box(.429*s,3.333,1.073*s,.171,.046,.102,silver)
    b.push(0,0,0,s*Math.PI/2)
    disc(b,0,6.855,.492,.236,.236,slate,14)
    disc(b,0,6.855,.504,.178,.178,ink,14)
    disc(b,0,6.855,.521,.126,.126,brass,10)
    disc(b,0,6.855,.528,.081,.081,bright,6)
    for(const t of signs) {
      disc(b,t*.582,4.855,.431,.065,.065,slate,8)
      disc(b,t*.582,4.855,.439,.034,.034,silver,6)
      disc(b,t*1.002,3.233,.471,.089,.089,ink,8)
      disc(b,t*1.002,3.233,.478,.055,.055,silver,6)
    }
    b.pop()
  }
  if(!far)b.rod([-.49,6.855,0],[.49,6.855,0],.217,blue,12)
}

function carriage(b,far) {
  if(far) {
    b.box(0,7.048,0,.758,.489,1.815,blue)
    for(const s of signs)b.box(.426*s,7.55,0,.402,.688,3.13,ink)
    return
  }
  b.box(0,7.122,0,.711,.291,2.123,blue)
  for(const s of signs) {
    b.box(.28*s,7.174,0,.227,.199,2.566,slate)
    b.box(.338*s,7.528,0,.074,.367,2.93,ink)
    b.box(.38*s,7,0,.154,.318,.457,ink)
  }
  b.box(0,7.436,0,.644,.421,.867,slate)
  b.box(0,7.671,0,.596,.123,.978,ink)
  for(const t of signs) {
    b.rod([-.649,7.334,1.044*t],[.649,7.334,1.044*t],.12,ink,9)
    for(const s of signs) {
      b.beam([.612*s,7.292,.891*t],[.612*s,7.85,.708*t],.104,.159,blue)
      b.beam([.612*s,7.292,1.208*t],[.612*s,7.85,1.38*t],.104,.159,blue)
      b.box(.62*s,7.32,1.046*t,.123,.15,.569,blue)
      b.box(.623*s,7.858,1.046*t,.089,.127,.821,slate)
      b.push(0,0,0,s*Math.PI/2)
      const u=-s*t
      disc(b,1.046*u,7.351,.694,.118,.118,slate,10)
      disc(b,1.046*u,7.351,.703,.068,.068,brass,8)
      decal(b,u*1.225,7.649,.685,.054,.271,silver,u*.103)
      decal(b,u*.858,7.625,.685,.052,.212,brass,-u*.084)
      b.pop()
    }
    for(const j of signs) {
      const z=(1.043+j*.326)*t
      b.rod([-.696,7.873,z],[.696,7.873,z],.058,ink,7)
      for(const s of signs) {
        b.rod([.378*s,7.873,z],[.572*s,7.873,z],.194,rubber,12)
        b.rod([.434*s,7.873,z],[.527*s,7.873,z],.198,silver,12,.198,false)
        b.push(0,0,z,s*Math.PI/2)
        disc(b,0,7.873,.68,.093,.093,ink,10)
        disc(b,0,7.873,.701,.051,.051,bright,6)
        b.pop()
      }
    }
    b.push(0,0,0,t<0?Math.PI:0)
    b.box(.612,7.492,0,.157,.386,.639,blue)
    b.box(.615,7.677,0,.165,.064,.657,slate)
    b.push(0,0,0,Math.PI/2)
    decal(b,0,7.497,.698,.47,.156,brass)
    for(let i=0;i<3;i++)decal(b,.142*i-.198,7.496,.703,.077,.156,ink,.085)
    b.pop()
    b.box(0,7.861,1.59,.396,.141,.176,blue)
    decal(b,0,7.859,1.689,.229,.069,amber)
    b.box(0,7.844,1.413,.136,.106,.346,ink)
    b.pop()
  }
}

function roof(b,number) {
  for(let i=0;i<2;i++){
    const s=i?-1:1
    b.push(0,0,0,i*Math.PI)
    // A pair of narrow walkways. The bolt heads, inspection covers and
    // scuffed white numerals are almost flush with the walking plane.
    deck(b,0,3.004,1.819,2.99,3.631,paint(i?0xc07863:0xc17a62))
    deck(b,0,3.008,1.071,1.514,.587,0x86474b)
    deck(b,0,3.012,1,.994,.518,blue)
    deck(b,0,3.009,2.122,2.975,.041,oxblood)
    deck(b,0,3.011,2.15,2.97,.02,lip)
    deck(b,0,3.011,3.526,2.906,.022,oxblood)
    deck(b,.977,3.013,0,.724,6.65,paint(0x785056))
    deck(b,.978,3.017,0,.639,6.58,paint(0x94615a))
    deck(b,.669,3.019,0,.024,6.56,paint(0xecc394))
    for(let j=0;j<21;j++) {
      const z=j*.308-3.08
      deck(b,.981,3.02,z,.511,.037,0x835456)
      deck(b,.98,3.021,z-.025,.504,.014,0xb7856f)
    }
    b.rod([1.432,3.026,-3.37],[1.432,3.026,3.37],.025,silver,6)
    for(const z of [-3.31,-2.122,-1,1,2.122,3.31]) {
      b.box(1.433,3.027,z,.088,.062,.067,blue)
      deck(b,1.435,3.063,z,.072,.045,bright)
    }
    // Hinge strip, pressure relief louvres and a red release pull.
    deck(b,0,3.012,2.803,1.123,.998,ink)
    deck(b,0,3.016,2.803,1.068,.938,silver)
    deck(b,0,3.019,2.803,.984,.835,slate)
    for(const t of signs) {
      b.box(.302*t,3.028,2.316,.165,.052,.078,blue)
      deck(b,.302*t,3.057,2.316,.119,.042,silver)
      for(let j=0;j<8;j++) {
        const z=2.475+j*.093
        deck(b,.413*t,3.021,z,.091,.047,ink)
        deck(b,.413*t,3.024,z+.019,.091,.012,silver)
      }
    }
    deck(b,0,3.021,3.207,.325,.098,ink)
    deck(b,0,3.023,3.211,.278,.053,vermilion)
    // Mark the hatch from above, legible from either approach.
    const mark=(dx,dz,w,d,offset=0)=>{
      const x=dx*.715,z=2.798-dz*.715
      b.quad([x-w*.358,3.023,z+d*.358],[x+w*.358,3.023,z+d*.358],
        [x+w*.358+offset*.715,3.023,z-d*.358],[x-w*.358+offset*.715,3.023,z-d*.358],white)
    }
    digit(number,mark)
    b.tri([-.31,3.025,2.582],[.201,3.025,2.549],[.291,3.025,2.532],slate)
    deck(b,-.063*s,3.027,2.641,.039,.018,slate)
    // Skid rubs and a few bleached patches where the primer shows.
    for(let j=0;j<9;j++) {
      const x=.157+j*.13
      const z=3.646+Math.sin(3.82*j+s)*.077+.048
      b.tri([x,3.01,z],[x+.154,3.01,z+.017+.021*(j%3)],[x+.184+.038*(j%4),3.01,z+.024],j%2?0xd28261:0x915051)
    }
    deck(b,0,3.013,1.668,.743,.369,paint(0x8c4848))
    for(let j=0;j<5;j++){
      deck(b,0,3.017,1.54+j*.064,.683,.043,oxblood)
      deck(b,0,3.021,1.55+j*.064,.683,.012,lip)
    }
    b.pop()
  }
}

// The sill is just below waist height. Put the figures inside the car so
// they keep their depth order past both the side and the corner windows.
const outfits={
  pilot:[0x313d5a,0xdda854,0x9c5540,0x302334],
  camera:[0x347c76,0xe77a42,0xc37e5f,0x231e36],
  paper:[0x694659,0xaa9494,0xc78863,0xbaa695],
  coffee:[0x544365,0xb45b66,0xeaa680,0x512934],
  pack:[0xb46a42,0x2a4d6b,0x925143,0x322638],
  book:[0x384d72,0xd67442,0xd8815a,0x452a39],
  call:[0x9c3544,0xe4ac63,0x8d4836,0x272338],
  rain:[0x435164,0xb68e61,0xe5a37e,0x2e1c34],
  sightseer:[0xc39045,0x883748,0x6a3e39,0x251d37]
}

function passenger(b,x,z,yaw,h,style) {
  const [fabric,edge,tone,dye]=outfits[style]
  const coat={kind:'cloth',color:fabric,glow:.09}, scarf={kind:'cloth',color:edge,glow:.24}
  const skin={kind:'plain',color:tone,glow:.24}, hair={kind:'cloth',color:dye}
  const reader=style==='paper'||style==='book', operator=style==='pilot'
  const phone=style==='call', photo=style==='camera', cup=style==='coffee'
  const slim=phone||style==='book'||cup, shoulder=slim ? .165:.197
  b.push(x,h,z,yaw)
  // Flat facets on the lapels, softer edges on sleeves and hats.
  const cut=[[.98-h,shoulder,.133],[-.079,shoulder+.014,.124],[.016,.089,.084]]
  const row=(i,y,w,d)=>[w*Math.sin(i*Math.PI/4),y,d*Math.cos(i*Math.PI/4)]
  for(let i=0;i<8;i++){
    const point=(n,j)=>row(i+j,...cut[n])
    b.quad(point(0,0),point(0,1),point(1,1),point(1,0),coat)
    b.quad(point(1,0),point(1,1),point(2,1),point(2,0),coat)
  }
  for(const s of signs) {
    const knee=[s*.111,.703-h,.031]
    b.rod([s*.076,1.089-h,-.003],knee,.102,blue,6,.076,false)
    b.rod(knee,[s*.119,.34-h,.025*s],.079,ink,6,.058,false)
    b.sphere(s*.119,.324-h,.063+.025*s,.076,.056,.132,rubber,6,3)
    deck(b,s*.119,.278-h,.067,.183,.316,ink)
  }
  b.rod([0,-.018,0],[0,.132,.035],.068,skin,6,.046,false)
  b.rod([0,-.046,0],[0,.041,.008],.118,scarf,8,.1)
  if(!operator) {
    b.tri([-.076,.026,.115],[.068,-.038,.137],[-.035,-.316,.157],scarf)
    b.tri([.018,-.056,.132],[.094,-.053,.117],[.049,-.29,.16],scarf)
  }
  const hand=(s,elbow,wrist)=>{
    const upper=[s*shoulder*.889,-.064,.003]
    b.rod(upper,elbow,.086,coat,6,.066)
    b.sphere(...upper,.087,.076,.081,coat,5,3)
    b.rod(elbow,wrist,.069,coat,6,.047)
    b.sphere(...wrist,.048,.062,.043,skin,5,3)
  }
  for(const s of signs){
    if(photo)hand(s,[.246*s,-.196,.201],[.102*s,.132,.292])
    else if(reader)hand(s,[.212*s,-.35,.107],[.135*s,-.204,.344])
    else if((cup||phone)&&s===1)hand(s,[.227,-.192,.169],phone?[.113,.146,.09]:[.076,-.026,.241])
    else if(operator)hand(s,[.195*s,-.385,.112],[s*.154,-.532,.36])
    else hand(s,[.216*s,-.367,.057],[.135*s,-.546,.135])
  }
  // A narrow rim of shadow over the eyes. Watch caps, a conductor's peak,
  // a braid and a high bun break up the line of heads seen from below.
  b.push(0,.179,reader ? .108:.047,reader ? .09:operator||photo?0:-.212)
  b.sphere(0,0,0,.099,.134,.111,skin,8,5)
  b.sphere(0,.054,-.036,.117,.119,.112,hair,8,4)
  b.sphere(0,-.024,.101,.019,.026,.027,skin,5,3)
  for(const s of signs) {
    b.tri([s*.021,.014,.112],[s*.067,.022,.091],[s*.05,.004,.105],rubber)
    b.tri([s*.096,.021,.069],[s*.088,-.067,.037],[s*.101,.091,.012],hair)
  }
  decal(b,0,-.067,.098,.033,.008,0x762c40)
  if(operator||style==='rain'){
    b.rod([0,.049,0],[0,.128,-.011],.115,blue,9,.139)
    b.rod([0,.058,0],[0,.078,0],.119,operator?brass:scarf,9,.12,false)
    b.sphere(0,.043,.117,.125,.017,.088,ink,8,3)
    if(operator)disc(b,0,.102,.129,.023,.025,cream,6)
  } else if(photo||style==='pack'){
    b.rod([0,.043,0],[0,.203,-.039],.126,scarf,8,.064)
    b.rod([0,.04,0],[0,.09,0],.132,scarf,8,.13)
    decal(b,0,.072,.136,.051,.033,cream)
  } else if(phone||style==='sightseer') {
    b.sphere(0,.179,-.107,.112,.111,.115,hair,7,4)
    b.rod([0,.088,-.064],[0,.113,-.079],.088,scarf,7,.086)
    for(const s of signs)disc(b,.094*s,-.059,.043,.017,.025,brass,7)
  } else if(cup||style==='book'){
    b.sphere(-.013,.018,-.068,.139,.162,.102,hair,7,4)
    b.rod([-.053,.047,-.097],[-.112,-.239,-.132],.074,hair,6,.052)
  }
  if(reader||style==='rain'){
    for(const s of signs) {
      disc(b,s*.042,.009,.113,.033,.025,ink,7)
      decal(b,s*.042,.018,.116,.034,.007,silver,.006)
    }
    decal(b,0,.011,.115,.035,.009,ink)
  }
  b.pop()
  if(photo){
    b.box(0,.155,.321,.191,.129,.087,ink)
    b.box(0,.218,.326,.096,.034,.082,silver)
    b.rod([0,.154,.348],[0,.154,.421],.062,blue,8)
    disc(b,0,.154,.424,.044,.044,0x0c1528,8)
    disc(b,-.014,.17,.428,.012,.01,0x92c4d4,6)
  } else if(reader){
    const news=style==='paper', w=news ? .243:.166, y=news ? .109:.052
    for(const s of signs){
      b.quad([0,-.248,.408],[w*s,-.178,.321],[w*s,y,.378],[0,y-.055,.459],news?cream:paint(0xb34443))
      b.quad([0,y-.057,.459],[w*s,y,.378],[w*s,y+.012,.367],[0,y-.04,.448],white)
      for(let i=0;i<(news?4:1);i++){
        const z=.46-i*.006,h=y-.086-i*.034
        b.quad([.022*s,h,z],[w*s*.83,h+.041,z-.056],[w*s*.83,h+.05,z-.056],[.022*s,h+.011,z],news?slate:brass)
      }
    }
  } else if(phone) b.box(.096,.18,.082,.031,.137,.081,ink)
  else if(cup) {
    b.rod([.029,-.104,.249],[.029,.056,.249],.044,red,7,.063)
    b.rod([.029,.055,.249],[.029,.074,.249],.069,cream,7)
  } else if(operator){
    for(let i=0;i<4;i++)disc(b,0,-.119-i*.092,.142,.013,.013,brass,6)
    decal(b,-.091,-.151,.129,.054,.031,cream)
  } else if(style==='pack') {
    b.box(0,-.256,-.151,.323,.444,.177,blue)
    b.box(0,-.295,-.238,.264,.217,.065,scarf)
    decal(b,0,-.23,-.279,.198,.024,cream)
    for(const s of signs)b.beam([.104*s,-.019,-.119],[.149*s,-.046,.113],.044,.024,ink)
  }
  b.pop()
}

function interior(b,number,far) {
  for(const s of signs) {
    if(far) {
      b.push(0,0,0,s*Math.PI/2)
      for(const x of [-2.911,-1.582,.466]) {
        decal(b,x,1.332,1.123,.482,.692,blue,0,.353)
        decal(b,x,1.792,1.123,.202,.252,ink)
      }
      b.pop()
      continue
    }
    deck(b,0,.269,1.834*s,2.995,3.628,blue)
    deck(b,0,.274,2.23*s,2.895,2.766,0x34324a)
    // Under-sill shade. Reading lights mounted just above the grab poles.
    b.box(1.209*s,2.435,0,.176,.117,7.113,0x915c54)
    b.box(1.209*s,2.384,0,.143,.069,6.944,shine(0xffd281,.94))
    b.rod([.715*s,2.247,-3.387],[.715*s,2.247,3.387],.029,brass,6)
    for(const z of [-3.315,-.914,.914,3.315]){
      b.rod([.715*s,.27,z],[.715*s,2.49,z],.023,silver,6)
      deck(b,.715*s,.278,z,.132,.132,ink)
    }
    for(const z of [-2.497,-2.021,.388,1.721,2.327]){
      const p=(u,y)=>[.715*s,y,z+u]
      tubing(b,[p(0,2.249),p(-.091,2.078),p(.091,2.078),p(0,2.249)],.014,brass)
    }
    b.box(0,2.431,3.724*s,2.87,.084,.16,ink)
    b.box(0,2.402,3.724*s,2.51,.058,.114,lamp)
  }
  if(far)return
  const f=number===1?1:-1
  b.push(0,0,0,f>0?0:Math.PI)
  b.box(-.588,.747,3.771,.756,.961,.436,ink)
  deck(b,-.588,1.239,3.771,.661,.334,blue)
  for(let i=0;i<5;i++)deck(b,-.81+i*.1,1.246,3.75,.064,.081,i%2?lamp:0x5ac3ab)
  passenger(b,-.489,3.26,-.115,1.731,'pilot')
  passenger(b,1.137,2.774,1.163,1.657,f>0?'camera':'paper')
  passenger(b,1.119,1.609,2.436,1.542,f>0?'call':'coffee')
  passenger(b,-1.157,2.365,-1.073,1.712,f>0?'pack':'sightseer')
  passenger(b,.422,.391,-.988,1.634,f>0?'paper':'book')
  passenger(b,-1.16,-1.639,-1.672,1.592,f>0?'coffee':'camera')
  passenger(b,-.344,-3.427,3.71,1.661,f>0?'sightseer':'pack')
  passenger(b,1.037,-2.866,1.912,1.754,f>0?'rain':'call')
  b.pop()
}

// Flush crossbearers and paired inspection panels seen from the water.
function underside(b) {
  const panel=steel(0x48516a), edge=steel(0x727787)
  for(const s of signs) {
    deck(b,0,.021,s*1.91,2.781,3.706,panel)
    deck(b,0,.019,s*2.209,2.616,2.939,slate)
    for(let j=0;j<4;j++){
      const z=s*(.964+j*.796)
      deck(b,0,.016,z,2.696,.094,blue)
      deck(b,0,.014,z+.037,2.686,.023,edge)
    }
    b.box(1.174*s,.019,0,.126,.034,7.35,ink)
    deck(b,1.196*s,0,0,.038,7.343,edge)
    deck(b,0,.012,1.801*s,1.201,1.477,ink)
    deck(b,0,.009,1.801*s,1.048,1.402,panel)
    for(let j=0;j<6;j++)deck(b,0,.006,(1.301+j*.19)*s,.821,.093,blue)
    for(const t of signs) {
      deck(b,.872*t,.013,3.217*s,.292,.282,blue)
      deck(b,.872*t,.009,3.217*s,.176,.172,brass)
      deck(b,.872*t,.004,3.217*s,.115,.115,shine(0xff9a42,.78))
    }
  }
}

// Supply a second Batch to pitch just the carriage around [0,6.855,0].
// Both batches are drawn in the same coordinates.
export function cabin(b,number=1,far=false,trolley=b) {
  skin(b,far)
  hanger(b,far)
  interior(b,number,far)
  carriage(trolley,far)
  if(!far){
    roof(b,number)
    underside(b)
  }
  for(let k=0;k<2;k++) {
    b.push(0,0,0,k*Math.PI)
    end(b,number,far)
    if(!far) for(const s of signs)corner(b,s)
    b.pop()
    b.push(0,0,0,k*Math.PI+Math.PI/2)
    side(b,number,k,far)
    b.pop()
  }
}
