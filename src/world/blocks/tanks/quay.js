const navy={kind:'iron',color:0x384250}
const ink={kind:'iron',color:0x242839}
const rust={kind:'iron',color:0x7a4846}
const zinc={kind:'zinc',color:0x9e9991}
const rope={kind:'wood',color:0xb5845a}
const pale={kind:'paint',color:0xe1c4a2}
const gold={kind:'paint',color:0xd99237}
const teal={kind:'paint',color:0x377079}
const sides=[-1,1]

// A roof-level travelling hoist, on tracks set into the tar.
function gantry(b, {solid, fine}, coat) {
  const trim=coat===teal ? gold : {kind:'paint',color:0xb45135}
  const load=-2.23, span=4.64
  for (const s of sides) {
    const x=s*span
    b.box(x,.093,0,.39,.194,5.92,navy)
    solid(.39,5.92,.19,0,x)
    b.box(x,.356,0,.61,.343,3.56,coat)
    solid(.61,3.56,.53,.19,x)
    for (const t of sides) {
      b.box(x,1.685,1.49*t,.263,2.59,.247,coat)
      b.beam([x,.44,1.49*t],[x,2.919,-1.49*t],.113,.135,navy)
      b.beam([x,1.9,1.49*t],[x,3.047,.198*t],.19,.19,coat)
      b.box(x,.571,t*1.49,.434,.407,.396,navy)
    }
    solid(.31,3.1,3.027,.53,x)
    b.box(x,3.038,0,.583,.237,3.456,coat)
    b.box(0,3.406,s*.293,10.71,.599,.116,coat)
  }
  b.box(0,3.157,0,10.841,.138,.977,navy)
  b.box(0,3.671,0,10.819,.123,.88,coat)
  solid(10.81,.97,3.735,2.944)
  b.box(load,3.279,0,1.17,1.085,1.196,trim)
  b.rod([load,2.651,-.52],[load,2.651,.52],.364,navy,10)
  for (const s of sides) {
    b.rod([load,2.635,s*.356],[load,1.858,s*.191],.039,ink,5,.039,false)
    b.beam([load,1.796,s*.17],[load+s*1.174,1.307,s*.17],.072,.11,ink)
    b.box(load,1.834,s*.208,.385,.304,.08,trim)
  }
  solid(.57,.843,2.947,1.337,load)
  // A low, slatted crate waiting for the lift.
  b.box(load,.76,0,2.85,1.025,1.84,{kind:'wood',color:0x966851})
  solid(2.91,1.945,1.36,0,load)
  for (const i of [-1,0,1]) b.box(load+i*1.14,.145,0,.217,.301,1.996,rope)
  fine(() => {
    for (const s of sides) {
      b.push(load,0,0,s>0?0:Math.PI)
      for (const t of sides) {
        b.box(t*1.302,.802,.942,.186,1.103,.109,rope)
        b.box(0,.808+t*.469,.97,2.996,.149,.101,rope)
        b.box(t*1.057,.788,.967,.084,1.143,.062,ink)
        b.box(1.174*t,1.319,0,.114,.071,1.91,ink)
      }
      b.beam([-1.206,.387,.947],[1.206,1.219,.947],.094,.069,rope)
      b.box(.719,.681,1.035,.252,.378,.023,pale)
      b.rod([0,2.639,.514],[0,2.639,.631],.198,trim,7)
      b.box(0,3.486,.635,.996,.479,.081,ink)
      for (let i=-1;i<=1;i++) {
        const x=i*.311
        b.quad([x-.14,3.31,.709],[x+.018,3.31,.709],
          [x+.146,3.662,.709],[x-.015,3.662,.709],gold)
      }
      b.pop()
      b.push(0,0,0,s>0?0:Math.PI)
      for (let j=-5;j<=5;j++) b.box(.976*j,3.398,.378,.075,.472,.131,navy)
      for (const t of sides) {
        const x=span*t
        b.box(x,.263,2.787,.55,.39,.22,rust)
        b.rod([x-.36,.335,1.471],[x+.36,.335,1.471],.207,navy,8)
        b.box(x,2.799,1.629,.292,.087,.063,pale)
        b.box(x,2.617,1.629,.292,.087,.063,pale)
        b.box(x,2.913,.49,.841,.105,.861,navy)
        b.box(x,2.82,.49,.63,.094,.672,{color:0xffbe8a,glow:-1.42})
      }
      b.pop()
    }
  })
}

// The end cheeks of a cable reel are reused for the steam receiver's valves.
function reel(b, x, y, z, r, steel) {
  const face=steel ? rust : rope, core=steel ? zinc : ink
  b.rod([x,y,z-.49*r],[x,y,z+.49*r],r,core,10,r,false)
  for (const s of sides) {
    const len=s*r
    b.rod([x,y,z+len*.433],[x,y,z+len*.542],r*1.09,face,10)
    b.rod([x,y,z+len*.534],[x,y,z+len*.633],r*.414,navy,8)
    b.rod([x,y,z+len*.621],[x,y,z+len*.658],r*.147,ink,6)
  }
}

function receiver(b, {solid, fine, steam}, paint) {
  const h=1.56
  b.rod([-2.94,h,0],[2.94,h,0],1.141,paint,16,1.141,false)
  solid(7.64,2.09,2.299)
  solid(6.385,1.26,2.701,2.299)
  for (const s of sides) {
    const x=2.94*s
    b.rod([x,h,0],[3.493*s,h,0],1.14,paint,16,.918,false)
    b.rod([3.493*s,h,0],[3.824*s,h,0],.918,paint,16,.357)
    b.rod([3.824*s,h,0],[3.992*s,h,0],.241,navy,9)
    b.box(1.797*s,.447,0,.432,.923,2.24,navy)
    b.rod([1.684*s,h,0],[1.916*s,h,0],1.205,navy,16)
  }
  b.rod([1.787,h,0],[1.787,3.281,0],.241,zinc,8)
  b.rod([1.787,3.23,0],[1.787,3.481,0],.329,navy,8)
  b.rod([1.787,3.457,0],[1.787,3.512,0],.211,ink,8)
  steam(1.787,3.522,.223,3.72)
  solid(.528,.549,3.51,2.701,1.787)
  // The low pipe projects past the tank along both sides.
  for (const s of sides)
    solid(6.812,.172,.677,.505,.053,1.256*s,{tag:'prop',grip:false,roof:false})
  fine(() => {
    for (const s of sides) {
      b.rod([2.871*s,h,0],[2.98*s,h,0],1.165,zinc,16)
      b.rod([-3.353,.591,1.256*s],[3.459,.591,1.256*s],.086,rust,6)
      b.rod([-3.274,.048,1.256*s],[-3.274,.64,1.256*s],.091,rust,6)
      b.rod([-3.274,-.013,1.256*s],[-3.274,.212,1.256*s],.172,navy,7)
      b.rod([3.377,.58,1.256*s],[3.377,h,1.256*s],.092,rust,6)
      b.rod([3.377,h,1.256*s],[3.377,h,.878*s],.146,navy,7)
      reel(b,3.377,h,1.39*s,.219,true)
      b.rod([0,h,s*1.133],[0,h,s*1.199],.36,navy,10)
      b.rod([0,h,s*1.199],[0,h,s*1.243],.3,pale,10)
      b.beam([0,h,s*1.275],[.14,h+.18,s*1.275],.034,.037,rust)
      b.box(1.79*s,.082,0,.6,.206,2.363,zinc)
      b.box(1.79*s,.614,0,.571,.081,2.35,rust)
    }
  })
}

function cable(b, {solid,fine}, pair) {
  for (let i=0;i<(pair?2:3);i++) {
    const x=(i-(pair ? .5 : 1))*1.816, r=[.594,.928,.736][i], h=r*1.09+.09
    reel(b,x,h,0,r,pair)
    solid(r*2.16,1.28*r,h+r*1.076,0,x)
    for (const s of sides) b.box(x+s*r*.556,.127,0,.27,.27,1.28*r,navy)
    fine(() => {
      for (let j=0;j<5;j++) {
        const z=(j-2)*r*.16
        b.rod([x,h,z],[x,h,z+.046],r+.04,i===1?rust:navy,10,r+.04,false)
      }
    })
  }
}

// The narrow mills share a boiler casing. One has three uninsulated metal
// flues, the older one has a pair of battered brick stacks.
function boiler(b,{solid,steam,fine},old) {
  const count=old?2:3, r=old ? .674 : .457
  const wall={kind:'brick',color:old?0x89473d:0x8a6861}
  const metal={kind:'zinc',color:0x6d7884}
  const cap={kind:'iron',color:0x986251}
  b.box(0,.784,0,4.438,1.584,2.847,wall)
  b.box(0,.126,0,4.661,.277,3.052,navy)
  b.box(0,1.58,0,4.697,.185,3.162,navy)
  solid(4.576,3.116,1.674)
  for (let i=0;i<count;i++) {
    const x=(i-(count-1)/2)*(old?2.25:1.466)
    const h=old?[7.466,5.834][i]:[5.891,6.554,4.313][i]
    const pipe=old?wall:metal,top=old?cap:navy
    const tube=(h1,h2,r1,style,r2=r1,capped=true)=>b.rod([x,h1,0],[x,h2,0],r1,style,12,r2,capped)
    tube(1.636,h,r*1.177,pipe,r,false)
    tube(1.656,2.03,r*1.28,top)
    tube(h-.431,h-.18,r*1.052,top,1.189*r)
    tube(h-.18,h+.122,r*1.207,old?pale:navy)
    tube(h+.119,h+.168,r*.887,ink)
    solid(2.16*r,2.16*r,h+.158,1.674,x,0,{tag:'flue',r:1.08*r})
    if (i===(old?0:1)) steam(x,h+.176,r*.823,h*.893)
    fine(() => {
      for (let j=0;j<5;j++) {
        const t=(j+1)/6
        const y=1.74+t*(h-1.831)
        tube(y,y+.085,(1.25-.17*t)*r,old?navy:rust)
      }
      for (const s of sides) {
        b.beam([x+s*.206,1.69,r*1.179+.162],[x+s*.206,h+.341,r+.177],.047,.063,navy)
        const f=s*1.426
        b.box(x,.835,f,.866,.769,.107,ink)
        for (let k=0;k<5;k++) b.box(x,.524+.154*k,f+s*.087,.76,.076,.079,metal)
      }
      for (let j=0;j<(h-2.21)/.418;j++) {
        const y=2.041+j*.418
        b.box(x,y,r*(1.171-(y-2)*.16/(h-2))+.168,.447,.037,.067,navy)
      }
    })
  }
}

const lifts=new Map([['Blue hoist',teal],['Launch',gold],['Back lot -2 -1 3 north',rust]])
const kettles=new Map([
  ['Twine',zinc],['Coal sheds',rust],['Cooperage',teal],['Sable',rust],
  ['Back lot -2 -1 2 north',zinc],['Back lot 2 -1 3 north',gold],['Back lot 2 3 2 north',teal]
])

export function quay(b, r, fit) {
  if (r.id==='Barley' || r.id==='Pantry') fit(4.856,3.31,site=>boiler(b,site,r.id==='Barley'))
  const lift=lifts.get(r.id), paint=kettles.get(r.id)
  if (lift) return fit(11.1,6.17,site=>gantry(b,site,lift))
  if (paint) return fit(8.17,3.4,site=>receiver(b,site,paint))
}

export function yard(b, r, fit) {
  if (['Blue hoist','Electric wire','Wide awake','Back lot -2 -1 1 south'].includes(r.id)) {
    const pair=r.id==='Blue hoist' || r.id==='Wide awake'
    fit(pair?4.01:5.59,1.47,site=>cable(b,site,pair))
  }
}
