import {lid,ink,iron,brass,steel,turn,wash} from './metal.js'
import {stroke,numeral} from './chalk.js'

const teal={kind:'stone',color:0x356365}
const aqua={kind:'stone',color:0x53767a}
const clay={kind:'paint',color:0xb15548}
const milk={kind:'paint',color:0xd9b998}
const wet={kind:'glass',color:0x444d61}

function disc(b,x,y,z,r,tint) {
  const pt=j=>[x+r*Math.sin(turn*j/8),y,z+r*Math.cos(turn*j/8)]
  for(let k=1;k<7;k++)b.tri(pt(0),pt(k),pt(k+1),tint)
}

// Two shuffleboard lanes on the club roof. One lane is worn right
// through the top coat at the delivery end. The far discs are still out.
function club(b,range) {
  b.push(-3.83,0,0)
  if(range===135){
    lid(b,0,.009,0,7.92,16.49,{kind:'tar',color:0x634449})
    for(const s of [-1,1]){
      lid(b,s*3.86,.017,0,.094,16.31,milk)
      lid(b,0,.019,s*8.08,7.68,.096,milk)
    }
  }
  for(const lane of [-1,1]){
    b.push(lane*1.916,0,0)
    if(range===135){
      lid(b,0,.014,0,2.79,15.89,lane<0?teal:aqua)
      wash(b,.74,1.08)
      for(const s of [-1,1])lid(b,1.073*s,.019,0,.077,14.83,milk)
    }
    for(const end of [-1,1]){
      b.push(0,0,0,end<0?Math.PI:0)
      if(range===135){
        lid(b,0,.018,6.97,2.14,.82,clay)
        stroke(b,.022,.079,milk,[[-1.08,6.56],[0,3.04],[1.08,6.56]])
        for(const [z,w] of [[7.4,2.19],[6.54,2.15],[5.52,1.57],[4.5,.986],[1.21,2.17]]){
          lid(b,0,.024,z,w,.069,milk)
        }
        lid(b,0,.02,5.52,.057,2.08,milk)
      }else if(range===68){
        numeral(b,-.12,.024,4.11,1,.218,milk)
        numeral(b,.121,.024,4.11,0,.218,milk)
        for(const s of [-1,1]){
          numeral(b,.308*s,.024,5,8,.264,milk)
          numeral(b,.424*s,.024,6,7,.28,milk)
        }
      }else if(range===40){
        // Ten off. The top of the F has almost worn away on one side.
        for(const [x,d] of [[-.689,1],[-.435,0],[.127,0]])numeral(b,x,.024,6.95,d,.216,milk)
        for(const x of [.311,.578]){
          const w=x>.5&&end===lane ? .092:.181
          stroke(b,.024,.039,milk,[[x+w,6.792],[x,6.792],[x,7.11]])
          lid(b,x+.076,.025,6.925,.159,.04,milk)
        }
        for(let k=0;k<(lane===end?6:3);k++){
          const x=.681*Math.cos(k*4.1+lane*end),z=2.06+Math.cos(k*3.44+lane*end)*1.72
          b.tri([x,.026,z],[x+.042,.026,z-.7],[x+.077*lane,.026,z-2.05],lane<0?aqua:teal)
        }
        for(const z of [1.21,6.54]){
          const x=.86*end
          b.tri([x-.086,.028,z-.08],[x+.145,.028,z+.064],[x-.083,.028,z+.029],lane<0?teal:aqua)
        }
        if(lane===1&&end===1){
          for(let k=0;k<9;k++){
            const x=.82*Math.sin(k*3.35),z=7.05+.376*Math.sin(k*2.2)
            b.tri([x,.028,z],[x+.026,.028,z-.195],[x-.022,.028,z-.12],aqua)
          }
        }
      }
      b.pop()
    }
    if(range===68&&lane===1)for(const [x,z,m] of [[.5,-6.31,ink],[-.13,-5.87,brass],[-.74,-4.18,ink],[.23,-3.57,brass]]){
      disc(b,x-.025,.026,z+.026,.099,iron)
      disc(b,x,.033,z,.092,m)
    }
    b.pop()
  }
  b.pop()
}

// A wool runner unrolled to dry beside the washing. Three related,
// individually woven medallions. Split tassels catch the evening light.
function kilim(b,range) {
  const wool={kind:'cloth',color:0x99434d}
  const blue={kind:'cloth',color:0x30415a}
  const rose={kind:'cloth',color:0xd77758}
  b.push(-4.38,0,.31,.103)
  if(range===135){
    lid(b,-.038,.008,.028,5.68,2.96,ink)
    lid(b,0,.012,0,5.59,2.84,wool)
    for(const s of [-1,1]){
      lid(b,2.517*s,.016,0,.171,2.8,blue)
      lid(b,0,.016,1.226*s,4.85,.112,rose)
    }
    for(let j=-1;j<=1;j++){
      const a=j*1.49
      b.quad([a-.814,.019,0],[a,.019,1.1],[a+.814,.019,0],[a,.019,-1.1],blue)
      b.quad([a-.541,.022,0],[a,.022,.797],[a+.541,.022,0],[a,.022,-.797],j===0?rose:teal)
      lid(b,a,.025,0,.405,.429,milk)
    }
  }else if(range===68){
    for(const s of [-1,1]){
      lid(b,0,.019,s*1.339,4.854,.044,milk)
      lid(b,s*2.691,.018,0,.051,2.83,rose)
      for(let j=-1;j<=1;j++){
        const a=j*1.49
        stroke(b,.028,.059,rose,[[a-.61,0],[a,s*.937],[a+.61,0]])
        lid(b,a+s*.16,.028,0,.074,.631,s<0?rose:aqua)
        lid(b,a+s*.746,.024,.814*s,.171,.241,brass)
      }
    }
  }else if(range===40){
    for(const s of [-1,1])for(let k=0;k<23;k++){
      const u=1.36-k*.124
      b.tri([s*2.775,.015,u],[s*2.775,.015,u+.076],[s*(2.93-.079*Math.sin(8.8*k)),.005,u-.034],k%3?milk:rose)
    }
  }
  b.pop()
  // A shorter cotton mat and two pegs at its foot.
  b.push(-6.42,0,-2.552,-.084)
  if(range===135){
    lid(b,-.031,.009,.023,3.125,1.623,iron)
    lid(b,0,.014,0,3.078,1.54,aqua)
    for(const s of [-1,1])lid(b,1.32*s,.02,0,.198,1.53,milk)
  }else if(range===68){
    for(const s of [-1,1]){
      lid(b,1.048*s,.02,0,.046,1.53,milk)
      lid(b,.87*s,.02,0,.13,1.53,blue)
      b.push(1.88,0,.259*s,s*.61)
      lid(b,0,.015,0,.158,.057,brass)
      lid(b,.012,.018,0,.029,.063,iron)
      b.pop()
    }
  }
  b.pop()
}

function nursery(b,range) {
  // A loop of spare hose, tucked between the light well and the walk.
  if(range===135){
    const hose=[[6.81,1.93],[6.07,2.06],[5.21,2.93],[4.65,4.84],[4.49,6.55],
      [4.02,7.24],[3.21,7.61],[1.66,7.66],[.94,7.87],[.57,8.33]]
    for(let j=0;j<=20;j++){
      const a=.58+j*turn/14,r=1.42-j*.019
      hose.push([-1.1+r*Math.cos(a),7.77+r*Math.sin(a)])
    }
    hose.push([-2.289,7.033],[-2.74,6.45],[-3.71,6.01],[-5.56,5.21],[-7.45,5.22])
    lid(b,-6.96,.008,6.71,.73,6.1,wet)
    for(let j=0;j<4;j++)lid(b,-6.319,.014,3.78+j*.692,.944,.65,j%2?teal:steel)
    for(let j=0;j<3;j++)lid(b,5.371,.013,2.35+j*1.148,2.29,1.132,wet)
    stroke(b,.021,.129,ink,hose)
    stroke(b,.026,.078,{kind:'paint',color:0x609c96},hose)
  }else if(range===68){
    const crossing=[[-2.182,7.44],[-2.289,7.033],[-2.491,6.772]]
    stroke(b,.032,.135,ink,crossing)
    stroke(b,.038,.084,{kind:'paint',color:0x7da6a3},crossing)
    for(const x of [-7.347,-7.13])lid(b,x,.032,5.22,.146,.166,brass)
    for(const x of [1.92,2.17])lid(b,x,.031,7.65,.108,.142,steel)
    lid(b,2.048,.029,7.648,.221,.131,brass)
  }else if(range===40){
    for(let i=0;i<17;i++){
      const x=-6.657+.641*Math.cos(i*2.17),z=4.13+i*.299
      b.tri([x,.027,z],[x+.084,.027,z+.148],[x+.15,.027,z+.051],i%3?clay:brass)
    }
  }
  // Flowers drying on two old window screens, out of the shade.
  for(const [x,z,a,full] of [[8.18,-3.92,.021,true],[7.58,-5.88,-.064,false]]){
    b.push(x,0,z,a)
    if(range===135){
      lid(b,-.043,.007,.062,3.42,1.73,ink)
      lid(b,0,.011,0,3.39,1.66,brass)
      lid(b,0,.017,0,3.195,1.484,iron)
    }else if(range===68){
      for(let j=0;j<15;j++)lid(b,1.48-.212*j,.02,0,.018,1.49,steel)
    }
    for(let j=0;j<(full?8:4);j++){
      const u=-1.363+j*.389,v=.089*Math.cos(j*3.81)
      b.push(u,0,v,.147*Math.sin((j+1)*4.3))
      if(range===135){
        b.quad([-.025,.023,.54],[.051,.023,.49],[.139,.023,-.21],[-.164,.023,-.26],teal)
        b.quad([-.202,.025,-.381],[-.037,.025,-.083],[.194,.025,-.247],[.038,.025,-.553],full?clay:brass)
        wash(b,.63,1.16)
      }else if(range===68){
        lid(b,0,.026,.259,.163,.045,milk)
        b.tri([-.187,.026,.096],[.084,.026,.289],[.038,.026,.109],teal)
        b.tri([.197,.028,-.156],[-.101,.028,.198],[.082,.028,.018],aqua)
        for(let i=-1;i<=1;i++){
          const t=.108*i,w=-.313+.111*Math.cos(j*2.96+i)
          b.quad([t-.125,.029,w],[t,.029,w+.112],[t+.089,.029,w-.041],[t-.038,.029,w-.117],full?brass:milk)
        }
      }else{
        lid(b,-.062,.031,-.319,.104,.091,clay)
        lid(b,.09,.031,-.233,.071,.063,full?milk:clay)
      }
      b.pop()
    }
    b.pop()
  }
}

function pump(b,range) {
  // Lead flashing around the vents. Water follows the short edge of
  // the repair from the tank to a drain just inside the south parapet.
  if(range===135){
    lid(b,2.76,.013,1.76,7.07,1.681,ink)
    for(const s of [-1,1])lid(b,2.76,.017,1.76+s*.89,7.24,.088,brass)
    stroke(b,.01,.237,wet,[[-6.1,-4.07],[-6.28,-6.58],[-5.82,-7.29],[-2.31,-7.26]])
    lid(b,-2.55,.014,-7.28,1.12,.61,iron)
  }else if(range===68){
    for(let j=0;j<13;j++)lid(b,-3.05+j*.084,.019,-7.28,.036,.55,steel)
    for(const s of [-1,1]){
      lid(b,2.76+s*3.55,.023,1.76,.061,1.719,steel)
      for(let j=0;j<7;j++)lid(b,2.76+j-3,.023,1.76+s*.89,.134,.09,ink)
    }
  }
}

function radio(b,range) {
  const run=[[4.12,4.33],[1.71,4.33],[1.71,2.54],[-5.91,2.54],[-5.91,-3.06]]
  if(range===135){
    stroke(b,.014,.377,iron,run)
    stroke(b,.018,.211,steel,run)
    lid(b,-5.91,.02,-3.06,1.321,.824,ink)
    lid(b,-5.91,.023,-3.06,1.163,.637,aqua)
  }else if(range===68){
    for(let i=0;i<6;i++)lid(b,.818-i*1.189,.023,2.54,.108,.412,brass)
    for(let i=0;i<4;i++)lid(b,-5.91,.023,1.77-1.241*i,.412,.108,iron)
    for(let i=-3;i<=3;i++)lid(b,-5.91+.127*i,.027,-3.06,.057,.401,ink)
  }
}

// A new drain comes off the east fan. Leave the service way clear.
function condensate(b,range) {
  const path=[[5.18,-6.07],[5.18,-4.86],[7.77,-4.86],[7.77,1.46]]
  if(range===135){
    stroke(b,.014,.548,ink,path)
    stroke(b,.018,.293,steel,path)
    lid(b,7.77,.021,1.48,.837,1.538,teal)
    lid(b,7.77,.024,1.48,.654,1.311,ink)
    stroke(b,.013,.091,brass,[[2.416,-4.75],[2.416,-4.13],[6.71,-4.13],[6.71,-5.15]])
  }else if(range===68){
    for(let k=0;k<8;k++)lid(b,7.77,.027,.946+.146*k,.568,.074,steel)
    for(let k=0;k<6;k++)lid(b,7.77,.023,.446-.946*k,.652,.079,brass)
    for(const x of [3.177,4.47,5.91]){
      lid(b,x,.015,-4.13,.191,.102,ink)
      lid(b,x,.017,-4.06,.127,.062,brass)
    }
  }
}

// Sunday papers on the awning house blanket. A crossword and the
// colour supplement, folded back to the last row of panels.
function papers(b,range) {
  b.push(1.09,0,-6.88,-.145)
  const slate={kind:'cloth',color:0x373656},red={kind:'cloth',color:0xa84e49}
  if(range===135){
    lid(b,-.029,.007,.051,3.19,3.466,ink)
    lid(b,0,.011,0,3.136,3.4,red)
    for(const s of [-1,1]){
      lid(b,s*1.146,.014,0,.386,3.41,slate)
      lid(b,0,.015,s*1.285,3.124,.369,slate)
    }
  }else if(range===68){
    for(let j=-2;j<=2;j++){
      lid(b,j*.674,.02,0,.031,3.381,milk)
      lid(b,0,.021,j*.728,3.131,.031,milk)
    }
  }
  for(const side of [-1,1]){
    b.push(side*.54,0,side*.246,.37*side)
    if(range===135)lid(b,0,.024,0,.793,.606,milk)
    else if(range===68){
      lid(b,0,.027,-.226,.742,.05,slate)
      lid(b,-.197,.027,-.063,.349,.222,side<0?iron:teal)
      for(let j=0;j<3;j++)lid(b,-.312+.118*j,.027,.163,.091,.207,steel)
    }else{
      lid(b,0,.026,.023,.026,.529,brass)
      for(let j=0;j<3;j++)for(let k=0;k<3;k++){
        const tone=side<0?(j+k===2?ink:steel):[red,iron,brass][(k+2*j)%3]
        lid(b,.082+.114*j,.03,.19-.147*k,.093,.135,tone)
      }
      b.tri([-.39,.03,-.294],[-.394,.031,-.169],[-.31,.03,-.27],brass)
    }
    b.pop()
  }
  b.pop()
}

// Leaded pavement lights in the two galleries. The hall across the
// street has the same scallop picked out in unglazed tile at its doors.
function fan(b,range,lit) {
  const amber=lit?{kind:'glass',color:0xe9a460,glow:-.73}:{kind:'stone',color:0xb9875d}
  const jade=lit?{kind:'glass',color:0x489296,glow:-.34}:teal
  const blue=lit?{kind:'glass',color:0x526984}:iron
  const at=(j,r,y)=>[Math.sin(j*Math.PI/12)*r*1.362,y,Math.cos(j*Math.PI/12)*r]
  function arc(j,a,c,y,m){
    b.quad(at(j,a,y),at(j,c,y),at(j+1,c,y),at(j+1,a,y),m)
  }
  for(let j=-6;j<6;j++){
    if(range===135){
      b.tri([0,.008,0],at(j,4.28,.008),at(j+1,4.28,.008),ink)
      arc(j,3.99,4.18,.012,lit?brass:aqua)
      arc(j,1.1,3.92,.015,j%2?jade:blue)
      b.tri(at(j+.08,1.1,.018),at(j+.5,3.69,.018),at(j+.92,1.1,.018),
        (j===0||j===-1||j===-5||j===4)?amber:j%2?blue:jade)
      b.tri([0,.014,0],at(j,.93,.014),at(j+1,.93,.014),amber)
    }else if(range===68){
      arc(j,2.96,3.039,.022,iron)
      arc(j,1.81,1.882,.022,iron)
      arc(j,.97,1.053,.023,brass)
      b.quad(at(j-.048,1.09,.025),at(j-.014,4,.025),at(j+.014,4,.025),at(j+.048,1.09,.025),ink)
      b.tri(at(j+.31,3.91,.026),at(j+.69,3.91,.026),at(j+.5,3.69,.026),brass)
    }
  }
  if(range===135)lid(b,0,.024,0,11.81,.167,iron)
  if(range===68)lid(b,0,.027,.016,11.53,.054,brass)
}

function hall(b,range) {
  b.push(-3,0,3.925)
  fan(b,range,false)
  b.pop()
}

// The two wings sit below the tower. Keep their culling bounds local
// to the lower terrace, independent of the orchard forty-eight metres up.
export function galleries(p) {
  if(p.k!==-5||p.n!==0||p.district!=='slip')return
  const m=p.masses.find(m=>m.type==='deco'&&m.top===35)
  if(!m)return
  for(const range of [135,68])p.draw(range,b=>{
    for(const side of [-1,1]){
      b.push(m.x,m.top,m.z,side<0?Math.PI:0)
      b.push(0,0,20.845)
      fan(b,range,true)
      b.pop()
      if(range===135){
        const rim=[[-14.08,0],[-14.08,22.05],[-10.05,26.08],[10.05,26.08],[14.08,22.05],[14.08,0]]
        stroke(b,.009,.517,iron,rim)
        stroke(b,.014,.238,teal,rim)
        stroke(b,.019,.073,brass,rim)
      }
      for(const s of [-1,1]){
        b.push(8.15*s,0,22.59)
        if(range===135){
          lid(b,0,.012,0,2.77,3.62,ink)
          lid(b,0,.016,0,2.54,3.32,teal)
          wash(b,.53,1.17)
          for(const k of [-1,0,1]){
            lid(b,k*.618,.021,0,.533,k?1.84:2.85,{kind:'glass',color:0x62868e})
            wash(b,.6,1.19)
          }
        }else{
          for(const t of [-1,1]){
            lid(b,0,.025,.459*t,2.62,.073,iron)
            lid(b,0,.025,1.52*t,2.29,.055,brass)
            lid(b,t*1.069,.025,0,.056,2.26,brass)
          }
          lid(b,.618*s,.028,-.231,.53,.381,steel)
        }
        b.pop()
      }
      b.pop()
    }
  })
}

export function waterfront(p,r) {
  if(p.k===-6&&p.n===0&&r.m.type==='arc'&&r.m.top===27)return papers
  if(p.k!==-5||p.district!=='slip')return
  const top=r.m.top
  if(p.n===-1&&top===42)return club
  if(p.n===-1&&top===35)return hall
  if(p.n===0&&top===31)return kilim
  if(p.n===0&&top===25)return condensate
  if(p.n===0&&top===23)return radio
  if(p.n===1&&top===47)return nursery
  if(p.n===1&&top===27){
    const tank=r.items.find(j=>j.type==='tank')
    if(tank)tank.painted=true
    return pump
  }
}
