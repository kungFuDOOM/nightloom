import {choose,turn,panel,plinth,lid,post,patch,scuff,dusk,stripe,ink,iron,steel,brass,bulb,wood} from './metal.js'

const burgundy={kind:'cloth',color:0x9e3947}
const canvas={kind:'cloth',color:0xdb9c67}
const score={kind:'paper',color:0xf2dcc1}
const oak={kind:'wood',color:0xa97658}
const leaf={kind:'zinc',color:0xe2aa5f}

function platform({sky,near,fine,w,d,solid,u}) {
  solid(0,0,w,d,.203)
  sky(b=>plinth(b,0,0,0,w,.203,d,iron,wood))
  near(b=>{
    patch(b,w,d)
    for(let j=0;j<d-.4;j++)lid(b,0,.226,j-d*.5+.4,w,.028,iron)
  })
  fine(b=>{
    for(let j=0;j<d*4;j++){
      const x=(u()-.5)*w*.74,z=(u()-.5)*d*.97
      lid(b,x,.233,z,.11+u()*.89,.012+u()*.051,u()<.5?oak:iron)
    }
  })
}

// Camp chairs are set out in loose pairs, leaving the aisle open.
function chair(m,x,z,a,finish) {
  m.solid(x,z,.56,.61,.996,.203,0,'prop')
  m.contact(x,.203,z,.651,.693,.56,a)
  m.mid(b=>{
    b.push(x,.203,z,a)
    b.box(0,.425,0,.52,.076,.49,finish)
    b.box(0,.693,.269,.524,.294,.063,finish)
    b.pop()
  })
  m.near(b=>{
    b.push(x,.203,z,a)
    for(const s of [-1,1]){
      const q=s*.251
      b.rod([q,0,-.221],[q,.845,.29],.031,iron,4,.021,false)
      b.rod([q,0,.216],[q,.437,-.227],.032,iron,4,.026,false)
    }
    b.pop()
  })
}

function lamps(b,start,end,n) {
  const dot=t=>[start[0]+t*(end[0]-start[0]),
    start[1]+t*(end[1]-start[1])-t*(1-t)*1.65,start[2]+t*(end[2]-start[2])]
  for(let j=0;j<n;j++){
    const a=dot(j/n), c=dot((j+1)/n)
    b.rod(a,c,.016,iron,3,.016,false)
    if(j){
      const [x,y,z]=a
      post(b,x,z,y-.183,y-.023,.096,bulb,4,.047,true)
    }
  }
}

// Open student case to the right of the last chair. The two bouts narrow
// into the waist beneath the bridge. The bow is still clipped to the lid.
function fiddle(b) {
  b.push(3.21,.215,-.41,-.45)
  plinth(b,0,0,0,.517,.111,1.113,iron,ink)
  lid(b,0,.122,0,.459,1.063,burgundy)
  b.box(.273,.171,0,.042,.371,1.09,iron)
  b.box(.231,.215,.016,.019,.019,.898,oak)
  b.box(.229,.216,.402,.03,.032,.16,ink)
  for(const z of [-.305,.319])b.box(.246,.215,z,.104,.067,.044,brass)
  const tone={kind:'wood',color:0xc47138}
  const profile=[[.033,.358],[.072,.31],[.104,.25],[.094,.216],[.049,.153],
    [.053,.116],[.1,.096],[.114,.024],[.082,-.047],[.019,-.077]]
  for(let j=1;j<profile.length;j++){
    const [a,z]=profile[j-1],[c,w]=profile[j]
    b.quad([-a,.203,z],[a,.203,z],[c,.203,w],[-c,.203,w],tone)
    b.quad([a,.128,z],[c,.128,w],[c,.203,w],[a,.203,z],wood)
    b.quad([-c,.128,w],[-a,.128,z],[-a,.203,z],[-c,.203,w],wood)
  }
  panel(b,0,.128,.358,.066,.075,wood)
  b.box(0,.191,-.203,.036,.045,.39,wood)
  b.box(0,.226,-.117,.035,.012,.386,ink)
  b.box(0,.222,.149,.086,.035,.013,leaf)
  b.box(0,.23,.305,.048,.018,.11,iron)
  for(const s of [-1,1]){
    lid(b,s*.007,.244,-.01,.003,.56,leaf)
    b.box(s*.037,.205,.148,.009,.016,.076,ink,s*.165)
    b.box(0,.196,-.331+s*.028,.077,.02,.019,ink)
  }
  b.box(0,.201,-.391,.05,.064,.054,tone)
  b.pop()
}

// Concertina walls and a scalloped fan behind the rehearsal chairs.
export function recital(m) {
  const {sky,mid,near,fine,w,d,u,solid,p}=m
  const f=-d*.5+.638, y=2.88, l=w*.5-.32
  const arc=(i,r,z)=>[Math.cos(i*Math.PI/10)*r,y+Math.sin(i*Math.PI/10)*r*.628,z]
  platform(m)
  m.light(-2.09,2.05,f+1.01,4.7,0xffa951,.97)
  m.light(2.34,1.94,f+.87,4.2,0xff905c,.87)
  m.contact(3.21,.203,-.41,.524,.932,.73,-.45)
  solid(0,f-.174,w-.64,.367,y,.2)
  for(let i=0;i<4;i++){
    const v=(i+.5)/4
    solid(0,f-.117,4.78*Math.sqrt(1-v*v),.25,y+(i+1)*.37,y+i*.37)
  }
  sky(b=>{
    plinth(b,0,.201,f-.181,w-.64,y-.2,.362,p.copper)
    panel(b,0,.41,f+.048,w-.97,2.49,burgundy,.49)
    for(let i=0;i<10;i++){
      const a=arc(i,2.43,f),c=arc(i+1,2.43,f)
      const q=arc(i,2.43,f-.226),r=arc(i+1,2.43,f-.226)
      b.tri([0,y,f],a,c,i%2 ? oak:wood)
      b.tri([0,y,f-.226],r,q,p.copper)
      b.quad(c,a,q,r,leaf)
    }
    for(const s of [-1,1]){
      b.box(s*l,1.69,f,.239,2.994,.386,p.copper)
      b.box(s*l,3.23,f,.172,.243,.173,bulb)
    }
    b.box(0,y,f+.021,w-.39,.14,.457,leaf)
  })
  mid(b=>{
    for(let i=0;i<10;i++){
      b.tri([0,y,f+.041],arc(i+.34,2.1,f+.041),arc(i+.7,2.1,f+.041),p.lamp)
    }
    for(let i=-7;i<=7;i++){
      const x=i*.484
      panel(b,x,.49,f+.088,.25,2.32,i%3?wood:oak,.57)
      stripe(b,x-.122,.856,f+.129,.084,1.87,leaf)
    }
    b.box(0,.48,f+.084,w-.49,.16,.372,iron)
  })
  near(b=>{
    for(const s of [-1,1]){
      post(b,s*(l-.414),f+.126,.54,2.9,.098,leaf,5)
      panel(b,s*(l-.42),1.24,f+.269,.128,1.05,bulb)
    }
    panel(b,0,2.764,f+.269,w-.34,.061,p.lamp)
    b.push(0,0,f-.368,Math.PI)
    for(let i=-4;i<=4;i++)plinth(b,i*.89,.213,0,.076,2.69,.133,iron)
    b.pop()
  })
  fine(b=>{
    fiddle(b)
    scuff(b,u,0,.54,f+.281,w-.78,.26,21)
    for(let j=0;j<10;j++){
      b.rod(arc(j,2.38,f+.06),arc(j+1,2.38,f+.06),.041,leaf,4,.041,false)
      b.rod([0,y,f+.073],arc(j,2.37,f+.073),.027,brass,3,.027,false)
    }
  })
  for(const s of [-1,0,1]){
    const x=s*2,z=s===0?-.624:-.087
    const a=s*.17
    chair(m,x*1.066,z-.72,Math.PI+a,burgundy)
    solid(x,z,.433,.37,1.54,.2,0,'prop')
    m.contact(x,.203,z,.386,.386,.58)
    mid(b=>{
      b.push(x,.2,z,a)
      post(b,0,0,0,1.088,.037,iron,5)
      b.box(0,1.172,0,.64,.415,.055,iron)
      b.pop()
    })
    near(b=>{
      b.push(x,.2,z,a)
      for(let i=0;i<3;i++){
        b.push(0,0,0,i*turn/3)
        b.rod([0,.17,0],[0,.023,.264],.024,steel,3,.024,false)
        b.pop()
      }
      b.box(0,.982,-.064,.662,.044,.108,iron)
      b.pop()
    })
    fine(b=>{
      b.push(x,.2,z,Math.PI+a)
      // Brass hinge and the punched holes along the top of the stand.
      b.box(0,1.106,-.061,.056,.275,.067,steel)
      b.rod([-.078,1.151,-.081],[.078,1.151,-.081],.033,brass,5,.032,true)
      b.push(0,0,0,Math.PI)
      for(let j=-3;j<=3;j++)panel(b,j*.075,1.282,.039,.043,.026,ink)
      b.pop()
      for(const page of [-1,1]){
        if(s===1)continue
        panel(b,.146*page,1.01,.055,.278,.34,score)
        for(let j=0;j<5;j++){
          panel(b,.146*page,1.05+j*.051,.061,.225,.011,steel)
          panel(b,.146*page-.069+u()*.133,1.054+j*.051,.066,.022,.031,ink)
        }
      }
      b.pop()
    })
  }
}

// The projector is paused on a two-colour cut-paper city at dusk.
function picture(b,u,z) {
  const sunset={kind:'cloth',color:0xff947a,glow:-1.02}
  const city={kind:'cloth',color:0x584568,glow:-.82}
  panel(b,0,1.22,z,7.44,3.87,sunset,.64)
  dusk(b)
  for(let j=0;j<21;j++){
    const a=turn*j/21,c=turn*(j+1)/21
    b.tri([-1,3.21,z+.036],[-1+1.159*Math.cos(a),3.21+1.159*Math.sin(a),z+.036],
      [-1+1.159*Math.cos(c),3.21+1.159*Math.sin(c),z+.036],{kind:'cloth',color:0xffdb9e,glow:-1.14})
  }
  for(let j=0;j<19;j++){
    const q=-3.72+(j+.5)*7.44/19
    const h=.6+u()*.97+(j===6||j===12?.986:0)
    panel(b,q,1.22,z+.072,7.44/19,h,city,.57)
    if(j%3===0)panel(b,q,h+1.21,z+.073,.19,.192,city)
    if(j===12)panel(b,q,h+1.4,z+.073,.035,.486,city)
  }
}

export function cinema(m) {
  const {sky,mid,near,fine,w,d,u,solid,p}=m
  const z=-d*.5+.658,x=w*.5-.417
  platform(m)
  m.light(0,1.985,z+1.02,7,0xff905c,1.32)
  solid(0,z-.125,7.912,.256,5.355,.202)
  sky(b=>{
    plinth(b,0,.202,z-.125,7.912,5.153,.256,iron)
    panel(b,0,.925,z+.026,7.713,4.386,ink)
    picture(b,u,z+.074)
    b.box(0,5.314,z-.048,8.132,.139,.505,p.enamel)
    for(const s of [-1,1])post(b,x*s,-z,.22,3.24,.086,p.copper,5,.064,true)
  })
  for(const s of [-1,1]){
    solid(x*s,-z,.102,.102,3.24,.2,.051)
    solid(3.68*s,z+.329,.66,.61,1.56,.2)
    m.contact(3.68*s,.203,z+.329,.72,.84,.59)
    m.contact(x*s,.203,-z,.357,.36,.55)
    mid(b=>{
      plinth(b,3.68*s,.202,z+.329,.66,1.358,.61,steel)
      panel(b,3.68*s,.26,z+.661,.579,1.239,ink)
      b.box(3.96*s,2.77,z,.14,5.166,.4,p.enamel)
      b.push(0,0,z-.27,Math.PI)
      for(const a of [1.07,3.44])b.box(a*s,2.74,0,.091,5.1,.113,steel)
      b.beam([s*.5,.23,0],[s*3.44,5.21,0],.117,.124,iron)
      b.pop()
    })
    near(b=>lamps(b,[s*3.96,5.11,z],[x*s,3.16,-z],9))
    fine(b=>{
      for(const y of [.627,1.114]) {
        b.rod([s*3.68,y,z+.671],[s*3.68,y,z+.707],.189,steel,8,.14,true)
      }
      for(let i=0;i<13;i++) {
        const a=s*(.121+u()*3.351)
        panel(b,a,1.406+u()*.361,z+.164,.039,.063,p.lamp)
      }
    })
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      chair(m,s*(1.18+1.07*i+.044*u()),.134+1.34*j+u()*.09,s*(.018+.124*u()),
        choose(u,[canvas,burgundy,p.enamel]))
    }
  }
  solid(0,-z-.26,.865,.82,1.62,.203)
  m.contact(0,.203,-z-.26,.95,.81,.73)
  mid(b=>{
    plinth(b,0,.203,-z-.26,.865,1.047,.82,p.copper,wood)
    b.box(0,1.41,-z-.29,.531,.306,.652,steel)
    b.rod([0,1.43,-z-.62],[0,1.43,-z-.842],.107,iron,7,.153,true)
    b.rod([0,1.43,-z-.835],[0,1.43,-z-.86],.106,bulb,6,.106,true)
  })
  fine(b=>{
    for(let j=0;j<6;j++)panel(b,0,.45+j*.09,-z+.184,.595,.047,iron)
    panel(b,.15,1.382,-z+.057,.062,.055,bulb)
    scuff(b,u,0,1.24,-z+.177,.82,.2,7)
    lid(b,1.29,.245,-.431,.31,.414,score)
    // Power cord to the foot of the screen.
    const lead=[[.11,.26,-z-.52],[.26,.25,1.814],[.126,.24,.24],[.263,.24,-1.28],[2.31,.24,z+1.042],[3.75,.24,z+.29]]
    for(let i=1;i<lead.length;i++)b.rod(lead[i-1],lead[i],.019,ink,3,.019,false)
    for(const [a,c] of [[1.85,.046],[-1.9,1.127],[1.67,1.385]]) {
      post(b,a,c,.21,.479,.093,burgundy,8,.124,true)
      post(b,a,c,.386,.441,.12,score,8,.127)
      post(b,a,c,.47,.497,.131,score,8,.132,true)
      for(let j=0;j<7;j++) {
        const x=a+u()*.16-.08,z=c+u()*.16-.08
        b.rod([x,.491,z],[x,.519+u()*.034,z],.048,canvas,4,.024,true)
      }
    }
  })
}
