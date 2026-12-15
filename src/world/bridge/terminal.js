import { Vector3 } from 'three'
import { Batch, rng } from '../batch.js'
import { solid } from './promenade.js'
import { crossingAir } from './wires.js'
import { refuge, moved } from './crossing.js'
import { slash } from './landing/relief.js'

const sandstone={kind:'stone',color:0xb48c70}
const limestone={kind:'stone',color:0xd1ab84}
const granite={kind:'stone',color:0x69505a}
const wall={kind:'brick',color:0x915554}
const blue={kind:'iron',color:0x384456}
const iron={kind:'iron',color:0x29273a}
const enamel={kind:'paint',color:0x325861}
const copper={kind:'zinc',color:0x507875}
const brass={kind:'zinc',color:0xc08956}
const lamp={kind:'light',color:0xffb974,glow:1.32}
const smoke={kind:'glass',color:0x424559}
const tile={kind:'ceramic',color:0x769293}
const street=-19.05, both=[-1,1]

// Positions in the entrance building measure depth inland, starting at
// the last girder. The traffic tubes flank an open light well and stairs.
function flights(d,place,top) {
  const rise=(top-street)/72, run=.39
  let depth=0, y=top
  const last=-19.31
  function tread(length,landing=false) {
    const c=depth+length/2
    place(0,(last+y)/2,c,4.57,y-last,length+.002,landing?granite:sandstone,false)
    if (!landing) {
      d.box(0,y+.009,depth+length-.045,4.57,.018,.09,brass)
      d.box(0,y-.049,depth+length+.011,4.57,.088,.032,granite)
      for (const side of both) d.box(side*1.88,y+.022,depth+length-.045,.46,.013,.063,limestone)
    }
    depth+=length
  }
  function rails(z,h) {
    for (const side of both) {
      const x=side*2.072
      d.beam([x,h+1.07,z],[x,y+1.07,depth],.104,.114,brass)
      d.beam([x,h+.91,z],[x,y+.91,depth],.068,.092,blue)
      d.beam([side*2.25,h+.45,z],[side*2.25,y+.45,depth],.079,.447,granite)
      d.beam([side*2.246,h+2.25,z],[side*2.246,y+2.25,depth],.094,.28,enamel)
      d.beam([side*2.241,h+2.45,z],[side*2.241,y+2.45,depth],.118,.067,brass)
      const n=Math.ceil((depth-z)/1.72)
      for (let j=0;j<n;j++) {
        const t=j/n
        d.box(x+side*.101,h+(y-h)*t+.91,z+(depth-z)*t,.235,.162,.092,blue)
      }
    }
  }
  for (let i=0;i<=4;i++) {
    const start=depth, base=y
    tread(i===0?2:i===4?40-depth:1.92,true)
    rails(start,base)
    if (i===4) break
    const z=depth
    for (let j=0;j<18;j++) {
      y-=rise
      tread(run)
    }
    rails(z,base)
  }
}

function stairsHouse(b,d,place) {
  for (let j=0;j<9;j++) {
    const z=2+j*4.5, y=-4.77-.385*(z-2)
    place(0,2.12,z,4.62,.59,.59,copper)
    d.box(0,1.81,z,4.68,.13,.79,iron)
    d.box(0,1.72,z,2.68,.13,.35,lamp)
    for (const side of both) {
      const x=side*2.27
      // Pale ceramic pilasters bring the raking light down into the cut.
      d.box(x,(2+y)/2,z,.16,2-y,.39,tile)
      d.box(x-side*.09,(2+y)/2,z,.081,2-y,.13,limestone)
      d.box(x-side*.12,y+2.87,z,.16,1.45,.426,enamel)
      d.box(x-side*.21,y+2.87,z,.076,1.21,.269,lamp)
      d.box(x-side*.16,y+3.51,z,.292,.123,.491,brass)
      d.box(x-side*.16,y+2.22,z,.292,.123,.491,brass)
      d.beam([x-side*.019,.64,z],[x*.467,2,z],.19,.237,copper)
      if (j===8) continue
      for (let k=0;k<4;k++) {
        const u=k*1.013+.745, midY=y+4.63-u*.385
        d.box(x,midY,z+u,.107,2.87,.944,blue)
        d.box(x-side*.068,midY,z+u,.057,2.68,.836,enamel)
        d.box(x-side*.097,midY+.29,z+u,.04,1.85,.649,smoke)
        d.box(x-side*.103,midY-1.06,z+u,.042,.21,.649,brass)
      }
    }
  }
  for (const side of both) {
    // The open roof slots give the webs a line out through the skylight.
    place(side*2.48,2.49,20,.51,.66,39.93,enamel)
    b.box(side*2.48,2.84,20,.593,.092,40,brass)
  }
}

function entryArch(b,d,place,x) {
  const n=16, rise=3.08, axis=-2.42, width=5.28
  const arch=(a,h,z)=>[x+(width+h)*Math.cos(a),axis+(rise+h)*Math.sin(a),z]
  const upper=(a,z)=>[x+width*Math.cos(a),1.1,z]
  for (let j=0;j<n;j++) {
    const a=Math.PI*j/n, u=a+Math.PI/n
    b.quad(arch(a,0,0),upper(a,0),upper(u,0),arch(u,0,0),wall)
    b.quad(arch(a,0,0),arch(u,0,0),arch(u,0,2.44),arch(a,0,2.44),granite)
    b.quad(arch(a,0,2.44),arch(u,0,2.44),upper(u,2.44),upper(a,2.44),wall)
    b.quad(arch(a,0,-.22),arch(a,.68,-.22),arch(u,.68,-.22),arch(u,0,-.22),
      j%4===2?limestone:sandstone)
    d.quad(arch(a,0,-.22),arch(u,0,-.22),arch(u,0,.015),arch(a,0,.015),granite)
    d.quad(arch(a,.68,-.22),arch(a,.68,.02),arch(u,.68,.02),arch(u,.68,-.22),granite)
    d.quad(arch(a,.77,-.053),arch(a,.82,-.053),arch(u,.82,-.053),arch(u,.77,-.053),brass)
    const left=arch(a,0,0), right=arch(u,0,0)
    const slices=Math.ceil(Math.abs(left[1]-right[1])/.21)
    for (let i=0;i<slices;i++) {
      const t=(i+.5)/slices, x=left[0]+(right[0]-left[0])*t
      const h=1.12-left[1]-(right[1]-left[1])*t
      place(x,1.12-h/2,1.22,(left[0]-right[0])/slices,h,2.44)
    }
  }
  b.box(x,1.001,-.222,.631,1.15,.54,limestone)
  for (const side of both) {
    b.box(x+side*5.56,-4.38,-.103,.66,3.96,.39,sandstone)
    b.box(x+side*5.58,axis,-.133,.97,.34,.61,limestone)
    d.box(x+side*5.56,-5.92,-.313,.67,.83,.167,granite)
  }
}

// The round shoulders and square-cut stems are painted into the mesh.
function brooklynLetters(b,ink) {
  const pen=(x,y,u,v)=>slash(b,x,y,u,v,.186,.124,ink)
  function half(x,y,start) {
    const p=(i,r)=>[x+r*Math.cos(start+i*Math.PI/8),y+r*Math.sin(start+i*Math.PI/8),.186]
    for (let i=0;i<8;i++) b.quad(p(i,.113),p(i,.237),p(i+1,.237),p(i+1,.113),ink)
  }
  for (const x of [-2.44,-1.78,.2,.86,2.11,2.46]) pen(x,-.412,x,.412)
  for (const x of [-1.12,-.46]) {
    half(x+.175,.175,0)
    half(x+.175,-.175,Math.PI)
    pen(x,-.175,x,.175)
    pen(x+.35,-.175,x+.35,.175)
  }
  for (const x of [-2.44,-1.78]) {
    half(x+.175,.175,-Math.PI/2)
    pen(x,.35,x+.175,.35)
    pen(x,0,x+.175,0)
  }
  half(-2.265,-.175,-Math.PI/2)
  pen(-2.44,-.35,-2.265,-.35)
  pen(-1.61,-.01,-1.41,-.385)
  pen(.2,-.087,.563,.375)
  pen(.344,.042,.573,-.381)
  pen(.86,-.35,1.277,-.35)
  pen(1.619,-.412,1.619,.012)
  for (const k of both) pen(1.619,-.016,1.619+k*.219,.385)
  pen(2.11,.383,2.46,-.383)
}

// Read from the bridge, the two lanes on the right lead into Brooklyn.
// Keep the sign and the amber diffusers legible past the stair detail range.
function wayfinding(b,d,x) {
  const jade={kind:'paint',color:0x167868,glow:.37}
  const cream={kind:'paint',color:0xf8edca,glow:.77}
  const red={kind:'light',color:0xd72b27,glow:1.18}
  for (const sheet of [b,d]) sheet.push(x,1.887,-.518,Math.PI)
  const stroke=(x,y,u,v,w,ink=cream)=>slash(b,x,y,u,v,.186,w,ink)
  if (x<0) {
    b.box(0,0,.024,8.38,1.6,.214,iron)
    b.box(0,0,.151,8.265,1.462,.043,jade)
    brooklynLetters(b,cream)
    for (const s of both) {
      stroke(-3.922,s*.655,3.922,s*.655,.04)
      stroke(4.048*s,-.52,4.048*s,.52,.04)
      d.box(0,s*.756,.156,8.302,.066,.068,copper)
      for (const k of both) {
        stroke(s*3.91,k*.655,s*4.05,k*.509,.04)
        const u=3.858*s, y=.432*k, rust=s>0 && k>0 ? .307 : .146
        d.tri([u-.058,y,.181],[u+.066,y,.181],[u+.012,y-rust,.181],
          {kind:'paint',color:0x665848})
        d.box(u,y,.193,.083,.083,.039,brass)
      }
      const lane=s*3.19
      stroke(lane,.395,lane,-.23,.178)
      for (const k of both) stroke(lane-.051*k,-.391,lane+.42*k,.061,.181)
    }
  } else for (const k of both) {
    const lane=k*3.19
    b.box(lane,0,.04,1.19,1.18,.244,blue)
    b.box(lane,0,.136,1.064,1.044,.073,{...iron,ao:.63})
    d.box(lane,.574,.181,1.29,.083,.44,copper)
    for (const s of both) {
      d.box(lane+.552*s,.041,.204,.065,1.092,.189,blue)
      stroke(lane-.337,s*.337,lane+.337,-s*.337,.131,red)
      for (let j=-3;j<=3;j++) {
        const u=.102*j
        if (j||s>0) slash(d,lane+u-.032,s*u,lane+u+.032,s*u,.198,.06,
          {kind:'light',color:0xff5844,glow:1.85})
      }
    }
  }
  b.pop()
  d.pop()
}

function roads(b,d,wire,place,grade,start,open) {
  const road={kind:'asphalt',color:0x323044,ao:.68}
  for (const side of both) {
    const x=side*9.53
    const at=(u,h,z)=>[x+side*u,grade(start-z)+h,z]
    const exit=open && side<0
    if (exit) refuge(d,at,32.98)
    // The last seven metres conceal a whole van as the traffic wraps.
    place(x,-9.76,36.48,11.02,21.81,7,{...iron,ao:.53})
    place(x,1.71,20,14.11,1.32,40,wall)
    place(x,.982,20,10.68,.238,39.9,granite)
    place(x,2.47,20,14.32,.38,40.36,sandstone)
    place(x,2.691,20,13.84,.125,39.79,blue)
    place(side*15.69,-9.11,20,1.75,20.46,40,wall)
    place(side*3.255,-9.09,20,1.988,20.48,40,wall)
    entryArch(b,d,place,x)
    wayfinding(b,d,x)
    for (let j=0;j<20;j++) {
      const u=j*2, z=u+1, g=grade(start-z)
      const last=-19.4
      place(x,(last+g)/2,z,10.96,g-last,2.007)
      b.box(x,(last+g-.118)/2,z,10.96,g-last-.118,2.007,granite)
      b.quad(at(-5.49,0,u),at(5.49,0,u),at(5.49,0,u+2),at(-5.49,0,u+2),road)
      if (!exit && j%2===0) d.beam(at(0,.024,u),at(0,.024,u+1.85),.214,.02,limestone)
      for (const k of both) {
        d.beam(at(k*4.69,.028,u),at(k*4.69,.028,u+2),.163,.015,brass)
        // Let the side lights follow the falling grade, fading into the dark.
        if (j%2===0 && z<32) {
          const y=g+3.69, fade=1-(z/36)**2
          const amber={kind:'light',color:0xffa257,glow:1.46*fade}
          d.box(x+k*3.28,.557,z,2.57,.32,.66,iron)
          d.box(x+k*3.28,.355,z,2.31,.127,.41,{...lamp,glow:1.15*fade})
          d.box(x+k*5.28,(g+1.31)/2,z,.19,.54-g,.412,granite)
          d.box(x+k*5.16,y,z,.245,1.06,.623,iron)
          d.box(x+k*5.117,y+.508,z,.345,.11,.71,brass)
          b.box(x+k*5.032,y,z,.149,.817,.447,amber)
          for (const h of [-.264,.264]) d.box(x+k*4.997,y+h,z,.099,.026,.464,iron)
          wire.bulb([x+k*5.032,y,z-start-.235],.216,0xff9e46,.59*fade,null,.21)
        }
      }
    }
    for (const k of both) {
      b.beam(at(k*5.04,.334,0),at(k*5.04,.334,37),.41,.91,blue)
      const band=(h,w,style)=>{
        const u=k*5.262
        d.quad(at(u,h,.07),at(u,h,33),at(u,h+w,33),at(u,h+w,.07),style)
      }
      band(.736,1.048,{...tile,ao:.75})
      band(1.784,.217,enamel)
      band(2.001,.072,brass)
    }
  }
}

// The two long elevations face the streets. Short iron canopies shelter
// the paired ticket windows, set deep between brick piers.
function arcade(b,d,place,random) {
  const pane=(x,y,z,w,h,c)=>d.quad(
    [x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c)
  for (const side of both) {
    for (const batch of [b,d]) batch.push(side*16.565,0,20,side*Math.PI/2)
    b.box(0,-17.67,.09,39.87,2.81,.303,granite)
    for (const h of [-16.28,-11.36,-4.41,.31])
      b.box(0,h,.07,40,.32,.527,sandstone)
    for (let j=0;j<=8;j++) {
      const x=-19.4+j*4.85
      b.box(x,-8.57,.134,.743,20.25,.458,wall)
      place(side*16.702,-8.57,20-side*x,.458,20.25,.743)
      d.box(x,-9.13,.423,.367,14.19,.158,granite)
      d.box(x,-17.76,.29,1.04,2.58,.41,granite)
      d.box(x,-16.39,.34,1.11,.293,.422,limestone)
      d.box(x,-1.233,.274,1.11,.712,.513,sandstone)
      if (j===8) continue
      const q=x+2.425
      for (let k=0;k<=2;k++) {
        const h=[-14.19,-7.96,-1.91][k]
        const H=k===1?5.18:3.78
        b.box(q,h,.065,3.46,H,.157,iron)
        const warm=random()<(k<2 ? .35 : .55)
        const glass=warm?{kind:'glass',color:random()>.4?0xf49c53:0xecbe7d,glow:-1.23}:smoke
        pane(q,h,.183,3.18,H-.26,glass)
        for (const i of [-1,0,1])
          pane(q+i*.798,h,.27,.108,H-.24,blue)
        for (const i of [-1,1])
          pane(q,h+i*H*.229,.278,3.26,.136,blue)
        d.box(q,h-H/2,.196,3.81,.224,.398,sandstone)
        d.box(q,h+H/2-.136,.144,3.65,.312,.294,granite)
      }
      if (j%3!==1) {
        d.box(q,-12.31,.402,3.79,.233,.869,copper)
        d.box(q,-12.14,.327,3.94,.11,.78,brass)
        d.box(q,-12.456,.58,2.39,.089,.247,lamp)
      }
      d.box(q,-17.69,.286,3.71,1.202,.175,blue)
      for (let k=0;k<6;k++) pane(q,-18.12+k*.158,.461,3.47,.084,enamel)
    }
    b.pop()
    d.pop()
  }
}

function relief(d,x,y,z) {
  const radial=(j,r,bias=0)=>[x+Math.sin(j*Math.PI/12)*r,y+Math.cos(j*Math.PI/12)*r,z+bias]
  for (let j=0;j<24;j++) {
    d.tri(radial(j,0),radial(j,2.03),radial(j+1,2.03),j%2?enamel:smoke)
    d.quad(radial(j,2),radial(j+1,2),radial(j+1,2.41),radial(j,2.41),j%5?granite:sandstone)
    d.quad(radial(j,1.86,.04),radial(j+1,1.86,.04),radial(j+1,2,.04),radial(j,2,.04),brass)
    d.tri(radial(j,1.74,.09),radial(j-1,.44,.09),radial(j+1,.44,.09),j%3?copper:lamp)
    d.tri(radial(j,0,.141),radial(j,.51,.141),radial(j+1,.51,.141),brass)
  }
}

function front(b,d,place) {
  place(0,1.57,39.15,5.96,2.09,1.71,wall)
  for (const side of both) {
    const x=side*9.53
    place(x,-9.17,39.88,14.24,20.56,.693,wall)
    place(x,-17.76,40.28,14.36,2.82,.54,granite)
    place(x,-16.32,40.23,14.68,.4,.88,sandstone)
    for (const k of both) {
      const p=x+k*6.05
      place(p,-8.63,40.31,1.75,20.73,.73,granite)
      place(p,-17.64,40.49,2.05,2.8,.78,sandstone)
      place(p,1.17,40.44,2.18,1.31,.751,sandstone)
      d.box(p,-4.28,40.73,1.02,9.41,.126,enamel)
      d.box(p,-4.28,40.81,.598,8.939,.105,copper)
      d.box(p,-13.11,40.805,.895,2.86,.33,blue)
      d.box(p,-13.11,41.019,.56,2.32,.145,lamp)
      d.box(p,-11.9,41.006,1.089,.243,.384,brass)
    }
    b.box(x,-8.137,40.288,9.54,14.56,.225,granite)
    b.box(x,-8.167,40.42,9.15,14,.071,wall)
    relief(d,x,-5.09,40.51)
    for (let i=-1;i<=1;i++) {
      const q=x+i*2.74
      d.box(q,-11.68,40.49,2.29,6.75,.2,blue)
      d.box(q,-11.68,40.614,1.98,6.31,.097,{kind:'glass',color:0xad714e,glow:-1.01})
      for (let j=-2;j<=2;j++)
        d.box(q,-11.68+j*1.18,40.72,2.24,.161,.163,blue)
      for (const k of both) d.box(q+k*.317,-11.68,40.73,.086,6.29,.195,blue)
    }
    b.box(x,-8.113,40.519,9.65,.417,.519,sandstone)
    b.box(x,-1.42,40.47,9.65,.417,.519,sandstone)
    b.box(x,-.92,40.47,9.65,.388,.548,copper)
  }
  // This raised portal makes the stair entrance legible from street level.
  place(0,-3.46,39.76,5.36,10.26,.89,wall)
  place(0,-9.81,39.96,5.16,2.63,1.22,granite)
  place(0,-11.58,40.52,6.21,.88,2.13,copper)
  place(0,-11.97,40.57,6.57,.189,2.41,brass)
  d.box(0,-12.111,41.24,3.46,.13,.284,lamp)
  for (let j=-2;j<=2;j++)
    d.box(j*.793,-5.14,40.265,.37,6.58,.191,sandstone)
  relief(d,0,-4.31,40.44)
  for (const side of both) {
    const x=side*1.723
    d.box(x,-10.03,40.61,.88,.88,.112,enamel)
    d.box(x,-10.03,40.725,.57,.57,.143,lamp)
  }
  d.box(0,-10.39,40.626,.241,1.09,.149,brass)
  for (const side of both) d.beam([0,-9.31,40.714],[side*.721,-10.11,40.714],.204,.21,brass)
}

// A copper ventilator with an amber lantern crowns the western tube.
function lantern(b,d,wire,place,start) {
  const x=-9.55, z=31.36
  place(x,3.29,z,8.06,1.42,8.06,granite)
  place(x,5.92,z,7.61,4.42,7.61,wall)
  place(x,8.05,z,8.12,.52,8.12,sandstone)
  place(x,8.53,z,8.47,.53,8.47,copper)
  place(x,8.79,z,8.88,.141,8.88,brass)
  place(x,9.49,z,6.14,1.36,6.14,enamel)
  place(x,11.26,z,4.87,2.33,4.87,{color:0xe3a45c,kind:'glass',glow:-1.16})
  place(x,12.47,z,5.29,.35,5.29,copper)
  place(x,12.77,z,5.52,.31,5.52,brass)
  for (let j=0;j<4;j++) {
    for (const batch of [b,d]) batch.push(x,0,z,j*Math.PI/2)
    d.box(0,6.04,3.866,6.42,3.29,.258,granite)
    d.box(0,6.04,4.034,5.95,2.96,.135,blue)
    for (let k=0;k<10;k++) d.box(0,4.83+k*.271,4.211,5.54,.167,.265,copper)
    for (let k=-3;k<=3;k++) d.box(k*.751,11.29,2.49,.161,2.25,.181,blue)
    b.tri([-2.71,12.79,2.71],[2.71,12.79,2.71],[0,15.84,0],copper)
    d.beam([-2.71,12.89,2.71],[0,15.84,0],.171,.153,brass)
    d.beam([0,12.89,2.71],[0,15.84,0],.121,.116,enamel)
    b.pop()
    d.pop()
  }
  // Nested square sections follow all four pitches of the copper cap.
  // A riser is low enough to climb and wider than one running stride tick.
  const count=15, rise=(15.84-12.79)/count
  for (let j=0;j<count;j++) {
    const w=5.42*(1-(j+.5)/count)
    place(x,12.79+(j+.5)*rise,z,w,rise+.002,w)
  }
  b.rod([x,15.68,z],[x,18.19,z],.196,brass,7,.126)
  wire.bulb([x,18.31,z-start],.329,0xff5133,.91,1.3)
}

// Long, low clerestories over the road tunnels, with a walk on either side.
function roof(b,d,place,random) {
  for (const side of both) {
    const x=side*9.53, length=side<0?20:29, c=4+length/2
    place(side*16.48,2.04,20,.65,1.08,40,sandstone)
    place(side*16.56,2.41,20,.81,.36,40.81,granite)
    place(side*16.43,2.96,20,.492,1.04,40.22,copper)
    b.box(side*16.43,3.513,20,.572,.112,40.37,brass)
    for (const z of [.01,40.06]) {
      place(x,1.841,z,14.77,.279,.85,limestone)
      place(x,2.31,z,14.68,.629,.91,copper)
      place(x,2.687,z,14.79,.201,1.06,sandstone)
      for (let j=0;j<8;j++)
        d.box(x-6.62+1.89*j,1.3,z<1?-.264:40.314,.293,.756,.47,granite)
    }
    place(12.71*side,3.48,39.52,7.88,1.59,1.41,wall)
    b.box(12.71*side,4.311,39.53,8.26,.268,1.63,sandstone)
    place(x,3.023,c,6.09,.68,length+.64,granite)
    place(x,3.897,c,5.72,1.11,length,{kind:'glass',color:0x647487,glow:-.43})
    place(x,4.544,c,6.14,.29,length+.26,copper)
    b.box(x,4.713,c,6.27,.071,length+.41,brass)
    b.box(x,4.832,c,.279,.278,length+.41,iron)
    const n=side<0?9:13
    for (let i=0;i<=n;i++) {
      const z=4+length*i/n
      d.box(x,4.792,z,6.29,.093,.177,enamel)
      for (const k of both) d.box(x+2.88*k,3.916,z,.162,1.26,.217,enamel)
      if (i===n) break
      for (const k of both) {
        b.box(x+k*1.521,4.777,z+length/(2*n),2.61,.045,length/n-.32,
          {kind:'glass',color:random()>.4?0x596978:0x5e6670,glow:-.27})
      }
    }
    // Dark ribs across the lead flats, two tall air intakes and ducts.
    for (let i=0;i<17;i++) d.box(x,2.776,1.67+2.21*i,13.59,.059,.119,iron)
    for (const z of [4.6,17.5]) {
      const q=14.15*side
      place(q,3.48,z,1.572,1.62,2.43,blue)
      place(q,4.309,z,1.93,.171,2.74,copper)
      for (const k of both) for (let j=0;j<5;j++)
        d.box(q+.815*k,3.12+.225*j,z,.126,.089,2.19,brass)
    }
    b.box(14.15*side,2.94,10.89,.55,.342,12.48,enamel)
    d.box(14.15*side,3.133,10.89,.693,.097,12.52,granite)
  }
}

function sign(d) {
  // Broad brass cuts echo the trim on the gate and the mosaic tablet.
  const letters={
    B:['00 08 38 47 45 34 04','34 43 41 30 00'],
    R:['00 08 38 47 45 34 04','24 40'],
    I:['08 48','28 20','00 40'],
    D:['00 08 28 47 41 20 00'],
    G:['47 38 18 07 01 10 40 44 24'],
    E:['48 08 00 40','04 34'],
    W:['08 10 24 30 48'],
    A:['00 28 40','13 33'],
    L:['08 00 40'],
    K:['08 00','48 04 40']
  }
  d.push(0,-8.187,40.528)
  d.box(0,0,.059,5.25,1.077,.11,enamel)
  for (const side of both) d.box(0,side*.543,.123,5.33,.104,.134,brass)
  const word='BRIDGE WALK'
  for (let j=0;j<word.length;j++) {
    const x=-2.46+j*.453
    for (const path of letters[word[j]]||[]) {
      const points=path.split(' ').map(p=>[x+Number(p[0])*.085,-.31+Number(p[1])*.08,.135])
      for (let k=1;k<points.length;k++)
        d.beam(points[k-1],points[k],.068,.09,{kind:'paint',color:0xf6c578,glow:.49},[0,0,1])
    }
  }
  d.pop()
}

function plaza(d,place,random) {
  // Walkway paving and two grass beds edged in cut stone.
  for (const side of both) {
    const x=side*7.68
    place(x,street+.27,45.12,7.52,.6,2.36,granite)
    place(x,street+.59,45.12,7.74,.157,2.48,sandstone)
    d.box(x,street+.689,45.12,6.93,.073,1.56,{kind:'tar',color:0x39293b})
    for (let j=0;j<174;j++) {
      const p=x+random()*6.86, q=44.46+random()*1.28
      const y=street+.702, h=.16+.5*random(), v=random()*.269
      d.tri([p-.12,y,q],[p+.147,y,q+.074],[p+v,y+h,q-.189],
        {kind:'leaf',color:random()>.48?0xac7d42:random()>.45?0x68815e:0x793f31})
    }
    for (const q of [44.11,46.13])
      d.box(x,street+.697,q,6.883,.077,.409,{kind:'wood',color:0x964c36})
    const post=side*4.388
    place(post,street+2.285,45.14,.321,3.971,.326,enamel)
    d.box(post,street+1.039,45.14,.496,.947,.496,blue)
    d.box(post,street+1.427,45.14,.524,.1,.52,brass)
    place(post,street+4.303,45.14,.619,.762,.624,lamp)
    for (const y of [3.95,4.725]) d.box(post,street+y,45.14,.811,.137,.81,copper)
    d.box(post,street+4.831,45.14,.48,.176,.481,brass)
    for (const q of [-.291,.291]) for (const p of [-.291,.291])
      d.box(post+p,street+4.32,45.14+q,.07,.78,.07,blue)
    for (const line of [2.4,2.61])
      d.box(side*line,street+.019,47.81,.131,.031,15.11,granite)
    for (let j=0;j<4;j++) {
      const a=side*(4.91+j*3.02)
      d.box(a,-17.96,40.599,2.632,1.267,.137,blue)
      for (let k=0;k<6;k++) d.box(a,-18.42+k*.175,40.687,2.423,.104,.086,enamel)
    }
  }
  for (let j=0;j<16;j++) d.box(0,street+.014,40.32+j*1.12,4.8,.017,.064,sandstone)
  const p=(a,r,h=.037)=>[Math.sin(a)*r,street+h,48+Math.cos(a)*r]
  for (let j=0;j<24;j++) {
    const a=j*Math.PI/12, b=a+Math.PI/12
    d.tri(p(0,0),p(a,2.26),p(b,2.26),j%2?copper:enamel)
    d.tri(p(a+.131,2.24,.051),p(a,.27,.051),p(b,.27,.051),j%3?granite:brass)
  }
}

export function terminal(ctx,b,wire,frame,grade,start) {
  const ground=new Batch()
  const [gx,gy,gz,turn]=moved(frame,-398,-19.225,146)
  ground.box(gx,gy,gz,56,.35,54,{kind:'asphalt',color:0x827277},turn)
  ctx.solid(gx,gy,gz,56,.35,54,turn ? {tag:'bridge',grip:false,yaw:turn} : {tag:'bridge',grip:false})
  const d=ground.push(frame).push(0,0,-start)
  b.push(0,0,-start)
  function place(x,y,z,w,h,depth,c,grip=true) {
    if (c) b.box(x,y,z,w,h,depth,c)
    solid(ctx,frame,x,y,start-z,w,h,depth,grip)
  }
  roads(b,d,wire,place,grade,start,ctx.crossing)
  flights(d,place,grade(start)+1.42)
  stairsHouse(b,d,place)
  arcade(b,d,place,rng(929))
  front(b,d,place)
  lantern(b,d,wire,place,start)
  roof(b,d,place,rng(541))
  sign(d)
  plaza(d,place,rng(346))
  for (const [x,y,z] of [[-1.86,-3.84,6.5],[1.86,-8.89,20],[-1.86,-14.08,33.5],[0,-12.32,41.22]]) {
    const p=new Vector3(x,y,z-start).applyMatrix4(frame)
    ctx.light?.(p.x,p.y,p.z,8.26,0xffb172,1.13)
  }
  // Amber pools under the vault share the existing lamp uniforms.
  for (const side of both) for (const z of [3,13,23]) {
    const p=new Vector3(9.53*side,-1.7,z-start).applyMatrix4(frame)
    ctx.light?.(p.x,p.y,p.z,8.44,0xff9247,1.47-z*.036)
  }
  b.pop()
  const mesh=d.pop().pop().build(ctx,{name:'Old ferry approach · lamps and stair rails',aerial:crossingAir})
  const center=new Vector3(0,-3,20-start).applyMatrix4(frame)
  ctx.tick((t,dt,camera)=>{mesh.visible=center.distanceToSquared(camera.position)<173*173})
}
