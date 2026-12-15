import {
  sides, ground, ink, navy, brass, steel, nickel, cream, oxide,
  teal, copper, mint, glass, sky, warm, lamp, neon, clay, granite, stone,
  type, plate, pin
} from './stationKit.js'

const plum={kind:'brick',color:0x693539}
const ochre={kind:'stone',color:0xac7351}
const coal={kind:'glass',color:0x29273c}
const half=Math.PI*.5

// The old hoist engine survives below the steel transfer frame. Three
// narrower lites fit under each rowlock arch, iron straps across the spring.
function fanlight(d,w,top) {
  const r=w*.38, h=r*.73
  plate(d,0,(top+4.6)*.5,.013,2*r,top-4.6,ink)
  for(let i=-1;i<=1;i++){
    const x=i*r*.64
    plate(d,x,(top+4.66)*.5,.028,r*.59,top-4.66,i===0?glass:coal)
    plate(d,x,top-.66,.036,r*.58,1.19,i===0?warm:sky)
    plate(d,x,top-1.31,.041,r*.56,.052,brass)
    plate(d,x,top-1.91,.042,r*.56,.57,i===1?warm:glass)
    plate(d,x-.09,top-.66,.045,.087,1.12,cream,.18)
    plate(d,x,top-.61,.049,r*.57,.045,ink)
    for(let j=0;j<3;j++)plate(d,x,4.92+j*.66,.045,r*.58,.045,steel)
  }
  const arc=(a,l,z)=>[r*l*Math.cos(a*Math.PI/14),top+l*h*Math.sin(a*Math.PI/14),z]
  for(let j=0;j<14;j++) {
    d.tri([0,top,.028],arc(j,.976,.028),arc(j+1,.976,.028),j%2?glass:sky)
    d.quad(arc(j,1.19,.047),arc(j+1,1.19,.047),arc(j+1,1,.047),arc(j,1,.047),j%3===1?plum:oxide)
    d.quad(arc(j,1.005,.061),arc(j+1,1.005,.061),arc(j+1,.935,.061),arc(j,.935,.061),ochre)
    if(j%2===1)d.tri([0,top,.055],arc(j-.18,.96,.055),arc(j+.18,.96,.055),ink)
  }
  d.quad([-.115,top+h*.85,.078],[.115,top+h*.85,.078],[.22,top+h*1.32,.078],[-.22,top+h*1.32,.078],stone)
  for(const s of sides) {
    d.box(s*r,top-.08,.045,.384,.228,.18,ochre)
    d.box(s*r*.981,(top+4.6)*.5,.027,.074,top-4.6,.098,plum)
  }
  d.box(0,top-.147,.032,r*1.98,.134,.087,ink)
  d.box(0,4.52,.04,r*2.16,.24,.29,stone)
}

function works({b,t,solid}) {
  const w=4.08,h=11.76
  b.box(0,ground+h/2,0,w,h,w,clay)
  b.box(0,ground+3.91,0,4.38,.46,4.38,plum)
  b.box(0,ground+h-.34,0,4.41,.75,4.41,plum)
  b.box(0,ground+h+.096,0,4.59,.22,4.59,copper)
  solid(0,ground+h/2,0,w,h,w)
  solid(0,ground+h-.237,0,4.55,.89,4.55)
  for(let i=0;i<4;i++) {
    t.push(0,ground,0,i*half)
    t.push(0,0,w/2)
    fanlight(t,w,8.3)
    // Cast-iron corner posts and short projecting brick corbels.
    for(const s of sides){
      t.box(s*1.87,1.884,.01,.368,3.768,.133,teal)
      t.box(s*1.87,2.131,.093,.193,2.54,.103,mint)
      t.box(s*1.87,.318,.073,.407,.636,.163,granite)
      t.box(s*1.87,.62,.111,.42,.091,.177,brass)
      t.box(s*1.87,7.701,.021,.326,7.22,.147,clay)
      for(let j=0;j<9;j++){
        const y=4.39+j*.71
        plate(t,s*1.87,y,.098,.323,.036,plum)
        plate(t,s*(1.763+.131*(j%2)),y+.054,.101,.155,.055,ochre)
      }
    }
    t.box(0,4.11,.092,4.28,.104,.28,ochre)
    t.box(0,9.96,.048,4.23,.16,.16,granite)
    for(let j=-6;j<=6;j++)t.box(j*.314,11.02,.084,.168,.31,.196,j%3?oxide:ochre)
    plate(t,0,10.46,.038,3.35,.801,plum)
    type(t,i%2?'PIER 04':i===0?'MARINE':'WORKS',0,10.48,.052,3.07,.557,{kind:'paint',color:0xe2aa77})
    t.pop()
    t.pop()
  }
  return ground+h+.2
}

// Buff terra-cotta, blue tile and a stepped bronze fan over the old
// ferry doors. The long ribs wrap one corner before each setback.
function ferryHall({b,t,solid}) {
  b.box(0,ground+6.09,0,6.45,12.18,6.45,granite)
  b.box(0,ground+12.51,0,5.36,3.27,5.36,teal)
  b.box(0,ground+14.24,0,5.69,.31,5.69,brass)
  solid(0,ground+6.07,0,6.53,12.14,6.53)
  solid(0,ground+13.24,0,5.49,2.32,5.49)
  for(let i=0;i<4;i++) {
    b.push(0,ground,0,i*half)
    t.push(0,ground,0,i*half)
    b.box(2.73,6.65,2.73,1.42,13.3,1.42,stone)
    solid(Math.round(Math.sin((i+.5)*half))*2.73,ground+6.65,Math.round(Math.cos((i+.5)*half))*2.73,1.42,13.3,1.42)
    b.box(0,4.03,3.31,4.61,.7,.33,teal)
    plate(b,0,7.61,3.244,4.04,6.54,glass)
    plate(b,0,7.81,3.267,.338,6.39,warm)
    for(const s of sides) {
      t.box(s*2.139,6.57,3.43,.349,13.14,.259,ochre)
      t.box(s*2.139,7.27,3.55,.129,10.65,.091,cream)
      t.box(s*2.717,6.31,3.441,.429,12.62,.149,stone)
      t.box(s*2.717,7.738,3.516,.158,9.86,.049,brass)
      t.box(s*2.717,7.738,3.545,.066,9.62,.027,lamp)
      for(let j=0;j<6;j++)plate(t,s*2.713,.32+j*.354,3.528,1.39,.034,granite)
      t.box(s*2.706,2.26,3.466,1.421,.23,.172,granite)
      t.box(s*2.697,2.414,3.485,1.441,.105,.216,brass)
      t.box(s*2.716,1.435,3.586,.729,.753,.082,teal)
      pin(t,s*2.716,1.435,3.633,.278,brass)
      type(t,'F',s*2.716,1.435,3.65,.32,.35,navy)
    }
    for(let j=-3;j<=3;j++){
      const x=j*.55,top=11.45-.37*Math.abs(j)
      if(j)plate(t,x,7.37,3.255,.437,5.95,j%2?coal:sky)
      plate(t,x,8.42,3.274,.338,3.29,j%2?sky:warm)
      t.box(x+.248,(top+4.26)/2,3.31,.095,top-4.26,.149,j%2?ink:brass)
      const h=top-9.13
      plate(t,x,top-h/2,3.395,.48,h,teal)
      t.tri([x-.221,top,3.403],[x,9.2,3.403],[x+.221,top,3.403],brass)
      t.tri([x-.146,top,3.415],[x,9.7,3.415],[x+.146,top,3.415],mint)
      t.box(x,top+.049,3.366,.564,.114,.191,stone)
      for(let k=0;k<5;k++)plate(t,x,5.21+k*.874,3.285,.491,.068,ink)
      plate(t,x,13.14,2.696,.166,1.237,j%2?brass:mint)
    }
    t.box(0,4.357,3.374,4.56,.11,.28,brass)
    t.box(0,4.69,3.346,3.96,.667,.14,navy)
    type(t,i===0?'EAST RIVER':'FERRY',0,4.69,3.43,3.59,.383,cream)
    t.box(0,11.901,3.235,4.41,.297,.256,stone)
    t.box(0,12.034,3.266,4.57,.085,.263,brass)
    t.box(2.73,13.342,2.73,1.52,.138,1.52,copper)
    t.pop()
    b.pop()
  }
  return ground+14.4
}

// A scalloped relay band breaks the long express run. Flush enamel
// letters face both approaches. The glass behind them stays visible
// around the gold stiles, which carry the same fan as the ferry doors.
function express(b,t,y,r,sign) {
  const z=r+.168
  b.box(0,y,z,4.713,.651,.164,teal)
  t.box(0,y+.329,z,4.846,.142,.28,brass)
  t.box(0,y-.327,z,4.856,.159,.268,navy)
  t.box(0,y-.442,z+.021,4.816,.099,.276,neon)
  for(const s of sides) {
    for(let j=0;j<4;j++) {
      const h=2.978-j*.414,x=s*(1.041+j*.269)
      t.tri([x-.118,y+.343,z+.119],[x+.118,y+.343,z+.119],[x,y+h,z+.119],j%2?brass:mint)
      t.tri([x-.118,y-.381,z+.118],[x+.118,y-.381,z+.118],[x,y-h*.53,z+.118],j%2?teal:brass)
    }
  }
  if(!sign)return
  b.box(0,y+3.398,z,1.665,11.835,.172,navy)
  t.push(0,y+3.398,z+.092)
  for(const s of sides){
    t.box(s*.827,0,.036,.092,11.952,.132,brass)
    t.box(s*.707,0,.043,.052,11.692,.078,copper)
    t.box(0,s*5.902,.067,1.793,.173,.178,brass)
    for(let j=0;j<3;j++)plate(t,0,s*(4.651+.277*j),.071,1.11-j*.261,.098,j===0?cream:brass)
  }
  for(let j=0;j<4;j++) {
    const cy=3.084-2.068*j
    type(t,'TRAM'[j],.023,cy-.052,.049,1.508,1.553,oxide,.19)
    type(b,'TRAM'[j],0,y+3.398+cy,z+.164,1.508,1.553,lamp)
  }
  t.pop()
}

// On the Brooklyn side the original cage remains visible outside the
// new lift. Manhattan's lift occupies the whole glazed shaft.
function shaft({b,t,solid,island},lo,hi) {
  const r=island?2.33:1.72, height=hi-lo, mid=(lo+hi)/2
  const n=Math.round(height/(island?5.9:4.6))
  b.box(0,mid,0,2*r,height,2*r,island?glass:ink)
  solid(0,mid,0,2*r+.12,height,2*r+.12)
  for(let i=0;i<4;i++) {
    b.push(0,0,0,i*half)
    t.push(0,0,0,i*half)
    b.box(r,mid,r,.417,height,.417,island?stone:teal)
    b.box(0,mid,r+.058,island?.216:.31,height,.168,island?brass:oxide)
    if(island) {
      for(const s of sides) {
        b.box(s*(r-.47),mid,r+.067,.185,height,.248,copper)
        t.box(s*(r-.47),mid,r+.223,.069,height,.066,neon)
        t.box(s*1.1,mid,r+.064,.12,height,.126,nickel)
      }
    }
    for(let j=0;j<n;j++) {
      const u=lo+height*j/n,v=lo+height*(j+1)/n,m=(u+v)*.5,h=v-u
      const streak=(j*3+i)%7
      if(!island) {
        const sign=j%2?1:-1,a=[-sign*r,u,r+.15],z=[sign*r,v,r+.15]
        b.beam(a,z,.245,.174,teal,[0,0,1])
        t.beam([a[0],u,r+.242],[z[0],v,r+.242],.059,.027,copper,[0,0,1])
        b.box(0,u,r+.136,r*2+.21,.25,.27,teal)
        t.box(0,u+.168,r+.145,r*2+.24,.073,.315,brass)
        for(const k of sides) {
          plate(t,k*(r-.146),u,r+.308,.531,.687,steel)
          for(const x of sides)for(const y of sides)pin(t,k*(r-.146)+x*.169,u+y*.218,r+.314,.036,nickel,5)
        }
      }
      for(const s of sides){
        const x=s*(island?.973:.823),w=island?1.64:1.34
        plate(t,x,m,r+.018,w,h-.035,streak===1||streak===4?sky:glass)
        plate(t,x-w*.35,m+h*.117,r+.027,.116,h*.625,streak===1?mint:sky,.694)
        plate(t,x+.251,m-h*.085,r+.032,.065,h*.403,nickel,.35)
        for(let k=1;k<4;k++)plate(t,x,u+h*k/4,r+.044,w,.073,ink)
      }
      if(island) {
        t.box(0,u,r+.033,r*2,.173,.14,steel)
        plate(t,0,u+.16,r+.053,3.56,.081,copper)
      }
    }
    if(island)express(b,t,lo+height*.458,r,i%2===0)
    const cab=lo+height*(i%2?.68:.24)
    if(i%2===0) {
      for(const s of sides){
        const x=s*(island?.62:.783)
        plate(t,x,cab,r+.05,island?.865:1.22,3.25,oxide)
        plate(t,x,cab+.422,r+.056,island?.722:1.086,1.88,warm)
        plate(t,x,cab+.263,r+.062,.057,2,ink)
        plate(t,x,cab+1.555,r+.068,island?.851:1.2,.091,lamp)
      }
    }
    b.pop()
    t.pop()
  }
}

// Four double-web brackets share the load with the lattice on the
// underside of the station. Collision slopes follow the inclined knees.
function brackets({b,t,solid,island},y) {
  const c=island?teal:oxide,r=island?2.36:1.76
  for(let i=0;i<4;i++) {
    const yaw=i*half, reach=i%2?7.88:6.14
    const d=reach-r, h=i%2?7.35:5.86
    const z=(reach+r)/2
    b.push(0,y,0,yaw)
    t.push(0,y,0,yaw)
    for(const s of sides) {
      const x=s*(r-.171)
      b.beam([x,-h,r],[x,0,reach],.44,.455,c)
      solid(Math.cos(yaw)*x+Math.sin(yaw)*z,y-h/2,Math.cos(yaw)*z-Math.sin(yaw)*x,
        .435,.44*Math.hypot(d,h)/d,d,{yaw,slope:h/d,grip:false})
      for(const sign of sides)t.beam([x,-h+sign*.293,r],[x,sign*.293,reach],.529,.083,sign===1?steel:brass)
      for(const u of [.32,.66]) {
        const v=r+d*u
        t.box(x,(u-1)*h/2,v,.253,(1-u)*h,.177,c)
        t.beam([x,(u-1)*h,v],[x,0,v-d*.32],.168,.159,steel)
        t.box(x,(u-1)*h,v,.578,.448,.316,ink)
      }
    }
    t.box(0,-h,r,2*r+.56,.734,.55,teal)
    t.box(0,-h+.285,r,2*r+.63,.074,.658,brass)
    b.box(0,-.23,z,r*2+.44,.64,d+.433,ink)
    t.box(0,-.591,z,r*2+.52,.124,d+.465,c)
    b.pop()
    t.pop()
  }
}

export function tower(site) {
  const start=site.island?ferryHall(site):works(site)
  const seat=site.floor-1.45
  shaft(site,start,seat)
  brackets(site,seat)
}
