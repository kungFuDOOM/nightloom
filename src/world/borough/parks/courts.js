import { rng } from '../../batch.js'
import { ground, pi, turn, tau, steel, stone, timber, coal, iron, brass, patina,
  pole, arc, flat, stripe, oval, pave, lawn, wall, understory, bed } from './site.js'
import { fence, sign, lamp, bench, bin, bubbler, bunting } from './furniture.js'
import { uv } from './atlas.js'
import { bag, chalkMarks, circular, drain, cones } from './traces.js'

const line = 0xf8e5c8
const orange = 0xc16440

// Paint thins in the passing lanes. The last two sweeps of the resurfacing
// brush show up along the edge when seen from the ground.
function scuff(s,x,z,w,d,y,color) {
  s.view(70,b=>{
    const r=rng(s.p.seed+918)
    for (let i=0;i<188;i++) {
      const u=x+(r()-.5)*(w-1.1), v=z+(r()-.5)*(d-1.1)
      const length=.057+r()**3*.639
      b.tri([u-length*.68,y,v],[u+length*.4,y,v-.09],[u,y,v-.034-r()*.11],
        {kind:'asphalt',color,ao:r()*.33+.76})
    }
  })
}

function hoop(s,x,z,yaw) {
  s.disc(x,z,.16,3.8)
  s.view(240,b=>{
    b.push(x,0,z,yaw)
    pole(b,0,0,.074,3.72,.118,steel(0x465161),6,.097)
    b.beam([0,3.61,0],[0,3.61,1.73],.153,.132,steel(iron))
    b.box(0,3.656,1.78,1.86,1.16,.114,stone(0xbeb8aa))
    b.pop()
  })
  s.view(125,b=>{
    b.push(x,0,z,yaw)
    pole(b,0,0,.079,1.5,.184,{kind:'paint',color:0x315762},8)
    b.beam([0,2.48,0],[0,3.62,1.49],.083,.09,steel(coal))
    for(const u of [-.7,.7]) b.beam([0,3.5,.39],[u,3.71,1.738],.07,.09,steel(coal))
    for (const u of [-.91,.91]) b.box(u,3.656,1.78,.049,1.186,.133,steel(coal))
    for (const u of [-.31,.31]) wall(b,u,3.41,1.851,.047,.467,0xb0432b)
    for (const v of [3.19,3.635]) wall(b,0,v,1.852,.662,.047,0xb0432b)
    b.box(0,3.165,1.963,.17,.063,.29,steel(orange))
    for(let i=0;i<14;i++) {
      const a=tau*i/14, t=tau*(i+1)/14
      const at=(a,h,r)=>[Math.sin(a)*r,h,2.288+Math.cos(a)*r]
      b.rod(at(a,3.179,.236),at(t,3.179,.236),.023,steel(0xd34b28),4,.023,false)
      for(const side of [-1,1]) {
        const u=at(a,3.161,.236), v=at(a+side*.73,2.74,.147)
        b.quad(u,v,[v[0]+.017,v[1],v[2]+.012],[u[0]+.017,u[1],u[2]+.012],line)
      }
      const a1=at(a,2.784,.159), a2=at(t,2.784,.159)
      b.quad(a1,a2,at(t,2.766,.157),at(a,2.766,.157),line)
    }
    b.pop()
  })
}

function basketball(s) {
  const teal=0x518184, blue=0x466975
  s.view(Infinity,b=>{
    flat(b,15,.081,27,22,35,0x6b7771)
    flat(b,15,.124,27,15,28,teal)
    for(const z of [15.86,38.14]) flat(b,15,.158,z,4.84,5.68,orange)
  })
  s.view(240,b=>{
    for(const x of [7.5,22.5]) flat(b,x,.188,27,.114,28,line)
    for(const z of [13,27,41]) flat(b,15,.191,z,15,.114,line)
    arc(b,15,.189,27,2.16,.105,line,22)
    for(const side of [-1,1]) {
      b.push(15,0,27+side*14,side===1?pi:0)
      for(const x of [-2.421,2.421]) flat(b,x,.187,2.86,.112,5.72,line)
      flat(b,0,.188,5.684,4.9,.129,line)
      arc(b,0,.187,5.684,1.81,.111,line,22)
      arc(b,0,.19,1.39,6.62,.119,line,24,-turn,turn)
      for (const x of [-6.56,6.56]) flat(b,x,.191,.694,.122,1.388,line)
      b.pop()
    }
  })
  s.view(125,b=>{
    for(const side of [-1,1]) {
      b.push(15,0,27+side*14,side===1?pi:0)
      for(const x of [-2.61,2.61]) for(const z of [1.3,2.3,3.3,4.3]) flat(b,x,.182,z,.285,.106,line)
      arc(b,0,.181,1.31,1.185,.105,line,14,-turn,turn)
      for (const x of [-9.56,9.56]) flat(b,x,.107,0,.18,17.6,blue)
      b.pop()
    }
  })
  s.paint(125,b=>flat(b,15,.207,27,3.68,3.68,0xe5a85e,'rose'))
  scuff(s,15,27,14.62,27.83,.168,teal)
  hoop(s,15,12.14,0)
  hoop(s,15,41.86,pi)
  for(const z of [9.6,44.4]) fence(s,4,z,26,z,3.43,0x384f5a,true)
  fence(s,4,9.6,4,44.4,3.41,0x384f5a,true)
  fence(s,26,9.6,26,21.5,3.43,0x384f5a,true)
  fence(s,26,32.5,26,44.4,3.43,0x384f5a,true)
  for(const z of [18.5,35.5]) bench(s,24.39,z,-turn,z<20)
  s.view(70,b=>{
    b.sphere(21.5,.258,22.23,.129,.129,.129,0xd86a32,10,5)
    for(const a of [0,turn]) {
      b.push(21.5,.258,22.23,a)
      for(let i=0;i<10;i++) {
        const p=t=>[.134*Math.cos(t),.134*Math.sin(t),0]
        b.rod(p(i*tau/10),p((i+1)*tau/10),.006,0x4b302c,3,.006,false)
      }
      b.pop()
    }
  })
}

function handball(s) {
  s.p.mass(32,1,55,14.8,12.45,'mill',0x995445,{mural:false,accent:0x3d6979})
  const x=40.38,z=18.7
  s.solid(x,2.94,z,13.5,5.8,.5)
  s.view(Infinity,b=>{
    flat(b,x,.076,30.44,17.97,25.8,0x73737a)
    flat(b,x,.116,29.88,12.84,21.77,0x527f8a)
    b.box(x,2.94,z,13.5,5.8,.5,stone(0xab8368))
    b.box(x,5.88,z,13.64,.17,.66,stone(0xd0a787))
  })
  s.paint(125,b=>wall(b,x,2.954,z+.306,13.18,5.42,0xfff4e3,'rally'))
  s.view(125,b=>{
    for(const u of [-6.42,6.42]) {
      flat(b,x+u,.16,29.89,.102,21.82,line)
      b.box(x+u,2.96,z+.302,.145,5.72,.175,stone(0xbba083))
    }
    for(const v of [19.31,28.84,31.8,40.82]) flat(b,x,.163,v,12.85,.125,line)
    flat(b,x,.161,30.36,.125,2.96,line)
    b.box(x,.363,z+.316,12.69,.19,.125,steel(coal))
    for(const u of [-5.2,-2.55,0,2.55,5.2]) b.box(x+u,2.956,z-.34,.326,5.76,.29,stone(0xa27b64))
    b.sphere(x+3.05,.172,23,.058,.058,.058,0xf7c54c,6,4)
  })
  scuff(s,x,30,12.6,21.5,.134,0x577985)
  // The ball has polished an uneven horizontal stripe through the mural.
  s.view(70,b=>{
    const r=rng(9446)
    for(let i=0;i<145;i++) {
      const u=x+(r()-.5)*10.836, h=.78+r()**1.76*2.923
      const a=.017+r()*.074
      b.tri([u,h,z+.319],[u+a,h+a*.6,z+.319],[u+a*.81,h-.016,z+.319],i%3===0?0xb27655:0x62777e)
    }
    for(let i=-2;i<=2;i++) {
      b.box(x+i*2.53,4.755,z-.468,.115,.109,.411,steel(iron))
      b.box(x+i*2.53,4.733,z-.627,.476,.182,.139,steel(0x485862))
      b.box(x+i*2.53,4.693,z-.707,.371,.072,.045,{kind:'light',color:0xffb954,glow:-.95})
    }
  })
  sign(s,x,3.11,z-.574,pi,4.49,1.557,'league')
}

export function pickup(s) {
  pave(s,0x917973)
  understory(s)
  s.court(15,27,22,35,.122)
  s.court(40.38,30.44,17.97,25.8,.106)
  basketball(s)
  handball(s)
  for(const z of [11.3,43.2]) lamp(s,27.18,z,'court')
  for(const z of [22.4,40.7]) lamp(s,49.48,z,'court')
  bench(s,50.49,29.26,-turn,true,0x527369)
  bench(s,50.49,39,-turn)
  bin(s,27.52,31.8)
  bubbler(s,27.54,22.1)
  bag(s,24.294,16.713,-1.27,.091,0x94493f)
  chalkMarks(s,15.118,15.764,4.439,4.634,.173,0x975243,79)
  chalkMarks(s,15.067,38.031,4.438,4.593,.173,0xde9260,67)
  cones(s,47.637,22.742,-turn,.09)
  drain(s,24.982,39.231,turn,.09)
  drain(s,32.46,19.44,turn,.09)
  s.person(20.42,21.98,-2.53,'wait',.122)
  s.person(15.1,17.93,.92,'wait',.122)
  s.talk(33.5,42.8,turn,.107)
  s.walk([[29.53,16.84],[29.53,45.7],[48.11,45.914],[49.955,43.766],[54.482,42.885],[54.68,18.1],[50,16.84]],2)
}

function tennisNet(s) {
  s.block(17,.582,23,13.25,1.075,.112)
  s.view(240,b=>{
    for(const x of [10.45,23.55]) {
      pole(b,x,23,.09,1.219,.065,steel(coal),5)
      b.beam([x,1.25,23],[17,1.087,23],.052,.085,line)
    }
  })
  s.paint(125,b=>{
    b.push(17,0,23)
    const at=x=>[x,1.061+Math.abs(x)*.024,0]
    for(let j=0;j<8;j++) {
      const x=(j-4)*1.635
      b.quad([x,.15,0],[x+1.635,.15,0],at(x+1.635),at(x),steel(0x343443),uv.fence)
    }
    b.pop()
  })
  s.view(70,b=>{
    for(const x of [10.45,23.55]) {
      pole(b,x,23,1.28,.09,.088,steel(brass),6)
      b.box(x,.64,23.125,.104,.2,.143,steel(iron))
    }
    b.box(17,.636,23,.067,.976,.056,line)
    const x=13.784, z=31.23
    b.push(x,.154,z,-.62)
    arc(b,0,.022,0,.214,.025,steel(0x303443),18)
    for(let j=-3;j<=3;j++) {
      const d=2*Math.sqrt(.18**2-(j*.039)**2)
      flat(b,j*.039,.025,0,.009,d,line)
      flat(b,0,.025,j*.039,d,.009,line)
    }
    b.box(0,.02,.332,.046,.039,.349,steel(coal))
    b.box(0,.02,.501,.057,.057,.225,0xdd9257)
    b.pop()
    for (const [u,v] of [[14.1,31.4],[22.1,24.45],[16.9,32.3],[10,7.17]]) {
      b.sphere(u,.19,v,.047,.047,.047,0xe7e561,6,3)
    }
  })
}

export function tennis(s) {
  pave(s,0x988176)
  understory(s)
  s.p.mass(33.28,3.2,54.28,19,ground+14.2,'arc',0x955440,{roof:false,shop:false,trim:false,mural:false})
  s.p.mass(35.22,5.13,52.34,17,ground+19.5,'suite',0xb27350,{base:ground+14.2,cut:1.7,roof:false,trim:false})
  sign(s,43.78,5.46,19.27,0,7.21,1.55,'club',true)
  s.court(17,23,19.48,36.1,.122)
  s.view(105,b=>{
    b.push(43.78,0,19.085)
    const jade=steel(0x346562)
    b.box(0,1.971,0,4.15,3.885,.298,timber(0x613f39))
    for(const side of [-1,1]) {
      const u=side*.878
      b.box(u,1.747,.173,1.63,3.41,.128,jade)
      b.box(u,2.061,.243,1.423,2.101,.066,{kind:'glass',color:0x738f99})
      b.box(u,.54,.247,1.426,.774,.059,timber(0x886448))
      b.box(u,1.164,.298,1.46,.066,.09,steel(brass))
      b.box(side*.246,1.567,.343,.067,.699,.101,steel(brass))
      b.box(side*1.956,2.011,.173,.318,3.994,.27,stone(0xd2a578))
      b.beam([side*2.175,2.428,.112],[side*2.175,3.794,1.853],.098,.097,steel(iron))
      b.box(side*2.563,2.86,.115,.421,.633,.247,jade)
      b.box(side*2.563,2.887,.274,.252,.435,.183,{kind:'light',color:0xf2ca82,glow:-1.27})
    }
    b.box(0,3.827,.957,6.13,.144,2.013,jade)
    b.box(0,3.859,1.956,6.282,.264,.141,steel(0x528783))
    for(let j=-8;j<=8;j++) {
      const tint=j%2===0?0xc99256:0x437069
      b.box(j*.358,3.901,.932,.344,.043,1.915,{kind:'cloth',color:tint})
      wall(b,j*.358,3.647,1.974,.358,.227,tint)
    }
    b.pop()
  })
  drain(s,40.503,21.917)
  circular(s,44.733,21.744,-.08)
  bag(s,28.252,26.185,.044,.05)
  chalkMarks(s,17,34.3,10.149,1.758,.164,0xf29b65,77)
  chalkMarks(s,17,11.93,10.234,2.137,.164,0x934f3e,62)
  lawn(s,32,23.7,54,44.34,0x708349)
  bed(s,36.84,21,5.84,1.33,0x749763,'aster')
  bed(s,50.68,21,5.14,1.33,0x749763,'aster')
  s.view(Infinity,b=>{
    flat(b,17,.084,23,19.48,36.1,0x668471)
    flat(b,17,.125,23,15.23,30.74,0xc37650)
    for(const x of [11.52,12.89,21.11,22.48]) flat(b,x,.172,23,.112,23.78,line)
    for(const z of [11.11,34.89]) flat(b,17,.175,z,10.96,.119,line)
  })
  s.view(240,b=>{
    for(const z of [16.6,29.4]) flat(b,17,.175,z,8.21,.126,line)
    flat(b,17,.178,23,.106,12.8,line)
    for(const z of [11.27,34.73]) flat(b,17,.178,z,.117,.334,line)
  })
  scuff(s,17,23,15.24,30.74,.154,0xbf6c49)
  tennisNet(s)
  for(const z of [4.98,41.02]) fence(s,7.26,z,26.74,z,3.08,0x365658,true)
  fence(s,7.26,4.98,7.26,41.02,3.07,0x365658,true)
  for(const [z1,z2] of [[4.98,20.67],[25.33,41.02]]) fence(s,26.74,z1,26.74,z2,3.07,0x365658,true)
  for(const z of [9,36]) lamp(s,27.69,z,'court')
  bench(s,28.17,18,-turn,true)
  bench(s,28.17,28,-turn)
  bench(s,38.14,46.1,pi,true)
  bin(s,28.17,30.55)
  bubbler(s,28.88,15.48)
  for(const z of [24.72,41.24]) lamp(s,32.26,z)
  for(const x of [37.5,45.94]) {
    s.block(x,.445,35,2.41,.814,2.12)
    s.view(125,b=>{
      b.box(x,.814,35,2.54,.083,.944,timber(0xb4764f))
      for(const side of [-.887,.887]) {
        b.box(x,.491,35+side,2.54,.088,.31,timber(0xaf7047))
        for(const u of [-.93,.93]) b.beam([x+u,.131,35+side],[x+u,.78,35-side*.22],.148,.106,steel(iron))
      }
    })
    s.view(42,b=>{
      b.box(x,.887,35,.42,.067,.32,0x585975,.37)
      b.box(x+.07,.928,35,.38,.041,.28,0xdac39b,.18)
      pole(b,x+.745,35.2,.868,.262,.061,0x6b9995,6,.051)
      pole(b,x+.745,35.2,1.13,.038,.048,steel(coal),6)
    })
  }
  s.talk(42.5,26.24,turn,.106)
  s.walk([[30.72,1.84],[30.72,43.63],[53.77,44.79],[54.34,24.01],[30.72,22.96]],2)
}

// A short diamond for the smallest local league. The foul poles stand close
// because the streets pinch the outfield down to a fan between two brick walls.
function dugout(s,x,z,yaw) {
  s.solid(x,2.714,z,9.51,.248,3.11,yaw)
  const world=(u,v)=>[x+Math.cos(yaw)*u+Math.sin(yaw)*v,z-Math.sin(yaw)*u+Math.cos(yaw)*v]
  let [a,c]=world(0,-1.35)
  s.block(a,1.33,c,9.05,2.61,.142,yaw)
  for(const u of [-4.49,4.49]) {
    ;[a,c]=world(u,1.31)
    s.block(a,1.346,c,.14,2.63,.143,yaw)
  }
  s.view(Infinity,b=>{
    b.push(x,0,z,yaw)
    b.box(0,2.714,0,9.51,.248,3.11,steel(0x476e6c))
    b.box(0,1.33,-1.35,9.05,2.61,.142,timber(0x974538))
    for(const u of [-4.49,4.49]) b.box(u,1.346,1.31,.14,2.63,.143,steel(iron))
    b.pop()
  })
  s.view(125,b=>{
    b.push(x,0,z,yaw)
    b.box(0,.528,-.74,8.37,.123,.581,timber(0xc68956))
    b.box(0,1.647,-1.25,8.9,.123,.102,timber(0xc68956))
    for(let j=-3;j<=3;j++) {
      b.box(j*1.26,.332,-.74,.121,.421,.621,steel(iron))
      b.box(j*1.26,2.516,0,.137,.14,3.06,steel(0x455657))
      b.box(j*1.26,1.647,-1.154,.071,.081,.147,steel(brass))
    }
    for(const u of [-4.49,4.49]) b.beam([u,1.94,1.33],[u,2.56,.54],.095,.083,steel(iron))
    for(const u of [-4.63,4.63]) b.box(u,2.829,0,.153,.101,3.07,steel(patina))
    b.pop()
  })
  s.view(70,b=>{
    b.push(x,0,z,yaw)
    for(const u of [-2.52,0,3.78]) {
      b.sphere(u,1.031,-.98,.214,.336,.208,{kind:'cloth',color:u===0?0x385068:0x96443d},7,4)
      b.box(u,.965,-.823,.202,.179,.129,timber(0xb87145))
      b.rod([u-.12,1.238,-.984],[u,1.604,-1.102],.026,0xc8a677,4)
    }
    pole(b,1.71,-.774,.605,.332,.082,0xf1b55d)
    b.box(-3.02,.786,-.642,.614,.373,.352,0x487576)
    b.box(-3.02,.976,-.642,.643,.074,.38,line)
    // A spare jersey is looped around one hook. Another towel dries on
    // the bench beside the reserve balls.
    const cloth={kind:'cloth',color:yaw<0?0xb34432:0x3d696e}
    b.quad([-1.384,1.66,-1.073],[-1.124,1.664,-1.061],[-1.046,.821,-.996],[-1.485,.79,-.941],cloth)
    b.quad([-1.383,.883,-.925],[-1.037,.903,-.976],[-1.044,.939,-.978],[-1.41,.915,-.928],line)
    b.quad([.48,.605,-.997],[1.05,.603,-.973],[1.046,.601,-.44],[.422,.604,-.423],cloth)
    b.quad([.422,.604,-.423],[1.046,.601,-.44],[1.051,.229,-.398],[.447,.293,-.389],cloth)
    for(let i=0;i<3;i++) b.sphere(-1.947+i*.123,.653,-.684+i*.027,.054,.054,.054,line,7,4)
    b.box(2.519,1.353,-1.227,.654,.858,.059,0xe5c191)
    for(let j=0;j<8;j++) wall(b,2.512,1.023+j*.078,-1.19,.437-j%3*.077,.025,coal)
    wall(b,2.512,1.641,-1.182,.497,.084,0xb44735)
    b.pop()
  })
  s.paint(85,b=>{
    b.push(x,0,z,yaw)
    for(const u of [-3.77,3.77]) wall(b,u,2.081,-1.235,.643,.643,line,'ball')
    b.pop()
  })
}

export function littleLeague(s) {
  pave(s,0x78834d,'lawn')
  understory(s,'wild')
  // Home toward the avenue, second base toward the long west wall.
  s.view(Infinity,b=>{
    oval(b,28,.067,31.47,16.07,15.7,0xb4774c,32)
    b.quad([28,.094,42.06],[38.06,.094,32],[28,.094,21.94],[17.94,.094,32],0x70854b)
    oval(b,28,.113,32,2.37,2.37,0xbb8358,12)
    oval(b,28,.128,45,2.62,2.55,0xc4865a,12)
    for(const side of [-1,1]) stripe(b,28,45,28+side*23.55,21.45,.14,.162,line)
  })
  s.view(125,b=>{
    for(const [x,z] of [[28,19],[15,32],[41,32]]) b.box(x,.149,z,.443,.09,.443,line,pi*.25)
    b.box(28,.152,45,.361,.061,.465,line)
    b.box(28,.17,32,.573,.064,.166,line)
    for (const x of [26.65,29.35]) {
      for (const u of [-.46,.46]) flat(b,x+u,.152,45,.078,1.61,line)
      for (const v of [-.805,.805]) flat(b,x,.153,45+v,.98,.08,line)
    }
    arc(b,28,.145,45,2.21,.086,line,14,-turn,turn)
    for(const side of [-1,1]) {
      const x=28+side*23.55
      pole(b,x,21.45,.044,6.58,.109,steel(0xedba47),6,.083)
      pole(b,x,21.45,.065,1.675,.227,0x35716c,8)
    }
  })
  scuff(s,28,33,14.7,11.76,.103,0x78854d)
  const edge=[[4.45,21.45],[12,11],[21.5,7.79],[34.5,7.79],[44,11],[51.55,21.45]]
  for(let i=1;i<edge.length;i++) fence(s,...edge[i-1],...edge[i],2.66,0x435d5f,true)
  fence(s,19.5,45.42,24,50.13,4.3,0x445058,true)
  fence(s,24,50.13,32,50.13,4.3,0x445058,true)
  fence(s,32,50.13,36.5,45.42,4.3,0x445058,true)
  for(const side of [-1,1]) {
    s.disc(28+23.55*side,21.45,.16,6.57)
    dugout(s,28+side*17.5,38.61,-side*.75*pi)
    lamp(s,28+side*22.63,29.31,'court')
    lamp(s,28+side*9.96,49.81,'court')
    bench(s,28+side*13.21,48.36,pi,side===-1)
    bin(s,28+side*16.08,49.9)
  }
  s.solid(28,3.64,6.48,7.54,3.09,.32)
  s.view(Infinity,b=>b.box(28,3.64,6.48,7.54,3.09,.32,steel(iron)))
  for(const x of [24.97,31.03]) {
    s.block(x,1.153,6.48,.212,2.26,.23)
    s.view(125,b=>b.box(x,1.153,6.48,.212,2.26,.23,steel(iron)))
  }
  sign(s,28,3.64,6.75,0,7.05,2.64,'score',true)
  sign(s,28,3.64,6.212,pi,7.05,2.64,'league')
  bunting(s,[18.04,5.9,49.81],[37.96,5.9,49.81],true)
  bag(s,13.57,37.03,-1.076,.046,0x984d3b)
  bag(s,42.917,36.711,.654,.05,0x4e7177)
  for(const [x,z] of [[28,45],[28,32],[15.2,31.8],[40.9,32.1],[28,19]]) {
    chalkMarks(s,x,z,2.726,1.894,z>40?.146:.127,0xa46146,37)
  }
  for(const side of [-1,1]) {
    const x=28+side*17.5
    sign(s,x+side*.988,1.647,39.689,side*.25*pi,4.18,1.141,side<0?'league':'line')
  }
  s.talk(11.7,46.4)
  s.person(37.04,40.66,-1.35)
  s.person(22.36,39.96,2.2)
}
