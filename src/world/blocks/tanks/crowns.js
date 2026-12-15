import { rng } from '../../batch.js'

const turn = Math.PI * 2
const iron = { kind:'iron', color:0x343849 }
const bone = { kind:'stone', color:0xc9ab88 }
const amber = { kind:'zinc', color:0xd49a5d }
const lead = { kind:'zinc', color:0x52636d }
const shadow = { kind:'iron', color:0x2d2e3c }
const jade = { kind:'paint', color:0x39706e }
const tile = { kind:'stone', color:0xa68376 }
const sash = { kind:'glass', color:0x47616e }
const warm = { color:0xffad6d, glow:-1.2 }

function plate(b, x, y, z, w, h, paint) {
  const l=x-w*.5, r=x+w*.5
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],paint)
}

function ring(angle, [y,r], bias=0) {
  return [(r+bias)*Math.sin(angle),y,(r+bias)*Math.cos(angle)]
}

// The same profile draws the curved field and its raised standing seams.
function spin(b, n, profile, colors, ribs=false) {
  for (let i=0;i<n;i++) {
    const a=turn*(i-.5)/n, c=ribs?a+.033:a+turn/n
    const paint=colors[i%colors.length], offset=ribs ? .067 : 0
    for (let j=1;j<profile.length;j++) {
      const l=profile[j-1], h=profile[j]
      b.quad(ring(a,l,offset),ring(c,l,offset),ring(c,h,offset),ring(a,h,offset),paint)
    }
  }
}

function cupola(b, {solid, fine}) {
  // Limestone pedestal and an octagonal drum with round-headed windows.
  b.box(0,.41,0,5.83,.83,5.83,tile)
  b.box(0,.84,0,6.13,.18,6.13,bone)
  spin(b,8,[[.92,3.02],[1.24,2.81],[1.49,2.81],[1.57,2.59],[4.52,2.59]],[tile])
  spin(b,8,[[4.49,2.58],[4.73,2.94],[4.97,2.94],[5.03,2.76]],[bone])
  b.rod([0,4.93,0],[0,5.098,0],2.802,jade,16)
  const dome=[[5,2.76],[5.26,2.59],[5.73,2.62],[6.58,2.48],[7.36,2.14],[8.06,1.61],[8.56,.82]]
  spin(b,16,dome,[0x578878,0x538776,0x48807a,0x539182].map(color=>({color,kind:'zinc'})))
  b.rod([0,8.51,0],[0,8.585,0],.93,jade,16)
  spin(b,8,[[8.52,.87],[8.71,1.01],[8.87,.98],[9,.72]],[amber])
  spin(b,8,[[8.98,.73],[9.65,.73],[9.72,.87],[10.13,.24]],[jade])
  b.rod([0,10.072,0],[0,10.63,0],.302,amber,8,.054)
  b.sphere(0,10.46,0,.18,.18,.18,amber,7,4)
  for (let i=0;i<8;i++) {
    const glass=i%3===2 ? warm : sash
    b.push(0,0,0,i*turn/8)
    plate(b,0,1.74,2.44,1.38,1.74,iron)
    plate(b,0,1.83,2.48,1.16,1.62,glass)
    for (let j=0;j<6;j++) {
      const arc=(k,r,z)=>[r*Math.cos(k*Math.PI/6),3.48+r*Math.sin(k*Math.PI/6),z]
      b.tri([0,3.48,2.44],arc(j,.684,2.44),arc(j+1,.684,2.44),iron)
      b.tri([0,3.48,2.48],arc(j,.582,2.48),arc(j+1,.582,2.48),glass)
      const a=j+.047, c=j+.953
      b.quad(arc(a,.684,2.457),arc(a,.783,2.457),arc(c,.783,2.457),arc(c,.684,2.457),bone)
    }
    b.pop()
  }
  fine(() => {
    spin(b,16,dome,[{color:0x80a291,kind:'zinc'}],true)
    for (let i=0;i<8;i++) {
      b.push(0,0,0,i*turn/8)
      b.box(0,1.69,2.46,1.58,.135,.29,bone)
      b.box(.925,3.12,2.395,.177,3.1,.191,bone)
      b.box(.919,4.43,2.438,.256,.21,.236,amber)
      plate(b,0,1.79,2.513,.085,1.74,iron)
      plate(b,0,2.79,2.513,1.22,.085,iron)
      plate(b,0,3.17,2.513,1.22,.066,iron)
      for (let j=1;j<6;j++) {
        const a=j*Math.PI/6
        b.beam([0,3.48,2.514],[.585*Math.cos(a),3.48+.585*Math.sin(a),2.514],.039,.045,iron)
      }
      b.box(0,4.12,2.48,.22,.34,.23,bone)
      plate(b,0,9.07,.71,.32,.45,i%3===0?warm:iron)
      b.pop()
    }
  })
  solid(5.88,5.88,.93)
  const drum=(r,lo,hi)=>solid(2*r,2*r,hi,lo,0,0,{tag:'cupola',r})
  drum(2.68,.93,1.56)
  drum(2.506,1.56,4.59)
  drum(2.788,4.59,5.02)
  drum(2.527,5.02,6.74)
  drum(2.121,6.74,7.77)
  drum(1.47,7.77,8.22)
  drum(.947,8.22,8.88)
  drum(.666,8.88,10.16)
}

// Two typical daylight roofs. Height profiles run from the front eave
// to the rear. The opaque end walls stop just inside the steel flashing.
function works(b, r, {solid, fine}, w, d, curved) {
  const x=w*.5, z=d*.5, u=rng(r.seed+601)
  const bays=Math.max(4,Math.floor(w/1.78))
  const base=r.low?1.85:2.23+u()*.52, rise=r.low?1.25:1.46
  const wall={kind:'brick',color:r.color}
  const enamel=curved ? jade : lead
  const sheets=curved ? [0x497374,0x6e8c8e,0x739094,0x506678] :
    [0x615667,0x696877,0x725968,0x71595e]
  const strips=curved?1:2, pitch=d/strips
  const panes=Array.from({length:bays},(_,i)=> u()<.22 ? warm :
    {kind:'glass',color:[0x506274,0x61727b,0x594e69][i%3]})
  b.box(0,base*.5,0,w,base,d,wall)
  b.box(0,.18,0,w+.23,.38,d+.23,iron)
  solid(w,d,base)
  const steps=r.low?6:7
  for (let k=0;k<strips;k++) {
    const front=z-k*pitch, mid=front-pitch*.5
    const profile=curved ? Array.from({length:9},(_,i)=>{
      const a=i*Math.PI/8
      return [base+rise*Math.sin(a),z*Math.cos(a)]
    }) : [[base,front],[base+rise,front],[base,front-pitch]]

    for (let i=1;i<=steps;i++) {
      const t=(i-.5)/steps, h=base+rise*i/steps
      const depth=curved ? d*Math.sqrt(1-t*t)-.6 : Math.max(.08,pitch*(1-t)-.29)
      solid(w,depth,h,h-rise/steps,0,curved?0:front-depth*.5)
    }
    for (let j=1;j<profile.length;j++) {
      const [h1,z1]=profile[j-1], [h2,z2]=profile[j]
      const color=sheets[(j+k)%4]
      const paint=!curved && j===1 ? iron : {kind:curved?'glass':'zinc',color}
      b.quad([-x,h1,z1],[x,h1,z1],[x,h2,z2],[-x,h2,z2],paint)
      if (curved || j===2) {
        const edge=curved ? mid : front
        b.tri([x,h1,z1],[x,base,edge],[x,h2,z2],enamel)
        b.tri([-x,h2,z2],[-x,base,edge],[-x,h1,z1],enamel)
      }
    }
    b.box(0,base+rise+.025,curved?0:front,w+.22,.135,.211,enamel)
    if (!curved) for (let i=0;i<bays;i++) {
      const cx=(i+.5)*w/bays-x
      plate(b,cx,base+.11,front+.039,w/bays-.14,rise-.23,panes[(i+k)%bays])
    }
    fine(() => {
      for (let i=0;i<=bays;i++) {
        const cx=i*w/bays-x, t=i%3===0 ? .072 : .039
        for (let j=1;j<profile.length;j++) {
          const [h1,z1]=profile[j-1],[h2,z2]=profile[j]
          if (curved || j>1) {
            const p1=(z1-mid)*.017, p2=(z2-mid)*.017
            b.quad([cx-t,h1+.053,z1+p1],[cx+t,h1+.053,z1+p1],
              [cx+t,h2+.053,z2+p2],[cx-t,h2+.053,z2+p2],iron)
          }
        }
        if (!curved && i<bays) {
          const l=cx+w/(2*bays)
          plate(b,l,base+.655,front+.08,w/bays-.11,.071,iron)
          plate(b,l,base+.117,front+.08,.066,rise-.23,iron)
        }
      }
    })
  }

  for (const s of [-1,1]) {
    b.push(0,0,0,s>0?0:Math.PI)
    b.box(0,base,z,w+.28,.17,.21,enamel)
    for (let i=0;i<bays;i++) {
      const cx=(i+.5)*w/bays-x
      plate(b,cx,.86,z+.045,w/bays-.16,base-1.15,iron)
      plate(b,cx,.935,z+.083,w/bays-.33,base-1.31,panes[i])
      plate(b,cx,base-.79,z+.129,w/bays-.23,.081,iron)
    }
    b.pop()
  }
  fine(() => {
    // Louvred end shutters and deep iron drips below the sill.
    for (const s of [-1,1]) {
      b.push(s*x,0,0,s*Math.PI*.5)
      b.box(0,base,0,d+.084,.156,.137,enamel)
      const vents=curved?1:2
      for (let i=0;i<vents;i++) {
        const c=(i-(vents-1)*.5)*pitch
        plate(b,c,.594,.046,2.32,base-.845,shadow)
        b.box(c,.562,.113,2.58,.157,.39,lead)
        for (let k=0;k<6;k++) plate(b,c,.656+k*(base-.96)/6,.093,2.112,(base-.96)/11,enamel)
        plate(b,c,.621,.143,.096,base-.88,iron)
        const stop=curved?0:s*pitch*.234
        plate(b,c+stop,base+.27,.048,1.227,.466,shadow)
        for (let j=-1;j<=1;j++) plate(b,c+stop+j*.382,base+.329,.091,.305,.336,sash)
      }
      b.pop()
      b.push(0,0,0,s===1?0:Math.PI)
      b.box(0,.801,z,w+.077,.097,.237,enamel)
      for (let i=0;i<bays;i++) {
        const cx=(i+.5)*w/bays-x
        plate(b,cx,.887,z+.124,.086,base-1.178,iron)
        if ((i+r.seed)%3===0) {
          const s=cx+w/(2*bays)-.147
          b.tri([s,.264,z+.05],[s+.046,.81,z+.05],[s-.103,.81,z+.05],{...wall,ao:.535})
        }
      }
      b.pop()
    }
  })
}

// A wood deck just above the tar. Canvas in alternating widths, a little
// slack between the runners. The roof and the space under it are playable.
function pavilion(b, r, {solid, fine}, paint) {
  const wood={kind:'wood',color:0x986b59}
  const cream={kind:'cloth',color:0xe7c99f}
  const stripe={kind:'cloth',color:paint}
  const x=3.84, z=2.88, foot=3.39, leg=2.52
  const u=rng(r.seed+386)
  b.box(0,.08,0,x*2,.19,z*2,wood)
  solid(x*2,z*2,.175)
  for (const s of [-1,1]) {
    b.box(s*foot,2.807,0,.116,.128,z*2,iron)
    b.box(0,2.88,s*leg,2*foot+.21,.129,.119,jade)
    for (const t of [-1,1]) {
      b.box(s*foot,1.5,t*leg,.15,2.76,.15,jade)
      solid(.16,.16,2.9,.175,s*foot,t*leg)
    }
  }
  for (let i=0;i<12;i++) {
    const l=i*.64-x, right=l+.64, fabric=i%3?stripe:cream
    for (const s of [-1,1]) {
      b.push(0,0,0,s>0?0:Math.PI)
      const L=s>0?l:-right, R=L+.64
      const a=[L,2.952,z], c=[R,2.952,z], d=[R,3.15,0], e=[L,3.15,0]
      const hem=[L+.32,2.666+Math.sin(i)*.024,z]
      b.quad(a,c,d,e,fabric)
      b.quad(e,d,c,a,fabric)
      b.tri(a,hem,c,fabric)
      b.tri(a,c,hem,fabric)
      b.pop()
    }
  }
  solid(x*2,z*2,3.08,2.876)

  // A built-in bench, flanked by pots in different stages of autumn.
  b.box(0,.43,-1.99,4.47,.38,.686,jade)
  b.box(0,.645,-1.99,4.6,.12,.758,wood)
  b.box(0,.974,-2.273,4.47,.63,.126,wood)
  solid(4.53,.73,.705,.175,0,-1.99)
  solid(4.47,.14,1.293,.705,0,-2.273)
  const leaves=[0x25484a,0x465e50,0x707341,0x9c763b,0xbe6938]
  for (const s of [-1,1]) {
    b.box(2.94*s,.465,-1.18,.796,.61,1.96,tile)
    b.box(2.94*s,.72,-1.18,.847,.146,2.06,bone)
    solid(.8,1.96,.793,.175,2.94*s,-1.18)
    for (let j=0;j<8;j++) {
      const h=.21+u()*.32, x=2.94*s+.48*(u()-.5)
      const z=-1.98+j*.23, color=leaves[Math.floor(u()*leaves.length)]
      b.sphere(x,.707+h*.76,z,.35,h,.4,{kind:'leaf',color},5,3)
    }
  }

  fine(() => {
    for (const s of [-1,1]) {
      for (const t of [-1,1]) {
        b.beam([s*(foot-.79),2.875,t*leg],[s*foot,2.14,t*leg],.085,.112,jade)
        b.box(s*foot,.41,t*leg,.192,.52,.192,iron)
        b.box(s*foot,2.61,t*leg,.191,.053,.191,amber)
      }
      for (let i=0;i<3;i++) {
        const a=i*1.72-1.72
        b.beam([a,2.887,s*leg],[a,3.122,0],.095,.094,iron)
      }
      for (let j=0;j<7;j++) {
        const x=(j*.083+2.7)*s, z=-1.194+.607*Math.sin(j*2)
        b.beam([x,.76,z],[x+s*.364,1+.32*Math.cos(j*1.68),z-.035],.094,.186,
          {kind:'leaf',color:leaves[(j+1)%leaves.length]})
      }
    }
    for (let i=-9;i<=9;i++) b.box(0,.179,i*.28,7.63,.018,.024,shadow)
    for (const y of [.794,.972,1.15]) plate(b,0,y,-2.169,4.48,.035,shadow)
    // A swag of amber pendants above the bench.
    let prev=[-foot,2.828,-leg]
    for (let j=1;j<=8;j++) {
      const t=j/8, p=[foot*(2*t-1),2.828-1.13*t*(1-t),-leg+.47*t*(1-t)]
      b.rod(prev,p,.021,iron,4,.021,false)
      prev=p
      if (j%2) {
        b.rod(p,[p[0],p[1]-.174,p[2]],.039,iron,5,.071,false)
        b.sphere(p[0],p[1]-.246,p[2],.138,.178,.138,warm,7,4)
      }
    }
  })
}

function relay(b, {solid, fine}) {
  const white={kind:'zinc',color:0xc8b29f}, red={kind:'paint',color:0xad5044}
  const beacon={color:0xff472e,glow:1.8}
  const x=2.41, z=2.22
  b.box(0,1.66,0,x*2,3.36,z*2,lead)
  b.box(0,.31,0,x*2+.22,.63,z*2+.22,shadow)
  b.box(0,3.38,0,x*2+.31,.23,z*2+.31,white)
  solid(x*2+.23,z*2+.23,3.495)
  for (let i=0;i<4;i++) {
    b.push(0,0,0,i*turn/4)
    const edge=i%2?x:z
    plate(b,0,1.89,edge+.046,3.98,1.05,shadow)
    for (let j=-3;j<=3;j++) plate(b,j*.56,1.988,edge+.085,.476,.84,
      (i===0 && j<1) || (i===2 && j===2) ? warm : sash)
    b.pop()
  }
  const levels=[[3.48,1.54],[6.74,1.229],[9.7,.938],[12.23,.65],[14.48,.37]]
  for (let i=1;i<levels.length;i++) {
    const [h,a]=levels[i-1], [top,c]=levels[i]
    solid(a*1.8,a*1.8,top,h)
    const color=i%2?white:red
    for (let j=0;j<4;j++) {
      b.push(0,0,0,j*turn/4)
      b.beam([a,h,a],[c,top,c],.196,.179,color)
      b.beam([-a,h,a],[c,top,c],.123,.123,color)
      b.beam([a,h,a],[-c,top,c],.115,.115,color)
      b.box(0,top,c,2*c+.14,.163,.143,color)
      b.pop()
    }
  }
  b.box(0,14.51,0,1.32,.155,1.32,iron)
  b.rod([0,14.57,0],[0,16.67,0],.22,white,7,.177)
  b.rod([0,16.67,0],[0,18.68,0],.162,red,7,.11)
  b.rod([0,18.68,0],[0,19.131,0],.19,beacon)
  solid(.985,.985,14.588,14.48)
  solid(.39,.39,19.131,14.588)
  b.box(0,9.68,0,2.62,.155,2.62,iron)
  fine(() => {
    for (let i=0;i<4;i++) {
      b.push(0,0,0,i*turn/4)
      const edge=i%2?x:z
      plate(b,0,1.73,edge+.047,4.14,.061,bone)
      plate(b,0,2.614,edge+.126,3.8,.062,shadow)
      b.box(1.66,3.67,1.66,.44,.37,.42,red)
      b.box(-1.27,10.03,1.27,.052,.78,.052,iron)
      b.box(0,10.41,1.27,2.62,.067,.061,iron)
      for (const y of [14.88,15.57,16.27,17.28]) {
        b.box(0,y,.307,.074,.076,.457,white)
        b.box(0,y+.09,.503,.058,.473,.083,white)
      }
      b.pop()
    }
    for (const x of [-.28,.28]) b.beam([x,0,z+.323],[x,3.807,z+.323],.062,.076,iron)
    for (let y=.43;y<3.75;y+=.328) b.box(0,y,z+.323,.59,.068,.078,iron)
    b.rod([0,3.46,0],[0,14.66,0],.112,shadow,6,.112,false)
    // Horns, with shallow concave bowls and offset feed supports.
    for (const [y,angle] of [[7.38,.42],[12.74,-1.86]]) {
      b.push(0,y,0,angle)
      b.box(0,0,.806,.164,.181,1.623,lead)
      const disk=(i,t)=>[t*Math.cos(i),t*Math.sin(i),1.54+t*t*.54]
      for (let j=0;j<12;j++) {
        const a=j*turn/12, c=(j+1)*turn/12
        const p=disk(0,0), q=disk(a,.844), r=disk(c,.844)
        b.tri(p,q,r,white)
        b.tri(p,r,q,lead)
        if (j%4===0) b.rod(q,[0,0,2.415],.033,shadow,4,.033,false)
      }
      b.rod([0,0,2.32],[0,0,2.54],.13,white,6)
      b.pop()
    }
  })
}

// A fanlight and stepped limestone cap over the old picture palace.
function palace(b,{solid,fine}) {
  const bronze={kind:'iron',color:0x796055}
  const gold={kind:'zinc',color:0xd4a457}
  const lit={color:0xffae65,glow:-1.07}
  const x=4.74,z=2.663
  for (let i=0;i<4;i++) {
    const w=2*x-i*1.466,d=2*z-.186*i,y=2.852+i*.69
    const top=i?y-.757:0
    b.box(0,(y+top)*.5,0,w,y-top,d,i===0?bone:tile)
    b.box(0,y,0,w+.273,.205,d+.258,bone)
    b.box(0,y-.165,0,w+.194,.103,d+.213,jade)
    solid(w+.137,d+.129,y+.103,i?y-.587:0)
  }
  b.box(0,.232,0,2*x+.316,.486,2*z+.4,iron)
  b.box(0,2.417,0,5.376,3.927,z*2+.534,bone)
  solid(5.35,z*2+.534,4.379,.455)
  for (const s of [-1,1]) {
    b.push(0,0,0,s>0?0:Math.PI)
    const edge=z+.319
    const arc=(j,r,t)=>[r*Math.cos(j*Math.PI/18),1.646+r*Math.sin(j*Math.PI/18),edge+t]
    plate(b,0,.442,edge,4.903,1.212,bronze)
    for (let i=-4;i<=4;i++) plate(b,i*.534,.573,edge+.047,.457,.96,Math.abs(i)<=1?warm:sash)
    for (let j=0;j<18;j++) {
      b.tri(arc(0,0,0),arc(j,2.417,0),arc(j+1,2.417,0),bronze)
      b.tri(arc(0,0,.044),arc(j,.722,.044),arc(j+1,.722,.044),lit)
      const low=j+.084, high=j+.916
      b.quad(arc(low,.804,.041),arc(low,2.324,.041),arc(high,2.324,.041),arc(high,.804,.041),
        j%2?{...jade,ao:1.21}:sash)
      b.quad(arc(low,.897,.079),arc(low+.216,2.101,.079),arc(high-.216,2.101,.079),
        arc(high,.897,.079),j%2?gold:amber)
    }
    for (const t of [-1,1]) {
      b.box(2.529*t,2.573,edge-.093,.214,4.281,.439,tile)
      plate(b,t*3.55,.673,z+.044,1.497,1.732,iron)
      for (let i=-1;i<=1;i++) plate(b,t*3.55+i*.461,.747,z+.093,.383,1.557,i===0?warm:sash)
    }
    b.pop()
    b.push(s*x,0,0,s*Math.PI*.5)
    plate(b,0,.826,.033,3.373,1.523,shadow)
    for (let i=-3;i<=3;i++) plate(b,i*.467,.895,.077,.387,1.385,i%3?jade:sash)
    b.pop()
    fine(()=>{
      b.push(0,0,0,s>0?0:Math.PI)
      b.box(0,1.622,edge+.049,4.886,.083,.14,bronze)
      b.box(0,4.293,edge-.077,5.539,.21,.446,tile)
      b.box(0,4.459,edge-.179,4.541,.12,.557,jade)
      for (let i=-2;i<=2;i++) {
        const y=4.681-.083*Math.abs(i)
        b.box(i*.22,y,edge-.152,.146,.981,.56,gold)
      }
      for (let j=0;j<18;j++) {
        b.quad(arc(j,2.416,.047),arc(j,2.485,.047),arc(j+1,2.485,.047),
          arc(j+1,2.416,.047),gold)
      }
      for (const t of [-1,1]) {
        b.box(2.524*t,2.399,edge+.162,.081,3.665,.092,amber)
        b.box(2.524*t,4.644,edge-.084,.346,.162,.522,bone)
        b.box(3.57*t,.659,z+.08,1.641,.115,.297,bone)
        b.box(3.57*t,1.986,z+.146,1.522,.083,.118,iron)
        for (let j=-1;j<=1;j++) b.box(4.492*t+.119*j,1.556,z+.033,.071,2.037,.131,tile)
      }
      b.pop()
    })
  }
}

const shops = new Set(['Dry stores','Horse car','Hot rods','Side B',
  'Back lot -2 -1 1 south','Back lot 2 -1 1 north','Back lot -2 3 2 south'])
const glass = new Set(['Electric wire','Pine crate','Launderers','Sable annex',
  'Back lot -2 -1 1 north','Back lot 2 0 1 north'])
const canopies = new Map([['Bandbox',0xda9932],['Marlowe',0xb5554b],['Back lot -2 3 2 north',0x426d6a]])

export function crown(b, r, W, D, fit) {
  if (r.id==='Town hall') return fit(6.3,6.3,site=>cupola(b,site))
  if (r.id==='Bandshell') return fit(10.147,6.771,site=>palace(b,site))
  if (r.id==='Paper rolls') return fit(5.34,5.63,site=>relay(b,site))
  const stripe=canopies.get(r.id)
  if (stripe) return fit(7.87,5.91,site=>pavilion(b,r,site,stripe))
  const curved=glass.has(r.id)
  if (curved || shops.has(r.id)) {
    const w=Math.min(W-.49,curved?12.69:17.3), d=Math.min(D-.41,curved?6.64:8.39)
    return fit(w+.45,d+.36,site=>works(b,r,site,w,d,curved))
  }
}
