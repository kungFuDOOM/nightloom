import { Matrix4 } from 'three'
import { rng } from '../../batch.js'
import { fenders, rafts } from './rig.js'
import { ink, blue, steel, ivory, brass, bulb, metal, paint,
         plate, strip, stroke, wire, patch, name, lanes } from './paint.js'
import { hatch, pane, vent, silhouette } from './house.js'
import { bitts, coil, kiosk, light, tideMarks, canister } from './outfit.js'

const teal=0x34778b, white=0xffeccb, maroon=0x8c3d3c

// The approach to the stair landings and the sheltered entrances below.
function lobby(b,x,y,z,front,express,upper) {
  const hue=express?teal:upper?maroon:0xb34439
  b.push(x,y,0,(front?1:-1)*Math.PI/2)
  plate(b,0,1.3,.007,z*2,2.55,express?teal:upper?0xd15a3b:0xe3c199)
  plate(b,0,1.565,.019,z*2-.036,1.61,ink)
  plate(b,0,.207,.022,z*2,.192,paint(hue))
  const door=upper ? .083:front?-.68 : .04
  hatch(b,door,0,.026,express?0xc0643d:upper?teal:maroon,true)
  for(const s of [-1,1]) {
    const len=z-door*s-.862,n=express?1:2,span=len/n
    for(let j=0;j<n;j++) {
      const xx=door+s*(.714+span*(j+.5))
      pane(b,xx,1.004,.043,span-.106,1.137,j===1||s===-1,(j+s+(upper?2:0))%3===0?2:0)
      if (span>1.36) {
        plate(b,xx+.27,1.58,.118,.042,1.174,blue)
        plate(b,xx,1.94,.133,span-.085,.029,ivory)
      }
    }
    const p=s*(z-.179)
    b.box(p,1.36,.079,.082,2.63,.12,metal(steel))
    wire(b,[p-.1*s,.757,.182],[door+.69*s,.757,.182],.042,ivory)
    for(const u of [p-.1*s,door+.69*s]) wire(b,[u,.757,.182],[u,.757,.035],.038,steel)
    light(b,p*.7,2.406,.119)
  }
  if (!front) kiosk(b,z-.771,1.5,.127,.784)
  strip(b,0,.045,.137,z*2,.244,0x4f4655)
  // A short enamel brow casts a dark band over the glazing.
  b.box(0,2.568,.083,z*2,.086,.326,metal(blue))
  plate(b,door,2.386,.059,1.28,.235,ink)
  name(b,express?'TERN':'LARK',door,2.319,.077,.127,ivory,.26)
  b.pop()
}

function sideGlass(b,rand,y,z,start,span,n,express) {
  const pitch=span/n
  for(const s of [-1,1]) {
    b.push(0,y,z*s,s>0?0:Math.PI)
    const mid=s*(start+span*.5)
    const w=pitch-.27
    plate(b,mid,-.113,.027,span+.1,.134,blue)
    plate(b,mid,-.068,.035,span+.11,.024,ivory)
    plate(b,mid,1.355,.035,span+.16,.083,ink)
    for(let i=0;i<n;i++) {
      const x=s*(start+(i+.5)*pitch),j=i+(s>0?3:7)
      const shade= (j%7===0 ? .38 : .046)+.104*rand()
      plate(b,x,1.24-shade*.5,.041,w+.062,shade,j%2?0x7e5754:0x574359)
      plate(b,x,1.243-shade,.048,w+.066,.024,j%2?0xffc375:0xd68e64)
      if(express && (j%4===2||j%6===1))silhouette(b,x-.133,0,.049,.89,j%3===0)
      if(j%3===0) {
        const u=x+.288
        plate(b,u,.55,.058,.054,1.17,blue)
        b.tri([u+.023,1.001,.063],[x+w*.489,1.113,.063],[u+.027,.235,.063],0x996c75)
      }
      if (j%5===1) plate(b,x,.906,.068,w,.047,blue)
      if (j%4===2) {
        b.tri([x-w*.45,.071,.047],[x-w*.3,.058,.047],[x,.509,.047],0xe1a46b)
        b.tri([x-w*.45,.072,.047],[x-w*.405,.425,.047],[x,.509,.047],0xe1a46b)
      }
    }
    tideMarks(b,rand,mid,-.32,express?-.039 : .084,span-.9,.14,0x995a4a)
    b.pop()
  }
}

function funnel(b) {
  const k=1.05/3.9, len=Math.sqrt(1+k*k)
  const x=-2.55+k*8.67
  for(const s of [-1,1]){
    b.push(0,0,s*1.577,s>0?0:Math.PI)
    const u=(x-k*10.246)*s
    plate(b,u,10.189,.012,1.37,.044,maroon)
    // White wings in two broad cuts of negative space.
    b.quad([u-.93,10.519,.025],[u+.04,10.149,.025],[u-.13,9.917,.025],[u-.39,10.213,.025],white)
    b.quad([u-.15,9.932,.026],[u+.06,10.206,.026],[u+.97,10.71,.026],[u+.24,10.144,.026],white)
    b.tri([u-.21,9.968,.03],[u+.19,10.109,.03],[u+.37,9.84,.03],brass)
    stroke(b,u+1.434*s,9.11,u+.922*s,11.025,.025,.061,maroon)
    stroke(b,u-1.012*s,9.562,u-1.36*s,10.851,.031,.028,0xea7856)
    b.pop()
  }
  // Grille, inspection ladder and two rain-blackened throats.
  b.push(new Matrix4().set(1/len,-k/len,0,-2.55,k/len,1/len,0,8.67,0,0,1,0,0,0,0,1))
  for(const s of [-1,1]){
    b.push(1.303*s,0,0,s*Math.PI/2)
    vent(b,-.133,1.478,.012,1.421,1.044)
    if(s<0){
      for(const u of [.782,1.325])wire(b,[u,.239,.094],[u,3.5,.094],.032,steel)
      for(let j=0;j<10;j++)wire(b,[.782,.357+j*.328,.091],[1.325,.357+j*.328,.091],.025,steel)
    }
    b.pop()
  }
  b.pop()
  b.push(-3.67,12.9,0,0)
  b.push(new Matrix4().makeRotationZ(.251))
  for(const s of [-1,1]){
    b.rod([0,-.021,.736*s],[0,.12,.736*s],.645,metal(blue),11)
    b.rod([0,.11,.736*s],[0,.134,.736*s],.526,0x110f22,11)
    for(let j=-1;j<2;j++)strip(b,.224*j,.141,.736*s,.036,.852,0x383853)
  }
  b.pop()
  b.pop()
}

function evening(b,rand) {
  lanes(b,rand,-19.98,-13.37,2.3,0,7.437,true)
  lanes(b,rand,-19.22,-10.02,5.445,0,5.25,true)
  lanes(b,rand,-10.381,12.953,8.585,0,8.158)
  strip(b,-2.89,8.636,0,5.01,4.91,0x394861)
  funnel(b)
  lobby(b,-13.354,2.3,4.435,false,false,false)
  lobby(b,-9.975,5.445,3.601,false,false,true)
  lobby(b,13.626,2.558,4.425,true,false,false)
  lobby(b,12.575,5.445,3.6,true,false,true)
  sideGlass(b,rand,3.29,4.623,-12.88,26.03,15,false)
  sideGlass(b,rand,6.43,3.783,-9.5,21.6,12,false)
  for(const s of [-1,1]) {
    lanes(b,rand,-13.97,-10.03,5.445,3.624*s,1.986,true)
    for(const x of rafts)canister(b,x,8.995,3.29*s,s,maroon)
    for(const [x,y,z] of fenders) {
      for(const q of [-1,1]) {
        const u=x+.375*q, h=y+(x>0 ? .018*q:0), w=(z-.118)*s
        wire(b,[x,y+.074,(z+.07)*s],[u,h+.05,w],.038,0xb27d54)
        b.box(u,h+.034,w,.137,.1,.134,ink)
      }
      const ring=t=>[x*(1-.054*t),(y+.103)*(1-t)+.45*t,(z+.094+t*(.064-.151*z))*s]
      wire(b,ring(.16),ring(.22),.306,0x4f536a,7)
    }
    b.push(0,0,4.512*s,s>0?0:Math.PI)
    tideMarks(b,rand,0,2.76,.017,24,.272,0xaf7658)
    for(const a of [-11,-3,5,10]) {
      vent(b,s*a,2.68,.014,1.233,.348)
      b.tri([s*a+.601,2.502,.035],[s*a+.53,2.498,.035],[s*a+.395,2.31,.035],0xa76342)
    }
    b.pop()
    b.push(0,0,3.67*s,s>0?0:Math.PI)
    plate(b,1.34*s,5.94,0,21.86,.103,maroon)
    plate(b,1.34*s,5.646,0,21.868,.058,ivory)
    tideMarks(b,rand,s*1.72,5.86,.023,21.008,.262,0x953b33)
    b.pop()
    // Low, lit beams under the storm shelter.
    wire(b,[-19.29,5.431,2.697*s],[-13.92,5.435,2.697*s],.07,steel)
    b.beam([-19.01,4.31,2.629*s],[-18.23,5.084,2.629*s],.144,.17,steel)
    b.box(-16.69,5.028,1.79*s,2.415,.092,.166,ink)
    b.box(-16.69,4.974,1.79*s,2.196,.052,.092,bulb(0xffcd8e,1.45))
    b.push(15.1,2.654,2.786*s)
    b.push(new Matrix4().makeRotationZ(.077))
    bitts(b,0,0,0)
    b.pop()
    b.pop()
  }
  b.box(-16.47,5.018,0,.09,.21,5.34,blue)
  // Deck brush and a chipped enamel pail in the lee of the forward post.
  b.push(-14.521,2.332,-2.23,.231)
  patch(b,0,.007,0,.339,.294,0x684655)
  b.rod([0,0,0],[0,.374,0],.168,paint(teal),9,.216)
  b.rod([0,.36,0],[0,.393,0],.221,metal(steel),9)
  b.rod([0,.39,0],[0,.404,0],.185,ink,9)
  wire(b,[0,.361,0],[.258,1.643,-.217],.026,brass)
  b.box(.252,1.619,-.214,.413,.071,.087,metal(ink))
  b.box(.252,1.683,-.214,.389,.094,.074,ivory)
  b.pop()
  coil(b,14.89,2.662,1.807)
  b.push(18.74,3.056,0)
  b.push(new Matrix4().makeRotationZ(.235))
  strip(b,0,.025,0,1.228,1.716,0x5f525d)
  for(const s of [-1,1]) {
    strip(b,0,.035,.55*s,.721,.483,0x30394c)
    strip(b,0,.042,.55*s,.58,.345,0x151d36)
  }
  b.pop()
  b.pop()
}

function windshield(b) {
  b.push(0,0,0,Math.PI/2)
  const k=5.57/3.5
  b.push(new Matrix4().set(1,0,0,0,0,1,0,0,0,-k,1,15.541+k*2.5,0,0,0,1))
  const cold=[0x3e5472,0x48607d,0x3f5578,0x566280,0x3d5272,0x60516a]
  for(let i=0;i<6;i++) {
    const x=(i-2.5)*1.548
    plate(b,x,4.19,.035,1.49,2.925,cold[i])
    b.quad([x-.724,4.559,.062],[x+.491,5.58,.062],[x-.43,5.626,.062],
      [x-.721,5.37,.062],i%2===1?0x8e747e:0x717799)
    b.tri([x-.737,2.744,.067],[x+.735,2.744,.067],[x+.736,3.2+.216*i,.067],0x2d355a)
    if(i===1||i===3||i===4) {
      plate(b,x,3.907,.088,1.179,.706,bulb(0xffae6c,.65))
      silhouette(b,x-.206,3.568,.119,.73,i===4)
    }
    for(const edge of [3.385,4.394,5.64])plate(b,x,edge,.148,1.525,.039,ink)
    wire(b,[x-.758,2.61,.119],[x-.758,5.921,.119],.054,steel)
  }
  plate(b,0,5.789,.121,9.71,.155,ink)
  plate(b,0,2.66,.106,9.658,.104,brass)
  b.pop()
  b.pop()
}

function express(b,rand) {
  lanes(b,rand,-17.56,-14.84,2.525,0,9.427)
  lanes(b,rand,-10.75,9.823,6,0,9.43)
  lanes(b,rand,-13.115,-10.78,6,0,5.551)
  windshield(b)
  lobby(b,-14.812,2.525,2.805,false,true,false)
  strip(b,-13.965,5.633,0,1.622,5.536,metal(0x566785))
  strip(b,-14.667,5.649,0,.051,5.533,brass)
  b.push(-13.143,5.62,0,-Math.PI/2)
  for(let i=0;i<5;i++)vent(b,-2.153+i*1.078,.193,.012,.766,.161)
  b.pop()
  sideGlass(b,rand,3.76,4.956,-10.215,20.76,12,true)
  for(const s of [-1,1]) {
    b.push(0,0,4.961*s,s>0?0:Math.PI)
    name(b,'TERN',-1.56*s,2.889,.021,.457,white,.32)
    // Swept fin on the teal stripe above the catamaran's waterline.
    const u=-5.926*s
    b.tri([u-1.411*s,3.37,.025],[u+.74*s,3.07,.025],[u-.284*s,3.016,.025],brass)
    b.tri([u+.327*s,3.088,.031],[u+1.076*s,3.461,.031],[u+.292*s,2.831,.031],white)
    stroke(b,-10.174*s,2.698,-7.933*s,2.698,.031,.053,teal)
    b.pop()
    for (const x of [-6.17,-3.95])canister(b,x,6.43,4.18*s,s,teal)
    b.push(0,0,2.238*s,s>0?0:Math.PI)
    for(let i=0;i<4;i++) pane(b,s*(-10.351+i*1.69),.438+6,.014,1.454,.819,(i+s+4)%3===0,i===0||i===2?1:0)
    plate(b,-7.814*s,6.212,.037,6.856,.064,brass)
    b.pop()
    b.push(0,0,s*2.894,s>0?0:Math.PI)
    plate(b,-12.58*s,4.51,.01,4.23,.233,0x236078)
    for (const x of [-14,-12.814,-11.583])vent(b,x*s,4.984,.027,.877,.636)
    b.pop()
    wire(b,[-14.773,5.601,s*2.835],[-12.878,5.968,s*2.835],.082,ivory)
    b.beam([-14.769,5.616,s*2.213],[-13.067,5.975,s*2.213],.144,.167,metal(blue))
    wire(b,[-13.02,5.987,2.615*s],[-13.02,6.981,2.615*s],.046,ivory)
    strip(b,-7.718,7.893,s*.99,6.872,1.794,0x8e5246)
    for(let i=0;i<4;i++) {
      const u=-10.278+i*1.694
      strip(b,u,7.917,s*.99,1.589,1.626,metal(i===3?steel:blue))
      for(let j=0;j<5;j++)strip(b,u-.59+.29*j,7.935,s*.99,.066,1.52,steel)
    }
    // Paired bow shoes catch spray below the windshield.
    wire(b,[16.14,2.548,s*4.66],[18.16,2.48,s*3.551],.094,brass)
    wire(b,[16.14,2.548,s*2.41],[18.16,2.48,s*3.474],.094,brass)
    b.box(15.961,2.601,3.52*s,.386,.189,.586,ink)
  }
  b.push(-4.322,6,0,Math.PI/2)
  vent(b,-.15,.792,.036,2.099,.762)
  kiosk(b,1.546,.78,.116,.834)
  light(b,1.556,1.377,.158)
  b.pop()
  b.push(-11.342,6,0,-Math.PI/2)
  for(const s of [-1,1])vent(b,1.066*s,.806,.056,1.225,.715)
  plate(b,0,1.32,.066,4.301,.048,ivory)
  b.pop()
}

export function passengerBoats(b,index) {
  const rand=rng(index+5339)
  if (index) express(b,rand)
  else evening(b,rand)
}
